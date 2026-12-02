'use strict';
/* ================= HOME INVASIONS (N8) =================
   Make enough noise in this town and somebody comes looking for you at home. After a campaign floor (from the fourth job on, never
   two within four jobs of each other) there is a one in five chance that a crew breaks in while you are out. The next time you head
   home you walk in on them: your own place, same walls, doors and windows, with the furniture knocked about and four to eight of them
   inside. Clear them out and the cash they were carrying is yours (no cut for McWey; it is your house).
   Walk away from it (die and quit, or leave) and they clean you out on the way: 10% of your wallet, at most $5,000.
   The fight is mission inv_home (kind 'invasion', twist 'inv'): its map is built from the home hub's map (invDef), with the hub's
   NPCs and triggers taken out and a few furniture slots turned into tables and counters for cover. The guards are placed by invSetup,
   on free floor you can reach, away from where you come in. Loaded before the inline script; game globals are used at call time. */
const INV_CHANCE=0.2,INV_GAP=4,INV_FROM=3,INV_LOSS=0.1,INV_LOSS_MAX=5000;
const INV_KINDS=['pistol','bat','smg','knife','shotgun','pistol','m16','bat'];
/* the fight map: the home's own map as a combat floor */
function invDef(h){const d=typeof HUBS==='object'&&HUBS['home'+h];if(!d||!Array.isArray(d.map)||!d.map.some(r=>r.includes('P')))return null;
 const legend={};for(const k in d.legend||{}){const v={...d.legend[k]};delete v.npc;delete v.trig;delete v.lamp;legend[k]=v;}
 const slot=c=>{const v=legend[c];return !!v&&Object.keys(v).every(k=>k==='f');};
 const swap={q:'T',j:'T',o:'T',l:'K'};const map=d.map.map(r=>r.replace(/[qjol]/g,c=>slot(c)&&!legend[swap[c]]?swap[c]:c));
 const def={...d,name:'HOME INVASION · '+d.name,legend,map,noCar:true,exit:'Your place is yours again',home:h};delete def.hub;delete def.track;return def;}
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
/* applyTwist: the crew, spread over the floor you can reach, away from the door you come in by */
function invSetup(g){const p=g.player;if(!p)return;const W=g.W,H=g.H,dist=new Int16Array(W*H).fill(-1),s=(p.z|0)*W+(p.x|0),q=[s];dist[s]=0;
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
