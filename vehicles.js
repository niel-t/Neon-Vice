'use strict';
/* Split out of index.html's inline script (C10): vehicles, the Miami Vice cutscene and the render entry point.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
if(!gl)throw new Error('no webgl');/* no WebGL: stop here too, so the page shows the one clear error instead of a chain of missing names */
/* ================= VEHICLES ================= */
const CHR=[0.9,0.91,0.94],LENS_W=[1,0.97,0.86],LENS_R=[1,0.07,0.12],LENS_A=[1,0.55,0.12];
/* a turned shape round the wheel's axle: pts = [radius, z, how far the normal leans along the axle (-1..1)], smooth shaded */
function lathe(B,m0,pts,n,col,uv,tread){uv=uv||WUV;const um=(uv[0]+uv[2])/2,vm=(uv[1]+uv[3])/2,s=Math.hypot(m0[0],m0[4],m0[8])||1;B.ensure(n*(pts.length-1)*6);
 const put=(p,i)=>{const an=i*TAU/n,c=Math.cos(an),k=Math.sin(an),x=c*p[0],y=k*p[0],z=p[1],nr=Math.sqrt(Math.max(0,1-p[2]*p[2])),nx=c*nr,ny=k*nr,nz=p[2],tr=tread&&nr===1;
  B.vtx(m0[0]*x+m0[1]*y+m0[2]*z+m0[3],m0[4]*x+m0[5]*y+m0[6]*z+m0[7],m0[8]*x+m0[9]*y+m0[10]*z+m0[11],(m0[0]*nx+m0[1]*ny+m0[2]*nz)/s,(m0[4]*nx+m0[5]*ny+m0[6]*nz)/s,(m0[8]*nx+m0[9]*ny+m0[10]*nz)/s,tr?(i&1?uv[2]:uv[0]):um,vm,col);};
 for(let j=0;j<pts.length-1;j++)for(let i=0;i<n;i++){const a=pts[j],b=pts[j+1];put(a,i);put(a,i+1);put(b,i+1);if(b[0]<1e-6)continue;put(a,i);put(b,i+1);put(b,i);}}
/* the plain wheel made of boxes, for the PS1 RETRO look */
function wheelBoxes(B,ring,m0,sd,f,R,w,rim,spin,opt){const lite=opt.lite;
  ring(m0,0,R,R*0.3,lite?10:14,w,[1,1,1],TUV[59],spin);for(let k=0;k<(lite?2:3);k++)B.box(A.mul(A.mul(m0,A.RZ(spin+k*Math.PI/(lite?4:6))),A.S(R*1.34,R*1.34,w*0.94)),[0.09,0.09,0.1]);
  if(opt.white)ring(m0,f+sd*0.003,R*0.84,R*0.17,14,0.008,[0.96,0.95,0.92],null,spin);
  ring(m0,f+sd*0.004,R*0.66,R*0.12,lite?8:12,0.014,rim,TUV[58],spin);
  if(!lite){const sp=opt.spokes||5;for(let k=0;k<sp;k++)B.box(A.mul(A.mul(A.mul(m0,A.T(0,0,f+sd*0.006)),A.RZ(spin+k*Math.PI/sp)),A.S(R*1.1,R*0.11,0.01)),rim.map(v=>v*0.6),false,TUV[58]);}
  B.box(A.mul(A.mul(A.mul(m0,A.T(0,0,f+sd*0.01)),A.RZ(spin)),A.S(R*0.3,R*0.3,0.016)),rim,false,TUV[58]);}
function rideKit(B,x,z,s,a){const b=A.mul(A.mul(A.T(x,0,z),A.RY(a||0)),A.S(s,s,s));
 const P=(px,py,pz,rz,sx,sy,sz,c,uv,em)=>B.box(A.mul(A.mul(A.mul(b,A.T(px,py,pz)),A.RZ(rz)),A.S(sx,sy,sz)),c,!!em,uv);
 const ring=(m0,zo,rad,th,n,w,col,uv,spin)=>{const L=2*rad*Math.tan(Math.PI/n)*1.04,rr=rad-th/2;for(let k=0;k<n;k++){const an=spin+k*TAU/n;B.box(A.mul(m0,A.mul(A.T(Math.cos(an)*rr,Math.sin(an)*rr,zo),A.mul(A.RZ(an),A.S(th,L,w)))),col,false,uv);}};
 const W=(wx,wz,R,w,rim,spin,opt)=>{if(CARREC&&CARREC.B===B){CARREC.wheels.push({a:[wx,wz,R,w,rim,spin,opt],round:B.round});return;}opt=opt||{};const m0=A.mul(b,A.T(wx,R,wz)),sd=Math.sign(wz)||1,f=sd*(w/2),lite=opt.lite;
  if(!ENH()){wheelBoxes(B,ring,m0,sd,f,R,w,rim,spin,opt);return;}
  /* turned on a lathe: smooth round tyre, dished rim and hub. It also costs fewer vertices than the ring of rounded boxes it replaced */
  const n=lite?18:24,TY=TUV[59],CH=TUV[58],BK=[0.05,0.05,0.055],DK=[0.16,0.16,0.18],r0=B.round,h=w/2;
  lathe(B,m0,[[R*0.6,-sd*h,-sd],[R*0.93,-sd*h,-sd],[R,-sd*h*0.72,0],[R,sd*h*0.72,0],[R*0.93,sd*h,sd],[R*0.7,sd*h*1.0,sd]],n,[1,1,1],TY,true);
  if(opt.white)lathe(B,m0,[[R*0.89,f+sd*0.003,sd],[R*0.77,f+sd*0.003,sd]],n,[0.96,0.95,0.92],null);
  lathe(B,m0,[[R*0.72,f+sd*0.004,sd*0.6],[R*0.64,f+sd*0.004,sd],[R*0.6,f-sd*w*0.16,0]],n,rim,CH);
  lathe(B,m0,[[R*0.61,f-sd*w*0.16,sd],[0,f-sd*w*0.16,sd]],n,opt.white||lite?DK:BK,null);
  B.round=0;const sp=lite?5:opt.spokes||5;for(let k=0;k<sp;k++){const an=spin+k*TAU/sp;B.box(A.mul(A.mul(A.mul(m0,A.RZ(an)),A.T(R*0.34,0,f-sd*w*0.06)),A.S(R*0.6,R*(lite?0.17:0.14),w*0.09)),rim,false,CH);}B.round=r0;
  lathe(B,m0,[[R*0.2,f-sd*w*0.08,0],[R*0.17,f+sd*0.006,sd*0.7],[0,f+sd*0.012,sd]],lite?8:12,rim,CH);};
 return{b,P,W};}
function rideId(){return (CHARS[selIdx]||{}).id||'money';}
function myCar(){const p=PROG[rideId()];return (p&&p.car)||'beater';}
const CARS={beater:{name:{consigliere:'PINTO',money:'DATSUN',don:'CAPRICE'},price:0,desc:'The loaner. Ugly, slow and yours.'},
 mid:{name:'SUNRUNNER COUPE',price:18000,desc:'Pop-up lights, gold rims, a stripe that means business.'},
 sig:{name:{consigliere:'ESCALADE',money:'COUNTACH',don:'ROLLS'},price:45000,needs:'mid',desc:'Your signature ride. Everyone in Miami knows whose it is.'}};
for(const k of Object.keys(DEALER_CARS))CARS[k]={name:DEALER_CARS[k].name,price:DEALER_CARS[k].price,desc:DEALER_CARS[k].desc};
function carName(k,id){const n=(CARS[k]||CARS.beater).name;return typeof n==='string'?n:n[id||rideId()];}

/* The Money Man — Countach-style wedge, built as a low-poly hull (PS2 style) */
function drawLambo(B,x,z,s,a,col,spin){const {b,P,W}=rideKit(B,x,z,s,a),C=col||[0.86,0.05,0.09],PT=TUV[56],PF=(t=>[t[0]+(t[2]-t[0])*0.3,t[1]+(t[3]-t[1])*0.3,t[0]+(t[2]-t[0])*0.36,t[1]+(t[3]-t[1])*0.36])(TUV[56]),GL=TUV[57],CH=TUV[58],Gc=[1,1,1],D=DARK,sp=spin||0,RIM=[0.95,0.8,0.42];
 /* stations: x, bottom, sill/arch width, arch height, shoulder width, belt, deck-edge width, deck-edge y, top width, top y */
 const ST=[[1.27,.16,.44,.2,.45,.235,.42,.26,.4,.265],[1.12,.13,.52,.24,.52,.3,.46,.335,.42,.34],[1.03,.13,.43,.36,.535,.33,.46,.36,.43,.365],[.8,.14,.43,.43,.55,.38,.47,.415,.44,.42],
  [.57,.13,.43,.37,.55,.43,.46,.455,.43,.46],[.47,.12,.54,.28,.55,.44,.45,.465,.42,.47],[.1,.12,.55,.29,.55,.46,.43,.48,.33,.7],[-.3,.12,.555,.3,.555,.47,.44,.5,.33,.7],
  [-.52,.12,.565,.3,.565,.5,.47,.56,.37,.6],[-.58,.13,.44,.4,.57,.5,.48,.555,.4,.585],[-.82,.14,.44,.47,.58,.5,.5,.555,.44,.56],[-1.07,.14,.44,.4,.58,.5,.5,.55,.45,.55],
  [-1.14,.15,.56,.32,.57,.49,.5,.53,.46,.535],[-1.25,.2,.54,.3,.54,.45,.48,.49,.44,.495]];
 const prof=t=>[[0,t[1]],[t[2],t[1]],[t[2],t[3]],[t[4],t[5]],[t[6],t[7]],[t[8],t[9]],[0,t[9]]];
 const tw=p=>apply(b,p[0],p[1],p[2]);const nrm=(p0,p1,p2)=>{const u=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],v=[p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;return n.map(q=>q/l);};
 const mat=(x0,x1,j,inset)=>{const xm=(x0+x1)/2;if(j===0)return[D,null];if(j===1&&inset)return[[0.06,0.05,0.06],null];
  if(j===4&&xm<0.47&&xm>-0.3)return[Gc,GL];if(j===5&&xm<0.47&&xm>0.1)return[Gc,GL];if(j===5&&xm<-0.3&&xm>-0.52)return[[0.5,0.5,0.6],GL];if(j===1)return[C.map(v=>v*0.8),PF];return[C,PF];};
 const SEE=typeof CARREC!=='undefined'&&CARREC&&CARREC.B===B?CARREC.G:null;/* see-through build (cars.js carCache): panes to the glass batch, a fitted cabin */
 const quad=(pts,c,uv,cen)=>{const T=pts.map(tw);let n=nrm(T[0],T[1],T[2]);if(SEE&&c===Gc){if(n)SEE.quad(T,n[0],n[1],n[2],TUV[20],CAR_TINT);return;}const cw=tw(cen),m=[(T[0][0]+T[2][0])/2-cw[0],(T[0][1]+T[2][1])/2-cw[1],(T[0][2]+T[2][2])/2-cw[2]];if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0){T.reverse();n=n.map(q=>-q);}B.quad(T,n[0],n[1],n[2],uv||WUV,c);};
 const n0=B.n;
 for(let i=0;i<ST.length-1;i++){const A0=prof(ST[i]),A1=prof(ST[i+1]),x0=ST[i][0],x1=ST[i+1][0],inset=ST[i][2]<.5&&ST[i+1][2]<.5;
  for(let j=0;j<6;j++)for(const sd of [1,-1]){const p=[[x0,A0[j][1],A0[j][0]*sd],[x1,A1[j][1],A1[j][0]*sd],[x1,A1[j+1][1],A1[j+1][0]*sd],[x0,A0[j+1][1],A0[j+1][0]*sd]];const [c,uv]=mat(x0,x1,j,inset);quad(p,c,uv,[(x0+x1)/2,0.33,0]);}}
 for(const [k,dir] of [[0,1],[ST.length-1,-1]]){const t=ST[k],pr=prof(t),c0=[t[0],(t[1]+t[9])/2,0];for(let j=0;j<6;j++)for(const sd of [1,-1])quad([c0,c0,[t[0],pr[j][1],pr[j][0]*sd],[t[0],pr[j+1][1],pr[j+1][0]*sd]],k?[0.12,0.1,0.12]:C,k?null:PF,[t[0]-dir,c0[1],0]);}
 smoothBody(B,n0);
 if(SEE){const IN=[0.1,0.09,0.1],TAN=[0.62,0.46,0.3];P(0.08,0.15,0,0,0.82,0.04,0.86,IN);P(0.5,0.3,0,0,0.05,0.26,0.84,IN);P(0.44,0.41,0,0,0.12,0.04,0.8,IN);P(-0.33,0.34,0,0,0.05,0.36,0.8,IN);P(0.02,0.22,0,0,0.5,0.1,0.12,IN);
  for(const sd of [1,-1]){P(-0.1,0.2,sd*0.24,0,0.34,0.08,0.28,TAN);P(-0.27,0.36,sd*0.24,0.3,0.07,0.34,0.28,TAN);}
  P(0.3,0.4,-0.24,0.9,0.14,0.03,0.03,IN);P(0.24,0.44,-0.24,0.4,0.03,0.17,0.03,IN);P(0.24,0.44,-0.24,0.4,0.03,0.03,0.18,IN);}
 for(const sd of [1,-1]){
  /* door shut-lines, NACA duct, door scoop */
  P(.46,.33,sd*.556,0,.006,.25,.004,D);P(-.29,.36,sd*.558,0,.006,.22,.004,D);P(.09,.465,sd*.556,0,.74,.006,.004,D);
  P(-.15,.4,sd*.559,.14,.28,.05,.004,D);P(-.06,.4,sd*.56,.14,.1,.03,.004,[.02,.02,.02]);
  /* side airboxes behind the cabin, with black intake mouths */
  P(-.63,.6,sd*.475,0,.3,.11,.15,C,PT);P(-.48,.6,sd*.475,0,.012,.085,.12,D);P(-.63,.66,sd*.475,0,.3,.012,.152,C.map(v=>v*1.1),PT);
  /* pop-up headlights (raised) */
  P(.98,.42,sd*.33,-.15,.13,.07,.2,C,PT);P(1.045,.425,sd*.33,-.15,.012,.05,.17,LENS_W,null,1);
  /* front indicators + rear lights */
  P(1.273,.215,sd*.33,0,.01,.03,.13,LENS_A,null,1);P(-1.255,.385,sd*.32,0,.01,.07,.3,LENS_R,null,1);P(-1.256,.385,sd*.14,0,.01,.07,.07,LENS_A,null,1);
  /* mirrors on stalks */
  P(.36,.54,sd*.6,0,.03,.03,.06,D);P(.36,.565,sd*.65,0,.09,.05,.06,C,PT);
  /* rear wing posts */
  P(-1.06,.64,sd*.3,0,.06,.18,.025,C,PT);
  /* quad exhausts */
  for(const ez of [.12,.22])P(-1.27,.24,sd*ez,0,.06,.05,.05,CHR,CH);
  W(.8,sd*.5,.2,.22,RIM,sp,{spokes:5});W(-.82,sd*.5,.235,.28,RIM,sp,{spokes:5});}
 /* engine-cover louvres, rear wing, lower grille, licence plate, underglow */
 for(let i=0;i<6;i++)P(-.66-i*.07,.565,0,0,.035,.012,.6,D);
 P(-1.1,.745,0,.06,.3,.025,1.02,C,PT);for(const sd of [1,-1])P(-1.1,.73,sd*.51,0,.3,.07,.02,C.map(v=>v*0.8),PT);
 P(1.25,.17,0,0,.04,.04,.82,D);P(-1.257,.27,0,0,.01,.07,.26,[.95,.95,.9]);
 glowPlate(P,2.5,1.22,[1,.2,.75]);}
/* ---------- gold M over the McWey Tower entrance ---------- */
function goldStroke(B,x0,y0,x1,y1,z,t,d,col,em,uv){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||0.01,a=Math.atan2(dy,dx);B.box(A.mul(A.mul(A.T((x0+x1)/2,(y0+y1)/2,z),A.RZ(a)),A.S(L+t,t,d)),col,em,uv);}
function drawEntrance(B,cx,fz){const DK=hex(0x14101a),GC=[1,0.8,0.36];
 B.box(TRS(cx,1.0,fz+0.03,0,2.0,2.0,0.05),[0.55,0.42,0.28],true);for(let k=-2;k<=2;k++)B.box(TRS(cx+k*0.48,1.0,fz+0.07,0,0.05,2.0,0.04),DK);B.box(TRS(cx,1.25,fz+0.07,0,2.0,0.04,0.04),DK);
 B.box(TRS(cx,2.02,fz+0.5,0,3.5,0.12,1.0),DK);B.box(TRS(cx,1.95,fz+1.0,0,3.52,0.04,0.04),GC,true);B.box(TRS(cx,1.95,fz+0.5,0,3.3,0.02,0.9),[1,0.85,0.6],true);
 for(const sx of [-1.65,1.65])B.box(TRS(cx+sx,1.0,fz+0.95,0,0.07,1.95,0.07),GOLD,false,TUV[58]);
 B.box(TRS(cx,0.006,fz+0.55,0,1.3,0.012,1.1),[0.55,0.04,0.09]);for(const sx of [-0.66,0.66])B.box(TRS(cx+sx,0.01,fz+0.55,0,0.03,0.014,1.1),GOLD);
 const w=1.3,h=1.05,yc=2.85,z=fz+0.1,S=SIGN_STROKES.M;
 B.box(TRS(cx,yc,fz+0.03,0,w+0.5,h+0.28,0.04),DK);
 for(const q of S)goldStroke(B,cx-w/2+q[0]*w,yc-h/2+q[1]*h,cx-w/2+q[2]*w,yc-h/2+q[3]*h,z,0.17,0.12,[1,0.76,0.3],false,TUV[58]);
 for(const q of S)goldStroke(B,cx-w/2+q[0]*w,yc-h/2+q[1]*h,cx-w/2+q[2]*w,yc-h/2+q[3]*h,z+0.065,0.05,0.01,[1,0.88,0.5],true);
 const g=G;if(g&&!g.mLit){g.mLit=1;g.lights.push({x:cx,y:2.5,z:fz+1.2,r:4.2,c:[1.4,1.0,0.45]});}}
/* ---------- traffic: keep distance, stop for the turn into McWey Tower ---------- */
function trafficStep(g,dt){const T=g.car,cn=g.cine,c=g.pcar,turning=cn&&cn.shot===2&&cn.t>7.4&&cn.t<10.9;
 for(const tr of g.traffic){let v=tr.sp,gap=1e9,lead=null;
  for(const o of g.traffic){if(o===tr||Math.abs(o.z-tr.z)>0.2)continue;const d=(o.x-tr.x)*tr.dir;if(d>0&&d<gap){gap=d;lead=o;}}
  if(lead&&gap<5)v=Math.min(v,(lead.cur===undefined?lead.sp:lead.cur)+(gap-2.8)*1.6);
  if(turning&&tr.dir<0){const d=tr.x-(T.x+3.0);if(d>-0.6)v=Math.min(v,Math.max(0,d)*1.3);}
  if(c){const dz=Math.abs(c.z-tr.z),d=(c.x-tr.x)*tr.dir;if(dz<0.95&&d>0&&d<5)v=Math.min(v,(d-2.9)*1.6);}
  v=Math.max(0,v);tr.cur=tr.cur===undefined?tr.sp:tr.cur+(v-tr.cur)*Math.min(1,dt*5);
  tr.x+=tr.dir*tr.cur*dt;tr.wr=(tr.wr||0)-tr.cur*dt/0.19;
  if(tr.x>g.W+2||tr.x<-2){let ex=tr.dir>0?-2:g.W+2;for(let k=0;k<3;k++)for(const o of g.traffic)if(o!==tr&&Math.abs(o.z-tr.z)<0.2&&Math.abs(o.x-ex)<2.8)ex-=tr.dir*2.9;tr.x=ex;tr.cur=tr.sp;}}}
/* ---------- lobby fountain ---------- */
function drawFountain(B,cx,cz,g){const MB=[0.9,0.84,0.86],WT=[0.5,0.85,1.15],ring=(r,y,h,t,n,col,uv)=>{const L=2*r*Math.tan(Math.PI/n)*1.06;for(let k=0;k<n;k++){const an=k*TAU/n;B.box(TRS(cx+Math.sin(an)*(r-t/2),y,cz+Math.cos(an)*(r-t/2),an,L,h,t),col,false,uv);}};
 const disc=(r,y,col,n)=>{let prev=null;for(let k=0;k<=n;k++){const an=k*TAU/n,pt=[cx+Math.sin(an)*r,y,cz+Math.cos(an)*r];if(prev)B.quad([[cx,y,cz],[cx,y,cz],prev,pt],0,1,0,TUV[39],col);prev=pt;}};
 ring(1.42,0.21,0.42,0.18,24,MB,TUV[41]);ring(1.46,0.44,0.04,0.26,24,GOLD,TUV[58]);disc(1.26,0.34,WT,24);
 ring(1.0,0.06,0.12,0.5,20,[0.2,0.5,0.75]);
 B.box(TRS(cx,0.7,cz,0,0.26,1.0,0.26),MB,false,TUV[41]);for(let k=0;k<4;k++)B.box(TRS(cx,0.4,cz,k*Math.PI/8,0.42,0.16,0.42),MB,false,TUV[41]);
 ring(0.72,1.08,0.16,0.08,18,GOLD,TUV[58]);B.box(TRS(cx,1.0,cz,0,0.9,0.05,0.9),GOLD,false,TUV[58]);disc(0.66,1.13,WT,18);
 B.box(TRS(cx,1.42,cz,0,0.15,0.6,0.15),MB,false,TUV[41]);ring(0.38,1.64,0.12,0.06,14,GOLD,TUV[58]);B.box(TRS(cx,1.58,cz,0,0.5,0.04,0.5),GOLD,false,TUV[58]);disc(0.34,1.68,WT,14);
 for(let k=0;k<3;k++)B.box(A.mul(A.mul(A.T(cx,1.86,cz),A.RY(k*0.52)),A.mul(A.RX(0.6),A.S(0.17,0.17,0.17))),GOLD,false,TUV[58]);
 for(let k=0;k<6;k++){const an=k*TAU/6+0.3;B.box(TRS(cx+Math.sin(an)*1.15,0.32,cz+Math.cos(an)*1.15,an,0.12,0.04,0.06),[0.5,0.95,1.3],true);}
 if(!g.fountLit){g.fountLit=1;g.lights.push({x:cx,y:0.6,z:cz,r:4.8,c:[0.35,0.85,1.3]});g.lights.push({x:cx,y:2.4,z:cz+0.6,r:3.6,c:[1.1,0.85,0.5]});}}
function drawFountainWater(B,f,T){const D=[0.62,0.86,1.0],put=(r,an,y,s)=>B.box(TRS(f.x+Math.sin(an)*r,y,f.z+Math.cos(an)*r,an,s,s*1.5,s),D,true);
 for(let i=0;i<12;i++){const ph=(T*1.4+i/12)%1;put(0.03*Math.sin(i*2.3),i,1.95+Math.sin(ph*Math.PI)*0.7,0.05);}
 for(let k=0;k<12;k++)for(let j=0;j<4;j++){const ph=(T*1.2+j/4+k*0.13)%1;put(0.36+0.26*ph,k*TAU/12,1.66-0.56*ph*ph,0.035);}
 for(let k=0;k<16;k++)for(let j=0;j<4;j++){const ph=(T*1.1+j/4+k*0.17)%1;put(0.72+0.34*ph,k*TAU/16+0.2,1.1-0.74*ph*ph,0.035);}
 for(let k=0;k<8;k++)for(let j=0;j<6;j++){const ph=(T*0.9+j/6+k*0.21)%1;put(1.32-0.56*ph,k*TAU/8,0.46+4*ph*(1-ph)*0.8-ph*0.12,0.04);}
 for(let k=0;k<3;k++){const ph=(T*0.5+k/3)%1,r=0.75+ph*0.45;for(let j=0;j<16;j++){const an=j*TAU/16;B.box(TRS(f.x+Math.sin(an)*r,0.345,f.z+Math.cos(an)*r,an,r*0.38,0.004,0.02),[0.75,0.92,1].map(v=>v*(1-ph)),true);}}}
/* ---------- lobby guests wander about ---------- */
function guestStep(n,dt,g,p){const d=Math.hypot(p.x-n.x,p.z-n.z);n.vx=0;n.vz=0;if(d<1.6)return;
 if(!n.tgt||Math.hypot(n.tgt[0]-n.x,n.tgt[1]-n.z)<0.3||n.stuck>1.2){let t=null;for(let k=0;k<20&&!t;k++){const x=1+Math.random()*(g.W-2)|0,z=2+Math.random()*(g.H-3)|0;if(!isBlock(x,z)&&!g.trigs.some(q=>Math.hypot(q.x-x-0.5,q.z-z-0.5)<1.2))t=[x+0.5,z+0.5];}n.tgt=t||[n.x,n.z];n.stuck=0;n.wait=rnd(0.5,3);}
 if(n.wait>0){n.wait-=dt;return;}
 const dx=n.tgt[0]-n.x,dz=n.tgt[1]-n.z,L=Math.hypot(dx,dz)||1,sp=0.85;n.vx=dx/L*sp;n.vz=dz/L*sp;const ox=n.x,oz=n.z;n.x+=n.vx*dt;n.z+=n.vz*dt;collideGrid(n);
 const m=Math.hypot(n.x-ox,n.z-oz);n.walk=(n.walk||0)+m*9;if(m<sp*dt*0.3)n.stuck=(n.stuck||0)+dt;n.a+=clamp(angDiff(n.a,Math.atan2(dx,dz)),-5*dt,5*dt);}
function tankGlass(P,x0,x1,z0,z1,y0,y1){const GC=[0.45,0.85,1.15],U=TUV[20];P.quad([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],0,0,1,U,GC);
 P.quad([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],-1,0,0,U,GC);P.quad([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],1,0,0,U,GC);
 P.quad([[x0,y1-0.2,z1],[x1,y1-0.2,z1],[x1,y1-0.2,z0],[x0,y1-0.2,z0]],0,1,0,U,[0.3,0.75,1.1]);}
function tankDecor(B,x0,x1,zb,zf,yb,k){for(let x=x0+0.2;x<x1-0.1;x+=0.45){const h=hsh(Math.floor(x*10),k,3),zz=zb+(zf-zb)*(0.25+0.3*h);
  if(h<0.35){B.box(TRS(x,yb+0.08,zz,h*6,0.22,0.16,0.18),hex(0x3a3440));B.box(TRS(x+0.1,yb+0.05,zz+0.08,h*3,0.12,0.1,0.12),hex(0x2a2630));}
  else if(h<0.7){for(let i=0;i<3;i++)B.box(TRS(x+(i-1)*0.06,yb+0.25+i*0.05,zz,0,0.035,0.5+i*0.12,0.035),[0.15,0.62,0.38]);}
  else{const cc=h<0.85?[1,0.42,0.6]:[1,0.62,0.25];for(let i=0;i<4;i++)B.box(A.mul(A.T(x,yb+0.14,zz),A.mul(A.RZ((i-1.5)*0.45),A.mul(A.T(0,0.1,0),A.S(0.03,0.22,0.03)))),cc);}}}


applyJewelLooks();
PS2C.init();

/* ================= MIAMI VICE CUTSCENE ================= */
function drawRetroSun(B,cx,cy,z,R,cut,dim){const n=16,r0=B.round;B.round=0;const dm=dim||0.78;for(let k=0;k<n;k++){const y0=-R+(2*R)*k/n,y1=-R+(2*R)*(k+1)/n;if(y1<(cut===undefined?-R:cut))continue;const ym=(y0+y1)/2,gap=ym<0?clamp(-ym/R,0,1)*0.55:0.06,h=(y1-y0)*(1-gap);const w=Math.sqrt(Math.max(0,R*R-ym*ym));if(w<0.02)continue;
 const u=(ym+R)/(2*R),col=[dm,lerp(0.22,0.88,u)*dm,lerp(0.62,0.32,u)*dm];B.box(TRS(cx,cy+ym,z,0,2*w,h,0.04),col,true);}B.round=r0;}
function drawCineSky(B,g){const W=g.W,H=g.H;B.quad([[-12,-1,-3],[W+12,-1,-3],[W+12,15,-3],[-12,15,-3]],0,0,0,TUV[55],[0.85,0.8,1]);
 B.quad([[-12,-3,H+4],[W+12,-3,H+4],[W+12,13,H+4],[-12,13,H+4]],0,0,0,TUV[54],[1,1,1]);}
function startCine(){loadHub('drive');const g=G;$('banner').classList.remove('on');g.cine={t:0,shot:-1,eye:[0,6,20],tgt:[0,0,0],done:false};
 g.traffic=g.traffic.filter(t=>Math.abs(t.z-8.5)>0.2);const c=g.pcar;c.x=3;c.z=8.5;c.h=Math.PI/2;c.v=9.5;}
function cineTitle(i){const nm=CHARS[selIdx].name.replace('THE ','').toLowerCase().replace(/\b\w/g,m=>m.toUpperCase());
 const T=[['Miami','OCEAN DRIVE · 1986'],['The '+nm,VISIT.debrief===null?'ON HIS WAY TO SEE McWEY':'BACK TO COLLECT HIS CUT'],['McWey Tower','FIFTY-TWO FLOORS OF GOLD']][i];
 const el=$('cineT');el.classList.remove('on');void el.offsetWidth;el.querySelector('.c1').textContent=T[0];el.querySelector('.c2').textContent=T[1];el.classList.add('on');}
function updateCine(dt0){const g=G,cn=g.cine,c=g.pcar,T=g.car,now=performance.now(),dt=cn.last?Math.min(0.25,(now-cn.last)/1000):dt0;cn.last=now;cn.t+=dt;const t=cn.t;
 trafficStep(g,dt);
 const shot=t<3.8?0:t<7.2?1:2;if(shot!==cn.shot){cn.shot=shot;cineTitle(shot);if(shot===1){c.x=10;c.z=8.5;for(const tr of g.traffic)if(tr.dir<0&&tr.x>c.x-8)tr.x=c.x-8-Math.random()*30;}if(shot===2){c.x=T.x-17;c.z=8.5;c.h=Math.PI/2;for(const tr of g.traffic)if(tr.dir<0&&tr.x>T.x-3&&tr.x<T.x+3.4)tr.x=T.x-3.6-Math.random()*6;}}
 if(shot<2){c.v=9.5;c.x+=c.v*dt;}else{/* pull up on a set clock so the car is standing still at the kerb before the valet opens your door */const u=clamp((t-7.2)/3.2,0,1);c.v=17*3*Math.pow(1-u,2)/3.2;c.x=T.x-17*Math.pow(1-u,3);const k=clamp((t-8.6)/1.6,0,1),e=k*k*(3-2*k);c.z=lerp(8.5,T.z+0.5,e);c.h=Math.PI/2+0.45*Math.sin(k*Math.PI);}
 c.wr=(c.wr||0)-c.v*dt/0.25;engineRev(c.v,false);const p=g.player;if(!cn.pout){p.x=c.x;p.z=c.z;}
 if(shot===0){const u=t/3.8;cn.eye=[c.x-5+u*2,4.8-u*1.2,c.z+9.5];cn.tgt=[c.x+2.5,1.0,c.z-1.5];}
 else if(shot===1){const u=(t-3.8)/3.4;cn.eye=[c.x+3.4-u*0.8,0.5,6.05];cn.tgt=[c.x-0.6,0.95,c.z+1.6];}
 else{const u=t-7.2;cn.eye=[T.x-7.5+u*0.5,0.9+u*0.1,11.2];cn.tgt=[T.x-0.6,2.0+u*0.1,4.6];}
 const V=g.valet;if(V&&shot===2&&t>7.6&&!V.arrived){const tx=T.x+1.15,tz=T.z+1.3,dx=tx-V.x,dz=tz-V.z,d=Math.hypot(dx,dz);
  if(d>0.06){const sp=Math.min(d,3.4*dt);V.x+=dx/d*sp;V.z+=dz/d*sp;V.a=Math.atan2(dx,dz);}
  else{V.arrived=true;V.a=Math.atan2(T.x-V.x,T.z+0.5-V.z);V.said=true;popup(V.x,V.z,'Welcome back, sir. Your car is spotless.','#ffe9a8');}}
 if(V&&V.arrived&&t>10.4)carDoorOpen(c,1);carDoorTick(c,dt);
 if(c.dr&&c.dr.to===1&&c.dr.t>=0.8&&!cn.pout){const q=carPt(c,1,0.34,-0.15);cn.pout={walk:[carPt(c,1,1.05,-0.35),carPt(c,1,1.25,-1.4)],j:0};p.x=q[0];p.z=q[1];g.hideP=false;}
 if(cn.pout){const P=cn.pout;if(P.j<P.walk.length){if(autoWalk(p,P.walk[P.j],1.8,dt))P.j++;if(P.j===1&&c.dr.to===1)carDoorClose(c);}else walkVel(p,0,0);}
 if(t>(cn.pout?12.2:11.6)&&!cn.done){cn.done=fadeTo(()=>loadHub('lobby'));}}
function cineSkip(){if(G&&G.cine&&!G.cine.done){G.cine.done=fadeTo(()=>loadHub('lobby'));}}
/* a thrown bill: tumbling while it flutters down, lying flat once it has landed */
function drawPartBill(B,q){const air=q.y>(q.fy||0.02)+0.012,m=A.mul(A.T(q.x,q.y,q.z),A.RY(q.ph));drawBill(B,air?A.mul(m,A.mul(A.RX(Math.sin(q.ph*0.7)*0.9),A.RZ(Math.cos(q.ph*0.5)*0.5))):A.mul(m,A.S(1,0.3,1)));}
function drawBill(B,m){const u=TUV[11],mu=(u[0]+u[2])/2;B.box(A.mul(m,A.mul(A.mul(A.T(-0.034,0.006,0),A.RZ(0.32)),A.S(0.07,0.004,0.07))),[1,1,1],false,[u[0],u[1],mu,u[3]]);B.box(A.mul(m,A.mul(A.mul(A.T(0.034,0.006,0),A.RZ(-0.32)),A.S(0.07,0.004,0.07))),[1,1,1],false,[mu,u[1],u[2],u[3]]);}

/* ================= RENDER ================= */
function resize(){const d=Math.min(devicePixelRatio||1,2);if(innerWidth!==vw||innerHeight!==vh||d!==dpr||cv.width===300){vw=innerWidth;vh=innerHeight;dpr=d;cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);hud.width=cv.width;hud.height=cv.height;}
 const isMenu=state==='title'||state==='select'||state==='help'||state==='brief'||state==='elev'||state==='shop'||!G;const base=ENH()?Math.round((isMenu?600:540)*[1,0.86,0.74,0.62][QL]):(isMenu?300:240);const asp=vw/vh;let w,h;if(asp>=1){h=base;w=Math.min(Math.round(base*asp),base*2.2|0);}else{w=base;h=Math.min(Math.round(base/asp),base*2.4|0);}setRT(w,h);setBloom(w,h);
 const f=ENH()?1:0;if(f!==rtFilt){rtFilt=f;setAtlasFilter(f);gl.bindTexture(gl.TEXTURE_2D,rt.tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f?gl.LINEAR:gl.NEAREST);}}
const LBUF=new Float32Array(NL*4),CBUF=new Float32Array(NL*3);
function setLights(list){LBUF.fill(0);CBUF.fill(0);for(let i=0;i<NL;i++){LBUF[i*4+3]=0.001;}list.slice(0,NL).forEach((l,i)=>{LBUF[i*4]=l.x;LBUF[i*4+1]=l.y;LBUF[i*4+2]=l.z;LBUF[i*4+3]=l.r;CBUF[i*3]=l.c[0];CBUF[i*3+1]=l.c[1];CBUF[i*3+2]=l.c[2];});
 gl.uniform4fv(L.uPL,LBUF);gl.uniform3fv(L.uPC,CBUF);}
