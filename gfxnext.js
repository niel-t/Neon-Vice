'use strict';
/* Three.js renderer hook. On by default everywhere; on phones and tablets it is a trial (2026-12-02, Tristan's pick): if the new renderer
   shows a black picture there, the game switches back to the classic one by itself and remembers that for this browser. ?gfx=old or GRAPHICS in the options menu switches to the
   classic renderer (remembered in this browser; ?gfx=next switches back). When on, it (1) remembers the
   source of every texture and buffer the game uploads, so next/three-renderer.js can reuse
   the game's own geometry and art, and (2) turns the classic renderer's draw calls into
   no-ops while the new renderer is live. NX is null when the switch is off. See next/README.md. */
/* the options menu uses this to turn the new renderer on or off; it needs a page reload either way */
const NXSET={get on(){return !!window.NVNEXT&&window.NVNEXT.on;},set(v){try{localStorage.setItem('nvgfx',v?'next':'old');}catch(e){return false;}
 location.replace(location.pathname+location.search.replace(/([?&])gfx=(next|old)\b&?/,'$1').replace(/[?&]$/,'')+location.hash);return true;}};
const NX=(()=>{
 /* on by default; ?gfx=old or the options menu turns it off (remembered), ?gfx=next turns it back on.
    Pages opened straight from disk stay classic, because browsers do not load script modules from file://. */
 /* phones and tablets (touch is the main pointer) get it as a trial: the black-frame watchdog below sends them back to classic */
 let phone=false;try{phone=matchMedia('(pointer:coarse)').matches;}catch(e){}
 const want=/[?&]gfx=(next|old)\b/.exec(location.search);let pick=want?want[1]:null;
 try{if(want)localStorage.setItem('nvgfx',want[1]);else pick=localStorage.getItem('nvgfx');}catch(e){}
 const on=location.protocol!=='file:'&&pick!=='old';
 const N=window.NVNEXT={on,trial:phone&&pick!=='next',dark:0,peekT:0,live:false,ready:false,failed:false,tex:new WeakMap(),buf:new WeakMap(),chars:[],models:null,impl:null};
 if(!on)return null;
 N.wrapGL=function(gl){
  if(!gl)return;let curTex=null;const curBuf={};
  const wrap=(obj,name,fn)=>{const o=obj[name].bind(obj);obj[name]=function(){return fn(o,arguments);};};
  wrap(gl,'bindTexture',(o,a)=>{curTex=a[1];return o(a[0],a[1]);});
  wrap(gl,'texImage2D',(o,a)=>{if(a.length===6&&curTex&&a[5]&&typeof a[5]==='object'){const r=N.tex.get(curTex)||{src:null,ver:0};r.src=a[5];r.ver++;N.tex.set(curTex,r);}return o.apply(null,a);});
  wrap(gl,'bindBuffer',(o,a)=>{curBuf[a[0]]=a[1];return o(a[0],a[1]);});
  wrap(gl,'bufferData',(o,a)=>{const b=curBuf[a[0]];if(b&&a[1]&&a[1].buffer){const r=N.buf.get(b)||{data:null,ver:0};r.data=a[1];r.ver++;N.buf.set(b,r);}return o(a[0],a[1],a[2]);});
  for(const k of ['drawArrays','drawElements','clear'])wrap(gl,k,(o,a)=>{if(N.live)return;return o.apply(null,a);});
  wrap(gl,'getExtension',(o,a)=>{const e=o(a[0]);if(e&&a[0]==='ANGLE_instanced_arrays'&&!e.__nv){e.__nv=1;for(const k of ['drawElementsInstancedANGLE','drawArraysInstancedANGLE'])wrap(e,k,(oo,aa)=>{if(N.live)return;return oo.apply(null,aa);});}return e;});
  import('./next/three-renderer.js').then(m=>{N.impl=m.create(N,gl);N.ready=true;}).catch(e=>{N.failed=true;console.warn('NVNEXT: new renderer failed to load, using the classic one',e);});
 };
 /* called at the top of the game's render(): decides who draws this frame */
 N.begin=function(menu,enhanced){const live=N.ready&&!N.failed&&!N.paused&&!N.warming&&!menu&&enhanced;if(live!==N.live){N.live=live;if(N.impl)N.impl.show(live);}N.chars.length=0;};
 /* F9 flips between the new and the classic renderer, for comparing */
 addEventListener('keydown',e=>{if(e.key==='F9'){N.paused=!N.paused;e.preventDefault();}});
 /* called from PS2C.flush(): hands over the skinned characters queued this frame */
 N.takeChars=function(queue,models){N.models=models;for(const q of queue)N.chars.push(q);};
 /* called at the end of the game's render() */
 N.draw=function(view){try{N.impl.draw(view);}catch(e){console.error('NVNEXT: draw failed, falling back to the classic renderer',e);N.failed=true;N.live=false;N.impl.show(false);return;}N.watch();};
 /* black-frame watchdog: once a second while the new renderer is live, read five pixels of what it just drew (still in the buffer in this
    same task). Three dark checks in a row (every channel under 4 at every point) is a broken picture, never a real scene: the HUD is on
    its own canvas and fades are DOM overlays. Then the classic renderer takes over; on a phone trial that is remembered (nvgfx=old). */
 N.peek=function(){const r=N.impl&&N.impl.renderer,gl=r&&r.getContext();if(!gl)return 255;const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(4);let m=0;
  for(const [fx,fy] of [[0.5,0.5],[0.25,0.3],[0.75,0.3],[0.25,0.7],[0.75,0.7]]){gl.readPixels(Math.floor(w*fx),Math.floor(h*fy),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);m=Math.max(m,px[0],px[1],px[2]);}return m;};
 N.watch=function(){if(!N.live||!(N.frames>3))return;const t=performance.now();if(t-N.peekT<1000)return;N.peekT=t;let v=255;try{v=N.peek();}catch(e){return;}
  N.dark=v<4?N.dark+1:0;if(N.dark<3)return;N.failed=true;N.live=false;N.blackout=true;N.impl.show(false);
  try{localStorage.setItem('nvblack',String((+localStorage.getItem('nvblack')||0)+1));if(N.trial)localStorage.setItem('nvgfx','old');}catch(e){}
  console.info('NVNEXT: the new renderer drew black frames, using the classic renderer');
  if(typeof banner==='function')banner('CLASSIC GRAPHICS','The new graphics showed a black screen on this device, so the game switched back'+(N.trial?' (GRAPHICS in the options menu tries again)':''));};
 return N;
})();
