'use strict';
/* ================= HEISTS (N1): THE LA PERLA JOB =================
   A job you plan, then pull. The first target is the vault under Casino La Perla.
   1. CASE THE PLACE: at the casino, three things to look at (the cage's cash runs, the barman who knows the guard rota, the
      high-limit pit and its cameras). Each is a USE target in the casino hub until noted.
   2. CREW: one specialist, paid a cut of the take.  ROSA the driver (10%): a clean job pays double the clean bonus.
      PIXEL the hacker (15%): the vault opens twice as fast, and the first guard who spots you in a quiet run sees "a glitch".
      BIG TONY the muscle (12%): you go in with an extra armour plate and backup comes with fewer men.
   3. GEAR, bought for one run: a KEYCARD COPY ($4,000) opens the vault door quietly; a THERMAL DRILL ($6,000) cuts it loud.
   4. APPROACH: QUIET (needs the keycard; seen = the alarm goes and it turns loud) or LOUD (needs the drill; alarm from the start,
      backup from the street while the drill runs).
   The job itself is mission h_perla on its own map (the casino's back of house: service door on the alley, staff corridor, counting
   room, security office, vault). Open the vault (stay by the door while it opens), take the three cash bags, clear the floor and
   get to the car. Each bag pays $40,000 less the crew's cut; never seen = CLEAN JOB, +50%. The vault refills four jobs later.
   Planning lives on the phone (HEISTS). Saved per character in p.heist.perla. Loaded before the inline script. */
const HEIST_BAG=40000,HEIST_QUIET=0.5,HEIST_COOL=4;
const HEIST_CREW={rosa:{n:'ROSA "WHEELS" VEGA',role:'DRIVER',cut:0.10,d:'Knows every back way out. A clean job pays double the bonus.'},
 pixel:{n:'PIXEL',role:'HACKER',cut:0.15,d:'The vault opens twice as fast. In a quiet run the first guard who sees you thinks it is a camera glitch.'},
 tony:{n:'BIG TONY',role:'MUSCLE',cut:0.12,d:'You go in with an extra armour plate, and backup sends fewer men.'}};
const HEIST_GEAR={key:{n:'KEYCARD COPY',price:4000,d:'Opens the vault door quietly in 8 seconds. Needed for a quiet run.'},
 drill:{n:'THERMAL DRILL',price:6000,d:'Cuts the vault door in 20 seconds, loudly. Needed for a loud run.'}};
const HEIST_CASE=[{k:'cage',n:'WATCH THE CASH RUNS AT THE CAGE'},{k:'bar',n:'ASK THE BARMAN ABOUT THE GUARD ROTA'},{k:'pit',n:'COUNT THE CAMERAS OVER THE HIGH-LIMIT PIT'}];
/* the back of house. Glyphs as in levels.js / EMP_PROP: V the vault door (drawn by drawHeist), I counting windows, Q shelving, K lockers, T desk, D doors;
   guards: g pistol, h silenced, s shotgun, u smg, m M16. The alley ('=') is outside, the car waits there. */
const HEIST_MAP=["##############################",
 "#QQ...QQ#.......#......#K.K.K#",
 "#.......#..IIII.#..T...#.....#",
 "#...s...V.......D...h..D..g..#",
 "#QQ...QQ#..u....#......#.....#",
 "##########...m..#####D########",
 "#....g.......................#",
 "#..............h.......u.....#",
 "#####D#########...#######D####",
 "#K.K...#.....#.....#..T.....K#",
 "#......D..g..#..s..D.....m...#",
 "#############.....############",
 "==============P===============",
 "==============C===============",
 "==============================",
 "=============================="];
function heistDef(){const legend={'.':{f:41},'V':{f:41},'-':{w:39,h:0.02,top:39,water:1}};if(typeof EMP_PROP==='string')for(const ch of EMP_PROP)legend[ch]={f:41,furn:60};
 return {name:'LA PERLA · BACK OF HOUSE',front:1,wall:42,floor:41,sofa:0x34343e,legend,map:HEIST_MAP,venue:'office',site:'hq_vault',veh:null,hardhat:false};}
if(typeof MISSIONS==='object')MISSIONS.h_perla={kind:'heist',name:'THE LA PERLA JOB',base:1,venue:heistDef(),stages:['legacy'],start:'legacy',
 unlock:{done:'c7'},rewards:[{flag:'heist_perla'}],rev:1,twist:'heist',
 brief:'Under the casino floor: the counting room and the vault. Open it, take the three bags, get to the car.'};

/* ---------- the plan (saved) ---------- */
function heistSave(p){p=p||myProg();const h=p.heist&&typeof p.heist==='object'?p.heist:(p.heist={});
 const s=h.perla&&typeof h.perla==='object'?h.perla:(h.perla={});if(!s.cased||typeof s.cased!=='object')s.cased={};if(!s.gear||typeof s.gear!=='object')s.gear={};
 if(!Object.hasOwn(HEIST_CREW,s.crew))s.crew='';if(s.how!=='quiet'&&s.how!=='loud')s.how='';if(!Number.isFinite(s.runs))s.runs=0;if(!Number.isFinite(s.last))s.last=-99;return s;}
const heistOpen=()=>typeof missionDone==='function'&&missionDone('c7');
const heistCased=s=>HEIST_CASE.every(c=>s.cased[c.k]);
const heistCool=s=>Math.max(0,s.last+HEIST_COOL-(arm().jobs|0));
/* what still stands between you and the job: null = ready */
function heistBlock(s){if(!heistOpen())return 'Heists open after the Royal Flush.';const cd=heistCool(s);if(cd)return 'The vault is empty. It refills in '+cd+' job'+(cd>1?'s':'')+'.';
 if(!heistCased(s))return 'Case the place first: go to Casino La Perla and look around.';if(!s.crew)return 'Pick a crew member.';if(!s.how)return 'Choose quiet or loud.';
 if(s.how==='quiet'&&!s.gear.key)return 'A quiet run needs the keycard copy.';if(s.how==='loud'&&!s.gear.drill)return 'A loud run needs the thermal drill.';return null;}

/* ---------- casing, in the casino hub (casTargets calls this) ---------- */
function heistCaseTargets(g,t){if(!heistOpen()||!g.casino)return;const s=heistSave();if(heistCased(s)||heistCool(s))return;const O=1;
 const tb=typeof CAS_TABLES!=='undefined'?CAS_TABLES.slice().sort((a,b)=>b.max-a.max)[0]:null,ts=tb&&typeof casSeat==='function'?casSeat(tb):null;
 const at={cage:{x:5.5+O,z:10.6+O},bar:{x:38.6+O,z:17.0+O},pit:ts?{x:ts.x+0.9,z:ts.z}:{x:20+O,z:12+O}};
 for(const c of HEIST_CASE)if(!s.cased[c.k])t.push({k:'cas',fn:()=>heistNote(c.k),x:at[c.k].x,z:at[c.k].z,r:1.2,lbl:'CASE IT · '+c.n});}
function heistNote(k){const s=heistSave(),c=HEIST_CASE.find(q=>q.k===k);if(!c||s.cased[k])return;s.cased[k]=1;saveProg();sfx('pick');
 const n=HEIST_CASE.filter(q=>s.cased[q.k]).length;banner(n>=3?'THE PLACE IS CASED':'NOTED ('+n+'/3)',n>=3?'Plan the rest on your phone: HEISTS':{cage:'Cash goes down to the counting room every forty minutes',bar:'"Two on the vault, one in the office, the rest walk the corridor"',pit:'The cameras feed a little office by the vault'}[k]);}

/* ---------- the planning board (phone app HEISTS) ---------- */
let heistFrom=null;
function openHeist(){const s=heistSave();heistFrom=state;state='heist';show('sHeist');heistRender('');sfx('pick');}
function closeHeist(){if(state!=='heist')return;sfx('blip');if(typeof phoneReturn==='function'&&heistFrom==='phone'){state='phone';show('sPhone');phoneRender('');}else{state='play';show(null);}heistFrom=null;}
function heistRender(msg){const p=myProg(),s=heistSave(p),blk=heistBlock(s),pay=Math.round(3*HEIST_BAG*(1-(s.crew?HEIST_CREW[s.crew].cut:0)));
 const step=(n,t,ok)=>`<div class="hsStep${ok?' ok':''}"><b>${n}</b> ${t}${ok?' ✓':''}</div>`;
 let h=`<div class="hsHead">THE LA PERLA JOB<span>${p.wallet!=null?'WALLET $'+fmt(p.wallet):''}</span></div>`;
 h+=step('1','CASE THE PLACE · '+HEIST_CASE.filter(c=>s.cased[c.k]).length+'/3 noted at Casino La Perla',heistCased(s));
 h+=step('2','CREW · one specialist, paid a cut',!!s.crew)+'<div class="hsRow">'+Object.entries(HEIST_CREW).map(([k,c])=>`<button class="scard${s.crew===k?' on':''}" data-hcrew="${k}"><div class="pn">${c.n} · ${c.role}</div><div class="pd">${c.d}</div><div class="sp">CUT ${Math.round(c.cut*100)}%</div></button>`).join('')+'</div>';
 h+=step('3','GEAR · for this run only',!!(s.gear.key||s.gear.drill))+'<div class="hsRow">'+Object.entries(HEIST_GEAR).map(([k,q])=>`<button class="scard${s.gear[k]?' on':''}" data-hgear="${k}"><div class="pn">${q.n}</div><div class="pd">${q.d}</div><div class="sp">${s.gear[k]?'PACKED':'BUY $'+fmt(q.price)}</div></button>`).join('')+'</div>';
 h+=step('4','APPROACH',!!s.how)+`<div class="hsRow"><button class="scard${s.how==='quiet'?' on':''}" data-hhow="quiet"><div class="pn">QUIET</div><div class="pd">Keycard. Nobody sees you: CLEAN JOB +50%. Seen once and the alarm goes.</div></button><button class="scard${s.how==='loud'?' on':''}" data-hhow="loud"><div class="pn">LOUD</div><div class="pd">Drill. The alarm goes at once and backup comes in from the alley while it cuts.</div></button></div>`;
 h+=`<div class="hint">THE TAKE: 3 BAGS · $${fmt(pay)} AFTER THE CUT${s.how==='quiet'?' · UP TO $'+fmt(Math.round(pay*(1+HEIST_QUIET*(s.crew==='rosa'?2:1))))+' IF CLEAN':''}${s.runs?' · PULLED '+s.runs+'x':''}</div>`;
 $('hsBody').innerHTML=h;$('hsGo').disabled=!!blk;$('hsGo').style.opacity=blk?0.5:1;$('hsMsg').textContent=msg||blk||'Ready. The car is waiting.';}
function heistPick(kind,k){const p=myProg(),s=heistSave(p);
 if(kind==='crew'){s.crew=k;sfx('pick');}
 else if(kind==='how'){s.how=k;sfx('pick');}
 else if(kind==='gear'){if(s.gear[k])return heistRender('Already packed.');const q=HEIST_GEAR[k];if(p.wallet<q.price){sfx('blip');return heistRender('Not enough cash for the '+q.n.toLowerCase()+'.');}p.wallet-=q.price;s.gear[k]=1;sfx('cash');}
 saveProg();heistRender('');}
function heistGo(){const s=heistSave(),b=heistBlock(s);if(b)return heistRender(b);state='play';show(null);heistFrom=null;
 if(typeof cruiseGo==='function')cruiseGo('h_perla','THE LA PERLA JOB',s.how==='quiet'?'QUIET · '+HEIST_CREW[s.crew].n:'LOUD · '+HEIST_CREW[s.crew].n,'COLLINS AVENUE');else startMission('h_perla');}

/* ---------- the job (applyTwist / updateTwist / objAction / objGrab / spot call these) ---------- */
function heistSetup(g){const s=heistSave(),W=g.W;let vx=0,vz=0;
 for(let z=0;z<g.H;z++)for(let x=0;x<W;x++)if(g.rows[z]&&g.rows[z][x]==='V'){vx=x;vz=z;}
 /* the vault room is west of the door; its free cells take the bags */
 const bags=[];for(let z=1;z<vz+3&&bags.length<3;z++)for(let x=1;x<vx&&bags.length<3;x++){const i=z*W+x;if(!g.solid[i]&&!g.furn[i]&&(x+z)%3===0)bags.push({x:x+0.5,z:z+0.5,got:false});}
 const crew=s.crew||'tony',loud=s.how==='loud';
 g.heist={crew,quiet:!loud,loud,alarm:loud,glitch:crew==='pixel'&&!loud,need:(loud?20:8)*(crew==='pixel'?0.5:1),prog:0,open:false,act:false,
  door:{x:vx+1.5,z:vz+0.5},vault:{x:vx+0.5,z:vz+0.5},bags,waves:0,cut:HEIST_CREW[crew].cut,gear:{...s.gear},seen:false};
 /* the door is shut until it opens */
 g.solid[vz*W+vx]=1;
 if(crew==='tony'&&g.player)g.player.armor=(g.player.armor|0)+1;
 g.obj={label:'OPEN THE VAULT',n:0,total:1,done:false};g.objWarn=1;
 /* gear is spent on the attempt */
 s.gear={};saveProg();
 if(loud)setTimeout(()=>{if(G===g&&state==='play'){banner('ALARM!','Loud it is. Get the drill on the vault door');sfx('alert');heistWake(g);}},2000);}
function heistWake(g){const p=g.player;for(const e of g.enemies)if(e.alive&&!e.spared){e.state='search';AI.know(e,AI.belief.make(p.x,p.z,g.T||0,'call'));AI.investigate(e,p.x,p.z,1);}}
/* a guard saw you (ai.js spot): in a quiet run the alarm goes, unless Pixel's glitch covers the first one */
function heistSpotted(e){const g=G,h=g&&g.heist;if(!h||h.alarm||e.boss)return false;
 if(h.glitch){h.glitch=false;popup(e.x,e.z,'"...JUST THE CAMERAS GLITCHING"','#2de2e6');e.state='idle';return true;}
 h.alarm=true;h.seen=true;banner('ALARM!','They saw you. The whole floor is coming');sfx('alert');heistWake(g);return false;}
function heistAction(p){const g=G,h=g&&g.heist;if(!h||!p)return null;
 if(!h.open&&Math.hypot(h.door.x-p.x,h.door.z-p.z)<1.9)return {b:h.loud||!h.gear.key?'DRILL':'CARD',h:h.loud||!h.gear.key?'DRILL THE VAULT':'SWIPE THE KEYCARD'};
 if(h.open){const b=h.bags.find(b=>!b.got&&Math.hypot(b.x-p.x,b.z-p.z)<1.3);if(b)return {b:'BAG',h:'TAKE THE CASH'};}
 return null;}
function heistGrab(p){const g=G,h=g&&g.heist;if(!heistAction(p))return false;
 if(!h.open){h.act=true;sfx('pick');
  /* no keycard (or a loud run): the drill is the only way, and a drill is never quiet */
  if((h.loud||!h.gear.key)&&!h.alarm){h.alarm=true;h.loud=true;banner('ALARM!','The drill screams. Hold the vault while it cuts');sfx('alert');heistWake(g);}
  if(h.loud&&!h.waves){h.waves=1;h.backT=3;}
  popup(p.x,p.z,h.loud?'DRILLING...':'SWIPING...','#ffd36b');return true;}
 const b=h.bags.find(b=>!b.got&&Math.hypot(b.x-p.x,b.z-p.z)<1.3);if(!b)return false;b.got=true;
 const v=Math.round(HEIST_BAG*(1-h.cut));g.score+=v;g.gpts=(g.gpts||0)+Math.round(v/20);g.obj.n++;sfx('cash');shake(0.15);popup(b.x,b.z,'+$'+fmt(v),'#7dff9a');
 if(g.obj.n>=g.obj.total){g.obj.done=true;if(!h.seen&&h.quiet){const q=Math.round(3*v*HEIST_QUIET*(h.crew==='rosa'?2:1));g.score+=q;banner('CLEAN JOB  +$'+fmt(q),'Nobody saw a thing. '+(g.enemies.some(e=>e.alive)?'Finish the floor and walk out':'Walk out to the car'));}
  else banner('ALL THREE BAGS',g.enemies.some(e=>e.alive)?'Clear the way out and get to the car':'Get to the car');}
 return true;}
function heistTick(dt){const g=G,h=g&&g.heist,p=g&&g.player;if(!h||!p)return;
 if(h.act&&!h.open){const near=Math.hypot(h.door.x-p.x,h.door.z-p.z)<2.1;if(near){h.prog+=dt;h.noiseT=(h.noiseT||0)-dt;if(h.loud&&h.noiseT<=0){h.noiseT=3;lureNoise(h.door.x,h.door.z,16,'VRRRRRR');}}
  if(h.prog>=h.need){h.open=true;h.act=false;g.solid[Math.floor(h.vault.z)*g.W+Math.floor(h.vault.x)]=0;g.obj={label:'TAKE THE CASH',n:0,total:h.bags.length,done:false};sfx('clear');banner('THE VAULT IS OPEN','Three bags. Take them all');}}
 /* backup from the alley while the drill runs: two waves (one with Big Tony) */
 if(h.waves&&h.backT>0){h.backT-=dt;if(h.backT<=0){const n=h.crew==='tony'?2:3;empWave(g,n);banner('BACKUP IN THE ALLEY',h.waves<(h.crew==='tony'?1:2)?'More are coming':'Hold on');if(h.waves<(h.crew==='tony'?1:2)){h.waves++;h.backT=12;}}}}
function heistProgress(){const h=G&&G.heist;return h&&h.act&&!h.open?Math.min(1,h.prog/h.need):null;}
/* the job is paid (payout): count the run and start the refill clock */
function heistDone(g){const h=g&&g.heist;if(!h||h.counted)return;h.counted=1;const s=heistSave();s.runs++;s.last=arm().jobs|0;s.crew='';s.how='';saveProg();}
function drawHeist(B,g){const h=g.heist;if(!h)return;
 /* the vault door: a steel slab with a wheel, swung open when it is */
 const vx=h.vault.x,vz=h.vault.z;if(!h.open){B.box(TRS(vx,1.1,vz,0,0.98,2.2,0.98),[0.42,0.44,0.48]);B.box(TRS(vx+0.5,1.1,vz,0,0.04,0.6,0.6),[0.75,0.7,0.5],true);}
 else B.box(TRS(vx+0.2,1.1,vz-0.6,0,0.98,2.2,0.12),[0.42,0.44,0.48]);
 for(const b of h.bags)if(!b.got){B.box(TRS(b.x,0.22,b.z,0.4,0.5,0.42,0.34),[0.16,0.22,0.14]);B.box(TRS(b.x,0.44,b.z,0.4,0.14,0.08,0.14),[0.85,0.8,0.3],true);}}

(function heistWire(){if(typeof document==='undefined'||!document.getElementById('sHeist'))return;
 document.getElementById('hsBack').onclick=()=>closeHeist();document.getElementById('hsGo').onclick=()=>heistGo();
 document.getElementById('hsBody').onclick=e=>{const b=e.target.closest('[data-hcrew],[data-hgear],[data-hhow]');if(!b)return;
  if(b.dataset.hcrew)heistPick('crew',b.dataset.hcrew);else if(b.dataset.hgear)heistPick('gear',b.dataset.hgear);else heistPick('how',b.dataset.hhow);};})();
