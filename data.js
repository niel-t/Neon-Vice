'use strict';
/* Split out of index.html's inline script (C10): game data (characters, weapons on the shelf, difficulty, perks, challenges) and the run state.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
if(!gl)throw new Error('no webgl');/* no WebGL: stop here too, so the page shows the one clear error instead of a chain of missing names */
/* ================= DATA ================= */
const GOLD=hex(0xf2c14e),DARK=hex(0x15121a),BLOODC=hex(0x8a0a10),EMBER=hex(0xff7a2a),CIGAR=hex(0x5a3416);
const GUN=hex(0x2a2a30),GUNL=hex(0x45454e),SILV=hex(0xc3c7cf),WOOD=hex(0x6b4426),WOODL=hex(0xc9a06a),STEEL=hex(0xdfe3ea);
const LOOKS={
 consigliere:{body:'big',bw:1.06,bd:1.04,skin:hex(0xd8a27c),jacket:hex(0xb7a3e3),shirt:hex(0xffffff),shirtTile:15,pants:hex(0xa896d8),shoes:hex(0x2a2430),pin:true,watch:true},
 money:{body:'slim',bh:1.04,skin:hex(0xefcaa8),jacket:hex(0xf1efe8),shirt:hex(0xffffff),pants:hex(0xe9e6de),shoes:hex(0xcfc7b6),glasses:hex(0x2e2724),watch:true},
 don:{body:'stocky',bw:1.05,bd:1.08,skin:hex(0xdcab84),jacket:hex(0xf4f1ec),shirt:hex(0x7b2fc0),pants:hex(0xefebe4),shoes:hex(0x5a3a22),hair:hex(0x3a2416),beard:hex(0x3a2416),glasses:hex(0x1c1a1a),chain:true,cigar:true,watch:true},
};
const CHARS=[
 {id:'consigliere',name:'THE CONSIGLIERE',quote:'"I give advice. With these."',speed:4.0,stats:{SPEED:2,TOUGHNESS:5,FIREPOWER:2},start:'Gold knuckle dusters',perk:'<b>KNUCKLE DUSTERS</b> — gold dusters on both fists: punches kill outright, and a vest under the suit soaks up one bullet.',
  real:'Gus Ferrante',from:'South Philadelphia',bio:'Golden Gloves heavyweight, night-school lawyer, consigliere to a Philadelphia family. Something happened at a diner in \'84, and only Gus walked out. Ask around.'},
 {id:'money',name:'THE MONEY MAN',quote:'"Everybody has a price. I know all of them."',speed:4.5,stats:{SPEED:5,TOUGHNESS:1,FIREPOWER:2},start:'Fists + cash',perk:'<b>MAKE IT RAIN</b> — throw a stack of cash to lure guards away. Tracks every enemy on radar and through walls. +25% $.',
  real:'Jules Pryce',from:'Brickell, by way of Wharton',bio:'Wharton \'77. Kept the books for half of Brickell, until his partner disappeared and the Feds froze every dollar he had. People in this town know why.'},
 {id:'don',name:'THE DON',quote:'"This city answers to one family."',speed:4.2,stats:{SPEED:3,TOUGHNESS:2,FIREPOWER:5},start:'.357 Magnum',perk:'<b>THE BOSS</b> — brings his own .357 that goes through bodies. +50% ammo from pickups. Lightning-fast executions.',
  real:'Sal Benedetti',from:'Federal Hill, Providence',bio:'Third Don of the Benedetti family, until a wire in \'85 put the family away. He came south with his father\'s .357 and not much else. Miami has no one family. Yet.'},
];
const KILLPTS={dual:300,fists:500,bat:450,knife:450,machete:450,exec:800,door:600,throw:550,pistol:300,silenced:400,revolver:350,smg:250,m16:300,shotgun:300,double:300};
const NEON=[[1,0.25,0.7],[0.2,0.85,1],[0.65,0.3,1],[1,0.55,0.2]];
const TIPS=['A flash on a gun barrel = he is about to fire. Break line of sight.','Stand still for accurate shots. Running throws your aim off.','Silenced guns barely make a sound. Loud ones wake up the whole floor.','Swing a door into someone to knock them flat.','Downed enemies get back up. Hit them again to finish the job.','Masonry bar fronts stop most bullets; kitchen cabinets and car doors don\'t. Hide behind the engine.','Out of ammo? Attack again to throw the gun. It knocks people down.','Throw a knife and it kills.','Sprinting is fast but loud - guards hear your footsteps.','Hold F to look further ahead.'];
const parOf=i=>PAR[i]||60;const timeBonus=(t,i)=>Math.round(3750*clamp((2*parOf(i)-t)/(2*parOf(i)),0,1));
/* floor select + personal bests, saved in localStorage nb86jobs: {top:highest unlocked floor, sel:chosen start floor, best:{i:{g,t,s,c,ch,d}}} */
const JOBS=(()=>{const o=readSave('nb86jobs');if(!Number.isFinite(o.top)){o.top=0;delete o.mig;}o.top=clamp(Math.floor(o.top),0,CAMPAIGN_LEN-1);o.sel=Number.isFinite(o.sel)?clamp(Math.floor(o.sel),0,o.top):0;savedField('nb86jobs',o,'best',{},saveObject);for(const k of Object.keys(o.best))if(o.best[k]!=null&&!saveObject(o.best[k])){saveWarning('nb86jobs',new Error('Invalid floor record: '+k),true);delete o.best[k];}
 /* Act 4 came after the old ending: a save that already beat Kade Tower (floor index 10) opens the first Act 4 floor */
 if(o.top===10&&o.best[10])o.top=11;
 /* Act 5 came after the Act 4 ending: a save that already burned Vale's jet (floor index 13) opens the first Act 5 floor */
 if(o.top===13&&o.best[13])o.top=14;
 /* m: non-campaign mission records {id:{done,best:{'<rev>.<variant>':{g,t,s,c,ch,d}}}} (W14); unknown ids and fields are kept */
 savedField('nb86jobs',o,'m',{},saveObject);for(const k of Object.keys(o.m)){const e=o.m[k],bad=w=>saveWarning('nb86jobs',new Error('Invalid mission record: '+k+w),true);
  if(!saveObject(e)){bad('');o.m[k]={};continue;}if(e.best==null)continue;if(!saveObject(e.best)){bad('.best');e.best={};continue;}
  for(const v of Object.keys(e.best))if(!saveObject(e.best[v])){bad('.best.'+v);delete e.best[v];}}
 return o;})();
/* one-time: unlock floors already beaten in saves from before floor select existed */
function migJobs(){if(JOBS.mig||SAVE.blocked.has('nb86prog'))return;JOBS.mig=1;for(const k of Object.keys(PROG)){const q=PROG[k]||{};JOBS.top=Math.max(JOBS.top,q.lexDead?7:q.heli?6:q.suits2?5:q.boat?4:q.sharkDead?3:0);}JOBS.top=Math.min(JOBS.top,CAMPAIGN_LEN-1);saveJobs();}
function saveJobs(){return writeSave('nb86jobs',JOBS);}
const GRANK=g=>{const i=GRADES.findIndex(q=>q[0]===g);return i<0?99:i;};
function bestInto(b,r,nb){if(GRANK(r.g)<GRANK(b.g)){b.g=r.g;nb.push('GRADE');}if(r.t<b.t){b.t=r.t;nb.push('TIME');}if(r.s>b.s){b.s=r.s;b.ch=r.ch;b.d=r.d;nb.push('TAKE');}if(r.c>b.c){b.c=r.c;nb.push('COMBO');}}
function recordBest(i,r){migJobs();const b=JOBS.best[i],nb=[];if(!b){JOBS.best[i]=Object.assign({},r);nb.push('FIRST CLEAR');}else bestInto(b,r,nb);
 JOBS.top=Math.max(JOBS.top,Math.min(CAMPAIGN_LEN-1,i+1));saveJobs();return nb;}
/* W14 missions: condition context (flags are the current character's wflags) and non-campaign records, merged so other revs/variants and unknown fields survive */
function missionDone(id){const i=missionIdx(id);if(i>=0)return !!JOBS.best[i]||i<JOBS.top;const e=ownKey(JOBS.m,id)&&JOBS.m[id];return !!(e&&e.done);}
function missionCtx(){const p=myProg(),wf=p&&p.wflags||{};return {op:()=>CHARS[selIdx]&&CHARS[selIdx].id,done:missionDone,flag:f=>ownKey(wf,f)&&!!wf[f],has:id=>typeof hasCollect==='function'&&!!hasCollect(id)};}
function recordMission(id,v,r){const e=ownKey(JOBS.m,id)?JOBS.m[id]:(JOBS.m[id]={});if(!saveObject(e.best))e.best={};const k=missionRev(id)+'.'+v,nb=[];e.done=1;
 if(!e.best[k]){e.best[k]=Object.assign({},r);nb.push('FIRST CLEAR');}else bestInto(e.best[k],r,nb);saveJobs();return {nb,b:e.best[k]};}
function floorHTML(){migJobs();JOBS.sel=Math.min(JOBS.sel,JOBS.top);let h='<span>START AT</span>';for(const id of campaignIds()){const i=missionIdx(id);if(i>JOBS.top)break;const b=JOBS.best[i];h+=`<button data-fl="${i}" class="${JOBS.sel===i?'on':''}" title="${LEVELS[i].name}">${i<3?'1-'+(i+1):i<8?'2-'+(i-2):i<11?'3-'+(i-7):i<14?'4-'+(i-10):'5-'+(i-13)}${b?' '+b.g:''}${chStars(i)?' '+'\u2605'.repeat(chStars(i)):''}</button>`;}return h+ngpBtn();}
function floorDesc(){const i=JOBS.sel,b=JOBS.best[i];return BRIEF_FLOOR(i)+(b?' · BEST '+b.g+' · '+mmss(b.t)+' · $'+fmt(b.s)+' · x'+b.c:' · NOT CLEARED YET')+ngpDesc();}
/* per-floor challenges: 3 per floor, each pays CH_PAY once (saved in JOBS.ch[floor] as a bitmask) */
const CHX={
 time:s=>({n:'UNDER '+mmss(s),f:g=>g.time<=s}),
 untouched:()=>({n:'UNTOUCHED',f:g=>!g.taken}),
 noguns:()=>({n:'NO GUNS FIRED',f:g=>!g.shots}),
 combo:k=>({n:'COMBO x'+k,f:g=>g.maxCombo>=k}),
 execs:k=>({n:k+' EXECUTIONS',f:g=>g.execs>=k}),
 doors:k=>({n:k+' DOOR KILLS',f:g=>(g.kb.door||0)>=k}),
 slams:k=>({n:k+' SLAMS',f:g=>(g.slams||0)>=k}),
 glass:()=>({n:'NO BROKEN GLASS',f:g=>!g.glassBroken}),
 elev:()=>({n:'USE THE ELEVATOR',f:g=>stageSeen(g,'pent')&&!stageSeen(g,'stair')}),
 stairs:()=>({n:'TAKE THE STAIRS',f:g=>stageSeen(g,'stair')}),
 /* fourth challenges (bit 3 of JOBS.ch[i]): built on slams, lures, the getaway and the ON AIR light */
 getaway:()=>({n:'CLEAN GETAWAY',f:g=>!!g.getaway}),
 lures:k=>({n:k>1?k+' LURES':'LURE A GUARD',f:g=>(g.lures||0)>=k}),
 slamk:(kind,k,n)=>({n,f:g=>((g.slamK||{})[kind]||0)>=k}),
 quietAir:()=>({n:'NO SHOTS ON AIR',f:g=>!g.airShots}),
 vans:()=>({n:'ALL THREE VANS',f:g=>!!(g.vans&&g.vans.length&&g.vans.every(v=>v.st==='stopped'))}),
 pilot:()=>({n:'CATCH THE PILOT',f:g=>g.pilot&&g.pilot.caught===1}),
 accident:()=>({n:'A CLEAN ACCIDENT',f:g=>g.accident==='clean'}),
 ledger:()=>({n:'THE LEDGER UNSEEN',f:g=>typeof A5RUN!=='undefined'&&!!A5RUN.quiet}),
 gold:()=>({n:'ALL FORTY BARS',f:g=>g.a5gold==='back'}),
 mcwey:()=>({n:'McWEY UNHURT',f:g=>typeof A5RUN!=='undefined'&&!!A5RUN.held&&!A5RUN.mcHit})};
const CHALLENGES=[
 [CHX.time(45),CHX.noguns(),CHX.untouched(),CHX.lures(1)],
 [CHX.combo(6),CHX.doors(2),CHX.time(40),CHX.getaway()],
 [CHX.untouched(),CHX.elev(),CHX.stairs(),CHX.execs(2)],
 [CHX.combo(8),CHX.time(45),CHX.untouched(),CHX.slamk('water',2,'2 MEN OVERBOARD')],
 [CHX.slams(2),CHX.noguns(),CHX.time(50),CHX.lures(2)],
 [CHX.time(70),CHX.combo(8),CHX.execs(2),CHX.getaway()],
 [CHX.glass(),CHX.untouched(),CHX.time(50),CHX.quietAir()],
 [CHX.untouched(),CHX.time(45),CHX.combo(6),CHX.slamk('shark',1,'FEED THE SHARK')],
 [CHX.doors(2),CHX.time(55),CHX.combo(6),CHX.getaway()],
 [CHX.noguns(),CHX.time(60),CHX.untouched(),CHX.slams(1)],
 [CHX.untouched(),CHX.elev(),CHX.stairs(),CHX.slamk('edge',1,'KADE OFF THE EDGE')],
 /* Act 4: the vans, the pilot, the accident (act4 helpers below) */
 [CHX.vans(),CHX.time(150),CHX.combo(6),CHX.getaway()],
 [CHX.pilot(),CHX.noguns(),CHX.untouched(),CHX.lures(1)],
 [CHX.accident(),CHX.untouched(),CHX.time(170),CHX.combo(5)],
 /* Act 5: the ledger, the forty bars, McWey (act5.js) */
 [CHX.ledger(),CHX.time(160),CHX.combo(6),CHX.untouched()],
 [CHX.gold(),CHX.noguns(),CHX.combo(5),CHX.time(150)],
 [CHX.mcwey(),CHX.untouched(),CHX.time(200),CHX.combo(6)]];
const CH_PAY=2000;
const chDone=(i,k)=>!!(((JOBS.ch||{})[i]||0)&(1<<k));
function chStars(i){let n=0;for(let k=0;k<(CHALLENGES[i]||[]).length;k++)if(chDone(i,k))n++;return n;}
function chHTML(i){return (CHALLENGES[i]||[]).map((c,k)=>`<span style="color:${chDone(i,k)?'#7dff9a':'#c9a8e8'}">${chDone(i,k)?'\u2605':'\u2606'} ${c.n}</span>`).join('  ')+'  <span style="color:'+(stashDone(i)?'#7dff9a':'#c9a8e8')+'">'+(stashDone(i)?'\u25c6 STASH FOUND':'\u25c7 HIDDEN STASH')+'</span>';}
function checkChallenges(i,g){if(!JOBS.ch)JOBS.ch={};const out=[];let pay=0;(CHALLENGES[i]||[]).forEach((c,k)=>{const ok=!!c.f(g),was=chDone(i,k);if(ok&&!was){JOBS.ch[i]=(JOBS.ch[i]||0)|(1<<k);pay+=CH_PAY;}out.push({n:c.n,ok,fresh:ok&&!was});});
 if(pay){const p=myProg();arm();p.wallet+=pay;saveProg();}saveJobs();return {out,pay};}
const stashDone=i=>!!((JOBS.stash||{})[i]);
const tapeOK=t=>t==='n_crystal'||t.startsWith('c_')||tapeHasTrack(t)||STASH.some((q,i)=>q[2]===t&&stashDone(i));
function placeStash(g,i){const q=STASH[i];if(g.def.hub||!q||stashDone(i))return;g.stash={x:q[0]+1.5,z:q[1]+1.5,t:0,i,got:false};}
function updateStash(dt){const g=G,q=g&&g.stash;if(!q||q.got||!g.player||!g.player.alive)return;q.t+=dt;if(Math.hypot(g.player.x-q.x,g.player.z-q.z)>0.8)return;
 q.got=true;const d=STASH[q.i];if(!JOBS.stash)JOBS.stash={};JOBS.stash[q.i]=1;saveJobs();const p=myProg();arm();p.wallet+=d[3];saveProg();sfx('cash');shake(0.2);
 const ti=d[2]&&TRACKS[d[2]]&&TRACKS[d[2]].title;popup(q.x,q.z,'+$'+fmt(d[3]),'#7dff9a');
 banner('HIDDEN STASH FOUND',(ti?'CASSETTE: '+ti+' \u00b7 ADDED TO YOUR HI-FI \u00b7 ':'')+'+$'+fmt(d[3]));}
/* only visible up close: a small cassette hovering with a pink glint */
function drawStash(B,g){const q=g.stash;if(!q||q.got||!g.player)return;const d=Math.hypot(g.player.x-q.x,g.player.z-q.z);if(d>4.5)return;
 const y=0.45+Math.sin(g.T*2.4)*0.06,a=g.T*1.2,f=Math.min(1,(4.5-d)/1.5);
 B.box(TRS(q.x,y,q.z,a,0.34,0.05,0.22),[0.1,0.08,0.14],false);B.box(TRS(q.x,y+0.03,q.z,a,0.3,0.02,0.18),[0.92,0.35,0.7],true);
 B.box(TRS(q.x,0.03,q.z,0,0.5*f+0.2,0.015,0.5*f+0.2),[1,0.3,0.7],true);}
/* Act 2 objectives. g.obj={label,n,total,done}; the floor only counts as clear once the guards are down AND the objective is done */
function objGrab(p,it){const g=G;if(!g)return false;if(it&&Math.hypot(it.x-p.x,it.z-p.z)<0.45)return false;if(act45Grab(p)||act4Grab(p)||act5Grab(p)||act1Grab(p)||act2Grab(p))return true;if(empJobGrab(p))return true;if(heistGrab(p)||opGrab(p))return true;if(!g.obj)return false;
 if(g.boats){let bb=null,bd=3.2;for(const b of g.boats){if(b.sunk||b.fuse>0)continue;const d=Math.hypot(b.x-p.x,b.z-p.z);if(d<bd){bd=d;bb=b;}}
  if(bb){bb.fuse=2.5;sfx('throw');popup(p.x,p.z,'CHARGE SET - GET CLEAR','#ffd36b');return true;}}
 if(g.rigs){let rr=null,rd=2.2;for(const r of g.rigs){if(r.cut)continue;const d=Math.hypot(r.x-p.x,r.z-p.z);if(d<rd){rd=d;rr=r;}}
  if(rr){rr.cut=true;g.obj.n++;g.score+=500;g.gpts=(g.gpts||0)+500;sfx('cash');popup(rr.x,rr.z,'WIRES CUT +$500','#7dff9a');if(g.obj.n>=g.obj.total){g.obj.done=true;banner('ALL CHARGES DEAD',g.enemies.every(e=>!e.alive)?'Get back to the car':'Finish off the crew');}return true;}}
 if(g.safe&&!g.obj.done&&Math.hypot(g.safe.x-p.x,g.safe.z-p.z)<2.2){g.obj.n=1;g.obj.done=true;g.score+=1500;g.gpts=(g.gpts||0)+1500;sfx('cash');popup(g.safe.x,g.safe.z,'+$1,500','#7dff9a');
  banner('THE LEDGER','Every name, every payment. '+(g.enemies.every(e=>!e.alive)?'Get back to the car':'Get out before they come for it'));return true;}
 if(g.singer&&!g.obj.done&&Math.hypot(g.singer.x-p.x,g.singer.z-p.z)<2.2){g.obj.n=1;g.obj.done=true;g.score+=1500;g.gpts=(g.gpts||0)+1500;sfx('cash');popup(g.singer.x,g.singer.z,'+$1,500','#7dff9a');
  banner('THE SINGER','"Wait, wait! I only do the vocals!"');
  setTimeout(()=>{if(G===g&&state==='play')banner('"LEX IS ON HIS YACHT"','The Royal Flush, two miles out. "He pays me in exposure!"');},2200);return true;}
 return false;}
/* the objective action in reach, if any: b = touch button label, h = hint text. objGrab does the action itself */
function objAction(p){const g=G;if(!g||!p||!p.alive)return null;{const a4=act45Action(p)||act4Action(p)||act5Action(p)||act1Action(p)||act2Action(p);if(a4)return a4;}
 if(isKade(g)&&g.sid==='pent'&&g.boss&&g.boss.alive){const L=craneLeverAt(g);if(Math.hypot(p.x-L.x,p.z-L.z)<1.4)return {b:'CRANE',h:'DROP THE CRANE ON KADE'};}
 {const ro=routeAction(p);if(ro)return ro;}
 {const em=empJobAction(p);if(em)return em;}
 {const hs=heistAction(p)||opAction(p);if(hs)return hs;}
 if(!g.obj)return null;
 if(g.boats&&g.boats.some(b=>!b.sunk&&!(b.fuse>0)&&Math.hypot(b.x-p.x,b.z-p.z)<3.2))return {b:'PLANT',h:'PLANT CHARGE'};
 if(g.safe&&!g.obj.done&&Math.hypot(g.safe.x-p.x,g.safe.z-p.z)<2.2)return {b:'OPEN',h:'OPEN THE SAFE'};
 if(g.rigs&&g.rigs.some(r=>!r.cut&&Math.hypot(r.x-p.x,r.z-p.z)<2.2))return {b:'CUT',h:'CUT THE WIRES'};
 if(g.singer&&!g.obj.done&&Math.hypot(g.singer.x-p.x,g.singer.z-p.z)<2.2)return {b:'ASK',h:'QUESTION HER'};
 return null;}
/* CONTEXT BUTTON (touch): the GRAB button names what it will do right now, so new interactions never need a new button.
   Objective first, then a weapon to take, then throw (SLAM when the guard in front would be knocked into a hazard, LURE when nobody
   is in the way and the weapon would land as a noise), else GRAB. Returns {l: label, hot: highlight}. */
function ctxAction(p){const o=objAction(p);if(o)return {l:o.b,hot:1};const n=nearItem(p);if(n)return {l:'TAKE<br>'+WD[n.type].name.split(' ').pop()};
 if(!p.weapon)return {l:'GRAB'};const g=G,sa=Math.sin(p.a),ca=Math.cos(p.a);
 for(const e of g.enemies){if(!e.alive||e.down>0||e.boss||e.body==='fat'||e.body==='big')continue;const dx=e.x-p.x,dz=e.z-p.z,along=dx*sa+dz*ca;
  if(along<0.3||along>7||Math.abs(dx*ca-dz*sa)>0.6||!los(p.x,p.z,e.x,e.z))continue;return slamSpot(e,[sa,ca])?{l:'SLAM',hot:1}:{l:'THROW'};}
 return {l:'LURE'};}
function updateObj(dt){const g=G;if(!g||!g.player||!(g.obj||g.route||isKade(g)||g.lever||g.emj))return;const p=g.player;empJobTick(dt);
 if(g.boats)for(const b of g.boats){if(b.fuse>0){b.fuse-=dt;if(Math.random()<dt*25)g.parts.push({t:'c',x:b.x+rnd(-0.5,0.5),y:0.6,z:b.z+rnd(-0.3,0.3),vx:rnd(-0.3,0.3),vy:rnd(0.8,1.6),vz:rnd(-0.3,0.3),s:0.05,c:[1,0.5,0.1],life:0.5});
  if(b.fuse<=0){b.fuse=0;b.sunk=true;explode({x:b.x,z:b.z,own:'p'});g.score+=750;g.gpts=(g.gpts||0)+750;g.obj.n++;popup(b.x,b.z,'BOAT SUNK +$750','#2de2e6');
   if(g.obj.n>=g.obj.total){g.obj.done=true;banner('ALL BOATS SUNK',g.enemies.every(e=>!e.alive)?'Get back to the car':'Finish off the guards');}}}}
 if(g.singer){const sg=g.singer;sg.a=Math.atan2(p.x-sg.x,p.z-sg.z);}
 if(p.alive){g.hintT=(g.hintT||0)-dt;if(g.hintT<=0){let h=null;
  const o=objAction(p);if(o&&!(o.b==='CRANE'&&g.leverT>0))h=(touchMode?'TAP '+o.b+': ':padMode?'(A): ':'E: ')+o.h;
  if(h){g.hintT=2.5;popup(p.x,p.z-0.4,h,'#ffd36b');}}}}
function stepFloor(d){const n=Math.max(0,Math.min(JOBS.top,JOBS.sel+d));if(n!==JOBS.sel){JOBS.sel=n;saveJobs();updateSelect();sfx('blip');}}
const BRIEF_FLOOR=(i)=>(i<3?'ACT 1 · FLOOR '+(i+1)+' / 3':i<8?'ACT 2 · FLOOR '+(i-2)+' / 5':i<11?'ACT 3 · FLOOR '+(i-7)+' / 3':i<14?'ACT 4 · FLOOR '+(i-10)+' / 3':'ACT 5 · FLOOR '+(i-13)+' / 3')+' — '+LEVELS[i].name;

/* ---- bespoke melee + dual audio ---- */
function mkWhoosh(len,f0,f1,q,amp){const sr=AC.sampleRate,L=Math.floor(sr*len),b=AC.createBuffer(1,L,sr),d=b.getChannelData(0);let y1=0,y2=0;
 for(let i=0;i<L;i++){const t=i/L,f=f0*Math.pow(f1/f0,t),w=2*Math.PI*f/sr,r=Math.exp(-w/(2*q)),n=Math.random()*2-1;const y=n*(1-r)+2*r*Math.cos(w)*y1-r*r*y2;y2=y1;y1=y;d[i]=y*Math.sin(Math.PI*t)*amp;}return b;}
function mkSquelch(len,amp){const sr=AC.sampleRate,L=Math.floor(sr*len),b=AC.createBuffer(1,L,sr),d=b.getChannelData(0);let lp=0,ph=0;
 for(let i=0;i<L;i++){const t=i/sr,cut=700*Math.exp(-t/0.05)+120,a=1-Math.exp(-2*Math.PI*cut/sr),n=Math.random()*2-1;lp+=(n-lp)*a;ph+=2*Math.PI*(80+40*Math.sin(t*90))/sr;d[i]=Math.tanh((lp*4+Math.sin(ph)*0.6)*Math.exp(-t/0.06)*amp);}return b;}
function mkThump(len,f,amp,slap){const sr=AC.sampleRate,L=Math.floor(sr*len),b=AC.createBuffer(1,L,sr),d=b.getChannelData(0);let ph=0;
 for(let i=0;i<L;i++){const t=i/sr;ph+=2*Math.PI*f*(1+1.5*Math.exp(-t/0.01))/sr;d[i]=Math.tanh((Math.sin(ph)*Math.exp(-t/0.05)+(Math.random()*2-1)*Math.exp(-t/0.004)*slap)*amp);}return b;}
function mkStep(kind){const sr=AC.sampleRate,L=Math.floor(sr*0.06),b=AC.createBuffer(1,L,sr),d=b.getChannelData(0);let lp=0,hp=0,pv=0;
 const P={hard:[3800,0.0018,0.0045],soft:[900,0.003,0.008],wood:[2000,0.0025,0.006],street:[3000,0.002,0.005],wet:[1400,0.004,0.012]}[kind];const a=1-Math.exp(-2*Math.PI*P[0]/sr);
 for(let i=0;i<L;i++){const t=i/sr,n=Math.random()*2-1;lp+=(n-lp)*a;hp=lp-pv;pv=lp;let v=(kind==='soft'?lp:hp*2.2+lp*0.5)*Math.exp(-t/P[1])+lp*0.4*Math.exp(-t/P[2]);
  if(kind==='wood')v+=Math.sin(2*Math.PI*620*t)*Math.exp(-t/0.008)*0.25;if(kind==='wet')v+=Math.sin(2*Math.PI*(900+2400*t*20)*t)*Math.exp(-t/0.012)*0.2;d[i]=Math.tanh(v*1.2)*0.8;}return b;}
function buildMeleeBufs(){for(const k of ['hard','soft','wood','street','wet'])for(let j=0;j<3;j++)GB['st_'+k+j]=mkStep(k);
 GB.dual=mkGun({len:0.5,ct:0.0013,c:1.0,f0:6800,fd:0.011,f1:400,bt:0.03,b:3,sf:135,st:0.033,s:0.65,tf:1600,tt:0.14,t:1.0,g:1.3});
 GB.sw_fists=mkWhoosh(0.12,350,1100,1.2,0.5);GB.sw_bat=mkWhoosh(0.24,220,800,1.5,0.9);GB.sw_knife=mkWhoosh(0.11,2200,6500,2.5,0.5);GB.sw_machete=mkWhoosh(0.19,700,2600,2,0.75);
 GB.punch=mkThump(0.16,95,1.4,0.9);GB.wood=mkMetal([420,790,1350],0.035,1.2,0.16,0.004);GB.bonk=mkThump(0.2,70,1.6,1.2);
 GB.stab=mkSquelch(0.18,1.3);GB.chop=mkMetal([950,2150,3350],0.022,1.0,0.12,0.003);GB.ting=mkMetal([3100,4700],0.06,0.2,0.2);
 GB.colt=mkGun({len:0.7,ct:0.0018,c:1.2,f0:4600,fd:0.016,f1:280,bt:0.05,b:3.8,sf:92,st:0.055,s:1,tf:1100,tt:0.22,t:1.25,g:1.5});
 GB.mac=mkGun({len:0.3,ct:0.001,c:0.9,f0:6400,fd:0.008,f1:420,bt:0.022,b:2.8,sf:140,st:0.025,s:0.5,tf:1500,tt:0.08,t:0.7,g:1.3});
 GB.hunter=mkGun({len:1.1,ct:0.0008,c:1.8,f0:8500,fd:0.012,f1:420,bt:0.05,b:3.8,sf:95,st:0.06,s:0.9,tf:1300,tt:0.45,t:1.6,g:1.7});
 /* golf club: a thin whistling swish, and on contact a steel iron's bright ping over the thud */
 GB.sw_golf=mkWhoosh(0.2,900,4200,4,0.7);GB.clubPing=mkMetal([2650,4100,6200],0.07,0.6,0.28,0.002);}
Object.assign(SFX,{
 dual:(t,v=1)=>{pb(GB.dual,t,0.8*v,rr(),0.3);pb(GB.slide,t+0.035,0.2*v,1.15*rr());pb(GB.tink,t+rnd(0.3,0.5),0.06*v,rr());},
 swing_fists:(t,v=1)=>pb(GB.sw_fists,t,0.45*v,rr()),swing_bat:(t,v=1)=>pb(GB.sw_bat,t,0.7*v,rr()),swing_knife:(t,v=1)=>pb(GB.sw_knife,t,0.5*v,rr()),swing_machete:(t,v=1)=>pb(GB.sw_machete,t,0.65*v,rr()),
 hit_fists:(t,v=1)=>{pb(GB.punch,t,0.9*v,rr());if(CHARS[selIdx].id==='consigliere')pb(GB.ting,t,0.25*v,rr());},
 hit_bat:(t,v=1)=>{pb(GB.wood,t,0.8*v,rr(),0.3);pb(GB.bonk,t,0.9*v,rr());},
 hit_knife:(t,v=1)=>{pb(GB.stab,t,0.9*v,rr());pb(GB.sw_knife,t,0.2*v,1.4);},
 hit_machete:(t,v=1)=>{pb(GB.chop,t,0.7*v,rr(),0.25);pb(GB.stab,t+0.01,0.8*v,0.8*rr());pb(GB.bonk,t,0.5*v,1.3);},
 hit_throw:(t,v=1)=>{pb(GB.bonk,t,0.8*v,rr());},
 swing_golf:(t,v=1)=>{pb(GB.sw_golf,t,0.6*v,rr());pb(GB.sw_bat,t+0.02,0.25*v,1.5);},
 hit_golf:(t,v=1)=>{pb(GB.clubPing,t,0.7*v,rr(),0.3);pb(GB.bonk,t,0.8*v,1.1*rr());}});
/* ---- RPG ---- */
const PERKS={
 tough:{name:'THICK SKIN',max:2,desc:'+1 hit you can take'},steady:{name:'STEADY HAND',max:3,desc:'Your bullets spread 18% less'},
 pockets:{name:'DEEP POCKETS',max:3,desc:'+25% ammo in every gun you pick up'},fleet:{name:'FLEET FOOT',max:3,desc:'Move 6% faster'},
 sense:{name:'SIXTH SENSE',max:3,desc:'Guards react 15% slower to you'},grip:{name:'LONG ARMS',max:3,desc:'Melee attacks reach further'},
 shark:{name:'LOAN SHARK',max:3,desc:'+15% money from every kill'},adren:{name:'ADRENALINE',max:3,desc:'Combos last 0.75s longer'},
 medic:{name:'STREET MEDIC',max:2,desc:'Heal 2s sooner out of fire (Easy/Normal)'},
 /* capstones (idea 17): one rank each, offered from level 12, and they change how you play rather than a number */
 second:{name:'SECOND WIND',max:1,cap:12,desc:'CAPSTONE. Once per floor a fatal hit leaves you on your last hit instead'},
 slammer:{name:'SLAM MASTER',max:1,cap:12,desc:'CAPSTONE. Every slam refills the magazine in your hand'},
 phantom:{name:'GHOST',max:1,cap:12,desc:'CAPSTONE. Your shots make no noise until your first kill on each floor'}};
const HOME_COUNT=8;
const PROG=(()=>{const o=readSave('nb86prog');for(const c of CHARS){
 savedField('nb86prog',o,c.id,{},saveObject);const p=o[c.id];
 savedField('nb86prog',p,'lvl',1,n=>Number.isInteger(n)&&n>=1&&n<=30);
 savedField('nb86prog',p,'xp',0,n=>Number.isFinite(n)&&n>=0);
 savedField('nb86prog',p,'perks',{},saveObject);
 for(const k of ['jewel','seen','furn','rel','wflags','mast','mods','rep','carx','props','tailor','gear','meds','arcade','shades','casino'])if(p[k]!=null)savedField('nb86prog',p,k,{},saveObject);
 if(p.cars!=null)savedField('nb86prog',p,'cars',['beater'],Array.isArray);
 if(p.homes!=null)savedField('nb86prog',p,'homes',[0],Array.isArray);
 /* HOMEDEF is declared further down (after the saves load), so the number of homes is a plain constant here: motel, studio, penthouse, mansion, then the four from homes.js */
 if(p.home!=null)savedField('nb86prog',p,'home',0,n=>Number.isInteger(n)&&n>=0&&n<HOME_COUNT&&(p.homes||[0]).includes(n));
 if(p.arm!=null){savedField('nb86prog',p,'arm',{},saveObject);for(const k of ['owned','stock'])savedField('nb86prog',p.arm,k,[],Array.isArray);}
 if(p.kit!=null)savedField('nb86prog',p,'kit',null,kitShape);
 if(p.locker!=null)savedField('nb86prog',p,'locker',null,lockerShape);
 if(p.run!=null)savedField('nb86prog',p,'run',null,runShape);
 kitBoot(p,c.id,missionStage);
 }return o;})();
function saveProg(){return writeSave('nb86prog',PROG);}
const SUITS={default:{name:'SIGNATURE',lvl:1,perk:{},desc:'Your own look'},
 pinstripe:{name:'PINSTRIPE',lvl:3,perk:{tough:1},desc:'+1 hit you can take'},
 camo:{name:'JUNGLE CAMO',lvl:6,perk:{fleet:1,sense:1},desc:'Move 6% faster, guards react 15% slower'},
 pink:{name:'HOT PINK',lvl:10,perk:{adren:1,shark:1},desc:'Combos last 0.75s longer, +15% kill money'},
 power:{name:'POWER SUIT',lvl:1,act2:1,perk:{tough:1,shark:1},desc:'Charcoal, double-breasted. +1 hit, +15% kill money'},
 linen:{name:'MIAMI LINEN',lvl:1,act2:1,perk:{fleet:1,adren:1},desc:'Ivory linen, sleeves up. Faster, longer combos'},
 /* made to measure at Fontaine Tailoring in the Biscayne Galleria (mall.js): bought, not unlocked; paint = the cloth colour, pat = its weave */
 peach:{name:'PEACH LINEN',lvl:1,shop:1,price:4000,perk:{fleet:1},paint:[250,196,170],pat:'linen',desc:'Peach linen, sleeves pushed up. Move 6% faster'},
 mint:{name:'MINT DOUBLE-BREASTED',lvl:1,shop:1,price:6500,perk:{tough:1},paint:[160,232,206],pat:'sheen',desc:'Mint, six buttons, shoulders for days. +1 hit you can take'},
 vice:{name:'VICE WHITE',lvl:1,shop:1,price:9000,perk:{shark:1},paint:[246,244,238],pat:'linen',desc:'White suit, pastel tee, no socks. +15% kill money'},
 lilac:{name:'LILAC SILK',lvl:1,shop:1,price:12000,perk:{adren:1},paint:[200,168,236],pat:'sheen',desc:'Raw lilac silk that catches the neon. Combos last 0.75s longer'},
 tux:{name:'MIDNIGHT TUX',lvl:1,shop:1,price:20000,perk:{tough:1,shark:1},paint:[24,22,40],pat:'sheen',desc:'Midnight-blue tuxedo, satin lapels. +1 hit, +15% kill money'},
 /* the designer rack (2026-11-20): made-up houses like the accessories (accessories.js ACC_HOUSES); pat 'pin' = chalk/gold pinstripe (line), 'check' = glen check,
    'velvet' = deep pile with a soft sheen, 'shark' = two-tone sharkskin that shifts colour (line) */
 navypin:{name:'BELLAMY NAVY PINSTRIPE',lvl:1,shop:1,price:15000,perk:{tough:1},paint:[28,34,72],pat:'pin',line:[225,228,240],desc:'Maison Bellamy, Paris. Navy chalk stripe, peak lapels, cut like a bank vault. +1 hit you can take'},
 creamdb:{name:'VALENTE CREAM DOUBLE-BREASTED',lvl:1,shop:1,price:18000,perk:{fleet:1,adren:1},paint:[238,226,200],pat:'sheen',desc:'Valente, Roma. Cream silk, six gold buttons, soft shoulders. Move 6% faster, combos last 0.75s longer'},
 glen:{name:'HARCOURT GLEN CHECK',lvl:1,shop:1,price:14000,perk:{sense:1},paint:[128,124,118],pat:'check',desc:'Harcourt, London. Grey Prince of Wales check from Savile Row. Guards react 15% slower'},
 wine:{name:"D'ORO BORDEAUX",lvl:1,shop:1,price:16000,perk:{shark:1},paint:[110,22,40],pat:'sheen',desc:"D'Oro, Milano. Deep wine silk-wool, black shirt, nothing to apologise for. +15% kill money"},
 shark:{name:"D'ORO TEAL SHARKSKIN",lvl:1,shop:1,price:13000,perk:{fleet:1},paint:[24,110,120],pat:'shark',line:[120,190,220],desc:"D'Oro, Milano. Two-tone sharkskin that flips from teal to silver under the neon. Move 6% faster"},
 velvet:{name:'BELLAMY BLACK VELVET',lvl:1,shop:1,price:24000,perk:{adren:1,shark:1},paint:[18,14,22],pat:'velvet',desc:'Maison Bellamy, Paris. Black velvet dinner jacket, silk trousers. Combos last 0.75s longer, +15% kill money'},
 goldpin:{name:"D'ORO GOLD PINSTRIPE",lvl:1,shop:1,price:32000,perk:{tough:1,shark:1},paint:[244,240,232],pat:'pin',line:[214,170,70],desc:"D'Oro, Milano. White wool with real gold thread in the stripe. +1 hit, +15% kill money"}};
const suitOK=(p,k)=>!!(p&&SUITS[k])&&(SUITS[k].shop?!!(p.tailor&&p.tailor[k]):SUITS[k].act2?!!p.suits2:p.lvl>=SUITS[k].lvl);
const SUITKEYS=Object.keys(SUITS);
const mySuit=()=>{const p=myProg();return suitOK(p,p.suit)?p.suit:'default';};
const myProg=()=>PROG[CHARS[selIdx].id];const pk=k=>(myProg().perks[k]||0)+((SUITS[mySuit()].perk[k])||0);const xpNeed=l=>400+l*300;const ROMAN=['','I','II','III'];
let pendingPerks=0,perkReturn=null;
function awardXP(n){const p=myProg();p.xp+=n;let ups=0;while(p.lvl<30&&p.xp>=xpNeed(p.lvl)){p.xp-=xpNeed(p.lvl);p.lvl++;ups++;}saveProg();pendingPerks+=ups;return ups;}
function runXP(g,done,grade){const gb={'S':600,'A+':450,'A':350,'B':250,'C':150,'D':80}[grade]||0;return Math.round((g.kills*100+g.execs*60+g.maxCombo*40+(done?300+gb:0))*({easy:1,normal:1.3,hard:1.7}[SET.diff]||1));}
function xpBarHTML(){const p=myProg();return `<span>LEVEL ${p.lvl}</span><div class="bar"><i style="width:${Math.round(p.xp/xpNeed(p.lvl)*100)}%;background:linear-gradient(90deg,#ffd36b,#7dff9a)"></i></div>`;}
function perkList(){const p=myProg();const e=Object.entries(p.perks).filter(([k,v])=>v>0);return e.length?e.map(([k,v])=>PERKS[k].name+' '+ROMAN[v]).join(' · '):'none yet - level up to earn perks';}
const perkOpts=p=>Object.keys(PERKS).filter(k=>(p.perks[k]||0)<PERKS[k].max&&!(PERKS[k].cap&&p.lvl<PERKS[k].cap));
function showPerkPick(ret){perkReturn=ret;state='perk';const p=myProg();const all=perkOpts(p).sort(()=>Math.random()-0.5),caps=all.filter(k=>PERKS[k].cap);
 /* at most one capstone on the table, so they stay rare */
 const opts=all.filter(k=>!PERKS[k].cap).slice(0,3);if(caps.length&&(opts.length<3||Math.random()<0.5))opts.splice(Math.min(opts.length,2),opts.length<3?0:1,caps[0]);
 if(!opts.length){pendingPerks=0;perkReturn=null;if(ret==='dead'){state='dead';show('sDead');}else{state='results';show('sResults');}return;}
 $('pkLvl').textContent=CHARS[selIdx].name+' reached LEVEL '+(p.lvl-pendingPerks+1)+'. Pick a perk - it stays with him for good.';
 $('pkCards').innerHTML=opts.map((k,i)=>`<button class="pcard" data-k="${k}"><div class="pn"${PERKS[k].cap?' style="color:#ffd36b"':''}>${PERKS[k].name} ${PERKS[k].cap?'\u2605':ROMAN[(p.perks[k]||0)+1]}</div><div class="pd">${PERKS[k].desc}</div><div class="pkey"><span class="kbhint">[${i+1}]</span><span class="padhint">${['LB','A','RB'][i]}</span></div></button>`).join('');
 show('sPerk');sfx('clear');}
function choosePerk(k){if(!k||state!=='perk')return;const p=myProg();p.perks[k]=(p.perks[k]||0)+1;saveProg();pendingPerks--;sfx('pick');
 if(pendingPerks>0){showPerkPick(perkReturn);return;}const r=perkReturn;perkReturn=null;if(r==='dead'){state='dead';show('sDead');}else{state='results';show('sResults');}}
const RUNTRACK=[0,0,0,0,0,0,0,0];
/* WEAPON MASTERY (idea 15): kills with the weapon in your hand count per character. I at 20 kills: 10% tighter spread. II at 60: reloads
   25% faster. III at 150: the gun turns gold. */
const MAST=[20,60,150],MASTD=['','10% TIGHTER SPREAD','25% FASTER RELOAD','GOLD FINISH'];
const mastLv=t=>{const n=((myProg().mast||{})[t])|0;let l=0;while(l<3&&n>=MAST[l])l++;return l;};
function mastKill(t){const g=G,p=g&&g.player;if(!p||!p.alive||!WD[t]||t==='fists'||!p.weapon||BT(p.weapon.type)!==t)return;t=p.weapon.type; // kills arrive as the base type (BT): credit the gun in hand
 const pr=myProg(),m=pr.mast||(pr.mast={}),l0=mastLv(t);m[t]=(m[t]|0)+1;const l=mastLv(t);
 if(l>l0){saveProg();sfx('clear');banner(WD[t].name+' MASTERY '+ROMAN[l],MASTD[l]);}}
/* NINE'S MODS (idea 15): bought once per character, always fitted. */
const MODS={supp:{name:'PISTOL SUPPRESSOR',price:2500,say:'Now your 9mm whispers. Like gossip, but louder for the other guy.'},
 xmag:{name:'EXTENDED UZI MAG',price:2000,say:'Forty-eight rounds. For when thirty-two is not making your point.'},
 sling:{name:'QUICK SLING',price:1500,say:'Is a strap. But a fast strap. You switch guns before you finish the thought.'}};
const hasMod=k=>!!(myProg().mods||{})[k];const WD_SMG_MAG=WD.smg.mag;
function applyMods(){WD.smg.mag=WD_SMG_MAG+(hasMod('xmag')?16:0);}
const quietPistol=w=>w.type==='pistol'&&hasMod('supp');
function gunLoud(w,g){if(pk('phantom')&&!g.firstKill)return 0;return quietPistol(w)?WD.silenced.loud:WD[w.type].loud;}

/* ================= STATE ================= */
let G=null,state='title',selIdx=2,levelIdx=0,totalScore=0,totalKills=0,totalTime=0,touchMode=false;
let VP=null,invVP=null,vw=innerWidth,vh=innerHeight,dpr=1;
const keys={},mouse={x:0,y:0,down:false,active:false},pressed={grab:false,perk:false,restart:false,pause:false,reload:false,swap:false,slot:0,cover:false,spare:false,finish:false};
const sticks={L:null,R:null};
const PAD={on:false,lx:0,ly:0,rx:0,ry:0,rt:0,b:[],pb:[],aim:false,navT:0,gp:null,rearm:false};let padMode=false,inputSuspended=false;
function pollPad(){if(inputSuspended){PAD.on=false;return;}let gp=null;try{const gps=navigator.getGamepads?navigator.getGamepads():[];for(const q of gps)if(q&&q.connected){gp=q;break;}}catch(e){}
 PAD.gp=gp;if(!gp){PAD.on=false;PAD.aim=false;return;}PAD.on=true;PAD.pb=PAD.b;PAD.b=gp.buttons.map(q=>q.pressed||q.value>0.5);
 if(PAD.rearm){PAD.pb=PAD.b.slice();const neutral=!PAD.b.slice(0,16).some(Boolean)&&(gp.buttons[7]?.value||0)<=0.3&&Math.hypot(gp.axes[0]||0,gp.axes[1]||0)<0.22&&Math.hypot(gp.axes[2]||0,gp.axes[3]||0)<0.25;
  if(!neutral){PAD.on=false;return;}PAD.rearm=false;}
 let lx=gp.axes[0]||0,ly=gp.axes[1]||0;const lm=Math.hypot(lx,ly);if(lm<0.22){lx=ly=0;}else{const k=Math.min(1,(lm-0.22)/0.78)/lm;lx*=k;ly*=k;}
 let rx=gp.axes[2]||0,ry=gp.axes[3]||0;const rm=Math.hypot(rx,ry);if(rm<0.25){rx=ry=0;}
 if(PAD.b[12])ly=-1;if(PAD.b[13])ly=1;if(PAD.b[14])lx=-1;if(PAD.b[15])lx=1;
 PAD.lx=lx;PAD.ly=ly;PAD.rx=rx;PAD.ry=ry;PAD.rt=gp.buttons[7]?gp.buttons[7].value:0;
 if(lm>0.4||rm>0.4||PAD.b.some((v,i)=>v&&!PAD.pb[i])){if(!padMode){padMode=true;touchMode=false;mouse.active=false;mouse.down=false;}}}
const pdown=i=>PAD.on&&!!PAD.b[i]&&!PAD.pb[i];
/* walking away abandons the run, so the pad shortcut needs a fresh X press made after the screen has been up for a moment (never a button still held from combat) */
let WALK_ARM=0;const padWalk=()=>performance.now()>=WALK_ARM&&pdown(2);
function rumble(st,wk,ms){if(touchMode&&typeof tsVibe==='function')tsVibe(ms*Math.max(st,wk)*0.25);if(!padMode||!PAD.gp)return;try{const a=PAD.gp.vibrationActuator;if(a&&a.playEffect)a.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:st,weakMagnitude:wk}).catch(()=>{});}catch(e){}}
function aimAssist(p,a,max){let ba=null,bd=max;for(const e of G.enemies){if(!e.alive||e.sealed)continue;const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d>11)continue;const ea=Math.atan2(dx,dz),df=Math.abs(angDiff(a,ea));if(df<bd&&los(p.x,p.z,e.x,e.z)){bd=df;ba=ea;}}return ba===null?a:ba;}
function padMenus(dt){if(!PAD.on)return;PAD.navT-=dt;const ax=PAD.gp.axes[0]||0;let dir=0;
 if(pdown(14))dir=-1;else if(pdown(15))dir=1;else if(Math.abs(ax)>0.6&&PAD.navT<=0)dir=Math.sign(ax);if(dir)PAD.navT=0.32;if(Math.abs(ax)<0.3)PAD.navT=0;
 const skip=()=>chatTap();
 switch(state){
  case 'objcard':if(pdown(0)||pdown(1)||pdown(9))objCardGo();break;
  case 'title':if(SETMENU){if(pdown(1)||pdown(9))$('bSetBack').click();break;}if(pdown(0)||pdown(9)){initAudio();$('bStart').click();}else if(pdown(3))$('bHelp').click();else if(pdown(2))$('bSettings').click();else if(pdown(5)&&resumeRun())$('bResumeJob').click();break;
  case 'help':if(pdown(0)||pdown(1))$('bHelpBack').click();break;
  case 'select':if(dir<0)$('bPrev').click();else if(dir>0)$('bNext').click();if(pdown(12))stepFloor(1);else if(pdown(13))stepFloor(-1);
   if(pdown(3)||pdown(4)||pdown(5)){const ks=Object.keys(DIFF);let i=ks.indexOf(SET.diff);i=(i+(pdown(4)?ks.length-1:1))%ks.length;SET.diff=ks[i];saveSet();updateSelect();sfx('blip');}
   if(pdown(0)||pdown(9))$('bPlay').click();else if(pdown(1)){sfx('blip');state='title';show('sTitle');}break;
  case 'elev':if(pdown(0)||pdown(9))skipElev();break;
  case 'brief':if(pdown(15)&&CHAT.done){stkMcAsk();break;}if(pdown(0)||pdown(9))skip();else if(pdown(1))chatSkipAll();else if(pdown(3))cycleTextSize();
   if(CHAT.phase==='choose'){if(pdown(12))chatSel(CHAT.ch.sel-1);else if(pdown(13))chatSel(CHAT.ch.sel+1);}else if(PAD.b[12])dlogScrollBy(-700*dt);else if(PAD.b[13])dlogScrollBy(700*dt);
      if(Math.abs(PAD.ry)>0.3)dlogScrollBy(PAD.ry*900*dt);break;
     case 'dead':if(pdown(0)||pdown(8))restart();else if(padWalk())walkAway();else if(pdown(1))$('bDeadQuit').click();break;
  case 'results':if(pdown(0))$('bNextLvl').click();else if(pdown(2)||pdown(8))restart();break;
  case 'end':if(pdown(0))$('bAgain').click();break;
  case 'store':storePad(dir);break;
  case 'morning':if(pdown(0))$('bMorning').click();break;
  case 'actcard':if(pdown(0)||pdown(1)||pdown(9))actCardGo();break;
  case 'call':if(pdown(0)||pdown(9))callGo();break;
  case 'empire':empPad(dir);break;
  case 'stocks':stkPad(dir);break;
  case 'carmenu':if(pdown(3)){openStocks();break;}if(pdown(8)&&$('bCarEmpire').style.display!=='none'){openEmpire();break;}if(pdown(4)&&$('bCarDealer').style.display!=='none'){$('bCarDealer').click();break;}if(pdown(5)&&$('bCarClub').style.display!=='none'){$('bCarClub').click();break;}if(pdown(6)&&$('bCarMcWey').style.display!=='none'){$('bCarMcWey').click();break;}if(pdown(7)&&$('bCarHome').style.display!=='none'){$('bCarHome').click();break;}if(pdown(2)&&$('bCarShop').style.display!=='none')$('bCarShop').click();else if(pdown(1))closeCarMenu();else tmapPad(dt);break;
  case 'shop':shopPadInput(dir,dt);break;
  case 'perk':{const cs=document.querySelectorAll('.pcard');const i=pdown(4)?0:pdown(0)?1:pdown(5)?2:-1;if(i>=0&&cs[i])choosePerk(cs[i].dataset.k);}break;
  case 'pause':if(pdown(9)||pdown(1))togglePause();else if(pdown(8))restart();else if(padWalk())walkAway();else if(pdown(3))$('bQuit').click();break;
  case 'play':if(G&&G.cine&&(pdown(0)||pdown(2))){cineSkip();break;}if(G&&pdown(12)&&radioNext())break;if(G&&G.def.hub&&pdown(3)){hubSkip();break;}if(pdown(9))togglePause();else if(pdown(8))restart();else{if(pdown(0))pressed.grab=true;if(pdown(1)&&SET.cover&&G&&!G.def.hub)pressed.cover=true;if(pdown(1)&&G&&G.def.hub)pressed.slap=true;if(pdown(2))pressed.perk=true;if(pdown(3))pressed.swap=true;if(pdown(6))pressed.reload=true;}break;}}
addEventListener('gamepadconnected',()=>{padMode=true;touchMode=false;mouse.active=false;banner('CONTROLLER CONNECTED','Left stick move · Right stick aim · RT attack · A grab · X cash');});

function isSolid(cx,cz){return WORLD.cell.isSolid(G,cx,cz);}
function isBlock(cx,cz){return WORLD.cell.isBlock(G,cx,cz);}
function isCover(cx,cz){return WORLD.cell.isCover(G,cx,cz);}

