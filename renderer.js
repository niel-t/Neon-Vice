'use strict';
/* ================= GL ================= */
const cv=$('gl'), hud=$('hud'), hctx=hud.getContext('2d');
const gl=cv.getContext('webgl',{antialias:false,alpha:false,depth:true});
if(NX)NX.wrapGL(gl);
let contextLost=false;
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;suspendInputs();if(master)master.gain.value=0;if(musTimer)clearInterval(musTimer);
 for(const element of document.body.children)if(element.id!=='contextWarning')element.inert=true;
 $('contextWarning').style.display='flex';$('bContextReload').focus();});
cv.addEventListener('webglcontextrestored',()=>{$('contextMessage').textContent='Graphics are available again. Reload to rebuild the scene and continue.';});
const EXT_I=gl&&gl.getExtension('ANGLE_instanced_arrays'),EXT_D=gl&&gl.getExtension('OES_standard_derivatives');
if(!gl){$('err').classList.add('on');$('sTitle').classList.remove('on');throw new Error('no webgl');}
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
function prog(vs,fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p;}
const NL=8;
/* atlas layout (see makeAtlas): 1024², 16×16 cells, quadrant-major tile ids */
const ATLAS=1024,ACELLS=16,TCELL=t=>{const q=t>>6,k=t&63;return[(k&7)+8*(q&1),(k>>3)+8*(q>>1)];};
const GLASS=TCELL(20).map(v=>[(v/ACELLS).toFixed(6),((v+1)/ACELLS).toFixed(6)]);
/* surface variety (W13b). D8: the 8 square symmetries as [a,b,c,d]: (s,t)→(a·s+b·t, c·s+d·t) about the tile centre.
   TCLS limits each tile to the symmetries that keep its edges matching neighbours (checkers keep parity, trims stay on
   their side, lit bevels stay on top); VDEF adds variant cells from id 64 (base copy + interior-only marks). */
const D8=[[1,0,0,1],[0,-1,1,0],[-1,0,0,-1],[0,1,-1,0],[-1,0,0,1],[1,0,0,-1],[0,1,1,0],[0,-1,-1,0]];
const SXF={d8:[0,1,2,3,4,5,6,7],tr:[0,6],fx:[0,4],ck:[0,2,6,7]},TCLS={};
for(const [c,ts] of Object.entries({d8:[7,38,14,37],tr:[41,43,61,63],fx:[2,4,5,6,12,13,33,34,48,62],ck:[1,3,27]}))for(const t of ts)TCLS[t]=c;
const VDEF=[[7,'crack'],[7,'stain'],[1,'chip'],[1,'stain'],[4,'scuff'],[4,'stain'],[27,'stain'],[27,'crack'],[38,'stain'],[38,'scuff'],
 [63,'crack'],[63,'stain'],[37,'chip'],[37,'stain'],[2,'chip'],[3,'stain'],[14,'stain'],[61,'chip'],[41,'stain'],[43,'scuff'],
 [5,'crack'],[6,'stain'],[12,'crack'],[13,'scuff'],[34,'stain'],[48,'crack'],[62,'stain']],TVAR={};
VDEF.forEach(([b],i)=>(TVAR[b]=TVAR[b]||[]).push(64+i));
const ihash=(x,z,s)=>{let h=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^Math.imul(s|0,-2048144789);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
/* [tile id, D8 index] for one surface cell; s salts independent faces of the same cell */
function surfPick(t,x,z,s=0,rate=0.3){const v=TVAR[t],r=ihash(x,z,s*4+1),k=SXF[TCLS[t]];return[v&&r<rate?v[Math.floor(r/rate*v.length)]:t,k?k[Math.floor(ihash(x,z,s*4+2)*k.length)]:0];}
const vnoise=(x,z,s)=>{const X=Math.floor(x),Z=Math.floor(z),u=x-X,w=z-Z,fu=u*u*(3-2*u),fw=w*w*(3-2*w),a=ihash(X,Z,s),b=ihash(X+1,Z,s),c=ihash(X,Z+1,s),d=ihash(X+1,Z+1,s);
 return a+(b-a)*fu+(c-a)*fw+(a-b-c+d)*fu*fw;};
/* low-frequency brightness/warmth multiplier at a world point; continuous, so shared vertices agree and cells don't seam */
function surfTint(x,z){const n=vnoise(x/6,z/6,11)*0.65+vnoise(x/2.3,z/2.3,12)*0.35,h=vnoise(x/9,z/9,13)-0.5,f=0.91+0.18*n;return[f*(1+0.07*h),f,f*(1-0.07*h)];}
/* W13c materials, generic by tile id (no per-level data):
   MACRO[base] = first of 4 cells holding one 2×2-cell design that is continuous across the quarters and wraps, so a
   horizontal surface uses MACRO[base]+(x&1)+2(z&1) with no transform (surfFloor).
   BLEND[tile] = derived grime partner cell whose alpha is a height mask. Set Batch.blT=BLEND[t] for the quad (constant
   per triangle) and pass per-corner weights (grimeW); the FS shows grime where weight·1.3 > 1−mask, giving crisp
   organic patch edges that grow with the weight. */
const MACDEF=[1,4,14,43],MACRO={};MACDEF.forEach((b,i)=>MACRO[b]=64+VDEF.length+i*4);
const BLEND={};{let n=64+VDEF.length+MACDEF.length*4;
 for(const t of [0,1,2,3,4,5,6,7,12,13,14,27,33,34,37,38,41,43,48,61,62,63])BLEND[t]=n++;
 VDEF.forEach((_,i)=>BLEND[64+i]=n++);MACDEF.forEach(b=>{for(let q=0;q<4;q++)BLEND[MACRO[b]+q]=n++;});}
function surfFloor(t,x,z){const m=MACRO[t];return m!==undefined?[m+(x&1)+2*(z&1),0]:surfPick(t,x,z);}
/* grime weight at a world point (continuous, so shared corners agree); e adds a bias such as wall/edge proximity */
function grimeW(x,z,e=0){const n=vnoise(x/3.5,z/3.5,31)*0.8+vnoise(x/1.7,z/1.7,32)*0.2;return clamp((n-0.5)*2.4+e,0,1);}
const VS=`
attribute vec3 aP;attribute vec3 aN;attribute vec2 aT;attribute vec3 aC;attribute vec4 aS;
uniform mat4 uVP;uniform vec2 uRes;uniform vec3 uLD;uniform vec3 uLC;uniform vec3 uAmb;uniform float uPix;
uniform vec4 uPL[${NL}];uniform vec3 uPC[${NL}];uniform vec3 uCam;uniform vec2 uFog;
varying vec3 vC;varying vec3 vT;varying float vF;varying vec3 vW;varying vec3 vN;varying float vE;varying vec4 vS;
void main(){
 float bid=floor(aS.x*255.0+0.5),bq=floor(bid/64.0),bk=bid-bq*64.0;
 vec2 bc=vec2(mod(bk,8.0)+8.0*mod(bq,2.0),floor(bk/8.0)+8.0*floor(bq/2.0));
 vS=vec4((bc-floor(aT*${ACELLS}.0))/${ACELLS}.0,aS.y,floor(aS.z*255.0+0.5));
 vec4 p=uVP*vec4(aP,1.0);
 if(uPix<0.5){vec2 s=uRes*0.5;p.xy=floor(p.xy/p.w*s+0.5)/s*p.w;}
 gl_Position=p;
 float nl=dot(aN,aN);vE=nl>0.01?0.0:1.0;vN=nl>0.01?aN*inversesqrt(nl):vec3(0.0,1.0,0.0);vW=aP;
 vec3 l=vec3(1.0);
 if(nl>0.01&&uPix<0.5){
  vec3 n=vN;l=uAmb+uLC*max(dot(n,-uLD),0.0);
  for(int i=0;i<${NL};i++){vec3 d=uPL[i].xyz-aP;float dist=length(d);float a=clamp(1.0-dist/max(uPL[i].w,0.001),0.0,1.0);l+=uPC[i]*a*a*max(dot(n,d/max(dist,0.001))*0.6+0.4,0.0);}
 }
 vC=aC*l;
 vT=uPix<0.5?vec3(aT*p.w,p.w):vec3(aT,1.0);
 vF=clamp((length(aP-uCam)-uFog.x)/(uFog.y-uFog.x),0.0,1.0);
}`;
const FS=(EXT_D?'#extension GL_OES_standard_derivatives : enable\n#define HAS_D 1\n':'')+`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`+(ART_PASTEL?'#define PASTEL 1\n'+PASTEL_GLSL+'\n':'')+`uniform sampler2D uTex;uniform vec3 uFogC;uniform float uPix;uniform vec3 uLD;uniform vec3 uLC;uniform vec3 uAmb;uniform vec4 uPL[${NL}];uniform vec3 uPC[${NL}];uniform vec3 uCam;
uniform sampler2D uSh;uniform mat4 uLVP;uniform float uShOn;uniform float uHaze;uniform float uBump;uniform float uShL;uniform float uBlend;uniform sampler2D uRoom;
varying vec3 vC;varying vec3 vT;varying float vF;varying vec3 vW;varying vec3 vN;varying float vE;varying vec4 vS;
float unpackD(vec4 c){return dot(c,vec4(1.0,1.0/255.0,1.0/65025.0,1.0/16581375.0));}
float shadowF(vec3 n){if(uShOn<0.5)return 1.0;vec4 lp=uLVP*vec4(vW+n*0.05,1.0);vec3 s=lp.xyz/lp.w*0.5+0.5;if(s.x<0.01||s.x>0.99||s.y<0.01||s.y>0.99||s.z>1.0)return 1.0;
 float sum=0.0;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float d=unpackD(texture2D(uSh,s.xy+vec2(float(i),float(j))*0.0016));sum+=(s.z-0.004>d)?0.0:1.0;}return sum/9.0;}
void main(){float cA=1.0;vec2 uv=vT.xy/vT.z;if(uv.x>${GLASS[0][0]}&&uv.x<${GLASS[0][1]}&&uv.y>${GLASS[1][0]}&&uv.y<${GLASS[1][1]}){cA=0.3;}
 vec4 t=texture2D(uTex,uv);
 if(uBlend>0.5){vec4 tb=texture2D(uTex,uv+vS.xy);t.rgb=mix(t.rgb,tb.rgb,clamp((vS.z*1.3-1.0+tb.a)*5.0,0.0,1.0));}
 if(t.a<0.5)discard;vec3 col=t.rgb*vC;
#ifdef PASTEL
 if(vE<0.5)col=uPix>0.5?pastelC(col):pastelC(t.rgb)*vC;
#endif
 if(uPix>0.5&&vE<0.5){vec3 n0=normalize(vN),n=n0;
#ifdef HAS_D
  float h=dot(t.rgb,vec3(0.3,0.59,0.11));vec3 dpx=dFdx(vW),dpy=dFdy(vW);float dhx=dFdx(h),dhy=dFdy(h);vec3 r1=cross(dpy,n),r2=cross(n,dpx);float det=dot(dpx,r1);
  if(abs(det)>1e-8){vec3 gg=sign(det)*(dhx*r1+dhy*r2);n=normalize(abs(det)*n-gg*uBump);}
#endif
  float wet=1.0-step(0.84,t.a),shn=step(0.84,t.a)*(1.0-step(0.9,t.a));vec3 V=normalize(uCam-vW);float sh=shadowF(n0);
  vec3 l=uAmb*(0.75+0.25*sh)+uLC*max(dot(n,-uLD),0.0)*sh;vec3 sp=vec3(0.0);float gls=n0.y>0.9?1.0:0.25;
  for(int i=0;i<${NL};i++){vec3 d=uPL[i].xyz-vW;float dist=length(d);vec3 L=d/max(dist,0.001);float a=clamp(1.0-dist/max(uPL[i].w,0.001),0.0,1.0);a*=a;if(abs(float(i)-uShL)<0.5)a*=sh;l+=uPC[i]*a*max(dot(n,L)*0.75+0.25,0.0);vec3 hv=normalize(L+V);float nh=max(dot(n,hv),0.0);sp+=uPC[i]*a*(pow(nh,48.0)*gls*0.35+wet*pow(nh,22.0)*0.9+shn*pow(nh,24.0)*1.4);}
  float rim=pow(1.0-max(dot(n0,V),0.0),3.0)*(n0.y<0.6?0.35:0.0);
  col=col*l*(1.0-wet*0.45)+sp+rim*col*0.6;}
 if(uHaze>0.0){vec3 rd=vW-uCam;float Lr=length(rd);rd/=Lr;vec3 hz=vec3(0.0);for(int i=0;i<${NL};i++){if(uPL[i].w<5.2)continue;vec3 lc=uPL[i].xyz-uCam;float tt=clamp(dot(lc,rd),0.0,Lr);float d=length(lc-rd*tt);hz+=uPC[i]*exp(-d*d*5.0);}col+=hz*uHaze;}
 vec4 rs=texture2D(uRoom,vec2((vS.w+0.5)/256.0,0.5));if(min(rs.r,rs.g)<0.999)col=mix(vec3(dot(col,vec3(0.3,0.59,0.11))),col,rs.g)*rs.r;
 gl_FragColor=vec4(mix(col,uFogC,vF),cA);}`;
const BRFS=`precision mediump float;uniform sampler2D uS;varying vec2 vU;void main(){vec3 c=texture2D(uS,vU).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(0.6,1.0,l)*1.3,1.0);}`;
const BLFS=`precision mediump float;uniform sampler2D uS;uniform vec2 uD;varying vec2 vU;void main(){vec3 c=texture2D(uS,vU).rgb*0.227;c+=texture2D(uS,vU+uD*1.385).rgb*0.316;c+=texture2D(uS,vU-uD*1.385).rgb*0.316;c+=texture2D(uS,vU+uD*3.23).rgb*0.07;c+=texture2D(uS,vU-uD*3.23).rgb*0.07;gl_FragColor=vec4(c,1.0);}`;
const PVS=`attribute vec2 aQ;varying vec2 vU;void main(){vU=aQ*0.5+0.5;gl_Position=vec4(aQ,0.0,1.0);}`;
const PFS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uS;uniform sampler2D uB;uniform float uBloom;uniform float uEnh;uniform vec2 uRes;uniform vec4 uFlash;uniform float uDith;uniform float uVHS;uniform float uTime;uniform float uGrain;uniform float uGlitch;varying vec2 vU;
float b2(vec2 a){a=floor(a);return fract(dot(a,vec2(0.5,a.y*0.75)));}
float b4(vec2 a){return b2(0.5*a)*0.25+b2(a);}
float hs(vec2 p){p=fract(mod(p,256.0)*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){vec2 px=floor(vU*uRes);vec2 uv=uEnh>0.5?vU:(px+0.5)/uRes;
 float band=step(0.996,hs(vec2(floor(vU.y*40.0),floor(mod(uTime,60.0)*8.0))));uv.x+=band*0.004*uGlitch;
 vec3 c;if(uVHS>0.0){float o=uVHS/uRes.x;c=vec3(texture2D(uS,uv+vec2(o,0.0)).r,texture2D(uS,uv).g,texture2D(uS,uv-vec2(o,0.0)).b);}else c=texture2D(uS,uv).rgb;
 c+=texture2D(uB,vU).rgb*uBloom;
 if(uEnh>0.5){c*=1.1;c=(c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14);float lu=dot(c,vec3(0.299,0.587,0.114));c=mix(c*vec3(0.9,1.0,1.12),c*vec3(1.07,0.98,0.93),smoothstep(0.15,0.7,lu));c=mix(vec3(lu),c,1.15);}
 c=mix(c,uFlash.rgb,uFlash.a);
 if(uDith>0.5){float d=b4(px);c=floor(c*31.0+d)/31.0;}
 c*=1.0-uGrain*0.14*(0.5+0.5*sin(gl_FragCoord.y*3.14159));
 c+=(hs(gl_FragCoord.xy+floor(fract(uTime*7.0)*61.0)*17.0)-0.5)*0.06*uGrain;
 vec2 q=vU-0.5;c*=1.0-dot(q,q)*0.75;gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);}`;
const P1=prog(VS,FS), P2=prog(PVS,PFS), P3=prog(PVS,BRFS), P4=prog(PVS,BLFS);
const L={};['aP','aN','aT','aC','aS'].forEach(n=>L[n]=gl.getAttribLocation(P1,n));
['uVP','uRes','uLD','uLC','uAmb','uPL','uPC','uCam','uFog','uTex','uFogC','uPix','uBlend'].forEach(n=>L[n]=gl.getUniformLocation(P1,n));
const L2={aQ:gl.getAttribLocation(P2,'aQ'),uS:gl.getUniformLocation(P2,'uS'),uRes:gl.getUniformLocation(P2,'uRes'),uFlash:gl.getUniformLocation(P2,'uFlash'),uDith:gl.getUniformLocation(P2,'uDith'),uVHS:gl.getUniformLocation(P2,'uVHS'),uTime:gl.getUniformLocation(P2,'uTime'),uB:gl.getUniformLocation(P2,'uB'),uBloom:gl.getUniformLocation(P2,'uBloom'),uEnh:gl.getUniformLocation(P2,'uEnh'),uGrain:gl.getUniformLocation(P2,'uGrain'),uGlitch:gl.getUniformLocation(P2,'uGlitch')};
const L3={aQ:gl.getAttribLocation(P3,'aQ'),uS:gl.getUniformLocation(P3,'uS')},L4={aQ:gl.getAttribLocation(P4,'aQ'),uS:gl.getUniformLocation(P4,'uS'),uD:gl.getUniformLocation(P4,'uD')};
const quadBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);

/* atlas */
let seed=1337;const srand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
/* 1024² atlas, 16×16 cells of 64px. Quadrant-major ids: legacy ids 0–63 are drawn on a 512² canvas exactly as before
   (Skia AA differs on larger canvases) and blitted 1:1 to the top-left quadrant; the other quadrants start as mirror
   copies so mip filtering at x/y=512 matches the old CLAMP_TO_EDGE. Tiles ≥64 are drawn afterwards (srand order). */
/* CASINO LA PERLA's logo on a 2:1 plaque: an art-deco scallop shell in gold with the pearl at its hinge, "La Perla" in pink
   neon script across it, CASINO and MIAMI BEACH either side. Plain canvas 2D, so the casino's game screens (casino.js) can
   print it on the felt, the card backs and the club card; the atlas cuts it into cells CAS_LOGO_T.. for the signs. */
const CAS_LOGO_T=184,CAS_LOGO_C=5;/* 5x3 cells, ids 184-198 (the free run after BLEND's 107-171 and the street set 176-182) */
function laPerlaLogo(x,W,H,clear){const u=H/100,cx=W/2,cy=H*0.56;x.save();
 if(!clear){/* the plaque: midnight lacquer, a double gold rule, little bulbs round the edge */
  const rr=(X,Y,w,h,r)=>{x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();};
  const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1a1238');bg.addColorStop(1,'#07051a');x.fillStyle=bg;rr(1*u,1*u,W-2*u,H-2*u,10*u);x.fill();
  x.strokeStyle='#d8b060';x.lineWidth=2.2*u;rr(3*u,3*u,W-6*u,H-6*u,8*u);x.stroke();x.lineWidth=0.8*u;rr(6.5*u,6.5*u,W-13*u,H-13*u,6*u);x.stroke();
  x.fillStyle='#fff2c8';const n=Math.round(W/(7*u));for(let i=0;i<=n;i++){const px=8*u+(W-16*u)*i/n;for(const py of [3*u,H-3*u]){x.beginPath();x.arc(px,py,0.9*u,0,Math.PI*2);x.fill();}}}
 /* the sunburst behind the shell */
 x.globalAlpha=0.5;for(let i=0;i<17;i++){const a=Math.PI+i*Math.PI/16;x.strokeStyle=i%2?'#8a5aa8':'#d8b060';x.lineWidth=0.7*u;x.beginPath();x.moveTo(cx+Math.cos(a)*44*u,cy+Math.sin(a)*44*u);x.lineTo(cx+Math.cos(a)*Math.min(56*u,(cy-9*u)/Math.max(0.2,-Math.sin(a))),cy+Math.sin(a)*Math.min(56*u,(cy-9*u)/Math.max(0.2,-Math.sin(a))));x.stroke();}x.globalAlpha=1;
 /* the scallop shell: eleven ribs fanning up from the hinge, alternately bright and deep gold, a scalloped rim */
 const R=40*u,N=11;for(let i=0;i<N;i++){const a0=Math.PI+i*Math.PI/N,a1=a0+Math.PI/N,am=(a0+a1)/2;
  const g=x.createLinearGradient(cx,cy,cx+Math.cos(am)*R,cy+Math.sin(am)*R);g.addColorStop(0,i%2?'#a8742a':'#f6d68a');g.addColorStop(1,i%2?'#6e4614':'#d8a648');
  x.fillStyle=g;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a0)*R,cy+Math.sin(a0)*R);x.quadraticCurveTo(cx+Math.cos(am)*R*1.13,cy+Math.sin(am)*R*1.13,cx+Math.cos(a1)*R,cy+Math.sin(a1)*R);x.closePath();x.fill();
  x.strokeStyle='rgba(60,30,6,.55)';x.lineWidth=0.6*u;x.stroke();}
 /* the hinge, and the pearl sitting in it */
 x.fillStyle='#c8963c';x.beginPath();x.moveTo(cx-12*u,cy);x.lineTo(cx+12*u,cy);x.lineTo(cx+6*u,cy+6*u);x.lineTo(cx-6*u,cy+6*u);x.closePath();x.fill();
 const gl=x.createRadialGradient(cx,cy-6*u,1,cx,cy-6*u,22*u);gl.addColorStop(0,'rgba(255,240,250,.85)');gl.addColorStop(1,'rgba(255,200,240,0)');x.fillStyle=gl;x.beginPath();x.arc(cx,cy-6*u,22*u,0,Math.PI*2);x.fill();
 const pg=x.createRadialGradient(cx-4*u,cy-10*u,1*u,cx,cy-6*u,12*u);pg.addColorStop(0,'#ffffff');pg.addColorStop(0.55,'#f2e6f2');pg.addColorStop(1,'#b8a2c4');x.fillStyle=pg;x.beginPath();x.arc(cx,cy-6*u,11*u,0,Math.PI*2);x.fill();
 x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.ellipse(cx-4*u,cy-10.5*u,3.4*u,2.2*u,-0.5,0,Math.PI*2);x.fill();
 /* CASINO and MIAMI BEACH either side, spaced gold capitals on a rule */
 x.textAlign='center';x.textBaseline='middle';x.fillStyle='#e8c070';x.font='bold '+(8.5*u)+'px Georgia,"Times New Roman",serif';
 const sp=(t,px,py)=>{const L=[...t],w=L.reduce((a,c)=>a+x.measureText(c).width+1.4*u,-1.4*u);let q=px-w/2;for(const c of L){const cw=x.measureText(c).width;x.fillText(c,q+cw/2,py);q+=cw+1.4*u;}};
 const side=W/2-R-8*u,lx=(W/2-R)/2+2*u,rx=W-lx;if(side>30*u){sp('CASINO',lx,cy-14*u);sp('MIAMI',rx,cy-20*u);sp('BEACH',rx,cy-8*u);x.fillRect(lx-side*0.36,cy-3*u,side*0.72,0.8*u);x.fillRect(rx-side*0.36,cy+2*u,side*0.72,0.8*u);
  x.font='bold '+(5.5*u)+'px Georgia,serif';x.fillStyle='#c9a2e8';x.fillText('· EST. 1961 ·',lx,cy+4.5*u);x.fillText('· COLLINS AVE ·',rx,cy+9.5*u);}
 /* "La Perla" in neon script: a pink glow, a hot pink tube, a white-hot core, a fine gold outline */
 const ty=H*0.8,fs=Math.min(30*u,W*0.15);x.font='italic bold '+fs+'px Georgia,"Times New Roman",serif';
 x.lineJoin='round';x.strokeStyle='rgba(30,6,24,.9)';x.lineWidth=5*u;x.strokeText('La Perla',cx,ty);
 x.shadowColor='rgba(255,80,170,.95)';x.shadowBlur=9*u;x.fillStyle='#ff4fa8';x.fillText('La Perla',cx,ty);x.shadowBlur=0;
 x.strokeStyle='#ffd88a';x.lineWidth=0.9*u;x.strokeText('La Perla',cx,ty);x.fillStyle='rgba(255,200,230,.5)';x.font='italic bold '+(fs*0.97)+'px Georgia,"Times New Roman",serif';x.fillText('La Perla',cx,ty-0.8*u);
 x.restore();}
const ATILES=new Set();
function makeAtlas(){
 const c=document.createElement('canvas');c.width=c.height=512;let cv=c,x=c.getContext('2d'),LD0=null;ATILES.clear();
 const tile=(t,fn)=>{ATILES.add(t);const [cx,cy]=TCELL(t),X=t<64?c.getContext('2d'):x;X.save();X.translate(cx*64+2,cy*64+2);X.scale(60/32,60/32);X.beginPath();X.rect(0,0,32,32);X.clip();fn(X);X.restore();};
 const gutter=t=>{const [cx,cy]=TCELL(t),ox=cx*64,oy=cy*64;x.drawImage(cv,ox+2,oy,1,64,ox,oy,1,64);x.drawImage(cv,ox+2,oy,1,64,ox+1,oy,1,64);x.drawImage(cv,ox+61,oy,1,64,ox+62,oy,1,64);x.drawImage(cv,ox+61,oy,1,64,ox+63,oy,1,64);
  x.drawImage(cv,ox,oy+2,64,1,ox,oy,64,1);x.drawImage(cv,ox,oy+2,64,1,ox,oy+1,64,1);x.drawImage(cv,ox,oy+61,64,1,ox,oy+62,64,1);x.drawImage(cv,ox,oy+61,64,1,ox,oy+63,64,1);};
 const speck=(x,n,cols,w=1)=>{x.save();x.globalAlpha=0.45;for(let i=0;i<n;i++){x.fillStyle=cols[srand()*cols.length|0];x.fillRect(srand()*32,srand()*32,w+(srand()*2|0),w);}x.restore();};
 const blob=(x,cx,cy,r)=>{x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();};
 tile(0,x=>{x.fillStyle='#fff';x.fillRect(0,0,32,32);});
 tile(1,x=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#1d1a24':'#d9d4de';x.fillRect(i*16,j*16,16,16);}speck(x,70,['#8a8590','#2c2833','#b9b3bf','#494350']);});
 tile(2,x=>{x.fillStyle='#8e2a66';x.fillRect(0,0,32,32);for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle='#e0579f';x.fillRect(i*16+1,j*16+1,14,14);x.fillStyle='#f28cc4';x.fillRect(i*16+1,j*16+1,14,2);}speck(x,30,['#c94a8c','#ff9fd0']);});
 tile(3,x=>{x.fillStyle='#165a63';x.fillRect(0,0,32,32);x.fillStyle='#22808b';for(let i=0;i<4;i++)for(let j=0;j<4;j++){if((i+j)%2===0){x.beginPath();x.moveTo(i*8+4,j*8);x.lineTo(i*8+8,j*8+4);x.lineTo(i*8+4,j*8+8);x.lineTo(i*8,j*8+4);x.fill();}}speck(x,60,['#0f454c','#2a96a2']);});
 tile(4,x=>{const cols=['#7a4a2a','#6b3f22','#835333','#714527'];for(let r=0;r<4;r++){x.fillStyle=cols[r];x.fillRect(0,r*8,32,8);x.fillStyle='#3a2212';x.fillRect(0,r*8+7,32,1);x.fillRect((r*11)%32,r*8,1,8);}speck(x,40,['#5a3519','#94613d']);});
 tile(5,x=>{x.fillStyle='#e294bb';x.fillRect(0,0,32,32);speck(x,90,['#d482ad','#f0aed0','#c97aa3']);x.fillStyle='#2bb7b9';x.fillRect(0,26,32,6);x.fillStyle='#1d8a8c';x.fillRect(0,26,32,1);x.fillStyle='#fff0f7';x.fillRect(0,0,32,2);});
 tile(6,x=>{x.fillStyle='#2e2438';x.fillRect(0,0,32,32);x.fillStyle='#4b3b5b';for(let r=0;r<4;r++)for(let i=0;i<3;i++){x.fillRect(((r%2)*6+i*12)%32,r*8+1,10,6);}speck(x,40,['#3a2e47','#5c4a6e']);});
 tile(7,x=>{x.fillStyle='#2a2830';x.fillRect(0,0,32,32);speck(x,140,['#34323b','#1f1e24','#403d48']);});
 const red=['#8f0b10','#a80f15','#7a070b'];
 tile(8,x=>{x.fillStyle=red[0];blob(x,16,16,8.5);for(let i=0;i<14;i++){const a=srand()*TAU,d=4+srand()*9;x.fillStyle=red[i%3];blob(x,16+Math.cos(a)*d,16+Math.sin(a)*d,1.5+srand()*3.5);}for(let i=0;i<10;i++){const a=srand()*TAU,d=11+srand()*4;blob(x,16+Math.cos(a)*d,16+Math.sin(a)*d,0.9+srand());}});
 tile(9,x=>{for(let i=0;i<26;i++){const t=srand();x.fillStyle=red[i%3];blob(x,3+t*27,16+(srand()-0.5)*(4+t*18),(1-t)*4.5+0.9);}x.fillStyle=red[1];x.fillRect(2,14,22,3);});
 tile(10,x=>{for(let i=0;i<9;i++){x.fillStyle=red[i%3];blob(x,6+srand()*20,6+srand()*20,1.2+srand()*3);}});
 tile(11,x=>{x.fillStyle='#4f9a5c';x.fillRect(0,0,32,32);x.fillStyle='#d9efd2';x.fillRect(12,0,8,32);x.fillStyle='#2f6b3a';x.fillRect(2,4,6,24);x.fillRect(24,4,6,24);});
 tile(12,x=>{x.fillStyle='#38a3a6';x.fillRect(0,0,32,32);speck(x,90,['#2f9093','#4dbcbf','#2a8285']);x.fillStyle='#ff4fa6';x.fillRect(0,26,32,6);x.fillStyle='#c22f7d';x.fillRect(0,26,32,1);x.fillStyle='#d7fbfb';x.fillRect(0,0,32,2);});
 tile(13,x=>{x.fillStyle='#4e3022';x.fillRect(0,0,32,32);x.fillStyle='#5f3b2a';for(let i=0;i<4;i++)x.fillRect(i*8+1,3,6,20);x.fillStyle='#2a170e';x.fillRect(0,24,32,8);x.fillStyle='#c9a24a';x.fillRect(0,24,32,1);speck(x,30,['#3d2419','#6e4632']);});
 tile(14,x=>{x.fillStyle='#e8e4ea';x.fillRect(0,0,32,32);x.strokeStyle='#b9b1c2';x.beginPath();x.moveTo(0,8);x.bezierCurveTo(10,4,20,20,32,14);x.stroke();x.fillStyle='#c9c2cf';x.fillRect(0,15,32,1);x.fillRect(15,0,1,32);});
 /* 15: paisley shirt */
 tile(15,x=>{x.fillStyle='#6a4ca8';x.fillRect(0,0,32,32);for(let i=0;i<7;i++){const cx=srand()*32,cy=srand()*32;x.fillStyle='#d8c8f2';blob(x,cx,cy,2.6);x.fillStyle='#3b2770';blob(x,cx+1,cy+1,1.2);x.fillStyle='#e9b86a';x.fillRect(cx+2,cy-3,1,2);}speck(x,40,['#8f74cf','#4a3488']);});
 /* 16: stipple shadow */
 tile(16,x=>{for(let i=0;i<32;i++)for(let j=0;j<32;j++){const d=Math.hypot(i-15.5,j-15.5);if(d<15&&((i+j)%2===0||d<8))x.fillStyle='#000',x.fillRect(i,j,1,1);}});
 /* 17: felt */
 tile(17,x=>{x.fillStyle='#1c6b3a';x.fillRect(0,0,32,32);speck(x,60,['#17592f','#22803f']);});
 /* 18: sheets */
 tile(18,x=>{x.fillStyle='#ece8f0';x.fillRect(0,0,32,32);x.fillStyle='#d6cfe0';for(let i=0;i<4;i++)x.fillRect(0,i*8+3,32,1);});
 /* 19 rug */
 tile(19,x=>{x.fillStyle='#7a1622';x.fillRect(0,0,32,32);x.fillStyle='#d9a441';x.fillRect(1,1,30,2);x.fillRect(1,29,30,2);x.fillRect(1,1,2,30);x.fillRect(29,1,2,30);x.fillStyle='#2a0a12';for(let i=0;i<3;i++)for(let j=0;j<3;j++){x.beginPath();x.moveTo(8+i*8,5+j*8);x.lineTo(11+i*8,8+j*8);x.lineTo(8+i*8,11+j*8);x.lineTo(5+i*8,8+j*8);x.fill();}x.fillStyle='#e0b860';for(let i=0;i<3;i++)for(let j=0;j<3;j++)x.fillRect(7+i*8,7+j*8,2,2);});
 tile(20,x=>{x.fillStyle='#fff';x.fillRect(0,0,32,32);});
 tile(21,x=>{const gr=x.createLinearGradient(0,0,0,32);gr.addColorStop(0,'#0a0c2a');gr.addColorStop(1,'#3a1048');x.fillStyle=gr;x.fillRect(0,0,32,32);x.fillStyle='#e8e0f0';x.fillRect(24,4,3,3);
  for(let i=0;i<8;i++){const w=3+srand()*4,h=8+srand()*16,bx=i*4.2;x.fillStyle='#05060f';x.fillRect(bx,32-h,w,h);x.fillStyle='#ffd36b';for(let k=0;k<5;k++)if(srand()<0.6)x.fillRect(bx+1+(srand()*(w-1)|0),32-h+2+(srand()*(h-3)|0),1,1);}x.fillStyle='#1a1420';x.fillRect(15,0,2,32);x.fillRect(0,15,32,1);});
 tile(22,x=>{for(let i=0;i<8;i++){x.fillStyle=['#2a0a3a','#5a1a5a','#a02a6a','#e04a7a','#ff7a5a','#ffb04a','#ffd36b','#ffe8a0'][i];x.fillRect(0,i*4,32,4);}x.fillStyle='#ffd36b';x.beginPath();x.arc(16,22,8,0,TAU);x.fill();x.fillStyle='#e04a7a';for(let i=0;i<4;i++)x.fillRect(6,20+i*3,20,1);x.fillStyle='#120818';x.fillRect(0,27,32,5);x.fillRect(22,10,2,18);for(let i=0;i<5;i++){x.save();x.translate(23,10);x.rotate(i*1.25-2.5);x.fillRect(0,-1,9,2);x.restore();}});
 tile(23,x=>{x.fillStyle='#1a0830';x.fillRect(0,0,32,32);x.strokeStyle='#ff2d95';x.lineWidth=1;for(let i=0;i<6;i++){x.beginPath();x.moveTo(0,18+i*i*0.6);x.lineTo(32,18+i*i*0.6);x.stroke();}for(let i=-4;i<=4;i++){x.beginPath();x.moveTo(16,16);x.lineTo(16+i*8,32);x.stroke();}x.fillStyle='#2de2e6';x.beginPath();x.moveTo(2,17);x.lineTo(10,7);x.lineTo(16,13);x.lineTo(22,5);x.lineTo(30,17);x.fill();x.fillStyle='#fff';x.fillRect(3,2,26,2);});
 tile(24,x=>{x.fillStyle='#1f3a2a';x.fillRect(0,0,32,32);x.fillStyle='#3a6a4a';x.fillRect(0,18,32,14);x.fillStyle='#d9b060';x.beginPath();x.arc(22,10,4,0,TAU);x.fill();x.fillStyle='#14281c';x.beginPath();x.moveTo(0,20);x.lineTo(8,12);x.lineTo(14,18);x.lineTo(20,13);x.lineTo(32,21);x.lineTo(32,24);x.lineTo(0,24);x.fill();});
 tile(25,x=>{x.fillStyle='#050510';x.fillRect(0,0,32,32);const cs=['#ff3fa4','#2de2e6','#ffd36b','#7dff9a'];for(let r=0;r<3;r++)for(let i=0;i<5;i++){x.fillStyle=cs[r];x.fillRect(3+i*6,4+r*5,3,2);x.fillRect(4+i*6,6+r*5,1,1);}x.fillStyle='#fff';x.fillRect(14,26,4,2);x.fillRect(15,25,2,1);x.fillStyle='#ffd36b';x.fillRect(2,1,10,1);});
 tile(26,x=>{for(let i=0;i<32;i++)for(let j=0;j<32;j++){const v=90+srand()*120;x.fillStyle=`rgb(${v*0.6|0},${v*0.75|0},${v})`;x.fillRect(i,j,1,1);}x.fillStyle='rgba(0,0,0,.35)';for(let j=0;j<32;j+=2)x.fillRect(0,j,32,1);});
 tile(29,x=>{x.fillStyle='#d23a5a';x.fillRect(0,0,32,32);for(let i=0;i<6;i++){const cx=srand()*32,cy=srand()*32;x.fillStyle='#ffe9a8';for(let k=0;k<5;k++){const a=k*TAU/5;blob(x,cx+Math.cos(a)*2.4,cy+Math.sin(a)*2.4,1.6);}x.fillStyle='#ffb020';blob(x,cx,cy,1.2);}x.fillStyle='#2a8a4a';for(let i=0;i<7;i++)x.fillRect(srand()*32|0,srand()*32|0,4,2);});
 tile(30,x=>{x.fillStyle='#b8b8c2';x.fillRect(0,0,32,32);x.fillStyle='#ffffff';for(let i=0;i<32;i+=4)x.fillRect(i,0,1,32);});
 tile(31,x=>{x.fillStyle='#5a6a3a';x.fillRect(0,0,32,32);for(let i=0;i<14;i++){x.fillStyle=['#3a4a2a','#7a7a4a','#2a2a1a'][i%3];blob(x,srand()*32,srand()*32,2+srand()*4);}});
 tile(32,x=>{x.fillStyle='#ffffff';x.fillRect(0,0,32,32);x.strokeStyle='#2a4a6a';x.lineWidth=2;x.beginPath();x.moveTo(4,4);x.bezierCurveTo(20,0,8,18,26,14);x.stroke();x.beginPath();x.arc(12,24,5,0,TAU);x.stroke();x.fillStyle='#a02a3a';x.beginPath();x.moveTo(22,20);x.lineTo(28,24);x.lineTo(22,28);x.fill();x.fillStyle='#2a4a6a';x.fillRect(4,12,3,3);});
 tile(33,x=>{x.fillStyle='#ece4ea';x.fillRect(0,0,32,32);x.fillStyle='#d8ccd6';x.fillRect(0,0,32,2);x.fillRect(0,15,32,2);for(let r=0;r<2;r++)for(let i=0;i<4;i++){x.fillStyle=srand()<0.35?'#ffe08a':'#203050';x.fillRect(2+i*8,4+r*16,5,8);x.fillStyle='#ffffff';x.fillRect(2+i*8,4+r*16,5,1);}});
 tile(34,x=>{x.fillStyle='#4a4650';x.fillRect(0,0,32,32);speck(x,120,['#3a3640','#5a5660','#2e2a34']);x.fillStyle='#8a8894';x.fillRect(4,6,9,7);x.fillStyle='#6a6874';x.fillRect(5,7,7,2);x.fillStyle='#2a2830';x.fillRect(20,18,6,6);});
 tile(35,x=>{const gr=x.createLinearGradient(0,0,32,32);gr.addColorStop(0,'#1c4a86');gr.addColorStop(0.5,'#3a86c0');gr.addColorStop(1,'#1a3466');x.fillStyle=gr;x.fillRect(0,0,32,32);for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(srand()<0.3){x.fillStyle='#ffe9a8';x.fillRect(i*8+1,j*8+1,6,6);}
  x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.moveTo(0,10);x.lineTo(10,0);x.lineTo(16,0);x.lineTo(0,16);x.fill();x.fillStyle='#d9b060';for(let i=0;i<32;i+=8){x.fillRect(i,0,1,32);x.fillRect(0,i,32,1);}});
 tile(36,x=>{x.fillStyle='#1a1820';x.fillRect(0,0,32,32);x.strokeStyle='#d9b060';x.lineWidth=2;x.beginPath();x.arc(16,16,11,0,TAU);x.stroke();x.fillStyle='#d9b060';x.fillRect(11,10,2,12);x.fillRect(19,10,2,12);x.fillRect(11,15,10,2);});
 tile(37,x=>{x.fillStyle='#cfc3cb';x.fillRect(0,0,32,32);speck(x,50,['#bfb3bb','#ddd3db']);x.fillStyle='#a99ca6';x.fillRect(0,15,32,1);x.fillRect(15,0,1,32);});
 tile(38,x=>{x.fillStyle='#e8d0a0';x.fillRect(0,0,32,32);speck(x,140,['#d8bc88','#f4e0b4','#c8ac78']);});
 tile(39,x=>{x.fillStyle=ART_PASTEL?'#1f9fb4':'#0b3a6c';x.fillRect(0,0,32,32);for(let i=0;i<12;i++){x.fillStyle=ART_PASTEL?(i%3?'#5cd0d4':'#d8fbf4'):i%3?'#2a78b4':'#8ad0f0';x.fillRect(srand()*28|0,srand()*32|0,4+srand()*6|0,1);}});
 tile(40,x=>{x.fillStyle='#b8902e';x.fillRect(0,0,32,32);x.fillStyle='#e0bc5a';x.fillRect(2,4,13,27);x.fillRect(17,4,13,27);x.fillStyle='#7a5a14';x.fillRect(15,4,2,28);x.fillStyle='#1a1418';x.fillRect(10,0,12,3);x.fillStyle='#ff4040';x.fillRect(14,1,4,1);});
 tile(41,x=>{x.fillStyle='#f1e8dc';x.fillRect(0,0,32,32);x.strokeStyle='#cdbca6';x.lineWidth=1;for(let i=0;i<3;i++){x.beginPath();x.moveTo(srand()*32,0);x.bezierCurveTo(srand()*32,10,srand()*32,22,srand()*32,32);x.stroke();}x.strokeStyle='#d9b060';x.beginPath();x.moveTo(0,srand()*32);x.lineTo(32,srand()*32);x.stroke();x.fillStyle='#e2d6c6';x.fillRect(0,31,32,1);x.fillRect(31,0,1,32);});
 tile(42,x=>{x.fillStyle='#0a1226';x.fillRect(0,0,32,32);for(let i=0;i<7;i++){const w=3+srand()*4,h=6+srand()*18;x.fillStyle='#050812';x.fillRect(i*4.6,32-h,w,h);x.fillStyle='#ffd36b';for(let k=0;k<4;k++)if(srand()<0.6)x.fillRect(i*4.6+1+(srand()*(w-1)|0),32-h+2+(srand()*(h-3)|0),1,1);}x.fillStyle='rgba(120,180,255,.15)';x.fillRect(0,0,32,12);x.fillStyle='#c9a24a';x.fillRect(0,0,2,32);x.fillRect(30,0,2,32);x.fillRect(0,0,32,2);});
 tile(43,x=>{x.fillStyle='#16141a';x.fillRect(0,0,32,32);x.strokeStyle='#34303c';for(let i=0;i<3;i++){x.beginPath();x.moveTo(0,srand()*32);x.bezierCurveTo(10,srand()*32,22,srand()*32,32,srand()*32);x.stroke();}x.fillStyle='#c9a24a';x.fillRect(0,0,32,1);x.fillRect(0,0,1,32);});
 tile(44,x=>{x.fillStyle='#ececec';x.fillRect(0,0,32,32);for(let j=0;j<32;j++)for(let i=0;i<32;i++){if((i+j)%4===0){x.fillStyle='#e2e2e2';x.fillRect(i,j,1,1);}else if((i+j)%4===2){x.fillStyle='#f2f2f2';x.fillRect(i,j,1,1);}}
  x.strokeStyle='rgba(170,170,170,.35)';x.lineWidth=1;for(let k=0;k<3;k++){x.beginPath();const y0=srand()*32;x.moveTo(0,y0);x.bezierCurveTo(10,y0+srand()*8-4,22,y0+srand()*8-4,32,y0+srand()*6-3);x.stroke();}});
 tile(45,x=>{x.fillStyle='#f0f0f0';x.fillRect(0,0,32,32);for(let k=0;k<26;k++){x.fillStyle=srand()<0.5?'rgba(220,205,205,.5)':'rgba(255,250,250,.5)';blob(x,srand()*32,srand()*32,1+srand()*3);}speck(x,40,['#e4e0e0','#f8f6f6']);});
 tile(46,x=>{x.fillStyle='#d2d2d6';x.fillRect(0,0,32,32);for(let j=0;j<32;j++){x.fillStyle=srand()<0.5?'#c2c2c8':'#e0e0e4';x.fillRect(0,j,32,1);}x.strokeStyle='#f4f4f8';for(let k=0;k<4;k++){x.beginPath();const a=srand()*32,b=srand()*32;x.moveTo(a,b);x.lineTo(a+6,b+2);x.stroke();}});
 tile(47,x=>{x.fillStyle='#3e4e60';const c=[[16,16,10],[10,13,6],[22,19,7],[15,23,6],[20,10,5]];for(const q of c)blob(x,q[0],q[1],q[2]+1);x.fillStyle='#151d2a';for(const q of c)blob(x,q[0],q[1],q[2]);x.fillStyle='#22324a';blob(x,13,13,3);});
 tile(49,x=>{const r=['#8f0b10','#a80f15','#6a050a'];x.fillStyle=r[0];blob(x,16,16,6);for(let i=0;i<12;i++){const a=srand()*TAU,L=7+srand()*8;x.strokeStyle=r[i%3];x.lineWidth=1+srand()*2;x.beginPath();x.moveTo(16,16);x.lineTo(16+Math.cos(a)*L,16+Math.sin(a)*L);x.stroke();x.fillStyle=r[i%3];blob(x,16+Math.cos(a)*(L+1.5),16+Math.sin(a)*(L+1.5),1+srand()*1.4);}});
 tile(50,x=>{const r=['#8f0b10','#a80f15','#6a050a'];for(let i=0;i<40;i++){const t=srand();x.fillStyle=r[i%3];blob(x,2+t*29,16+(srand()-0.5)*(3+t*16),Math.max(0.6,(1-t)*3.5));}x.fillStyle=r[1];x.beginPath();x.moveTo(1,13);x.lineTo(22,15.5);x.lineTo(1,19);x.fill();});
 tile(51,x=>{const r=['#8f0b10','#a80f15','#6a050a'];for(let i=0;i<28;i++){x.fillStyle=r[i%3];blob(x,4+srand()*24,4+srand()*24,0.6+srand()*1.8);}x.fillStyle=r[0];blob(x,16,16,3.5);});
 tile(52,x=>{x.fillStyle='#8f0b10';x.beginPath();x.moveTo(6,0);x.lineTo(26,0);x.lineTo(19,6);x.lineTo(17.5,26);x.lineTo(14.5,26);x.lineTo(13,6);x.closePath();x.fill();x.fillStyle='#a80f15';blob(x,16,28,3.2);x.fillStyle='#6a050a';x.fillRect(15,4,1,20);});
 tile(53,x=>{x.fillStyle='#8a5a32';x.fillRect(0,0,32,32);for(let r=0;r<4;r++){x.fillStyle=['#7a4e2a','#8e5e36','#80542e','#946238'][r];x.fillRect(3,3+r*6.5,26,6);x.fillStyle='#4a2c14';x.fillRect(3,8.5+r*6.5,26,0.8);}
  x.fillStyle='#3e2410';x.fillRect(0,0,32,3);x.fillRect(0,29,32,3);x.fillRect(0,0,3,32);x.fillRect(29,0,3,32);x.save();x.translate(16,16);x.rotate(0.78);x.fillRect(-22,-1.5,44,3);x.restore();
  x.fillStyle='#c8a070';for(const [a,b] of [[1,1],[29,2],[2,28],[28,29],[14,1],[30,15]])x.fillRect(a,b,2+srand()*2,1+srand()*2);x.fillStyle='rgba(20,10,5,.5)';x.font='bold 8px monospace';x.fillText('86',19,26);speck(x,40,['#6a4224','#9a6a42']);});
 tile(6,x=>{x.fillStyle='#3a2f3e';x.fillRect(0,0,32,32);for(let r=0;r<5;r++)for(let i=-1;i<3;i++){const ox=(r%2)*7+i*14,v=srand();x.fillStyle=v<0.3?'#5e4a62':v<0.6?'#544258':v<0.85?'#4a3a4e':'#66506a';x.fillRect(ox+1,r*6.4+1,12,5);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(ox+1,r*6.4+1,12,1);}
  speck(x,70,['#2c2430','#605066','#463a4a']);x.fillStyle='rgba(10,5,15,.35)';x.fillRect(5,18,3,14);x.fillRect(24,10,2,22);});
 tile(5,x=>{x.fillStyle='#c97aa3';x.fillRect(0,0,32,26);for(let r=0;r<4;r++)for(let i=-1;i<3;i++){const ox=(r%2)*7+i*14,v=srand();x.fillStyle=v<0.3?'#e294bb':v<0.6?'#dc8cb4':v<0.85?'#e89cc2':'#d684ad';x.fillRect(ox+1,r*6.5+1,12,5.2);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(ox+1,r*6.5+1,12,1);}
  x.fillStyle='#2bb7b9';x.fillRect(0,26,32,6);x.fillStyle='#1d8a8c';x.fillRect(0,26,32,1);x.fillStyle='#fff0f7';x.fillRect(0,0,32,1);});
 tile(12,x=>{x.fillStyle='#2a8285';x.fillRect(0,0,32,26);for(let r=0;r<4;r++)for(let i=-1;i<3;i++){const ox=(r%2)*7+i*14,v=srand();x.fillStyle=v<0.3?'#38a3a6':v<0.6?'#33989b':v<0.85?'#42b0b3':'#2f8f92';x.fillRect(ox+1,r*6.5+1,12,5.2);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(ox+1,r*6.5+1,12,1);}
  x.fillStyle='#ff4fa6';x.fillRect(0,26,32,6);x.fillStyle='#c22f7d';x.fillRect(0,26,32,1);x.fillStyle='#d7fbfb';x.fillRect(0,0,32,1);});
 tile(54,x=>{const gr=x.createLinearGradient(0,0,0,32);gr.addColorStop(0,'#0e0626');gr.addColorStop(0.35,'#3a1458');gr.addColorStop(0.65,'#b23474');gr.addColorStop(0.9,'#ff7a5a');gr.addColorStop(1,'#ffb060');x.fillStyle=gr;x.fillRect(0,0,32,32);x.fillStyle='#fff';for(let i=0;i<10;i++)x.fillRect(srand()*32|0,srand()*9|0,1,1);});
 tile(55,x=>{const gr=x.createLinearGradient(0,0,0,32);gr.addColorStop(0,'#0a0c2a');gr.addColorStop(1,'#4a1458');x.fillStyle=gr;x.fillRect(0,0,32,32);x.fillStyle='#fff';for(let i=0;i<8;i++)x.fillRect(srand()*32|0,srand()*10|0,1,1);
  for(let i=0;i<10;i++){const w=2+srand()*3,h=6+srand()*14,bx=i*3.3;x.fillStyle='#07081a';x.fillRect(bx,32-h,w,h);x.fillStyle='#ffd36b';for(let k=0;k<4;k++)if(srand()<0.6)x.fillRect(bx+(srand()*w|0),32-h+2+(srand()*(h-3)|0),1,1);}});
 tile(44,x=>{x.fillStyle='#ececec';x.fillRect(0,0,32,32);x.strokeStyle='rgba(120,120,130,.07)';x.lineWidth=0.6;for(let k=-32;k<32;k+=1.5){x.beginPath();x.moveTo(k,0);x.lineTo(k+32,32);x.stroke();}
  x.filter='blur(1.4px)';x.lineCap='round';for(let k=0;k<3;k++){const x0=srand()*32;x.strokeStyle='rgba(140,140,150,.16)';x.lineWidth=2.2;x.beginPath();x.moveTo(x0,-2);x.bezierCurveTo(x0+6,10,x0-4,20,x0+3,34);x.stroke();x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=1.2;x.beginPath();x.moveTo(x0+2,-2);x.bezierCurveTo(x0+8,10,x0-2,20,x0+5,34);x.stroke();}x.filter='none';});
 tile(56,x=>{const gr=x.createLinearGradient(0,0,0,32);gr.addColorStop(0,'#ffffff');gr.addColorStop(0.45,'#f1f1f4');gr.addColorStop(0.5,'#fbfbfd');gr.addColorStop(1,'#dcdce2');x.fillStyle=gr;x.fillRect(0,0,32,32);});
 tile(57,x=>{const gr=x.createLinearGradient(0,0,0,32);gr.addColorStop(0,'#2a3350');gr.addColorStop(1,'#07090f');x.fillStyle=gr;x.fillRect(0,0,32,32);x.fillStyle='rgba(190,210,255,.16)';x.beginPath();x.moveTo(6,0);x.lineTo(13,0);x.lineTo(4,32);x.lineTo(-3,32);x.fill();x.beginPath();x.moveTo(17,0);x.lineTo(19,0);x.lineTo(10,32);x.lineTo(8,32);x.fill();});
 tile(58,x=>{const gr=x.createLinearGradient(0,0,0,32);gr.addColorStop(0,'#fbfcff');gr.addColorStop(0.3,'#a6acb8');gr.addColorStop(0.48,'#ffffff');gr.addColorStop(0.55,'#5d636e');gr.addColorStop(1,'#d9dde6');x.fillStyle=gr;x.fillRect(0,0,32,32);});
 tile(59,x=>{x.fillStyle='#17171a';x.fillRect(0,0,32,32);x.strokeStyle='#26262b';x.lineWidth=1.2;for(let k=-32;k<32;k+=4){x.beginPath();x.moveTo(k,0);x.lineTo(k+10,32);x.stroke();}});
 tile(60,x=>{x.fillStyle='#1c1e22';x.fillRect(0,0,32,32);for(let i=1;i<32;i+=3){const gr=x.createLinearGradient(i,0,i+2,0);gr.addColorStop(0,'#8a909a');gr.addColorStop(0.5,'#ffffff');gr.addColorStop(1,'#7a808a');x.fillStyle=gr;x.fillRect(i,0,2,32);}});
 for(const t of [5,12])tile(t,x=>{x.strokeStyle='rgba(60,30,50,.5)';x.lineWidth=1;x.beginPath();let px=srand()*32,py=0;x.moveTo(px,py);for(let k=0;k<6;k++){px+=srand()*8-4;py+=4+srand()*3;x.lineTo(px,py);}x.stroke();
  x.fillStyle='rgba(70,50,40,.18)';blob(x,srand()*32,10+srand()*12,4+srand()*4);x.fillStyle='rgba(40,30,30,.25)';x.fillRect(srand()*28,12,1,14);});
 tile(28,x=>{x.fillStyle='#200810';x.fillRect(0,0,32,32);const cs=['#e02a3a','#2a8ae0','#ffd36b','#2ae07a','#ff7a2a'];for(let r=0;r<5;r++)for(let i=0;i<5;i++){x.fillStyle=cs[(r+i)%5];x.fillRect(2+i*6,2+r*6,4,4);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(2+i*6,2+r*6,1,4);}});
 /* safehouse surfaces: 27 motel linoleum, 48 motel wallpaper, 61 studio terrazzo, 62 studio stucco, 63 penthouse marble */
 tile(27,x=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#7a6c50':'#b2a88c';x.fillRect(i*16,j*16,16,16);}
  x.fillStyle='rgba(35,25,12,.5)';for(let i=0;i<=2;i++){x.fillRect(i*16-0.4,0,0.8,32);x.fillRect(0,i*16-0.4,32,0.8);}
  x.fillStyle='#3e2d1f';x.beginPath();x.moveTo(16.4,16.4);x.lineTo(21,16.4);x.lineTo(16.4,20);x.fill();
  x.filter='blur(2px)';x.fillStyle='rgba(75,48,18,.3)';blob(x,7,23,6);x.fillStyle='rgba(60,50,30,.22)';blob(x,25,6,5);x.filter='none';
  for(let i=0;i<2;i++){const cx=4+srand()*24,cy=4+srand()*24;x.fillStyle='rgba(70,45,20,.5)';blob(x,cx,cy,1.2);x.fillStyle='#160e06';blob(x,cx,cy,0.55);}
  x.strokeStyle='rgba(25,18,8,.6)';x.lineWidth=0.5;x.beginPath();x.moveTo(0,20);x.lineTo(5,19);x.lineTo(9,22);x.lineTo(13,21);x.stroke();
  x.strokeStyle='rgba(20,15,10,.25)';x.lineWidth=0.8;for(let i=0;i<4;i++){const a=srand()*32,b=srand()*32;x.beginPath();x.moveTo(a,b);x.lineTo(a+2+srand()*3,b+srand()*2-1);x.stroke();}
  speck(x,60,['#4a4230','#8a7c60','#a89c80']);});
 tile(48,x=>{x.fillStyle='#b39f63';x.fillRect(0,0,32,32);for(let i=0;i<32;i+=6){x.fillStyle='rgba(115,85,35,.38)';x.fillRect(i,0,2,27);x.fillStyle='rgba(255,240,190,.12)';x.fillRect(i+3.5,0,0.8,27);}
  x.fillStyle='rgba(120,95,45,.5)';for(let r=0;r<5;r++)for(let i=0;i<6;i++)x.fillRect(i*6+3+(r%2)*0.5,r*5+2,0.9,0.9);
  x.filter='blur(2px)';x.fillStyle='rgba(105,65,25,.5)';x.beginPath();x.ellipse(9,1,8,10,0,0,TAU);x.fill();x.fillStyle='rgba(85,50,20,.35)';x.beginPath();x.ellipse(25,0,5,14,0.2,0,TAU);x.fill();
  x.fillStyle='rgba(35,45,20,.55)';for(let i=0;i<7;i++)blob(x,srand()*32,24+srand()*3,1.5+srand()*2.5);x.filter='none';
  x.strokeStyle='rgba(90,55,20,.55)';x.lineWidth=0.6;x.beginPath();x.ellipse(9,1,8,10,0,0.2,Math.PI-0.2);x.stroke();
  x.strokeStyle='rgba(40,28,12,.7)';x.lineWidth=0.5;x.beginPath();x.moveTo(4,10);x.lineTo(6,14);x.lineTo(5,18);x.lineTo(8,22);x.stroke();
  x.fillStyle='#3e2d1c';x.fillRect(0,27,32,5);x.fillStyle='#5a4228';x.fillRect(0,27,32,1);x.fillStyle='rgba(15,10,5,.6)';x.fillRect(11,28,5,1);x.fillRect(24,29,3,1);
  speck(x,110,['#9c8a52','#c8b478','#7a6838','#5a4a28']);});
 tile(61,x=>{x.fillStyle='#e9dfe0';x.fillRect(0,0,32,32);x.fillStyle='#efaec4';x.beginPath();x.moveTo(16,1.5);x.lineTo(30.5,16);x.lineTo(16,30.5);x.lineTo(1.5,16);x.closePath();x.fill();
  x.strokeStyle='#ffffff';x.lineWidth=0.8;x.stroke();x.fillStyle='#f6cdda';x.beginPath();x.moveTo(16,8);x.lineTo(24,16);x.lineTo(16,24);x.lineTo(8,16);x.closePath();x.fill();
  x.fillStyle='#4cc9c6';for(const [a,b] of [[0,0],[32,0],[0,32],[32,32]]){x.beginPath();x.moveTo(a,b-3);x.lineTo(a+3,b);x.lineTo(a,b+3);x.lineTo(a-3,b);x.closePath();x.fill();}
  speck(x,40,['#ffffff','#f0d8e0','#e8e0e6']);const gr=x.createLinearGradient(0,0,32,32);gr.addColorStop(0,'rgba(255,255,255,.25)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);});
 tile(62,x=>{x.fillStyle='#f5c3cc';x.fillRect(0,0,32,32);speck(x,140,['#eeb2bf','#fbd5dc','#e7abb8']);
  x.fillStyle='#fffafc';x.fillRect(0,0,32,2.2);x.fillStyle='#34c3c1';x.fillRect(0,3,32,2.2);x.fillStyle='#fffafc';x.fillRect(0,6,32,1);x.fillStyle='#34c3c1';x.fillRect(0,8,32,0.8);x.fillStyle='#ff6fae';x.fillRect(0,9.6,32,0.5);
  for(let i=2;i<32;i+=8){x.fillStyle='rgba(255,255,255,.35)';x.fillRect(i,11,1,14);x.fillStyle='rgba(200,120,140,.25)';x.fillRect(i+1,11,0.6,14);}
  x.fillStyle='#fffafc';x.fillRect(0,26,32,6);x.fillStyle='#34c3c1';x.fillRect(0,26,32,1.2);x.fillStyle='#ddd6e2';x.fillRect(0,31,32,1);});
 tile(63,x=>{const gr=x.createLinearGradient(0,0,32,32);gr.addColorStop(0,'#f6f3ee');gr.addColorStop(1,'#e8e2da');x.fillStyle=gr;x.fillRect(0,0,32,32);
  x.filter='blur(1.1px)';x.lineCap='round';for(let k=0;k<3;k++){x.strokeStyle=k<1?'rgba(110,105,115,.32)':'rgba(150,140,140,.2)';x.lineWidth=k<1?1:0.5;x.beginPath();const y0=4+k*11+srand()*4;x.moveTo(-2,y0);x.bezierCurveTo(10,y0+srand()*10-5,20,y0+srand()*10-5,34,y0+srand()*8-4);x.stroke();}x.filter='none';
  x.strokeStyle='rgba(201,162,74,.6)';x.lineWidth=0.4;x.beginPath();x.moveTo(6,33);x.bezierCurveTo(11,22,9,14,19,7);x.lineTo(24,-1);x.stroke();
  x.fillStyle='#c9a24a';x.fillRect(0,0,32,0.8);x.fillRect(0,0,0.8,32);});
 {/* post-pass touches legacy ids only, which all live in the top-left 512² quadrant */const id=x.getImageData(0,0,512,512),D=id.data;LD0=D;const T=(t,fn)=>{const [cx,cy]=TCELL(t),ox=cx*64+2,oy=cy*64+2;for(let j=0;j<60;j++)for(let i=0;i<60;i++)fn(((oy+j)*512+ox+i)*4,i*32/60,j*32/60);};for(const t of [11,56,57,58,60])T(t,k=>{if(D[k+3]>128)D[k+3]=222;});
  for(const t of [8,9,10,47,49,50,51,52])T(t,k=>{if(D[k+3]>128)D[k+3]=210;});
  for(const t of [5,6,12,13,48,62])T(t,(k,i,j)=>{const g=j>20?(j-20)/11:0,nz=((i*73+j*151)%17)/17;const f=1-g*g*0.6-nz*g*0.15;D[k]*=f;D[k+1]*=f;D[k+2]*=f;});
  x.putImageData(id,0,0);}
 for(let t=0;t<64;t++)gutter(t);
 /* mirror source: the post-pass data with the same gutter copies done in JS (only feeds the mirror quadrants) */
 const gutD=(d,W,t)=>{const [cx,cy]=TCELL(t),ox=cx*64,oy=cy*64,px=(i,j)=>((oy+j)*W+ox+i)*4,cp=(a,b)=>{d[b]=d[a];d[b+1]=d[a+1];d[b+2]=d[a+2];d[b+3]=d[a+3];};
  for(let j=0;j<64;j++){cp(px(2,j),px(0,j));cp(px(2,j),px(1,j));cp(px(61,j),px(62,j));cp(px(61,j),px(63,j));}
  for(let i=0;i<64;i++){cp(px(i,2),px(i,0));cp(px(i,2),px(i,1));cp(px(i,61),px(i,62));cp(px(i,61),px(i,63));}};
 for(let t=0;t<64;t++)gutD(LD0,512,t);
 const o=new ImageData(ATLAS,ATLAS),d=o.data,M=ATLAS-1,s=LD0;
 for(let j=0;j<ATLAS;j++){const sj=j<512?j:M-j;for(let i=0;i<ATLAS;i++){const si=i<512?i:M-i,k=(j*ATLAS+i)*4,l=(sj*512+si)*4;d[k]=s[l];d[k+1]=s[l+1];d[k+2]=s[l+2];d[k+3]=s[l+3];}}
 const legacy=new Set(ATILES),A=document.createElement('canvas');A.width=A.height=ATLAS;const ax=A.getContext('2d',{willReadFrequently:true});ax.putImageData(o,0,0);cv=A;x=ax;
 /* W13b variants: base cell copy + marks clipped to the interior (walls keep their top/bottom trims), so edges match */
 const mk={crack:x=>{x.strokeStyle='rgba(20,14,14,.55)';x.lineWidth=0.6;x.beginPath();let px=6+srand()*20,py=5;x.moveTo(px,py);for(let k=0;k<6;k++){px+=srand()*7-3.5;py+=2.5+srand()*2;x.lineTo(px,py);}x.stroke();
   x.strokeStyle='rgba(255,255,255,.12)';x.translate(0.6,0.4);x.stroke();},
  stain:x=>{x.filter='blur(1.6px)';x.fillStyle='rgba(40,26,16,.22)';blob(x,9+srand()*14,9+srand()*14,4+srand()*3);x.fillStyle='rgba(30,22,18,.16)';blob(x,8+srand()*16,8+srand()*16,2+srand()*2);x.filter='none';},
  scuff:x=>{x.lineWidth=0.5;for(let k=0;k<5;k++){const a=6+srand()*18,b=6+srand()*18,r=2+srand()*5,t=srand()*TAU;x.strokeStyle=k%2?'rgba(255,255,255,.14)':'rgba(0,0,0,.18)';x.beginPath();x.arc(a,b,r,t,t+0.8+srand());x.stroke();}},
  chip:x=>{const a=8+srand()*14,b=8+srand()*14;x.fillStyle='rgba(30,24,30,.45)';x.beginPath();x.moveTo(a,b);x.lineTo(a+2.5,b+0.6);x.lineTo(a+0.8,b+2.2);x.fill();mk.crack(x);}};
 VDEF.forEach(([b,kind],i)=>{const [bx,by]=TCELL(b),wall=[5,6,12,13,34,48,62].includes(b);
  tile(64+i,x=>{x.drawImage(A,bx*64+2,by*64+2,60,60,0,0,32,32);x.beginPath();x.rect(3,3,26,wall?21:26);x.clip();mk[kind](x);});});
 /* W13c macro designs on a 64-unit square, drawn once per quarter; wrap() repeats shapes at ±64 so the 2×2 block tiles
    with itself. Randomness comes from ihash (not srand) so every quarter sees the same design. */
 const wrap=(x,f)=>{for(const ox of [-64,0,64])for(const oy of [-64,0,64]){x.save();x.translate(ox,oy);f(x);x.restore();}},
  vein=(x,s,n,col,w,hl)=>wrap(x,x=>{for(let k=0;k<n;k++){let px=ihash(k,1,s)*64,py=ihash(k,2,s)*64,a=ihash(k,3,s)*TAU;x.beginPath();x.moveTo(px,py);
   for(let q=0;q<16;q++){a+=(ihash(k,q+9,s)-0.5)*0.9;px+=Math.cos(a)*5;py+=Math.sin(a)*5;x.lineTo(px,py);}x.lineWidth=w;x.strokeStyle=col;x.stroke();if(hl){x.translate(0.5,0.4);x.lineWidth=w*0.5;x.strokeStyle=hl;x.stroke();}}}),
  spk=(x,s,n,cols)=>wrap(x,x=>{x.globalAlpha=0.45;for(let k=0;k<n;k++){x.fillStyle=cols[k%cols.length];x.fillRect(ihash(k,1,s)*64,ihash(k,2,s)*64,1+(ihash(k,3,s)*2|0),1);}x.globalAlpha=1;});
 const MDES={
  1:x=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#1d1a24':'#d9d4de';x.fillRect(i*16,j*16,16,16);}
   vein(x,41,4,'rgba(118,108,132,.55)',0.8,'rgba(255,255,255,.16)');spk(x,42,260,['#8a8590','#2c2833','#b9b3bf','#494350']);},
  4:x=>{const cols=['#7a4a2a','#6b3f22','#835333','#714527','#7e4e2c','#66401f','#875636','#744828'];
   for(let r=0;r<8;r++){x.fillStyle=cols[r];x.fillRect(0,r*8,64,8);x.lineWidth=0.4;x.strokeStyle='rgba(50,28,14,.4)';
    for(let g=0;g<2;g++){const y=r*8+2+g*3+ihash(r,g,43)*1.5,ph=ihash(r,g+5,43)*TAU;x.beginPath();for(let s=0;s<=64;s+=2)x.lineTo(s,y+Math.sin(s/64*TAU*2+ph)*0.7);x.stroke();}
    x.fillStyle='#3a2212';x.fillRect(0,r*8+7,64,1);x.fillRect((r*23+(ihash(r,9,43)*6|0))%62+1,r*8,1,7);}
   x.fillStyle='rgba(58,32,16,.5)';wrap(x,x=>{for(let k=0;k<3;k++){x.beginPath();x.ellipse(ihash(k,1,44)*64,(ihash(k,2,44)*8|0)*8+3.5,1.6,0.9,0,0,TAU);x.fill();}});
   spk(x,45,160,['#5a3519','#94613d']);},
  14:x=>{x.fillStyle='#e8e4ea';x.fillRect(0,0,64,64);const sh=['#e3dee6','#ece8ef','#e6e1ea','#efebf1'];
   wrap(x,x=>{for(let k=0;k<4;k++){x.fillStyle=sh[k];x.fillRect(16+(k&1)*32,16+(k>>1)*32,32,32);}});
   vein(x,46,3,'rgba(160,150,174,.7)',0.9,'rgba(200,192,210,.5)');vein(x,47,4,'rgba(185,177,194,.5)',0.4);
   x.fillStyle='#c9c2cf';for(const v of [15,47]){x.fillRect(0,v,64,1);x.fillRect(v,0,1,64);}},
  43:x=>{x.fillStyle='#16141a';x.fillRect(0,0,64,64);vein(x,48,5,'#34303c',1,'rgba(120,110,130,.25)');spk(x,49,120,['#221f28','#0e0d12']);
   x.fillStyle='#c9a24a';x.fillRect(0,0,64,1);x.fillRect(0,0,1,64);x.fillStyle='rgba(201,162,74,.35)';x.fillRect(0,32,64,1);x.fillRect(32,0,1,64);}};
 for(const b of MACDEF)for(let q=0;q<4;q++)tile(MACRO[b]+q,x=>{x.translate(-32*(q&1),-32*(q>>1));MDES[b](x);});
 /* street kit (streets.js): facade cells are one cell wide and one storey (WALL_H) tall, painted light so the lot's tint
    colours them; 172-183 (after the grime partner cells) are walls and roofs, 200+ decals, billboards and lit variants. Own RNG, so
    the srand sequence of every other tile stays the same. */
 {let ss=91;const r=()=>{ss=(ss*16807)%2147483647;return ss/2147483647;},R=(x,c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h);},
  dots=(x,n,cols,a=0,b=0,w=32,h=32)=>{for(let i=0;i<n;i++)R(x,cols[i%cols.length],a+r()*w,b+r()*h,1,1);},
  glass=(x,a,b,w,h,lit)=>{const gr=x.createLinearGradient(a,b,a+w,b+h);gr.addColorStop(0,lit?'#ffd58a':'#2a3550');gr.addColorStop(0.55,lit?'#e89a52':'#151a2c');gr.addColorStop(1,lit?'#b8643a':'#0c0f1c');x.fillStyle=gr;x.fillRect(a,b,w,h);
   x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.moveTo(a+w*0.15,b+h);x.lineTo(a+w*0.45,b);x.lineTo(a+w*0.6,b);x.lineTo(a+w*0.3,b+h);x.fill();};
  /* a window: frame, flat glass (dark, or lamp-lit with a blind half down), a highlight along the top, a sill */
  const win=(x,a,b,w,h,lit,fr)=>{R(x,fr||'#ffffff',a-1,b-1,w+2,h+2);R(x,lit?'#ffd98a':'#26324f',a,b,w,h);if(lit){R(x,'#f0b860',a,b,w,h*0.35);R(x,'#c88848',a,b+h*0.35,w,0.6);}else{R(x,'#3a4a6e',a,b,w*0.4,h);}R(x,'rgba(255,255,255,.55)',a,b,w,0.8);R(x,'rgba(0,0,0,.25)',a,b+h+1,w,1);};
  const deco=lit=>x=>{R(x,'#f6f1ea',0,0,32,32);R(x,'#e2dace',0,30,32,2);for(const y of [3,5])R(x,'#e6ded3',0,y,32,1);win(x,4,11,24,10,lit,'#fbf8f3');R(x,'#efe9e0',15.5,11,1,10);R(x,'#cfc5b8',2,8,28,2);R(x,'#ffffff',2,7.4,28,0.8);},
   brick=lit=>x=>{R(x,'#b4644a',0,0,32,32);for(let y=0;y<32;y+=4){R(x,'#94503a',0,y,32,0.8);for(let k=(y/4%2)*4;k<32;k+=8)R(x,'#94503a',k,y,0.8,4);}win(x,9,6,14,18,lit,'#f2ece2');R(x,'#f2ece2',9,14.5,14,1.5);R(x,'#e0d8cc',7,25,18,2);},
   jal=lit=>x=>{R(x,'#f4f2ec',0,0,32,32);R(x,lit?'#ffd98a':'#30384e',5,7,22,14);for(let y=8;y<21;y+=2)R(x,lit?'#e8b060':'#7c97a6',5,y,22,0.8);R(x,'#ffffff',4,6,24,1);R(x,'#d8d4c8',4,21,24,1.2);R(x,'#ffffff',0,26,32,2);R(x,'#c8c4b8',0,28,32,1);for(let k=1;k<32;k+=3)R(x,'#9a98a0',k,23,0.6,3);R(x,'#9a98a0',0,23,32,0.6);},
   glassF=lit=>x=>{R(x,'#2e6f8c',0,0,32,32);R(x,'#4f9bb4',0,0,32,14);if(lit)R(x,'#ffd98a',1,17,14,13);R(x,'rgba(255,255,255,.18)',3,0,6,32);R(x,'#d4dce4',0,0,32,1.2);R(x,'#d4dce4',0,15,32,1.2);R(x,'#d4dce4',0,0,1.2,32);R(x,'#d4dce4',16,0,1,32);},
   stone=lit=>x=>{R(x,'#ece4d2',0,0,32,32);for(let y=0;y<32;y+=5){R(x,'#d6cab2',0,y,32,0.7);for(let k=(y/5%2)*6;k<32;k+=12)R(x,'#d6cab2',k,y,0.7,5);}R(x,'#c8bca4',8,6,16,22);x.fillStyle='#c8bca4';x.beginPath();x.arc(16,7,8,Math.PI,0);x.fill();win(x,10,7,12,19,lit,'#f4ecdc');x.fillStyle=lit?'#ffd98a':'#26324f';x.beginPath();x.arc(16,7.5,6,Math.PI,0);x.fill();R(x,'#f4ecdc',15.4,2,1.2,24);};
  const ST={
  172:deco(false),213:deco(true),173:brick(false),214:brick(true),174:jal(false),215:jal(true),175:glassF(false),217:glassF(true),183:stone(false),216:stone(true),
  /* breeze block screen: the mid-century cross-and-circle pattern */
  176:x=>{R(x,'#4a4452',0,0,32,32);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const a=i*8,b=j*8;R(x,'#f4f0e8',a,b,8,8);x.fillStyle='#4a4452';x.beginPath();x.arc(a+4,b+4,2.6,0,6.3);x.fill();R(x,'#f4f0e8',a+3.4,b,1.2,8);R(x,'#f4f0e8',a,b+3.4,8,1.2);R(x,'#dcd6ca',a,b+7.4,8,0.6);}},
  /* parking deck: concrete spandrel over a dark open bay with a car or two */
  177:x=>{R(x,'#1a1920',0,0,32,32);R(x,'#dcd8d0',0,0,32,6);R(x,'#c4bfb6',0,5,32,1);R(x,'#dcd8d0',0,26,32,6);R(x,'#b0aba2',0,26,32,1);
   const cols=['#c0182a','#2de2e6','#f2f2f2','#ffd36b','#1d3557','#ff6fae'];for(let k=0;k<2;k++)if(r()<0.8){const a=2+k*15+r()*3;R(x,cols[r()*cols.length|0],a,18,11,6);R(x,'#0a0a0e',a+1.5,15.5,8,3);R(x,'#ffeaa0',a,20,1.5,1.2);R(x,'#ffeaa0',a+9.5,20,1.5,1.2);}R(x,'#ffe05a',0,25,32,0.6);},
  /* storefront: warm-lit plate glass, shelf silhouettes, a kick plate */
  178:x=>{R(x,'#b8bec8',0,0,32,32);R(x,'#ffd98a',1.5,1.5,29,24);R(x,'#f0b060',1.5,15,29,10.5);R(x,'rgba(90,40,30,.5)',3,10,26,1);R(x,'rgba(90,40,30,.5)',3,18,26,1);for(let k=0;k<7;k++)R(x,['#c0182a','#2a9da6','#d89a20','#4aa060','#d84a8a'][k%5],4+k*3.6,6.5+(k%2)*8,2.4,3.5);
   x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.moveTo(6,25);x.lineTo(14,1.5);x.lineTo(18,1.5);x.lineTo(10,25);x.fill();R(x,'#7e8490',15.5,1,1,25);R(x,'#3a3840',0,26,32,6);R(x,'#d8dce2',0,26,32,1);},
  /* roller shutter, with a tag sprayed on */
  179:x=>{R(x,'#9da2ab',0,0,32,32);for(let y=0;y<32;y+=2){R(x,'#7f848d',0,y,32,0.6);R(x,'#c4c9d1',0,y+0.7,32,0.4);}R(x,'#5a5e66',0,0,1.5,32);R(x,'#5a5e66',30.5,0,1.5,32);
   x.lineWidth=1.6;x.lineCap='round';const c=['#ff2d95','#2de2e6','#7dff9a','#ffd36b'];x.strokeStyle=c[r()*4|0];x.beginPath();x.moveTo(5,20);for(let k=0;k<6;k++)x.lineTo(7+k*3.5,14+r()*8);x.stroke();R(x,'#3a3e46',0,29,32,3);},
  /* gravel roof: mid grey, fine grain, a hatch */
  180:x=>{R(x,'#8a8690',0,0,32,32);dots(x,140,['#7c7882','#96929c']);R(x,'#6a6670',22,5,6,6);R(x,'#a8a4ae',22,5,6,1);},
  /* membrane roof: pale sheets with tar seams */
  181:x=>{R(x,'#d2d0d6',0,0,32,32);dots(x,50,['#c6c4ca','#dcdade']);R(x,'#8a8690',0,15.5,32,0.8);R(x,'#8a8690',15.5,0,0.8,15.5);R(x,'#8a8690',7,16,0.8,16);R(x,'#8a8690',23,16,0.8,16);},
  /* deco glass block and fluted pier, for a hotel's stair tower */
  182:x=>{R(x,'#f6f1ea',0,0,32,32);for(let k=0;k<3;k++)R(x,'#e2d8cc',2+k*3,0,1,32);for(let k=0;k<3;k++)R(x,'#e2d8cc',23+k*3,0,1,32);
   for(let i=0;i<4;i++)for(let j=0;j<7;j++){R(x,'#a8d8e4',11+i*2.6,2+j*4,2.2,3.4);R(x,'#ffffff',11+i*2.6,2+j*4,2.2,0.6);}},
  /* billboards, two cells each (left, right) */
  200:x=>{const gr=x.createLinearGradient(0,0,0,32);gr.addColorStop(0,'#ff4fa6');gr.addColorStop(0.6,'#ffb36b');gr.addColorStop(1,'#ffe39a');x.fillStyle=gr;x.fillRect(0,0,32,32);x.fillStyle='#ffef7a';x.beginPath();x.arc(30,20,10,0,6.3);x.fill();
   for(let k=0;k<4;k++)R(x,'#ff4fa6',18,16+k*2.6,26,1);R(x,'#1a1030',0,26,32,6);x.fillStyle='#fff';x.font='bold 9px sans-serif';x.fillText('SUN',2,11);x.font='bold 7px sans-serif';x.fillText('COAST',2,20);},
  201:x=>{const gr=x.createLinearGradient(0,0,0,32);gr.addColorStop(0,'#ff4fa6');gr.addColorStop(0.6,'#ffb36b');gr.addColorStop(1,'#ffe39a');x.fillStyle=gr;x.fillRect(0,0,32,32);x.fillStyle='#ffef7a';x.beginPath();x.arc(-2,20,10,0,6.3);x.fill();
   for(let k=0;k<4;k++)R(x,'#ff4fa6',-8,16+k*2.6,14,1);R(x,'#1a1030',0,26,32,6);x.fillStyle='#1a1030';x.font='bold 6px sans-serif';x.fillText('RUM',12,10);x.fillStyle='#2de2e6';x.font='bold 4px sans-serif';x.fillText('ON THE ROCKS',4,31);},
  202:x=>{R(x,'#101018',0,0,32,32);for(let k=0;k<5;k++)R(x,['#ff2d95','#ffd36b','#2de2e6','#7dff9a','#c9b6f2'][k],0,22+k*2,32,2);x.fillStyle='#2de2e6';x.font='bold 13px sans-serif';x.fillText('WAVE',1,16);},
  203:x=>{R(x,'#101018',0,0,32,32);for(let k=0;k<5;k++)R(x,['#ff2d95','#ffd36b','#2de2e6','#7dff9a','#c9b6f2'][k],0,22+k*2,32,2);x.fillStyle='#ff2d95';x.font='bold 13px sans-serif';x.fillText('104',1,16);x.fillStyle='#fff';x.font='bold 4px sans-serif';x.fillText('FM',26,16);},
  204:x=>{R(x,'#e8f4f8',0,0,32,32);R(x,'#1d3557',0,0,32,8);x.fillStyle='#fff';x.font='bold 6px sans-serif';x.fillText('FLY PAN',2,6.5);x.fillStyle='#1d3557';x.beginPath();x.moveTo(6,22);x.lineTo(30,14);x.lineTo(32,16);x.lineTo(10,24);x.fill();R(x,'#2bb7b9',0,28,32,4);},
  205:x=>{R(x,'#e8f4f8',0,0,32,32);R(x,'#1d3557',0,0,32,8);x.fillStyle='#ffd36b';x.font='bold 6px sans-serif';x.fillText('SUNAIR',1,6.5);x.fillStyle='#1d3557';x.beginPath();x.moveTo(-2,16);x.lineTo(14,12);x.lineTo(10,16);x.fill();x.font='bold 5px sans-serif';x.fillText('HAVANA',4,22);x.fillText('$99',8,27);R(x,'#2bb7b9',0,28,32,4);},
  /* road decals (alpha-cut): manhole, crack, kerb drain, asphalt patch, oil stain */
  206:x=>{x.clearRect(0,0,32,32);x.fillStyle='#1a191e';x.beginPath();x.arc(16,16,13,0,6.3);x.fill();x.fillStyle='#4a4750';x.beginPath();x.arc(16,16,11.5,0,6.3);x.fill();
   x.strokeStyle='#2c2a31';x.lineWidth=1;for(let k=-8;k<=8;k+=4){x.beginPath();x.moveTo(16+k,6);x.lineTo(16+k,26);x.stroke();x.beginPath();x.moveTo(6,16+k);x.lineTo(26,16+k);x.stroke();}x.fillStyle='#5c5862';x.beginPath();x.arc(16,16,3,0,6.3);x.fill();},
  207:x=>{x.clearRect(0,0,32,32);x.strokeStyle='#1a1920';x.lineWidth=0.7;const br=(px,py,a,n)=>{x.beginPath();x.moveTo(px,py);for(let k=0;k<n;k++){a+=(r()-0.5)*1.1;px+=Math.cos(a)*3;py+=Math.sin(a)*3;x.lineTo(px,py);if(r()<0.25)br(px,py,a+(r()<0.5?1:-1),3);}x.stroke();};br(2,16,0,9);},
  208:x=>{R(x,'#0c0c10',0,0,32,32);for(let k=1;k<32;k+=4)R(x,'#55525c',k,2,2,28);R(x,'#55525c',0,0,32,2);R(x,'#55525c',0,30,32,2);},
  209:x=>{x.clearRect(0,0,32,32);x.fillStyle='#232228';x.beginPath();x.moveTo(3,4);x.lineTo(29,2);x.lineTo(30,27);x.lineTo(5,29);x.lineTo(2,16);x.fill();dots(x,50,['#2a2930','#1e1d23'],4,4,24,22);x.strokeStyle='#18171c';x.lineWidth=0.8;x.stroke();},
  210:x=>{x.clearRect(0,0,32,32);x.fillStyle='#111016';x.beginPath();x.ellipse(16,16,11,8,0.4,0,6.3);x.fill();x.beginPath();x.ellipse(22,10,4,3,0,0,6.3);x.fill();x.fillStyle='#3a2f48';x.beginPath();x.ellipse(14,17,4,2,0.4,0,6.3);x.fill();},
  /* shop window posters and a cinema one-sheet */
  211:x=>{R(x,'#d9d2c4',0,0,32,32);const c=['#ff2d95','#2de2e6','#ffd36b','#7dff9a','#c0182a','#1d3557'];for(let i=0;i<3;i++)for(let j=0;j<2;j++){R(x,c[r()*6|0],1+i*10.4,1+j*15.5,9.6,14.5);R(x,'#fff',2+i*10.4,3+j*15.5,7.6,2);R(x,'rgba(0,0,0,.35)',2+i*10.4,8+j*15.5,7.6,5);}},
  212:x=>{const gr=x.createLinearGradient(0,0,0,32);gr.addColorStop(0,'#1a0830');gr.addColorStop(1,'#c0182a');x.fillStyle=gr;x.fillRect(0,0,32,32);x.fillStyle='#ffd36b';x.beginPath();x.arc(16,13,6,0,6.3);x.fill();R(x,'#1a0830',6,13,20,1.5);R(x,'#1a0830',8,16,16,1);
   x.fillStyle='#fff';x.font='bold 5px sans-serif';x.fillText('NIGHT',8,26);x.fillText('HEAT',10,31);},
  /* Vice Marina dock yard (marina.js), painted light so the shed or container tint colours them:
     218 corrugated sheet siding (vertical ribs, a lap seam with rivets, a rust streak, a dark plinth),
     220 a shipping container's ribbed side (top and bottom rails), 221 the corrugated roof of a shed or a container */
  218:x=>{R(x,'#e6e8ec',0,0,32,32);for(let k=0;k<32;k+=4){R(x,'#f8f9fb',k,0,1.2,32);R(x,'#c9cdd3',k+2,0,1,32);R(x,'#aeb2b9',k+3,0,0.8,32);}
   R(x,'#9a9ea6',0,15.4,32,0.9);R(x,'#f4f5f7',0,16.3,32,0.5);for(let k=1;k<32;k+=4)R(x,'#70747c',k+0.6,14.8,0.9,0.9);
   x.fillStyle='rgba(150,84,40,.28)';x.fillRect(9+r()*12,16.5,1.4,7+r()*6);x.fillRect(3+r()*24,1,1,4+r()*4);R(x,'#7b7f86',0,28.6,32,3.4);R(x,'#5c5f66',0,28.6,32,0.7);},
  220:x=>{R(x,'#e2e2e2',0,0,32,32);for(let k=0;k<32;k+=5.33){R(x,'#f4f4f4',k,3,2.2,26);R(x,'#c2c2c2',k+2.6,3,1.4,26);R(x,'#d6d6d6',k+4,3,1.3,26);}
   R(x,'#a6a6a6',0,0,32,3);R(x,'#cfcfcf',0,0.6,32,0.7);R(x,'#9a9a9a',0,29,32,3);R(x,'#7c7c7c',0,31,32,1);
   x.fillStyle='rgba(120,70,40,.22)';for(let k=0;k<5;k++)x.fillRect(r()*30,4+r()*24,0.8+r(),0.8+r()*3);},
  221:x=>{R(x,'#d8d8da',0,0,32,32);for(let y=0;y<32;y+=4){R(x,'#efeff1',0,y,32,1.2);R(x,'#b4b4b8',0,y+2.2,32,1);}
   x.fillStyle='rgba(130,80,50,.25)';for(let k=0;k<6;k++)x.fillRect(r()*30,r()*30,1+r()*2,0.8+r());R(x,'#9a9aa0',0,0,0.8,32);R(x,'#9a9aa0',31.2,0,0.8,32);}};
  for(const k in ST)tile(+k,ST[k]);
  /* 222: faux fur (the Velvet Palms VIP lounges): soft pale strands over a shaded base, tinted per use. Its own random stream, so the tiles above keep theirs */
  tile(222,x=>{let s=90173;const r=()=>(s=(s*16807)%2147483647)/2147483647;R(x,'#cfc6ca',0,0,32,32);x.lineCap='round';
   /* soft clumps of pile (wrapped, so panels tile seamlessly), then long, low-contrast strands that lie downward */
   for(let k=0;k<26;k++){const cx=r()*32,cy=r()*32,rr=2.5+r()*4,v=r()<0.5;x.fillStyle=v?'rgba(150,136,144,.28)':'rgba(240,232,236,.3)';
    for(const ox of [-32,0,32])for(const oy of [-32,0,32]){x.beginPath();x.arc(cx+ox,cy+oy,rr,0,TAU);x.fill();}}
   for(let k=0;k<300;k++){const px=r()*32,py=r()*32,l=3+r()*4,a=Math.PI/2+(r()-0.5)*0.9,v=196+r()*50|0,dk=r()<0.25,
     st=dk?'rgba(140,124,132,.35)':'rgba('+v+','+(v-8)+','+(v-4)+',.5)',bx=Math.cos(a)*l,by=Math.sin(a)*l,kx=(r()-0.5)*1.5;
    x.strokeStyle=st;x.lineWidth=0.6+r()*0.6;
    for(const ox of [-32,0,32])for(const oy of [-32,0,32]){x.beginPath();x.moveTo(px+ox,py+oy);x.quadraticCurveTo(px+ox+bx*0.5+kx,py+oy+by*0.5,px+ox+bx,py+oy+by);x.stroke();}}});
  /* Act 4 sets (act4sets.js), each with its own random stream: 223 garage slab (poured concrete, trowel arcs, an oil spot, saw-cut
     joints), 224 garage wall (painted block over a dark dado, a blue stripe, a hazard band at the foot), 225 the Coral Room's
     coral terrazzo with brass strips, 226 its wall (deep teal over a mahogany dado, gold deco fans), 227 hangar epoxy, 228 apron slab,
     229 diamond plate for the vault dock */
  {let s4=4401;const q=()=>(s4=(s4*16807)%2147483647)/2147483647,dots4=(x,n,cols,a=0,b=0,w=32,h=32)=>{for(let i=0;i<n;i++)R(x,cols[i%cols.length],a+q()*w,b+q()*h,1,1);};
   tile(223,x=>{R(x,'#8c8a8e',0,0,32,32);for(let k=0;k<10;k++){x.fillStyle=q()<0.5?'rgba(70,68,74,.06)':'rgba(170,168,172,.06)';x.beginPath();x.arc(q()*32,q()*32,5+q()*8,0,TAU);x.fill();}
    x.strokeStyle='rgba(60,58,64,.1)';x.lineWidth=0.5;for(let k=0;k<5;k++){const a=q()*32,b=q()*32,r0=5+q()*8,t=q()*TAU;x.beginPath();x.arc(a,b,r0,t,t+1.2);x.stroke();}
    dots4(x,120,['#7a787e','#9a989e','#6c6a70','#a4a2a8']);    R(x,'#6e6c72',0,0,32,0.7);R(x,'#6e6c72',0,0,0.7,32);R(x,'rgba(255,255,255,.12)',0,0.7,32,0.5);});
   tile(224,x=>{R(x,'#d9d6cf',0,0,32,32);for(let y=0;y<18;y+=4){R(x,'#c3bfb8',0,y,32,0.6);for(let k=(y/4%2)*8;k<32;k+=16)R(x,'#c3bfb8',k,y,0.6,4);}
    R(x,'#2a5aa8',0,13,32,2.4);R(x,'#5a5c62',0,18,32,10);for(let y=18;y<28;y+=4)R(x,'#4c4e54',0,y,32,0.6);dots4(x,40,['#686a70','#505258'],0,18,32,10);
    for(let k=-4;k<36;k+=6){x.fillStyle='#e8b818';x.beginPath();x.moveTo(k,28);x.lineTo(k+3,28);x.lineTo(k+7,32);x.lineTo(k+4,32);x.fill();x.fillStyle='#16161a';x.beginPath();x.moveTo(k+3,28);x.lineTo(k+6,28);x.lineTo(k+10,32);x.lineTo(k+7,32);x.fill();}
    x.fillStyle='rgba(60,50,40,.18)';x.fillRect(6+q()*20,2,1,10);});
   tile(225,x=>{R(x,'#f1d3c6',0,0,32,32);dots4(x,170,['#e08a78','#ffffff','#c9a49a','#f6b8a4','#b05a4a','#e6e0d8']);dots4(x,30,['#d0705e','#fff6ee']);
    R(x,'#c9a24a',0,0,32,1);R(x,'#c9a24a',0,0,1,32);R(x,'rgba(255,240,200,.5)',0,1,32,0.4);R(x,'rgba(201,162,74,.55)',15.6,0,0.8,32);R(x,'rgba(201,162,74,.55)',0,15.6,32,0.8);});
   tile(226,x=>{R(x,'#0e5458',0,0,32,32);dots4(x,40,['#0b4a4e','#12605f']);
    for(const cx of [8,24]){for(let k=0;k<5;k++){const a=Math.PI+k*Math.PI/4;x.strokeStyle='#c9a24a';x.lineWidth=0.7;x.beginPath();x.moveTo(cx,15);x.lineTo(cx+Math.cos(a)*6,15+Math.sin(a)*6);x.stroke();}
     x.beginPath();x.arc(cx,15,6.5,Math.PI,TAU);x.stroke();x.beginPath();x.arc(cx,15,2,Math.PI,TAU);x.stroke();}
    R(x,'#c9a24a',0,1,32,0.8);R(x,'#c9a24a',0,17,32,1.2);R(x,'#5a2414',0,18.2,32,10);for(let k=2;k<32;k+=8){R(x,'#6e301c',k,19.5,6,7.5);R(x,'#4a1c10',k,26.6,6,0.5);}R(x,'#2a0e08',0,28.2,32,3.8);R(x,'#c9a24a',0,28.2,32,0.5);});
   tile(227,x=>{R(x,'#c4c7cb',0,0,32,32);dots4(x,90,['#b6b9be','#d2d5d9','#babdc2']);    x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.moveTo(4,0);x.lineTo(10,0);x.lineTo(0,10);x.lineTo(0,4);x.fill();R(x,'#a8abb0',0,0,32,0.6);R(x,'#a8abb0',0,0,0.6,32);});
   tile(228,x=>{R(x,'#aca89f',0,0,32,32);dots4(x,150,['#9c988f','#bcb8af','#a29e95','#b8b4ab']);for(let k=0;k<4;k++){x.fillStyle='rgba(60,56,50,.05)';x.beginPath();x.arc(q()*32,q()*32,2+q()*5,0,TAU);x.fill();}
    R(x,'#3c3a36',0,0,32,1);R(x,'#3c3a36',0,0,1,32);R(x,'rgba(255,255,255,.18)',1,1,31,0.5);});
   tile(229,x=>{R(x,'#7e8288',0,0,32,32);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const a=i*4+(j%2)*2,b=j*4;x.fillStyle='#9ca0a6';x.save();x.translate(a+1,b+2);x.rotate(j%2?0.7:-0.7);x.fillRect(-1.6,-0.4,3.2,0.8);x.restore();}
    dots4(x,40,['#6e7278','#8a8e94']);R(x,'#5c6066',0,0,32,0.6);R(x,'#5c6066',0,0,0.6,32);});}
  /* McWey's 52nd floor (mcoffice.js), its own random stream: 230 walnut herringbone parquet with a brass border, 231 plum
     velvet carpet with a gold lattice, 232 cream marble slab with gold-veined joints and black corner keys, 233 the vault's
     brushed-gold floor plates with rivets, then walls: 234 burgundy damask over a walnut wainscot, 235 plum padded panels
     with a cyan neon reveal, 236 riveted steel vault panels with a gold band, 237 cream marble panels with gold reveals over
     a black skirting */
  {let s5=5203;const q=()=>(s5=(s5*16807)%2147483647)/2147483647,dots5=(x,n,cols,a=0,b=0,w=32,h=32)=>{for(let i=0;i<n;i++)R(x,cols[i%cols.length],a+q()*w,b+q()*h,1,1);},
    wrap5=(x,f)=>{for(const ox of [-32,0,32])for(const oy of [-32,0,32]){x.save();x.translate(ox,oy);f(x);x.restore();}},
    damask=(x,cx,cy,s,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(cx,cy-s);x.quadraticCurveTo(cx+s*0.9,cy-s*0.3,cx+s*0.35,cy);x.quadraticCurveTo(cx+s*0.9,cy+s*0.3,cx,cy+s);
     x.quadraticCurveTo(cx-s*0.9,cy+s*0.3,cx-s*0.35,cy);x.quadraticCurveTo(cx-s*0.9,cy-s*0.3,cx,cy-s);x.fill();x.beginPath();x.arc(cx,cy,s*0.18,0,TAU);x.fill();};
   tile(230,x=>{R(x,'#4a2614',0,0,32,32);const W=['#7a4524','#6a3a1c','#83502c','#5e3418','#8a5530','#704020'];
    for(let j=-2;j<6;j++)for(let i=-2;i<6;i++){const a=i*8,b=j*8+(i%2?4:0),c=W[(i*7+j*3+12)%6];x.save();x.translate(a,b);
     if((i+j)%2===0){R(x,c,0.4,0.4,7.2,3.2);R(x,'rgba(255,220,170,.10)',0.4,0.4,7.2,0.6);R(x,'rgba(30,14,6,.35)',0.4,3.4,7.2,0.4);}
     else{R(x,c,0.4,0.4,3.2,7.2);R(x,'rgba(255,220,170,.10)',0.4,0.4,0.6,7.2);R(x,'rgba(30,14,6,.35)',3.4,0.4,0.4,7.2);}x.restore();}
    x.strokeStyle='rgba(40,20,8,.22)';x.lineWidth=0.4;for(let k=0;k<14;k++){const a=q()*32,b=q()*32;x.beginPath();x.moveTo(a,b);x.lineTo(a+3+q()*3,b+q()*0.6);x.stroke();}
    dots5(x,60,['#3a1e0e','#9a6238']);R(x,'#c9a24a',0,0,32,0.7);R(x,'#c9a24a',0,0,0.7,32);R(x,'rgba(255,236,180,.35)',0,0.7,32,0.3);});
   tile(231,x=>{R(x,'#3a1a40',0,0,32,32);dots5(x,420,['#341638','#44204a','#2e1234','#4a2652']);
    x.strokeStyle='rgba(201,162,74,.55)';x.lineWidth=0.7;wrap5(x,x=>{x.beginPath();x.moveTo(0,16);x.lineTo(16,0);x.lineTo(32,16);x.lineTo(16,32);x.closePath();x.stroke();});
    x.fillStyle='rgba(201,162,74,.75)';for(const [a,b] of [[0,0],[32,0],[0,32],[32,32],[16,16]]){x.beginPath();x.arc(a,b,1.6,0,TAU);x.fill();}
    x.fillStyle='rgba(120,60,130,.25)';for(const [a,b] of [[16,4],[16,28],[4,16],[28,16]]){x.beginPath();x.arc(a,b,1.2,0,TAU);x.fill();}});
   tile(232,x=>{const gr=x.createLinearGradient(0,0,32,32);gr.addColorStop(0,'#f4ece0');gr.addColorStop(1,'#e6dccc');x.fillStyle=gr;x.fillRect(0,0,32,32);
    for(let k=0;k<3;k++){x.strokeStyle=k?'rgba(170,150,130,.45)':'rgba(201,162,74,.6)';x.lineWidth=k?0.5:0.8;x.beginPath();let px=q()*32,py=0;x.moveTo(px,py);for(let s=0;s<8;s++){px+=q()*8-4;py+=4+q();x.lineTo(px,py);}x.stroke();}
    dots5(x,70,['#ddd2c2','#fbf6ee','#d4c6b2']);R(x,'#b8954a',0,0,32,0.8);R(x,'#b8954a',0,0,0.8,32);
    x.fillStyle='#1a161c';for(const [a,b] of [[0,0],[32,0],[0,32],[32,32]]){x.beginPath();x.moveTo(a,b-3.2);x.lineTo(a+3.2,b);x.lineTo(a,b+3.2);x.lineTo(a-3.2,b);x.fill();}
    x.strokeStyle='#c9a24a';x.lineWidth=0.5;for(const [a,b] of [[0,0],[32,0],[0,32],[32,32]]){x.beginPath();x.moveTo(a,b-3.2);x.lineTo(a+3.2,b);x.lineTo(a,b+3.2);x.lineTo(a-3.2,b);x.closePath();x.stroke();}});
   tile(233,x=>{R(x,'#7a5a1c',0,0,32,32);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=i*16,b=j*16,gr=x.createLinearGradient(a,b,a+16,b+16);gr.addColorStop(0,'#b88f34');gr.addColorStop(0.5,'#d8b058');gr.addColorStop(1,'#9a7428');x.fillStyle=gr;x.fillRect(a+0.6,b+0.6,14.8,14.8);
     for(let k=0;k<10;k++)R(x,'rgba(255,240,190,.12)',a+1,b+1+k*1.45+q()*0.5,14,0.3);for(const [u,v] of [[2,2],[14,2],[2,14],[14,14]]){R(x,'#6a4a14',a+u-0.7,b+v-0.7,1.6,1.6);R(x,'#f0d890',a+u-0.6,b+v-0.6,0.8,0.8);}}
    R(x,'rgba(255,236,160,.25)',0,0.6,32,0.3);});
   tile(234,x=>{R(x,'#5a0e1c',0,0,32,32);wrap5(x,x=>{for(const [a,b] of [[8,6],[24,6],[0,14],[16,14],[32,14]])damask(x,a,b-(b>10?0:0),5,'rgba(150,40,56,.6)');});
    R(x,'#5a0e1c',0,17,32,15);R(x,'#c9a24a',0,0,32,0.8);R(x,'#c9a24a',0,16.6,32,1.0);R(x,'#3a1a0c',0,17.6,32,1.2);
    R(x,'#5a3018',0,18.8,32,9.4);for(let k=1;k<32;k+=10.5){R(x,'#6e3c1e',k,20,8.6,6.8);R(x,'rgba(255,210,150,.14)',k,20,8.6,0.5);R(x,'#3a1a0a',k,26.4,8.6,0.5);R(x,'#3a1a0a',k+8.2,20,0.4,6.8);}
    R(x,'#2a1208',0,28.2,32,3.8);R(x,'#c9a24a',0,28.2,32,0.5);});
   tile(235,x=>{R(x,'#2a1230',0,0,32,32);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=i*16,b=j*13,gr=x.createRadialGradient(a+8,b+6,1,a+8,b+6,10);gr.addColorStop(0,'#5a2a62');gr.addColorStop(1,'#34163a');x.fillStyle=gr;x.fillRect(a+0.8,b+0.8,14.4,11.4);
     x.fillStyle='#1c0a20';x.beginPath();x.arc(a+8,b+6.5,0.8,0,TAU);x.fill();}
    R(x,'#36e8f0',0,26.2,32,0.9);R(x,'rgba(54,232,240,.3)',0,25.2,32,1);R(x,'rgba(54,232,240,.3)',0,27.1,32,0.8);R(x,'#140818',0,28,32,4);R(x,'#c9a24a',0,28,32,0.4);});
   tile(236,x=>{R(x,'#4c5058',0,0,32,32);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=i*16,b=j*13,gr=x.createLinearGradient(a,b,a+16,b);gr.addColorStop(0,'#6a6e78');gr.addColorStop(0.5,'#8a8e98');gr.addColorStop(1,'#62666e');x.fillStyle=gr;x.fillRect(a+0.6,b+0.6,14.8,11.8);
     for(let k=0;k<5;k++)R(x,'rgba(255,255,255,.07)',a+1,b+2+k*2.2,14,0.3);for(const [u,v] of [[1.8,1.8],[14.2,1.8],[1.8,11.2],[14.2,11.2]]){R(x,'#30333a',u-0.7+a,v-0.7+b,1.4,1.4);R(x,'#b0b4bc',u-0.5+a,v-0.5+b,0.6,0.6);}}
    R(x,'#c9a24a',0,26,32,1.8);R(x,'rgba(255,240,190,.4)',0,26,32,0.4);R(x,'#22242a',0,28,32,4);dots5(x,30,['#3c4048','#5a5e66'],0,28,32,4);});
   tile(237,x=>{R(x,'#efe6d8',0,0,32,32);for(let i=0;i<2;i++){const a=i*16,gr=x.createLinearGradient(a,0,a+16,26);gr.addColorStop(0,'#f6efe4');gr.addColorStop(1,'#e2d6c4');x.fillStyle=gr;x.fillRect(a+1,1,14,24.6);
     x.strokeStyle=i?'rgba(170,150,130,.4)':'rgba(201,162,74,.45)';x.lineWidth=0.5;x.beginPath();let px=a+2+q()*12,py=1;x.moveTo(px,py);for(let s=0;s<6;s++){px=Math.max(a+1.5,Math.min(a+14.5,px+q()*5-2.5));py+=4;x.lineTo(px,py);}x.stroke();}
    R(x,'#c9a24a',0,0,32,0.9);R(x,'#c9a24a',15.6,0,0.8,26);R(x,'#c9a24a',0,0,0.6,26);R(x,'#c9a24a',31.4,0,0.6,26);R(x,'#c9a24a',0,25.6,32,1);
    R(x,'#18151a',0,26.6,32,5.4);R(x,'rgba(255,255,255,.12)',0,26.8,32,0.5);});}
  /* The Flamingo Arms deco condo (homes.js), its own random stream. Floors: 238 cream terrazzo with mint/pink chips and
     brass quarter-fans meeting at every corner (whole sunbursts across the room), 239 blush carpet with a peach deco
     lattice, 240 pink and white bathroom tile with black corner keys, 241 glossy black-and-white kitchen checker with a
     mint pinstripe, 242 black terrazzo with a gold chevron band (the corridor), 243 coral and cream balcony tile.
     Walls: 244 blush plaster with a white chair rail, mint speed lines and a teal skirting, 245 peach stucco facade with
     horizontal grooves and a mint band, 246 mint subway tile with a black pencil trim, 247 white subway tile with a mint band */
  {let s6=6206;const q=()=>(s6=(s6*16807)%2147483647)/2147483647,dots6=(x,n,cols,a=0,b=0,w=32,h=32,s=1)=>{for(let i=0;i<n;i++)R(x,cols[i%cols.length],a+q()*w,b+q()*h,s,s);},
    fan=(x,cx,cy,a0,cols)=>{for(let k=0;k<cols.length;k++){x.strokeStyle=cols[k];x.lineWidth=k?0.7:0.9;x.beginPath();x.arc(cx,cy,10-k*3,a0,a0+Math.PI/2);x.stroke();}
     x.strokeStyle='rgba(201,162,74,.8)';x.lineWidth=0.5;for(let k=1;k<4;k++){const a=a0+k*Math.PI/8;x.beginPath();x.moveTo(cx+Math.cos(a)*1.5,cy+Math.sin(a)*1.5);x.lineTo(cx+Math.cos(a)*10,cy+Math.sin(a)*10);x.stroke();}};
   tile(238,x=>{R(x,'#ece5db',0,0,32,32);dots6(x,220,['#f6f1ea','#e0d7cb','#e6ddd1']);dots6(x,26,['#a8dccb','#f4b6c4','#c8bcae']);
    for(const [a,b,a0] of [[0,0,0],[32,0,Math.PI/2],[32,32,Math.PI],[0,32,Math.PI*1.5]])fan(x,a,b,a0,['rgba(201,162,74,.85)','rgba(110,194,176,.55)']);
    R(x,'rgba(201,162,74,.7)',0,0,32,0.45);R(x,'rgba(201,162,74,.7)',0,0,0.45,32);});
   tile(239,x=>{R(x,'#e8b4b0',0,0,32,32);dots6(x,380,['#e2aaa6','#eebcb8','#dca29e','#f2c4c0']);
    x.strokeStyle='rgba(255,214,190,.75)';x.lineWidth=0.8;for(const o of [0,16]){x.beginPath();x.moveTo(o,0);x.lineTo(o+16,16);x.lineTo(o,32);x.stroke();x.beginPath();x.moveTo(o+16,0);x.lineTo(o,16);x.lineTo(o+16,32);x.stroke();}
    x.fillStyle='rgba(255,236,220,.8)';for(const [a,b] of [[0,0],[16,16],[32,0],[0,32],[32,32],[16,0],[0,16],[32,16],[16,32]]){x.beginPath();x.arc(a,b,1.1,0,TAU);x.fill();}});
   tile(240,x=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){R(x,(i+j)%2?'#f6c6d2':'#fbf3f2',i*8,j*8,8,8);R(x,'rgba(255,255,255,.35)',i*8+0.6,j*8+0.6,6.8,0.6);}
    R(x,'#d6c4c6',0,0,32,0.4);for(let k=8;k<32;k+=8){R(x,'#d6c4c6',k-0.2,0,0.4,32);R(x,'#d6c4c6',0,k-0.2,32,0.4);}R(x,'#d6c4c6',0,0,0.4,32);
    x.fillStyle='#1c1820';for(let j=0;j<=4;j+=2)for(let i=0;i<=4;i+=2){const a=i*8,b=j*8;x.beginPath();x.moveTo(a,b-1.6);x.lineTo(a+1.6,b);x.lineTo(a,b+1.6);x.lineTo(a-1.6,b);x.fill();}});
   tile(241,x=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const d=(i+j)%2;R(x,d?'#17151b':'#f4f1ec',i*8,j*8,8,8);R(x,d?'rgba(255,255,255,.10)':'rgba(255,255,255,.5)',i*8+0.8,j*8+0.8,3,0.5);}
    dots6(x,40,['#2a2830','#dcd8d2']);R(x,'#5fc4ae',0,0,32,0.5);R(x,'#5fc4ae',0,0,0.5,32);});
   tile(242,x=>{R(x,'#1d1a20',0,0,32,32);dots6(x,240,['#2c2830','#3a3540','#141218','#c9a24a','#54505a']);
    x.strokeStyle='#c9a24a';x.lineWidth=0.9;for(const y of [10,22]){x.beginPath();x.moveTo(0,y);for(let k=0;k<=8;k++)x.lineTo(k*4,y+(k%2?-2.4:2.4));x.stroke();}
    R(x,'#c9a24a',0,0,32,0.5);R(x,'rgba(240,138,168,.6)',0,15.6,32,0.8);});
   tile(243,x=>{R(x,'#f6e8dc',0,0,32,32);x.save();x.beginPath();x.rect(0,0,32,32);x.clip();for(let k=-32;k<32;k+=8){x.fillStyle='#f39a86';x.beginPath();x.moveTo(k,0);x.lineTo(k+4,0);x.lineTo(k+36,32);x.lineTo(k+32,32);x.fill();}x.restore();
    dots6(x,90,['#e88a76','#fff4ea','#f0d8c8']);R(x,'#d9b8a4',0,0,32,0.5);R(x,'#d9b8a4',0,0,0.5,32);R(x,'#d9b8a4',15.8,0,0.4,32);R(x,'#d9b8a4',0,15.8,32,0.4);});
   tile(244,x=>{R(x,'#f4cfc6',0,0,32,32);dots6(x,120,['#f0c6bc','#f8dad2','#ecc0b6']);R(x,'#ffffff',0,0,32,1.2);
    for(let k=0;k<3;k++)R(x,['#5fc4ae','#ffffff','#5fc4ae'][k],0,3+k*1.6,32,0.9);
    R(x,'#fff8f2',0,16.4,32,1.6);R(x,'rgba(0,0,0,.12)',0,18,32,0.5);R(x,'#ebbcb2',0,18.5,32,9.5);dots6(x,40,['#e2b0a6','#f2c8c0'],0,18.5,32,9.5);
    R(x,'#1f7d78',0,28,32,4);R(x,'rgba(255,255,255,.25)',0,28,32,0.5);});
   tile(245,x=>{R(x,'#f7c9a6',0,0,32,32);dots6(x,180,['#f2c09c','#fbd4b4','#eab896','#fff0e0']);
    for(const y of [6,12,22])R(x,'rgba(150,90,60,.22)',0,y,32,0.7),R(x,'rgba(255,240,225,.6)',0,y+0.7,32,0.5);
    R(x,'#6ec9b4',0,15,32,2.2);R(x,'#ffffff',0,14.4,32,0.6);R(x,'#ffffff',0,17.2,32,0.6);R(x,'#d99a7a',0,29,32,3);});
   tile(246,x=>{R(x,'#8fd8c4',0,0,32,32);for(let j=0;j<7;j++)for(let i=-1;i<3;i++){const a=i*16+(j%2?8:0),b=j*4;R(x,'#a6e4d2',a+0.5,b+0.5,15,3);R(x,'rgba(255,255,255,.45)',a+1,b+0.8,10,0.6);}
    R(x,'#1a1a1e',0,27.8,32,1.2);R(x,'#ffffff',0,29,32,3);R(x,'#1a1a1e',0,0,32,0.6);});
   tile(247,x=>{R(x,'#e4e2de',0,0,32,32);for(let j=0;j<8;j++)for(let i=-1;i<3;i++){const a=i*16+(j%2?8:0),b=j*4;R(x,'#f7f6f2',a+0.5,b+0.5,15,3);R(x,'rgba(255,255,255,.7)',a+1,b+0.8,10,0.6);}
    R(x,'#5fc4ae',0,13,32,2.6);R(x,'#f08aa8',0,15.6,32,0.7);R(x,'#3a3a40',0,29,32,3);});}
  /* The realty homes' own floors (homes.js rhSurf), their own random stream: 248 teak and holly cabin sole (the houseboat
     salon), 249 navy carpet with a white rope border (the houseboat stateroom), 250 Cuban encaustic cement tile, a red and
     ochre flower in a blue frame (the casita), 251 old terracotta saltillo pavers (the villa's courtyard and loggia),
     252 white and cobalt Talavera bathroom tile, 253 sage and cream checker (the casita kitchen) */
  {let s7=7307;const q=()=>(s7=(s7*16807)%2147483647)/2147483647,dots7=(x,n,cols,a=0,b=0,w=32,h=32)=>{for(let i=0;i<n;i++)R(x,cols[i%cols.length],a+q()*w,b+q()*h,1,1);};
   tile(248,x=>{const W=['#9a5c2c','#8a5026','#a46634','#7e4820'];for(let i=0;i<4;i++){R(x,W[i],i*8,0,8,32);R(x,'rgba(255,220,170,.10)',i*8+1,0,1.5,32);}
    x.strokeStyle='rgba(60,30,12,.28)';x.lineWidth=0.4;for(let k=0;k<16;k++){const a=q()*32,b=q()*32;x.beginPath();x.moveTo(a,b);x.lineTo(a+q()*0.8,b+3+q()*4);x.stroke();}
    for(let i=0;i<=4;i++)R(x,'#efe2c4',i*8-0.5,0,1,32);dots7(x,40,['#6e3c1a','#b47844']);});
   tile(249,x=>{R(x,'#1c2a52',0,0,32,32);dots7(x,400,['#18244a','#22325e','#14203f','#2a3a68']);
    for(const o of [2,29]){for(let k=0;k<16;k++){x.fillStyle=k%2?'#e8e2d0':'#c8c0aa';x.save();x.translate(k*2+1,o);x.rotate(0.6);x.fillRect(-1.1,-0.5,2.2,1);x.restore();}}
    x.strokeStyle='rgba(232,226,208,.35)';x.lineWidth=0.5;x.beginPath();x.arc(16,16,6,0,TAU);x.stroke();for(let k=0;k<4;k++){const a=k*Math.PI/2;x.beginPath();x.moveTo(16+Math.cos(a)*3,16+Math.sin(a)*3);x.lineTo(16+Math.cos(a)*8,16+Math.sin(a)*8);x.stroke();}});
   tile(250,x=>{R(x,'#efe6d2',0,0,32,32);dots7(x,90,['#e6dcc6','#f6eedc']);
    for(const [a,b] of [[0,0],[32,0],[0,32],[32,32]]){x.fillStyle='#b8342a';x.beginPath();x.arc(a,b,7,0,TAU);x.fill();x.fillStyle='#e0a83a';x.beginPath();x.arc(a,b,3.4,0,TAU);x.fill();}
    x.fillStyle='#2f5f8a';for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;x.save();x.translate(16,16);x.rotate(a);x.beginPath();x.ellipse(0,-6,2.4,5,0,0,TAU);x.fill();x.restore();}
    x.fillStyle='#e0a83a';x.beginPath();x.arc(16,16,2.4,0,TAU);x.fill();x.strokeStyle='#2f5f8a';x.lineWidth=1.2;x.strokeRect(0.6,0.6,30.8,30.8);x.lineWidth=0.5;x.strokeRect(2.4,2.4,27.2,27.2);});
   tile(251,x=>{const C=['#b85a32','#a84e2a','#c4683c','#9c4624'];for(let j=0;j<2;j++)for(let i=0;i<2;i++){R(x,C[(i+j*2+(q()*2|0))%4],i*16+0.7,j*16+0.7,14.6,14.6);for(let k=0;k<3;k++){x.fillStyle='rgba(60,20,8,.12)';x.beginPath();x.arc(i*16+2+q()*12,j*16+2+q()*12,1+q()*3,0,TAU);x.fill();}}
    R(x,'#d8c8a8',0,0,32,0.7);R(x,'#d8c8a8',0,0,0.7,32);R(x,'#d8c8a8',15.3,0,1.4,32);R(x,'#d8c8a8',0,15.3,32,1.4);dots7(x,60,['#8a3a1c','#d07a4a']);});
   tile(252,x=>{for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=i*16,b=j*16;R(x,'#f6f4ee',a,b,16,16);x.fillStyle='#2a4c9a';for(let k=0;k<4;k++){x.save();x.translate(a+8,b+8);x.rotate(k*Math.PI/2);x.beginPath();x.moveTo(0,-1.5);x.quadraticCurveTo(3,-5,0,-7.4);x.quadraticCurveTo(-3,-5,0,-1.5);x.fill();x.restore();}
     x.fillStyle='#e0b23a';x.beginPath();x.arc(a+8,b+8,1.4,0,TAU);x.fill();x.fillStyle='#2a4c9a';for(const [u,v] of [[0,0],[16,0],[0,16],[16,16]]){x.beginPath();x.arc(a+u,b+v,2.6,0,TAU);x.fill();}}
    R(x,'#cfcac0',0,0,32,0.4);R(x,'#cfcac0',0,0,0.4,32);R(x,'#cfcac0',15.8,0,0.4,32);R(x,'#cfcac0',0,15.8,32,0.4);});
   tile(253,x=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const d=(i+j)%2;R(x,d?'#8fb59a':'#f2ecdc',i*8,j*8,8,8);R(x,d?'rgba(255,255,255,.12)':'rgba(255,255,255,.45)',i*8+0.8,j*8+0.8,3,0.5);}dots7(x,40,['#7aa088','#e6dfcc']);});}
  /* Casino La Perla's carpets (casino.js), their own random stream: 254 the main floor's burgundy with gold diamonds, teal
     sparks and pink swirls; 255 the Salon Prive's midnight blue with a gold lattice and pearl dots */
  {let s8=8101;const q=()=>(s8=(s8*16807)%2147483647)/2147483647,dots8=(x,n,cols)=>{for(let i=0;i<n;i++)R(x,cols[i%cols.length],q()*32,q()*32,1,1);};
   tile(254,x=>{R(x,'#560a19',0,0,32,32);dots8(x,240,['#4c0816','#62101e','#5a0c1a']);
    /* a quieter damask: a thin gold lattice, a gold quatrefoil with a pearl at each crossing, a soft rose medallion between */
    x.strokeStyle='rgba(206,160,64,.62)';x.lineWidth=0.8;for(const [cx,cy] of [[16,16],[0,0],[32,0],[0,32],[32,32]]){x.beginPath();x.moveTo(cx,cy-8);x.lineTo(cx+8,cy);x.lineTo(cx,cy+8);x.lineTo(cx-8,cy);x.closePath();x.stroke();}
    x.fillStyle='rgba(214,170,70,.85)';for(const [cx,cy] of [[16,16],[0,0],[32,0],[0,32],[32,32]])for(let k=0;k<4;k++){const a=k*Math.PI/2;x.beginPath();x.arc(cx+Math.cos(a)*2.2,cy+Math.sin(a)*2.2,1.3,0,TAU);x.fill();}
    x.fillStyle='#efe6f0';for(const [cx,cy] of [[16,16],[0,0],[32,0],[0,32],[32,32]]){x.beginPath();x.arc(cx,cy,0.9,0,TAU);x.fill();}
    x.strokeStyle='rgba(150,30,60,.9)';x.lineWidth=1.1;for(const [cx,cy] of [[16,0],[0,16],[32,16],[16,32]]){x.beginPath();x.arc(cx,cy,4,0,TAU);x.stroke();}
    x.fillStyle='rgba(120,16,40,.9)';for(const [cx,cy] of [[16,0],[0,16],[32,16],[16,32]]){x.beginPath();x.arc(cx,cy,2,0,TAU);x.fill();}});
   tile(255,x=>{R(x,'#101a44',0,0,32,32);dots8(x,220,['#0c1438','#16225a','#121c4a']);
    x.strokeStyle='rgba(216,176,96,.85)';x.lineWidth=0.9;for(const o of [0,16]){x.beginPath();x.moveTo(o,0);x.lineTo(o+16,16);x.lineTo(o,32);x.stroke();x.beginPath();x.moveTo(o+16,0);x.lineTo(o,16);x.lineTo(o+16,32);x.stroke();}
    x.fillStyle='#f2ecf8';for(const [cx,cy] of [[0,16],[16,0],[16,32],[32,16],[8,8],[24,24],[8,24],[24,8]]){x.beginPath();x.arc(cx,cy,cx%16?0.9:1.6,0,TAU);x.fill();}});}
  /* La Perla's logo (casino.js): painted once at 720x360 by laPerlaLogo and cut into a block of cells, ids 184-198 (CAS_LOGO_T), 5 across and 3 down */
  {const L=document.createElement('canvas');L.width=720;L.height=360;laPerlaLogo(L.getContext('2d'),720,360);
   for(let j=0;j<3;j++)for(let i=0;i<CAS_LOGO_C;i++)tile(CAS_LOGO_T+j*CAS_LOGO_C+i,x=>{x.imageSmoothingQuality='high';x.drawImage(L,i*720/CAS_LOGO_C,j*120,720/CAS_LOGO_C,120,0,0,32,32);});}
  /* lamp-lit window variants, picked per storey by surfPick */
  for(const [t,v] of [[172,213],[173,214],[174,215],[183,216],[175,217]])TVAR[t]=[v];}
 /* each new cell's gutters are filled in its own 64x64 read-back (the same copies gutter() does): copying 1px strips of a 1024²
    canvas onto itself snapshots the whole canvas per strip, which cost ~1.5 s before the title screen (far more on phones) */
 const gutCell=n=>{/* drawImage composites source-over: a clear source pixel leaves what is already in the gutter */
  const cp=(a,b)=>{const sa=n[a+3]/255;if(sa>=1){n[b]=n[a];n[b+1]=n[a+1];n[b+2]=n[a+2];n[b+3]=255;return;}if(sa<=0)return;const da=n[b+3]/255*(1-sa),oa=sa+da;
   for(let q=0;q<3;q++)n[b+q]=Math.round((n[a+q]*sa+n[b+q]*da)/oa);n[b+3]=Math.round(oa*255);},px=(i,j)=>(j*64+i)*4;
  for(let j=0;j<64;j++){cp(px(2,j),px(0,j));cp(px(2,j),px(1,j));cp(px(61,j),px(62,j));cp(px(61,j),px(63,j));}
  for(let i=0;i<64;i++){cp(px(i,2),px(i,0));cp(px(i,2),px(i,1));cp(px(i,61),px(i,62));cp(px(i,61),px(i,63));}};
 for(const t of ATILES)if(!legacy.has(t)){const [cx,cy]=TCELL(t),n=ax.getImageData(cx*64,cy*64,64,64).data;gutCell(n);for(let j=0;j<64;j++)d.set(n.subarray(j*256,j*256+256),((cy*64+j)*ATLAS+cx*64)*4);}
 /* W13c grime partners, computed straight into the upload data (no canvas round trip, so the alpha mask keeps exact RGB):
    desaturated warm-dark grime with grit and a dust lift on dark bases; alpha = fbm height mask (gutters replicate the
    edge texel). */
 const pn=(u,v,p,s)=>{const X=Math.floor(u*p),Z=Math.floor(v*p),a=u*p-X,b=v*p-Z,fa=a*a*(3-2*a),fb=b*b*(3-2*b),h=(i,j)=>ihash((X+i)%p,(Z+j)%p,s);
  const c00=h(0,0),c10=h(1,0),c01=h(0,1),c11=h(1,1);return c00+(c10-c00)*fa+(c01-c00)*fb+(c00-c10-c01+c11)*fa*fb;};
 /* the outer band (≥16px, a whole mip-4 texel) is symmetrised over D8 so every edge has one palindromic profile that
    survives 2×2 box mips: neighbours match under any transform. Coarser mips (far/oblique views) may still seam slightly. */
 /* medium/fine grain only: the large grime shapes come from the world-space grimeW vertex weights, so the mask never
    forms a per-cell blob that repeats as a dot grid */
 const m0=(u,v)=>pn(u,v,7,62)*0.55+pn(u,v,15,63)*0.3+pn(u,v,31,64)*0.15,MK=new Float32Array(64*64),SY=new Float32Array(4096),FR=new Float32Array(4096),FE=new Float32Array(4096);
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){const u=(Math.min(61,Math.max(2,i))-2)/59,v=(Math.min(61,Math.max(2,j))-2)/59,a=u-0.5,b=v-0.5,
  f=Math.max(0,Math.min(1,(Math.min(u,v,1-u,1-v)-0.25)/0.2)),q=j*64+i;let sy=0;for(const m of D8)sy+=m0(((m[0]*a+m[1]*b+0.5)%1+1)%1,((m[2]*a+m[3]*b+0.5)%1+1)%1);
  SY[q]=sy/8;FR[q]=m0(u,v);FE[q]=f*f*(3-2*f);}
 /* rank-equalise both fields to uniform 0..1; the D8-symmetric rim keeps reduced contrast, the free interior full */
 const eq=A=>{const s=Float32Array.from(A).sort();for(let q=0;q<4096;q++){let lo=0,hi=4096;while(lo<hi){const md=(lo+hi)>>1;if(s[md]<A[q])lo=md+1;else hi=md;}A[q]=lo/4095;}};
 eq(SY);eq(FR);for(let q=0;q<4096;q++)MK[q]=(0.5+(FR[q]-0.5)*0.85)*FE[q]+(0.5+(SY[q]-0.5)*0.55)*(1-FE[q]);
 for(const [t,p] of Object.entries(BLEND)){const [sx,sy]=TCELL(+t),[px,py]=TCELL(p);
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){const s=((sy*64+j)*ATLAS+sx*64+i)*4,k=((py*64+j)*ATLAS+px*64+i)*4,m=MK[j*64+i],
   l=d[s]*0.3+d[s+1]*0.59+d[s+2]*0.11,st=1-0.3*Math.max(0,Math.min(1,(m-0.72)*4)),gr=0.86+0.28*ihash(i,j,p),dk=(1-l/255)**2;
   const R=[0.6,0.52,0.43],DU=[34,29,22];for(let c=0;c<3;c++)d[k+c]=Math.min(255,(d[s+c]*0.6+l*0.4)*R[c]*st*gr+DU[c]*dk);d[k+3]=Math.round(m*255);}}
 /* the legacy canvas is uploaded over the top-left quadrant exactly as the old 512 atlas was (a canvas readback round
    trip would shift translucent texels by ±1) */
 return{img:o,legacy:c};
}
const atlasTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,atlasTex);
{const a=makeAtlas();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,a.img);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,a.legacy);gl.generateMipmap(gl.TEXTURE_2D);}
function setAtlasFilter(sm){gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,sm?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,sm?gl.LINEAR:gl.NEAREST);}
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
/* W13e room-state texture, 256×1 RGBA8 NEAREST on unit 3, sampled by the vertex roomId (texel 0 = no room, room r = r+1).
   r = brightness, g = saturation (255,255 = live, pixel-identical); b, a reserved for W12b. All-live by default. */
const ROOMS=new Uint8Array(256*4).fill(255),roomTex=gl.createTexture();let roomDirty=false;
gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,roomTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,1,0,gl.RGBA,gl.UNSIGNED_BYTE,ROOMS);
for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlasTex);
function setRoomState(idx,rgba){if(!(idx>=0&&idx<255))return;const o=(idx+1)*4;for(let c=0;c<4;c++)ROOMS[o+c]=rgba[c]&255;roomDirty=true;}
function resetRoomState(){ROOMS.fill(255);roomDirty=true;}
const TUV=[];for(let t=0;t<256;t++){const [tx,ty]=TCELL(t),e=2.5/ATLAS;TUV.push([tx/ACELLS+e,ty/ACELLS+e,(tx+1)/ACELLS-e,(ty+1)/ACELLS-e]);}
const WUV=[0.03*512/ATLAS,0.03*512/ATLAS,0.09*512/ATLAS,0.09*512/ATLAS];

/* render target */
let rt=null,rtW=0,rtH=0;
function setRT(w,h){if(w===rtW&&h===rtH)return;rtW=w;rtH=h;if(!rt){rt={fb:gl.createFramebuffer(),tex:gl.createTexture(),rb:gl.createRenderbuffer()};}
 gl.bindTexture(gl.TEXTURE_2D,rt.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.bindRenderbuffer(gl.RENDERBUFFER,rt.rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
 gl.bindFramebuffer(gl.FRAMEBUFFER,rt.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rt.tex,0);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rt.rb);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}

let bloomA=null,bloomB=null,blW=0,blH=0,rtFilt=-1;
function mkTarget(w,h){const t={fb:gl.createFramebuffer(),tex:gl.createTexture()};gl.bindTexture(gl.TEXTURE_2D,t.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tex,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return t;}
function setBloom(w,h){w=Math.max(8,w>>2);h=Math.max(8,h>>2);if(w===blW&&h===blH)return;blW=w;blH=h;for(const target of [bloomA,bloomB])if(target){gl.deleteTexture(target.tex);gl.deleteFramebuffer(target.fb);}bloomA=mkTarget(w,h);bloomB=mkTarget(w,h);}
const ENH=()=>SET.gfx2!==false;
/* batches */
const CI=[];for(let i=0;i<8;i++)CI.push([(i&1)?.5:-.5,(i&2)?.5:-.5,(i&4)?.5:-.5]);
const CF=[[[1,0,0],[5,1,3,7]],[[-1,0,0],[0,4,6,2]],[[0,1,0],[6,7,3,2]],[[0,-1,0],[0,1,5,4]],[[0,0,1],[4,5,7,6]],[[0,0,-1],[1,0,2,3]]];
const Q6=[0,1,2,0,2,3],QST=[[0,1],[1,1],[1,0],[0,0]];const SCR=new Float32Array(24);
/* Vertex format v2 (48 B): pos3 nrm3 uv2 col3 (f32) + aS RGBA8 normalized at byte 44 = (blendTile, blendW, roomId, 0).
   blendTile/roomId must be constant per triangle (no flat varyings in GLSL ES 1.0). roomId 0 = no room; room r is r+1.
   blendW is a height-mask threshold (W13c): the FS shows blendTile where blendW·1.3 > 1 − blendTile.alpha. */
const VSTRIDE=12;
class Batch{
 constructor(){this.alloc(8000);this.n=0;this.buf=gl.createBuffer();this.blT=0;this.blW=0;this.room=0;this.bl=false;}
 alloc(nv,old){const ab=new ArrayBuffer(nv*VSTRIDE*4),u8=new Uint8Array(ab);if(old)u8.set(old.subarray(0,this.n*VSTRIDE*4));this.f=new Float32Array(ab);this.u8=u8;}
 reset(){this.n=0;this.blT=0;this.blW=0;this.room=0;this.bl=false;}
 ensure(k){const need=this.n+k,cap=this.f.length/VSTRIDE;if(need>cap)this.alloc(Math.max(need,cap*2),this.u8);}
 vtx(x,y,z,nx,ny,nz,u,v,c,w){const f=this.f,o=this.n*VSTRIDE,b=o*4+44;f[o]=x;f[o+1]=y;f[o+2]=z;f[o+3]=nx;f[o+4]=ny;f[o+5]=nz;f[o+6]=u;f[o+7]=v;f[o+8]=c[0];f[o+9]=c[1];f[o+10]=c[2];
  const bw=w===undefined?this.blW:Math.round(clamp(w,0,1)*255);if(bw)this.bl=true;const u8=this.u8;u8[b]=this.blT;u8[b+1]=bw;u8[b+2]=this.room;u8[b+3]=0;this.n++;}
 quad4(P,nx,ny,nz,uv,cs,k,ws){this.ensure(6);let U=[uv[0],uv[2],uv[2],uv[0]],V=[uv[3],uv[3],uv[1],uv[1]];
  if(k){const m=D8[k];U=[];V=[];for(const [s,t] of QST){const a=s-0.5,b=t-0.5;U.push(uv[0]+(m[0]*a+m[1]*b+0.5)*(uv[2]-uv[0]));V.push(uv[1]+(m[2]*a+m[3]*b+0.5)*(uv[3]-uv[1]));}}
  for(const i of Q6)this.vtx(P[i][0],P[i][1],P[i][2],nx,ny,nz,U[i],V[i],cs[i],ws?ws[i]:undefined);}
 quad(P,nx,ny,nz,uv,c){this.ensure(6);const u0=uv[0],u2=uv[2],v1=uv[1],v3=uv[3];for(let j=0;j<6;j++){const i=Q6[j],p=P[i];this.vtx(p[0],p[1],p[2],nx,ny,nz,(i===0||i===3)?u0:u2,i<2?v3:v1,c);}}
 box(m,c,em,uv){uv=uv||WUV;this.ensure(36);const T=SCR;
  for(let i=0;i<8;i++){const a=CI[i];T[i*3]=m[0]*a[0]+m[1]*a[1]+m[2]*a[2]+m[3];T[i*3+1]=m[4]*a[0]+m[5]*a[1]+m[6]*a[2]+m[7];T[i*3+2]=m[8]*a[0]+m[9]*a[1]+m[10]*a[2]+m[11];}
  const u0=uv[0],u2=uv[2],v1=uv[1],v3=uv[3];
  for(let f=0;f<6;f++){const n=CF[f][0],ci=CF[f][1];let nx=0,ny=0,nz=0;if(!em){nx=m[0]*n[0]+m[1]*n[1]+m[2]*n[2];ny=m[4]*n[0]+m[5]*n[1]+m[6]*n[2];nz=m[8]*n[0]+m[9]*n[1]+m[10]*n[2];const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;}
   for(let j=0;j<6;j++){const q=Q6[j],k=ci[q]*3;this.vtx(T[k],T[k+1],T[k+2],nx,ny,nz,(q===0||q===3)?u0:u2,q<2?v3:v1,c);}}}
 upload(st){gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,this.f.subarray(0,this.n*VSTRIDE),st?gl.STATIC_DRAW:gl.DYNAMIC_DRAW);}
 draw(){if(!this.n)return;gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
  gl.vertexAttribPointer(L.aP,3,gl.FLOAT,false,48,0);gl.vertexAttribPointer(L.aN,3,gl.FLOAT,false,48,12);
  gl.vertexAttribPointer(L.aT,2,gl.FLOAT,false,48,24);gl.vertexAttribPointer(L.aC,3,gl.FLOAT,false,48,32);
  const s=L.aS;if(s>=0){gl.enableVertexAttribArray(s);gl.vertexAttribPointer(s,4,gl.UNSIGNED_BYTE,true,48,44);}if(this.bl!==Batch.blOn){Batch.blOn=this.bl;gl.uniform1f(L.uBlend,this.bl?1:0);}
  gl.drawArrays(gl.TRIANGLES,0,this.n);if(s>=0)gl.disableVertexAttribArray(s);}
}
Batch.blOn=false;/* cached P1 uBlend (GL default 0) */
/* a vertex list with no GL buffer behind it, for geometry built once and copied into other batches (cars.js carCache) */
Batch.cpu=function(nv){const b=Object.create(Batch.prototype);b.n=0;b.alloc(nv||2048);b.buf=null;b.blT=0;b.blW=0;b.room=0;b.bl=false;return b;};
function floorQuad(B,x,z,s,r,uv,c,y){const h=s/2,cc=Math.cos(r)*h,ss=Math.sin(r)*h;
 B.quad([[x-cc-ss,y,z-ss+cc],[x+cc-ss,y,z+ss+cc],[x+cc+ss,y,z+ss-cc],[x-cc+ss,y,z-ss-cc]],0,1,0,uv,c);}
const dynB=new Batch(), poolB=new Batch(), ovB=new Batch(), stageB=new Batch(), glassB=new Batch();
/* ================= INSTANCED ROUNDED GEOMETRY + SHADOWS ================= */
const GEOM=`attribute vec3 aP;attribute vec3 aN;attribute vec2 aT;attribute vec4 iR0;attribute vec4 iR1;attribute vec4 iR2;attribute vec4 iC;attribute vec4 iU;attribute vec4 iS;
vec3 gW;vec3 gN;
void geom(){vec3 c0=vec3(iR0.x,iR1.x,iR2.x),c1=vec3(iR0.y,iR1.y,iR2.y),c2=vec3(iR0.z,iR1.z,iR2.z),tr=vec3(iR0.w,iR1.w,iR2.w);
 vec3 S=vec3(length(c0),length(c1),length(c2))+vec3(1e-6);float tp=1.0-iS.y*(aP.y+0.5);vec2 tf=iS.y<0.0?vec2(tp,1.0):vec2(tp);
 vec3 hs=S*0.5;hs.xz*=tf;vec3 q=aP*S;q.xz*=tf;float r=iS.x*min(min(hs.x,hs.y),hs.z);
 vec3 cc=clamp(q,-hs+r,hs-r);vec3 d=q-cc;float dl=length(d);vec3 n=aN;vec3 ps=q;if(r>1e-5&&dl>1e-6){n=d/dl;ps=cc+n*r;}
 gW=(c0/S.x)*ps.x+(c1/S.y)*ps.y+(c2/S.z)*ps.z+tr;gN=normalize((c0/S.x)*n.x+(c1/S.y)*n.y+(c2/S.z)*n.z);}`;
const VSI=GEOM+`
uniform mat4 uVP;uniform vec2 uRes;uniform vec3 uLD;uniform vec3 uLC;uniform vec3 uAmb;uniform float uPix;
uniform vec4 uPL[${NL}];uniform vec3 uPC[${NL}];uniform vec3 uCam;uniform vec2 uFog;
varying vec3 vC;varying vec3 vT;varying float vF;varying vec3 vW;varying vec3 vN;varying float vE;varying vec4 vS;
void main(){geom();vS=vec4(0.0,0.0,0.0,iS.z);vec4 p=uVP*vec4(gW,1.0);if(uPix<0.5){vec2 s=uRes*0.5;p.xy=floor(p.xy/p.w*s+0.5)/s*p.w;}gl_Position=p;
 vE=iC.w;vN=gN;vW=gW;vec3 l=vec3(1.0);
 if(iC.w<0.5&&uPix<0.5){l=uAmb+uLC*max(dot(gN,-uLD),0.0);for(int i=0;i<${NL};i++){vec3 d=uPL[i].xyz-gW;float dist=length(d);float a=clamp(1.0-dist/max(uPL[i].w,0.001),0.0,1.0);l+=uPC[i]*a*a*max(dot(gN,d/max(dist,0.001))*0.6+0.4,0.0);}}
 vC=iC.rgb*l;vec2 uv=mix(iU.xy,iU.zw,aT);vT=uPix<0.5?vec3(uv*p.w,p.w):vec3(uv,1.0);vF=clamp((length(gW-uCam)-uFog.x)/(uFog.y-uFog.x),0.0,1.0);}`;
const VSDI=GEOM+`uniform mat4 uLVP;void main(){geom();gl_Position=uLVP*vec4(gW,1.0);}`;
const VSD=`attribute vec3 aP;uniform mat4 uLVP;void main(){gl_Position=uLVP*vec4(aP,1.0);}`;
const FSD=`precision highp float;void main(){vec4 e=vec4(1.0,255.0,65025.0,16581375.0)*gl_FragCoord.z;e=fract(e);e-=e.yzww*vec4(1.0/255.0,1.0/255.0,1.0/255.0,0.0);gl_FragColor=e;}`;
let PI=null,PD=null,PDI=null,LI={},LD={},LDI={};
const UNAMES=['uShL','uVP','uRes','uLD','uLC','uAmb','uPL','uPC','uCam','uFog','uTex','uFogC','uPix','uSh','uLVP','uShOn','uHaze','uBump','uBlend','uRoom'];
const INAMES=['aP','aN','aT','iR0','iR1','iR2','iC','iU','iS'];
try{if(EXT_I){PI=prog(VSI,FS);INAMES.forEach(n=>LI[n]=gl.getAttribLocation(PI,n));UNAMES.forEach(n=>LI[n]=gl.getUniformLocation(PI,n));
  PDI=prog(VSDI,FSD);INAMES.forEach(n=>LDI[n]=gl.getAttribLocation(PDI,n));LDI.uLVP=gl.getUniformLocation(PDI,'uLVP');}
 PD=prog(VSD,FSD);LD.aP=gl.getAttribLocation(PD,'aP');LD.uLVP=gl.getUniformLocation(PD,'uLVP');}catch(e){console.warn('gfx2 fallback',e);PI=null;}
['uSh','uLVP','uShOn','uHaze','uBump','uShL','uRoom'].forEach(n=>L[n]=gl.getUniformLocation(P1,n));
function makeTemplate(N){const v=[],ix=[];const F=[[0,1,2,1],[0,1,2,-1],[1,2,0,1],[1,2,0,-1],[2,0,1,1],[2,0,1,-1]];
 for(const [ax,ua,va,sg] of F){const b=v.length/8;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N,w=j/N,p=[0,0,0],n=[0,0,0];p[ax]=0.5*sg;p[ua]=(u-0.5)*sg;p[va]=w-0.5;n[ax]=sg;v.push(p[0],p[1],p[2],n[0],n[1],n[2],u,w);}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=b+j*(N+1)+i,c=a+N+1;ix.push(a,a+1,c+1,a,c+1,c);}}
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return{vb,ib,count:ix.length,v,ix};}
const CPU_T2=(()=>{const N=2,v=[],ix=[];const F=[[0,1,2,1],[0,1,2,-1],[1,2,0,1],[1,2,0,-1],[2,0,1,1],[2,0,1,-1]];for(const [ax,ua,va,sg] of F){const b=v.length;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N,w=j/N,p=[0,0,0],n=[0,0,0];p[ax]=0.5*sg;p[ua]=(u-0.5)*sg;p[va]=w-0.5;n[ax]=sg;v.push({p,n,u,w});}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=b+j*(N+1)+i,c=a+N+1;ix.push(a,a+1,c+1,a,c+1,c);}}return{v,ix};})();
/* rounded box on the CPU (the classic renderer's ENHANCED look): the same maths as before, but into reused scratch arrays,
   because this runs for thousands of boxes a frame and the old version made ~300 small arrays per box */
const RB_T=(()=>{const n=CPU_T2.v.length,P=new Float64Array(n*3),Nn=new Float64Array(n*3),U=new Float64Array(n),Wt=new Float64Array(n);
 CPU_T2.v.forEach((t,i)=>{for(let k=0;k<3;k++){P[i*3+k]=t.p[k];Nn[i*3+k]=t.n[k];}U[i]=t.u;Wt[i]=t.w;});return{n,P,N:Nn,U,W:Wt,ix:Uint16Array.from(CPU_T2.ix),O:new Float64Array(n*8)};})();
Batch.prototype.rbox=function(m,c,uv,S,r){uv=uv||WUV;this.ensure(RB_T.ix.length);const {n:NV,P,N:TN,U,W:TW,O,ix}=RB_T,S0=S[0],S1=S[1],S2=S[2],h0=S0/2,h1=S1/2,h2=S2/2;
 for(let i=0;i<NV;i++){const i3=i*3,q0=P[i3]*S0,q1=P[i3+1]*S1,q2=P[i3+2]*S2;
  const c0=clamp(q0,-h0+r,h0-r),c1=clamp(q1,-h1+r,h1-r),c2=clamp(q2,-h2+r,h2-r);const d0=q0-c0,d1=q1-c1,d2=q2-c2,dl=Math.hypot(d0,d1,d2);
  let n0=TN[i3],n1=TN[i3+1],n2=TN[i3+2],p0=q0,p1=q1,p2=q2;if(dl>1e-6){n0=d0/dl;n1=d1/dl;n2=d2/dl;p0=c0+n0*r;p1=c1+n1*r;p2=c2+n2*r;}
  const lx=p0/S0,ly=p1/S1,lz=p2/S2,o=i*8;O[o]=m[0]*lx+m[1]*ly+m[2]*lz+m[3];O[o+1]=m[4]*lx+m[5]*ly+m[6]*lz+m[7];O[o+2]=m[8]*lx+m[9]*ly+m[10]*lz+m[11];
  const nx=(m[0]*n0)/S0+(m[1]*n1)/S1+(m[2]*n2)/S2,ny=(m[4]*n0)/S0+(m[5]*n1)/S1+(m[6]*n2)/S2,nz=(m[8]*n0)/S0+(m[9]*n1)/S1+(m[10]*n2)/S2,nl=Math.hypot(nx,ny,nz)||1;
  O[o+3]=nx/nl;O[o+4]=ny/nl;O[o+5]=nz/nl;O[o+6]=lerp(uv[0],uv[2],U[i]);O[o+7]=lerp(uv[3],uv[1],TW[i]);}
 for(let k=0;k<ix.length;k++){const o=ix[k]*8;this.vtx(O[o],O[o+1],O[o+2],O[o+3],O[o+4],O[o+5],O[o+6],O[o+7],c);}};
{const ob=Batch.prototype.box;Batch.prototype.box=function(m,c,em,uv){if(this.round&&!em&&ENH()){const S=[Math.hypot(m[0],m[4],m[8]),Math.hypot(m[1],m[5],m[9]),Math.hypot(m[2],m[6],m[10])],mn=Math.min(S[0],S[1],S[2]);if(mn>0.045){this.rbox(m,c,uv,S,Math.min(0.07,mn*0.5*this.round));return;}}ob.call(this,m,c,em,uv);};}
Batch.prototype.drawDepth=function(loc){if(!this.n)return;gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,48,0);gl.drawArrays(gl.TRIANGLES,0,this.n);gl.disableVertexAttribArray(loc);};
class InstBatch{constructor(N){this.mesh=PI?makeTemplate(N):null;this.f=new Float32Array(24*2048);this.n=0;this.buf=gl.createBuffer();this.r=0.5;this.tp=0;this.uv=null;this.room=0;}
 reset(){this.n=0;this.r=0.5;this.tp=0;this.uv=null;this.room=0;}
 box(m,c,em,uv){if(!PI||!ENH()){dynB.box(m,c,em,uv||null);return;}if((this.n+1)*24>this.f.length){const nf=new Float32Array(this.f.length*2);nf.set(this.f);this.f=nf;}const f=this.f,o=this.n*24;
  for(let k=0;k<12;k++)f[o+k]=m[k];f[o+12]=c[0];f[o+13]=c[1];f[o+14]=c[2];f[o+15]=em?1:0;const U=uv||this.uv||WUV;f[o+16]=U[0];f[o+17]=U[1];f[o+18]=U[2];f[o+19]=U[3];f[o+20]=em?0:this.r;f[o+21]=this.tp;f[o+22]=this.room;f[o+23]=0;this.n++;}
 upload(){if(!this.n||!PI)return;gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,this.f.subarray(0,this.n*24),gl.DYNAMIC_DRAW);}
 draw(Lc){if(!this.n||!PI)return;const M=this.mesh,used=[];const at=(l,sz,st,off,div,buf)=>{if(l<0||l===undefined)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,st,off);EXT_I.vertexAttribDivisorANGLE(l,div);used.push(l);};
  gl.bindBuffer(gl.ARRAY_BUFFER,M.vb);at(Lc.aP,3,32,0,0);at(Lc.aN,3,32,12,0);at(Lc.aT,2,32,24,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);at(Lc.iR0,4,96,0,1);at(Lc.iR1,4,96,16,1);at(Lc.iR2,4,96,32,1);at(Lc.iC,4,96,48,1);at(Lc.iU,4,96,64,1);at(Lc.iS,4,96,80,1);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,M.ib);EXT_I.drawElementsInstancedANGLE(gl.TRIANGLES,M.count,gl.UNSIGNED_SHORT,0,this.n);
  for(const l of used){EXT_I.vertexAttribDivisorANGLE(l,0);gl.disableVertexAttribArray(l);}}}
const IBhi=new InstBatch(3),IBlo=new InstBatch(1);
/* shadow map */
const SHS=1024;let shT=null;
function initShadow(){shT={fb:gl.createFramebuffer(),tex:gl.createTexture(),rb:gl.createRenderbuffer()};gl.bindTexture(gl.TEXTURE_2D,shT.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SHS,SHS,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 gl.bindRenderbuffer(gl.RENDERBUFFER,shT.rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,SHS,SHS);gl.bindFramebuffer(gl.FRAMEBUFFER,shT.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,shT.tex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,shT.rb);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
M4.ortho=(l,r,b,t,n,f)=>new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);
let LVP=new Float32Array(16),shadowLive=false;
function renderShadow(center,ld,half,statics){if(!shT)initShadow();const e=[center[0]-ld[0]*30,center[1]-ld[1]*30,center[2]-ld[2]*30];LVP=M4.mul(M4.ortho(-half,half,-half,half,1,70),M4.lookAt(e,center,[0,0,-1]));
 gl.bindFramebuffer(gl.FRAMEBUFFER,shT.fb);gl.viewport(0,0,SHS,SHS);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.useProgram(PD);gl.uniformMatrix4fv(LD.uLVP,false,LVP);for(const b of statics)b.drawDepth(LD.aP);dynB.drawDepth(LD.aP);
 if(PDI){gl.useProgram(PDI);gl.uniformMatrix4fv(LDI.uLVP,false,LVP);IBhi.draw(LDI);IBlo.draw(LDI);}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);shadowLive=true;}
function setFX(Lc,menu){gl.uniform1f(Lc.uBump,ENH()?0.55:0);gl.uniform1f(Lc.uHaze,ENH()&&QL<1?(menu?0.085:0.05):0);gl.uniform1f(Lc.uShOn,shadowLive?1:0);gl.uniform1f(Lc.uShL,shadowLive?SHL:-1);gl.uniformMatrix4fv(Lc.uLVP,false,LVP);
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,shT?shT.tex:atlasTex);gl.uniform1i(Lc.uSh,2);
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,roomTex);if(roomDirty){roomDirty=false;gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,1,gl.RGBA,gl.UNSIGNED_BYTE,ROOMS);}
 gl.uniform1i(Lc.uRoom,3);gl.activeTexture(gl.TEXTURE0);}
let RU=null,SHL=-1,MSH=null;
function drawInst(){if(!PI||!ENH()||(!IBhi.n&&!IBlo.n))return;for(const k of ['aP','aN','aT','aC'])gl.disableVertexAttribArray(L[k]);gl.useProgram(PI);const u=RU;
 gl.uniformMatrix4fv(LI.uVP,false,VP);gl.uniform1f(LI.uPix,1);gl.uniform2f(LI.uRes,rtW,rtH);gl.uniform3fv(LI.uLD,u.ld);gl.uniform3fv(LI.uLC,u.lc);gl.uniform3fv(LI.uAmb,u.amb);gl.uniform3fv(LI.uCam,u.eye);gl.uniform2fv(LI.uFog,u.fog);gl.uniform3fv(LI.uFogC,u.fogC);
 gl.uniform4fv(LI.uPL,LBUF);gl.uniform3fv(LI.uPC,CBUF);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(LI.uTex,0);setFX(LI,u.menu);
 gl.uniform1f(LI.uBump,0.12);gl.uniform1f(LI.uBlend,0);IBhi.draw(LI);IBlo.draw(LI);gl.useProgram(P1);for(const k of ['aP','aN','aT','aC'])gl.enableVertexAttribArray(L[k]);}
/* quality */
let QL=PHONE?1:0,qlT=0,ftEma=0.016;
function qualityTick(raw){if(window.QLOCK!==undefined){QL=window.QLOCK;return;}if(raw===null)return;ftEma=ftEma*0.95+Math.min(raw,0.1)*0.05;if(!ENH())return;
 if(ftEma>0.021){qlT+=raw;if(qlT>2.5&&QL<3){QL++;qlT=0;}}else if(ftEma<0.0135){qlT-=raw;if(qlT<-6&&QL>0){QL--;qlT=0;}}else qlT*=0.98;}
/* motes */
let MOTES=[];
function drawMotes(cx,cz,bills,t){if(MOTES.length===0)for(let i=0;i<60;i++)MOTES.push({x:rnd(-7,7),y:rnd(0.2,2.4),z:rnd(-5,5),ph:rnd(0,TAU),b:Math.random()<0.3});
 for(const m of MOTES){let x=cx+((m.x+Math.sin(t*0.15+m.ph)*0.6-cx%14+21)%14-7),z=cz+((m.z+Math.cos(t*0.12+m.ph)*0.6-cz%10+15)%10-5),y=((m.y+t*(m.b?-0.12:0.05)+Math.sin(t*0.7+m.ph)*0.08)%2.6+2.6)%2.6+0.05;
  if(m.b&&bills){IBlo.r=0;IBlo.tp=0;drawBill(IBlo,A.mul(A.mul(A.T(x,y,z),A.RY(t*0.8+m.ph)),A.RX(Math.sin(t*1.3+m.ph)*0.8)));}
  else if(!m.b)IBlo.box(A.mul(A.T(x,y,z),A.S(0.012,0.012,0.012)),[1,0.95,0.9]);}}
/* drips */
function addDrip(x,y,z,nx,nz){if(!G.drips)G.drips=[];if(G.drips.length>40)return;G.drips.push({x,y,z,nx,nz,len:0,max:Math.min(y-0.04,rnd(0.18,0.6)),w:rnd(0.03,0.07),sp:rnd(0.12,0.3)});}
function updateDrips(dt){const g=G;if(!g.drips)return;for(let i=g.drips.length-1;i>=0;i--){const d=g.drips[i];d.len+=d.sp*dt*(1.15-d.len/Math.max(d.max,0.01));if(d.len>=d.max*0.97){g.decals.push({w:1,drip:1,x:d.x,y:d.y,z:d.z,nx:d.nx,nz:d.nz,len:d.len,dw:d.w,t:52,c:[0.85,0.85,0.85]});if(g.decals.length>900)g.decals.shift();g.decalDirty=true;g.drips.splice(i,1);}}}
function dripQuad(B,d,len){const tx=-d.nz,tz=d.nx,h=(d.dw||d.w)/2,ox=d.x+d.nx*0.014,oz=d.z+d.nz*0.014;B.quad([[ox-tx*h,d.y-len,oz-tz*h],[ox+tx*h,d.y-len,oz+tz*h],[ox+tx*h,d.y,oz+tz*h],[ox-tx*h,d.y,oz-tz*h]],d.nx,0,d.nz,TUV[52],[0.85,0.85,0.85]);}


