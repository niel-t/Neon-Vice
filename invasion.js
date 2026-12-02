'use strict';
/* ================= HOME INVASIONS (N8) =================
   Make enough noise in this town and somebody comes looking for you at home. After a campaign floor (from the fourth job on, never
   two within four jobs of each other) there is a one in five chance that a crew breaks in while you are out. The next time you head
   home you walk in on them: your own place, same walls, doors and windows, with the furniture knocked about and four to eight of them
   inside. Clear them out and the cash they were carrying is yours (no cut for McWey; it is your house).
   Walk away from it (die and quit, or leave) and they clean you out on the way: 10% of your wallet, at most $5,000.
   The fight is mission inv_home (kind 'invasion', twist 'inv'): its map is built from the home hub's map (invDef), with the hub's
   NPCs and triggers taken out. invFurnish then moves your own things in, exactly as the hub shows them (homeBuild: furniture,
   upgrades, home-life pieces, paint, lights; the mansion and the realty homes too); nobody from the household is there. Every piece
   that blocks you at home blocks you here too, as cover that stops bullets (furn INV_FURN, drawn by invDraw rather than the grid).
   The guards are placed by invSetup, on free floor you can reach, away from where you come in. Loaded before the inline script; game globals are used at call time. */
const INV_CHANCE=0.2,INV_GAP=4,INV_FROM=3,INV_LOSS=0.1,INV_LOSS_MAX=5000;
const INV_KINDS=['pistol','bat','smg','knife','shotgun','pistol','m16','bat'];
/* the fight map: the home's own map as a combat floor */
function invDef(h){const d=typeof HUBS==='object'&&HUBS['home'+h];if(!d||!Array.isArray(d.map)||!d.map.some(r=>r.includes('P')))return null;
 const legend={};for(const k in d.legend||{}){const v={...d.legend[k]};delete v.npc;delete v.trig;delete v.lamp;legend[k]=v;}
 const def={...d,name:'HOME INVASION · '+d.name,legend,map:d.map.slice(),noCar:true,exit:'Your place is yours again',home:h};delete def.hub;delete def.track;return def;}
if(typeof MISSIONS==='object')MISSIONS.inv_home={kind:'invasion',name:'HOME INVASION',base:0,venue:invDef(0),stages:['legacy'],start:'legacy',
 unlock:{flag:'inv_never'},rewards:[],rev:1,twist:'inv',brief:'Somebody kicked your door in while you were out. They are still inside. Take your place back.'};
const invSave=p=>{p=p||myProg();const v=p.inv;return v&&typeof v==='object'&&Number.isInteger(v.h)?v:null;};
/* payout of a campaign floor: maybe a crew breaks in while you are out */
function invRoll(p,r){p=p||myProg();if(invSave(p))return false;const a=arm(),jobs=a.jobs|0;if((JOBS.top|0)<INV_FROM)return false;
 if(Number.isFinite(p.invLast)&&jobs-p.invLast<INV_GAP)return false;const h=p.home|0;if(!invDef(h))return false;
 if((r==null?Math.random():r)>=INV_CHANCE)return false;p.inv={h,lvl:Math.max(0,Math.min(CAMPAIGN_LEN-1,levelIdx|0)),tried:0};p.invLast=jobs;return true;}
/* goHome: walk in on them; or, if you walked away from the fight, they took their cut */
function invHome(){const p=myProg(),v=invSave(p);if(!v)return false;
 if(v.tried){const loss=Math.min(INV_LOSS_MAX,Math.floor(Math.max(0,p.wallet|0)*INV_LOSS));p.wallet=Math.max(0,(p.wallet|0)-loss);p.inv=null;saveProg();
  setTimeout(()=>banner('THEY CLEANED YOU OUT',loss?'-$'+fmt(loss)+' gone from the stash · the door is fixed now':'Nothing worth taking · the door is fixed now'),600);return false;}
 if(v.h!==(p.home|0)){v.h=p.home|0;}const def=invDef(v.h);if(!def){p.inv=null;saveProg();return false;}
 v.tried=1;saveProg();MISSIONS.inv_home.venue=def;MISSIONS.inv_home.base=v.lvl;sfx('alert');startMission('inv_home');return true;}
/* your own place, furnished: the home's own setup runs on the fight map, then the people go and the furniture turns into cover.
   Called from invSetup inside loadLevel, before its static build, so the grid draws floor under the furniture, not walls. */
const INV_FURN=61;
function invFurnish(g){const h=g.def&&g.def.home;if(!Number.isInteger(h)||typeof homeBuild!=='function')return false;const t=g.def.homeT!==undefined?g.def.homeT:h;
 const W=g.W,s0=g.solid.slice(),keep={car:g.car,trigs:g.trigs.slice(),npcs:g.npcs.slice(),obj:g.obj,track:g.track},pl=g.player,pi=pl?Math.floor(pl.z)*W+Math.floor(pl.x):-1,px=pl&&pl.x,pz=pl&&pl.z;
 homeBuild(g,t);
 /* nobody home: no girls, guards, pets or staff; no car out front, no way-out trigger, the fight keeps its own objective */
 g.npcs=keep.npcs;g.trigs=keep.trigs;g.car=keep.car;g.obj=keep.obj;g.track=keep.track;g.pets=[];g.dancer=null;g.hcar=null;g.solids=null;
 if(pl){pl.x=px;pl.z=pz;}
 for(let i=0;i<g.solid.length;i++)if(g.solid[i]&&!s0[i]){g.solid[i]=0;const x=i%W,z=i/W|0;if(i!==pi&&!g.furn[i]&&g.rows[z][x]!=='D')g.furn[i]=INV_FURN;}
 g.invHome=true;g.wst=null;return true;}
/* buildDynamic: the furniture, as at home (the mansion and the realty homes keep their fixed batch, like the hub) */
function invDraw(B,g){if(!g.invHome||!g.slots)return;const FX=hubFixStart(g);
 if(g.home===3)drawMansion(B,g,FX);else if(g.rhome){drawRHome(B,g,FX);drawHomeX(B,g);drawLocker(B,g);}else{hlFinWrap(B,g,HB=>{drawHomeDecor(HB,g);drawHome(HB,g);});drawHomeX(B,g);drawLocker(B,g);}
 hubFixEnd(g,FX);}
/* applyTwist: the crew, spread over the floor you can reach, away from the door you come in by */
function invSetup(g){const p=g.player;if(!p)return;invFurnish(g);const W=g.W,H=g.H,dist=new Int16Array(W*H).fill(-1),s=(p.z|0)*W+(p.x|0),q=[s];dist[s]=0;
 for(let k=0;k<q.length;k++){const c=q[k],x=c%W,z=c/W|0;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz;if(nx<1||nz<1||nx>=W-1||nz>=H-1)continue;const n=nz*W+nx;
  if(dist[n]>=0||g.solid[n]||g.furn[n])continue;dist[n]=dist[c]+1;q.push(n);}}
 const n=Math.min(8,4+Math.floor((JOBS.top|0)/3)),cand=q.filter(c=>dist[c]>=6).map(c=>({x:c%W+0.5,z:(c/W|0)+0.5,o:hsh(c%W,c/W|0,91)}));cand.sort((a,b)=>a.o-b.o);
 const pick=[];for(const c of cand){if(pick.length>=n)break;if(pick.every(o=>Math.hypot(o.x-c.x,o.z-c.z)>=3))pick.push(c);}
 for(const c of cand){if(pick.length>=n)break;if(!pick.includes(c)&&pick.every(o=>Math.hypot(o.x-c.x,o.z-c.z)>=1.5))pick.push(c);}
 pick.forEach((c,k)=>{const e=makeEnemy(g,g.def,levelIdx,INV_KINDS[k%INV_KINDS.length],false,c.x,c.z);e.inv=1;});
 g.inv={n:pick.length};}
/* updateTwist: once they are all down the fight is over where you stand (no car to walk back to: you are home) */
function invTick(){const g=G;if(!g.inv||!g.cleared||g.done)return;g.car.x=g.player.x;g.car.z=g.player.z;}
/* payout of the fight */
function invDone(p){p=p||myProg();p.inv=null;p.invWon=(p.invWon|0)+1;}
