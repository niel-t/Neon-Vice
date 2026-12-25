/* Neon Vice "next" renderer: draws the live game with Three.js.
   It does not rebuild the levels. It takes the geometry the game already builds
   every frame (static level, dynamic props, instanced rounded boxes, skinned
   characters) and draws it with real lights, soft shadows, HDR bloom and a film pass.
   Everything tunable is in LOOK below. */
import * as THREE from './three/build/three.module.js';
import {EffectComposer} from './three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from './three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from './three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from './three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from './three/examples/jsm/postprocessing/OutputPass.js';

const LOOK={
 exposure:1.15,
 bloom:{strength:0.5,radius:0.6,threshold:1.0},
 glow:3.2,          // how far past white emissive things (signs, bullets, flashes) go
 pointLight:2.6,    // brightness of the level's lamps and neon lights
 sun:3.0,           // moonlight / key light
 ambient:3.7,
 shadowSize:2048,
 maxLights:10,
 pixelRatioMax:1.5,
};

/* Art styles. Each one is a whole look for the game: how the scene is lit (multipliers on the level's own light
   colours), how shiny surfaces are, and the final colour grade (lift/gamma/gain, saturation, split tone, toon bands,
   ink outlines, VHS tape). window.NVSTYLE or localStorage 'nvstyle' picks one; 'classic' is the look before the overhaul. */
const STYLES={
 classic:{},
 noir:{name:'NEON NOIR',exposure:1.0,sun:1.6,ambient:2.4,pointLight:4.2,glow:4.5,rough:0.55,bloom:{strength:0.95,radius:0.75,threshold:0.85},
  sunTint:[0.55,0.7,1.25],ambTint:[0.75,0.65,1.25],fogTint:[0.55,0.35,0.85],
  g:{sat:1.3,con:1.18,lift:[0.0,-0.01,0.03],gain:[1.04,0.97,1.08],shadow:[0.75,0.85,1.35],high:[1.15,0.95,1.05],vig:1.2,grain:0.5,ca:0.008}},
 pastel:{name:'SUNSET PASTEL',pastel:true,exposure:1.05,sun:6.2,ambient:4.6,pointLight:1.6,glow:2.6,rough:1.15,bloom:{strength:0.42,radius:0.85,threshold:1.05},
  g:{sat:1.12,con:1.07,lift:[0.05,0.03,0.05],gain:[1.04,1.0,0.97],shadow:[0.9,0.88,1.12],high:[1.08,1.0,0.93],vig:0.45,grain:0.2,ca:0.0}},
 comic:{name:'COMIC INK',exposure:1.35,sun:3.4,ambient:5.2,pointLight:2.4,glow:3.0,rough:1.3,bloom:{strength:0.25,radius:0.4,threshold:1.2},
  g:{sat:1.35,con:1.05,lift:[0.03,0.02,0.04],gain:[1,1,1],shadow:[0.95,0.95,1.1],high:[1,1,1],vig:0.0,grain:0.0,ca:0.0,bands:3,ink:1.0}},
 vhs:{name:'VHS 1986',exposure:1.15,sun:3.0,ambient:3.9,pointLight:2.8,glow:3.6,rough:0.9,bloom:{strength:0.7,radius:0.9,threshold:0.9},
  sunTint:[1.1,1.0,0.85],
  g:{sat:0.85,con:1.08,lift:[0.035,0.02,0.04],gain:[1.06,1.0,0.92],shadow:[1.0,0.9,1.15],high:[1.1,1.02,0.88],vig:1.0,grain:1.3,ca:0.0,vhs:1.4}},
};
const GRADE0={sat:1.1,con:1.0,lift:[0,0,0],gain:[1,1,1],shadow:[0.94,0.96,1.08],high:[1.05,1.0,0.95],vig:0.75,grain:1,ca:0.004,bands:0,ink:0,vhs:0};
/* style.js ART_STYLE is the game-wide switch (default pastel); window.NVSTYLE can still flip it live here for the sample looks */
function styleName(){const n=window.NVSTYLE||(typeof ART_STYLE!=='undefined'?ART_STYLE:'classic');return STYLES[n]?n:'classic';}
/* Photo materials (2026-12-25): real CC0 surface textures from Poly Haven (see tex/README.md) drawn over the game's own
   painted tiles on the static level geometry, mapped in world space so they tile at real scale, each with a normal map
   and roughness (tex/photo-nrm.jpg: R,G = normal, B = roughness). mode 1 replaces the tile with the photo, tinted to the
   tile's own average colour (so every level keeps its palette); mode 2 keeps the painted pattern (checkers, tile motifs,
   windows) and adds the photo's grain and relief. rep = world units per repeat. Layers are rows of the strip images. */
const PHOTO=[
 {name:'clean_asphalt',rep:1.5,mode:1,gain:2.4,tiles:[7,64,65]},
 {name:'concrete_pavers',rep:1.4,mode:1,tiles:[37,180,181]},
 {name:'coast_sand_01',rep:5,mode:1,tiles:[38,72,73]},
 {name:'painted_brick',rep:1.8,mode:1,tiles:[5,84,6,85,12,86]},
 {name:'marble_01',rep:1.1,mode:2,tiles:[1,66,67,91,92,93,94,74,75,82,41,63]},
 {name:'terrazzo_tiles',rep:1.4,mode:2,tiles:[2,3,78,79,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127]},
 {name:'wood_floor',rep:1.2,mode:1,tiles:[4,13,68,69,87,95,96,97,98,160,161,162,163]},
 {name:'white_stucco',rep:1.4,mode:2,tiles:[0,33,172,174,182]},
];
const PHOTO_SZ=512,WOOD_LAYER=PHOTO.findIndex(p=>p.name==='wood_floor');
const PASTEL_LIN=typeof PASTEL_GLSL_LIN!=='undefined'?PASTEL_GLSL_LIN:'vec3 pastelL(vec3 c){return c;}';

/* A single not-a-number pixel is smeared over the whole screen by the bloom blur and shows as a black frame, and real
   graphics chips produce one from a zero-length normal or a negative colour where software GL does not. So normals are
   normalised safely, colours are clamped before pow(), and every lit material ends with OUTGUARD. */
const NVN=`vec3 nvN(vec3 v){float l=length(v);return l>1e-6?v/l:vec3(0.0,1.0,0.0);}`;
const OUTGUARD=`#include <dithering_fragment>
if(!(gl_FragColor.r>=0.0&&gl_FragColor.g>=0.0&&gl_FragColor.b>=0.0))gl_FragColor.rgb=vec3(0.0);gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(64.0));`;
const GEOM=NVN+`
attribute vec4 iR0;attribute vec4 iR1;attribute vec4 iR2;attribute vec4 iC;attribute vec4 iU;attribute vec2 iS;
vec3 gW;vec3 gN;
void geomNV(){vec3 c0=vec3(iR0.x,iR1.x,iR2.x),c1=vec3(iR0.y,iR1.y,iR2.y),c2=vec3(iR0.z,iR1.z,iR2.z),tr=vec3(iR0.w,iR1.w,iR2.w);
 vec3 S=vec3(length(c0),length(c1),length(c2))+vec3(1e-6);float tp=1.0-iS.y*(position.y+0.5);vec2 tf=iS.y<0.0?vec2(tp,1.0):vec2(tp);
 vec3 hs=S*0.5;hs.xz*=tf;vec3 q=position*S;q.xz*=tf;float r=iS.x*min(min(hs.x,hs.y),hs.z);
 vec3 cc=clamp(q,-hs+r,hs-r);vec3 d=q-cc;float dl=length(d);vec3 n=normal;vec3 ps=q;if(r>1e-5&&dl>1e-6){n=d/dl;ps=cc+n*r;}
 gW=(c0/S.x)*ps.x+(c1/S.y)*ps.y+(c2/S.z)*ps.z+tr;gN=nvN((c0/S.x)*n.x+(c1/S.y)*n.y+(c2/S.z)*n.z);}`;
const SKIN=NB=>NVN+`
attribute vec4 aBi;attribute vec4 aBw;uniform mat4 uB[${NB}];
mat4 boneNV(){return uB[int(aBi.x)]*aBw.x+uB[int(aBi.y)]*aBw.y+uB[int(aBi.z)]*aBw.z+uB[int(aBi.w)]*aBw.w;}`;
/* the atlas cell the game draws see-through (glass, light cones): renderer.js GLASS, the same test its own shader uses */
const GL_=typeof GLASS!=='undefined'?GLASS:[['0.25','0.3125'],['0.125','0.1875']];
/* atlas alpha doubles as a material id in the game: <0.84 wet, <0.9 shiny, else matte */
const ROUGH=`float roughnessFactor=roughness;{float ta=texture2D(map,vMapUv).a;if(ta<0.84)roughnessFactor=0.2;else if(ta<0.9)roughnessFactor=0.34;}
#ifdef NV_PHOTO
if(phRough>=0.0)roughnessFactor=mix(0.3,1.0,phRough);
#endif
roughnessFactor=clamp(roughnessFactor*uRough,0.04,1.0);`;

/* What shiny things mirror: a painted sky worked out per pixel instead of an environment map (no texture, no extra pass, so it
   is cheap on phones). skyC(direction) = sunset gradient, sun glow, a dark skyline and the road; the night looks get a dark
   sky with a neon horizon. NV_SHINE adds it to a surface after lighting: the atlas cell says what the surface is. */
const cellOf=t=>typeof TCELL==='function'?TCELL(t):[t&7,t>>3];
const isCell=t=>{const [x,y]=cellOf(t);return`(nvc.x==${x}.0&&nvc.y==${y}.0)`;};
const SKYC=`uniform vec3 uSunD;uniform vec3 uSkyK;
vec3 skyC(vec3 d){float up=clamp(d.y,0.0,1.0),a=atan(d.x,d.z)*7.0,b=floor(a);
 float hh=0.05+0.17*fract(sin(b*12.9898)*43758.5453),city=smoothstep(0.02,0.0,d.y-hh)*step(0.0,d.y),low=smoothstep(0.0,-0.12,d.y);
 vec3 day=mix(vec3(1.25,0.62,0.36),vec3(0.42,0.36,0.78),smoothstep(0.0,0.6,up));day=mix(day,vec3(0.24,0.11,0.24),city*0.75);
 vec3 ngt=mix(vec3(0.42,0.08,0.34),vec3(0.02,0.02,0.07),smoothstep(0.0,0.35,up));ngt=mix(ngt,vec3(0.05,0.16,0.24),city*step(0.5,fract(a*3.0)));
 vec3 c=mix(ngt,day,uSkyK.x);c=mix(c,mix(vec3(0.05,0.03,0.08),vec3(0.20,0.13,0.14),uSkyK.x),low);
 return c+uSkyK.y*vec3(1.0,0.72,0.42)*pow(max(dot(d,uSunD),0.0),90.0)*5.0;}
`;
/* white things keep some shape: brightness above 0.5 is squeezed toward 0.74, so a lit white suit or counter does not burn out (strong colours are left alone) */
const SOFTWHITE=`{float mw=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));if(mw>0.5)diffuseColor.rgb*=mix(1.0,(0.5+0.24*(1.0-exp(-(mw-0.5)/0.24)))/mw,smoothstep(0.1,0.5,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b))/mw));}`;
/* characters: how skin-like the painted colour is, and a fine weave on everything else that fades out with distance */
const NV_CLOTH=`
float nvSkin;{vec3 q=diffuseColor.rgb;float mx=max(q.r,1e-3);nvSkin=smoothstep(0.12,0.3,(q.r-q.b)/mx)*smoothstep(0.0,0.08,(q.r-q.g)/mx)*smoothstep(0.0,0.06,(q.g-q.b)/mx)*(1.0-smoothstep(0.75,0.95,(q.r-q.b)/mx));
 vec2 wv=vMapUv*vec2(700.0,900.0),fw=fwidth(wv);float fd=1.0-smoothstep(0.6,2.2,max(fw.x,fw.y));diffuseColor.rgb*=1.0+(1.0-nvSkin)*fd*0.10*(sin(wv.x)*sin(wv.y));}`;
const SHINE=`{vec3 nvV=normalize(vViewPosition),nvWN=inverseTransformDirection(normal,viewMatrix),nvR=inverseTransformDirection(reflect(-nvV,normal),viewMatrix);
 float nvF=pow(1.0-clamp(dot(nvV,normal),0.0,1.0),4.0);`;

export function create(N,oldGL){
 const oldCanvas=oldGL.canvas;
 const canvas=document.createElement('canvas');canvas.id='glnext';canvas.style.display='none';oldCanvas.after(canvas);
 /* a phone can drop this second WebGL context at any time: hand the frame back to the classic renderer for good */
 canvas.addEventListener('webglcontextlost',()=>{N.failed=true;N.live=false;show(false);console.warn('NVNEXT: graphics context lost, using the classic renderer');});
 const renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=LOOK.exposure;
 const scene=new THREE.Scene();scene.background=new THREE.Color();scene.fog=new THREE.Fog(0,10,30);
 const camera=new THREE.PerspectiveCamera(50,1,2,80);

 /* ---- lights ---- */
 const hemi=new THREE.HemisphereLight(0xffffff,0x221830,1);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(LOOK.shadowSize,LOOK.shadowSize);
 Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:70});sun.shadow.bias=-0.0010;sun.shadow.normalBias=0.045;sun.shadow.radius=3;scene.add(sun,sun.target);
 const points=[];for(let i=0;i<LOOK.maxLights;i++){const l=new THREE.PointLight(0xffffff,0,1,1.1);scene.add(l);points.push(l);}

 /* ---- ground under and around the level, so the world does not end in a void ---- */
 {const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const pst=typeof ART_PASTEL!=='undefined'&&ART_PASTEL;x.fillStyle=pst?'#b89a96':'#2a2140';x.fillRect(0,0,128,128);
  for(let i=0;i<900;i++){x.fillStyle=pst?`rgba(${200+Math.random()*55|0},${170+Math.random()*50|0},${160+Math.random()*50|0},${0.05+Math.random()*0.1})`:`rgba(${90+Math.random()*60|0},${70+Math.random()*40|0},${130+Math.random()*60|0},${0.05+Math.random()*0.1})`;x.fillRect(Math.random()*128,Math.random()*128,2,2);}
  x.strokeStyle=pst?'rgba(90,60,70,.18)':'rgba(0,0,0,.35)';x.lineWidth=2;x.strokeRect(0,0,128,128);x.strokeRect(0,0,64,64);x.strokeRect(64,64,64,64);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(200,200);t.magFilter=THREE.NearestFilter;
  const g=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({map:t,roughness:0.5}));g.rotation.x=-Math.PI/2;g.position.y=-0.03;g.receiveShadow=true;g.name='ground';scene.add(g);N._ground=g;}

 /* ---- textures taken from the game ---- */
 const texCache=new WeakMap();
 function texOf(glTex,atlas){const r=N.tex.get(glTex);if(!r||!r.src)return null;let e=texCache.get(glTex);
  if(!e||e.src!==r.src){const t=new THREE.CanvasTexture(r.src);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(atlas){t.magFilter=THREE.NearestFilter;}e={t,src:r.src,ver:r.ver};texCache.set(glTex,e);}
  else if(e.ver!==r.ver){e.ver=r.ver;e.t.needsUpdate=true;}
  return e.t;}

 /* ---- materials ---- */
 const uGlow={value:LOOK.glow},uRough={value:1},uPastel={value:0},uSunD={value:new THREE.Vector3(0,1,0)},uSkyK={value:new THREE.Vector3()};
 /* ---- photo materials: two texture arrays + a 16x16 lookup by atlas cell (R layer+1, G mode, B repeat*32) and each cell's average colour ---- */
 const uPh={on:{value:0},col:{value:null},nrm:{value:null},map:{value:null},avg:{value:null}};
 {const m=new Uint8Array(16*16*4);for(let i=0;i<PHOTO.length;i++)for(const t of PHOTO[i].tiles){const [cx,cy]=typeof TCELL==='function'?TCELL(t):[t%16,t>>4];const k=(cy*16+cx)*4;m[k]=i+1;m[k+1]=PHOTO[i].mode;m[k+2]=Math.round(PHOTO[i].rep*32);m[k+3]=Math.round((PHOTO[i].gain||1)*100);}
  const T=new THREE.DataTexture(m,16,16);T.magFilter=T.minFilter=THREE.NearestFilter;T.needsUpdate=true;uPh.map.value=T;
  const A=new THREE.DataTexture(new Uint8Array(16*16*4).fill(255),16,16);A.magFilter=A.minFilter=THREE.NearestFilter;A.colorSpace=THREE.SRGBColorSpace;A.needsUpdate=true;uPh.avg.value=A;}
 let phSrc=null;
 /* the average colour of every atlas cell (its centre, away from the gutters), from the atlas the game uploaded */
 function photoAvg(src){if(src===phSrc||!src)return;phSrc=src;let d=src.data,W=src.width;if(!d){try{const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');x.drawImage(src,0,0);d=x.getImageData(0,0,c.width,c.height).data;W=c.width;}catch(e){return;}}
  const cs=W/16,o=uPh.avg.value.image.data;for(let cy=0;cy<16;cy++)for(let cx=0;cx<16;cx++){let r=0,g=0,b=0,n=0;for(let j=cs*0.2;j<cs*0.8;j+=2)for(let i=cs*0.2;i<cs*0.8;i+=2){const k=(((cy*cs+j)|0)*W+((cx*cs+i)|0))*4;r+=d[k];g+=d[k+1];b+=d[k+2];n++;}
   const q=(cy*16+cx)*4;o[q]=r/n;o[q+1]=g/n;o[q+2]=b/n;o[q+3]=255;}uPh.avg.value.needsUpdate=true;}
 /* the strips load in the background; until they are in, the level draws with its painted tiles as before */
 {const load=(url,srgb)=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
    const L=Math.round(im.height/im.width),d=new Uint8Array(x.getImageData(0,0,im.width,im.height).data.buffer);const t=new THREE.DataArrayTexture(d,im.width,im.width,L);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;res(t);}catch(e){rej(e);}};im.onerror=rej;im.src=url;});
  if(!window.NOPHOTO)Promise.all([load('tex/photo-col.jpg',true),load('tex/photo-nrm.jpg',false)]).then(([c,n])=>{uPh.col.value=c;uPh.nrm.value=n;uPh.on.value=1;N.photo=true;}).catch(e=>console.warn('NVNEXT: photo textures not loaded',e));}
 const PH_FRAG=`uniform float uPhOn;uniform highp sampler2DArray uPhCol;uniform highp sampler2DArray uPhNrm;uniform sampler2D uPhMap;uniform sampler2D uPhAvg;varying vec3 vPW;varying vec3 vPN;`;
 const PH_MAIN=`float phOn=0.0;float phRough=-1.0;vec3 phN=vec3(0.0,1.0,0.0);
  if(uPhOn>0.5&&vEm<0.5){vec2 cell=floor(vMapUv*16.0);vec4 mp=texture2D(uPhMap,(cell+0.5)/16.0);
   if(mp.r>0.0){float layer=floor(mp.r*255.0+0.5)-1.0,mode=floor(mp.g*255.0+0.5),rep=mp.b*255.0/32.0;
    /* plain boxes painted brown are timber: give them the wood grain instead of plaster */
    if(cell.x+cell.y<0.5){vec3 q=vColor.rgb;float sr=(q.r-q.b)/max(q.r,1e-3);if(q.r>q.g*1.25&&q.g>q.b*1.1&&sr>0.45&&q.r<0.42)layer=${WOOD_LAYER}.0;}
    vec3 Nw=normalize(vPN),an=abs(Nw),T,Bv;vec2 puv;
    if(an.y>=an.x&&an.y>=an.z){puv=vec2(vPW.x,-vPW.z);T=vec3(1.0,0.0,0.0);Bv=vec3(0.0,0.0,-1.0);Nw=vec3(0.0,sign(Nw.y),0.0);}
    else if(an.x>an.z){float sx=sign(Nw.x);puv=vec2(-vPW.z*sx,vPW.y);T=vec3(0.0,0.0,-sx);Bv=vec3(0.0,1.0,0.0);Nw=vec3(sx,0.0,0.0);}
    else{float sz=sign(Nw.z);puv=vec2(vPW.x*sz,vPW.y);T=vec3(sz,0.0,0.0);Bv=vec3(0.0,1.0,0.0);Nw=vec3(0.0,0.0,sz);}
    vec3 uvl=vec3(puv/rep,layer);vec3 pc=texture(uPhCol,uvl).rgb/0.2158;vec3 pn=texture(uPhNrm,uvl).rgb;
    if(mode<1.5){diffuseColor.rgb=texture2D(uPhAvg,(cell+0.5)/16.0).rgb*vColor.rgb*pc*(mp.a*2.55);}
    else{float g=dot(pc,vec3(0.299,0.587,0.114));diffuseColor.rgb*=mix(1.0,g,0.55);}
    vec2 nxy=(pn.xy*2.0-1.0)*(mode<1.5?1.0:0.6);vec3 nt=vec3(nxy,sqrt(max(1.0-dot(nxy,nxy),0.0)));
    phN=normalize(T*nt.x+Bv*nt.y+Nw*nt.z);phRough=pn.b;phOn=1.0;}
   /* contact shading: upright faces darken where they meet the floor, so furniture and walls sit on it */
   if(abs(vPN.y)<0.6&&vPW.y>-0.02)diffuseColor.rgb*=mix(0.58,1.0,smoothstep(-0.05,0.38,vPW.y));}`;
 function batchMat(opts){const photo=!!opts.photo;delete opts.photo;const m=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,alphaTest:0.5,side:THREE.DoubleSide,roughness:0.82,metalness:0},opts));
  const glass=!!opts.transparent;
  m.onBeforeCompile=s=>{s.uniforms.uGlow=uGlow;s.uniforms.uRough=uRough;s.uniforms.uPastel=uPastel;s.uniforms.uSunD=uSunD;s.uniforms.uSkyK=uSkyK;
   if(photo){Object.assign(s.uniforms,{uPhOn:uPh.on,uPhCol:uPh.col,uPhNrm:uPh.nrm,uPhMap:uPh.map,uPhAvg:uPh.avg});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPW;varying vec3 vPN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPW=transformed;vPN=normal;');
    s.fragmentShader='#define NV_PHOTO 1\n'+s.fragmentShader.replace('#include <common>','#include <common>\n'+PH_FRAG).replace('#include <color_fragment>','#include <color_fragment>\n'+PH_MAIN)
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(phOn>0.5)normal=normalize((viewMatrix*vec4(phN,0.0)).xyz);');}
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vEm;')
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvEm=dot(objectNormal,objectNormal)<0.01?1.0:0.0;if(vEm>0.5)objectNormal=vec3(0.0,1.0,0.0);')
    .replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb=pow(max(vColor.rgb,vec3(0.0)),vec3(2.2));');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vEm;uniform float uGlow;uniform float uRough;uniform float uPastel;\n'+PASTEL_LIN+SKYC)
    .replace('#include <color_fragment>','#include <color_fragment>\nif(uPastel>0.5&&vEm<0.5){diffuseColor.rgb=pastelL(diffuseColor.rgb);'+SOFTWHITE+'}')
    .replace('#include <roughnessmap_fragment>',ROUGH)
    .replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n'+(glass?`diffuseColor.a=(vMapUv.x>${GL_[0][0]}&&vMapUv.x<${GL_[0][1]}&&vMapUv.y>${GL_[1][0]}&&vMapUv.y<${GL_[1][1]})?0.3:1.0;`:''))
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vEm>0.5){totalEmissiveRadiance=diffuseColor.rgb*uGlow;diffuseColor.rgb=vec3(0.0);roughnessFactor=1.0;}')
    .replace('#include <opaque_fragment>','if(vEm<0.5)'+SHINE+`vec2 nvc=floor(vMapUv*16.0);
     if(${isCell(56)})outgoingLight+=skyC(nvR)*(0.045+0.42*nvF);
     else if(${isCell(58)})outgoingLight=outgoingLight*0.35+skyC(nvR)*(diffuseColor.rgb*0.75+0.2*nvF);
     else if(${isCell(57)})outgoingLight+=skyC(nvR)*(0.16+0.7*nvF);
     ${glass?`else if(${isCell(20)}){float k=0.12+0.42*nvF;outgoingLight=mix(outgoingLight*0.45,skyC(nvR),k);diffuseColor.a=0.2+k*0.8;}`:''}}
     #include <opaque_fragment>`)
    .replace('#include <dithering_fragment>',OUTGUARD);};
  m.customProgramCacheKey=()=>'nvbatch'+(glass?'g':'')+(photo?'p':'');return m;}
 function instPatch(s,lit){s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+GEOM+(lit?'\nvarying vec4 vIC;':''));
  if(lit)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','geomNV();vec3 objectNormal=gN;vIC=vec4(pow(max(iC.rgb,vec3(0.0)),vec3(2.2)),iC.w);')
   .replace('#include <begin_vertex>','vec3 transformed=gW;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=mix(iU.xy,iU.zw,uv);');
  else s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','geomNV();vec3 transformed=gW;');}
 function instMat(){const m=new THREE.MeshStandardMaterial({alphaTest:0.5,roughness:0.6,metalness:0,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.uGlow=uGlow;s.uniforms.uPastel=uPastel;s.uniforms.uSunD=uSunD;s.uniforms.uSkyK=uSkyK;instPatch(s,true);
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vIC;uniform float uGlow;uniform float uPastel;\n'+PASTEL_LIN+SKYC)
    .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vIC.rgb;if(uPastel>0.5&&vIC.w<0.5){diffuseColor.rgb=pastelL(diffuseColor.rgb);'+SOFTWHITE+'}')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vIC.w>0.5){totalEmissiveRadiance=diffuseColor.rgb*uGlow;diffuseColor.rgb=vec3(0.0);}')
    .replace('#include <opaque_fragment>','if(vIC.w<0.5)'+SHINE+`vec2 nvc=floor(vMapUv*16.0);
     if(${isCell(58)})outgoingLight=outgoingLight*0.35+skyC(nvR)*(diffuseColor.rgb*0.75+0.2*nvF);
     else outgoingLight+=skyC(nvWN)*(diffuseColor.rgb*0.5+0.06)*nvF;}
     #include <opaque_fragment>`)
    .replace('#include <dithering_fragment>',OUTGUARD);};
  m.customProgramCacheKey=()=>'nvinst';return m;}
 function instDepth(){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.onBeforeCompile=s=>instPatch(s,false);m.customProgramCacheKey=()=>'nvinstd';return m;}
 function skinMats(NB){const uB={value:null},uHead={value:0};
  const m=new THREE.MeshStandardMaterial({roughness:0.62,metalness:0,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.uB=uB;s.uniforms.uHead=uHead;s.uniforms.uPastel=uPastel;s.uniforms.uSunD=uSunD;s.uniforms.uSkyK=uSkyK;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+SKIN(NB))
   .replace('#include <beginnormal_vertex>','mat4 MB=boneNV();vec3 objectNormal=nvN((MB*vec4(normal,0.0)).xyz);')
   .replace('#include <begin_vertex>','vec3 transformed=(MB*vec4(position,1.0)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uPastel;uniform float uHead;\n'+PASTEL_LIN+SKYC).replace('#include <map_fragment>','#include <map_fragment>\nif(uPastel>0.5)diffuseColor.rgb=pastelL(diffuseColor.rgb);\n'+SOFTWHITE+NV_CLOTH)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(0.78,0.46,nvSkin);')
    .replace('#include <opaque_fragment>',SHINE+`float nvS=dot(nvWN,uSunD);
     /* skin: the shadow edge goes warm instead of grey, as light bleeds through it; cloth: a soft sheen at the edges */
     outgoingLight+=diffuseColor.rgb*vec3(0.55,0.16,0.10)*nvSkin*uSkyK.z*smoothstep(-0.55,0.0,nvS)*(1.0-smoothstep(0.0,0.45,nvS));
     outgoingLight+=skyC(normalize(nvWN+vec3(0.0,0.35,0.0)))*(diffuseColor.rgb*0.75+0.05)*nvF*mix(1.0,0.6,nvSkin);
     /* hair: a band of light across the strands */
     if(uHead>0.5){float hb=pow(max(dot(normalize(nvWN+vec3(0.0,0.45,0.0)),normalize(uSunD+inverseTransformDirection(nvV,viewMatrix))),0.0),18.0);outgoingLight+=(1.0-nvSkin)*hb*(diffuseColor.rgb*1.1+0.05)*uSkyK.z*(0.75+0.25*sin(vMapUv.x*420.0));}}
     #include <opaque_fragment>`).replace('#include <dithering_fragment>',OUTGUARD);};
  m.customProgramCacheKey=()=>'nvskin'+NB;
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
  d.onBeforeCompile=s=>{s.uniforms.uB=uB;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+SKIN(NB)).replace('#include <begin_vertex>','vec3 transformed=(boneNV()*vec4(position,1.0)).xyz;');};
  d.customProgramCacheKey=()=>'nvskind'+NB;return{m,d,uB,uHead};}

 /* the game's buffers are bigger than what is drawn, so never let Three measure them */
 const BIG=new THREE.Sphere(new THREE.Vector3(),1e6);
 /* ---- game Batch (12 floats per vertex, renderer.js VSTRIDE: pos, normal, uv, colour, then 4 packed bytes Three does not read) -> Three mesh, zero copy ---- */
 function batchMesh(mat,opts={}){const mesh=new THREE.Mesh(new THREE.BufferGeometry(),mat);mesh.geometry.boundingSphere=BIG;mesh.frustumCulled=false;mesh.castShadow=!!opts.cast;mesh.receiveShadow=opts.receive!==false;
  if(opts.order!==undefined)mesh.renderOrder=opts.order;mesh.userData={arr:null,ib:null,ver:-1};scene.add(mesh);return mesh;}
 function syncBatch(mesh,B,isStatic){const u=mesh.userData;if(!B||!B.n){mesh.visible=false;return;}mesh.visible=true;
  if(u.arr!==B.f){mesh.geometry.dispose();const g=new THREE.BufferGeometry(),ib=new THREE.InterleavedBuffer(B.f,12);ib.setUsage(isStatic?THREE.StaticDrawUsage:THREE.DynamicDrawUsage);
   g.setAttribute('position',new THREE.InterleavedBufferAttribute(ib,3,0));g.setAttribute('normal',new THREE.InterleavedBufferAttribute(ib,3,3));
   g.setAttribute('uv',new THREE.InterleavedBufferAttribute(ib,2,6));g.setAttribute('color',new THREE.InterleavedBufferAttribute(ib,3,8));g.boundingSphere=BIG;mesh.geometry=g;u.arr=B.f;u.ib=ib;u.ver=-1;}
  if(isStatic){const r=N.buf.get(B.buf),v=r?r.ver:0;if(v!==u.ver){u.ver=v;u.ib.needsUpdate=true;}}
  else{u.ib.clearUpdateRanges();u.ib.addUpdateRange(0,B.n*12);u.ib.needsUpdate=true;}
  mesh.geometry.setDrawRange(0,B.n);}

 /* ---- game InstBatch (24 floats per rounded box) -> instanced mesh ---- */
 function template(Nn){const v=[],n=[],t=[],ix=[];const F=[[0,1,2,1],[0,1,2,-1],[1,2,0,1],[1,2,0,-1],[2,0,1,1],[2,0,1,-1]];
  for(const [ax,ua,va,sg] of F){const b=v.length/3;for(let j=0;j<=Nn;j++)for(let i=0;i<=Nn;i++){const u=i/Nn,w=j/Nn,p=[0,0,0],q=[0,0,0];p[ax]=0.5*sg;p[ua]=(u-0.5)*sg;p[va]=w-0.5;q[ax]=sg;v.push(...p);n.push(...q);t.push(u,w);}
   for(let j=0;j<Nn;j++)for(let i=0;i<Nn;i++){const a=b+j*(Nn+1)+i,c=a+Nn+1;ix.push(a,a+1,c+1,a,c+1,c);}}return{v,n,t,ix};}
 function instMesh(Nn){const mesh=new THREE.Mesh(new THREE.InstancedBufferGeometry(),instMat());mesh.geometry.boundingSphere=BIG;mesh.customDepthMaterial=instDepth();mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;mesh.userData={arr:null,ib:null,tpl:template(Nn)};scene.add(mesh);return mesh;}
 function syncInst(mesh,B){const u=mesh.userData;if(!B||!B.n){mesh.visible=false;return;}mesh.visible=true;
  if(u.arr!==B.f){mesh.geometry.dispose();const g=new THREE.InstancedBufferGeometry(),T=u.tpl;g.setAttribute('position',new THREE.Float32BufferAttribute(T.v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(T.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T.t,2));g.setIndex(T.ix);
   const ib=new THREE.InstancedInterleavedBuffer(B.f,24,1);ib.setUsage(THREE.DynamicDrawUsage);const at=(nm,sz,off)=>g.setAttribute(nm,new THREE.InterleavedBufferAttribute(ib,sz,off));
   at('iR0',4,0);at('iR1',4,4);at('iR2',4,8);at('iC',4,12);at('iU',4,16);at('iS',2,20);g.boundingSphere=BIG;mesh.geometry=g;u.arr=B.f;u.ib=ib;}
  u.ib.clearUpdateRanges();u.ib.addUpdateRange(0,B.n*24);u.ib.needsUpdate=true;mesh.geometry.instanceCount=B.n;}

 /* ---- skinned characters: the game's own models, textures and bone matrices ---- */
 const charGeo=new WeakMap(),charPool=[];
 function geoOf(mm){let g=charGeo.get(mm);if(g)return g;const d=k=>{const r=N.buf.get(mm[k]);return r&&r.data;};const p=d('p'),n=d('n'),t=d('t'),bi=d('bi'),bw=d('bw'),ix=d('i');if(!p||!n||!t||!bi||!bw||!ix)return null;
  g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('uv',new THREE.BufferAttribute(t,2));
  g.setAttribute('aBi',new THREE.BufferAttribute(bi,4));g.setAttribute('aBw',new THREE.BufferAttribute(bw,4));g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=BIG;charGeo.set(mm,g);return g;}
 /* the game freed a character model (models.js freeModel): let go of its geometry and texture here too, or every hub visit
    left a few dozen 512px textures and meshes on the GPU */
 function free(parts){for(const mm of parts||[]){const g=charGeo.get(mm);if(g){g.dispose();charGeo.delete(mm);}
   const e=mm.tex&&texCache.get(mm.tex);if(e){e.t.dispose();texCache.delete(mm.tex);}}}
 /* models.js warmLooks built a model ahead of time: make its mesh and upload its texture now, not on the frame it first shows */
 function prep(parts){try{for(const mm of parts||[]){geoOf(mm);const t=texOf(mm.tex,false);if(t)renderer.initTexture(t);}}catch(e){}}
 function syncChars(){let k=0;const M=N.models;
  if(M)for(const q of N.chars){const parts=M[q.id];if(!parts)continue;const NB=q.B.length/16;
   for(const mm of parts){const g=geoOf(mm),tx=texOf(mm.tex,false);if(!g||!tx)continue;let s=charPool[k];
    if(!s||s.NB!==NB){const mats=skinMats(NB),mesh=new THREE.Mesh(g,mats.m);mesh.customDepthMaterial=mats.d;mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);if(s)scene.remove(s.mesh);s=charPool[k]={mesh,mats,NB};}
    s.mesh.geometry=g;if(s.mats.m.map!==tx){const had=!!s.mats.m.map;s.mats.m.map=tx;if(!had)s.mats.m.needsUpdate=true;}s.mats.uB.value=q.B;s.mats.uHead.value=mm===parts[0]?0:1;s.mesh.visible=true;k++;}}
  for(;k<charPool.length;k++)charPool[k].mesh.visible=false;}

 const mStatic=batchMesh(batchMat({photo:true}),{cast:true});
 const mDecal=batchMesh(batchMat({depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),{order:1});
 const mPool=batchMesh(batchMat({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),{order:2});
 const mDyn=batchMesh(batchMat({}),{cast:true,order:3});
 /* car glass (cars.js carGlassFlush): tinted panes drawn over the cabins */
 const mGlass=batchMesh(batchMat({transparent:true,depthWrite:false}),{order:4,receive:false});
 /* a hub's fixed geometry (index.html hubFixStart): built and uploaded once, drawn like the dynamic batch */
 const mFix=batchMesh(batchMat({photo:true}),{cast:true,order:3});
 const mOver=batchMesh(batchMat({depthTest:false,depthWrite:false,transparent:true}),{order:10,receive:false});
 const mHi=instMesh(3),mLo=instMesh(1);

 /* ---- post-processing: HDR bloom -> tonemap -> film ---- */
 const crt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:window.QLOCK>=2?0:4});crt.depthTexture=new THREE.DepthTexture(1,1);
 const composer=new EffectComposer(renderer,crt);
 composer.addPass(new RenderPass(scene,camera));
 /* ink outlines (comic style): dark lines where the depth jumps, drawn on the HDR scene before bloom */
 const inkP=new ShaderPass({uniforms:{tDiffuse:{value:null},tDepth:{value:null},px:{value:new THREE.Vector2(1/1280,1/720)},nf:{value:new THREE.Vector2(1,90)},ink:{value:1}},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D tDiffuse,tDepth;uniform vec2 px,nf;uniform float ink;varying vec2 v;
  float z(vec2 p){float d=texture2D(tDepth,p).x*2.0-1.0;return 2.0*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
  void main(){vec4 c=texture2D(tDiffuse,v);float z0=z(v);vec2 o=px*2.0;
   float e=abs(z(v+vec2(o.x,0.0))+z(v-vec2(o.x,0.0))-2.0*z0)+abs(z(v+vec2(0.0,o.y))+z(v-vec2(0.0,o.y))-2.0*z0);
   e=smoothstep(0.02,0.07,e/z0*6.0);c.rgb=mix(c.rgb,vec3(0.012,0.006,0.02),e*ink);gl_FragColor=c;}`});
 {const r0=inkP.render;inkP.render=function(r,w,rb){this.uniforms.tDepth.value=rb.depthTexture;this.uniforms.nf.value.set(camera.near,camera.far);return r0.apply(this,arguments);};}
 inkP.enabled=false;composer.addPass(inkP);
 const bloom=new UnrealBloomPass(new THREE.Vector2(1,1),LOOK.bloom.strength,LOOK.bloom.radius,LOOK.bloom.threshold);composer.addPass(bloom);
 composer.addPass(new OutputPass());
 const film=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},grain:{value:0.35},flash:{value:new THREE.Vector4()},px:{value:new THREE.Vector2(1/1280,1/720)},
   sat:{value:1.1},con:{value:1},lift:{value:new THREE.Vector3()},gain:{value:new THREE.Vector3(1,1,1)},shT:{value:new THREE.Vector3(0.94,0.96,1.08)},hiT:{value:new THREE.Vector3(1.05,1,0.95)},
   vig:{value:0.75},gk:{value:1},ca:{value:0.004},bands:{value:0},ink:{value:0},vhs:{value:0}},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float t;uniform float grain;uniform vec4 flash;uniform vec2 px;
  uniform float sat,con,vig,gk,ca,bands,ink,vhs;uniform vec3 lift,gain,shT,hiT;varying vec2 v;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}
  float lu(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
  vec3 tap(vec2 p){return texture2D(tDiffuse,p).rgb;}
  void main(){vec2 uv=v;
   if(vhs>0.0){uv.x+=(h(vec2(floor(v.y*240.0),t))-0.5)*0.0025*vhs;}
   vec2 d=uv-0.5;float r2=dot(d,d);vec2 o=d*r2*ca;
   vec3 c=vec3(texture2D(tDiffuse,uv+o).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-o).b);
   if(vhs>0.0){vec3 b=(tap(uv-vec2(px.x*3.0,0.0))+tap(uv-vec2(px.x*6.0,0.0)))*0.5;float y=lu(c);vec3 ch=mix(c,b,0.7*vhs)-lu(mix(c,b,0.7*vhs));c=y+ch;}
   float l=lu(c);
   if(bands>0.0){float lb=l*bands;float q=(floor(lb)+smoothstep(0.42,0.58,fract(lb)))/bands;q=max(q,0.16);c*=clamp(q/max(l,1e-3),0.0,2.5);l=lu(c);}
   c=mix(vec3(l),c,sat);c=(c-0.5)*con+0.5;
   c*=mix(shT,hiT,smoothstep(0.0,0.7,l));c=c*gain+lift*(1.0-c);
   if(ink>0.0){float a=lu(tap(uv+vec2(-px.x,-px.y))),b=lu(tap(uv+vec2(0.0,-px.y))),cc=lu(tap(uv+vec2(px.x,-px.y))),dd=lu(tap(uv+vec2(-px.x,0.0))),
     e=lu(tap(uv+vec2(px.x,0.0))),f=lu(tap(uv+vec2(-px.x,px.y))),g=lu(tap(uv+vec2(0.0,px.y))),hh=lu(tap(uv+vec2(px.x,px.y)));
    float gx=(cc+2.0*e+hh)-(a+2.0*dd+f),gy=(f+2.0*g+hh)-(a+2.0*b+cc);float ed=sqrt(gx*gx+gy*gy)/(0.12+l);
    c=mix(c,vec3(0.04,0.02,0.07),smoothstep(0.55,1.1,ed)*ink);}
   c*=1.0-r2*vig;
   if(vhs>0.0){c*=0.92+0.08*sin(v.y/px.y*3.14159);c+=vec3(0.02,0.0,0.03)*vhs*step(0.985,h(vec2(floor(v.y*90.0),floor(t*24.0))));}
   c+=(h(v*900.0)-0.5)*0.08*grain*gk;c=mix(c,flash.rgb,flash.a);gl_FragColor=vec4(max(c,vec3(0.0)),1.0);}`});composer.addPass(film);
 /* ---- art style: lighting multipliers + the grade above ---- */
 let ST=null,stN='';const tint=(c,k)=>{if(k)c.setRGB(c.r*k[0],c.g*k[1],c.b*k[2]);};
 function applyStyle(){const n=styleName();if(n===stN)return;stN=n;N.style=n;ST=Object.assign({},LOOK,STYLES[n]);const G2=Object.assign({},GRADE0,STYLES[n].g||{}),U=film.uniforms;
  renderer.toneMappingExposure=ST.exposure;uPastel.value=ST.pastel?1:0;uGlow.value=ST.glow;uRough.value=ST.rough||1;bloom.strength=ST.bloom.strength;bloom.radius=ST.bloom.radius;bloom.threshold=ST.bloom.threshold;
  U.sat.value=G2.sat;U.con.value=G2.con;U.lift.value.fromArray(G2.lift);U.gain.value.fromArray(G2.gain);U.shT.value.fromArray(G2.shadow);U.hiT.value.fromArray(G2.high);
  U.vig.value=G2.vig;U.gk.value=G2.grain;U.ca.value=G2.ca;U.bands.value=G2.bands;U.ink.value=0;inkP.enabled=G2.ink>0;{const sm=inkP.enabled||window.QLOCK>=2?0:4;for(const rt of [composer.renderTarget1,composer.renderTarget2])if(rt.samples!==sm){rt.samples=sm;rt.dispose();}}inkP.uniforms.ink.value=G2.ink;N._ground.material.color.setRGB(...(ST.groundTint||(ST.pastel?[1,1,1]:[1,1,1])));U.vhs.value=G2.vhs;}

 /* ---- sizing and quality. Levels: 0 full, 1 lower resolution, 2 no shadows, 3 no bloom and half resolution.
    Automatic by frame time, or forced by window.QLOCK (the same switch the classic renderer and the tests use). ---- */
 const SCALE=[1,0.8,0.7,0.5];let W=0,H=0,pr=0,q=-1,ema=16,slowT=0,last=performance.now();
 function setQ(n){n=Math.max(0,Math.min(3,n|0));if(n===q)return;q=n;sun.castShadow=q<2;bloom.enabled=q<3;}
 function resize(){const want=Math.min(devicePixelRatio||1,LOOK.pixelRatioMax)*SCALE[q];if(innerWidth===W&&innerHeight===H&&want===pr)return;W=innerWidth;H=innerHeight;pr=want;
  renderer.setPixelRatio(pr);renderer.setSize(W,H,false);composer.setPixelRatio(pr);composer.setSize(W,H);camera.aspect=W/H;film.uniforms.px.value.set(1/(W*pr),1/(H*pr));inkP.uniforms.px.value.copy(film.uniforms.px.value);}
 function quality(){if(window.QLOCK!==undefined){setQ(window.QLOCK);return;}if(q<0)setQ(0);const now=performance.now(),dt=now-last;last=now;if(dt>250)return;ema=ema*0.95+dt*0.05;
  if(ema>24){slowT+=dt;if(slowT>2500&&q<3){setQ(q+1);slowT=0;}}else if(ema<14){slowT-=dt;if(slowT<-8000&&q>0){setQ(q-1);slowT=0;}}else slowT*=0.98;}

 /* ---- warm-up: the first gameplay frames only hand the level to Three and build every shader it will need, while the
    classic renderer keeps drawing, so switching to the new renderer does not freeze the game. renderer.compile() only sees
    the scene's own materials, so the rest is collected too: the characters' skinned shader (they may not be on screen yet),
    the shadow-map depth shaders, the bloom/output/film passes (a dry run of the composer that compiles instead of drawing)
    and the scene with shadows switched the other way (the automatic quality ladder turns them off and on).
    With KHR_parallel_shader_compile the driver builds them all in the background; without it (some phones and browsers)
    they are built a few per frame so no single frame stalls for long. ---- */
 let warm=0,jobs=null,warmT0=0,warmP=null;
 const WGEO=(()=>{const g=new THREE.BufferGeometry(),z=n=>new THREE.BufferAttribute(new Float32Array(3*n),n);g.setAttribute('position',z(3));g.setAttribute('normal',z(3));g.setAttribute('uv',z(2));
  g.setAttribute('aBi',z(4));g.setAttribute('aBw',z(4));g.boundingSphere=BIG;return g;})();
 const wMesh=m=>{const me=new THREE.Mesh(WGEO,m);me.frustumCulled=false;return me;};
 function warmJobs(atlas){const J=[],D=[],rt=composer.readBuffer;
  const nbs=typeof PS2C!=='undefined'&&PS2C.nbs||0;
  /* depth shaders the shadow pass will use: a caster's customDepthMaterial, else Three's own depth material, either way
     given the caster's map, alpha test and flipped side the way WebGLShadowMap does it */
  const seen=new Set(),depthOf=(m,d)=>{const k=(d?d.uuid:'')+'|'+(m.map?1:0)+'|'+m.alphaTest+'|'+m.side;if(seen.has(k))return;seen.add(k);d=d||new THREE.MeshDepthMaterial();
   d.map=m.map;d.alphaTest=m.alphaTest;d.side=m.shadowSide!==null?m.shadowSide:m.side===THREE.DoubleSide?THREE.DoubleSide:m.side===THREE.BackSide?THREE.FrontSide:THREE.BackSide;D.push({o:wMesh(d),tgt:rt,depth:1});};
  if(nbs){const sk=skinMats(nbs);sk.m.map=atlas;J.push({o:wMesh(sk.m),tgt:rt});depthOf(sk.m,sk.d);}
  scene.traverse(o=>{if(o.isMesh&&o.castShadow)depthOf(o.material,o.customDepthMaterial);});
  /* the scene's own materials, one mesh per job */
  scene.traverse(o=>{if(o.isMesh)J.push({o,tgt:rt});});
  /* dry run of the post-processing chain: every draw it would make becomes a compile with the same target */
  const real=renderer.render,bl=bloom.enabled;bloom.enabled=true;
  renderer.render=function(sc,cam){if(sc!==scene)J.push({o:sc,cam,tgt:renderer.getRenderTarget(),mat:sc.material});};
  try{composer.render(0);}catch(e){}finally{renderer.render=real;bloom.enabled=bl;renderer.setRenderTarget(null);}
  /* last: the scene again with shadows the other way round */
  scene.traverse(o=>{if(o.isMesh)J.push({o,tgt:rt,flip:1});});
  /* depth shaders go last: the shadow pass reuses the light set-up left by the previous compile or frame, which then has the sun's shadow in it */
  return J.concat(D);}
 /* the shadow pass draws with the scene's lights and shadow but no fog; a post pass draws its quad on its own (no lights, no fog) */
 function runJob(j,list){const was=sun.castShadow,fog=scene.fog,m0=j.mat?j.o.material:null,tsc=j.mat?j.o:scene;
  try{if(j.flip)sun.castShadow=!was;if(j.depth){sun.castShadow=true;scene.fog=null;}if(j.mat)j.o.material=j.mat;renderer.setRenderTarget(j.tgt||null);
   if(list)list.push(renderer.compileAsync(j.o,j.cam||camera,tsc));else renderer.compile(j.o,j.cam||camera,tsc);}
  catch(e){if(!N.warmErr)console.warn('NVNEXT warm-up',N.warmErr=e);}finally{sun.castShadow=was;scene.fog=fog;if(m0)j.o.material=m0;renderer.setRenderTarget(null);}}
 function warmUp(atlas){
  if(!warm){warm=1;N.warming=true;N.live=false;show(false);warmT0=performance.now();try{renderer.initTexture(atlas);}catch(e){}try{jobs=warmJobs(atlas);}catch(e){jobs=[];}N.warmJobs=jobs.length;
   if(renderer.extensions.has('KHR_parallel_shader_compile')){const ps=[];for(const j of jobs)runJob(j,ps);jobs=[];warmP=Promise.all(ps);warmP.then(warmDone,warmDone);setTimeout(warmDone,8000);}
   return;}
  /* no background compiling: a few jobs per frame, within a small time budget */
  if(jobs&&jobs.length){const t=performance.now();while(jobs.length&&performance.now()-t<12)runJob(jobs.shift());if(!jobs.length&&!warmP)warmDone();}}
 function warmDone(){if(warm===2)return;warm=2;N.warming=false;N.warmMs=Math.round(performance.now()-warmT0);N.warmPrograms=renderer.info.programs?renderer.info.programs.length:0;}

 const V=new THREE.Vector3();
 function draw(o){applyStyle();quality();resize();const G=o.G;
  camera.fov=o.fovy*180/Math.PI;camera.near=G.cine?0.3:1;camera.far=G.cine?150:90;camera.position.set(o.eye[0],o.eye[1],o.eye[2]);camera.up.set(0,1,0);camera.lookAt(o.tgt[0],o.tgt[1],o.tgt[2]);camera.updateProjectionMatrix();
  scene.background.setRGB(o.fogC[0],o.fogC[1],o.fogC[2],THREE.SRGBColorSpace);tint(scene.background,ST.fogTint);scene.fog.color.copy(scene.background);scene.fog.near=o.fog[0];scene.fog.far=o.fog[1]*1.1;
  hemi.color.setRGB(o.amb[0],o.amb[1],o.amb[2]);hemi.groundColor.copy(hemi.color).multiplyScalar(0.6);tint(hemi.color,ST.ambTint);hemi.groundColor.copy(hemi.color).multiplyScalar(0.6);hemi.intensity=ST.ambient;
  sun.color.setRGB(o.lc[0],o.lc[1],o.lc[2]);tint(sun.color,ST.sunTint);sun.intensity=ST.sun;const ld=ST.sunDir||o.ld;uSunD.value.set(-ld[0],-ld[1],-ld[2]).normalize();uSkyK.value.set(ST.pastel?1:0,ST.pastel?1:0.12,ST.pastel?1:0.3);
  {const s=30/sun.shadow.mapSize.x*4,tx=Math.round(o.tgt[0]/s)*s,tz=Math.round(o.tgt[2]/s)*s;sun.target.position.set(tx,0,tz);sun.position.set(tx-ld[0]*30,-ld[1]*30,tz-ld[2]*30);}
  const ls=o.lights||[];for(let i=0;i<points.length;i++){const p=points[i],l=ls[i];if(!l){p.intensity=0;continue;}p.position.set(l.x,l.y,l.z);p.color.setRGB(Math.min(l.c[0],1),Math.min(l.c[1],1),Math.min(l.c[2],1),THREE.SRGBColorSpace);
   p.intensity=ST.pointLight*Math.max(1,l.c[0],l.c[1],l.c[2]);p.distance=l.r*1.35;}
  const atlas=texOf(o.atlasTex,true);if(!atlas)return;{const r=N.tex.get(o.atlasTex);if(r)photoAvg(r.src);}for(const m of [mStatic,mDecal,mPool,mDyn,mGlass,mFix,mOver,mHi,mLo])if(m.material.map!==atlas){m.material.map=atlas;m.material.needsUpdate=true;}
  syncBatch(mStatic,G.staticB,true);syncBatch(mDecal,G.decalB,true);syncBatch(mPool,o.poolB,false);syncBatch(mDyn,o.dynB,false);syncBatch(mGlass,o.glassB,false);syncBatch(mFix,G.def&&(G.def.hub||G.invHome)&&G.fixB&&G.fixB.buf?G.fixB:null,true);syncBatch(mOver,o.ovB,false);
  syncInst(mHi,o.IBhi);syncInst(mLo,o.IBlo);syncChars();
  N._ground.position.y=G.up2?-3.5:G.lowGround?-3.55:-0.03;N._ground.position.x=Math.round(o.tgt[0]/2)*2;N._ground.position.z=Math.round(o.tgt[2]/2)*2;
  film.uniforms.t.value=o.time%10;film.uniforms.grain.value=o.grain||0;const fl=Math.min(Math.max(G.flash||0,0),0.7),fc=G.flashC||[0,0,0];film.uniforms.flash.value.set(fc[0],fc[1],fc[2],fl);
  if(warm<2){warmUp(atlas);return;}
  composer.render();N.frames=(N.frames||0)+1;}
 function show(live){canvas.style.display=live?'block':'none';oldCanvas.style.visibility=live?'hidden':'';}
 return{draw,show,free,prep,LOOK,STYLES,scene,camera,renderer,bloom,get quality(){return q;}};
}
