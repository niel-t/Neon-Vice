'use strict';
/* Split out of index.html's inline script (C10): game flow (start, death, results, payout, menus), input and the main loop.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
if(!gl)throw new Error('no webgl');/* no WebGL: stop here too, so the page shows the one clear error instead of a chain of missing names */
/* ================= FLOW ================= */
const SCREENS=['sObj','sElev','sTitle','sHelp','sSelect','sBrief','sDead','sResults','sEnd','sPause','sPerk','sCar','sShop','sStore','sMorning','sEmpire','sStocks','sAct','sCall','sSave','sTouch','sPhone','sHeist'];
function show(id){if(id==='sDead'||id==='sPause')WALK_ARM=performance.now()+500;SCREENS.forEach(s=>$(s).classList.toggle('on',s===id));if(id==='sTitle')syncResume();if(id)$('banner').classList.remove('on');}
let bannerT=null,LASTBAN=null;function banner(a,b){LASTBAN=[a,b];const el=$('banner');el.innerHTML='<div class="b1">'+a+'</div>'+(b?'<div class="b2">'+b+'</div>':'');el.classList.add('on');clearTimeout(bannerT);bannerT=setTimeout(()=>el.classList.remove('on'),2400);}
function updateSelect(){const c=CHARS[selIdx];const gb=$('cBig');gb.textContent=c.name;gb.dataset.t=c.name;$('cQuote').textContent=c.quote;$('cBioS').textContent='FILE · '+c.real.toUpperCase()+' · '+c.from.toUpperCase();$('cBio').textContent=c.bio;$('cPerk').innerHTML=c.perk;
 $('cDiff').innerHTML='<span>DIFFICULTY</span>'+Object.entries(DIFF).map(([k,d])=>`<button data-d="${k}" class="${SET.diff===k?'on':''}">${d.name}</button>`).join('');$('cDiffD').textContent=Dd().desc;$('cFloor').innerHTML=floorHTML();$('cFloorD').innerHTML=floorDesc()+'<br>'+chHTML(JOBS.sel);$('cNight').innerHTML=nightHTML();$('cNightD').textContent=nightDesc();
 $('cStats').innerHTML=Object.entries(c.stats).map(([k,v])=>`<span>${k}</span><div class="bar"><i style="width:${v*20}%"></i></div>`).join('')+`<span>STARTS WITH</span><span style="color:#ffd36b">${c.start}</span>`+xpBarHTML()+`<span>REPUTATION</span><span style="color:#ff9ec7;font-size:.85em">${repLine()}</span><span>PERKS</span><span style="color:#7dff9a;font-size:.85em">${perkList()}</span>`+suitHTML();PS2C.applySuit(c.id);}
function suitHTML(){const p=myProg(),cur=mySuit();return '<span>SUIT</span><div class="suits" style="display:flex;gap:4px;flex-wrap:wrap;grid-column:1/-1">'+SUITKEYS.map(k=>{const S=SUITS[k],ok=suitOK(p,k);return `<button data-suit="${k}" class="${cur===k?'on':''}" ${ok?'':'disabled'} style="font-size:.7em;padding:4px 7px;opacity:${ok?1:.45}">${ok?S.name:S.name+(S.shop?' · TAILOR':S.act2?' · ACT 2':' · LV '+S.lvl)}</button>`;}).join('')+'</div><span style="color:#ffd36b;font-size:.8em;grid-column:1/-1">'+SUITS[cur].desc+'</span>';}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-suit]');if(!b||b.disabled)return;const p=myProg();p.suit=b.dataset.suit;saveProg();sfx('pick');updateSelect();});
let typeT=null,typeFull='',typeI=0;
function showBrief(i){levelIdx=i;state='brief';show('sBrief');$('brFrom').textContent='INCOMING CALL · '+BRIEF_FLOOR(i);$('brFloor').textContent=BRIEF_FLOOR(i);typeFull=LEVELS[i].brief;typeI=0;$('brMsg').textContent='';sfx('ring');
 clearInterval(typeT);typeT=setInterval(()=>{typeI++;$('brMsg').textContent=typeFull.slice(0,typeI);if(typeI%2===0)sfx('type');if(typeI>=typeFull.length)clearInterval(typeT);},28);}
function startLevel(i){startMission(missionId(i));}
/* The objective card: when you set off on a job, the floor loads behind a card that says where you are and what the job is,
   and the floor waits (arrival scene and all) until you tap, click, or press Enter / Space / A. Restarts skip it. */
function objLines(g){const L=[],tot=g.enemies.length,ex=t=>L.push({t,c:'ex'}),add=t=>L.push({t});
 const sg=stageGoal(g);if(sg)add(sg.charAt(0)+sg.slice(1).toLowerCase());
 if(g.twist==='arena')add('Survive the waves. Nine sells gear between rounds. Drive off whenever you have had enough');
 else if(g.twist==='pesos')add('Find Pesos the dog and get him out alive');
 else if(g.emj&&g.emj.mode==='defend')add('Drive off the raid: three waves');
 else if(tot)add('Take out '+(tot===1?'the target':'all '+tot+' targets'));
 if(g.emj&&g.emj.how)ex(g.emj.how);
 else if(g.obj)ex(g.obj.label.charAt(0)+g.obj.label.slice(1).toLowerCase()+(g.obj.total>1?' ('+g.obj.total+')':''));
 if(g.kid)ex('Reach the kid within '+Math.ceil(g.kidT||60)+' seconds');
 if(g.twist==='ghost')ex('Stay unseen: the first guard who spots you raises the alarm');
 if(g.twist==='rush')ex('They keep coming. Keep moving');
 if(g.sj&&typeof SIDEJOBS!=='undefined'&&SIDEJOBS[g.sj])ex('Side job, '+SIDEJOBS[g.sj].name+': '+SIDEJOBS[g.sj].desc);
 if(g.twist!=='arena')add(g.def.noCar?'Then '+(g.def.exit||'Take the elevator down').replace(/^T/,'t'):'Then get back to the car');
 return L;}
function showObjCard(){const g=G;if(!g||g.def.hub||state!=='play')return false;if(storyOpener())return true;const id=MISSION,i=missionIdx(id),camp=missionIsCampaign(id)&&i>=0;
 const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 $('ojWhere').textContent=camp?BRIEF_FLOOR(i).split(' — ')[0]:empRunInfo()?(empRunInfo().hq?'WIPE OUT · ':empRunInfo().defend?'DEFEND · ':'TAKEOVER · ')+EMP_GANGS[empRunInfo().gang].name:'McWEY\'S OTHER WORK';
 $('ojName').textContent=camp?LEVELS[i].name:missionName(id);
 const br=camp?LEVELS[i].brief:(MISSIONS[id]&&MISSIONS[id].brief)||'';$('ojBrief').textContent=br?'"'+br+'"':'';
 $('ojList').innerHTML=objLines(g).map(l=>'<li'+(l.c?' class="'+l.c+'"':'')+'>'+esc(l.t)+'</li>').join('');
 const C=camp&&CHALLENGES[i];$('ojCh').innerHTML=C?'<div class="ojHd">CHALLENGES</div><ul>'+C.map((c,k)=>'<li class="ch">'+(chDone(i,k)?'\u2605 ':'\u2606 ')+esc(c.n)+'</li>').join('')+'</ul>':'';
 $('ojGo').textContent=touchMode?'TAP TO START':padMode?'PRESS A TO START':'CLICK OR PRESS ENTER TO START';
 OBJCARD={ban:LASTBAN,t:performance.now()};state='objcard';show('sObj');return true;}
let OBJCARD=null;
function objCardGo(){if(state!=='objcard'||!OBJCARD||performance.now()-OBJCARD.t<350)return;const b=OBJCARD.ban;OBJCARD=null;sfx('pick');state='play';show(null);if(b)banner(b[0],b[1]);}
/* levelIdx stays the map index (grid seeds, decor, par); campaign-only effects key on MISSION */
function startMission(id){if(MISSIONS[id]&&(MISSIONS[id].stageDefs||MISSIONS[id].stages.some(s=>s!=='legacy')||myProg().run?.mission===id&&myProg().run.st))return startGridMission(id);const i=missionIdx(id),b=missionBase(id);clearInterval(typeT);MISSION=id;JOBPICK=null;levelIdx=b;HUBMODE='in';ARR_GO=i>=0&&!window.NOARRIVE?b:null;loadLevel(b,missionMap(id));
 const ld=runEnter(id);G.mission=id;G.variant=myProg().run.var;G.clear=missionClear(id,G.variant);if(G.arrive&&missionVar(id,G.variant).spawn){G.car.x=G.arrive.x1;if(G.arrive.front){G.car.z=G.arrive.z;G.carA=0;}G.arrive=null;}missionSpawn(G);applyLoadout(ld);if(MISSIONS[id].fists)fistsOnly(G);
 G.sj=i>=0?myProg().sidejob||null:null;act2Setup(G,i);if(i>=0){placeStash(G,i);if(i===0&&myCar()!=='beater')placeOldCar();}G.track=LEVEL_TRACKS[b][RUNTRACK[b]%LEVEL_TRACKS[b].length];if(MUS.track!==G.track){MUS.track='';MUS.pending=null;}state='play';show(null);
 if(i<0){banner(missionName(id),'Clear the floor · Get back to the car');return;}
 banner(i===8?'ACT 3: CONDEMNED':i===3?'ACT 2: HOSTILE TAKEOVER':(i<3?'FLOOR '+(i+1):i<8?'FLOOR '+(i-2):i<11?'FLOOR '+(i-7):i<14?'FLOOR '+(i-10):'FLOOR '+(i-13))+': '+LEVELS[i].name,i===8?"Floor 1: Ocean Drive Demolition · Dorian Kade's wrecking crew":i===12?"Floor 2 · Vale's pilot is still at his table":i===3?'Floor 1: Vice Marina · Lex Sterling\'s smuggling hub':padMode?'Clear the floor · A grabs weapons · Get back to the car':touchMode?'Left thumb moves · right thumb aims &amp; attacks':'Clear the floor · E grabs weapons · Get back to the car');
 if(CHALLENGES[i]&&chStars(i)<CHALLENGES[i].length)setTimeout(()=>{if(G&&state==='play'&&levelIdx===i&&!G.def.hub&&G.time<4)banner('CHALLENGES',CHALLENGES[i].map((c,k)=>(chDone(i,k)?'\u2605 ':'\u2606 ')+c.n).join(' \u00b7 '));},2600);
 if(i===1&&!LEXMET){if(G.arrive)G.arrive.then=startCameo;else startCameo();}}
/* a fist fight (collecting late rent): the kit stays in the car. G.live keeps the whole kit and nothing is in your hand, so the job ends
   with exactly the kit you came with; the switch is off, there is nothing on the floor to pick up, and every guard is unarmed */
function fistsOnly(g){const p=g.player;g.fists=true;g.live=kitClone(kit());g.hand=null;if(p){p.weapon=null;p.rl=null;p.burstQ=0;}g.items.length=0;for(const e of g.enemies)e.weapon=null;}
function showDead(){G.cameo=null;G.lex=null;if(!G.def.hub){arm();myProg().couchBlood=1;saveProg();}state='dead';const k=G.killedBy;$('deadCause').textContent=DEATHNAME[k]||'KILLED';$('deadTip').textContent='TIP: '+pick(TIPS);
 let xp=0;if(!G.xpGiven){G.xpGiven=1;xp=runXP(G,false);awardXP(xp);}const pr=myProg();$('deadXP').innerHTML=(xp?'+'+xp+' XP · ':'')+'LEVEL '+pr.lvl+' <span style="opacity:.7">('+pr.xp+'/'+xpNeed(pr.lvl)+')</span>';
 syncRestartJob();vhsResults();if(pendingPerks>0)showPerkPick('dead');else show('sDead');}
const KNAME={goldgl:'Gold launcher',goldak:'Golden AK',golddeagle:'Golden Deagles',katana:'Katana',dual:'Dual pistols',fists:'Fists',bat:'Bat',knife:'Knife',machete:'Machete',exec:'Execution',door:'Door slam',throw:'Thrown',pistol:'Pistol',silenced:'Silenced',revolver:'.357',smg:'Uzi',m16:'M16',shotgun:'Shotgun',double:'Double barrel',colt45:'Colt .45',mac10:'MAC-10',spas12:'SPAS-12',mini14:'Mini-14',lever:'Lever action',hunter:'Scoped .30-06',golf:'Golf club'};
function finishLevel(){const g=G;if(g.stageManaged&&!stageFinal(g)){banner('STAGE COMPLETION UNSUPPORTED','Multi-stage finish, grade and payout policy is not enabled');return false;}state='results';if(g.twist==='ghost'&&!g.alarm&&!g.ghostPaid){g.ghostPaid=1;g.score+=GHOST_PAY;g.gpts=(g.gpts||0)+GHOST_PAY;}if(g.mod&&!g.modPaid){g.modPaid=1;g.score=Math.round(g.score*NIGHT_PAY);}ngpPay(g);const tb=timeBonus(g.time,levelIdx);const total=g.score+tb;g.take=total;totalScore+=total;totalKills+=g.kills;totalTime+=g.time;
 const gden=stageFoes(g)*700,gp=(g.gpts||0)+tb,ratio=gp/gden;const gr=GRADES.find(q=>ratio>q[1])[0];const gi=GRADES.findIndex(q=>q[0]===gr);const nextG=gi>0?GRADES[gi-1]:null;const rsty=g.execs>=2?'ruthless':g.heads>=2?'gore':(!g.taken&&g.shots&&g.hits/g.shots>=0.6)?'clean':'mixed';repRecord(g,rsty);g.style=rsty;runStyle[rsty]=(runStyle[rsty]||0)+1;
 const acc=g.shots?Math.round(Math.min(1,g.hits/g.shots)*100)+'%':'—';
 $('rStats').innerHTML=`DIFFICULTY<b>${Dd().name}</b><br>KILLS<b>${g.kills}</b><br>EXECUTIONS<b>${g.execs}</b><br>BEST COMBO<b>x${g.maxCombo}</b><br>HEADS TAKEN<b>${g.heads}</b><br>STYLE<b>${rsty.toUpperCase()}</b><br>REPUTATION<b>${repLine()}</b><br>STYLE BONUS<b style="color:#2de2e6">+$${fmt(g.styleB||0)}${g.multis||g.switches?` <span style="opacity:.7">(${g.multis||0} MULTI · ${g.switches||0} SWITCH-UP)</span>`:''}</b><br>BY WEAPON<b>${Object.entries(g.kb).sort((a,b)=>b[1]-a[1]).map(([k,v])=>(KNAME[k]||k)+' '+v).join(' · ')||'—'}</b><br>ACCURACY<b>${acc}</b><br>TIME<b>${mmss(g.time)}  (PAR ${mmss(parOf(levelIdx))})</b><br>KILL MONEY<b>$${fmt(g.score)}</b><br>SPEED BONUS<b>$${fmt(tb)}</b><br>TAKE HOME<b>$${fmt(total)}</b><br>GRADE POINTS<b style="color:#ffd36b">${fmt(gp)}${nextG?'  ·  '+nextG[0]+' AT '+fmt(Math.floor(nextG[1]*gden)+1):'  ·  TOP GRADE'}</b>`;
 let xp=0;if(!g.xpGiven){g.xpGiven=1;xp=runXP(g,true,gr);awardXP(xp);}const pr=myProg();{const a4=act4Results(g)||act5Results(g);$('rTitle').textContent=a4?a4.title:'FLOOR CLEAR';if(a4)$('rStats').innerHTML+=a4.html;}$('rStats').innerHTML+=(g.ngp?`<br>NEW GAME+<b style="color:#ffd36b">${'\u2605'.repeat(g.ngp)} · x${ngpMult(g.ngp)} $</b>`:'')+(g.twist==='ghost'?`<br>NO ALARM<b style="color:${g.alarm?'#ff8a95':'#7dff9a'}">${g.alarm?'THE ALARM WENT OFF':'+$'+fmt(GHOST_PAY)}</b>`:'')+(g.getaway?`<br>CLEAN GETAWAY<b style="color:#7dff9a">+$${fmt(ESC_PAY)}</b>`:'')+`<br>XP EARNED<b style="color:#ffd36b">+${xp}</b><br>LEVEL<b style="color:#ffd36b">${pr.lvl}  (${pr.xp}/${xpNeed(pr.lvl)})</b>`;
 if(g.sj){const s=sjState(g);g.sjPay=s.ok?sjPay(g.sj,levelIdx):0;$('rStats').innerHTML+=`<br>SIDE JOB<b style="color:${s.ok?'#7dff9a':'#ff8a95'}">${SIDEJOBS[g.sj].name} · ${s.ok?'PAID +$'+fmt(g.sjPay)+' (NO CUT)':'FAILED'}</b>`;}if(MISSIONS[MISSION]&&MISSIONS[MISSION].tenant!=null){const o=tenOwed(myProg(),MISSIONS[MISSION].tenant);$('rStats').innerHTML+=`<br>RENT COLLECTED<b style="color:#7dff9a">+$${fmt(o)}</b>`;}{const wl=wallet(),ct=missionIsCampaign(MISSION)?cutOf(total):0,ow=myProg().debt;$('rStats').innerHTML+=(ct?`<br>McWEY'S ${ow>0?'CUT':'SHARE'} (${mcPct(mcRate())})<b style="color:#ff8a95">-$${fmt(ct)}</b>`+(ow>0?`<br>STILL OWED<b style="color:#ff8a95">$${fmt(ow-ct)}</b>`:''):'')+`<br>WALLET<b style="color:#7dff9a">$${fmt(wl)} &rarr; $${fmt(wl+total-ct+(g.sjPay||0))}</b>`;}{const rec={g:gr,t:g.time,s:total,c:g.maxCombo,ch:CHARS[selIdx].id,d:SET.diff},camp=missionIsCampaign(MISSION),nr=camp&&g.mod?recordNight(levelIdx,g.mod,rec):null,mr=camp?null:recordMission(MISSION,g.variant,rec),nb=nr?nr.nb:camp?recordBest(levelIdx,rec):mr.nb,b=nr?nr.b:camp?JOBS.best[levelIdx]:mr.b;if(g.daily){const o=saveObject(JOBS.daily)&&JOBS.daily.d===g.daily?JOBS.daily:null;if(!o||GRANK(gr)<GRANK(o.g)||(gr===o.g&&g.time<o.t)){JOBS.daily={d:g.daily,g:gr,t:g.time,s:total};saveJobs();}g.dailyLine=dailyLine(g,gr);$('rStats').innerHTML+=`<br>DAILY JOB<b style="color:#ffd36b">${g.dailyLine} <button id="bCopyDaily" style="font:inherit;background:#24123a;color:#ffd36b;border:1px solid #ffd36b;cursor:pointer">COPY</button></b>`;}$('rStats').innerHTML+=`<br>${g.mod?'NIGHT 2 · '+NIGHT_MODS[g.mod].n+' BEST':'PERSONAL BEST'}<b style="color:#2de2e6">${b.g} · ${mmss(b.t)} · $${fmt(b.s)} · x${b.c}</b>`+(nb.length?`<br>NEW<b style="color:#ff5fb8">${nb.join(' · ')}</b>`:'');}if(missionIsCampaign(MISSION)){const cr=checkChallenges(levelIdx,g);$('rStats').innerHTML+='<br>CHALLENGES<b>'+cr.out.map(c=>`<span style="color:${c.ok?'#7dff9a':'#ff8a95'}">${c.ok?'\u2605':'\u2606'} ${c.n}${c.fresh?' +$'+fmt(CH_PAY):''}</span>`).join(' · ')+'</b>'+(cr.pay?`<br>CHALLENGE BONUS<b style="color:#7dff9a">+$${fmt(cr.pay)} TO WALLET</b>`:'');}chalResults(g,gr);vhsResults();G.grade=gr;$('rGrade').textContent=gr;{const cb=$('bCopyDaily');if(cb)cb.onclick=()=>{try{navigator.clipboard.writeText(G.dailyLine);cb.textContent='COPIED';}catch(e){cb.textContent='SELECT AND COPY';}};}$('bNextLvl').innerHTML='HEAD BACK HOME'+'<span class="padhint"> (A)</span>';if(pendingPerks>0)setTimeout(()=>{if(state==='results')showPerkPick('results');},900);show('sResults');sfx('cash');}
/* W1eB: grid-only checkpoints. Geometry, GPU batches, effects, projectiles and AI work
   queues are rebuilt, never retained. Mission totals live in the manager bag, not per-floor data. */
const STAGE_ENEMY=['id','x','z','a','hp','maxhp','alive','look','body','pers','weapon','headless','wounds','splat','down','vx','vz','rmul','spd','r','kind'];
const STAGE_ITEM=['x','z','type','ammo','vx','vz','rot','flying','fresh','flyT','age'];
const STAGE_DOOR=['i','th','w','pusher','build','locked','lockHp','breached'];
const STAGE_STATS=['T','time','score','kills','execs','shots','hits','heads','taken','gpts','styleB','multis','switches','glassBroken','maxCombo','combo','comboT','comboMax','multi','lastKT','lastKType','kb','loudShot','slams','slamK','lures'];
const STAGE_CELLS=['solid','furn','glass','pool','floorT','wallT','wh','topT','tint','glow','rug'];
function stageJSON(v,seen=new Set()){
 if(v===null||typeof v==='string'||typeof v==='boolean')return v;
 if(typeof v==='number'&&Number.isFinite(v))return v;
 if(!v||typeof v!=='object'||seen.has(v)||(!Array.isArray(v)&&Object.getPrototypeOf(v)!==Object.prototype))throw new TypeError('Stage data must be finite plain JSON');
 seen.add(v);const out=Array.isArray(v)?[]:{};for(const k of Reflect.ownKeys(v)){if(Array.isArray(v)&&k==='length')continue;if(typeof k!=='string'||k==='__proto__')throw new TypeError('Invalid stage data key');out[k]=stageJSON(v[k],seen);}seen.delete(v);return out;
}
function stagePick(o,keys){const out={};for(const k of keys)if(Object.prototype.hasOwnProperty.call(o,k))out[k]=stageJSON(o[k]);return out;}
function stageRecord(o,keys,label){if(!o||Array.isArray(o)||typeof o!=='object'||Object.keys(o).some(k=>!keys.includes(k)))throw new TypeError('Invalid '+label);}
function stageNumber(o,keys){for(const k of keys)if(!Number.isFinite(o[k]))throw new TypeError('Invalid stage number '+k);}
/* Missing sparse HP means uninitialized; the explicit tag preserves indestructible
   values without JSON's Infinity-to-null conversion. */
function stageHP(hp,nullable=false){if(hp==='indestructible'||nullable&&hp===null||Number.isFinite(hp)&&hp>=0)return hp==='indestructible'?Infinity:hp;throw new Error('Invalid stage durability HP');}
function stageDoor(d,i){
 stageRecord(d,STAGE_DOOR,'door snapshot');stageNumber(d,['th','w']);
 if(d.i!==undefined&&d.i!==i||!['','p','e','b'].includes(d.pusher))throw new Error('Invalid stable door snapshot');
 if(d.build!==undefined&&WORLD.materials.build(d.build).lockHp===undefined)throw new Error('Stage door build has no lock durability');
 for(const key of ['locked','breached'])if(d[key]!==undefined&&typeof d[key]!=='boolean')throw new Error('Invalid stage door '+key);
 if(Object.hasOwn(d,'lockHp')){stageHP(d.lockHp,true);if(d.build===undefined)throw new Error('Stage lock HP requires a door build');}
 if(d.breached===true&&(d.locked!==false||d.lockHp!==0))throw new Error('Invalid breached door snapshot');
}
function stageDurability(g,s,restore=false){
 const sparse=Object.hasOwn(s,'durability')?s.durability:[];if(!Array.isArray(sparse))throw new Error('Invalid sparse cell durability');
 const used=new Set(),solid=new Map(s.cells.map(d=>[d.i,d.solid??g.solid[d.i]])),targets=[];
 for(const d of sparse){
  stageRecord(d,['i','hp'],'cell durability');if(!Number.isInteger(d.i)||d.i<0||d.i>=g.W*g.H||used.has(d.i))throw new Error('Invalid sparse durability index');
  used.add(d.i);const hp=stageHP(d.hp);
  if(hp===0&&(solid.get(d.i)??g.solid[d.i]))throw new Error('Zero durability requires an inactive cell');
  if(restore){const p=g.wst.panels[g.wst.legacyPanel[d.i]],c=p&&g.wst.cells[p.c0];if(!c||p.ref!==d.i)throw new Error('Durability adapter identity changed');targets.push([c,hp]);}
 }
 if(restore)for(const [c,hp] of targets)c.hp=hp;
}
function stageRestoreDurability(g,s){
 s.doors.forEach(stageDoor);
 stageDurability(g,s,true);
 s.doors.forEach((d,i)=>{for(const key of ['build','locked','lockHp','breached'])if(Object.hasOwn(d,key))g.doors[i][key]=key==='lockHp'?stageHP(d[key],true):d[key];});
}
function stageStats(g){return stagePick(g,STAGE_STATS);}
function stageBag(b){stageRecord(b,STAGE_STATS,'stage mission stats');stageJSON(b);for(const k of Object.keys(b))if(!['kb','lastKType'].includes(k)&&!Number.isFinite(b[k]))throw new TypeError('Invalid mission stat '+k);
 if(b.kb){stageRecord(b.kb,Object.keys(b.kb),'weapon tallies');for(const n of Object.values(b.kb))if(!Number.isFinite(n)||n<0)throw new TypeError('Invalid weapon tally');}if(b.lastKType!==undefined&&typeof b.lastKType!=='string')throw new TypeError('Invalid last weapon');return b;}
function stageManager(id){
 const m=MISSIONS[id];if(!m||!m.stageDefs)throw new Error('Missing stage definitions; legacy fallback is disabled');
 return WORLD.stageRun({id,stages:m.stages,start:m.start},sid=>{
  const raw=m.stageDefs[sid];if(!raw)throw new Error('Missing stage definition '+sid);
  const {def,...descriptor}=raw;return descriptor;
 },{maxStageBytes:65536});
}
function stageRelease(g){if(!g)return;for(const key of ['staticB','decalB'])if(g[key]?.buf){gl.deleteBuffer(g[key].buf);g[key].buf=null;}}
function stageCapture(g,armour=g.player.armor){
 if(g.obj||g.fin||g.cine||g.npcs.length||g.trigs.length||g.cash.length||g.items.some(it=>it.flying))throw new Error('Unsupported stage objective, NPC, cash lure or flying item state');
 if(g.plan){const s=stageJSON({v:2,kind:'plan',player:{...stagePick(g.player,['x','z','a']),armor:armour},enemies:g.enemies.map(e=>stagePick(e,STAGE_ENEMY)),items:g.items.map(it=>stagePick(it,STAGE_ITEM)),doors:g.doors.map((d,i)=>({i,th:d.th,w:d.w,pusher:d.pusher,slide:d.slide}))});
  stageHydrate(g,s,false);return s;}
 const cells=[];for(let i=0;i<g.W*g.H;i++){const d={i};for(const k of STAGE_CELLS)if(g[k][i]!==g.stageBase[k][i])d[k]=g[k][i];if(Object.keys(d).length>1)cells.push(d);}
 if(!g.wst||g.wst.legacy!==g)throw new Error('Stage durability requires its owning grid adapter');
 const durability=[];for(const c of g.wst.cells)if(c.hp!==null){const p=g.wst.panels[c.panel];durability.push({i:p.ref,hp:c.hp===Infinity?'indestructible':c.hp});}
 const doors=g.doors.map((d,i)=>{const out={i,...stagePick(d,STAGE_DOOR.filter(k=>k!=='i'&&k!=='lockHp'))};if(Object.hasOwn(d,'lockHp'))out.lockHp=d.lockHp===Infinity?'indestructible':d.lockHp;return out;});
 const s=stageJSON({v:1,W:g.W,H:g.H,player:{...stagePick(g.player,['x','z','a']),armor:armour},enemies:g.enemies.map(e=>stagePick(e,STAGE_ENEMY)),items:g.items.map(it=>stagePick(it,STAGE_ITEM)),doors,cells,durability});
 stageHydrate(g,s,false);return s;
}
function stageHydrate(g,s,apply=true){
 if(apply)stageHydrate(g,s,false);
 const plan=!!g.plan;stageJSON(s);
 if(plan){stageRecord(s,['v','kind','player','enemies','items','doors'],'plan snapshot');if(s.v!==2||s.kind!=='plan')throw new Error('Plan snapshot layout changed');}
 else stageRecord(s,['v','W','H','player','enemies','items','doors','cells','durability'],'grid snapshot');
 if(plan&&(!Array.isArray(s.enemies)||s.enemies.length!==g.enemies.length||!Array.isArray(s.doors)||s.doors.length!==g.doors.length||!Array.isArray(s.items)))throw new Error('Plan snapshot layout changed');
 if(!plan&&(s.v!==1||s.W!==g.W||s.H!==g.H||!Array.isArray(s.enemies)||s.enemies.length!==g.enemies.length||!Array.isArray(s.doors)||s.doors.length!==g.doors.length||!Array.isArray(s.items)||!Array.isArray(s.cells)))throw new Error('Grid snapshot layout changed');
 stageRecord(s.player,['x','z','a','armor'],'entry player');stageNumber(s.player,['x','z','a','armor']);if(s.player.armor<0)throw new Error('Invalid stage armour');if(apply)Object.assign(g.player,stagePick(s.player,['x','z','a']));
 const weapon=w=>{if(w===null)return;stageRecord(w,['type','ammo'],'enemy weapon');if(!WD[w.type]||!Number.isFinite(w.ammo)||w.ammo<0)throw new Error('Invalid stage weapon');};
 s.enemies.forEach((e,i)=>{stageRecord(e,STAGE_ENEMY,'enemy snapshot');stageNumber(e,['id','x','z','a','hp','maxhp','r','spd','rmul','vx','vz','down']);if(e.id!==g.enemies[i].id||typeof e.alive!=='boolean'||typeof e.headless!=='boolean'||!['rush','careful','flank'].includes(e.pers)||!plainObj(e.look)||!Array.isArray(e.wounds))throw new Error('Invalid stable enemy snapshot');weapon(e.weapon);if(apply)Object.assign(g.enemies[i],stageJSON(e));});
 s.items.forEach(it=>{stageRecord(it,STAGE_ITEM,'item snapshot');stageNumber(it,['x','z','ammo','vx','vz','rot','flyT']);if(!WD[it.type]||it.ammo<0||it.flying!==false||typeof it.fresh!=='boolean')throw new Error('Invalid grounded item snapshot');});
 if(apply)g.items=stageJSON(s.items);
 s.doors.forEach((d,i)=>{if(plan){stageRecord(d,['i','th','w','pusher','slide'],'plan door snapshot');stageNumber(d,['th','w','slide']);const sl=g.doors[i].kind==='slide';if(d.i!==i||!['','p','e','b'].includes(d.pusher)||Math.abs(d.th)>1.57||d.slide<0||d.slide>1||(sl?d.th!==0||d.w!==0:d.slide!==0))throw new Error('Invalid stable door snapshot');}else stageDoor(d,i);if(apply)Object.assign(g.doors[i],stagePick(d,plan?['th','w','pusher','slide']:['th','w','pusher']));});
 if(plan)return;
 const used=new Set();for(const d of s.cells){stageRecord(d,['i',...STAGE_CELLS],'world delta');if(!Number.isInteger(d.i)||d.i<0||d.i>=g.W*g.H||used.has(d.i)||Object.keys(d).length<2)throw new Error('Invalid world delta index');used.add(d.i);
  for(const k of STAGE_CELLS)if(k in d){const n=d[k];if(!Number.isFinite(n)||k!=='wh'&&(!Number.isInteger(n)||n<-128||n>255)||['solid','glass','pool','rug'].includes(k)&&![0,1].includes(n))throw new Error('Invalid world delta '+k);if(apply)g[k][d.i]=n;}}
 stageDurability(g,s);
}
function stageBuild(id,token,snapshot){
 const desc=token.desc,raw=MISSIONS[id].stageDefs[token.to],def=raw?.def,b=missionBase(id);
 if(!raw||raw.id!==desc.id||raw.kind!==desc.kind||raw.rev!==desc.rev)throw new Error('Stage descriptor changed; reload or migrate explicitly');
 if(desc.kind!=='grid'&&desc.kind!=='plan')throw new Error('Unsupported playable stage kind '+desc.kind);
 if(desc.backdrop.length)throw new Error('Stage backdrops require W2c');
 if(desc.kind==='plan')return planStageBuild(id,token,snapshot,raw,b);
 stageRecord(def,['name','map','wall','floor','legend','sofa','noCar','hardhat','boss','front','exit'],'grid definition');
 if(!Array.isArray(def.map)||!def.map.length||!def.map.every(r=>typeof r==='string')||def.map.join('').split('P').length!==2)throw new Error('Grid stage requires exactly one player spawn');
 for(const c of def.map.join(''))if(!isW(c)&&!Object.prototype.hasOwnProperty.call(FLOORCH,c)&&!FURN[c]&&!Object.prototype.hasOwnProperty.call(EKIND,c)&&!IKIND[c]&&![' ','P','C','D','@','*','r','%','X'].includes(c)&&!def.legend?.[c])throw new Error('Unsupported grid stage glyph '+c);
 for(const lg of Object.values(def.legend||{}))if(lg.npc||lg.trig)throw new Error('Stage NPCs and hub triggers are unsupported');
 /* loadLevel reads MISSION (bonus-job twists: Pesos, the kid, the arena, the boss rush, Empire turf). It must be the mission being
    built, not the last one played: a Pesos or arena run before Kade Tower gave the Kade site that job's objective, and the stage was refused */
 const prev=G,idx=levelIdx,mis=MISSION;let fresh;
 try{
  levelIdx=b;MISSION=id;fresh=loadLevel(b,def,true);fresh.stageManaged=true;fresh.sid=token.to;fresh.mission=id;
  fresh.panes=[];for(let z=0;z<fresh.H;z++)for(let x=0;x<fresh.W;x++)if(fresh.rows[z][x]==='%'){fresh.panes.push({x:x+.5,z:z+.5,ix:x,iz:z});fresh.solid[z*fresh.W+x]=1;}
  fresh.stageBase=Object.fromEntries(STAGE_CELLS.map(k=>[k,fresh[k].slice()]));
  if(snapshot)stageHydrate(fresh,snapshot);
  // Original grid walls have no floor tile; a destroyed wall exposes the stage floor.
  for(const d of snapshot?.durability||[])if(d.hp===0&&!fresh.solid[d.i]&&fresh.floorT[d.i]<0)fresh.floorT[d.i]=def.floor||1;
  fresh.panes=fresh.panes.filter(q=>fresh.solid[q.iz*fresh.W+q.ix]);fresh.glassSet=new Set(fresh.panes.map(q=>q.iz*fresh.W+q.ix));
  fresh.wst=WORLD.fromCells(fresh);
  if(snapshot)stageRestoreDurability(fresh,snapshot);
  const p=fresh.player,a=token.arrival;if(a){p.x=a.at[0];p.z=a.at[1];if(a.dir!==null)p.a=a.dir;}
  if(!Number.isFinite(p.maxhp)||p.maxhp<=0||!WORLD.clear(fresh.wst,p.x,p.z,p.x,p.z,p.r)||fresh.doors.some(d=>{const end=doorEnd(d);return segDist(p.x,p.z,d.hx,d.hz,end[0],end[1])<p.r;}))throw new Error('Stage arrival lacks bounds/body clearance');
  fresh.cam.x=p.x;fresh.cam.z=p.z-1;fresh.stairLatch=new Set(desc.stairs.filter(s=>Math.hypot(p.x-s.at[0],p.z-s.at[1])<=s.r).map(s=>s.id));
  markZones(fresh);buildStatic(fresh);buildRadar(fresh);computeFlow();return fresh;
 }catch(e){stageRelease(fresh||G!==prev&&G);throw e;}finally{G=prev;levelIdx=idx;MISSION=mis;}
}
/* W2f plan stages: WORLD.compile(PLAN.fromPlan(PLAN.playable(plan))) is authoritative for collision, sight, rays and
   pathing; loadLevel only builds a synthetic compatibility grid (walls/ground raster) for radar, decals and particles.
   Refused: locked doors and cover hugging (sliders auto-open on approach); civilians, item/exit spawns, objectives and stashes unless def.preview. */
const PLAN_ROLE_WEAPON={lookout:'pistol',dealer:'pistol',patrol:'bat',cook:'knife',guard:'shotgun',counter:'smg',crew:'pistol',bodyguard:'double',boss:'m16'};
function planStageBuild(id,token,snapshot,raw,b){
 const def=raw.def;stageRecord(def,['plan','stage','preview'],'plan definition');if(def.preview!==undefined&&def.preview!==true)throw new TypeError('Invalid plan definition');
 if(typeof PLAN==='undefined'||typeof MESH==='undefined'||typeof PLANS==='undefined'||!PLANS[def.plan]||def.stage!==token.to)throw new Error('Unknown plan stage '+def.plan+'/'+def.stage);
 const P=PLAN.playable(PLANS[def.plan]),S=P.stages[def.stage];if(!S)throw new Error('Unknown plan stage '+def.plan+'/'+def.stage);
 const o=PLAN.fromPlan(P,def.stage),st=WORLD.compile(o.stage);
 if(st.doors.some(d=>d.locked===true||!['door','double','slide'].includes(d.kind)))throw new Error('Plan stage locked/unknown doors are unsupported');
 for(const it of o.extras.items)if(!it||!WD[it.type]||!Array.isArray(it.at))throw new Error('Unsupported plan stage item');
 // civilians, item/exit spawns, objectives and stashes are not wired yet: only a dev preview def may drop them
 const unsup=[...(S.spawns||[]).filter(s=>!['player','enemy','arrive'].includes(s.kind)),...o.extras.obj,...o.extras.stash].map(x=>x.id);
 if(unsup.length&&def.preview!==true)throw new Error('Unsupported plan stage content '+unsup.join(','));
 const ps=(S.spawns||[]).find(s=>s.kind==='player'),arr=token.arrival||(S.spawns||[]).find(s=>s.kind==='arrive'),at=ps?ps.at:arr&&arr.at;
 if(!at)throw new Error('Plan stage has no player spawn or arrival');
 const GW=Math.ceil(st.bounds[2])+1,GH=Math.ceil(st.bounds[3])+1,C=PLAN.cells(st,GW,GH),pc=Math.floor(at[0]),pz=Math.floor(at[1]);
 if(pc<1||pz<1||pc>GW-2||pz>GH-2)throw new Error('Plan stage spawn outside the compatibility grid');
 const map=[];for(let z=1;z<GH-1;z++){let r='';for(let x=1;x<GW-1;x++){const i=z*GW+x;r+=x===pc&&z===pz?'P':C.solid[i]?'#':C.ground[i]?'.':' ';}map.push(r);}
 const gdef={name:'plan:'+def.plan+'/'+def.stage,map,wall:1,floor:1};
 /* loadLevel reads MISSION (bonus-job twists: Pesos, the kid, the arena, the boss rush, Empire turf). It must be the mission being
    built, not the last one played: a Pesos or arena run before Kade Tower gave the Kade site that job's objective, and the stage was refused */
 const prev=G,idx=levelIdx,mis=MISSION;let fresh;
 try{
  levelIdx=b;MISSION=id;fresh=loadLevel(b,gdef,true);fresh.stageManaged=true;fresh.sid=token.to;fresh.mission=id;
  if(fresh.W!==GW||fresh.H!==GH)throw new Error('Plan compatibility grid size mismatch');
  fresh.wh.set(C.wh);fresh.furn.fill(0);fresh.panes=[];fresh.glassSet=new Set();fresh.lights=[];fresh.deco=[];
  fresh.wst=st;fresh.doors=st.doors;fresh.plan={id:def.plan,stage:def.stage,nav:null,field:null,propH:new Map(st.props.map(p=>[p.ref??p.id,p.h]))};
  const p=fresh.player;p.x=at[0];p.z=at[1];if(ps&&ps.a!==undefined)p.a=ps.a;
  for(const s of S.spawns||[])if(s.kind==='enemy')makeEnemy(fresh,gdef,b,PLAN_ROLE_WEAPON[s.role]||'pistol',false,s.at[0],s.at[1],s.a);
  for(const it of o.extras.items)makeItem(fresh,it.type,it.at[0],it.at[1]);
  if(snapshot)stageHydrate(fresh,snapshot);
  const a=token.arrival;if(a){p.x=a.at[0];p.z=a.at[1];if(a.dir!==null&&a.dir!==undefined)p.a=a.dir;}
  if(!Number.isFinite(p.maxhp)||p.maxhp<=0||!WORLD.clear(st,p.x,p.z,p.x,p.z,p.r)||fresh.doors.some(d=>{const s=doorStart(d),end=doorEnd(d);return segDist(p.x,p.z,s[0],s[1],end[0],end[1])<p.r+(d.half||0);}))throw new Error('Stage arrival lacks bounds/body clearance');
  for(const c of [p,...fresh.enemies]){c._pw=st;c._px=c.x;c._pz=c.z;}
  fresh.cam.x=p.x;fresh.cam.z=p.z-1;fresh.stairLatch=new Set(token.desc.stairs.filter(s=>Math.hypot(p.x-s.at[0],p.z-s.at[1])<=s.r).map(s=>s.id));
  const old=fresh.staticB;if(old.buf){gl.deleteBuffer(old.buf);old.buf=null;}
  fresh.staticB=new Batch();MESH.build(st,{uv:t=>TUV[t],white:WUV,tint:surfTint,pick:surfPick,finish:o.extras.finish},fresh.staticB);fresh.staticB.upload(true);
  buildRadar(fresh);computeFlow();return fresh;
 }catch(e){stageRelease(fresh||G!==prev&&G);throw e;}finally{G=prev;levelIdx=idx;MISSION=mis;}
}
function stageKitCheck(k){
 if(!kitShape(k)||k.guns.length!==2||![0,1].includes(k.active))throw new Error('Invalid stage loadout');
 stageJSON(k);for(const s of k.guns)if(s&&(!isGunT(s.type)||!Number.isInteger(s.mag)||s.mag<0||s.mag>WD[s.type].mag))throw new Error('Invalid stage gun');
 if(k.melee!==null&&!isMeleeT(k.melee)||k.armour&&(!ARMOUR[k.armour.type]||!Number.isInteger(k.armour.plates)||k.armour.plates<0))throw new Error('Invalid stage armour/melee');
}
function stageActivate(g,manager,kit,hp,bag,armour){
 G=g;levelIdx=missionBase(g.mission);MISSION=g.mission;JOBPICK=null;HUBMODE='in';
 g.stageRun=manager;g.runOwner=myProg().run;g.variant=myProg().run.var;g.clear=missionClear(MISSION,g.variant);Object.assign(g,stageJSON(bag));g.sj=missionIsCampaign(MISSION)?myProg().sidejob||null:null;
 applyLoadout(kit);g.player.hp=hp;g.player.armor=armour;g.track=LEVEL_TRACKS[levelIdx][RUNTRACK[levelIdx]%LEVEL_TRACKS[levelIdx].length];state='play';show(null);if(!stageIntro(g))banner(missionName(MISSION)+' · '+g.sid,(g.plan?'Plan':'Grid')+' stage · completion policy not enabled');
}
let STAGE_REFUSED=null;function stageFailure(e){STAGE_REFUSED=e&&e.message||'Stage load refused';banner('STAGE LOAD REFUSED',e.message);return false;}
function startGridMission(id){
 const r=myProg().run;return enterStage(r?.mission===id?r.stage:missionStart(id),null,id);
}
function enterStage(id,arrive=null,startingMission=null){
 const mission=startingMission||MISSION,raw=MISSIONS[mission]?.stageDefs?.[id];
 if(!raw)return stageFailure(new Error('Missing stage definition '+id+'; legacy fallback is disabled'));
 if(raw.kind!=='grid'&&!(raw.kind==='plan'&&typeof raw.def?.plan==='string'&&typeof PLANS!=='undefined'&&Object.hasOwn(PLANS,raw.def.plan)))return stageFailure(new Error('Unsupported playable stage kind '+raw.kind));
 return startingMission?startGridRun(startingMission,arrive):enterGridStage(id,arrive);
}
function startGridRun(id,arrive=null){
 let fresh;try{
  const p=myProg(),old=p.run,manager=stageManager(id),existing=old&&old.mission===id,moved=existing&&old.moved===1;if(moved)delete old.moved;
  if(existing&&old.st){manager.decode(old.st);if(manager.current!==old.stage||!manager.active)throw new Error('Run stage/checkpoint mismatch');}
  if(existing&&old.stage!==missionStart(id)&&!old.st)throw new Error('Stage entry snapshot missing');
  const r=existing?kitClone(old):{v:KIT_V,mission:id,stage:missionStart(id),entryKit:kitClone(p.kit),stageKit:kitClone(p.kit),t:Date.now()};
  if(!missionVariantOK(id,r.var))r.var=missionVariant(id,missionCtx());
  if(!missionIsCampaign(id)&&!(Number.isInteger(r.ret)&&r.ret>=0&&r.ret<CAMPAIGN_LEN))r.ret=Number.isInteger(NEXTJOB)?NEXTJOB:Math.min(JOBS.sel,JOBS.top);
  const retry=manager.active?manager.retry():null,token=manager.prepare(r.stage,arrive),bag=stageBag(retry?retry.bag:{});
  stageKitCheck(r.stageKit);ARR_GO=missionIsCampaign(id)&&r.stage===missionStart(id)&&MISSIONS[id].stageDefs?.[r.stage]?.kind==='grid'&&!window.NOARRIVE?missionBase(id):null;fresh=stageBuild(id,token,retry?.snapshot||null);ARR_GO=null;
  if(!retry&&p.gift&&WD[p.gift])fresh.items.push({x:fresh.player.x+0.7,z:fresh.player.z,type:p.gift,ammo:WD[p.gift].ammo||0,vx:0,vz:0,rot:0.6,flying:false,fresh:false,flyT:0});
  const entry=stageCapture(fresh,retry?retry.snapshot.player.armor:fresh.player.armor+(r.stageKit.armour?.plates||0)),hp=Number.isFinite(r.stageHp)&&r.stageHp>0?r.stageHp:fresh.player.maxhp;
  const envelope=manager.preview(token,retry?.snapshot||null,entry,bag);
  r.st=envelope;r.stageHp=hp;r.t=Date.now();if(existing)Object.assign(old,r);else p.run=r;saveProg();
  stageActivate(fresh,manager,r.stageKit,hp,bag,entry.player.armor);manager.commit(token,retry?.snapshot||null,entry,bag);clearInterval(typeT);
  if(moved)banner(missionName(id)+' WAS REBUILT','This floor changed since you saved. Starting again from the beginning, with everything you brought.');return true;
 }catch(e){ARR_GO=null;stageRelease(fresh);return stageFailure(e);}
}
function stageCanLeave(g){return !!(g&&g===G&&g.stageManaged&&g.stageRun?.active&&g.mission===MISSION&&myProg().run===g.runOwner&&myProg().run?.mission===MISSION&&myProg().run.stage===g.sid&&g.player.alive&&Number.isFinite(g.player.hp)&&g.player.hp>0&&!g.player.ex&&!(g.player.exec>0)&&!g.done&&!g.fin&&!g.cine&&!g.cameo);}
/* A floor change must never be refused over fight leftovers. stageSettle puts anything the strict snapshot would reject into a state it
   accepts (things in the air land, odd numbers become safe ones); it only runs after a strict attempt has failed. */
function stageSettle(g){
 const num=(o,k,d=0)=>{if(!Number.isFinite(o[k]))o[k]=d;};
 g.cash=[];g.items=g.items.filter(it=>it&&WD[it.type]&&Number.isFinite(it.x)&&Number.isFinite(it.z));
 for(const it of g.items){it.flying=false;it.fresh=!!it.fresh;for(const k of ['ammo','vx','vz','rot','flyT'])num(it,k);if(it.ammo<0)it.ammo=0;if('age' in it)num(it,'age');}
 for(const d of g.doors){if(!['','p','e','b'].includes(d.pusher))d.pusher='';num(d,'th');num(d,'w');if(g.plan){d.th=clamp(d.th,-1.57,1.57);if('slide' in d){num(d,'slide');d.slide=clamp(d.slide,0,1);}}
  if(Object.hasOwn(d,'lockHp')&&d.lockHp!==null&&d.lockHp!==Infinity&&!(d.lockHp>=0))d.lockHp=0;if(d.breached===true){d.locked=false;d.lockHp=0;}}
 for(const e of g.enemies){for(const k of ['x','z','a','vx','vz','down'])num(e,k);num(e,'maxhp',1);num(e,'r',0.3);num(e,'spd',1);num(e,'rmul',1);if(!Number.isFinite(e.hp)){e.hp=0;e.alive=false;}
  if(!['rush','careful','flank'].includes(e.pers))e.pers='rush';if(!Array.isArray(e.wounds))e.wounds=[];
  if(e.weapon){if(!WD[e.weapon.type])e.weapon=null;else{e.weapon={type:e.weapon.type,ammo:Number.isFinite(e.weapon.ammo)&&e.weapon.ammo>0?e.weapon.ammo:0};}}else e.weapon=null;}
 for(const k of STAGE_STATS)if(Object.hasOwn(g,k)){if(k==='kb'){if(!g.kb||typeof g.kb!=='object'||Array.isArray(g.kb))g.kb={};for(const w of Object.keys(g.kb))if(!(g.kb[w]>=0)||!Number.isFinite(g.kb[w]))g.kb[w]=0;}
  else if(k==='lastKType'){if(typeof g.lastKType!=='string')delete g.lastKType;}else if(!Number.isFinite(g[k]))g[k]=0;}
 const p=g.player;for(const k of ['x','z','a'])num(p,k);num(p,'armor');if(p.armor<0)p.armor=0;
}
function stageNote(e,step){try{console.info('Stage change, '+step+': '+e.message);localStorage.setItem('nvStageErr',JSON.stringify({t:Date.now(),step,msg:String(e.message).slice(0,300)}));}catch(_){}}
function enterGridStage(to,arrive=null){
 const prev=G;let fresh,last;
 /* 0 = strict; 1 = after settling fight leftovers; 2 = carry this floor as it was when you walked in (only where no stair leads back to it, so only its guard count is ever read again) */
 const back=MISSIONS[MISSION]?.stages?.some(sid=>{try{return prev.stageRun.describe(sid).stairs.some(s=>s.to===prev.sid);}catch(e){return true;}});
 for(let mode=0;mode<(back?2:3);mode++){fresh=null;
  try{
   if(!stageCanLeave(prev))throw new Error('Stage checkpoint requires the live, alive owning player');
   if(mode>0)stageSettle(prev);
   const manager=prev.stageRun,r=myProg().run,token=manager.prepare(to,arrive);
   let leaving,bag;
   if(mode<2){leaving=stageCapture(prev);bag=stageBag(stageStats(prev));}
   else{leaving=manager.retry().snapshot;try{bag=stageBag(stageStats(prev));}catch(e){bag=stageBag(stageJSON(manager.retry().bag));}}
   const held=kitFromPlay();stageKitCheck(held.kit);fresh=stageBuild(MISSION,token,token.snapshot);
   const entry=stageCapture(fresh,prev.player.armor),hp=prev.player.hp,envelope=manager.preview(token,leaving,entry,bag);
   G=prev;r.st=envelope;r.stageHp=hp;runStage(to);
   stageActivate(fresh,manager,r.stageKit,hp,bag,entry.player.armor);manager.commit(token,leaving,entry,bag);stageRelease(prev);return true;
  }catch(e){G=prev;stageRelease(fresh);last=e;stageNote(e,['first try','after tidying the floor','carrying the floor as entered'][mode]);if(!stageCanLeave(prev))break;}
 }
 return stageFailure(last);
}
/* Multi-stage finish (W14): a stage with no stairs out is its mission's last. The floor clears and finishes there and is graded
   on every enemy in the stages this run actually entered; the run's carried stats already hold the time, score and kills. */
function stageFinal(g){return !!(g&&g.stageManaged&&g.stageRun&&!g.stageRun.describe(g.sid).stairs.length);}
function stageMayFinish(g){return !g.stageManaged||stageFinal(g);}
function stageSeen(g,sid){return !!(g.stageRun&&Object.hasOwn(g.stageRun.encode().states,sid));}
function stageFoes(g){if(!g.stageManaged||!g.stageRun)return g.enemies.length;let n=0;for(const v of Object.values(g.stageRun.encode().states))n+=v.data.enemies.length;return n;}
/* c2 Coral Tower (stage defs in missions.js): the lobby guard with the silenced pistol carries the elevator keycard; the stairs are
   always open. Coming up the elevator alerts the penthouse; coming up the stairs doesn't. Keycard state lives on the stage's G, so a
   retry from the lobby's entry checkpoint starts without it. */
const isTower=g=>!!(g&&g.stageManaged&&(g.mission==='c2'||g.mission==='c10'));const isKade=g=>!!(g&&g.stageManaged&&g.mission==='c10');
function stageGoal(g){{const a=act1Goal(g)||act45Goal(g)||act4Goal(g)||act5Goal(g);if(a)return a;}if(!isTower(g))return null;if(isKade(g))return g.sid==='site'?(g.keycard?'TAKE THE HOIST UP':'GET TO THE TOP'):g.sid==='stair'?'CLIMB TO THE TOP':null;return g.sid==='lobby'?(g.keycard?'TAKE THE ELEVATOR UP':'GET TO THE PENTHOUSE'):g.sid==='stair'?'CLIMB TO THE PENTHOUSE':null;}
function stageLocked(g,s){return act45Locked(g,s)||act4Locked(g,s)||act5Locked(g,s)||isTower(g)&&s.id==='elev'&&!g.keycard;}
function stageLockHint(g){const T=g.T||0;if(T<(g.lockT||0))return;g.lockT=T+2.5;if(act45LockHint(g)){sfx('blip');return;}if(isHangar(g)){act4LockHint(g);sfx('blip');return;}if(act5LockHint(g)){sfx('blip');return;}popup(g.player.x,g.player.z,isKade(g)?'THE HOIST NEEDS THE FOREMAN\'S KEY':'ELEVATOR NEEDS A KEYCARD','#ff8a95');sfx('blip');}
function stageIntro(g){act1Intro(g);act45Intro(g);if(act4Intro(g)||act5Intro(g))return true;if(!isTower(g))return false;
 if(isKade(g)){if(g.sid==='site')banner('KADE TOWER','The hoist needs the foreman\'s key. The stairs are open, and they are long.');else if(g.sid==='stair')banner('STEEL STAIRS','Hard hats on every landing.');else{placeStash(g,10);if(stageSeen(g,'stair'))banner('THE TOP FLOOR','You came up the stairs. Kade does not know yet.');else{g.ambush=0.4;banner('THE TOP FLOOR','The hoist doors open. Kade was watching the lift.');}}return true;}
 if(g.sid==='lobby')banner('CORAL TOWER LOBBY','The elevator needs the keycard from the security office. The stairs are open.');
 else if(g.sid==='stair')banner('STAIRWELL','The service level is above you. One guard per landing.');
 else{placeStash(g,2);if(stageSeen(g,'stair'))banner('THE PENTHOUSE','The back stairs come up in the bedroom. Nobody saw you.');else{g.ambush=0.4;banner('THE PENTHOUSE','The doors open. They were waiting.');}}
 return true;}
/* Kade Tower top floor: a crane drops a load down a red lane (it crushes the player and any hard hat in it), and at half health Kade calls three more hard hats up the hoist */
/* KADE'S SECOND ACT: a yellow crane console in the top floor's corner. Grab it (CRANE on touch) and the next load drops down Kade's
   lane instead of yours: a yellow lane, and if he is still in it when it lands he takes a third of his health. 12 s cooldown. */
const craneLeverAt=g=>({x:2.5,z:g.H-2.5}); /* bottom-left corner: the stairs come up in the top-left one */
function craneLever(p){const g=G;if(!isKade(g)||g.sid!=='pent'||!g.boss||!g.boss.alive)return false;const L=craneLeverAt(g);if(Math.hypot(p.x-L.x,p.z-L.z)>1.4)return false;
 if(g.leverT>0){popup(L.x,L.z,'CRANE RESETTING','#ffd36b');return true;}const c=g.crane||(g.crane={t:3,ph:0,x:g.W/2,w:2.4});
 g.bossSeen=true;c.ph=1;c.t=1.1;c.x=clamp(g.boss.x,3,g.W-4);c.mine=1;g.leverT=12;sfx('blip');banner('CRANE OVERRIDE','The load is coming down on Kade');return true;}
function kadeStage(dt,g,p){if(g.leverT>0)g.leverT-=dt;if(g.sid!=='pent'||!g.boss||!g.boss.alive||!g.bossSeen)return;const b=g.boss,c=g.crane||(g.crane={t:3,ph:0,x:g.W/2,w:2.4});c.t-=dt;
 if(c.ph===0&&c.t<=0){c.ph=1;c.t=1.5;c.x=clamp(p.x+rnd(-2,2),3,g.W-4);sfx('blip');}
 else if(c.ph===1&&c.t<=0){c.ph=2;c.t=0.7;shake(0.5);sfx('boss');
  if(p.alive&&Math.abs(p.x-c.x)<c.w/2)hurtPlayer([0,1],'boss');
  for(const e of g.enemies)if(e.alive&&!e.boss&&Math.abs(e.x-c.x)<c.w/2)hitEnemy(e,'fists',[0,1],3);
  if(c.mine&&b.alive&&Math.abs(b.x-c.x)<c.w/2){const d=Math.ceil(b.maxhp/3);popup(b.x,b.z,'CRUSHED! -'+d,'#ffd36b');shake(0.8);if(b.hp<=d)killEnemy(b,'fists',[0,1]);else hitEnemy(b,'fists',[0,1],d);}}
 else if(c.ph===2&&c.t<=0){c.mine=0;c.ph=0;c.t=b.hp<=b.maxhp/2?4:6;}
 if(!g.kP2&&b.hp<=b.maxhp/2){g.kP2=1;banner('KADE CALLS FOR HELP','Hard hats up the hoist');const dead=lexFate()==='dead';if(lexFate()==='spared')setTimeout(()=>{if(G===g&&state==='play')popup(g.player.x,g.player.z-0.5,'LEX: "HE PANICS. HIT HIM HARD!"','#7dff9a');},1500);for(const [x,z] of [[5.5,2.5],[g.W-5.5,2.5],[g.W/2,g.H-3.5],...(dead?[[g.W/2-4,2.5],[g.W/2+4,2.5]]:[])]){const e=makeEnemy(g,g.def,8,'bat',false,x,z);e.state='chase';e.seeT=0;}}}
function updateStage(dt){const g=G;stairTick(g);act45Tick(dt);act4Tick(dt);act5Tick(dt);act1Tick(dt);act2Tick(dt);act3Tick(dt);if(!isTower(g))return;const p=g.player;
 if(g.ambush>0&&(g.ambush-=dt)<=0)alertNoise(p.x,p.z,12,'elev');
 if(isKade(g))kadeStage(dt,g,p);
 if(g.sid!==(isKade(g)?'site':'lobby')||g.keycard)return;
 if(g.keyEn===undefined)g.keyEn=g.enemies.find(e=>e.weapon&&e.weapon.type==='silenced')||null;
 if(!g.key&&g.keyEn&&!g.keyEn.alive){g.key={x:g.keyEn.x,z:g.keyEn.z};popup(g.key.x,g.key.z,isKade(g)?'HOIST KEY DROPPED':'KEYCARD DROPPED','#ffd36b');}
 if(g.key&&p.alive&&Math.hypot(p.x-g.key.x,p.z-g.key.z)<0.8){g.keycard=true;g.key=null;sfx('cash');popup(p.x,p.z,isKade(g)?'HOIST KEY  -  THE HOIST IS OPEN':'KEYCARD  -  THE ELEVATOR IS OPEN','#7dff9a');}}
function drawStage(B,g){drawAct45(B,g);drawAct4(B,g);if(drawAct5(B,g))return;if((isGarage(g)||isHangar(g))&&g.stageRun){for(const s of g.stageRun.describe(g.sid).stairs)drawA4Stairs(B,g,s);return;}if(!isTower(g)||!g.stageRun)return;const bx=(x,y,z,sx,sy,sz,c,em)=>B.box(TRS(x,y,z,0,sx,sy,sz),c,!!em),steel=[0.74,0.77,0.82],brass=[0.85,0.68,0.22];
 for(const s of g.stageRun.describe(g.sid).stairs){const lock=stageLocked(g,s),x=s.at[0],z=s.at[1];
  if(s.id==='elev')bx(x,0.03,z,0.9,0.015,0.9,lock?[1,0.25,0.25]:[0.3,1,0.5],true);
  if(s.id==='elev'){bx(x,0.95,z-0.44,3.2,1.9,0.08,steel);bx(x-1.7,1.0,z-0.42,0.12,2.0,0.12,brass);bx(x+1.7,1.0,z-0.42,0.12,2.0,0.12,brass);bx(x,2.05,z-0.4,0.5,0.12,0.06,lock?[1,0.2,0.2]:[0.3,1,0.5],true);}}
 {const ar=g.stageRun.describe(g.sid).arrivals;
  /* the lift you came up in: its doors stand in the top wall right where the lift is on the floor below */
  if(ar&&ar.elev){const x=ar.elev.at[0],zw=Math.floor(ar.elev.at[1]);bx(x,0.95,zw+0.04,1.5,1.9,0.06,steel);bx(x,0.95,zw+0.075,0.02,1.86,0.02,[0.3,0.32,0.36]);bx(x-0.8,1.0,zw+0.06,0.1,2.0,0.1,brass);bx(x+0.8,1.0,zw+0.06,0.1,2.0,0.1,brass);bx(x,2.0,zw+0.06,1.7,0.1,0.1,brass);bx(x,2.12,zw+0.09,0.4,0.1,0.04,[0.3,1,0.5],true);bx(x,0.012,zw+0.45,1.4,0.012,0.7,[0.24,0.24,0.28]);}}
 if(g.crane&&g.crane.ph>0){const c=g.crane;bx(c.x,0.04,g.H/2,c.w,0.02,g.H-3,c.mine?[1,0.8,0.2]:[1,0.15,0.15],c.ph===2||Math.sin(g.T*20)>0);if(c.ph===2)bx(c.x,0.8,g.H/2,c.w*0.9,1.6,g.H-4,[0.45,0.4,0.2]);}
 if(isKade(g)&&g.sid==='pent'){const L=craneLeverAt(g),ready=!(g.leverT>0);bx(L.x,0.55,L.z,0.5,1.1,0.4,[0.95,0.75,0.1]);bx(L.x,1.12,L.z+0.05,0.3,0.06,0.3,[0.1,0.1,0.12]);bx(L.x,1.2,L.z+0.05,0.16,0.12,0.16,ready?[1,0.15,0.15]:[0.35,0.1,0.1],ready&&Math.sin(g.T*8)>0);}
 if(g.sid==='pent'){const c=g.car;bx(c.x+0.5,0.95,c.z+0.55,2.0,1.9,0.08,steel);bx(c.x-0.5,1.0,c.z+0.5,0.12,2.0,0.12,brass);bx(c.x+1.5,1.0,c.z+0.5,0.12,2.0,0.12,brass);bx(c.x+0.5,2.05,c.z+0.5,0.5,0.12,0.06,g.cleared?[0.3,1,0.5]:[1,0.3,0.3],true);}
 if(g.key){const y=0.45+Math.sin(g.T*2.6)*0.06;bx(g.key.x,y,g.key.z,0.32,0.03,0.2,[1,0.85,0.3],true);bx(g.key.x,0.03,g.key.z,0.7,0.015,0.7,[1,0.8,0.2],true);}}
/* The climb (verticality without a loading screen): taking the stairs walks the player up the flight and into the doorway while the
   camera rises with them. At the top the last frame is held on screen and dissolves into the next floor, where the player walks up out
   of the stairwell onto the landing. The floor change itself is unchanged; only the black fade is replaced. The elevator keeps its fade. */
let SNAP=null;
function climbStart(g,s){const p=g.player,f=stairFlightOf(g,s),y0=p.y||0;let c;
 /* up or down a flight (stairs.js): along it to the far end and on past it, rising or sinking with the steps */
 if(f){const d=-f.side,x=f.top+0.5,z=f.z0+1;c={sx:x,sz:z,sy:flightY(f,x),tx:x+d*0.75,tz:z,ty:f.dir*FLIGHT.H*1.12,a:Math.atan2(d,0),lift:1};}
 /* through a door you stay level (the hangar doors); up the jet's airstairs you climb into the doorway */
 else{const fl=a4ClimbMode(g,s)==='flat',ym=fl?0:Math.max(y0,0.45);c={sx:s.at[0],sz:s.at[1]+0.45,sy:ym,tx:s.at[0],tz:s.at[1]-0.42,ty:fl?0:ym+0.4,a:Math.PI,lift:fl?0.3:1};}
 g.climb=Object.assign(c,{t0:performance.now(),dur:0.8,x0:p.x,z0:p.z,y0});p.vx=p.vz=0;}
function climbTick(dt,g){const c=g.climb,p=g.player;if(!c)return;const k=Math.min(1,(performance.now()-c.t0)/1000/c.dur),e=k*k*(3-2*k),ox=p.x,oz=p.z;
 if(k<0.3){const q=k/0.3;p.x=lerp(c.x0,c.sx,q);p.z=lerp(c.z0,c.sz,q);p.y=lerp(c.y0,c.sy,q);}else{const q=(k-0.3)/0.7;p.x=lerp(c.sx,c.tx,q);p.z=lerp(c.sz,c.tz,q);p.y=lerp(c.sy,c.ty,q);}
 const m=Math.hypot(p.x-ox,p.z-oz),sp=dt>0?Math.max(2.5,m/dt):0;p.walk=(p.walk||0)+m*9;p.a=c.a;p.vx=Math.sin(c.a)*sp;p.vz=Math.cos(c.a)*sp;g.cam.lift=e*c.lift;
 const kk=1-Math.exp(-Math.max(dt,0.03)*10);g.cam.x+=(p.x-g.cam.x)*kk;g.cam.z+=(p.z-1-g.cam.z)*kk;}
/* on the next floor: off the same flight, from a step short of its far end onto the landing (the arrival spot) */
function climbArrive(g,s){const ar=g.stageRun?.describe(g.sid).arrivals?.[s.arrive];if(!ar)return;const p=g.player,f=arriveFlightOf(g,s.arrive);if(!f){a4ClimbArrive(g,s,ar);return;}
 const sx=f.xi+f.side*0.85,sz=f.z0+1;g.climbIn={t0:performance.now(),dur:0.9,x0:sx,z0:sz,y0:flightY(f,sx),x1:p.x,z1:p.z,a:Math.atan2(p.x-sx,p.z-sz)};
 p.x=sx;p.z=sz;p.y=g.climbIn.y0;p.a=g.climbIn.a;g.cam.x=p.x;g.cam.z=p.z-1;g.cam.lift=1;}
function climbInTick(dt,g){const c=g.climbIn,p=g.player;const k=Math.min(1,(performance.now()-c.t0)/1000/c.dur),e=k*k*(3-2*k),ox=p.x,oz=p.z;
 p.x=lerp(c.x0,c.x1,e);p.z=lerp(c.z0,c.z1,e);p.y=c.y0*(1-e);p.a=c.a;const m=Math.hypot(p.x-ox,p.z-oz);p.walk=(p.walk||0)+m*9;
 const sp=dt>0?Math.max(2.5,m/dt):0;p.vx=Math.sin(c.a)*sp;p.vz=Math.cos(c.a)*sp;g.cam.lift=1-e;
 const kk=1-Math.exp(-Math.max(dt,0.03)*10);g.cam.x+=(p.x-g.cam.x)*kk;g.cam.z+=(p.z-1-g.cam.z)*kk;if(k>=1){g.climbIn=null;g.cam.lift=0;p.y=0;p.vx=p.vz=0;}}
/* hold the frame just drawn (call only from the end of render, before the browser clears the drawing buffer) */
function climbSnap(){const nc=document.getElementById('glnext'),src=NX&&NX.live&&nc?nc:gl.canvas;let o=document.getElementById('climbSnap');
 if(!o){o=document.createElement('canvas');o.id='climbSnap';document.body.appendChild(o);}
 o.width=src.width;o.height=src.height;try{o.getContext('2d').drawImage(src,0,0);}catch(e){return null;}o.classList.remove('go');o.style.display='block';return o;}
function climbDissolve(o){if(!o)return;requestAnimationFrame(()=>requestAnimationFrame(()=>{o.classList.add('go');setTimeout(()=>{o.style.display='none';o.classList.remove('go');},650);}));}
function stageStairs(g){
 if(!stageCanLeave(g)||state!=='play'||fading)return false;
 for(const s of g.stageRun.describe(g.sid).stairs){
  const inside=Math.hypot(g.player.x-s.at[0],g.player.z-s.at[1])<=s.r;
  if(!inside){g.stairLatch.delete(s.id);continue;}if(g.stairLatch.has(s.id))continue;if(stageLocked(g,s)){stageLockHint(g);continue;}
  /* a weapon still in the air cannot be saved with the floor: wait the moment it takes to land. A cash lure is simply left behind. */
  if(g.items.some(it=>it.flying&&it.flyT<=0.7))return false;g.cash=[];
  const r=myProg().run,m=MISSION,climb=s.id!=='elev'&&!window.NOCLIMB;state='stagefade';
  /* a refused change (the fight flared up mid-fade, or the next floor would not build) lets go of the latch, so standing on the stairs
     tries again instead of making you step off and back on */
  const accepted=fadeTo(()=>{const back=()=>{g.climb=null;g.cam.lift=0;g.player.y=0;g.player.vx=g.player.vz=0;};if(G!==g||MISSION!==m||myProg().run!==r){back();return;}if(!stageCanLeave(g)){back();g.stairLatch.delete(s.id);state='play';return;}back();
   enterStage(s.to,s.arrive);if(G===g){g.stairLatch.delete(s.id);state='play';}else if(climb)climbArrive(G,s);},climb?{climb:true,ms:800}:undefined);
  if(!accepted){state='play';return false;}if(climb)climbStart(g,s);g.stairLatch.add(s.id);return true;
 }return false;
}
/* multi-stage hooks (W14): runStage snapshots what you hold as the new retry point; runRestartMission makes the next retry start from the job's beginning */
function runStage(id){const p=myProg(),r=p.run;if(!G||G.def.hub||!r||r.mission!==MISSION)return false;const m=kitFromPlay();
 r.stage=String(id);r.stageKit=m.kit;G.live=kitClone(m.kit);G.hand=m.hand;if(typeof m.hand==='number')G.live.guns[m.hand]=null;else if(m.hand==='melee')G.live.melee=null;if(m.stow.length)r.stow=(r.stow||[]).concat(m.stow);saveProg();return true;}
 function missionSpawn(g){const s=missionVar(g.mission,g.variant).spawn,p=g.player;if(!s||!p)return;p.x=s[0]+0.5;p.z=s[1]+0.5;p.vx=p.vz=0;g.cam.x=p.x;g.cam.z=p.z-1;}
 /* Q-B: rewind to the job's beginning (shown only once a later stage has been reached) */
 function syncRestartJob(){const r=myProg().run,on=!!(G&&!G.def.hub&&r&&r.mission===MISSION&&r.stage!==missionStart(MISSION));for(const id of ['bDeadRestartJob','bPRestartJob'])$(id).style.display=on?'':'none';}
 function restartJob(){if(!G||G.def.hub||fading)return;runRestartMission();restart();}
 function runRestartMission(){const p=myProg(),r=p.run;if(!r)return false;r.stage=missionStart(r.mission);r.stageKit=kitClone(r.entryKit);delete r.stow;delete r.stageHp;delete r.st;saveProg();return true;}
/* leave the job: everything you brought comes back as it was when you went in, nothing you found there comes with you */
function walkAway(){if(!G||G.def.hub||fading||!(state==='dead'||state==='pause'))return;const p=myProg();
 if(!G.xpGiven){G.xpGiven=1;awardXP(runXP(G,false));}runWalkAway(p);saveProg();sfx('blip');
 const nx=missionIsCampaign(MISSION)?levelIdx:NEXTJOB;VISIT={debrief:null,next:nx,grade:null,take:0,style:null};NEXTJOB=nx;G.cameo=null;G.lex=null;state='walk';show(null);fadeTo(goHome);}
function resumeRun(){let best=-1,t=-1;CHARS.forEach((c,i)=>{const r=PROG[c.id]&&PROG[c.id].run;if(r&&r.t>t){t=r.t;best=i;}});if(best<0)return null;const r=PROG[CHARS[best].id].run,mi=missionIdx(r.mission);
 return {ci:best,id:r.mission,mi,st:mi>=0?mi:Number.isInteger(r.ret)&&r.ret>=0&&r.ret<CAMPAIGN_LEN?r.ret:Math.min(JOBS.sel,JOBS.top)};}
function syncResume(){const r=resumeRun();$('bResumeJob').style.display=r?'':'none';if(r)$('bResumeJob').innerHTML='RESUME JOB · '+CHARS[r.ci].name+' · '+missionName(r.id);}
function sessionReset(st){LEXMET=st>1;initAudio();totalScore=0;totalKills=0;totalTime=0;levelIdx=st;VISIT={debrief:null,next:st,grade:null,take:0,style:null};HUBFIRST=true;runStyle={};RUNEND=null;}
function restart(){if(!G||G.def.hub||fading)return;if(!G.player.alive){RUNTRACK[levelIdx]++;MUS.track='';MUS.pending=null;}if(state==='results'&&G.take){totalScore-=G.take;totalKills-=G.kills;totalTime-=G.time;}if(state==='results'&&G.stageManaged)runRestartMission();startMission(MISSION);}
/* the pause screen doubles as the settings screen on the main menu */
let SETMENU=false;function setMenuMode(on){SETMENU=on;$('pTitle').textContent=on?'SETTINGS':'PAUSED';for(const id of ['bResume','bPRestart','bQuit'])$(id).style.display=on?'none':'';if(on)$('bPRestartJob').style.display='none';$('bWalk').style.display=on||!G||G.def.hub?'none':'';$('bSetBack').style.display=on?'':'none';}
function togglePause(){if(state==='play'){setMenuMode(false);syncRestartJob();$('bPhone').style.display=typeof phoneOK==='function'&&phoneOK()?'':'none';state='pause';show('sPause');}else if(state==='pause'){state='play';show(null);}}
function syncSetBtns(){$('bMute').textContent='SOUND: '+(SET.sound?'ON':'OFF');$('bShake').textContent='SCREEN SHAKE: '+(SET.shake?'ON':'OFF');$('bRetro').textContent='GRAPHICS: '+(!ENH()?'PS1 RETRO':NXSET.on?'NEW':'ENHANCED');$('bStyle').textContent='LOOK: '+ARTSET.label();$('bHints').textContent='HINTS: '+(SET.hints?'ON':'OFF');$('bCoverSet').textContent='COVER (BETA): '+(SET.cover?'ON':'OFF');$('bFog').textContent='FOG OF WAR: '+(SET.fog==='on'?'ON':SET.fog==='off'?'OFF':'AUTO ('+(Dd().fog==='off'?'OFF':'ON')+')');$('bAim').textContent='ENEMY AIM: '+(SET.aim==='laser'?'LASER':'SUBTLE');$('bGore').textContent='GORE: '+(SET.gore==='normal'?'NORMAL':'EXTREME');$('bGrain').textContent='FILM GRAIN: '+(SET.grain<=0?'OFF':SET.grain<0.3?'LOW':SET.grain<0.5?'MEDIUM':'HIGH');$('bGlitch').textContent='VHS GLITCH: '+(SET.glitch?'ON':'OFF');applyTextSize();}
function toggleMute(){if(contextLost)return;SET.sound=!SET.sound;if(master)master.gain.value=SET.sound?0.6:0;if(SET.sound)resumeAudio();saveSet();syncSetBtns();}
$('bStart').onclick=()=>{initAudio();sfx('blip');state='select';updateSelect();show('sSelect');};
$('bHelp').onclick=()=>{initAudio();sfx('blip');state='help';$('hSlots').textContent=slot3On()?'1 2 3':'1 2';show('sHelp');};
$('bHelpBack').onclick=()=>{sfx('blip');state='title';show('sTitle');};
$('bSettings').onclick=()=>{initAudio();sfx('blip');syncSetBtns();setMenuMode(true);show('sPause');};
$('bSetBack').onclick=()=>{sfx('blip');setMenuMode(false);state='title';show('sTitle');};
$('cNight').addEventListener('click',e=>{const d=e.target.dataset||{};if(d.nm!==undefined){NIGHTMOD=d.nm||null;NIGHT_DAILY=null;}else if(d.daily!==undefined){const q=dailyPick();if(!q)return;JOBS.sel=q.floor;NIGHTMOD=q.mod;NIGHT_DAILY=q.d;saveJobs();}else return;updateSelect();sfx('blip');});
chalBoot();
$('cFloor').addEventListener('click',e=>{if(e.target.dataset&&e.target.dataset.ngp){ngpCycle();updateSelect();sfx('blip');return;}const f=e.target.dataset&&e.target.dataset.fl;if(f!==undefined){JOBS.sel=+f;saveJobs();updateSelect();sfx('blip');}});
$('cDiff').addEventListener('click',e=>{const d=e.target.dataset&&e.target.dataset.d;if(d){SET.diff=d;saveSet();updateSelect();sfx('blip');}});
$('pkCards').addEventListener('click',e=>{const b=e.target.closest('.pcard');if(b)choosePerk(b.dataset.k);});
$('bPrev').onclick=()=>{selIdx=(selIdx+2)%3;updateSelect();sfx('blip');};
$('bNext').onclick=()=>{selIdx=(selIdx+1)%3;updateSelect();sfx('blip');};
$('bPlay').onclick=()=>{const st=Math.min(JOBS.sel,JOBS.top),p=myProg();if(p.run){runWalkAway(p);saveProg();}sessionReset(st);sfx('pick');const nj=NEXTJOB;NEXTJOB=null;const must=mcMust();NEXTJOB=nj;if(must){if(proDue(p)&&proStart())return;fadeTo(goDrive);}else{takeNextJob();fadeTo(wakeAtHome);}};$('bResumeJob').onclick=()=>{const r=resumeRun();if(!r||fading)return;selIdx=r.ci;sessionReset(r.st);NEXTJOB=r.st;sfx('pick');fadeTo(()=>{startMission(r.id);showObjCard();});};$('bDeadWalk').onclick=()=>walkAway();$('bWalk').onclick=()=>walkAway();syncResume();
$('sBrief').onclick=e=>{if(CHAT.phase==='choose'||e.target.closest('#bGo,#dlJobs,#dlNeg,#bDlSkip,#bDlText,summary,#dlogHist,.dlChoices'))return;chatTap();};$('bDlSkip').onclick=()=>chatSkipAll();$('bDlText').onclick=()=>cycleTextSize();
$('sObj').onclick=()=>objCardGo();$('sAct').onclick=()=>actCardGo();$('clGo').onclick=()=>callGo();$('sElev').onclick=()=>skipElev();$('cine').onclick=()=>cineSkip();$('bSkip').onclick=()=>hubSkip();
$('bGo').onclick=()=>chatGo();$('dlNeg').onclick=e=>{if(e.target.closest('#bNeg'))mcNegotiate();else if(e.target.closest('#bStkAsk'))stkMcAsk();};$('dlJobs').onclick=e=>{const b=e.target.closest('[data-mid]');if(b)chatGo(b.dataset.mid);};
$('bNextLvl').onclick=()=>{if(pendingPerks>0){showPerkPick('results');return;}if(fading)return;kitCommit();payout();VISIT=missionIsCampaign(MISSION)?{debrief:levelIdx,grade:G.grade,take:G.take,style:G.style,next:levelIdx+1<CAMPAIGN_LEN?levelIdx+1:'end'}:{debrief:null,grade:G.grade,take:G.take,style:G.style,next:NEXTJOB};if(missionIsCampaign(MISSION)&&storyCall(levelIdx,()=>fadeTo(goHome)))return;if(proAfter())return;fadeTo(goHome);};
$('bRetryLvl').onclick=()=>restart();
$('bAgain').onclick=()=>{state='select';G=null;updateSelect();show('sSelect');};
$('bRetry').onclick=()=>restart();$('bDeadQuit').onclick=()=>{state='title';G=null;show('sTitle');};
$('bResume').onclick=()=>togglePause();$('bPRestart').onclick=()=>restart();$('bPRestartJob').onclick=$('bDeadRestartJob').onclick=()=>restartJob();$('bMute').onclick=()=>toggleMute();
$('bStyle').onclick=()=>{/* SUNSET (pastel, default) <-> NIGHT (the old look); reloads, the shaders are built with it */ARTSET.toggle();};$('bShake').onclick=()=>{SET.shake=!SET.shake;saveSet();syncSetBtns();};$('bRetro').onclick=()=>{/* cycles NEW -> ENHANCED -> PS1 RETRO; switching the new renderer on or off reloads the page */const was=ENH()?(NXSET.on?2:0):1,to=(was+1)%3;SET.gfx2=to!==1;saveSet();syncSetBtns();if(to===2)NXSET.set(true);else if(was===2)NXSET.set(false);};
$('bGrain').onclick=()=>{const L=[0,0.2,0.35,0.6];SET.grain=L[(L.indexOf(SET.grain)+1)%L.length];if(SET.grain===undefined)SET.grain=0.35;saveSet();syncSetBtns();};$('bGlitch').onclick=()=>{SET.glitch=!SET.glitch;saveSet();syncSetBtns();};
$('bHints').onclick=()=>{SET.hints=!SET.hints;saveSet();syncSetBtns();};$('bCoverSet').onclick=()=>{SET.cover=!SET.cover;saveSet();syncSetBtns();};$('bAim').onclick=()=>{SET.aim=SET.aim==='laser'?'subtle':'laser';saveSet();syncSetBtns();};$('bFog').onclick=()=>{SET.fog=SET.fog==='on'?'off':SET.fog==='off'?'auto':'on';saveSet();syncSetBtns();};$('bGore').onclick=()=>{SET.gore=SET.gore==='normal'?'extreme':'normal';saveSet();syncSetBtns();};$('bText').onclick=()=>cycleTextSize();
$('bQuit').onclick=()=>{state='title';G=null;show('sTitle');};
const tbtn=(id,fn)=>{const el=$(id);el.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();fn();},{passive:false});el.addEventListener('mousedown',e=>{e.stopPropagation();fn();});};
tbtn('bSpare',()=>pressed.spare=true);tbtn('bSlap',()=>pressed.slap=true);tbtn('bFinish',()=>pressed.finish=true);tbtn('bGrab',()=>pressed.grab=true);tbtn('bReload',()=>pressed.reload=true);tbtn('bSwap',()=>pressed.swap=true);tbtn('bPerk',()=>pressed.perk=true);tbtn('bCover',()=>pressed.cover=true);tbtn('bPause',()=>togglePause());tbtn('bUse',()=>pressed.grab=true);tbtn('bHubPause',()=>togglePause());tbtn('bRestart',()=>restart());

/* ================= INPUT ================= */
addEventListener('keydown',e=>{if(contextLost)return;if(state==='savecode'){if(e.code==='Escape')saveCodeBack();return;}if(state==='touchset'){if(e.code==='Escape')touchSetBack();return;}if(state==='phone'){if(e.code==='Escape'||e.code==='KeyO')closePhone();return;}if(state==='heist'){if(e.code==='Escape')closeHeist();return;}if(e.code==='KeyR'&&!e.repeat&&state==='play'&&radioCar(G)){radioNext();return;}if(e.code==='KeyO'&&!e.repeat&&(state==='pause'||state==='play')&&typeof phoneOK==='function'&&phoneOK()&&!G.club?.talk){openPhone();return;}keys[e.code]=true;if(state==='play'&&G&&G.seq&&!e.repeat&&(e.code==='Enter'||e.code==='Space'||e.code==='NumpadEnter'))G.seq.tap=true;// a quick tap can come and go between two slow frames
if(state==='objcard'){if(!e.repeat&&['Enter','Space','Escape','NumpadEnter','KeyE'].includes(e.code)){objCardGo();e.preventDefault();}return;}if(state==='actcard'||state==='call'){if(!e.repeat&&['Enter','Space','Escape','NumpadEnter','KeyE'].includes(e.code)){state==='call'?callGo():actCardGo();e.preventDefault();}return;}if(state==='morning'&&(e.code==='Enter'||e.code==='Space')){$('bMorning').click();e.preventDefault();return;}if(state==='empire'){if(!e.repeat)empKey(e);e.preventDefault();return;}if(state==='stocks'){if(!e.repeat)stkKey(e);e.preventDefault();return;}if(state==='carmenu'||state==='shop'||state==='store'){menuKey(e);e.preventDefault();return;}if((e.code==='Space'||e.code==='Enter')&&state==='play'&&G&&G.cine){cineSkip();e.preventDefault();return;}if(e.code==='Tab'&&state==='play'&&G&&G.def.hub){hubSkip();e.preventDefault();return;}if((e.code==='Enter'||e.code==='Space')&&state==='elev'){skipElev();e.preventDefault();return;}if(state==='perk'&&/^Digit[123]$/.test(e.code)){const cs=document.querySelectorAll('.pcard');const b=cs[+e.code.slice(5)-1];if(b)choosePerk(b.dataset.k);return;}if(padMode&&/^(Key[WASD]|Arrow)/.test(e.code))padMode=false;{const inJob=state==='play'&&G&&!G.def.hub;if(e.code==='KeyR'){if(inJob){if(!e.repeat)pressed.reload=true;}else pressed.restart=true;}if(e.code==='Backspace'&&G&&!G.def.hub&&(inJob||state==='dead'||state==='results')){pressed.restart=true;e.preventDefault();}if(e.code==='Tab'&&inJob){pressed.swap=true;e.preventDefault();}const dg=inJob&&/^(?:Digit|Numpad)([123])$/.exec(e.code);if(dg)pressed.slot=+dg[1];}if(e.code==='KeyE')pressed.grab=true;if(e.code==='KeyF')pressed.slap=true;if(e.code==='Space'&&SET.cover&&state==='play'&&G&&!G.def.hub){if(!e.repeat)pressed.cover=true;}else if(e.code==='Space'||e.code==='KeyQ')pressed.perk=true;if(e.code==='Escape'||e.code==='KeyP')pressed.pause=true;if(SETMENU&&e.code==='Escape')$('bSetBack').click();if(e.code==='KeyM')toggleMute();
 if((e.code==='Enter'||e.code==='Space')&&state==='title'){$('bStart').click();e.preventDefault();return;}
 if((e.code==='Enter'||e.code==='Space')&&state==='brief'){chatTap();e.preventDefault();return;}
 if(state==='brief'){if(CHAT.phase==='choose'){const d=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);if(d){chatPick(+d[1]-1);e.preventDefault();return;}
   if(e.code==='ArrowUp'||e.code==='ArrowDown'){chatSel(CHAT.ch.sel+(e.code==='ArrowUp'?-1:1));e.preventDefault();return;}}
  const sc={ArrowUp:-60,ArrowDown:60,PageUp:-400,PageDown:400}[e.code];if(sc){dlogScrollBy(sc);e.preventDefault();return;}if(e.code==='Escape'){chatSkipAll();return;}if(e.code==='KeyT'){cycleTextSize();return;}if(e.code==='KeyR'&&CHAT.done){mcNegotiate();return;}if(e.code==='KeyI'&&CHAT.done){stkMcAsk();return;}}
 if(e.code==='Enter'&&state==='select'){$('bPlay').click();return;}if(state==='select'&&(e.code==='ArrowUp'||e.code==='KeyW'))stepFloor(1);if(state==='select'&&(e.code==='ArrowDown'||e.code==='KeyS'))stepFloor(-1);if(state==='select'&&(e.code==='ArrowLeft'||e.code==='KeyA'))$('bPrev').click();if(state==='select'&&(e.code==='ArrowRight'||e.code==='KeyD'))$('bNext').click();
 if(e.code==='Enter'&&state==='results'){$('bNextLvl').click();return;}
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=false;});
hud.addEventListener('mousedown',e=>{if(e.button===0&&G&&G.def&&G.def.hub&&state==='play')G.click=[e.clientX,e.clientY];if(e.button===0)mouse.down=true;if(e.button===2)pressed.grab=true;mouse.active=true;touchMode=false;});
addEventListener('mouseup',e=>{if(e.button===0)mouse.down=false;});
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(padMode&&Math.abs(e.movementX||0)+Math.abs(e.movementY||0)<3)return;padMode=false;if(!touchMode)mouse.active=true;});
hud.addEventListener('contextmenu',e=>e.preventDefault());
/* one wheel gesture = one switch (trackpads fire a stream of small deltas) */
let WHEELT=0;hud.addEventListener('wheel',e=>{if(!(state==='play'&&G&&(!G.def.hub||G.rangeOn)))return;e.preventDefault();const n=performance.now();if(n-WHEELT>220&&Math.abs(e.deltaY)>4)pressed.swap=true;WHEELT=n;},{passive:false});
addEventListener('touchstart',()=>{touchMode=true;padMode=false;mouse.active=false;mouse.down=false;},{passive:true,capture:true});
hud.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches){if(G&&G.def&&G.def.hub&&state==='play')G.click=[t.clientX,t.clientY];const side=tsSide(t.clientX);if(side==='L'&&!sticks.L){const a=tsFixed()?tsAnchor():{x:t.clientX,y:t.clientY};sticks.L={id:t.identifier,ox:a.x,oy:a.y,x:t.clientX,y:t.clientY,fix:tsFixed()};}else if(side==='R'&&!sticks.R)sticks.R={id:t.identifier,ox:t.clientX,oy:t.clientY,x:t.clientX,y:t.clientY};}},{passive:false});
hud.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){for(const k of ['L','R']){const s=sticks[k];if(s&&s.id===t.identifier){s.x=t.clientX;s.y=t.clientY;const dx=s.x-s.ox,dy=s.y-s.oy,l=Math.hypot(dx,dy);if(l>80&&!s.fix){s.ox=s.x-dx/l*80;s.oy=s.y-dy/l*80;}}}}},{passive:false});
const tend=e=>{for(const t of e.changedTouches){for(const k of ['L','R'])if(sticks[k]&&sticks[k].id===t.identifier)sticks[k]=null;}};
hud.addEventListener('touchend',tend);hud.addEventListener('touchcancel',tend);
function resetInputs(){for(const k of Object.keys(keys))delete keys[k];mouse.down=false;mouse.active=false;sticks.L=sticks.R=null;for(const k of Object.keys(pressed))pressed[k]=false;pressed.slot=0;if(G)G.click=null;
 PAD.on=false;PAD.aim=false;PAD.lx=PAD.ly=PAD.rx=PAD.ry=PAD.rt=PAD.navT=0;PAD.b=[];PAD.pb=[];PAD.rearm=true;}
function suspendInputs(){inputSuspended=true;resetInputs();if(state==='play')togglePause();}
addEventListener('blur',suspendInputs);
addEventListener('focus',()=>{inputSuspended=false;});
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendInputs();else inputSuspended=!document.hasFocus();});
for(const type of ['pointerdown','pointerup','touchend','click','keydown'])addEventListener(type,e=>{if(!e.isTrusted)return;inputSuspended=false;resumeAudio();},{capture:true,passive:true});

/* ================= LOOP ================= */
let last=null;
/* 120 Hz and faster screens (most new phones, gaming monitors) call frame() twice as often or more. The game looks the same at 60-90 fps,
   so those extra calls are skipped: on a 120 Hz phone that halves the CPU and GPU work, the heat, and the load the audio thread competes with */
const FRAME_MIN=9.5;
function frame(now){if(contextLost||gl.isContextLost())return;requestAnimationFrame(frame);if(last!==null&&now>=last&&now-last<FRAME_MIN)return;const raw=last===null?null:Math.max(0,(now-last)/1000);qualityTick(raw);const dt=raw===null?0:Math.min(raw,0.05);last=now;menuT+=dt;
 pollPad();padMenus(dt);document.body.classList.toggle('pad',padMode);document.body.classList.toggle('touch',touchMode);
 const portrait=touchMode&&vh>vw&&(state==='play'||state==='pause');$('rotate').classList.toggle('on',portrait);
 if(pressed.pause&&(state==='play'||state==='pause'))togglePause();
 if(pressed.restart&&(state==='play'||state==='dead'||state==='results'))restart();
 if(G&&G.climb&&state==='stagefade')climbTick(dt,G);
 if(G&&(state==='play'||state==='dead')&&!portrait)update(dt);
 if(state==='elev')updateElev(dt);else if(state==='brief')updateBrief(dt);else if(state==='shop')updateNine(dt);else if(state==='title'||state==='select'||state==='help'||!G)updateMenu(dt);
 if(AC){let tr;if(state==='play'||state==='dead'||state==='pause'||state==='objcard'||state==='actcard'){if(G&&G.def.hub)tr=G.track;else if(G&&G.cleared)tr=afterTrack();else if(G&&G.boss&&G.boss.alive&&G.bossSeen)tr='boss';else tr=(G&&G.track)||'game';}else if(state==='carmenu'||state==='shop'||state==='store'||state==='empire'||state==='stocks')tr=(G&&G.track)||'c_palms';else tr=state==='results'?afterTrack():state==='elev'?'c_pastel':(state==='brief'&&G&&G.def.hub)?'c_tide':'menu';setTrack(tr);setMuffle(state==='dead'||state==='pause'||state==='brief');}
 engineOn(state==='play'&&!!G&&(G.def.hub==='drive'&&!G.parked||G.def.hub==='cruise')&&SET.sound);$('cine').style.display=(state==='play'&&G&&G.cine)?'block':'none';$('bSkip').style.display=(state==='play'&&G&&G.def.hub)?'block':'none';
 pressed.grab=pressed.perk=pressed.restart=pressed.pause=pressed.reload=pressed.swap=pressed.cover=pressed.slap=false;pressed.slot=0;
 const tui=touchMode&&state==='play'&&!(G&&G.def.hub&&!G.rangeOn);$('touchUI').style.display=tui?'block':'none';
 hubTouchUI();
 {const su=$('slapUI'),on=!!(touchMode&&state==='play'&&G&&G.def&&G.def.hub&&G.slapN);if(su._on!==on){su._on=on;su.style.display=on?'block':'none';}}
 {const mu=$('mercyUI'),on=!!(G&&G.mercy&&G.mercy.ask&&state==='play')&&!padMode;if(mu._on!==on){mu._on=on;mu.style.display=on?'flex':'none';}}
 if(tui&&G){$('bPerk').style.display=CHARS[selIdx].id==='money'?'flex':'none';$('bCover').style.display=SET.cover?'flex':'none';const p=G.player,ca=p.alive?ctxAction(p):{l:'GRAB'},lbl=ca.l;const b=$('bGrab');if(b.dataset.l!==lbl){b.innerHTML=lbl;b.dataset.l=lbl;b.style.background=ca.hot?'rgba(255,211,107,.55)':'';b.style.boxShadow=ca.hot?'0 0 14px #ffd36b':'';}}
 try{render();drawHUD();wxFrame(dt);vhsGrab(dt);}catch(err){console.error(err);}}
syncSetBtns();updateSelect();requestAnimationFrame(frame);
