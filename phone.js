'use strict';
/* ================= THE BRICK PHONE (C6) =================
   The side systems lived in different places: the Exchange and the Empire only on the car's map, Nine on the car phone, the
   party on the home phone, and the money that came in or went out was never shown anywhere. The phone gathers them: open it
   from the pause menu anywhere in a hub (home, mall, club, casino, streets...).
   - THE BOOKS: wallet, what you owe, what comes in and goes out after every job (rent, Empire, upkeep) and the totals so far
   - CHIP · THE EXCHANGE, THE EMPIRE (once it is open), NINE (guns delivered), and at home the HOME PHONE (party, decor, tenants)
   Closing the Exchange or the Empire comes back to the phone; Nine and the home phone close back to where you stand.
   Loaded before the inline script; game globals are used at call time only. */
let PHONE_RET=false,phoneFrom=null;
const phoneOK=()=>!!(typeof G!=='undefined'&&G&&G.def&&G.def.hub&&!G.seq);
function phoneBooks(p){const props=typeof mallProps==='function'?mallProps(p):{},rent=(typeof MALL_PROPS!=='undefined'?MALL_PROPS.filter(q=>props[q.k]).reduce((a,q)=>a+q.rent,0):0)+(typeof tenRent==='function'?tenRent(p):0);
 const emp=typeof empOpen==='function'&&empOpen()?empIncome(p):0,up=typeof econUpkeep==='function'?econUpkeep(p):0;
 return {wallet:p.wallet|0,debt:Math.max(0,p.debt|0),rent,emp,up,net:rent+emp-up,tot:{rent:p.rentTot|0,emp:p.empTot|0,up:p.upkeepTot|0,bribe:p.bribeTot|0,casino:(p.casino&&p.casino.net)|0}};}
function phoneRender(msg){const p=myProg(),b=phoneBooks(p),$m=n=>(n<0?'-$':'$')+fmt(Math.abs(n)),row=(k,v,c)=>`<span>${k}</span><b${c?` style="color:${c}"`:''}>${v}</b>`;
 $('phBooks').innerHTML=row('WALLET',$m(b.wallet),'#7dff9a')+(b.debt?row('OWED TO McWEY',$m(b.debt),'#ff8a95'):'')+
  row('RENT A JOB','+'+$m(b.rent))+(b.emp?row('EMPIRE A JOB','+'+$m(b.emp)):'')+(b.up?row('UPKEEP A JOB','-'+$m(b.up),'#ff8a95'):'')+row('AFTER EVERY JOB',(b.net>=0?'+':'')+$m(b.net),b.net>=0?'#ffd36b':'#ff8a95')+
  row('RENT SO FAR',$m(b.tot.rent))+(b.tot.emp?row('EMPIRE SO FAR',$m(b.tot.emp)):'')+(b.tot.up?row('UPKEEP SO FAR','-'+$m(b.tot.up)):'')+(b.tot.bribe?row('METRO-DADE SO FAR','-'+$m(b.tot.bribe)):'')+(b.tot.casino?row('CASINO SO FAR',$m(b.tot.casino),b.tot.casino>=0?'':'#ff8a95'):'');
 $('phEmpire').style.display=typeof empOpen==='function'&&empOpen()?'':'none';
 $('phHeist').style.display=typeof heistOpen==='function'&&heistOpen()?'':'none';
 $('phHome').style.display=G&&G.home!=null?'':'none';
 phoneOps();
 $('phMsg').textContent=msg||'';}
/* PERSONAL: the operator's own jobs (opstory.js), the open ones as buttons, the next locked one as a hint */
function phoneOps(){const el=$('phOps');if(!el)return;const L=typeof opList==='function'?opList():[],nm=typeof CHARS!=='undefined'&&CHARS[selIdx]?CHARS[selIdx].real||CHARS[selIdx].name:'';
 el.innerHTML=L.length?`<div class="hint" style="margin:4px 0 0">PERSONAL${nm?' · '+String(nm).toUpperCase():''}</div>`+L.map(o=>o.open?`<button class="btn alt" data-op="${o.d.id}">${o.d.name}${o.done?' \u2713':''}</button>`:'').join('')+(L.find(o=>!o.open)?`<div class="hint">${L.filter(o=>!o.open).length} MORE AFTER LATER FLOORS</div>`:''):'';}
function openPhone(){if(!phoneOK()||(state!=='pause'&&state!=='play'))return false;phoneFrom=state;sfx('ring');state='phone';show('sPhone');phoneRender('');return true;}
function closePhone(){if(state!=='phone')return;sfx('blip');PHONE_RET=false;if(phoneFrom==='pause'){state='pause';show('sPause');}else{state='play';show(null);}phoneFrom=null;}
/* the Exchange and the Empire open from the car menu; the phone borrows that state and asks to come back here */
function phoneApp(k){if(state!=='phone'||(typeof fading!=='undefined'&&fading))return;
 if(k==='stocks'){PHONE_RET=true;state='carmenu';openStocks();return;}
 if(k==='empire'){if(!empOpen())return phoneRender('The Empire opens after the Royal Flush.');PHONE_RET=true;state='carmenu';openEmpire();return;}
 if(k==='nine'){sfx('ring');state='play';show(null);SHOP_REMOTE=true;openShop();return;}
 if(k&&k.startsWith('o_')){const d=typeof OP_BY_ID!=='undefined'&&OP_BY_ID[k];if(!d||!missionUnlocked(k,missionCtx()))return phoneRender('Not yet.');state='play';show(null);if(typeof cruiseGo==='function')cruiseGo(k,d.name,'PERSONAL',d.area);else startMission(k);return;}
 if(k==='tapes'){sfx('blip');$('phMsg').innerHTML=tapeListHTML()+`<div style="margin-top:6px"><b>TROPHIES ${trophyN()}/${TROPHIES.length}</b>${TROPHIES.map(t=>'<div style="text-align:left">'+(t.ok()?'<span style="color:#ffd36b">'+t.n+'</span>':'<span style="opacity:.45">? ? ?</span>')+'</div>').join('')}</div>`;return;}
 if(k==='heist'){if(typeof openHeist!=='function')return;openHeist();return;}
 if(k==='home'){if(!(G&&G.home!=null))return phoneRender('The home phone only works at home.');state='play';show(null);openStore('home');return;}}
/* closeStocks / closeEmpire call this first: true when it took them back to the phone */
function phoneReturn(){if(!PHONE_RET)return false;PHONE_RET=false;state='phone';show('sPhone');phoneRender('');return true;}

(function phoneWire(){if(typeof document==='undefined'||!document.getElementById('sPhone'))return;
 document.getElementById('bPhone').onclick=()=>openPhone();document.getElementById('phBack').onclick=()=>closePhone();
 for(const [id,k] of [['phStocks','stocks'],['phEmpire','empire'],['phNine','nine'],['phHome','home'],['phHeist','heist'],['phTapes','tapes']])document.getElementById(id).onclick=()=>phoneApp(k);
 const ops=document.getElementById('phOps');if(ops)ops.onclick=e=>{const b=e.target.closest('[data-op]');if(b)phoneApp(b.dataset.op);};})();
