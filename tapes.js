'use strict';
/* ================= TROPHIES AND HIDDEN TAPES (N11) =================
   HIDDEN TAPES: twenty cassettes are tucked away in the hubs (streets, McWey Tower, the clubs, the mall, the casino, Nine's, homes).
   Walk over one to pick it up: each has a line of Miami lore, and six of them put a new song on the home hi-fi. Each spot is picked
   from the hub's own map with a fixed hash of the tape, so a tape is always in the same place. Found tapes are kept per character
   (p.tapes) and listed on the phone (TAPES).
   TROPHY CABINET: every home gets a glass cabinet by the door with a plinth for each big win: the Shark's tooth, Lex's silk, Kade's
   hard hat, Vale's gold pen, the Cardinal's ring, a La Perla gold bar and the crown of Miami. USE it to look.
   Loaded before the inline script; game globals are used at call time. */
const HUB_TAPES=[
 {k:'t01',hub:'drive',n:'OCEAN DRIVE, 3 A.M.',lore:'The neon stays on all night because McWey pays the power bill for the whole strip.',track:'n_voltage'},
 {k:'t02',hub:'drive',n:'PARKING TICKETS',lore:'Metro-Dade wrote 400 tickets on Ocean Drive in 1985. None of them on a car with gold plates.'},
 {k:'t03',hub:'lobby',n:'THE BELLHOP\'S TAPE',lore:'McWey Tower was built on a ground lease. Somebody else owns the dirt under it. Remember that.'},
 {k:'t04',hub:'office',n:'DICTATION, 52ND FLOOR',lore:'"Note to self: the gold goes in the plinth, the plinth goes in the window, the window faces Moreau."',track:'n_chrome'},
 {k:'t05',hub:'club',n:'TONY\'S MIXTAPE',lore:'Tony has thrown out three councilmen, one bishop and Lex Sterling, twice.'},
 {k:'t06',hub:'club',n:'DRESSING ROOM',lore:'The girls at the Velvet Palms keep a list of the worst tippers in Miami. McWey is on it.',track:'n_heat'},
 {k:'t07',hub:'mall',n:'ESCALATOR BOSSA (DEMO)',lore:'The Galleria\'s fountain was meant to be gold. The council said no. Vic Velour says yes anyway.'},
 {k:'t08',hub:'mall',n:'VIC\'S SALES PITCH',lore:'"Every car on this lot has had one careful owner. Careful not to get caught."'},
 {k:'t09',hub:'mall2',n:'HIGH SCORE',lore:'The Starlite Zone\'s top score belongs to someone called MRT. Morty Glass played Galaga on the company card.',track:'n_sapphire'},
 {k:'t10',hub:'mall2',n:'DOC\'S PRESCRIPTION',lore:'Doc Feelgood was a real doctor once. He still has the diploma. He bought it twice.'},
 {k:'t11',hub:'casino',n:'THE PIT BOSS',lore:'La Perla\'s cage is counted every forty minutes. The counting room is under the floor.'},
 {k:'t12',hub:'casino',n:'DOÑA PILAR',lore:'Pilar ran a casino in Havana before the revolution. She remembers a young man who ran the cage. She never says his name.',track:'n_killswitch'},
 {k:'t13',hub:'bunker',n:'NINE\'S INVENTORY',lore:'Nine has never sold a gun. He rents them, forever, with no returns.'},
 {k:'t14',hub:'bunker',n:'RANGE DAY',lore:'The back wall of Nine\'s range is a bank vault door. Nobody asks which bank.'},
 {k:'t15',hub:'slobby',n:'THE SEABREEZE CONCIERGE',lore:'The Seabreeze has had the same concierge since 1952. He has seen everything and kept every receipt.'},
 {k:'t16',hub:'garage',n:'CORAL TOWER, LEVEL P1',lore:'Moreau\'s Countach is still in the garage, under a sheet. Nobody has the keys. Nobody wants them.'},
 {k:'t17',hub:'home0',n:'ROOM 14',lore:'Room 14 at the Sunset was McWey\'s first office. The bullet holes in the door are his.',track:'n_hollow'},
 {k:'t18',hub:'home3',n:'VILLA SOLANA',lore:'Star Island used to be a sandbar. Every house on it was built on money that was never declared.'},
 {k:'t19',hub:'home3b',n:'THE VELVET VAULT',lore:'Mama Rosa ran the best girls in Havana. She came over on the same boat as the gold. Ask her about the crossing sometime.'},
 {k:'t20',hub:'home5',n:'THE LOW TIDE',lore:'The houseboat\'s last owner left owing six months on the mooring. He is still on the bottom of the marina.'}];
const TAPE_TRACKS=HUB_TAPES.filter(t=>t.track).map(t=>t.track);
function tapeBook(p){p=p||myProg();if(!p.tapes||typeof p.tapes!=='object'||Array.isArray(p.tapes))p.tapes={};return p.tapes;}
const tapeN=p=>HUB_TAPES.filter(t=>tapeBook(p)[t.k]).length;
const tapeHasTrack=k=>HUB_TAPES.some(t=>t.track===k&&tapeBook()[t.k]);
function tapeHubKey(g){if(!g||!g.def||typeof HUBS==='undefined')return null;for(const k in HUBS)if(HUBS[k]===g.def)return k;return null;}
/* where a hub's tapes lie: free floor cells, a fixed hash of the tape picks one, kept apart from each other and from where you come in */
function tapeSetup(g){g.tapes=[];const hk=tapeHubKey(g);if(!hk||!g.player)return;const list=HUB_TAPES.filter(t=>t.hub===hk);if(!list.length)return;const W=g.W,p=g.player;
 const free=(x,z)=>x>0&&z>0&&x<W-1&&z<g.H-1&&!g.solid[z*W+x]&&!g.furn[z*W+x];
 const cells=[];for(let z=1;z<g.H-1;z++)for(let x=1;x<W-1;x++)if(free(x,z)&&free(x+1,z)&&free(x-1,z)&&free(x,z+1)&&free(x,z-1))cells.push([x+0.5,z+0.5]);
 for(const t of list){let h=2166136261;for(const ch of t.k+hk)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
  const ok=cells.filter(([x,z])=>Math.hypot(x-p.x,z-p.z)>=4&&g.tapes.every(q=>Math.hypot(q.x-x,q.z-z)>=6));const pool=ok.length?ok:cells;if(!pool.length)continue;
  const [x,z]=pool[h%pool.length];g.tapes.push({t,x,z,got:!!tapeBook()[t.k]});}}
function tapeTick(dt){const g=G;if(!g||!g.def||!g.def.hub||g.seq||!g.player)return;if(!g.tapes)tapeSetup(g);const p=g.player;
 for(const q of g.tapes){if(q.got||Math.hypot(q.x-p.x,q.z-p.z)>0.8)continue;q.got=true;tapeBook()[q.t.k]=1;saveProg();sfx('pick');
  const n=tapeN();banner('TAPE '+n+'/'+HUB_TAPES.length+' · '+q.t.n,q.t.lore);if(q.t.track)setTimeout(()=>{if(G===g)popup(p.x,p.z-0.5,'NEW SONG ON THE HOME HI-FI','#2de2e6');},1800);}
 if(g.slots&&!g.trophy)trophySetup(g);}
function drawTapes(B,g){if(!g.tapes)return;const T=g.T||0;for(const q of g.tapes){if(q.got)continue;const y=0.32+Math.sin(T*3+q.x)*0.05,a=T*1.6+q.z;
  B.box(TRS(q.x,y,q.z,a,0.32,0.05,0.2),[0.08,0.08,0.1]);B.box(TRS(q.x,y+0.03,q.z,a,0.26,0.012,0.1),[1,0.25,0.65],true);B.box(TRS(q.x,0.02,q.z,a,0.5,0.01,0.5),[0.18,0.7,0.75],true);}}
/* the phone's TAPES list */
function tapeListHTML(){const b=tapeBook();const got=HUB_TAPES.filter(t=>b[t.k]);
 return `<b>TAPES ${got.length}/${HUB_TAPES.length}</b>`+(got.length?got.map(t=>`<div style="text-align:left;margin:4px 0"><span style="color:#ff5fb8">${t.n}</span> · ${t.lore}${t.track?' <span style="color:#2de2e6">♪</span>':''}</div>`).join(''):'<div>None yet. Look around the places you go.</div>');}

/* ---------- the trophy cabinet ---------- */
const TROPHIES=[
 {k:'shark',n:'THE SHARK\'S TOOTH',d:'From Moreau\'s tank, the night the Penthouse changed hands.',ok:()=>missionDone('c2'),col:[0.95,0.94,0.88]},
 {k:'lex',n:'LEX\'S SILK',d:'A pocket square off the Royal Flush, whatever you decided about him.',ok:()=>missionDone('c7'),col:[1,0.3,0.7]},
 {k:'kade',n:'KADE\'S HARD HAT',d:'Dorian Kade bought half of Miami. He did not buy the crane.',ok:()=>missionDone('c10'),col:[1,0.82,0.15]},
 {k:'vale',n:'VALE\'S GOLD PEN',d:'Conrad Vale signed everything with it. He signed his last loan on the runway.',ok:()=>missionDone('c13'),col:[0.9,0.75,0.3]},
 {k:'card',n:'THE CARDINAL\'S RING',d:'The Family\'s man in Miami kissed nobody\'s ring but this one.',ok:()=>missionDone('c16'),col:[0.75,0.1,0.2]},
 {k:'perla',n:'A LA PERLA GOLD BAR',d:'One bar from the vault under the casino floor.',ok:()=>{const p=myProg();return !!(p.heist&&p.heist.perla&&p.heist.perla.runs>0);},col:[1,0.85,0.25]},
 {k:'crown',n:'THE CROWN OF MIAMI',d:'Every front, every racket, every crew. King of Miami.',ok:()=>{const p=myProg();return !!(p.wflags&&p.wflags.king_miami);},col:[1,0.9,0.4]}];
const trophyN=()=>TROPHIES.filter(t=>t.ok()).length;
/* by the door: the nearest free floor cell against a wall, a few steps from where you come in */
function trophySetup(g){g.trophy={x:0,z:0,a:0,ok:false};const p=g.player,W=g.W;if(!p)return;let best=null,bd=1e9;
 for(let z=1;z<g.H-1;z++)for(let x=1;x<W-1;x++){const i=z*W+x;if(g.solid[i]||g.furn[i])continue;const cx=x+0.5,cz=z+0.5,d=Math.hypot(cx-p.x,cz-p.z);if(d<2.5||d>9||d>=bd)continue;
  for(const [dx,dz] of [[0,-1],[0,1],[-1,0],[1,0]]){const w=(z+dz)*W+x+dx;if(!g.solid[w]||g.solid[(z-dz)*W+x-dx])continue;
   const side=[[dz,dx],[-dz,-dx]];if(side.some(([sx,sz])=>g.solid[(z+sz)*W+x+sx]||g.furn[(z+sz)*W+x+sx]))continue;bd=d;best={x:cx+dx*0.22,z:cz+dz*0.22,a:dz?0:Math.PI/2};break;}}
 if(best)g.trophy=Object.assign(best,{ok:true});}
function trophyTargets(g,t){const c=g.trophy;if(!c||!c.ok)return;t.push({k:'trophy',fn:()=>trophyLook(),x:c.x,z:c.z,r:1.5,lbl:'TROPHY CABINET · '+trophyN()+'/'+TROPHIES.length});}
function trophyLook(){const won=TROPHIES.filter(t=>t.ok());sfx('blip');if(!won.length){banner('TROPHY CABINET','Seven empty plinths. Go and fill them.');return;}
 const g=G;g.trophyI=((g.trophyI|0)+1)%won.length;const t=won[g.trophyI];banner(t.n+'  ('+won.length+'/'+TROPHIES.length+')',t.d);}
function drawTrophies(B,g){const c=g.trophy;if(!c||!c.ok)return;const ca=Math.cos(c.a),sa=Math.sin(c.a);
 B.box(TRS(c.x,0.45,c.z,c.a,2.0,0.9,0.42),[0.22,0.12,0.06]);B.box(TRS(c.x,0.91,c.z,c.a,2.04,0.03,0.46),[0.75,0.6,0.25],true);
 B.box(TRS(c.x,1.32,c.z,c.a,2.0,0.8,0.4),[0.55,0.75,0.8]);
 TROPHIES.forEach((t,k)=>{const o=(k-3)*0.27,x=c.x+ca*o,z=c.z-sa*o;B.box(TRS(x,0.97,z,c.a,0.18,0.08,0.18),[0.12,0.1,0.1]);if(!t.ok())return;
  const y=1.12;if(t.k==='shark')B.box(TRS(x,y,z,c.a+0.6,0.06,0.2,0.06),t.col,true);else if(t.k==='kade')B.box(TRS(x,y-0.04,z,c.a,0.2,0.1,0.18),t.col,true);
  else if(t.k==='perla')B.box(TRS(x,y-0.05,z,c.a,0.2,0.07,0.1),t.col,true);else if(t.k==='crown'){B.box(TRS(x,y-0.03,z,c.a,0.18,0.1,0.18),t.col,true);B.box(TRS(x,y+0.05,z,c.a+0.78,0.08,0.08,0.08),[0.9,0.15,0.3],true);}
  else B.box(TRS(x,y,z,c.a+0.3,0.12,0.12,0.12),t.col,true);});}
