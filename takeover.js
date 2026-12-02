'use strict';
/* Split out of index.html's inline script (C10): Act 2 (Hostile Takeover: glass, grenades, Lex's
   last moment, the boat and chopper props), the Velvet Palms club and lap dances, home life (beds, side jobs, mornings, furniture,
   decor), the cameo, the elevator, McWey's chat and office, and the lobby lounge.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
if(!gl)throw new Error('no webgl');/* no WebGL: stop here too, so the page shows the one clear error instead of a chain of missing names */
/* ================= ACT 2: HOSTILE TAKEOVER ================= */
function act2Setup(g,i){g.nades=[];act1Setup(g,i);if(!(i>=3))return;act2PlaySetup(g,i);const W=g.W,cells=ch=>{const o=[];for(let z=0;z<g.H;z++)for(let x=0;x<W;x++)if(g.rows[z][x]===ch)o.push({x:x+0.5,z:z+0.5,ix:x,iz:z});return o;};
 const sol=a=>{for(const q of a)g.solid[q.iz*W+q.ix]=1;};
 if(i===3){g.boats=cells('Y');g.obj={label:'SINK THE BOATS',n:0,total:g.boats.length,done:false};}
 if(i===4){g.cabs=cells('c');sol(g.cabs);const hk=cells('a');sol(hk);g.hockey=hk;}
 if(i===5){g.manq=cells('n').map((q,k)=>{const m=makeChar(q.x,q.z,{skin:[0.9,0.88,0.84],jacket:hex(pick([0xff9ec7,0x9ae3e6,0xffe39a,0xffffff,0xc9b6f2])),shirt:[0.96,0.96,0.96],pants:hex(pick([0xf2f2f2,0x2a2030,0x9ad8e0])),shoes:[0.9,0.9,0.9],hs:null,bw:1,bd:1,bh:1},false);m.a=pick([0,Math.PI,Math.PI/2,-Math.PI/2]);m.kind='manq';return m;});
  const el=cells('e');sol(el);g.elev=el;g.wreck=1;setTimeout(()=>{if(G===g&&state==='play')banner("THEY TRASHED YOUR "+carName(myCar()),"Lex's goons hit your ride while you shopped. Now it's personal.");},2600);}
 if(i===6){g.panes=cells('%');sol(g.panes);g.glassSet=new Set(g.panes.map(q=>q.iz*W+q.ix));const c=cells('!')[0];g.studioC=c;if(c){const sg=makeChar(c.x+1.0,c.z,{skin:[0.95,0.82,0.7],jacket:hex(0xff4fa6),shirt:[0.96,0.96,0.96],pants:hex(0x2a2030),shoes:[0.9,0.9,0.9],hs:'slick',hair:hex(0xe3c26a),bw:1,bd:1,bh:1},false);sg.kind='singer';sg.a=0;g.singer=sg;g.obj={label:'QUESTION THE SINGER',n:0,total:1,done:false};}}
 if(i===8||i===9||i===10){const f=lexFate();if(f==='spared'){g.tip=true;const msg=i===8?'Lex calls: "The charges are by the cranes. I owe you."':i===9?'Lex texts: "The safe is in the casino back room. We\'re even."':null;if(msg)setTimeout(()=>{if(G===g&&state==='play')banner('LEX, THE SPARED',msg);},3200);}else if(f==='dead'&&i===8){g.score+=2500;setTimeout(()=>{if(G===g&&state==='play')popup(g.player.x,g.player.z-0.5,"LEX'S ESTATE  +$2,500",'#ffd36b');},3000);}}
 if(i===12&&!g.stageManaged)act4Rest(g);
 if(i===9){g.safe=cells('N')[0];if(g.safe){sol([g.safe]);g.obj={label:'GET THE LEDGER',n:0,total:1,done:false};}}
 if(i===8){g.rigs=cells('N').map(q=>({x:q.x,z:q.z,cut:false}));g.obj={label:'CUT THE CHARGE WIRES',n:0,total:g.rigs.length,done:false};}
 if(i===7){const y=cells('y');if(y.length){const xs=y.map(q=>q.ix),zs=y.map(q=>q.iz);g.tank={x0:Math.min(...xs),x1:Math.max(...xs)+1,z0:Math.min(...zs),z1:Math.max(...zs)+1};}}}
function updateAct2(dt){const g=G;updateOnAir(dt);updateFlood(dt);updateTwist(dt);updateCrowd(dt);
 if(g.studioC&&AC&&!MUS.muffled){const p=g.player,d=Math.hypot(p.x-g.studioC.x,p.z-g.studioC.z),k=clamp(1-d/16,0,1);g.mT=(g.mT||0)-dt;if(g.mT<=0){g.mT=0.2;mFilt.frequency.setTargetAtTime(lerp(700,18000,k*k),AC.currentTime,0.3);}}
 if(g.wreck&&Math.random()<dt*30){g.parts.push({t:'c',x:g.car.x+rnd(-0.8,0.8),y:0.6,z:g.car.z+rnd(-0.4,0.4),vx:rnd(-0.2,0.2),vy:rnd(0.8,1.8),vz:rnd(-0.2,0.2),s:0.07,c:Math.random()<0.5?[1,0.55,0.1]:[0.2,0.18,0.18],life:0.7});}}
/* breakable studio glass: a bullet shatters the pane and carries on */
function paneH(g,q){return g.rows[q.iz][q.ix-1]==='%'||g.rows[q.iz][q.ix+1]==='%';}
/* see-through panes: drawn in the blended pool pass with the atlas tile the shader renders at 30% alpha */
function drawPanes(P){const g=G;if(g&&g.mansion)mvPanes(P,g);if(g&&g.rhome)rhPanes(P,g);if(g&&g.slots&&g.slots.f&&homeFurn().tank){const q=g.slots.f,t=homeLook(g.home),w=[1.0,1.4,2.6][t],h=[0.6,0.9,1.6][t],y0=[0.45,0.45,0.2][t];P.box(TRS(q.x,y0+h/2,q.z,0,w,h,0.55),t===0?[0.5,0.62,0.32]:[0.35,0.7,1],false,TUV[20]);}/* studio: window glass, the sliding terrace doors and the glass under the terrace rail */
 if(g&&g.slots&&g.home===0)for(const [x0,x1] of [[3,5],[19,21]])P.box(TRS((x0+x1)/2,0.785,7.5,0,x1-x0,0.73,0.04),[0.34,0.36,0.26],false,TUV[20]); /* Room 14: two grimy windows */
 if(g&&g.slots&&g.home===1){const pc=[0.3,0.58,0.72];for(const [x0,x1] of [[4,7],[13,15],[17,19],[23,26]])P.box(TRS((x0+x1)/2,0.785,11.5,0,x1-x0,0.73,0.04),pc,false,TUV[20]);
  const sl=(g.slideT||0)*0.94;for(const sd of [-1,1])P.box(TRS(16+sd*(0.5+sl),0.575,11.5+sd*0.06,0,0.98,1.13,0.04),pc,false,TUV[20]);P.box(TRS(16,0.74,7.5,0,28,0.44,0.03),pc,false,TUV[20]);}
 /* penthouse: tinted night glass in the windows, the sliding terrace doors and the glass rail */
 if(g&&g.slots&&g.home===2){const pc=[0.16,0.3,0.46];for(const [x0,x1] of [[4,7],[11,14],[20,23],[24,27]])P.box(TRS((x0+x1)/2,0.785,9.5,0,x1-x0,0.73,0.04),pc,false,TUV[20]);
  const sl=(g.slideT||0)*0.94;for(const sd of [-1,1])P.box(TRS(17+sd*(0.5+sl),0.575,9.5+sd*0.06,0,0.98,1.13,0.04),pc,false,TUV[20]);P.box(TRS(17,0.3,4.5,0,30,0.4,0.03),pc,false,TUV[20]);}
 if(!g||!g.panes)return;for(const q of g.panes){const h=paneH(g,q);P.box(TRS(q.x,0.97,q.z,0,h?1.0:0.04,1.86,h?0.04:1.0),[0.55,0.85,1],false,TUV[20]);}}
function hitGlass(ix,iz){const g=G;if(!g.glassSet)return false;const k=iz*g.W+ix;if(!g.glassSet.has(k))return false;g.glassSet.delete(k);g.solid[k]=0;g.navVer=(g.navVer|0)+1;g.panes=g.panes.filter(q=>q.iz*g.W+q.ix!==k);
 for(let n=0;n<16;n++)g.parts.push({t:'c',x:ix+0.5+rnd(-0.4,0.4),y:rnd(0.3,1.6),z:iz+0.5+rnd(-0.4,0.4),vx:rnd(-2,2),vy:rnd(0,2),vz:rnd(-2,2),s:0.05,c:[0.75,0.95,1],life:0.7});sfx('ric');alertNoise(ix+0.5,iz+0.5,6);g.glassBroken=(g.glassBroken||0)+1;if(g.wst&&g.wst.legacy===g)WORLD.syncCell(g.wst,g,k);return true;}
/* gold grenades: Lex lobs them, and so can you once Nine sells his launcher */
function throwNade(c,own,tx,tz){const g=G;if(!g.nades)g.nades=[];if(tx===undefined){const sa=Math.sin(c.a),ca=Math.cos(c.a);let d=6;if(own==='p'&&g.aimX!==undefined){d=clamp(Math.hypot(g.aimX-c.x,g.aimZ-c.z),1.5,8);}tx=c.x+sa*d;tz=c.z+ca*d;}
 const dist=Math.hypot(tx-c.x,tz-c.z);g.nades.push({sx:c.x,sz:c.z,x:c.x,z:c.z,y:0.9,tx,tz,t:0,dur:clamp(dist/8,0.45,1.0),own,spin:rnd(0,TAU)});sfx('throw');}
function updateNades(dt){const g=G;if(!g.nades||!g.nades.length)return;for(const n of g.nades){n.t+=dt;const k=Math.min(1,n.t/n.dur);n.x=lerp(n.sx,n.tx,k);n.z=lerp(n.sz,n.tz,k);n.y=0.15+Math.sin(k*Math.PI)*1.5+(1-k)*0.6;n.spin+=dt*12;if(k>=1)explode(n);}g.nades=g.nades.filter(n=>!n.done);}
function explode(n){const g=G,p=g.player;n.done=true;sfx('double');sfx('crash');shake(0.7);rumble(0.9,0.9,260);g.flash=0.35;g.flashC=[1,0.55,0.15];alertNoise(n.x,n.z,14);
 for(let i=0;i<30;i++){const a=rnd(0,TAU),v=rnd(1.5,5);g.parts.push({t:'c',x:n.x,y:0.4,z:n.z,vx:Math.cos(a)*v,vy:rnd(1,4),vz:Math.sin(a)*v,s:rnd(0.06,0.14),c:Math.random()<0.6?[1,rnd(0.45,0.8),0.1]:[0.25,0.22,0.22],life:rnd(0.35,0.8)});}
 addFloorDecal(n.x,n.z,1.6,rnd(0,TAU),47,[0.12,0.1,0.1]);const R=2.2;
 if(p.alive&&n.own!=='p'){const d=Math.hypot(p.x-n.x,p.z-n.z);if(d<R*0.9){const dir=[(p.x-n.x)/(d||1),(p.z-n.z)/(d||1)];hurtPlayer(dir,'grenade');}}
 for(const e of g.enemies){if(!e.alive)continue;const d=Math.hypot(e.x-n.x,e.z-n.z);if(d>R)continue;const dir=[(e.x-n.x)/(d||1),(e.z-n.z)/(d||1)];if(e.boss){if(n.own==='p')hitEnemy(e,'shotgun',dir,3);}else killEnemy(e,'shotgun',dir);}
 if(g.glassSet)for(const q of g.panes.slice())if(Math.hypot(q.x-n.x,q.z-n.z)<R)hitGlass(q.ix,q.iz);}
/* the finisher on Lex: each one pays off his Act 1 insult */
const FIN={consigliere:[['LEX "SILKS" STERLING',"Wait — wait! I can pay you! I've got a Testarossa!"],['P',"You wanted to talk family names, Silks? Here's your ledger."],['P',"Go fetch."]],
 money:[['LEX "SILKS" STERLING',"Wait — wait! I can pay you! I've got a Testarossa!"],['P',"*stuffs a stack of hundreds into his mouth*"],['P',"Keep the change."]],
 don:[['LEX "SILKS" STERLING',"Wait — wait! I can pay you! I've got a Testarossa!"],['P',"Pure gold tie, huh?"],['P',"...Funny. It's leaving a green mark."]]};
/* the finisher on Vale (Act 4), aboard his jet: each operator takes back what the banker held over them */
const FIN_VALE={consigliere:[['CONRAD VALE',"Be reasonable. Everybody in this city has a price, and I know all of them."],['P',"Frankie told me who paid for the diner, Mr Vale."],['P',"Consider this my advice."]],
 money:[['CONRAD VALE',"Be reasonable. Everybody in this city has a price, and I know all of them."],['P',"*takes the black book from his jacket*"],['P',"Morty kept better books."]],
 don:[['CONRAD VALE',"Be reasonable. Everybody in this city has a price, and I know all of them."],['P',"*unhooks the gold chain from his watch*"],['P',"That was my father's."]]};
/* the finisher on the Cardinal (Act 5), on McWey's roof: the Family's old man meets the three people it threw away */
const FIN_CARD={consigliere:[['DON ETTORE BASTIANI',"Ferrante. Carmine's widow is my niece. That letter she sent you was a warning."],['P',"I read it twice, Don Ettore."],['P',"This is my reply."]],
 money:[['DON ETTORE BASTIANI',"Forty bars, Mr Pryce. You read the book. You know what he took."],['P',"I know what everybody owes."],['P',"Your account is closed."]],
 don:[['DON ETTORE BASTIANI',"Benedetti. I sat at the table that let Providence fall. It was business, Salvatore."],['P',"Then this is business too."],['P',"For Providence."]]};
/* The moment before Lex dies: he is down and begging. 1 = spare him, 2 = finish him. Spared, he stays on the deck (e.spared) and the floor
   clears without him; the payout then records lex_spared (alive) instead of lexDead. Act 3 reads that: see lexFate(). */
function updateMercy(dt){const g=G,m=g.mercy,e=m.e;m.t+=dt;g.T+=dt;e.down=9999;
 if(m.t<0.5)return;if(!m.shown){m.shown=1;popup(e.x,e.z,e.cardinal?'"WAIT. LET US TALK LIKE MEN."':e.vale?'"WAIT. EVERYONE HAS A PRICE."':'"WAIT! I CAN PAY YOU!"','#ffd36b');sfx('boss');}
 if(e.cardinal!==!!m.card){m.card=e.cardinal;$('bSpare').textContent=e.cardinal?'TAKE THE DEAL':'SPARE HIM';}
 if((m.bt-=dt)<=0&&e.cardinal){m.bt=2.3;banner('THE CARDINAL: "GIVE ME McWEY, AND MIAMI IS YOURS."',touchMode?'TAP TAKE THE DEAL OR FINISH':'[1] TAKE THE DEAL        [2] FINISH HIM');}
 else if(m.bt<=0){m.bt=2.3;banner(e.vale?'VALE BEGS: "NAME YOUR NUMBER. I\'LL WIRE IT TONIGHT."':'LEX BEGS: "I\'VE GOT A TESTAROSSA!"',touchMode?'TAP SPARE OR FINISH':'[1] SPARE HIM        [2] FINISH HIM');}
 if(m.t<1.2){pressed.spare=pressed.finish=false;return;}m.ask=1;const spare=keys.Digit1||keys.Numpad1||pdown(2)||pressed.spare,kill=keys.Digit2||keys.Numpad2||pdown(1)||pressed.finish;pressed.spare=pressed.finish=false;
 if((spare||kill)&&e.cardinal)$('bSpare').textContent='SPARE HIM';
 if(spare&&e.cardinal){g.mercy=null;e.spared=true;e.state='idle';act5Deal(g,e);sfx('pick');}
 else if(spare){g.mercy=null;e.spared=true;e.state='idle';popup(e.x,e.z,'SPARED','#7dff9a');if(e.vale){e.cuffed=1;e.weapon=null;g.valeSpared=1;banner('YOU SPARED CONRAD VALE','McWey will want a word with him. Now stop the jet.');}else banner('YOU SPARED LEX','He stays on the deck, watching you finish the yacht.');sfx('pick');}
 else if(kill){g.mercy=null;if(e.vale){const pw=g.player.weapon,wd=pw&&WD[pw.type];g.valeHand=!(wd&&!wd.melee);popup(e.x,e.z-0.4,g.valeHand?'BY HAND':'A BULLET','#ffd36b');}killEnemy(e,m.type,m.dir||[0,1]);}}
const lexFate=()=>{const p=myProg();return p.lexDead?'dead':(dlgObj(p,'wflags')||{}).lex_spared?'spared':null;};
function updateFin(dt){const g=G,f=g.fin,id=rideId(),FT=f.e.vale?FIN_VALE:f.e.cardinal?FIN_CARD:FIN,L=FT[id]||FT.don,e=f.e,p=g.player;f.t+=dt;g.T+=dt;
 const next=()=>{f.step++;if(f.step>=L.length){g.fin=null;if(e.vale)banner('CONRAD VALE IS DONE','Now the fuel valve in the rear hold. Make it look like an accident.');else if(e.cardinal)act5Finished(g,e);else banner('LEX "SILKS" STERLING IS DONE','Clear the yacht, then back to the car');return;}const q=L[f.step];f.line={who:q[0]==='P'?CHARS[selIdx].name:q[0],txt:q[1],t:0};f.lineT=1.2+q[1].length*0.045;
  if(f.step===1){if(id==='money'){for(let i=0;i<40;i++)g.parts.push({t:'c',x:e.x,y:0.7,z:e.z,vx:rnd(-2,2),vy:rnd(0.5,3),vz:rnd(-2,2),s:0.08,c:[0.35,0.8,0.4],life:1.2});sfx('cash');}
   if(id==='consigliere'){for(let i=0;i<16;i++)g.parts.push({t:'c',x:e.x,y:1.0,z:e.z,vx:rnd(-1,1)+(f.dir?f.dir[0]*4:0),vy:rnd(1,3),vz:rnd(-1,1)+(f.dir?f.dir[1]*4:0),s:0.07,c:[0.95,0.93,0.85],life:1.3});sfx('throw');}
   if(id==='don'){for(let i=0;i<14;i++)g.parts.push({t:'c',x:e.x,y:1.3,z:e.z,vx:rnd(-1,1),vy:rnd(0,1.5),vz:rnd(-1,1),s:0.04,c:[1,0.85,0.3],life:0.9});}}
  if(f.step===2&&e.vale){shake(0.4);sfx('punch');popup(e.x,e.z,id==='don'?'THE CHAIN':id==='money'?'THE BLACK BOOK':'ADVICE GIVEN','#ffd36b');}
  else if(f.step===2&&e.cardinal){shake(0.5);sfx('punch');popup(e.x,e.z,id==='don'?'FOR PROVIDENCE':id==='money'?'ACCOUNT CLOSED':'THE LAST WORD','#ffd36b');}
  else if(f.step===2){if(id==='money'){e.sunk=true;for(let i=0;i<20;i++)g.parts.push({t:'c',x:e.x,y:0.1,z:e.z,vx:rnd(-2,2),vy:rnd(1,3),vz:rnd(-2,2),s:0.06,c:[0.75,0.95,1],life:0.8});sfx('ric');shake(0.4);}
   if(id==='consigliere'){const dir=f.dir||[0,1];e.vx=dir[0]*9;e.vz=dir[1]*9;e.vy=3;e.y=0.01;sfx('throw');setTimeout(()=>{if(G===g)e.sunk=true;},700);}
   if(id==='don'){popup(e.x,e.z,'GREEN MARK','#7dff9a');sfx('punch');}}};
 if(f.step<0){if(f.t>0.9)next();}else if(f.line){f.line.t+=dt;if(f.line.t>f.lineT)next();}
 if(f.t>1.2&&(pressed.perk||pressed.grab||mouse.down||keys.Enter)){mouse.down=false;keys.Enter=false;while(g.fin)next();}}
/* Act 2 props */
/* every speedboat is the classic mahogany runabout (marina.js) */
function drawSpeedboat(B,x,z,a,col){drawRiva(B,x,z,a,col);}
/* the chopper: a sleek twin-engine executive helicopter. Lofted fuselage (elliptic sections from the nose back to the tail boom),
   wraparound tinted glass, a gold pinstripe, engine cowling on top, a shrouded tail fan, swept fin, skids, and a four-blade rotor */
const HELI_ST=[[1.62,0.03,0.04,0.6],[1.5,0.2,0.2,0.6],[1.32,0.36,0.34,0.63],[1.05,0.48,0.46,0.68],[0.7,0.55,0.53,0.73],[0.2,0.58,0.56,0.77],[-0.35,0.56,0.55,0.79],[-0.8,0.46,0.47,0.84],
 [-1.12,0.28,0.3,0.92],[-1.4,0.15,0.17,0.98],[-2.2,0.11,0.12,1.0],[-2.85,0.08,0.09,1.02],[-3.05,0.03,0.04,1.03]];
function heliLoft(B,b,st,N,col){const GL=TUV[57],PT=TUV[56],R=st.map(([x,w,h,c])=>{const r=[];for(let k=0;k<=N;k++){const t=k/N*TAU;r.push([x,c+h*Math.sin(t),w*Math.cos(t)]);}return r;});
 const tw=p=>apply(b,p[0],p[1],p[2]),nrm=(p0,p1,p2)=>{const u=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],v=[p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(n[0],n[1],n[2]);return l<1e-9?null:n.map(q=>q/l);};
 for(let i=0;i<st.length-1;i++)for(let k=0;k<N;k++){const P=[R[i][k],R[i+1][k],R[i+1][k+1],R[i][k+1]],c0=[(st[i][0]+st[i+1][0])/2,(st[i][3]+st[i+1][3])/2,0],o=col(i,k,(k+0.5)/N*TAU,(st[i][0]+st[i+1][0])/2);
  const T=P.map(tw);let n=nrm(T[0],T[1],T[2])||nrm(T[0],T[2],T[3]);if(!n)continue;const cw=tw(c0),m=[(T[0][0]+T[2][0])/2-cw[0],(T[0][1]+T[2][1])/2-cw[1],(T[0][2]+T[2][2])/2-cw[2]];
  if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0){T.reverse();n=n.map(q=>-q);}B.quad(T,n[0],n[1],n[2],o.g?GL:PT,o.c);}}
function drawHeli(B,x,z,a,T,sc){const {b,P}=rideKit(B,x,z,sc||1,a),BODY=[0.92,0.92,0.94],TRIM=[0.14,0.14,0.17],GLS=[0.05,0.08,0.13],CH=[0.72,0.72,0.76],DK=[0.1,0.1,0.12];
 /* the fuselage: glass wraps the nose and runs down the cabin sides, a gold pinstripe below the windows, a pale belly */
 heliLoft(B,b,HELI_ST,16,(i,k,t,cx)=>{const sn=Math.sin(t),cs=Math.abs(Math.cos(t));
  if(cx>0.85&&sn>-0.15&&!(cx>1.45&&sn<0.2))return{c:GLS,g:1};if(cx>-0.55&&cx<0.7&&sn>0.08&&sn<0.62&&cs>0.6)return{c:GLS,g:1};
  if(cx>-1.2&&sn>-0.18&&sn<-0.06)return{c:GOLD};if(sn<-0.75&&cx>-1.1)return{c:TRIM};return{c:BODY};});
 /* the engine cowling and its intakes and exhausts on top */
 heliLoft(B,b,[[0.75,0.02,0.02,1.3],[0.6,0.24,0.12,1.32],[0.0,0.34,0.16,1.36],[-0.7,0.3,0.15,1.33],[-1.15,0.16,0.1,1.24],[-1.3,0.02,0.02,1.22]],10,(i,k,t)=>({c:Math.sin(t)>0.6&&i===2?TRIM:BODY}));
 for(const sd of [-1,1]){P(0.25,1.37,sd*0.32,0,0.36,0.1,0.04,DK);P(-1.05,1.3,sd*0.2,-0.3,0.22,0.1,0.12,[0.25,0.24,0.26]);P(-1.12,1.3,sd*0.2,-0.3,0.08,0.07,0.08,[0.05,0.05,0.05]);}
 /* the doors: seams and gold handles, the step */
 for(const sd of [-1,1]){const zz=sd*0.565;P(0.72,0.72,zz,0,0.015,0.62,0.01,DK);P(-0.6,0.72,zz,0,0.015,0.6,0.01,DK);P(0.0,0.62,sd*0.585,0,0.14,0.025,0.015,GOLD);P(0.05,0.3,sd*0.6,0,0.7,0.03,0.1,CH);}
 /* the tail: swept fin over a shrouded fan, the horizontal stabiliser with its end plates, nav lights */
 {const tx=-2.95;for(let k=0;k<12;k++){const an=k*TAU/12;P(tx+Math.cos(an)*0.26,1.03+Math.sin(an)*0.26,0,an,0.06,0.15,0.16,BODY);}P(tx,1.03,0,0,0.04,0.04,0.14,DK);
  for(let k=0;k<7;k++){const an=k*TAU/7+T*40;P(tx+Math.cos(an)*0.11,1.03+Math.sin(an)*0.11,0,an,0.2,0.03,0.02,DK);}
  P(tx-0.05,1.55,0,-0.45,0.34,0.62,0.05,BODY);P(tx-0.12,1.87,0,-0.45,0.2,0.08,0.05,GOLD);P(tx+0.1,0.72,0,0.35,0.22,0.3,0.04,BODY);
  P(-2.35,1.03,0,0,0.3,0.03,1.3,BODY);for(const sd of [-1,1]){P(-2.38,1.08,sd*0.66,-0.2,0.28,0.24,0.03,BODY);P(-2.3,1.03,sd*0.68,0,0.05,0.05,0.05,sd>0?[0.1,1.4,0.3]:[1.4,0.1,0.1],undefined,true);}
  P(-1.6,1.0,0,0,0.9,0.02,0.02,GOLD);}
 /* skids: two tubes with turned-up toes on slanted cross tubes */
 for(const sd of [-1,1]){const zz=sd*0.62;P(0.0,0.05,zz,0,2.0,0.05,0.05,CH);P(1.08,0.1,zz,0.5,0.24,0.05,0.05,CH);P(-1.05,0.08,zz,-0.35,0.14,0.05,0.05,CH);
  for(const xx of [0.55,-0.55])B.box(A.mul(A.mul(b,A.T(xx,0.22,sd*0.5)),A.mul(A.RX(sd*0.55),A.S(0.05,0.36,0.05))),CH);}
 /* the rotor: mast, hub, four tapered blades (spinning with T), a red beacon */
 P(-0.15,1.5,0,0,0.1,0.18,0.1,DK);P(-0.15,1.6,0,0,0.26,0.06,0.26,CH);B.box(A.mul(A.mul(b,A.T(-0.15,0.3,0)),A.S(0.06,0.06,0.06)),[1.4,0.1,0.1],true);
 for(let i=0;i<4;i++){const m0=A.mul(A.mul(b,A.T(-0.15,1.63,0)),A.RY(T*14+i*Math.PI/2));B.box(A.mul(m0,A.mul(A.T(1.1,0,0),A.S(2.0,0.025,0.17))),[0.12,0.12,0.14]);B.box(A.mul(m0,A.mul(A.T(2.2,0,0),A.S(0.25,0.024,0.12))),[0.12,0.12,0.14]);B.box(A.mul(m0,A.mul(A.T(2.27,0.002,0),A.S(0.12,0.026,0.125))),GOLD);}
 P(-0.15,1.67,0,0,0.16,0.05,0.16,BODY);P(-0.15,1.7,0,0,0.05,0.04,0.05,[1.4,0.15,0.15],undefined,true);}
function drawAct2(B,g){const T=g.T,bx=(x,y,z,sx,sy,sz,c,em,ry)=>B.box(TRS(x,y,z,ry||0,sx,sy,sz),c,!!em);
 if(g.nades)for(const n of g.nades){B.box(A.mul(A.mul(A.T(n.x,n.y+liftAt(n.x,n.z),n.z),A.RY(n.spin)),A.S(0.13,0.13,0.17)),GOLD,true);}
 if(g.tip){for(const r of (g.rigs||[]))if(!r.cut)bx(r.x,1.2,r.z,0.07,2.4,0.07,[0.3,1,0.5],true);if(g.safe&&!(g.obj&&g.obj.done))bx(g.safe.x,1.4,g.safe.z,0.07,2.8,0.07,[0.3,1,0.5],true);}
 if(g.safe){const q=g.safe;bx(q.x,0.45,q.z,0.7,0.9,0.6,[0.28,0.3,0.34]);bx(q.x,0.5,q.z+0.31,0.28,0.28,0.02,g.obj&&g.obj.done?[0.2,0.8,0.3]:[0.9,0.7,0.2],true);}
 if(g.rigs)g.rigs.forEach(r=>{bx(r.x,0.2,r.z,0.5,0.4,0.36,[0.5,0.1,0.1]);bx(r.x,0.45,r.z,0.1,0.1,0.1,r.cut?[0.2,0.8,0.3]:[1,0.1,0.1],r.cut||Math.sin(g.T*8)>0);});
 if(g.boats)g.boats.forEach((q,i)=>{if(q.sunk)return;drawMarinaBoat(B,g,q,i,[[1,0.3,0.75],[0.2,0.9,1],[1,0.8,0.2]][i%3]);if(q.fuse>0&&Math.sin(g.T*22)>0)bx(q.x,0.9,q.z,0.3,0.3,0.3,[1,0.1,0.1],true);});
 if(g.cabs)g.cabs.forEach((q,i)=>{bx(q.x,0.8,q.z,0.7,1.6,0.6,[0.12,0.05,0.2]);const cc=[[1,0.3,0.75],[0.3,0.9,1],[1,0.85,0.3],[0.5,1,0.5]][(i+Math.floor(T*2))%4];bx(q.x,1.05,q.z+0.31,0.5,0.4,0.01,cc,true);bx(q.x,1.55,q.z+0.31,0.6,0.12,0.01,[1,0.3,0.75],true);bx(q.x,0.75,q.z+0.33,0.55,0.08,0.1,[0.3,0.3,0.35]);});
 if(g.hockey)g.hockey.forEach((q,i)=>{bx(q.x,0.45,q.z,1.0,0.9,1.0,[0.12,0.1,0.18]);bx(q.x,0.905,q.z,0.96,0.02,0.96,[0.92,0.95,1]);bx(q.x,0.93,q.z,1.0,0.04,0.04,[0.3,0.9,1],true);if(i%4===0){const px=q.x+0.5+Math.sin(T*3+i)*0.6,pz=q.z+0.5+Math.cos(T*2.3+i)*0.6;bx(px,0.93,pz,0.12,0.03,0.12,[1,0.3,0.6],true);}});
 if(g.manq)for(const m of g.manq)drawChar(CB(m),m);if(g.singer)drawChar(CB(g.singer),g.singer);
 if(g.elev)g.elev.forEach((q,i)=>{bx(q.x,1.3,q.z,0.06,2.6,0.06,GOLD);bx(q.x,0.05+((Math.sin(T*0.6+i)+1)*0.9),q.z,0.9,0.08,0.9,[0.75,0.9,1],true);bx(q.x,2.55,q.z,1.0,0.06,1.0,GOLD);});
 if(g.panes)for(const q of g.panes){const h=paneH(g,q);bx(q.x,1.92,q.z,h?1.0:0.12,0.05,h?0.12:1.0,[0.25,0.25,0.3]);bx(q.x,0.03,q.z,h?1.0:0.12,0.06,h?0.12:1.0,[0.25,0.25,0.3]);}
 if(g.studioC){const c=g.studioC;bx(c.x,0.06,c.z,1.6,0.04,1.6,[1,0.3,0.75],true);bx(c.x,1.0,c.z,0.05,2.0,0.05,[0.4,0.4,0.45]);bx(c.x,1.6,c.z+0.15,0.14,0.2,0.1,[0.15,0.15,0.17]);for(let i=0;i<8;i++){const h=0.1+Math.abs(Math.sin(T*8+i))*0.5;bx(c.x-0.7+i*0.2,0.1+h/2,c.z-0.9,0.12,h,0.06,[0.3,1,0.6],true);}}
 if(g.tank){const t=g.tank;drawTankLife(B,T,t.x0,t.x1,(t.z0+t.z1)/2,(t.z1-t.z0)*0.3,0.08,0.03,1.1,0.06,0.3);}
 if(g.wreck){for(let i=0;i<5;i++)bx(g.car.x-0.9+i*0.45,0.55,g.car.z+((i*37)%3-1)*0.2,0.3,0.04,0.3,[0.05,0.05,0.05]);}}
/* ---- Velvet Palms: stage, dancers, Tony at the bar ---- */
const CLUB_MOVES=['sway','pole','lambada','hair','spin','drop','strut'];
const DANCER_NAMES=['CHERRY','DESTINY','CRYSTAL','ROXANNE','STARR','MONIQUE','JADE','BAMBI'];
const STAGE_FITS=[[0xff2d95,0xffd36b],[0x2de2e6,0xffffff],[0xc9b6f2,0xff6fae],[0xffd36b,0x1a1a22],[0x7dff9a,0xff2d95]];
/* every girl is her own person: hair colour and style, skin, body size and lingerie style are rolled once (dancerProf) and kept
   when she changes outfit colours on stage. ix spreads the styles so the girls on one stage never look alike. */
const DANCER_HAIR=[0xf3e3a0,0xe8c860,0xc8964a,0x101010,0x3a2214,0x6a3a1a,0xa5332a,0xd2452a,0xff6fae,0x3ab0ff,0x9a5ae0,0xf0f0f4];
const DANCER_BODY=[{body:'slim',sc:[0.94,0.95,0.94],curve:1.0},{body:'slim',sc:[0.95,1.05,0.95],curve:1.1},{body:'normal',sc:[0.98,1,0.98],curve:1.2},{body:'normal',sc:[1.0,1,1.0],curve:1.32},{body:'normal',sc:[1.03,0.99,1.03],curve:1.45}];
/* every girl's figure follows her look: skin tone and hair colour pick her bust size, her seat (hips and behind) and how small the waist is */
function dancerFigure(P){const key=String(P.sk)+'|'+String(P.hair);let h=2166136261;for(let i=0;i<key.length;i++){h^=key.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}
 const u=k=>((h>>>(k*8))&255)/255;
 /* sizes run from petite to very full, bust and seat picked separately, so every combination turns up */
 const BUSTS=[0.62,0.82,1.02,1.22,1.42,1.62],SEATS=[0.6,0.8,1.0,1.2,1.4,1.62];
 return{waist:0.74+0.1*u(0),bust:BUSTS[Math.floor(u(1)*6)%6]+0.08*(u(3)-0.5),hips:SEATS[Math.floor(u(2)*6)%6]+0.08*(((h*7)>>>4&255)/255-0.5)};}
const DANCER_LING=['bikini','bodysuit','corset','lace','babydoll','leopard','strappy','leotard'];
/* faces: eye colour, lipstick and eyeshadow; each girl gets her own mix */
const DANCER_IRIS=['#3a2414','#5a3a1a','#6a5a24','#2e6a3a','#2a5a9a','#5a6470'],DANCER_LIP=[[225,30,90],[200,20,40],[240,90,110],[150,30,70],[235,110,80],[190,110,110]],DANCER_SHADOW=['rgba(150,60,140,.55)','rgba(60,110,210,.5)','rgba(235,90,160,.5)','rgba(210,160,60,.5)','rgba(40,30,40,.55)','rgba(40,170,160,.45)'];
/* hairstyles: mostly long (straight, waist-length, waves, the 80s feathered cut), plus perms, ponytails, bobs and braids;
   girls with dark skin mostly wear an afro, an afro puff or box braids, in natural dark shades */
const GIRL_HS=['long','xlong','waves','long','xlong','waves','big','pony','bob','braids'],GIRL_HS_DARK=['afro','afro','afro','puff','braids','braids','xlong','waves'];
const AFRO_HS=new Set(['afro','puff','braids']),AFRO_HAIR=[0x141010,0x2a1a12,0x3e2618,0x5a3420];
const darkSkin=c=>c[0]*0.3+c[1]*0.59+c[2]*0.11<0.45;
/* her hair colour: natural dark for afros and braids, otherwise from the dancer palette (i spreads the colours) */
const girlHairC=(P,i,pal)=>AFRO_HS.has(P.hs)?hex(AFRO_HAIR[((i%AFRO_HAIR.length)+AFRO_HAIR.length)%AFRO_HAIR.length]):hex(pal);
function dancerProf(ix){const sh=a=>a.slice().sort(()=>Math.random()-0.5),k=ix==null?(Math.random()*12|0):ix,sk=hex(pick([0xefcaa8,0xd9a37c,0x8a5a3a,0xf0c8a0,0x6b4226,0xb07850,0xf8dcc8,0xc89a6a,0x4a2c1a,0xe0b48c])),hs=pick(darkSkin(sk)?GIRL_HS_DARK:GIRL_HS);
 return{sk,hs,hair:girlHairC({hs},k,DANCER_HAIR[(k*5+(Math.random()*3|0))%DANCER_HAIR.length]),
  iris:DANCER_IRIS[(k*7+(Math.random()*3|0))%DANCER_IRIS.length],lip:DANCER_LIP[(k*3+(Math.random()*2|0))%DANCER_LIP.length],shadow:DANCER_SHADOW[(k*5+(Math.random()*2|0))%DANCER_SHADOW.length],
  bod:DANCER_BODY[(k*2+(Math.random()*2|0))%DANCER_BODY.length],ling:DANCER_LING[(k+(Math.random()*2|0)*2)%DANCER_LING.length],hose:pick([null,null,'sheer','net']),hoseC:pick([[0.04,0.04,0.06],[0.55,0.02,0.1],[0.95,0.95,0.97]])};}
function dancerLook(fit,stage,prof){const f=STAGE_FITS[fit%STAGE_FITS.length],P=prof||dancerProf(fit),sk=P.sk;
 const L={fem:true,dancer:true,calm:1,sleeves:false,crop:true,skirt:0,skin:sk,jacket:hex(f[0]),shirt:hex(f[1]),pants:sk,shoes:hex(f[0]),hs:P.hs,hair:P.hair,medallion:Math.random()<0.5,chain:true,heels:true,bw:0.92*P.bod.sc[0],bd:0.94*P.bod.sc[2],bh:1.02*P.bod.sc[1],
  body:P.bod.body,sc:P.bod.sc,curve:P.bod.curve,...dancerFigure(P),iris:P.iris,lip:P.lip,shadow:P.shadow,ling:P.ling,hose:P.hose,hoseC:P.hoseC};
 if(stage>=1){L.jacket=hex(f[1]);L.shirt=hex(f[0]);}return L;}
function clubSetup(g){const W=g.W,cells=ch=>{const o=[];for(let z=0;z<g.H;z++)for(let x=0;x<W;x++)if(g.rows[z][x]===ch)o.push({x:x+0.5,z:z+0.5});return o;};
 g.park={x:g.car.x,z:g.car.z};venueLot(g);const S=cells('S').concat(cells('j'));const xs=S.map(q=>q.x),zs=S.map(q=>q.z);g.stage={x0:Math.min(...xs)-0.5,x1:Math.max(...xs)+0.5,z0:Math.min(...zs)-0.5,z1:Math.max(...zs)+0.5};
 const sc={x:(g.stage.x0+g.stage.x1)/2,z:(g.stage.z0+g.stage.z1)/2};g.disco={x:sc.x,z:sc.z};g.lights.push({x:sc.x,y:2.2,z:sc.z,r:6,c:[1.6,0.15,0.35]});
 for(const q of S)g.solid[Math.floor(q.z)*W+Math.floor(q.x)]=1;
 /* the same girls work here every night and each one always looks the same (her look is seeded by her name, gfClubLook),
    so the one you keep coming back for is recognisably her; girlfriends you took home are not on the roster any more */
 const names=gfClubNames(cells('j').length);
 const dancers=cells('j').map((q,i)=>{const{prof,fit,L}=gfClubLook(names[i]);const d=makeChar(q.x,q.z,L,false);d.prof=prof;d.kind='sdancer';d.pole=q;d.y=0.36;d.tips=0;d.stage=0;d.boost=0;d.ph=i*2.1;d.fit=fit;d.dname=names[i];d.r=0.25;
  d.move=CLUB_MOVES[i%CLUB_MOVES.length];d.mt=0;d.md=rnd(4,7);d.moveE=1;d.sa=i*2.1;g.npcs.push(d);return d;});
 for(const q of cells('u')){const pt=makeChar(q.x,q.z,Object.assign(NPCLOOK.guest(),{calm:1}),false);pt.kind='patron';pt.a=Math.atan2(sc.x-q.x,sc.z-q.z);pt.r=0.28;g.npcs.push(pt);}
 for(const q of cells('g')){const b=makeChar(q.x,q.z,NPCLOOK.guard(),false);b.kind='bouncer';b.state='idle';b.a=b.a0=Math.PI/2;b.r=0.3;g.npcs.push(b);}
 /* the main room (where guests wander), the VIP rooms behind the doors on the south wall, and where a dancer steps off the stage */
 /* the VIP doors: the lowest row with two or more doors (the front door below them is a single one) */
 let doorZ=0;for(let z=g.H-1;z>0&&!doorZ;z--)if(g.rows[z].split('D').length>2)doorZ=z;
 const isSolid=(x,z)=>g.solid[z*W+x]===1,rooms=[];for(let x=0;x<W;x++)if(g.rows[doorZ][x]==='D'){let x0=x,x1=x;while(!isSolid(x0-1,doorZ+1))x0--;while(!isSolid(x1+1,doorZ+1))x1++;let z1=doorZ+1;while(!isSolid(x,z1+1))z1++;
  rooms.push({x0,x1:x1+1,z0:doorZ+1,z1:z1+1,doorX:x+0.5,doorZ:doorZ+0.5,chairX:x+0.5,chairZ:z1+0.42,n:rooms.length+1});}
 let topD=0;for(let z=0;z<doorZ&&!topD;z++)if(z>6&&g.rows[z].indexOf('D')>=0)topD=z;
 const room={x0:1,x1:W-1,z0:topD+1,z1:doorZ};
 for(const r of rooms)g.lights.push({x:r.chairX,y:2.1,z:r.chairZ-1.1,r:3.8,c:[1.6,0.22,0.55]});
 for(const q of [[3,room.z0+1],[W-4,room.z0+1],[3,room.z1-1],[W-4,room.z1-1]])g.lights.push({x:q[0],y:2.3,z:q[1],r:5,c:[1.4,0.08,0.18]});
 const vip={chairX:rooms[0].chairX,chairZ:rooms[0].chairZ,doorX:rooms[0].doorX,doorZ:rooms[0].doorZ,active:false,dancer:null,room:null,escort:null,t:0,camK:0};
 let front=null;for(let z=g.H-1;z>doorZ&&!front;z--){const x=g.rows[z].indexOf('D');if(x>=0)front={x,z:z+1};}
 g.club={front,dancers,tony:g.npcs.find(n=>n.kind==='tony'),stools:cells('i').concat(cells('y')),sc,talkI:0,vip,rooms,room,flow:new Int16Array(W*g.H),flowT:0,back:null};if(g.club.tony)g.club.tony.a=g.club.tony.a0=-Math.PI/2;
 g.car={x:sc.x,z:sc.z};clubLife(g);g.obj='TIP THE DANCERS · BOOK A VIP ROOM WITH TONY';banner('VELVET PALMS',touchMode?'Tap a dancer to tip · book a VIP room with Tony at the bar':'Press E on a dancer to throw $100 · book a VIP room with Tony at the bar');}
/* a cell next to the stage edge where a dancer steps down, nearest to (x,z) */
function stageStep(g,x,z){const st=g.stage;let best=null,bd=1e9;for(let cz=Math.floor(st.z0)-1;cz<=Math.ceil(st.z1);cz++)for(let cx=Math.floor(st.x0)-1;cx<=Math.ceil(st.x1);cx++){if(isBlock(cx,cz))continue;const inX=cx>=st.x0&&cx<st.x1,inZ=cz>=st.z0&&cz<st.z1;if(inX&&inZ)continue;const d=Math.hypot(cx+0.5-x,cz+0.5-z);if(d<bd){bd=d;best={x:cx+0.5,z:cz+0.5};}}return best||{x:st.x0-0.5,z:st.z1+0.5};}
/* Tony books the room: pay $500, pick a girl, she steps off the stage and walks with you to whichever VIP room you go into */
function startLapdance(idx){const g=G,p=myProg();if(!g||!g.club)return;arm();
 const d=g.club.dancers[idx],v=g.club.vip;if(!d)return;
 if(v.active||v.escort){sfx('blip');return renderStore('You already have a girl booked. Enjoy her first.');}
 if(p.wallet<500){sfx('blip');return renderStore('Not enough cash ($500 needed for VIP Private Dance).');}
 if(d.npcVip){sfx('blip');return renderStore(d.dname+' is in a VIP room with another guest. Pick another girl.');}
 if(d.walking){sfx('blip');return renderStore(d.dname+' is on her way back to the stage. Pick another girl.');}
 p.wallet-=500;saveProg();sfx('cash');
 const st=stageStep(g,g.player.x,g.player.z);d.walking=true;d.lapDance=false;d.boost=0.6;d.vx=d.vz=0;
 v.escort={d,ph:'down',t:0,fx:d.x,fz:d.z,fy:d.y,tx:st.x,tz:st.z};
 state='play';show(null);g.obj='TAKE '+d.dname+' TO A VIP ROOM (SOUTH DOORS)';
 if(g.club.tony)tonySays(g,pick(["Good choice. "+d.dname+" will meet you by the stage. Rooms are through the doors at the back.","Five hundred, all yours. Take "+d.dname+" to any open room in the back.",d.dname+"? She's a professional. Back rooms, south wall. No touching, pal."]));
 banner('VIP ROOM BOOKED · '+d.dname,'She walks with you · go through a door on the south wall');}
function beginLapdance(r){const g=G,v=g.club.vip,e=v.escort;if(!e)return;const d=e.d,p=g.player;
 v.escort=null;v.active=true;v.dancer=d;v.room=r;v.t=28;v.chairX=r.chairX;v.chairZ=r.chairZ;v.doorX=r.doorX;v.doorZ=r.doorZ+1;
 d.walking=false;d.lapDance=true;d.boost=1.4;p.vx=p.vz=0;g.obj='PRIVATE DANCE · '+d.dname;gfAff(d,3);
 v.sit=0;v.tips=0;banner('PRIVATE VIP DANCE · '+d.dname,touchMode?'Tap her to throw $100 · move to stand up':'Press E to throw $100 · move to stand up');}
/* making it rain in the VIP room: $100 a throw, bills fly from your hand and flutter down on her, she dances harder and stays longer */
function lapTip(){const g=G,v=g.club.vip,p=myProg(),d=v.dancer,pl=g.player;if(!v.active||!d)return;arm();
 if(p.wallet<100){popup(pl.x,pl.z,'OUT OF CASH','#ff8a95');sfx('blip');return;}
 p.wallet-=100;saveProg();sfx('cash');v.tips=(v.tips||0)+1;v.t=Math.min(45,v.t+4);d.boost=Math.min(2.4,(d.boost||0)+0.5);d.tips=(d.tips||0)+1;
 throwBills(g,pl.x,0.95,pl.z,d.x,d.z,14,0.7,0.6,1.8,1.6,3,rnd(5,7));gfAff(d,1);
 popup(d.x,d.z,'-$100 · '+pick(['OOH, BIG SPENDER','DON\'T STOP NOW','MAKE IT RAIN, SUGAR','YOU\'RE MY FAVOURITE','MMM, MORE']),'#7dff9a');}
/* a handful of real dollar bills thrown from (x,y,z) toward (tx,tz): they fly out, flutter down tumbling and lie where they land for a while (fy: the floor they land on) */
function throwBills(g,x,y,z,tx,tz,n,spread,v0,v1,u0,u1,life,fy){const a0=Math.atan2(tx-x,tz-z);
 for(let i=0;i<n;i++){const a=a0+rnd(-spread,spread),sp=rnd(v0,v1);g.parts.push({t:'c',bill:1,x,y,z,vx:Math.sin(a)*sp,vy:rnd(u0,u1),vz:Math.cos(a)*sp,s:0.08,c:[0.35,0.8,0.4],life:life+rnd(-0.5,0.5),ph:rnd(0,TAU),sp:rnd(5,11)*(Math.random()<0.5?-1:1),fy});}}
/* any movement input (keys, stick, pad) */
function moveIntent(){if(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight)return true;
 if(sticks.L&&Math.hypot(sticks.L.x-sticks.L.ox,sticks.L.y-sticks.L.oy)>30)return true;return !!(padMode&&PAD.on&&Math.hypot(PAD.lx,PAD.ly)>0.5);}
function stopLapdance(){const g=G;if(!g||!g.club||!g.club.vip.active)return;
 const v=g.club.vip,d=v.dancer,p=g.player,r=v.room,sat=v.sit||0;
 if(d){d.lapDance=false;d.walking=true;d.x=r?r.chairX+0.6:d.x;d.z=r?r.chairZ-0.9:d.z;d.y=0;g.club.back={d,ph:'walk',t:0};
  const st=stageStep(g,d.pole.x,d.pole.z);g.club.back.tx=st.x;g.club.back.tz=st.z;WORLD.cell.bfs(g,g.club.back.f=new Int16Array(g.W*g.H),Math.floor(st.x),Math.floor(st.z));}
 v.active=false;v.dancer=null;v.t=0;v.room=null;
 if(p){p.y=0;p.crouchK=0;p.x=v.doorX;p.z=v.doorZ;}g.obj='TIP THE DANCERS · BOOK A VIP ROOM WITH TONY';
 sfx('blip');popup(v.chairX,v.chairZ,'THANKS SUGAR!','#ff6fae');if(d)gfDanceDone(g,d,sat);}
function tonySays(g,txt){g.say={who:'TONY',txt,t:0,dur:2.5+txt.length*0.05};}
function clubWalk(n,dt,g,p){if(!n.tgt||Math.hypot(n.tgt[0]-n.x,n.tgt[1]-n.z)<0.3||n.stuck>1.2){let t=null;for(let k=0;k<20&&!t;k++){const R=g.club.room,x=R.x0+1+Math.random()*(R.x1-R.x0-3)|0,z=R.z0+Math.random()*(R.z1-R.z0-1)|0;if(!isBlock(x,z))t=[x+0.5,z+0.5];}n.tgt=t||[n.x,n.z];n.stuck=0;n.wait=rnd(0.5,4);}
 if(n.wait>0){n.wait-=dt;n.vx=n.vz=0;const sc=g.club.sc;n.a+=clamp(angDiff(n.a,Math.atan2(sc.x-n.x,sc.z-n.z)),-2*dt,2*dt);return;}
 const dx=n.tgt[0]-n.x,dz=n.tgt[1]-n.z,L=Math.hypot(dx,dz)||1,sp=0.8;n.vx=dx/L*sp;n.vz=dz/L*sp;const ox=n.x,oz=n.z;n.x+=n.vx*dt;n.z+=n.vz*dt;collideGrid(n);const m=Math.hypot(n.x-ox,n.z-oz);n.walk=(n.walk||0)+m*9;if(m<sp*dt*0.3)n.stuck=(n.stuck||0)+dt;n.a+=clamp(angDiff(n.a,Math.atan2(dx,dz)),-6*dt,6*dt);}
/* a dancer walking somewhere along a BFS field (f, toward cell fx,fz), straight at it when the way is clear */
function clubStep(g,d,f,tx,tz,sp,dt){let gx=tx,gz=tz;if(!pathClear(g,d.x,d.z,tx,tz,0.22)){const s=flowStep(f,d,tx,tz);if(s){gx=s[0];gz=s[1];}}
 const dx=gx-d.x,dz=gz-d.z,L=Math.hypot(dx,dz)||1,ox=d.x,oz=d.z;d.vx=dx/L*sp;d.vz=dz/L*sp;d.x+=d.vx*dt;d.z+=d.vz*dt;collideGrid(d);
 const m=Math.hypot(d.x-ox,d.z-oz);d.walk=(d.walk||0)+m*9;d.a+=clamp(angDiff(d.a,Math.atan2(dx,dz)),-8*dt,8*dt);}
/* stage routines: each dancer flows through sway / pole / lambada (motion capture) / hair / spin / drop / strut around her own pole; tips make her move faster */
/* d.baseY: the stage top (club default), d.faceK: how far she turns out from the centre, d.strutR: how far she struts from the pole */
function danceTick(g,d,dt){const sc=g.club.sc,q=d.pole,y0=d.baseY===undefined?0.36:d.baseY,sp=1+d.boost*0.6+(d.stage>=2?0.25:0);
 d.mt+=dt;if(d.mt>=d.md){let n=d.move;while(n===d.move)n=pick(CLUB_MOVES);d.move=n;d.mt=0;d.md=n==='spin'?rnd(3,4.5):n==='strut'?rnd(4,6):n==='lambada'?rnd(8,12):rnd(5,8);}
 d.moveE=Math.max(0,Math.min(1,d.mt/1.1,(d.md-d.mt)/1.1));d.moveE=d.moveE*d.moveE*(3-2*d.moveE);d.ph+=dt*3.4*sp;
 const out=Math.atan2(q.x-sc.x,q.z-sc.z),fa=(Math.abs(q.x-sc.x)+Math.abs(q.z-sc.z)<0.3?0:out*(d.faceK||0.5))+(d.faceK?0.35:0.75)*Math.sin(g.T*0.23+d.fit*1.7);
 let tx=q.x+Math.sin(fa)*0.32,tz=q.z+Math.cos(fa)*0.32,ta=fa+0.2*Math.sin(d.ph*0.5),ty=y0;
 if(d.move==='pole'){tx=q.x+Math.sin(fa)*0.2;tz=q.z+Math.cos(fa)*0.2;}
 else if(d.move==='spin'){/* walks round the pole holding it with her right hand, then swings off the floor */d.sa+=dt*(1.2+0.6*d.moveE)*sp;tx=q.x+Math.cos(d.sa)*0.26;tz=q.z+Math.sin(d.sa)*0.26;ta=-d.sa;ty=y0+0.1*d.moveE;}
 else if(d.move==='strut'){d.sa+=dt*1.1*sp;const R=d.strutR||0.72;tx=q.x+Math.cos(d.sa)*R;tz=q.z+Math.sin(d.sa)*R;ta=Math.atan2(-Math.sin(d.sa),Math.cos(d.sa));d.walk=(d.walk||0)+dt*1.1*sp*R*9;}
 else ty=y0+Math.abs(Math.sin(d.ph))*0.025;
 const k=Math.min(1,dt*(d.move==='spin'?14:6)),ox=d.x,oz=d.z;d.x+=(tx-d.x)*k;d.z+=(tz-d.z)*k;d.y+=(ty-d.y)*Math.min(1,dt*8);d.vx=d.vz=0;
 d.a+=clamp(angDiff(d.a,ta),-7*dt,7*dt);
}
const inRoom=(r,x,z)=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1;
function clubTick(dt){const g=G,c=g.club,v=c.vip,p=g.player;
 updateDoors(dt);
 v.camK+=((v.active?1:0)-v.camK)*Math.min(1,dt*5);
 if(v.active&&v.dancer){
  v.t-=dt;v.sit=(v.sit||0)+dt;const d=v.dancer;if(v.sit>1.2&&moveIntent()){stopLapdance();return;}
  p.x=v.chairX;p.z=v.chairZ;p.y=0.22;p.vx=p.vz=0;p.a=Math.PI;p.crouchK=0.68;
  d.boost=Math.max(1.35,d.boost-dt*0.15);d.ph+=dt*3.2;d.lapDance=true;d.vx=d.vz=0;
  d.x=v.chairX+Math.sin(d.ph)*0.16;d.z=v.chairZ-0.52+Math.cos(d.ph*2)*0.08;
  d.y=0.02+Math.abs(Math.sin(d.ph*2))*0.06;
  d.a=Math.atan2(p.x-d.x,p.z-d.z);
  if(v.t<=0)stopLapdance();}
 const e=v.escort;
 if(e){const d=e.d;e.t+=dt;
  if(e.ph==='down'){const k=Math.min(1,e.t/0.8);d.x=e.fx+(e.tx-e.fx)*k;d.z=e.fz+(e.tz-e.fz)*k;d.y=e.fy*(1-k)+Math.sin(k*Math.PI)*0.25;d.vx=(e.tx-e.fx)/0.8;d.vz=(e.tz-e.fz)/0.8;d.walk=(d.walk||0)+dt*9;d.a=Math.atan2(e.tx-e.fx,e.tz-e.fz);if(k>=1){e.ph='follow';d.y=0;}}
  else{c.flowT-=dt;if(c.flowT<=0){WORLD.cell.bfs(g,c.flow,Math.floor(p.x),Math.floor(p.z));c.flowT=0.25;}
   const dist=Math.hypot(p.x-d.x,p.z-d.z);
   if(dist>1.05)clubStep(g,d,c.flow,p.x,p.z,dist>3?3.4:2.4,dt);else{d.vx=d.vz=0;d.a+=clamp(angDiff(d.a,Math.atan2(p.x-d.x,p.z-d.z)),-5*dt,5*dt);}
   for(const r of c.rooms)if(inRoom(r,p.x,p.z)&&inRoom(r,d.x,d.z)&&dist<2.2&&!clubRoomBusy(g,r)){beginLapdance(r);break;}}}
 const b=c.back;
 if(b){const d=b.d;b.t+=dt;
  if(b.ph==='walk'){if(Math.hypot(b.tx-d.x,b.tz-d.z)>0.35&&b.t<25)clubStep(g,d,b.f,b.tx,b.tz,2.2,dt);else{b.ph='up';b.t=0;b.fx=d.x;b.fz=d.z;}}
  else{const k=Math.min(1,b.t/0.8);d.x=b.fx+(d.pole.x-b.fx)*k;d.z=b.fz+(d.pole.z-b.fz)*k;d.y=0.36*k+Math.sin(k*Math.PI)*0.25;if(k>=1){d.walking=false;d.vx=d.vz=0;c.back=null;}}}
 for(const d of c.dancers){if(d.lapDance||d.walking)continue;danceTick(g,d,dt);d.boost=Math.max(0,d.boost-dt*0.25);}
 gfTick(g,dt);clubLifeTick(g,dt);}
function tipDancer(d){const p=myProg(),g=G;arm();if(d.cold>0){popup(d.x,d.z,d.dname+' WON\'T TAKE YOUR MONEY','#ff8a95');sfx('blip');return;}if(p.wallet<100){popup(g.player.x,g.player.z,'OUT OF CASH','#ff8a95');sfx('blip');return;}
 p.wallet-=100;saveProg();d.tips++;d.boost=Math.min(1.6,d.boost+0.7);sfx('cash');
 throwBills(g,g.player.x,1.05,g.player.z,d.x,d.z,8,0.4,2.5,4.5,1,2.5,rnd(3,4),(d.y||0)+0.02);
 popup(d.x,d.z,'-$100 · '+pick(['WOO!','OOH, BIG SPENDER','DON\'T STOP NOW','MORE!','THANK YOU, SUGAR']),'#7dff9a');gfAff(d,1);
 if(d.tips===3||d.tips===7){d.stage=Math.min(2,d.stage+1);if(d.stage===1){d.look=dancerLook(d.fit,1,d.prof);d._ps2k=null;popup(d.x,d.z,d.dname+' DROPS THE JACKET','#ff6fae');}else{popup(d.x,d.z,d.dname+"'S BIG FINALE","#ffd36b");sfx('clear');}}}
const TONY_LINES=[()=>"Name's Tony. First drink's on the house; the second one costs you a story.",
 ()=>myProg().debt>0?"Word is you owe McWey $"+fmt(myProg().debt)+". Tip big and pay him slow, that's my advice, but it's your call.":"Heard you're square with McWey. Funny how a drink tastes better when you're debt-free.",
 ()=>"Nine of Nine was in here last week. Paid for a round with a Soviet rifle. I didn't ask.",
 ()=>myProg().lexDead?"Lex used to sit in that booth, no socks, no tips. Can't say anybody's missed him.":"Lex Sterling? Sits in the VIP booth, never tips, never wears socks. I don't trust a man without socks.",
 ()=>"Cherry, Destiny, Crystal... none of them use their real names. Neither does anybody else in here.",
 ()=>({don:"Fella from Providence was asking about you. Said the Benedettis used to own a whole hill. I said this is Florida, we don't have hills.",
  consigliere:"Guy came in from Philly asking about a big lawyer with gold on his knuckles. I told him lawyers don't drink here. Was I right?",
  money:"Morty Glass used to sit right where you're sitting, counting his tips twice. Then one day he stopped coming in. Funny, that."})[CHARS[selIdx].id],
 ()=>"The more you throw, the harder they dance. Basic economics.",
 ()=>"You want my advice? Never trust a guy in a linen suit, or a guy who gives advice.",
 ()=>myProg().car==='sig'?"That "+carName('sig')+" outside yours? The valet's been crying about it all night.":"Saw your "+carName(myCar())+" outside. Bold choice."];
function tonyTalk(){const g=G,c=g.club;sfx('blip');const L=TONY_LINES[c.talkI%TONY_LINES.length]();c.talkI++;g.say={who:'TONY',txt:L,t:0,dur:2.5+L.length*0.05};if(c.tony)c.tony.atkT=0.2;}
function drawSay(c,S,u){const k=textScale(),fs=20*u*k;c.font=VTF(fs);const maxW=Math.min(vw*0.8,560*u*k),words=S.txt.split(' '),lines=[];let cur='';for(const w of words){const t2=cur?cur+' '+w:w;if(c.measureText(t2).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t2;}if(cur)lines.push(cur);
 const lh=fs,bh=(lines.length+1)*lh+16*u,bx=vw/2-maxW/2-12*u,by=vh-bh-70*u;c.fillStyle='rgba(12,4,22,.92)';c.fillRect(bx,by,maxW+24*u,bh);c.fillStyle='#ffd36b';c.fillRect(bx,by,4*u,bh);
 c.font=PXF(8*u*k);txt(c,S.who,bx+12*u,by+8*u,'#ffd36b','left',8*u*k);c.font=VTF(fs);lines.forEach((ln,i)=>txt(c,ln,bx+12*u,by+8*u+(i+1)*lh,'#fff','left',fs));}
function drawClub(D,g,F){const B=F===undefined?D:F,T=g.T,st=g.stage,bx=(x,y,z,sx,sy,sz,col,em,ry)=>B.box(TRS(x,y,z,ry||0,sx,sy,sz),col,!!em),dx=(x,y,z,sx,sy,sz,col,em,ry)=>D.box(TRS(x,y,z,ry||0,sx,sy,sz),col,!!em);if(!st)return;
 /* F: the fixed batch (built once by drawHubDyn with everything that never moves), false once built, undefined to draw it all into D */
 const c=g.club,R=c.room,red=[0.55,0.02,0.07],red2=[0.42,0.01,0.05],neon=[1,0.12,0.25],pink=[1,0.3,0.7],H=WALL_H,fx=15,fd=c.front||{x:5,z:29},ox=fd.x+0.5,fz=fd.z;
 const heart=(o,x,y,z,s2,col)=>{for(let i=0;i<20;i++){const t=i/20*TAU,hx=16*Math.pow(Math.sin(t),3),hy=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);o(x+hx*s2,y+hy*s2,z,0.05,0.05,0.03,col,true);}};
 {const cx=(st.x0+st.x1)/2,cz=(st.z0+st.z1)/2,w=st.x1-st.x0;
  for(let i=0;i<14;i++){const k=i/14,on=Math.floor(T*6+i)%2;const c2=on?[1,0.3,0.75]:[1,0.85,0.3];dx(st.x0+k*w+w/28,0.2,st.z0-0.01,0.12,0.08,0.02,c2,true);dx(st.x0+k*w+w/28,0.2,st.z1+0.01,0.12,0.08,0.02,c2,true);}
  drawDisco(D,g);
  for(let i=0;i<6;i++){const an=T*0.9+i*TAU/6;dx(cx+Math.cos(an)*3.2,0.012,cz+Math.sin(an)*3.2,0.5,0.01,0.5,i%2?[1,0.1,0.25]:[1,0.35,0.7],true);}
  const on=Math.floor(T*3)%2;dx(24.98,0.16,R.z0+6,0.03,0.05,8,on?neon:pink,true);
  for(let i=0;i<14;i++){const lit=(Math.floor(T*8)+i)%3>0,col=lit?[1,0.85,0.4]:[0.3,0.2,0.1];dx(ox-1.7+i*3.4/13,H+0.92,fz+0.1,0.07,0.07,0.04,col,lit);dx(ox-1.7+i*3.4/13,H+0.18,fz+0.1,0.07,0.07,0.04,col,lit);}
  for(const r of c.rooms){heart(dx,r.chairX,1.0,r.z1-0.12,0.009,(Math.floor(T*2)+r.n)%2?neon:pink);dx(r.doorX,H+0.06,r.doorZ,0.9,0.1,0.5,(Math.floor(T*2)+r.n)%2?neon:pink,true);}}
 drawClubXDyn(D,g);
 if(!B)return;
 drawClubX(B,g);
 const cx=(st.x0+st.x1)/2,cz=(st.z0+st.z1)/2,w=st.x1-st.x0,d=st.z1-st.z0;bx(cx,0.17,cz,w,0.34,d,[0.25,0.04,0.12]);bx(cx,0.345,cz,w-0.1,0.01,d-0.1,[0.22,0.04,0.12]);
 for(const q of g.club.dancers){bx(q.pole.x,1.6,q.pole.z,0.05,2.5,0.05,GOLD);bx(q.pole.x,0.36,q.pole.z,0.5,0.02,0.5,[1,0.3,0.75],true);}
 for(const q of g.club.stools){bx(q.x,0.3,q.z,0.04,0.6,0.04,[0.75,0.75,0.8]);bx(q.x,0.62,q.z,0.34,0.06,0.34,[0.7,0.05,0.2]);}
 /* bottles behind the bar */
 for(let z=R.z0+2;z<R.z0+10;z++)bx(27.5,1.45,z+0.5,0.06,0.25,0.06,[[0.3,0.8,0.4],[0.8,0.6,0.2],[0.6,0.2,0.2],[0.9,0.9,0.95]][z%4]);
 /* red velvet curtains with gold tie-backs along the north wall, a gold valance on top */
 const curt=(x0,x1,z,ry)=>{for(let x=x0;x<x1-0.01;x+=0.34){const k=Math.floor(x/0.34)%2;bx(x+0.17,H*0.5,z,0.34,H,0.07+k*0.04,k?red:red2,false,ry);}bx((x0+x1)/2,H+0.03,z,x1-x0,0.08,0.13,GOLD,false,ry);};
 curt(R.x0+1,fx-0.2,R.z0+0.06);curt(fx+1.2,R.x1,R.z0+0.06);
 for(const x of [R.x0+3,R.x0+7,fx-1,fx+2,R.x1-7,R.x1-3])bx(x,0.55,R.z0+0.13,0.12,0.06,0.04,GOLD);
 /* neon heart over the inner door, neon strips along the bar front and the booth tables' red lamps */
 heart(bx,fx+0.5,H+0.45,R.z0+0.05,0.018,neon);
 bx(24.98,0.9,R.z0+6,0.03,0.04,8,neon,true);
 for(let z=0;z<g.H;z++)for(let x=0;x<g.W;x++){if(g.rows[z][x]!=='o')continue;bx(x+0.5,0.84,z+0.5,0.09,0.14,0.09,[1,0.15,0.2],true);bx(x+0.5,0.94,z+0.5,0.16,0.05,0.16,red);}
 /* outside the front door (south, onto the sidewalk): a red carpet and awning, gold ropes and a blinking marquee */
 bx(ox,0.012,fz+1.0,1.3,0.02,2.0,[0.6,0.03,0.08]);bx(ox,2.05,fz+0.35,2.4,0.1,0.7,red);bx(ox,1.99,fz+0.7,2.4,0.14,0.04,GOLD);
 for(const sx of [-1,1]){bx(ox+sx*1.15,1.03,fz+0.68,0.05,2.05,0.05,GOLD);for(const z of [fz+0.9,fz+1.8])bx(ox+sx*0.95,0.45,z,0.06,0.9,0.06,GOLD);bx(ox+sx*0.95,0.72,fz+1.35,0.03,0.03,0.9,red);}
 bx(ox,H+0.55,fz+0.05,3.6,0.75,0.08,[0.1,0.01,0.03]);bx(ox,H+0.6,fz+0.1,2.6,0.16,0.03,neon,true);bx(ox,H+0.38,fz+0.1,1.8,0.06,0.03,pink,true);
 heart(bx,ox-1.5,H+0.55,fz+0.11,0.012,pink);heart(bx,ox+1.5,H+0.55,fz+0.11,0.012,pink);
 /* foyer: velvet ropes along the runner from the door to the arch, gold mirrors on its north wall */
 for(const sx of [-0.65,0.65]){for(const z of [fz-0.9,fz-2.0,fz-3.1])bx(ox+sx,0.45,z,0.07,0.9,0.07,GOLD);bx(ox+sx,0.72,fz-2.0,0.03,0.04,2.2,red);}
 bx(ox,0.012,fz-2.5,0.9,0.02,5.0,[0.6,0.03,0.08]);
 for(const x of [3.2,8.6]){bx(x,0.9,24.06,0.9,1.0,0.04,GOLD);bx(x,0.9,24.09,0.76,0.86,0.03,[0.62,0.6,0.68]);}

 /* the VIP rooms are lounges: hot-pink fur on every wall, a plum shag rug, a big tufted velvet sectional along the back wall with wings down the
    sides (you sit in the middle of it), a low black-and-gold salon table with champagne on ice, flutes and strawberries, gold sconces, a gold pole */
 for(const r of c.rooms)drawVipLounge(B,r,H);}
function drawVipLounge(B,r,H){const bx=(x,y,z,sx,sy,sz,col,em,ry)=>B.box(TRS(x,y,z,ry||0,sx,sy,sz),col,!!em),FUR=TUV[222],FAB=TUV[44],
  fb=(x,y,z,sx,sy,sz,col,ry)=>B.box(TRS(x,y,z,ry||0,sx,sy,sz),col,false,FUR),vb=(x,y,z,sx,sy,sz,col,ry)=>B.box(TRS(x,y,z,ry||0,sx,sy,sz),col,false,FAB),
  tilt=(x,y,z,ry,rx,sx,sy,sz,col,em)=>B.box(A.mul(A.mul(A.mul(A.T(x,y,z),A.RY(ry)),A.RX(rx)),A.S(sx,sy,sz)),col,!!em),
  {x0,x1,z0,z1}=r,cx=r.chairX,PINK=[1,0.46,0.74],VEL=[0.36,0.07,0.42],VEL2=[0.46,0.1,0.52],BTN=[0.16,0.03,0.2],GLD=GOLD,
  jit=(i,j)=>0.9+0.1*Math.abs(Math.sin(i*12.9898+j*78.233+r.n*3.1)*43758.5453%1);
 /* fur on the walls, in panels so the pile tiles across them (the north wall leaves the doorway open) */
 const furRun=(ax,az,bx2,bz,nx,nz,gap)=>{const L=Math.hypot(bx2-ax,bz-az),n=Math.max(1,Math.round(L/0.42)),rows=3,h=H/rows;
  for(let i=0;i<n;i++){const t=(i+0.5)/n,px=ax+(bx2-ax)*t,pz=az+(bz-az)*t,w=L/n+0.004;if(gap!==undefined&&Math.abs(px-gap)<0.56)continue;
   for(let j=0;j<rows;j++){const v=jit(i,j);fb(px+nx*0.035,h*(j+0.5),pz+nz*0.035,nx?0.07:w,h+0.004,nx?w:0.07,[PINK[0]*v,PINK[1]*v,PINK[2]*v]);}}
  /* a gold trim along the top of the fur */
  bx((ax+bx2)/2+nx*0.07,H-0.02,(az+bz)/2+nz*0.07,nx?0.03:L,0.04,nx?L:0.03,GLD);};
 furRun(x0,z0,x0,z1,1,0);furRun(x1,z0,x1,z1,-1,0);furRun(x0,z1,x1,z1,0,-1);furRun(x0,z0,x1,z0,0,1,r.doorX);
 /* the shag rug, with a gold edge */
 {const rx0=x0+0.95,rx1=x1-0.95,rz0=z0+0.7,rz1=z1-0.9,nx=Math.round((rx1-rx0)/0.5),nz=Math.round((rz1-rz0)/0.5),w=(rx1-rx0)/nx,d=(rz1-rz0)/nz;
  bx((rx0+rx1)/2,0.008,(rz0+rz1)/2,rx1-rx0+0.08,0.012,rz1-rz0+0.08,GLD);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const v=jit(i+7,j+3);fb(rx0+(i+0.5)*w,0.02,rz0+(j+0.5)*d,w+0.004,0.022,d+0.004,[0.5*v,0.17*v,0.55*v]);}}
 /* the sectional: plinth with a purple glow under it, seat cushions, a tufted back with buttons, a rolled top; wings down both side walls */
 const SEAT=0.42,BZ=z1-0.07,FZ=z1-0.84,WD=0.78,WZ=z1-2.4;
 const section=(ax,az,bx2,bz,nx,nz,nCush)=>{/* a run of couch with its back against the wall at (a..b), facing (nx,nz) */
  const L=Math.hypot(bx2-ax,bz-az),mx=(ax+bx2)/2,mz=(az+bz)/2,along=nx?0:1,sz=(w,d)=>along?[w,d]:[d,w];
  let q=sz(L,WD);bx(mx+nx*WD/2,0.05,mz+nz*WD/2,q[0],0.1,q[1],[0.08,0.02,0.1]);
  q=sz(L-0.04,0.03);bx(mx+nx*(WD-0.01),0.035,mz+nz*(WD-0.01),q[0],0.03,q[1],[0.8,0.25,1],true);
  q=sz(L,0.02);bx(mx+nx*(WD+0.005),0.11,mz+nz*(WD+0.005),q[0],0.02,q[1],GLD);
  for(let k=0;k<nCush;k++){const t=(k+0.5)/nCush,px=ax+(bx2-ax)*t,pz=az+(bz-az)*t;q=sz(L/nCush-0.025,WD-0.24);vb(px+nx*(0.24+(WD-0.24)/2),0.27,pz+nz*(0.24+(WD-0.24)/2),q[0],0.3,q[1],k%2?VEL:VEL2);}
  q=sz(L,0.24);vb(mx+nx*0.12,0.47,mz+nz*0.12,q[0],0.74,q[1],VEL);
  q=sz(L+0.02,0.3);vb(mx+nx*0.13,0.86,mz+nz*0.13,q[0],0.08,q[1],VEL2);
  const nb=Math.max(2,Math.round(L/0.26));for(let k=0;k<nb;k++)for(let j=0;j<3;j++){if((k+j)%2)continue;const t=(k+0.5)/nb,px=ax+(bx2-ax)*t,pz=az+(bz-az)*t;bx(px+nx*0.245,0.5+j*0.12,pz+nz*0.245,0.035,0.035,0.035,BTN);}};
 section(x0+0.07,BZ,x1-0.07,BZ,0,-1,6);
 section(x0+0.07,FZ,x0+0.07,WZ,1,0,2);section(x1-0.07,FZ,x1-0.07,WZ,-1,0,2);
 /* the wing ends: padded arms */
 for(const [ax,s2] of [[x0+0.07,1],[x1-0.07,-1]]){vb(ax+s2*WD/2,0.36,WZ-0.07,WD,0.52,0.16,VEL2);bx(ax+s2*WD/2,0.63,WZ-0.07,WD,0.03,0.18,GLD);}
 /* fur throw pillows in the corners and on the wings */
 for(const [px,pz,ry] of [[x0+0.42,z1-0.36,0.75],[x0+0.62,z1-0.4,0.35],[x1-0.42,z1-0.36,-0.75],[x0+0.36,z1-1.7,1.45],[x1-0.36,z1-1.6,-1.4],[cx+1.15,z1-0.36,-0.15]])
  tilt(px,0.56,pz,ry,-0.25,0.3,0.28,0.1,[1,0.62,0.85]);
 /* gold sconces either side, over the couch */
 for(const sx of [-1.45,1.45]){bx(cx+sx,1.0,z1-0.09,0.08,0.16,0.06,GLD);bx(cx+sx,1.07,z1-0.14,0.11,0.06,0.09,[1,0.78,0.5],true);}
 /* the salon table, out in front of the west wing (in view of the dance camera): black glass on a gold rim and pedestal */
 const tx=x0+1.4,tz=z1-1.5;
 bx(tx,0.03,tz,0.36,0.04,0.36,GLD);bx(tx,0.18,tz,0.12,0.28,0.12,GLD);
 for(const a of [0,Math.PI/4]){bx(tx,0.335,tz,0.74,0.03,0.74,GLD,false,a);bx(tx,0.355,tz,0.7,0.015,0.7,[0.05,0.03,0.08],false,a);}
 /* champagne on ice: a silver bucket, a bottle in it, ice */
 const ix=tx-0.14,iz=tz+0.12;for(const a of [0,Math.PI/4])bx(ix,0.47,iz,0.17,0.21,0.17,[0.82,0.84,0.9],false,a);bx(ix,0.585,iz,0.15,0.02,0.15,[0.86,0.94,1]);
 tilt(ix+0.02,0.64,iz,0.6,0.38,0.075,0.22,0.075,[0.06,0.22,0.1]);tilt(ix+0.07,0.79,iz+0.05,0.6,0.38,0.035,0.1,0.035,GLD);
 /* an open bottle standing, a label on it */
 bx(tx+0.16,0.49,tz+0.14,0.08,0.24,0.08,[0.06,0.22,0.1]);bx(tx+0.16,0.48,tz+0.099,0.06,0.08,0.005,[0.97,0.93,0.82]);bx(tx+0.16,0.65,tz+0.14,0.035,0.1,0.035,GLD);
 /* two flutes with champagne in them */
 for(const [fx,fz] of [[tx+0.05,tz-0.18],[tx+0.2,tz-0.08]]){bx(fx,0.367,fz,0.06,0.008,0.06,[0.9,0.9,0.95]);bx(fx,0.42,fz,0.012,0.1,0.012,[0.9,0.9,0.95]);
  bx(fx,0.52,fz,0.045,0.11,0.045,[0.88,0.9,0.96]);bx(fx,0.51,fz,0.036,0.07,0.036,[1,0.86,0.42],true);}
 /* strawberries on a silver dish */
 bx(tx-0.16,0.368,tz-0.15,0.16,0.012,0.16,[0.82,0.84,0.9]);
 for(let k=0;k<5;k++){const a=k*TAU/5;bx(tx-0.16+Math.cos(a)*0.04,0.39,tz-0.15+Math.sin(a)*0.04,0.035,0.035,0.035,[0.85,0.06,0.1],false,a);}
 /* the gold pole in the corner by the door */
 bx(x0+0.7,H*0.5+0.1,z0+0.7,0.05,H+0.2,0.05,GLD);bx(x0+0.7,0.02,z0+0.7,0.4,0.04,0.4,GLD);}
/* ---- safehouses: Room 14, the Ocean Drive studio, the Coral Tower penthouse ---- */
const HOMEDEF=[{name:'ROOM 14 · SUNSET MOTEL',price:0,desc:'The gutter. Orange neon through cheap blinds.'},{name:'OCEAN DRIVE STUDIO',price:12000,desc:'The come-up. Pastel rooms, a real kitchen, a terrace on the sand.'},{name:'CORAL TOWER PENTHOUSE',price:40000,needs:'sharkDead',desc:"The kingpin. Moreau's old place, black marble and gold."},MV_HOME,...RH_HOMES];
const FURN_X=[
 [{k:'tank',name:'KOI TANK',price:900,desc:'A little tank of orange-and-white koi. Very zen. Very stolen.'},{k:'dog',name:'STRAY DOG',price:400,desc:'Followed you home. You named him Pesos.'},{k:'cat',name:'ALLEY CAT',price:400,desc:'Judges you silently. Sleeps on the cash.'},
  {k:'dine',name:'CARD-TABLE DINER',price:300,desc:'Folding table, two chairs, cold chow mein.'},{k:'disco',name:'PLASTIC DISCO BALL',price:700,desc:'From the swap meet. Still spins.'},
  {k:'rug',name:'ORANGE SHAG RUG',price:350,desc:'Hides the stains. Mostly.'},{k:'shelf',name:'BRICK & PLANK SHELF',price:300,desc:'Bricks, planks, three paperbacks and a stack of VHS.'},{k:'desk',name:'TYPEWRITER DESK',price:500,desc:'For writing threatening letters.'},
  {k:'guards',name:'A BODYGUARD',price:2000,desc:'One guy, one gun, no questions.'},{k:'girls',name:'PARTY GIRLS',price:1500,desc:'Friends who heard you have money. Hire up to three.'},{k:'pole',name:'DANCE POLE',price:1200,desc:'Bolted to the ceiling. The landlord does not know.'}],
 [{k:'tank',name:'TROPICAL REEF TANK',price:3500,desc:'Clownfish, angelfish, a little coral castle.'},{k:'iguana',name:'PET IGUANA',price:1500,desc:'Basks under the neon. Answers to Tony.'},
  {k:'dine',name:'GLASS DINING SET',price:2500,desc:'Glass table, four white chairs, one bowl of fake fruit.'},{k:'disco',name:'MIRROR DISCO BALL',price:2500,desc:'Real mirrors. Coloured lights across the whole room.'},
  {k:'rug',name:'FLAMINGO RUG',price:1200,desc:'Hot pink, shaped like a flamingo. Obviously.'},{k:'shelf',name:'WHITE BOOKSHELF',price:1500,desc:'Books you will never read, by colour.'},{k:'desk',name:'EXECUTIVE DESK',price:3000,desc:'A brick phone, a beige computer, a green screen.'},
  {k:'guards',name:'TWO BODYGUARDS',price:6000,desc:'Matching suits, matching shades.'},{k:'girls',name:'PARTY GIRLS',price:5000,desc:'They came for the view and stayed for the champagne. Hire up to three.'},{k:'pole',name:'DANCE POLE',price:4000,desc:'Chrome pole, spotlight, a dancer from the club.'}],
 [{k:'tank',name:'SHARK TANK',price:25000,desc:'A wall of water with a real shark in it. Like Moreau, but wet.'},{k:'doberman',name:'GUARD DOBERMAN',price:12000,desc:'Black and tan, spiked collar, trained in Hamburg. Sits by the door and hates everybody but you.'},
  {k:'dine',name:'MARBLE BANQUET TABLE',price:12000,desc:'Eight chairs, gold candelabra, room for a whole family.'},{k:'disco',name:'GIANT DISCO BALL',price:10000,desc:'Club-size ball and a light show on the marble.'},
  {k:'rug',name:'POLAR BEAR RUG',price:8000,desc:'Head and all. Do not ask where it came from.'},{k:'shelf',name:'LIBRARY WALL',price:8000,desc:'Leather-bound everything. A ladder on rails.'},{k:'desk',name:'TRADING DESK',price:12000,desc:'Three green screens of stocks you are rigging.'},
  {k:'guards',name:'THREE BODYGUARDS',price:15000,desc:'Your own crew. Not McWey\'s.'},{k:'girls',name:'PARTY GIRLS',price:12000,desc:'A whole party, every night. Hire up to three.'},{k:'pole',name:'GOLD DANCE POLE',price:10000,desc:'Solid gold pole, spotlight, the best dancer in Miami.'}],
 [{k:'guards',name:'ESTATE SECURITY',price:30000,desc:'Four men in white suits on the steps and at the gate. They never blink.'},{k:'doberman',name:'GUARD DOBERMAN',price:15000,desc:'Patrols the grounds day and night. The gardener now works from the roof.'}]];
const FURN_CAT=[
 [{k:'tv',name:'STOLEN CRT + VCR',price:1200,desc:'14 inches on a milk crate, looping an aerobics tape.'},{k:'duffel',name:'SURPLUS DUFFEL',price:1500,desc:'Army bag in the corner, spilling shells and mags.'},{k:'fan',name:'RATTLING DESK FAN',price:500,desc:'It hums. It blows your cash around. It is perfect.'},{k:'kpool',name:'INFLATABLE KIDDIE POOL',price:450,desc:'Three feet of hose water on the patio. Technically a pool.'},{k:'bbq',name:'RUSTY BARBECUE',price:600,desc:'Found behind the ice machine. The burgers taste like 1979.'}],
 [{k:'sofa',name:'WHITE LEATHER SECTIONAL',price:3500,desc:'Pristine. Until you come home bleeding.'},{k:'hifi',name:'HI-FI STEREO RACK',price:4500,desc:'Tower speakers. Lets you pick the music at home.'},{k:'neon',name:'NEON FLAMINGO + GLASS TABLE',price:3000,desc:'Pink light across the whole apartment. A mirror on the table.'},{k:'peg',name:'BACKLIT PEGBOARD',price:2500,desc:'Your guns on display, like high-end tools.'},{k:'deck',name:'TERRACE SUN DECK',price:3000,desc:'Two loungers, a parasol and a cooler. Sunset included.'},{k:'tub',name:'TERRACE HOT TUB',price:6000,desc:'Bubbles, pink underlights, an ocean view. The neighbours hate it.'}],
 [{k:'pit',name:'VELVET CONVERSATION PIT',price:12000,desc:'Sunken seating around a black-marble water feature.'},{k:'tiger',name:'WHITE TIGER ON GOLD',price:15000,desc:'Taxidermy. Serves no purpose. That is the purpose.'},{k:'pool',name:'ZEBRA BILLIARDS TABLE',price:9000,desc:'Because a normal pool table is for normal people.'},{k:'vault',name:'ROTATING WALL VAULT',price:18000,desc:'Motorised, behind the desk, guns on red velvet.'},{k:'sky',name:'SKY LOUNGE + FIRE PIT',price:20000,desc:'White daybeds around a gas fire on the terrace, fifty floors over the bay.'},{k:'heli',name:'HELIPAD + CHOPPER',price:45000,desc:'Black and gold, parked on your own terrace. It mostly sits there looking expensive.'}],
 [{k:'cabana',name:'POOLSIDE CABANA BAR',price:18000,desc:'Striped canopy, a neon bar and a blender that never stops.'},{k:'court',name:'COURT FLOODLIGHTS',price:12000,desc:'Four towers of light over the tennis court. Play all night, lose all night.'},{k:'statue',name:'GOLD FLAMINGO FOUNTAIN',price:25000,desc:'A solid gold flamingo crowns the front fountain. Visitors stop talking when they see it.'},{k:'dj',name:'DJ BOOTH + DJ',price:15000,desc:'Turntables, a wall of speakers and a DJ in the Vault who only plays bangers.'},{k:'yacht',name:'MOTOR YACHT',price:60000,desc:'Eighty feet of white fibreglass moored off the pool. It has a smaller boat on it.'}]];
function homeFurn(){arm();const p=myProg();p.furn=p.furn||{};hiMigrateFurn(p);const t=p.home||0;return p.furn[t]||(p.furn[t]={});}
/* side jobs from the safehouse phone: one at a time, judged on your next floor */
const SIDEJOBS={quiet:{name:'NO WITNESSES',from:'MRS. ORTEGA UPSTAIRS',desc:'Clear your next floor without firing a loud gun.',pay:2500},
 fast:{name:'IN AND OUT',from:'A CAB DRIVER',desc:'Clear your next floor in under 1:15.',pay:2000},
 combo:{name:'SHOWBOAT',from:'A TV PRODUCER',desc:'Hit a x6 combo on your next floor.',pay:2200},
 execs:{name:'MAKE AN EXAMPLE',from:'A LOAN SHARK',desc:'Execute 3 downed enemies on your next floor.',pay:1800},
 blade:{name:'COLD STEEL',from:'A CHEF IN LITTLE HAVANA',desc:'Get 4 kills with blades or thrown knives.',pay:2000},
 slam:{name:'TAKE OUT THE TRASH',from:'A GARBAGE MAN',desc:'Slam 2 guards into something on your next floor.',pay:2200},
 getaway:{name:'KEEP THE METER RUNNING',from:"THE CAB DRIVER'S COUSIN",desc:'Make a clean getaway from your next floor.',pay:1800},
 lure:{name:'MAKE SOME NOISE',from:'A STREET DRUMMER',desc:'Lure guards twice with a thrown weapon or anything loud.',pay:1600},
 clean:{name:'NOT A SCRATCH',from:'YOUR TAILOR',desc:'Clear your next floor without getting hit.',pay:3000},
 doors:{name:'KNOCK KNOCK',from:'A LOCKSMITH',desc:'Get 2 door kills on your next floor.',pay:2000}};
const sjPay=(k,i)=>SIDEJOBS[k].pay*(i>=3?2:1);
function sjOffers(){const a=arm(),p=myProg();const nOff=hasGear('pager')?3:2;/* Crazy Ray's pager: a third offer */if(!p.sjOff||p.sjOff.key!==a.jobs||p.sjOff.list.length<nOff){p.sjOff={key:a.jobs,list:Object.keys(SIDEJOBS).filter(k=>!(k==='getaway'&&!(NEXTJOB>=1))).sort(()=>Math.random()-0.5).slice(0,nOff)};saveProg();}return p.sjOff.list;}
function takeSideJob(k){const p=myProg();if(p.sidejob===k)return renderStore('Already on it.');p.sidejob=k;saveProg();sfx('pick');renderStore('SIDE JOB TAKEN: '+SIDEJOBS[k].name+'. Get it done on your next floor.');}
function sjState(g){const k=g.sj,bl=(g.kb.knife||0)+(g.kb.machete||0)+(g.kb.throw||0);
 if(k==='quiet')return g.loudShot?{fail:1,txt:'A LOUD GUN WENT OFF'}:{ok:1,txt:'NO LOUD GUNS'};
 if(k==='fast')return g.time<75?{ok:1,txt:mmss(75-g.time)+' LEFT'}:{fail:1,txt:'TOO SLOW'};
 if(k==='combo')return {ok:g.maxCombo>=6,txt:'BEST COMBO x'+g.maxCombo+' / x6'};
 if(k==='execs')return {ok:g.execs>=3,txt:'EXECUTIONS '+g.execs+' / 3'};
 if(k==='slam')return {ok:(g.slams||0)>=2,txt:'SLAMS '+(g.slams||0)+' / 2'};
 if(k==='getaway')return g.esc&&g.esc.late?{fail:1,txt:'TOO SLOW'}:{ok:!!g.getaway,txt:g.esc?Math.ceil(g.esc.t)+'s LEFT':'CLEAR THE FLOOR, THEN RUN'};
 if(k==='lure')return {ok:(g.lures||0)>=2,txt:'LURES '+(g.lures||0)+' / 2'};
 if(k==='clean')return g.taken?{fail:1,txt:'YOU GOT HIT'}:{ok:1,txt:'UNTOUCHED'};
 if(k==='doors')return {ok:(g.kb.door||0)>=2,txt:'DOOR KILLS '+(g.kb.door||0)+' / 2'};
 return {ok:bl>=4,txt:'BLADE KILLS '+bl+' / 4'};}
/* party girls at home: hired one at a time (up to GIRLS_MAX, half the old pair price each). Old saves that bought the pair keep both.
   Hiring one makes the bed a double, two or more a bed for three; when you sleep the girls who fit come to bed with you. */
const GIRLS_MAX=3,girlsN=f=>f.girlsN!==undefined?f.girlsN:(f.girls?2:0),girlPrice=it=>Math.round(it.price/2),bedN=()=>{const t=myProg().home||0;return t===0?1:1+Math.min(t===3?3:2,girlsN(homeFurn())+(typeof gfN==='function'?gfN():0));};
/* bed for n people: per home [centre x, centre z for one person, scale]; it grows toward the south */
const BIG_BED=[[3.05,9.55,1],[2.6,12.5,1],[2.3,10.5,1.2],[18.5,17.8,1.0]];
function bigBedAt(t,n){const [cx,cz,s]=BIG_BED[t];return{x:cx,z:t===3?cz:cz+(t===0?0.245:0.49*s)*(n-1),s,w:0.98*s*n};} /* Villa Solana's bed is round and stays put in the middle of the room */
/* the same bed in world space: Studio and Penthouse decor is drawn one cell in from the padded grid */
function bigBedWorld(t,n){const B=bigBedAt(t,n),o=t===0?0:1;return{x:B.x+o,z:B.z+o,s:B.s,w:B.w};}
function drawBigBed(bx,t,n,frame,mat,sheet){const B=bigBedAt(t,n),cx=B.x,cz=B.z,s=B.s,w=B.w;
 for(const [lx,lz] of [[-0.9,-0.5],[0.9,-0.5],[-0.9,0.5],[0.9,0.5]])bx(cx+lx*s,0.17*s,cz+lz*(w-0.08),0.05,0.34*s,0.05,frame);
 bx(cx,0.36*s,cz,1.95*s,0.06,w+0.04,frame);bx(cx,0.47*s,cz,1.9*s,0.16*s,w,mat);
 for(let i=0;i<n;i++)bx(cx-0.72*s,0.6*s,cz-w/2+(i+0.5)*w/n,0.32*s,0.1*s,w/n*0.78,sheet);
 bx(cx+0.28*s,0.565*s,cz,1.32*s,0.03,w+0.02,sheet.map(v=>v*0.85));
 bx(cx-0.97*s,0.62*s,cz,0.06,0.6*s,w+0.06,frame.map(v=>v*0.7));bx(cx+0.97*s,0.5*s,cz,0.04,0.36*s,w+0.06,frame.map(v=>v*0.7));}
const HOME_BED_WORLD=[{x:3.0,z:9.5},{x:3.6,z:13.5},{x:3.3,z:11.5},{x:19.5,z:18.8}];
/* everybody who fits lies down on the big bed (face up, heads on the pillows) and stays there until morning is over; moving gets you up */
function tuckIn(g){massageEnd(g);const n=bedN(),B=bigBedWorld(g.home,n),gs=g.npcs.filter(q=>q.kind==='pgirl').sort((a,b)=>(b.gf?1:0)-(a.gf?1:0)),fit=gs.slice(0,n-1),who=fit.length>1?[fit[0],g.player].concat(fit.slice(1)):[g.player].concat(fit);
 who.forEach((c,i)=>{c.bed=true;c.bedT=c.player?90:1e9;c.bedI=i;c.x=B.x+0.88*B.s;c.z=B.z-B.w/2+(i+0.5)*B.w/n;c.a=Math.PI/2;c.y=0.56*B.s;c.vx=c.vz=0;c.bedX=c.x;c.bedZ=c.z;c.bedHX=B.x-0.86*B.s;c.bedHZ=c.z;c.cuddle=0;c.prone=false;});
 /* the girls giggle as they climb in, and in the morning they lie turned towards you with an arm around you (models.js reads c.cuddle: which way she rolls) */
 const P=g.player;fit.forEach(q=>{q.cuddle=P.z<q.z?1:-1;if(Math.abs(q.z-P.z)<1.5*B.w/n){q.z-=0.38*q.cuddle;q.bedZ=q.bedHZ=q.z;}});if(fit.length){if(typeof SLAP_SFX!=='undefined'&&!SFX.giggle)Object.assign(SFX,SLAP_SFX);
  fit.forEach((q,i)=>setTimeout(()=>{if(G!==g||!q.bed)return;if(SFX.giggle)sfx('giggle');popup(q.x,q.z-0.3,pick(BED_GIGGLE),'#ff8ad0');},250+i*650));}
 g.bedAt=g.T;}
/* a massage instead of sleep: you lie face down in the middle of the bed and one of the girls sits astride your back and rubs your shoulders; move to get up */
const MASSAGE_LINES=['RELAX, BABY~','SO TENSE!','RIGHT THERE?','ROUGH DAY AT WORK?','LET ME GET THAT KNOT','MMM, BIG STRONG SHOULDERS'];
function massageGirl(g){return g.npcs.find(q=>q.kind==='pgirl'&&!q.bed&&!q.tub&&q.alive!==false);}
function massageStart(g){const p=g.player,q=massageGirl(g);if(!p||!q||p.bed||g.massage)return false;if(typeof SLAP_SFX!=='undefined'&&!SFX.giggle)Object.assign(SFX,SLAP_SFX);
 const B=bigBedWorld(g.home,bedN());p.bed=true;p.prone=true;p.bedT=90;p.bedI=0;p.x=B.x+0.88*B.s;p.z=B.z;p.a=-Math.PI/2;p.y=0.56*B.s;p.vx=p.vz=0;p.bedX=p.x;p.bedZ=p.z;p.bedHX=B.x-0.86*B.s;p.bedHZ=p.z;g.bedAt=g.T;
 q.massage=true;q.cuddle=0;q.seatK=1;q.vx=q.vz=0;q.mX=p.bedHX+0.75*B.s;q.mZ=p.z;q.mY=0.56*B.s+0.02;g.massage={q,t:0,line:2.5};
 sfx('pick');if(SFX.giggle)sfx('giggle');popup(q.x,q.z-0.3,'LIE DOWN, I GOT YOU~','#ff8ad0');return true;}
function massageTick(g,dt){const m=g.massage;if(!m)return;const q=m.q;q.x=q.mX;q.z=q.mZ;q.y=q.mY;q.a=-Math.PI/2;q.vx=q.vz=0;q.seatK=1;m.t+=dt;
 if((m.line-=dt)<=0){m.line=4.5+Math.random()*2;popup(q.x,q.z-0.4,pick(MASSAGE_LINES),'#ff8ad0');if(Math.random()<0.4&&SFX.giggle)sfx('giggle');}}
function massageEnd(g){const m=g.massage;if(!m)return;const q=m.q,B=bigBedWorld(g.home,bedN());q.massage=false;q.seatK=0;q.y=0;q.x=B.x+(g.home===3?2.45:1.35)*B.s+0.5;q.z=B.z+0.7;g.massage=null;if(g.player)g.player.prone=false;}
const BED_GIGGLE=['*GIGGLE*','HEE HEE~','SCOOT OVER!','COLD FEET!','MMM, COMFY','NIGHT NIGHT~'];
function bedTick(g,dt){const B=bigBedWorld(g.home,bedN());massageTick(g,dt);for(const c of g.npcs.concat([g.player])){if(!c||!c.bed)continue;c.bedT-=dt;
 const up=c.player?(state==='play'&&g.T-g.bedAt>1.5&&moveIntent())||c.bedT<=0:c.bedT<=0;
 if(up){c.bed=false;c.cuddle=0;c.y=0;c.x=B.x+(g.home===3?2.45:1.35)*B.s;c.z=c.bedZ;c.a=Math.PI/2;if(c.player){if(c.prone){c.prone=false;massageEnd(g);}for(const q of g.npcs)if(q.bed)q.bedT=Math.min(q.bedT,1.5+q.bedI*1.2);}continue;}c.x=c.bedX;c.z=c.bedZ;c.a=c.prone?-Math.PI/2:Math.PI/2;c.y=0.56*B.s;c.vx=c.vz=0;}}
function homeBedPos(g){const n=bedN();if(n>1){const B=bigBedWorld(g.home,n);return{x:B.x,z:B.z};}return HOME_BED_WORLD[g.home]||HOME_BED_WORLD[0];}
/* the gun locker stands against the east wall, one per home */
const HOME_LOCKER_WORLD=[{x:23.72,z:14.5},{x:29.72,z:19.0},{x:31.72,z:17.5},{x:33.72,z:21.5}];
function homeLockerPos(g){return HOME_LOCKER_WORLD[g.home]||HOME_LOCKER_WORLD[0];}
/* ---- sitting at home: the bar, the sofas and chairs, the terrace daybeds, and the hot tubs (world coordinates: drawHomeDecor draws one cell in, so its pieces are decor + 1; slots and drawHomeX are world already).
   Each seat: where you sit, the way you face (a), your height (y, from the seat's top), what the prompt says, and where you step off (out) if not straight ahead.
   A tub seat (tub) brings the party girls in with you: they take the other places and get out again when you do ---- */
const HOME_TUB=[null,{x:5.5,z:9,y:0.18,need:'tub',P:[[4.8,9,Math.PI/2],[6.2,9,-Math.PI/2],[5.5,8.55,0],[5.5,9.45,Math.PI]],out:[[3.7,9.9],[7.3,9.9],[5.5,10.4],[6.6,10.4]]},
 {x:8.2,z:6.8,y:0.08,P:[[8.2,7.4,Math.PI],[8.8,6.8,-Math.PI/2],[8.2,6.2,0],[7.6,6.8,Math.PI/2]],out:[[8.2,8.3],[9.8,7.2],[6.7,7.8],[9.7,8.0]]}];
function homeSeats(g){if(g.home===3)return mansionSeats(g);if(g.rhome)return rhSeats(g);const t=g.home,f=homeFurn(),S=g.slots,L=[],add=(x,z,a,y,lbl,o)=>L.push(Object.assign({x,z,a,y,lbl},o||{}));
 if(t===0){for(const x of [9.85,10.75])add(x,10.35,Math.PI,0.1,'SIT ON THE SOFA');for(const [x,a] of [[13.3,0.4],[14.6,-0.5]])add(x,6.15,a,-0.07,'SIT IN THE CHAIR');}
 if(t===1){for(const [x,a] of [[9.6,0.5],[12,-0.5]])add(x,19.0,a,0.03,'SIT IN THE LOUNGE CHAIR');
  for(const x of [23.7,25.3])add(x,12.4,0,0.11,'SIT ON THE BANQUETTE');add(24.3,19.7,0.6,0.04,'SIT IN THE ARMCHAIR');
  if(S.a){if(f.sofa){for(const dx of [0.3,1.2])add(S.a.x+dx,S.a.z+0.05,0,0.1,'SIT ON THE SOFA');add(S.a.x+2.3,S.a.z+1.0,0,0.1,'SIT ON THE SOFA');}else add(S.a.x+0.3,S.a.z+0.02,0,-0.1,'SIT IN THE CHAIR');}
  if(f.deck)for(const x of [24.5,26.5])add(x,9.4,0,-0.06,'SIT ON THE LOUNGER');}
 if(t===2){for(let i=0;i<4;i++){const x=10.8+i*1.15;add(x,17.3,Math.PI,0.36,'SIT AT THE BAR',{out:{x,z:18.05}});}
  for(const z of [18.5,19.3])add(8.55,z,Math.PI/2,0.04,'SIT ON THE SOFA');for(const x of [26.8,28.2])add(x,19.25,Math.PI,0.05,'SIT IN THE CHAIR');
  if(f.pit&&S.a)for(let i=0;i<4;i++){const an=i*Math.PI/2;add(S.a.x+Math.sin(an)*1.3,S.a.z+Math.cos(an)*1.3,an+Math.PI,-0.05,'SIT IN THE PIT');}
  if(f.sky){for(const x of [3.3,4.7])add(x,5.6,0,-0.02,'SIT ON THE DAYBED');add(2.6,6.9,Math.PI/2,-0.02,'SIT ON THE DAYBED');}}
 if(f.dine&&S.q&&t>0){const q=S.q;if(t===1){for(const dx of [-0.45,0.45])for(const sd of [-1,1])add(q.x+dx,q.z+sd*0.65,sd<0?0:Math.PI,0.17,'SIT AT THE TABLE');}
  else for(let i=0;i<4;i++)for(const sd of [-1,1])add(q.x-1.1+i*0.73,q.z+sd*0.7,sd<0?0:Math.PI,0.37,'SIT AT THE TABLE');}
 const J=HOME_TUB[t];if(J&&(!J.need||f[J.need]))J.P.forEach(([x,z,a],i)=>add(x,z,a,J.y,t===2?'GET IN THE JACUZZI':'GET IN THE HOT TUB',{tub:J,ti:i,out:{x:J.out[i][0],z:J.out[i][1]}}));
 return L;}
/* in you go: a short fade, and the girls who are up take the other places in the water */
function tubIn(g,s){const go=()=>{if(G!==g)return;sitDown(g,s);const gs=g.npcs.filter(n=>n.kind==='pgirl'&&!n.bed),free=s.tub.P.filter((q,i)=>i!==s.ti);
  gs.slice(0,free.length).forEach((n,i)=>{const [x,z,a]=free[i];Object.assign(n,{tub:true,seat:true,seatK:1,x,z,a,a0:a,y:s.tub.y,vx:0,vz:0,tgt:null});});};
 if(!fadeTo(go))go();}
function tubOut(g,s){const J=s.tub;let k=0;for(const n of g.npcs)if(n.tub){const o=J.out[(s.ti+1+k++)%J.out.length];Object.assign(n,{tub:false,seat:false,seatK:0,y:0,x:o[0]+(k>2?0.5:0),z:o[1],tgt:null,wait:1.5});}}
/* morning events: one per job, the first time you sleep after it */
const MORNING=[
 {who:'COUSIN PAULIE',msg:"Remember the grand I owed you since '84? Here's fifteen hundred. Interest. Don't tell my wife.",fxt:'+$1,500',fx:p=>{p.wallet+=1500;}},
 {who:'THE LANDLORD',msg:'Knock knock. The neighbours say they heard "things" last night. Rent just went up. Today.',fxt:'-$500',fx:p=>{p.wallet=Math.max(0,p.wallet-500);}},
 {who:'A BOX ON THE DOORSTEP',msg:'No return address. Inside, wrapped in the Miami Herald: four throwing knives and a note that just says "quietly".',fxt:'THROWING KNIVES WAITING ON YOUR NEXT FLOOR',fx:p=>{p.gift='tknife';}},
 {who:'METRO-DADE, OFF THE BOOKS',msg:'A detective slides an envelope under the door. Inside: a vest and a card. "Clean up Miami. We never met."',need:()=>{const k=kit();return !k.armour||k.armour.plates<ARMOUR[k.armour.type].plates;},fxt:'BODY ARMOUR · KEEP IT IN ONE PIECE',fx:p=>{const k=kit();if(k.armour)k.armour.plates=ARMOUR[k.armour.type].plates;else k.armour={type:'vest',plates:ARMOUR.vest.plates};}},
 {who:'NINE OF NINE',msg:'Good morning my friend! Free sample, calibrated with mathematics. Is very ludicrous. Tell your friends.',need:()=>{const k=kit(),g=kitGun(k),c=g&&WD[g.type].cal;return !!c&&(k.pool[c]|0)<capOf(k,c);},fxt:'+1 BOX OF AMMO FOR YOUR GUN',fx:p=>{const k=kit(),g=kitGun(k);poolAdd(k,WD[g.type].cal,CAL[WD[g.type].cal].box);}},
 {who:'MRS. ORTEGA, UPSTAIRS',msg:'She brings flan and an envelope. "My nephew had a problem with some men. Now he does not. Thank you."',fxt:'+$700',fx:p=>{p.wallet+=700;}},
 {who:'AN UNKNOWN CALLER',msg:'"They\'re expecting you loud tonight. Go quiet." Click. There\'s something taped under the phone.',fxt:'SILENCED 9MM WAITING ON YOUR NEXT FLOOR',fx:p=>{p.gift='silenced';}},
 {who:'A LETTER FROM PROVIDENCE',need:()=>CHARS[selIdx].id==='don',msg:'Your mother writes that the tomatoes came up fine, considering what was buried under them. Forty dollars inside, "for gas".',fxt:'+$40',fx:p=>{p.wallet+=40;}},
 {who:'THE PAWN TICKET',need:()=>CHARS[selIdx].id==='don',msg:'It falls out of your wallet: Federal Hill Loan & Jewelry, one gold chain, 22 inches. The real one. Thirty days left on it.',fxt:'THE CHAIN WAITS IN PROVIDENCE',fx:()=>{}},
 {who:'A POSTCARD FROM PHILADELPHIA',need:()=>CHARS[selIdx].id==='consigliere',msg:'The Liberty Bell on the front. On the back, in a woman\'s hand: "Carmine should have listened to all of it. I know that now. R."',fxt:'SOMEBODY IN PHILLY REMEMBERS',fx:()=>{}},
 {who:'AN OLD SPARRING PARTNER',need:()=>CHARS[selIdx].id==='consigliere',msg:'"Gus! Saw you in the Herald, sort of. Still got the left hook? You still owe me twenty from \'63." He settles for a hundred.',fxt:'-$100',fx:p=>{p.wallet=Math.max(0,p.wallet-100);}},
 {who:'A FEDERAL ENVELOPE',need:()=>CHARS[selIdx].id==='money',msg:'"Re: Glass & Pryce, assets under review." Page two lists a safe-deposit box in Morty Glass\'s name. Page three is blacked out.',fxt:'THE FEDS ARE STILL COUNTING',fx:()=>{}},
 {who:"MORTY'S WIDOW",need:()=>CHARS[selIdx].id==='money',msg:'She leaves a casserole and a note: "He always said you were the honest one. I hope that was a compliment." No forwarding address.',fxt:'A CASSEROLE, STILL WARM',fx:()=>{}},
 {who:'A GOLD-EDGED CARD',msg:'From McWey: "My mother would have liked you. She liked anybody who paid on time." A crisp hundred is tucked inside.',fxt:'+$100',fx:p=>{p.wallet+=100;}},
 {who:'PESOS THE DOG',need:()=>homeFurn().dog,msg:'Pesos drags a soggy roll of hundreds out from under the couch. Whose was it? Who cares. Good boy.',fxt:'+$800',fx:p=>{p.wallet+=800;}}];
function showMorning(ev){state='morning';$('mnWho').textContent=ev.who;$('mnMsg').textContent=ev.msg;$('mnFx').textContent=ev.fxt;show('sMorning');sfx('blip');}
/* waking up keeps you at home: McWey only has to be seen to take on a new act (see mcMust), not every morning */
$('bMorning').onclick=()=>{if(state!=='morning'||fading)return;sfx('pick');show(null);state='play';const rs=myProg().rest;banner('GOOD MORNING',(rs&&rs.n>0?'Well rested: +'+rs.n+(rs.n>1?' hits':' hit')+' on your next job · ':'')+(mcMust()?'McWey wants a word · your car is outside':'Your car is outside · go wherever you like'));};
/* a night with the girls you pay for: every girl who fits in the bed with you is +1 hit on your next job (up to +2). Kept until you get paid, like Doc's meds */
const REST_MAX=2;
function restSet(n){const p=myProg();n=Math.min(REST_MAX,n|0);if(n<=0)return 0;p.rest={n:Math.max(n,(p.rest&&p.rest.n)|0)};saveProg();return p.rest.n;}
function restApply(g,p){let r;try{r=myProg().rest;}catch(e){return;}if(!r||!(r.n>0)||!g||g.def.hub||g.restOn)return;const n=Math.min(REST_MAX,r.n|0);
 p.maxhp+=n;p.hp+=n;g.restOn=n;popup(p.x,p.z-0.5,'WELL RESTED · +'+n+(n>1?' HITS':' HIT'),'#ff9ad5');}
function restUsed(p){if(G&&G.restOn&&p&&p.rest)delete p.rest;}
function goSleep(){if(!G||!G.slots)return;sfx('pick');popup(G.player.x,G.player.z-0.6,'Z Z Z...','#9fd8ff');const gs=G.npcs.filter(q=>q.kind==='pgirl');let rest=0;if(gs.length&&bedN()>1){const g=G;rest=restSet(Math.min(gs.length,bedN()-1));setTimeout(()=>{if(G===g){tuckIn(g);if(rest)popup(g.player.x,g.player.z-1,'WELL RESTED · +'+rest+(rest>1?' HITS':' HIT')+' NEXT JOB','#ff9ad5');}},420);}
 const g0=G,party=hlPartyOn(myProg(),g0.home),bye=()=>{if(party)hlEndParty(g0);};
 {const a=arm(),p=myProg();if(p.mornKey!==a.jobs){p.mornKey=a.jobs;const ev=pick((party?HL_MORNING:MORNING).filter(m=>!m.need||m.need()));ev.fx(p,a);saveProg();banner('YOU GET SOME SLEEP',party?'The last guests stumble out... somebody is at the door':'Somebody is at the door...');if(!fadeTo(()=>{bye();showMorning(ev);})){bye();showMorning(ev);}return;}}
 if(!fadeTo(()=>{bye();banner('YOU GET SOME SLEEP',party?'The guests let themselves out':mcMust()?'McWey wants a word · your car is outside':'Rested · your car is outside when you are ready');}))bye();}
function buyHome(i){const p=myProg(),h=HOMEDEF[i];if(!h)return;p.homes=p.homes||[0];if((p.home||0)===i)return renderStore('You already live there.');
 if(p.homes.includes(i)){p.home=i;tenOut(p,i);saveProg();sfx('pick');return renderStore('Moved back into '+h.name+'. You will wake up there after the next job.');}
 if(h.needs&&!p[h.needs])return renderStore(h.lockMsg||'Moreau is still living in it. Deal with the Shark first.');if(p.wallet<h.price){sfx('blip');return renderStore('Not enough cash. Come back richer.');}
 p.wallet-=h.price;p.homes.push(i);p.home=i;saveProg();sfx('cash');renderStore('SOLD: '+h.name+'. You move in after the next job.');}
function catOf(t){return FURN_CAT[t].concat(HL_CAT[t]||[],FURN_X[t]);}
function buyFurn(k){const p=myProg(),it=catOf(p.home||0).find(q=>q.k===k),f=homeFurn();if(!it)return;
 if(k==='girls'){const n=girlsN(f),pr=girlPrice(it);if(n>=GIRLS_MAX)return renderStore('Three is a party. Four is a fire hazard.');if(p.wallet<pr){sfx('blip');return renderStore('Not enough cash. Come back richer.');}
  p.wallet-=pr;f.girls=1;f.girlsN=n+1;saveProg();sfx('cash');renderStore(n===0?'She is on her way over. The bed just got bigger.':n===1?'Another one. You get a bed for three.':'The whole party is here.');if(G&&G.slots)homeExtras(G);return;}if(f[k])return renderStore('Already installed.');if(p.wallet<it.price){sfx('blip');return renderStore('Not enough cash. Come back richer.');}
 p.wallet-=it.price;f[k]=1;saveProg();sfx('cash');renderStore('DELIVERED: '+it.name+'.');if(G&&G.slots)homeExtras(G);}
const HIFI_TRACKS=['c_pastel','c_palms','c_tide','c_vhs','n_crystal','n_nightdrive','n_haze','n_redtide','n_overdrive','n_concrete','n_rampage','n_voltage','n_chrome','n_heat','n_sapphire','n_killswitch','n_hollow'];
function hifiNext(){const p=myProg(),L=HIFI_TRACKS.filter(tapeOK),i=(L.indexOf(p.homeTrack||G.track)+1)%L.length;p.homeTrack=L[i];saveProg();G.track=p.homeTrack;sfx('click');popup(G.player.x,G.player.z,'NOW PLAYING: '+((TRACKS[p.homeTrack]&&TRACKS[p.homeTrack].title)||p.homeTrack),'#2de2e6');}
/* homeBuild: a home's rooms, furniture, upgrades and lights on a loaded map (the hub, or a home invasion fight: invasion.js) */
function homeBuild(g,t){g.home=t;g.slots={};g.spots={};g.pets=[];g.spawned={};for(let z=0;z<g.H;z++)for(let x=0;x<g.W;x++){const ch=g.rows[z][x];if('abcdokfqhsrljpt'.includes(ch))g.slots[ch]={x:x+0.5,z:z+0.5};if(ch==='g'||ch==='m')(g.spots[ch]=g.spots[ch]||[]).push({x:x+0.5,z:z+0.5});}
 hlApplyDeco(g,t);
 if(t===3)mansionSetup(g);else if(rhDef(t))rhSetup(g,t);else{homeDecorSetup(g,t);const lp=homeLockerPos(g);g.solid[Math.floor(lp.z)*g.W+Math.floor(lp.x)]=1;}
 homeExtras(g);}
function homeSetup(g,t){homeBuild(g,t);
 const p=myProg();if(t===1&&homeFurn().hifi&&p.homeTrack)g.track=p.homeTrack;homeCar(g);if(t!==3)g.obj=t===0?'CHECK THE PHONE · THEN HEAD OUT':'FURNISH THE PLACE · THEN HEAD OUT';
 homeBanner(g);}
function homeBanner(g){const t=g.home;if(t===3)return mvBanner(g);if(rhDef(t))return rhBanner(g);banner(HOMEDEF[t].name,(touchMode?'Tap':'Click')+' the phone for furniture and side jobs · '+(t===0?'your car is out in the lot':'the elevator takes you down to your car'));}
/* big pieces block movement; extra light for the neon sign */
function homeExtras(g){hlExtras(g);if(g.home===3)return mansionExtras(g);const f=homeFurn(),S=g.slots,sol=(x0,z0,w,h)=>{for(let z=Math.floor(z0);z<Math.ceil(z0+h);z++)for(let x=Math.floor(x0);x<Math.ceil(x0+w);x++)if(x>0&&z>0&&x<g.W-1&&z<g.H-1)g.solid[z*g.W+x]=1;};
 if(g.home===0)sol(S.a.x-0.4,S.a.z-0.4,2.0,0.9);{const n=bedN();if(n>1){const B=bigBedWorld(g.home,n);sol(B.x-0.9*B.s,B.z-B.w/2+0.05,1.8*B.s,B.w-0.1);}}if(g.home===1&&f.sofa)sol(S.a.x-0.4,S.a.z-0.4,2.6,0.9);
 if(g.home===2){sol(7.4,6.0,1.6,1.6);sol(S.k.x-0.9,S.k.z-0.4,1.9,0.9);if(f.pool)sol(S.c.x-0.9,S.c.z-0.45,1.9,0.9);if(f.tiger)sol(S.b.x-0.6,S.b.z-0.3,1.3,0.6);if(f.pit)sol(S.a.x-0.4,S.a.z-0.4,0.9,0.9);}
 if(g.home===1&&f.neon&&!g.neonLit){g.neonLit=1;g.lights.push({x:S.c.x,y:2.0,z:S.c.z,r:7,c:[1.3,0.25,0.75]});}
 /* Room 14 patio upgrades: the kiddie pool (west) and the barbecue (east) */
 if(g.home===0&&f.kpool)sol(4.2,5.1,1.7,0.8);if(g.home===0&&f.bbq){sol(16.2,5.1,0.7,0.7);if(!g.bbqLit){g.bbqLit=1;g.lights.push({x:16.5,y:0.9,z:5.5,r:3,c:[1.1,0.45,0.1]});}}
 /* studio terrace upgrades: the hot tub (west) and the sun deck (east) */
 if(g.home===1&&f.tub){sol(4.3,8.1,2.4,1.8);if(!g.tubLit){g.tubLit=1;g.lights.push({x:5.5,y:0.8,z:9,r:4.5,c:[0.18,0.55,0.7]});}}
 if(g.home===1&&f.deck){sol(24.2,8.2,0.6,1.7);sol(26.2,8.2,0.6,1.7);}
 /* penthouse terrace upgrades: the sky lounge and its fire (west) and the helipad (east) */
 if(g.home===2&&f.sky){sol(2.1,5.1,3.8,0.8);sol(2.1,6.1,0.8,1.8);sol(4.1,6.5,0.8,0.5);if(!g.skyLit){g.skyLit=1;g.fire={x:4.5,y:0.6,z:6.8,r:4.5,c:[1.1,0.5,0.12]};g.lights.push(g.fire);}}
 if(g.home===2&&f.heli){sol(24.9,5.1,3.3,1.8);if(!g.heliLit){g.heliLit=1;g.lights.push({x:27,y:1.2,z:7.4,r:5,c:[0.9,0.75,0.3]});}}
 if(g.rhome)rhExtras(g,f);
 const t=homeLook(g.home),ld=[1.0,1.4,2.6][t];if(f.tank&&S.f)sol(S.f.x-ld/2,S.f.z-0.3,ld,0.6);if(f.dine&&S.q)sol(S.q.x-[0.5,0.8,1.6][t],S.q.z-0.4,[1,1.6,3.2][t],0.8);if(S.h)sol(S.h.x-[0.5,1.2,1.4][t],S.h.z-0.4,[1,2.4,2.8][t],0.8);
 if(f.shelf&&S.l)sol(S.l.x-0.4,S.l.z-0.3,0.8,0.6);if(f.desk&&S.j)sol(S.j.x-0.6,S.j.z-0.4,1.2,0.8);
 if(f.disco&&S.s)g.disco={x:S.s.x,z:S.s.z};
 const sp=(kind,pos,look)=>{const n=makeChar(pos.x,pos.z,look,false);n.kind=kind;n.state='idle';n.a=n.a0=0;n.r=0.3;n.body=look.body;n.said=false;g.npcs.push(n);return n;};
 if(f.guards&&!g.spawned.guards){g.spawned.guards=1;(g.spots.g||[]).slice(0,t+1).forEach(q=>sp('bguard',q,BGLOOK(t)));}
 {const want=girlsN(f),have=g.spawned.girls||0,ms=g.spots.m||[];for(let i=have;i<want;i++){const q=ms[i]||{x:(ms[0]||S.o).x+1.1*(i-ms.length+1),z:(ms[0]||S.o).z+0.6};const P=dancerProf(i);P.ling=DANCER_LING[i%DANCER_LING.length];P.hair=girlHairC(P,i,DANCER_HAIR[(i*5+3)%DANCER_HAIR.length]);P.bod=DANCER_BODY[(i*2+1)%DANCER_BODY.length];const n=sp('pgirl',q,dancerLook(i+(Math.random()*5|0),0,P));n.girlI=i;}g.spawned.girls=Math.max(have,want);gfHome(g,(q,lk)=>sp('pgirl',q,lk),want);}
 if(f.pole&&S.p&&!g.spawned.pole){g.spawned.pole=1;g.dancer=sp('dancer',{x:S.p.x+0.4,z:S.p.z},GIRLLOOK(true));}
 for(const k of ['dog','cat','iguana','doberman'])if(f[k]&&!g.spawned[k]&&S.t){g.spawned[k]=1;g.pets.push({k,x:S.t.x+0.6,z:S.t.z-0.4,a:0,tx:S.t.x,tz:S.t.z,wait:1,step:0,post:k==='doberman'?{x:S.t.x+0.6,z:S.t.z-0.4}:null});}}
const BGLOOK=t=>({skin:hex(pick([0xd9a37c,0x7a5236,0xf0c8a0,0x5a3a26])),jacket:hex([0x2a2a33,0xf4f1ec,0x15121a][t]),shirt:hex(pick([0x111116,0xff6fae,0x2de2e6])),pants:hex([0x2a2a33,0xf4f1ec,0x15121a][t]),shoes:hex(0x0a0a0c),hs:'buzz',hair:hex(0x101010),shades:true,earpiece:true,bw:1.18,bd:1.1,bh:1.08,body:'big'});
const GIRLLOOK=pole=>{const sk=hex(pick([0xefcaa8,0xd9a37c,0x8a5a3a,0xf0c8a0,0x6b4226])),c1=pick([0xff2d95,0x2de2e6,0xffd36b,0xff6fae,0x7dff9a]),c2=pick([0xffffff,0xffd36b,0xff2d95]);
 return {fem:true,dancer:true,calm:1,heels:true,crop:true,sleeves:false,skirt:0,skin:sk,jacket:hex(c1),shirt:hex(c2),pants:sk,shoes:hex(c1),hs:pick(['long','big']),hair:hex(pick([0xe8c860,0x101010,0x6a3a1a,0xa5532a,0xff6fae])),medallion:true,chain:true,bw:0.92,bd:0.94,bh:1.02};};
const HOME_NPC_LINES={smoker:["Mm. Octopuses have three hearts. Don't ask me why I know that.","Never buy a boat on a Friday. Trust me.","Honey never spoils. Take that to the bank.","Keep your gun cleaner than your conscience, kid.","Bananas are berries. Strawberries aren't. Think about that."],bouncer:["Hands to yourself in there, chief.","No cameras, no trouble, no refunds.","Tony's at the bar if you want a room.","Nice suit. Tip the girls."],bguard:["Nobody gets near you, boss.","I took a bullet for a guy once. Don't make it a habit.","Perimeter's clear. The cat isn't.","You pay, I stand here. Simple."],
 pgirl:["Is it true you know McWey?","Ooh, is that real gold?","Put on some Nine, baby. The good one.","This place needs more champagne.","You're cuter than the last guy with a penthouse."],dancer:["Tips go in the jar, sugar.","I danced at Club Flamingo. Before it... closed.","Don't touch the pole. Or the dancer."]};
Object.assign(HOME_NPC_LINES,MV_LINES,HL_LINES); /* Villa Solana's household: the butler, Mama Rosa, the barman, the DJ, the tennis pro */
rhRegister(); /* the four homes from homes.js join the per-home tables */
function homeTick(dt){const g=G,S=g.slots;if(!S)return;homeLightTick(g);bedTick(g,dt);hlTick(g,dt);
 /* the studio has real doors: the inside ones swing, the glass ones to the terrace slide open as you walk up */
 if(g.home===0)updateDoors(dt);
 if(g.home===2){updateDoors(dt);const p=g.player,near=!!p&&Math.abs(p.x-17)<1.8&&Math.abs(p.z-9.5)<2;g.slideT=clamp((g.slideT||0)+(near?dt:-dt)*3.5,0,1);}
 if(g.home===1){updateDoors(dt);const p=g.player,near=!!p&&Math.abs(p.x-16)<1.8&&Math.abs(p.z-11.5)<2;g.slideT=clamp((g.slideT||0)+(near?dt:-dt)*3.5,0,1);}
 for(const q of g.pets){const sp=q.k==='doberman'?1.0:q.k==='iguana'?0.35:0.8;q.wait-=dt;if(q.wait<=0){const dx=q.tx-q.x,dz=q.tz-q.z,d=Math.hypot(dx,dz);if(d<0.1){q.wait=q.k==='doberman'?rnd(3,7):rnd(1.5,4);const back=q.post&&Math.random()<0.45;q.tx=clamp(back?q.post.x:q.x+rnd(-3,3),1.6,g.W-2.6);q.tz=clamp(back?q.post.z:q.z+rnd(-3,3),1.6,g.H-2.6);const ix=Math.floor(q.tx),iz=Math.floor(q.tz);if(g.solid[iz*g.W+ix]||g.rows[iz][ix]==='D'){q.tx=q.x;q.tz=q.z;}}else{const st=Math.min(d,sp*dt);const nx=q.x+dx/d*st,nz=q.z+dz/d*st;if(g.solid[Math.floor(nz)*g.W+Math.floor(nx)]||g.rows[Math.floor(nz)][Math.floor(nx)]==='D'){q.tx=q.x;q.tz=q.z;}else{q.x=nx;q.z=nz;q.a=Math.atan2(dx,dz);q.step+=st*14;}}}}
 if(g.home===3)mansionTick(g,dt);if(g.rhome)rhTick(g,dt);
 if(g.dancer&&S.p){/* the home pole dancer runs the same routines as the Velvet Palms girls, on her own little stage, turned to you */
  const d=g.dancer,pl=g.player;if(!d.pole)Object.assign(d,{pole:{x:S.p.x,z:S.p.z},baseY:0.125,faceK:1,strutR:0.42,y:0.125,boost:0,stage:0,ph:0,fit:3,sa:0,move:'sway',mt:0,md:rnd(4,7),moveE:0});
  if(!(d.slapT>0)){const q=d.pole,dx=pl?pl.x-q.x:0,dz=pl?pl.z-q.z:1;danceTick({club:{sc:{x:q.x-dx,z:q.z-dz}},T:g.T,parts:g.parts},d,dt);}d.boost=Math.max(0,d.boost-dt*0.25);}}
/* the gun locker: a steel cabinet with a lit count strip, so you can see from the door whether it is empty */
function drawLocker(B,g){const p=homeLockerPos(g),n=myProg().locker.items.length,bx=(x,y,z,sx,sy,sz,c,em)=>B.box(TRS(x,y,z,0,sx,sy,sz),c,!!em),x=p.x,z=p.z;
 bx(x,0.95,z,0.5,1.9,0.92,[0.2,0.22,0.26]);bx(x-0.255,0.95,z-0.225,0.02,1.78,0.42,[0.32,0.34,0.4]);bx(x-0.255,0.95,z+0.225,0.02,1.78,0.42,[0.32,0.34,0.4]);
 for(const dz of [-0.04,0.04])bx(x-0.275,1.0,z+dz,0.03,0.22,0.03,[0.75,0.75,0.8]);for(let i=0;i<3;i++)for(const dz of [-0.225,0.225])bx(x-0.266,1.62-i*0.05,z+dz,0.01,0.02,0.3,[0.08,0.08,0.1]);
 for(let i=0;i<LOCKER_CAP;i++)bx(x-0.27,1.82,z-0.385+i*0.07,0.01,0.04,0.05,i<n?[0.3,1.4,0.6]:[0.12,0.14,0.16],i<n);}
/* the extra furniture, three looks per item (motel / studio / penthouse) */
function drawHomeX(B,g){const f=homeFurn(),S=g.slots,T=g.T,t=homeLook(g.home),bx=(x,y,z,sx,sy,sz,c,em,ry)=>B.box(TRS(x,y,z,ry||0,sx,sy,sz),c,!!em);
 if(f.rug&&S.r)hiWith(()=>hiRug(B,S.r,t,T));
 if(f.tank&&S.f){const q=S.f,w=[1.0,1.4,2.6][t],h=[0.6,0.9,1.6][t],y0=[0.45,0.45,0.2][t];hiWith(()=>hiTank(B,q,t,T));
  if(t<2)drawHomeFish(t,T,q.x-w/2+0.04,q.x+w/2-0.04,q.z,y0+0.14,y0+h-0.12);else drawTankLife(B,T,q.x-w/2+0.1,q.x+w/2-0.1,q.z,0.06,y0+h/2,0.25,0.75,y0+0.2,y0+h-0.1);}
 if(f.dine&&S.q)hiWith(()=>hiDine(B,S.q,t,T));
 if(S.h){const q=S.h;if(t===0){bx(q.x-0.25,0.2,q.z,0.45,0.4,0.4,[0.2,0.4,0.75]);bx(q.x-0.25,0.43,q.z,0.35,0.06,0.3,[0.2,0.2,0.22]);bx(q.x-0.25,0.465,q.z,0.12,0.01,0.12,[1,0.3,0.1],true);bx(q.x+0.35,0.32,q.z,0.45,0.64,0.45,[0.92,0.92,0.9]);}
  else if(t===1){bx(q.x,0.45,q.z,2.4,0.9,0.6,[1,0.7,0.82]);bx(q.x,0.91,q.z,2.44,0.04,0.64,[0.97,0.95,0.97]);bx(q.x+1.4,0.8,q.z,0.6,1.6,0.6,[0.6,0.95,0.85]);bx(q.x-0.6,0.935,q.z,0.5,0.01,0.4,[0.15,0.15,0.17]);for(const lx of [-0.75,-0.45])bx(q.x+lx,0.94,q.z,0.12,0.01,0.12,[1,0.3,0.1],true);}
  else{bx(q.x,0.47,q.z,2.8,0.94,0.8,[0.12,0.11,0.12]);bx(q.x,0.95,q.z,2.84,0.04,0.84,[1,1,1],false,0,TUV[63]);for(let i=0;i<4;i++)bx(q.x-1.05+i*0.7,0.8,q.z+0.405,0.3,0.02,0.01,GOLD);bx(q.x-0.5,1.06,q.z-0.25,0.03,0.18,0.03,GOLD);bx(q.x-0.5,1.14,q.z-0.17,0.03,0.03,0.16,GOLD);bx(q.x+0.4,0.98,q.z,0.36,0.03,0.24,[0.85,0.86,0.9]);bx(q.x+1.7,0.9,q.z-0.1,0.7,1.8,0.7,[0.8,0.82,0.86]);bx(q.x+1.7,0.9,q.z+0.255,0.02,1.6,0.01,[0.3,0.3,0.32]);for(let i=0;i<4;i++)bx(q.x-1+i*0.6,1.9,q.z,0.18,0.12,0.18,[0.6,0.6,0.64]);bx(q.x,2.05,q.z,2.4,0.03,0.05,[0.4,0.4,0.42]);}}
 if(f.shelf&&S.l)hiWith(()=>hiShelf(B,S.l,t,T));
 if(f.desk&&S.j)hiWith(()=>hiDesk(B,S.j,t,T));
 if(f.disco&&S.s){drawDisco(B,g);if(t>=1)for(let i=0;i<(t===2?8:4);i++){const an=T*1.1+i*TAU/(t===2?8:4),rr=1.4+Math.sin(T*0.7+i)*0.4;bx(S.s.x+Math.cos(an)*rr,0.012,S.s.z+Math.sin(an)*rr,0.35,0.01,0.35,NEON[i%4],true);}}
 if(f.pole&&S.p)hiWith(()=>hiPole(B,S.p,t,T));
 for(const q of g.pets)drawPet(B,q,T);
 hlDraw(B,g);}

/* ---- safehouse dressing: what each place looks like before you buy anything ----
   Room 14 is a dump, the studio is clean Miami pastel, the penthouse is marble, gold and crystal */
const HOME_SOLID=[
 [[1,12],[5,12],[1,14],[8,9],[9,9],[18,7],[19,7],[21,7],[20,4],[21,4],[1,4],[4,2],[17,2],[20,2],[21,2],[22,2]],
 [[1,12],[2,12],[3,12],[6,11],[7,11],[1,16],[2,16],[3,16],[1,17],[1,18],[1,19],[17,8],[1,7],[28,7],[11,13],[28,11],[22,11],[23,11],[24,11]],
 [[10,4],[11,4],[12,4],[13,4],[10,5],[11,5],[12,5],[13,5],[15,4],[16,4],[20,4],[1,10],[2,10],[3,10],[1,12],[1,15],[2,15],[1,16],[1,17],[2,17],[1,18],[2,18],[9,10],[10,10],[10,9],[9,9],[20,12],[9,15],[10,15],[11,15],[12,15],[13,15],[13,19],[16,19],[26,9],[29,9],[30,9]]];
function homeDecorSetup(g,t){const n0=g.lights.length;
 /* studio: the beach runs off the edge of the map, so flatten the padding ring around it (no dark wall standing in the sea) and rebuild the walls.
    This has to happen before the furniture below is marked solid, or the rebuild would draw it as wall */
 if(t===1){for(let z=0;z<7;z++)for(let x=0;x<g.W;x++){if(z>0&&x>0&&x<g.W-1)continue;const i=z*g.W+x,sand=z>=5;g.wh[i]=sand?0.03:0.02;g.wallT[i]=g.topT[i]=sand?38:39;g.glow[i]=sand?0:2;}buildStatic(g);}
 /* Room 14: the same for the parking lot behind the patio */
 if(t===0){for(let z=0;z<4;z++)for(let x=0;x<g.W;x++){if(z>0&&x>0&&x<g.W-1)continue;const i=z*g.W+x;g.wh[i]=0.02;g.wallT[i]=g.topT[i]=7;}g.deco=g.deco.filter(d=>d.t!=='dash');buildStatic(g);}
 /* penthouse: the bay and the city run off the edge of the map too */
 if(t===2){for(let z=0;z<4;z++)for(let x=0;x<g.W;x++){if(z>0&&x>0&&x<g.W-1)continue;const i=z*g.W+x,sea=z<2;g.wh[i]=0.02;g.wallT[i]=g.topT[i]=sea?39:42;g.glow[i]=sea?2:0;}buildStatic(g);}
 for(const [x,z] of HOME_SOLID[t])g.solid[(z+1)*g.W+x+1]=1;
 if(t===0){g.bulb={x:12,y:1.75,z:9.5,r:6.5,c:[0.95,0.88,0.5]};g.motelNeon={x:3,y:0.9,z:7.8,r:4.8,c:[1.2,0.5,0.12]};g.lights.push(g.bulb,g.motelNeon,{x:19.5,y:1.7,z:8.8,r:4.5,c:[0.5,0.62,0.42]},{x:3,y:1.6,z:13.2,r:3.8,c:[0.42,0.55,0.36]},{x:14.5,y:1.7,z:13.2,r:5.5,c:[0.6,0.46,0.26]},{x:11,y:1.4,z:4.6,r:6,c:[0.9,0.4,0.12]},{x:17.6,y:2.4,z:1.9,r:6,c:[0.5,0.42,0.2]});}
 else if(t===1){g.lights.push({x:4.5,y:1.7,z:12.5,r:5,c:[0.7,0.55,0.42]},{x:3.5,y:1.5,z:17.5,r:4.2,c:[0.5,0.9,0.95]},{x:14.5,y:1.9,z:13,r:6.5,c:[0.8,0.66,0.5]},{x:13.5,y:1.9,z:18,r:6,c:[0.75,0.5,0.62]},
   {x:25.5,y:1.8,z:12.5,r:5,c:[0.62,0.62,0.56]},{x:25.5,y:1.7,z:17.5,r:5,c:[0.72,0.5,0.34]},{x:15,y:1.6,z:8,r:7,c:[0.75,0.4,0.32]},{x:4,y:1.6,z:8,r:6,c:[0.7,0.36,0.34]},{x:26,y:1.6,z:8,r:6,c:[0.7,0.36,0.34]},{x:14.5,y:1.6,z:22,r:6,c:[0.8,0.62,0.5]});}
 else g.lights.push({x:15.5,y:2.0,z:11.5,r:7,c:[0.85,0.68,0.42]},{x:15,y:2.0,z:17,r:6.5,c:[0.8,0.6,0.42]},{x:11.5,y:1.0,z:15.7,r:4,c:[0.9,0.5,0.18]},{x:4,y:1.8,z:11.3,r:5.5,c:[0.8,0.5,0.42]},
   {x:3,y:1.7,z:17.2,r:4.5,c:[0.6,0.7,0.8]},{x:26.5,y:1.9,z:11.2,r:6,c:[0.8,0.72,0.6]},{x:26.5,y:1.8,z:17.2,r:5.5,c:[0.75,0.6,0.36]},{x:12,y:0.7,z:5,r:5,c:[0.25,0.8,1.0]},{x:7.2,y:0.8,z:5.8,r:3.6,c:[0.3,0.85,1.1]},{x:21,y:1.6,z:6,r:6,c:[0.6,0.42,0.5]},{x:5,y:1.6,z:6,r:5.5,c:[0.6,0.42,0.5]},{x:15.5,y:1.7,z:22,r:5.5,c:[0.95,0.78,0.5]});
 for(let i=n0;i<g.lights.length;i++){g.lights[i].x+=1;g.lights[i].z+=1;}}
function homeLightTick(g){const T=g.T;if(g.bulb){const n=Math.sin(T*2.3)*Math.sin(T*5.1+1),f=n>0.82?(Math.sin(T*60)>0?0.15:0.6):1-0.06*Math.sin(T*47);g.bulb.c=[0.95*f,0.88*f,0.5*f];g.bulbF=f;}
 if(g.fire){const f=0.85+0.15*Math.sin(T*9)*Math.sin(T*5.3+1);g.fire.c=[1.1*f,0.5*f,0.12*f];}
 if(g.motelNeon){const f=Math.sin(T*1.3)*Math.sin(T*3.7)>0.9?0.3:1;g.motelNeon.c=[1.2*f,0.5*f,0.12*f];g.neonF=f;}}
function homePalm(B,I,x,z,s,pot,dead){I.r=0.9;I.tp=-0.25;I.box(TRS(x,0.2*s,z,0,0.42*s,0.4*s,0.42*s),pot);I.tp=0;I.r=0;
 B.box(TRS(x,0.4*s,z,0,0.36*s,0.02,0.36*s),[0.22,0.15,0.08]);
 const tr=dead?[0.4,0.3,0.18]:[0.5,0.38,0.22],h=dead?0.55:1.15;for(let i=0;i<5;i++)B.box(A.mul(A.T(x+Math.sin(i*0.6)*0.03*s,(0.45+i*h/5)*s,z),A.mul(A.RZ(0.04*i),A.S(0.07*s,h/5*s*1.05,0.07*s))),i%2?tr:tr.map(v=>v*0.82));
 const fc=dead?[0.48,0.36,0.14]:[0.18,0.55,0.22],ty=(0.45+h)*s,n=dead?5:8;for(let i=0;i<n;i++){const a=i*TAU/n+0.3,dr=dead?1.25:0.55+((i*7)%3)*0.12;
  B.box(A.mul(A.mul(A.T(x,ty,z),A.RY(a)),A.mul(A.RX(dr),A.mul(A.T(0,0,0.32*s),A.S(0.16*s,0.02,0.64*s)))),i%2?fc:fc.map(v=>v*0.8));
  if(!dead)B.box(A.mul(A.mul(A.T(x,ty,z),A.RY(a)),A.mul(A.RX(dr+0.5),A.mul(A.T(0,0,0.7*s),A.S(0.12*s,0.02,0.3*s)))),fc.map(v=>v*0.7));}}
function drawChandelier(B,I,x,z,y,T){B.box(TRS(x,y+0.55,z,0,0.03,1.0,0.03),GOLD);I.r=1;I.box(TRS(x,y+0.05,z,0,0.2,0.24,0.2),GOLD);I.r=0;
 for(const [rr,yy,n] of [[0.62,y-0.08,14],[0.42,y-0.26,10],[0.22,y-0.42,6]]){for(let i=0;i<n;i++){const a=i*TAU/n,a2=(i+1)*TAU/n,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr;
   B.box(TRS((px+x+Math.cos(a2)*rr)/2,yy+0.05,(pz+z+Math.sin(a2)*rr)/2,-(a+a2)/2+Math.PI/2,0.04,0.04,TAU*rr/n+0.02),GOLD);
   const sp=Math.sin(T*4+i*2.3+rr*9)>0.75;B.box(A.mul(A.mul(A.T(px,yy-0.1,pz),A.RY(a)),A.mul(A.RX(0.785),A.S(0.09,0.16,0.09))),sp?[1.2,1.2,1.2]:[0.78,0.88,1],true);
   if(i%2===0){B.box(TRS(px,yy+0.11,pz,0,0.04,0.08,0.04),[1,0.96,0.88]);B.box(TRS(px,yy+0.18,pz,0,0.035,0.06,0.035),[1,0.82,0.45],true);}}}
 for(let i=0;i<6;i++){const a=i*TAU/6;B.box(A.mul(A.T(x+Math.cos(a)*0.3,y-0.02,z+Math.sin(a)*0.3),A.mul(A.RY(-a),A.S(0.62,0.025,0.025))),GOLD);}
 B.box(A.mul(A.mul(A.T(x,y-0.62,z),A.RY(T*0.3)),A.mul(A.RX(0.785),A.S(0.12,0.2,0.12))),[0.9,0.95,1.1],true);}
function drawTorch(B,I,x,z){I.r=1;I.box(TRS(x,0.04,z,0,0.34,0.08,0.34),GOLD);I.r=0;B.box(TRS(x,0.75,z,0,0.05,1.4,0.05),GOLD);I.r=0.8;I.tp=-0.6;I.box(TRS(x,1.5,z,0,0.36,0.18,0.36),GOLD);I.tp=0;I.r=0;B.box(TRS(x,1.6,z,0,0.24,0.02,0.24),[1,0.85,0.5],true);}
function drawBedAt(bx,cx,cz,frame,mat,sheet,scale){const s=scale||1;for(const [lx,lz] of [[-0.9,-0.42],[0.9,-0.42],[-0.9,0.42],[0.9,0.42]])bx(cx+lx*s,0.17*s,cz+lz*s,0.05,0.34*s,0.05,frame);bx(cx,0.36*s,cz,1.95*s,0.06,1.0*s,frame);
 bx(cx,0.47*s,cz,1.9*s,0.16*s,0.96*s,mat);bx(cx-0.72*s,0.6*s,cz,0.32*s,0.1*s,0.7*s,sheet);for(const lx of [-0.97,0.97])bx(cx+lx*s,0.55*s,cz,0.04,0.45*s,1.0*s,frame.map(v=>v*0.7));}
function drawBathroomAt(bx,I,cx,cz,tile,fix){I.r=0.2;I.box(TRS(cx,0.21,cz-0.55,0,0.4,0.42,0.42),fix);I.r=0;bx(cx,0.44,cz-0.75,0.3,0.06,0.16,fix);bx(cx-0.22,0.34,cz-0.42,0.04,0.3,0.04,[0.75,0.75,0.78]);
 I.r=0.3;I.box(TRS(cx+1.0,0.46,cz-0.3,0,0.5,0.1,0.42),fix);I.r=1;I.tp=-0.4;I.box(TRS(cx+1.0,0.52,cz-0.3,0,0.3,0.06,0.26),[0.75,0.85,0.95]);I.tp=0;I.r=0;bx(cx+1.0,0.54,cz-0.55,0.04,0.2,0.04,[0.7,0.7,0.74]);
 bx(cx+0.3,0.004,cz+0.7,1.1,0.008,1.0,tile);I.r=0.6;I.box(TRS(cx+0.3,0.75,cz+1.0,0,0.05,1.5,0.05),[0.8,0.8,0.84]);I.box(TRS(cx-0.2,0.75,cz+0.4,0,1.0,1.5,0.05),[0.8,0.8,0.84]);I.r=0;bx(cx+0.3,1.5,cz+0.7,0.08,0.08,0.08,[0.7,0.7,0.74]);}
function drawSeatingAt(bx,I,cx,cz,body,cush,wood){I.r=0.35;I.box(TRS(cx,0.22,cz,0,1.5,0.32,0.65),body);I.box(TRS(cx,0.42,cz-0.28,0,1.5,0.3,0.1),body);I.r=0;
 bx(cx,0.4,cz,1.42,0.06,0.58,cush);for(const lx of [-0.55,0.55])bx(cx+lx,0.4,cz,0.1,0.14,0.56,cush);
 I.r=0.3;I.box(TRS(cx+1.05,0.2,cz+0.85,0.3,0.55,0.3,0.55),body);I.r=0;bx(cx+1.05,0.37,cz+0.85,0.44,0.06,0.44,cush);
 bx(cx+0.15,0.22,cz+1.1,0.7,0.04,0.5,wood);for(const [lx,lz] of [[-0.3,-0.2],[0.3,-0.2],[-0.3,0.2],[0.3,0.2]])bx(cx+0.15+lx,0.1,cz+1.1+lz,0.04,0.2,0.04,wood);}
function drawHomeDecor(B0,g){const t=g.home,T=g.T,W=g.W-2,H=g.H-2,f=homeFurn(),OFF=A.T(1,0,1),
 B={box:(m,c,em,uv)=>B0.box(A.mul(OFF,m),c,em,uv)},I={set r(v){IBhi.r=v;},set tp(v){IBhi.tp=v;},box:(m,c,em,uv)=>IBhi.box(A.mul(OFF,m),c,em,uv)},bx=(x,y,z,sx,sy,sz,c,em,ry,uv)=>B.box(TRS(x,y,z,ry||0,sx,sy,sz),c,!!em,uv),
 rz=(x,y,z,a,sx,sy,sz,c)=>B.box(A.mul(A.T(x,y,z),A.mul(A.RZ(a),A.S(sx,sy,sz))),c),N=1.0,E=W-1;
 if(t===0){
  const RU=[0.42,0.26,0.18],DK=[0.16,0.15,0.16],CN=[0.5,0.5,0.48];
  /* draws a piece of the old one-room Room 14 at its new address: the same boxes, moved by (dx,dz), optionally turned round about (px,pz) first */
  const at=(dx,dz,fn,ry,px,pz)=>{const O2=ry?A.mul(A.T(dx+px,0,dz+pz),A.mul(A.RY(ry),A.T(-px,0,-pz))):A.T(dx,0,dz),b={box:(m,c,em,uv)=>B.box(A.mul(O2,m),c,em,uv)};fn(b,{set r(v){I.r=v;},set tp(v){I.tp=v;},box:(m,c,em,uv)=>I.box(A.mul(O2,m),c,em,uv)},(x,y,z,sx,sy,sz,c,em,ry2,uv)=>b.box(TRS(x,y,z,ry2||0,sx,sy,sz),c,em,uv));};
  const nf=g.neonF||1,bf=g.bulbF||1;
  /* ---- the parking lot: faded bays, the motel sign, a dumpster, a lamp post, an oil stain ---- */
  for(let i=0;i<8;i++)bx(1.5+i*3,0.03,1.6,0.1,0.01,2.6,[0.55,0.55,0.5]);bx(12,0.03,0.25,24,0.01,0.1,[0.6,0.5,0.15]);bx(7.6,0.028,1.9,1.3,0.01,0.9,[0.05,0.05,0.06],false,0.4);
  bx(4.5,1.4,2.4,0.12,2.8,0.12,DK);bx(4.5,2.5,2.4,2.6,0.9,0.14,[0.1,0.08,0.1]);for(const [lx,w] of [[-0.9,0.5],[-0.3,0.5],[0.3,0.5],[0.9,0.5]])bx(4.5+lx,2.6,2.48,w*0.7,0.34,0.03,[1.3*nf,0.5*nf,0.12*nf],true);bx(4.5,2.25,2.48,2.0,0.08,0.03,[1*nf,0.2*nf,0.5*nf],true);
  I.r=0.2;I.box(TRS(21.5,0.5,2.45,0.05,1.9,1.0,1.0),[0.14,0.3,0.2]);I.r=0;bx(21.5,1.02,2.45,1.94,0.05,1.04,[0.1,0.22,0.15],false,0.05);bx(20.2,0.12,2.75,0.4,0.24,0.3,[0.08,0.1,0.08],false,0.7);
  bx(17.6,1.5,2.75,0.1,3.0,0.1,DK);bx(17.6,2.95,2.3,0.1,0.08,0.9,DK);I.r=0.6;I.box(TRS(17.6,2.86,1.9,0,0.3,0.1,0.4),[1,0.85,0.5],true);I.r=0;
  /* ---- back patio: a rusty rail, a dead palm, the broken ice machine, two plastic chairs ---- */
  for(const [rx,rw] of [[5.5,9],[17.5,11]]){bx(rx,0.455,3.5,rw,0.02,1.02,[0.3,0.27,0.28]);for(const y of [0.72,0.95])bx(rx,y,3.5,rw,0.04,0.04,RU);}for(let x=1;x<=23;x+=2)if(x!==11)bx(x,0.7,3.5,0.05,0.5,0.05,RU);for(const x of [10,12])bx(x,0.7,3.5,0.06,0.5,0.06,RU);
  homePalm(B,I,1.5,4.5,1,[0.5,0.3,0.2],true);
  I.r=0.15;I.box(TRS(21.0,0.6,4.42,0,1.5,1.2,0.75),[0.6,0.62,0.64]);I.r=0;bx(21.0,0.95,4.8,1.3,0.3,0.02,[0.25,0.4,0.6]);bx(21.0,0.95,4.815,0.5,0.12,0.01,[0.9,0.95,1],Math.sin(T*9)>0.6);bx(21.0,0.4,4.8,0.9,0.4,0.02,[0.3,0.3,0.32]);bx(21.55,0.2,4.82,0.06,0.06,0.02,[1,0.1,0.1],true);
  bx(20.6,0.012,5.5,1.4,0.02,0.7,[0.2,0.24,0.26],false,0.3);
  for(const [cx,a] of [[12.3,0.4],[13.6,-0.5]]){bx(cx,0.24,5.2,0.44,0.04,0.44,[0.85,0.84,0.78],false,a);bx(cx-Math.sin(a)*0.2,0.46,5.2-Math.cos(a)*0.2,0.44,0.44,0.04,[0.85,0.84,0.78],false,a);for(const lx of [-0.18,0.18])bx(cx+lx,0.12,5.2,0.03,0.24,0.38,[0.8,0.79,0.72],false,a);}
  bx(12.95,0.1,5.6,0.3,0.2,0.3,[0.15,0.35,0.78]);I.r=1;I.box(TRS(12.95,0.22,5.6,0,0.16,0.04,0.16),[0.3,0.3,0.32]);I.r=0;
  /* ---- windows: grey frames; bent blinds in the bedroom with the motel sign bleeding through, boards over the living room one, grime in the kitchen ---- */
  for(const [x0,x1] of [[2,4],[13,15],[18,20]]){const cx=(x0+x1)/2,w=x1-x0;bx(cx,0.435,6.5,w,0.03,1.06,[0.3,0.26,0.22]);bx(cx,1.145,6.5,w,0.05,0.14,[0.38,0.33,0.27]);for(const x of [x0,x1])bx(x,0.79,6.5,0.06,0.7,0.12,[0.38,0.33,0.27]);}
  bx(3,0.78,6.9,1.9,0.66,0.02,[1*nf,0.42*nf,0.1*nf],true);for(let i=0;i<10;i++){const bt=i===3,gone=i===6;if(!gone)bx(3+(bt?0.2:0),0.49+i*0.066,7.03,bt?1.5:1.9,0.026,0.04,[0.8,0.74,0.6],false,bt?0.1:0);}rz(2.4,0.7,7.05,0.9,0.5,0.024,0.03,[0.8,0.74,0.6]);bx(3.85,0.78,7.05,0.012,0.66,0.012,[0.85,0.82,0.75]);
  bx(14,0.78,6.95,1.96,0.68,0.02,[0.04,0.035,0.05]);for(const [y,a,dx] of [[0.56,0.07,0],[0.74,-0.1,0.05],[0.93,0.05,-0.04],[0.66,0.5,0.3]]){rz(14+dx,y,7.02,a,a>0.3?1.5:2.1,0.15,0.03,a>0.3?[0.46,0.34,0.2]:[0.56,0.42,0.26]);for(const sx of [-0.9,0.9])if(a<0.3)bx(14+sx,y+sx*a,7.045,0.03,0.03,0.02,[0.25,0.25,0.27]);}
  for(const [gx,gy] of [[18.4,0.9],[19.3,0.6],[19.7,1.0]])bx(gx,gy,7.02,0.3,0.14,0.01,[0.2,0.2,0.12]);
  /* ---- bedroom: a stained carpet, the radiator, a nightstand made of a crate (the bed itself is drawn with the furniture) ---- */
  at(0,6.3,(B,I,bx)=>{
  for(let i=0;i<8;i++)bx(1.16,0.3,3.6+i*0.1,0.12,0.5,0.06,[0.5,0.32,0.22]);bx(1.16,0.06,3.95,0.14,0.04,0.86,[0.32,0.2,0.14]);
  });
  bx(1.4,0.2,7.5,0.42,0.4,0.42,[0.55,0.42,0.28]);I.r=1;I.box(TRS(1.4,0.43,7.5,0,0.2,0.04,0.2),[0.3,0.3,0.32]);I.r=0;bx(1.42,0.5,7.42,0.07,0.14,0.07,[0.3,0.5,0.2]);
  bx(5.2,0.012,9.3,1.4,0.02,1.9,[0.3,0.22,0.12]);bx(6.4,0.5,8.6,0.5,1.0,0.8,[0.34,0.22,0.14]);bx(6.14,0.5,8.6,0.02,0.9,0.02,[0.2,0.14,0.1]);for(const dz of [-0.2,0.2])bx(6.13,0.5,8.6+dz,0.02,0.1,0.03,[0.7,0.6,0.3]);
  /* ---- bathroom: cracked checker tile, a rust-stained toilet and sink, a mouldy shower in the corner ---- */
  I.r=0.2;I.box(TRS(1.5,0.21,12.52,0,0.4,0.42,0.44),[0.62,0.6,0.56]);I.r=0;bx(1.5,0.44,12.2,0.38,0.3,0.18,[0.62,0.6,0.56]);bx(1.5,0.435,12.55,0.34,0.03,0.38,[0.3,0.24,0.2]);bx(1.6,0.012,12.9,0.5,0.02,0.4,[0.4,0.3,0.12],false,0.4);
  I.r=0.3;I.box(TRS(5.4,0.5,12.3,0,0.6,0.14,0.46),[0.62,0.6,0.56]);I.r=0;bx(5.4,0.25,12.2,0.1,0.5,0.1,[0.5,0.48,0.45]);bx(5.4,0.59,12.12,0.04,0.12,0.04,RU);bx(5.4,0.575,12.32,0.3,0.01,0.24,[0.45,0.3,0.15]);
  bx(5.4,1.0,12.03,0.6,0.5,0.02,[0.4,0.46,0.48],true);rz(5.4,1.0,12.045,0.9,0.5,0.012,0.01,DK);rz(5.5,0.95,12.045,-0.5,0.3,0.012,0.01,DK);
  bx(1.55,0.04,14.45,1.05,0.08,1.05,[0.55,0.55,0.5]);bx(1.55,0.085,14.45,0.9,0.01,0.9,[0.3,0.36,0.24]);bx(1.1,1.3,14.1,0.03,0.5,0.03,RU);bx(1.2,1.52,14.1,0.2,0.03,0.03,RU);bx(2.12,1.4,14.45,0.03,0.03,1.1,RU);
  for(let i=0;i<5;i++)bx(2.12,0.8+(i%2)*0.02,14.0+i*0.2,0.03,1.15,0.17,i%2?[0.5,0.56,0.42]:[0.58,0.62,0.5]);
  bx(3.2,0.012,13.6,0.7,0.02,0.5,[0.45,0.2,0.2],false,0.2);bx(4.7,0.1,14.6,0.24,0.2,0.24,[0.5,0.5,0.52]);bx(4.7,0.28,14.6,0.03,0.4,0.03,[0.6,0.5,0.35]);
  /* ---- the TV corner: sofa and milk-crate table facing the set, the bare bulb, the leak ---- */
  at(7.0,2.0,(B,I,bx)=>{
  drawSeatingAt(bx,I,2.3,7.4,[0.35,0.32,0.3],[0.55,0.18,0.14],[0.4,0.28,0.16]);
  },Math.PI,2.3,7.4);
  bx(12,2.4,9.5,0.015,1.2,0.015,[0.1,0.1,0.1]);bx(12,1.82,9.5,0.05,0.05,0.05,[0.3,0.3,0.32]);I.r=1;I.box(TRS(12,1.74,9.5,0,0.11,0.13,0.11),[1*bf,0.95*bf,0.6*bf],true);I.r=0;
  at(3.2,6.6,(B,I,bx)=>{
  I.r=0.8;I.tp=-0.2;I.box(TRS(11.5,0.15,3.3,0,0.28,0.3,0.28),[0.55,0.58,0.62]);I.tp=0;I.r=0;bx(11.5,0.29,3.3,0.22,0.01,0.22,[0.3,0.4,0.42]);
  {const ph=(T*1.4)%1;bx(11.5,1.6-ph*1.3,3.3,0.025,0.06,0.025,[0.6,0.75,0.85]);if(ph<0.05&&Math.random()<0.5)g.parts.push({t:'c',x:14.7,y:0.32,z:9.9,vx:rnd(-0.4,0.4),vy:rnd(0.6,1),vz:rnd(-0.4,0.4),s:0.025,c:[0.6,0.75,0.85],life:0.35});}
  });
  /* ---- kitchenette: a rusty sink under the window, a wall cabinet hanging off one screw ---- */
  I.r=0.15;I.box(TRS(19,0.42,7.32,0,1.9,0.84,0.56),[0.5,0.46,0.38]);I.r=0;bx(19,0.85,7.32,1.94,0.03,0.6,[0.6,0.6,0.58]);bx(18.6,0.86,7.34,0.6,0.02,0.36,[0.3,0.32,0.34]);bx(18.6,0.95,7.12,0.04,0.16,0.04,RU);bx(19.5,0.9,7.3,0.24,0.06,0.24,[0.85,0.84,0.8]);bx(19.52,0.94,7.32,0.2,0.04,0.2,[0.8,0.78,0.7],false,0.5);
  rz(21.9,0.95,7.1,0.14,0.9,0.36,0.24,[0.46,0.38,0.26]);bx(17.5,0.012,9.4,0.9,0.02,0.6,[0.24,0.2,0.1],false,0.3);
  at(0,0.6,(B,I,bx)=>{
  bx(E-0.01,0.5,8.4,0.03,0.32,0.4,[0.05,0.04,0.04]);bx(E-0.02,0.5,8.4,0.02,0.38,0.48,[0.62,0.6,0.55]);bx(E-0.03,0.5,8.4,0.03,0.3,0.38,[0.05,0.04,0.04]);for(let i=0;i<6;i++)bx(E-0.2-((i*37)%5)*0.06,0.02,8.2+((i*53)%7)*0.07,0.07,0.04,0.06,[0.75,0.72,0.66],false,i);
  });
  /* ---- trash everywhere: pizza box, cans, takeout, bags, crumpled paper, an ashtray ---- */
  at(5.6,5.4,(B,I,bx)=>{
  bx(6.3,0.02,8.2,0.6,0.04,0.6,[0.78,0.66,0.46],false,0.3);B.box(A.mul(A.mul(A.T(6.3,0.04,8.2),A.RY(0.3)),A.mul(A.T(0,0.18,-0.3),A.mul(A.RX(-1.2),A.S(0.6,0.02,0.6)))),[0.74,0.62,0.42]);bx(6.25,0.045,8.25,0.2,0.01,0.16,[0.92,0.7,0.25],false,0.9);bx(6.25,0.05,8.25,0.05,0.01,0.05,[0.75,0.15,0.1]);
  });
  const cans=[[10.6,12.6],[14.4,14.1],[14.2,8.1],[4.4,10.3],[17.8,13.7],[21.9,9.6],[8.6,4.9],[13.2,5.3],[19.6,14.3]];cans.forEach((q,i)=>{if(i%3===0)B.box(A.mul(A.T(q[0],0.04,q[1]),A.mul(A.RY(i*1.3),A.mul(A.RX(Math.PI/2),A.S(0.07,0.12,0.07)))),i%2?[0.75,0.1,0.12]:[0.75,0.76,0.8]);else bx(q[0],0.06,q[1],0.07,0.12,0.07,i%2?[0.75,0.1,0.12]:[0.15,0.35,0.75]);});
  for(const [px,pz] of [[13.9,12.4],[18.6,10.2],[5.4,9.6],[22.2,8.3],[11.6,7.6],[6.3,4.6],[15.5,5.6]])bx(px,0.04,pz,0.08,0.07,0.08,[0.92,0.9,0.84],false,px);
  for(const [px,pz] of [[16.2,14.3],[8.2,12.5],[18.3,5.4]]){bx(px,0.08,pz,0.18,0.16,0.14,[0.95,0.94,0.9],false,px);bx(px,0.17,pz,0.19,0.01,0.15,[0.75,0.15,0.15],false,px);}
  at(4.9,6.2,(B,I,bx)=>{
  I.r=0.9;I.tp=0.35;I.box(TRS(16.5,0.25,8.0,0.4,0.6,0.5,0.5),[0.08,0.1,0.08]);I.box(TRS(16.0,0.17,8.45,1.1,0.42,0.34,0.38),[0.1,0.12,0.09]);I.tp=0;I.r=0;bx(16.5,0.53,8.0,0.08,0.08,0.08,[0.1,0.12,0.09]);
  });
  at(6.2,5.4,(B,I,bx)=>{
  I.r=1;I.box(TRS(3.7,0.03,2.9,0,0.2,0.04,0.2),[0.3,0.3,0.32]);I.r=0;for(let i=0;i<5;i++)bx(3.66+((i*7)%4)*0.03,0.06,2.86+((i*3)%4)*0.03,0.07,0.015,0.015,[0.93,0.9,0.82],false,i*1.1);
  });
  /* the cockroaches own this place */
  for(let i=0;i<7;i++){const u=T*(0.35+i*0.04)+i*1.9+0.4*Math.sin(T*1.7+i*3),cx=[10,17,12,20,3.5,3,14][i],cz=[14.4,14.5,7.6,9.3,10.2,13.6,5][i],rx=[1.6,1.2,1.4,0.8,1.0,0.6,2.5][i],rzz=[0.3,0.3,0.4,0.9,0.5,0.7,0.5][i];
   const x=cx+Math.cos(u)*rx,z=cz+Math.sin(2*u)*rzz,dx=-Math.sin(u)*rx,dz=2*Math.cos(2*u)*rzz,a=Math.atan2(dx,dz),m=A.mul(A.T(x,0,z),A.RY(a));
   B.box(A.mul(m,A.mul(A.T(0,0.02,0),A.S(0.06,0.03,0.1))),[0.22,0.12,0.06]);B.box(A.mul(m,A.mul(A.T(0,0.02,0.06),A.S(0.04,0.025,0.03))),[0.12,0.07,0.04]);for(const s of [-1,1])B.box(A.mul(m,A.mul(A.T(s*0.02,0.025,0.1),A.mul(A.RY(s*0.4),A.S(0.006,0.006,0.07)))),[0.1,0.06,0.03]);}
  /* ---- the doors: scuffed brown, a brass knob, the room number on the one to the patio (world coordinates, they swing when you walk into them) ---- */
  for(const d of g.doors){const a=d.base+d.th,e=doorEnd(d),m0=A.mul(A.T((d.hx+e[0])/2,0,(d.hz+e[1])/2),A.RY(-a));B0.box(A.mul(m0,TRS(0,0.56,0,0,0.98,1.1,0.06)),[0.36,0.24,0.15]);B0.box(A.mul(m0,TRS(0,0.6,0,0,0.66,0.78,0.085)),[0.3,0.2,0.13]);
   B0.box(TRS(d.hx+Math.cos(a)*0.84,0.56,d.hz+Math.sin(a)*0.84,-a,0.05,0.05,0.16),[0.7,0.6,0.3]);}
 }
 else if(t===1){
  const WH=[0.98,0.98,1],PK=[1,0.62,0.78],TL=[0.3,0.8,0.8],CH=[0.85,0.86,0.9],SA=[0.85,0.74,0.54];
  /* draws a piece of the old one-room studio at its new address: the same boxes, moved by (dx,dz) */
  const at=(dx,dz,fn)=>{const O2=A.T(dx,0,dz),b={box:(m,c,em,uv)=>B.box(A.mul(O2,m),c,em,uv)};fn(b,{set r(v){I.r=v;},set tp(v){I.tp=v;},box:(m,c,em,uv)=>I.box(A.mul(O2,m),c,em,uv)},(x,y,z,sx,sy,sz,c,em,ry,uv)=>b.box(TRS(x,y,z,ry||0,sx,sy,sz),c,em,uv),0);};
  /* ---- the beach: surf, the sunset on the water, palms, towels under an umbrella ---- */
  {const sw=Math.sin(T*0.8)*0.18;bx(15,0.04,4.05+sw,32,0.01,0.2,[0.95,0.98,1],true);bx(15,0.038,3.6+sw*1.6,32,0.01,0.08,[0.6,0.85,1],true);
   for(let i=0;i<7;i++)bx(15+Math.sin(T*1.3+i*1.7)*0.25,0.036,3.2-i*0.5,2.8-i*0.32,0.01,0.12,[1.25,0.62-i*0.04,0.3],true);
   homePalm(B,I,3.4,5.1,1.5,SA);homePalm(B,I,12.2,4.7,1.25,SA);homePalm(B,I,20.6,5.2,1.4,SA);homePalm(B,I,27.2,4.8,1.6,SA);
   bx(7.6,0.045,5.2,0.6,0.01,1.2,[1,0.4,0.62]);bx(8.5,0.045,5.25,0.6,0.01,1.2,[0.3,0.8,0.82]);bx(8.05,0.6,4.5,0.04,1.2,0.04,WH);
   for(let i=0;i<8;i++)B.box(A.mul(A.mul(A.T(8.05,1.22,4.5),A.RY(i*TAU/8)),A.mul(A.RX(0.3),A.mul(A.T(0,0,0.38),A.S(0.6,0.02,0.76)))),i%2?[1,0.85,0.3]:[1,0.45,0.6]);
   I.r=1;I.box(TRS(16.8,0.2,5.3,0,0.34,0.34,0.34),[1,0.4,0.5]);I.r=0;bx(23.6,0.045,5.1,1.3,0.01,0.6,[1,0.85,0.4],false,0.3);}
  /* ---- terrace: stucco rail with a chrome bar (the glass is drawn with the panes), party lights, palms, two folding chairs ---- */
  bx(15,0.505,6.5,28,0.02,1.02,[0.98,0.9,0.93]);for(let x=1;x<=29;x+=2)bx(x,0.75,6.5,0.05,0.5,0.05,CH);bx(15,1.0,6.5,28,0.04,0.07,CH);bx(15,0.3,7.02,27.6,0.03,0.02,[1,0.32,0.72],true);
  bx(15,1.5,9.2,28,0.01,0.01,[0.2,0.2,0.22]);for(let i=0;i<19;i++)bx(1.5+i*1.5,1.46,9.2,0.07,0.07,0.07,NEON[i%4],true);
  homePalm(B,I,1.5,7.5,1.05,WH);homePalm(B,I,28.5,7.5,1.05,PK);
  bx(17.5,0.36,8.5,0.6,0.03,0.6,WH);bx(17.5,0.18,8.5,0.05,0.36,0.05,CH);bx(17.5,0.41,8.5,0.1,0.08,0.1,[1,0.6,0.2]);
  for(const [cx,a] of [[16.7,0.5],[18.3,-0.5]]){bx(cx,0.24,8.6,0.42,0.04,0.42,TL,false,a);bx(cx-Math.sin(a)*0.2,0.45,8.6-Math.cos(a)*0.2,0.42,0.4,0.04,TL,false,a);for(const lx of [-0.17,0.17])bx(cx+lx,0.12,8.6,0.03,0.24,0.36,CH,false,a);}
  /* ---- windows on the terrace wall: white frames and sills, sliding doors in the middle ---- */
  for(const [x0,x1] of [[3,6],[12,14],[16,18],[22,25]]){const cx=(x0+x1)/2,w=x1-x0;bx(cx,0.435,10.5,w,0.03,1.08,[0.72,0.62,0.7]);bx(cx,1.145,10.5,w,0.05,0.14,WH);for(let x=x0;x<=x1;x++)bx(x,0.79,10.5,0.06,0.7,0.12,WH);}
  {const sl=(g.slideT||0)*0.94;bx(15,1.145,10.5,2,0.05,0.2,WH);bx(15,0.008,10.5,2,0.014,1.0,[0.6,0.56,0.62]);
   for(const sd of [-1,1]){const lx=15+sd*(0.5+sl),lz=10.5+sd*0.06;for(const ex of [-0.47,0.47])bx(lx+ex,0.575,lz,0.04,1.13,0.05,WH);bx(lx,0.03,lz,0.98,0.04,0.05,WH);bx(lx-sd*0.4,0.6,lz+0.04,0.03,0.24,0.03,CH);}}
  for(const cx of [3.2,5.8])for(let i=0;i<3;i++)bx(cx+(i-1)*0.12,0.78,11.05+(i%2)*0.02,0.11,0.74,0.04,i%2?[1,0.7,0.84]:PK);bx(4.5,1.13,11.06,3.0,0.03,0.03,CH);
  /* ---- bedroom: where you sleep before the next job ---- */
  if(bedN()>1)drawBigBed(bx,1,bedN(),[0.95,0.95,0.97],[1,0.55,0.7],[0.3,0.8,0.8]);else drawBedAt(bx,2.6,12.5,[0.95,0.95,0.97],[1,0.55,0.7],[0.3,0.8,0.8]);bx(1.07,0.62,12.5,0.08,0.7,1.5,PK);
  for(const z of [11.55].concat(bedN()<3?[13.45+0.98*(bedN()-1)]:[])){I.r=0.3;I.box(TRS(1.35,0.22,z,0,0.45,0.44,0.45),WH);I.r=0;bx(1.35,0.5,z,0.04,0.14,0.04,CH);I.r=1;I.tp=-0.4;I.box(TRS(1.35,0.66,z,0,0.22,0.2,0.22),[1,0.85,0.6],true);I.tp=0;I.r=0;}
  bx(5.0,0.012,12.9,1.6,0.02,2.0,[0.8,0.36,0.56]);bx(5.0,0.034,12.9,1.25,0.02,1.65,[0.9,0.56,0.72]);
  I.r=0.25;I.box(TRS(6.9,0.26,11.32,0,1.6,0.52,0.5),WH);I.r=0;for(const dx of [-0.4,0.4])for(const y of [0.16,0.36])bx(6.9+dx,y,11.58,0.2,0.03,0.02,TL);
  I.r=1;I.tp=0.4;I.box(TRS(7.4,0.67,11.3,0,0.14,0.3,0.14),[1,0.3,0.6],true);I.tp=0;for(let i=0;i<3;i++)I.box(TRS(7.4,0.6+((T*0.3+i*0.33)%1)*0.18,11.3,0,0.06,0.06,0.06),[1,0.85,0.3],true);I.r=0;
  at(1.8,10,(B,I,bx,N)=>{
  bx(5.1,0.72,N+0.025,1.0,0.66,0.03,[0.98,0.98,1]);bx(5.1,0.72,N+0.045,0.86,0.52,0.01,[1,0.62,0.74]);bx(4.92,0.75,N+0.055,0.3,0.38,0.01,[0.06,0.05,0.08]);bx(5.0,0.72,N+0.06,0.16,0.22,0.01,[0.98,0.95,0.92]);bx(5.04,0.65,N+0.065,0.07,0.025,0.01,[0.9,0.1,0.25]);bx(5.35,0.6,N+0.055,0.32,0.06,0.01,[0.2,0.75,0.8]);
  });
  at(-2,5.1,(B,I,bx)=>{
  bx(6.5,2.45,8.2,0.03,0.5,0.03,[0.95,0.95,0.96]);I.r=1;I.box(TRS(6.5,2.18,8.2,0,0.2,0.1,0.2),[0.97,0.97,0.98]);I.r=0;for(let i=0;i<4;i++){const a=T*4+i*Math.PI/2;B.box(A.mul(A.mul(A.T(6.5,2.16,8.2),A.RY(a)),A.mul(A.T(0,0,0.45),A.S(0.16,0.015,0.7))),i%2?[0.98,0.98,0.98]:[0.95,0.88,0.9]);}
  });
  homePalm(B,I,7.45,14.5,0.85,WH);
  /* ---- bathroom: teal tile, a real tub, a vanity with a mirror ---- */
  I.r=0.2;I.box(TRS(1.5,0.21,16.52,0,0.4,0.42,0.44),WH);I.r=0;bx(1.5,0.44,16.2,0.38,0.3,0.18,WH);bx(1.5,0.435,16.55,0.34,0.03,0.38,[0.92,0.92,0.96]);bx(1.72,0.5,16.12,0.04,0.04,0.04,CH);
  I.r=0.2;I.box(TRS(3.0,0.4,16.3,0,1.6,0.8,0.5),PK);I.r=0;bx(3.0,0.815,16.3,1.66,0.03,0.56,WH);bx(3.0,0.835,16.33,0.5,0.01,0.3,[0.7,0.85,0.95]);bx(3.0,0.92,16.12,0.04,0.16,0.04,CH);bx(3.0,0.99,16.18,0.04,0.03,0.14,CH);
  bx(3.0,1.02,16.03,1.3,0.56,0.03,WH);bx(3.0,1.02,16.05,1.18,0.44,0.01,[0.55,0.72,0.8],true);for(const dx of [-0.6,0.6])bx(3.0+dx,0.6,16.56,0.3,0.02,0.01,CH);
  I.r=0.3;I.box(TRS(1.47,0.28,18.5,0,0.84,0.56,2.8),WH);I.r=0;bx(1.47,0.565,18.5,0.6,0.01,2.5,[0.42,0.8,0.9]);bx(1.47,0.66,17.2,0.05,0.2,0.05,CH);bx(1.47,0.75,17.3,0.05,0.04,0.22,CH);
  bx(1.5,0.6,19.2,0.12,0.08,0.14,[1,0.85,0.2]);bx(1.5,0.67,19.26,0.07,0.07,0.07,[1,0.85,0.2]);bx(1.5,0.66,19.32,0.04,0.02,0.05,[1,0.5,0.1]);
  bx(2.6,0.012,18.4,0.6,0.02,1.0,PK);bx(4.6,0.8,16.04,0.8,0.03,0.03,CH);bx(4.6,0.62,16.06,0.55,0.36,0.03,TL);
  I.r=0.6;I.tp=0.2;I.box(TRS(5.45,0.25,19.4,0,0.42,0.5,0.42),[0.9,0.8,0.6]);I.tp=0;I.r=0;
  /* ---- living room: neon along the walls, the arc lamp, lounge chairs, a dance-floor rug, the phone on its side table ---- */
  for(const cx of [10.5,19.5])bx(cx,1.11,11.035,2.9,0.03,0.03,[1,0.32,0.72],true);bx(8,1.11,16.035,1.9,0.03,0.03,[0.2,0.9,0.95],true);
  at(9,9,(B,I,bx)=>{
  I.r=1;I.box(TRS(1.6,0.03,3.2,0,0.34,0.06,0.34),[0.85,0.86,0.9]);I.r=0;bx(1.6,0.8,3.2,0.03,1.6,0.03,[0.88,0.9,0.95]);B.box(A.mul(A.T(2.1,1.62,3.55),A.mul(A.RY(-0.95),A.mul(A.RZ(Math.PI/2+0.3),A.S(0.025,1.2,0.025)))),[0.88,0.9,0.95]);
  I.r=0.9;I.tp=0.5;I.box(TRS(2.6,1.48,3.9,0,0.34,0.22,0.34),[1,0.96,0.88]);I.tp=0;I.r=0;bx(2.6,1.37,3.9,0.2,0.01,0.2,[1,0.9,0.6],true);
  });
  at(-4.6,8.8,(B,I,bx)=>{
  for(const [cx,a] of [[13.2,0.5],[15.6,-0.5]]){const cz=9.2;I.r=0.6;I.box(TRS(cx,0.22,cz,a,0.7,0.24,0.7),[0.98,0.97,0.96]);I.box(TRS(cx-Math.sin(a)*0.3,0.45,cz-Math.cos(a)*0.3,a,0.7,0.5,0.16),[0.98,0.97,0.96]);I.r=0;bx(cx,0.36,cz,0.5,0.02,0.4,[0.3,0.8,0.8],false,a);}
  I.r=1;I.box(TRS(14.4,0.2,9.6,0,0.5,0.4,0.5),[1,0.72,0.82]);I.r=0;bx(14.4,0.41,9.6,0.56,0.02,0.56,[0.85,0.95,1]);
  });
  [[1.2,TL],[1.0,PK],[0.55,[0.98,0.95,0.9]]].forEach(([rr,c],k)=>{for(let i=0;i<12;i++)bx(14.5,0.008+k*0.01,17.5,rr*1.8,0.004,rr*1.8,c,false,i*Math.PI/24);});
  I.r=1;I.box(TRS(11.5,0.25,13.5,0,0.4,0.5,0.4),TL);I.r=0;bx(11.5,0.51,13.5,0.46,0.02,0.46,[0.85,0.95,1]);
  homePalm(B,I,7.5,19.4,1,WH);homePalm(B,I,20.45,19.4,1.05,PK);homePalm(B,I,9.45,14.4,0.8,WH);
  /* ---- the third-floor corridor outside your front door: a runner, sconces, your number, the elevator's lit arrows ---- */
  bx(14.5,0.012,22,12.6,0.02,1.15,[0.17,0.62,0.66]);bx(14.5,0.014,22,12.2,0.02,0.85,[0.97,0.86,0.9]);for(const sx of [10.5,18.5]){bx(sx,0.82,21.04,0.16,0.22,0.06,[1,0.85,0.6],true);bx(sx,0.7,21.03,0.06,0.06,0.06,GOLD);}
  bx(15.25,0.82,21.03,0.22,0.14,0.02,GOLD);bx(15.25,0.82,21.045,0.16,0.08,0.01,[0.12,0.1,0.12]);homePalm(B,I,20.5,22.6,0.85,PK);
  for(const ez of [21.6,22.4])bx(8.03,1.0,ez,0.02,0.07,0.12,[1,0.75,0.35],true);bx(8.03,0.62,22,0.02,0.14,0.08,GOLD);
  /* ---- kitchen: a banquette under the window, herbs on the sill, a lamp over the table ---- */
  I.r=0.3;I.box(TRS(23.5,0.2,11.32,0,2.7,0.4,0.52),WH);I.r=0;bx(23.5,0.42,11.32,2.6,0.05,0.46,TL);for(let i=0;i<3;i++)bx(22.7+i*0.8,0.56,11.12,0.5,0.26,0.1,i%2?PK:[1,0.85,0.4],false,0);
  for(const [hx,hc] of [[22.5,[0.2,0.6,0.25]],[23.5,[0.3,0.7,0.3]],[24.5,[0.25,0.55,0.2]]]){bx(hx,0.5,10.7,0.16,0.1,0.16,[0.85,0.5,0.35]);bx(hx,0.62,10.7,0.2,0.14,0.2,hc);}
  bx(24.5,2.25,13.5,0.015,0.9,0.015,[0.2,0.2,0.22]);I.r=1;I.tp=-0.5;I.box(TRS(24.5,1.7,13.5,0,0.5,0.24,0.5),PK);I.tp=0;I.r=0;bx(24.5,1.59,13.5,0.26,0.01,0.26,[1,0.92,0.7],true);
  bx(25.3,0.012,12.45,2.4,0.02,0.7,[0.3,0.75,0.78]);I.r=0.8;I.box(TRS(22.45,0.25,14.5,0,0.34,0.5,0.34),CH);I.r=0;
  for(let i=0;i<5;i++)bx(25.5+i*0.5,1.02,11.1,0.36,0.28,0.2,i%2?WH:[1,0.8,0.88]);bx(26.5,0.86,11.08,2.6,0.03,0.24,WH);
  /* ---- den: an armchair, a reading lamp and a rug; the desk, shelf, pegboard and gun locker go on these walls ---- */
  bx(25.4,0.012,18.3,2.6,0.02,1.5,[0.16,0.5,0.52]);bx(25.4,0.034,18.3,2.2,0.02,1.1,[0.3,0.66,0.68]);
  {const cx=23.3,cz=18.7,a=0.6;I.r=0.6;I.box(TRS(cx,0.22,cz,a,0.75,0.26,0.75),PK);I.box(TRS(cx-Math.sin(a)*0.32,0.47,cz-Math.cos(a)*0.32,a,0.75,0.52,0.16),PK);I.r=0;bx(cx,0.37,cz,0.52,0.03,0.46,WH,false,a);}
  I.r=1;I.box(TRS(22.5,0.03,19.3,0,0.3,0.06,0.3),CH);I.r=0;bx(22.5,0.75,19.3,0.03,1.5,0.03,CH);I.r=0.9;I.tp=0.5;I.box(TRS(22.5,1.55,19.3,0,0.36,0.26,0.36),[1,0.9,0.7],true);I.tp=0;I.r=0;
  for(const [qx,qz,qs] of [[27.8,19.3,0.5],[27.3,19.45,0.36]]){bx(qx,qs/2,qz,qs,qs,qs,[0.72,0.56,0.36]);bx(qx,qs+0.005,qz,qs*0.3,0.01,qs,[0.85,0.75,0.55]);}
  /* ---- the inside doors: white, a teal panel, a gold knob (world coordinates, they swing when you walk into them) ---- */
  for(const d of g.doors){const a=d.base+d.th,e=doorEnd(d),m0=A.mul(A.T((d.hx+e[0])/2,0,(d.hz+e[1])/2),A.RY(-a));B0.box(A.mul(m0,TRS(0,0.56,0,0,0.98,1.1,0.06)),WH);B0.box(A.mul(m0,TRS(0,0.6,0,0,0.66,0.78,0.085)),TL);
   B0.box(TRS(d.hx+Math.cos(a)*0.84,0.56,d.hz+Math.sin(a)*0.84,-a,0.05,0.05,0.16),GOLD);}
 }
 else{
  const MB=[0.96,0.94,0.9],BK=[0.06,0.05,0.07],VR=[0.55,0.04,0.12],CH=[0.8,0.82,0.86];
  /* ---- fifty floors down: the moon on the bay, street lights, two lower roofs with red beacons ---- */
  bx(16,0.03,0.5,2.6,0.012,0.6,[0.9,0.88,0.75],true);for(let i=0;i<5;i++)bx(16+Math.sin(T*0.5+i*1.9)*1.3,0.034,0.15+i*0.17,0.5+i*0.12,0.01,0.05,[1,1,1],true);
  for(let i=0;i<22;i++)bx(1.2+((i*53)%296)/10,0.034,1.15+((i*29)%19)/10,0.3+(i%3)*0.35,0.008,0.035,[[1,0.8,0.4],[1,0.3,0.6],[0.3,0.9,0.95]][i%3],true);
  for(const [rx,rz,rw,rd] of [[6,2.1,4.4,1.3],[23.5,1.9,5.6,1.5]]){bx(rx,0.04,rz,rw,0.05,rd,[0.09,0.1,0.15]);bx(rx,0.07,rz,rw-0.3,0.012,rd-0.3,[0.15,0.16,0.23]);
   for(let i=0;i<4;i++)bx(rx-rw/2+0.6+i*(rw-1.2)/3,0.11,rz+rd/2-0.4,0.32,0.09,0.32,[0.24,0.24,0.3]);
   bx(rx+rw/2-0.25,0.28,rz-rd/2+0.25,0.03,0.46,0.03,[0.3,0.3,0.34]);bx(rx+rw/2-0.25,0.54,rz-rd/2+0.25,0.07,0.07,0.07,Math.sin(T*3+rx)>0?[1.5,0.1,0.1]:[0.3,0.03,0.03],true);}
  /* ---- roof terrace: glass rail with a gold bar (the glass is drawn with the panes), palms, torches, two loungers, a telescope ---- */
  bx(16,0.52,3.5,30,0.04,0.07,GOLD);for(let x=1;x<=31;x+=3)bx(x,0.3,3.5,0.05,0.44,0.05,GOLD);
  homePalm(B,I,8.6,4.5,1.1,GOLD);homePalm(B,I,22.2,4.5,1.1,GOLD);homePalm(B,I,30.3,4.5,1.1,GOLD);drawTorch(B,I,18.6,4.4);drawTorch(B,I,9.4,6.6);
  for(const lx of [15.5,16.6]){I.r=0.3;I.box(TRS(lx,0.13,4.6,0,0.52,0.1,1.25),MB);I.r=0;bx(lx,0.2,4.7,0.46,0.05,1.0,VR);bx(lx,0.27,4.15,0.46,0.12,0.3,VR);for(const [ex,ez] of [[-0.2,-0.5],[0.2,-0.5],[-0.2,0.5],[0.2,0.5]])bx(lx+ex,0.04,4.6+ez,0.04,0.08,0.04,GOLD);}
  bx(17.3,0.15,4.4,0.3,0.3,0.3,GOLD);bx(17.3,0.4,4.4,0.07,0.2,0.07,[0.15,0.35,0.18]);bx(17.3,0.51,4.4,0.04,0.04,0.04,GOLD);
  for(const [ex,ez] of [[-0.2,0.15],[0.2,0.15],[0,-0.22]])B.box(A.mul(A.T(20.5,0.3,4.5),A.mul(A.T(ex,0,ez),A.S(0.035,0.6,0.035))),GOLD);B.box(A.mul(A.T(20.5,0.68,4.5),A.mul(A.RX(0.4),A.S(0.1,0.1,0.7))),GOLD);bx(20.5,0.6,4.5,0.14,0.06,0.14,BK);
  /* the infinity pool: it runs right up to the rail, lit from below */
  bx(12,0.035,5,4.0,0.07,2.0,[0.05,0.2,0.3]);bx(12,0.075,4.95,3.8,0.012,1.86,[0.06,0.3,0.46],true);bx(12,0.06,6.0,4.2,0.12,0.12,GOLD);for(const lx of [9.95,14.05])bx(lx,0.06,5,0.12,0.12,2.1,GOLD);
  for(let i=0;i<4;i++)bx(12+Math.sin(T*0.6+i*2)*1.4,0.085,4.95+Math.cos(T*0.8+i)*0.6,0.42,0.008,0.3,[0.16,0.44,0.6],true);
  for(const lx of [13.2,13.55]){bx(lx,0.24,6.0,0.03,0.4,0.03,CH);bx(lx,0.44,6.08,0.03,0.03,0.2,CH);}
  /* the jacuzzi: rounded black marble with a gold band, lit from below, always bubbling (you and the girls can get in) */
  {const jx=7.2,jz=5.8;I.r=1;I.box(TRS(jx,0.006,jz,0,2.4,0.012,2.4),[0.08,0.28,0.4],true);I.box(TRS(jx,0.25,jz,0,2.1,0.5,2.1),MB);I.box(TRS(jx,0.42,jz,0,2.14,0.05,2.14),GOLD);I.box(TRS(jx,0.505,jz,0,1.8,0.012,1.8),[0.07,0.34,0.52],true);I.r=0;
   for(let i=0;i<9;i++){const a=T*0.9+i*2.4,rr=0.2+((i*37)%7)/10;bx(jx+Math.sin(a)*rr,0.515,jz+Math.cos(a*1.1)*rr,0.1,0.01,0.1,[0.5,0.66,0.74],true);}
   bx(jx+1.05,0.12,jz+0.75,0.4,0.24,0.5,MB,false,-0.6);bx(jx+1.05,0.245,jz+0.75,0.42,0.01,0.52,GOLD,false,-0.6);
   if(Math.random()<0.2)g.parts.push({t:'c',x:jx+1+rnd(-0.7,0.7),y:0.62,z:jz+1+rnd(-0.7,0.7),vx:rnd(-0.1,0.1),vy:rnd(0.3,0.6),vz:0,s:0.05,c:[0.85,0.95,1],life:0.9});}
  /* upgrade: the sky lounge, white daybeds around a gas fire */
  if(f.sky)hiWith(()=>hiSky(B0,T));
  /* upgrade: the helipad and the chopper, rotor idling */
  if(f.heli){const hx=26,hz=5;for(let i=0;i<28;i++){const a=i*TAU/28;bx(hx+Math.cos(a)*1.75,0.012,5.75+Math.sin(a)*1.75,0.16,0.012,0.16,[1.2,0.9,0.2],true);}
   for(const lx of [-0.4,0.4])bx(hx+lx,0.012,6.9,0.12,0.012,0.7,MB);bx(hx,0.012,6.9,0.8,0.012,0.12,MB);
   if(inView(27.2,0.8,6,2.6))drawHeli(B0,27.15,6,0,T*0.08,0.7);}
  /* ---- windows on the terrace wall: gold frames, black sills, sliding glass doors in the middle, red velvet drapes in the bedroom ---- */
  for(const [x0,x1] of [[3,6],[10,13],[19,22],[23,26]]){const cx=(x0+x1)/2,w=x1-x0;bx(cx,0.435,8.5,w,0.03,1.08,BK);bx(cx,1.145,8.5,w,0.05,0.14,GOLD);for(let x=x0;x<=x1;x++)bx(x,0.79,8.5,0.06,0.7,0.12,GOLD);}
  {const sl=(g.slideT||0)*0.94;bx(16,1.145,8.5,2,0.05,0.2,GOLD);bx(16,0.008,8.5,2,0.014,1.0,BK);
   for(const sd of [-1,1]){const lx=16+sd*(0.5+sl),lz=8.5+sd*0.06;for(const ex of [-0.47,0.47])bx(lx+ex,0.575,lz,0.04,1.13,0.05,GOLD);bx(lx,0.03,lz,0.98,0.04,0.05,GOLD);bx(lx-sd*0.4,0.6,lz+0.04,0.03,0.24,0.03,CH);}}
  for(const cx of [3.2,5.8])for(let i=0;i<3;i++)bx(cx+(i-1)*0.12,0.78,9.05+(i%2)*0.02,0.11,0.74,0.04,i%2?[0.7,0.08,0.18]:VR);bx(4.5,1.13,9.06,3.0,0.03,0.03,GOLD);
  /* ---- master bedroom: where you sleep before the next job ---- */
  if(bedN()>1)drawBigBed(bx,2,bedN(),GOLD,VR,MB);else drawBedAt(bx,2.3,10.5,GOLD,VR,MB,1.2);bx(1.08,0.72,10.5,0.1,1.0,1.5,VR);for(let i=0;i<3;i++)for(let j=0;j<2;j++)bx(1.14,0.6+j*0.36,10.0+i*0.5,0.02,0.04,0.04,GOLD);bx(1.08,1.24,10.5,0.12,0.05,1.56,GOLD);
  bx(3.85,0.18,10.5,0.4,0.3,1.0,VR);for(const ez of [-0.42,0.42])bx(3.85,0.03,10.5+ez,0.42,0.06,0.08,GOLD);
  for(const nz of [9.45,11.55]){bx(1.35,0.22,nz,0.42,0.44,0.42,BK);bx(1.35,0.45,nz,0.46,0.02,0.46,GOLD);bx(1.35,0.56,nz,0.04,0.2,0.04,GOLD);I.r=0.8;I.tp=-0.4;I.box(TRS(1.35,0.74,nz,0,0.22,0.18,0.22),[1,0.85,0.55],true);I.tp=0;I.r=0;}
  I.r=0.2;I.box(TRS(1.32,0.36,12.55,0,0.5,0.72,0.9),BK);I.r=0;bx(1.32,0.73,12.55,0.54,0.03,0.94,GOLD);bx(1.05,1.0,12.55,0.03,0.5,0.7,GOLD);bx(1.07,1.0,12.55,0.01,0.42,0.62,[0.6,0.78,0.9]);bx(1.3,0.8,12.35,0.08,0.12,0.08,[1,0.6,0.75]);bx(1.3,0.78,12.7,0.14,0.07,0.1,GOLD);
  bx(4.9,0.012,11.6,2.2,0.02,1.5,[0.66,0.62,0.56]);homePalm(B,I,6.5,9.5,0.95,GOLD);
  /* ---- bathroom: black marble, a white double vanity, a tub big enough for two, gold everything ---- */
  I.r=0.2;I.box(TRS(2,0.4,15.32,0,1.9,0.8,0.56),MB);I.r=0;bx(2,0.815,15.32,1.96,0.04,0.62,BK,false,0,TUV[43]);for(const lx of [1.5,2.5]){I.r=1;I.box(TRS(lx,0.84,15.36,0,0.36,0.03,0.28),GOLD);I.r=0;bx(lx,0.9,15.14,0.03,0.12,0.03,GOLD);bx(lx,0.95,15.2,0.03,0.03,0.14,GOLD);}
  bx(2,1.0,15.03,1.9,0.36,0.03,GOLD);bx(2,1.0,15.05,1.76,0.26,0.01,[0.6,0.78,0.9]);for(const lx of [1.0,3.0])bx(lx,1.0,15.08,0.05,0.4,0.05,[1.2,1.05,0.8],true);
  I.r=0.2;I.box(TRS(1.5,0.21,16.5,0,0.44,0.42,0.4),MB);I.r=0;bx(1.16,0.5,16.5,0.2,0.34,0.46,MB);bx(1.5,0.43,16.5,0.46,0.03,0.42,GOLD);bx(1.16,0.69,16.5,0.06,0.03,0.1,GOLD);
  I.r=0.5;I.box(TRS(2,0.22,17.9,0,1.9,0.44,1.5),MB);I.r=0;bx(2,0.445,17.9,1.6,0.012,1.2,[0.3,0.78,0.95],true);for(const sz of [-0.76,0.76])bx(2,0.45,17.9+sz,1.94,0.03,0.05,GOLD);for(const sx of [-0.96,0.96])bx(2+sx,0.45,17.9,0.05,0.03,1.5,GOLD);
  bx(1.2,0.56,17.9,0.05,0.24,0.05,GOLD);bx(1.3,0.67,17.9,0.2,0.04,0.05,GOLD);for(let i=0;i<5;i++)bx(1.5+((i*37)%10)/10,0.455+((T*0.4+i*0.21)%1)*0.03,17.5+((i*53)%8)/10,0.07,0.01,0.07,[1,1,1],true);
  bx(3.6,0.006,17.3,1.0,0.012,0.7,MB);for(let i=0;i<3;i++)bx(5.93,0.5+i*0.24,18,0.04,0.03,0.8,GOLD);bx(5.88,0.6,18,0.04,0.34,0.6,MB);homePalm(B,I,4.7,18.7,0.8,GOLD);
  /* ---- great room: the red and gold rug, the grand piano, a gold statue, paintings in heavy frames, two crystal chandeliers ---- */
  bx(15.5,0.03,11.5,5.4,0.04,3.9,[1,1,1],false,0,TUV[19]);bx(15.5,0.006,11.5,5.6,0.012,4.1,GOLD);
  bx(9.03,0.68,10.4,0.05,0.7,1.4,GOLD);bx(9.06,0.68,10.4,0.01,0.54,1.2,[1,1,1],false,0,TUV[24]);bx(21.97,0.68,12.9,0.05,0.7,1.2,GOLD);bx(21.94,0.68,12.9,0.01,0.54,1.02,[1,1,1],false,0,TUV[29]);
  bx(21.97,0.68,15.8,0.05,0.7,1.3,GOLD);bx(21.94,0.68,15.8,0.01,0.54,1.1,[1,1,1],false,0,TUV[22]);
  bx(30.97,0.68,12.2,0.05,0.7,1.4,GOLD);bx(30.94,0.68,12.2,0.01,0.54,1.2,[1,1,1],false,0,TUV[22]);
  {const px=10.25,pz=10.4;I.r=0.35;I.box(TRS(px,0.78,pz,0,1.5,0.3,1.1),[0.04,0.035,0.04]);I.r=1;I.box(TRS(px+0.45,0.78,pz+0.45,0,0.75,0.3,0.75),[0.04,0.035,0.04]);I.r=0;
   B.box(A.mul(A.T(px,0.95,pz-0.55),A.mul(A.RX(-0.85),A.mul(A.T(0,0,0.55),A.S(1.46,0.03,1.1)))),[0.06,0.05,0.06]);B.box(TRS(px+0.4,1.15,pz,0,0.02,0.4,0.02),GOLD);
   bx(px,0.82,pz-0.62,1.3,0.06,0.2,[0.97,0.96,0.92]);for(let i=0;i<18;i++)if(i%7!==2&&i%7!==6)bx(px-0.6+i*0.07,0.86,pz-0.58,0.035,0.04,0.12,[0.05,0.05,0.06]);
   for(const [lx,lz] of [[-0.6,-0.4],[0.6,-0.4],[0.4,0.7]]){bx(px+lx,0.33,pz+lz,0.1,0.64,0.1,[0.05,0.04,0.05]);bx(px+lx,0.04,pz+lz,0.13,0.06,0.13,GOLD);}
   I.r=0.4;I.box(TRS(px,0.42,pz-1.15,0,0.8,0.12,0.36),[0.05,0.04,0.05]);I.r=0;for(const lx of [-0.32,0.32])bx(px+lx,0.18,pz-1.15,0.06,0.36,0.06,GOLD);
   I.r=0.6;I.tp=0.2;I.box(TRS(px+0.55,1.02,pz+0.3,0,0.12,0.16,0.12),[0.9,0.95,1]);I.tp=0;I.r=0;bx(px+0.55,1.13,pz+0.3,0.18,0.08,0.18,[0.9,0.15,0.2]);}
  {const sx=20.5,sz=12.5;bx(sx,0.3,sz,0.62,0.6,0.62,BK,false,0,TUV[43]);bx(sx,0.62,sz,0.68,0.04,0.68,GOLD);bx(sx,0.75,sz,0.08,0.22,0.08,GOLD);I.r=1;I.box(TRS(sx,1.02,sz,0,0.36,0.36,0.36),GOLD);I.r=0;
   for(const k of [0,1])B.box(A.mul(A.T(sx,1.02,sz),A.mul(A.RY(T*0.4+k*1.57),A.mul(A.RX(0.45),A.S(0.62,0.03,0.06)))),[1,0.85,0.4],true);bx(sx,1.3,sz,0.05,0.2,0.05,GOLD);}
  drawChandelier(B,I,15.5,11.5,2.3,T);drawChandelier(B,I,15,17.2,2.3,T);drawTorch(B,I,13.4,9.4);drawTorch(B,I,21.5,9.5);
  /* ---- lounge: the bar on the back wall (backlit bottles, black lacquer, gold rail, velvet stools) and marble columns framing the front door ---- */
  {const cx=11.5,N=15;bx(cx,0.7,N+0.06,4.8,0.86,0.1,[0.1,0.07,0.06]);bx(cx,0.75,N+0.12,4.5,0.6,0.01,[1,0.62,0.22],true);for(const y of [0.58,0.86])bx(cx,y,N+0.18,4.5,0.025,0.14,[0.85,0.9,0.95]);
   for(let r=0;r<2;r++)for(let i=0;i<18;i++){const c=[[0.25,0.6,0.25],[0.75,0.4,0.1],[0.9,0.85,0.7],[0.5,0.1,0.15],[0.2,0.3,0.6],[0.85,0.6,0.15]][(i*5+r*3)%6];bx(cx-2.05+i*0.24,0.67+r*0.28,N+0.17,0.07,0.17+((i+r)%3)*0.03,0.07,c,true);}
   I.r=0.3;I.box(TRS(cx,0.45,N+0.68,0,4.7,0.9,0.5),[0.07,0.05,0.05]);I.r=0;bx(cx,0.91,N+0.68,4.8,0.04,0.58,[0.94,0.92,0.88],false,0,TUV[63]);bx(cx,0.12,N+0.96,4.6,0.03,0.03,GOLD);bx(cx,0.5,N+0.94,4.7,0.04,0.01,GOLD);
   for(let i=0;i<4;i++){const sx=cx-1.7+i*1.15;bx(sx,0.3,N+1.3,0.04,0.6,0.04,GOLD);I.r=1;I.box(TRS(sx,0.03,N+1.3,0,0.3,0.04,0.3),GOLD);I.box(TRS(sx,0.64,N+1.3,0,0.34,0.1,0.34),VR);I.r=0;}
   I.r=0.7;I.tp=-0.3;I.box(TRS(cx-0.9,1.02,N+0.62,0,0.2,0.2,0.2),[0.85,0.87,0.9]);I.tp=0;I.r=0;for(const [bx0,cc] of [[cx-0.93,[0.15,0.3,0.15]],[cx-0.85,[0.2,0.35,0.18]]])bx(bx0,1.16,N+0.62,0.05,0.24,0.05,cc);bx(cx-0.93,1.29,N+0.62,0.05,0.04,0.05,GOLD);
   for(let i=0;i<4;i++){const gx=cx+0.9+(i%2)*0.14,gz=N+0.58+(i>>1)*0.12;bx(gx,0.95,gz,0.02,0.05,0.02,[0.9,0.95,1]);bx(gx,1.02,gz,0.06,0.08,0.06,[0.98,0.9,0.6]);}}
  for(const cx of [13.5,16.5]){const cz=19.5;bx(cx,0.06,cz,0.62,0.12,0.62,GOLD);I.r=1;I.box(TRS(cx,0.6,cz,0,0.42,1.0,0.42),MB);I.r=0;for(let i=0;i<8;i++){const a=i*TAU/8;bx(cx+Math.sin(a)*0.205,0.6,cz+Math.cos(a)*0.205,0.03,0.96,0.03,[0.84,0.82,0.78],false,a);}
   bx(cx,1.1,cz,0.56,0.08,0.56,GOLD);bx(cx,1.17,cz,0.66,0.06,0.66,MB);I.r=1;I.tp=-0.3;I.box(TRS(cx,1.34,cz,0,0.28,0.26,0.28),GOLD);I.tp=0;I.r=0;}
  homePalm(B,I,7.6,19.3,0.95,GOLD);homePalm(B,I,21.3,19.3,0.95,GOLD);drawTorch(B,I,7.5,15.5);drawTorch(B,I,21.4,18.2);
  /* ---- the entrance hall: a velvet runner from the private elevator, a console with orchids and a mirror, gold numbers by the doors ---- */
  bx(15.6,0.012,22,8.6,0.02,1.2,VR);bx(15.6,0.014,22,8.3,0.02,0.95,[0.07,0.05,0.07]);for(const ez of [21.45,22.55])bx(15.6,0.016,ez,8.3,0.02,0.04,GOLD);
  {const cx=18.4,cz=21.25;bx(cx,0.42,cz,1.5,0.06,0.4,BK,false,0,TUV[43]);bx(cx,0.39,cz,1.54,0.02,0.44,GOLD);for(const lx of [-0.65,0.65])bx(cx+lx,0.2,cz,0.05,0.4,0.05,GOLD);
   bx(cx,0.8,21.03,1.0,0.6,0.02,[0.75,0.8,0.86]);bx(cx,0.8,21.025,1.08,0.68,0.01,GOLD);I.r=0.8;I.box(TRS(cx-0.4,0.55,cz,0,0.12,0.2,0.12),[0.95,0.95,0.97]);I.r=0;for(let i=0;i<3;i++)bx(cx-0.4+(i-1)*0.06,0.7+i*0.03,cz,0.07,0.04,0.07,[0.95,0.55,0.8]);}
  homePalm(B,I,12.3,22.6,0.85,GOLD);homePalm(B,I,19.6,22.6,0.9,GOLD);bx(11.03,0.95,21.6,0.02,0.16,0.3,GOLD);bx(11.035,0.95,21.6,0.01,0.1,0.22,[0.1,0.08,0.1]);
  I.r=0.4;I.box(TRS(7.45,0.2,17.9,0,0.6,0.34,1.5),VR);I.box(TRS(7.18,0.44,17.9,0,0.14,0.34,1.5),VR);I.r=0;for(const ez of [-0.45,0.45])bx(7.5,0.42,17.9+ez,0.1,0.2,0.36,GOLD);
  /* ---- kitchen: a wine wall, a bar cart, three gold lamps over where the table goes ---- */
  bx(30.05,0.62,9.22,1.7,1.24,0.4,BK);bx(30.05,0.62,9.43,1.56,1.1,0.01,[0.9,0.5,0.2],true);for(let r=0;r<4;r++)for(let i=0;i<7;i++)bx(29.4+i*0.215,0.22+r*0.27,9.45,0.09,0.09,0.04,[[0.3,0.08,0.1],[0.12,0.25,0.14],[0.5,0.38,0.12]][(i+r)%3]);bx(30.05,1.25,9.22,1.76,0.03,0.44,GOLD);
  for(const lx of [25.5,26.5,27.5]){bx(lx,1.9,11.5,0.015,0.7,0.015,GOLD);I.r=0.9;I.tp=-0.5;I.box(TRS(lx,1.5,11.5,0,0.26,0.2,0.26),GOLD);I.tp=0;I.r=0;bx(lx,1.4,11.5,0.14,0.02,0.14,[1.2,1,0.6],true);}
  homePalm(B,I,23.5,13.3,0.8,GOLD);bx(30.4,0.3,13.2,0.5,0.03,0.8,GOLD);bx(30.4,0.56,13.2,0.5,0.03,0.8,GOLD);for(const [ex,ez] of [[-0.22,-0.36],[0.22,-0.36],[-0.22,0.36],[0.22,0.36]])bx(30.4+ex,0.3,13.2+ez,0.03,0.6,0.03,GOLD);
  for(let i=0;i<3;i++)bx(30.4,0.67,12.95+i*0.24,0.07,0.2,0.07,[[0.15,0.3,0.15],[0.75,0.4,0.1],[0.9,0.85,0.7]][i]);
  /* ---- office: a rug under the boss desk, two velvet chairs for whoever is begging, a globe, a marlin on the wall ---- */
  bx(26.5,0.012,17.0,3.6,0.02,2.6,[1,1,1],false,0,TUV[19]);
  for(const lx of [25.8,27.2]){I.r=0.5;I.box(TRS(lx,0.2,18.3,0,0.5,0.36,0.5),VR);I.box(TRS(lx,0.48,18.52,0,0.5,0.4,0.1),VR);I.r=0;for(const [ex,ez] of [[-0.2,-0.2],[0.2,-0.2],[-0.2,0.2],[0.2,0.2]])bx(lx+ex,0.03,18.3+ez,0.04,0.06,0.04,GOLD);}
  bx(23.5,0.22,18.6,0.06,0.44,0.06,GOLD);I.r=1;I.box(TRS(23.5,0.62,18.6,0,0.44,0.44,0.44),[0.2,0.42,0.7]);I.r=0;bx(23.5,0.62,18.6,0.5,0.03,0.5,GOLD);bx(23.5,0.03,18.6,0.36,0.06,0.36,GOLD);
  bx(30.96,0.8,18.4,0.03,0.3,1.3,[0.3,0.15,0.08]);bx(30.92,0.82,18.4,0.03,0.16,1.0,[0.25,0.45,0.7]);bx(30.92,0.9,18.0,0.03,0.2,0.05,[0.25,0.45,0.7]);bx(30.92,0.82,19.0,0.03,0.04,0.3,[0.75,0.78,0.82]);
  drawTorch(B,I,23.4,15.5);drawTorch(B,I,30.5,15.5);
  /* ---- the inside doors: black lacquer, a gold panel line and knob (world coordinates, they swing when you walk into them) ---- */
  for(const d of g.doors){const a=d.base+d.th,e=doorEnd(d),m0=A.mul(A.T((d.hx+e[0])/2,0,(d.hz+e[1])/2),A.RY(-a));B0.box(A.mul(m0,TRS(0,0.56,0,0,0.98,1.1,0.06)),[0.09,0.07,0.08]);B0.box(A.mul(m0,TRS(0,0.6,0,0,0.7,0.82,0.075)),GOLD);B0.box(A.mul(m0,TRS(0,0.6,0,0,0.62,0.74,0.09)),[0.12,0.09,0.1]);
   B0.box(TRS(d.hx+Math.cos(a)*0.84,0.56,d.hz+Math.sin(a)*0.84,-a,0.05,0.05,0.16),GOLD);}
 }}
function drawHome(B,g){const f=homeFurn(),S=g.slots,T=g.T,id=rideId(),bx=(x,y,z,sx,sy,sz,c,em,ry)=>B.box(TRS(x,y,z,ry||0,sx,sy,sz),c,!!em);if(!S)return;
 const guns=(()=>{const k=kit(),t=[...k.guns.filter(Boolean).map(x=>x.type),k.melee,...myProg().locker.items.map(i=>i.type)];return [...new Set(t.filter(Boolean))].slice(0,6);})();
 if(g.home===0){const a=S.a,b=S.b,c=S.c,d=S.d,o=S.o;
  if(bedN()>1)drawBigBed(bx,0,bedN(),[0.3,0.3,0.33],[0.96,0.6,0.16],[0.86,0.8,0.62]);else{const cx=a.x+0.55,cz=a.z+0.05;for(const [lx,lz] of [[-0.9,-0.42],[0.9,-0.42],[-0.9,0.42],[0.9,0.42]])bx(cx+lx,0.17,cz+lz,0.05,0.34,0.05,[0.25,0.25,0.28]);bx(cx,0.36,cz,1.95,0.06,1.0,[0.3,0.3,0.33]);
   bx(cx,0.47,cz,1.9,0.16,0.96,[0.96,0.6,0.16]);for(let i=0;i<7;i++)bx(cx-0.8+i*0.27,0.555,cz+(i%2?0.1:-0.1),0.05,0.01,0.7,[0.08,0.06,0.05]);bx(cx-0.72,0.6,cz,0.32,0.1,0.7,[0.86,0.8,0.62]);bx(cx-0.7,0.656,cz+0.12,0.16,0.005,0.2,[0.7,0.6,0.38]);
   bx(cx+0.25,0.557,cz-0.1,0.42,0.006,0.3,[0.55,0.32,0.1]);bx(cx+0.55,0.558,cz+0.25,0.06,0.006,0.06,[0.1,0.06,0.03]);bx(cx-0.1,0.4,cz+0.49,1.5,0.18,0.02,[0.86,0.5,0.12]);for(const lx of [-0.97,0.97])bx(cx+lx,0.55,cz,0.04,0.45,1.0,[0.42,0.26,0.18]);}
  for(let i=0;i<4;i++)bx(a.x+0.2+i*0.35,0.06,a.z+1.15+(i%2)*0.2,0.18,0.12,0.16,[0.95,0.95,0.92],false,i);
  if(f.tv)hiWith(()=>hiTV(B,b.x+0.2,b.z,T));
  else bx(b.x+0.2,0.09,b.z,0.45,0.18,0.35,[0.55,0.42,0.28]);
  if(f.duffel)hiWith(()=>hiDuffel(B,c.x-0.2,c.z,T));
  if(f.fan){hiWith(()=>hiFan(B,d.x-0.2,d.z+0.1,T));if(Math.random()<0.06)g.parts.push({t:'c',x:d.x-0.2,y:0.05,z:d.z+0.4,vx:rnd(-0.6,0.2),vy:0,vz:rnd(0.6,1.4),s:0.07,c:[0.35,0.8,0.4],life:1.4});}
  if(f.kpool)hiWith(()=>hiKiddiePool(B,5.05,5.6,T));
  if(f.bbq){const x=16.55,z=5.5;hiWith(()=>hiBBQ(B,x,z,T));if(Math.random()<0.2)g.parts.push({t:'c',x:x+rnd(-0.15,0.15),y:0.85,z:z+rnd(-0.15,0.15),vx:rnd(-0.1,0.2),vy:rnd(0.5,0.9),vz:rnd(-0.3,-0.1),s:0.06,c:[0.45,0.43,0.42],life:1.1});}
  bx(o.x,0.2,o.z,0.4,0.4,0.4,[0.15,0.35,0.78]);bx(o.x,0.45,o.z,0.2,0.1,0.14,[0.82,0.72,0.55]);bx(o.x+0.7,0.24,o.z,0.4,0.04,0.4,[0.55,0.55,0.6]);for(const lx of [-0.15,0.15])bx(o.x+0.7+lx,0.12,o.z,0.03,0.24,0.03,[0.4,0.4,0.45]);}
 else if(g.home===1){const a=S.a,b=S.b,c=S.c,d=S.d,o=S.o;
  if(f.sofa)hiWith(()=>hiSofa(B,a.x+0.9,a.z,T,myProg().couchBlood));
  else{const cx=a.x+0.3,cz=a.z;bx(cx,0.22,cz,0.55,0.03,0.6,[0.4,0.8,0.5]);bx(cx,0.45,cz-0.28,0.55,0.45,0.03,[0.4,0.8,0.5]);for(const lx of [-0.26,0.26])bx(cx+lx,0.2,cz,0.03,0.4,0.62,[0.95,0.95,0.95]);}
  if(f.hifi)hiWith(()=>hiHifi(B,b.x,b.z,T));
  else{bx(b.x-0.3,0.12,b.z+0.2,0.55,0.24,0.18,[0.78,0.78,0.82]);for(const sx of [-0.15,0.15])bx(b.x-0.3+sx,0.12,b.z+0.295,0.14,0.14,0.01,[0.1,0.1,0.12]);}
  if(f.neon)hiWith(()=>hiNeon(B,c.x,c.z,T));
  if(f.peg){const px=d.x+0.9,pz=d.z-0.44;hiWith(()=>hiPeg(B,px,pz,T));guns.forEach((t,i)=>drawWeapon(B,A.mul(A.mul(A.T(px-0.6+(i%3)*0.6,1.55-Math.floor(i/3)*0.5,pz+0.06),A.RY(Math.PI/2)),A.S(1.4,1.4,1.4)),t));}
  bx(o.x,0.58,o.z,0.22,0.12,0.18,[0.8,0.12,0.15]);bx(o.x,0.65,o.z,0.2,0.03,0.06,[0.75,0.1,0.13]);
  if(f.tub){const x=5.5,z=9.0;hiWith(()=>hiTub(B,x,z,T));if(Math.random()<0.25)g.parts.push({t:'c',x:x+rnd(-0.8,0.8),y:0.7,z:z+rnd(-0.5,0.5),vx:rnd(-0.1,0.1),vy:rnd(0.3,0.6),vz:0,s:0.05,c:[0.85,0.95,1],life:0.9});}
  if(f.deck)hiWith(()=>hiDeck(B,T));}
 else{const a=S.a,b=S.b,c=S.c,d=S.d,k=S.k,o=S.o;
  IBhi.r=0.15;IBhi.box(TRS(k.x,0.38,k.z,0,2.0,0.74,0.9),[0.3,0.1,0.06]);IBhi.r=0;bx(k.x,0.765,k.z,2.06,0.03,0.96,[0.34,0.12,0.06]);bx(k.x,0.785,k.z,1.6,0.01,0.6,[0.12,0.3,0.18]);for(const sz of [-1,1])bx(k.x,0.765,k.z+sz*0.48,2.08,0.035,0.02,GOLD);for(const sx of [-1,1])bx(k.x+sx*1.03,0.765,k.z,0.02,0.035,0.98,GOLD);
  for(const sx of [-0.55,0,0.55])bx(k.x+sx,0.45,k.z+0.455,0.4,0.36,0.01,[0.4,0.14,0.08]);for(const sx of [-0.55,0,0.55])bx(k.x+sx,0.5,k.z+0.465,0.08,0.02,0.01,GOLD);
  bx(k.x-0.85,0.8,k.z-0.2,0.04,0.2,0.04,GOLD);IBhi.r=1;IBhi.tp=0.3;IBhi.box(TRS(k.x-0.85,0.92,k.z-0.2,0,0.26,0.08,0.12),[0.1,0.45,0.25],true);IBhi.tp=0;IBhi.r=0;
  IBhi.r=0.5;IBhi.box(TRS(k.x,0.45,k.z-0.75,0,0.7,0.2,0.6),[0.4,0.05,0.07]);IBhi.box(TRS(k.x,0.95,k.z-1.0,0,0.72,0.85,0.16),[0.4,0.05,0.07]);for(const sx of [-0.38,0.38])IBhi.box(TRS(k.x+sx,0.62,k.z-0.78,0,0.12,0.3,0.6),[0.36,0.04,0.06]);IBhi.r=0;
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)bx(k.x-0.2+i*0.2,0.75+j*0.22,k.z-0.915,0.025,0.025,0.01,GOLD);for(const [lx,lz] of [[-0.25,-0.5],[0.25,-0.5],[-0.25,-1],[0.25,-1]])bx(k.x+lx,0.17,k.z+lz,0.05,0.34,0.05,GOLD);
  if(id==='consigliere'){bx(k.x+0.6,0.95,k.z+0.1,0.32,0.36,0.03,GOLD,false,0.2);bx(k.x+0.6,0.95,k.z+0.115,0.24,0.28,0.01,[0.35,0.15,0.4],true,0.2);bx(k.x+0.6,0.97,k.z+0.12,0.08,0.1,0.01,GOLD,true,0.2);}
  else if(id==='money'){bx(k.x+0.55,0.88,k.z+0.05,0.36,0.2,0.3,[0.3,0.32,0.36]);for(let i=0;i<3;i++)bx(k.x+0.55,0.99+((T*4+i*0.33)%1)*0.12,k.z+0.05,0.2,0.006,0.1,[0.4,0.8,0.45]);if(Math.random()<0.15)g.parts.push({t:'c',x:k.x+0.55,y:1.0,z:k.z+0.2,vx:rnd(-0.3,0.3),vy:0.4,vz:rnd(0.2,0.5),s:0.04,c:[0.35,0.8,0.4],life:0.8});}
  else{bx(k.x+0.55,0.86,k.z+0.05,0.4,0.16,0.26,GOLD);bx(k.x+0.55,0.95,k.z+0.05,0.36,0.03,0.22,[0.85,0.65,0.2]);bx(k.x+0.45,0.81,k.z+0.24,0.16,0.025,0.025,[0.5,0.3,0.16]);}
  bx(k.x-0.6,0.81,k.z,0.24,0.06,0.18,GOLD);
  if(f.vault){const vx=d.x,vz=d.z-0.44,sw=Math.sin(T*0.6)*0.25;hiWith(()=>hiVault(B,vx,vz,sw,T));
   guns.forEach((t,i)=>drawWeapon(B,A.mul(A.mul(A.mul(A.T(vx,1.45,vz+0.1),A.RY(sw)),A.T(-0.65+(i%3)*0.65,0.3-Math.floor(i/3)*0.55,0.06)),A.mul(A.RY(Math.PI/2),A.S(1.4,1.4,1.4))),t));}
  if(f.pit){hiWith(()=>hiPit(B,a,T));for(let i=0;i<2;i++)if(Math.random()<0.3)g.parts.push({t:'c',x:a.x+rnd(-0.1,0.1),y:0.95,z:a.z+rnd(-0.1,0.1),vx:rnd(-0.3,0.3),vy:rnd(1,1.6),vz:rnd(-0.3,0.3),s:0.035,c:[0.6,0.85,1],life:0.5});}
  if(f.tiger)hiWith(()=>hiTigerStatue(B,b,T));
  if(f.pool)hiWith(()=>hiPool(B,c,T));
  bx(o.x,0.3,o.z,0.5,0.6,0.5,[0.08,0.08,0.09]);bx(o.x,0.64,o.z,0.24,0.08,0.18,GOLD);}}
/* McWey's guards talk about where you live, what you owe and what you just bought */
const HG_TIER=[["Boss says keep an eye on you. So. I'm keeping an eye on you.","Funny. You live forty feet from where you did the job. Nobody suspects the neighbour.","Ice machine's broken. Everything here's broken.","You hear that? That's the guy in room 7. Every night.","Twelve grand for that car. I'd have walked.","Don't get comfortable. Nobody stays at the Sunset."],
 ["Ocean view. I can see the water from the bathroom, if I lean.","Doorman knows your name now. Took him a week.","Neighbours think you're in import-export. I told them pineapples.","Smells like new paint and old money. Well — new money.","McWey asks about you now. That's new."],
 ["Moreau's old place. I keep thinking he's gonna walk in.","They cleaned the carpet three times. It's still a little pink.","Fifty floors up. Even the helicopters look up to you.","Boss sent us to guard you. Or to guard him from you. Nobody said which.","Downstairs they call you the new Shark. Not to your face."],
 ["A gate, a wall and two of us. Nobody gets onto Star Island you didn't invite.","The butler looks at me like I tracked mud in. I didn't. Mostly.","Tennis court, pool, a club in the basement. I guarded a senator once. He had less.","Tourist boats slow down out on the bay to look at the house. We wave. With the shotgun.","McWey used to have a place like this. Smaller. Don't tell him I said that."]];
const HG_DEBT=["Word is you still owe the boss. Word travels.","Every time you pay him, he smiles. Don't make him stop smiling."],HG_FREE=["We don't report on you anymore. We just stand here and look scary.","Boss says you're family now. Means we take a bullet for you. Please don't make us."];
function hguardLine(){const p=myProg(),sn=p.seen||(p.seen={}),j=p.jewel||{};
 const react=[['watch',j.watch,"Is that real gold? Don't answer. I don't wanna know."],['chain',j.chain,"Nice chain. Very Ocean Drive."],['rings',j.rings,"Rings on the pinky. Now you look like a man who means it."],['mid',p.car==='mid',"New coupe? Better than the "+carName('beater')+". Anything's better than the "+carName('beater')+"."],['sig',p.car==='sig',"A tourist just walked into a palm tree looking at your car."]];
 for(const [k,on,l] of react)if(on&&!sn['g_'+k]){sn['g_'+k]=1;saveProg();return l;}
 if((p.home||0)===0&&p.car!=='beater'&&!sn.g_old){sn.g_old=1;saveProg();return "Your old "+carName('beater')+"'s still out in the lot. Nobody'll steal it. We tried.";}
 {const st=storyChat('hguard').filter(l=>!STORY_HEARD.has(l));if(st.length&&Math.random()<0.4)return storyPick('hguard');}
 if(Math.random()<0.3)return pick(p.debt>0?HG_DEBT:HG_FREE);return pick(HG_TIER[homeLook(p.home||0)]||HG_TIER[0]);}
/* ---- Act 1 cameo: Lex "Silks" Sterling walks past at Club Flamingo (sets up Act 2) ---- */
let LEXMET=false;
const LEXLOOK=()=>({skin:hex(0xf0c8a4),jacket:hex(0xf6f2ea),shirt:hex(0xffa6c9),pants:hex(0xf6f2ea),shoes:hex(0xc9a27a),hs:'slick',hair:hex(0xe3c26a),shades:true,watch:true,bw:0.98,bd:0.96,bh:1.04,body:'normal'});
const LEX_INSULT={consigliere:"Nice watch, pal. Free with the cereal, or did you pawn the family name?",
 money:"Do me a favour and valet my Testarossa, would you? Try not to bleed on the leather.",
 don:"Careful sweating in that chain, big guy. It's turning your neck green."};
const LEX_REPLY={consigliere:"Remember this face, Silks. You'll be seeing it again.",money:"...Keep the change. For now.",don:"Enjoy the lounge. While it lasts."};
function startCameo(){const g=G,p=g.player;if(!p)return;LEXMET=true;
 const free=(x,z)=>{const ix=Math.floor(x),iz=Math.floor(z);return ix>0&&iz>0&&ix<g.W-1&&iz<g.H-1&&!g.solid[iz*g.W+ix];};
 let best=null,bl=-1;for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){let n=0;for(let k=1;k<=8;k++){if(free(p.x+d[0]*k,p.z+d[1]*k))n++;else break;}let b=0;for(let k=1;k<=3;k++){if(free(p.x-d[0]*k,p.z-d[1]*k))b++;else break;}if(n+b>bl){bl=n+b;best={d,n,b};}}
 const d=best.d,pr=[-d[1],d[0]],side=free(p.x+pr[0]*1.1,p.z+pr[1]*1.1)?1.1:free(p.x-pr[0]*1.1,p.z-pr[1]*1.1)?-1.1:0.6;
 const back=Math.max(1,Math.min(3,best.b)),fwd=Math.max(2,Math.min(7,best.n));
 const A0=[p.x-d[0]*back+pr[0]*side,p.z-d[1]*back+pr[1]*side],B0=[p.x+pr[0]*side,p.z+pr[1]*side],C0=[p.x+d[0]*fwd+pr[0]*side,p.z+d[1]*fwd+pr[1]*side];
 const lx=makeChar(A0[0],A0[1],LEXLOOK(),false);lx.kind='lex';lx.state='idle';lx.body='normal';lx.walk=0;g.lex=lx;
 g.cameo={t:0,ph:'in',pts:[A0,B0,C0],line:null,lineT:0,coin:null};$('banner').classList.remove('on');sfx('ring');}
function cameoSay(who,txt){const g=G;g.cameo.line={who,txt,t:0};g.cameo.lineT=1.3+txt.length*0.045;}
function updateCameo(dt){const g=G,c=g.cameo,lx=g.lex,p=g.player,id=CHARS[selIdx].id;c.t+=dt;g.T+=dt;
 const go=(to,sp)=>{const dx=to[0]-lx.x,dz=to[1]-lx.z,dd=Math.hypot(dx,dz);if(dd<0.05){lx.vx=lx.vz=0;return true;}const st=Math.min(dd,sp*dt);lx.x+=dx/dd*st;lx.z+=dz/dd*st;lx.vx=dx/dd*sp;lx.vz=dz/dd*sp;lx.walk+=st*9;lx.a=Math.atan2(dx,dz);return false;};
 const face=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);p.a=face(p,lx);
 if(c.line){c.line.t+=dt;}
 if(c.ph==='in'){if(go(c.pts[1],2.2)){c.ph='insult';lx.a=face(lx,p);if(id==='money'){c.coin={x:lx.x,z:lx.z,y:1.2,vx:(p.x-lx.x)*1.6,vz:(p.z-lx.z)*1.6,vy:2.6,t:0};sfx('pick');}cameoSay('LEX "SILKS" STERLING',LEX_INSULT[id]||LEX_INSULT.don);}}
 else if(c.ph==='insult'){lx.a=face(lx,p);if(c.line.t>c.lineT){c.ph='reply';cameoSay(CHARS[selIdx].name,LEX_REPLY[id]||LEX_REPLY.don);}}
 else if(c.ph==='reply'){if(c.line.t>c.lineT*0.8){c.ph='out';c.line=null;}}
 else if(c.ph==='out'){if(go(c.pts[2],2.4)||c.t>30)endCameo();}
 if(c.coin){const q=c.coin;q.t+=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.vy-=9.8*dt;q.y+=q.vy*dt;if(q.y<0.05){q.y=0.05;q.vx=q.vz=0;q.vy=0;if(!q.landed){q.landed=1;sfx('click');}}g.parts.push({t:'c',x:q.x,y:q.y,z:q.z,vx:0,vy:0,vz:0,s:0.05,c:[0.85,0.88,0.95],life:0.04});}
 if(c.t>0.6&&(pressed.perk||pressed.grab||mouse.down||keys.Enter)){mouse.down=false;keys.Enter=false;endCameo();}}
function endCameo(){const g=G;g.cameo=null;g.lex=null;banner('FLOOR 2: '+LEVELS[1].name,'Lex went to the VIP lounge. Clear the floor.');}
function drawCameo(c){const g=G,cm=g.cameo||g.fin,u=Math.max(1,Math.min(vw,vh)/400),bh=Math.round(vh*0.1);c.fillStyle='#000';c.fillRect(0,0,vw,bh);c.fillRect(0,vh-bh,vw,bh);
 c.textBaseline='top';c.font=PXF(6*u);txt(c,'SPACE / CLICK / (A) TO SKIP',vw-12*u,bh-12*u,'#c9a8e8','right',6*u);
 if(g.lex&&cm.ph==='in'&&cm.t<2.5){const s=project(g.lex.x,2.0,g.lex.z);if(s){c.font=PXF(8*u);txt(c,'LEX "SILKS" STERLING',s[0],s[1]-14*u,'#ffa6c9','center',8*u);}}
 const L=cm.line;if(!L)return;const n=Math.min(L.txt.length,Math.floor(L.t*48)),shown=L.txt.slice(0,n);
 c.font=VTF(22*u);const maxW=Math.min(vw*0.8,640*u),words=shown.split(' '),lines=[];let cur='';for(const w of words){const t2=cur?cur+' '+w:w;if(c.measureText(t2).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t2;}if(cur)lines.push(cur);
 const lh=22*u,boxH=(lines.length+1)*lh+18*u,bx=vw/2-maxW/2-14*u,by=vh-bh-boxH-10*u;c.fillStyle='rgba(12,4,22,.92)';c.fillRect(bx,by,maxW+28*u,boxH);c.fillStyle=L.who.startsWith('LEX')?'#ffa6c9':'#2de2e6';c.fillRect(bx,by,4*u,boxH);
 c.font=PXF(7*u);txt(c,L.who,bx+14*u,by+9*u,L.who.startsWith('LEX')?'#ffa6c9':'#2de2e6','left',7*u);c.font=VTF(22*u);lines.forEach((ln,i)=>txt(c,ln,bx+14*u,by+9*u+(i+1)*lh,'#fff','left',22*u));
}
/* ---- elevator ---- */
const elevB=new Batch();let elevBuilt=false,elevChar=null,elevT=0;const ELEV_DUR=4.8;
function buildElev(){const B=elevB;B.reset();B.round=0.45;
 for(let x=-2;x<2;x++)for(let z=-2;z<2;z++)B.quad([[x*0.6,0,z*0.6+0.6],[x*0.6+0.6,0,z*0.6+0.6],[x*0.6+0.6,0,z*0.6],[x*0.6,0,z*0.6]],0,1,0,TUV[43],[1,1,1]);
 for(const sx of [-1.2,1.2]){B.box(TRS(sx,1.3,0,0,0.06,2.6,2.4),[0.9,0.8,0.7],false,TUV[13]);B.box(TRS(sx*0.97,1.0,0,0,0.03,0.04,2.3),GOLD);}
 B.box(TRS(0,2.62,0,0,2.4,0.06,2.4),hex(0x1a1418));B.box(TRS(0,2.58,0,0,0.9,0.03,0.9),[1,0.92,0.75],true);
 for(const x of [-1.2,-0.4,0.4,1.2])B.box(TRS(x,1.3,-1.2,0,0.05,2.6,0.06),GOLD);for(const y of [0.04,0.9,2.58])B.box(TRS(0,y,-1.2,0,2.4,0.05,0.06),GOLD);
 B.box(TRS(0,0.95,-1.12,0,2.2,0.04,0.04),GOLD);
 B.quad([[-9,-4,-9],[9,-4,-9],[9,10,-9],[-9,10,-9]],0,0,0,TUV[21],[1,1,1]);
 B.upload(true);elevBuilt=true;}
/* ELEVOPT (null for McWey's 1 <-> 52): {from,to,title,dur,then}; a floor can be a name like 'P1' */
let ELEVDOWN=false,ELEVOPT=null;const elevDur=()=>ELEVOPT&&ELEVOPT.dur||ELEV_DUR;
function elevFloor(e){if(!ELEVOPT)return String(Math.max(1,Math.round(ELEVDOWN?52-51*e:1+51*e))).padStart(2,'0');const a=ELEVOPT.from,b=ELEVOPT.to,na=typeof a==='number'?a:0,nb=typeof b==='number'?b:0,v=Math.round(na+(nb-na)*e);
 return v<1?String(typeof a==='string'?a:b):String(v).padStart(2,'0');}
function enterElevator(down,opt){fountainHum(null);ELEVDOWN=down===true;ELEVOPT=opt||null;if(!elevBuilt)buildElev();state='elev';elevT=0;elevLast=0;show('sElev');document.querySelector('#sElev .elN span').innerHTML=ELEVDOWN?'&#9660;':'&#9650;';$('elFloor').textContent=elevFloor(0);document.querySelector('#sElev .elT').textContent=ELEVOPT&&ELEVOPT.title||'McWEY TOWER';const ch=CHARS[selIdx];elevChar=makeChar(0,-0.3,LOOKS[ch.id],false);elevChar.pose='stand';elevChar.splat=VISIT.debrief!==null&&menuChars?menuChars[selIdx].splat:{torso:[],legs:[],face:[]};elevChar.a=0.25;}
let elevLast=0;function updateElev(dt){const nw=performance.now();if(elevLast&&nw-elevLast<300)dt=(nw-elevLast)/1000;elevLast=nw;elevT+=dt;const k=clamp(elevT/elevDur(),0,1),e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;$('elFloor').textContent=elevFloor(e);
 if(elevT>=elevDur()&&!elevChar.done){const o=ELEVOPT;elevChar.done=fadeTo(()=>elevExit(o));if(elevChar.done)sfx('ding');}
 else if(elevChar.done&&!fading&&elevT>elevDur()+3)elevRescue(null);}
/* the doors open on wherever the ride was going. If that place refuses to load (or throws), the ride must not just stop at the floor
   forever: you step back out where you got in, and the banner says what went wrong */
function elevExit(o){let err=null;STAGE_REFUSED=null;try{if(o)o.then();else if(ELEVDOWN)loadHub('lobby','out');else loadHub('office');}catch(e){err=e;console.error(e);}if(state==='elev')elevRescue(err);}
function elevRescue(err){const msg=err&&err.message||STAGE_REFUSED||'The next place would not load.';STAGE_REFUSED=null;
 try{const h=myProg().home||0;if(ELEVOPT&&HOME_LIFT[h])enterHomeByLift(h);else if(ELEVOPT)wakeAtHome();else loadHub(ELEVDOWN?'lobby':'office',ELEVDOWN?'out':'in');}
 catch(e){console.error(e);state='title';G=null;show('sTitle');return;}
 banner("COULDN'T GET THERE",String(msg).slice(0,140));}
function skipElev(){if(state==='elev'&&!elevChar.done){elevT=elevDur();}}
function elevView(asp){let eye=[0.45,1.55,3.0],tgt=[0.05,1.15,-0.7];if(asp<1){eye=[0.2,1.6,4.2];}return{eye,tgt,lights:[{x:0,y:2.4,z:0,r:3.2,c:[1.1,0.95,0.8]},{x:0,y:1.2,z:1.6,r:2.6,c:[0.6,0.5,0.7]},{x:-0.8,y:1.6,z:-2,r:3,c:[1,0.3,0.75]}]};}
function drawElevDyn(B,P){B.reset();P.reset();if(!ENH())floorQuad(P,elevChar.x,elevChar.z,0.9,0,TUV[16],[1,1,1],0.012);hdChar(IBhi,elevChar,menuT);
 const k=clamp(elevT/elevDur(),0,1),e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2,off=(ELEVDOWN?-1:1)*e*(ELEVOPT?Math.min(40,8+Math.abs((typeof ELEVOPT.to==='number'?ELEVOPT.to:0)-(typeof ELEVOPT.from==='number'?ELEVOPT.from:0))*0.6):40);
 for(let i=0;i<26;i++){const hx=((i*37)%17)/17,x=-6.5+hx*13,z=-4.5-((i*13)%7)*0.6,w=0.6+((i*7)%5)*0.25,h=4+((i*11)%9)*0.9;let y=((i*5.3-off)%20+20)%20-11;
  B.box(TRS(x,y+h/2,z,0,w,h,w),i%3?[0.3,0.27,0.45]:[0.25,0.4,0.55],true,TUV[i%3?33:35]);}
 for(let i=0;i<10;i++){const x=-6+i*1.3,y=((i*3.1-off*1.6)%14+14)%14-4;B.box(TRS(x,y,-2.2,0,0.04,0.04,0.04),[1,0.9,0.6],true);}}
/* ---- chat with McWey ---- */
const MC_LOAN=12000;
const mcFill=(t,o)=>t.replace(/\{(\w+)\}/g,(s,k)=>k in o?o[k]:s);
// The grade and the money share one line. Returns true when the payday is a story beat.
// busy: another scene follows this visit, so squaring the debt is one line, not a choice.
function mcPayday(m,dq,g,busy){const L=LASTPAY;LASTPAY=null;if(!L){m(g);return false;}
 const v={take:fmt(L.take),cut:fmt(L.cut),debt:fmt(L.debt)},say=k=>m(g+' '+mcFill(MC_PAY[k],v)),ul=unlockLine(L.lvl);
 if(L.yacht){say('yacht');if(L.cleared>0)m(MC_PAY.yacht2);return true;}
 if(L.squared){say('square');if(busy)m(DLG.square.nodes.a.say[0][1]);else dq('square');}else say(L.cut>0?(L.debt>0?(L.debt<=MC_LOAN*0.25?'near':'owe'):'share'):'free');
 if(ul)m(ul);return !!(L.squared||ul);}
// One reaction per visit at most; the others keep for later visits.
function mcReact(m){const p=myProg(),sn=p.seen||(p.seen={}),kid=p.paid?'partner':'kid',su=mySuit(),hg=kitHand(kit()),J=mcHaul();let t=null;
 if(su!=='default'&&MC_SUIT[su]&&!sn['mcSuit_'+su]){sn['mcSuit_'+su]=1;t=MC_SUIT[su];}
 else if(hg&&WD[hg]&&!sn['mcGun_'+hg]){sn['mcGun_'+hg]=1;t=mcFill(MC_GUN[kid],{gun:WD[hg].name.toLowerCase()});}
 else if(p.jewel&&(p.jewel.watch||p.jewel.chain||p.jewel.rings)&&!sn.mcJewel){sn.mcJewel=1;t=MC_JEWEL[kid];}
 else if(p.car!=='beater'&&!sn['mcCar_'+p.car]){sn['mcCar_'+p.car]=1;t=MC_CAR[kid];}
 else if(J>(sn.mcHaul||0)){sn.mcHaul=J;t=MC_HAUL[Math.min(J,MC_HAUL.length-1)];}
 if(t){m(t);saveProg();}}
let CHAT={q:[],i:0,phase:'idle',tm:null,done:false,onGo:null};
function chatClearTimers(){clearTimeout(CHAT.tm);clearInterval(typeT);}
const chatWho=me=>me?CHARS[selIdx].name:'McWEY';
const chatName=L=>L.who==='p'?chatWho(true):(L.name&&DLG_WHO[L.name])||chatWho(false);
// DLG pointers in the queue expand when reached, so choices can splice their branch in.
function chatExpand(){let L;while((L=CHAT.q[CHAT.i])&&L.dlg&&!L.choose)CHAT.q.splice(CHAT.i,1,...dlgItems(L.dlg,L.n));}
function chatDone(){CHAT.done=true;CHAT.phase='done';mcNegRefresh();typeFull='';typeI=0;$('dlog').classList.add('done');dlogFollow();}
function chatNext(){chatClearTimers();chatExpand();if(CHAT.i>=CHAT.q.length){chatDone();return;}if(CHAT.q[CHAT.i].choose){chatChoose(CHAT.q[CHAT.i]);return;}
 const L=CHAT.q[CHAT.i++],me=L.who==='p';const tx=dlogLine(chatName(L),me,L.t);tx.innerHTML='<span class="typing"><i></i><i></i><i></i></span>';CHAT.phase='dots';CHAT.cur={tx,t:L.t,me};typeFull='';typeI=0;
 CHAT.tm=setTimeout(()=>chatType(),me?350:650);}
function chatChoose(L){CHAT.i++;const opts=L.choose.filter(o=>dlgReqOk(o.req)),own=opts.findIndex(o=>o.tone===CHARS[selIdx].id);
 CHAT.phase='choose';CHAT.ch={opts,sel:Math.max(0,own),dlg:L.dlg};typeFull='';typeI=0;$('dlog').classList.add('choosing');
 dlogChoices(opts,CHAT.ch.sel,chatPick,chatSel);}
function chatSel(k){if(CHAT.phase!=='choose')return;const n=CHAT.ch.opts.length;CHAT.ch.sel=(k%n+n)%n;dlogChoiceSel(CHAT.ch.sel);}
function chatPick(k){if(state!=='brief'||CHAT.phase!=='choose'||!(k>=0&&k<CHAT.ch.opts.length))return;const o=CHAT.ch.opts[k],d=CHAT.ch.dlg,t=dlgText(o.say||o.t);
 CHAT.ch=null;CHAT.phase='picked';dlogChoicesClear();$('dlog').classList.remove('choosing');dlogLine(chatWho(true),true,t).textContent=t;
 dlgApply(o.set);if(o.to)CHAT.q.splice(CHAT.i,0,{dlg:d,n:o.to});if(o.fn)CHAT.q.splice(CHAT.i,0,...o.fn());sfx('pick');CHAT.tm=setTimeout(chatNext,350);}
function chatType(){const C=CHAT.cur;CHAT.phase='typing';C.tx.textContent='';if(!C.me){typeFull=C.t;typeI=0;}let i=0;clearInterval(typeT);
 typeT=setInterval(()=>{i++;C.tx.textContent=C.t.slice(0,i);dlogFollow();if(!C.me){typeI=i;if(i%2===0)sfx('type');}if(i>=C.t.length){clearInterval(typeT);chatRead();}},24);}
function chatRead(){const C=CHAT.cur;CHAT.phase='read';C.tx.textContent=C.t;dlogFollow();typeI=typeFull.length;CHAT.tm=setTimeout(chatNext,900+C.t.length*28);}
function chatTap(){if(state!=='brief')return;if(CHAT.phase==='done'){$('bGo').click();return;}if(CHAT.phase==='choose'){chatPick(CHAT.ch.sel);return;}if(CHAT.phase==='dots'){chatClearTimers();chatType();return;}if(CHAT.phase==='typing'){clearInterval(typeT);chatRead();return;}if(CHAT.phase==='read'){chatNext();}}
// Skip runs to the end of the visit, or stops at the next choice: choices are never made for the player.
function chatSkipAll(){if(state!=='brief'||CHAT.done||CHAT.phase==='choose')return;chatClearTimers();if(CHAT.cur)CHAT.cur.tx.textContent=CHAT.cur.t;sfx('blip');
 for(;;){chatExpand();const L=CHAT.q[CHAT.i];if(!L)break;if(L.choose){chatChoose(L);dlogScrollEnd();return;}CHAT.i++;dlogLine(chatName(L),L.who==='p',L.t).textContent=L.t;}
 chatDone();dlogScrollEnd();}
function talkMcWey(){if(briefBuilt&&briefKey!==mcHaul()+'|'+briefAct())briefBuilt=false;fountainHum(null);state='brief';show('sBrief');sfx('ring');engineOn(false);const q=[],m=t=>q.push({who:'m',t:dlgSub(t)}),dq=id=>q.push(dlgStart(id));
 arm();const pr=myProg(),vi=VISIT;let beat=false;
 if(!pr.seen.loan){pr.seen.loan=1;saveProg();if(vi.debrief===null&&HUBFIRST)m(MC_FIRST);MC_LOAN_LINES.forEach(t=>m(mcFill(t,{car:carName('beater').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())})));beat=true;}
 else if(vi.debrief===null&&HUBFIRST)m(pick(MC_HI[pr.paid?'partner':'kid']));
 if(vi.next==='end'){let best=vi.style||'mixed';for(const k in runStyle)if(runStyle[k]>(runStyle[best]||0))best=k;RUNEND=END_STYLE[best];const e5=act5End();if(e5)RUNEND=Object.assign({},RUNEND,e5);}
 if(vi.debrief!==null){const lex=vi.debrief===2&&vi.next===3,busy=lex&&LASTPAY&&LASTPAY.squared;
  if(!busy)(vi.debrief===7&&(pr.wflags||{}).lex_spared?["Lex is still breathing on that deck, and the Royal Flush is riding at anchor off my terrace. Look at her.","You let him live, and I'm told he cried about it. Mercy suits you less than it suits him."]:(((DEB_STYLE[vi.style||'mixed']||MC_DEBRIEF)[vi.debrief])||MC_DEBRIEF[vi.debrief]||[])).forEach(m);if(mcPayday(m,dq,MC_GRADE[vi.grade]||MC_GRADE.B,busy))beat=true;
  if(lex){dq('lex');beat=true;}}
 if(!beat&&stkMcIntro(pr,m))beat=true;
 if(!beat)mcReact(m);
 if(vi.next!=='end'){if(missionBriefReset(missionId(vi.next),pr.wflags))saveProg();dq('brief'+vi.next);}else{m(RUNEND.line);dq(act5Finale());}
 HUBFIRST=false;chatClearTimers();CHAT={q,i:0,phase:'idle',tm:null,done:false};$('dlog').classList.remove('done','choosing');
 $('brFrom').textContent=vi.next==='end'?'McWEY TOWER · FINAL DEBRIEF':vi.debrief!==null?'McWEY TOWER · DEBRIEF':'McWEY TOWER · 52ND FLOOR';
 dlogBegin(vi.next==='end'?'FINAL DEBRIEF':(vi.debrief!==null?'DEBRIEF · ':'')+LEVELS[vi.next].name);
 $('brQuote').textContent='"'+(vi.next==='end'?RUNEND.quote:MC_QUOTE[vi.next])+'"';
 $('bGo').innerHTML=(vi.next==='end'?'TAKE THE GOLD':'TAKE THE JOB: '+LEVELS[vi.next].name)+'<span class="padhint"> (A)</span>';
 /* McWey's other work: unlocked non-campaign jobs, offered next to the campaign job */
 const ctx=missionCtx(),KL={bonus:'BONUS',story:'STORY',side:'ERRAND'};$('dlJobs').innerHTML=vi.next==='end'?'':extraIds().filter(id=>MISSIONS[id].kind!=='empire'&&MISSIONS[id].kind!=='tenant'&&MISSIONS[id].kind!=='heist'&&MISSIONS[id].kind!=='invasion'&&MISSIONS[id].kind!=='prologue'&&missionUnlocked(id,ctx)).map(id=>`<button class="btn alt sm" data-mid="${id}">${KL[MISSIONS[id].kind]||'JOB'}: ${missionName(id)}${missionDone(id)?' \u2713':''}</button>`).join('');$('dlNeg').innerHTML=mcNegBtn();
 CHAT.tm=setTimeout(chatNext,500);}
/* ---- renegotiating McWey's cut: once per finished job, at any visit. The odds rest on the pitch, the last grade and how much he likes you;
   asking at every visit wears him out, and the hard pitch costs you when it fails. MC_ROLL (tests) fixes the dice. ---- */
const MC_NEG_GRADE={S:0.15,'A+':0.1,A:0.08,B:0,C:-0.05,D:-0.1};let MC_ROLL=null;
const mcNegUsed=()=>{const p=myProg(),a=arm();return !!(p.neg&&p.neg.j===a.jobs);};
function mcNegChance(hard){const p=myProg(),s=(p.neg&&p.neg.s)||0,gr=VISIT.debrief!==null?MC_NEG_GRADE[VISIT.grade]||0:0;
 return clamp((hard?0.3:0.45)+gr+relGet('mcwey')*0.04-0.15*s,0.05,0.85);}
function mcNegBtn(){if(VISIT.next==='end')return'';return mcNegBtn0()+stkMcBtn();}
function mcNegBtn0(){const r=mcPct(mcRate()),u=mcNegUsed();
 return `<button class="btn alt sm" id="bNeg"${u?' disabled style="opacity:.55"':''}>${u?'CUT '+r+' · ASK AFTER NEXT JOB':'RENEGOTIATE CUT · '+r+'<span class="kbhint"> (R)</span>'}</button>`;}
function mcNegRefresh(){const b=$('dlNeg');if(b&&state==='brief')b.innerHTML=mcNegBtn();}
function mcNegotiate(){if(state!=='brief'||!CHAT.done||VISIT.next==='end'||mcNegUsed())return;chatClearTimers();sfx('pick');
 CHAT.done=false;CHAT.phase='idle';$('dlog').classList.remove('done');
 CHAT.q.push({who:'m',t:MC_NEG.open[dlgKid()]},{choose:[{t:MC_NEG.soft,fn:()=>mcNegRoll(false)},{t:MC_NEG.hard,fn:()=>mcNegRoll(true)},{t:MC_NEG.drop,fn:()=>[{who:'m',t:MC_NEG.drew}]}]});
 chatNext();}
function mcNegRoll(hard){const p=myProg(),a=arm(),k=mcKind(p),R=MC_RATE[k],was=mcRate(p),n=p.neg&&typeof p.neg==='object'?p.neg:(p.neg={});
 n.s=n.j===a.jobs-1?(n.s||0)+1:0;n.j=a.jobs;const c=mcNegChance(hard),roll=typeof MC_ROLL==='number'?MC_ROLL:Math.random();let now=was,t,ok=false;
 if(was<=R.min+1e-6)t=MC_NEG.floor;
 else if(roll<c){ok=true;now=Math.max(R.min,was-(hard?2:1)*MC_STEP);t=pick(MC_NEG[hard?'yesHard':'yes']);}
 else{const tired=n.s>=2;if(hard||tired)now=Math.min(R.max,was+MC_STEP);if(hard)dlgApply({rel:{mcwey:-1}});t=tired?MC_NEG.tired:pick(MC_NEG[hard?'noHard':'no']);}
 now=Math.round(now*100)/100;const rt=p.rate&&typeof p.rate==='object'?p.rate:(p.rate={});rt[k]=now;n.last={ok,was,now};saveProg();
 sfx(ok?'cash':'blip');return [{who:'m',t:mcFill(t,{pct:mcPct(now),was:mcPct(was)})}];}
function chatGo(pick){if(!CHAT.done)return;chatClearTimers();sfx('pick');if(VISIT.next==='end'){showEnd();return;}NEXTJOB=VISIT.next;JOBPICK=typeof pick==='string'&&missionKnown(pick)&&!missionIsCampaign(pick)?pick:null;fadeTo(()=>enterElevator(true));}
function showEnd(){state='end';$('eStats').innerHTML=`CREW<b>${CHARS[selIdx].name}</b><br>BODIES<b>${totalKills}</b><br>TIME<b>${mmss(totalTime)}</b><br>TOTAL TAKE<b>$${fmt(totalScore)}</b>${RUNEND?'<br>ENDING<b>'+RUNEND.title+'</b>':''}`;show('sEnd');}
HUBLEG_FOOT['.']={};
{const DW=66,R=(f)=>Array.from({length:DW},(_,x)=>f(x)).join('');const tw=x=>x>=51&&x<=59;
 /* lamps, neon and palms at hand-picked, uneven spots rather than every sixth cell */
 const LN=[2,9,14,22,27,35,41,47,61,65],NN=[5,18,31,44],LS=[0,5,13,19,24,30,38,43,49,56,62],NS=[8,34,52],PS=[3,7,15,20,26,29,36,42,47,53,57,63];
 HUBS.drive.map=[R(x=>tw(x)?'G':'b'),R(x=>tw(x)?'G':'b'),R(x=>tw(x)?'G':'b'),R(x=>tw(x)?'G':'b'),
  R(x=>x>=52&&x<=58?'V':LN.includes(x)?'l':NN.includes(x)?'*':'s'),R(x=>x>44?'=':x%11===9?'q':x%11===10?'Q':'='),R(x=>x===2?'P':'='),R(()=>'='),R(()=>'='),
  R(x=>LS.includes(x)?'l':NS.includes(x)?'*':'s'),R(x=>PS.includes(x)?'H':'y'),R(()=>'y'),R(()=>'o'),R(()=>'o'),R(()=>'o')];}
/* the lobby's people are the cast in streets.js (castSetup), not letters on the map */
HUBS.lobby.map=[
 "||||||||eeee||||||||||",
 "|c.....nvvvvn......c.|",
 "|.H................H.|",
 "|...q............EE..|",
 "|..KKKKK........SSS..|",
 "|........FFF.........|",
 "|........FFF.........|",
 "|....c...FFF.....c...|",
 "|........rrrr......p.|",
 "|........rrrr........|",
 "|......n..P...n......|",
 "||||||||xxxxxx||||||||"];
/* ---------- McWey's office: he sits behind a real desk, and the haul around it grows with every job ---------- */
function mcHaul(){let n=0;for(const k in PROG){const a=PROG[k]&&PROG[k].arm;if(a)n+=a.jobs||0;}return n;}
function boxPush(s,p){const hx=s.w/2+p.r,hz=s.d/2+p.r,dx=p.x-s.x,dz=p.z-s.z;if(Math.abs(dx)>=hx||Math.abs(dz)>=hz)return;if(hx-Math.abs(dx)<hz-Math.abs(dz))p.x=s.x+Math.sign(dx||1)*hx;else p.z=s.z+Math.sign(dz||1)*hz;}
function officeSetup(g){const n=g.npcs.find(q=>q.kind==='mcwey');if(!n)return;const J=mcHaul();n.x=16;n.y=-0.14;n.seat=true;n.said=true;n.r=0.4;n.a=n.a0=0;
 const D={x:n.x,z:n.z+0.95,w:4.2,d:0.9};g.mcDesk=D;g.haul=J;g.solids=[D];g.pour=null;
 g.pallet={x:D.x-3.3,z:n.z+0.35};g.bars={x:D.x+3.3,z:n.z+0.35};
 if(J>=1)g.solids.push({x:g.pallet.x,z:g.pallet.z,w:1.4,d:1.1});if(J>=2)g.solids.push({x:g.bars.x,z:g.bars.z,w:1.3,d:0.9});
 if(J>=5)g.solids.push({x:12.3,z:9.3,w:0.6,d:0.6});if(J>=7)g.solids.push({x:29,z:9.1,w:0.9,d:0.8});
 g.lights.push({x:D.x,y:2.2,z:D.z,r:3.4,c:[1.1,0.9,0.6]},{x:D.x-1.6,y:1.1,z:D.z-0.15,r:1.6,c:[0.3,1,0.5]},{x:SEC_DESK.x,y:1.9,z:SEC_DESK.z,r:2.6,c:[1.2,0.7,0.85]});mcOfficeSetup(g,n);}
function officeTick(g,dt){const n=g.npcs.find(q=>q.kind==='mcwey'),p=g.player;if(!n||!p)return;
 if(!g.pour&&Math.hypot(p.x-n.x,p.z-n.z)<3.6){g.pour={t:0};n.gtalk=3;popup(n.x,n.z+0.4,pick(g.secMode==='lap'?["Drink? She'll pour.","Sit. We were celebrating.","Don't look at her, look at me."]:["Drink? Course you do.","Sit. I'll pour.","Twenty-five years old. Older than you."]),'#ffe9a8');sfx('blip');}
 if(g.pour&&g.pour.t<3)g.pour.t+=dt;mcOfficeTick(g,dt,n,p);}
function drawMcOffice(B,g,FX){const D=g.mcDesk,n=g.npcs.find(q=>q.kind==='mcwey'),J=g.haul,WD0=hex(0x3a1a10),WD1=hex(0x5a2a18),LTH=hex(0x6a1426),CASH=[1,1,1];if(FX)drawOfficeSet(FX,g);if(g.sec){drawSecretaryDesk(B,g);drawOfficeLife(B,g);}
 /* the chair swivels with him */
 if(n){const a=n.a,s=Math.sin(a),c=Math.cos(a),at=(f,r,y,sx,sy,sz,col)=>B.box(TRS(n.x+s*f+c*r,y,n.z+c*f-s*r,a,sx,sy,sz),col);
  at(0,0,0.06,0.56,0.05,0.56,DARK);at(0,0,0.2,0.08,0.26,0.08,GOLD);at(0.04,0,0.38,0.72,0.14,0.64,LTH);
  at(-0.34,0,0.98,0.8,1.22,0.16,LTH);at(-0.34,0,1.62,0.66,0.14,0.18,LTH);for(const r of [-0.42,0.42]){at(0,r,0.62,0.1,0.06,0.56,LTH);at(0.2,r,0.5,0.05,0.2,0.05,GOLD);}
  for(const r of [-0.24,0,0.24])at(-0.25,r,1.3,0.05,0.05,0.02,GOLD);}
 /* the desk: front panel goes to the floor, so all you see of him is the part that matters */
 const x=D.x,z=D.z,w=D.w,d=D.d,fz=z+d/2,top=0.86;
 B.box(TRS(x,0.42,z,0,w,0.84,d),WD0,false,TUV[4]);B.box(TRS(x,0.85,z,0,w+0.14,0.06,d+0.14),WD1,false,TUV[4]);
 B.box(TRS(x,0.815,fz+0.075,0,w+0.14,0.025,0.02),GOLD);B.box(TRS(x,0.03,fz+0.01,0,w,0.05,0.03),GOLD);
 for(const sd of [-1,1])B.box(TRS(x+sd*(w/2-0.25),0.42,fz+0.01,0,0.05,0.76,0.03),GOLD);
 for(const s of SIGN_STROKES.M)strokeBox(B,x-0.22+s[0]*0.44,0.22+s[1]*0.38,x-0.22+s[2]*0.44,0.22+s[3]*0.38,fz+0.03,0.045,GOLD);
 B.box(TRS(x,top+0.005,z+0.12,0,1.1,0.01,0.48),hex(0x1f3a2a));
 B.box(TRS(x-1.6,top+0.02,z-0.15,0,0.16,0.04,0.16),GOLD);B.box(TRS(x-1.6,top+0.14,z-0.15,0,0.03,0.22,0.03),GOLD);B.box(TRS(x-1.6,top+0.27,z-0.1,0,0.4,0.08,0.16),[0.2,0.85,0.45],true);
 B.box(TRS(x+1.55,top+0.04,z-0.15,0.25,0.12,0.08,0.24),hex(0xc0182a));B.box(TRS(x+1.55,top+0.085,z-0.13,0.25,0.07,0.01,0.12),[0.95,0.95,0.95]);
 B.box(TRS(x-1.05,top+0.02,z+0.25,0,0.16,0.03,0.16),hex(0x8a8a9a));B.box(TRS(x-1.03,top+0.045,z+0.25,0.6,0.12,0.018,0.018),[0.55,0.3,0.15]);
 /* a visitor's chair on your side of the desk */
 {const vx=x,vz=fz+0.75,VC=hex(0x6a1426);B.box(TRS(vx,0.42,vz,0,0.62,0.12,0.58),VC);B.box(TRS(vx,0.82,vz+0.27,0,0.64,0.72,0.1),VC);for(const sd of [-1,1]){B.box(TRS(vx+sd*0.3,0.6,vz,0,0.06,0.06,0.5),GOLD);for(const sz of [-0.24,0.24])B.box(TRS(vx+sd*0.27,0.18,vz+sz,0,0.04,0.36,0.04),GOLD);}for(const sd of [-1,1])B.box(TRS(vx+sd*0.2,1.12,vz+0.32,0,0.04,0.04,0.02),GOLD);}
 /* the pour: decanter tips over the glass on your side of the desk */
 const pt=g.pour?g.pour.t:0,k=clamp((pt-0.3)/0.4,0,1)*(1-clamp((pt-1.9)/0.4,0,1)),dx=x+0.75,dz=z-0.1,gx=x+0.4,gz=z+0.3;
 const dm=A.mul(A.mul(A.T(dx-k*0.22,top+0.12+k*0.12,dz+k*0.2),A.RZ(k*1.1)),A.S(1,1,1));
 B.box(A.mul(dm,A.S(0.13,0.2,0.13)),[0.75,0.82,0.9]);B.box(A.mul(dm,A.mul(A.T(0,-0.02,0),A.S(0.11,0.12,0.11))),[0.85,0.45,0.12]);B.box(A.mul(dm,A.mul(A.T(0,0.14,0),A.S(0.05,0.08,0.05))),[0.8,0.85,0.9]);B.box(A.mul(dm,A.mul(A.T(0,0.2,0),A.S(0.07,0.05,0.07))),GOLD);
 if(k>0.9&&pt<1.9)for(let i=0;i<6;i++)B.box(TRS(gx+0.02,top+0.14+i*0.035,gz-0.02,0,0.015,0.035,0.015),[0.95,0.55,0.15],true);
 const fill=clamp((pt-0.6)/1.2,0,1);B.box(TRS(gx,top+0.06,gz,0,0.09,0.12,0.09),[0.8,0.88,0.95]);if(fill>0)B.box(TRS(gx,top+0.005+fill*0.04,gz,0,0.075,fill*0.08,0.075),[0.9,0.5,0.12]);
 /* cash on the desk: a bundle for every job, up to a dozen */
 for(let i=0;i<Math.min(J,12);i++){const col=i%3,ly=i/3|0;B.box(TRS(x+0.75+col*0.24,top+0.03+ly*0.055,z+0.22,0.05*(ly%2),0.21,0.05,0.1),CASH,false,TUV[11]);}
 /* pallet of cash by the desk */
 if(J>=1){const P0=g.pallet;B.box(TRS(P0.x,0.06,P0.z,0,1.3,0.12,1.0),hex(0x8a6a40),false,TUV[4]);const N=Math.min(J*8,96);
  for(let i=0;i<N;i++){const ly=i/12|0,c=i%12,cx=c%4,cz=c/4|0;B.box(TRS(P0.x-0.45+cx*0.3,0.18+ly*0.13,P0.z-0.32+cz*0.32,0,0.28,0.12,0.3),CASH,false,TUV[11]);}}
 /* gold bars on a plinth */
 if(J>=2){const G0=g.bars;B.box(TRS(G0.x,0.08,G0.z,0,1.2,0.16,0.8),DARK);B.box(TRS(G0.x,0.165,G0.z,0,1.24,0.01,0.84),GOLD);const N=Math.min((J-1)*5,45);
  for(let i=0;i<N;i++){const ly=i/15|0,c=i%15,cx=c%5,cz=c/5|0,o=ly%2?0.06:0;B.box(TRS(G0.x-0.48+cx*0.24+o,0.22+ly*0.1,G0.z-0.24+cz*0.24,0,0.2,0.09,0.11),GOLD);}}
 /* champagne on ice */
 if(J>=4){const cx=x+2.55,cz=z+0.65;B.box(TRS(cx,0.25,cz,0,0.08,0.5,0.08),GOLD);B.box(TRS(cx,0.6,cz,0,0.34,0.26,0.34),GOLD);B.box(TRS(cx,0.72,cz,0,0.3,0.04,0.3),[0.85,0.95,1]);B.box(TRS(cx+0.04,0.85,cz,0.3,0.1,0.36,0.1),hex(0x1a4a2a));B.box(TRS(cx+0.04,1.06,cz,0.3,0.05,0.1,0.05),GOLD);}
 /* gun wall right of the tank */
 if(J>=3){const wx=26,wz=2.1;B.box(TRS(wx,1.05,wz,0,2.6,2.1,0.12),hex(0x241c2c));B.box(TRS(wx,0.2,wz+0.18,0,2.6,0.4,0.3),hex(0x1a1418),false,TUV[4]);B.box(TRS(wx,0.41,wz+0.18,0,2.64,0.02,0.34),GOLD);
  for(const yy of [0.42,2.1])B.box(TRS(wx,yy,wz+0.07,0,2.66,0.05,0.05),GOLD);for(const xx of [-1.31,1.31])B.box(TRS(wx+xx,1.05,wz+0.07,0,0.05,2.12,0.05),GOLD);B.box(TRS(wx,2.02,wz+0.1,0,2.2,0.03,0.03),[1,0.85,0.55],true);
  const T=['golddeagle','goldak','shotgun','m16','smg','revolver'],N=Math.min(J-2,6);for(let i=0;i<N;i++){const gx2=wx-0.6+(i%2)*1.2,gy=1.78-(i/2|0)*0.46;B.box(TRS(gx2,gy-0.06,wz+0.08,0,0.5,0.02,0.04),GOLD);drawWeapon(B,A.mul(A.mul(A.T(gx2-0.25,gy,wz+0.12),A.RY(Math.PI/2)),A.S(1.7,1.7,1.7)),T[i]);}}
 /* a gold bust of the man himself */
 if(J>=5){const bx=12.3,bz=9.3;B.box(TRS(bx,0.5,bz,0,0.5,1.0,0.5),[0.92,0.88,0.86],false,TUV[41]);B.box(TRS(bx,1.02,bz,0,0.56,0.05,0.56),GOLD);B.box(TRS(bx,1.18,bz,0,0.5,0.24,0.3),GOLD);B.box(TRS(bx,1.36,bz,0,0.14,0.14,0.14),GOLD);B.box(TRS(bx,1.52,bz,0,0.24,0.28,0.26),GOLD);B.box(TRS(bx,1.43,bz+0.04,0,0.22,0.12,0.22),GOLD);}
 /* the safe can't close any more */
 if(J>=7){const sx=29,sz=9.1;B.box(TRS(sx,0.45,sz,0,0.8,0.9,0.7),hex(0x3a3a44));B.box(TRS(sx+0.36,0.45,sz+0.55,1.3,0.06,0.8,0.7),hex(0x4a4a56));B.box(TRS(sx+0.6,0.5,sz+0.55,1.3,0.12,0.12,0.03),GOLD);
  for(let i=0;i<9;i++)B.box(TRS(sx-0.25+(i%3)*0.25,0.3+(i/3|0)*0.18,sz+0.3,0,0.22,0.15,0.1),CASH,false,TUV[11]);for(let i=0;i<5;i++)B.box(TRS(sx-0.2+i*0.18,0.03,sz+0.6+(i%2)*0.15,i*0.7,0.2,0.05,0.1),CASH,false,TUV[11]);}}
/* ---------- the lobby keeps up with you: extra muscle, the news, the front desk ---------- */
const NPC_CHAT={guard:["Keep your hands where I can see 'em. Kidding.","Fifty-two floors and I get the lobby.","Boss says you're family. Family still gets frisked."],
 guard2:["Extra security since Moreau went swimming.","Nobody gets up without the boss saying so. Except you.","Nice and quiet tonight. Let's keep it that way."],
 recep:["Can I get you anything? Water? A lawyer?","He's on the phone with Bogota. Give him a minute.","Sign the guest book? No? Smart."],
 sitter:["These sofas cost more than my car.","We've been waiting two hours. You just walk in?","Sit with us. Nobody's in a hurry here except you."],
 guest:["Is it true about the motel?","My husband says McWey is a 'businessman'.","Love the suit.","Is that fountain real gold? It's real gold."]};
NPCLINES.sitter=[["Don't mind us. We're waiting for the man upstairs."],["You're the one from the motel? Sit down a minute."]];
/* the people who greet you at home: The Seabreeze's doorman and concierge, the guard by Coral Tower's private elevator */
NPCLOOK.doorman=()=>({skin:hex(pick([0x8a5a3a,0xd9a37c,0x6b4226])),jacket:hex(0x1d3557),shirt:hex(0xf4efe6),tie:hex(0xc9a24a),pants:hex(0x1d3557),shoes:hex(0x111111),hs:'slick',hair:hex(0x1a1414),bw:1.08,bd:1.04,bh:1.04});
NPCLOOK.concierge=()=>({fem:true,calm:1,sleeves:true,heels:true,skirt:0.55,skin:hex(0xd9a37c),jacket:hex(0x2bb7b9),shirt:hex(0xffffff),pants:hex(0xd9a37c),shoes:hex(0xffffff),hs:'long',hair:hex(0x2a1a12),medallion:true,bw:0.85,bd:0.85,bh:1.0});
NPCLOOK.gsec=()=>NPCLOOK.guard();
NPCLOOK.vic=()=>({skin:hex(0xf0c4a8),jacket:hex(0xf696aa),shirt:hex(0x16141a),pants:hex(0xeeeae2),shoes:hex(0xeeeae2),hs:'slick',hair:hex(0x9c7450),chain:true,watch:true,bw:1.1,bd:1.06,bh:1.02});
NPCLINES.doorman=[["Welcome home, sir.","Let me get that door for you."]];NPCLINES.concierge=[["Good evening, and welcome home!","Elevator's straight back. Third floor, as always."]];
NPCLINES.gsec=[["Evening, sir. Straight up to sixty-nine.","Nobody's been up there but the cleaner."]];
NPC_CHAT.doorman=["Nice night for a drive.","Valet's off tonight. I'm watching the car myself.","Anyone asks, I never saw you."];NPC_CHAT.concierge=["Your dry cleaning came back. Mostly clean.","Mrs. Feld in 2C says hello. And please stop.","Any packages, I'll send them up."];
NPC_CHAT.gsec=["Private elevator, private floor. Nobody gets past me.","Your car's safe down here. Cameras on every bay.","Sixty-nine floors. I counted once."];NPCLINES.guard2=[["Extra security since Moreau. Can't be too careful."]];
const RECEP_GRADE={S:["Not a scratch on you, darling.","They're calling it surgical on the radio."],'A+':["Sharp work out there. Very sharp."],A:["Sharp work out there. Very sharp."],B:["Good job. He's in a decent mood."],C:["Bit messy, wasn't it? I saw the news."],D:["Darling... you've got something on your shoes."]};
function tvHeadline(){const vi=VISIT;if(vi.debrief===null||!LEVELS[vi.debrief])return "McWEY TOWER: MIAMI'S NEW CROWN JEWEL  ·  McWEY HOLDINGS STOCK UP 12%  ·  ";
 const nm=LEVELS[vi.debrief].name,tail={S:'NO WITNESSES, NO SUSPECTS',A:'POLICE BAFFLED','A+':'POLICE BAFFLED',B:'POLICE APPEAL FOR INFORMATION',C:'CLEANUP TO TAKE DAYS',D:'"A BLOODBATH," SAYS CORONER'}[vi.grade]||'POLICE BAFFLED';
 return 'BREAKING: CARNAGE AT '+nm+'  ·  '+tail+'  ·  McWEY HOLDINGS STOCK UP AGAIN  ·  ';}
function lobbySetup(g){g.tv={x:6,z:2.3,msg:tvHeadline()};g.solids=[{x:6,z:2.3,w:1.8,d:0.5}];g.lights.push({x:6,y:1.2,z:2.9,r:2.4,c:[0.4,0.6,1.3]},{x:6.5,y:0.9,z:7.0,r:2.6,c:[1.3,0.95,0.45]});
 loungeSetup(g);castSetup(g);if(myProg().sharkDead){for(const x of [7.4,14.6]){const n=makeChar(x,2.6,NPCLOOK.guard(),false);n.kind='guard2';n.state='idle';n.a=n.a0=0;n.r=0.3;n.body=n.look.body;n.said=false;g.npcs.push(n);}}}
/* lounge in the lobby's west corner: an L of cream sofas, an armchair, a glass table, and a couple of guests already sat down */
function loungeSetup(g){const L={x:4.6,z:9.4};g.lounge=L;g.solids.push({x:L.x-0.1,z:L.z-1.25,w:2.6,d:0.8},{x:2.6,z:L.z+0.1,w:0.8,d:2.2},{x:L.x+2.0,z:L.z,w:0.8,d:0.8},{x:L.x,z:L.z,w:1.2,d:0.7});
 for(const [x,z,a] of [[L.x-0.6,L.z-1.2,0],[2.65,L.z+0.5,Math.PI/2]]){const n=makeChar(x,z,NPCLOOK.guest(),false);n.kind='sitter';n.state='idle';n.y=-0.24;n.seat=true;n.a=n.a0=a;n.r=0.3;n.body=n.look.body;g.npcs.push(n);}}
function sofaAt(B,x,z,rot,len,arm){const s=Math.sin(rot),c=Math.cos(rot),CR=[0.95,0.9,0.8],PK=hex(0xff6fae),put=(lx,ly,lz,sx,sy,sz,col,uv)=>B.box(TRS(x+c*lx+s*lz,ly,z-s*lx+c*lz,rot,sx,sy,sz),col,false,uv);
 put(0,0.05,0,len,0.1,0.82,DARK);put(0,0.26,0.04,len-0.1,0.32,0.74,CR);put(0,0.62,-0.32,len,0.6,0.18,CR);
 if(arm)for(const sd of [-1,1]){put(sd*(len/2-0.09),0.42,0,0.18,0.42,0.82,CR);put(sd*(len/2-0.09),0.64,0,0.2,0.03,0.84,GOLD);}
 for(let i=0;i<Math.max(1,Math.round(len/0.9));i++){const n=Math.max(1,Math.round(len/0.9)),lx=-len/2+len*(i+0.5)/n;put(lx,0.66,-0.18,0.36,0.3,0.1,i%2?CR.map(v=>v*0.92):PK);}}
function drawLounge(B,g){const L=g.lounge;sofaAt(B,L.x-0.1,L.z-1.25,0,2.6,true);sofaAt(B,2.6,L.z+0.1,Math.PI/2,2.2,true);sofaAt(B,L.x+2.0,L.z,-Math.PI/2,0.95,true);
 const tx=L.x,tz=L.z;B.box(TRS(tx,0.42,tz,0,1.2,0.03,0.7),[0.6,0.85,0.95],true);B.box(TRS(tx,0.4,tz,0,1.24,0.02,0.74),GOLD);for(const sx of [-0.55,0.55])for(const sz of [-0.3,0.3])B.box(TRS(tx+sx,0.2,tz+sz,0,0.04,0.4,0.04),GOLD);
 B.box(TRS(tx-0.3,0.45,tz+0.05,0.3,0.22,0.02,0.3),hex(0xff2d95));B.box(TRS(tx-0.25,0.47,tz+0.08,-0.2,0.2,0.02,0.28),hex(0x2de2e6));B.box(TRS(tx+0.3,0.47,tz-0.05,0,0.16,0.05,0.16),GOLD);B.box(TRS(tx+0.36,0.52,tz-0.02,0.5,0.1,0.02,0.02),[0.55,0.3,0.15]);
 B.box(TRS(tx+0.05,0.52,tz+0.15,0,0.08,0.18,0.08),[0.8,0.9,0.95]);B.box(TRS(tx+0.05,0.49,tz+0.15,0,0.065,0.1,0.065),[1,0.6,0.75]);}
function drawLobbyTV(B,g){const t=g.tv,fl=0.85+Math.sin(g.T*7)*0.05+(Math.sin(g.T*31)>0.97?0.2:0);B.box(TRS(t.x,0.24,t.z,0,1.7,0.48,0.42),hex(0x1a1418),false,TUV[4]);B.box(TRS(t.x,0.49,t.z,0,1.74,0.03,0.46),GOLD);B.box(TRS(t.x,0.56,t.z-0.05,0,0.3,0.1,0.2),GOLD);B.box(TRS(t.x,1.06,t.z-0.05,0,1.5,0.9,0.12),hex(0x1a1418));B.box(TRS(t.x,1.06,t.z+0.015,0,1.36,0.76,0.01),[0.25*fl,0.45*fl,1.1*fl],true);}
function drawTVTicker(c,g,u){const t=g.tv,a=project(t.x-0.68,1.44,t.z+0.03),b=project(t.x+0.68,0.68,t.z+0.03);if(!a||!b)return;const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]),w=x1-x0,h=y1-y0;if(w<40||x1<0||x0>vw||y1<0||y0>vh)return;
 c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip();const fs=Math.max(9,h*0.3);c.fillStyle='rgba(8,14,48,.55)';c.fillRect(x0,y0,w,h);c.fillStyle='#c0182a';c.fillRect(x0,y0,w,fs*0.9);c.font=PXF(fs*0.5);txt(c,'CH 9 NEWS',x0+4,y0+fs*0.18,'#fff','left',fs*0.5);
 c.fillStyle='rgba(0,0,0,.6)';c.fillRect(x0,y1-fs*1.25,w,fs*1.25);c.font=VTF(fs);const tw=c.measureText(t.msg).width,off=(g.T*fs*2.2)%tw;for(let xx=x1-off-tw;xx<x1;xx+=tw)if(xx+tw>x0)txt(c,t.msg,xx,y1-fs*1.15,'#ffd36b','left',fs);c.restore();}
function npcTalk(g,n){if(g.chatT>g.T)return;g.chatT=g.T+0.5;g.quipGen=(g.quipGen||0)+1;g.popups=g.popups.filter(q=>Math.hypot(q.x-n.x,q.z-n.z)>0.6);const pool=NPC_CHAT[n.kind]||[];let L=storyPick(n.kind,pool);{const R=typeof stkRumor==='function'&&stkRumor(n.kind);if(R)L=R;}if(L===n.lastLine&&pool.length>1)L=pool[(pool.indexOf(L)+1)%pool.length];n.lastLine=L;n.said=true;g.talkT=1.4;popup(n.x,n.z,L,'#ffe9a8');sfx('blip');}
/* ---------- the fountain actually sounds like water ---------- */
let FOUNT=null;
function fountainHum(g){if(!AC||!noiseBuf)return;const on=state==='play'&&g&&g.fount&&g.player;if(!FOUNT){if(!on)return;const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=1600;f.Q.value=0.6;const f2=AC.createBiquadFilter();f2.type='lowpass';f2.frequency.value=4200;const gg=AC.createGain();gg.gain.value=0;s.connect(f);f.connect(f2);f2.connect(gg);gg.connect(sfxG);s.start();FOUNT={g:gg,s};}
 const d=on?Math.hypot(g.player.x-g.fount.x,g.player.z-g.fount.z):99,v=on?clamp(1-(d-1.5)/8,0,1)*0.09:0;FOUNT.g.gain.setTargetAtTime(v,AC.currentTime,0.25);
 /* away from any fountain the noise source is stopped (it ran silently for the rest of the session before) */
 if(!on){const F=FOUNT;FOUNT=null;try{F.s.stop(AC.currentTime+1.5);}catch(e){}}}
TRACKS.muzak=theme({title:'NINE (LOBBY VERSION)',bpm:96,dist:1.0,cut:5200,prog:TRACKS.game.prog,mel:TRACKS.game.mel,tr:0,K:'x.......x.......',kv:0.5,S:'................',R:'....x.......x...',H:'..x...x...x...x.',hv:0.03,
 bass:[0,null,null,7,null,null,12,null,0,null,null,7,null,null,5,null],bassLen:1.5,bv:0.3,arp:[0,2,4,2],arpV:'bell',av:0.025,pad:true,pcut:1500,pv:0.03,lead:'bell',mv:0.06,melSec:0,mo:-12});
const ARCH_LABEL={bruiser:'BRUISER',bouncer:'BRAWLER',bodyguard:'BODYGUARD',butcher:'BUTCHER',biker:'HEAVY BIKER',disco:'HEAVYWEIGHT',merc:'MERC',mobster:'MOBSTER',dealer:'DEALER',punk:'PUNK',hitman:'HITMAN'};
const archLabel=e=>e.boss?'THE SHARK':(ARCH_LABEL[e.look&&e.look.arch]||'BRUISER');
function hubSkip(){if(!(G&&G.def.hub&&state==='play'))return;if(G.seq){seqSkip();return;}if(HUBMODE==='cruise'){cruiseArrive(true);return;}if(HUBMODE==='arrive'){const L=G.def.lift;if(!G.hubDone&&L)G.hubDone=fadeTo(()=>enterHomeByLift(L.home));return;}if(HUBMODE==='home'){if(!G.hubDone)openCarMenu();return;}if(HUBMODE==='parked'||HUBMODE==='bunker'){openCarMenu();return;}if(HUBMODE==='out'){if(G.hubDone)return;G.hubDone=fadeTo(()=>{loadHub('drive','parked');openCarMenu();});return;}if(!G.hubDone)G.hubDone=fadeTo(talkMcWey);}
const SIGN_STROKES={M:[[0,0,0,1],[0,1,0.5,0.45],[0.5,0.45,1,1],[1,1,1,0]],c:[[0.6,0.55,0,0.55],[0,0.55,0,0],[0,0,0.6,0]],W:[[0,1,0.25,0],[0.25,0,0.5,0.6],[0.5,0.6,0.75,0],[0.75,0,1,1]],E:[[0,0,0,1],[0,1,0.8,1],[0,0.5,0.6,0.5],[0,0,0.8,0]],Y:[[0,1,0.5,0.5],[1,1,0.5,0.5],[0.5,0.5,0.5,0]]};
function strokeBox(B,x0,y0,x1,y1,z,t,col){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||0.01,a=Math.atan2(dy,dx);B.box(A.mul(A.mul(A.T((x0+x1)/2,(y0+y1)/2,z),A.RZ(a)),A.S(L+t,t,t)),col,true);}
function drawSign(B,cx,z){B.quad([[cx-1.4,4.62,z-1.6],[cx+1.4,4.62,z-1.6],[cx+1.4,4.62,z-4.4],[cx-1.4,4.62,z-4.4]],0,1,0,TUV[36],[1,1,1]);B.box(TRS(cx,4.0,z-0.02,0,4.6,0.95,0.08),hex(0x120e16));B.box(TRS(cx,4.5,z+0.03,0,4.7,0.05,0.05),[1,0.3,0.75],true);B.box(TRS(cx,3.5,z+0.03,0,4.7,0.05,0.05),[1,0.3,0.75],true);
 const word='McWEY',s=0.62;let x=cx-((word.length*0.82*s)/2);for(const ch of word){const w=ch==='c'?0.6:1;for(const q of SIGN_STROKES[ch])strokeBox(B,x+q[0]*s,3.7+q[1]*s,x+q[2]*s,3.7+q[3]*s,z+0.05,0.07,GOLD);x+=(w*0.8+0.28)*s;}}

