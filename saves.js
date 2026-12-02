'use strict';
/* ================= SAVE BACKUP =================
   Progress only lives in this browser's local storage, so one cleared browser (or a phone tidying up storage for a site it
   hasn't seen in a while) loses every home, car and act. This screen turns the whole save into a SAVE CODE the player can
   copy, share or download, and pastes one back in to restore it. A rolling backup copy is also kept in the browser (latest
   plus the previous day's) for a save that goes bad, and the game asks the browser to keep its storage ("persistent").
   Codes carry the raw stored strings, so unknown fields survive. NV1: gzip + base64 where the browser can compress, NV0:
   plain base64 JSON otherwise; both read back anywhere that can decompress. Loaded before the inline game script, so
   everything it touches from there (SAVE, state, show, sfx, setMenuMode) is used only at call time. */
const SAVE_KEYS=['nb86','nb86prog','nb86jobs','nvgfx','nb86walk'];
const SAVE_BAK='nb86bak',SAVE_BAK1='nb86bak1',SAVE_UNDO='nb86undo';
let saveBackTo=null,saveBakAt=0;

function saveLs(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function saveLsSet(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true;}catch(e){return false;}}
/* the raw stored strings of every save key that exists */
function saveSnapshot(){const keys={};for(const k of SAVE_KEYS){const v=saveLs(k);if(v!==null)keys[k]=v;}return {v:1,at:new Date().toISOString(),keys};}
/* how far a snapshot got: the furthest floor reached and the richest wallet, for labels and for not overwriting a good backup with a wiped save */
function saveSummary(snap){let top=0,cash=0,chars=0;try{const j=JSON.parse(snap.keys.nb86jobs||'{}');top=Number.isFinite(j.top)?j.top:0;}catch(e){}
 try{const p=JSON.parse(snap.keys.nb86prog||'{}');for(const k in p){const c=p[k];if(c&&typeof c==='object'){chars++;if(Number.isFinite(c.wallet))cash=Math.max(cash,c.wallet);}}}catch(e){}
 return {top,cash,chars};}
function saveLabel(snap){const s=saveSummary(snap),d=snap.at?new Date(snap.at):null;
 return (d&&!isNaN(d)?d.toLocaleDateString(undefined,{day:'numeric',month:'short'})+' '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})+' · ':'')+'FLOOR '+(s.top+1)+' · $'+(typeof fmt==='function'?fmt(s.cash):s.cash);}

function b64FromBytes(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s);}
function bytesFromB64(b){const s=atob(b),u8=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u8[i]=s.charCodeAt(i);return u8;}
async function pipeBytes(u8,stream){const out=new Response(new Blob([u8]).stream().pipeThrough(stream));return new Uint8Array(await out.arrayBuffer());}
async function saveEncode(snap){const raw=new TextEncoder().encode(JSON.stringify(snap));
 if(typeof CompressionStream==='function'){try{return 'NV1:'+b64FromBytes(await pipeBytes(raw,new CompressionStream('gzip')));}catch(e){}}
 return 'NV0:'+b64FromBytes(raw);}
/* a code back into a snapshot, or throws a message fit for the player */
async function saveDecode(code){const c=String(code||'').replace(/\s+/g,'');const m=/^NV([01]):([A-Za-z0-9+/=]+)$/.exec(c);
 if(!m)throw new Error("That isn't a Neon Vice save code. It starts with NV1: or NV0:");
 let bytes;try{bytes=bytesFromB64(m[2]);}catch(e){throw new Error('The code is damaged. Copy it again in one piece.');}
 if(m[1]==='1'){if(typeof DecompressionStream!=='function')throw new Error("This browser can't open compressed codes. Try another browser.");
  try{bytes=await pipeBytes(bytes,new DecompressionStream('gzip'));}catch(e){throw new Error('The code is damaged or cut short. Copy it again in one piece.');}}
 let snap;try{snap=JSON.parse(new TextDecoder().decode(bytes));}catch(e){throw new Error('The code is damaged. Copy it again in one piece.');}
 if(!snap||typeof snap!=='object'||!snap.keys||typeof snap.keys!=='object'||!snap.keys.nb86prog)throw new Error('The code has no progress in it.');
 for(const k of Object.keys(snap.keys)){if(!SAVE_KEYS.includes(k)||typeof snap.keys[k]!=='string')throw new Error('The code has something odd in it, so it was not loaded.');
  if(k!=='nvgfx'&&k!=='nb86walk'){try{const o=JSON.parse(snap.keys[k]);if(!o||typeof o!=='object'||Array.isArray(o))throw 0;}catch(e){throw new Error('Part of the code is damaged, so it was not loaded.');}}}
 return snap;}

/* write a snapshot over the current save and reload; the current save is kept once as an undo */
function saveApply(snap){const undo=saveSnapshot();if(undo.keys.nb86prog)saveLsSet(SAVE_UNDO,JSON.stringify(undo));
 for(const k of SAVE_KEYS)SAVE.blocked.add(k);/* nothing still running may write over the restored save before the reload */
 for(const k of SAVE_KEYS)if(!saveLsSet(k,Object.hasOwn(snap.keys,k)?snap.keys[k]:null))return false;
 setTimeout(()=>location.reload(),SAVE_TEST?0:600);return true;}
let SAVE_TEST=false;

/* ---- the rolling backup: the latest copy, plus the copy from an earlier day ---- */
function saveBackupNow(force){const now=Date.now();if(!force&&now-saveBakAt<60000)return false;saveBakAt=now;
 if(typeof SAVE==='object'&&SAVE.blocked&&SAVE.blocked.size)return false;/* a save we couldn't read is not something to back up */
 const snap=saveSnapshot();if(!snap.keys.nb86prog)return false;
 let old=null;try{old=JSON.parse(saveLs(SAVE_BAK)||'null');}catch(e){}
 if(old&&old.keys){const a=saveSummary(snap),b=saveSummary(old);
  /* a save that suddenly lost its progress (a wipe, a bad restore) must not replace the good copy */
  if(a.top===0&&a.cash===0&&(b.top>0||b.cash>0))return false;
  if(JSON.stringify(old.keys)===JSON.stringify(snap.keys))return false;
  if(String(old.at).slice(0,10)!==snap.at.slice(0,10))saveLsSet(SAVE_BAK1,JSON.stringify(old));}
 return saveLsSet(SAVE_BAK,JSON.stringify(snap));}
function saveBackups(){const out=[];for(const k of [SAVE_BAK,SAVE_BAK1,SAVE_UNDO]){try{const s=JSON.parse(saveLs(k)||'null');if(s&&s.keys&&s.keys.nb86prog)out.push({k,s});}catch(e){}}return out;}
/* ask the browser not to clear our storage when space runs low or the site hasn't been opened for a while */
function savePersist(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(p=>p||navigator.storage.persist()).catch(()=>{});}catch(e){}}

/* ---- the screen ---- */
function saveMsg(t,bad){const m=$('svMsg');m.textContent=t||'';m.style.color=bad?'#ff6a8a':'#7dffb0';}
async function openSaveCode(){if(typeof sfx==='function')sfx('blip');saveBackTo=state;state='savecode';saveBackupNow(true);
 $('svCode').value='';$('svPaste').value='';saveMsg('');$('svCur').textContent=saveLabel(saveSnapshot());
 $('svShare').style.display=navigator.share?'':'none';renderSaveBackups();appHint();show('sSave');
 try{$('svCode').value=await saveEncode(saveSnapshot());}catch(e){saveMsg('Could not make a code: '+e.message,true);}}
function renderSaveBackups(){const names={[SAVE_BAK]:'LATEST BACKUP',[SAVE_BAK1]:'EARLIER BACKUP',[SAVE_UNDO]:'BEFORE LAST RESTORE'};
 $('svBaks').innerHTML=saveBackups().map(({k,s})=>`<button class="btn alt sm" data-bak="${k}">${names[k]} · ${saveLabel(s)}</button>`).join('')||'<div class="hint">No backups yet. One is kept automatically as you play.</div>';}
function saveCodeBack(){if(state!=='savecode')return;if(typeof sfx==='function')sfx('blip');state=saveBackTo||'title';saveBackTo=null;show('sPause');}
function saveConfirm(label,go){const b=$('svConfirm');b.style.display='';$('svConfirmT').textContent='Replace your current save with '+label+'? Your current save is kept as BEFORE LAST RESTORE.';
 $('svYes').onclick=()=>{b.style.display='none';if(saveApply(go))saveMsg('Restored. Reloading...');else saveMsg('Could not write the save. Is storage full or blocked?',true);};
 $('svNo').onclick=()=>{b.style.display='none';saveMsg('');};}
async function saveCopy(){const t=$('svCode').value;if(!t)return;try{await navigator.clipboard.writeText(t);saveMsg('Copied. Keep it somewhere safe, like a note or a message to yourself.');}
 catch(e){const a=$('svCode');a.focus();a.select();saveMsg('Selected. Copy it with your keyboard or long-press.');}}
async function saveShare(){const t=$('svCode').value;if(!t||!navigator.share)return;try{await navigator.share({title:'Neon Vice save',text:t});}catch(e){}}
function saveDownload(){const t=$('svCode').value;if(!t)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));
 a.download='neon-vice-save-'+new Date().toISOString().slice(0,10)+'.txt';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);saveMsg('Downloaded.');}
async function saveLoadPasted(){let snap;try{snap=await saveDecode($('svPaste').value);}catch(e){saveMsg(e.message,true);return;}saveConfirm('the pasted save ('+saveLabel(snap)+')',snap);}
async function saveLoadFile(f){if(!f)return;try{$('svPaste').value=(await f.text()).trim();await saveLoadPasted();}catch(e){saveMsg('Could not read that file.',true);}}

(function saveWire(){if(typeof document==='undefined'||!document.getElementById('sSave'))return;
 $('bSaveCode').onclick=()=>openSaveCode();$('svBack').onclick=()=>saveCodeBack();$('svCopy').onclick=()=>saveCopy();$('svShare').onclick=()=>saveShare();
 $('svDl').onclick=()=>saveDownload();$('svLoad').onclick=()=>saveLoadPasted();$('svFile').onchange=e=>saveLoadFile(e.target.files&&e.target.files[0]);
 $('svBaks').onclick=e=>{const b=e.target.closest('[data-bak]');if(!b)return;const hit=saveBackups().find(x=>x.k===b.dataset.bak);if(hit)saveConfirm(b.textContent.split(' · ')[0].toLowerCase(),hit.s);};
 savePersist();
 setInterval(()=>{try{saveBackupNow(false);}catch(e){}},60000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)try{saveBackupNow(true);}catch(e){}});})();

/* ================= PHONE APP =================
   manifest.webmanifest + sw.js make the game installable: a home-screen icon, full screen with no browser bar, offline once
   loaded, and on iPhones its own storage that Safari's clean-ups don't touch. Android/desktop Chrome offer an install prompt,
   shown as INSTALL AS AN APP on the title screen; iPhones install from Share > Add to Home Screen, which the save screen says. */
let appPrompt=null;
const appInstalled=()=>{try{return matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}catch(e){return false;}};
const appIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function appHint(){const el=document.getElementById('svApp');if(!el)return;
 el.textContent=appInstalled()?'Playing as an installed app.':appIOS()?'Tip: in Safari, tap Share, then Add to Home Screen. The game then opens full screen and keeps its own storage.':appPrompt?'Tip: install the game as an app from the title screen for full screen and safer saves.':'';}
(function appWire(){if(typeof document==='undefined'||typeof navigator==='undefined')return;
 /* tests drive the page directly; a service worker caching responses under them would only get in the way */
 if('serviceWorker' in navigator&&!navigator.webdriver&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
 const b=document.getElementById('bInstall');if(!b)return;
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();appPrompt=e;if(!appInstalled())b.style.display='';});
 addEventListener('appinstalled',()=>{appPrompt=null;b.style.display='none';});
 b.onclick=async()=>{if(!appPrompt)return;b.style.display='none';try{appPrompt.prompt();await appPrompt.userChoice;}catch(e){}appPrompt=null;};})();
