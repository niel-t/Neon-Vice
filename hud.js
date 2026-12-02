'use strict';
/* Split out of index.html's inline script (C10): the in-game HUD.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
if(!gl)throw new Error('no webgl');/* no WebGL: stop here too, so the page shows the one clear error instead of a chain of missing names */
/* ================= HUD ================= */
/* is a box around (x,y,z) of half-size r inside this frame's camera view (VP)? Used to skip building moving things nobody can see;
   r includes a margin for their shadows. True when unsure (no camera yet, or a corner behind the camera). */
function inView(x,y,z,r){if(!VP)return true;let o0=0,o1=0,o2=0,o3=0;
 for(let i=0;i<8;i++){const p=M4.x4(VP,x+(i&1?r:-r),y+(i&2?r:-r),z+(i&4?r:-r),1),w=p[3];if(w<=0)return true;if(p[0]<-w)o0++;if(p[0]>w)o1++;if(p[1]<-w)o2++;if(p[1]>w)o3++;}
 return o0<8&&o1<8&&o2<8&&o3<8;}
function project(x,y,z){if(!VP)return null;const p=M4.x4(VP,x,y,z,1);if(p[3]<=0)return null;return[(p[0]/p[3]*0.5+0.5)*vw,(1-(p[1]/p[3]*0.5+0.5))*vh];}
const PXF=n=>Math.round(n)+'px "Press Start 2P", monospace',VTF=n=>Math.round(n)+'px VT323, monospace';
function txt(c,s,x,y,col,al,sz){c.textAlign=al||'left';c.fillStyle='rgba(0,0,0,.85)';c.fillText(s,x+Math.max(1,sz*0.12),y+Math.max(1,sz*0.12));c.fillStyle=col;c.fillText(s,x,y);}
/* weapon silhouette icons on a 24x8 grid */
const WICON={
 fists:[[8,1,6,5],[7,2,1,3],[14,2,2,2]],
 bat:[[0,3,8,2],[8,2,16,4]],
 knife:[[0,3,6,2],[6,3,14,2],[18,3,2,1]],
 machete:[[0,3,6,2],[6,2,17,3],[20,3,3,1]],
 pistol:[[4,1,14,3],[5,4,4,4],[10,4,2,2]],
 silenced:[[2,1,12,3],[14,1,9,2],[3,4,4,4]],
 revolver:[[6,1,15,2],[3,2,6,3],[3,5,3,3],[6,3,2,2]],
 shotgun:[[0,3,6,3],[6,2,7,3],[13,2,11,2],[12,4,6,2]],
 double:[[0,3,6,3],[6,2,5,3],[11,1,13,2],[11,3,13,1]],
 smg:[[5,1,13,3],[18,2,4,1],[10,4,3,4],[6,4,2,2]],
 dual:[[0,0,11,2],[1,2,3,3],[12,3,11,2],[13,5,3,3]],
 m16:[[0,2,5,3],[5,1,13,3],[18,2,6,1],[8,0,6,1],[11,4,3,4],[6,4,2,2]],
 goldak:[[0,2,5,3],[5,1,12,3],[17,2,7,1],[9,4,3,2],[10,6,3,2],[6,4,2,2]],
 golddeagle:[[0,0,11,2],[1,2,3,4],[12,3,12,2],[13,5,3,3]],
 katana:[[0,3,6,2],[6,2,1,4],[7,3,17,1],[7,4,15,1]],
 tknife:[[0,0,4,2],[4,0,9,2],[3,3,4,2],[7,3,9,2],[6,6,4,2],[10,6,9,2]],
 goldgl:[[0,3,6,3],[6,1,14,4],[20,2,4,2],[9,0,6,1],[10,5,4,3]],
 colt45:[[5,1,14,3],[4,4,4,4],[9,4,3,1],[3,1,2,1]],
 mac10:[[5,1,13,3],[18,2,4,1],[8,4,3,4],[2,1,3,1],[2,2,1,2]],
 spas12:[[0,1,1,5],[1,2,6,1],[1,4,6,1],[7,2,6,3],[13,1,11,2],[13,3,9,2],[7,5,3,2]],
 mini14:[[0,3,6,3],[6,2,8,3],[14,2,10,1],[10,5,2,3],[13,3,8,1]],
 lever:[[0,3,6,3],[6,2,5,3],[11,2,13,1],[11,3,10,1],[6,5,6,1],[11,5,1,1]],
 hunter:[[0,3,7,3],[7,3,6,2],[13,3,11,1],[6,0,10,2],[9,2,1,1],[13,2,1,1],[9,5,2,2]],
 golf:[[0,3,6,2],[6,3,16,1],[21,2,3,4]],
};
/* reload progress with the active window (green) still to hit; it is gone once you have tried */
function reloadBar(c,r,x,y,w,h){c.fillStyle='rgba(0,0,0,.75)';c.fillRect(x-1,y-1,w+2,h+2);c.fillStyle='rgba(255,255,255,.16)';c.fillRect(x,y,w,h);
 if(!r.tried){c.fillStyle='#7dff9a';c.fillRect(x+w*r.ar0/r.dur,y,Math.max(2,w*(r.ar1-r.ar0)/r.dur),h);}
 const f=clamp(r.t/r.dur,0,1);c.fillStyle=r.jam?'rgba(255,74,90,.6)':'rgba(45,226,230,.45)';c.fillRect(x,y,w*f,h);c.fillStyle='#fff';c.fillRect(x+w*f-1,y-2,2,h+4);}
function drawIcon(c,type,x,y,s,col){const r=WICON[type]||WICON.fists;c.fillStyle='rgba(0,0,0,.8)';for(const q of r)c.fillRect(x+q[0]*s+s*0.6,y+q[1]*s+s*0.6,q[2]*s,q[3]*s);c.fillStyle=col;for(const q of r)c.fillRect(x+q[0]*s,y+q[1]*s,q[2]*s,q[3]*s);}
function drawRadar(c,cx,cy,R){const g=G,p=g.player,s=R/8;
 c.save();c.beginPath();c.arc(cx,cy,R,0,TAU);c.closePath();c.fillStyle='rgba(10,4,18,.82)';c.fill();c.clip();
 c.imageSmoothingEnabled=false;c.drawImage(g.radar,cx-p.x*s,cy-p.z*s,g.W*s,g.H*s);
 const fr=fogRadar(g);if(fr)c.drawImage(fr,cx-p.x*s,cy-p.z*s,g.W*s,g.H*s);
 const money=CHARS[selIdx].id==='money';
 for(const it of g.items){if(it.flying||fogHid(it.x,it.z))continue;const x=cx+(it.x-p.x)*s,y=cy+(it.z-p.z)*s;c.fillStyle='#ffd36b';c.fillRect(x-1.5,y-1.5,3,3);}
 const scan=!g.def.hub&&hasGear('scanner');/* Crazy Ray's police scanner: guards within 9m always show */
 for(const e of g.enemies){if(!e.alive)continue;const near=scan&&Math.hypot(e.x-p.x,e.z-p.z)<9;if(!(near||money||e.pvis||e.state==='chase'&&e.seeT<1||g.enemies.filter(q=>q.alive).length<=3))continue;if(!near&&!money&&fogHidE(e)&&g.enemies.filter(q=>q.alive).length>3)continue;const x=cx+(e.x-p.x)*s,y=cy+(e.z-p.z)*s;c.fillStyle=e.down>0?'#ffd36b':e.state==='chase'?'#ff2a3a':'#ff8a95';c.beginPath();c.arc(x,y,Math.max(2.5,s*0.35),0,TAU);c.fill();}
 c.restore();
 /* objective marker (car) clamped to edge */
 const gt=guideTarget(g)||g.car;let ox=(gt.x-p.x)*s,oz=(gt.z-p.z)*s;const od=Math.hypot(ox,oz);if(od>R-6){ox=ox/od*(R-6);oz=oz/od*(R-6);}
 const pulse=gt!==g.car||g.cleared?(Math.sin(g.T*8)>0?1:0.5):0.55;c.globalAlpha=pulse;c.fillStyle=gt.k?GUIDE_COL[gt.k]:'#ff3fa4';c.fillRect(cx+ox-4,cy+oz-4,8,8);c.fillStyle='#fff';c.fillRect(cx+ox-1.5,cy+oz-1.5,3,3);c.globalAlpha=1;
 c.save();c.translate(cx,cy);c.rotate(-p.a+Math.PI);c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(0,-7);c.lineTo(5,5);c.lineTo(0,2);c.lineTo(-5,5);c.closePath();c.stroke();c.fill();c.restore();
 c.strokeStyle='#000';c.lineWidth=5;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();c.strokeStyle='#2de2e6';c.lineWidth=2.5;c.stroke();
 c.font=PXF(Math.max(8,R*0.16));txt(c,'N',cx,cy-R-2-Math.max(8,R*0.16),'#fff','center',8);}
function drawHUD(){if(G&&(G.cameo||G.fin)&&state==='play'){const c=hctx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,vw,vh);drawCameo(c);return;}drawHUD0();}
function drawHUD0(){const c=hctx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,vw,vh);
 if(!G||!(state==='play'||state==='dead'||state==='pause'))return;const g=G,p=g.player,u=Math.max(1,Math.min(vw,vh)/400);c.textBaseline='top';const m=12*u;if(g.def.hub){drawHubHUD(c,g,u,m);return;}
 const alive=g.enemies.filter(e=>e.alive).length,tot=g.enemies.length;
 if(g.kc>0){const bh=Math.round(vh*0.085*Math.min(1,g.kc/0.25));c.fillStyle='#000';c.fillRect(0,0,vw,bh);c.fillRect(0,vh-bh,vw,bh);c.globalAlpha=Math.min(1,g.kc/0.5);c.fillStyle='rgba(255,63,164,.12)';c.fillRect(0,0,vw,vh);c.globalAlpha=1;}
 /* objective */
 c.font=PXF(7*u);txt(c,'OBJECTIVE',m,m,'#2de2e6','left',7*u);
 c.font=VTF(20*u);txt(c,g.cleared?(g.jet&&!g.jet.boom?(g.jet.out||g.jet.fuse>0?'GET OUT OF THE JET':g.jet.stopped?'RIG THE JET, THEN GET OUT':'STOP THE JET'):g.jet?'THE JET IS BURNING':g.def.noCar?(g.def.exit||'Take the elevator down').toUpperCase():'GET BACK TO THE CAR')+(g.esc?(g.esc.late?(g.esc.kind==='debris'?'  ·  IT IS COMING DOWN':'  ·  BACKUP IS HERE'):'  ·  '+Math.ceil(g.esc.t)+'s'):''):(stageGoal(g)||'ELIMINATE TARGETS  '+(tot-alive)+'/'+tot)+(g.kid&&!g.obj.done?'   \u25cf KID: '+Math.ceil(g.kidT)+'s':'')+(g.twist==='ghost'?(g.alarm?'   \u25cf ALARM':'   \u25cf UNSEEN'):'')+(g.hideNow?'   \u25cf HIDDEN '+g.hideNow:'')+(g.arena?'   \u25cf WAVE '+g.arena.wave+(g.arena.brk>0?' (NEXT IN '+Math.ceil(g.arena.brk)+'s)':'')+'  \u00b7  $'+fmt(g.arena.cash)+'  \u00b7  BEST '+g.arena.best:'')+(g.onAir?'   \u25cf ON AIR':''),m,m+10*u,g.cleared?'#ff5fb8':g.onAir?'#ff5a6a':'#fff','left',20*u);
 c.font=VTF(15*u);txt(c,missionIsCampaign(MISSION)?BRIEF_FLOOR(levelIdx):missionName(MISSION),m,m+30*u,'#c9a8e8','left',15*u);
 if(g.obj&&!g.cleared){c.font=VTF(17*u);txt(c,(g.obj.done?'\u2713 ':'\u25a0 ')+g.obj.label+(g.obj.total>1?'  '+g.obj.n+'/'+g.obj.total:''),m,m+46*u,g.obj.done?'#7dff9a':'#ffd36b','left',17*u);}
 if(g.sj){const s=sjState(g);txt(c,'SIDE JOB · '+SIDEJOBS[g.sj].name+' · '+s.txt,m,m+46*u,s.fail?'#ff8a95':s.ok?'#7dff9a':'#ffd36b','left',15*u);}
 /* money / combo / time */
 c.font=PXF(15*u);txt(c,'$'+fmt(g.score),vw-m,m,'#7dff9a','right',15*u);
 let ry=m+22*u;c.font=VTF(18*u);txt(c,mmss(g.time),vw-m,ry,'#e9c7ff','right',18*u);ry+=18*u;
 if(g.combo>1){const pz=1+0.6*g.cpulse,cc=g.combo>=6?'#ffd36b':'#ff5fb8';c.font=PXF(10*u*pz);txt(c,'COMBO x'+g.combo+'  ·  PTS x'+Math.min(g.combo,8),vw-m,ry,cc,'right',10*u*pz);ry+=14*u*pz;const bw=90*u;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(vw-m-bw,ry,bw,4*u);c.fillStyle='#ff5fb8';c.fillRect(vw-m-bw*(g.comboT/(g.comboMax||3.5)),ry,bw*(g.comboT/(g.comboMax||3.5)),4*u);ry+=10*u;}
 /* radar */
 const R=Math.max(44,Math.min(vw,vh)*0.13);const rcx=touchMode?m+R:m+R,rcy=touchMode?m+62*u+R:vh-m-R;drawRadar(c,rcx,rcy,R);
 /* weapon panel */
 const w=p.weapon,wt=w?w.type:'fists',wd=WD[wt];const pw=150*u,ph=58*u;let px2=vw-m-pw,py2=touchMode?ry+4*u:vh-m-ph;
 c.fillStyle='rgba(10,4,18,.78)';c.fillRect(px2,py2,pw,ph);c.fillStyle=w&&w.ammo===0&&!wd.melee?'#ff4a5a':'#ff2d95';c.fillRect(px2,py2,3*u,ph);
 drawIcon(c,wt,px2+10*u,py2+8*u,2.6*u,w&&mastLv(wt)>=3?'#ffd36b':'#f4ecff');
 c.font=PXF(7*u);const slt=typeof G.hand==='number'?String(G.hand+1):G.hand==='melee'?'3':'';if(slt)txt(c,slt,px2+pw-8*u,py2+34*u,'#2de2e6','right',7*u);{const ml=w?mastLv(wt):0,nm=(wt==='fists'&&CHARS[selIdx].id==='consigliere'?'KNUCKLE DUSTERS':wd.name)+(ml?' '+'\u2605'.repeat(ml):''),nw=c.measureText(nm).width,fz=nw>pw-32*u?7*u*(pw-32*u)/nw:7*u;c.font=PXF(fz);txt(c,nm,px2+10*u,py2+34*u+(7*u-fz)/2,ml>=3?'#fff3a0':'#ffd36b','left',fz);}
 if(wd.ammo!==undefined){const am=w.ammo;c.font=PXF(12*u);txt(c,String(am),px2+pw-8*u,py2+8*u,am===0?'#ff4a5a':'#fff','right',12*u);if(G.live&&isCal(wd.cal)){c.font=PXF(6*u);txt(c,'+'+(G.live.pool[wd.cal]|0)+' '+CAL[wd.cal].name,px2+pw-8*u,py2+24*u,'#c9a8e8','right',6*u);}
  const cap=Math.max(wd.mag||wd.ammo,am);if(cap<=13){const pipW=Math.min(6*u,(pw-20*u)/cap-1*u);for(let i=0;i<cap;i++){c.fillStyle=i<am?'#ffd36b':'rgba(255,255,255,.18)';c.fillRect(px2+10*u+i*(pipW+1.5*u),py2+46*u,pipW,6*u);}}
  else{c.fillStyle='rgba(255,255,255,.18)';c.fillRect(px2+10*u,py2+46*u,pw-20*u,6*u);c.fillStyle='#ffd36b';c.fillRect(px2+10*u,py2+46*u,(pw-20*u)*clamp(am/cap,0,1),6*u);}}
 else{c.font=VTF(16*u);txt(c,'MELEE',px2+pw-8*u,py2+10*u,'#c9a8e8','right',16*u);}
 if(p.rl){c.fillStyle='rgba(10,4,18,.92)';c.fillRect(px2+8*u,py2+42*u,pw-14*u,13*u);reloadBar(c,p.rl,px2+10*u,py2+46*u,pw-20*u,6*u);c.font=PXF(5*u);txt(c,p.rl.jam?'JAMMED':'RELOADING',px2+pw-8*u,py2+36*u,p.rl.jam?'#ff8a95':'#2de2e6','right',5*u);
  const s=project(p.x,2.15,p.z);if(s)reloadBar(c,p.rl,s[0]-30*u,s[1],60*u,5*u);}
 /* holstered kit: what the switch can bring out (1/2 gun slots, 3 melee) */
 if(G.live){const L=G.live,rows=[];for(const i of [0,1])if(L.guns[i]){const q=L.guns[i],cl=WD[q.type].cal;rows.push([String(i+1),q.type,q.mag+(isCal(cl)?' +'+(L.pool[cl]|0):'')]);}if(L.melee)rows.push(['3',L.melee,'']);
  if(rows.length){const bw=88*u,rh=15*u,bh=rows.length*rh+4*u,bx=px2-bw-5*u,by=py2+ph-bh;c.fillStyle='rgba(10,4,18,.7)';c.fillRect(bx,by,bw,bh);
   rows.forEach((r,k)=>{const y=by+2*u+k*rh;c.font=PXF(6*u);txt(c,r[0],bx+4*u,y+3*u,'#2de2e6','left',6*u);drawIcon(c,r[1],bx+14*u,y+1*u,1.4*u,'#c9a8e8');txt(c,r[2],bx+bw-4*u,y+3*u,'#fff','right',6*u);});}}
 /* status line under radar / above panel */
 let sub=CHARS[selIdx].name+' LV'+myProg().lvl+'  ·  '+Dd().name;if(CHARS[selIdx].id==='money')sub+=p.perkCD>0?'  ·  CASH '+Math.ceil(p.perkCD)+'s':'  ·  CASH READY';
 c.font=VTF(16*u);if(touchMode)txt(c,sub,rcx-R,rcy+R+8*u,'#e9c7ff','left',16*u);else txt(c,sub,vw-m,py2-18*u,'#e9c7ff','right',16*u);
 if(w&&w.ammo===0&&!wd.melee&&!p.rl){c.font=VTF(18*u);txt(c,G.live&&isCal(wd.cal)&&G.live.pool[wd.cal]>0?'EMPTY — '+(padMode?'LT':touchMode?'TAP RELOAD':'R')+' TO RELOAD':'EMPTY — ATTACK TO THROW',vw/2,vh-m-40*u,'#ff4a5a','center',18*u);}
 /* context prompt */
 const near=p.alive?nearItem(p):null;if(near){const s=project(near.x,0.9,near.z);if(s){const lbl=(padMode?'(A) ':touchMode?'GRAB: ':'[E] ')+WD[near.type].name+(WD[near.type].ammo!==undefined?' ('+near.ammo+')':'');c.font=VTF(18*u);const tw=c.measureText(lbl).width;c.fillStyle='rgba(10,4,18,.8)';c.fillRect(s[0]-tw/2-6*u,s[1]-22*u,tw+12*u,20*u);txt(c,lbl,s[0],s[1]-20*u,'#fff','center',18*u);}}
 /* enemy alert icons */
 c.font=PXF(12*u);for(const e of g.enemies){if(!e.alive||fogHidE(e))continue;if(e.alertT>0||e.qT>0){const s=project(e.x,1.35,e.z);if(s)txt(c,e.alertT>0?'!':'?',s[0],s[1]-14*u,e.alertT>0?'#ff2a3a':'#ffd36b','center',12*u);}}
  if(AI.debug){const ring=(x,z,r,col)=>{c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();for(let i=0;i<=20;i++){const s=project(x+Math.sin(i/20*TAU)*r,0.05,z+Math.cos(i/20*TAU)*r);if(!s){c.beginPath();return;}i?c.lineTo(s[0],s[1]):c.moveTo(s[0],s[1]);}c.stroke();};
   c.font=PXF(6*u);for(const e of g.enemies){if(!e.alive)continue;const b=e.bl,s=project(e.x,1.9,e.z);if(s)txt(c,e.state+(b?' '+b.src+' '+AI.belief.conf(b,g.T).toFixed(2):'')+(e.poi?' poi:'+e.poi.src:'')+(e.hr!==undefined&&e.state==='search'?' room'+e.hr:'')+(e.rp&&e.bl===e.rpB?' p'+e.rp.reduce((a,v,i)=>v>e.rp[a]?i:a,0):'')+(e.amb?' AMB':''),s[0],s[1]-26*u,'#9cf','center',6*u);
    if(e.amb)ring(e.amb.x,e.amb.z,0.45,'#ff4fa6');
    if(b){const q=AI.belief.goal(g,b);ring(q[0],q[1],AI.belief.sig(b,g.T),'rgba(45,226,230,.8)');}if(e.state==='search'||e.sb)ring(e.sx,e.sz,0.35,'#ffd36b');if(e.pb)ring(e.pb[0],e.pb[1],0.2,'#fff');}
   for(const n of AI.noises){const a=g.T-n.t;if(a>=0&&a<1)ring(n.x,n.z,n.r*Math.min(1,a*2),'rgba(255,79,166,'+(1-a).toFixed(2)+')');}}
  /* W7a cover prompt: where SPACE/(B) would take cover, or the current cover state */
 if(SET.cover&&!g.def.hub&&g.player.alive&&!g.cine){const p=g.player,cs=p.cs,cn=p.coverNear,key=padMode?'(B) ':touchMode?'COVER BTN: ':'[SPACE] ';let lbl=null,wx=p.x,wz=p.z,col='#7df9ff';
  if(p.cover&&cs)lbl=cs.lean?'LEANING OUT \u00b7 '+key+'LEAVE':cs.crouch?'CROUCHED \u00b7 '+key+'LEAVE':cs.kind==='low'?'FIRING OVER COVER':cs.edge?'AIM PAST THE EDGE TO LEAN':p.cover.openLo||p.cover.openHi?'IN COVER \u00b7 SLIDE TO AN EDGE TO LEAN':'IN COVER \u00b7 '+key+'LEAVE';
  else if(cn){lbl=key+'TAKE COVER';col='#ffd36b';const v=Math.min(cn.hi-0.3,Math.max(cn.lo+0.3,cn.ax==='x'?p.z:p.x));wx=cn.ax==='x'?cn.face:v;wz=cn.ax==='x'?v:cn.face;}
  const s3=lbl&&project(wx,2.1,wz);if(s3){c.font=PXF(8*u);const tw=c.measureText(lbl).width;
   /* keep clear of the tutorial hint banner drawn later (same geometry as below): lift the prompt above it */
   if(g.hint){c.font=VTF(touchMode?17*u:20*u);const hw=Math.min(c.measureText(g.hint.txt).width,vw*0.9)+24*u,hy=touchMode?vh-m-30*u:vh-m-2*R-44*u;c.font=PXF(8*u);
    if(s3[1]+12*u>hy&&s3[1]-4*u<hy+28*u&&Math.abs(s3[0]-vw/2)<(hw+tw+10*u)/2)s3[1]=hy-14*u;}
   c.fillStyle='rgba(10,4,18,.8)';c.fillRect(s3[0]-tw/2-5*u,s3[1]-4*u,tw+10*u,16*u);c.fillStyle=col;c.fillRect(s3[0]-tw/2-5*u,s3[1]-4*u,2*u,16*u);txt(c,lbl,s3[0],s3[1],col,'center',8*u);}}
  /* popups */
 c.font=PXF(8*u);for(const pp of g.popups){const s=project(pp.x,1.3+pp.t*0.9,pp.z);if(!s)continue;c.globalAlpha=clamp(1.6-pp.t*1.3,0,1);txt(c,pp.txt,s[0],s[1],pp.col,'center',8*u);}c.globalAlpha=1;
 {const hp=g.heist&&typeof heistProgress==='function'?heistProgress():null;if(hp!=null){const s3=project(g.heist.door.x,3.0,g.heist.door.z);if(s3){const bw=70*u,bx=s3[0]-bw/2,by=s3[1]-28*u;c.fillStyle='rgba(0,0,0,.8)';c.fillRect(bx-2,by-2,bw+4,8*u+4);c.fillStyle=g.heist.loud?'#ff8a3a':'#2de2e6';c.fillRect(bx,by,bw*hp,8*u);}}}
 if(g.boss&&g.boss.alive&&g.bossSeen){const bw2=Math.min(vw*0.42,420*u),bx=vw/2-bw2/2,byy=touchMode?m+46*u:m+52*u;c.fillStyle='rgba(0,0,0,.8)';c.fillRect(bx-3,byy-3,bw2+6,20*u+6);c.fillStyle='#3a0010';c.fillRect(bx,byy,bw2,20*u);c.fillStyle=g.boss.hitT>0?'#fff':(g.boss.enraged&&Math.sin(g.T*12)>0?'#ff7a2a':'#ff2a3a');c.fillRect(bx,byy,bw2*g.boss.hp/g.boss.maxhp,20*u);c.font=PXF(7*u);txt(c,bossName(),vw/2,byy+6*u,'#fff','center',7*u);}
 if(g.np&&g.np.t>=0&&g.np.t<3.2){c.globalAlpha=clamp(Math.min(g.np.t*4,(3.2-g.np.t)*2),0,1);c.font=VTF(18*u);const ny=touchMode?m+72*u:(g.boss&&g.boss.alive&&g.bossSeen?m+80*u:m+52*u);const lbl='\u266A NOW PLAYING: '+g.np.txt;const tw=c.measureText(lbl).width;c.fillStyle='rgba(12,4,22,.8)';c.fillRect(vw/2-tw/2-10*u,ny,tw+20*u,24*u);txt(c,lbl,vw/2,ny+3*u,'#2de2e6','center',18*u);c.globalAlpha=1;}
 /* health */
 {const hx=touchMode?rcx-R:px2,hy=touchMode?rcy+R+28*u:py2-40*u,s=2.6*u;const HP=[[1,0],[2,0],[4,0],[5,0],[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[1,3],[2,3],[3,3],[4,3],[5,3],[2,4],[3,4],[4,4],[3,5]];
  for(let i=0;i<p.maxhp;i++){const ox=hx+i*20*u,fr=p.hp-i>BAL.HP_EPS?clamp(p.hp-i,0,1):0;c.fillStyle='rgba(0,0,0,.8)';for(const q of HP)c.fillRect(ox+q[0]*s+1.5,hy+q[1]*s+1.5,s,s);c.fillStyle='rgba(255,255,255,.18)';for(const q of HP)if(q[0]>=fr*7)c.fillRect(ox+q[0]*s,hy+q[1]*s,s,s);c.fillStyle=p.hp<=1+BAL.HP_EPS&&p.maxhp>1&&Math.sin(g.T*10)>0?'#ff8a95':'#ff2a3a';for(const q of HP)if(q[0]<fr*7)c.fillRect(ox+q[0]*s,hy+q[1]*s,s,s);}
  if(p.stam!==undefined&&(p.stam<0.999||p.sprinting)){const sw2=p.maxhp*20*u-6*u;c.fillStyle='rgba(0,0,0,.7)';c.fillRect(hx,hy+20*u,sw2,5*u);c.fillStyle=p.tired?'#ff4a5a':'#ffd36b';c.fillRect(hx,hy+20*u,sw2*p.stam,5*u);}
  const am=Math.max(p.armMax|0,p.armor|0);for(let i=0;i<am;i++){const ox=hx+p.maxhp*20*u+i*17*u;c.fillStyle=i<p.armor?'#ffd36b':'rgba(255,255,255,.18)';c.fillRect(ox,hy,14*u,10*u);c.beginPath();c.moveTo(ox,hy+10*u);c.lineTo(ox+7*u,hy+16*u);c.lineTo(ox+14*u,hy+10*u);c.fill();}}
 if(g.hurtT>0||(p.alive&&p.hp<=1+BAL.HP_EPS&&p.maxhp>1)){const a=g.hurtT>0?g.hurtT/0.7*0.55:0.18+Math.sin(g.T*6)*0.08;const gr=c.createRadialGradient(vw/2,vh/2,Math.min(vw,vh)*0.3,vw/2,vh/2,Math.max(vw,vh)*0.7);gr.addColorStop(0,'rgba(255,0,30,0)');gr.addColorStop(1,'rgba(255,0,30,'+a.toFixed(3)+')');c.fillStyle=gr;c.fillRect(0,0,vw,vh);}
 if(g.hint){const al=clamp(Math.min(g.hint.t*4,(5.5-g.hint.t)*2),0,1);c.globalAlpha=al;c.font=VTF(touchMode?17*u:20*u);const tw=Math.min(c.measureText(g.hint.txt).width,vw*0.9);const hy=touchMode?vh-m-30*u:vh-m-2*R-44*u;
  c.fillStyle='rgba(12,4,22,.88)';c.fillRect(vw/2-tw/2-12*u,hy,tw+24*u,28*u);c.fillStyle='#2de2e6';c.fillRect(vw/2-tw/2-12*u,hy,4*u,28*u);txt(c,g.hint.txt,vw/2,hy+4*u,'#fff','center',20*u);c.globalAlpha=1;}
 if(!g.cleared&&alive<=3){for(const e of g.enemies){if(!e.alive)continue;const s=project(e.x,0.8,e.z);if(!s||(s[0]>0&&s[0]<vw&&s[1]>0&&s[1]<vh))continue;const cx=vw/2,cy=vh/2,a=Math.atan2(s[1]-cy,s[0]-cx),r=Math.min(vw,vh)*0.43;c.save();c.translate(cx+Math.cos(a)*r,cy+Math.sin(a)*r);c.rotate(a);c.fillStyle='#ff2a3a';c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.moveTo(11*u,0);c.lineTo(-7*u,-8*u);c.lineTo(-7*u,8*u);c.closePath();c.stroke();c.fill();c.restore();}}
 /* where to go next (guide.js) */
 drawGuideHUD(c,g,u);drawStoryHUD(c,g,u);
 /* crosshair with spread */
 if(!touchMode&&mouse.active&&p.alive){const x=mouse.x,y=mouse.y;let gap=6*u;
  if(w&&!wd.melee){const mv=Math.min(1,Math.hypot(p.vx,p.vz)/3.5);const spr=wd.spr+mv*wd.mv+p.bloom;const pp=project(p.x,0.7,p.z);const d=pp?Math.hypot(x-pp[0],y-pp[1]):100;gap=clamp(Math.tan(spr)*d,4*u,80*u);}
  let over=false;for(const e of g.enemies){if(!e.alive||fogHidE(e))continue;const s=project(e.x,0.6,e.z);if(s&&Math.hypot(s[0]-x,s[1]-y)<18*u){over=true;break;}}
  const col=over?'#ff2a3a':'#ff3fa4',L2=7*u;c.lineWidth=4;c.strokeStyle='#000';const draw=()=>{c.beginPath();c.moveTo(x-gap-L2,y);c.lineTo(x-gap,y);c.moveTo(x+gap,y);c.lineTo(x+gap+L2,y);c.moveTo(x,y-gap-L2);c.lineTo(x,y-gap);c.moveTo(x,y+gap);c.lineTo(x,y+gap+L2);c.stroke();};draw();c.lineWidth=2;c.strokeStyle=col;draw();
  c.fillStyle=col;c.fillRect(x-1,y-1,2,2);
  if(g.hitT>0){c.strokeStyle='#fff';c.lineWidth=2;const h=5*u,o=4*u;c.beginPath();c.moveTo(x-o-h,y-o-h);c.lineTo(x-o,y-o);c.moveTo(x+o+h,y-o-h);c.lineTo(x+o,y-o);c.moveTo(x-o-h,y+o+h);c.lineTo(x-o,y+o);c.moveTo(x+o+h,y+o+h);c.lineTo(x+o,y+o);c.stroke();}}
 if(touchMode){if(!sticks.L&&tsFixed()&&state==='play'&&G&&!G.def.hub){const a=tsAnchor();c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=3;c.beginPath();c.arc(a.x,a.y,55,0,TAU);c.stroke();}for(const k of ['L','R']){const s=sticks[k];if(!s)continue;c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=3;c.beginPath();c.arc(s.ox,s.oy,55,0,TAU);c.stroke();const v=stickVec(s);c.fillStyle=k==='L'?'rgba(45,226,230,.55)':'rgba(255,63,164,.6)';c.beginPath();c.arc(s.ox+v[0]*55,s.oy+v[1]*55,24,0,TAU);c.fill();}
  if(!sticks.L&&!sticks.R&&g.time<6){c.font=VTF(20*u);c.globalAlpha=0.75;{const lh=tsLeft();txt(c,lh?'MOVE ▶':'◀ MOVE',vw*(lh?0.78:0.22),vh*0.72,'#2de2e6','center',20*u);txt(c,lh?'◀ AIM + ATTACK':'AIM + ATTACK ▶',vw*(lh?0.22:0.78),vh*0.72,'#ff5fb8','center',20*u);}c.globalAlpha=1;}}}

