'use strict';
/* ================= WEATHER AND TIME OF DAY (N9) =================
   Every job happens at its own hour in its own weather: dusk, night, the dead of night or dawn; clear, rain, a thunderstorm or sea
   fog rolling in. The drive there and the job share it (it is picked from the job count, so it does not change between them).
   You see it on the open road (Ocean Drive, the drive to a job) and, lighter, on the job itself; homes, shops and clubs are indoors.
   It also plays: rain covers your footsteps (guards hear you at 80%, 65% in a storm, and a storm swallows some of your gunfire),
   fog and the small hours cut how far guards can see (75% in fog, 85% in a storm, 90% after 2 AM).
   Drawn on its own canvas between the 3D view and the HUD (so it works with every renderer), with a colour wash for the hour.
   Loaded before the inline script; game globals are used at call time. */
const WX_KINDS=[['clear',55],['rain',25],['storm',10],['fog',10]];
const WX_TIMES=[{k:'dusk',h:[19,20],tint:[255,196,170],a:0.22},{k:'night',h:[21,23],tint:[180,176,230],a:0.2},{k:'late',h:[1,3],tint:[150,150,210],a:0.28},{k:'dawn',h:[5,6],tint:[255,214,222],a:0.18}];
const WX_SAY={clear:'',rain:'Rain covers your footsteps',storm:'The storm swallows noise. Guards hear less',fog:'Sea fog. Guards cannot see far'};
let WX={key:null,kind:'clear',time:WX_TIMES[1],min:0,force:null,drops:[],flash:0,next:8,t:0,cv:null,tn:null,on:false,snd:null,label:0};
const wxHash=n=>{let x=(n|0)*2654435761>>>0;x^=x>>>15;x=Math.imul(x,2246822519)>>>0;x^=x>>>13;return (x>>>0)/4294967296;};
/* the weather of the current job (rolled once per job count; WX.force pins one for tests) */
function wxRoll(){const p=typeof myProg==='function'?myProg():null,jobs=typeof arm==='function'?(arm().jobs|0):0,key=(typeof selIdx==='number'?selIdx:0)*1000+jobs;
 if(WX.force){WX.kind=WX.force.kind||'clear';WX.time=WX_TIMES.find(t=>t.k===WX.force.time)||WX_TIMES[1];WX.key=key;WX.min=WX.force.min|0;return WX;}
 if(WX.key===key)return WX;WX.key=key;let r=wxHash(key*7+1)*100;WX.kind='clear';for(const [k,w] of WX_KINDS){if(r<w){WX.kind=k;break;}r-=w;}
 WX.time=WX_TIMES[Math.floor(wxHash(key*13+5)*WX_TIMES.length)];WX.min=Math.floor(wxHash(key*29+3)*60);return WX;}
/* where it shows: the open road fully, a job half, indoors not at all */
const wxWhere=g=>!g||!g.def?0:g.def.hub?(g.def.hub==='drive'||g.def.hub==='cruise'||g.def.cruise?1:0):1;
const wxLive=()=>!!(G&&wxWhere(G)&&(state==='play'||state==='pause'||state==='dead'||state==='objcard'));
/* gameplay: how far guards see, how well they hear (only on a job) */
function wxSight(){if(!G||!G.def||G.def.hub)return 1;const w=wxRoll();return (w.kind==='fog'?0.75:w.kind==='storm'?0.85:1)*(w.time.k==='late'?0.9:1);}
function wxHear(){if(!G||!G.def||G.def.hub)return 1;const w=wxRoll();return w.kind==='storm'?0.65:w.kind==='rain'?0.8:1;}
const wxShot=()=>G&&G.def&&!G.def.hub&&wxRoll().kind==='storm'?0.8:1;
const wxClock=()=>{const w=wxRoll(),h=w.time.h[0]+Math.floor(wxHash((w.key|0)*31)*(w.time.h[1]-w.time.h[0]+1)),h12=h%12||12;return h12+':'+String(w.min).padStart(2,'0')+(h>=12?' PM':' AM');};
const wxLine=()=>{const w=wxRoll();return wxClock()+' · '+(w.kind==='clear'?(w.time.k==='dawn'?'FIRST LIGHT':'CLEAR'):w.kind==='storm'?'THUNDERSTORM':w.kind.toUpperCase());};
function wxDom(){if(WX.cv||typeof document==='undefined')return;const hud=document.getElementById('hud');if(!hud)return;
 const tn=document.createElement('div');tn.id='wxTint';tn.style.cssText='position:fixed;inset:0;pointer-events:none;mix-blend-mode:multiply;display:none';
 const cv=document.createElement('canvas');cv.id='wxc';cv.style.pointerEvents='none';cv.style.display='none';hud.before(tn);hud.before(cv);WX.cv=cv;WX.tn=tn;}
/* frame(): after render(), before the next frame */
function wxFrame(dt){const live=wxLive();if(!live){if(WX.on){WX.on=false;if(WX.cv)WX.cv.style.display='none';if(WX.tn)WX.tn.style.display='none';}wxSound(false);return;}
 wxDom();if(!WX.cv)return;const w=wxRoll(),g=G,k=wxWhere(g)===1&&g.def.hub?1:0.55;
 if(!WX.on||WX.g!==g){WX.on=true;WX.g=g;WX.cv.style.display='block';WX.tn.style.display='block';WX.label=4.5;WX.flash=0;WX.next=6+wxHash(WX.key|0)*8;}
 const t=w.time,a=t.a*k;WX.tn.style.background=`rgba(${t.tint[0]},${t.tint[1]},${t.tint[2]},1)`;WX.tn.style.opacity=String(a+(w.kind==='storm'?0.08*k:0));
 const c=WX.cv,dp=Math.min(2,window.devicePixelRatio||1),W=Math.round(innerWidth*dp/2),H=Math.round(innerHeight*dp/2);if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
 const x=c.getContext('2d');x.clearRect(0,0,W,H);WX.t+=dt;
 if(w.kind==='rain'||w.kind==='storm'){const want=Math.round((w.kind==='storm'?260:160)*k*(typeof touchMode!=='undefined'&&touchMode?0.6:1)*(W*H)/(640*360));
  while(WX.drops.length<want)WX.drops.push({x:Math.random()*W,y:Math.random()*H,v:0.7+Math.random()*0.6,l:6+Math.random()*8});if(WX.drops.length>want)WX.drops.length=want;
  const wind=w.kind==='storm'?0.35:0.15,sp=H*1.6;x.strokeStyle='rgba(190,215,255,.45)';x.lineWidth=1;x.beginPath();
  for(const d of WX.drops){d.y+=sp*d.v*dt;d.x+=sp*d.v*dt*wind;if(d.y>H||d.x>W){d.y=-d.l;d.x=Math.random()*W*1.2-W*0.2;}x.moveTo(d.x,d.y);x.lineTo(d.x-d.l*wind,d.y-d.l);}x.stroke();
  x.fillStyle='rgba(200,225,255,.35)';for(let i=0;i<want/12;i++){const sx=Math.random()*W,sy=Math.random()*H;x.fillRect(sx,sy,2,1);}
  x.fillStyle=`rgba(40,60,110,${0.1*k})`;x.fillRect(0,0,W,H);}
 if(w.kind==='storm'){WX.next-=dt;if(WX.next<=0){WX.flash=1;WX.next=8+Math.random()*12;wxThunder();}if(WX.flash>0){x.fillStyle=`rgba(235,240,255,${WX.flash*0.55*k})`;x.fillRect(0,0,W,H);WX.flash=Math.max(0,WX.flash-dt*(WX.flash>0.5?2.5:1.2));}}
 if(w.kind==='fog'){for(let i=0;i<3;i++){const fx=(WX.t*12*(i+1)+i*W/3)%(W*1.6)-W*0.3,gr=x.createRadialGradient(fx,H*(0.3+i*0.25),0,fx,H*(0.3+i*0.25),W*0.6);
   gr.addColorStop(0,`rgba(205,210,230,${0.3*k})`);gr.addColorStop(1,'rgba(205,210,230,0)');x.fillStyle=gr;x.fillRect(0,0,W,H);}
  x.fillStyle=`rgba(200,205,225,${0.12*k})`;x.fillRect(0,0,W,H);}
 if(WX.label>0&&state==='play'){WX.label-=dt;const al=Math.min(1,WX.label);x.globalAlpha=al;x.textAlign='center';x.font=`bold ${Math.round(11*dp)}px monospace`;x.shadowColor='rgba(0,0,0,.9)';x.shadowBlur=3*dp;x.fillStyle='#fff';
  x.fillText(wxLine(),W/2,H*0.2);const s=g.def.hub?'':WX_SAY[w.kind];if(s){x.font=`bold ${Math.round(9*dp)}px monospace`;x.fillStyle='#d6e6ff';x.fillText(s,W/2,H*0.2+13*dp);}x.shadowBlur=0;x.globalAlpha=1;}
 wxSound(w.kind==='rain'||w.kind==='storm');}
/* sound: a soft rain bed while it rains, thunder a beat after the flash */
function wxSound(on){try{if(!AC||AC.state!=='running'||!noiseBuf||!sfxG){return;}
  if(on&&!WX.snd&&SET.sound){const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1600;const gn=AC.createGain();gn.gain.value=0;
   gn.gain.setTargetAtTime(wxRoll().kind==='storm'?0.09:0.06,AC.currentTime,0.6);s.connect(f);f.connect(gn);gn.connect(sfxG);s.start();WX.snd={s,gn};}
  else if((!on||!SET.sound)&&WX.snd){const q=WX.snd;WX.snd=null;q.gn.gain.setTargetAtTime(0,AC.currentTime,0.3);setTimeout(()=>{try{q.s.stop();}catch(e){}},1500);}}catch(e){}}
function wxThunder(){try{if(!AC||AC.state!=='running'||!SET.sound||typeof noise!=='function')return;const t=AC.currentTime+0.4+Math.random()*1.2;noise(t,2.4,'lowpass',260,60,0.5,sfxG);noise(t,0.3,'lowpass',900,200,0.3,sfxG);}catch(e){}}
