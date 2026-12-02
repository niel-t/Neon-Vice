'use strict';
/* ================= CAR RADIO (N5) =================
   While you drive yourself (the cruise to a job), the music is a radio: four stations play the game's own tracks, a new song every
   minute and a half, with a DJ line between songs and, every third break, an ad for a place in town. One tap changes the station:
   R on a keyboard, up on the d-pad, the RADIO button on a phone. The station you leave it on is kept with the settings (SET.radio).
   The DJ talks in captions over a burst of tuning static. Loaded before the inline script; game globals are used at call time. */
const RADIO_SONG=90,RADIO_CAP=5.5;
const RADIO_ST=[
 {k:'flash',n:'FLASH 86.0',col:'#ff3fa4',dj:'"LAZLO"',
  list:['n_voltage','n_nightdrive','n_chrome','n_heat','n_overdrive','n_sapphire','n_killswitch','n_redtide','n_hollow'],
  talk:['Flash 86, the hottest station on the hottest coast. Windows down, Miami.','It\'s Lazlo. If you can hear sirens, turn me up louder.',
   'Traffic on the causeway is bad. So drive faster.','Somebody just called in from a phone booth on Collins. All he said was "more synth". You got it.',
   'That was hot. This one\'s hotter. Flash 86.','Heard there was trouble at the Sunset Motel. Not our business. Our business is the music.']},
 {k:'wave',n:'WAVE 103',col:'#2de2e6',dj:'"MARISOL"',
  list:['c_afterglow','c_pastel','c_comedown','c_palms','c_coolant','c_tide','c_vhs'],
  talk:['Wave 103. Slow music for fast lives. This is Marisol.','The sun is coming up over Biscayne Bay. Or going down. Who can tell anymore.',
   'Take a breath, Miami. Whatever you did tonight, it\'s done.','A dedication from the fifty-second floor: "to my favourite employee". That\'s all it says.',
   'If you\'re driving home from somewhere you shouldn\'t have been, this one\'s for you.','Wave 103. Nothing is ever as bad as it looks at four in the morning.']},
 {k:'klub',n:'KLUB 98',col:'#ffd36b',dj:'"DJ BIG RICO"',
  list:['c_velvet','c_strobe','c_highroller'],
  talk:['KLUB 98! Big Rico in the mix, live from the floor of the Velvet Palms!','Ladies at the Velvet Palms, Tony says hi. Fellas, Tony says behave.',
   'If your car ain\'t bouncing, you ain\'t listening to Klub 98.','Shout-out to everybody in the VIP. You know who you are. I don\'t. Tony does.']},
 {k:'lounge',n:'LOUNGE 77',col:'#7dff9a',dj:'"MR. VELOUR"',
  list:['c_galleria','c_escalator','c_marble','c_corner'],
  talk:['Lounge 77. Music for elevators, escalators and men in good suits.','Good evening. You\'re listening to the smoothest frequency in Dade County.',
   'A little bossa nova for the drive. Mind the speed limit. Or don\'t.','This hour of Lounge 77 is brought to you by money. Old money. Clean money. Mostly.']}];
const RADIO_ADS=[['VICTORY MOTORS','"Come on down to the Biscayne Galleria! Vic Velour will put you behind the wheel today!"'],
 ['GOLD COAST JEWELERS','"Schmaltzy\'s got gold. Real gold. Gold that doesn\'t lie."'],
 ['NINE\'S','"Home security for the modern Miami family. Ask for Nine. Don\'t ask what\'s in the back."'],
 ['CASINO LA PERLA','"Doña Pilar invites you to the Pearl Club. Dress code strictly enforced."'],
 ['SUNSHINE REALTY','"Barbara Brightwater sells Miami. One rent cheque at a time."'],
 ['THE DADE EXCHANGE','"Buy low, sell high, call Chip. Past performance is no guarantee of anything."'],
 ['CRAZY RAY\'S','"Crazy Ray\'s! Prices so low, you\'ll think he\'s crazy! He is!"'],
 ['DOC FEELGOOD\'S','"Feeling shot? Feel good. Doc Feelgood\'s, upstairs at the Galleria."']];
let RADIO={on:false,t:0,i:0,brk:0,cap:null,capT:0};
const radioSt=()=>{const n=RADIO_ST.length,s=typeof SET==='object'&&Number.isInteger(SET.radio)?SET.radio:0;return RADIO_ST[((s%n)+n)%n];};
const radioCar=g=>!!(g&&g.def&&g.def.cruise&&!g.seq);
function radioSay(g,head,line){RADIO.cap={head,line};RADIO.capT=RADIO_CAP;}
function radioSong(g,fresh){const st=radioSt(),k=st.list[RADIO.i%st.list.length];g.track=k;RADIO.t=0;
 if(fresh)return;RADIO.brk++;if(RADIO.brk%3===0){const a=RADIO_ADS[(RADIO.brk/3|0)%RADIO_ADS.length];radioSay(g,st.n+' · '+a[0],a[1]);}
 else radioSay(g,st.n+' · '+st.dj,st.talk[RADIO.brk%st.talk.length]);}
/* updateHub: the radio runs while you are at the wheel */
function radioTick(dt){const g=G;if(!radioCar(g)){RADIO.on=false;RADIO.cap=null;return;}
 if(!RADIO.on){RADIO.on=true;RADIO.i=Math.floor((g.T||0)*7+Date.now()/1000)%97;RADIO.brk=0;radioSong(g,true);const st=radioSt();radioSay(g,st.n,st.talk[RADIO.i%st.talk.length]);}
 RADIO.t+=dt;if(RADIO.capT>0)RADIO.capT-=dt;if(RADIO.t>=RADIO_SONG){RADIO.i++;radioSong(g,false);}}
function radioNext(){const g=G;if(!radioCar(g))return false;SET.radio=((Number.isInteger(SET.radio)?SET.radio:0)+1)%RADIO_ST.length;if(typeof saveSet==='function')saveSet();
 sfx('blip');radioStatic();RADIO.i=Math.floor(Math.random()*97);radioSong(g,true);const st=radioSt();radioSay(g,st.n,st.talk[RADIO.i%st.talk.length]);return true;}
/* a short burst of tuning static on the sfx bus */
function radioStatic(){try{if(!AC||AC.state!=='running'||!SET.sound||typeof noise!=='function')return;const t=AC.currentTime;noise(t,0.22,'bandpass',2400,1200,0.25,mBus,2);}catch(e){}}
/* drawHubHUD (cruise): the dial and the DJ caption at the bottom of the screen */
function radioHUD(c,g,u){if(!RADIO.on)return;const st=radioSt(),k=st.list[RADIO.i%st.list.length],T=typeof TRACKS!=='undefined'&&TRACKS[k],y=vh-(touchMode?124:100)*u;
 c.font=PXF(5*u);txt(c,'\u25C9 '+st.n+(T&&T.title?'  \u266A '+T.title:'')+(touchMode?'':padMode?'  (D-PAD UP) CHANGE':'  [R] CHANGE'),vw/2,y,st.col,'center',5*u);
 if(RADIO.cap&&RADIO.capT>0){const a=clamp(Math.min(RADIO.capT,(RADIO_CAP-RADIO.capT)*4),0,1),max=Math.min(vw-30,520*u);c.globalAlpha=a;c.font=VTF(13*u);
  /* the DJ line wraps onto a second row when it is too long for the screen */
  const words=RADIO.cap.line.split(' '),rows=[''];for(const w of words){const t=rows[rows.length-1]?rows[rows.length-1]+' '+w:w;if(c.measureText(t).width>max-20*u&&rows[rows.length-1])rows.push(w);else rows[rows.length-1]=t;}
  const w=Math.min(max,Math.max(...rows.map(r=>c.measureText(r).width))+24*u),h=(14+13*rows.length)*u;
  c.fillStyle='rgba(10,4,18,.78)';c.fillRect(vw/2-w/2,y+8*u,w,h);c.fillStyle=st.col;c.fillRect(vw/2-w/2,y+8*u,3*u,h);
  c.font=PXF(4.5*u);txt(c,RADIO.cap.head,vw/2,y+11*u,st.col,'center',4.5*u);c.font=VTF(13*u);rows.forEach((r,n)=>txt(c,r,vw/2,y+(20+13*n)*u,'#fff','center',13*u));c.globalAlpha=1;}}
(function radioWire(){if(typeof document==='undefined')return;const b=document.getElementById('bRadio');if(b)b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();radioNext();},{passive:false});})();
