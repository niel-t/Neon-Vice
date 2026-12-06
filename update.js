'use strict';
/* Split out of index.html's inline script (C10): the per-frame update of a floor: player, guards, bullets, items, and the fog of war.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
if(!gl)throw new Error('no webgl');/* no WebGL: stop here too, so the page shows the one clear error instead of a chain of missing names */
/* ================= UPDATE ================= */
function nearItemR(p,r){for(const it of G.items){if(!it.flying&&Math.hypot(it.x-p.x,it.z-p.z)<r)return it;}return null;}
function hint(key,txt){if(!SET.hints||HINTSEEN[key])return;HINTSEEN[key]=1;G.hint={txt,t:0};}
function updateHints(dt){const g=G,p=g.player;if(g.hint){g.hint.t+=dt;if(g.hint.t>5.5)g.hint=null;}if(!SET.hints||!p.alive||(g.hint&&g.hint.t<3.5))return;
 if(g.time>0.6)hint('move',padMode?'Left stick moves. Right stick aims, RT attacks.':touchMode?(tsLeft()?'Right thumb moves. Left thumb aims - push it further to attack.':'Left thumb moves. Right thumb aims - push it further to attack.'):'WASD moves. Aim with the mouse, click to attack.');
 if(g.enemies.some(e=>e.alive&&e.aiming&&aimWind(e)>0.5))hint('laser','A GLINT ON HIS GUN = he is about to fire. Break his line of sight!');
 if(g.enemies.some(e=>e.alive&&e.down>0))hint('exec','He is down! Attack him again to finish him.');
 if(p.hp<p.maxhp&&Dd().regen)hint('hp','You got hit. Stay out of the fight for a few seconds to heal.');
 if(p.weapon&&!WD[p.weapon.type].melee&&p.weapon.ammo===0&&!p.rl)hint('empty','Out of ammo. Attack again to throw the gun - it knocks people down.');
 if(p.rl)hint('reload',(padMode?'LT':touchMode?'RELOAD':'R')+' while reloading: hit it in the green window for an instant reload. Miss and it jams.');
 if(g.live&&(g.live.guns[0]||g.live.guns[1]||g.live.melee))hint('switch',padMode?'Y switches weapons.':touchMode?'SWITCH swaps weapons.':'Mouse wheel / Tab switches weapons; '+(slot3On()?'1 2 3 pick one.':'1 2 pick a gun.'));
 if(HINTSEEN.switch&&!padMode&&!touchMode&&g.live&&(g.live.melee||G.hand==='melee'))hint('slot3','Melee goes in slot 3: press 3 to draw it.');
 if(g.time>2&&nearItemR(p,2.6))hint('grab',padMode?'Weapon nearby. Walk over it, or press A to pick it up.':touchMode?'Weapon nearby. Walk over it to pick it up, or tap GRAB.':'Weapon nearby. Walk over it, or press E to pick it up.');
 if(g.time>3)for(const d of g.doors)if(Math.hypot(d.hx-p.x,d.hz-p.z)<2){hint('door','Run into a door to swing it - it knocks enemies flat.');break;}
 if(g.time>12)hint('sprint',padMode?'Hold LB to sprint. Footsteps are loud though.':touchMode?'Push your left thumb to the edge to sprint.':'Hold Shift to sprint. Guards will hear you.');
 if(Dd().cones&&g.time>8)hint('cone','Yellow cones show where guards are looking. Stay out of them to sneak up.');
 const al=g.enemies.filter(e=>e.alive).length;if(al>0&&al<=3)hint('few','Last few targets - they are marked on your radar and screen edge.');
 if(g.cleared)hint('car','Floor clear. Follow the pink marker back to the car.');}
function update(dt){const g=G;if(g.climbIn&&state==='play'){climbInTick(dt,g);updateFX(dt);return;}if(g.stageManaged&&(state!=='play'||stageStairs(g)))return;fountainHum(g.def.hub?g:null);if(g.def.hub){updateHub(dt);return;}
 if(g.kc>0){g.kc-=dt;dt*=0.3;}if(g.cpulse>0)g.cpulse=Math.max(0,g.cpulse-dt*4);
 g.T+=dt;
 {const tgt=g.combo>=6?3:g.combo>=4?2:g.combo>=2?1:0;if(tgt>g.lv){g.lv=tgt;g.lvT=2;}else if(g.lv>tgt){g.lvT-=dt;if(g.lvT<=0){g.lv--;g.lvT=1.2;}}}
 if(g.freeze>0){g.freeze-=dt;fogUpdate(g,dt);return;}
 if(g.arrive){updateArrive(dt);updateFX(dt);fogUpdate(g,dt);return;}
 if(g.leave){updateLeave(dt);updateFX(dt);bodyPhysics();updateCamera(dt);fogUpdate(g,dt);return;}
 if(g.cameo){updateCameo(dt);updateFX(dt);updateCamera(dt);fogUpdate(g,dt);return;}
 if(g.mercy){const fe=g.mercy.e;updateMercy(dt);updateFX(dt);bodyPhysics();const k=1-Math.exp(-dt*3);g.cam.x+=(fe.x-g.cam.x)*k;g.cam.z+=(fe.z-g.cam.z)*k;return;}
 if(g.fin){const fe=g.fin.e;updateFin(dt);updateFX(dt);bodyPhysics();for(const e of g.enemies)if(!e.alive)slideBody(e,dt);const k=1-Math.exp(-dt*3);g.cam.x+=(fe.x-g.cam.x)*k;g.cam.z+=(fe.z-g.cam.z)*k;return;}
 if(g.player.alive&&!g.done)g.time+=dt;
 if(g.comboT>0){g.comboT-=dt;if(g.comboT<=0)g.combo=0;}
 if(g.hitT>0)g.hitT-=dt;if(g.np)g.np.t+=dt;
 g.flowT-=dt;if(g.flowT<=0){computeFlow();g.flowT=0.25;}
 updatePlayer(dt);updateHazards(dt);if(g.player.ex){if(g.player.alive)updateExec(g.player,dt);else g.player.ex=null;}for(const e of g.enemies)updateEnemy(e,dt);separate();bodyPhysics();updateDoors(dt);updateBullets(dt);updateNades(dt);updateAct2(dt);updateStash(dt);updateObj(dt);updateStage(dt);storyTick(dt,g);updateItems(dt);updateCash(dt);updateFX(dt);
 if(stageMayFinish(g)&&!g.cleared&&g.enemies.every(e=>!e.alive||e.spared||e.boss&&g.clear&&g.clear.boss==='optional')){if(g.obj&&!g.obj.done){if(!g.objWarn){g.objWarn=1;banner('GUARDS DOWN','Now: '+g.obj.label);}}else{g.cleared=true;if(!g.jet)banner('FLOOR CLEAR',g.def.noCar?(g.def.exit||'Take the elevator down'):'Get back to the car');sfx('clear');startEscape(g);}}
 updateEscape(dt);
 if(stageMayFinish(g)&&g.cleared&&g.player.alive&&!g.done&&!(g.jet&&!g.jet.boom)&&Math.hypot(g.player.x-g.car.x,g.player.z-g.car.z)<1.8){g.done=true;if(g.esc&&!g.esc.late){g.getaway=true;g.score+=ESC_PAY;g.gpts=(g.gpts||0)+ESC_PAY;}startLeave(g);}
 if(!g.player.alive){g.deadT+=dt;if(g.deadT>1&&state==='play')showDead();}
 updateHints(dt);updateCamera(dt);}
function stickVec(s){let dx=(s.x-s.ox)/55,dy=(s.y-s.oy)/55;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}return[dx,dy];}
/* W7a cover (SET.cover beta). COVER toggles hugging the nearest cover face: low cover crouches (pop up to fire),
   high cover and doorway edges lean the eye/muzzle past the corner. p.stance/p.eyeY/p.eye are the queryable stance. */
function playerCover(p,mx,mz,dt){const g=G;let cs=null;
 if(!SET.cover||g.def.hub||g.plan||p.exec>0||p.down>0)p.cover=p.coverNear=null; // W2f: grid cover hugging is unsupported on plan stages
 else{const near=p.cover?null:coverFind(coverGridQ(g),p.x,p.z,p.r,0,0);p.coverNear=near;
  if(pressed.cover){if(p.cover){p.cover=null;sfx('blip');}else{const mv=Math.hypot(mx,mz)>0.2;p.cover=coverFind(coverGridQ(g),p.x,p.z,p.r,mv?mx:Math.sin(p.a),mv?mz:Math.cos(p.a));sfx(p.cover?'pick':'blip');if(!p.cover)popup(p.x,p.z,'NO COVER IN REACH','#ff8a8a');}}
  if(p.cover){cs=coverStep(p.cover,coverGridQ(g),p.x,p.z,mx,mz,Math.sin(p.a),Math.cos(p.a),!!p.atkHeld,dt);if(!cs)p.cover=null;}}
 p.cs=cs;
 const k=1-Math.exp(-dt*12);p.crouchK=(p.crouchK||0)+((cs&&cs.crouch?1:0)-(p.crouchK||0))*k;
 const lx=cs&&cs.lean?(cs.eye.x-p.x)*0.6:0,lz=cs&&cs.lean?(cs.eye.z-p.z)*0.6:0;p.lox=(p.lox||0)+(lx-(p.lox||0))*k;p.loz=(p.loz||0)+(lz-(p.loz||0))*k;
 return cs;}
/* after movement: hold the run ends and publish stance + eye (the lean eye sits past the corner) */
function coverPost(p){const c=p.cover,cs=p.cs;if(c){if(c.ax==='x')p.z=clamp(p.z,c.lo+COVER_END,c.hi-COVER_END);else p.x=clamp(p.x,c.lo+COVER_END,c.hi-COVER_END);}
 p.stance=cs&&cs.crouch?'crouch':'stand';p.eyeY=STANCE[p.stance].eye;p.eye=cs&&cs.lean?cs.eye:{x:p.x,z:p.z,y:p.eyeY};}
function updatePlayer(dt){const g=G,p=g.player,ch=CHARS[selIdx];
 if(!p.alive){slideBody(p,dt);return;}
 if(kitOn(p)&&!p.weapon&&g.hand!==null){g.hand=null;autoDraw(p);}
 let mx=0,mz=0;if(keys.KeyW||keys.ArrowUp)mz-=1;if(keys.KeyS||keys.ArrowDown)mz+=1;if(keys.KeyA||keys.ArrowLeft)mx-=1;if(keys.KeyD||keys.ArrowRight)mx+=1;
 if(sticks.L){const v=stickVec(sticks.L);mx+=v[0];mz+=v[1];}if(padMode&&PAD.on){mx+=PAD.lx;mz+=PAD.ly;}const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml;}if(g.seatP&&ml>0.3)seatUp(g);
 if(p.exec>0){p.exec=Math.max(0,p.exec-dt);mx=mz=0;} // clamp: a leftover negative timer is truthy and used to block every floor change
 if(g.jet&&g.jet.ph==='duel')mx=mz=0; // the cockpit standoff (act4.js): nobody moves
 const cs=playerCover(p,mx,mz,dt);
 const sraw=sticks.L?Math.hypot(sticks.L.x-sticks.L.ox,sticks.L.y-sticks.L.oy):0;const wantS=!cs&&(keys.ShiftLeft||keys.ShiftRight||(padMode&&PAD.on&&(PAD.b[4]||PAD.b[10]))||sraw>68)&&ml>0.3;
 if(p.stam===undefined){p.stam=1;p.stamT=0;}p.sprinting=wantS&&p.stam>0.02&&!p.tired&&!(p.exec>0);
 if(p.sprinting){p.stam-=dt*0.42;p.stamT=0.7;if(p.stam<=0){p.stam=0;p.tired=true;}}else{p.stamT-=dt;if(p.stamT<=0)p.stam=Math.min(1,p.stam+dt*0.32);if(p.tired&&p.stam>0.35)p.tired=false;}
 const sp=ch.speed*((p.weapon&&WD[p.weapon.type].spd)||1)*(p.armSpd||1)*(1+0.06*pk('fleet'))*(g.adren?1.1:1)*(p.sprinting?1.5:1)*(g.pool&&g.pool[Math.floor(p.z)*g.W+Math.floor(p.x)]?0.5:1);
 const k=1-Math.exp(-dt*16);let tvx=mx*sp,tvz=mz*sp;if(cs){const t=cs.t*sp*cs.spd;if(p.cover.ax==='x'){tvx=cs.vn;tvz=t;}else{tvx=t;tvz=cs.vn;}}
 p.vx+=(tvx-p.vx)*k;p.vz+=(tvz-p.vz)*k;moveChar(p,dt,true);coverPost(p);
 let attacking=mouse.down&&!touchMode;
 if(padMode&&PAD.on){const m=Math.hypot(PAD.rx,PAD.ry);PAD.aim=m>0.3;if(PAD.aim)p.a=aimAssist(p,Math.atan2(PAD.rx,PAD.ry),0.32);else if(ml>0.2)p.a=Math.atan2(mx,mz);if(PAD.rt>0.3||PAD.b[5])attacking=true;}
 else if(sticks.R){const v=stickVec(sticks.R),m=Math.hypot(v[0],v[1]);if(m>0.2){let a=Math.atan2(v[0],v[1]);
   let ba=null,bd=tsAssist();for(const e of g.enemies){if(!e.alive||e.sealed)continue;const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d>11)continue;const ea=Math.atan2(dx,dz),df=Math.abs(angDiff(a,ea));if(df<bd&&los(p.x,p.z,e.x,e.z)){bd=df;ba=ea;}}
   if(ba!==null)a=ba;p.a=a;}if(m>0.55)attacking=true;}
 else if(!touchMode&&mouse.active)p.a=Math.atan2(g.aimX-p.x,g.aimZ-p.z);
 else if(touchMode&&ml>0.2)p.a=Math.atan2(mx,mz);
 p.cd-=dt;if(p.atkT>0)p.atkT-=dt;if(p.armorT>0)p.armorT-=dt;p.perkCD-=dt;p.bloom=Math.max(0,p.bloom-dt*0.45);reloadTick(p,dt);if(g.hurtT>0)g.hurtT-=dt;
 {const D=Dd();if(D.regen&&p.hp<p.maxhp&&g.time-p.lastHurt>Math.max(2,D.regen-2*pk('medic'))){p.hp=Math.min(p.maxhp,Math.floor(p.hp+1e-6)+1);p.lastHurt=g.time;popup(p.x,p.z,'+1 HEALTH','#7dff9a');sfx('pick');}}
 /* on bare fists by choice (kit holstered) walking over weapons leaves them; grab still takes one */
 const fistsByChoice=kitOn(p)&&g.hand===null&&!!(g.live.guns[0]||g.live.guns[1]||g.live.melee);
 if(!p.weapon&&!fistsByChoice&&CHARS[selIdx].id!=='consigliere'){for(const it of g.items){if(!it.flying&&!it.price&&(it.age||0)>1&&Math.hypot(it.x-p.x,it.z-p.z)<0.45){g.items.splice(g.items.indexOf(it),1); let ammo=it.ammo;if(it.fresh&&WD[it.type].ammo)ammo=Math.round(ammo*(CHARS[selIdx].id==='don'?1.5:1)*(1+0.25*pk('pockets')));takeWeapon(p,it.type,ammo);sfx('pick');popup(p.x,p.z,WD[it.type].name,'#ffd36b');break;}}}
  else{const L=kitOn(p)?g.live:null,hw=p.weapon&&WD[p.weapon.type],cals=new Set();
   if(L){if(hw&&!hw.melee&&isCal(hw.cal))cals.add(hw.cal);for(const s of L.guns)if(s&&isCal(WD[s.type].cal))cals.add(WD[s.type].cal);}
   /* walking over a gun strips its rounds into the pool when it shares a caliber with any gun in your kit; caliber-less guns (knives) only top up the same type in hand */
   for(const it of g.items){const id=WD[it.type];if(it.flying||(it.age||0)<=1||!(it.ammo>0)||!id||id.melee||Math.hypot(it.x-p.x,it.z-p.z)>=0.45)continue;
    const shared=cals.has(id.cal),same=!shared&&hw&&!hw.melee&&!!hw.ammo&&!isCal(hw.cal)&&it.type===p.weapon.type;if(!shared&&!same)continue;
    const room=shared?stripRoom(L,id.cal):hw.mag-p.weapon.ammo;if(room<=0)continue;
    let ammo=it.ammo;if(it.fresh)ammo=Math.round(ammo*(CHARS[selIdx].id==='don'?1.5:1)*(1+0.25*pk('pockets')));const add=Math.min(ammo,room);
    if(shared)L.pool[id.cal]=(L.pool[id.cal]|0)+add;else p.weapon.ammo+=add;it.ammo=ammo-add;it.fresh=false;
    if(same&&it.ammo<=0)g.items.splice(g.items.indexOf(it),1);if(shared&&hw&&hw.cal===id.cal&&p.weapon.ammo<=0)reloadStart(p);
    sfx('pick');popup(p.x,p.z,'+'+add+' '+(shared?CAL[id.cal].name:'AMMO'),'#ffd36b');break;}}
 if(p.burstQ>0){p.burstT-=dt;if(p.burstT<=0&&p.weapon&&p.weapon.type==='m16'&&p.weapon.ammo>0){fireGun(p,p.weapon,true);p.burstQ--;p.burstT=0.065;p.cd=WD.m16.cd;}else if(!p.weapon||p.weapon.type!=='m16')p.burstQ=0;}
 if(g.jet&&g.jet.ph==='duel'&&typeof duelInput==='function'){duelInput(g,attacking);attacking=false;}
 if(g.def.hub&&g.rangeOn&&p.weapon&&attacking&&p.cd<=0&&!(p.burstQ>0)&&p.weapon.ammo>0)playerAttack(p);/* Nine's range (gunshop.js) */
 if(!g.def.hub){if(attacking&&p.cd<=0&&!(p.exec>0)&&!(p.burstQ>0))playerAttack(p);
 if(pressed.grab)playerGrab(p);if(pressed.perk)playerPerk(p);
 if(kitOn(p)&&!G.fists&&!(p.exec>0)){if(pressed.swap)cycleHand(p);else if(pressed.slot)slotHand(p,pressed.slot);if(pressed.reload)reloadInput(p);}}
 p.atkHeld=attacking;
 for(const e of g.enemies){e.pvis=e.alive&&Math.hypot(e.x-p.x,e.z-p.z)<15&&los(p.eye.x,p.eye.z,e.x,e.z);}
 fogUpdate(g,dt);
 if(ch.id==='don'&&Math.random()<dt*5){const sa=Math.sin(p.a),ca=Math.cos(p.a);g.parts.push({t:'m',x:p.x+ca*0.05+sa*0.24,y:0.87,z:p.z-sa*0.05+ca*0.24,vx:rnd(-0.1,0.1),vy:0,vz:rnd(-0.1,0.1),s:rnd(0.04,0.07),c:[0.75,0.72,0.8],life:1.4});}}
const FORCE={pistol:4.5,silenced:3.5,revolver:7.5,dual:4,smg:3.5,m16:6,shotgun:9.5,double:13,bat:6.5,knife:2.5,machete:4,fists:5.5,exec:1,throw:5,door:6,boss:6};
const massOf=c=>c.boss?2.6:c.body==='fat'?1.6:c.body==='big'?1.3:c.body==='thin'?0.8:1;
function launchBody(c,type,dir){const kb=(FORCE[type]||4)*rnd(0.85,1.15)/massOf(c);c.vx=dir[0]*kb;c.vz=dir[1]*kb;
 c.vy=(type==='shotgun'||type==='double'||type==='revolver')?kb*0.32:kb*0.12;c.y=0.001;c.fall=0;c.spin=rnd(-1,1)*kb*0.35;c.smear=0;}
function slideBody(c,dt){const g=G;
 if(c.fall!==undefined&&c.fall<1)c.fall=Math.min(1,c.fall+dt*(4+Math.hypot(c.vx,c.vz)*0.4));
 if((c.y||0)>0||(c.vy||0)>0){c.vy-=14*dt;c.y=(c.y||0)+c.vy*dt;if(c.y<=0){c.y=0;if(c.vy<-1.5){sfx('thud');addFloorDecal(c.x-Math.sin(c.a)*0.45,c.z-Math.cos(c.a)*0.45,rnd(0.5,0.8),rnd(0,TAU),8,bloodTint());}c.vy=0;}}
 const sp=Math.hypot(c.vx,c.vz);
 if(sp>0.02){const fr=(c.y||0)>0.02?0.4:3.0;c.vx*=Math.exp(-dt*fr);c.vz*=Math.exp(-dt*fr);
  const tx=c.x+c.vx*dt,tz=c.z+c.vz*dt;c.x=tx;c.z=tz;collideGrid(c);const cx=c.x-tx,cz=c.z-tz,cl=Math.hypot(cx,cz);
  if(cl>1e-5){const nx=cx/cl,nz=cz/cl,vn=c.vx*nx+c.vz*nz;if(vn<0){if(-vn>2.2){addWallDecal(c.x-nx*(c.r+0.02),rnd(0.2,0.6),c.z-nz*(c.r+0.02),nx,nz,rnd(0.5,0.9),pick([8,9]),bloodTint());sfx('thud');bloodBurst(c.x,0.3,c.z,[-nx,-nz],10,2);c.spin=(c.spin||0)+rnd(-3,3);shake(0.08);}
   c.vx-=1.5*vn*nx;c.vz-=1.5*vn*nz;c.vx*=0.55;c.vz*=0.55;}}
  if(c.spin){c.a+=c.spin*dt;c.spin*=Math.exp(-dt*3);}
  if((c.y||0)<=0.02&&sp>0.8){c.smear=(c.smear||0)+sp*dt;if(c.smear>0.16){c.smear=0;addFloorDecal(c.x-Math.sin(c.a)*0.45,c.z-Math.cos(c.a)*0.45,rnd(0.45,0.7),Math.atan2(c.vz,c.vx),9,bloodTint().map(v=>v*0.8));}}
  if(sp>5&&!c.player){for(const o of g.enemies){if(o===c||!o.alive||o.down>0||o.boss||o.body==='fat'||o.body==='big')continue;if(Math.hypot(o.x-c.x,o.z-c.z)<o.r+c.r+0.15){knockdown(o,[c.vx/sp,c.vz/sp]);popup(o.x,o.z,'BOWLED!','#ffd36b');c.vx*=0.5;c.vz*=0.5;}}}}
 if(c.fountain>0){c.fountain-=dt;const bx=-Math.sin(c.a),bz=-Math.cos(c.a);if(Math.random()<dt*40)bloodBurst(c.x+bx*0.85,0.15+(c.y||0),c.z+bz*0.85,[bx,bz],2,2.5);}}
function bodyPhysics(){const g=G,bs=g.enemies.filter(e=>!e.alive);if(!g.player.alive)bs.push(g.player);
 for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],b=bs[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),m=(a.r+b.r)*0.9;
  if(d<m&&d>1e-4){const nx=dx/d,nz=dz/d,p=(m-d)/2;a.x-=nx*p;a.z-=nz*p;b.x+=nx*p;b.z+=nz*p;const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(rv<0){const ma=massOf(a),mb=massOf(b),imp=-1.6*rv/(1/ma+1/mb);a.vx-=imp/ma*nx;a.vz-=imp/ma*nz;b.vx+=imp/mb*nx;b.vz+=imp/mb*nz;}}}
 const p=g.player;if(p.alive)for(const b of bs){const dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz);if(d<p.r+b.r*0.8&&d>1e-4){const pv=(p.vx*dx+p.vz*dz)/d;if(pv>0.5){b.vx+=dx/d*pv*0.5/massOf(b);b.vz+=dz/d*pv*0.5/massOf(b);}}}}
function shootCorpse(b){for(const e of G.enemies){if(e.alive||b.hit.includes(e))continue;const tx=e.x-Math.sin(e.a)*0.45,tz=e.z-Math.cos(e.a)*0.45;
 if(Math.min(Math.hypot(e.x-b.x,e.z-b.z),Math.hypot(tx-b.x,tz-b.z))<e.r+0.05){b.hit.push(e);const f=(FORCE[b.type]||4)*0.45/massOf(e);e.vx+=b.dx*f;e.vz+=b.dz*f;e.spin=(e.spin||0)+rnd(-2,2);bloodBurst(tx,0.2,tz,[b.dx,b.dz],8,2.5);addFloorDecal(tx+b.dx*0.4,tz+b.dz*0.4,rnd(0.3,0.5),rnd(0,TAU),10,bloodTint());}}}
/* sliders open for any live actor within DOOR_SLIDE_NEAR of the closed doorway and only close onto a clear opening */
const DOOR_SLIDE_NEAR=1.1,DOOR_SLIDE_SPD=2.2;
function updateSlider(g,d,dt){const ex=d.hx+Math.cos(d.base)*d.len,ez=d.hz+Math.sin(d.base)*d.len,acts=[g.player,...g.enemies].filter(c=>c&&c.alive!==false&&!(c.hp<=0));
 const want=acts.some(c=>segDist(c.x,c.z,d.hx,d.hz,ex,ez)<DOOR_SLIDE_NEAR+c.r)?1:0,old=d.slide;if(want===old)return;
 d.slide=want>old?Math.min(1,old+DOOR_SLIDE_SPD*dt):Math.max(0,old-DOOR_SLIDE_SPD*dt);
 if(want<old){const s=doorStart(d),e=doorEnd(d);if(acts.some(c=>segDist(c.x,c.z,s[0],s[1],e[0],e[1])<c.r+(d.half??0.035)+0.03))d.slide=old;}}
function updateDoors(dt){const g=G;for(const d of g.doors){if(d.kind==='slide'){updateSlider(g,d,dt);continue;}d.th+=d.w*dt;d.w*=Math.exp(-dt*3.5);if(d.th>1.57){d.th=1.57;d.w=-d.w*0.25;}if(d.th<-1.57){d.th=-1.57;d.w=-d.w*0.25;}
 if(Math.abs(d.w)>3&&d.pusher==='p'){const e2=doorEnd(d);for(const e of g.enemies){if(!e.alive||e.down>0)continue;if(segDist(e.x,e.z,d.hx,d.hz,e2[0],e2[1])<e.r+0.1){const a=d.base+d.th,s=Math.sign(d.w);knockdown(e,[-Math.sin(a)*s,Math.cos(a)*s]);rumble(0.5,0.3,100);sfx('door');popup(e.x,e.z,'DOOR SLAM!','#ffd36b');shake(0.25);d.w*=0.4;}}}}}
/* ===== W5b bullets: WORLD.trace + energy (BAL). Old path kept for CP2 comparison: ?ballistics=legacy or localStorage nb86bal='legacy';
   enemy rounds through walls can be switched off for CP2 with ?enemypen=0 or localStorage nb86epen='0' ===== */
const BAL_Q=(k,ls,v)=>{try{return new RegExp('[?&]'+k+'='+v+'\\b').test(location.search)||localStorage.getItem(ls)===v;}catch(e){return false;}};
const BAL_LEGACY=BAL_Q('ballistics','nb86bal','legacy'),BAL_EPEN=!BAL_Q('enemypen','nb86epen','0');
const BPC={};function bProj(t){return BPC[t]||(BPC[t]=BAL.proj(WD[t].cal,WD[t].eMul));}
function wst(g){if(g.plan)return g.wst;if(!g.wst||g.wst.legacy!==g)g.wst=WORLD.fromCells(g);return g.wst;}
/* ===== W12a fog of war. FOG is DOM-free (world-check runs FOG_BEGIN..FOG_END in node). Rooms reveal whole
   (grouped by parent||id) when a ray from the eye reaches one of their targets: portal insets and interior samples.
   Per room state: 0 unseen, 1 seen but out of sight (hard only), 2 live. Street/entry/non-combat rooms start live. ===== */
/* FOG_BEGIN */
const FOG=(()=>{
 const RANGE=24,TICK=0.1,RAYS_ROOM=8,RAYS_TICK=96,HOLD=0.4,RAYS_DYN=16,PORT_T=32,FILL_T=16,PU=[0.5,0.15,0.85],PD=[0,0.8,1.3],PX=[0.6,-0.6,0,0],PZ=[0,0,0.6,-0.6];
 /* Q-A: easy no fog; normal (keep) seen rooms stay live; hard (grey) rooms out of sight go grey and hide dynamics.
    SET.fog: 'auto' follows difficulty, 'on' forces at least keep, 'off' disables. Non-combat stages never fog. */
 function mode(diffFog,setting,combat){if(!combat||setting==='off')return'off';const m=diffFog==='keep'||diffFog==='grey'?diffFog:'off';return setting==='on'&&m==='off'?'keep':m;}
 function pinned(r){return r.combat===false||r.zone==='exterior'||r.zone==='street'||r.kind==='street'||r.kind==='entry'||r.reveal===true;}
 function stride(src,max,out){const k=src.length/2,s=Math.max(1,Math.ceil(k/max));for(let i=0;i<k;i+=s)out.push(src[2*i],src[2*i+1]);}
 function create(W,st,m){
  const n=st.rooms.length,leg=st.policy==='legacy'?st.legacy:null,group=new Int16Array(n),keys=new Map(),pin=new Uint8Array(n),state=new Uint8Array(n);
  const roomOf=leg?(x,z)=>{const ix=Math.floor(x),iz=Math.floor(z);return ix<0||iz<0||ix>=leg.W||iz>=leg.H?-1:st.roomTiles[iz*leg.W+ix];}
   :(x,z)=>{const r=W.roomAt(st,x,z);return r?r.idx:-1;};
  const tg=[],off=new Int32Array(n+1);
  for(const r of st.rooms){
   const key=r.parent||r.id;if(!keys.has(key))keys.set(key,r.idx);group[r.idx]=keys.get(key);
   if(pinned(r))pin[group[r.idx]]=1;
   off[r.idx]=tg.length/2;const port=[],fill=[];
   for(const pi of st.adjacency[r.idx]){const p=st.portals[pi];
    /* inset off the portal into this room; legacy door squares belong to no room, so fall back to a full cell */
    found:for(const d of [p.half+0.25,1])for(const s of [1,-1]){const x=p.mid[0]+p.nx*d*s,z=p.mid[1]+p.nz*d*s;if(roomOf(x,z)===r.idx){port.push(x,z);break found;}}}
   for(const q of r.samples)fill.push(q[0],q[1]);
   if(leg)for(let i=0;i<st.roomTiles.length;i++)if(st.roomTiles[i]===r.idx){const x=i%leg.W,z=(i/leg.W)|0;if(x%3===1&&z%3===1)fill.push(x+0.5,z+0.5);}
   stride(port,PORT_T,tg);stride(fill,FILL_T,tg);
  }
  off[n]=tg.length/2;
  for(let r=0;r<n;r++)if(pin[group[r]])state[group[r]]=2;
  return{W,st,ids:st.rooms.map(r=>r.id),mode:m,n,group,pin,state,roomOf,tx:new Float64Array(tg),off,adj:st.adjacency,portals:st.portals,
   vis:new Uint8Array(n),gvis:new Uint8Array(n),tested:new Uint8Array(n),unk:new Uint8Array(n),gunk:new Uint8Array(n),hold:new Float32Array(n),queue:new Int32Array(n),
   bi:new Int32Array(RAYS_ROOM),bd:new Float64Array(RAYS_ROOM),acc:0,primed:false,ver:0,rays:0,rot:0};
 }
 function setMode(f,m){if(f.mode===m)return;f.mode=m;if(m!=='grey')for(let r=0;r<f.n;r++)if(f.state[r]===1)f.state[r]=2;f.primed=false;f.ver++;}
 /* the stage graph was replaced (WORLD.damage breach): rebuild targets, keep what was seen by room id */
 function refresh(f){const seen=new Map();for(let r=0;r<f.n;r++)seen.set(f.ids[r],f.state[f.group[r]]);const nf=create(f.W,f.st,f.mode);
  for(let r=0;r<nf.n;r++){const v=seen.get(nf.ids[r]),g=nf.group[r];if(v>nf.state[g])nf.state[g]=v;}
  Object.assign(f,nf,{acc:f.acc,primed:f.primed,ver:f.ver+1});}
 /* rays that continue eye->opening (mid, then near each jamb) just past it; catches oblique views. At most 3 per portal. */
 function probePortal(f,o,p,ex,ez,see){const a=p.ends[0],b=p.ends[1];
  for(let u=0;u<3&&f.rays<RAYS_TICK;u++){const s=PU[u],px=a[0]+(b[0]-a[0])*s,pz=a[1]+(b[1]-a[1])*s,dx=px-ex,dz=pz-ez,L=Math.hypot(dx,dz);if(L<1e-6||L>RANGE)continue;
   for(let j=0;j<3;j++){const d=j?PD[j]:p.half+0.3,x=px+dx/L*d,z=pz+dz/L*d;if(f.roomOf(x,z)!==o)continue;f.rays++;if(see(ex,ez,x,z))return true;break;}}
  return false;}
 /* the cap nearest static targets of room o within RANGE; first clear ray wins */
 function probeTargets(f,o,ex,ez,see,cap){const bi=f.bi,bd=f.bd;let k=0;
  for(let t=f.off[o],e=f.off[o+1];t<e;t++){const d=Math.hypot(f.tx[2*t]-ex,f.tx[2*t+1]-ez);if(d>RANGE)continue;
   let j=k<cap?k++:cap;if(j===cap&&d>=bd[cap-1])continue;if(j===cap)j--;
   while(j>0&&bd[j-1]>d){bd[j]=bd[j-1];bi[j]=bi[j-1];j--;}bd[j]=d;bi[j]=t;}
  if(k&&f.rays+k>RAYS_TICK)return -1;
  for(let i=0;i<k;i++){f.rays++;if(see(ex,ez,f.tx[2*bi[i]],f.tx[2*bi[i]+1]))return 1;}
  return 0;}
 /* pts: optional flat [x,z,...] of live dynamic objects (np of them); one confirmed clear ray to any reveals its room,
    so a guard with a firing line is never hidden by a gap in the room graph */
 function tick(f,dt,ex,ez,see,pts,np){
  f.acc+=dt;if(f.primed&&f.acc<TICK)return false;const step=f.primed?f.acc:0;f.acc=0;f.primed=true;f.rays=0;
  if(f.mode==='off')return false;
  if(f.adj!==f.st.adjacency||f.portals!==f.st.portals)refresh(f);
  const n=f.n,vis=f.vis,tried=f.tested,unk=f.unk,q=f.queue;vis.fill(0);tried.fill(0);unk.fill(0);let qh=0,qt=0;
  const er=f.roomOf(ex,ez);
  if(er>=0){vis[er]=1;q[qt++]=er;}
  else for(let i=0;i<4;i++){const r=f.roomOf(ex+PX[i],ez+PZ[i]);if(r>=0&&!vis[r]){vis[r]=1;q[qt++]=r;}}
  for(let pass=0;;pass++){
   /* sight floods through visible rooms: every entrance of a candidate is tried, its static targets once per tick */
   while(qh<qt){const r=q[qh++],adj=f.adj[r];
    for(let k=0;k<adj.length;k++){const p=f.portals[adj[k]],o=p.a===r?p.b:p.a;
     if(o===null||vis[o]||Math.hypot(p.mid[0]-ex,p.mid[1]-ez)>RANGE)continue;
     if(f.rays>=RAYS_TICK){unk[o]=1;continue;}
     let ok=probePortal(f,o,p,ex,ez,see);
     if(!ok&&!tried[o]){tried[o]=1;const t=probeTargets(f,o,ex,ez,see,RAYS_ROOM);if(t<0){unk[o]=1;tried[o]=0;}ok=t===1;}
     if(ok){vis[o]=1;unk[o]=0;q[qt++]=o;}}}
   /* sight-only links the graph lacks (low barriers, legacy glass): a few rays per remaining room, rotating start */
   if(pass)break;const s0=f.rot++%Math.max(1,n);
   for(let i=0;i<n;i++){const o=(s0+i)%n;if(vis[o]||tried[o]||f.pin[f.group[o]])continue;
    const t=probeTargets(f,o,ex,ez,see,RAYS_ROOM>>1);if(t<0)unk[o]=1;else if(t===1){vis[o]=1;q[qt++]=o;}}
   if(qh===qt)break;}
  const gv=f.gvis;gv.fill(0);for(let r=0;r<n;r++)if(vis[r])gv[f.group[r]]=1;
  for(let i=0,used=0;i<np&&used<RAYS_DYN;i++){const x=pts[2*i],z=pts[2*i+1],r=f.roomOf(x,z);
   if(r<0||gv[f.group[r]]||f.state[f.group[r]]===2&&f.mode!=='grey'||Math.hypot(x-ex,z-ez)>RANGE)continue;
   used++;f.rays++;if(see(ex,ez,x,z))gv[f.group[r]]=1;}
  const gu=f.gunk;gu.fill(0);for(let r=0;r<n;r++)if(unk[r])gu[f.group[r]]=1;
  let changed=false;
  for(let r=0;r<n;r++){if(f.group[r]!==r||f.pin[r])continue;
   if(gv[r]){f.hold[r]=0;if(f.state[r]!==2){f.state[r]=2;changed=true;}}
   else if(f.mode==='grey'&&f.state[r]===2&&!gu[r]){f.hold[r]+=step;if(f.hold[r]>=HOLD){f.state[r]=1;changed=true;}}}
  if(changed)f.ver++;return changed;
 }
 function level(f,r){return f.state[f.group[r]];}
 /* hidden: inside an unseen room (or a grey one on hard). A doorway square is hidden only if every adjoining room is. */
 function hidden(f,x,z){
  if(!f||f.mode==='off')return false;const r=f.roomOf(x,z);if(r>=0)return level(f,r)<2;
  let any=false;for(let i=0;i<4;i++){const o=f.roomOf(x+PX[i],z+PZ[i]);if(o>=0){if(level(f,o)===2)return false;any=true;}}return any;
 }
 return Object.freeze({mode,create,setMode,tick,level,hidden,RANGE,TICK,RAYS_ROOM,RAYS_TICK,RAYS_DYN,HOLD});
})();
/* FOG_END */
/* in-game sight for fog: legacy cell walls and live door leaves block, studio glass panes do not */
function fogSee(ax,az,bx,bz){const g=G,dx=bx-ax,dz=bz-az,n=Math.ceil(Math.hypot(dx,dz)/0.15),gs=g.glassSet;
 for(let i=1;i<n;i++){const t=i/n,cx=Math.floor(ax+dx*t),cz=Math.floor(az+dz*t);if(WORLD.cell.rayBlock(g,cx,cz,false)&&!(gs&&gs.has(cz*g.W+cx)))return false;}
 return !WORLD.cell.doorHit(g,ax,az,bx,bz);}
function fogMode(g){return g.def.hub?'off':FOG.mode(Dd().fog,SET.fog,wst(g).combat);}
function fogUpdate(g,dt){const m=fogMode(g);if(m==='off'&&!g.fog)return;const st=wst(g);
 if(!g.fog||g.fog.st!==st)g.fog=FOG.create(WORLD,st,m);else FOG.setMode(g.fog,m);
 const e=g.player.eye||g.player;let np=0;for(const o of g.enemies)if(o.alive){FOG_PTS[2*np]=o.x;FOG_PTS[2*np+1]=o.z;if(++np>=64)break;}
 FOG.tick(g.fog,dt,e.x,e.z,fogSee,FOG_PTS,np);}
const FOG_PTS=new Float64Array(128);
function fogHid(x,z){return !!(G&&G.fog)&&FOG.hidden(G.fog,x,z);}
/* a living enemy the player can see (e.pvis, cell los from p.eye) is never hidden: no shots from the dark */
function fogHidE(e){return !e.pvis&&fogHid(e.x,e.z);}
/* radar mask: unseen room cells blacked out, grey (hard) rooms dimmed; walls stay drawn */
function fogRadar(g){const f=g.fog;if(!f||f.mode==='off'||!f.st.roomTiles)return null;if(g.fogRad&&g.fogRadF===f&&g.fogRadV===f.ver)return g.fogRad;
 const c=g.fogRad||document.createElement('canvas');c.width=g.W*4;c.height=g.H*4;const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);const rt=f.st.roomTiles;
 for(let i=0;i<rt.length;i++){if(rt[i]<0)continue;const s=FOG.level(f,rt[i]);if(s===2)continue;x.fillStyle=s===0?'rgba(10,4,18,.97)':'rgba(10,4,18,.6)';x.fillRect((i%g.W)*4,((i/g.W)|0)*4,4,4);}
 g.fogRad=c;g.fogRadF=f;g.fogRadV=f.ver;return c;}
/* legacy cell -> build: '#' touching out-of-bounds, the void or an outdoor glyph is exterior */
function legBuild(g,r){if(g.plan&&r.build)return r.build;const L=LEGACY_BUILD,m=L.levels[g.def.name]||L.def,out=m.out||L.out;if(r.kind==='door')return m.door;if(r.kind==='prop')return L.prop[g.furn[r.ref]]||'counter_cabinet';
 const i=r.ref;if(g.glassSet&&g.glassSet.has(i))return m.pane;const W=g.W,x=i%W,z=(i/W)|0,ch=(cx,cz)=>(g.rows[cz]||'')[cx]||' ';if(ch(x,z)===' ')return L.void;
 for(const [cx,cz] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]])if(out.includes(ch(cx,cz)))return m.ext;return m.int;}
const BAL_DEFL={glass:5,glass_lam:5,timber:3,ply:3,particle:3,pile:3,steel:3,alu:3,gyp:1.5,insul:1.5,foam:1.5,mattress:1.5};
function balLook(build){const B=WORLD.materials.BUILD[build],M=WORLD.materials.MAT;let face=null,big=null;
 for(const [m,t] of B.layers){if(!M[m].res)continue;if(!face)face=m;if(!big||M[m].res*t>M[big[0]].res*big[1])big=[m,t];}
 const d=face?M[face].debris:0;return {face,hard:!!(face&&M[face].hard),col:[(d>>16&255)/255,(d>>8&255)/255,(d&255)/255],defl:(BAL_DEFL[big&&big[0]]??4)*Math.PI/180};}
function balImpact(x,z,nx,nz,look,kind,exit){if(G&&G.cabs&&!exit)for(const q of G.cabs)if(!q.loud&&Math.hypot(q.x-x,q.z-z)<0.85){q.loud=1;lureNoise(q.x,q.z,9,'ATTRACT MODE!');break;}
 const y=0.74+rnd(-0.08,0.08);
 if(look.face==='steel'||look.face==='alu'){sparks(x+nx*0.05,y,z+nz*0.05);if(!exit&&Math.random()<0.5)sfx('ric',0.5);return;}
 for(let n=0;n<(exit?3:5);n++)G.parts.push({t:'c',x:x+nx*0.05,y,z:z+nz*0.05,vx:nx*rnd(0.5,2)+rnd(-1,1),vy:rnd(0,2),vz:nz*rnd(0.5,2)+rnd(-1,1),s:0.035,c:look.col,life:rnd(0.3,0.6)});
 if(kind==='wall')addWallDecal(x,y,z,nx,nz,exit?0.12:0.09,10,[0.15,0.13,0.13]);if(!exit&&Math.random()<0.3)sfx('thud');}
const BAL_BUF=[];
/* crossings ahead: same-construction records that abut (seams, corners, runs along a wall) merge into one; the trace is extended until the last one ends */
function balCrossings(g,b,rem){const st=wst(g);let S=rem+1.5;
 for(;;){WORLD.trace(st,b.x,b.z,b.x+b.dx*S,b.z+b.dz*S,b.y,BAL_BUF);const ev=[];let grp=null;
  for(const r of BAL_BUF){const build=legBuild(g,r),one=r.kind==='door'||WORLD.materials.BUILD[build].pane,key=r.kind+':'+build+(one?':'+(r.kind==='door'?g.doors.indexOf(r.door):r.ref):''),d0=r.t0*S,d1=r.t1*S;
   if(grp&&grp.key===key&&d0<=grp.d1+0.02){grp.d1=Math.max(grp.d1,d1);continue;}grp={t:'w',key,build,r,d:d0,d1};ev.push(grp);}
  if(grp&&grp.d<=rem&&grp.d1>=S-0.01&&S<rem+40){S+=8;continue;}return ev;}}
/* one straight leg: returns distance still to travel after a direction change (deflect/ricochet), else 0 */
/* W8 shot evidence: player rounds alarm witnesses at impacts, exits, near misses and ally hits, even suppressed */
const shotEv=(b,x,z,k,s)=>{if(b.own==='p'&&typeof AI!=='undefined'&&AI.shot)AI.shot(x,z,b.dx,b.dz,k,s);};
/* a round that meets a hinged leaf swings it; shotgun pellets push less */
const doorShot=(d,b)=>{if(!d||d.kind==='slide'||!Number.isFinite(d.th))return;const a=d.base+d.th;d.w+=(-b.dx*Math.sin(a)+b.dz*Math.cos(a))*((WD[b.type]||{}).pel>1?1.6:2.4);d.pusher='b';};
function bulletLeg(b,rem){const g=G,p=g.player,ax=b.x,az=b.z,ev=balCrossings(g,b,rem);
 const hitR=(x,z,rr)=>{const t=(x-ax)*b.dx+(z-az)*b.dz,px=ax+b.dx*t-x,pz=az+b.dz*t-z,q=rr*rr-px*px-pz*pz;if(q<0)return null;const d=Math.max(0,t-Math.sqrt(q));return d<=rem&&t+Math.sqrt(q)>=0?d:null;};
 if(b.own==='p'){for(const e of g.enemies){if(!e.alive||b.hit.includes(e))continue;const d=hitR(e.x,e.z,e.r+0.07);if(d!==null)ev.push({t:'e',e,d});}}
 else if(p.alive){let d=null;for(const h of typeof playerHitPoints==='function'?playerHitPoints(p):[p]){const dh=hitR(h.x,h.z,h.r+0.04);if(dh!==null&&(d===null||dh<d))d=dh;}if(d!==null)ev.push({t:'p',d});}
 {const jw=typeof jetWallAt==='function'?jetWallAt(g,ax,az,b.dx,b.dz,rem):null;if(jw!==null)ev.push({t:'jw',d:jw});}
 ev.sort((a,c)=>a.d-c.d);
 const moveTo=d=>{if(b.own==='p'&&typeof AI!=='undefined'&&AI.whiz)AI.whiz(b,ax,az,d);if(b.own==='p')for(let s=0.2;s<d;s+=0.2){b.x=ax+b.dx*s;b.z=az+b.dz*s;shootCorpse(b);}b.x=ax+b.dx*d;b.z=az+b.dz*d;if(b.own==='p')shootCorpse(b);};
 // low cover is fired over when the shooter or the standing target hugs it (W7 stance); crouched targets behind it are covered
 const near=(x,z,v)=>Math.min(Math.hypot(x-ax-b.dx*v.d,z-az-b.dz*v.d),Math.hypot(x-ax-b.dx*v.d1,z-az-b.dz*v.d1))<1.2,
  onLine=(x,z,rr)=>{const t=(x-ax)*b.dx+(z-az)*b.dz;return t>=0&&Math.hypot(ax+b.dx*t-x,az+b.dz*t-z)<rr;},
  hugs=v=>near(b.sx,b.sz,v)&&b.st!=='crouch'||(b.own==='p'?g.enemies.some(e=>e.alive&&e.stance!=='crouch'&&!b.hit.includes(e)&&onLine(e.x,e.z,e.r+0.07)&&near(e.x,e.z,v)):p.alive&&p.stance!=='crouch'&&onLine(p.x,p.z,p.r+0.04)&&near(p.x,p.z,v));
 // after a crossing, overlapping constructions (an open leaf over a wall corner) are crossed before leaving
 let ex=null;const leave=()=>{moveTo(ex.d1+0.01);if(!ex.B.pane)balImpact(b.x,b.z,-ex.nx,-ex.nz,ex.look,ex.r.kind,true);shotEv(b,b.x,b.z,'exit');
  const a=rnd(-ex.look.defl,ex.look.defl),c=Math.cos(a),s=Math.sin(a),dx=b.dx*c-b.dz*s;b.dz=b.dx*s+b.dz*c;b.dx=dx;return Math.max(0,rem-ex.d1-0.01);};
 for(const v of ev){if(ex&&v.d>=ex.d1)return leave();if(v.d>rem&&!ex)break;
  if(v.t==='e'&&v.e.kind==='shield'&&shieldBlocks(v.e,b)){moveTo(v.d);sparks(b.x,0.9,b.z);sfx('ric',0.5);b.hit.push(v.e);AI.hurt(v.e,[b.dx,b.dz]);if(v.e.state!=='chase'){v.e.state='chase';v.e.react=0.4;v.e.seeT=0;}if(!G.shTip){G.shTip=1;popup(v.e.x,v.e.z,'BLOCKED! FLANK HIM','#ffd36b');}b.life=0;return 0;}
  if(v.t==='e'){hitEnemy(v.e,b.type,[b.dx,b.dz],BAL.damage(b.p,b.e));b.hit.push(v.e);shotEv(b,v.e.x,v.e.z,'ally',v.e);b.e-=BAL.BODY_J;if(b.e<BAL.EMIN){moveTo(v.d);b.life=0;return 0;}continue;}
  if(v.t==='jw'){moveTo(v.d);jetWallHit(b);return 0;}
  if(v.t==='p'){moveTo(v.d);hurtPlayer([b.dx,b.dz],b.type,BAL.damage(b.p,b.e),{p:b.p,e:b.e});b.life=0;return 0;}
  const r=v.r;if(r.kind==='prop'&&!(g.plan?(g.plan.propH.get(r.ref)??0)>=1.2:TALL_FURN[g.furn[r.ref]])&&hugs(v))continue;
  const look=balLook(v.build),B=WORLD.materials.BUILD[v.build];let nx=r.nx,nz=r.nz;if(nx*b.dx+nz*b.dz>0){nx=-nx;nz=-nz;}
  moveTo(v.d);
  // hinged doors and gate leaves stop rounds: splinters, a swing, and the bullet ends at the leaf (glazed and sliding doors keep their material rules)
  if(r.kind==='door'&&r.door&&r.door.kind!=='slide'&&!B.pane){doorShot(r.door,b);balImpact(b.x,b.z,nx,nz,look,'door',false);shotEv(b,b.x,b.z,'impact');b.life=0;return 0;}
  if(look.hard&&r.cos<0.26&&!B.pane){shotEv(b,b.x,b.z,'impact');const k=2*(b.dx*nx+b.dz*nz);b.dx-=k*nx;b.dz-=k*nz;b.e*=0.5;b.x+=nx*0.02;b.z+=nz*0.02;sparks(b.x,0.74,b.z);if(Math.random()<0.5)sfx('ric',0.4);
   if(b.e<BAL.EMIN)b.life=0;return Math.max(0,rem-v.d);}
  if(B.pane&&r.kind==='wall'&&!g.plan)hitGlass(r.ref%g.W,(r.ref/g.W)|0);else balImpact(b.x,b.z,nx,nz,look,r.kind,false);shotEv(b,b.x,b.z,'impact');
  if(b.own==='e'&&!BAL_EPEN&&!B.pane){b.life=0;return 0;}
  // legacy cells are 1 m: path through merged cells sets the obliquity (a run along a wall costs its length); doors keep the face angle
  const cos=r.kind==='door'||g.plan?r.cos:1/Math.max(1,v.d1-v.d),alt=!!(B.alt&&hsh(Math.floor(r.x*4),Math.floor(r.z*4),53)<B.alt.p);
  const out=BAL.cross(WORLD.materials,b.p,v.build,b.e,b.tum,cos,alt);
  if(out.e===null){b.life=0;return 0;}
  b.e=out.e;if(out.tum)b.tum=BAL.TUMBLE;
  if(!ex||v.d1>ex.d1)ex={d1:v.d1,B,nx,nz,look,r};}
 if(ex)return leave();
 moveTo(rem);return 0;}
function updateBulletsW5(dt){const g=G;
 for(const b of g.bullets){if(!b.p){b.life=0;continue;}let rem=b.sp*dt;for(let i=0;i<8&&rem>1e-4&&b.life>0;i++)rem=bulletLeg(b,rem);
  if(b.x<0||b.z<0||b.x>=g.W||b.z>=g.H)b.life=0;b.life-=dt;}
 g.bullets=g.bullets.filter(b=>b.life>0);}
/* legacy grid stepping (CP2 comparison); dispatches to W5 unless BAL_LEGACY. The typeof guard keeps world-check's bare-vm slice on this path. */
function updateBullets(dt){if(typeof BAL_LEGACY!=='undefined'&&(!BAL_LEGACY||G&&G.plan))return updateBulletsW5(dt);const g=G;for(const b of g.bullets){const dist=b.sp*dt,steps=Math.ceil(dist/0.2),st=dist/steps;
 for(let s=0;s<steps&&b.life>0;s++){const nx=b.x+b.dx*st,nz=b.z+b.dz*st;const ncx=Math.floor(nx),ncz=Math.floor(nz);
  const door=WORLD.cell.doorHit(g,b.x,b.z,nx,nz);
  if(typeof jetWallAt==='function'){const jw=jetWallAt(g,b.x,b.z,b.dx,b.dz,st);if(jw!==null){b.x+=b.dx*jw;b.z+=b.dz*jw;jetWallHit(b);break;}}
  if(door){if(typeof doorShot==='function')doorShot(door.door,b);sparks(door.x+door.nx*0.05,0.74,door.z+door.nz*0.05,[0.7,0.5,0.3]);sfx('thud');b.life=0;break;}
  if(G.glassSet&&b.own==='p'&&hitGlass(ncx,ncz)){b.x=nx;b.z=nz;continue;}
  if(WORLD.cell.rayBlock(g,ncx,ncz,true)){const wall=WORLD.cell.rayBlock(g,ncx,ncz,false);const ocx=Math.floor(b.x),ocz=Math.floor(b.z);let wx,wz,nrx=0,nrz=0;
   if(ncx!==ocx){wx=ncx>ocx?ncx:ocx;nrx=ncx>ocx?-1:1;wz=b.z+(wx-b.x)/b.dx*b.dz;}else{wz=ncz>ocz?ncz:ocz;nrz=ncz>ocz?-1:1;wx=b.x+(wz-b.z)/b.dz*b.dx;}
   if(wall){sparks(wx+nrx*0.05,0.74,wz+nrz*0.05);addWallDecal(wx,0.74+rnd(-0.08,0.08),wz,nrx,nrz,0.09,10,[0.15,0.13,0.13]);}else{sparks(wx+nrx*0.05,0.9,wz+nrz*0.05,[0.7,0.5,0.3]);if(Math.random()<0.3)sfx('thud');}
   b.life=0;break;}
  b.x=nx;b.z=nz;
  if(b.own==='p'){for(const e of g.enemies){if(!e.alive||b.hit.includes(e))continue;if(Math.hypot(e.x-b.x,e.z-b.z)<e.r+0.07){b.hit.push(e);hitEnemy(e,b.type,[b.dx,b.dz],1);b.pierce--;if(b.pierce<=0){b.life=0;break;}}}if(b.life>0)shootCorpse(b);}
  else{const p=g.player;if(p.alive&&(typeof playerHitPoints==='function'?playerHitPoints(p):[p]).some(h=>Math.hypot(h.x-b.x,h.z-b.z)<h.r+0.04)){hurtPlayer([b.dx,b.dz],b.type);b.life=0;break;}}}
 b.life-=dt;}
 g.bullets=g.bullets.filter(b=>b.life>0);}
function updateItems(dt){const g=G;for(const it of g.items){it.age=(it.age||0)+dt;
 if(it.flying){it.flyT+=dt;it.rot+=dt*22;const st=4;for(let s=0;s<st&&it.flying;s++){const nx=it.x+it.vx*dt/st,nz=it.z+it.vz*dt/st;if(blockedAt(it.x,it.z,nx,nz)){it.flying=false;it.vx*=-0.3;it.vz*=-0.3;sfx('click');if(it.lure){it.lure=0;lureNoise(it.x,it.z,7,'CLATTER!');}break;}it.x=nx;it.z=nz;
  for(const e of g.enemies){if(e.alive&&!(e.down>0)&&Math.hypot(e.x-it.x,e.z-it.z)<e.r+0.18){const l=Math.hypot(it.vx,it.vz)||1,dir=[it.vx/l,it.vz/l];if(it.type==='knife'||BT(it.type)==='machete')hitEnemy(e,'throw',dir,2);else if(e.body==='fat'||e.body==='big'||e.boss){stagger(e,dir);if(e.boss)hitEnemy(e,'throw',dir,1);}else{knockdown(e,dir);popup(e.x,e.z,'DOWN!','#ffd36b');}it.lure=0;it.flying=false;it.vx*=-0.2;it.vz*=-0.2;break;}}}
  if(it.flyT>0.7){if(it.flying&&it.lure){it.lure=0;lureNoise(it.x,it.z,7,'CLATTER!');}it.flying=false;}}
 else if(Math.abs(it.vx)+Math.abs(it.vz)>0.01){const nx=it.x+it.vx*dt,nz=it.z+it.vz*dt;if(blockedAt(it.x,it.z,nx,nz)){it.vx=it.vz=0;}else{it.x=nx;it.z=nz;}it.vx*=Math.exp(-dt*6);it.vz*=Math.exp(-dt*6);it.rot+=(Math.abs(it.vx)+Math.abs(it.vz))*dt*3;}}}
function updateCash(dt){const g=G;for(const c of g.cash){c.t+=dt;
 if(!c.landed){const k=Math.min(c.t/0.4,1);c.x=lerp(c.sx,c.tx,k);c.z=lerp(c.sz,c.tz,k);c.y=0.6+Math.sin(k*Math.PI)*1.2;
  if(k>=1){c.landed=true;c.y=0.06;sfx('cash');for(let i=0;i<18;i++)g.parts.push({t:'c',x:c.x,y:rnd(0.3,0.9),z:c.z,vx:rnd(-1.2,1.2),vy:rnd(0.5,2),vz:rnd(-1.2,1.2),s:0.07,c:[0.35,0.8,0.4],life:rnd(2,4)});
   for(const e of g.enemies){if(!e.alive||e.down>0||e.state==='chase')continue;if(Math.hypot(e.x-c.x,e.z-c.z)<9&&los(e.x,e.z,c.x,c.z)&&pathClear(g,e.x,e.z,c.x,c.z)){e.state='distract';e.cashT=c;popup(e.x,e.z,'$$$?','#7dff9a');}}}}
 else c.life-=dt;}
 g.cash=g.cash.filter(c=>c.life>0);}
function updateFX(dt){const g=G;
 for(let i=g.parts.length-1;i>=0;i--){const p=g.parts[i];p.life-=dt;
  if(p.t==='m'){p.y+=0.45*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.s*=Math.exp(-dt*0.9);}
  else if(p.t==='c'){const fy=p.fy||0.02;if(p.y>fy+0.01){p.vy=Math.max(p.vy-3*dt,-0.7);if(p.bill){p.vx*=Math.exp(-dt*1.6);p.vz*=Math.exp(-dt*1.6);p.ph+=p.sp*dt;}p.x+=(p.vx+Math.sin(p.life*9)*0.4)*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;}else p.y=fy;}
  else{const ox=p.x,oz=p.z;p.vy-=(p.t==='b'?16:6)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
   const cx=Math.floor(p.x),cz=Math.floor(p.z);
   if(isSolid(cx,cz)){if(p.t==='b'&&p.y>0.05&&Math.random()<0.5){const ocx=Math.floor(ox),ocz=Math.floor(oz);if(cx!==ocx)addWallDecal(cx>ocx?cx:ocx,p.y,p.z,cx>ocx?-1:1,0,rnd(0.08,0.22),10,bloodTint());else addWallDecal(p.x,p.y,cz>ocz?cz:ocz,0,cz>ocz?-1:1,rnd(0.08,0.22),10,bloodTint());}p.life=0;}
   else if(p.y<=0.01){if(p.t==='b'&&Math.random()<0.5)addFloorDecal(p.x,p.z,rnd(0.08,0.3),rnd(0,TAU),10,bloodTint());p.life=0;}}
  if(p.life<=0){g.parts[i]=g.parts[g.parts.length-1];g.parts.pop();}}
 for(const q of g.gibs){if(q.rest)continue;const ox=q.x,oz=q.z;q.vy-=16*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.rx+=q.wx*dt;q.ry+=q.wy*dt;
  if(isSolid(Math.floor(q.x),Math.floor(q.z))){q.x=ox;q.z=oz;q.vx*=-0.4;q.vz*=-0.4;}
  const h=q.sy/2;if(q.y<h){q.y=h;if(Math.abs(q.vy)>1.5&&!q.head&&q.c[1]<0.3)addFloorDecal(q.x,q.z,rnd(0.15,0.35),rnd(0,TAU),10,bloodTint());if(q.head&&q.sx>0.1&&Math.abs(q.vy)>1)addFloorDecal(q.x,q.z,rnd(0.3,0.5),rnd(0,TAU),8,bloodTint());
   q.vy*=-0.35;q.vx*=0.6;q.vz*=0.6;q.wx*=0.6;q.wy*=0.6;if(Math.abs(q.vy)<0.4&&Math.hypot(q.vx,q.vz)<0.2){q.rest=true;q.rx=Math.round(q.rx/(Math.PI/2))*Math.PI/2;}}}
 updateDrips(dt);for(const pl of g.pools){if(pl.s<pl.max&&Math.hypot(pl.c.vx,pl.c.vz)<0.4)pl.s+=dt*0.35;}
 for(const f of g.flashes)f.t-=dt;g.flashes=g.flashes.filter(f=>f.t>0);
 for(const p of g.popups)p.t+=dt;g.popups=g.popups.filter(p=>p.t<(g.def.hub?2.2:1.3));
 g.shake*=Math.exp(-dt*8);g.flash=Math.max(0,g.flash-dt*1.5);g.cam.kx*=Math.exp(-dt*12);g.cam.kz*=Math.exp(-dt*12);}
function updateCamera(dt){const g=G,p=g.player;let lx=0,lz=0;
 if(g.def.hub==='drive'||g.def.hub==='cruise'){const c=g.pcar,tx=c.x+Math.sin(c.h)*c.v*0.28,tz=c.z+Math.cos(c.h)*c.v*0.28,k=1-Math.exp(-dt*4);g.cam.x+=(tx-g.cam.x)*k;g.cam.z+=(tz-g.cam.z)*k;return;}
 if(padMode){if(PAD.aim){lx=Math.sin(p.a)*2.6;lz=Math.cos(p.a)*2.6;}}
 else if(touchMode){if(sticks.R){lx=Math.sin(p.a)*2.4;lz=Math.cos(p.a)*2.4;}}
 else if(mouse.active){const f=keys.KeyF?0.6:0.3;lx=clamp((g.aimX-p.x)*f,-4,4);lz=clamp((g.aimZ-p.z)*f,-3.5,3.5);}
 const k=1-Math.exp(-dt*6);g.cam.x+=(p.x+lx-g.cam.x)*k;g.cam.z+=(p.z+lz-g.cam.z)*k;}

