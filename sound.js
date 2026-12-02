'use strict';
/* Split out of index.html's inline script (C10): the dev plan-preview gate, then audio: the Web Audio graph, sound effects and the music sequencer.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
'use strict';
/* W2f dev gate (not shipped to players): ?planplay=motel|penthouse registers a plan-stage preview errand on the job list */
(()=>{const id=new URLSearchParams(location.search).get('planplay'),names={motel:'Motel Sunset',penthouse:'The Penthouse'};if(!Object.hasOwn(names,id)||!PLANS[id])return;
 const m=PLAN.stageDefs(PLAN.playable(PLANS[id]));for(const s of Object.values(m.stageDefs))s.def.preview=true;
 MISSIONS['plan_'+id]={kind:'side',name:names[id]+' (plan preview)',base:0,...m};})();
if(!gl)throw new Error('no webgl');
/* ================= AUDIO ================= */
let AC=null,master,musicG,sfxG,noiseBuf,musTimer=null,musStep=0,musNext=0,audioFailed=false;
function audioFailure(e){if(!audioFailed)console.error('Audio recovery failed',e);audioFailed=true;$('audioWarning').style.display='block';}
function audioRecovered(){if(AC&&AC.state==='running'){audioFailed=false;$('audioWarning').style.display='none';}}
function resumeAudio(){if(contextLost||!AC||!SET.sound)return;if(AUD.rebuild&&navigator.userActivation?.isActive!==false){rebuildAudio();return;}if(!['suspended','interrupted'].includes(AC.state)||navigator.userActivation?.isActive===false)return;
 try{AC.resume().then(audioRecovered,audioFailure);}catch(e){audioFailure(e);}}
/* On phones the audio thread gets a bigger buffer ('playback'): a busy frame or a hot GPU then no longer starves it into the clicks and
   drop-outs a small, low-latency buffer gives. Sounds come in a few hundredths of a second later, which nobody hears in a shooter like this */
function audioCtx(){const C=window.AudioContext||window.webkitAudioContext;if(PHONE){try{return new C({latencyHint:'playback'});}catch(e){}}return new C();}
function initAudio(){if(contextLost)return;if(AC){resumeAudio();return;}try{AC=audioCtx();}catch(e){audioFailure(e);return;}
 AC.addEventListener('statechange',audioRecovered);if(!AUD.timer)AUD.timer=setInterval(audioWatch,1000);
 master=AC.createGain();master.gain.value=SET.sound?0.6:0;
 /* output limiter: many overlapping shots (or a big firefight) can sum past full scale; the hardware then clips them into crackle.
    This catches the peaks just before the speaker, quietly, and leaves normal levels untouched */
 const lim=AC.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=2;lim.ratio.value=20;lim.attack.value=0.002;lim.release.value=0.09;master.connect(lim);lim.connect(AC.destination);
 try{AUD.probe=AC.createAnalyser();AUD.probe.fftSize=256;AUD.buf=new Float32Array(256);master.connect(AUD.probe);}catch(e){AUD.probe=null;}
 musicG=AC.createGain();musicG.gain.value=0.34;musicG.connect(master);sfxG=AC.createGain();sfxG.gain.value=0.85;sfxG.connect(master);
 noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 initGunBus();initMusicBus();musTimer=setInterval(schedMusic,40);resumeAudio();}
/* Audio watchdog: the sound must never stay dead. Once a second it checks the engine:
   - a context the browser suspended or interrupted (tab switch, phone lock, a call, Bluetooth change) is asked to resume,
     which browsers allow once the page has been used; Safari waits for the next tap, which resumeAudio() handles;
   - a context whose clock has stopped, or whose output has gone NaN (one bad value inside a filter, compressor or the reverb
     silences everything after it for good), is closed and rebuilt from scratch: at once, or on the next tap, click or key.
   sfx() also caps how many sounds can overlap, so a long firefight cannot swamp a phone's audio thread. */
const AUD={timer:null,probe:null,buf:null,lastT:-1,stuck:0,tryT:0,rebuild:false,rebuilds:0,since:0,wake:false};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)AUD.wake=true;});
function audioWatch(){if(contextLost||!AC||document.hidden)return;const st=AC.state,now=performance.now();
 if(st==='closed'){AUD.rebuild=true;return;}
 if(st!=='running'){AUD.lastT=-1;AUD.stuck=0;
  /* a suspended context is only woken by a real gesture (resumeAudio, from the tap/click/key listeners) or by coming back to the tab:
     retrying on a timer just asks the browser again and again, and gets refused each time */
  if(AUD.wake){AUD.wake=false;if(SET.sound)resumeAudio();}return;}
 const t=AC.currentTime;AUD.stuck=t===AUD.lastT?AUD.stuck+1:0;AUD.lastT=t;let bad=AUD.stuck>=3;
 if(!bad&&AUD.probe&&SET.sound){AUD.probe.getFloatTimeDomainData(AUD.buf);for(let i=0;i<AUD.buf.length;i+=2)if(!Number.isFinite(AUD.buf[i])){bad=true;break;}}
 if(!bad)return;
 if(now-AUD.since>60000){AUD.since=now;AUD.rebuilds=0;}if(AUD.rebuilds>=3)return; // a machine with no working output: stop trying
 AUD.rebuilds++;if(navigator.userActivation?.hasBeenActive===false)AUD.rebuild=true;else rebuildAudio();}
function rebuildAudio(){AUD.rebuild=false;AUD.stuck=0;AUD.lastT=-1;const old=AC;if(musTimer)clearInterval(musTimer);musTimer=null;
 try{if(old&&old.state!=='closed')old.close().catch(()=>{});}catch(e){}
 AC=null;ENG=null;FOUNT=null;GBUF=null;gbufTried=false;recBus=null;gunBus=null;sfxRev=null;VOICES.length=0;
 MUS.track='';MUS.pending=null;MUS.muffled=false;initAudio();}
function env(g,t,a,pk,dec){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec);}
function noise(t,dur,type,f0,f1,vol,dest,q){if(!AC||AC.state!=='running')return;const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);f.Q.value=q||1;const g=AC.createGain();env(g,t,0.002,vol,dur);s.connect(f);f.connect(g);g.connect(dest||sfxG);s.start(t,Math.random()*0.5);s.stop(t+dur+0.05);}
function tone(t,dur,type,f0,f1,vol,dest,a){if(!AC||AC.state!=='running')return;a=a||0.002;const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=AC.createGain();env(g,t,a,vol,dur);o.connect(g);g.connect(dest||sfxG);o.start(t);o.stop(t+a+dur+0.05);}
const SFX={
 pistol:t=>{noise(t,0.2,'lowpass',4200,300,0.7);tone(t,0.16,'sine',170,40,0.7);},
 revolver:t=>{noise(t,0.3,'lowpass',3600,200,0.9);tone(t,0.22,'sine',140,32,0.9);},
 silenced:t=>{noise(t,0.07,'bandpass',1800,700,0.35,sfxG,2);tone(t,0.04,'square',320,120,0.08);},
 shotgun:t=>{noise(t,0.42,'lowpass',3200,140,1);tone(t,0.28,'sine',130,30,1);tone(t+0.32,0.05,'square',300,200,0.08);tone(t+0.42,0.05,'square',240,160,0.08);},
 double:t=>{noise(t,0.5,'lowpass',2800,110,1.1);tone(t,0.32,'sine',110,26,1.1);},
 smg:t=>{noise(t,0.09,'lowpass',5000,700,0.5);tone(t,0.06,'square',210,60,0.12);},
 rifle:t=>{noise(t,0.14,'lowpass',6000,500,0.65);tone(t,0.1,'sawtooth',260,60,0.18);},
 punch:t=>{tone(t,0.11,'sine',150,45,0.9);noise(t,0.07,'lowpass',1300,200,0.45);},
 swing:t=>{noise(t,0.14,'bandpass',700,3200,0.22,sfxG,2);},
 slash:t=>{noise(t,0.12,'highpass',2500,6000,0.3,sfxG,2);},
 splat:t=>{noise(t,0.32,'lowpass',1500,110,0.8,sfxG,5);tone(t,0.22,'sine',95,32,0.55);},
 door:t=>{tone(t,0.12,'square',95,50,0.25);noise(t,0.12,'lowpass',900,100,0.6);},
 carOpen:t=>{tone(t,0.025,'square',1400,900,0.07);noise(t,0.05,'bandpass',2400,1600,0.18,sfxG,4);tone(t+0.03,0.08,'sine',220,140,0.12);},
 carShut:t=>{tone(t,0.14,'sine',120,55,0.6);noise(t,0.1,'lowpass',1100,140,0.55);tone(t+0.01,0.03,'square',900,600,0.05);},
 pick:t=>{tone(t,0.04,'square',500,500,0.12);tone(t+0.05,0.05,'square',800,800,0.12);},
 click:t=>{tone(t,0.03,'square',1800,1800,0.08);},
 ric:t=>{tone(t,0.12,'sine',2400,900,0.06);},
 thud:t=>{noise(t,0.08,'lowpass',600,150,0.4);},
 throw:t=>{noise(t,0.2,'bandpass',500,1600,0.25,sfxG,3);},
 die:t=>{tone(t,0.7,'sawtooth',220,40,0.35);noise(t,0.5,'lowpass',800,80,0.5);},
 cash:t=>{[0,0.06,0.12].forEach((d,i)=>tone(t+d,0.09,'triangle',880*(1+i*0.26),880*(1+i*0.26),0.22));},
 clear:t=>{[0,0.1,0.2,0.3].forEach((d,i)=>tone(t+d,0.18,'square',440*[1,1.26,1.5,2][i],440*[1,1.26,1.5,2][i],0.12));},
 blip:t=>{tone(t,0.06,'square',520,780,0.1);},
 vest:t=>{tone(t,0.1,'square',300,120,0.2);noise(t,0.1,'highpass',3000,1500,0.3);},
 alert:t=>{tone(t,0.08,'square',900,900,0.06);tone(t+0.09,0.1,'square',1200,1200,0.06);},
 ring:t=>{for(let i=0;i<6;i++)tone(t+i*0.07,0.05,'square',i%2?1400:1100,i%2?1400:1100,0.05);},
 type:t=>{tone(t,0.015,'square',2200,2200,0.025);},
};
let gunBus=null,sfxRev=null;
function initGunBus(){gunBus=AC.createWaveShaper();gunBus.curve=distCurve(7);gunBus.oversample='2x';const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=9000;const comp=AC.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=5;comp.attack.value=0.001;comp.release.value=0.1;const gg=AC.createGain();gg.gain.value=0.75;gunBus.connect(lp);lp.connect(comp);comp.connect(gg);gg.connect(sfxG);
 sfxRev=AC.createConvolver();sfxRev.buffer=impulse(0.75,3.4);const rg=AC.createGain();rg.gain.value=0.45;sfxRev.connect(rg);rg.connect(sfxG);buildGunBufs();buildMeleeBufs();loadGunAudio();}
function shot(t,o){noise(t,0.035,'highpass',3500,1500,o.crack,gunBus);noise(t,o.dur,'lowpass',o.bf,110,o.body,gunBus,1.3);tone(t,o.dur*1.4,'sine',o.sf,26,o.sub,sfxG);tone(t,o.dur*0.35,'square',o.sf*1.7,45,o.sub*0.3,gunBus);
 const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=2200;const g=AC.createGain();env(g,t,0.002,o.tail,0.1);s.connect(f);f.connect(g);g.connect(sfxRev);s.start(t,Math.random()*0.5);s.stop(t+0.15);}
function mech(t,f,v){noise(t,0.04,'bandpass',f,f*0.7,v,sfxG,3);tone(t,0.03,'square',f*0.25,f*0.18,v*0.4,sfxG);}
Object.assign(SFX,{
 pistol:t=>{shot(t,{crack:0.55,body:0.95,bf:3600,sub:0.95,sf:150,dur:0.22,tail:0.55});mech(t+0.07,2600,0.12);},
 revolver:t=>{shot(t,{crack:0.75,body:1.15,bf:3000,sub:1.2,sf:115,dur:0.34,tail:0.9});mech(t+0.12,1800,0.1);},
 silenced:t=>{noise(t,0.09,'bandpass',1300,500,0.6,gunBus,2);tone(t,0.12,'sine',130,50,0.55,sfxG);mech(t+0.05,2800,0.15);},
 shotgun:t=>{shot(t,{crack:0.95,body:1.35,bf:2600,sub:1.35,sf:95,dur:0.46,tail:1.1});mech(t+0.34,1500,0.35);mech(t+0.47,900,0.4);},
 double:t=>{shot(t,{crack:1,body:1.5,bf:2300,sub:1.5,sf:80,dur:0.55,tail:1.3});tone(t+0.015,0.5,'sine',70,24,1,sfxG);},
 smg:t=>{shot(t,{crack:0.45,body:0.65,bf:4200,sub:0.55,sf:170,dur:0.1,tail:0.25});},
 rifle:t=>{shot(t,{crack:0.8,body:0.8,bf:5200,sub:0.75,sf:150,dur:0.16,tail:0.45});},
 boss:t=>{tone(t,0.5,'sawtooth',90,40,0.4);noise(t,0.4,'lowpass',600,80,0.6);}});
const GB={};
function mkGun(o){const sr=AC.sampleRate,len=Math.floor(sr*o.len),b=AC.createBuffer(1,len,sr),d=b.getChannelData(0);let lp=0,lp2=0,ph=0;const a2=1-Math.exp(-2*Math.PI*o.tf/sr);
 for(let i=0;i<len;i++){const t=i/sr,n=Math.random()*2-1;const crack=n*Math.exp(-t/o.ct)*o.c;
  const cut=o.f0*Math.exp(-t/o.fd)+o.f1,a=1-Math.exp(-2*Math.PI*cut/sr);lp+=(n-lp)*a;const blast=lp*Math.exp(-t/o.bt)*o.b;
  const f=o.sf*(1+2*Math.exp(-t/0.012));ph+=2*Math.PI*f/sr;const body=Math.sin(ph)*Math.exp(-t/o.st)*o.s;
  lp2+=(n-lp2)*a2;const tail=lp2*Math.exp(-t/o.tt)*o.t*Math.min(1,t/0.008);d[i]=Math.tanh((crack+blast+body+tail)*o.g)*0.95;}return b;}
function mkMetal(fr,dec,nz,len,nd){const sr=AC.sampleRate,L=Math.floor(sr*len),b=AC.createBuffer(1,L,sr),d=b.getChannelData(0);
 for(let i=0;i<L;i++){const t=i/sr;let v=(Math.random()*2-1)*Math.exp(-t/(nd||0.004))*nz;for(let k=0;k<fr.length;k++)v+=Math.sin(2*Math.PI*fr[k]*t+k)*Math.exp(-t/(dec*(1-k*0.15)))*0.4/(k+1);d[i]=Math.tanh(v*1.5)*0.9;}return b;}
function buildGunBufs(){
 GB.pistol=mkGun({len:0.6,ct:0.0016,c:1.1,f0:5500,fd:0.014,f1:320,bt:0.04,b:3.4,sf:105,st:0.045,s:0.85,tf:1200,tt:0.18,t:1.1,g:1.35});
 GB.revolver=mkGun({len:0.85,ct:0.002,c:1.3,f0:4800,fd:0.02,f1:260,bt:0.06,b:4,sf:85,st:0.07,s:1.05,tf:1000,tt:0.28,t:1.4,g:1.6});
 GB.shotgun=mkGun({len:1.0,ct:0.0028,c:1.3,f0:3800,fd:0.028,f1:190,bt:0.085,b:4.6,sf:68,st:0.1,s:1.2,tf:900,tt:0.36,t:1.7,g:1.7});
 GB.double=mkGun({len:1.2,ct:0.003,c:1.4,f0:3400,fd:0.034,f1:160,bt:0.11,b:5,sf:58,st:0.13,s:1.35,tf:800,tt:0.44,t:1.9,g:1.9});
 GB.smg=mkGun({len:0.4,ct:0.0012,c:0.9,f0:6000,fd:0.01,f1:380,bt:0.028,b:3,sf:125,st:0.03,s:0.6,tf:1400,tt:0.12,t:0.9,g:1.25});
 GB.rifle=mkGun({len:0.65,ct:0.0009,c:1.6,f0:8000,fd:0.009,f1:480,bt:0.033,b:3.2,sf:115,st:0.04,s:0.75,tf:1500,tt:0.22,t:1.2,g:1.5});
 GB.silenced=mkGun({len:0.25,ct:0.0006,c:0.15,f0:2200,fd:0.015,f1:350,bt:0.022,b:2.2,sf:180,st:0.02,s:0.3,tf:900,tt:0.05,t:0.25,g:1.0});
 GB.slide=mkMetal([2400,3900,5600],0.012,0.9,0.07);GB.rack1=mkMetal([1100,1900,3100],0.02,1.1,0.09,0.006);GB.rack2=mkMetal([800,1500,2600],0.025,1.2,0.11,0.008);
 GB.tink=mkMetal([5400,7900,10300],0.05,0.1,0.18);GB.hammer=mkMetal([1800,3200],0.01,0.7,0.05);}
function pb(buf,t,vol,rate,rev){if(!buf||!AC||AC.state!=='running')return;const s=AC.createBufferSource();s.buffer=buf;s.playbackRate.value=rate||1;const g=AC.createGain();g.gain.value=vol;s.connect(g);g.connect(sfxG);if(rev&&sfxRev){const r=AC.createGain();r.gain.value=rev;g.connect(r);r.connect(sfxRev);}s.start(t);}
const rr=()=>0.94+Math.random()*0.12;
Object.assign(SFX,{
 pistol:(t,v=1)=>{pb(GB.pistol,t,0.85*v,rr(),0.35);pb(GB.slide,t+0.045,0.22*v,rr());pb(GB.tink,t+rnd(0.35,0.55),0.07*v,rr());},
 revolver:(t,v=1)=>{pb(GB.revolver,t,0.95*v,rr(),0.45);pb(GB.hammer,t+0.18,0.12*v,rr());},
 silenced:(t,v=1)=>{pb(GB.silenced,t,0.7*v,rr(),0.1);pb(GB.slide,t+0.02,0.4*v,rr());pb(GB.tink,t+rnd(0.35,0.55),0.07*v,rr());},
 shotgun:(t,v=1)=>{pb(GB.shotgun,t,1*v,rr(),0.5);pb(GB.rack1,t+0.34,0.42*v,rr());pb(GB.rack2,t+0.47,0.45*v,rr());},
 double:(t,v=1)=>{pb(GB.double,t,1*v,rr(),0.55);},
 smg:(t,v=1)=>{pb(GB.smg,t,0.7*v,rr(),0.25);if(Math.random()<0.4)pb(GB.tink,t+rnd(0.3,0.6),0.05*v,rr());},
 rifle:(t,v=1)=>{pb(GB.rifle,t,0.85*v,rr(),0.35);pb(GB.tink,t+rnd(0.35,0.6),0.06*v,rr());}});

/* ---- real gun recordings (GUNCLIP/GUNSND in weapons.js): one CC0 sprite, audio/guns.mp3. Until it has loaded, or where it
   cannot (file://, no fetch, decode failure), the synthesized guns above keep playing. Recordings skip the distortion bus:
   they go through their own compressor, with a little of the room reverb. ---- */
let GBUF=null,gbufTried=false,recBus=null;const GCLIP={};
let fxSeed=7;const frnd=(a,b)=>{fxSeed=(fxSeed*16807)%2147483647;return a+(b-a)*(fxSeed/2147483647);}; // cosmetic only: keeps the seeded Math.random untouched
function loadGunAudio(){if(gbufTried||!AC||typeof fetch!=='function'||location.protocol==='file:')return;gbufTried=true;
 try{const comp=AC.createDynamicsCompressor();comp.threshold.value=-20;comp.knee.value=6;comp.ratio.value=4;comp.attack.value=0.001;comp.release.value=0.12;
  recBus=AC.createGain();recBus.gain.value=1;const mk=AC.createGain();mk.gain.value=1.7;recBus.connect(comp);comp.connect(mk);mk.connect(sfxG);}catch(e){recBus=null;return;}
 fetch('audio/guns.mp3').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();})
  .then(ab=>new Promise((ok,no)=>{const p=AC.decodeAudioData(ab,ok,no);if(p&&p.catch)p.catch(no);}))
  .then(buf=>{const d=buf.getChannelData(0),sr=buf.sampleRate;
   // find each clip's real start (decoders pad MP3s differently): the first sample above 8% of the clip's peak, minus 4 ms
   for(const k in GUNCLIP){const [o,l]=GUNCLIP[k],a=Math.max(0,Math.floor((o-0.04)*sr)),b=Math.min(d.length,Math.floor((o+Math.min(l,0.3))*sr));let pk=0;for(let i=a;i<b;i++){const v=Math.abs(d[i]);if(v>pk)pk=v;}
    let s=a;while(s<b&&Math.abs(d[s])<pk*0.08)s++;GCLIP[k]=[clamp(s/sr-0.004,Math.max(0,o-0.04),o+0.04),l];}
   GBUF=buf;})
  .catch(()=>{GBUF=null;});}
function gclip(k,t,vol,rate,rev){const c=GCLIP[k];if(!c||!GBUF||!recBus||!AC||AC.state!=='running'||!SET.sound)return false;
 const s=AC.createBufferSource();s.buffer=GBUF;s.playbackRate.value=rate||1;const g=AC.createGain();g.gain.value=vol;s.connect(g);g.connect(recBus);
 if(rev&&sfxRev){const r=AC.createGain();r.gain.value=rev;g.connect(r);r.connect(sfxRev);}s.start(t,c[0],c[1]);return true;}
const GSHOTV={pistol:0.9,silenced:0.8,dual:0.9,revolver:1,shotgun:1,double:1,smg:0.75,rifle:0.9,ak:0.95,deagle:1,gl:0.95,colt:0.95,mac:0.62,spas:1,mini:0.9,lever:1,hunter:1.05};
const GSHOTR={deagle:0.88,gl:0.72,mac:1.06};
/* room reverb sent with each shot: the big rifles roll out longer; the MAC-10 stays dry so its rattle doesn't smear */
const GSHOTREV={mac:0.14,lever:0.42,hunter:0.6,spas:0.36}; // pitch: the Desert Eagle borrows a .45 shot dropped a little, the M79 a 12-gauge dropped into a thump
SFX.colt=(t,v=1)=>{pb(GB.colt,t,0.9*v,rr(),0.4);pb(GB.slide,t+0.05,0.24*v,0.85*rr());pb(GB.tink,t+frnd(0.35,0.55),0.07*v,0.9);};
SFX.mac=(t,v=1)=>{pb(GB.mac,t,0.62*v,rr(),0.12);};
SFX.spas=(t,v=1)=>{pb(GB.shotgun,t,0.95*v,1.08*rr(),0.4);pb(GB.slide,t+0.06,0.3*v,0.6);};
SFX.mini=(t,v=1)=>{pb(GB.rifle,t,0.85*v,0.92*rr(),0.35);pb(GB.slide,t+0.05,0.2*v,0.7);};
SFX.lever=(t,v=1)=>{pb(GB.hunter,t,0.9*v,1.15*rr(),0.45);pb(GB.rack1,t+0.26,0.4*v,0.8);pb(GB.rack2,t+0.42,0.42*v,0.9);};
SFX.hunter=(t,v=1)=>{pb(GB.hunter,t,1*v,rr(),0.6);pb(GB.rack1,t+0.45,0.35*v,0.7);pb(GB.rack2,t+0.7,0.4*v,0.75);};
SFX.ak=SFX.ak||SFX.rifle;SFX.deagle=SFX.deagle||((t,v=1)=>{pb(GB.revolver,t,0.95*v,0.85,0.45);});SFX.gl=SFX.gl||SFX.double;
for(const n in SND_GUN){const syn=SFX[n],S=GUNSND[SND_GUN[n]];
 SFX[n]=(t,v=1)=>{const L=S.fire;if(!gclip(L[Math.floor(frnd(0,L.length))],t,GSHOTV[n]*v,(GSHOTR[n]||1)*frnd(0.96,1.04),(GSHOTREV[n]??0.28)*v))return syn(t,v);
  if(S.rack)gclip(S.rack,t+(S.rackAt||0.3),0.55*v,frnd(0.97,1.03),0.1);
  if(S.tink&&frnd(0,1)<S.tink)pb(GB.tink,t+frnd(0.35,0.6),0.06*v,frnd(0.94,1.06));};}
/* reload steps: played as the reload bar passes them, the last one when the gun is ready */
function gunSnd(type){return GUNSND[type]||GUNSND[BT(type)];}
function rlStep(r,type){const S=gunSnd(type);if(!S||!GBUF)return;const n=S.rl.length;r.si=r.si||0;
 while(r.si<n-1&&r.t>=S.rl[r.si][0]*r.dur){if(contextLost||!AC||AC.state!=='running')return void r.si++;gclip(S.rl[r.si][1],AC.currentTime,0.8,frnd(0.97,1.03),0.12);r.si++;}}
function rlFinish(r,type){const S=gunSnd(type);if(!S||!GBUF||contextLost||!AC||AC.state!=='running'||!SET.sound)return false;const n=S.rl.length,t=AC.currentTime;
 if((r.si||0)<n-1&&n>1){gclip(S.rl[n-2][1],t,0.8,1.05,0.12);gclip(S.rl[n-1][1],t+0.09,0.85,1.05,0.12);}else gclip(S.rl[n-1][1],t,0.85,frnd(0.97,1.03),0.12);return true;}
function gunDry(type){const S=gunSnd(type);if(!S||!S.dry||contextLost||!AC)return false;return gclip(S.dry,AC.currentTime,0.7,frnd(0.97,1.03),0.05);}
/* at most 36 sounds started in the last 0.6 s: past that, new combat sounds are dropped (menu blips always play) */
const VOICES=[],VOICE_UI=new Set(['blip','pick','cash','ring','ding','type']);
function voiceFree(n){const t=AC.currentTime;while(VOICES.length&&VOICES[0]<=t)VOICES.shift();if(VOICES.length>=36&&!VOICE_UI.has(n))return false;VOICES.push(t+0.6);return true;}
function sfx(n,v){if(contextLost||!AC||AC.state!=='running'||!SET.sound||!voiceFree(n))return;try{SFX[n](AC.currentTime,v===undefined?1:v);}catch(e){}}
const mtof=m=>440*Math.pow(2,(m-69)/12);
/* ---- music engine: distorted bus, sidechain, delay, reverb ---- */
let mBus,mDist,mFilt,scBus,bassDist,leadDist,dlyIn,revIn,hissG;
const MUS={track:'',step:0,total:0,next:0,muffled:false};
/* how far ahead the music is written into the audio clock. A level loading, or a long frame, can hold up the page for a moment; notes already
   written keep playing through it, so the longer this is, the longer a stall the music rides out without a gap */
const MUS_AHEAD=PHONE?0.5:0.35;
function distCurve(k){const n=2048,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=(1+k)*x/(1+k*Math.abs(x));}return c;}
function crushCurve(k,steps){const n=2048,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;const y=(1+k)*x/(1+k*Math.abs(x));c[i]=Math.round(y*steps)/steps;}return c;}
function impulse(sec,decay){const len=AC.sampleRate*sec|0,b=AC.createBuffer(2,len,AC.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay);}return b;}
function initMusicBus(){
 mBus=AC.createGain();mDist=AC.createWaveShaper();mDist.curve=distCurve(2.5);mDist.oversample='2x';
 mFilt=AC.createBiquadFilter();mFilt.type='lowpass';mFilt.frequency.value=18000;mFilt.Q.value=0.8;
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-20;comp.ratio.value=8;comp.attack.value=0.002;comp.release.value=0.12;
 mBus.connect(mDist);mDist.connect(mFilt);mFilt.connect(comp);comp.connect(musicG);
 scBus=AC.createGain();scBus.connect(mBus);
 bassDist=AC.createWaveShaper();bassDist.curve=crushCurve(30,24);const bhp=AC.createBiquadFilter();bhp.type='highpass';bhp.frequency.value=38;bassDist.connect(bhp);const bg=AC.createGain();bg.gain.value=0.55;bhp.connect(bg);bg.connect(scBus);
 leadDist=AC.createWaveShaper();leadDist.curve=distCurve(12);const lg=AC.createGain();lg.gain.value=0.5;leadDist.connect(lg);lg.connect(scBus);
 dlyIn=AC.createGain();const d=AC.createDelay(1.5);d.delayTime.value=0.357;const fb=AC.createGain();fb.gain.value=0.45;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;
 dlyIn.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);const dg=AC.createGain();dg.gain.value=0.6;lp.connect(dg);dg.connect(scBus);MUS.delay=d;
 lg.connect(dlyIn);
 revIn=AC.createGain();const cvb=AC.createConvolver();cvb.buffer=impulse(2.2,3.2);const rg=AC.createGain();rg.gain.value=0.55;revIn.connect(cvb);cvb.connect(rg);rg.connect(mBus);
 /* tape hiss for menu */
 const hs=AC.createBufferSource();hs.buffer=noiseBuf;hs.loop=true;const hf=AC.createBiquadFilter();hf.type='bandpass';hf.frequency.value=4500;hf.Q.value=0.6;hissG=AC.createGain();hissG.gain.value=0;hs.connect(hf);hf.connect(hissG);hissG.connect(musicG);hs.start();
}
function duck(t,amt,len){const g=scBus.gain;g.setValueAtTime(amt,t);g.linearRampToValueAtTime(1,t+len);}
function mKick(t,v){const o=AC.createOscillator();o.type='sine';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(42,t+0.13);const g=AC.createGain();env(g,t,0.002,v,0.32);o.connect(g);g.connect(mBus);o.start(t);o.stop(t+0.4);
 noise(t,0.025,'highpass',3000,2000,v*0.4,mBus);}
function mSnare(t,v){noise(t,0.2,'bandpass',1900,1400,v,mBus,0.7);tone(t,0.09,'triangle',210,150,v*0.5,mBus);const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=2200;const g=AC.createGain();env(g,t,0.002,v*0.8,0.12);s.connect(f);f.connect(g);g.connect(revIn);s.start(t,Math.random()*0.5);s.stop(t+0.2);}
function mClap(t,v){for(let i=0;i<3;i++)noise(t+i*0.011,i===2?0.14:0.02,'bandpass',1300,1100,v,mBus,1.5);}
function mHat(t,v,open){noise(t,open?0.2:0.035,'highpass',7500,6000,v,mBus);}
function mBass(t,f,dur,v){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.Q.value=11;fl.frequency.setValueAtTime(2600,t);fl.frequency.exponentialRampToValueAtTime(240,t+Math.min(dur,0.14));const g=AC.createGain();env(g,t,0.003,v,dur);
 for(const [ty,mul,dt] of [['sawtooth',1,-9],['sawtooth',1,9],['square',0.5,0]]){const o=AC.createOscillator();o.type=ty;o.frequency.value=f*mul;o.detune.value=dt;o.connect(fl);o.start(t);o.stop(t+dur+0.05);}
 fl.connect(g);g.connect(bassDist);}
function mLead(t,f,dur,v,send){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(4200,t);fl.frequency.exponentialRampToValueAtTime(1200,t+dur);fl.Q.value=3;const g=AC.createGain();env(g,t,0.004,v,dur);
 for(const dt of [-14,0,14]){const o=AC.createOscillator();o.type=dt?'sawtooth':'square';o.frequency.value=f;o.detune.value=dt;o.connect(fl);o.start(t);o.stop(t+dur+0.05);}
 fl.connect(g);g.connect(leadDist);if(send)g.connect(dlyIn);}
function mPad(t,fs,dur,v,cut){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(cut*0.5,t);fl.frequency.linearRampToValueAtTime(cut,t+dur*0.5);fl.frequency.linearRampToValueAtTime(cut*0.6,t+dur);const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(0.6,dur*0.3));g.gain.setValueAtTime(v,t+dur-0.3);g.gain.linearRampToValueAtTime(0.0001,t+dur);
 for(const f of fs)for(const dt of [-11,4,13]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(fl);o.start(t);o.stop(t+dur+0.05);}fl.connect(g);g.connect(scBus);}
function mRiser(t,dur){const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=4;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(9000,t+dur);const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.35,t+dur);g.gain.setValueAtTime(0.0001,t+dur+0.01);s.connect(f);f.connect(g);g.connect(mBus);s.start(t);s.stop(t+dur+0.05);}
function mDrone(t,f,dur){const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.16,t+1.5);g.gain.linearRampToValueAtTime(0.0001,t+dur);const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=380;
 for(const [ty,m] of [['sawtooth',1],['sine',0.5],['sawtooth',1.498]]){const o=AC.createOscillator();o.type=ty;o.frequency.value=f*m;o.detune.value=rnd(-8,8);o.connect(fl);o.start(t);o.stop(t+dur+0.05);}fl.connect(g);g.connect(mBus);}
/* ---- tracks ---- */
const TRACKS={
 /* in-game: aggressive, distorted, 126bpm A minor */
 game:{bpm:126,prog:[[57,60,64],[57,60,64],[53,57,60],[55,59,62],[57,60,64],[57,60,64],[50,53,57],[52,56,59]],
  mel:[81,null,null,84,null,null,83,null,81,null,76,null,79,null,77,null, 76,null,null,77,null,null,76,null,74,null,72,null,71,null,76,null],
  step(n,t,spb){const st=n&15,bar=(n>>4)%8,sec=Math.floor(n/128)%4,ch=this.prog[bar],root=ch[0]-24,intro=n<64;
   if(!intro||st%8===0){if(st%4===0||(bar%2===1&&st===14)||(sec===3&&st===10)){mKick(t,1);duck(t,0.22,0.24);}}
   if(!intro&&(st===4||st===12)){mSnare(t,0.55);if(sec>=1)mClap(t,0.28);}
   if(sec>=2&&bar===7&&st>=12)mSnare(t,0.25+(st-12)*0.1);
   if(!intro||st%2===0)mHat(t,st%4===2?0.2:0.08,st%4===2&&sec>=1);
   const pat=[0,0,12,0,0,0,12,0,0,12,0,0,12,0,7,0];mBass(t,mtof(root+pat[st]),spb*0.85,intro?0.4:0.62);
   if(sec>=1){const arp=[0,1,2,1,0,2,1,2];mLead(t,mtof(ch[arp[st%8]]+12),spb*0.7,0.05,false);}
   if(sec>=2){const m=this.mel[(bar%2)*16+st];if(m)mLead(t,mtof(m),spb*2.2,0.11,true);}
   if(st===0)mPad(t,ch.map(m=>mtof(m)),spb*16,0.035,intro?700:1500);
   if(st===0&&((bar===7&&sec===3)||n===48))mRiser(t,spb*16);}},
 /* menus: slow, dark, tape-worn, 86bpm D minor */
 menu:{bpm:86,prog:[[50,53,57],[46,50,53],[43,46,50],[45,49,52]],
  mel:[74,null,null,null,72,null,70,null,69,null,null,null,null,null,65,null, 67,null,null,null,69,null,70,null,69,null,null,null,64,null,null,null],
  step(n,t,spb){const st=n&15,bar=(n>>4)%4,ch=this.prog[bar],root=ch[0]-24,sec=Math.floor(n/64)%4;
   if(st===0||st===10){mKick(t,0.75);duck(t,0.45,0.4);}
   if(st===8)mSnare(t,0.45);
   if(st%4===2)mHat(t,0.05,false);
   if(st===0||st===8)mBass(t,mtof(root),spb*7,0.38);
   if(st===0)mPad(t,ch.map(m=>mtof(m)),spb*16,0.045,900);
   if(sec>=1){const m=this.mel[(bar%2)*16+st];if(m)mLead(t,mtof(m),spb*3,0.07,true);}}},
 /* after the floor is clear: drone + heartbeat */
 drone:{bpm:60,step(n,t,spb){const st=n&15;if(n%32===0)mDrone(t,mtof(33),spb*32+0.5);if(st===0||st===3){mKick(t,0.35);}}},
};
/* ---- weapon themes ---- */
function mRim(t){noise(t,0.025,'bandpass',3200,2800,0.25,mBus,6);tone(t,0.02,'square',1700,1700,0.08,mBus);}
function mClang(t){[1200,1730,2450].forEach(f=>tone(t,0.25,'square',f,f*0.98,0.03,mBus));noise(t,0.05,'highpass',4000,3000,0.2,mBus);}
function mTwang(t,f,dur,v){const o=AC.createOscillator();o.type='square';o.frequency.setValueAtTime(f*1.04,t);o.frequency.exponentialRampToValueAtTime(f,t+0.06);const lfo=AC.createOscillator();lfo.frequency.value=6;const lg=AC.createGain();lg.gain.value=f*0.012;lfo.connect(lg);lg.connect(o.frequency);
 const fl=AC.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f*2;fl.Q.value=1.4;const g=AC.createGain();env(g,t,0.003,v,dur);o.connect(fl);fl.connect(g);g.connect(leadDist);g.connect(dlyIn);o.start(t);lfo.start(t);o.stop(t+dur+0.05);lfo.stop(t+dur+0.05);}
function mBell(t,f,dur,v){[1,2.76,5.4].forEach((m,i)=>tone(t,dur*(1-i*0.3),'sine',f*m,f*m,v/(i+1.4),scBus));tone(t,dur,'sine',f,f,v*0.5,dlyIn);}
function mWhistle(t,f,dur,v){const o=AC.createOscillator();o.type='sine';o.frequency.value=f;const lfo=AC.createOscillator();lfo.frequency.value=5.5;const lg=AC.createGain();lg.gain.value=f*0.01;lfo.connect(lg);lg.connect(o.frequency);const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.06);g.gain.linearRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(scBus);g.connect(revIn);o.start(t);lfo.start(t);o.stop(t+dur+0.05);lfo.stop(t+dur+0.05);}
function mBrass(t,f,dur,v){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(500,t);fl.frequency.linearRampToValueAtTime(2600,t+0.08);fl.frequency.exponentialRampToValueAtTime(900,t+dur);const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.05);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 for(const dt of [-10,10]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(fl);o.start(t);o.stop(t+dur+0.05);}fl.connect(g);g.connect(leadDist);g.connect(dlyIn);}
function mStab(t,fs,v){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(3000,t);fl.frequency.exponentialRampToValueAtTime(500,t+0.14);const g=AC.createGain();env(g,t,0.003,v,0.14);for(const f of fs)for(const dt of [-12,12]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(fl);o.start(t);o.stop(t+0.2);}fl.connect(g);g.connect(scBus);}
const VOICE={lead:(t,f,d,v)=>mLead(t,f,d,v,true),twang:mTwang,bell:mBell,whistle:mWhistle,brass:mBrass};
function theme(o){const len=o.prog.length;return{bpm:o.bpm,title:o.title,dist:o.dist,cut:o.cut,hiss:o.hiss,start:16*len,step(n,t,spb){const st=n&15,bar=(n>>4)%len,ch=o.prog[bar].map(m=>m+o.tr),root=ch[0]-24,sec=Math.floor(n/(16*len))%4;
 if(o.K[st]==='x'){mKick(t,o.kv||1);duck(t,o.duck||0.25,0.22);}
 if(o.gate&&o.gate[st]==='x'&&sec>=1)mStab(t,ch.map(mtof),o.gv||0.04);
 if(o.S[st]==='x'){mSnare(t,o.sv||0.55);if(o.clap)mClap(t,0.3);}else if(o.S[st]==='o'&&sec>=1)mSnare(t,0.18);
 if(o.H[st]==='x')mHat(t,o.hv||0.08,false);else if(o.H[st]==='o')mHat(t,(o.hv||0.08)*1.7,true);
 if(o.R&&o.R[st]==='x')mRim(t);if(o.M&&o.M[st]==='x')mClang(t);
 if(o.stab&&o.stab[st]==='x'&&sec>=1)mStab(t,[mtof(ch[0]),mtof(ch[0]+7)],0.05);
 const bp=o.bass[st];if(bp!=null)mBass(t,mtof(root+bp),spb*(o.bassLen||0.85),o.bv||0.55);
 if(o.arp&&sec>=(o.arpSec||0)){const a=o.arp[st%o.arp.length];if(a!=null)VOICE[o.arpV||'lead'](t,mtof(ch[a%3]+12*(1+Math.floor(a/3))),spb*0.8,o.av||0.045);}
 if(o.mel&&sec>=(o.melSec||1)){const m=o.mel[(bar%2)*16+st];if(m)VOICE[o.lead||'lead'](t,mtof(m+o.tr+(o.mo||0)),spb*(o.melLen||2.2),o.mv||0.09);}
 if(st===0&&o.pad)mPad(t,ch.map(mtof),spb*16,o.pv||0.033,o.pcut||1400);
 if(st===0&&bar===len-1&&sec===3)mRiser(t,spb*16);}};}
const AM=[[57,60,64],[53,57,60],[55,59,62],[52,55,59]];
Object.assign(TRACKS,{
 w_fists:theme({title:'RAW KNUCKLES',bpm:120,tr:0,prog:AM,K:'x...x...x...x.x.',S:'....x..o....x...',H:'x.x.x.x.x.x.x.x.',bass:[0,null,0,null,0,null,12,null,0,null,0,null,0,null,12,7],bv:0.62,stab:'......x.......x.'}),
 w_bat:theme({title:'HOME RUN',bpm:150,tr:-5,prog:[[57,60,64],[57,60,64],[53,57,60],[55,59,62]],K:'x.....x.x.......',S:'....x.......x...',H:'xxxxxxxxxxxxxxxx',hv:0.05,bass:[0,0,0,0,0,0,0,0,0,0,0,0,7,7,5,5],bassLen:0.6,bv:0.5,stab:'..x...x...x...x.',
  mel:[76,null,76,null,74,null,72,null,71,null,72,null,74,null,null,null,76,null,76,null,79,null,77,null,76,null,74,null,72,null,71,null],melLen:1.6}),
 w_knife:theme({title:'CLOSE QUARTERS',bpm:96,tr:3,prog:[[57,60,64],[53,56,60],[50,53,57],[52,55,59]],K:'x.........x.....',S:'........x.......',sv:0.5,H:'..x...x...x...x.',hv:0.05,bass:[0,null,null,null,null,null,null,null,0,null,null,null,null,null,-2,null],bassLen:4,bv:0.45,arp:[0,1,2,4,2,1,0,3],arpV:'bell',av:0.04,pad:true,pcut:800}),
 w_machete:theme({title:'BUTCHER SHOP',bpm:104,tr:-3,prog:[[57,58,64],[57,58,64],[55,58,62],[56,58,61]],K:'x.....x...x.....',S:'....x.......x...',H:'..x...x...x...x.',M:'..x.....x.x...x.',bass:[0,null,0,1,0,null,0,null,0,null,0,1,0,null,-2,null],bv:0.62,
  mel:[69,null,70,null,null,69,null,null,67,null,65,null,64,null,null,null,69,null,70,null,null,72,null,null,70,null,69,null,70,null,null,null],lead:'brass'}),
 w_pistol:TRACKS.game,
 w_silenced:theme({title:'QUIET PROFESSIONAL',bpm:90,tr:5,prog:[[57,60,64],[55,58,62],[53,57,60],[52,56,59]],K:'x.......x.......',kv:0.6,S:'................',R:'....x..x....x...',H:'..x...x...x...x.',hv:0.03,bass:[0,null,null,null,null,null,null,null,-5,null,null,null,null,null,null,null],bassLen:6,bv:0.35,pad:true,pv:0.03,pcut:600,
  mel:[null,null,81,null,null,null,null,null,null,null,76,null,null,null,null,null,null,null,79,null,null,null,77,null,null,null,null,null,76,null,null,null],lead:'bell',mv:0.06}),
 w_revolver:theme({title:'SIX CHAMBERS',bpm:100,tr:-5,prog:[[57,60,64],[57,60,64],[53,57,60],[52,56,59]],K:'x.....x.x.....x.',S:'....x.......x...',H:'x.xxx.xxx.xxx.xx',hv:0.045,bass:[0,null,7,null,0,null,7,null,0,null,7,null,12,null,7,null],bv:0.5,
  mel:[64,null,null,64,67,null,69,null,null,null,67,null,64,null,null,null,64,null,null,64,67,null,71,null,69,null,67,null,66,null,64,null],lead:'twang',melSec:0,mv:0.1}),
 w_dual:theme({title:'TWO HANDS',bpm:140,tr:2,prog:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],K:'x...x...x...x...',S:'....x.......x...',clap:true,H:'..o...o...o...o.',bass:[0,12,0,12,0,12,0,12,0,12,0,12,0,12,0,12],bassLen:0.5,bv:0.5,arp:[0,1,2,1,0,2,1,2],av:0.045,pad:true,
  mel:[81,null,79,null,77,null,76,null,77,null,79,null,81,null,84,null,83,null,81,null,79,null,77,null,76,null,74,null,72,null,71,null],melSec:2}),
 w_smg:theme({title:'SPRAY & PRAY',bpm:150,tr:-2,prog:[[57,60,64],[55,58,62],[53,57,60],[52,55,59]],K:'x.x.......x.....',S:'....x..o.o..x..o',H:'xxxxxxxxxxxxxxxx',hv:0.045,bass:[0,null,0,12,null,0,null,10,0,null,7,null,5,null,3,null],bv:0.55,stab:'x.....x.....x...',
  mel:[76,76,null,79,null,76,null,74,null,72,null,74,76,null,null,null,76,76,null,79,null,81,null,79,null,76,null,74,72,null,null,null],melLen:1.4}),
 w_m16:theme({title:'BURST FIRE',bpm:132,tr:4,prog:[[57,60,64],[53,57,60],[55,58,62],[52,56,59]],K:'x...x...x...x...',S:'....x.x.....xxxx',sv:0.4,H:'x.x.x.x.x.x.x.x.',bass:[0,null,0,null,0,0,null,0,0,null,0,null,0,0,null,0],bv:0.55,
  mel:[69,null,null,69,null,null,72,null,71,null,69,null,67,null,64,null,69,null,null,69,null,null,72,null,74,null,76,null,74,null,72,null],lead:'brass'}),
 w_shotgun:theme({title:'BUCKSHOT',bpm:110,tr:5,prog:[[57,60,64],[57,60,64],[56,60,63],[55,58,62]],K:'x.......x.......',kv:1.2,S:'....x.......x...',clap:true,sv:0.7,H:'..x...x...x...x.',M:'......x.......x.',bass:[0,0,0,0,12,0,0,0,0,0,0,0,12,0,0,0],bassLen:0.9,bv:0.7}),
 w_double:theme({title:'BOTH BARRELS',bpm:80,tr:8,prog:[[57,60,64],[56,60,63],[53,56,60],[52,55,59]],K:'x.........x.....',kv:1.3,S:'........x.......',sv:0.8,H:'................',bass:[0,null,null,null,null,null,null,null,-1,null,null,null,null,null,null,null],bassLen:7,bv:0.62,pad:true,pcut:500,pv:0.05}),
 boss:theme({title:'THE SHARK',bpm:145,tr:1,prog:[[57,60,64],[56,60,63],[55,58,62],[56,59,63]],K:'x.x.x.x.x.x.x.xx',S:'....x.......x..x',clap:true,H:'xxxxxxxxxxxxxxxx',hv:0.055,bass:[0,0,12,0,0,12,0,0,12,0,0,12,0,12,0,12],bassLen:0.5,bv:0.65,arp:[0,1,2,3,2,1],av:0.045,pad:true,
  mel:[69,70,null,69,null,72,null,69,null,70,null,69,67,null,65,null,69,70,null,69,null,72,null,74,null,76,null,74,72,null,70,null],melSec:1}),
});
TRACKS.game.title='NINE';TRACKS.game.start=64;
{const NP=TRACKS.game.prog,NM=TRACKS.game.mel,V=(o)=>theme(Object.assign({prog:NP,mel:NM,tr:0},o));
Object.assign(TRACKS,{
 n_overdrive:V({title:'NINE // OVERDRIVE',bpm:138,dist:6,duck:0.15,K:'x...x...x...x...',kv:1.15,S:'....x.......x...',clap:true,sv:0.6,H:'..x...x...x...x.',hv:0.12,
  bass:[0,0,12,0,0,12,0,0,0,0,12,0,0,12,7,10],bassLen:0.55,bv:0.68,stab:'x..x..x...x..x..',arp:[0,2,1,2],arpSec:1,av:0.04,mel:NM,mo:-12,lead:'brass',melSec:1,mv:0.1}),
 n_nightdrive:V({title:'NINE // NIGHT DRIVE',bpm:112,dist:1.4,K:'x.......x.......',kv:0.9,S:'....x.......x...',sv:0.7,H:'x.x.x.x.x.x.x.x.',hv:0.06,
  bass:[0,null,12,null,0,null,12,null,0,null,12,null,0,null,12,null],bassLen:0.6,bv:0.42,arp:[0,1,2,4,2,1],arpV:'bell',arpSec:0,av:0.035,pad:true,pcut:2200,pv:0.04,lead:'whistle',mv:0.07,melLen:3,melSec:1}),
 n_haze:V({title:'NINE // HAZE',bpm:88,dist:1.1,cut:3200,hiss:0.03,duck:0.5,K:'x.........x.....',kv:0.7,S:'........x.......',sv:0.45,H:'..x.......x.....',hv:0.04,
  bass:[0,null,null,null,null,null,null,null,-5,null,null,null,null,null,null,null],bassLen:6,bv:0.38,pad:true,pcut:1300,pv:0.055,arp:[0,null,2,null,4,null,2,null],arpV:'bell',av:0.03,lead:'bell',mv:0.08,melLen:3.5,melSec:0,mo:-12}),
 n_concrete:V({title:'NINE // CONCRETE',bpm:124,dist:9,K:'x...x...x...x...',S:'....x.......x...',clap:true,sv:0.5,H:'..x...x...x...x.',M:'..x.....x.x...x.',R:'.x.....x.....x..',
  bass:[0,0,0,12,0,0,0,12,0,0,0,12,0,0,7,12],bassLen:0.5,bv:0.6,lead:'brass',mv:0.08,melLen:1.2,melSec:1,mo:-12,gate:'x.xx.x.xx.x.xx.x',gv:0.04}),
 n_crystal:V({title:'NINE // CRYSTAL',bpm:128,dist:1.8,K:'x...x...x...x...',S:'....x.......x...',clap:true,sv:0.4,H:'..o...o...o...o.',hv:0.08,
  bass:[0,12,0,12,0,12,0,12,0,12,0,12,0,12,0,12],bassLen:0.45,bv:0.48,arp:[0,1,2,4,5,4,2,1],av:0.045,arpSec:0,pad:true,pcut:2400,pv:0.03,lead:'lead',mo:12,mv:0.07,melSec:1}),
 n_redtide:V({title:'NINE // RED TIDE',bpm:100,dist:3.5,cut:7000,duck:0.35,K:'x.........x.x...',kv:1.2,S:'........x.......',sv:0.8,H:'x.x.x.x.x.x.x.x.',hv:0.035,
  bass:[0,null,null,0,null,null,0,null,0,null,null,0,null,null,-2,null],bassLen:2.4,bv:0.6,pad:true,pcut:900,pv:0.05,lead:'whistle',mv:0.08,melLen:4,melSec:1,mo:-12,arp:[0,null,null,1,null,null,2,null],arpV:'bell',av:0.03}),
 n_rampage:V({title:'NINE // RAMPAGE',bpm:150,dist:7,duck:0.12,K:'x.x.x.x.x.x.x.x.',kv:1,S:'....x.......x..x',clap:true,H:'xxxxxxxxxxxxxxxx',hv:0.05,
  bass:[0,12,0,12,0,12,0,12,0,12,0,12,7,19,5,17],bassLen:0.45,bv:0.6,stab:'..x...x...x...x.',arp:[0,1,2,1],av:0.04,arpSec:0,lead:'lead',mv:0.1,melSec:1}),
});}

/* ---- between jobs: slow, washed-out, tape-hiss tracks (hubs, the car menu, shops, the lift). Missions keep their own ---- */
Object.assign(TRACKS,{
 c_pastel:theme({title:'PASTEL MORNING',bpm:84,tr:0,dist:1.0,cut:2800,hiss:0.04,duck:0.45,prog:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],
  K:'x.........x.....',kv:0.55,S:'........x.......',sv:0.3,H:'..x...x...x...x.',hv:0.03,bass:[0,null,null,null,null,null,null,null,7,null,null,null,null,null,null,null],bassLen:5,bv:0.36,
  pad:true,pcut:1100,pv:0.05,arp:[0,1,2,4,2,1,null,null],arpV:'bell',av:0.028,arpSec:0,
  mel:[76,null,null,null,74,null,72,null,null,null,69,null,null,null,null,null,72,null,null,null,71,null,67,null,null,null,64,null,null,null,null,null],lead:'whistle',mv:0.06,melLen:3.5,melSec:1}),
 c_palms:theme({title:'PALM SHADOWS',bpm:92,tr:-3,dist:1.2,cut:3200,hiss:0.035,duck:0.35,prog:[[57,60,64,67],[53,57,60,64],[50,53,57,60],[52,56,59,62]],
  K:'x.....x...x.....',kv:0.7,S:'....x.......x...',sv:0.35,R:'..x.......x..x..',H:'x.x.x.x.x.x.x.x.',hv:0.025,bass:[0,null,null,0,null,null,12,null,0,null,null,0,null,null,7,null],bassLen:1.5,bv:0.4,
  pad:true,pcut:1500,pv:0.04,arp:[0,2,1,3,null,2,1,null],av:0.03,arpSec:1,
  mel:[69,null,72,null,76,null,null,null,74,null,72,null,null,null,null,null,71,null,null,null,72,null,71,null,69,null,null,null,64,null,null,null],lead:'bell',mv:0.07,melLen:3,melSec:1}),
 c_tide:theme({title:'LOW TIDE',bpm:76,tr:2,dist:1.0,cut:2200,hiss:0.045,duck:0.55,prog:[[48,52,55,59],[45,48,52,55],[41,45,48,52],[43,47,50,53]],
  K:'x...............',kv:0.5,S:'........x.......',sv:0.25,H:'....x.......x...',hv:0.025,bass:[0,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],bassLen:7,bv:0.34,
  pad:true,pcut:900,pv:0.06,arp:[0,null,1,null,2,null,4,null,2,null,1,null],arpV:'bell',av:0.03,arpSec:0,
  mel:[79,null,null,null,null,null,76,null,null,null,null,null,74,null,null,null,72,null,null,null,null,null,74,null,null,null,71,null,null,null,null,null],lead:'whistle',mv:0.05,melLen:5,melSec:1}),
 c_vhs:theme({title:'MOTEL VHS',bpm:96,tr:-2,dist:1.3,cut:2600,hiss:0.05,duck:0.3,prog:[[50,53,57,60],[55,58,62,65],[48,52,55,58],[53,57,60,64]],
  K:'x......x..x.....',kv:0.65,S:'....x.......x...',sv:0.32,R:'.......x.......x',H:'x.x.x.x.x.x.x.x.',hv:0.03,bass:[0,null,null,null,null,null,0,null,null,null,12,null,null,null,10,null],bassLen:2,bv:0.42,
  pad:true,pcut:1200,pv:0.04,
  mel:[74,null,77,null,null,null,76,null,74,null,null,null,72,null,69,null,70,null,null,null,72,null,74,null,null,null,null,null,69,null,null,null],lead:'twang',mv:0.08,melLen:2,melSec:0}),
});

function applyTrack(name,cont){const T=TRACKS[name];if(!T)return;MUS.track=name;MUS.pending=null;MUS.total=T.start||0;if(!cont)MUS.next=AC.currentTime+0.08;
 MUS.delay.delayTime.setValueAtTime(60/T.bpm*0.75,AC.currentTime);hissG.gain.setTargetAtTime(name==='menu'?0.018:(T.hiss||0),AC.currentTime,0.3);
 mDist.curve=distCurve(T.dist||2.5);MUS.cut=T.cut||18000;if(!MUS.muffled)mFilt.frequency.setTargetAtTime(MUS.cut,AC.currentTime,0.2);
 if(T.title&&G&&state==='play')G.np={t:-2.3,txt:T.title};}
function setTrack(name){if(!AC||!TRACKS[name])return;if(MUS.track===name){MUS.pending=null;return;}if(MUS.pending===name)return;
 const gm=n=>n&&(n.startsWith('w_')||n.startsWith('n_')||n.startsWith('c_')||n==='boss'||n==='game');if(gm(name)&&gm(MUS.track)){MUS.pending=name;return;}applyTrack(name,false);}
function setMuffle(on){if(!AC||MUS.muffled===on)return;MUS.muffled=on;mFilt.frequency.setTargetAtTime(on?420:(MUS.cut||18000),AC.currentTime,on?0.06:0.25);}
/* adaptive layers: stacked on top of the combat track as the combo climbs (G.lv 0-3) */
function layerStep(n,t,spb){const g=G;if(!g||g.cleared||g.def.hub||state!=='play')return;const lv=g.lv||0;if(!lv||!/^(game|boss|w_|n_)/.test(MUS.track))return;
 const T=TRACKS[MUS.track],P=T.prog||TRACKS.game.prog,ch=P[(n>>4)%P.length],root=ch[0]-24,st=n&15;
 if(lv>=1){if(st%4===0)mKick(t,0.45);if(st%4===2)mHat(t,0.16,true);}
 if(lv>=2){if(st%2===0)mBass(t,mtof(root+12),spb*0.5,0.22);if(st===4||st===12)mClap(t,0.22);}
 if(lv>=3){if(st%2===1)VOICE.bell(t,mtof(ch[st%3]+24),spb*0.9,0.03);if(st===2||st===6||st===10||st===14)mSnare(t,0.3);}}
function schedMusic(){if(contextLost||!AC||AC.state!=='running'||!SET.sound||!MUS.track)return;if(MUS.next<AC.currentTime)MUS.next=AC.currentTime+0.05;
 while(MUS.next<AC.currentTime+MUS_AHEAD){if(MUS.pending&&MUS.total%16===0)applyTrack(MUS.pending,true);const T=TRACKS[MUS.track],spb=60/T.bpm/4;try{T.step(MUS.total,MUS.next,spb);}catch(e){}try{layerStep(MUS.total,MUS.next,spb);}catch(e){}MUS.next+=spb;MUS.total++;}}

