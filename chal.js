'use strict';
/* ================= FRIEND CHALLENGE LINKS (N7) =================
   After a campaign floor, CHALLENGE A FRIEND makes a link (shared through the phone's share sheet, or copied) that says
   "beat 1:42 with an A+ on Motel Sunset". Whoever opens it sees the challenge on the title screen; TAKE IT puts that floor (and its
   Night 2 twist, if there was one) on the floor select. When they finish that floor the results say whether they beat it, and they can
   send their own mark back. No server: the mark lives in the link (?ch=...). Only the floor, twist, time, grade and the operator's
   nickname go in it. The friend needs to have reached the floor themselves; until then the challenge waits (kept in nb86chal).
   Loaded before the inline script; game globals are used at call time. */
const CHAL_KEY='nb86chal';
let CHAL=null;
function chalEncode(c){const s=JSON.stringify({v:1,f:c.f,m:c.m||'',t:Math.round(c.t*10)/10,g:c.g,n:c.n||''});return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function chalDecode(code){try{if(typeof code!=='string'||code.length>400)return null;const b=code.replace(/-/g,'+').replace(/_/g,'/');const o=JSON.parse(decodeURIComponent(escape(atob(b))));
  if(!o||o.v!==1||!Number.isInteger(o.f)||o.f<0||o.f>=CAMPAIGN_LEN||!(o.t>0&&o.t<36000)||typeof o.g!=='string'||GRANK(o.g)>=99)return null;
  const m=typeof o.m==='string'&&NIGHT_MODS[o.m]?o.m:'';return {f:o.f,m,t:+o.t,g:o.g,n:typeof o.n==='string'?o.n.slice(0,24).replace(/[<>&"]/g,''):''};}catch(e){return null;}}
function chalLink(c){const u=location.href.split(/[?#]/)[0];return u+'?ch='+chalEncode(c);}
const chalWhat=c=>'beat '+mmss(c.t)+' with '+(/^[AEFIOS]/.test(c.g)?'an ':'a ')+c.g+' on '+LEVELS[c.f].name+(c.m?' ('+NIGHT_MODS[c.m].n+')':'');
function chalStore(c){CHAL=c;try{if(c)localStorage.setItem(CHAL_KEY,JSON.stringify(c));else localStorage.removeItem(CHAL_KEY);}catch(e){}}
/* page load: a link's challenge wins over a stored one; the query is taken off the address so a reload doesn't re-add it */
function chalBoot(){let c=null;try{const q=new URLSearchParams(location.search).get('ch');if(q){c=chalDecode(q);try{history.replaceState(null,'',location.href.split('?')[0]+location.hash);}catch(e){}}}catch(e){}
 if(c)chalStore(c);else{try{const s=localStorage.getItem(CHAL_KEY);CHAL=s?chalDecode(chalEncode(JSON.parse(s))):null;}catch(e){CHAL=null;}}chalCard();}
const chalReady=c=>!!c&&c.f<=JOBS.top&&(!c.m||nightOK(c.f));
function chalCard(){const el=typeof document!=='undefined'&&document.getElementById('chalCard');if(!el)return;if(!CHAL){el.style.display='none';return;}el.style.display='';
 el.querySelector('#chalTxt').textContent='A CHALLENGE'+(CHAL.n?' FROM '+CHAL.n.toUpperCase():'')+': '+chalWhat(CHAL).toUpperCase();
 const ok=chalReady(CHAL),b=el.querySelector('#chalGo');b.disabled=!ok;b.textContent=ok?'TAKE IT':'REACH '+LEVELS[CHAL.f].name+' FIRST';}
function chalTake(){if(!chalReady(CHAL))return;JOBS.sel=CHAL.f;NIGHTMOD=CHAL.m||null;NIGHT_DAILY=null;saveJobs();sfx('pick');$('bStart').click();}
/* loadLevel: this run is the challenge if it is that floor with that twist */
function applyChal(g,i){g.chal=null;if(!CHAL||g.def.hub||typeof MISSION!=='string'||!missionIsCampaign(MISSION))return;if(CHAL.f===i&&(CHAL.m||null)===(g.mod||null))g.chal=CHAL;}
/* finishLevel: the result line, and the button that makes a link of this run */
function chalResults(g,gr){if(!missionIsCampaign(MISSION))return;const me={f:levelIdx,m:g.mod||'',t:g.time,g:gr,n:CHARS[selIdx].name};let h='';
 if(g.chal){const c=g.chal,won=GRANK(gr)<=GRANK(c.g)&&g.time<=c.t;h+=`<br>CHALLENGE<b style="color:${won?'#7dff9a':'#ff8a95'}">${won?'BEATEN':'NOT THIS TIME'} · ${c.g} ${mmss(c.t)}${c.n?' ('+c.n+')':''}</b>`;if(won)chalStore(null);}
 h+=`<br>SEND IT<b><button id="bChal" style="font:inherit;background:#24123a;color:#ff5fb8;border:1px solid #ff5fb8;cursor:pointer">CHALLENGE A FRIEND</button></b>`;
 $('rStats').innerHTML+=h;const b=$('bChal');if(b)b.onclick=e=>{e.stopPropagation();chalShare(me,b);};}
async function chalShare(me,b){const url=chalLink(me),text='Neon Vice: '+chalWhat(me)+'. Your move.';
 try{if(navigator.share){await navigator.share({title:'Neon Vice challenge',text,url});b.textContent='SENT';return;}}catch(e){if(e&&e.name==='AbortError')return;}
 try{await navigator.clipboard.writeText(text+' '+url);b.textContent='LINK COPIED';}catch(e){b.textContent='COPY: '+url;}}
(function chalWire(){if(typeof document==='undefined'||!document.getElementById('chalCard'))return;
 document.getElementById('chalGo').onclick=()=>chalTake();document.getElementById('chalNo').onclick=()=>{chalStore(null);chalCard();sfx('blip');};})();
