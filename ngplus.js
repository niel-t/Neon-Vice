'use strict';
/* ================= NEW GAME+ (N3) =================
   Once the last floor of Act 5 is done, the floor select gets an NG+ switch (per character, saved in p.ngp; the highest tier
   unlocked is p.ngpMax). Replay the campaign with everything you own, against a sharper city. Each tier (up to 3):
   - every guard's gun is the 1986 upgrade (Colt .45, MAC-10, Mini-14, SPAS-12) and guards react 12% faster per tier
   - two more guards per tier on every floor and stage, placed away from where you come in, and one more special per tier
   - the floor pays 50% more per tier
   Finishing Act 5 on your highest tier unlocks the next one. KINGPIN, the Empire endgame, lives in empire.js (the Commission).
   Loaded before the inline script; game globals are used at call time. */
const NGP_MAX=3,NGP_PAY=0.5,NGP_REACT=0.12;
const ngpOpen=()=>typeof missionDone==='function'&&missionDone('c16');
const ngpTop=p=>Math.max(1,Math.min(NGP_MAX,(p||myProg()).ngpMax|0||1));
function ngpTier(p){p=p||myProg();if(!p||!ngpOpen())return 0;return Math.max(0,Math.min(ngpTop(p),p.ngp|0));}
const ngpMult=t=>1+NGP_PAY*t;
function ngpCycle(){const p=myProg();if(!ngpOpen())return;p.ngp=(ngpTier(p)+1)%(ngpTop(p)+1);saveProg();}
function ngpBtn(){if(!ngpOpen())return '';const t=ngpTier();return `<button data-ngp="1" class="${t?'on':''}" title="New Game+: sharper guards, better guns, more pay">NG+ ${t?'★'.repeat(t):'OFF'}</button>`;}
function ngpDesc(){const t=ngpTier();return t?' · NEW GAME+ '+'★'.repeat(t)+': +'+2*t+' GUARDS, BETTER GUNS, x'+ngpMult(t)+' $':'';}
/* loadLevel: after the kinds and the arsenal */
function applyNgp(g,i){g.ngp=0;if(!g.player||g.def.hub||typeof MISSION!=='string'||!missionIsCampaign(MISSION))return;const t=ngpTier();if(!t)return;g.ngp=t;const p=g.player,W=g.W;
 const cells=[];for(let z=1;z<g.H-1;z++)for(let x=1;x<W-1;x++){const ok=(a,b)=>!g.solid[b*W+a]&&!g.furn[b*W+a]&&!isOut(g,a,b);if(!ok(x,z)||!ok(x+1,z)||!ok(x-1,z)||!ok(x,z+1)||!ok(x,z-1))continue;
  const cx=x+0.5,cz=z+0.5;if(Math.hypot(cx-p.x,cz-p.z)<10||g.enemies.some(e=>Math.hypot(e.x-cx,e.z-cz)<2.5))continue;cells.push([cx,cz]);}
 const R=srng(0x96f+i*977+g.enemies.length*13),pool=i<8?['pistol','smg','shotgun','bat']:['m16','smg','shotgun','mini14','mac10'],made=[];
 for(let k=0;k<2*t&&cells.length;k++){const [x,z]=cells.splice(R()*cells.length|0,1)[0];const e=makeEnemy(g,g.def,i,pool[k%pool.length],false,x,z);e.ngpNew=1;made.push(e);
  for(let j=cells.length-1;j>=0;j--)if(Math.hypot(cells[j][0]-x,cells[j][1]-z)<4)cells.splice(j,1);}
 for(const e of g.enemies){if(e.boss)continue;e.rmul=(e.rmul||1)*(1-NGP_REACT*t);if(!e.weapon||e.kind)continue;for(const [from,to] of ARSENAL)if(e.weapon.type===from){e.weapon={type:to,ammo:e.weapon.ammo};break;}}
 for(let k=0;k<t&&k<made.length;k++){const e=made[k];if(e.weapon&&!WD[e.weapon.type].melee)setKind(e,k%2?'nade':'shield');}
 if(typeof buildRadar==='function')buildRadar(g);
 if(!g.stageManaged)setTimeout(()=>{if(G===g&&state==='play')banner('NEW GAME+ '+'★'.repeat(t),'Sharper guards, better guns · this floor pays x'+ngpMult(t));},2400);}
/* finishLevel: the NG+ pay, once */
function ngpPay(g){if(!g||!g.ngp||g.ngpPaid)return;g.ngpPaid=1;g.score=Math.round(g.score*ngpMult(g.ngp));}
/* payout of the last floor: finishing it on your highest tier opens the next */
function ngpFinish(p){if(MISSION!=='c16'||!G||!G.ngp)return;p.ngpRuns=(p.ngpRuns|0)+1;const top=ngpTop(p);if(G.ngp>=top&&top<NGP_MAX){p.ngpMax=top+1;if(typeof empNote==='function')empNote('NEW GAME+ '+'★'.repeat(top+1)+' OPEN','Pick it on the floor select. The city remembers you.');}}
