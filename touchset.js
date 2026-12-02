'use strict';
/* ================= TOUCH CONTROLS SETUP =================
   Settings > TOUCH CONTROLS. Phones were stuck with one fixed layout and a hard-wired aim assist; now the player picks:
   - BUTTON SIZE: small / medium / large (every on-screen button: GRAB, RELOAD, USE, SLAP, SPARE/FINISH...)
   - HANDED: right (move on the left, aim on the right) or left (mirrored: move on the right, buttons on the left)
   - AIM ASSIST on the aim thumb: off / light / normal (the old fixed amount) / strong
   - MOVE STICK: floating (appears where your thumb lands, the old way) or fixed (always in the same corner, drawn faintly)
   - VIBRATION on hits and kills (phones that support it; iPhones ignore it)
   Left-handed buttons sit lower, clear of the objective, radar and health in the top-left corner.
   Stored in SET.touch with the other settings (nb86). Loaded before the inline script; all game globals are used at call time. */
const TS_DEF={size:'m',left:false,assist:'normal',fixed:false,buzz:true};
const TS_SIZE={s:0.8,m:1,l:1.3},TS_ASSIST={off:0,light:0.16,normal:0.32,strong:0.5};
const TS_NAMES={size:{s:'SMALL',m:'MEDIUM',l:'LARGE'},assist:{off:'OFF',light:'LIGHT',normal:'NORMAL',strong:'STRONG'}};
let tsBackTo=null;
function TS(){const t=SET.touch&&typeof SET.touch==='object'&&!Array.isArray(SET.touch)?SET.touch:(SET.touch={});
 for(const k in TS_DEF)if(typeof t[k]!==typeof TS_DEF[k])t[k]=TS_DEF[k];
 if(!TS_SIZE[t.size])t.size='m';if(!Object.hasOwn(TS_ASSIST,t.assist))t.assist='normal';return t;}
const tsLeft=()=>TS().left,tsFixed=()=>TS().fixed,tsAssist=()=>TS_ASSIST[TS().assist];
/* which stick a new touch at x starts: 'L' moves, 'R' aims */
function tsSide(x){const right=x>=vw/2;return (tsLeft()?!right:right)?'R':'L';}
/* where the fixed move stick sits */
function tsAnchor(){const r=Math.min(vw,vh);return {x:tsLeft()?vw-Math.max(90,r*0.22):Math.max(90,r*0.22),y:vh-Math.max(90,r*0.26)};}
function tsVibe(ms){if(!touchMode||!TS().buzz)return;try{if(navigator.vibrate)navigator.vibrate(Math.max(10,Math.min(80,ms|0)));}catch(e){}}

/* the layout lives in one style block: buttons scale, and the left-handed layout mirrors the button layers (labels stay readable) */
function tsApply(){let st=document.getElementById('tsStyle');if(!st){st=document.createElement('style');st.id='tsStyle';document.head.appendChild(st);}
 const k=TS_SIZE[TS().size],m=tsLeft(),lay='#touchUI,#hubUI,#slapUI';
 st.textContent=`${lay}{transform:${m?'scaleX(-1)':'none'}}`+
  `#touchUI .tb,#hubUI .tb,#slapUI .tb{transform:scale(${m?-k:k},${k})}`+
  /* the top-left corner holds the objective, radar and health, so the mirrored buttons sit lower than on the right */
  (m?`#touchUI .tb:not(#bPause):not(#bRestart),#slapUI .tb,#bUse{transform:translateY(22vh) scale(${-k},${k})}`:'')+
  `#mercyUI .tb{transform:scale(${k})}`;}

function tsSync(){const t=TS(),b=(id,txt)=>{const e=document.getElementById(id);if(e)e.textContent=txt;};
 b('tsSize','BUTTON SIZE: '+TS_NAMES.size[t.size]);b('tsLeft','HANDED: '+(t.left?'LEFT (MOVE ON THE RIGHT)':'RIGHT (MOVE ON THE LEFT)'));
 b('tsAssist','AIM ASSIST: '+TS_NAMES.assist[t.assist]);b('tsFixed','MOVE STICK: '+(t.fixed?'FIXED IN THE CORNER':'FLOATING'));
 b('tsBuzz','VIBRATION: '+(t.buzz?'ON':'OFF')+(typeof navigator!=='undefined'&&navigator.vibrate?'':' (NOT ON THIS DEVICE)'));}
function tsCycle(key){const t=TS(),nx=(o,v)=>{const ks=Object.keys(o);return ks[(ks.indexOf(v)+1)%ks.length];};
 if(key==='size')t.size=nx(TS_SIZE,t.size);else if(key==='assist')t.assist=nx(TS_ASSIST,t.assist);else t[key]=!t[key];
 if(typeof saveSet==='function')saveSet();tsApply();tsSync();if(typeof sfx==='function')sfx('blip');if(key==='buzz'&&t.buzz){const was=touchMode;touchMode=true;tsVibe(40);touchMode=was;}}
function openTouchSet(){if(typeof sfx==='function')sfx('blip');tsBackTo=state;state='touchset';tsSync();show('sTouch');}
function touchSetBack(){if(state!=='touchset')return;if(typeof sfx==='function')sfx('blip');state=tsBackTo||'title';tsBackTo=null;show('sPause');}

(function tsWire(){if(typeof document==='undefined'||!document.getElementById('sTouch'))return;
 document.getElementById('bTouchSet').onclick=()=>openTouchSet();document.getElementById('tsBack').onclick=()=>touchSetBack();
 for(const [id,key] of [['tsSize','size'],['tsLeft','left'],['tsAssist','assist'],['tsFixed','fixed'],['tsBuzz','buzz']])document.getElementById(id).onclick=()=>tsCycle(key);
 tsApply();})();
