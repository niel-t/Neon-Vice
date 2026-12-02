'use strict';
/* ================= OPERATOR STORIES (N2) =================
   Three personal jobs each for Sal, Gus and Jules, built on the backstory canon (docs/BACKSTORIES.md, "Hooks for later"):
   - SAL: the capo who wore the wire, his father's real chain, and a sit-down that tells Miami there is one family now.
   - GUS: the man from Philadelphia, the man who set up the Passyunk diner, and the Lo Bianco widow.
   - JULES: Morty Glass's twin black book, Morty's widow, and the federal agent who froze his accounts.
   Each job plays on a floor you already know with its own chain of steps (twist 'op'): TAKE something, TALK to someone, PUT DOWN a
   named man, or HOLD against waves from the street. Then clear the floor and get to the car as usual.
   Only the operator you play sees their jobs. They are offered on the phone (PERSONAL) and in McWey's job list (STORY). Each finished
   job sets its own flag (o_don1 ...). Loaded before the inline script; game globals are used at call time. */
const OP_STORY={
 don:[
  {id:'o_don1',name:"THE CAPO'S TAPES",base:1,after:'c2',area:'WASHINGTON AVENUE',
   brief:'Frankie Russo wore the wire that put the Benedettis away. The Feds gave him a new name and the door at the Flamingo. The tapes he made are in the back.',
   steps:[{k:'grab',lbl:'TAKE THE WIRE TAPES',pay:1500,line:['THE WIRE TAPES','Two years of your family talking. Now find Frankie.']},
    {k:'boss',lbl:'PUT DOWN FRANKIE RUSSO',name:'FRANKIE RUSSO',weapon:'shotgun',hp:5,look:{jacket:0x6a5a48,shirt:0xe8e0d0,pants:0x3a3028,hs:'buzz',hair:0x5a5048,stache:true,belly:true},
     taunt:'"SAL! IT WAS THE FEDS OR MY KIDS!"',line:['FRANKIE RUSSO','Federal Hill can sleep tonight.']}]},
  {id:'o_don2',name:'THE REAL CHAIN',base:5,after:'c5',area:'OCEAN VIEW MALL',
   brief:'A Providence fence named Vito Calla bought your father\'s chain off the pawn shop. He is moving it through a jeweller at the Ocean View Mall tonight.',
   steps:[{k:'boss',lbl:'PUT DOWN VITO CALLA',name:'VITO CALLA',weapon:'colt45',hp:4,look:{jacket:0x2a2a40,shirt:0xc8a040,pants:0x2a2a40,hs:'slick',chain:true,shades:true},
     taunt:'"IT\'S JUST GOLD, SAL. I\'LL MAKE YOU A PRICE."',line:['VITO CALLA','He had the pawn ticket in his wallet.']},
    {k:'grab',lbl:'TAKE BACK THE CHAIN',pay:2500,line:['YOUR FATHER\'S CHAIN','Real gold, warm from the case. The plated one goes in the canal.']}]},
  {id:'o_don3',name:'ONE FAMILY',base:9,after:'c9',area:'THE GRAND BISCAYNE',
   brief:'Three bosses are at the Grand Biscayne tonight: Havana, Boston and Medellín. You want a word with each of them, in person. Then they will know who Miami answers to.',
   steps:[{k:'meet',lbl:'TALK TO EL VIEJO',name:'EL VIEJO',look:{jacket:0xf2ead8,shirt:0x2a5a8a,pants:0xf2ead8,hs:'slick',hair:0xd8d8d0,cigar:true},line:['EL VIEJO','"Havana always paid the man with the most guns. Today that is you."']},
    {k:'meet',lbl:'TALK TO MICKEY DOYLE',name:'MICKEY DOYLE',look:{jacket:0x1e3a24,shirt:0xf0f0f0,pants:0x1e3a24,hs:'buzz',hair:0xb04a20},line:['MICKEY DOYLE','"Boston stays in Boston. Understood, Mr. Benedetti."']},
    {k:'meet',lbl:'TALK TO DON RAFAEL',name:'DON RAFAEL',look:{jacket:0x101014,shirt:0xb01818,pants:0x101014,hs:'slick',stache:true,watch:true},line:['DON RAFAEL','"We will see." He makes a call on the way out.']},
    {k:'waves',lbl:'HOLD THE BALLROOM',n:2,size:3,line:['THE ANSWER','His men are in the lobby. Answer them.']}],
   end:['ONE FAMILY','Three bosses, one answer. This city answers to one family.']}],
 consigliere:[
  {id:'o_cons1',name:'THE MAN FROM PHILADELPHIA',base:0,after:'c2',area:'ROUTE 1',
   brief:'Tony says a man from Philadelphia has been asking about you around town. He is at the Sunset Motel, and he did not come alone.',
   steps:[{k:'meet',lbl:'TALK TO THE MAN FROM PHILLY',name:'NICKY BRUNO',look:{jacket:0x5a4030,shirt:0xe8d8b8,pants:0x3a3028,hs:'buzz',hair:0x3a2a20},line:['NICKY BRUNO','"The widow sent me to warn you, Gus. They sent somebody else to kill you."']},
    {k:'waves',lbl:'HOLD THE MOTEL',n:2,size:3,line:['THE CONTRACT','Two cars with Pennsylvania plates. Advise them.']}],
   end:['THE MAN FROM PHILADELPHIA','Nicky gives you a name before he leaves: Sonny Testa.']},
  {id:'o_cons2',name:'PASSYUNK AVENUE',base:4,after:'c5',area:'THE STARLIGHT',
   brief:'Sonny Testa set up the diner meeting where the Don died. He runs numbers out of the Starlight Arcade now. His payment book is in the back office.',
   steps:[{k:'grab',lbl:'TAKE THE PAYMENT BOOK',pay:1500,line:['THE PAYMENT BOOK','Forty thousand, the week after Passyunk. Paid to Sonny. Signed by Paulie Lo Bianco.']},
    {k:'boss',lbl:'PUT DOWN SONNY TESTA',name:'SONNY TESTA',weapon:'mac10',hp:5,look:{jacket:0x8a2a6a,shirt:0x101010,pants:0x202020,hs:'slick',shades:true,chain:true},
     taunt:'"IT WAS BUSINESS, COUNSELLOR!"',line:['SONNY TESTA','Advice given.']}]},
  {id:'o_cons3',name:"THE WIDOW'S LETTER",base:3,after:'c9',area:'VICE MARINA',
   brief:'Mrs. Lo Bianco is on a yacht at the marina, with her nephew Paulie, who paid for the Passyunk hit. Show her the book. Mind the nephew.',
   steps:[{k:'meet',lbl:'SHOW MRS. LO BIANCO THE BOOK',name:'MRS. LO BIANCO',look:{fem:true,calm:1,skirt:0.6,jacket:0x101010,shirt:0x101010,pants:0x101010,hs:'bob',hair:0xd0d0d0,pearls:true},
     line:['MRS. LO BIANCO','"Carmine always said you were the only honest man at the table." She looks at Paulie.']},
    {k:'boss',lbl:'PUT DOWN PAULIE LO BIANCO',name:'PAULIE LO BIANCO',weapon:'m16',hp:6,look:{jacket:0xd8d0c0,shirt:0x2a2a2a,pants:0xd8d0c0,hs:'slick',hair:0x101010,watch:true},
     taunt:'"YOU\'RE NOTHING WITHOUT A NAME, GUS!"',line:['PAULIE LO BIANCO','The family will hear about this. They already have.']}],
   end:['THE WIDOW\'S LETTER','"Come home, Augusto." Philadelphia wants its consigliere back.']}],
 money:[
  {id:'o_money1',name:'THE TWIN BOOK',base:6,after:'c3',area:'THE STUDIO',
   brief:'Morty Glass kept two black books. You carried one up to McWey. A record producer bought the other at the estate sale and keeps it at the studio.',
   steps:[{k:'grab',lbl:'TAKE THE TWIN BOOK',pay:2000,line:['THE TWIN BOOK','Every price in Miami in Morty\'s hand. Some names are crossed out in red.']},
    {k:'boss',lbl:'PUT DOWN MILO STARR',name:'MILO STARR',weapon:'pistol',hp:4,look:{jacket:0xff6fae,shirt:0x101010,pants:0xf0f0f0,hs:'big',hair:0x2a1a10,shades:true},
     taunt:'"I WAS GOING TO SELL IT BACK TO YOU!"',line:['MILO STARR','At what price, Milo?']}]},
  {id:'o_money2',name:"MORTY'S WIDOW",base:8,after:'c8',area:'OCEAN DRIVE',
   brief:'Ruth Glass wrote to you. A demolition crew is squeezing her for Morty\'s debts at the old building on Ocean Drive. She says she has something of Morty\'s for you.',
   steps:[{k:'meet',lbl:'TALK TO RUTH GLASS',name:'RUTH GLASS',look:{fem:true,calm:1,skirt:0.55,jacket:0x6a5a7a,shirt:0xf0e8f0,pants:0x6a5a7a,hs:'bob',hair:0x9a9aa0},
     line:['RUTH GLASS','"He kept a third set, Julian. In a box at Vale Trust. Here is the key."']},
    {k:'waves',lbl:'GET RUTH OUT',n:2,size:3,line:['THE CREW COMES BACK','They want what she just gave you.']}]},
  {id:'o_money3',name:"THE FEDS' MAN",base:12,after:'c12',area:'THE CORAL ROOM',
   brief:'The box at Vale Trust held proof: Agent Lyle Pruitt, who froze your accounts, was on Morty\'s payroll. Tonight he is dining at the Coral Room with his own freeze order in his pocket.',
   steps:[{k:'boss',lbl:'PUT DOWN AGENT PRUITT',name:'AGENT LYLE PRUITT',weapon:'silenced',hp:5,look:{jacket:0x3a4048,shirt:0xf0f0f0,pants:0x3a4048,hs:'buzz',hair:0x6a5a48,glasses:true},
     taunt:'"FEDERAL AGENT! DROP IT, PRYCE!"',line:['AGENT LYLE PRUITT','Morty paid him monthly. You paid him once.']},
    {k:'grab',lbl:'TAKE THE FREEZE ORDER',pay:3000,line:['THE FREEZE ORDER','Signed by Pruitt, paid for by Morty. Your money is your own again.']}],
   end:['THE FEDS\' MAN','The black book has one less name in it.']}]};
const OP_BY_ID={};for(const k in OP_STORY)for(const d of OP_STORY[k]){d.op=k;OP_BY_ID[d.id]=d;}
const OP_BOSS_PAY=2000;
if(typeof MISSIONS==='object')for(const id in OP_BY_ID){const d=OP_BY_ID[id];
 MISSIONS[id]={kind:'story',name:d.name,base:d.base,stages:['legacy'],start:'legacy',unlock:{all:[{op:d.op},{done:d.after}]},rewards:[{flag:id}],rev:1,twist:'op',brief:d.brief};}

/* the jobs the operator you play can see: [{d, open, done}] */
function opList(){const id=typeof CHARS!=='undefined'&&CHARS[selIdx]?CHARS[selIdx].id:null,ds=OP_STORY[id]||[],ctx=missionCtx();
 return ds.map(d=>({d,open:missionUnlocked(d.id,ctx),done:missionDone(d.id)}));}
function opLook(o){const c=v=>typeof v==='number'?hex(v):v,L={skin:hex(0xd9a37c),shoes:hex(0x141414),hair:hex(0x1a1410),bw:1.0,bd:1.0,bh:1.0};
 for(const k in o)L[k]=['jacket','shirt','pants','hair','shoes','skin'].includes(k)?c(o[k]):o[k];return L;}

/* ---------- the job (applyTwist / updateTwist / objAction / objGrab / drawTwist / guide call these) ---------- */
function opSetup(g){const d=OP_BY_ID[MISSION];if(!d||!g.player)return;const p=g.player,W=g.W,picked=[];
 const free=(x,z)=>x>0&&z>0&&x<W-1&&z<g.H-1&&!g.solid[z*W+x]&&!g.furn[z*W+x]&&!isOut(g,x,z);
 const cells=[];for(let z=1;z<g.H-1;z++)for(let x=1;x<W-1;x++)if(free(x,z)&&free(x+1,z)&&free(x-1,z)&&free(x,z+1)&&free(x,z-1)){const cx=x+0.5,cz=z+0.5,dp=Math.hypot(cx-p.x,cz-p.z);if(dp>=8)cells.push({x:cx,z:cz,dp});}
 cells.sort((a,b)=>b.dp-a.dp);
 const spot=()=>{for(const md of [7,4,2]){const c=cells.find(c=>picked.every(q=>Math.hypot(q.x-c.x,q.z-c.z)>=md));if(c){picked.push(c);return c;}}return {x:p.x+1,z:p.z};};
 const tg=d.steps.map(s=>{if(s.k==='grab'){const c=spot();return {x:c.x,z:c.z,got:false};}
  if(s.k==='meet'){const c=spot(),n=makeChar(c.x,c.z,opLook(s.look),false);n.kind='op';n.state='idle';n.r=0.3;n.a=n.a0=0;return {c:n,x:c.x,z:c.z,met:false};}
  if(s.k==='boss'){const c=spot(),e=makeEnemy(g,g.def,levelIdx,s.weapon||'pistol',false,c.x,c.z);Object.assign(e.look,opLook(s.look));e.hp=e.maxhp=s.hp||5;e.r=0.32;e.mini='op';e.opName=s.name;e.pers='careful';return {e};}
  return {list:null};});
 g.opj={d,i:0,tg};g.obj={label:d.steps[0].lbl,n:0,total:d.steps.length,done:false};
 if(typeof buildRadar==='function')buildRadar(g);opEnter(g);}
/* a step starts: waves come in from the street; a man who is already dead is already done */
function opEnter(g){const o=g.opj,s=o.d.steps[o.i],t=o.tg[o.i];if(!s)return;
 if(s.k==='waves'&&!t.list){const n0=g.enemies.length;t.list=[];t.left=s.n||1;t.backT=0.8;}
 if(s.k==='boss'&&t.e&&!t.e.alive)opNext(g);}
function opNext(g){const o=g.opj,s=o.d.steps[o.i];if(!s)return;
 if(s.line)banner(s.line[0],s.line[1]);o.i++;g.obj.n=o.i;
 if(o.i>=o.d.steps.length){g.obj.done=true;const e=o.d.end;const more=g.enemies.some(q=>q.alive&&!q.spared);
  setTimeout(()=>{if(G===g&&state==='play')banner(e?e[0]:o.d.name,(e?e[1]+' ':'')+(more?'Clear the floor and get to the car.':'Get to the car.'));},2600);return;}
 g.obj.label=o.d.steps[o.i].lbl;opEnter(g);}
function opTick(dt){const g=G,o=g&&g.opj,p=g&&g.player;if(!o||!p)return;
 for(const t of o.tg)if(t.c){const c=t.c;c.a=Math.atan2(p.x-c.x,p.z-c.z);}
 const s=o.d.steps[o.i],t=o.tg[o.i];if(!s)return;
 for(const q of o.tg)if(q.e&&q.e.alive&&!q.seen&&q.e.state==='chase'){q.seen=1;const st=o.d.steps[o.tg.indexOf(q)];popup(q.e.x,q.e.z-0.4,st.taunt||st.name,'#ffd36b');}
 if(s.k==='boss'&&t.e&&!t.e.alive){g.score+=OP_BOSS_PAY;g.gpts=(g.gpts||0)+OP_BOSS_PAY;popup(t.e.x,t.e.z,'+$'+fmt(OP_BOSS_PAY),'#7dff9a');opNext(g);return;}
 if(s.k==='waves'&&t.list){if(t.left>0){t.backT-=dt;if(t.backT<=0){const n0=g.enemies.length;empWave(g,s.size||3);for(let k=n0;k<g.enemies.length;k++)t.list.push(g.enemies[k]);t.left--;t.backT=10;
    banner('THEY\'RE HERE',t.left?'More are coming':'Last of them');if(typeof buildRadar==='function')buildRadar(g);}}
  else if(t.list.every(e=>!e.alive))opNext(g);}}
function opAction(p){const g=G,o=g&&g.opj;if(!o||!p)return null;const s=o.d.steps[o.i],t=o.tg[o.i];if(!s)return null;
 if(s.k==='grab'&&!t.got&&Math.hypot(t.x-p.x,t.z-p.z)<1.3)return {b:'TAKE',h:s.lbl};
 if(s.k==='meet'&&!t.met&&Math.hypot(t.x-p.x,t.z-p.z)<1.7)return {b:'TALK',h:s.lbl};
 return null;}
function opGrab(p){const g=G,o=g&&g.opj;if(!opAction(p))return false;const s=o.d.steps[o.i],t=o.tg[o.i];
 if(s.k==='grab'){t.got=true;const v=s.pay||0;g.score+=v;g.gpts=(g.gpts||0)+v;sfx('cash');popup(t.x,t.z,v?'+$'+fmt(v):s.lbl,'#7dff9a');}
 else{t.met=true;sfx('pick');popup(t.x,t.z-0.4,s.name,'#2de2e6');}
 opNext(g);return true;}
function opGuide(g){const o=g.opj;if(!o)return null;const s=o.d.steps[o.i],t=o.tg[o.i];if(!s)return null;
 if(s.k==='grab')return {x:t.x,z:t.z,k:'obj',lbl:s.lbl};if(s.k==='meet')return {x:t.x,z:t.z,k:'obj',lbl:s.lbl};
 if(s.k==='boss'&&t.e&&t.e.alive)return {x:t.e.x,z:t.e.z,k:'obj',lbl:s.name};return null;}
function drawOp(B,g){const o=g.opj;if(!o)return;
 o.tg.forEach((t,k)=>{const s=o.d.steps[k];if(s.k==='grab'&&!t.got){B.box(TRS(t.x,0.22,t.z,0.3,0.5,0.44,0.36),[0.28,0.18,0.1]);B.box(TRS(t.x,0.46,t.z,0.3,0.3,0.06,0.22),[0.9,0.78,0.3],true);}
  if(t.c)drawChar(B,t.c);});}
