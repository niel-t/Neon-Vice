'use strict';
/* Split out of index.html's inline script (C10): the title-menu scene with the high-detail characters.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
if(!gl)throw new Error('no webgl');/* no WebGL: stop here too, so the page shows the one clear error instead of a chain of missing names */
/* ================= MENU SCENE (high-detail characters) ================= */
let menuChars=null,stageBuilt=false,menuT=0,menuParts=[],menuFlash=0,donShotT=1,lastSel=-1,camX=0;
const BLOOD2=hex(0x7a0008),BLOOD3=hex(0xa0101a);
function apply(m,x,y,z){return[m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]];}
function mkSplats(seedv){const s0=seed;seed=seedv;const r=(a,b)=>a+srand()*(b-a);const o={torso:[],legs:[],face:[]};
 for(let i=0;i<14;i++)o.torso.push([r(-0.19,0.19),r(0.95,1.42),r(0.015,0.07),srand()<0.5]);
 for(let i=0;i<8;i++)o.legs.push([srand()<0.5?-1:1,r(-0.4,-0.05),r(0.015,0.05)]);
 for(let i=0;i<5;i++)o.face.push([r(-0.09,0.09),r(0.02,0.2),r(0.008,0.02)]);seed=s0;return o;}
function hdArm(B,tor,c,sd,ax,az,ex,kind,wt){B.r=1;B.tp=0.15;B.uv=(c.look.tank||c.look.tee)?SKN():FAB();const Lk=c.look,P=(m,...a)=>PB(B,m,...a);const armC=Lk.tank?Lk.skin:Lk.jacket;
 const sh=A.mul(tor,A.mul(A.T(sd*0.275,1.42,0),A.mul(A.RZ(sd*az),A.RX(ax))));
 B.tp=0;P(sh,0,0.0,0,0.165,0.17,0.165,armC);B.tp=0.12;P(sh,0,-0.16,0,0.14,0.36,0.145,armC);B.tp=0;
 const el=A.mul(sh,A.mul(A.T(0,-0.31,0),A.RX(ex)));
 if(kind==='pocket'){P(el,0,-0.11,0,0.115,0.24,0.12,armC);return null;}
 P(el,0,0,0,0.128,0.13,0.13,armC);B.tp=0.26;P(el,0,-0.14,0,0.128,0.32,0.13,armC);B.tp=0;if(!Lk.tank)P(el,0,-0.285,0,0.108,0.035,0.112,Lk.shirt);
 if(Lk.watch&&sd<0)P(el,0,-0.255,0,0.122,0.04,0.128,GOLD);if(Lk.bling&&sd>0)P(el,0,-0.25,0,0.124,0.035,0.13,GOLD);
 const hn=A.mul(el,A.T(0,-0.35,0));B.r=0.9;B.tp=0;B.uv=SKN();
 if(kind==='fist'){P(hn,0,0,0.005,0.1,0.1,0.095,Lk.skin);P(hn,sd*-0.05,0.02,0.03,0.03,0.05,0.035,Lk.skin);
  if(c.pose==='consigliere'){P(hn,0,-0.05,0,0.112,0.03,0.105,GOLD);if(!(state==='title'||state==='select'||state==='help')){P(hn,0,-0.05,0.054,0.09,0.025,0.01,BLOOD3);P(hn,0.02,-0.02,0.05,0.04,0.04,0.01,BLOOD2);}}}
 else{P(hn,0,0,0,0.088,0.11,0.05,Lk.skin);P(hn,sd*-0.048,0.015,0.02,0.026,0.06,0.026,Lk.skin);P(hn,0,-0.035,0.028,0.09,0.016,0.02,GOLD);}
 if(kind==='phone'){const pc=hex(0xc0182a);PB(B,hn,0,-0.02,0.075,0.055,0.26,0.055,pc);PB(B,hn,0,0.1,0.1,0.08,0.06,0.08,pc);PB(B,hn,0,-0.14,0.1,0.08,0.06,0.08,pc);c.recv=apply(hn,0,-0.15,0.11);}
 if(kind==='cash'){for(let i=-2;i<=2;i++){const m=A.mul(A.mul(A.mul(hn,A.T(0,-0.05,0.03)),A.RZ(i*0.24)),A.T(0,-0.08,0.004*i));PB(B,m,0,0,0,0.075,0.16,0.004,[1,1,1],false,TUV[11]);}}
 if(kind==='gun'){const wm=A.mul(A.mul(A.mul(hn,A.T(0,-0.035,0.02)),A.RX(Math.PI/2)),A.S(1.65,1.65,1.65));drawWeapon(B,wm,wt==='dual'?'pistol':wt);c.muzzle=apply(wm,0,0.05,WD[wt].len+0.12);}
 return hn;}
function hdChar(B,c,t){{const pid=c.pose==='sal'?'mcwey':(typeof elevChar!=='undefined'&&c===elevChar)?CHARS[selIdx].id:c.pose;if(PS2C.has(pid)&&PS2C.add(c,c===elevChar?'stand':'menu',1,t,B,pid))return;if(['title','select','help'].includes(state)&&PS2C.modelStatus(pid)==='loading')return;}const NB=state==='title'||state==='select'||state==='help',SPL=NB?{torso:[],legs:[],face:[]}:c.splat;const Lk=c.look,P=(m,...a)=>PB(B,m,...a);const skin=Lk.skin,skD=skin.map(v=>v*0.86),jD=Lk.jacket.map(v=>v*0.78);
 const base=A.mul(A.T(c.x,(c.y||0)+liftAt(c.x,c.z),c.z),A.RY(c.a));const br=Math.sin(t*2.1+c.x*3)*0.008;let pose;
 if(c.pose==='consigliere'){const j=c.jab>0?Math.sin((1-c.jab/0.24)*Math.PI):0;const bob=Math.abs(Math.sin(t*4))*0.025;
  pose={spread:0.15,lean:0.1,hx:0.14,hy:0,bob,R:[-1.2-0.35*j,0.2-0.1*j,-1.75+1.65*j,'fist'],L:[-0.95,0.14,-2.0,'fist']};}
 else if(c.pose==='money'){pose={spread:0.07,lean:0,hx:-0.06,hy:0.18,bob:0,R:[-0.32,0.12,-0.3,'gun','silenced'],L:[-1.0,0.38,-1.15,'cash']};}
 else if(c.pose==='stand'){pose={spread:0.08,lean:0,hx:0,hy:0,bob:0,R:[0.05,0.08,-0.2,'open'],L:[0.05,0.08,-0.2,'open']};}
 else if(c.pose==='sal'){const ta=c.talk>0.05?1:0.3,gg=Math.sin(t*2.3)*0.2*ta,g2=Math.sin(t*1.7+1)*0.2*ta;pose={spread:0.06,lean:0.03,hx:-0.03+c.talk*0.03,hy:0.1+Math.sin(t*0.9)*0.06,bob:0,R:[-0.8+g2,0.25,-1.1-g2,'open'],L:[-0.85+gg,0.22,-1.0-gg,'open']};}
 else{const k=c.kick||0;pose={spread:0.11,lean:-0.04,hx:0.06+k*0.05,hy:-0.12,bob:0,R:[-1.52+k*0.45,-0.05,-k*0.5,'gun','revolver'],L:[0.1,0.07,-0.3,'pocket']};}
 /* legs */
 B.r=1;B.tp=0.15;B.uv=FAB();for(const sd of [-1,1]){const hip=A.mul(base,A.mul(A.T(sd*0.1,0.93,0),c.seatPose?A.RX(-Math.PI/2):A.RZ(sd*pose.spread)));
  B.tp=0.12;P(hip,0,-0.2,0,0.175,0.5,0.185,Lk.pants);B.tp=0;const kn=c.seatPose?A.mul(hip,A.mul(A.T(0,-0.45,0),A.RX(Math.PI/2))):A.mul(hip,A.T(0,-0.45,0));P(kn,0,0,0,0.158,0.15,0.162,Lk.pants);B.tp=0.28;P(kn,0,-0.2,0,0.158,0.44,0.162,Lk.pants);B.tp=0;
  const ft=A.mul(kn,A.RZ(-sd*pose.spread));P(ft,0,-0.435,0.05,0.13,0.08,0.29,Lk.shoes);P(ft,0,-0.47,0.05,0.135,0.015,0.3,DARK);
  B.r=0;for(const s of SPL.legs)if(s[0]===sd)P(hip,0.03*sd,s[1],0.093,s[2]*2.6,s[2]*2.6,0.005,[0.95,0.95,0.95],false,TUV[51]);B.r=1;}
 B.r=0.55;B.tp=0;B.uv=FAB();const tor=A.mul(base,A.mul(A.mul(A.T(0,0.93+br+pose.bob,0),A.RX(pose.lean)),A.T(0,-0.93,0)));
 B.r=1;P(tor,0,0.87,0,0.4,0.22,0.27,Lk.pants);B.r=0.55;P(tor,0,0.965,0,0.39,0.05,0.25,DARK);P(tor,0,0.965,0.127,0.06,0.04,0.01,GOLD);
 B.r=0.95;B.tp=-0.3;P(tor,0,1.16,0,0.38,0.6,0.27,Lk.jacket);B.tp=0;B.r=1;P(tor,0,1.37,-0.005,0.48,0.2,0.265,Lk.jacket);for(const sd of [-1,1])P(tor,sd*0.25,1.42,0,0.17,0.16,0.17,Lk.jacket);B.r=0.55;
 if(!Lk.tank){P(tor,0,1.27,0.131,0.15,0.36,0.01,Lk.shirt,false,Lk.shirtTile?TUV[Lk.shirtTile]:null);
  for(const sd of [-1,1]){const lm=A.mul(tor,A.mul(A.T(sd*0.085,1.29,0.134),A.RZ(sd*0.28)));P(lm,0,0,0,0.055,0.3,0.012,jD);
   const cm=A.mul(tor,A.mul(A.T(sd*0.055,1.47,0.1),A.RZ(sd*0.5)));P(cm,0,0,0,0.05,0.08,0.03,Lk.shirt,false,Lk.shirtTile?TUV[Lk.shirtTile]:null);
   P(tor,sd*0.11,0.99,0.105,0.17,0.15,0.05,Lk.jacket);}
  P(tor,0,1.07,0.117,0.025,0.025,0.01,DARK);P(tor,-0.15,1.36,0.134,0.06,0.04,0.008,hex(0xff4fa6));}
 if(Lk.tie){B.tp=0.45;P(tor,0,1.25,0.135,0.078,0.3,0.012,Lk.tie);B.tp=0;B.r=0.8;P(tor,0,1.425,0.136,0.06,0.05,0.03,Lk.tie);B.r=0.55;}
 if(!Lk.tank){P(tor,0,1.06,0.132,0.024,0.024,0.012,DARK);P(tor,0,1.0,0.131,0.024,0.024,0.012,DARK);for(const sd of [-1,1])P(tor,sd*0.12,1.0,0.132,0.1,0.018,0.012,jD);}
 if(Lk.chain){P(tor,0,1.36,0.137,0.13,0.022,0.01,GOLD);P(tor,0,1.33,0.138,0.04,0.045,0.01,GOLD);}
 if(Lk.bling){P(tor,0,1.38,0.14,0.18,0.03,0.014,GOLD);P(tor,0,1.32,0.143,0.14,0.028,0.014,GOLD);P(tor,0,1.255,0.146,0.075,0.075,0.016,GOLD);P(tor,0,1.255,0.155,0.032,0.032,0.008,[1,0.95,0.7],true);P(tor,0,1.17,0.143,0.075,0.014,0.014,GOLD);}
 if(Lk.pin)P(tor,-0.13,1.38,0.14,0.035,0.035,0.01,GOLD);
 B.r=0;for(const s of SPL.torso)P(tor,s[0],s[1],0.135,s[2]*2.6,s[2]*2.6,0.005,[0.95,0.95,0.95],false,TUV[s[3]?49:51]);B.r=0.55;
 B.r=1;P(tor,0,1.51,0,0.13,0.14,0.13,skin);B.r=0.55;
 /* head */
 B.r=0.85;B.tp=0;B.uv=SKN();const hd=A.mul(tor,A.mul(A.T(0,1.56,0),A.mul(A.RY(pose.hy),A.RX(pose.hx))));
 B.r=1;P(hd,0,0.14,-0.005,0.22,0.235,0.25,skin);B.r=0.5;P(hd,0,0.035,0.01,0.19,0.095,0.21,skin);B.r=0.55;P(hd,0,0.09,0.122,0.045,0.075,0.05,skD);B.r=0.85;
 P(hd,-0.114,0.11,0,0.03,0.07,0.05,skD);P(hd,0.114,0.11,0,0.03,0.07,0.05,skD);
 for(const sd of [-1,1]){if(c.blink>0)P(hd,sd*0.05,0.14,0.118,0.05,0.008,0.01,skD);else{P(hd,sd*0.05,0.14,0.117,0.045,0.022,0.01,[0.92,0.9,0.86]);P(hd,sd*0.048,0.14,0.121,0.02,0.02,0.008,c.pose==='sal'?hex(0x3a6a8a):DARK);}
  const bm=A.mul(hd,A.mul(A.T(sd*0.052,0.172,0.121),A.RZ(sd*0.3)));P(bm,0,0,0,0.065,0.02,0.014,Lk.hair||Lk.beard||skin.map(v=>v*0.55));}
 if(c.talk!==undefined){const o=c.talk;P(hd,0,0.045-o*0.014,0.126,0.095,0.016+o*0.032,0.01,[0.22,0.04,0.06]);P(hd,0,0.055,0.129,0.085,0.012,0.008,[0.97,0.95,0.9]);if(Lk.bling&&o>0.15)P(hd,0.022,0.05,0.131,0.02,0.016,0.006,GOLD);}
 if(Lk.bling)P(hd,-0.117,0.075,0.012,0.022,0.022,0.022,GOLD);else P(hd,0,0.045,0.126,0.075,0.012,0.01,[0.4,0.15,0.15]);
 if(!Lk.hair)P(hd,0.03,0.257,0.03,0.08,0.008,0.08,skin.map(v=>Math.min(1,v*1.12)));
 else{P(hd,0,0.255,-0.01,0.232,0.04,0.262,Lk.hair);P(hd,0,0.16,-0.125,0.232,0.18,0.03,Lk.hair);for(const sd of [-1,1])P(hd,sd*0.112,0.19,-0.04,0.012,0.1,0.16,Lk.hair);}
 if(Lk.beard){P(hd,0,0.01,0.03,0.216,0.1,0.212,Lk.beard);P(hd,0,-0.025,0.1,0.13,0.06,0.05,Lk.beard);P(hd,0,0.064,0.134,0.1,0.02,0.02,Lk.beard);for(const sd of [-1,1])P(hd,sd*0.108,0.1,0.01,0.014,0.1,0.09,Lk.beard);}
 if(Lk.glasses){const thick=c.pose==='don'?0.014:0.008,fc=c.pose==='don'?DARK:GOLD;for(const sd of [-1,1]){const x=sd*0.052;P(hd,x,0.163,0.121,0.072,thick,0.01,fc);P(hd,x,0.117,0.121,0.072,thick,0.01,fc);P(hd,x-0.034,0.14,0.121,thick,0.05,0.01,fc);P(hd,x+0.034,0.14,0.121,thick,0.05,0.01,fc);P(hd,sd*0.112,0.15,0.06,0.008,0.012,0.15,fc);}P(hd,0,0.15,0.122,0.03,0.008,0.01,fc);}
 if(Lk.cigar){P(hd,0.05,0.045,0.17,0.022,0.022,0.1,CIGAR);P(hd,0.05,0.045,0.222,0.024,0.024,0.01,EMBER,true);c.cig=apply(hd,0.05,0.05,0.23);}
 B.r=0;for(const s of SPL.face)P(hd,s[0],s[1],0.12,s[2]*2.4,s[2]*2.4,0.004,[0.95,0.95,0.95],false,TUV[51]);B.r=0.85;
 hdArm(B,tor,c,1,pose.R[0],pose.R[1],pose.R[2],pose.R[3],pose.R[4]);hdArm(B,tor,c,-1,pose.L[0],pose.L[1],pose.L[2],pose.L[3],pose.L[4]);}
const BARREL={x:3.0,z:-1.3};
function buildStage(){const B=stageB;B.reset();B.round=0.45;
 for(let x=-8;x<8;x++)for(let z=-3;z<5;z++){const v=0.7+((x*7+z*13)%5)*0.06;B.quad([[x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z]],0,1,0,TUV[(x+z)%5===0?1:7],[v,v,v]);}
 for(let x=-8;x<8;x++)for(let y=0;y<5;y++)B.quad([[x,y,-3],[x+1,y,-3],[x+1,y+1,-3],[x,y+1,-3]],0,0,1,TUV[6],[0.8,0.75,0.85]);
 const pk=[1,0.25,0.7],cy=[0.25,0.9,1];
 B.box(TRS(0,3.3,-2.95,0,7,0.08,0.06),pk,true);B.box(TRS(0,3.05,-2.95,0,6.2,0.06,0.06),cy,true);
 for(const sx of [-3.5,3.5])B.box(TRS(sx,2.1,-2.95,0,0.07,2.4,0.06),sx<0?pk:cy,true);
 /* neon palm-ish zigzag */
 for(let i=0;i<5;i++)B.box(A.mul(A.mul(A.T(4.8+i*0.25,1.8+i*0.35,-2.94),A.RZ(i%2?0.6:-0.6)),A.S(0.06,0.45,0.05)),pk,true);
 /* blood on the wall + floor */
 const wd=(x,y,s,t)=>{const h=s/2;B.quad([[x-h,y-h,-2.985],[x+h,y-h,-2.985],[x+h,y+h,-2.985],[x-h,y+h,-2.985]],0,0,1,TUV[t],[0.9,0.9,0.9]);};
 wd(-2.4,1.1,1.4,8);wd(-1.6,0.7,1.1,9);wd(2.6,1.3,1.6,8);wd(3.3,0.6,0.8,10);wd(-0.3,1.6,0.6,10);
 for(const [x,z,s,r,t] of [[-2.6,-1.6,2.2,0.3,8],[-1.8,-1.0,1.4,1.2,9],[2.7,-2.0,2.4,2,8],[1.9,-1.2,1.6,-0.4,9],[0.3,0.9,0.7,0,10],[-0.9,1.4,0.5,1,10],[1.2,1.6,0.8,2,10]])floorQuad(B,x,z,s,r,TUV[t],[0.85,0.85,0.85],0.012);
 /* corpses */
 drawRetroSun(B,-1.25,3.35,-2.93,0.62);
 for(const [x,z,a,k] of [[-1.0,-2.1,2.1,'pistol'],[1.9,-2.2,-1.2,'bat']]){const c=makeChar(x,z,thugLook(k,Math.random()<0.5?'fat':'normal'),false);c.alive=false;c.a=a;c.sc=1.7;c.headless=Math.random()<0.5;c.wounds=[[0.05,0.6],[-0.1,0.68],[0.08,0.52]];drawChar(B,c);}
 /* burning barrel */
 const bc=hex(0x5a3a2a);for(let i=0;i<8;i++){const a=i*TAU/8;B.box(TRS(BARREL.x+Math.sin(a)*0.27,0.45,BARREL.z+Math.cos(a)*0.27,a,0.23,0.9,0.05),bc);}
 B.box(TRS(BARREL.x,0.88,BARREL.z,0,0.5,0.06,0.5),hex(0x2a1a12));
 /* crates */
 B.box(TRS(4.2,0.35,-1.6,0.2,0.75,0.7,0.75),[1,1,1],false,TUV[53]);B.box(TRS(4.1,1.05,-1.65,-0.1,0.65,0.65,0.65),[1,1,1],false,TUV[53]);
 B.upload(true);
 menuChars=CHARS.map((c,i)=>{const m=makeChar((i-1)*1.7,0.35,LOOKS[c.id],false);m.pose=c.id;m.splat=mkSplats(4242+i*977);m.jab=0;m.jabT=rnd(1,2);m.kick=0;if(c.id==='don')m.a=-0.55;if(c.id==='money')m.a=0.2;return m;});stageBuilt=true;}
function updateMenu(dt){if(!stageBuilt)buildStage();menuFlash=Math.max(0,menuFlash-dt);
 const sel=state==='select'?selIdx:-1;if(sel!==lastSel){lastSel=sel;if(sel===2)donShotT=0.7;}
 const tx=state==='select'?(selIdx-1)*1.7:0;camX+=(tx-camX)*(1-Math.exp(-dt*6));
 for(const c of menuChars){c.kick=Math.max(0,(c.kick||0)-dt*5);if(c.jab>0)c.jab-=dt;}
 const con=menuChars[0];con.jabT-=dt;if(con.jabT<=0){con.jab=0.24;con.jabT=rnd(1.2,2.6);}
 if(sel===2){donShotT-=dt;if(donShotT<=0){const d=menuChars[2];d.kick=1;menuFlash=0.08;sfx('revolver');donShotT=rnd(4.5,7);
  if(d.muzzle)for(let i=0;i<6;i++)menuParts.push({t:'m',x:d.muzzle[0],y:d.muzzle[1],z:d.muzzle[2],vx:rnd(-0.2,0.2),vy:rnd(0.1,0.4),vz:rnd(0.1,0.5),s:rnd(0.03,0.06),c:[0.7,0.7,0.72],life:1});}}
 /* fire */
 for(let i=0;i<3;i++)menuParts.push({t:'f',x:BARREL.x+rnd(-0.18,0.18),y:0.92,z:BARREL.z+rnd(-0.18,0.18),vx:rnd(-0.1,0.1),vy:rnd(0.8,1.6),vz:rnd(-0.1,0.1),s:rnd(0.06,0.13),c:[1,rnd(0.35,0.75),0.1],life:rnd(0.3,0.6)});
 if(Math.random()<dt*20)menuParts.push({t:'e',x:BARREL.x,y:1.1,z:BARREL.z,vx:rnd(-0.3,0.3),vy:rnd(1,2),vz:rnd(-0.3,0.3),s:0.025,c:[1,0.6,0.2],life:rnd(1,2)});
 const don=menuChars[2];if(don.cig&&Math.random()<dt*4)menuParts.push({t:'m',x:don.cig[0],y:don.cig[1],z:don.cig[2],vx:rnd(-0.05,0.05),vy:0.22,vz:rnd(-0.05,0.05),s:rnd(0.015,0.028),c:[0.7,0.68,0.75],life:1.4});
 const mm=menuChars[1];if(Math.random()<dt*7)menuParts.push({t:'c',x:mm.x+rnd(-1,1),y:3.2,z:mm.z+rnd(-0.6,0.8),vx:0,vy:-0.5,vz:0,s:0.1,c:[0.4,0.85,0.45],life:7,ph:rnd(0,TAU)});
 for(let i=menuParts.length-1;i>=0;i--){const p=menuParts[i];p.life-=dt;
  if(p.t==='c'){p.x+=Math.sin(menuT*3+p.ph)*0.6*dt;p.y+=p.vy*dt;if(p.y<0.02){p.y=0.02;p.vy=0;}}
  else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.t==='f')p.s*=Math.exp(-dt*3);if(p.t==='m')p.s*=Math.exp(-dt*0.9);}
  if(p.life<=0){menuParts[i]=menuParts[menuParts.length-1];menuParts.pop();}}
 if(menuParts.length>500)menuParts.splice(0,menuParts.length-500);}
function menuView(asp){const sel=state==='select';let eye,tgt;
 if(sel){tgt=[camX-0.6,1.25,0.2];eye=[camX-0.3,1.36,2.85];if(asp<1){eye=[camX,1.3,4.2];tgt=[camX,1.2,0.2];}}
 else{tgt=[0,1.05,0];eye=[Math.sin(menuT*0.25)*1.4,1.4,5.4];if(asp<1){eye[2]=9.5;eye[1]=1.8;}}
 const fl=0.85+Math.sin(menuT*23)*0.08+Math.sin(menuT*7.3)*0.07,neon=Math.sin(menuT*1.7)>0.93?0.25:1;
 const cx=sel?camX:0,pk=[1.45*neon,0.3*neon,0.95*neon],cy=[0.25,0.95,1.35];
 const lights=[{x:BARREL.x,y:1.3,z:BARREL.z,r:4.2,c:[1.2*fl,0.5*fl,0.12*fl]},{x:cx-2.3,y:2.3,z:1.1,r:6.5,c:pk},{x:cx+2.1,y:2.0,z:-0.9,r:6,c:cy},{x:-1.5,y:3,z:-2.4,r:5.5,c:pk.map(v=>v*0.6)},{x:2.6,y:2.6,z:-2.2,r:5.5,c:cy.map(v=>v*0.6)},{x:camX,y:0.15,z:1.6,r:3.2,c:[0.6,0.03,0.08]}];
 const shp=[cx,0.9,0.35],sd0=[shp[0]-(cx-2.3),shp[1]-2.3,shp[2]-1.1],sl=Math.hypot(...sd0);
 if(sel)lights.push({x:camX+0.7,y:3.1,z:2.0,r:4.6,c:[0.7,0.65,0.6]});else lights.push({x:0,y:3.5,z:3,r:7,c:[0.5,0.45,0.5]});
 if(menuFlash>0&&menuChars[2].muzzle){const m=menuChars[2].muzzle;lights.push({x:m[0],y:m[1],z:m[2]+0.3,r:5.5,c:[2.2,1.7,0.9]});}
 return{eye,tgt,lights,shDir:sd0.map(v=>v/sl),shl:1};}
function drawMenuDyn(B,P){B.reset();P.reset();drawRide(B,-4.8,-1.5,1.7,0.3,state==='select'?null:'money');
 for(const c of menuChars){if(!ENH())floorQuad(P,c.x,c.z,0.95,0,TUV[16],[1,1,1],0.014);hdChar(IBhi,c,menuT);}
 if(menuFlash>0&&menuChars[2].muzzle){const m=menuChars[2].muzzle;B.box(TRS(m[0],m[1],m[2],rnd(0,TAU),0.3,0.22,0.3),[1,0.95,0.6],true);}
 for(const p of menuParts){if(p.t==='c'){IBlo.r=0;IBlo.tp=0;drawBill(IBlo,A.mul(A.mul(A.T(p.x,p.y,p.z),A.RY(p.ph+menuT)),A.RX(Math.sin(menuT*2+p.ph)*0.5)));}else B.box(A.mul(A.T(p.x,p.y,p.z),A.S(p.s,p.s,p.s)),p.c,p.t==='f'||p.t==='e');}}

/* W2b dev preview: ?planview=<plan>/<stage>[&at=x,z][&h=m][&cut=0] draws a plan stage via MESH over the menu (no gameplay) */
const PLANV=(()=>{const q=new URLSearchParams(location.search),v=q.get('planview');if(!v)return null;const [pid,sid]=v.split('/'),at=(q.get('at')||'').split(',').map(Number);
 return{pid,sid,at:at.length===2&&at.every(Number.isFinite)?at:null,h:+q.get('h')||26,cut:q.get('cut')==='0'?false:undefined,B:null};})();
function planViewBuild(){const P=PLANV,o=PLAN.fromPlan(PLANS[P.pid],P.sid),st=WORLD.compile(o.stage);P.B=new Batch();
 const r=MESH.build(st,{uv:t=>TUV[t],white:WUV,tint:surfTint,pick:surfPick,finish:o.extras.finish,cut:P.cut},P.B);P.B.upload(true);
 if(!P.at){let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;for(const m of st.rooms)for(const [x,z] of m.poly){x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z);}P.at=[(x0+x1)/2,(z0+z1)/2];}
 window.planViewInfo={verts:r.verts,ms:r.ms,rooms:st.rooms.length};}
function render(){if(contextLost||gl.isContextLost())return;PS2C.beginFrame();resize();const asp=vw/vh;let fovy=asp>=1?50*DEG:Math.min(2*Math.atan(Math.tan(25*DEG)*1.25/asp),82*DEG);if(G&&G.cine&&state==='play')fovy=asp>=1?40*DEG:62*DEG;
 const menu=state==='title'||state==='select'||state==='help'||state==='brief'||state==='elev'||state==='shop'||!G;let eye,tgt,fogC,fog,amb,ld,lc,lights;if(NX)NX.begin(menu,ENH());
 if(menu){if(!stageBuilt)buildStage();const mv=state==='shop'?(nineBuilt||buildNine(),nineView(asp)):state==='brief'?(briefBuilt||buildBrief(),briefView(asp)):state==='elev'?elevView(asp):menuView(asp);eye=mv.eye;tgt=mv.tgt;lights=mv.lights;MSH=mv.shDir||null;SHL=mv.shl===undefined?-1:mv.shl;
  fogC=[0.05,0.02,0.07];fog=[5,15];amb=[0.2,0.16,0.26];ld=[-0.3,-0.8,-0.5];lc=[0.22,0.18,0.24];if(ART_PASTEL){fogC=[0.42,0.3,0.36];amb=[0.36,0.3,0.36];lc=[0.42,0.34,0.3];}
  if(PLANV&&state==='title'){if(!PLANV.B)planViewBuild();tgt=[PLANV.at[0],0,PLANV.at[1]];eye=[tgt[0],PLANV.h,tgt[2]+PLANV.h*0.58];lights=[];MSH=null;SHL=-1;fog=[400,500];amb=[0.62,0.58,0.66];lc=[0.55,0.5,0.5];}}
 else{SHL=-1;MSH=null;const g=G,sh=g.shake;tgt=[g.cam.x+g.cam.kx+rnd(-sh,sh)*0.5,0,g.cam.z+g.cam.kz+rnd(-sh,sh)*0.5];eye=[tgt[0],8,tgt[2]+4.6];if(asp<1){eye[1]=10.5;eye[2]=tgt[2]+6;}if(g.tankB){tgt[2]-=1.2;eye=[tgt[0],6.6,tgt[2]+5.6];if(asp<1){eye[1]=9;eye[2]=tgt[2]+7;}}if(g.range&&g.range.camK>0.001){const k=g.range.camK,d=eye[2]-tgt[2];tgt[2]-=2.3*k;eye=[tgt[0],eye[1]+3.6*k,tgt[2]+d+0.6*k];}if(g.club&&g.club.vip&&g.club.vip.camK>0.001){const k=g.club.vip.camK,v=g.club.vip;tgt[0]=lerp(tgt[0],v.chairX,k);tgt[1]=lerp(tgt[1],0.85,k);tgt[2]=lerp(tgt[2],v.chairZ-0.3,k);eye[0]=lerp(eye[0],v.chairX+1.15,k);eye[1]=lerp(eye[1],1.85,k);eye[2]=lerp(eye[2],v.chairZ-2.1,k);}if(g.def.hub==='drive'){eye=[tgt[0],13,tgt[2]+7.5];if(asp<1){eye[1]=17;eye[2]=tgt[2]+10;}}if(g.cine){eye=g.cine.eye.slice();tgt=g.cine.tgt.slice();}
  else if(g.cam.lift){const L=g.cam.lift;tgt[1]+=L*0.6;for(let i=0;i<3;i++)eye[i]=tgt[i]+(eye[i]-tgt[i])*(1-0.28*L);eye[1]+=L*0.4;}
  if((g.slots||g.casino)&&g.buzz>0)hlSway(g,eye,tgt);
  fogC=[0.07,0.03,0.09];fog=g.cine?[45,140]:g.def.hub==='drive'?[18,44]:[11,26];amb=g.def.amb||(g.def.hub==='drive'?[0.5,0.46,0.58]:g.def.hub?[0.34,0.31,0.4]:[0.42,0.36,0.5]);ld=[-0.4,-1,-0.3];lc=g.def.lc||[0.6,0.5,0.52];if(ENH()){amb=amb.map(v=>v*0.72);lc=g.def.lc?lc.map(v=>v*0.85):[0.42,0.47,0.66];}
  if(ART_PASTEL){const s=sunsetLight({fogC,amb,lc,ld},'play');fogC=s.fogC;amb=s.amb;lc=s.lc;ld=s.ld;if(!(NX&&NX.live)){amb=amb.map(v=>v*0.78);lc=lc.map(v=>v*0.8);}}
  const ls=g.lights.concat(discoLights(g)).sort((a,b)=>Math.hypot(a.x-tgt[0],a.z-tgt[2])-Math.hypot(b.x-tgt[0],b.z-tgt[2])).slice(0,6);
  if(g.def.hub==='drive'){const c=g.pcar;ls.push({x:c.x+Math.sin(c.h)*2.2,y:0.6,z:c.z+Math.cos(c.h)*2.2,r:4.5,c:[1.2,1.1,0.9]});}
  if(ART_PASTEL)for(let i=0;i<ls.length;i++)ls[i]=Object.assign({},ls[i],{c:ls[i].c.map(v=>v*SUNSET_LIGHT.lamp)});
  for(const f of g.flashes.slice(-2))if(!f.sil)ls.push({x:f.x,y:f.y,z:f.z,r:f.big?6:4.5,c:[1.4,1.1,0.6]});lights=ls;}
 const l=Math.hypot(...ld);ld=ld.map(v=>v/l);
 const pv=!!(PLANV&&PLANV.B&&menu&&state==='title'),proj=M4.persp(fovy,asp,(menu||(G&&G.cine))?0.3:2,pv?300:(G&&G.cine)?150:80),view=M4.lookAt(eye,tgt,[0,1,0]);VP=M4.mul(proj,view);invVP=M4.inv(VP);
 if(!menu&&mouse.active&&invVP){const nx=mouse.x/vw*2-1,ny=1-mouse.y/vh*2;const a=M4.x4(invVP,nx,ny,-1,1),b=M4.x4(invVP,nx,ny,1,1);const p0=[a[0]/a[3],a[1]/a[3],a[2]/a[3]],p1=[b[0]/b[3],b[1]/b[3],b[2]/b[3]];/* aim at chest height above the floor you stand on: inside the raised jet cabin (liftAt) the plane is 0.8 higher, or every shot lands half a cell past the guard you click */const ay=0.7+(G.player&&typeof liftAt==='function'?liftAt(G.player.x,G.player.z):0),t=(ay-p0[1])/(p1[1]-p0[1]);G.aimX=p0[0]+(p1[0]-p0[0])*t;G.aimZ=p0[2]+(p1[2]-p0[2])*t;}
 IBhi.reset();IBlo.reset();
 if(menu){if(pv){dynB.reset();poolB.reset();}else if(state==='shop')drawNineDyn(dynB,poolB);else if(state==='brief')drawBriefDyn(dynB,poolB);else if(state==='elev')drawElevDyn(dynB,poolB);else drawMenuDyn(dynB,poolB);}
 else{if(G.decalDirty){rebuildDecals();G.decalDirty=false;}buildDynamic();}
 glassB.reset();carGlassFlush(glassB);
 dynB.upload();IBhi.upload();IBlo.upload();RU={ld,lc,amb,eye,fog,fogC,menu};shadowLive=false;
 if(ENH()&&QL<2&&PD){const st=menu?[pv?PLANV.B:state==='shop'?nineB:state==='brief'?briefB:state==='elev'?elevB:stageB]:[G.staticB];renderShadow([tgt[0],0,tgt[2]],MSH||ld,pv?40:menu?6:13,st);}
 gl.bindFramebuffer(gl.FRAMEBUFFER,rt.fb);gl.viewport(0,0,rtW,rtH);gl.clearColor(fogC[0],fogC[1],fogC[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.useProgram(P1);
 for(const k of ['aP','aN','aT','aC'])gl.enableVertexAttribArray(L[k]);
 gl.uniformMatrix4fv(L.uVP,false,VP);gl.uniform1f(L.uPix,ENH()?1:0);gl.uniform2f(L.uRes,rtW,rtH);gl.uniform3fv(L.uLD,ld);gl.uniform3fv(L.uLC,lc);gl.uniform3fv(L.uAmb,amb);gl.uniform3fv(L.uCam,eye);gl.uniform2fv(L.uFog,fog);gl.uniform3fv(L.uFogC,fogC);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(L.uTex,0);setLights(lights);setFX(L,menu);
 if(menu){if(pv)PLANV.B.draw();else if(state==='shop')nineB.draw();else if(state==='brief')briefB.draw();else if(state==='elev')elevB.draw();else stageB.draw();gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);poolB.upload();gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);poolB.draw();gl.disable(gl.BLEND);gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);dynB.draw();drawInst();PS2C.flush(VP,RU);if(glassB.n){gl.useProgram(P1);for(const k of ['aP','aN','aT','aC'])gl.enableVertexAttribArray(L[k]);glassB.upload();gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);glassB.draw();gl.disable(gl.BLEND);gl.depthMask(true);}}
 else{const g=G;g.staticB.draw();
  if(g.decalDirty){rebuildDecals();g.decalDirty=false;}
  gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);g.decalB.draw();
  poolB.reset();for(const pl of g.pools){const c=pl.c;const bx=-Math.sin(c.a)*0.45,bz=-Math.cos(c.a)*0.45;floorQuad(poolB,c.x+(c.alive?0:bx),c.z+(c.alive?0:bz),pl.s,pl.r,TUV[8],pl.tint,0.012);}
  if(g.drips)for(const d of g.drips)dripQuad(poolB,d,d.len);
  for(const cs of g.cash)if(cs.landed)floorQuad(poolB,cs.x,cs.z,0.5,0.4,TUV[11],[1,1,1],0.015);
  if(g.tankB){const t=g.tankB;tankGlass(poolB,t.x0,t.x1,t.z0+0.02,t.z1,0.32,2.35);}
  if(Dd().cones&&g.player.alive)for(const e of g.enemies){if(!e.alive||e.down>0||e.state==='chase'||fogHidE(e))continue;const col=e.state==='search'?[1,0.45,0.12]:e.state==='distract'?[0.4,1,0.5]:[1,0.85,0.3];const R=Dd().vision,cn=visionHalfAngle(e),N=QL<2?13:7;let prev=null;for(let i=0;i<=N;i++){const a=e.a-cn+2*cn*i/N,sa=Math.sin(a),ca=Math.cos(a),len=rayLen(e.x,e.z,sa,ca,R),pt=[e.x+sa*len,0.026,e.z+ca*len];if(prev)poolB.quad([[e.x,0.026,e.z],[e.x,0.026,e.z],prev,pt],0,1,0,TUV[20],col);prev=pt;}}
  const shc=[1,1,1];if(!ENH())for(const e of g.enemies)if(e.alive&&!(e.down>0)&&!fogHidE(e))floorQuad(poolB,e.x,e.z,0.58,0,TUV[16],shc,0.014);if(g.player.alive&&!ENH())floorQuad(poolB,g.player.x,g.player.z,0.58,0,TUV[16],shc,0.014);drawPanes(poolB);
  poolB.upload();gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);poolB.draw();gl.disable(gl.BLEND);gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);
  if((g.def.hub||g.invHome)&&g.fixB&&g.fixB.buf)g.fixB.draw();dynB.draw();drawInst();PS2C.flush(VP,RU);
  /* car glass: tinted panes over the cabins and whoever sits in them */
  if(glassB.n){gl.useProgram(P1);for(const k of ['aP','aN','aT','aC'])gl.enableVertexAttribArray(L[k]);glassB.upload();gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);glassB.draw();gl.disable(gl.BLEND);gl.depthMask(true);}
  if(ovB.n){gl.useProgram(P1);for(const k of ['aP','aN','aT','aC'])gl.enableVertexAttribArray(L[k]);gl.disable(gl.DEPTH_TEST);ovB.upload();ovB.draw();gl.enable(gl.DEPTH_TEST);}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.DEPTH_TEST);
 gl.disableVertexAttribArray(L.aN);gl.disableVertexAttribArray(L.aT);gl.disableVertexAttribArray(L.aC);gl.disableVertexAttribArray(L.aP);
 gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf);const enh=ENH();
 const quadPass=(prg,loc)=>{gl.useProgram(prg);gl.enableVertexAttribArray(loc.aQ);gl.vertexAttribPointer(loc.aQ,2,gl.FLOAT,false,0,0);};
 if(enh){gl.viewport(0,0,blW,blH);gl.bindFramebuffer(gl.FRAMEBUFFER,bloomA.fb);quadPass(P3,L3);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rt.tex);gl.uniform1i(L3.uS,0);gl.drawArrays(gl.TRIANGLES,0,6);
  gl.bindFramebuffer(gl.FRAMEBUFFER,bloomB.fb);quadPass(P4,L4);gl.bindTexture(gl.TEXTURE_2D,bloomA.tex);gl.uniform1i(L4.uS,0);gl.uniform2f(L4.uD,1/blW,0);gl.drawArrays(gl.TRIANGLES,0,6);
  gl.bindFramebuffer(gl.FRAMEBUFFER,bloomA.fb);gl.bindTexture(gl.TEXTURE_2D,bloomB.tex);gl.uniform2f(L4.uD,0,1/blH);gl.drawArrays(gl.TRIANGLES,0,6);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);}
 quadPass(P2,L2);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,bloomA?bloomA.tex:rt.tex);gl.uniform1i(L2.uB,1);gl.activeTexture(gl.TEXTURE0);
 gl.bindTexture(gl.TEXTURE_2D,rt.tex);gl.uniform1i(L2.uS,0);gl.uniform2f(L2.uRes,rtW,rtH);gl.uniform1f(L2.uDith,enh?0:1);gl.uniform1f(L2.uVHS,menu?(enh?0.3:1):0);gl.uniform1f(L2.uGrain,SET.grain);gl.uniform1f(L2.uGlitch,SET.glitch?(menu?1:0.3):0);gl.uniform1f(L2.uBloom,enh?(menu?0.9:ART_PASTEL?0.3:0.75):0);gl.uniform1f(L2.uEnh,enh?1:0);gl.uniform1f(L2.uTime,menuT);
 const fl=(!menu&&G)?G.flash:0,fc=(!menu&&G)?G.flashC:[0,0,0];gl.uniform4f(L2.uFlash,fc[0],fc[1],fc[2],clamp(fl,0,0.7));
 gl.drawArrays(gl.TRIANGLES,0,6);gl.disableVertexAttribArray(L2.aQ);
 if(NX&&(NX.live||NX.warming))NX.draw({G,eye,tgt,fovy,asp,lights,amb,lc,ld,fog,fogC,dynB,poolB,glassB,ovB,IBhi,IBlo,atlasTex,grain:SET.grain,time:menuT});
 if(SNAP)SNAP();}
function rebuildDecals(){const B=G.decalB;B.reset();for(const d of G.decals){if(d.drip){dripQuad(B,d,d.len);continue;}
 if(d.w){const tx=-d.nz,tz=d.nx,h=d.s/2,ox=d.x+d.nx*0.012,oz=d.z+d.nz*0.012;{const ly=d.y+liftAt(d.x,d.z);B.quad([[ox-tx*h,ly-h,oz-tz*h],[ox+tx*h,ly-h,oz+tz*h],[ox+tx*h,ly+h,oz+tz*h],[ox-tx*h,ly+h,oz-tz*h]],d.nx,0,d.nz,TUV[d.t],d.c);}}
 else floorQuad(B,d.x,d.z,d.s,d.r,TUV[d.t],d.c,0.01+liftAt(d.x,d.z));}B.upload();}
/* ---------- environmental hazards: ceiling fans, pool edges, broken glass ---------- */
function addHazards(g,i){const W=g.W,H=g.H,p=g.player;if(!p)return;g.fans=[];g.pool=new Uint8Array(W*H);g.glass=new Uint8Array(W*H);
 const R=srng(0x5eed+i*7919),ri=n=>R()*n|0;
 const free=(x,z)=>x>0&&z>0&&x<W-1&&z<H-1&&!g.solid[z*W+x]&&!g.furn[z*W+x]&&g.floorT[z*W+x]>=0&&!g.rug[z*W+x]&&!g.pool[z*W+x]&&!g.glass[z*W+x]&&g.rows[z][x]!=='D'&&!setPiece(g,x,z)&&Math.hypot(x+0.5-p.x,z+0.5-p.z)>4.5&&Math.hypot(x+0.5-g.car.x,z+0.5-g.car.z)>3;
 const inside=(x,z)=>!g.solid[z*W+x]&&!isOut(g,x,z)&&!setPiece(g,x,z);
 /* ceiling fans hang only from a roof: centre and its 3x3 blade sweep must be roofed interior floor */
 const tall=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&(!!TALL_FURN[g.furn[z*W+x]]||setPiece(g,x,z));
 const fanOK=(x,z)=>{for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(!inside(x+dx,z+dz)||g.rows[z+dz][x+dx]==='D'||tall(x+dx,z+dz))return false;
   for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]){const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=W||Z>=H||g.solid[Z*W+X])return false;}
   return g.fans.every(f=>Math.hypot(f.x-x-0.5,f.z-z-0.5)>3);};
 /* spills take one of a few footprints, on plain matching floor (not the glass tank floor), clear of furniture */
 const SPILL=[[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[1,1]],[[0,0],[1,0]]];
 const shape=SPILL[ri(SPILL.length)];
 const puddleOK=(x,z)=>{const ft=g.floorT[z*W+x];for(const [dx,dz] of shape){const X=x+dx,Z=z+dz,j=Z*W+X;if(X>=W-1||Z>=H-1||!inside(X,Z)||g.furn[j]||g.rug[j]||g.glow[j]||g.floorT[j]!==ft||ft===39||g.rows[Z][X]==='D')return false;
   if(tall(X-1,Z)||tall(X+1,Z)||tall(X,Z-1)||tall(X,Z+1))return false;}return true;};
 const spot=ok=>{for(let k=0;k<400;k++){const x=1+ri(W-2),z=1+ri(H-2);if(free(x,z)&&(!ok||ok(x,z)))return [x,z];}return null;};
 /* placed where they matter: the first fan and the first glass patches go beside a door, the rest stay scattered */
 const nearDoor=(x,z,r)=>{for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){const X=x+dx,Z=z+dz;if(X>=0&&Z>=0&&X<W&&Z<H&&g.rows[Z][X]==='D'&&Math.abs(dx)+Math.abs(dz)<=r)return true;}return false;};
 const doorSpot=(ok,r)=>{for(let k=0;k<600;k++){const x=1+ri(W-2),z=1+ri(H-2);if(free(x,z)&&nearDoor(x,z,r)&&(!ok||ok(x,z)))return [x,z];}return null;};
 for(let k=0;k<(i>0?2:1);k++){const f=(k===0&&doorSpot(fanOK,3))||spot(fanOK);if(f)g.fans.push({x:f[0]+0.5,z:f[1]+0.5,ph:R()*TAU,strk:0,cd:3+R()*3});}
 {const f=spot(puddleOK);if(f)for(const [dx,dz] of shape)g.pool[(f[1]+dz)*W+f[0]+dx]=1;}
 for(let k=0;k<2+(i>1?1:0);k++){const f=(k<2&&doorSpot(null,2))||spot();if(!f)continue;for(let n=0;n<7;n++){const x=f[0]+ri(3)-1,z=f[1]+ri(3)-1;if(x>0&&z>0&&x<W-1&&z<H-1&&!g.solid[z*W+x]&&!g.pool[z*W+x])g.glass[z*W+x]=1;}}}
function breakLamp(g,d){d.broken=true;const cx=d.x+0.5,cz=d.z+0.5;g.lights=g.lights.filter(L=>!(Math.abs(L.x-cx)<0.01&&Math.abs(L.z-cz)<0.01&&L.y===2.1));
 for(let k=0;k<14;k++)g.parts.push({t:'c',x:cx,y:1.6,z:cz,vx:rnd(-2,2),vy:rnd(0.5,2.5),vz:rnd(-2,2),s:0.05,c:[0.75,0.95,1],life:0.9});
 sfx('ric');popup(cx,cz,'CRASH!','#ffd36b');}
function updateHazards(dt){const g=G;if(!g||!g.fans)return;const p=g.player;
 for(const f of g.fans){f.ph+=dt*2.6;f.cd-=dt;if(f.strk>0)f.strk=Math.max(0,f.strk-dt);
  if(f.cd<=0){f.cd=rnd(5,7);f.strk=0.9;sfx('thud');let hit=0;
   for(const d of g.deco)if(d.t==='lamp'&&!d.broken&&Math.hypot(d.x+0.5-f.x,d.z+0.5-f.z)<2.4){breakLamp(g,d);hit++;}
   if(hit){alertNoise(f.x,f.z,7);shake(0.3);}
   if(p.alive&&Math.hypot(p.x-f.x,p.z-f.z)<1.1){p.vx+=rnd(-3,3);p.vz+=rnd(-3,3);popup(p.x,p.z,'WATCH THE FAN!','#ffd36b');}}}
 if(p.alive&&g.glass&&Math.hypot(p.vx,p.vz)>1.5&&g.glass[Math.floor(p.z)*g.W+Math.floor(p.x)]){p.glT=(p.glT||0)-dt;if(p.glT<=0){p.glT=0.45;alertNoise(p.x,p.z,4.5,'p');sfx('click');}}}
/* Countach driver door: hinged along its sill, swings up and out (+z side faces the valet) */
function drawCarDoor(B,x,z,s,a,phi,col){const {b}=rideKit(B,x,z,s,a);const L=0.75,h=0.3,hz=0.556,hy=0.14;
 const M=A.mul(A.mul(A.mul(A.mul(b,A.T(0.085,hy,hz)),A.RX(phi)),A.T(0,h/2,0)),A.S(L,h,0.02));
 B.box(M,col||[0.86,0.05,0.09]);B.box(A.mul(A.mul(A.mul(A.mul(b,A.T(0.085,hy,hz)),A.RX(phi)),A.T(0,h/2,0.012)),A.S(L*0.8,h*0.6,0.004)),[0.05,0.04,0.06]);}
function drawHazards(B,g){if(!g.fans)return;const DK=hex(0x1a1820),W=g.W;
 for(let z=0;z<g.H;z++)for(let x=0;x<W;x++){const ii=z*W+x;
  if(g.pool[ii]){B.box(TRS(x+0.5,0.02,z+0.5,0,1,0.02,1),[0.22,0.68,0.84],true);}
  if(g.glass[ii]){for(let k=0;k<3;k++){const h=((x*73+z*151+k*31)%97)/97,h2=((x*41+z*19+k*57)%89)/89;B.box(TRS(x+0.2+h*0.6,0.015,z+0.2+h2*0.6,h*TAU,0.14,0.01,0.05),[0.8,0.96,1],true);}}}
 for(const d of g.deco)if(d.t==='lamp'&&d.broken)B.box(TRS(d.x+0.5,0.1,d.z+0.5,0.6,0.7,0.12,0.5),[0.95,0.75,0.45],true);
 for(const f of g.fans){const sw=f.strk>0?0.45*Math.sin(f.strk/0.9*Math.PI):0,y=2.7-sw;
  B.box(TRS(f.x,2.78,f.z,0,0.26,0.14,0.26),DK);
  for(let k=0;k<4;k++){const a=f.ph+k*Math.PI/2;B.box(TRS(f.x+Math.cos(a)*0.55,y,f.z+Math.sin(a)*0.55,-a,1.0,0.03,0.14),[0.45,0.36,0.22]);}}}
/* ENEMY AIM CUE. No more always-on laser: a gunman's gun only gives him away in the moment before he fires. aimWind(e) is 0..1,
   how close he is to pulling the trigger: a glint flares at his muzzle and a short red streak snaps out along his aim. The spotter
   keeps a thin beam, but only while he is locking on, and it brightens as the lock closes. SET.aim 'laser' brings back the old
   full-length beam for anyone who wants it. */
const AIM_WIN=()=>SET.diff==='easy'?0.6:0.45;
function aimWind(e){if(e.kind==='spot')return Math.min(1,(e.lock||0)/(1.15*Math.min(Dd().react,1.4)));const t=Math.max(e.react,e.cd,0),w=AIM_WIN();return t>=w?0:1-t/w;}
function drawAimCue(B,g,e){const sa=Math.sin(e.a),ca=Math.cos(e.a),st=0.55,mx=e.x+sa*st+ca*0.17,mz=e.z+ca*st-sa*0.17,k=aimWind(e),laser=SET.aim==='laser';
 if(laser||e.kind==='spot'){if(!laser&&k<=0.02)return;const h=rayWall(e.x,e.z,sa,ca,14,true),len=h?h.d:14,rem=Math.max(0,len-st);
  const fl=laser?(e.react<0.15?(Math.floor(g.T*30)%2?1:0.4):0.75):(k>0.85?(Math.floor(g.T*24)%2?1:0.55):0.2+0.6*k);
  B.box(TRS(mx+sa*rem/2,0.74,mz+ca*rem/2,e.a,laser?0.018:0.01,laser?0.018:0.01,rem),[fl,0.05,0.08],true);if(laser)return;}
 if(k<=0)return;
 /* muzzle glint: a small star that swells as the shot comes */
 const gs=0.05+0.11*k,pu=0.75+0.25*Math.sin(g.T*40),gc=[1.5*pu,0.55+0.5*k,0.35];
 B.box(TRS(mx,0.74,mz,e.a+0.785,gs,0.012,0.012),gc,true);B.box(TRS(mx,0.74,mz,e.a-0.785,gs,0.012,0.012),gc,true);B.box(TRS(mx,0.74,mz,0,0.035*k+0.02,0.035*k+0.02,0.035*k+0.02),[1.6,1.2,0.9],true);
 /* a short streak along his aim in the last instant, never the whole way to the wall */
 if(k>0.45&&e.kind!=='spot'){const L=(k-0.45)/0.55*1.6;B.box(TRS(mx+sa*(0.15+L/2),0.74,mz+ca*(0.15+L/2),e.a,0.012,0.012,L),[0.9*k,0.08,0.1],true);}}
function buildDynamic(){const g=G,B=dynB,O=ovB;B.reset();O.reset();if(g.def.hub){drawHubDyn(B,O);return;}if(ENH())drawMotes(g.cam.x,g.cam.z,levelIdx>=1,g.T);
 for(const d of g.doors){const a=d.base+d.th,e=doorEnd(d),s=d.len===undefined?[d.hx,d.hz]:doorStart(d);const dl=d.len??0.98;if(d.gate){const m0=A.mul(A.T((d.hx+e[0])/2,0,(d.hz+e[1])/2),A.RY(-a)),mc=hex(0x24242e);for(const y of [0.1,0.55,1.05])B.box(A.mul(m0,TRS(0,y,0,0,0.98,0.05,0.05)),mc);for(let k=0;k<7;k++)B.box(A.mul(m0,TRS(-0.45+k*0.15,0.58,0,0,0.03,1.0,0.03)),mc);B.box(A.mul(m0,TRS(0.2,0.55,0,0,0.3,0.18,0.02)),[0.3,0.9,1],true);continue;}B.box(A.mul(A.mul(A.T((s[0]+e[0])/2,0.55,(s[1]+e[1])/2),A.RY(-a)),A.S(dl,1.1,0.07)),[0.95,0.9,0.9],false,TUV[4]);if(d.kind==='slide')continue;
  const kl=d.len===undefined?0.82:dl*0.84,kx=d.hx+Math.cos(a)*kl,kz=d.hz+Math.sin(a)*kl;B.box(TRS(kx,0.55,kz,-a,0.05,0.05,0.12),GOLD);}
 if(boatArrival(g))drawBoatArrival(B,g);else if(!g.def.noCar){drawRide(B,g.car.x,g.car.z,1,g.carA||0,undefined,g.arrive?g.arrive.spin:0);if(g.player&&g.player.alive&&((g.arrive&&g.arrive.hide)||(g.leave&&g.leave.hide)))drawDriver(g,g.car.x,g.car.z,g.carA||0);drawRideDoor(B,g.car.x,g.car.z,g.carA||0,g.car.dr);}drawAct2(B,g);drawAct1Play(B,g);drawAct2Play(B,g);drawAct3Play(B,g);drawStory(B,g);if(g.oldCar)drawBeater(B,g.oldCar.x,g.oldCar.z,1,g.oldCar.a,rideId());drawDisco(B,g);drawHazards(B,g);drawStash(B,g);drawStage(B,g);
 drawGuide3D(B,g);
 const p=g.player;const near=p.alive?nearItem(p):null;
 for(const it of g.items)if(!fogHid(it.x,it.z))drawItem(B,it,it===near);
 for(const e of g.enemies)if(!e.alive&&!e.sunk&&!fogHid(e.x,e.z))drawFoe(CB(e),e);if(!p.alive)drawChar(CB(p),p);
 for(const e of g.enemies)if(e.alive&&!fogHidE(e))drawFoe(CB(e),e);drawKinds(B,g);drawFlood(B,g);drawTwist(B,g);drawRoute(B,g);if(g.crowd)for(const d of g.crowd.ppl)drawChar(CB(d),d);if(g.lex)drawChar(IBhi,g.lex);if(p.alive&&!(g.arrive&&g.arrive.hide)&&!(g.leave&&g.leave.hide)&&!(p.armorT>0&&Math.floor(g.T*20)%2))drawChar(IBhi,p);
 if(g.invHome)invDraw(B,g);for(const e of g.enemies)if(e.alive&&e.aiming&&p.alive&&!fogHidE(e))drawAimCue(B,g,e);
 for(const b of g.bullets)B.box(TRS(b.x,0.74+liftAt(b.x,b.z),b.z,Math.atan2(b.dx,b.dz),0.035,0.035,0.45),b.own==='p'?[1,0.95,0.55]:[1,0.6,0.3],true);
 for(const f of g.flashes)drawFlash(B,f);
 IBlo.r=0.9;IBlo.tp=0;IBlo.uv=null;IBhi.r=1;IBhi.tp=0;IBhi.uv=null;let nb=0;for(const q of g.parts){if(q.t==='b'&&nb<420){nb++;const sv=Math.hypot(q.vx,q.vy,q.vz),st=1+Math.min(2.2,sv*0.18);IBhi.box(A.mul(frameFrom([q.x,q.y+liftAt(q.x,q.z),q.z],sv>0.1?[q.vx,q.vy,q.vz]:[0,0,1],[0,1,0]),A.S(q.s,q.s,q.s*st)),q.c);}else if(q.bill)drawPartBill(B,q);else IBlo.box(A.mul(A.T(q.x,q.y+liftAt(q.x,q.z),q.z),A.S(q.s,q.t==='c'?q.s*0.3:q.s,q.s)),q.c,q.t==='s');}
 IBhi.r=0.7;IBhi.tp=0;IBhi.uv=null;for(const q of g.gibs)IBhi.box(A.mul(A.mul(A.mul(A.T(q.x,q.y,q.z),A.RY(q.ry)),A.RX(q.rx)),A.S(q.sx,q.sy,q.sz)),q.c);
 for(const c of g.cash)if(!c.landed)B.box(TRS(c.x,c.y,c.z,c.t*12,0.22,0.1,0.12),[0.35,0.8,0.4]);
 if(CHARS[selIdx].id==='money'&&p.alive)for(const e of g.enemies)if(e.alive&&!e.pvis){const y=1.4+Math.sin(g.T*6+e.x)*0.06;O.box(A.mul(A.mul(A.T(e.x,y,e.z),A.RY(g.T*3)),A.mul(A.RX(0.785),A.S(0.13,0.13,0.13))),e.state==='chase'?[1,0.15,0.2]:[1,0.8,0.25],true);}
 if(((touchMode&&sticks.R)||(padMode&&PAD.aim))&&p.alive){/* your own aim on a stick: three soft dots that fade out, not a beam */for(let i=1;i<=3;i++){const f=1-i*0.25;O.box(TRS(p.x+Math.sin(p.a)*(0.7+i*0.55),0.72,p.z+Math.cos(p.a)*(0.7+i*0.55),p.a,0.035*f+0.01,0.035*f+0.01,0.035*f+0.01),[0.95*f,0.85*f,0.9*f],true);}}}

