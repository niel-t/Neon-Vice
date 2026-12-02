'use strict';
/* ================= METRO-DADE: POLICE HEAT AND CHASES (N4) =================
   Loud work gets noticed. After every job your police heat (0 to 5 stars) goes up when it was loud (15 shots or more, or an alarm),
   up again when it was a bloodbath (45 shots or 12 bodies), and down a star after a quiet one (under 5 shots). It also cools by one
   whenever you pay off Metro-Dade from the Empire screen (that takes it to zero).
   With two stars or more, the next time you are at the wheel (Ocean Drive, or the drive to a job) police cruisers come for you:
   one per star up to four, lights and sirens, faster the hotter you are. They ram you and try to box you in.
     BUSTED: a cruiser right on you while you are stopped for 2.5 s. You pay $1,000 a star plus 5% of your wallet, heat goes to 0.
     LOST THEM: keep every cruiser 28 m away for 7 s. Heat drops two stars.
     Pulling up at the place with them behind you drops it one star (they lose you in the crowd) and the chase ends.
   Loaded before the inline script; game globals are used at call time. */
const COP_LOST_D=28,COP_LOST_T=7,COP_BUST_D=2.4,COP_BUST_T=2.5,COP_FINE=1000,COP_FINE_PCT=0.05;
const copStars=p=>{p=p||myProg();return Math.max(0,Math.min(5,p.cops|0));};
/* payout: how loud was it */
function copHeat(p,g){p=p||myProg();if(!g)return copStars(p);const shots=g.shots|0,kills=g.kills|0;let s=copStars(p);
 if(shots>=15||g.alarm)s++;if(shots>=45||kills>=12)s++;if(shots<5&&!g.alarm)s--;p.cops=Math.max(0,Math.min(5,s));return p.cops;}
/* where a chase can happen: at the wheel of a car on Ocean Drive or a drive to a job */
const copRoad=g=>!!(g&&g.def&&g.pcar&&!g.def.boat&&(g.def.hub==='drive'&&!g.parked||g.def.hub==='cruise')&&!g.arrived&&!g.seq&&!g.cine);
/* a free cell 18-30 m from the car, with room round it, for a cruiser to come from */
function copSpawnAt(g,k){const c=g.pcar,W=g.W,cand=[];for(let z=2;z<g.H-2;z+=1)for(let x=2;x<W-2;x+=1){const d=Math.hypot(x+0.5-c.x,z+0.5-c.z);if(d<18||d>30)continue;
  let ok=true;for(let dz=-1;dz<=1&&ok;dz++)for(let dx=-1;dx<=1;dx++){const i=(z+dz)*W+x+dx;if(g.solid[i]||g.furn[i]){ok=false;break;}}if(ok)cand.push([x+0.5,z+0.5]);}
 if(!cand.length)return null;return cand[(k*7919+Math.floor((g.T||0)*13))%cand.length];}
function copStart(g){const n=Math.min(4,copStars());g.cops={list:[],bust:0,lost:0,sir:0,t:0,n};for(let k=0;k<n;k++){const s=copSpawnAt(g,k);if(!s)break;
  g.cops.list.push({x:s[0],z:s[1],h:Math.atan2(g.pcar.x-s[0],g.pcar.z-s[1]),v:0,stuck:0,lx:s[0],lz:s[1]});}
 banner('METRO-DADE','★'.repeat(copStars())+' · Lose them, or they box you in');sfx('alert');}
function copEnd(g,why){const p=myProg();if(!g.cops)return;g.cops=null;
 if(why==='bust'){const s=copStars(p),fine=Math.min(Math.max(0,p.wallet|0),COP_FINE*s+Math.floor(Math.max(0,p.wallet|0)*COP_FINE_PCT));p.wallet-=fine;p.cops=0;p.busted=(p.busted|0)+1;saveProg();
  banner('BUSTED','Fine and a word with the captain: -$'+fmt(fine)+' · heat cleared');sfx('cash');shake(0.3);}
 else if(why==='lost'){p.cops=Math.max(0,copStars(p)-2);saveProg();banner('LOST THEM',p.cops?'Heat '+'★'.repeat(p.cops):'Metro-Dade has nothing on you');sfx('pick');}
 else if(why==='arrive'){p.cops=Math.max(0,copStars(p)-1);saveProg();}}
/* updateDrive / cruiseTick */
function copTick(dt){const g=G;if(!g)return;if(!copRoad(g)){if(g.cops&&g.arrived)copEnd(g,'arrive');return;}
 if(!g.cops){if(copStars()<2||g.copDone)return;g.copWait=(g.copWait||0)+dt;if(g.copWait<4)return;g.copDone=1;copStart(g);if(!g.cops||!g.cops.list.length){g.cops=null;}return;}
 const C=g.cops,c=g.pcar,sp=11+copStars()*1.1;C.t+=dt;let near=1e9;
 for(const q of C.list){const lead=0.45,tx=c.x+c.vx*lead,tz=c.z+c.vz*lead,des=Math.atan2(tx-q.x,tz-q.z),df=angDiff(q.h,des),d=Math.hypot(c.x-q.x,c.z-q.z);near=Math.min(near,d);
  q.h+=clamp(df,-2.6*dt,2.6*dt);const want=d<3?Math.max(2,Math.hypot(c.vx,c.vz)):sp*(Math.abs(df)>1.2?0.55:1);q.v+=(want-q.v)*(1-Math.exp(-dt*1.8));
  const ox=q.x,oz=q.z;q.x+=Math.sin(q.h)*q.v*dt;q.z+=Math.cos(q.h)*q.v*dt;const hit={x:q.x,z:q.z,r:0.6};collideGrid(hit);if(Math.hypot(hit.x-q.x,hit.z-q.z)>1e-3){q.x=hit.x;q.z=hit.z;q.v*=0.7;}
  /* stuck on a building: come round again from somewhere else */
  q.stuck=Math.hypot(q.x-ox,q.z-oz)<q.v*dt*0.3&&q.v>1?q.stuck+dt:Math.max(0,q.stuck-dt);if(q.stuck>1.5&&d>12){const s=copSpawnAt(g,Math.floor(C.t*10));if(s){q.x=s[0];q.z=s[1];q.v=0;q.h=Math.atan2(c.x-q.x,c.z-q.z);}q.stuck=0;}
  /* rams */
  if(d<1.5&&d>1e-4){const nx=(c.x-q.x)/d,nz=(c.z-q.z)/d,push=(1.5-d)/2,rel=(q.v*Math.sin(q.h)-c.vx)*nx+(q.v*Math.cos(q.h)-c.vz)*nz;
   const cc={x:c.x+nx*push,z:c.z+nz*push,r:c.r};collideGrid(cc);c.x=cc.x;c.z=cc.z;q.x-=nx*push;q.z-=nz*push;
   if(rel>0){c.vx+=nx*rel*0.6;c.vz+=nz*rel*0.6;q.v*=0.5;if(rel>4){sfx('crash');shake(Math.min(0.4,rel*0.04));rumble(0.6,0.6,160);}}}}
 /* other cruisers keep apart */
 for(let i=0;i<C.list.length;i++)for(let j=i+1;j<C.list.length;j++){const a=C.list[i],b=C.list[j],d=Math.hypot(a.x-b.x,a.z-b.z);if(d<1.6&&d>1e-4){const nx=(a.x-b.x)/d,nz=(a.z-b.z)/d,s=(1.6-d)/2;a.x+=nx*s;a.z+=nz*s;b.x-=nx*s;b.z-=nz*s;}}
 const slow=Math.hypot(c.vx,c.vz)<1.8;C.bust=near<COP_BUST_D&&slow?C.bust+dt:Math.max(0,C.bust-dt*2);C.lost=near>COP_LOST_D?C.lost+dt:0;C.near=near;
 if(C.bust>=COP_BUST_T){copEnd(g,'bust');return;}if(C.lost>=COP_LOST_T){copEnd(g,'lost');return;}
 copSiren(g,dt,near);}
function copSiren(g,dt,near){const C=g.cops;C.sir-=dt;if(C.sir>0)return;C.sir=0.5;C.hi=!C.hi;try{if(!AC||AC.state!=='running'||!SET.sound||typeof tone!=='function')return;
  const v=0.06*Math.max(0.15,Math.min(1,10/Math.max(1,near))),t=AC.currentTime;tone(t,0.48,'sawtooth',C.hi?960:720,C.hi?960:720,v,sfxG,0.02);}catch(e){}}
/* drawHubDyn: the cruisers, light bars flashing */
function drawCops(B,g){const C=g.cops;if(!C)return;const fl=Math.floor((g.T||0)*8)%2;
 for(const q of C.list){if(typeof inView==='function'&&!inView(q.x,0.6,q.z,2.6))continue;const a=q.h-Math.PI/2;drawCarShape(B,q.x,q.z,1,a,'sedan',{col:[0.94,0.94,0.96],drv:3});
  const rx=Math.cos(q.h)*0.28,rz=-Math.sin(q.h)*0.28;B.box(TRS(q.x+rx,1.02,q.z+rz,q.h,0.24,0.08,0.14),fl?[1,0.1,0.15]:[0.35,0.05,0.08],!!fl);B.box(TRS(q.x-rx,1.02,q.z-rz,q.h,0.24,0.08,0.14),fl?[0.1,0.2,0.4]:[0.15,0.35,1],!fl);}}
/* drawHubHUD: the stars, and how the chase is going */
function copHUD(c,g,u){const s=copStars();if(!s&&!g.cops)return;if(!copRoad(g)&&!g.cops)return;const y=(touchMode?60:30)*u,x=vw-16*u;c.font=VTF(20*u);
 txt(c,'METRO-DADE '+'★'.repeat(s)+'☆'.repeat(5-s),x,y,g.cops&&Math.floor((g.T||0)*4)%2?'#ff5a6a':'#8ab4ff','right',20*u);
 const C=g.cops;if(!C)return;c.font=VTF(16*u);
 if(C.bust>0.2)txt(c,'PULL AWAY OR GET BUSTED',x,y+18*u,'#ff3b4a','right',16*u);else if(C.lost>0.2)txt(c,'LOSING THEM '+Math.ceil(COP_LOST_T-C.lost)+'s',x,y+18*u,'#7dff9a','right',16*u);
 else txt(c,'LOSE THEM · '+Math.round((C.near||0)*10)+' M BEHIND',x,y+18*u,'#fff','right',16*u);}
