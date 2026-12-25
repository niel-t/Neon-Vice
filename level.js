'use strict';
/* Split out of index.html's inline script (C10): building a floor from its map (loadLevel), props and decor, arrivals, geometry helpers, effects.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
if(!gl)throw new Error('no webgl');/* no WebGL: stop here too, so the page shows the one clear error instead of a chain of missing names */
/* ================= LEVEL ================= */
function makeChar(x,z,look,isP){return{x,z,vx:0,vz:0,a:0,r:0.28,look,alive:true,down:0,walk:0,atkT:0,atkDur:0.2,cd:0,weapon:null,player:isP,wounds:[],headless:false,fountain:0,alertT:0,qT:0,pvis:false};}
const ARCH={
 bruiser:{body:'fat',f:L=>{const c=hex(pick([0xf2f2f2,0xd8d0b8,0x2a2a30]));Object.assign(L,{tank:true,jacket:c,shirt:c,chain:true,tattoo:true,hs:pick([null,'buzz']),stache:Math.random()<0.5,pants:hex(0x34497a),boots:true});}},
 punk:{body:'thin',f:L=>{const c=hex(pick([0x1a1a1a,0x8a1a2a,0x2a2a6a]));Object.assign(L,{tee:true,ripped:true,jacket:c,shirt:c,hs:'mohawk',hair:hex(pick([0xff2d95,0x2de2e6,0x9cff57,0xffe14f])),chain:true,wallet:true,pants:hex(0x1a1a22),boots:true,bands:true});}},
 butcher:{body:'fat',f:L=>{Object.assign(L,{tee:true,jacket:hex(0xe8e8e8),shirt:hex(0xe8e8e8),apron:hex(0xdcd8d0),gloves:hex(0xe0c020),hs:null,hat:'beanie',hatC:hex(0x6a1a1a),pants:hex(0x2a2a30),boots:true,stache:true});}},
 hitman:{body:'thin',f:L=>{Object.assign(L,{jacket:hex(0x101014),shirt:hex(0xf0f0f0),tie:hex(0x101014),hs:'slick',hair:hex(0x101010),shades:true,gloves:hex(0x101014),pants:hex(0x101014),shoes:hex(0x08080a)});}},
 mobster:{body:'normal',f:L=>{const c=hex(pick([0x3a3a44,0x2a2238,0x4a3a2a]));Object.assign(L,{jacket:c,torsoTile:30,legTile:30,shirt:hex(0xf0e8d8),tie:hex(pick([0xc02030,0xd0a020])),hat:'fedora',hatC:hex(0x1a1a20),stache:true,pants:c,shades:false,watch:true});}},
 biker:{body:'mix',f:L=>{Object.assign(L,{jacket:hex(0x1a1410),vest:hex(0x3a2a1a),shirt:hex(0x2a2a30),hat:'bandana',hatC:hex(pick([0xc02030,0x2a4aa0,0x1a1a1a])),shades:true,pants:hex(0x2a3a5a),boots:true,chain:true,beard:hex(pick([0x3a2416,0x6b4a2a,0x9a9a9a]))});}},
 bodyguard:{body:'big',f:L=>{Object.assign(L,{jacket:hex(0x15151a),shirt:hex(0xf0f0f0),tie:hex(0x15151a),hs:'buzz',shades:true,earpiece:true,pants:hex(0x15151a),shoes:hex(0x08080a)});}},
 merc:{body:'normal',f:L=>{Object.assign(L,{jacket:[1,1,1],torsoTile:31,legTile:31,pants:[1,1,1],vest:hex(0x2a3020),pouches:true,hat:'beanie',hatC:hex(0x1a1a1a),shades:Math.random()<0.5,gloves:hex(0x1a1a1a),boots:true,shirt:hex(0x3a4030)});}},
 dealer:{body:'normal',f:L=>{const t=pick([[1,1,1],[0.6,0.9,1],[1,0.92,0.6],[0.7,1,0.75]]);Object.assign(L,{tee:true,torsoTile:29,jacket:t,shirt:t,aviators:true,chain:true,medallion:true,watch:true,pants:hex(0xe8e0d0),shoes:hex(0xf0f0f0),hs:pick(['slick','big','normal'])});}},
 disco:{body:'mix',f:L=>{const c=hex(pick([0xff4fa6,0xffb347,0xb04fff,0x2ad1c9]));Object.assign(L,{tee:true,jacket:c,shirt:c,medallion:true,flares:true,pants:hex(pick([0xf0f0f0,0x1a1a1a,0xc02030])),hs:'big',stache:Math.random()<0.6});}},
 bouncer:{body:'big',f:L=>{Object.assign(L,{tee:true,jacket:hex(0x111114),shirt:hex(0x111114),staff:true,hs:'buzz',earpiece:true,tattoo:true,pants:hex(0x1a1a22),boots:true});}},
};
/* W9d female variants: cosmetic only, applied to normal/thin archetypes so body tier, hp, speed and label stay the archetype's. armor/helmet here are look-only (no damage absorption) - gameplay armour is W8's. */
const FEMHS=['long','long','big'],FEMHAIR=[0x101010,0xe8c860,0x6a3a1a,0xa5532a,0x2a1a10,0xc84a2a];
 /* deterministic per look and draws nothing from Math.random, so the seeded level stream (world parity) is untouched */
const lookRng=L=>{let h=2166136261;const s=JSON.stringify(L);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};};
const FEMV={
 punk:(L,r,pk)=>{Object.assign(L,{crop:r()<0.6,hs:pk(['mohawk','big']),skirt:r()<0.4?0.3:0});},
 hitman:(L,r,pk)=>{Object.assign(L,{tie:null,pads:true,heels:true,hs:'long',hair:hex(pk([0x101010,0xe8c860,0x2a1a10]))});},
 mobster:(L,r,pk)=>{Object.assign(L,{tie:null,pads:true,heels:true,skirt:r()<0.5?0.42+r()*0.13:0,hs:pk(FEMHS),hair:hex(pk(FEMHAIR)),hat:r()<0.4?'fedora':null,shades:r()<0.5});},
 merc:(L,r,pk)=>{Object.assign(L,{armor:pk(['vest','plate']),armorC:L.vest,hat:null,helmet:r()<0.5?'pasgt':null,hs:'long',hair:hex(pk(FEMHAIR))});},
 dealer:(L,r,pk)=>{Object.assign(L,{crop:r()<0.5,heels:true,skirt:r()<0.4?0.36+r()*0.12:0,hs:pk(FEMHS),hair:hex(pk(FEMHAIR))});},
 disco:(L,r,pk)=>{Object.assign(L,{heels:true,skirt:r()<0.6?0.4+r()*0.12:0,crop:r()<0.3,hs:'big',hair:hex(pk(FEMHAIR))});}};
const KIND_ARCH={none:['bruiser'],noneClub:['disco','bouncer','disco'],bat:['bruiser','bouncer'],knife:['punk'],machete:['butcher'],pistol:['mobster','hitman'],silenced:['hitman'],shotgun:['biker'],double:['biker','bodyguard'],smg:['punk','dealer'],m16:['merc','bodyguard'],dual:['dealer','hitman'],revolver:['mobster','biker']};
function thugLook(kind,bodyOverride,lvl){
 const skins=[0xf0c8a0,0xd9a37c,0xa8744f,0x7a5236,0x5a3a26,0xe8b890],hairs=[0x1a1410,0x3a2416,0x6b4a2a,0x101010,0xb08a50,0xc8c0b0];
 const list=kind?(KIND_ARCH[kind]||KIND_ARCH[BT(kind)]||KIND_ARCH.none):((lvl===1)?KIND_ARCH.noneClub:KIND_ARCH.none);const an=pick(list),A0=ARCH[an];
 const L={skin:hex(pick(skins)),jacket:[1,1,1],shirt:[1,1,1],pants:hex(0x26262c),shoes:hex(0x111114),hs:pick(['normal','normal','slick',null]),arch:an};
 L.hair=hex(pick(hairs));A0.f(L);if(!L.hs)L.hair=L.hair&&L.hs===null?null:L.hair;if(L.hs===null)L.hair=null;else if(!L.hair)L.hair=hex(pick(hairs));
 if(L.hat&&(L.hs==='mohawk'||L.hs==='big'))L.hs='normal';
 if(L.apron){L.apronSplats=[];for(let i=0;i<6;i++)L.apronSplats.push([rnd(-0.14,0.14),rnd(0.3,0.62),rnd(0.03,0.07)]);}
 let body=bodyOverride||A0.body;if(body==='mix')body=Math.random()<0.45?'fat':'normal';
 if(FEMV[an]&&(body==='normal'||body==='thin')){const r=lookRng([L,body]),pk=a=>a[r()*a.length|0];if(r()<0.3){FEMV[an](L,r,pk);Object.assign(L,{fem:true,stache:false,beard:null,stubble:false,scar:false});if(L.hat&&(L.hs==='mohawk'||L.hs==='big'))L.hs='long';if(!L.hair)L.hair=hex(pk(FEMHAIR));}}
 if(L.fem){L.bw=body==='thin'?0.8:0.88;L.bd=body==='thin'?0.8:0.86;L.bh=body==='thin'?1.05:1.0;}else if(body==='fat'){L.bw=1.5;L.bd=1.42;L.bh=0.98;L.belly=true;}else if(body==='thin'){L.bw=0.7;L.bd=0.76;L.bh=1.13;}else if(body==='big'){L.bw=1.2;L.bd=1.12;L.bh=1.1;}
 if(!L.fem&&['bruiser','biker','butcher','bouncer'].includes(an)&&Math.random()<0.7)L.stubble=true;if(an==='bruiser'&&Math.random()<0.6)L.scar=true;if(an==='bouncer'||an==='bruiser')L.wraps=Math.random()<0.6;
 L.body=body;return L;}
const BOSSNAME="VICTOR 'THE SHARK' MOREAU";const bossDef=()=>G&&(G.turf&&G.turf.boss||G.def&&G.def.boss)||null;const bossName=()=>(bossDef()||{}).name||BOSSNAME;
const BOSSLOOK=()=>({skin:hex(0xd9a37c),jacket:hex(0xf2e6c8),shirt:hex(0xc0182a),pants:hex(0xf2e6c8),shoes:hex(0x5a3a22),hair:hex(0x101010),hs:'slick',stache:true,shades:true,chain:true,cigar:true,watch:true,bw:1.35,bd:1.3,bh:1.0,belly:true});
function isW(c){return c==='#'||c===' ';}
function loadLevel(i,dOver,staged=false){const arrI=ARR_GO;ARR_GO=null;
 const def=dOver||LEVELS[i],grid=WORLD.buildGrid(def,levelIdx,{paletteSize:PASTEL.length}),{W,H,rows}=grid;
 const g=Object.assign(grid,{enemies:[],items:[],bullets:[],parts:[],gibs:[],decals:[],decalDirty:true,pools:[],doors:grid.doorSpecs.map(d=>({...d,th:0,w:0,pusher:''})),lights:[],flashes:[],cash:[],popups:[],car:{x:0,z:0},cleared:false,done:false,time:0,score:0,combo:0,comboT:0,maxCombo:0,kills:0,execs:0,shots:0,hits:0,freeze:0,shake:0,flash:0,flashC:[1,0,0],flow:new Int16Array(W*H),nflow:new Int16Array(W*H),flowT:0,deadT:0,aimX:0,aimZ:0,cam:{x:0,z:0,kx:0,kz:0},staticB:Object.assign(new Batch(),{round:0.45}),decalB:new Batch(),T:0,hitT:0,killedBy:'',radar:null,deco:[],npcs:[],trigs:[],hint:null,hurtT:0,kb:{},heads:0,kc:0,cpulse:0,lv:0,lvT:0});
 G=g;
 const ch=(x,z)=>(x<0||z<0||x>=W||z>=H)?' ':rows[z][x];
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){const c=ch(x,z);
  const lg=def.legend&&def.legend[c];
  if(lg){const ii=z*W+x,cx=x+0.5,cz=z+0.5;
   if(lg.w)continue;
   if(lg.trig)g.trigs.push({x:cx,z:cz,t:lg.trig});
   if(lg.light==='warm')g.lights.push({x:cx,y:1.7,z:cz,r:5,c:[1,0.8,0.55]});else if(lg.light==='neon')g.lights.push({x:cx,y:1.6,z:cz,r:5,c:NEON[g.lights.length%4]});
   if(lg.lamp){g.deco.push({t:'lamp',x,z});g.lights.push({x:cx,y:2.1,z:cz,r:5,c:[1,0.72,0.42]});}
   if(lg.npc){const n=makeChar(cx,cz,NPCLOOK[lg.npc](),false);n.kind=lg.npc==='lady'?'guest':lg.npc;n.state='idle';n.a=n.a0=0;n.r=0.3;n.body=n.look.body;if(n.kind==='smoker'){/* the door guard stands beside the front door with his back to the wall (no chair any more) */const wl=q=>'#W|R'.includes(q||'#');if(!wl(ch(x,z-1))&&wl(ch(x,z+1)))n.a=n.a0=Math.PI;}g.npcs.push(n);}
   continue;}
  if(isW(c))continue;
  const cx=x+0.5,cz=z+0.5;
  if(FURN[c]){if(c==='L')g.lights.push({x:cx,y:1.4,z:cz,r:4,c:[1,0.72,0.42]});continue;}
  if(c==='P'){const p=makeChar(cx,cz,LOOKS[CHARS[selIdx].id],true);p.a=Math.PI;p.armor=CHARS[selIdx].id==='consigliere'?1:0;p.perkCD=0;p.exec=0;p.armorT=0;p.bloom=0;p.burstQ=0;p.burstT=0;p.hp=p.maxhp=Dd().hp+pk('tough');p.lastHurt=0;
     g.player=p;}
  else if(c==='C'){g.car={x:cx,z:cz};}
  else if(c==='@'){g.disco={x:cx,z:cz};}
  else if(c==='*'){g.lights.push({x:cx,y:1.6,z:cz,r:5.5,c:NEON[g.lights.length%4]});}
  else if(c==='D')continue;
  else if(c in EKIND||c==='X')makeEnemy(g,def,i,c==='X'?(def.boss&&def.boss.weapon===null?null:(def.boss&&def.boss.weapon)||'m16'):EKIND[c],c==='X',cx,cz);
  else if(c in IKIND)makeItem(g,IKIND[c],cx,cz);
 }
 markZones(g);if(!def.hub&&!staged)addHazards(g,i);applyMods();if(!def.hub){assignKinds(g,i);applyArsenal(g,i);applyNgp(g,i);applyNight(g,i);applyChal(g,i);if(!staged)vhsReset();applyTwist(g);applyCrowd(g,i);applyRep(g,i);applyRoutes(g,i);}
 if(staged){g.fans=[];g.pool=new Uint8Array(W*H);g.glass=new Uint8Array(W*H);g.nades=[];}
 if(def.hub)hubSetup(g);g.lights.push({x:g.car.x,y:0.3,z:g.car.z,r:3,c:[1,0.2,0.7]});if(arrI!==null&&!def.hub)arriveSetup(g,arrI);dressStreet(g);buildStatic(g);buildRadar(g);g.cam.x=g.player.x;g.cam.z=g.player.z-1;computeFlow();return g;
}
/* k = weapon type (null = unarmed); same random-call order as the original inline grid spawn */
function makeEnemy(g,def,i,k,boss,cx,cz,a){const L0=boss?(def.boss?def.boss.look():BOSSLOOK()):thugLook(k,null,i);if(!boss)turfLook(L0);const body=boss?(def.boss?'normal':'boss'):L0.body;if(!boss&&def.hawaii){const hc=hex(pick([0xff6fae,0x2de2e6,0xffd36b,0x7dff9a,0xff8a3a]));L0.shirt=hc;L0.jacket=hc;L0.tee=true;L0.torsoTile=29;}if(!boss&&def.hardhat&&(!k||k==='bat'||k==='shotgun'||k==='machete'||k==='knife')){L0.hat=null;L0.helmet='pasgt';L0.helmetC=[0.95,0.78,0.1];}
 const e=makeChar(cx,cz,L0,false);e.body=body;e.hp=(body==='fat'||body==='big')?2:boss?Math.round(((def.boss&&def.boss.hp)||16)*(SET.diff==='hard'?1.25:1)):1;e.maxhp=e.hp;e.spd=body==='fat'?0.72:body==='big'?0.92:body==='thin'?1.25:boss?0.7:1;e.rmul=body==='thin'?0.8:1;if(body==='fat')e.r=0.36;if(body==='thin')e.r=0.24;if(body==='big')e.r=0.33;if(boss){e.boss=true;e.sc=def.boss?1.12:1.3;e.r=0.42;g.boss=e;if(def.boss){e.lex=!!def.boss.lex;e.vale=!!def.boss.vale;e.cardinal=!!def.boss.cardinal;}}e.weapon=k?{type:k,ammo:99}:null;e.a=pick([0,Math.PI/2,Math.PI,-Math.PI/2]);if(a!==undefined)e.a=a;
 const melee=!k||WD[k].melee;e.state=Math.random()<(melee?0.6:0.3)?'patrol':'idle';e.pa=e.a;e.ta=e.a;e.turnT=rnd(1,4);e.pauseT=0;e.react=0;e.wind=0;e.id=g.enemies.length;e.pers=pick(['rush','careful','flank','flank']);e.seeT=99;e.lkx=cx;e.lkz=cz;e.burst=0;e.searchT=0;g.enemies.push(e);return e;}
function makeItem(g,t,cx,cz){const it={x:cx,z:cz,type:t,ammo:WD[t].ammo||0,vx:0,vz:0,rot:rnd(0,TAU),flying:false,fresh:true,flyT:0};g.items.push(it);return it;}
function furnBox(B,m,c,uv){B.box(m,c,false,uv);}
function buildFurniture(B,g,x,z,f){if(act3Furn(B,g,x,z,f)||act4Furn(B,g,x,z,f)||act45Furn(B,g,x,z,f))return;const cx=x+0.5,cz=z+0.5,W=g.W;const same=(ox,oz)=>g.furn[(z+oz)*W+x+ox]===f;
 const wallDir=()=>{for(const [ox,oz,a] of [[0,-1,0],[0,1,Math.PI],[-1,0,Math.PI/2],[1,0,-Math.PI/2]])if(isSolid(x+ox,z+oz))return a;return 0;};
 if(f===1){furnBox(B,TRS(cx,0.72,cz,0,0.96,0.07,0.96),[1,1,1],TUV[4]);for(const [ox,oz] of [[-0.4,-0.4],[0.4,-0.4],[-0.4,0.4],[0.4,0.4]])if(!(same(Math.sign(ox),0)&&same(0,Math.sign(oz))))furnBox(B,TRS(cx+ox,0.35,cz+oz,0,0.07,0.7,0.07),hex(0x3a2212));
  if(((x*3+z*5)%4)===0){furnBox(B,TRS(cx+0.15,0.8,cz-0.1,0.3,0.22,0.02,0.3),hex(0xf2efe6));furnBox(B,TRS(cx-0.2,0.8,cz+0.15,0,0.08,0.1,0.08),hex(0x8b2c2c));}}
 else if(f===2){furnBox(B,TRS(cx,0.48,cz,0,1.0,0.96,0.9),[0.7,0.7,0.7],TUV[13]);furnBox(B,TRS(cx,0.99,cz,0,1.02,0.06,0.96),hex(0x2a170e));
  if((x+z)%2===0){furnBox(B,TRS(cx-0.2,1.12,cz,0,0.07,0.2,0.07),hex(0x2f7a3a));furnBox(B,TRS(cx+0.15,1.1,cz+0.1,0,0.07,0.16,0.07),hex(0x8a5a1a));}}
 else if(f===3){const a=wallDir();const col=hex(g.def.sofa);furnBox(B,TRS(cx,0.22,cz,a,0.96,0.42,0.9),col);const bx=-Math.sin(a)*0.36,bz=-Math.cos(a)*0.36;furnBox(B,TRS(cx+bx,0.55,cz+bz,a,0.96,0.5,0.2),col.map(v=>v*0.85));}
 else if(f===4){furnBox(B,TRS(cx,0.76,cz,0,1.0,0.1,1.0),[1,1,1],TUV[17]);
  for(const [ox,oz,sx,sz] of [[0,-0.47,1,0.08],[0,0.47,1,0.08],[-0.47,0,0.08,1],[0.47,0,0.08,1]]){if(same(Math.sign(ox),Math.sign(oz)))continue;furnBox(B,TRS(cx+ox,0.84,cz+oz,0,sx,0.08,sz),hex(0x5a3218));}
  if(!same(-1,0)&&!same(0,-1))furnBox(B,TRS(cx-0.35,0.36,cz-0.35,0,0.16,0.72,0.16),hex(0x3a2212));if(!same(1,0)&&!same(0,1))furnBox(B,TRS(cx+0.35,0.36,cz+0.35,0,0.16,0.72,0.16),hex(0x3a2212));
  if(!same(-1,0)&&!same(0,1))furnBox(B,TRS(cx-0.35,0.36,cz+0.35,0,0.16,0.72,0.16),hex(0x3a2212));if(!same(1,0)&&!same(0,-1))furnBox(B,TRS(cx+0.35,0.36,cz-0.35,0,0.16,0.72,0.16),hex(0x3a2212));
  if((x+z)%2===0){ballAt(B,cx-0.1,0.845,cz+0.1,0.034,[1,1,1]);ballAt(B,cx+0.2,0.845,cz-0.15,0.034,hex(0xd02020));if(x%2)ballAt(B,cx-0.28,0.845,cz-0.22,0.034,hex(0xe8b020));else ballAt(B,cx+0.05,0.845,cz+0.3,0.034,hex(0x2050c0));}}
 else if(f===5)drawPottedPlant(B,cx,cz,x+z*3);
 else if(f===6){const a=wallDir();furnBox(B,TRS(cx,0.25,cz,a,0.96,0.5,0.96),[1,1,1],TUV[18]);if(!same(Math.round(-Math.sin(a)),Math.round(-Math.cos(a)))){const bx=-Math.sin(a)*0.45,bz=-Math.cos(a)*0.45;furnBox(B,TRS(cx+bx,0.5,cz+bz,a,0.98,1.0,0.08),hex(0x4a2c18));furnBox(B,TRS(cx-Math.sin(a)*0.28,0.54,cz-Math.cos(a)*0.28,a,0.7,0.1,0.24),hex(0xf8f6fa));}}
 else if(f>=8)buildFurn2(B,g,x,z,f,wallDir());
 else if(f===7){if(g.def===HUBS.lobby)return;furnBox(B,TRS(cx,0.46,cz,0,1.0,0.92,0.92),hex(0x9a98a6));furnBox(B,TRS(cx,0.95,cz,0,1.02,0.06,0.96),hex(0xdcdae2));if((x+z)%3===0)furnBox(B,TRS(cx,1.05,cz,0,0.3,0.14,0.22),hex(0x3a3a44));}}
function buildFurn2(B,g,x,z,f,a){const cx=x+0.5,cz=z+0.5,m=A.mul(A.T(cx,0,cz),A.RY(a)),P=(...q)=>PB(B,m,...q);const k=hsh(x,z,11);
 if(f===8){drawPalm(B,cx,cz,g.floorT[z*g.W+x]===7||g.floorT[z*g.W+x]===38,k*6);}
 else if(f===9){if(levelIdx===0){P(0,0.8,0,0.82,1.6,0.72,hex(0xb01828));P(0,0.98,0.362,0.62,1.0,0.01,[1,1,1],true,TUV[28]);P(0,0.25,0.362,0.5,0.14,0.01,DARK);P(0.3,0.62,0.37,0.08,0.18,0.02,hex(0xd0d0d8));}
  else{P(0,0.8,0,0.8,1.6,0.7,hex(0xe6e4e8));P(0,1.18,0.352,0.78,0.015,0.01,hex(0x9a98a6));P(0.3,1.35,0.36,0.04,0.25,0.03,hex(0x9a98a6));P(0.3,0.75,0.36,0.04,0.4,0.03,hex(0x9a98a6));}}
 else if(f===10){const nc=NEON[Math.floor(k*4)];P(0,0.8,-0.02,0.62,1.6,0.6,hex(0x2a1840));P(0,1.15,0.27,0.48,0.4,0.02,[1,1,1],true,TUV[25]);P(0,0.88,0.33,0.58,0.08,0.22,hex(0x1a1028));
  P(-0.12,0.93,0.36,0.05,0.03,0.05,[1,0.2,0.2],true);P(0.06,0.93,0.36,0.05,0.03,0.05,[0.2,0.6,1],true);P(0,1.52,0.29,0.56,0.14,0.02,nc,true);P(-0.31,0.8,0.1,0.02,1.5,0.4,nc.map(v=>v*0.6),true);P(0.31,0.8,0.1,0.02,1.5,0.4,nc.map(v=>v*0.6),true);}
 else if(f===11){P(0,0.6,0,0.72,1.2,0.5,hex(0x6b3a1a));P(0,1.27,0,0.6,0.16,0.48,hex(0x8a5a2a));for(const sx of [-1,1])P(sx*0.3,0.62,0.255,0.05,1.1,0.02,sx<0?[1,0.3,0.75]:[0.25,0.9,1],true);P(0,0.95,0.255,0.4,0.3,0.01,[1,0.85,0.4],true);P(0,0.4,0.255,0.45,0.3,0.01,hex(0x2a1a10));}
 else if(f===12){P(0,0.75,0,0.7,1.5,0.6,hex(0x121216));for(const [y,s] of [[1.15,0.36],[0.55,0.5]]){P(0,y,0.305,s,s,0.02,hex(0x3a3a44));P(0,y,0.315,s*0.35,s*0.35,0.02,hex(0x0a0a0c));}P(0,1.45,0.31,0.08,0.04,0.01,[0.2,1,0.4],true);}
 else if(f===13){P(0,0.9,-0.08,0.98,1.8,0.42,hex(0x3a2214));const cols=[0x8a1a1a,0x1a3a6a,0x2a5a2a,0x9a7a2a,0x4a2a5a,0xd0c8b0];
  for(let r=0;r<4;r++){P(0,0.08+r*0.44,0.04,0.94,0.04,0.36,hex(0x2a160c));let xx=-0.42;let i=0;while(xx<0.4){const w=0.04+hsh(x+i,z+r,12)*0.05,hh=0.26+hsh(x+i,z+r,13)*0.1;P(xx+w/2,0.1+r*0.44+hh/2,0.08,w,hh,0.24,hex(cols[Math.floor(hsh(x+i,z+r,14)*cols.length)]));xx+=w+0.008;i++;}}}
 else if(f===14){P(0,0.45,0,0.78,0.9,0.72,hex(0x5a5e68));P(0,0.45,0.362,0.62,0.74,0.01,hex(0x4a4e58));P(0.14,0.5,0.37,0.12,0.12,0.02,GOLD);P(-0.2,0.45,0.37,0.04,0.2,0.02,hex(0x9a9ea8));for(let i=0;i<3;i++)P(-0.15+i*0.15,0.95,0,0.12,0.06,0.25,GOLD);P(0,1.01,0,0.12,0.06,0.25,GOLD);}
 else if(f===15){P(0,0.3,0,0.9,0.6,0.5,hex(0x5a3a22));P(0,0.86,-0.02,0.72,0.52,0.48,hex(0x2a2a30));P(0,0.86,0.225,0.58,0.4,0.01,[1,1,1],true,TUV[26]);P(0.12,1.25,-0.05,0.02,0.3,0.02,hex(0x9a9ea8));P(-0.1,1.22,-0.05,0.02,0.25,0.02,hex(0x9a9ea8));}
 else if(f===16){const col=hex(g.def.sofa);P(0,0.22,0.03,0.8,0.42,0.78,col);P(0,0.55,-0.33,0.8,0.5,0.18,col.map(v=>v*0.85));for(const sx of [-1,1])P(sx*0.38,0.4,0.02,0.12,0.3,0.76,col.map(v=>v*0.9));}
 else if(f===17){P(0,0.03,0,0.32,0.06,0.32,DARK);P(0,0.7,0,0.04,1.3,0.04,GOLD);P(0,1.42,0,0.42,0.3,0.42,[1,0.85,0.6],true);}
 else if(f===18){const wh=[0.94,0.94,0.97];P(0,0.2,0.05,0.4,0.4,0.55,wh);P(0,0.58,-0.28,0.46,0.42,0.18,wh);P(0,0.42,0.08,0.42,0.04,0.5,[0.85,0.85,0.9]);P(0.12,0.82,-0.28,0.1,0.03,0.04,hex(0xc0c4cc));}
 else if(f===19){B.box(TRS(cx-0.05,0.33,cz,k,0.7,0.66,0.7),[0.85,0.85,0.85],false,TUV[53]);B.box(TRS(cx+0.05,0.96,cz+0.03,-k,0.6,0.6,0.6),[0.95,0.95,0.95],false,TUV[53]);if(k>0.5)B.box(TRS(cx+0.2,1.45,cz-0.05,k*2,0.4,0.38,0.4),[0.8,0.8,0.8],false,TUV[53]);}
 else if(f===20){P(0,0.55,0,0.98,1.1,0.86,hex(0x1f5a3a));P(0,1.12,-0.05,1.0,0.06,0.9,hex(0x16402a));P(0,0.8,0.44,0.9,0.05,0.02,hex(0x2a6a4a));for(const sx of [-1,1])P(sx*0.38,0.06,0.3,0.1,0.12,0.1,DARK);}
 else if(f===23){for(let i=0;i<8;i++){const a=i*TAU/8;B.box(TRS(cx+Math.sin(a)*0.62,0.16,cz+Math.cos(a)*0.62,a,0.52,0.32,0.1),[1,1,1],false,TUV[41]);}B.quad([[cx-0.6,0.26,cz+0.6],[cx+0.6,0.26,cz+0.6],[cx+0.6,0.26,cz-0.6],[cx-0.6,0.26,cz-0.6]],0,1,0,TUV[39],[0.8,0.95,1.2]);B.box(TRS(cx,0.55,cz,0,0.12,0.6,0.12),GOLD);B.box(TRS(cx,0.88,cz,0,0.46,0.06,0.46),GOLD);B.box(TRS(cx,1.02,cz,0,0.08,0.24,0.08),GOLD);}
 else if(f===24){const s2=(ox,oz)=>g.furn[(z+oz)*g.W+x+ox]===24,TH=2.35;B.box(TRS(cx,0.15,cz,0,1,0.3,1),hex(0x15121a));B.box(TRS(cx,0.33,cz,0,1,0.06,0.96),[1,1,1],false,TUV[38]);
  B.quad([[x,0.3,z+0.03],[x+1,0.3,z+0.03],[x+1,TH,z+0.03],[x,TH,z+0.03]],0,0,0,TUV[57],[0.8,2.0,3.0]);B.box(TRS(cx,TH+0.08,cz,0,1,0.16,1.04),hex(0x15121a));B.box(TRS(cx,TH-0.02,cz,0,1,0.02,0.8),[0.5,0.95,1.2],true);
  B.box(TRS(cx,TH+0.01,z+1,0,1,0.05,0.05),GOLD);B.box(TRS(cx,0.31,z+1,0,1,0.04,0.05),GOLD);if(!s2(-1,0))B.box(TRS(x,TH/2+0.15,z+1,0,0.06,TH-0.3,0.06),GOLD);if(!s2(1,0))B.box(TRS(x+1,TH/2+0.15,z+1,0,0.06,TH-0.3,0.06),GOLD);
  tankDecor(B,x,x+1,z+0.08,z+0.9,0.36,x);if(!g._tl)g._tl={};if(x%4===1&&!g._tl[x]){g._tl[x]=1;g.lights.push({x:cx,y:1.5,z:cz+0.7,r:3.8,c:[0.25,0.7,1.2]});}}
 else if(f===25){const s3=(ox,oz)=>g.furn[(z+oz)*g.W+x+ox]===25;if(s3(-1,0)&&s3(1,0)&&s3(0,-1)&&s3(0,1))drawFountain(B,cx,cz,g);}
 else if(f===21){const cols=[0x2050c0,0xe8e4dc,0x202024,0x3aa0a0];drawCar(B,x+1,cz,hex(cols[Math.floor(k*cols.length)]));}}
/* ================= PROPS & DECOR ================= */
const hsh=(x,z,k,idx=levelIdx)=>WORLD.hsh(x,z,k,idx);
const srng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
/* Placement zones on the legacy grid. g.out[i]=1 marks open-air floor: street, plus floor reachable from the
   street or a water/void edge without crossing a door or a narrow building entrance (an opening of <=6 cells
   that widens beyond). Every other floor cell is a roofed interior. Ceiling and wall decor key off this. */
function markZones(g){const W=g.W,H=g.H,out=new Uint8Array(W*H),q=[];g.out=out;
 const open=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&!g.solid[z*W+x];
 const door=(x,z)=>g.rows[z][x]==='D';
 const edge=(x,z)=>{for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=W||Z>=H)return true;const j=Z*W+X;if(g.solid[j]&&(g.rows[Z][X]===' '||g.glow[j]===2))return true;}return false;};
 const pass=(x,z)=>open(x,z)&&!door(x,z);
 const run=(x,z,hx)=>{let n=1;for(let s=1;pass(x+(hx?s:0),z+(hx?0:s));s++)n++;for(let s=1;pass(x-(hx?s:0),z-(hx?0:s));s++)n++;return n;};
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){if(!open(x,z)||door(x,z))continue;if(g.floorT[z*W+x]===7||edge(x,z)){out[z*W+x]=1;q.push(x,z);}}
 for(let h=0;h<q.length;h+=2){const x=q[h],z=q[h+1];
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Z=z+dz;if(!open(X,Z)||out[Z*W+X]||door(X,Z))continue;
   const fa=g.floorT[z*W+x],fb=g.floorT[Z*W+X],fn=open(X+dx,Z+dz)?g.floorT[(Z+dz)*W+X+dx]:-1;
   if(fa!==7&&fb!==7&&fa!==fb)continue;
   const r=run(X,Z,dz!==0);if(r<=6&&fn>=0&&!(fa===fb&&fb===fn)&&run(X+dx,Z+dz,dz!==0)>r)continue;
   out[Z*W+X]=1;q.push(X,Z);}}}
const isOut=(g,x,z)=>!!(g.out&&g.out[z*g.W+x]);
function rayLen(x,z,dx,dz,max){if(G&&G.plan){const r=WORLD.trace(G.wst,x,z,x+dx*max,z+dz*max,1.5,PLAN_RAY)[0];return r?r.t0*max:max;}return WORLD.cell.rayLen(G,x,z,dx,dz,max);}
/* ================= ARRIVALS: a mission's street-level entrance opens with you pulling up ================= */
/* 'front' = park at the main entrance; 'alley' = back door in a service alley. ARR_GO is a one-shot set by startMission (campaign
   map) or startGridRun (a grid mission's first stage) and consumed by loadLevel; maps without two '=' street rows skip it.
   window.NOARRIVE (test harness) keeps the map's P/C spawn. ARR_SEEN skips the drive-in when you retry the same floor. */
const ARRIVE=['front','alley','front','alley','front','front','alley','front','alley','front','front','front','front','front','front','front','front'];
let ARR_GO=null,ARR_SEEN=-1;
function arriveSetup(g,i){const W=g.W,rows=g.rows;let type=ARRIVE[i]||'front';
 if(act1Of(g)){act1Arrive(g,i,ARR_SEEN===i);return;}
 if(g.def.name==='McWEY TOWER: THE LOBBY')a45Revolve(g);/* McWey Tower: glaze the wide front, the revolving door becomes the main entrance */
 const zs=[];for(let z=0;z<g.H;z++)if(rows[z].indexOf('=')>=0)zs.push(z);if(zs.length<2||!g.player)return;
 const zT=zs[0],zB=zs[zs.length-1],gaps=[];let run=null;if(zT<2)return;
 for(let x=1;x<W-1;x++){const c=rows[zT-1][x],ok=c!==' '&&!g.solid[(zT-1)*W+x]&&g.floorT[(zT-1)*W+x]>=0&&!g.solid[(zT-2)*W+x];
  if(ok){if(!run){run={a:x,b:x};gaps.push(run);}else run.b=x;}else run=null;}
 if(!gaps.length)return;
 const mid=W/2,ctr=q=>(q.a+q.b+1)/2;gaps.sort((p,q)=>Math.abs(ctr(p)-mid)-Math.abs(ctr(q)-mid));
 let gate=null;if(g.def.hawaii){const wide=gaps.filter(q=>q.b-q.a>=3).sort((p,q)=>(q.b-q.a)-(p.b-p.a))[0];if(wide){const c=Math.floor(ctr(wide));gate={a:c-1,b:c};for(let x=wide.a;x<=wide.b;x++){if(x>=gate.a&&x<=gate.b)continue;const ii=(zT-1)*W+x;g.solid[ii]=1;g.wallT[ii]=6;g.wh[ii]=0.55;g.topT[ii]=0;g.deco.push({t:'rail',x,z:zT-1});}gaps.splice(gaps.indexOf(wide),1,gate);}}
 const narrow=gaps.filter(q=>q.b-q.a<=1),front=gate||narrow[0]||gaps[0],fx=ctr(front);
 let gap=front;if(type==='alley'){const bk=narrow.filter(q=>q!==front&&Math.abs(ctr(q)-fx)>=6);if(bk.length)gap=bk[bk.length-1];else type='front';}
 const gx=ctr(gap),fromRight=type==='alley'?gx>mid:false;
 for(const q of type==='alley'?[front,gap]:[front])if(!(g.rdoor&&q.a===g.rdoor.x-1))addGapDoors(g,q,zT-1);if(gate)for(const d of g.doors)if(d.front&&d.hz===zT-0.5&&d.hx>=gate.a&&d.hx<=gate.b+1)d.gate=1;
 const cx=Math.max(2.2,Math.min(W-2.2,gx+(fromRight?-0.55:0.55))),cz=zT+(type==='front'?1.15:1.0);
 let ax=null;if(type==='alley'){const lim=gx<mid?Math.min(gx+4,fx-2.5):Math.max(gx-4,fx+2.5);ax=gx<mid?[0,Math.floor(lim)]:[Math.ceil(lim),W-1];}g.arr={type,zT,zB,gx,gap,ax};
 if(gate){g.deco.push({t:'arch',x:gate.a,z:zT-1,fx:gate.b,w:gate.b-gate.a+1});for(const sx of [-1,1])g.lights.push({x:fx+sx*1.3,y:1.8,z:zT+0.1,r:4,c:[0.3,0.9,1]});}
 else{const w=Math.min(front.b-front.a+1.6,4),col=hex([0x2a9ea3,0xe0459a,0x7a1622,0x2a9ea3,0xe0459a,0x2bb7b9,0x8e2a66,0x1c6b3a,0xe0a030,0x6a2a9a,0xd8d8e8][i]||g.def.sofa||0xe0459a);g.deco.push({t:'awning',x:Math.floor(fx),z:zT,fx,w,c:col});if(i===2||i===7||i===5)g.deco.push({t:'carpet',x:Math.floor(fx),z:zT,fx,w:Math.min(front.b-front.a+1,2.2)});for(const sx of [-1,1])g.lights.push({x:fx+sx*(w/2+0.2),y:1.5,z:zT+0.2,r:3.6,c:[1,0.82,0.55]});}
 g.car={x:cx,z:cz};g.carA=fromRight?Math.PI:0;
 if(type==='alley'){for(let x=ax[0];x<=ax[1];x++){const ii=zB*W+x;if(rows[zB][x]==='='){g.solid[ii]=1;g.wallT[ii]=6;g.wh[ii]=1.7;g.topT[ii]=0;}}}
 /* the player stands at the door from the start (hidden while driving), so stage entry snapshots and retries begin there */
 const p=g.player,door=[gx,zT+(type==='front'?0.45:0.15)];p.x=door[0];p.z=door[1];p.a=Math.PI;
 if(ARR_SEEN===i)return;
 const x0=fromRight?cx+13:cx-13;
 g.arrive={t:0,ph:'drive',x0,x1:cx,z:cz,door,hide:true,spin:0,lvl:i,then:null,dir:fromRight?-1:1};
 g.car.x=x0;arriveSfx();}
/* doors go in both lists: g.doors is what the world trace, collisions and drawing use; doorSpecs feeds the nav/fog portals */
function addGapDoors(g,q,z){if(q.b-q.a>1)return;const cz=z+0.5;if(g.doors.some(d=>Math.abs(d.hz-cz)<0.6&&d.hx>=q.a-0.1&&d.hx<=q.b+1.1))return;
 const add=(hx,base)=>{g.doorSpecs.push({hx,hz:cz,base});g.doors.push({hx,hz:cz,base,th:0,w:0,pusher:'',front:1});};
 if(q.a===q.b)add(q.a,0);else{add(q.a,0);add(q.b+1,Math.PI);}}
function dressAlley(g){const W=g.W,a=g.arr,zT=a.zT,mid=zT+1,gx=a.gx;const carX=g.arrive?g.arrive.x1:g.car.x;
 g.deco.push({t:'bulb',x:Math.floor(gx),z:zT,fx:gx});g.lights.push({x:gx,y:1.9,z:zT+0.3,r:4.2,c:[1,0.78,0.45]});
 const [a0,a1]=a.ax,mouth=gx<W/2?a1:a0;g.lights.push({x:mouth+0.5,y:1.5,z:zT+1.6,r:4.5,c:[0.9,0.2,0.75]});
 for(let k=0,x=Math.max(2,a0+1);x<Math.min(W-2,a1);x+=3,k++){if(Math.abs(x-gx)<1.5||Math.abs(x-carX)<2.5)continue;if(k%2===0)g.deco.push({t:'dumpster',x,z:zT,c:k%4===0});else g.deco.push({t:'bags',x,z:zT-0.4});}
 for(let x=a0+2;x<a1-1;x+=4)if(Math.abs(x-gx)>1.5)g.deco.push({t:'escape',x,z:a.zB});
 for(let x=a0+1;x<a1;x+=2){const u=hsh(x,zT,77);if(u<0.55&&Math.abs(x-carX)>1.6)g.deco.push({t:'puddle',x:x+u,z:mid-0.2+u*0.6,s:0.6+u});}}
function drawArriveDeco(B,g,d){const cx=d.x+0.5;
 if(d.t==='awning'){const w=d.w,z0=d.z,col=d.c;for(let k=0;k<6;k++){const xx=d.fx-w/2+(k+0.5)*w/6;B.box(TRS(xx,2.0,z0+0.16,0,w/6+0.01,0.06,0.42),k%2?col:[0.95,0.93,0.9]);}
  B.box(TRS(d.fx,1.95,z0+0.37,0,w+0.04,0.14,0.04),col.map(v=>v*0.7));for(const s of [-1,1])B.box(TRS(d.fx+s*w/2,1.0,z0+0.36,0,0.05,2.0,0.05),hex(0xc9a24a));}
 else if(d.t==='carpet'){B.box(TRS(d.fx,0.008,d.z+0.5,0,d.w,0.01,1.0),hex(0x9a1020));for(const s of [-1,1])B.box(TRS(d.fx+s*(d.w/2-0.04),0.012,d.z+0.5,0,0.05,0.012,1.0),hex(0xd9a441));}
 else if(d.t==='dumpster'){const z=d.z+0.35,col=d.c?hex(0x2f5a3a):hex(0x2a4a7a);B.box(TRS(cx,0.38,z,0,1.3,0.76,0.62),col);B.box(TRS(cx,0.79,z+0.02,0.0,1.34,0.06,0.66),col.map(v=>v*0.7));B.box(TRS(cx-0.45,0.4,z+0.32,0,0.22,0.12,0.02),[0.85,0.85,0.8]);}
 else if(d.t==='bulb'){const x=d.fx,z=d.z+0.08;B.box(TRS(x,1.95,z+0.12,0,0.06,0.06,0.24),hex(0x3a3a44));B.box(TRS(x,1.88,z+0.24,0,0.11,0.1,0.11),[1,0.85,0.55],true);B.box(TRS(x,1.92,z+0.24,0,0.15,0.03,0.15),hex(0x22222a));}
 else if(d.t==='escape'){const z=d.z-0.05;for(let y=0.4;y<1.7;y+=0.3)B.box(TRS(cx,y,z,0,0.6,0.025,0.04),hex(0x23232b));for(const s of [-1,1])B.box(TRS(cx+s*0.3,0.95,z,0,0.035,1.5,0.04),hex(0x23232b));}
 else if(d.t==='rail'){const z=d.z+0.5;B.box(TRS(cx,0.98,z,0,1.0,0.05,0.05),hex(0x1c1c24));B.box(TRS(cx,0.78,z,0,1.0,0.03,0.03),hex(0x1c1c24));for(let k=0;k<4;k++)B.box(TRS(d.x+0.125+k*0.25,0.78,z,0,0.035,0.45,0.035),hex(0x1c1c24));}
 else if(d.t==='arch'){const x0=d.x,x1=d.fx+1,z=d.z+0.5,mc=hex(0x1c1c24);for(const xx of [x0,x1]){B.box(TRS(xx,1.15,z,0,0.16,2.3,0.16),mc);B.box(TRS(xx,2.33,z,0,0.24,0.08,0.24),[0.3,0.9,1],true);}B.box(TRS((x0+x1)/2,2.2,z,0,x1-x0+0.1,0.1,0.08),mc);B.box(TRS((x0+x1)/2,2.05,z+0.06,0,x1-x0-0.4,0.12,0.02),[0.3,0.9,1],true);}
 else if(d.t==='puddle'){B.box(TRS(d.x,0.006,d.z,hsh(d.x|0,d.z|0,5)*3,d.s,0.004,d.s*0.55),[0.09,0.08,0.14]);}}
function updateArrive(dt){const g=G,A0=g.arrive,p=g.player;A0.t+=dt;
 const skip=A0.t>0.4&&(pressed.perk||pressed.grab||mouse.down||keys.Enter||keys.Space);
 if(A0.front){if(skip){mouse.down=false;keys.Enter=false;keys.Space=false;return endArrive();}if(act1ArriveStep(g,A0,dt))endArrive();return;}
 if(A0.ph==='drive'){const D=2.4,u=Math.min(1,A0.t/D),e=1-Math.pow(1-u,3),nx=A0.x0+(A0.x1-A0.x0)*e;A0.spin+=Math.abs(nx-g.car.x)*3.2;g.car.x=nx;
  if(u>=1){A0.ph='park';A0.t=0;}}
 else if(A0.ph==='park'){if(A0.t>0.3){A0.ph='open';A0.t=0;const ex=[g.car.x-A0.dir*0.35,A0.z-0.62];A0.ex=ex;A0.side=boatArrival(g)?0:carSideOf(g.car,ex[0],ex[1],g.carA||0);if(A0.side)carDoorOpen(g.car,A0.side);}}
 else if(A0.ph==='open'){if(!A0.side||g.car.dr.t>=0.8||A0.t>0.6){A0.ph='step';A0.t=0;const q=A0.side?carPt(g.car,A0.side,0.34,-0.2,g.carA||0):A0.ex;A0.hide=false;p.x=q[0];p.z=q[1];}}
 else if(A0.ph==='step'){if(autoWalk(p,A0.ex,1.9,dt)||A0.t>0.8){p.x=A0.ex[0];p.z=A0.ex[1];A0.ph='out';A0.t=0;carDoorClose(g.car);}}
 else if(A0.ph==='out'){if(autoWalk(p,A0.door,2.6,dt)||A0.t>1.4){walkVel(p,0,0);return endArrive();}}
 carDoorTick(g.car,dt);
 {const k=1-Math.exp(-dt*3),tx=A0.ph==='drive'?A0.x1:p.x,tz=A0.z-1;g.cam.x+=(tx-g.cam.x)*k;g.cam.z+=(tz-g.cam.z)*k;}
 if(skip){mouse.down=false;keys.Enter=false;keys.Space=false;endArrive();}}
/* SPEEDBOAT ARRIVAL (idea 10): the Royal Flush is two miles out, so you come in by speedboat. The road strip under the yacht is drawn
   as open sea with a short dock at the gangway, and your ride there (and back out) is a speedboat. Same arrival scene, new vehicle. */
const boatArrival=g=>levelIdx===7&&!!g.arr&&!g.def.hub&&!g.def.noCar;
function drawBoatArrival(B,g){const W=g.W,a=g.arr,z0=a.zT+0.02,z1=g.H,y=0.03+Math.sin(g.T*1.7)*0.008;
 B.box(TRS(W/2,y,(z0+z1)/2,0,W,0.02,z1-z0),[0.1,0.42,0.62]);
 for(let k=0;k<9;k++){const x=((k*5.3+g.T*0.6)%W),z=z0+0.5+(k*1.7)%(z1-z0-0.6);B.box(TRS(x,y+0.012,z,0,0.9,0.006,0.05),[0.6,0.85,0.95],true);}
 const gx=a.gx;B.box(TRS(gx,0.09,z0+0.45,0,2.0,0.08,0.9),[0.45,0.32,0.18]);for(const sx of [-0.95,0.95])B.box(TRS(gx+sx,0.35,z0+0.85,0,0.1,0.6,0.1),[0.3,0.2,0.12]);
 const bob=Math.sin(g.T*2.2)*0.03,ar=g.arrive;drawSpeedboat(B,g.car.x,g.car.z+0.1+bob*0.5,g.carA||0,[1,0.3,0.75]);
 if(ar&&ar.ph==='drive')for(let k=0;k<5;k++)g.parts.push({t:'c',x:g.car.x-(ar.dir||1)*1.3+rnd(-0.2,0.2),y:0.12,z:g.car.z+rnd(-0.35,0.35),vx:-(ar.dir||1)*rnd(0.5,1.5),vy:rnd(0.4,1),vz:rnd(-0.3,0.3),s:0.05,c:[0.85,0.95,1],life:0.4});}
function endArrive(){const g=G,A0=g&&g.arrive;if(!A0)return;g.arrive=null;g.car.x=A0.x1;if(A0.front){g.car.z=A0.z;g.carA=0;}carDoorShut(g.car);g.player.x=A0.door[0];g.player.z=A0.door[1];g.player.a=Math.PI;walkVel(g.player,0,0);ARR_SEEN=A0.lvl;if(A0.then)A0.then();}
/* GETAWAY: reaching the car at the end of a floor walks you round to the driver's door, it opens, you get in and it shuts, then the results.
   Any tap or key skips straight to the results. The speedboat has no door: you just step aboard. */
function startLeave(g){const p=g.player,c=g.car,a=g.carA||0,boat=boatArrival(g);if(!c||g.def.noCar||!p){finishLevel();return;}
 const side=carSideOf(c,p.x,p.z,a),door=boat?[c.x,c.z]:carPt(c,side,0.72,-0.15,a);
 g.leave={t:0,ph:'walk',door,side:boat?0:side,seat:boat?door:carPt(c,side,0.34,-0.15,a),hide:false,a};mouse.down=false;keys.Enter=keys.Space=false;}
function updateLeave(dt){const g=G,L=g.leave,p=g.player,c=g.car;if(L.fin)return;L.t+=dt;carDoorTick(c,dt);
 if(L.t>0.3&&(pressed.perk||pressed.grab||mouse.down||keys.Enter||keys.Space)){mouse.down=false;keys.Enter=keys.Space=false;return endLeave();}
 if(L.ph==='walk'){if(autoWalk(p,L.door,3.0,dt)||L.t>1.6){walkVel(p,0,0);L.t=0;if(L.side){L.ph='open';carDoorOpen(c,L.side);p.a=Math.atan2(c.x-p.x,c.z-p.z);}else{L.ph='shut';L.hide=true;}}}
 else if(L.ph==='open'){if(c.dr.t>=0.8||L.t>0.6){L.ph='in';L.t=0;}}
 else if(L.ph==='in'){if(autoWalk(p,L.seat,1.7,dt)||L.t>0.6){walkVel(p,0,0);L.hide=true;carDoorClose(c);L.ph='shut';L.t=0;}}
 else if(L.ph==='shut'){if((!c.dr||c.dr.t<=0)&&L.t>0.25)return endLeave();}}
function endLeave(){const g=G,L=g.leave;if(!L||L.fin)return;L.fin=true;L.hide=true;carDoorShut(g.car);walkVel(g.player,0,0);if(finishLevel()===false)g.leave=null;}
function arriveSfx(){if(typeof AC==='undefined'||!AC||!SET.sound)return;try{const t=AC.currentTime;
 tone(t,2.2,'sawtooth',95,38,0.07,undefined,0.15);tone(t,2.2,'square',48,26,0.04,undefined,0.15);noise(t+1.75,0.45,'bandpass',2600,1400,0.05,undefined,6);}catch(e){}}

/* Act 3's sets (act3.js) dress after the street kit, which resets the wall overrides they paint */
function dressStreet(g){dressStreet0(g);stairsDress(g);act3Dress(g);act4Dress(g);}
function dressStreet0(g){if(act1Of(g)){act1Dress(g);marinaDress(g);return;}const W=g.W,H=g.H;streetPlan(g);if(g.arr&&g.arr.type==='alley')dressAlley(g);
 const street=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&!g.solid[z*W+x]&&g.floorT[z*W+x]===7&&!(g.arr&&g.arr.ax&&x>=g.arr.ax[0]&&x<=g.arr.ax[1]&&z>=g.arr.zT-1);
 const occ=(x,z)=>g.rows[z][x]!=='=';
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){if(!street(x,z))continue;
  const top=isSolid(x,z-1),bot=isSolid(x,z+1),mid=street(x,z-1)&&street(x,z+1);
  if(mid&&x%2===0)g.deco.push({t:'dash',x,z});
  /* kerb props come from streets.js: lamps at irregular spacing, hydrants, news boxes, meters, phones, mailboxes, bins */
  const k=top&&!occ(x,z)?streetDecoPick(g,x,z):null;
  if(k==='lamp'){g.deco.push({t:'lamp',x,z});g.lights.push({x:x+0.5,y:2.1,z:z+0.45,r:5,c:[1,0.72,0.42]});}else if(k)g.deco.push({t:k,x,z});
  const pr=ihash(x,z,511);
  /* palms are furniture (cover and collision), so they keep their old spots; only the bags move */
  if(bot&&x%5===1&&!occ(x,z)&&Math.abs(x+0.5-g.car.x)>2.4&&Math.abs(x+0.5-g.player.x)>1.5)g.furn[z*W+x]=8;
  else if(bot&&pr>0.86&&!occ(x,z))g.deco.push({t:'bags',x,z});}
 /* parked car: its body overhangs into the neighbouring kerb cells, so keep x-1..x+2 clear of palms, bags, lamps and other cars */
 /* the parked car is collision, so it keeps the spot it had when lamps, hydrants and bags sat on a fixed rhythm (every 6th, 11th and 7th cell);
    any kerb prop that now lands under it is cleared away instead */
 const oldDeco=(X,Z)=>street(X,Z)&&!occ(X,Z)&&((isSolid(X,Z-1)&&(X%6===3||X%11===8))||(isSolid(X,Z+1)&&X%5!==1&&X%7===4));
 const kerbClear=(x,z)=>{for(let X=x-1;X<=x+2;X++){if(!street(X,z)||g.furn[z*W+X]||occ(X,z)||oldDeco(X,z))return false;}return true;};
 for(let z=H-1;z>=0;z--)for(let x=W-4;x>W/2;x--){if(isSolid(x,z+1)&&isSolid(x+1,z+1)&&kerbClear(x,z)&&Math.hypot(x+1-g.car.x,z+0.5-g.car.z)>4.5){g.furn[z*W+x]=21;g.furn[z*W+x+1]=22;
  const under=d=>d.z===z&&d.t!=='dash'&&d.x>=x-1&&d.x<=x+2;for(const d of g.deco)if(under(d)&&d.t==='lamp')g.lights=g.lights.filter(l=>!(Math.abs(l.x-d.x-0.5)<0.01&&Math.abs(l.z-d.z-0.45)<0.01));g.deco=g.deco.filter(d=>!under(d));return;}}}
/* Palms. Trunk: a curved six-sided taper with ring scars. Fronds: two rows of leaflets hanging from a drooping rib, light on top and
   darker underneath, with a saw-tooth edge. Most palms live in static batches; vertex counts are kept near the old box palm's with
   rounded corners. PS1 RETRO keeps simple planks. */
const PALM_LEAF=[[0.30,0.62,0.26],[0.20,0.50,0.24],[0.38,0.68,0.24]],PALM_DEAD=[0.62,0.48,0.24];
function palmFrond(B,x,y,z,a,len,wd,up,droop,col,n){const c=Math.cos(a),s=Math.sin(a),rib=t=>[x+s*len*t*(1-0.12*t*droop),y+up*t*len-droop*len*t*t,z+c*len*t*(1-0.12*t*droop)];
 const wide=t=>wd*1.05*Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,0.12+t*0.86))),0.7);B.ensure(n*12);
 const tri=(p,q,r,k0,k1)=>{const u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],v=[r[0]-p[0],r[1]-p[1],r[2]-p[2]];let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];const l=(Math.hypot(nx,ny,nz)||1)*(ny<0?-1:1);nx/=l;ny/=l;nz/=l;
  const C0=col.map(w=>w*k0),C1=col.map(w=>w*k1),U=(WUV[0]+WUV[2])/2,V=(WUV[1]+WUV[3])/2;B.vtx(p[0],p[1],p[2],nx,ny,nz,U,V,C0);B.vtx(q[0],q[1],q[2],nx,ny,nz,U,V,C0);B.vtx(r[0],r[1],r[2],nx,ny,nz,U,V,C1);};
 for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,p=rib(t0),q=rib(t1),w=wide((t0+t1)/2),tip=Math.min(1.14,t1+1.1/n),m=rib(tip);
  for(const sd of [1,-1]){const e=[m[0]+c*w*sd,m[1]-w*0.5,m[2]-s*w*sd];tri(p,q,e,0.72,1.12);if(i<n-1){const m2=rib(t1+0.05),e2=[m2[0]+c*w*0.62*sd,m2[1]-w*0.27,m2[2]-s*w*0.62*sd];tri(q,e2,p,0.62,0.85);}}}}
function drawPalm(B,cx,cz,tall,seedk){const h=tall?2.5:1.5,lean=(hsh(cx|0,cz|0,seedk)-0.5)*0.5,sink=typeof MALL_SINK!=='undefined'&&B===MALL_SINK,y0=tall?0:0.42,tr=hex(0x7a5836),tr2=hex(0x9a7650),fine=ENH();if(sink)return;
 if(!tall){const T=(y,ra,rb,hh,c)=>palmTube(B,[[cx,y,cz,ra],[cx,y+hh,cz,rb]],10,c,c);
  T(0,0.17,0.235,0.4,hex(0xc4673c));T(0.38,0.26,0.26,0.07,hex(0xd47a4c));palmDisc(B,cx,0.44,cz,0.235,10,hex(0x3a2a1a));}
 /* the trunk: each ring flares a little and the next one starts narrower, which reads as bark scars from above */
 const n=tall?8:5,R=tall?0.115:0.06,mid=t=>[cx+lean*t*t,y0+(h-y0)*t,cz];
 for(let i=0;i<n;i++){const a=mid(i/n),b=mid((i+1)/n),k=1-0.4*i/n,b0=i===0&&tall?1.35:0.88;palmTube(B,[[a[0],a[1],a[2],R*k*b0],[b[0],b[1],b[2],R*k*1.04]],7,i%2?tr:tr2,tr2);}
 const [px,ty,pz]=mid(1),N=fine?(tall?13:9):7,L=tall?1.35:0.92,seg=fine?(tall?10:7):3;
 for(let i=0;i<N;i++){const r=hsh(i,(seedk*7)|0,31),low=i%3===0,a=i*2.39996+seedk;palmFrond(B,px,ty-0.02+(low?-0.05:0.04),pz,a,L*(0.82+r*0.3),tall?0.27:0.19,low?0.1:0.5+r*0.3,low?0.62:0.72+r*0.12,PALM_LEAF[i%3],seg);}
 if(tall){for(let i=0;i<2;i++)palmFrond(B,px,ty-0.1,pz,i*2.9+seedk+1,0.62,0.13,-0.5,0.5,PALM_DEAD,3);
  for(let i=0;i<4;i++)B.box(TRS(px+Math.sin(i*1.6)*0.1,ty-0.13,pz+Math.cos(i*1.6)*0.1,0,0.1,0.11,0.1),i%2?hex(0x5a3a1a):hex(0x7a5a24));}}
/* a round tube through [x,y,z,radius] stops, smooth shaded */
function palmTube(B,st,n,c0,c1){if(typeof MALL_SINK!=='undefined'&&B===MALL_SINK)return;B.ensure((st.length-1)*n*6);const U=(WUV[0]+WUV[2])/2,V=(WUV[1]+WUV[3])/2;
 for(let j=0;j<st.length-1;j++){const a=st[j],b=st[j+1],sl=(a[3]-b[3])/Math.max(1e-4,b[1]-a[1]),q=Math.hypot(1,sl);
  const put=(p,i,c)=>{const an=i*TAU/n,s=Math.sin(an),k=Math.cos(an);B.vtx(p[0]+s*p[3],p[1],p[2]+k*p[3],s/q,sl/q,k/q,U,V,c);};
  for(let i=0;i<n;i++){put(a,i,c0);put(a,i+1,c0);put(b,i+1,c1);put(a,i,c0);put(b,i+1,c1);put(b,i,c1);}}}
/* a turned upright: radius r from y0 up h, with its lid (and foot when lying down: m may tip it over). Glowing ones carry no normal */
function roundBar(B,m,r,h,c,em,n,both){if(typeof MALL_SINK!=='undefined'&&B===MALL_SINK)return;n=n||14;B.ensure(n*12);const U=(WUV[0]+WUV[2])/2,V=(WUV[1]+WUV[3])/2;
 const v=(x,y,z,nx,ny,nz)=>{if(em)nx=ny=nz=0;B.vtx(m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11],m[0]*nx+m[1]*ny+m[2]*nz,m[4]*nx+m[5]*ny+m[6]*nz,m[8]*nx+m[9]*ny+m[10]*nz,U,V,c);};
 for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n,s=Math.sin(a),k=Math.cos(a),s2=Math.sin(b),k2=Math.cos(b);
  v(s*r,0,k*r,s,0,k);v(s2*r,0,k2*r,s2,0,k2);v(s2*r,h,k2*r,s2,0,k2);v(s*r,0,k*r,s,0,k);v(s2*r,h,k2*r,s2,0,k2);v(s*r,h,k*r,s,0,k);
  v(0,h,0,0,1,0);v(s*r,h,k*r,0,1,0);v(s2*r,h,k2*r,0,1,0);if(both){v(0,0,0,0,-1,0);v(s2*r,0,k2*r,0,-1,0);v(s*r,0,k*r,0,-1,0);}}}
function roundAt(B,x,y,z,r,h,c,em,n){roundBar(B,A.T(x,y,z),r,h,c,em,n);}
/* a ball, for the pool tables */
function ballAt(B,x,y,z,r,c){const st=[];for(let i=0;i<=5;i++){const t=(i/5-0.5)*Math.PI;st.push([x,y+Math.sin(t)*r,z,Math.max(1e-4,Math.cos(t)*r)]);}palmTube(B,st,9,c,c);}
function palmDisc(B,x,y,z,r,n,c){B.ensure(n*3);const U=(WUV[0]+WUV[2])/2,V=(WUV[1]+WUV[3])/2;for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n;B.vtx(x,y,z,0,1,0,U,V,c);B.vtx(x+Math.sin(a)*r,y,z+Math.cos(a)*r,0,1,0,U,V,c);B.vtx(x+Math.sin(b)*r,y,z+Math.cos(b)*r,0,1,0,U,V,c);}}
/* the small potted plant: a tapered terracotta pot with a rim and a burst of broad leaves */
function drawPottedPlant(B,cx,cz,seedk){palmTube(B,[[cx,0,cz,0.14],[cx,0.34,cz,0.19]],10,hex(0xc4673c),hex(0xc4673c));palmTube(B,[[cx,0.33,cz,0.215],[cx,0.41,cz,0.215]],10,hex(0xd47a4c),hex(0xd47a4c));palmDisc(B,cx,0.4,cz,0.2,10,hex(0x3a2a1a));
 for(let i=0;i<9;i++){const r=hsh(i,seedk|0,33);palmFrond(B,cx,0.4,cz,i*2.39996+seedk,0.42+r*0.2,0.11,1.5+r*0.7,1.15,PALM_LEAF[i%3],4);}}
function drawDeco(B,g,d){const cx=d.x+0.5,cz=d.z+0.5;
 if(d.t==='dash'){if(!(g.def&&g.def.hub==='drive'))B.box(TRS(cx,0.004,cz,0,0.55,0.006,0.1),hex(0xe8c040));}
  else if(d.t==='cline'){for(const o of [-0.06,0.06])B.box(TRS(cx,0.004,d.z+o,0,1.0,0.006,0.05),hex(0xe8c040));}
 else if(d.t==='chair'){const k=[0.36,0.2,0.12];B.box(TRS(d.x,0.42,d.z,0,0.5,0.08,0.5),k);B.box(TRS(d.x,0.75,d.z-0.22,0,0.5,0.6,0.07),k);for(const [lx,lz] of [[-0.2,-0.2],[0.2,-0.2],[-0.2,0.2],[0.2,0.2]])B.box(TRS(d.x+lx,0.2,d.z+lz,0,0.06,0.4,0.06),k);}
 else if(d.t==='cigar'){B.box(TRS(d.x+0.1,1.12,d.z,0,0.22,0.05,0.05),[0.55,0.32,0.15]);B.box(TRS(d.x+0.22,1.12,d.z,0,0.04,0.06,0.06),[1,0.45,0.1]);}
  else if(d.t==='lane'){B.box(TRS(cx,0.004,d.z,0,0.55,0.006,0.07),[0.92,0.92,0.9]);}
  else if(typeof d.t==='string'&&d.t.startsWith('cr_'))cruiseDeco(B,g,d);
 else if(d.t==='lamp'){const z=d.z+0.12,IR=hex(0x3c4a4c),IR2=hex(0x53666a);palmTube(B,[[cx,0,z,0.1],[cx,0.16,z,0.085]],8,IR,IR2);palmTube(B,[[cx,0.16,z,0.05],[cx,2.0,z,0.032]],8,IR,IR);palmTube(B,[[cx,1.9,z,0.055],[cx,1.97,z,0.055]],8,IR2,IR2);
   B.box(A.mul(A.mul(A.T(cx,2.08,z+0.13),A.RX(-0.5)),A.S(0.05,0.05,0.34)),IR);B.box(TRS(cx,2.15,z+0.36,0,0.05,0.05,0.24),IR);B.box(TRS(cx,2.13,z+0.46,0,0.26,0.07,0.36),IR2);B.box(TRS(cx,2.085,z+0.46,0,0.2,0.03,0.29),[1,0.85,0.55],true);}
 else if(d.t==='awning'||d.t==='carpet'||d.t==='dumpster'||d.t==='bulb'||d.t==='escape'||d.t==='puddle'||d.t==='rail'||d.t==='arch')drawArriveDeco(B,g,d);
 else if(d.t==='hydrant'){const z=d.z+0.2,RD=hex(0xd0262e),R2=hex(0xe84a44),BR=hex(0xe8c468),t=(y0,r0,y1,r1,c)=>palmTube(B,[[cx,y0,z,r0],[cx,y1,z,r1]],10,c,c);
  t(0,0.13,0.05,0.13,R2);t(0.05,0.085,0.36,0.08,RD);t(0.34,0.115,0.39,0.115,R2);t(0.39,0.1,0.47,0.035,RD);t(0.47,0.03,0.51,0.03,BR);
  B.box(TRS(cx,0.27,z,0,0.27,0.075,0.075),RD);for(const s of [-1,1])B.box(TRS(cx+s*0.14,0.27,z,0,0.03,0.095,0.095),BR);B.box(TRS(cx,0.25,z+0.09,0,0.1,0.1,0.05),BR);}
 else if(d.t==='bags'){for(let i=0;i<3;i++){const u=hsh(d.x,d.z,10+i);B.box(TRS(d.x+0.25+u*0.5,0.17,d.z+0.55+hsh(d.x,d.z,20+i)*0.3,u*3,0.38,0.34,0.34),i===1?hex(0x2a3a2a):hex(0x15151a));}}
 else if(d.t.startsWith('k_'))drawKerbDeco(B,g,d);}
function clutter(B,g,x,z){if(g.def.hub||g.front&&z>=g.front.zT-1)return;if(act3Clutter(B,g,x,z)||act4Clutter(B,g,x,z))return;const ch=g.rows[z][x];if(!(ch in FLOORCH)&&ch!=='r')return;if(hsh(x,z,1)>0.14)return;const st=g.floorT[z*g.W+x]===7,out=isOut(g,x,z);
 const lvl=levelIdx;const pool=st?['can','paper','can','butts']:out?['can','butts','bottle','can','paper']:lvl===1?['bottle','cards','bottle','can','butts','paper','cards']:lvl===2?['cash','paper','bottle','cash','casings','paper']:['bottle','can','paper','pizza','butts','casings','paper'];
 const t=pool[Math.floor(hsh(x,z,2)*pool.length)];const u=x+0.2+hsh(x,z,3)*0.6,v=z+0.2+hsh(x,z,4)*0.6,r=hsh(x,z,5)*TAU;
 if(t==='bottle'){if(hsh(x,z,6)<0.5)B.box(TRS(u,0.09,v,r,0.05,0.18,0.05),hex(0x2f7a3a));else B.box(A.mul(A.mul(A.T(u,0.03,v),A.RY(r)),A.S(0.05,0.05,0.18)),hex(0x8a5a1a));}
 else if(t==='can'){B.box(TRS(u,0.04,v,r,0.05,0.08,0.05),hsh(x,z,6)<0.5?hex(0xc02030):hex(0xb0b4bc));}
 else if(t==='paper'){for(let i=0;i<2;i++)B.box(TRS(u+i*0.12,0.004+i*0.002,v-i*0.08,r+i,0.21,0.004,0.29),[0.92,0.9,0.85]);}
 else if(t==='butts'){for(let i=0;i<4;i++)B.box(TRS(u+(hsh(x,z,30+i)-0.5)*0.4,0.01,v+(hsh(x,z,40+i)-0.5)*0.4,i,0.018,0.018,0.05),i%2?[0.95,0.9,0.85]:hex(0xd08040));}
 else if(t==='pizza'){B.box(TRS(u,0.025,v,r,0.42,0.04,0.42),hex(0xc8a070));B.box(TRS(u,0.048,v,r,0.3,0.006,0.3),hex(0xc0402a));}
 else if(t==='cards'){for(let i=0;i<5;i++)B.box(TRS(u+(hsh(x,z,50+i)-0.5)*0.5,0.003,v+(hsh(x,z,60+i)-0.5)*0.5,i*1.3,0.07,0.003,0.1),i%2?[1,1,1]:hex(0xd02030));}
 else if(t==='cash'){for(let i=0;i<4;i++)B.box(A.mul(A.mul(A.T(u+(hsh(x,z,70+i)-0.5)*0.5,0.004,v+(hsh(x,z,80+i)-0.5)*0.5),A.RY(i*1.7)),A.S(0.15,0.004,0.07)),[1,1,1],false,TUV[11]);}
 else if(t==='casings'){for(let i=0;i<5;i++)B.box(TRS(u+(hsh(x,z,90+i)-0.5)*0.5,0.01,v+(hsh(x,z,95+i)-0.5)*0.5,i,0.02,0.02,0.045),hex(0xd0a040));}}
/* Wall decor hosts: only the +z face of a full-height wall. Street-facing facades get windows/neon; walls facing
   docks, decks or yards stay bare; interior walls get art, sconces, and windows only when the wall backs onto the outside.
   Tall furniture in front of the wall suppresses decor. Returns the decor kind or null. */
const DECOR_FRONT_OK={1:1,4:1,5:1,17:1};
/* furniture that reaches head height: palms, vending, arcade cabinets, speakers, bookshelves, floor lamps */
const TALL_FURN={8:1,9:1,10:1,12:1,13:1,17:1};
/* level-legend props that act2Setup turns solid after loading: arcade cabinets/hockey, mall elevators/mannequins, studio glass */
const SET_PIECE='cae%n';
const setPiece=(g,x,z)=>SET_PIECE.includes(g.rows[z][x]);
function wallDecorKind(g,x,z){const W=g.W,i=z*W+x,j=i+W;if(z+1>=g.H||g.solid[j]||setPiece(g,x,z+1)||a4NoArt(g))return null;
 if(g.wallX&&g.wallX[i]>=218&&g.wallX[i]<=221)return null; /* the Marina's sheds and containers (marina.js) carry their own dressing */
 if((g.wh[i]||WALL_H)<WALL_H*0.9)return null;const f=g.furn[j];if(f&&!DECOR_FRONT_OK[f])return null;
 /* a one-cell wall stub between two openings is not a hosting wall; nor is a slot squeezed between tall props */
 if(x>0&&x<W-1&&!g.solid[i-1]&&!g.solid[i+1])return null;
 if(x>0&&x<W-1&&TALL_FURN[g.furn[j-1]]&&TALL_FURN[g.furn[j+1]])return null;
 const r=hsh(x,z,7);
 if(isOut(g,x,z+1)){if(g.floorT[j]!==7)return null;return r<0.4?'window':r<0.47?'neon':null;}
 const back=z-1<0||g.rows[z-1][x]===' '||g.glow[i-W]===2||(!g.solid[i-W]&&isOut(g,x,z-1));
 if(r<0.12)return back?'window':null;
 if(levelIdx===4&&r<0.31)return r<0.2?'neon':null;
 if(r<0.25)return'painting';if(r<0.31)return'gilt';if(r<0.37)return'sconce';if(r<0.42&&levelIdx===1)return'neon';return null;}
function wallDecor(B,g,x,z){const k=wallDecorKind(g,x,z);if(!k)return;const zf=z+1+0.012;
 const wq=(x0,y0,x1,y1,uv,col,em,dz)=>{const zz=zf+(dz||0);B.quad([[x0,y0,zz],[x1,y0,zz],[x1,y1,zz],[x0,y1,zz]],0,0,em?0:1,uv,col);};
 if(k==='window'){wq(x+0.1,0.3,x+0.9,1.02,WUV,hex(0x1a1420));wq(x+0.16,0.36,x+0.84,0.96,TUV[21],[1,1,1],true,0.003);B.box(TRS(x+0.5,0.3,zf+0.03,0,0.84,0.04,0.07),hex(0x3a2a40));B.box(TRS(x+0.5,0.66,zf+0.006,0,0.68,0.025,0.01),hex(0x1a1420));}
 else if(k==='neon'){const c=NEON[Math.floor(hsh(x,z,9)*NEON.length)];B.box(TRS(x+0.5,0.95,zf+0.02,0,0.7,0.04,0.03),c,true);B.box(TRS(x+0.5,0.75,zf+0.02,0,0.45,0.04,0.03),c.map(v=>v*0.8),true);}
 else if(k==='painting')wq(x+0.22,0.42,x+0.78,1.02,TUV[hsh(x,z,8)<0.5?22:23],[0.95,0.95,0.95]);
 else if(k==='gilt'){wq(x+0.14,0.45,x+0.86,0.98,WUV,GOLD);wq(x+0.19,0.5,x+0.81,0.93,TUV[24],[1,1,1],false,0.003);}
 else if(k==='sconce'){B.box(TRS(x+0.5,0.92,zf+0.04,0,0.12,0.16,0.08),[1,0.85,0.6],true);B.box(TRS(x+0.5,0.82,zf+0.03,0,0.06,0.06,0.06),GOLD);}}
function buildStatic(g){const B=g.staticB;B.reset();const W=g.W,H=g.H;
 /* W13e: vertex roomId (r+1, 0 = none) for the room-state texture; walls take the room they face, caps stay 0 */
 /* never cache g.wst here: loadLevel runs before act2Setup solidifies more cells, and a cached stage would miss them */
 const st=g.wst&&g.wst.legacy===g?g.wst:WORLD.fromCells(g),rid=(X,Z)=>{const r=WORLD.roomAt(st,X+0.5,Z+0.5);return r&&r.idx<255?r.idx+1:0;};
 const top=ART_PASTEL?[0.6,0.42,0.47]:[0.13,0.09,0.16],GRM=g.def.grime===undefined?1:g.def.grime; /* def.grime scales the dirt blend (a kept-up home sets it low) */
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){const i=z*W+x;if(g.pit&&g.pit[i])continue; /* a way down (stairs.js) has no floor */
  if(!g.solid[i]){B.room=rid(x,z);const v=0.9+((x*7+z*13)%5)*0.025;const sl=(X,Z)=>(isSolid(X,Z)?1:0)+(G.furn[Z*W+X]?0.4:0),sn=(X,Z)=>sl(X-1,Z-1)+sl(X,Z-1)+sl(X-1,Z)+sl(X,Z),ao=(X,Z)=>{const k=v*(1-0.15*sn(X,Z)),t=surfTint(X,Z);return[k*t[0],k*t[1],k*t[2]];};const [ft,fk]=surfFloor(g.floorF&&g.floorF(x,z)||g.floorX&&g.floorX[i]||g.floorT[i],x,z),gw=(X,Z)=>grimeW(X,Z,0.16*sn(X,Z))*GRM;
   B.blT=BLEND[ft]||0;B.quad4([[x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z]],0,1,0,TUV[ft],[ao(x,z+1),ao(x+1,z+1),ao(x+1,z),ao(x,z)],fk,B.blT?[gw(x,z+1),gw(x+1,z+1),gw(x+1,z),gw(x,z)]:null);B.blT=0;if((!g.def.hub||g.def.hub==='drive')&&!g.furn[i]&&hsh(x,z,21)<0.12&&g.floorT[i]===7&&!g.front)floorQuad(B,x+0.2+hsh(x,z,22)*0.6,z+0.2+hsh(x,z,23)*0.6,0.7+hsh(x,z,24)*0.9,hsh(x,z,25)*6,TUV[47],[1,1,1],0.006);if(g.rug[i])B.quad([[x,0.004,z+1],[x+1,0.004,z+1],[x+1,0.004,z],[x,0.004,z]],0,1,0,TUV[19],[1,1,1]);if(g.furn[i])buildFurniture(B,g,x,z,g.furn[i]);else clutter(B,g,x,z);B.room=0;continue;}
  let any=false;const h=g.wh[i]||WALL_H,tn=g.tint[i]>=100?STREET_TINT[g.tint[i]-100]:g.tint[i]>=50?HL_PAINT[g.tint[i]-50].c:g.tint[i]>=0?PASTEL[g.tint[i]]:null,gm=g.glow[i]===1?1.35:1;
  const tc=c=>tn?c.map((v,k)=>v*tn[k]*gm):c.map(v=>v*gm);const WG0=[[0.62,0.62,0.66],[0.62,0.62,0.66],[1,1,1],[1,1,1]].map(tc),WG1=[[1,1,1],[1,1,1],[1,1,1],[1,1,1]].map(tc);
  const nh=j=>g.solid[j]?(g.wh[j]||WALL_H):0;
  /* per face segment: a variant/flip pick and the world-space surface tint at each corner */
  const face=(n,s,P,nx,nz)=>{B.room=rid(x+nx,z+nz);for(let y0=n,q=0;y0<h-1e-4;y0+=WALL_H,q++){const y1=Math.min(h,y0+WALL_H),Q=P(y0,y1),[t,k]=surfPick(g.wallF&&g.wallF(x,z,nx,nz,i)||g.wallX&&g.wallX[i]||g.wallT[i],x,z,1+s*8+q,0.25);
   const g0=y0<0.01&&BLEND[t];B.blT=g0||0;B.quad4(Q,nx,0,nz,TUV[t],(y0<0.01?WG0:WG1).map((c,j)=>{const m=surfTint(Q[j][0],Q[j][2]);return[c[0]*m[0],c[1]*m[1],c[2]*m[2]];}),k,g0?Q.map((p,j)=>j<2?grimeW(p[0],p[2],0.45)*GRM:0):null);B.blT=0;}};
  if(z+1<H){const n=nh(i+W);if(n<h){face(n,0,(y0,y1)=>[[x,y0,z+1],[x+1,y0,z+1],[x+1,y1,z+1],[x,y1,z+1]],0,1);any=true;if(!g.def.hub&&n===0)wallDecor(B,g,x,z);}}
  if(z-1>=0){const n=nh(i-W);if(n<h){face(n,1,(y0,y1)=>[[x+1,y0,z],[x,y0,z],[x,y1,z],[x+1,y1,z]],0,-1);any=true;}}
  if(x+1<W){const n=nh(i+1);if(n<h){face(n,2,(y0,y1)=>[[x+1,y0,z+1],[x+1,y0,z],[x+1,y1,z],[x+1,y1,z+1]],1,0);any=true;}}
  if(x-1>=0){const n=nh(i-1);if(n<h){face(n,3,(y0,y1)=>[[x,y0,z],[x,y0,z+1],[x,y1,z+1],[x,y1,z]],-1,0);any=true;}}
  if(!any){for(const [ox,oz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const nx=x+ox,nz=z+oz;if(nx>=0&&nz>=0&&nx<W&&nz<H&&!g.solid[nz*W+nx])any=true;}}
  B.room=0;const tt=g.topX&&g.topX[i]||g.topT[i];if(any||tt)B.quad([[x,h,z+1],[x+1,h,z+1],[x+1,h,z],[x,h,z]],0,1,0,tt?TUV[tt]:WUV,tt?(g.glow[i]===2?[0.85,0.95,1.15]:[1,1,1]):top);
 }
 for(const d of g.deco)drawDeco(B,g,d);drawStreetscape(B,g);venueStatic(B,g);drawAct1(B,g);drawMarina(B,g);drawAct3(B,g);drawAct4Sets(B,g);drawAct5Sets(B,g);drawFlights(B,g);drawEmpVenue(B,g);if(g.def===HUBS.lobby)drawMcDesk(B,g);if(g.def===HUBS.bunker)drawNineFront(B,g);if(g.def.hub==='drive'){drawSign(B,g.car.x,g.car.z-0.47);drawEntrance(B,g.car.x,g.car.z-0.5);drawCineSky(B,g);}
 B.upload(true);}
function buildRadar(g){const c=document.createElement('canvas');c.width=g.W*4;c.height=g.H*4;const x=c.getContext('2d');
 for(let z=0;z<g.H;z++)for(let xx=0;xx<g.W;xx++){const i=z*g.W+xx;if(g.solid[i]){let edge=false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!isSolid(xx+a,z+b))edge=true;if(edge){x.fillStyle='#e07ab4';x.fillRect(xx*4,z*4,4,4);}}
  else{x.fillStyle=g.floorT[i]===7?'#1c1a24':'#2e1f40';x.fillRect(xx*4,z*4,4,4);if(g.furn[i]){x.fillStyle='#6a4f80';x.fillRect(xx*4+1,z*4+1,2,2);}}}
 g.radar=c;}
function bfs(f,sx,sz){return WORLD.cell.bfs(G,f,sx,sz);}
function computeFlow(){const p=G.player;if(G.plan){planFlow(G);return;}bfs(G.flow,Math.floor(p.x),Math.floor(p.z));}
/* plan stages: the shared player field is a WORLD.flow field on the stage nav (rebuilt when geometry/locks change) */
function planNav(g){const P=g.plan;if(!P.nav||P.nav.stage!==g.wst){P.nav=WORLD.nav(g.wst,{cellSize:0.5,radius:0.3});P.field=null;}return P.nav;}
function planFlow(g){const p=g.player;for(let k=0;k<2;k++){try{const n=planNav(g);g.plan.field=WORLD.flow(n,[[p.x,p.z]],g.plan.field||undefined);g.flow=g.plan.field;return;}
 catch(e){g.plan.nav=null;g.plan.field=null;}}g.flow=null;}
function flowStep(f,e,fx,fz){const g=G;
 if(g.plan){if(!f||typeof f!=='object'||f instanceof Int16Array)return null;try{const n=g.plan.nav,v=WORLD.dist(n,f,e.x,e.z);if(v<0)return null;if(v<0.3)return[fx,fz];const s=WORLD.step(n,f,e.x,e.z);return s?[s[0],s[1]]:null;}catch(err){g.plan.nav=null;g.plan.field=null;return null;}}
 const W=g.W,cx=Math.floor(e.x),cz=Math.floor(e.z);let best=f[cz*W+cx];if(best<0)return null;let bx=cx,bz=cz;
 for(const [ox,oz] of [[1,0],[-1,0],[0,1],[0,-1]]){const v=f[(cz+oz)*W+cx+ox];if(v>=0&&v<best){best=v;bx=cx+ox;bz=cz+oz;}}
 if(bx===cx&&bz===cz)return[fx,fz];return[bx+0.5,bz+0.5];}

function pathClear(g,ax,az,bx,bz,r=0){return g&&g.plan?WORLD.clear(g.wst,ax,az,bx,bz,r):WORLD.cell.moveClear(g,ax,az,bx,bz,r);}
/* ================= GEOMETRY HELPERS ================= */
function doorEnd(d){if(d.len!==undefined){const a=d.base+d.th,o=doorSlide(d);return[d.hx+Math.cos(a)*(o+d.len),d.hz+Math.sin(a)*(o+d.len)];}return WORLD.geometry.doorEnd(d);}
/* plan sliding leaves (kind 'slide', WORLD leafPoly): the leaf runs from the hinge offset by slide*len*sdir along its axis */
function doorSlide(d){return d.kind==='slide'?(d.slide||0)*d.len*(d.sdir||1):0;}
function doorStart(d){const o=doorSlide(d);return o?[d.hx+Math.cos(d.base)*o,d.hz+Math.sin(d.base)*o]:[d.hx,d.hz];}
function segDist(px,pz,ax,az,bx,bz){return WORLD.geometry.segDist(px,pz,ax,az,bx,bz);}
function segInt(ax,az,bx,bz,cx,cz,dx,dz){return WORLD.geometry.segInt(ax,az,bx,bz,cx,cz,dx,dz);}
/* W2f plan stages (G.plan): the WORLD stage is authoritative for sight, rays, collision and pathing; the compat grid
   (PLAN.cells) only feeds presentation (radar, decals, particles, acoustics). */
const PLAN_RAY=[];
function los(x0,z0,x1,z1){if(G&&G.plan)return WORLD.sight(G.wst,x0,z0,x1,z1).clear;return WORLD.cell.los(G,x0,z0,x1,z1);}
function rayWall(x,z,dx,dz,max,cover){if(G&&G.plan){const r=WORLD.trace(G.wst,x,z,x+dx*max,z+dz*max,cover?0.7:1.5,PLAN_RAY)[0];
  if(!r)return null;let nx=r.nx,nz=r.nz;if(nx*dx+nz*dz>0){nx=-nx;nz=-nz;}const h={x:r.x,z:r.z,nx,nz,d:r.t0*max};if(r.door)h.door=r.door;return h;}
 return WORLD.cell.rayWall(G,x,z,dx,dz,max,cover);}
/* plan collision sweeps from the last resolved position, so a body never tunnels through a thin wall; a teleport
   (>2 m, or a new stage) is accepted as-is */
function collideGrid(c){const g=G;if(!g||!g.plan)return WORLD.cell.collideGrid(g,c);
 if(c._pw!==g.wst||!Number.isFinite(c._px)||Math.hypot(c.x-c._px,c.z-c._pz)>2){c._pw=g.wst;c._px=c.x;c._pz=c.z;return;}
 const m=WORLD.move(g.wst,c._px,c._pz,c.r,c.x-c._px,c.z-c._pz);c.x=c._px=m.x;c.z=c._pz=m.z;}
function collideDoors(c,isP){if(!G||!G.plan){const sounds=WORLD.cell.collideDoors(G,c,isP);for(let i=0;i<sounds;i++)sfx('door');return;}
 let sounds=0;for(const d of G.doors){if(d.kind==='slide'){const s=doorStart(d),e=doorEnd(d),sx=e[0]-s[0],sz=e[1]-s[1];const t=clamp(((c.x-s[0])*sx+(c.z-s[1])*sz)/(sx*sx+sz*sz),0,1),px=s[0]+sx*t,pz=s[1]+sz*t,dx=c.x-px,dz=c.z-pz,dist=Math.hypot(dx,dz),rr=c.r+(d.half??0.035)+0.025;if(dist<rr&&dist>1e-6){c.x+=dx/dist*(rr-dist);c.z+=dz/dist*(rr-dist);}continue;}
  const e=doorEnd(d),sx=e[0]-d.hx,sz=e[1]-d.hz;let t=((c.x-d.hx)*sx+(c.z-d.hz)*sz)/(sx*sx+sz*sz);t=clamp(t,0,1);
  const px=d.hx+sx*t,pz=d.hz+sz*t,dx=c.x-px,dz=c.z-pz,dist=Math.hypot(dx,dz),rr=c.r+(d.half??0.035)+0.025;if(dist>=rr||dist<1e-6)continue;
  const side=Math.sign(sx*(c.z-d.hz)-sz*(c.x-d.hx))||1;const nx=dx/dist,nz=dz/dist,pen=rr-dist;c.x+=nx*pen;c.z+=nz*pen;if(t<0.1)continue;
  const vn=Math.max(0,-(c.vx*nx+c.vz*nz)),target=vn/Math.max(t,0.35)*1.7+pen*25;
  if(Math.abs(d.w)<target||Math.sign(d.w)!==-side){if(isP&&vn>2&&Math.abs(d.w)<2)sounds++;d.w=-side*target;d.pusher=isP?'p':'e';}}
 for(let i=0;i<sounds;i++)sfx('door');}
/* static blocking at a point / along a corridor (doors excluded, as in the grid's moveClear) */
/* the step a->b ends blocked: on plan stages the whole swept segment, on grids the end cell (unchanged) */
function blockedAt(ax,az,x,z){return G&&G.plan?!WORLD.clear(G.wst,ax,az,x,z,0):isBlock(Math.floor(x),Math.floor(z));}
function surfaceAt(x,z){const g=G,cx=Math.floor(x),cz=Math.floor(z),i=cz*g.W+cx;for(const pl of g.pools)if(pl.s>0.4){const c=pl.c;if(Math.hypot(c.x-Math.sin(c.a)*0.45-x,c.z-Math.cos(c.a)*0.45-z)<pl.s*0.45)return'wet';}
 if(g.rug[i])return'soft';const f=g.floorT[i];return f===3?'soft':f===4?'wood':f===7?'street':'hard';}
function footstep(c,isP){if(!AC||!SET.sound)return;const sp=Math.hypot(c.vx,c.vz);if(sp<0.5)return;const p=G.player,d=isP?0:Math.hypot(c.x-p.x,c.z-p.z);
 let v=isP?(0.028+sp*0.005):0.035*Math.max(0,1-d/8)*Math.min(1,sp/3);if(v<0.006)return;const heavy=c.body==='fat'||c.body==='big'||c.boss;if(heavy)v*=1.25;
 pb(GB['st_'+surfaceAt(c.x,c.z)+(Math.random()*3|0)],AC.currentTime,v,(heavy?0.85:1.05)*rr());if(isP&&p.sprinting)alertNoise(p.x,p.z,4.5,'p');}
function moveChar(c,dt,isP){const ox=c.x,oz=c.z;c.x+=c.vx*dt;c.z+=c.vz*dt;collideGrid(c);collideDoors(c,isP);collideGrid(c);const m=Math.hypot(c.x-ox,c.z-oz);c.walk+=m*9;
 const si=Math.floor(c.walk/Math.PI);if(si!==c.lastStep){c.lastStep=si;if(G)footstep(c,isP);}return m;}

/* ================= FX ================= */
const bloodCol=()=>[rnd(0.42,0.72),0.02,0.03];const bloodTint=()=>{const v=rnd(0.65,1);return[v,v,v];};
function addFloorDecal(x,z,s,r,t,c){t=t===8?pick([8,49]):t===9?pick([9,50]):t===10?pick([10,51]):t;if(isSolid(Math.floor(x),Math.floor(z)))return;G.decals.push({x,z,s,r,t,c});if(G.decals.length>900)G.decals.shift();G.decalDirty=true;}
function addWallDecal(x,y,z,nx,nz,s,t,c){t=t===8?pick([8,49]):t===9?pick([9,50]):t===10?pick([10,51]):t;y=clamp(y,s/2,WALL_H-s/2);G.decals.push({w:1,x,y,z,nx,nz,s,t,c});if([8,9,49,50].includes(t)&&s>0.3){const k=1+(Math.random()*2|0);for(let i=0;i<k;i++){const off=rnd(-s*0.35,s*0.35);addDrip(x-nz*off,y-s*0.12,z+nx*off,nx,nz);}}if(G.decals.length>900)G.decals.shift();G.decalDirty=true;}
function bloodBurst(x,y,z,dir,n,spd){const g=G,base=Math.atan2(dir[0],dir[1]);for(let i=0;i<n&&g.parts.length<900;i++){const a=base+rnd(-0.8,0.8),s=rnd(0.25,1)*spd;g.parts.push({t:'b',x,y:y+rnd(-0.15,0.15),z,vx:Math.sin(a)*s,vy:rnd(0.3,4),vz:Math.cos(a)*s,s:rnd(0.04,0.085),c:bloodCol(),life:3});}}
function sparks(x,y,z,col){for(let i=0;i<5;i++)G.parts.push({t:'s',x,y,z,vx:rnd(-3,3),vy:rnd(0,3),vz:rnd(-3,3),s:0.04,c:col||[1,0.85,0.4],life:rnd(0.08,0.2)});}
function gib(x,y,z,vx,vy,vz,s,c,isHead){G.gibs.push({x,y,z,vx,vy,vz,rx:rnd(0,TAU),ry:rnd(0,TAU),wx:rnd(-12,12),wy:rnd(-12,12),sx:s[0],sy:s[1],sz:s[2],c,head:isHead});if(G.gibs.length>220)G.gibs.shift();}
function headPop(c,dir){if(c.headless)return;c.headless=true;if(c!==G.player)G.heads++;const Lk=c.look;const x=c.x,z=c.z;
 gib(x,0.92,z,dir[0]*rnd(3,5),rnd(3,5),dir[1]*rnd(3,5),[0.22,0.22,0.22],Lk.skin,true);
 if(Lk.hair)gib(x,1.03,z,dir[0]*3+rnd(-1,1),4,dir[1]*3+rnd(-1,1),[0.23,0.05,0.23],Lk.hair,false);
 for(let i=0;i<7;i++)gib(x,0.9,z,dir[0]*rnd(1,5)+rnd(-2,2),rnd(2,6),dir[1]*rnd(1,5)+rnd(-2,2),[rnd(0.06,0.12),rnd(0.05,0.1),rnd(0.06,0.12)],i%2?[0.75,0.15,0.2]:[0.55,0.04,0.06],false);
 bloodBurst(x,0.95,z,dir,55,5);c.fountain=1.8;}
function addPool(c,big){G.pools.push({c,s:0.2,max:big?rnd(1.2,1.6):rnd(0.8,1.1),r:rnd(0,TAU),tint:bloodTint()});}
function popup(x,z,txt,col){G.popups.push({x,z,txt,col:col||'#7dff9a',t:0});}
function wallSplat(x,z,dir,n){for(let i=0;i<n;i++){const a=Math.atan2(dir[0],dir[1])+rnd(-0.35,0.35);const h=rayWall(x,z,Math.sin(a),Math.cos(a),3);if(h&&!h.door)addWallDecal(h.x,rnd(0.35,0.95),h.z,h.nx,h.nz,rnd(0.6,1.05),pick([8,9,10]),bloodTint());}}
function shake(v){if(SET.shake)G.shake=Math.max(G.shake,v);}

