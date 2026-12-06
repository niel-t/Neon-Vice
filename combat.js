'use strict';
/* Split out of index.html's inline script (C10): combat: shooting, melee, hits, slots, reloads, gore and executions.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
if(!gl)throw new Error('no webgl');/* no WebGL: stop here too, so the page shows the one clear error instead of a chain of missing names */
/* ================= COMBAT ================= */
function dropWeapon(c,dir,fresh){if(!c.weapon)return;G.items.push({x:c.x,z:c.z,type:c.weapon.type,ammo:c.player?c.weapon.ammo:(WD[c.weapon.type].ammo||0),vx:dir[0]*3+rnd(-1,1),vz:dir[1]*3+rnd(-1,1),rot:rnd(0,TAU),flying:false,fresh:fresh!==false,flyT:0});c.weapon=null;}
function addKillScore(e,type){const g=G;g.firstKill=1;if(g.arena)g.arena.cash+=150+25*g.arena.wave;mastKill(type);repScare(e);g.combo++;g.cpulse=1;g.comboT=g.comboMax=3.5+0.75*pk('adren');g.maxCombo=Math.max(g.maxCombo,g.combo);let pts=(KILLPTS[type]||300)*Math.min(g.combo,8);g.gpts=(g.gpts||0)+pts;if(CHARS[selIdx].id==='money')pts=Math.round(pts*1.25);pts=Math.round(pts*Dd().mult*(1+0.15*pk('shark')));g.score+=pts;
 popup(e.x,e.z,'+$'+fmt(pts)+(g.combo>1?'  x'+g.combo:''),g.combo>2?'#ff5fb8':'#7dff9a');
 g.multi=g.T-(g.lastKT===undefined?-9:g.lastKT)<0.8?(g.multi||1)+1:1;let sb=0,lbl='';if(g.multi>=2){sb+=250*g.multi;lbl=['','','DOUBLE KILL','TRIPLE KILL'][g.multi]||'MASSACRE';g.multis=(g.multis||0)+1;}
 if(g.combo>1&&g.lastKType&&type!==g.lastKType&&type!=='exec'){sb+=200;lbl=lbl?lbl+' · SWITCH-UP':'SWITCH-UP';g.switches=(g.switches||0)+1;}g.lastKT=g.T;if(type!=='exec')g.lastKType=type;
 if(sb){sb=Math.round(sb*Dd().mult);g.score+=sb;g.styleB=(g.styleB||0)+sb;popup(e.x,e.z-0.45,lbl+' +$'+fmt(sb),'#2de2e6');}}
const GUNS=['dual','pistol','silenced','revolver','smg','m16','shotgun','double','goldak','golddeagle'];
function killEnemy(e,type,dir){type=BT(type);if(!e.alive)return;const g=G;if(e.sealed&&!(g.jet&&g.jet.boom))return;
 if(e.boss&&isKade(g)&&g.sid==='pent'&&!g.kadeFell&&Math.min(e.x,e.z,g.W-e.x,g.H-e.z)<4.2){g.kadeFell=true;const S=SLAMS.edge;g.score+=S.pay;g.gpts=(g.gpts||0)+S.pay;g.slams=(g.slams||0)+1;(g.slamK||(g.slamK={})).edge=1;popup(e.x,e.z,S.n+' +$'+fmt(S.pay),S.c);shake(0.6);setTimeout(()=>{if(G===g){e.sunk=true;banner('KADE GOES OVER THE EDGE','Forty floors is a long way down.');}},650);}if((e.lex||e.vale||e.cardinal)&&!e.mercyAsked&&!g.fin&&!g.mercy){e.mercyAsked=true;e.hp=1;e.vx=e.vz=0;e.down=9999;e.wind=0;g.mercy={e,dir,type,t:0,bt:0};return;}
 e.alive=false;act4Kill(e,type);act5Kill(e,type);if((e.lex||e.vale||e.cardinal)&&!g.fin)g.fin=e.mercyAsked?{t:0,e,dir,ph:'fin',step:0,line:{who:'',txt:'',t:0},lineT:0}:{t:0,e,dir,ph:'fin',step:-1,line:null};e.down=0;e.wind=0;dropWeapon(e,dir,true);
 const sh=type==='shotgun'||type==='double';e.a=Math.atan2(-dir[0],-dir[1]);launchBody(e,type,dir);
 const n=(GORE()?1.6:1)*(sh?75:type==='exec'?90:['bat','knife','machete'].includes(type)?45:40);bloodBurst(e.x,0.65,e.z,dir,n,sh?7:4.5);
 addFloorDecal(e.x+dir[0]*0.3,e.z+dir[1]*0.3,rnd(0.9,1.3),rnd(0,TAU),8,bloodTint());
 addFloorDecal(e.x+dir[0]*1.0,e.z+dir[1]*1.0,rnd(1.2,1.8),Math.atan2(dir[1],dir[0]),9,bloodTint());
 if(GUNS.includes(type)){wallSplat(e.x,e.z,dir,sh?3:1);for(let i=0;i<(sh?4:1+(Math.random()*2|0));i++)e.wounds.push([rnd(-0.14,0.14),rnd(0.48,0.74)]);g.hits++;}
 if(type==='knife'||type==='machete'){e.wounds.push([rnd(-0.08,0.08),0.62]);e.wounds.push([rnd(-0.1,0.1),0.55]);}
 const pd=Math.hypot(g.player.x-e.x,g.player.z-e.z);
 if((sh&&pd<(GORE()?5:4))||(type==='revolver'&&Math.random()<(GORE()?0.5:0.3))||(type==='machete'&&Math.random()<0.5)||(type==='bat'&&Math.random()<0.25))headPop(e,dir);if(type!=='exec')dismember(e,type,dir);
 AI.witness(e);
 addPool(e,type==='exec'||sh);rumble(0.35,0.6,90);sfx('splat');g.freeze=0.045;shake(sh?0.4:0.25);g.kills++;g.kb[type]=(g.kb[type]||0)+1;g.hitT=0.18;addKillScore(e,type);
 if(!g.enemies.some(q=>q.alive)&&!g.cleared){g.kc=1.5;popup(e.x,e.z-0.5,'LAST ONE','#ff3fa4');shake(0.5);}
 if(e.boss){g.freeze=0.35;headPop(e,dir);bloodBurst(e.x,0.8,e.z,dir,120,6);wallSplat(e.x,e.z,dir,4);const bon=Math.round(5000*Dd().mult);g.score+=bon;popup(e.x,e.z-0.6,(bossDef()&&bossDef().dead||'THE SHARK IS DEAD')+'  +$'+fmt(bon),'#ff3fa4');shake(0.8);rumble(1,1,600);sfx('boss');}}
function stagger(e,dir){if(e.sealed)return;e.vx+=dir[0]*3;e.vz+=dir[1]*3;e.hitT=0.12;e.wind=0;e.cd=Math.max(e.cd,0.5);AI.hurt(e,dir);sfx('punch');if(!e.boss)popup(e.x,e.z,archLabel(e)+' SHRUGS IT OFF','#ffd36b');if(e.state!=='chase'){e.state='chase';e.react=0.4;e.seeT=0;}}
function hitEnemy(e,type,dir,dmg){type=BT(type);if(!e.alive||e.sealed)return;if(e.boss)G.bossSeen=true;if(!BAL.dead(e.hp||1,dmg)){e.hp=(e.hp||1)-dmg;e.hitT=0.12;bloodBurst(e.x,0.7,e.z,dir,e.boss?14:10,3);addFloorDecal(e.x+dir[0]*0.4,e.z+dir[1]*0.4,rnd(0.3,0.6),rnd(0,TAU),10,bloodTint());
 const kb=e.boss?0.8:2.5;e.vx+=dir[0]*kb;e.vz+=dir[1]*kb;if(GUNS.includes(type)){e.wounds.push([rnd(-0.14,0.14),rnd(0.48,0.74)]);G.hits++;}sfx('punch');rumble(0.2,0.4,60);G.hitT=0.12;
 if(!e.boss&&!e.toughShown){e.toughShown=true;popup(e.x,e.z,archLabel(e)+'!','#ffd36b');}AI.hurt(e,dir);if(e.state!=='chase'){e.state='chase';e.react=0.3;e.seeT=0;}return;}killEnemy(e,type,dir);}
/* SLAMS: a guard knocked down into something dangerous dies there. Looks up to 1.8 cells along the push for an air hockey table (near him),
   open water (Marina piers, the yacht's rail), the shark tank's glass floor on the Royal Flush, or a patch of broken glass. Bosses only stagger. */
const SLAMS={hockey:{n:'AIR HOCKEY SLAM!',pay:500,c:'#2de2e6'},water:{n:'MAN OVERBOARD!',pay:500,c:'#2de2e6',sink:1},shark:{n:'FED TO THE SHARK!',pay:750,c:'#ff5fb8',sink:1},glass:{n:'FACE FULL OF GLASS!',pay:300,c:'#ffd36b'},edge:{n:'OFF THE EDGE!',pay:2000,c:'#ff5fb8',sink:1}};
function slamSpot(e,dir){const g=G,W=g.W;if(e.boss||g.def.hub)return null;
 if(g.hockey&&g.hockey.some(h=>Math.hypot(h.x-e.x,h.z-e.z)<1.5))return {k:'hockey',x:e.x,z:e.z};
 const tank=/ROYAL FLUSH/.test(g.def.name||'');
 for(const st of [0,0.6,1.2,1.8]){const fx=e.x+dir[0]*st,fz=e.z+dir[1]*st,x=Math.floor(fx),z=Math.floor(fz);if(x<0||z<0||x>=W||z>=g.H)break;const i=z*W+x;
  if(g.solid[i]){if(g.wallT[i]===39&&g.wh[i]<0.1)return {k:'water',x:x+0.5,z:z+0.5};if(st>0)break;continue;}
  if(tank&&g.floorT[i]===39)return {k:'shark',x:fx,z:fz};
  if(g.glass&&g.glass[i])return {k:'glass',x:fx,z:fz};}
 return null;}
function doSlam(e,dir,sl){const g=G,S=SLAMS[sl.k];if(pk('slammer')&&g.player){const p=g.player,w=p.weapon,wd=w&&WD[w.type];if(wd&&!wd.melee&&wd.mag&&w.ammo<wd.mag){w.ammo=wd.mag;popup(p.x,p.z-0.6,'MAG FULL','#7dff9a');}}g.score+=S.pay;g.gpts=(g.gpts||0)+S.pay;g.slams=(g.slams||0)+1;(g.slamK||(g.slamK={}))[sl.k]=(g.slamK[sl.k]||0)+1;
 popup(e.x,e.z,S.n+' +$'+fmt(S.pay),S.c);sfx('thud');shake(sl.k==='glass'?0.25:0.45);e.x=sl.x;e.z=sl.z;killEnemy(e,'door',dir);
 if(S.sink){e.sunk=true;const red=sl.k==='shark';for(let k=0;k<22;k++)g.parts.push({t:'c',x:sl.x,y:0.1,z:sl.z,vx:rnd(-2,2),vy:rnd(1,3.5),vz:rnd(-2,2),s:0.07,c:red&&k%2?[0.8,0.05,0.1]:[0.75,0.95,1],life:0.9});if(red)sfx('boss');}
 else if(sl.k==='glass')sfx('ric');}
/* ENEMY KINDS: from the Marina on, a few guards on each floor are turned into something that asks for a different play. Chosen by a seeded
   pick so a floor always has the same ones (never the silenced-pistol guard, who carries keys). dog: fast biter that hears further and dies to any knock. nade: lobs grenades at where he last
   saw you (red ring = where it lands). shield: big, slow to turn, pistol/Uzi/buckshot spark off the front; flank him, slam him or bring a rifle.
   spot: stands still with a rifle and a visible laser; it takes him a second to lock on, then he rarely misses. Behaviour lives in ai.js. */
const EKINDS={3:{dog:2},4:{dog:1,nade:1},5:{shield:1,dog:1},6:{nade:1,shield:1},7:{nade:1,dog:1,shield:1},8:{spot:1,dog:2,nade:1},9:{shield:2,spot:1},10:{dog:1,shield:1,spot:1,nade:1},11:{shield:1,spot:1,dog:1,nade:1},12:{spot:1,shield:1,nade:1,dog:1},13:{dog:2,shield:1,nade:1,spot:1},14:{dog:1,shield:2,spot:1,nade:1},15:{nade:2,shield:1,spot:1,dog:1},16:{shield:2,nade:1,spot:1,dog:1}};
const KIND_INTRO={dog:'GUARD DOG!',nade:'GRENADIER! WATCH THE RED RING',shield:'RIOT SHIELD! GET BEHIND HIM',spot:'SPOTTER! BREAK HIS BEAM BEFORE IT LOCKS'};
function setKind(e,k){e.kind=k;
 if(k==='dog'){e.weapon=null;e.body='thin';e.hp=e.maxhp=1;e.spd=1.7;e.r=0.22;e.rmul=0.6;e.pers='rush';e.state='idle';}
 else if(k==='nade'){e.weapon={type:'pistol',ammo:99};e.pers='careful';Object.assign(e.look,{vest:[0.25,0.3,0.18],pouches:true});}
 else if(k==='shield'){e.weapon={type:'pistol',ammo:99};e.body='big';e.hp=e.maxhp=2;e.spd=0.8;e.r=0.33;e.rmul=1;e.pers='rush';Object.assign(e.look,{body:'big',helmet:'pasgt',helmetC:[0.12,0.14,0.2],hat:null});}
 else if(k==='spot'){e.weapon={type:'m16',ammo:99};e.state='idle';e.wary=1;e.pers='careful';e.hp=e.maxhp=1;}
 return e;}
/* 1986 guns on the street: from floor 2 some pistol men carry a Colt .45, from floor 3 some Uzi men a MAC-10, from floor 5 some
   riflemen a Mini-14 and from floor 6 some shotgunners a SPAS-12. Picked by enemy index (no Math.random), so seeded runs stay stable. */
const ARSENAL=[['pistol','colt45',1,3,2],['smg','mac10',2,3,1],['m16','mini14',4,2,0],['shotgun','spas12',5,2,1]];
function applyArsenal(g,i){if(!Number.isInteger(i))return;for(const e of g.enemies){if(e.boss||e.kind||!e.weapon)continue;
 for(const [from,to,lv,every,at] of ARSENAL)if(e.weapon.type===from&&i>=lv&&e.id%every===at){e.weapon={type:to,ammo:e.weapon.ammo};break;}}}
function assignKinds(g,i){const want=EKINDS[i];if(!want||!g.player)return;const R=srng(0xd06+i*131+(g.enemies.length*17)),p=g.player;
 const pool=g.enemies.filter(e=>!e.boss&&!e.kind&&!(e.weapon&&e.weapon.type==='silenced')&&e.body!=='fat'&&e.body!=='big'&&Math.hypot(e.x-p.x,e.z-p.z)>6);
 const take=f=>{const c=pool.filter(f);if(!c.length)return null;const e=c[R()*c.length|0];pool.splice(pool.indexOf(e),1);return e;};
 const melee=e=>!e.weapon||!!WD[e.weapon.type].melee;
 for(const k of ['spot','shield','nade','dog'])for(let j=0;j<(want[k]||0);j++){const e=take(k==='dog'?melee:q=>!melee(q))||take(()=>true);if(e)setKind(e,k);}}
const shieldBlocks=(e,b)=>e.kind==='shield'&&!(e.down>0)&&!b.p.rifle&&b.p.e0<700&&Math.abs(angDiff(e.a,Math.atan2(-b.dx,-b.dz)))<1.0;
function drawKinds(B,g){const T=g.T;for(const e of g.enemies){if(!e.kind||e.sunk||(e.alive?fogHidE(e):fogHid(e.x,e.z)))continue;
  if(e.kind==='shield'&&e.alive&&!(e.down>0)){const m=A.mul(A.T(e.x,0,e.z),A.RY(e.a));B.box(A.mul(m,A.mul(A.T(0,0.78,0.4),A.S(0.66,1.15,0.05))),[0.13,0.15,0.22]);B.box(A.mul(m,A.mul(A.T(0,1.12,0.43),A.S(0.34,0.14,0.02))),[0.5,0.8,0.9],true);}
  if(e.kind==='spot'&&e.alive&&!(e.down>0)){const a=e.state==='chase'?e.ga:e.a,sx=Math.sin(a),cz=Math.cos(a);let L=0.4;const p=g.player,see=e.state==='chase'&&e.seeT<0.1;
   if(see)L=Math.hypot(p.x-e.x,p.z-e.z);else while(L<16&&!blk(g,e.x+sx*(L+0.25),e.z+cz*(L+0.25)))L+=0.25;
   const hot=(e.lock||0)>0.55;B.box(A.mul(A.mul(A.T(e.x+sx*L/2,1.05,e.z+cz*L/2),A.RY(a)),A.S(hot?0.05:0.025,hot?0.05:0.025,L)),hot&&Math.sin(T*40)>0?[1,0.8,0.3]:[1,0.1,0.1],true);}}
 if(g.nades)for(const n of g.nades)if(n.own==='e'&&n.ring){const k=Math.min(1,n.t/n.dur),r=2.2*(0.5+0.5*k);if(Math.sin(T*30)>-0.3)for(let q=0;q<12;q++){const a=q*TAU/12;B.box(A.mul(A.T(n.tx+Math.cos(a)*r,0.04,n.tz+Math.sin(a)*r),A.S(0.22,0.02,0.22)),[1,0.15,0.15],true);}}}
function drawFoe(B,e){if(e.kind==='dog')drawDog(B,e);else drawChar(B,e);}
/* GETAWAY: the floor does not go quiet after the last kill. From floor 2 on, clearing a floor starts a countdown sized to the walk out. Leave in
   time for a clean getaway bonus. Late: backup arrives at the exit, or on the demolition floors (ESC_DEBRIS) the building starts coming down
   and blasts with a red ring land around you until you are out. Nothing here can fail the floor by itself. */
const ESC_PAY=1000,ESC_DEBRIS={8:1,10:1};
function startEscape(g){if(g.def.hub||g.esc||g.jet||!(levelIdx>=1))return;const p=g.player,d=Math.hypot(p.x-g.car.x,p.z-g.car.z);if(d<6)return;
 const kind=ESC_DEBRIS[levelIdx]?'debris':'backup';g.esc={t:clamp(Math.round(10+d*1.1),15,45),late:false,nt:0,kind};
 setTimeout(()=>{if(G===g&&state==='play'&&!g.done)banner(kind==='debris'?'THE CHARGES ARE LIVE':'BACKUP IS ON THE WAY','Out in '+Math.ceil(g.esc.t)+'s for a clean getaway  +$'+fmt(ESC_PAY));},1600);}
function updateEscape(dt){const g=G,x=g.esc,p=g.player;if(!x||!g.cleared||g.done||!p.alive)return;
 if(!x.late){x.t-=dt;if(x.t>0)return;x.late=true;x.t=0;sfx('alert');
  if(x.kind==='debris'){banner('IT IS COMING DOWN','Dodge the red rings and get out');return;}
  let n=0;for(let k=0;k<200&&n<3;k++){const cx=g.car.x+rnd(-4,4),cz=g.car.z+rnd(-4,4);if(blk(g,cx,cz)||Math.hypot(cx-p.x,cz-p.z)<5||!mClear(g,cx,cz,g.car.x,g.car.z))continue;
   const e=makeEnemy(g,g.def,levelIdx,['pistol','shotgun','pistol'][n],false,cx,cz);e.state='chase';e.react=0.6;e.backup=1;AI.know(e,AI.belief.make(p.x,p.z,g.T,'call'));n++;}
  banner('BACKUP IS HERE',n?'Fight your way out':'Get out');return;}
 if(x.kind==='debris'){x.nt-=dt;if(x.nt<=0){x.nt=1.5;if(!g.nades)g.nades=[];const tx=p.x+p.vx*0.8+rnd(-1.3,1.3),tz=p.z+p.vz*0.8+rnd(-1.3,1.3);g.nades.push({sx:tx,sz:tz,x:tx,z:tz,y:3,tx,tz,t:0,dur:1.25,own:'e',spin:0,ring:1});sfx('thud');shake(0.2);}}}
/* LURES: noise the player makes on purpose. A thrown weapon that lands, or an arcade cabinet that takes a bullet (it blares its attract
   mode), is heard as a noise at that spot, not as the player: guards in earshot walk over to look. The Studio's ON AIR light does the
   opposite: while it is lit every one of your shots carries 2.5 times as far. */
/* LEX'S SECOND ACT: when Lex is enraged the Royal Flush starts taking on water. Every 3.5 s another deck row floods, from the stern
   (bottom) up, stopping five rows from the bow. Flooded floor slows you like a spill and drowns out your footsteps for nobody: it just
   pushes the fight toward the bow. Drawn as a moving water sheet. */
function updateFlood(dt){const g=G;if(levelIdx!==7||g.def.hub||!g.boss||!g.boss.enraged||g.stageManaged)return;const W=g.W;
 if(!g.flood){g.flood={row:0,t:0.5,max:0};let lo=g.H;for(let z=0;z<g.H;z++)for(let x=0;x<W;x++)if(!g.solid[z*W+x]&&!isOut(g,x,z)){lo=Math.min(lo,z);g.flood.max=Math.max(g.flood.max,z);}g.flood.row=g.flood.max+1;g.flood.top=lo+5;
  banner('THE YACHT IS SINKING','Lex blew a hole in the hull. Keep moving toward the bow');sfx('crash');shake(0.5);}
 const f=g.flood;f.t-=dt;if(f.t>0||f.row<=f.top)return;f.t=3.5;f.row--;for(let x=0;x<W;x++){const i=f.row*W+x;if(!g.solid[i]&&!isOut(g,x,f.row))g.pool[i]=1;}sfx('thud');}
function drawFlood(B,g){const f=g.flood;if(!f)return;const W=g.W,y=0.035+Math.sin(g.T*2)*0.01;
 for(let z=f.row;z<=f.max;z++){let x0=-1;for(let x=0;x<=W;x++){const on=x<W&&g.pool[z*W+x];if(on&&x0<0)x0=x;if(!on&&x0>=0){B.box(A.mul(A.T((x0+x)/2,y,z+0.5),A.S(x-x0,0.02,1)),[0.12,0.45,0.7],true);x0=-1;}}}}
/* BONUS JOB TWISTS (missions.js twist:). pesos: find the dog in the motel's far corner; he follows you, and the job only clears once he
   is with you. kid: reach the hostage within 60 s or the job is lost. ghost: the first guard to spot you raises the alarm and calls
   everyone; finish with no alarm for +$3,000. lex: every guard shows on the radar and the map through walls. */
const GHOST_PAY=3000;
function applyTwist(g){const tw=g.twist=typeof MISSION==='string'&&MISSIONS[MISSION]&&MISSIONS[MISSION].twist||null;if(!tw||!g.player)return;const p=g.player,W=g.W;
 const far=()=>{let b=null,bd=0;for(let z=1;z<g.H-1;z++)for(let x=1;x<W-1;x++){const i=z*W+x;if(g.solid[i]||isOut(g,x,z)||g.furn[i])continue;const d=Math.hypot(x+0.5-p.x,z+0.5-p.z);if(d>bd){bd=d;b={x:x+0.5,z:z+0.5};}}return b;};
 if(tw==='pesos'){const f=far();g.pesos={x:f.x,z:f.z,a:0,step:0,k:'dog',found:false};g.obj={label:'FIND PESOS',n:0,total:1,done:false};}
 if(tw==='kid'){const f=far();g.kid=makeChar(f.x,f.z,{skin:[0.85,0.66,0.5],jacket:hex(0x2de2e6),shirt:[0.96,0.96,0.96],pants:hex(0x2a3a5a),shoes:[0.9,0.9,0.9],hs:'big',hair:hex(0x2a1a10),bw:0.8,bd:0.8,bh:0.72},false);g.kid.kind='kid';g.kidT=60;g.obj={label:'REACH THE KID',n:0,total:1,done:false};}
 if(tw==='lex')for(const e of g.enemies)e.pvis=true;
 if(tw==='turf')turfSetup(g);
 if(tw==='heist')heistSetup(g);
 if(tw==='op')opSetup(g);
 if(tw==='inv')invSetup(g);
 if(tw==='rush'){for(const e of g.enemies)e.alive=false,e.sunk=true;g.enemies.length=0;g.boss=null;g.rush={i:0,t:2.5};g.obj={label:'BOSS RUSH',n:0,total:RUSH.length,done:false};g.objWarn=1;}
 if(tw==='arena'){g.arena={wave:1,brk:0,cash:0,best:(myProg().arenaBest|0)};g.obj={label:'SURVIVE THE WAVES',n:0,total:1,done:false};g.objWarn=1;}
 setTimeout(()=>{if(G===g&&state==='play')banner(MISSIONS[MISSION].name,MISSIONS[MISSION].brief);},4800);}
function updateTwist(dt){const g=G,p=g.player,tw=g.twist;if(!tw||!p||!p.alive)return;if(tw==='arena')updateArena(dt);if(tw==='rush')updateRush(dt);if(tw==='heist')heistTick(dt);if(tw==='op')opTick(dt);if(tw==='inv')invTick();
 if(tw==='pesos'&&g.pesos){const q=g.pesos;if(!q.found){if(Math.hypot(p.x-q.x,p.z-q.z)<1.1){q.found=true;g.obj.n=1;g.obj.done=true;sfx('pick');popup(q.x,q.z,'PESOS! GOOD BOY','#7dff9a');banner('FOUND PESOS','He is sticking to you. Get him back to the car');}}
  else{const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);if(d>1.2){const sp=Math.min(d-1.1,dt*5.2);const nx=q.x+dx/d*sp,nz=q.z+dz/d*sp;if(!blk(g,nx,nz)){q.x=nx;q.z=nz;}else{q.x+=dx*0.2;q.z+=dz*0.2;}q.step+=dt*14;}q.a=Math.atan2(dx,dz);}}
 if(tw==='kid'&&g.kid&&!g.obj.done){g.kidT-=dt;g.kid.a=Math.atan2(p.x-g.kid.x,p.z-g.kid.z);
  if(Math.hypot(p.x-g.kid.x,p.z-g.kid.z)<1.4){g.obj.n=1;g.obj.done=true;g.score+=2000;g.gpts=(g.gpts||0)+2000;sfx('cash');popup(g.kid.x,g.kid.z,'SAFE! +$2,000','#7dff9a');banner('YOU FOUND HIM','"Grandma said you would come." Clear the club and get out');}
  else if(g.kidT<=0){g.kidT=0;g.killedBy='late';p.armorT=0;p.armor=0;hurtPlayer([0,1],'late',99);}}}
/* MOTEL ARENA (idea 14): the Sunset's crew is wave 1, then waves keep coming, bigger and better armed. Each kill pays arena cash; between
   waves (10 s) Nine's boy drops three priced guns near you: walk over and grab to buy. During the break the car is open: drive off to
   cash out, which ends the run and pays the score. Dying ends it too. Best wave is kept per character. */
const ARENA_BRK=10,ARENA_GUNS=[['pistol',300],['shotgun',700],['smg',800],['m16',1100],['double',900],['revolver',600],['machete',250]];
function arenaWave(g){const a=g.arena,p=g.player,W=g.W,n=Math.min(14,3+Math.round(a.wave*1.5)),pool=a.wave<3?['bat','knife','pistol',null]:a.wave<6?['pistol','smg','shotgun','bat','machete']:['smg','shotgun','m16','double','revolver'];
 const cells=[];for(let z=1;z<g.H-1;z++)for(let x=1;x<W-1;x++){const i=z*W+x;if(!g.solid[i]&&!isOut(g,x,z)&&!g.furn[i]&&Math.hypot(x+0.5-p.x,z+0.5-p.z)>9)cells.push([x+0.5,z+0.5]);}
 for(let k=0;k<n&&cells.length;k++){const c=cells.splice(Math.random()*cells.length|0,1)[0],e=makeEnemy(g,g.def,levelIdx,pick(pool),false,c[0],c[1]);
  if(a.wave>=3&&k%4===3)setKind(e,pick(['dog','shield','nade']));e.state='search';AI.know(e,AI.belief.make(p.x,p.z,g.T||0,'call'));AI.investigate(e,p.x,p.z,1);}
 if(typeof buildRadar==='function')buildRadar(g);}
function updateArena(dt){const g=G,a=g.arena,p=g.player;if(!a||!p||!p.alive)return;
 if(a.brk>0){a.brk-=dt;if(a.brk<=0){a.wave++;g.cleared=false;for(const it of g.items)if(it.price)it.price=0,it.gone=1;g.items=g.items.filter(it=>!it.gone);arenaWave(g);banner('WAVE '+a.wave,'Here they come');sfx('alert');}
  else{a.tagT=(a.tagT||0)-dt;if(a.tagT<=0){a.tagT=1.2;for(const it of g.items)if(it.price&&Math.hypot(it.x-p.x,it.z-p.z)<3)popup(it.x,it.z,'$'+fmt(it.price),a.cash>=it.price?'#7dff9a':'#ff8a95');}}return;}
 if(g.enemies.some(e=>e.alive))return;
 const bonus=500*a.wave;a.cash+=bonus;g.score+=bonus;g.gpts=(g.gpts||0)+bonus;if(a.wave>a.best){a.best=a.wave;const pr=myProg();pr.arenaBest=a.wave;saveProg();}
 a.brk=ARENA_BRK;g.cleared=true;sfx('clear');banner('WAVE '+a.wave+' CLEARED  +$'+fmt(bonus),'Buy a gun, or drive off to cash out. Next wave in '+ARENA_BRK+'s');
 const offer=ARENA_GUNS.slice().sort(()=>Math.random()-0.5).slice(0,3);let an=p.a-0.9;for(const [t,pr] of offer){for(let j=0;j<12;j++,an+=0.55){const x=p.x+Math.sin(an)*1.5,z=p.z+Math.cos(an)*1.5;if(blk(g,x,z)||!los(p.x,p.z,x,z))continue;const it=makeItem(g,t,x,z);it.price=pr+a.wave*50;an+=0.9;break;}}}
/* NIGHT SHIFT (idea 14): the Arcade emptied out, then the three big ones back to back with whatever kit you brought: the Shark, Lex,
   Kade. Each walks in from the far end a few seconds after the last one drops. Lex skips his spare-or-finish moment here. */
const RUSH=[{name:'THE SHARK',def:{}},{name:'LEX "SILKS" STERLING',def:()=>LEVELS[7]},{name:'DORIAN KADE',def:()=>LEVELS[10]}];
function updateRush(dt){const g=G,r=g.rush,p=g.player;if(!r||!p||!p.alive||g.obj.done)return;if(g.boss&&g.boss.alive)return;
 if(g.boss&&!g.boss.alive&&!g.boss.rushCounted){g.boss.rushCounted=1;g.obj.n++;r.t=3.5;if(g.obj.n>=RUSH.length){g.obj.done=true;banner('NIGHT SHIFT DONE','All three. Back to the car');return;}}
 r.t-=dt;if(r.t>0)return;const R=RUSH[g.obj.n],def=typeof R.def==='function'?R.def():R.def;let best=null,bd=0;
 for(let z=1;z<g.H-1;z++)for(let x=1;x<g.W-1;x++){const i=z*g.W+x;if(g.solid[i]||isOut(g,x,z)||g.furn[i])continue;const d=Math.hypot(x+0.5-p.x,z+0.5-p.z);if(d>bd){bd=d;best=[x+0.5,z+0.5];}}
 const e=makeEnemy(g,def,levelIdx,(def.boss&&def.boss.weapon)||'m16',true,best[0],best[1]);if(e.lex)e.mercyAsked=true;e.state='chase';AI.know(e,AI.belief.make(p.x,p.z,g.T||0,'call'));
 banner(R.name,'Boss '+(g.obj.n+1)+' of '+RUSH.length);sfx('boss');if(typeof buildRadar==='function')buildRadar(g);}
function arenaBuy(p,it){const g=G,a=g.arena;if(!a||!it||!it.price)return false;if(a.cash<it.price){popup(it.x,it.z,'NEED $'+fmt(it.price),'#ff8a95');sfx('blip');return true;}
 a.cash-=it.price;popup(it.x,it.z,'BOUGHT -$'+fmt(it.price),'#7dff9a');sfx('cash');it.price=0;return false;}
function drawTwist(B,g){drawEmpJob(B,g);drawHeist(B,g);drawOp(B,g);if(g.pesos)drawPet(B,g.pesos,g.T);if(g.kid)drawChar(B,g.kid);}
/* HIDING (idea 8). Club Flamingo and the Gala get a dancing crowd on their biggest open floor: stand inside it and guards who are not
   already chasing you cannot pick you out (unless they are right on top of you). The first gunshot, or a kill near the floor, and the
   crowd panics and runs for the walls, then is gone. At the Mall, standing still beside a mannequin works the same way.
   ai.js asks playerHidden(e,dist) before a guard spots you. */
const CROWD_FLOORS=[1,9,12];
function applyCrowd(g,i){g.crowd=null;g.hideNow=null;if(!CROWD_FLOORS.includes(i)||!g.player||g.stageManaged)return;const W=g.W,p=g.player;
 const open=(x,z)=>x>0&&z>0&&x<W-1&&z<g.H-1&&!g.solid[z*W+x]&&!isOut(g,x,z)&&!g.furn[z*W+x];let best=null,bs=0;
 for(let z=2;z<g.H-2;z++)for(let x=2;x<W-2;x++){if(!open(x,z)||Math.hypot(x+0.5-p.x,z+0.5-p.z)<7)continue;let n=0;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)if(open(x+dx,z+dz))n++;
  if(g.enemies.some(e=>Math.hypot(e.x-x-0.5,e.z-z-0.5)<2.2))n-=6;if(n>bs){bs=n;best={x:x+0.5,z:z+0.5};}}
 if(!best||bs<16)return;const ppl=[];
 for(let k=0;k<40&&ppl.length<10;k++){const a=Math.random()*TAU,r=0.5+Math.random()*1.9,x=best.x+Math.sin(a)*r,z=best.z+Math.cos(a)*r;
  if(!open(Math.floor(x),Math.floor(z))||ppl.some(q=>Math.hypot(q.x-x,q.z-z)<0.6))continue;
  const d=makeChar(x,z,ppl.length%3===0&&i!==12?dancerLook(ppl.length+(Math.random()*5|0),0):Object.assign(NPCLOOK.guest(),{calm:1}),false);d.kind='crowd';d.ph=Math.random()*TAU;d.a=Math.random()*TAU;ppl.push(d);}
 g.crowd={x:best.x,z:best.z,r:2.3,ppl,panic:0,shots:g.shots||0,kills:g.kills||0};}
function updateCrowd(dt){const g=G,c=g.crowd,p=g.player;g.hideNow=null;if(p&&p.alive&&!g.cleared){if(c&&!c.panic&&Math.hypot(p.x-c.x,p.z-c.z)<c.r)g.hideNow='IN THE CROWD';
  else if(g.route&&g.route.perch&&Math.hypot(p.x-g.route.perch.x,p.z-g.route.perch.z)<0.8)g.hideNow='ON THE PERCH';
  else if(g.manq&&Math.hypot(p.vx,p.vz)<0.4&&g.manq.some(m=>Math.hypot(m.x-p.x,m.z-p.z)<1.1))g.hideNow='FROZEN LIKE A MANNEQUIN';
  else{const h=a5Hide(g,p);if(h)g.hideNow=h;}}
 if(!c)return;
 if(!c.panic){if((g.shots||0)>c.shots||g.loudShot||((g.kills||0)>c.kills&&p&&Math.hypot(p.x-c.x,p.z-c.z)<6)){c.panic=1;sfx('alert');popup(c.x,c.z,'SCREAMS!','#ff8a95');}
  else{c.kills=g.kills||0;for(const d of c.ppl){d.ph+=dt*6;d.walk=(d.walk||0)+dt*5;d.a+=Math.sin(d.ph*0.5)*dt*1.5;d.y=Math.abs(Math.sin(d.ph))*0.05;}return;}}
 c.panic+=dt;for(const d of c.ppl){const dx=d.x-(p?p.x:c.x),dz=d.z-(p?p.z:c.z),l=Math.hypot(dx,dz)||1,sp=dt*4.2;const nx=d.x+dx/l*sp,nz=d.z+dz/l*sp;d.y=0;
  if(!blk(g,nx,nz)){d.x=nx;d.z=nz;}else if(!blk(g,nx,d.z))d.x=nx;else if(!blk(g,d.x,nz))d.z=nz;d.a=Math.atan2(dx,dz);d.walk=(d.walk||0)+dt*12;}
 if(c.panic>4.5)g.crowd=null;}
function playerHidden(e,dist){const g=G;return !!g&&!!g.hideNow&&dist>(g.hideNow==='IN THE CROWD'?2.2:g.hideNow==='ON THE PERCH'?6:1.6)&&!e.boss;}
/* REPUTATION (idea 16), per character. Each finished floor adds to loud (a gunshot guards could hear) or quiet, and to gory (heads,
   executions) or clean (no hits taken, good aim). Older floors fade (x0.7 per floor), so it follows how you play now.
   LOUD: two extra guards on each campaign floor come in riot gear. QUIET: McWey starts offering a stealth job (b_quiet).
   GORY: a kill can send nearby guards running for a few seconds. */
const REPTAG={loud:'LOUD',quiet:'QUIET',gore:'GORY',clean:'CLEAN'};
function repOf(p){const r=(p&&p.rep)||{};return {loud:+r.loud||0,quiet:+r.quiet||0,gore:+r.gore||0,clean:+r.clean||0};}
function repTags(p){const r=repOf(p),t=[];if(r.loud>=1.8&&r.loud>r.quiet)t.push('loud');if(r.quiet>=1.8&&r.quiet>r.loud)t.push('quiet');if(r.gore>=1.5&&r.gore>r.clean)t.push('gore');if(r.clean>=1.5&&r.clean>r.gore)t.push('clean');return t;}
const repHas=k=>repTags(myProg()).includes(k);
function repRecord(g,sty){if(g.repDone||g.def.hub)return;g.repDone=1;const p=myProg(),r=repOf(p);for(const k in r)r[k]*=0.7;
 if(g.loudShot)r.loud+=1;else r.quiet+=1;if(sty==='gore'||sty==='ruthless')r.gore+=1;else if(sty==='clean')r.clean+=1;
 for(const k in r)r[k]=Math.round(r[k]*100)/100;p.rep=r;if(repTags(p).includes('quiet'))dlgObj(p,'wflags').rep_quiet=1;saveProg();}
function repLine(){const t=repTags(myProg());return t.length?t.map(k=>REPTAG[k]).join(' · '):'UNKNOWN';}
function applyRep(g,i){if(!g.player||!repHas('loud')||(typeof MISSION==='string'&&!missionIsCampaign(MISSION)))return;const p=g.player;
 const c=g.enemies.filter(e=>!e.boss&&!e.kind&&!(e.weapon&&e.weapon.type==='silenced')&&e.body!=='fat'&&e.body!=='big'&&Math.hypot(e.x-p.x,e.z-p.z)>8).sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z));
 for(const e of c.slice(0,2))setKind(e,'shield');}
function repScare(dead){const g=G;if(!g||!repHas('gore')||!dead)return;let n=0;for(const o of g.enemies){if(!o.alive||o===dead||o.boss||o.kind==='dog'||o.kind==='shield'||o.down>0||o.fleeT>0)continue;
  if(Math.hypot(o.x-dead.x,o.z-dead.z)<5&&Math.random()<0.45){o.fleeT=2.5+Math.random();o.aiming=false;if(!n++)popup(o.x,o.z,'HE RUNS!','#ffd36b');}}}
/* CHARACTER ROUTES (idea 9): every campaign floor gets one extra way in that suits who you play, found from the map itself.
   CONSIGLIERE: a service vent through a thin wall between two rooms that are far apart on foot (CRAWL). MONEY MAN: one guard is on the
   take; walk up before he spots you and BRIBE him for $1,000 and he sits the job out. DON: a gold-marked perch with a long view over
   several guards; while you stand on it, guards further than 6 m who are not hunting you can't pick you out, so you get the first shot. */
const BRIBE=1000;
function applyRoutes(g,i){g.route=null;if(!g.player||g.stageManaged||(typeof MISSION==='string'&&!missionIsCampaign(MISSION)))return;const id=CHARS[selIdx].id,W=g.W,H=g.H,p=g.player;
 const open=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&!g.solid[z*W+x];
 if(id==='consigliere'){const bfs=(sx,sz)=>{const d=new Int16Array(W*H).fill(-1),q=[sz*W+sx];d[q[0]]=0;for(let h=0;h<q.length;h++){const c=q[h],x=c%W,z=c/W|0;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,n=nz*W+nx;if(open(nx,nz)&&d[n]<0){d[n]=d[c]+1;q.push(n);}}}return d;};
  /* a tight floor (the later acts' stages) has no long detour, so the second pass takes a shorter one */
  let best=null;for(const bg0 of [12,5]){if(best)break;let bg=bg0;for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++){if(!g.solid[z*W+x])continue;
   for(const [ax,az] of [[1,0],[0,1]]){const x0=x-ax,z0=z-az,x1=x+ax,z1=z+az;if(!open(x0,z0)||!open(x1,z1)||open(x+az,z+ax)||open(x-az,z-ax))continue;
    if(isOut(g,x0,z0)||isOut(g,x1,z1)||g.furn[z0*W+x0]||g.furn[z1*W+x1]||g.doors.some(d=>Math.hypot(d.hx-x-0.5,d.hz-z-0.5)<1.6))continue;
    const d=bfs(x0,z0)[z1*W+x1],gain=d<0?60:d;if(gain>bg){bg=gain;best={x:x+0.5,z:z+0.5,a:{x:x0+0.5,z:z0+0.5},b:{x:x1+0.5,z:z1+0.5},ax,az};}}}}
  if(best)g.route={k:'vent',hatch:best};}
 else if(id==='money'){const c=g.enemies.filter(e=>e.alive&&!e.boss&&!e.kind&&!(e.weapon&&e.weapon.type==='silenced')&&Math.hypot(e.x-p.x,e.z-p.z)>8).sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z));
  if(c.length){const e=c[Math.min(1,c.length-1)];e.onTake=1;g.route={k:'bribe',e};}}
 else if(id==='don'){let best=null;for(const [bn0,nr] of [[1,7],[0,6]]){if(best)break;let bn=bn0;for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++){if(!open(x,z)||g.furn[z*W+x]||g.front&&z>g.front.zT)continue;const cx=x+0.5,cz=z+0.5;let n=0,near=99;
   for(const e of g.enemies){if(!e.alive||e.boss)continue;const d=Math.hypot(e.x-cx,e.z-cz);near=Math.min(near,d);if(d>=6&&d<=14&&los(cx,cz,e.x,e.z))n++;}
   if(near>=nr&&n>bn){bn=n;best={x:cx,z:cz,n};}}}
  if(best)g.route={k:'perch',perch:best};}}
function routeAction(p){const g=G,r=g.route;if(!r)return null;
 if(r.k==='vent'){const h=r.hatch;if(Math.hypot(p.x-h.a.x,p.z-h.a.z)<0.9||Math.hypot(p.x-h.b.x,p.z-h.b.z)<0.9)return {b:'CRAWL',h:'CRAWL THROUGH THE VENT'};}
 if(r.k==='bribe'){const e=r.e;if(e.alive&&!e.bribed&&e.state!=='chase'&&!(e.down>0)&&Math.hypot(p.x-e.x,p.z-e.z)<1.7)return {b:'BRIBE',h:'BRIBE HIM ($'+fmt(BRIBE)+')'};}
 return null;}
function routeUse(p){const g=G,r=g.route,o=routeAction(p);if(!o)return false;
 if(r.k==='vent'){const h=r.hatch,da=Math.hypot(p.x-h.a.x,p.z-h.a.z),to=da<0.9?h.b:h.a;p.x=to.x;p.z=to.z;p.vx=p.vz=0;sfx('door');popup(p.x,p.z,'THROUGH THE VENT','#2de2e6');g.cam.x=p.x;g.cam.z=p.z-1;return true;}
 if(r.k==='bribe'){const pr=myProg(),e=r.e;if((pr.wallet|0)<BRIBE){popup(e.x,e.z,'NEED $'+fmt(BRIBE),'#ff8a95');sfx('blip');return true;}
  pr.wallet-=BRIBE;saveProg();e.bribed=1;e.spared=1;e.aiming=false;e.state='idle';sfx('cash');popup(e.x,e.z,'"I NEVER SAW YOU"','#7dff9a');return true;}
 return false;}
function drawRoute(B,g){const r=g.route;if(!r)return;
 if(r.k==='vent'){const h=r.hatch;for(const s of [-1,1]){const fx=h.x+h.ax*s*0.505,fz=h.z+h.az*s*0.505,rot=h.ax?Math.PI/2:0;B.box(TRS(fx,0.32,fz,rot,0.62,0.42,0.03),[0.16,0.17,0.2]);
   for(let k=0;k<4;k++)B.box(TRS(fx,0.16+k*0.1,fz,rot,0.56,0.025,0.05),[0.55,0.58,0.62]);}}
 if(r.k==='perch'){const q=r.perch,c=[1,0.82,0.25];for(const a of [Math.PI/4,-Math.PI/4])B.box(TRS(q.x,0.015,q.z,a,0.75,0.01,0.09),c,true);}
 if(r.k==='bribe'&&r.e.alive&&!r.e.bribed){const e=r.e,y=2.0+Math.sin(g.T*4)*0.06;B.box(TRS(e.x,y,e.z,g.T*2,0.22,0.12,0.04),[0.3,1,0.5],true);}}
function lureNoise(x,z,r,label){const g=G;alertNoise(x,z,r,'lure');popup(x,z,label,'#2de2e6');g.lures=(g.lures||0)+1;sfx('alert');}
function updateOnAir(dt){const g=G;if(levelIdx!==6||!g.panes||g.def.hub)return;g.airT=(g.airT===undefined?6:g.airT)-dt;if(g.airT>0)return;g.onAir=!g.onAir;g.airT=g.onAir?7:9;sfx('click');
 if(g.onAir&&!g.airTip){g.airTip=1;banner('ON AIR','While the red light is on, every shot carries across the whole studio');}}
/* NIGHT 2: a remix of any floor you have already cleared, picked on the select screen. The guards trade places (seeded, so it is the
   same every time) and one modifier applies. A Night 2 run pays 1.5x kill money and keeps its own bests in JOBS.n2[floor][mod]; it never
   touches the floor's normal best. The DAILY JOB is one floor and one modifier per UTC day, the same pick for everyone who has that floor;
   its result is kept in JOBS.daily and shown as a line to share. */
const NIGHT_MODS={shotguns:{n:'SHOTGUN NIGHT',d:'Every armed guard carries a pump shotgun.'},glass:{n:'GLASS JAWS',d:'One hit kills. You included.'},dogs:{n:'DOG PARK',d:'Every guard without a gun is a guard dog.'},full:{n:'FULL HOUSE',d:'Half again as many guards.'},rush:{n:'RUSH HOUR',d:'Every guard moves a third faster.'}};
const NIGHT_PAY=1.5;let NIGHTMOD=null,NIGHT_DAILY=null;
const nightOK=i=>!!JOBS.best[i];
const dayKey=()=>new Date().toISOString().slice(0,10);
function dailyPick(){const d=dayKey();let h=2166136261;for(const ch of d)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;let f=h%CAMPAIGN_LEN;while(f>0&&!nightOK(f))f--;/* nothing cleared at or below the hashed floor: take the next cleared floor above it */if(!nightOK(f))for(f=h%CAMPAIGN_LEN;f<CAMPAIGN_LEN&&!nightOK(f);f++);if(!nightOK(f))return null;const ks=Object.keys(NIGHT_MODS);return {d,floor:f,mod:ks[(h>>>8)%ks.length]};}
function nightHTML(){const ok=nightOK(JOBS.sel),q=dailyPick(),dd=saveObject(JOBS.daily)&&JOBS.daily.d===dayKey()?JOBS.daily:null;
 let h='<span>NIGHT 2</span><button data-nm="" class="'+(!NIGHTMOD?'on':'')+'">OFF</button>';
 for(const [k,m] of Object.entries(NIGHT_MODS))h+=`<button data-nm="${k}" class="${NIGHTMOD===k?'on':''}" style="${ok?'':'opacity:.4'}">${m.n}</button>`;
 if(q)h+=`<button data-daily="1" class="${NIGHT_DAILY===q.d&&JOBS.sel===q.floor&&NIGHTMOD===q.mod?'on':''}" style="border-color:#ffd36b;color:#ffd36b">DAILY JOB${dd?' '+dd.g:''}</button>`;return h;}
function nightDesc(){const i=JOBS.sel;if(!NIGHTMOD)return 'Replay a cleared floor with the guards moved around and a twist. Pays 1.5x.';if(!nightOK(i))return 'Clear this floor once to play it in Night 2.';
 const b=saveObject(JOBS.n2)&&saveObject(JOBS.n2[i])&&JOBS.n2[i][NIGHTMOD];return NIGHT_MODS[NIGHTMOD].d+(b?' BEST '+b.g+' · '+mmss(b.t)+' · $'+fmt(b.s):' Not cleared yet.');}
function applyNight(g,i){g.mod=null;if(typeof MISSION==='string'&&!missionIsCampaign(MISSION))return;if(!NIGHTMOD||!NIGHT_MODS[NIGHTMOD]||g.def.hub||!nightOK(i)||!g.player)return;const mod=g.mod=NIGHTMOD,R=srng(0x2e16+i*977+mod.length*31+g.enemies.length),p=g.player;
 const q=dailyPick();g.daily=q&&NIGHT_DAILY===q.d&&q.floor===i&&q.mod===mod?q.d:null;
 const es=g.enemies.filter(e=>!e.boss&&!(e.weapon&&e.weapon.type==='silenced')),pos=es.map(e=>[e.x,e.z]);
 for(let k=pos.length-1;k>0;k--){const j=R()*(k+1)|0;[pos[k],pos[j]]=[pos[j],pos[k]];}es.forEach((e,k)=>{e.x=e.lkx=pos[k][0];e.z=e.lkz=pos[k][1];});
 const melee=e=>!e.weapon||!!WD[e.weapon.type].melee;
 if(mod==='shotguns')for(const e of es)if(!melee(e)&&!e.kind)e.weapon={type:'shotgun',ammo:99};
 if(mod==='dogs')for(const e of es)if(melee(e)&&!e.kind)setKind(e,'dog');
 if(mod==='rush')for(const e of g.enemies)e.spd=(e.spd||1)*1.33;
 if(mod==='glass'){for(const e of g.enemies){e.hp=e.boss?Math.ceil(e.hp/2):1;e.maxhp=e.hp;}p.hp=p.maxhp=1;p.armor=0;}
 if(mod==='full')for(const e of es.filter((_,k)=>k%2===0)){for(let t=0;t<12;t++){const x=e.x+rnd(-1.2,1.2),z=e.z+rnd(-1.2,1.2);if(blk(g,x,z)||!mClear(g,e.x,e.z,x,z,0.3)||Math.hypot(x-p.x,z-p.z)<5)continue;makeEnemy(g,g.def,i,e.weapon?e.weapon.type:null,false,x,z);break;}}
 setTimeout(()=>{if(G===g&&state==='play')banner((g.daily?'DAILY JOB · ':'NIGHT 2 · ')+NIGHT_MODS[mod].n,NIGHT_MODS[mod].d);},5200);}
function recordNight(i,mod,r){if(!saveObject(JOBS.n2))JOBS.n2={};if(!saveObject(JOBS.n2[i]))JOBS.n2[i]={};const nb=[];if(!saveObject(JOBS.n2[i][mod])){JOBS.n2[i][mod]=Object.assign({},r);nb.push('FIRST NIGHT CLEAR');}else bestInto(JOBS.n2[i][mod],r,nb);saveJobs();return {nb,b:JOBS.n2[i][mod]};}
function dailyLine(g,gr){const d=g.daily;return 'Neon Vice daily '+d.slice(5).replace('-','/')+' · '+LEVELS[levelIdx].name+' · '+NIGHT_MODS[g.mod].n+' · '+gr+' · '+mmss(g.time);}
function knockdown(e,dir){if(!e.alive||e.sealed)return;{const sl=slamSpot(e,dir);if(sl){doSlam(e,dir,sl);return;}}if(e.kind==='dog'){killEnemy(e,'fists',dir);return;}if(e.boss){stagger(e,dir);hitEnemy(e,'door',dir,1);return;}e.down=3.0;e.fall=0;e.vx=dir[0]*4;e.vz=dir[1]*4;dropWeapon(e,dir,true);e.a=Math.atan2(dir[0],dir[1]);e.state='chase';e.wind=0;e.seeT=0;AI.hurt(e,dir);sfx('hit_fists');bloodBurst(e.x,0.9,e.z,dir,6,2);}
const DEATHNAME={late:'TOO LATE FOR THE KID',wrecked:'THEY WRECKED THE PLACE',grenade:'BLOWN UP BY A GOLD GRENADE',dual:'DOUBLE-TAPPED, TWICE',boss:'FLATTENED BY THE SHARK',fists:'BEATEN TO DEATH',bat:'BATTED INTO THE NEXT LIFE',knife:'STABBED',machete:'HACKED APART',pistol:'SHOT WITH A 9MM',silenced:'SILENCED',revolver:'SHOT WITH A .357',shotgun:'BLASTED WITH A SHOTGUN',double:'BOTH BARRELS',smg:'RIDDLED BY AN UZI',m16:'GUNNED DOWN BY AN M16',colt45:'PUT DOWN BY A .45',mac10:'HOSED BY A MAC-10',spas12:'SPAS-12 TO THE CHEST',mini14:'DROPPED BY A MINI-14',lever:'SHOT BY A COWBOY RIFLE',hunter:'SNIPED WITH A .30-06',golf:'TEED OFF'};
/* dmg: float HP (1 = a clean hit); hit={p:projectile,e:J at impact} lets armour absorb by level (W5; a 0.1 pass-through keeps the plate); without hit a plate stops the whole hit */
function hurtPlayer(dir,type,dmg=1,hit=null){const g=G,p=g.player;if(!p.alive||p.armorT>0)return;if(g.mod==='glass'){dmg=99;p.armor=0;}g.taken=(g.taken||0)+1;
 if(p.armor>0){const ab=hit?BAL.absorb(p.armLv||'II',hit.p,hit.e):1;if(ab>0.1)p.armor--;if(ab>=1){p.armorT=0.9;p.lastHurt=g.time;shake(0.45);g.flash=0.35;g.flashC=[1,1,1];rumble(0.9,0.9,250);sfx('vest');popup(p.x,p.z,'VEST HIT!','#ffd36b');bloodBurst(p.x,0.7,p.z,dir,8,2);return;}dmg*=1-ab;}
 if(!BAL.dead(p.hp,dmg)){p.hp-=dmg;p.armorT=1.1;p.lastHurt=g.time;shake(0.45);g.flash=0.45;g.flashC=[0.9,0,0.05];g.hurtT=0.7;rumble(0.9,0.9,260);sfx('vest');popup(p.x,p.z,p.hp<=1+BAL.HP_EPS?'LAST HIT!':'HIT!','#ff4a5a');bloodBurst(p.x,0.7,p.z,dir,14,3);addFloorDecal(p.x,p.z,rnd(0.4,0.7),rnd(0,TAU),10,bloodTint());p.vx+=dir[0]*5;p.vz+=dir[1]*5;return;}
 if(pk('second')&&!g.secondUsed&&g.mod!=='glass'&&type!=='late'){g.secondUsed=1;p.hp=1;p.armorT=1.6;p.lastHurt=g.time;shake(0.6);g.flash=0.5;g.flashC=[1,0.85,0.3];rumble(1,1,300);sfx('vest');popup(p.x,p.z,'SECOND WIND!','#ffd36b');bloodBurst(p.x,0.7,p.z,dir,14,3);return;}
 if(g.salts&&!g.saltsUsed&&g.mod!=='glass'&&type!=='late'){g.saltsUsed=1;p.hp=1;p.armorT=1.6;p.lastHurt=g.time;shake(0.6);g.flash=0.5;g.flashC=[0.6,1,0.7];rumble(1,1,300);sfx('vest');popup(p.x,p.z,'SMELLING SALTS!','#7dff9a');bloodBurst(p.x,0.7,p.z,dir,14,3);return;}
 p.alive=false;g.killedBy=type;p.a=Math.atan2(-dir[0],-dir[1]);launchBody(p,type,dir);p.exec=0;bloodBurst(p.x,0.65,p.z,dir,60,5);
 addFloorDecal(p.x+dir[0]*0.3,p.z+dir[1]*0.3,1.2,rnd(0,TAU),8,bloodTint());addFloorDecal(p.x+dir[0],p.z+dir[1],1.5,Math.atan2(dir[1],dir[0]),9,bloodTint());
 wallSplat(p.x,p.z,dir,2);if(type==='shotgun'||type==='double')headPop(p,dir);addPool(p,true);dropWeapon(p,dir,false);
 rumble(1,1,550);sfx('splat');sfx('die');g.flash=0.5;g.flashC=[0.8,0,0.05];shake(0.6);g.combo=0;g.comboT=0;}
function fireGun(c,w,isP){const g=G,wd=WD[w.type];if(isP&&c.cover){c.cover.pop=COVER_POP;if(c.stance==='crouch'){c.stance='stand';c.eyeY=STANCE.stand.eye;}}w.ammo--;if(wd.nade){if(isP)g.loudShot=1;throwNade(c,isP?'p':'e');sfx(wd.snd);alertNoise(c.x,c.z,wd.loud,isP?'p':'');return;}if(wd.toss){const sa=Math.sin(c.a),ca=Math.cos(c.a);g.items.push({x:c.x+sa*0.3,z:c.z+ca*0.3,type:'knife',ammo:0,vx:sa*21,vz:ca*21,rot:c.a,flying:true,fresh:false,flyT:0});sfx('throw');c.cd=wd.cd;c.atkT=c.atkDur=0.15;if(isP&&w.ammo<=0)c.weapon=null;return;}if(w.type==='shotgun'||wd.cyc){c.pumpAt=g.T;const cc=c;setTimeout(()=>{if(G===g){const s2=Math.sin(cc.a),c2=Math.cos(cc.a);gib(cc.x+c2*0.15,0.75,cc.z-s2*0.15,c2*rnd(1.5,2.5),rnd(2,3),-s2*rnd(1.5,2.5),[0.04,0.04,0.08],[0.8,0.15,0.15],true);}},380);}c.cd=isP?wd.cd:(wd.burst?0.1:wd.ecd*Dd().ecd);c.atkT=c.atkDur=0.08;
 const sa=Math.sin(c.a),ca=Math.cos(c.a);let spr;
 if(isP){const mv=Math.min(1,Math.hypot(c.vx,c.vz)/3.5);spr=(wd.spr+mv*wd.mv+c.bloom+(c.sprinting?0.08:0))*(1-0.18*pk('steady'))*(mastLv(w.type)>=1?0.9:1);c.bloom=Math.min(c.bloom+wd.bloom,wd.bloomMax||0.18);g.shots++;}
 else spr=wd.spr+Dd().espr;
 const mo=c.cs&&c.cs.lean?c.eye:c;let a0=c.a;if(mo!==c&&!touchMode&&!padMode&&mouse.active&&Math.hypot(g.aimX-mo.x,g.aimZ-mo.z)>0.5)a0=Math.atan2(g.aimX-mo.x,g.aimZ-mo.z);
  if(isP&&!touchMode&&Dd().assist>0){let bd=Dd().assist;const aa=a0;for(const e of g.enemies){if(!e.alive)continue;const dx=e.x-mo.x,dz=e.z-mo.z,d=Math.hypot(dx,dz);if(d>12)continue;const ea=Math.atan2(dx,dz),df=Math.abs(angDiff(aa,ea));if(df<bd&&los(mo.x,mo.z,e.x,e.z)){bd=df;a0=ea;}}}
 let ox=0;if(BT(w.type)==='dual'){c.alt=!c.alt;ox=c.alt?-0.17:0.17;}const bx0=mo.x+ca*ox,bz0=mo.z-sa*ox,bP=bProj(w.type);
 const bY0=(c.eyeY??1.6)-0.3,bY=!isP&&typeof coverShotY==='function'?coverShotY(bY0,G.player):bY0;
 for(let i=0;i<wd.pel;i++){const a=a0+(wd.pel>1?rnd(-spr,spr):(Math.random()+Math.random()-1)*spr);g.bullets.push({x:bx0,z:bz0,dx:Math.sin(a),dz:Math.cos(a),sp:isP?34:Dd().ebSpd,life:1.2,own:isP?'p':'e',pierce:isP?(wd.pierce||1):1,type:w.type,hit:[],p:bP,e:bP.e0,tum:1,y:bY,sx:bx0,sz:bz0,st:c.stance||'stand'});}
 const ml=0.4+wd.len,fx=c.x+sa*ml+ca*(ox||0.17),fz=c.z+ca*ml-sa*(ox||0.17),sil=w.type==='silenced'||isP&&quietPistol(w);g.flashes.push({x:fx,y:0.74,z:fz,t:0.06,big:wd.pel>1,sil,a:a0,k:flashKind(w.type),r:frnd(0,TAU),j:frnd(0,1)});muzzleSmoke(fx,0.74,fz,sa,ca,wd.pel>1?5:sil?1:BT(w.type)==='m16'?3:2);
 sfx(isP&&quietPistol(w)?'silenced':wd.snd,isP?1:clamp(1.15-Math.hypot(c.x-g.player.x,c.z-g.player.z)/18,0.2,1));
 if(w.type!=='double'&&w.type!=='shotgun'&&!wd.cyc)gib(c.x+ca*0.2,0.72,c.z-sa*0.2,ca*rnd(1.5,2.5),rnd(1.5,2.5),-sa*rnd(1.5,2.5),wd.pel>1?[0.04,0.04,0.08]:[0.03,0.03,0.06],wd.pel>1?[0.8,0.15,0.15]:[0.85,0.65,0.25],true);
 if(isP){rumble(wd.pel>1?0.6:0.12,wd.pel>1?0.8:0.35,wd.pel>1?150:60);shake(wd.kick*1.2);g.cam.kx-=sa*wd.kick*0.6;g.cam.kz-=ca*wd.kick*0.6;if(isP&&g.onAir)g.airShots=(g.airShots||0)+1;{const L=isP?gunLoud(w,g):wd.loud;alertNoise(c.x,c.z,L*(isP&&g.onAir?2.5:1),isP?'p':'');if(L>=10)g.loudShot=1;}}}
function throwWeapon(p){const w=p.weapon;if(!w)return;p.weapon=null;const sa=Math.sin(p.a),ca=Math.cos(p.a);if(kitOn(p)){G.hand=null;p.rl=null;autoDraw(p);}
 G.items.push({x:p.x+sa*0.3,z:p.z+ca*0.3,type:w.type,ammo:w.ammo,vx:sa*15,vz:ca*15,rot:p.a,flying:true,fresh:false,flyT:0,lure:1});sfx('throw');p.cd=0.25;p.atkT=p.atkDur=0.15;}
/* ================= SLOTS (W6c) =================
   In a job the held weapon is the truth: its place in G.live (guns[G.hand] or melee) is empty while it is in hand, and holster() puts it back.
   G.hand = 0|1 (gun slot), 'melee', or null (fists). */
const kitOn=p=>!!(G&&G.live&&!G.def.hub&&p===G.player);
function dropAt(p,type,ammo){G.items.push({x:p.x,z:p.z,type,ammo,vx:rnd(-1,1),vz:rnd(-1,1),rot:rnd(0,TAU),flying:false,fresh:false,flyT:0});}
function holster(p){const L=G.live,h=G.hand,w=p.weapon;p.rl=null;p.burstQ=0;
 if(w){const wd=WD[w.type];
  if(wd.melee){if(L.melee)dropAt(p,L.melee,0);L.melee=w.type;}
  else{const s=typeof h==='number'&&!L.guns[h]?h:!L.guns[L.active]?L.active:!L.guns[1-L.active]?1-L.active:-1;let mag=Math.max(0,w.ammo|0);
   if(mag>wd.mag){poolAdd(L,wd.cal,mag-wd.mag);mag=wd.mag;}if(s<0)dropAt(p,w.type,mag);else L.guns[s]={type:w.type,mag};}}
 p.weapon=null;G.hand=null;}
function drawHand(p,h){const L=G.live;if(h===G.hand)return false;
 if(h==='melee'?!L.melee:typeof h==='number'?!L.guns[h]:h!==null)return false;
 holster(p);if(h==='melee'){p.weapon={type:L.melee,ammo:0};L.melee=null;}else if(h!==null){const s=L.guns[h];p.weapon={type:s.type,ammo:s.mag};L.guns[h]=null;L.active=h;}
 G.hand=h;p.cd=Math.max(p.cd,hasMod('sling')?0.08:0.3);p.bloom=0;sfx('blip');popup(p.x,p.z,p.weapon?WD[p.weapon.type].name:'FISTS','#2de2e6');
 if(p.weapon&&p.weapon.ammo<=0)reloadStart(p);return true;}
/* what the switch cycles through: gun slots, then melee; bare fists only when there is nothing else to switch to */
function handOpts(){const L=G.live,o=[];for(const i of [0,1])if(L.guns[i]||G.hand===i)o.push(i);if(L.melee||G.hand==='melee')o.push('melee');if(o.length<2)o.push(null);return o;}
function cycleHand(p){const o=handOpts();if(o.length<2)return false;return drawHand(p,o[(o.indexOf(G.hand)+1)%o.length]);}
/* slot 3 (melee) stays hidden until there is a melee weapon to put in it: carried, in hand, or waiting in the locker. Derived, nothing saved. */
function slot3On(){const L=G&&G.def&&!G.def.hub&&G.live;if(L&&(L.melee||G.hand==='melee'))return true;const p=myProg(),k=p&&p.kit;
 return !!(k&&k.melee)||!!(p&&p.locker&&Array.isArray(p.locker.items)&&p.locker.items.some(i=>i&&WD[i.type]&&WD[i.type].melee));}
function slotHand(p,n){const L=G.live;if(n===3&&!slot3On())return false;return drawHand(p,n===1?0:n===2?1:L.melee||G.hand==='melee'?'melee':null);}
/* once the hand is empty (thrown, last knife gone) the next thing in the kit comes out: active gun, other gun, melee */
function autoDraw(p){const L=G.live;for(const h of [L.active,1-L.active,'melee'])if(h==='melee'?L.melee:L.guns[h]){drawHand(p,h);return true;}return false;}
/* a gun in hand holds one magazine; extra rounds it came with go to the matching pool, up to capacity.
   In a job the new weapon takes its kit place: melee replaces melee, a gun takes a free slot or replaces the active gun (the replaced one is dropped). */
function takeWeapon(p,type,ammo){const wd=WD[type];
 if(kitOn(p)){const L=G.live;holster(p);let h;
  if(wd.melee){if(L.melee)dropAt(p,L.melee,0);L.melee=null;h='melee';}
  else{const a=L.active;h=!L.guns[a]?a:!L.guns[1-a]?1-a:a;if(L.guns[h]){dropAt(p,L.guns[h].type,L.guns[h].mag);L.guns[h]=null;}L.active=h;}
  G.hand=h;}
 p.weapon={type,ammo};p.bloom=0;p.rl=null;if(!wd.melee&&wd.mag&&ammo>wd.mag){p.weapon.ammo=wd.mag;if(G.live)poolAdd(G.live,wd.cal,ammo-wd.mag);}}
/* ================= RELOAD (W6c) =================
   A reload tops the magazine up from the caliber pool after WD.rl seconds; one press inside the active window (WD.ar) finishes it at once,
   a press anywhere else jams it (slower) and locks further tries. Attacks wait for it; switching or dropping the gun cancels it. */
function reloadStart(p){const w=p.weapon,L=G.live;if(!w||!L||p.rl)return false;const wd=WD[w.type];if(!reloadNeed(w.type,w.ammo,L.pool[wd.cal]))return false;
 p.rl=reloadNew(w.type);if(mastLv(w.type)>=2)for(const q of ['dur','ar0','ar1'])p.rl[q]*=0.75;p.rl.w=w;p.burstQ=0;if(GBUF)rlStep(p.rl,w.type);else sfx('blip');return true;}
function reloadDone(p){const r=p.rl,w=r.w,wd=WD[w.type],L=G.live;p.rl=null;const n=reloadNeed(w.type,w.ammo,L.pool[wd.cal]);L.pool[wd.cal]=(L.pool[wd.cal]|0)-n;w.ammo+=n;p.cd=Math.max(p.cd,0.1);if(!rlFinish(r,w.type))sfx('pick');}
function reloadTick(p,dt){const r=p.rl;if(!r)return;if(r.w!==p.weapon||!G.live){p.rl=null;return;}r.t+=dt;if(r.t>=r.dur)reloadDone(p);else rlStep(r,r.w.type);}
function reloadInput(p){if(p.rl){const res=reloadPress(p.rl);if(res==='hit'){popup(p.x,p.z,'PERFECT','#7dff9a');reloadDone(p);}else if(res==='jam'){popup(p.x,p.z,'JAMMED','#ff8a95');if(!gunDry(p.rl.w.type))sfx('throw');}return;}
 const w=p.weapon,wd=w&&WD[w.type];if(!reloadStart(p)&&wd&&!wd.melee&&isCal(wd.cal)&&w.ammo<wd.mag&&!(G.live.pool[wd.cal]>0))popup(p.x,p.z,'NO '+CAL[wd.cal].name,'#ff8a95');}
/* ================= GORE + REAL EXECUTIONS ================= */
const GORE=()=>SET.gore!=='normal';
function limbGib(e,limb,dir){const world=G,L=e.look||{},sc=(e.sc||1)*0.74,sk=L.skin||[0.8,0.6,0.5],arm=limb==='armL'||limb==='armR',sd=(limb==='armL'||limb==='legL')?1:-1;
 const ca=Math.cos(e.a),sa=Math.sin(e.a),ox=sd*(arm?0.3:0.12)*sc,x=e.x+ca*ox,z=e.z-sa*ox,y=arm?1.2*sc:0.5*sc;
 const v=[dir[0]*rnd(3,6)+ca*sd*rnd(1,3),rnd(3,6),dir[1]*rnd(3,6)-sa*sd*rnd(1,3)];
 if(arm){const c=(L.tank||L.tee)?sk:(L.jacket||[0.3,0.3,0.3]);gib(x,y,z,v[0],v[1],v[2],[0.1*sc,0.44*sc,0.1*sc],c,false);gib(x,y-0.2,z,v[0]*1.1,v[1]*0.9,v[2]*1.1,[0.07*sc,0.09*sc,0.07*sc],L.gloves||sk,false);}
 else{gib(x,y,z,v[0]*0.8,v[1]*0.8,v[2]*0.8,[0.13*sc,0.58*sc,0.13*sc],L.pants||[0.2,0.2,0.2],false);gib(x,0.06,z,v[0]*0.7,v[1]*0.6,v[2]*0.7,[0.09*sc,0.07*sc,0.2*sc],L.shoes||[0.1,0.1,0.1],false);}
 for(let i=0;i<4;i++)gib(x,y,z,v[0]*rnd(0.4,1)+rnd(-1,1),rnd(1,4),v[2]*rnd(0.4,1)+rnd(-1,1),[rnd(0.04,0.08),rnd(0.03,0.06),rnd(0.04,0.08)],i%2?[0.75,0.12,0.16]:[0.5,0.03,0.05],false);
 bloodBurst(x,y,z,dir,30,4.5);addFloorDecal(x+dir[0]*0.6,z+dir[1]*0.6,rnd(0.6,1.0),rnd(0,TAU),8,bloodTint());
 for(let k=1;k<=4;k++)setTimeout(()=>{if(G===world)bloodBurst(x,0.2,z,[ca*sd,-sa*sd],6,2.2);},k*160);}
function dismember(e,type,dir){if(!GORE()||e.boss)return;e.sev=e.sev||{};const pick2=a=>a[Math.random()*a.length|0];const limbs=['armL','armR','legL','legR'];
 const sh=type==='shotgun'||type==='double',pd=Math.hypot(G.player.x-e.x,G.player.z-e.z);let n=0;
 if(sh)n=pd<3.2?(Math.random()<0.5?2:1):(pd<5?1:0);else if(type==='machete')n=Math.random()<0.55?1:0;else if(type==='revolver')n=Math.random()<0.35?1:0;else if(type==='m16'||type==='door')n=Math.random()<0.15?1:0;else if(type==='bat')n=Math.random()<0.2?1:0;
 for(let i=0;i<n;i++){const l=pick2(limbs.filter(q=>!e.sev[q]));if(!l)break;e.sev[l]=1;limbGib(e,l,dir);}
 if(sh&&pd<2.6&&Math.random()<0.6)headPop(e,dir);if(type==='machete'&&Math.random()<0.35)headPop(e,dir);}
function execute(p,e){const g=G,w=p.weapon,wt=w?w.type:'fists',wd=WD[wt],gun=!!(w&&!wd.melee&&w.ammo>0);
 const kind=gun?'gun':BT(wt)==='bat'?'bat':wt==='knife'?'knife':BT(wt)==='machete'?'machete':'fists',sp=CHARS[selIdx].id==='don'?0.55:1;
 const plan={gun:[[0.42,'bang']],bat:[[0.3,'smash'],[0.66,'final']],knife:[[0.16,'stab'],[0.32,'stab'],[0.48,'stab'],[0.66,'final']],machete:[[0.38,'chop']],fists:[[0.14,'punch'],[0.36,'punch'],[0.58,'punch'],[0.82,'final']]}[kind];
 p.ex={e,kind,wt,t:0,ev:plan.map(q=>[q[0]*sp,q[1]]),dur:(plan[plan.length-1][0]+0.3)*sp};p.exec=p.ex.dur;p.vx=p.vz=0;p.cd=0.3;e.down=Math.max(e.down,6);e.execd=true;e.state='chase';
 popup(e.x,e.z+0.5,'EXECUTION','#ff3a4a');if(gun)sfx('pick');}
function updateExec(p,dt){const x=p.ex,e=x.e,g=G;x.t+=dt;p.vx=p.vz=0;p.exec=Math.max(p.exec,0.05);
 const hx=e.alive?e.x+Math.sin(e.a)*0.62:e.x-Math.sin(e.a)*0.62,hz=e.alive?e.z+Math.cos(e.a)*0.62:e.z-Math.cos(e.a)*0.62;
 const dx=hx-p.x,dz=hz-p.z,d=Math.hypot(dx,dz)||1,dir=[dx/d,dz/d];p.a=Math.atan2(dx,dz);
 if(d>0.75){p.x+=dir[0]*Math.min(d-0.75,dt*4);p.z+=dir[1]*Math.min(d-0.75,dt*4);}
 const gore=GORE();
 while(x.ev.length&&x.t>=x.ev[0][0]){const k=x.ev.shift()[1];
  if(k==='punch'||k==='stab'||k==='smash'){p.atkT=p.atkDur=0.16;if(x.kind==='fists')p.jab=!p.jab;sfx(x.kind==='fists'?'hit_fists':'hit_'+x.wt);sfx('punch');
   bloodBurst(hx,0.25,hz,dir,gore?(k==='smash'?30:18):8,k==='smash'?3.5:2.4);addFloorDecal(hx+rnd(-0.3,0.3),hz+rnd(-0.3,0.3),rnd(0.25,0.55),rnd(0,TAU),10,bloodTint());shake(k==='smash'?0.3:0.16);rumble(0.4,0.6,80);g.freeze=0.03;}
  else{p.atkT=p.atkDur=0.2;
   if(x.kind==='gun'){const w=p.weapon;if(w&&w.ammo>0){w.ammo--;const wd=WD[w.type];sfx(wd.snd);alertNoise(p.x,p.z,wd.loud,'p');g.flashes.push({x:p.x+dir[0]*0.6,y:0.45,z:p.z+dir[1]*0.6,t:0.08,big:true,sil:w.type==='silenced',a:Math.atan2(dir[0],dir[1]),k:flashKind(w.type),r:frnd(0,TAU),j:frnd(0,1)});if(w.type==='shotgun')p.pumpAt=g.T;}}
   else{sfx('hit_'+(x.kind==='fists'?'fists':x.wt));sfx('splat');}
   if(e.alive){killEnemy(e,'exec',dir);g.execs++;}
   const pop=x.kind==='gun'||x.kind==='machete'||x.kind==='bat'||gore||(x.kind==='fists'&&CHARS[selIdx].id==='consigliere');
   if(pop)headPop(e,dir);bloodBurst(hx,0.3,hz,dir,gore?70:30,4);addFloorDecal(hx,hz,rnd(1.0,1.5),rnd(0,TAU),8,bloodTint());if(x.kind==='gun'||gore)wallSplat(hx,hz,dir,gore?2:1);
   shake(0.45);rumble(0.9,1,200);g.freeze=0.14;}}
 if(x.t>=x.dur){p.ex=null;p.exec=0.05;}}
function playerAttack(p){const g=G,w=p.weapon,ch=CHARS[selIdx];if(p.rl)return;if(w&&!WD[w.type].melee&&!WD[w.type].toss&&w.ammo<=0){gunDry(w.type);if(reloadStart(p))return;}{let tg=null,bd=1.15;for(const e of g.enemies){if(e.alive&&e.down>0){const d=Math.hypot(e.x-p.x,e.z-p.z);if(d<bd){bd=d;tg=e;}}}if(tg&&!(w&&!WD[w.type].melee&&w.ammo<=0)){execute(p,tg);return;}}
 if(w&&!WD[w.type].melee){if(w.ammo<=0){throwWeapon(p);return;}const wd=WD[w.type];
  if(wd.burst3){fireGun(p,w,true);p.burstQ=Math.min(2,w.ammo);p.burstT=0.065;p.cd=wd.cd;}else fireGun(p,w,true);if(w.ammo<=0&&p.weapon===w)reloadStart(p);return;}
 const wd=WD[w?w.type:'fists'];let tgt=null,best=1.15;

 p.atkT=p.atkDur=w?0.22:0.16;p.cd=wd.cd;if(!w)p.jab=!p.jab;sfx(wd.snd);best=wd.range+0.3+Dd().lunge+0.15*pk('grip')+(p.sprinting?0.4:0);tgt=null;const arc=wd.arc||1.0;
 for(const e of g.enemies){if(!e.alive||e.down>0)continue;const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d<best&&Math.abs(angDiff(p.a,Math.atan2(dx,dz)))<arc&&los(p.x,p.z,e.x,e.z)){best=d;tgt=e;}}
 if(tgt){const dx=tgt.x-p.x,dz=tgt.z-p.z,d=Math.hypot(dx,dz)||1,dir=[dx/d,dz/d];p.a=Math.atan2(dx,dz);if(d>wd.range*0.8){p.vx+=dir[0]*7;p.vz+=dir[1]*7;}
  if(wd.kill||ch.id==='consigliere'){sfx('hit_'+(w?(SFX['hit_'+w.type]?w.type:BT(w.type)):'fists'));hitEnemy(tgt,w?w.type:'fists',dir,2);}else if(g.fists&&(tgt.body==='fat'||tgt.body==='big'||tgt.boss)){sfx('hit_fists');hitEnemy(tgt,'fists',dir,1);}else if(tgt.body==='fat'||tgt.body==='big'||tgt.boss)stagger(tgt,dir);else knockdown(tgt,dir);}}
function nearItem(p){let best=null,bd=0.95;for(const it of G.items){if(it.flying)continue;const d=Math.hypot(it.x-p.x,it.z-p.z);if(d<bd){bd=d;best=it;}}return best;}
function playerGrab(p){const g=G;const best=nearItem(p);if(arenaBuy(p,best)||objGrab(p,best)||craneLever(p)||routeUse(p))return;
 if(best){if(p.weapon&&!kitOn(p))dropAt(p,p.weapon.type,p.weapon.ammo);
  g.items.splice(g.items.indexOf(best),1);let ammo=best.ammo;if(best.fresh&&WD[best.type].ammo)ammo=Math.round(ammo*(CHARS[selIdx].id==='don'?1.5:1)*(1+0.25*pk('pockets')));takeWeapon(p,best.type,ammo);sfx('pick');}
 else if(p.weapon)throwWeapon(p);}
function playerPerk(p){if(CHARS[selIdx].id!=='money'||p.perkCD>0)return;const g=G;let d=6;if(!touchMode&&mouse.active)d=clamp(Math.hypot(g.aimX-p.x,g.aimZ-p.z),1.5,7);
 const sa=Math.sin(p.a),ca=Math.cos(p.a);let tx=p.x,tz=p.z;for(let s=0;s<d;s+=0.1){const nx=p.x+sa*s,nz=p.z+ca*s;if(blockedAt(tx,tz,nx,nz))break;tx=nx;tz=nz;}
 g.cash.push({sx:p.x,sz:p.z,x:p.x,z:p.z,tx,tz,t:0,landed:false,life:5});p.perkCD=6;sfx('throw');}

