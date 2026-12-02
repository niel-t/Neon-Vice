'use strict';
/* ================= VHS REPLAYS (N6) =================
   While you play a floor, the game keeps a small tape of the last fifteen seconds: eight times a second, right after the frame is drawn,
   the picture (3D view plus HUD) is shrunk to 320 px and kept as a JPEG. Nothing is kept on the hubs. On the results screen (and the
   death screen) WATCH THE TAPE plays it back on an old TV: scanlines, colour bleed, tracking wobble, PLAY and a timestamp in the corner.
   SAVE CLIP records the playback as a short video (MediaRecorder) and hands it to the share sheet, or downloads it.
   The capture is skipped while a previous JPEG is still being encoded, so a slow phone just keeps fewer frames.
   Loaded before the inline script; game globals are used at call time. */
const VHS_STEP=0.125,VHS_SECS=15,VHS_MAX=120,VHS_W=320,VHS_OUT=640;
const VHS={buf:[],t:0,busy:false,cv:null,ov:null,play:null};
function vhsReset(){VHS.buf.length=0;VHS.t=0;vhsClose();}
const vhsOn=()=>!!(G&&G.def&&!G.def.hub&&state==='play'&&!(typeof SET==='object'&&SET.replay===0));
/* frame(): called right after render() + drawHUD(), while the WebGL picture is still in its buffer */
/* phones take a frame every 0.2 s instead of 0.125 s; playback follows the real gaps between frames, so the speed is right either way */
const vhsStepNow=()=>typeof touchMode!=='undefined'&&touchMode?0.2:VHS_STEP;
function vhsGrab(dt){if(!vhsOn())return;VHS.t+=dt;const st=vhsStepNow();if(VHS.t<st||VHS.busy)return;VHS.t=0;
 try{const n=document.getElementById('glnext'),src=n&&n.style.display!=='none'?n:document.getElementById('gl'),hud=document.getElementById('hud');
  if(!src||!src.width||!src.height)return;const H=Math.max(90,Math.min(240,Math.round(VHS_W*src.height/src.width)));
  if(!VHS.cv){VHS.cv=document.createElement('canvas');}const c=VHS.cv;if(c.width!==VHS_W||c.height!==H){c.width=VHS_W;c.height=H;}
  const x=c.getContext('2d');x.drawImage(src,0,0,VHS_W,H);if(hud&&hud.width)x.drawImage(hud,0,0,VHS_W,H);
  const tm=G.time||0;VHS.busy=true;c.toBlob(b=>{VHS.busy=false;if(!b||!vhsOn())return;VHS.buf.push({b,tm});const mx=Math.min(VHS_MAX,Math.ceil(VHS_SECS/st));while(VHS.buf.length>mx)VHS.buf.shift();},'image/jpeg',0.62);}
 catch(e){VHS.busy=false;}}
const vhsHas=()=>VHS.buf.length>=8;
/* results / death: the button */
function vhsButton(host){if(!host||!vhsHas())return;const b=document.createElement('button');b.id='bTape';b.className='btn alt';b.textContent='WATCH THE TAPE';
 b.onclick=e=>{e.stopPropagation();vhsOpen();};host.appendChild(b);}
function vhsResults(){const old=document.getElementById('bTape');if(old)old.remove();const s=document.getElementById(state==='dead'?'sDead':'sResults');vhsButton(s&&s.querySelector('.rowc'));}
async function vhsDecode(b){if(typeof createImageBitmap==='function'){try{return await createImageBitmap(b);}catch(e){}}
 return await new Promise(r=>{const i=new Image(),u=URL.createObjectURL(b);i.onload=()=>{URL.revokeObjectURL(u);r(i);};i.onerror=()=>{URL.revokeObjectURL(u);r(null);};i.src=u;});}
function vhsDom(){if(VHS.ov)return VHS.ov;const d=document.createElement('div');d.id='vhs';
 d.style.cssText='position:fixed;inset:0;z-index:40;display:none;flex-direction:column;align-items:center;justify-content:center;background:rgba(4,2,10,.94);padding:12px';
 d.innerHTML='<canvas id="vhsCv" style="position:static;width:min(92vw,128vh);height:auto;max-height:72vh;object-fit:contain;image-rendering:pixelated;border:6px solid #1b1424;border-radius:10px;box-shadow:0 0 40px #000"></canvas>'
  +'<div class="rowc"><button class="btn alt" id="vhsRew">REWIND</button><button class="btn" id="vhsSave">SAVE CLIP</button><button class="btn alt" id="vhsX">EJECT</button></div>';
 document.body.appendChild(d);d.addEventListener('click',e=>e.stopPropagation());
 d.querySelector('#vhsRew').onclick=()=>{if(VHS.play){VHS.play.i=0;VHS.play.acc=0;}sfx('blip');};
 d.querySelector('#vhsSave').onclick=()=>vhsSave();d.querySelector('#vhsX').onclick=()=>{vhsClose();sfx('blip');};
 window.addEventListener('keydown',e=>{if(VHS.play&&(e.code==='Escape'||e.code==='Backspace')){e.preventDefault();e.stopPropagation();vhsClose();}},true);
 VHS.ov=d;return d;}
async function vhsOpen(){if(!vhsHas())return false;const d=vhsDom(),cv=d.querySelector('#vhsCv'),src=VHS.buf.slice();
 const fr=(await Promise.all(src.map(f=>vhsDecode(f.b)))).filter(Boolean);if(!fr.length)return false;
 const H=Math.round(VHS_OUT*(fr[0].height/fr[0].width));cv.width=VHS_OUT;cv.height=H;
 vhsClose();VHS.play={fr,tm:src.map(f=>f.tm),i:0,acc:0,last:null,cv,ctx:cv.getContext('2d',{willReadFrequently:true}),rec:null,raf:0,noise:0};
 d.style.display='flex';d.querySelector('#vhsSave').textContent=typeof MediaRecorder==='function'&&cv.captureStream?'SAVE CLIP':'NO VIDEO HERE';
 sfx('pick');const loop=now=>{const p=VHS.play;if(!p)return;p.raf=requestAnimationFrame(loop);const dt=p.last===null?0:Math.min(0.1,(now-p.last)/1000);p.last=now;vhsStep(p,dt);};
 VHS.play.raf=requestAnimationFrame(loop);return true;}
function vhsClose(){const p=VHS.play;if(p){cancelAnimationFrame(p.raf);if(p.rec&&p.rec.state!=='inactive')try{p.rec.stop();}catch(e){}for(const f of p.fr)if(f.close)f.close();}
 VHS.play=null;if(VHS.ov)VHS.ov.style.display='none';}
/* one tick of playback: advance at the speed it was taped, hold the last frame a beat, then loop */
function vhsStep(p,dt){if(state!=='results'&&state!=='dead'&&state!=='perk'){vhsClose();return;}p.acc+=dt;const gap=()=>p.i<p.fr.length-1?Math.min(0.4,Math.max(0.05,(p.tm[p.i+1]-p.tm[p.i])||VHS_STEP)):VHS_STEP;for(let g=gap();p.acc>=g;g=gap()){p.acc-=g;p.i++;if(p.i>=p.fr.length+10){p.i=0;if(p.onEnd){const f=p.onEnd;p.onEnd=null;f();}}}
 vhsDraw(p,Math.min(p.i,p.fr.length-1));}
function vhsDraw(p,i){const c=p.ctx,W=p.cv.width,H=p.cv.height,f=p.fr[i];p.noise=(p.noise+1)%100000;
 c.imageSmoothingEnabled=false;c.fillStyle='#000';c.fillRect(0,0,W,H);c.drawImage(f,0,0,W,H);
 /* colour bleed: shift the red channel right and the blue left by a few pixels */
 try{const im=c.getImageData(0,0,W,H),d=im.data,o=new Uint8ClampedArray(d),s=3;for(let y=0;y<H;y++){const r=y*W*4;
   for(let x=0;x<W;x++){const k=r+x*4,kr=r+Math.max(0,x-s)*4,kb=r+Math.min(W-1,x+s)*4;d[k]=o[kr];d[k+2]=o[kb+2];}}c.putImageData(im,0,0);}catch(e){}
 /* tracking: a band that rolls down the screen and shoves its rows sideways */
 const band=(p.noise*3)%(H+60)-30;for(let y=Math.max(0,band);y<Math.min(H,band+14);y+=2){const dx=Math.round(Math.sin((y+p.noise)*0.7)*6);c.drawImage(p.cv,0,y,W,2,dx,y,W,2);}
 c.fillStyle='rgba(255,255,255,.06)';c.fillRect(0,band,W,10);
 c.fillStyle='rgba(0,0,0,.22)';for(let y=0;y<H;y+=3)c.fillRect(0,y,W,1);
 for(let k=0;k<70;k++){c.fillStyle=k&1?'rgba(255,255,255,.18)':'rgba(0,0,0,.25)';c.fillRect(Math.random()*W,Math.random()*H,1+Math.random()*3,1);}
 const g=c.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,W*0.65);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(0,0,W,H);
 /* the on-screen display */
 const held=p.i>=p.fr.length;c.font='bold 22px monospace';c.textBaseline='top';c.textAlign='left';c.fillStyle='#000';c.fillText(held?'II PAUSE':'PLAY ▶',20,18);c.fillStyle='#f4f4f4';c.fillText(held?'II PAUSE':'PLAY ▶',18,16);
 c.font='bold 16px monospace';c.fillStyle='#f4f4f4';c.fillText('SP',18,44);c.textAlign='right';const t=p.tm[i]||0,ts='0:'+String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
 c.font='bold 20px monospace';c.fillText(ts,W-18,H-34);c.font='bold 14px monospace';c.fillText('NEON VICE',W-18,16);if(p.rec){c.fillStyle='#ff3b4a';c.fillText('● REC',W-18,36);}c.textAlign='left';}
/* SAVE CLIP: play the tape once from the top into a MediaRecorder, then share it or download it */
const vhsMime=()=>{if(typeof MediaRecorder!=='function')return '';for(const m of ['video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'])if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))return m;return '';};
function vhsSave(){const p=VHS.play,m=vhsMime(),b=VHS.ov&&VHS.ov.querySelector('#vhsSave');if(!p||p.rec||!m||!p.cv.captureStream){if(b)b.textContent='NO VIDEO HERE';return false;}
 const chunks=[];let rec;try{rec=new MediaRecorder(p.cv.captureStream(30),{mimeType:m,videoBitsPerSecond:2500000});}catch(e){if(b)b.textContent='NO VIDEO HERE';return false;}
 p.rec=rec;p.i=0;p.acc=0;if(b)b.textContent='RECORDING...';rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
 rec.onstop=()=>{const blob=new Blob(chunks,{type:m.split(';')[0]});VHS.last=blob;if(VHS.play===p)p.rec=null;vhsHand(blob,b);};
 rec.start(250);p.onEnd=()=>{try{rec.stop();}catch(e){}};sfx('pick');return true;}
async function vhsHand(blob,b){const ext=blob.type.includes('mp4')?'mp4':'webm',name='neon-vice-tape.'+ext;
 try{const f=new File([blob],name,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Neon Vice',text:'Watch the tape.'});if(b)b.textContent='SENT';return;}}catch(e){if(e&&e.name==='AbortError'){if(b)b.textContent='SAVE CLIP';return;}}
 try{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);if(b)b.textContent='SAVED';}catch(e){if(b)b.textContent='COULD NOT SAVE';}}
