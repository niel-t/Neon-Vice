'use strict';
/* ================= PROLOGUE AND GRADUAL UNLOCKS (C8) =================
   A new operator's first PLAY opens with the night that sent them to Miami, as a short playable floor, before McWey's first meeting:
     the Don        FEDERAL HILL, 1985    his capo wore a wire; the men he sold out come to the social club for Sal tonight
     the Consigliere PASSYUNK AVENUE, 1984 the peace meeting at the diner was an ambush; the Don is dead in the booth
     the Money Man  GLASS & PRYCE, 1985   Morty Glass knows Jules found the second set of books; his men are in the office
   Clear it and get to the car: a card says how long ago that was, and the drive to McWey Tower starts. It is offered once per operator
   (walking away from it counts), and saves that already met McWey never see it.
   The car menu then opens up as you go instead of all at once: the Velvet Palms after the first floor, the Galleria and the Dade
   Exchange after the second, Casino La Perla after the fourth. A place that just opened pulses once in the menu.
   Loaded before the game core; game globals are used at call time. */
const PRO_MAP=["########################",
 "#....#.......B.B.B.....#",
 "#.P..D..g..............#",
 "#....#..T...T...T..b...#",
 "######..............k..#",
 "#....D..T...T...T......#",
 "#..1.#.........g.......#",
 "#....#######D######D####",
 "#......................#",
 "#..g..........C........#",
 "########################"];
const PRO={don:{name:'FEDERAL HILL · 1985',brief:'Your capo wore a wire. The Feds come at dawn, but the men he sold out are coming to the social club tonight. Get out the back to the car.',later:'ONE YEAR LATER',wall:5,floor:4},
 consigliere:{name:'PASSYUNK AVENUE · 1984',brief:'The peace meeting was an ambush. The Don is dead in the booth and they are still shooting. Put them down and get to the car.',later:'TWO YEARS LATER',wall:12,floor:14},
 money:{name:'GLASS & PRYCE · 1985',brief:'Morty Glass knows you found his second set of books. His men are in the office. Grab a gun, get the books out, get to the car.',later:'ONE YEAR LATER',wall:42,floor:41}};
const proOp=()=>typeof CHARS==='object'&&CHARS[selIdx]?CHARS[selIdx].id:'don';
function proDef(op){const o=PRO[op]||PRO.don;return {name:o.name,wall:o.wall,floor:o.floor,sofa:0x6a3a2a,map:PRO_MAP,prologue:op};}
if(typeof MISSIONS==='object')MISSIONS.prologue={kind:'prologue',name:PRO.don.name,base:0,venue:proDef('don'),stages:['legacy'],start:'legacy',
 unlock:{flag:'pro_never'},rewards:[],rev:1,twist:'pro',brief:PRO.don.brief};
/* due: this operator has never met McWey, never cleared a floor and never been offered the prologue */
function proDue(p){p=p||myProg();const s=p.seen||{};return !s.loan&&!s.prologue&&!(JOBS.top>0)&&!p.run;}
/* PLAY: start it (instead of the drive to McWey) */
function proStart(){const p=myProg(),op=proOp(),o=PRO[op]||PRO.don;p.seen=p.seen&&typeof p.seen==='object'?p.seen:{};p.seen.prologue=1;saveProg();
 const m=MISSIONS.prologue;m.name=o.name;m.brief=o.brief;m.venue=proDef(op);fadeTo(()=>{startMission('prologue');});return true;}
/* results: on to Miami */
function proAfter(){if(MISSION!=='prologue')return false;const o=PRO[proOp()]||PRO.don;if(typeof travel==='function')travel(goDrive,'MIAMI · 1986',o.later);else fadeTo(goDrive);return true;}
/* the car menu opens up as you go */
const PRO_UNLOCKS=[{id:'bCarClub',top:1},{id:'bCarDealer',top:2},{id:'bCarStocks',top:2},{id:'bCarCasino',top:4}];
const proLocked=id=>{const u=PRO_UNLOCKS.find(q=>q.id===id);return !!u&&(JOBS.top|0)<u.top;};
function proGate(){const p=myProg(),top=JOBS.top|0,seen=p.unl&&typeof p.unl==='object'?p.unl:(p.unl={});let fresh=false;
 for(const u of PRO_UNLOCKS){const b=document.getElementById(u.id);if(!b)continue;if(top<u.top){b.style.display='none';continue;}if(u.id==='bCarStocks')b.style.display='';
  if(!seen[u.id]){seen[u.id]=1;fresh=true;/* old saves that are already past it get it quietly */if(top>u.top+1)continue;b.classList.add('sxPing');setTimeout(()=>b.classList.remove('sxPing'),6000);}}
 if(fresh)saveProg();}
