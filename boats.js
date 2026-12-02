'use strict';
/* ================= DRIVABLE SPEEDBOATS (N10) =================
   Once you have the boat (after the Marina), a trip to a place on the water goes across Biscayne Bay at the wheel of your Riva
   runabout instead of through the streets: the docks at Vice Marina, the boatyard, the ship chandler, the charter dock, and the
   operators' jobs at the Marina and on the yacht. The bay is built fresh for each place (the same water every time for the same
   place): the city shore north and south, palm islands with villas in the middle, other boats going round them, channel buoys, and
   a pier at each end. The boat handles like a boat: slow to get going, long drifting turns (the handbrake swings the stern round),
   a white wake behind you and spray off the bow on turbo. Hit the shore or another boat and you bounce off.
   It is a 'cruise' hub with def.boat set; drive.js hands boatSetup / boatTick / drawBay the work. Loaded before the inline script;
   game globals are used at call time. */
const BAY_W=84,BAY_H=46,BAY_SITES=['marina','boatyard','chandler','charter'];
const BOAT_PHYS={acc:6,turboAcc:9,brake:7,rev:3,maxV:11.5,turboV:16,drag:0.5,steer:1.7,grip:1.6,slideGrip:0.9,hbGrip:0.45};
/* does this trip go by water? */
function bayTrip(id){const m=typeof MISSIONS==='object'&&MISSIONS[id],p=typeof myProg==='function'?myProg():null;if(!m||!p||!p.boat)return false;
 return BAY_SITES.includes(m.venue&&m.venue.site)||(m.kind!=='campaign'&&(m.base===3||m.base===7)&&!m.venue);}
function bayDef(key,name,area){const R=cruiseRng('bay|'+key),W=BAY_W,H=BAY_H,m=[];for(let z=0;z<H;z++)m.push(new Array(W).fill('o'));
 const set=(x,z,c)=>{if(x>=0&&z>=0&&x<W&&z<H)m[z][x]=c;};
 /* the city shore north and south, the causeway ends west and east */
 for(let x=0;x<W;x++){for(let z=0;z<4;z++)set(x,z,'b');set(x,4,(x%9===4)?'H':'y');for(let z=H-4;z<H;z++)set(x,z,'b');set(x,H-5,(x%9===0)?'H':'y');}
 for(let z=0;z<H;z++){set(0,z,'b');set(1,z,'b');set(2,z,'y');set(W-1,z,'b');set(W-2,z,'b');set(W-3,z,'y');}
 /* the piers first (yours on the west causeway, theirs on the east), so the islands can keep out of the straight run between them */
 const sz=Math.floor(H/2)+Math.floor(R()*6)-3,dz=8+Math.floor(R()*(H-17)),lane=x=>sz+1+(dz-sz)*(x-9)/(W-19);
 /* palm islands with a villa or two in the middle, off the straight line (you still have to steer round the buoys and boats) */
 const isl=[];for(let k=0;k<3;k++){const cx=22+k*17+Math.floor(R()*5),rx=4+Math.floor(R()*3),rz=3+Math.floor(R()*2);let cz=-1;
  for(let t=0;t<12;t++){const z=8+Math.floor(R()*(H-16));if(Math.abs(z-lane(cx))>rz+4){cz=z;break;}}if(cz<0)continue;isl.push({cx,cz,rx,rz});
  for(let z=cz-rz-1;z<=cz+rz+1;z++)for(let x=cx-rx-1;x<=cx+rx+1;x++){const d=Math.hypot((x-cx)/rx,(z-cz)/rz);if(d>1.05)continue;
   set(x,z,d<0.55?'b':(x*5+z*3)%7===0?'H':'y');}}
 for(let x=3;x<=9;x++){set(x,sz,'k');set(x,sz+1,'k');}set(9,sz,'l');set(8,sz+1,'P');
 for(let x=W-10;x<=W-4;x++){set(x,dz,'k');set(x,dz+1,'k');}set(W-10,dz+1,'l');set(W-9,dz,'C');
 return {name,hub:'cruise',cruise:true,boat:true,wall:33,floor:4,sofa:0xffffff,track:'c_tide',where:'BISCAYNE BAY · '+(area||'ON THE WATER'),obj:'TAKE THE BOAT TO '+name,
  legend:{'o':{w:39,h:0.02,top:39,water:1},'b':{w:33,h:'rand',tint:1,top:34},'y':{f:38},'H':{f:38,furn:8},'k':{f:4},'l':{f:4,lamp:1}},
  map:m.map(r=>r.join('')),isl,start:[8,sz+1]};}
/* the water: a wall of type 39, barely above the floor */
const bayWater=(g,x,z)=>{if(x<0||z<0||x>=g.W||z>=g.H)return false;const i=z*g.W+x;return !!g.solid[i]&&g.wallT[i]===39&&g.wh[i]<0.1;};
const boatPts=c=>{const fx=Math.sin(c.h),fz=Math.cos(c.h);return [[c.x,c.z],[c.x+fx*1.05,c.z+fz*1.05],[c.x-fx*1.0,c.z-fz*1.0],[c.x+fz*0.42,c.z-fx*0.42],[c.x-fz*0.42,c.z+fx*0.42]];};
const boatDry=(g,c)=>boatPts(c).some(([x,z])=>!bayWater(g,Math.floor(x),Math.floor(z)));
/* hubModeSetup for a boat trip */
function boatSetup(g){const d=g.def,p=g.player,c=g.pcar={x:(p?p.x:d.start[0]+1.5)+3,z:(p?p.z:d.start[1]+1.5)-0.3,h:Math.PI/2,v:0,vx:0,vz:0,boost:1,r:0.7,slip:0,boat:1};
 g.dest={x:g.car.x-2.5,z:g.car.z+0.5,sx:g.car.x,sz:g.car.z};g.traffic=[];g.wake=[];g.wakeT=0;
 const R=cruiseRng('bayboats|'+(CRUISE&&CRUISE.id)),cols=[[0.95,0.95,0.92],[0.15,0.4,0.9],[0.95,0.3,0.6],[0.2,0.75,0.7],[0.95,0.8,0.25],[0.9,0.25,0.2]];
 for(const s of d.isl)for(let k=0;k<2;k++){const rx=s.rx+3+k*2,rz=s.rz+3+k*2;g.traffic.push({bay:1,cx:s.cx+0.5,cz:s.cz+0.5,rx,rz,a:R()*6.28,w:(k?-1:1)*(0.12+R()*0.08),col:cols[Math.floor(R()*cols.length)],x:0,z:0,h:0});}
 boatTraffic(g,0);g.traffic=g.traffic.filter(t=>Math.hypot(t.x-c.x,t.z-c.z)>6);
 /* channel buoys: red to the north of the lane, green to the south, every few metres between the piers */
 g.buoys=[];for(let x=14;x<g.W-12;x+=7){for(const [dz,col] of [[-3,[0.9,0.15,0.15]],[3,[0.15,0.75,0.3]]]){const z=Math.round((c.z+(g.dest.z-c.z)*(x-c.x)/(g.dest.x-c.x))+dz);if(bayWater(g,x,z))g.buoys.push({x:x+0.5,z:z+0.5,col});}}
 g.lights.push({x:g.car.x,y:1.6,z:g.car.z,r:5,c:[1,0.4,0.85]});
 if(p){p.a=c.h;p.x=c.x;p.z=c.z;g.cam.x=c.x;g.cam.z=c.z;}g.obj=d.obj;
 banner(d.obj,(CRUISE&&CRUISE.sub?CRUISE.sub+' · ':'')+(touchMode?'Left thumb steers · hold a right thumb to swing the stern':padMode?'Left stick steers · B swings the stern · LB turbo':'W/S throttle · A/D steer · Space swings the stern · Shift turbo'));return true;}
/* the other boats go round the islands */
function boatTraffic(g,dt){for(const t of g.traffic){if(!t.bay)continue;t.a+=t.w*dt;const x=t.cx+Math.cos(t.a)*t.rx,z=t.cz+Math.sin(t.a)*t.rz,dx=-Math.sin(t.a)*t.rx*t.w,dz=Math.cos(t.a)*t.rz*t.w;t.x=x;t.z=z;t.h=Math.atan2(dx,dz);}}
function boatStep(g,c,inp,dt){const P=BOAT_PHYS,cx=myProg().carx||{},eng=cx.eng?1.12:1;
 const turbo=inp.turbo&&inp.thr>0&&c.boost>0.02;if(turbo)c.boost=Math.max(0,c.boost-dt*0.3);else c.boost=Math.min(1,(c.boost||0)+dt*0.18);
 let fx=Math.sin(c.h),fz=Math.cos(c.h);const vf0=c.vx*fx+c.vz*fz,sp=Math.abs(vf0);
 let yaw=inp.st*P.steer*clamp(sp/2.5,0,1)/(1+sp*0.03)*(vf0<-0.2?-1:1);if(inp.hand&&sp>3)yaw*=1.5;
 c.h+=yaw*dt;fx=Math.sin(c.h);fz=Math.cos(c.h);const rx=Math.cos(c.h),rz=-Math.sin(c.h);let vf=c.vx*fx+c.vz*fz,vr=c.vx*rx+c.vz*rz;
 const maxV=(turbo?P.turboV:P.maxV)*eng;
 if(inp.thr>0){if(vf<-0.3)vf=Math.min(0,vf+P.brake*dt);else if(vf<maxV)vf=Math.min(maxV,vf+inp.thr*(turbo?P.turboAcc:P.acc)*dt);}
 else if(inp.thr<0){if(vf>0.3)vf=Math.max(0,vf-P.brake*(-inp.thr/0.7)*dt);else vf=Math.max(-3.5,vf+inp.thr*P.rev*dt);}
 else vf*=Math.exp(-dt*P.drag);if(vf>maxV)vf+=(maxV-vf)*(1-Math.exp(-dt*1.5));
 const grip=inp.hand?P.hbGrip:Math.abs(vr)>2.5?P.slideGrip:P.grip;vr*=Math.exp(-grip*dt);
 c.vx=fx*vf+rx*vr;c.vz=fz*vf+rz*vr;c.v=vf;c.slip=Math.abs(vr);c.yaw=yaw;
 /* move; the shore and the piers stop the hull and throw it back */
 const ox=c.x,oz=c.z,oh=c.h-yaw*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;let hard=false;
 if(boatDry(g,c)){const s=Math.hypot(c.vx,c.vz);c.x=ox;c.z=oz;if(boatDry(g,c))c.h=oh;
  /* push off along whichever axis is free */
  const tx={...c,x:ox+c.vx*dt},tz={...c,z:oz+c.vz*dt};if(!boatDry(g,tx)){c.x=tx.x;c.vz*=-0.35;}else if(!boatDry(g,tz)){c.z=tz.z;c.vx*=-0.35;}else{c.vx*=-0.4;c.vz*=-0.4;}
  if(s>3.5){hard=true;sfx('crash');shake(Math.min(0.4,s*0.03));rumble(0.6,0.6,180);}}
 /* other boats: shove apart */
 for(const t of g.traffic){if(!t.bay)continue;const dx=c.x-t.x,dz=c.z-t.z,d=Math.hypot(dx,dz);if(d>1.6||d<1e-4)continue;const nx=dx/d,nz=dz/d,push=1.6-d;
  const tc={...c,x:c.x+nx*push,z:c.z+nz*push};if(!boatDry(g,tc)){c.x=tc.x;c.z=tc.z;}const vn=c.vx*nx+c.vz*nz;if(vn<0){c.vx-=1.5*vn*nx;c.vz-=1.5*vn*nz;if(-vn>3.5){hard=true;sfx('crash');shake(0.25);}}}
 /* the wake and the spray */
 const v=Math.hypot(c.vx,c.vz);g.wakeT=(g.wakeT||0)+dt;if(v>1.2&&g.wakeT>0.06){g.wakeT=0;g.wake.push({x:c.x-fx*1.15,z:c.z-fz*1.15,h:c.h,t:0,v});if(g.wake.length>70)g.wake.shift();}
 for(const w of g.wake)w.t+=dt;while(g.wake.length&&g.wake[0].t>2.6)g.wake.shift();
 if((turbo||c.slip>2.5)&&Math.random()<dt*30)g.parts.push({t:'c',x:c.x+fx*0.9+rnd(-0.3,0.3),y:0.35,z:c.z+fz*0.9+rnd(-0.3,0.3),vx:rx*rnd(-2,2),vy:rnd(0.8,1.8),vz:rz*rnd(-2,2),s:0.07,c:[0.85,0.93,1],life:0.5});
 g.turbo=turbo;const p=g.player;if(p){p.x=c.x;p.z=c.z;p.vx=c.vx;p.vz=c.vz;p.a=c.h;}return hard;}
function boatTick(dt){const g=G,c=g.pcar;if(!c)return;g.cruiseT=(g.cruiseT||0)+dt;boatTraffic(g,dt);
 if(g.arrived){c.vx*=Math.exp(-dt*3);c.vz*=Math.exp(-dt*3);c.x+=c.vx*dt;c.z+=c.vz*dt;c.v=Math.hypot(c.vx,c.vz);engineRev(c.v,false);return;}
 const inp=carInput(c);boatStep(g,c,inp,dt);engineRev(Math.abs(c.v)*1.2,g.turbo);carSqueal(0);
 if(Math.hypot(c.x-g.dest.x,c.z-g.dest.z)<2.6)cruiseArrive();}
/* drawHubDyn for a boat trip */
function drawBay(B,g){const c=g.pcar,bob=Math.sin(g.T*2.1)*0.03;
 for(const w of g.wake){const k=w.t/2.6,a=Math.max(0,1-k);if(a<=0.05)continue;const s=0.25+k*1.4,col=[0.3+0.5*a,0.45+0.42*a,0.75+0.22*a];
  /* two foam lines that spread apart and fade into the water */
  const rx=Math.cos(w.h)*s*0.5,rz=-Math.sin(w.h)*s*0.5;for(const sd of [-1,1])B.box(TRS(w.x+rx*sd,0.03,w.z+rz*sd,w.h,0.06+0.05*a,0.004,0.32),col);if(a>0.6)B.box(TRS(w.x,0.03,w.z,w.h,0.22*a,0.004,0.3),col);}
 drawRiva(B,c.x,c.z,c.h-Math.PI/2,[0.98,0.97,0.93]);if(g.player)drawDriver(g,c.x,c.z,c.h-Math.PI/2);
 for(const t of g.traffic)if(t.bay&&inView(t.x,0.4,t.z,2.6))drawRiva(B,t.x,t.z,t.h-Math.PI/2,t.col);
 for(const b of g.buoys||[]){if(!inView(b.x,0.4,b.z,1.5))continue;const y=Math.sin(g.T*2+b.x)*0.04;B.box(TRS(b.x,0.18+y,b.z,0,0.22,0.36,0.22),b.col);B.box(TRS(b.x,0.45+y,b.z,0,0.08,0.18,0.08),[1,0.95,0.6],true);}
 const d=g.dest,y=2.9+Math.sin(g.T*4)*0.2;B.box(A.mul(A.mul(A.T(d.sx,y,d.sz),A.RY(g.T*2)),A.mul(A.RX(0.785),A.S(0.45,0.45,0.45))),GOLD,true);
 for(let i=0;i<10;i++){const a=g.T*1.5+i*0.628;B.box(TRS(d.x+Math.sin(a)*1.6,0.05+bob,d.z+Math.cos(a)*1.6,-a,0.35,0.01,0.12),[1,0.85,0.3],true);}}
