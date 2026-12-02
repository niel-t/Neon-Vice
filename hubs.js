'use strict';
/* Split out of index.html's inline script (C10): McWey Tower (drive, lobby, elevator, office) and the scripted hub scenes between places.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
if(!gl)throw new Error('no webgl');/* no WebGL: stop here too, so the page shows the one clear error instead of a chain of missing names */
/* ================= McWEY TOWER: DRIVE / LOBBY / ELEVATOR / OFFICE ================= */
const PASTEL=[[1,0.78,0.86],[0.7,0.95,0.92],[1,0.86,0.7],[0.86,0.78,1],[1,1,0.85],[0.75,0.88,1]];
const MCLOOK=Object.assign({},{skin:hex(0xd9a07a),jacket:hex(0xe4dac6),shirt:hex(0x2a8f8a),pants:hex(0xded4c0),shoes:hex(0x2a1a14),beard:hex(0xa5532a),watch:true,chain:true,medallion:true,bling:true});
/* W9d: pads/heels/crop for random ladies, rolled from the look itself so NPC spawns keep their Math.random sequence */
const femWear=L=>{const r=lookRng(L);if(L.sleeves&&r()<0.5)L.pads=true;if(r()<(L.skirt?0.8:0.5))L.heels=true;if(!L.skirt&&!L.sleeves&&r()<0.4)L.crop=true;return L;};
const NPCLOOK={
 guard:()=>({skin:hex(pick([0xd9a37c,0x7a5236,0xf0c8a0])),jacket:hex(0x111116),shirt:hex(0xf0f0f0),tie:hex(0x111116),pants:hex(0x111116),shoes:hex(0x08080a),hs:'buzz',hair:hex(0x101010),shades:true,earpiece:true,bw:1.2,bd:1.12,bh:1.1,body:'big'}),
 recep:()=>({fem:true,calm:1,sleeves:true,pads:true,heels:true,skirt:0.6,skin:hex(0xefcaa8),jacket:hex(0xff6fae),shirt:hex(0xffffff),pants:hex(0xefcaa8),shoes:hex(0xffffff),hs:'long',hair:hex(0xe8c860),medallion:true,bw:0.85,bd:0.85,bh:1.0}),
 mcwey:()=>Object.assign({},MCLOOK),
 valet:()=>({skin:hex(pick([0xd9a37c,0x8a5a3a,0xefcaa8])),jacket:hex(0xf4efe6),shirt:hex(0xb3221f),pants:hex(0x1d1a24),shoes:hex(0x111111),hs:'slick',hair:hex(0x1a1414),bw:1.0,bd:1.0,bh:1.02}),
 nine:()=>({skin:hex(0xf2cdb4),jacket:hex(0x141419),shirt:hex(0xc8582a),torsoTile:32,pants:hex(0x2a2c3a),shoes:hex(0x1a1414),hs:'slick',hair:hex(0x9a5a2c),beard:hex(0x9a4a22),fluff:true,glasses:true,body:'fat',bw:1.15,bd:1.12,bh:1.0}),
 hguard:()=>NPCLOOK.guard(),smoker:()=>NPCLOOK.guard(),
 jeweler:()=>mallLook('jeweler'),tailor:()=>mallLook('tailor'),furnman:()=>mallLook('furnman'),realtor:()=>mallLook('realtor'),
 tony:()=>({skin:hex(0xd9a37c),jacket:hex(0x15121a),shirt:hex(0xf4f4f0),tie:hex(0xc0182a),pants:hex(0x15121a),shoes:hex(0x0a0a0c),hs:'slick',hair:hex(0x1a1410),stache:true,watch:true,bw:1.06,bd:1.04,bh:1.0}),
 lady:()=>{const sk=hex(pick([0xf0c8a0,0xd9a37c,0x8a5a3a,0xefcaa8,0x6b4226])),dress=Math.random()<0.7;return femWear({fem:true,calm:1,sleeves:Math.random()<0.5,skirt:dress?rnd(0.45,0.62):0,skin:sk,jacket:hex(pick([0xffffff,0xff6fae,0x2de2e6,0xffd36b,0xc9b6f2,0x1a1a22,0xff2d95,0x7dff9a])),shirt:hex(pick([0xffffff,0xffd36b,0x1a1a22,0xff6fae])),pants:dress?sk:hex(pick([0xf2f2f2,0x2a2030,0x9ad8e0])),shoes:hex(pick([0xffffff,0xff2d95,0x1a1a22,0xffd36b])),...(hs=>({hs,hair:AFRO_HS.has(hs)?hex(pick(AFRO_HAIR)):hex(pick([0x101010,0xe8c860,0x6a3a1a,0xa5532a,0x2a1a10]))}))(pick(darkSkin(sk)?GIRL_HS_DARK:['long','xlong','waves','big'])),shades:Math.random()<0.35,medallion:Math.random()<0.3,bw:0.86,bd:0.86,bh:rnd(0.97,1.02)});},
 guest:()=>Math.random()<0.45?NPCLOOK.lady():({calm:0.8,skin:hex(pick([0xf0c8a0,0xd9a37c,0x8a5a3a,0xefcaa8,0x6b4226])),jacket:hex(pick([0xffffff,0xf4d6e4,0x9ad8e0,0xf6e3b4,0xc9b6f2,0x2a2a33,0xff8fb8])),shirt:hex(pick([0xff6fae,0x2de2e6,0xffffff,0xffd36b,0x1a1a22])),pants:hex(pick([0xf2f2f2,0x2a2030,0xd8d0b8,0x9ad8e0])),shoes:hex(pick([0xffffff,0x2a1a14])),hs:pick(['big','slick','normal','buzz']),hair:hex(pick([0x101010,0xe8c860,0x6a3a1a,0xa5532a,0xd8d8d8])),shades:Math.random()<0.4,glasses:Math.random()<0.15,bw:rnd(0.88,1.05),bd:rnd(0.88,1.08),bh:rnd(0.95,1.05)})};
const NPCLINES={
 guard:[["Evening, sir. Mr. McWey is expecting you.","Elevator's at the back. Fifty-two floors of class."],["Heard about the motel. Nice work.","Boss is in a good mood. Keep it that way."],["Club Flamingo, huh? The whole strip is talking.","He's waiting upstairs."],["You actually did it. The Shark..."]],
 recep:[["Welcome to McWey Tower. Fifty-second floor, darling."],["Back already? Go on up."],["He ordered champagne. That's a good sign."],["Everyone's talking about you."]],
 guest:[["Is that who I think it is?","Don't stare, Linda."],["I heard about the motel..."],["Club Flamingo was my favourite spot. Was."],["Can I get a picture?"]],
 nine:[["Psst. My friend. Over here."]],
 tony:[["Hey, pal. What're you drinking?"]],
 mcwey:[["Come in, come in."],["There's my favourite employee."],["Sit. We celebrate."],["The man of the hour."]]};
const HUBLEG_FOOT={'x':{trig:'exit'},'F':{furn:25},'g':{npc:'guest'},'l':{npc:'lady'},'|':{w:42},'e':{w:40},'v':{trig:'elevator'},'c':{light:'warm'},'n':{npc:'guard'},'q':{npc:'recep'},'f':{furn:23},'k':{furn:24},'M':{npc:'mcwey'},'m':{trig:'mcwey'},'r':{rug:1}};
const OFFICE_LEG=Object.assign({},HUBLEG_FOOT,{W:{w:42,h:0.3,top:42}});
const HUBS={
 drive:{name:'OCEAN DRIVE',hub:'drive',wall:33,floor:7,sofa:0xffffff,track:'c_palms',where:'MIAMI · OCEAN DRIVE',obj:'DRIVE TO McWEY TOWER',
  legend:{'b':{w:33,h:'rand',tint:1,top:34},'G':{w:35,h:4.6,top:42,glow:1},'s':{f:37},'l':{f:37,lamp:1},'V':{f:37,trig:'tower'},'y':{f:38},'H':{f:38,furn:8},'o':{w:39,h:0.02,top:39,water:1},'q':{f:7,furn:21},'Q':{f:7,furn:22},'*':{f:37,light:'neon'}},
  lanes:[{z:7.5,dir:-1,sp:7,n:5},{z:8.5,dir:1,sp:5.5,n:5},{z:9.5,dir:1,sp:6,n:4}],
  map:[
 "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbGGGGGGGGGbbbbbb",
 "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbGGGGGGGGGbbbbbb",
 "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbGGGGGGGGGbbbbbb",
 "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbGGGGGGGGGbbbbbb",
 "sssl*ssssslssss*sslssssssls*sssslsssss*lssssslsssssVVVVVVVssslsss",
 "=========qQ===========qQ=========qQ=========qQ===================",
 "==================================================================",
 "==P===============================================================",
 "==================================================================",
 "ssslssssslsssssls*sssslsssssslsssssls*ssslssssslssssslssssslsssss",
 "yyyHyyyyyHyyyyyHyyyyyHyyyyyHyyyyyHyyyyyHyyyyyHyyyyyHyyyyyHyyyyyyy",
 "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy",
 "oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
 "oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
 "oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo"]},
 lobby:{name:'McWEY TOWER LOBBY',hub:'foot',wall:42,floor:41,sofa:0xf2e6c8,track:'c_pastel',where:'McWEY TOWER · LOBBY',obj:'TAKE THE ELEVATOR UP',legend:HUBLEG_FOOT,
  map:[
 "||||||||eeee||||||||||",
 "|c.....nvvvvn......c.|",
 "|.H................H.|",
 "|...............g....|",
 "|..KKKKK........EE...|",
 "|...q....FFF...SSS...|",
 "|...g....FFF.........|",
 "|....c...FFF.....c...|",
 "|.p......rrrr...g..p.|",
 "|........rrrr........|",
 "|......n..P...n......|",
 "||||||||xxxxxx||||||||"]},
 office:{name:"McWEY'S OFFICE",hub:'foot',wall:42,floor:43,sofa:0xe8dcc0,track:'c_tide',where:'McWEY TOWER · 52ND FLOOR',obj:'SEE McWEY',legend:OFFICE_LEG,
  /* the 52nd floor (mcoffice.js dresses it): the elevator opens on a reception hall with Candi's counter in the middle. North of it:
     the chill room (west, a wall of aquarium), McWey's office (centre, floor-to-ceiling glass over the city at night, W) and,
     only through his office, the loot room (east). */
  map:[
 "||||||||||WWWWWWWWWW||||||||||",
 "|kkkkkkkk|..........|GG.c..GG|",
 "|........|..........|........|",
 "|B......J|c....M...c|........|",
 "|B......H|..........|........|",
 "|B.......|...mmmm............|",
 "|........|...................|",
 "|H..OO..L|..........|...c....|",
 "|L.....p.|c........c|........|",
 "|||||..|||||||..||||||||||||||",
 "|H.....p.....c..c.....p.....H|",
 "|............................|",
 "|..EE....................EE..|",
 "|............................|",
 "|............................|",
 "|p.........................p.|",
 "|.......rrrrrrrrrrrrrr.......|",
 "|.....c.......c.......c......|",
 "|L..........n..P..n.........L|",
 "||||||||||||||ee||||||||||||||"]},

 home0:{name:'ROOM 14 · SUNSET MOTEL',hub:'foot',wall:48,floor:27,amb:[0.27,0.25,0.21],lc:[0.42,0.4,0.3],sofa:0x2a9ea3,track:'c_vhs',where:'SUNSET MOTEL · ROOM 14',obj:'FURNISH THE PLACE · THEN HEAD OUT',
  /* the motel suite, on the ground floor. North to south: the parking lot (y, where your car parks), a back patio behind a rusty rail (R) with a gap to walk through,
     then bedroom / TV corner / kitchenette,
     then bathroom and the rest of the living room. W is a window sill, D a door. Each room's floor comes from floorFn (world cells, so map + 1) */
  floorFn:(x,z)=>{const X=x-1,Z=z-1;return Z<3?7:Z<6?37:Z<11?(X<7?31:27):(X<6&&Z>11?1:27);},
  legend:{'y':{f:7},'W':{w:48,h:0.42},'R':{w:6,h:0.45},'.':{f:27},'n':{f:27,npc:'smoker'},'x':{f:27,trig:'leave'},'a':{f:27},'b':{f:27},'c':{f:27},'d':{f:27},'o':{f:27},'k':{f:27},'f':{f:27},'q':{f:27},'h':{f:27},'s':{f:27},'r':{f:27},'l':{f:27},'j':{f:27},'g':{f:27},'m':{f:27},'p':{f:27},'t':{f:27}},
  map:["yyyyyyyyyyyyyyyyyyyyyyyy", "yyyyyyyyyyyyyyyyyyyyyyyy", "yyyyyyyyyyyyyyyyyyyyyyyy", "#RRRRRRRRR..RRRRRRRRRRR#", "#......................#", "#........n.g....m......#", "##WW######D##WW###WW####", "#....c.#b...d...#...h..#", "#a.....#...............#", "#......#....o......q...#", "#......D........#......#", "###D####........########", "#.....#.........f.j..l.#", "#.....D.....sr.........#", "#.....#..t...P..m.p....#", "########################"]},
 home1:{name:'OCEAN DRIVE STUDIO',hub:'foot',wall:62,floor:61,amb:[0.34,0.31,0.34],lc:[0.56,0.48,0.47],sofa:0xffffff,track:'c_pastel',where:'OCEAN DRIVE · THE STUDIO',obj:'FURNISH THE PLACE · THEN HEAD OUT',grime:0.3,
  /* a real apartment on the sand. North to south: ocean (~), beach (y), the terrace behind its rail (R), then bedroom / living room / kitchen,
     then bathroom / living room / den, and the front door onto the third-floor corridor (e is the elevator). W is a window sill, D a door.
     Each room's floor comes from floorFn (world cells, so map + 1) */
  floorFn:(x,z)=>{const X=x-1,Z=z-1;return Z<10?37:Z>20?31:Z<15?(X<8?4:X>21?1:61):(X<6?3:X>21?4:61);},
  legend:{'~':{w:39,h:0.02,top:39,water:1},'y':{w:38,h:0.03,top:38},'W':{w:62,h:0.42},'R':{w:62,h:0.5},'e':{w:40},'.':{f:61},'n':{f:61,npc:'smoker'},'x':{f:61,trig:'leave'},'a':{f:61},'b':{f:61},'c':{f:61},'d':{f:61},'o':{f:61},'k':{f:61},'f':{f:61},'q':{f:61},'h':{f:61},'s':{f:61},'r':{f:61},'l':{f:61},'j':{f:61},'g':{f:61},'m':{f:61},'p':{f:61},'t':{f:61}},
  map:["~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyy", "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyy", "#RRRRRRRRRRRRRRRRRRRRRRRRRRRR#", "#............................#", "#..................m.........#", "#............................#", "###WWW######WW..WW####WWW#####", "#.......#.b..g..g..c.#....h..#", "#.......#....................#", "#.......D..oa...........q....#", "#.......#............#.......#", "#####D###....r.......#########", "#.....#.f.......m....#d..j.l.#", "#.....D.......s......D.......#", "#.....#.....t......p.#.......#", "#.....#........P.....#.......#", "##############D###############", "#######ex....n.......#########", "#######ex............#########", "##############################"]},
 home2:{name:'CORAL TOWER PENTHOUSE',hub:'foot',wall:42,floor:63,amb:[0.36,0.32,0.31],lc:[0.6,0.52,0.46],sofa:0xe8dcc0,track:'c_tide',where:'CORAL TOWER · PENTHOUSE · FLOOR 69',obj:'FURNISH THE PLACE · THEN HEAD OUT',grime:0.12,
  /* sixty-nine floors up. North to south: the bay (~), the city far below (y), the roof terrace behind its glass rail (R), then master bedroom / great room / kitchen,
     then bathroom / lounge and bar / office, and through the archway the entrance hall with the private elevator (e). W is a window sill, D a door. Each room's floor comes from floorFn (world cells, so map + 1) */
  floorFn:(x,z)=>{const X=x-1,Z=z-1,ck=(X+Z)%2?43:63;return Z<8?59:Z<9?43:Z<14?(X<8?29:X>22?14:ck):Z<15?(X<8?43:ck):(X<6?43:X>22?4:ck);},
  legend:{'~':{w:39,h:0.02,top:39,water:1},'y':{w:42,h:0.02,top:42},'W':{w:42,h:0.42},'R':{w:43,h:0.1,top:43},'e':{w:40},'.':{f:63},'n':{f:63,npc:'smoker'},'x':{f:63,trig:'leave'},'a':{f:63},'b':{f:63},'c':{f:63},'d':{f:63},'o':{f:63},'k':{f:63},'f':{f:63},'q':{f:63},'h':{f:63},'s':{f:63},'r':{f:63},'l':{f:63},'j':{f:63},'p':{f:63},'t':{f:63},'g':{f:63},'m':{f:63}},
  map:["~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy", "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy", "#RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR#", "#..............................#", "#...............m..............#", "#..............................#", "#..............................#", "###WWW#D##WWW##..##WWW#WWW##D###", "#.......#.....g..gb...#.h......#", "#.......#.............#........#", "#.......#......a......D...q....#", "#.......D..r..........#.......m#", "#.......#g............#........#", "#####D########.....f..##########", "#.....#.......o.......#.l.d....#", "#.....D...............#...k....#", "#.....#.t......s...p..D........#", "#.....#...c...........#......j.#", "#.....#........P......#........#", "##############..################", "##########ex.n..n....###########", "##########ex.........###########", "################################"]},
 club:{name:'VELVET PALMS',hub:'foot',wall:19,floor:43,sofa:0xb0102a,amb:[0.44,0.28,0.32],lc:[0.62,0.34,0.38],track:'c_palms',where:'VELVET PALMS · GENTLEMEN\'S CLUB',obj:'TIP THE DANCERS · BOOK A VIP ROOM WITH TONY',
  /* a cheesy 80s strip club: red padded walls, black tiles. Entered from the front (south): the road, your bay (C) in the lay-by, the sidewalk, the
     front door (D) into the foyer in the south-west corner with the bouncer (g) and red sofas (h), an arch into the main room (stage S with poles j, bar K/B with Tony T, red booths h + tables o
     along the west wall), and three private VIP rooms behind their own doors; the dressing room is up north behind the curtain door. floorFn takes world cells (map + 1). */
  floorFn:(x,z)=>{const X=x-1,Z=z-1;if(Z<5||Z>=28)return 0;if(Z>=5&&Z<=7&&X>=13&&X<=15)return 19;if(Z>=23)return X<10?43:19;return 43;},
  legend:{'b':{w:33,h:'rand',tint:1,top:34},',':{f:7},'L':{f:7,lamp:1},'.':{f:43},'~':{f:43},'S':{f:19},'j':{f:19},'i':{f:43},'u':{f:43},'y':{f:43},'G':{f:43,npc:'guest'},'T':{f:43,npc:'tony'},'K':{f:43,furn:7},'B':{f:43,furn:2},'*':{f:43,light:'neon'},'w':{f:43,light:'warm'},'h':{f:43,furn:3},'o':{f:43,furn:1},'g':{f:43},'s':{f:37},'l':{f:37,lamp:1},'p':{f:7},'v':{w:38,h:0.03,top:38}},
  map:["bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", "##############################", "#########*..........*#########", "#########h..........h#########", "#########h..........h#########", "##############D###############", "#*..........................*#", "#h..~~~~~~~~~~~~~~~G..w......#", "#ho.~G~~~~~~~~~~~G~.....K..B.#", "#h..~~~~~uiuii~~~~~....yK..B.#", "#...~~~~iSSSSSi~~~~..G..K..B.#", "#h..~~~~iSjSjSu~~~~....yKT.B.#", "#ho.~~~~uSSSSSi~~~~.G...K..B.#", "#h.G~~~~iSSjSSi~~~~....yK..B.#", "#...~~~~iSSSSSi~~~~..G..K..B.#", "#h..~~~~~iiiiu~~~~~....yK..B.#", "#ho.~~G~~~~~~~~~~G~.G........#", "#h..~~~~~~G~~~~~~~~...w......#", "#*..........................*#", "####..#######D#####D#####D####", "#*.......h#.....#.....#.....##", "#........h#.....#.....#.....##", "#......g..#.....#.....#.....##", "#*........#.....#.....#.....##", "####D#########################", "#ssssPsssssssssssssssssssssss#", "#sslssssssslssssssslsssssslss#", "pppppppCpppppppppppppppppppppp", ",,,,,,,,,,,,,,,,,,,,,,,,,,,,,,", ",,,,,,,,,,,,,,,,,,,,,,,,,,,,,,", "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvv"]},
 mall:{name:'BISCAYNE GALLERIA',hub:'foot',wall:42,floor:61,sofa:0xff6fae,grime:0.08,amb:[0.42,0.38,0.42],lc:[0.64,0.56,0.56],track:'c_palms',where:'BISCAYNE GALLERIA · SHOPPING MALL',obj:'SHOP AROUND · THEN BACK TO YOUR CAR',
   /* the shopping mall (mall.js dresses it), entered from the front: Victory Motors at the back (glass back wall H over the bay ~, mall.js drawMallBay; Vic V, turntables 1-4, desk K) behind its
      glass front onto the atrium; the atrium (fountain F, the food court in front of the doors, shoppers g) with glass shopfronts H (a low kerb; mall.js puts up
      the frames and panes): Gold Coast Jewelers (J, Schmaltzy) and Sunshine Realty (E) to the west, Casa Bonita furniture (R, Lola) and Fontaine Tailoring (Q, Felix) to the east; the front
      doors (_), then the sidewalk, the parking lay-by with your bay (C), the road and the verge (venues.js). floorFn takes world cells (map + 1) */
   floorFn:(x,z)=>{const X=x-1,Z=z-1;if(Z<1||Z>=35)return 0;if(Z<=12)return 37;if(X<11)return Z<24?29:4;if(X>33)return Z<24?14:61;const dx=Math.abs(X-22),dz=Math.abs(Z-19);return (dx<=3&&dz<=3&&(dx===3||dz===3))||((X+Z)%6===0&&dx>4)?63:61;},
   legend:{'b':{w:33,h:'rand',tint:1,top:34},'H':{w:42,h:0.32,top:43},',':{f:7},'s':{f:37},'l':{f:37,lamp:1},'p':{f:7},'v':{w:38,h:0.03,top:38},'L':{f:7,lamp:1},'.':{f:61},'_':{f:63},'c':{f:61,light:'warm'},'*':{f:37,light:'neon'},'K':{f:37,furn:7},'F':{f:61,furn:25},'~':{w:39,h:0.02,top:39,water:1},
    'g':{f:61,npc:'guest'},'J':{f:29,npc:'jeweler'},'E':{f:4,npc:'realtor'},'R':{f:14,npc:'furnman'},'Q':{f:61,npc:'tailor'},'~':{w:39,h:0.02,top:39,water:1},'V':{f:37,npc:'vic'},'1':{f:37},'2':{f:37},'3':{f:37},'4':{f:37},'5':{f:37},'6':{f:37},'7':{f:37},'8':{f:37},'9':{f:37}},
      map:[
  "#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#",
  "#HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH#",
  "#*.........................................*#",
  "#...........5.........6.........7...........#",
  "#.....c...............c................c....#",
  "#...........................................#",
  "#......1.........2..........3.........4.....#",
  "#...........................................#",
  "#...........................................#",
  "#.....................V.....................#",
  "#...........c.......KKKKKK.......c..........#",
  "#*............8...............9............*#",
  "#...........................................#",
  "############HHHHHHH........HHHHHH############",
  "#..........H.....................H..........#",
  "#..c.......H.............g.......H.......c..#",
  "#..........H.....................H......R...#",
  "#...J......H.....g..........g....H..........#",
  "#....................FFF....................#",
  "#...............c....FFF.....c..............#",
  "#..........H.........FFF.........H..........#",
  "#.....c....H.....................H..........#",
  "#..........H......g........g.....H..........#",
  "#..........H.....................H..........#",
  "############..........c..........H##########",
  "#..........H.....................H..........#",
  "#..........H.....................H.....Q....#",
  "#....E.....H.....................H..........#",
  "#...........................................#",
  "#...........................................#",
  "#..........H..g................g.H..........#",
  "#..c.......H..........g..........H..........#",
  "#..........H.....................H......c...#",
  "#..........H.....................H..........#",
  "############HHHHHHHH_____HHHHHHHH############",
  "#sssssssssssssssssssssPsssssssssssssssssssss#",
  "#ssslsssssssslsssssssssssssssssslsssssssslss#",
  "ppppppppppppppppppCpppppppppppppppppppppppppp",
  ",,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,",
  ",,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv"]},
 casino:CASINO_HUB,
 mall2:{name:'GALLERIA LEVEL 2',hub:'foot',wall:42,floor:61,sofa:0xff6fae,grime:0.08,amb:[0.42,0.38,0.44],lc:[0.62,0.56,0.6],track:'c_palms',where:'BISCAYNE GALLERIA · LEVEL 2',obj:'ELECTRONICS · ARCADE · CLINIC',
   /* the mall's upper floor (upstairs.js dresses it): you ride up the escalators onto the balcony (P). Along the back, behind glass shopfronts H:
      Crazy Ray's Electronics (e, west), the Starlite Zone arcade (a, middle) and Doc Feelgood's clinic (m, east). The atrium opening o looks
      down on the food court, fenced by a glass balustrade r; the two escalators come up through it. The south windows H look out over the street. */
   legend:{'H':{w:42,h:0.32,top:43},'r':{w:42,h:0.32,top:43},'o':{w:42,h:0.001},'.':{f:61},'e':{f:43},'a':{f:3},'m':{f:37}},
   map:[
  "#############################################",
  "#eeeeeeeeeeeee#aaaaaaaaaaaaaaa#mmmmmmmmmmmmm#",
  "#eeeeeeeeeeeee#aaaaaaaaaaaaaaa#mmmmmmmmmmmmm#",
  "#eeeeeeeeeeeee#aaaaaaaaaaaaaaa#mmmmmmmmmmmmm#",
  "#eeeeeeeeeeeee#aaaaaaaaaaaaaaa#mmmmmmmmmmmmm#",
  "#eeeeeeeeeeeee#aaaaaaaaaaaaaaa#mmmmmmmmmmmmm#",
  "#eeeeeeeeeeeee#aaaaaaaaaaaaaaa#mmmmmmmmmmmmm#",
  "#eeeeeeeeeeeee#aaaaaaaaaaaaaaa#mmmmmmmmmmmmm#",
  "#eeeeeeeeeeeee#aaaaaaaaaaaaaaa#mmmmmmmmmmmmm#",
  "#HHHHHeeeHHHHH#HHHHHaaaaaHHHHH#HHHHHmmmHHHHH#",
  "#...........................................#",
  "#...........................................#",
  "#.............rrrrP.rrrrrr..rrr.............#",
  "#.............rooooooooooooooor.............#",
  "#.............rooooooooooooooor.............#",
  "#.............rooooooooooooooor.............#",
  "#.............rooooooooooooooor.............#",
  "#.............rooooooooooooooor.............#",
  "#.............rooooooooooooooor.............#",
  "#.............rooooooooooooooor.............#",
  "#.............rrrrrrrrrrrrrrrrr.............#",
  "#...........................................#",
  "#...........................................#",
  "#...........................................#",
  "#HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH#"]},
 bunker:{name:"NINE OF NINE'S",hub:'foot',wall:6,floor:43,sofa:0x3a3a44,track:'c_vhs',where:"NINE OF NINE'S · OCEAN DRIVE",obj:'SEE NINE · TRY THE RANGE · THEN BACK TO YOUR CAR',grime:0.2,
   /* Nine's shop in the west two thirds and his shooting range in the east third (gunshop.js dresses it), entered from the front (south):
      the road, your bay (C) in the lay-by, the sidewalk, the front door (D) into the hallway, which runs up past the range door to the
      showroom with the counter; the armoury and workshop sit behind the counter. W is the range's glass, D a door. floorFn takes world cells (map + 1) */
   floorFn:(x,z)=>{const X=x-1,Z=z-1;if(Z<6||Z>=23)return 0;return X>21?(Z>15?64:65):Z<15?43:X<8?64:X<16?4:1;},
   legend:{'b':{w:33,h:'rand',tint:1,top:34},',':{f:7},'L':{f:7,lamp:1},'.':{f:43},'W':{w:6,h:0.5},'9':{f:43,npc:'nine'},'s':{f:37},'l':{f:37,lamp:1},'p':{f:7},'v':{w:38,h:0.03,top:38}},
   map:[
  "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "################################",
  "#....................#.........#",
  "#....................#.........#",
  "#....................#.........#",
  "#....................#.........#",
  "#....................#.........#",
  "#....................#.........#",
  "#....................#.........#",
  "#.........9..........#.........#",
  "#....................#.........#",
  "###D#############....W.........#",
  "#.......#.......#....W.........#",
  "#.......#.......#....D.........#",
  "#.......D.......#....W.........#",
  "#.......#.......D....#.........#",
  "#.......#.......#....#.........#",
  "#.......#.......#....#.........#",
  "###################D############",
  "#ssssssssssssssssssPsssssssssss#",
  "#sslssssssslsssssssssssslssssls#",
  "pppppppppppppppCpppppppppppppppp",
  ",,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,",
  ",,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv"]},
 /* the Studio's building. Street along the bottom (you pull up at the kerb), the doorman outside, the concierge at her desk, the elevator bank on the back wall */
 slobby:{name:'THE SEABREEZE · LOBBY',hub:'foot',wall:62,floor:61,sofa:0x2bb7b9,track:'c_pastel',where:'OCEAN DRIVE · THE SEABREEZE',obj:'TAKE THE ELEVATOR UP TO YOUR FLOOR',
  lift:{from:1,to:3,title:'THE SEABREEZE',home:1,dur:2.6},
  legend:{'s':{f:37},'l':{f:37,lamp:1},'|':{w:62},'e':{w:40},'v':{f:61,trig:'lift'},'c':{f:61,light:'warm'},'N':{f:37,npc:'doorman'},'q':{f:61,npc:'concierge'}},
  map:[
 "|||||||||||||eeee|||||",
 "|p.c.........vvvv..p.|",
 "|...q................|",
 "|..KKK..........SSS..|",
 "|p.................p.|",
 "|.c......P.........c.|",
 "||||||||..||||||||||||",
 "sslsssssssNsssssslssss",
 "======================",
 "======================",
 "ssssssssssssssssssssss"]},
 /* the penthouse's tower: a private garage under Coral Tower. The ramp comes in from the west, bays between the pillars, the private elevator on the back wall */
 garage:{name:'CORAL TOWER · PRIVATE GARAGE',hub:'foot',wall:34,floor:37,sofa:0x222228,track:'c_tide',where:'CORAL TOWER · GARAGE P1',obj:'TAKE THE PRIVATE ELEVATOR TO 69',
  lift:{from:'P1',to:69,title:'CORAL TOWER',home:2,dur:5.2},
  legend:{'|':{w:34},'o':{w:34},'e':{w:40},'.':{f:37},'v':{f:37,trig:'lift'},'c':{f:37,light:'warm'},'n':{f:37,npc:'gsec'}},
  map:[
 "||||||||||eeee||||||||||",
 "|..c......vvvv......c..|",
 "|..........n...........|",
 "|.o....o.....o.....o...|",
 "|......................|",
 "|....................P.|",
 "=======================|",
 "=======================|",
 "|......................|",
 "|.o....o.....o.....o...|",
 "||||||||||||||||||||||||"]},
};
Object.assign(HUBS,MANSION_HUBS,RH_HUBS); /* Villa Solana's three floors (mansion.js), the casita, houseboat, condo and Grove villa (homes.js) */
let VISIT={debrief:null,next:0,grade:null,take:0,style:null},HUBFIRST=true;let runStyle={},RUNEND=null;
function hubSetup(g){const d=g.def;g.npcs=g.npcs||[];g.trigs=g.trigs||[];
 {const act=g.trigs.filter(trigOn),src=act.length?act:g.trigs.filter(t=>t.t!=='exit');if(src.length){let sx=0,sz=0;for(const t of src){sx+=t.x;sz+=t.z;}g.car={x:sx/src.length,z:sz/src.length};}}
 if(g.player){g.player.weapon=null;g.player.hp=g.player.maxhp=99;g.player.armor=0;}
 for(const n of g.npcs){n.said=false;}
 if(d.hub==='cruise')cruiseSetup(g);
 if(d.hub==='drive'&&g.car&&HUBMODE==='in'){const v=makeChar(g.car.x+2.2,g.car.z+2.0,NPCLOOK.valet(),false);v.kind='valet';v.state='idle';v.a=v.a0=0;v.r=0.3;v.body=v.look.body;v.said=false;v.arrived=false;g.valet=v;g.npcs.push(v);}
 if(d.hub==='drive'){const p=g.player;g.pcar={x:p.x,z:p.z,h:Math.PI/2,v:0,boost:1,r:0.62,vx:0,vz:0};g.traffic=[];const cols=[[0.2,0.35,0.8],[0.9,0.9,0.86],[0.15,0.15,0.17],[0.25,0.65,0.65],[0.95,0.75,0.2],[0.7,0.2,0.8]];
  for(const L of d.lanes)for(let i=0;i<L.n;i++)g.traffic.push({x:6+i*(g.W-8)/L.n+rnd(-2,2),z:L.z,dir:L.dir,sp:L.sp*rnd(0.85,1.15),col:pick(cols),slow:0});
  g.deco.push({t:'sign',x:g.car.x,z:4.0});for(let x=0;x<g.W;x++){if(!isSolid(x,8))g.deco.push({t:'cline',x,z:8});if(x%2===0&&!isSolid(x,9))g.deco.push({t:'lane',x,z:9});}roadPortals(g,[{ax:'x',a:7,b:10}]);}
 let tk=[];for(let z=0;z<g.H;z++)for(let x=0;x<g.W;x++)if(g.furn[z*g.W+x]===24)tk.push([x,z]);if(tk.length){const xs=tk.map(t=>t[0]),zs=tk.map(t=>t[1]);g.tank={x0:Math.min(...xs)+0.2,x1:Math.max(...xs)+0.8,z:(Math.min(...zs)+Math.max(...zs)+1)/2};g.tankB={x0:Math.min(...xs),x1:Math.max(...xs)+1,z0:Math.min(...zs),z1:Math.max(...zs)+1};}
 {const fk=[];for(let z=0;z<g.H;z++)for(let x=0;x<g.W;x++)if(g.furn[z*g.W+x]===25)fk.push([x,z]);if(fk.length){const xs=fk.map(t=>t[0]),zs=fk.map(t=>t[1]);g.fount={x:(Math.min(...xs)+Math.max(...xs)+1)/2,z:(Math.min(...zs)+Math.max(...zs)+1)/2};}}
 if(d===HUBS.office)officeSetup(g);else if(d===HUBS.lobby)lobbySetup(g);else if(d===HUBS.slobby)slobbySetup(g);else if(d===HUBS.garage)garageSetup(g);}
function loadHub(name,mode){HUBMODE=mode||'in';const d=HUBS[name];loadLevel(levelIdx,d);G.track=d.track;MUS.track='';MUS.pending=null;state='play';show(null);
 const own=hubModeSetup(name);$('bSkip').innerHTML=(G.seq?'SKIP':HUBMODE==='home'?'GO SOMEWHERE':HUBMODE==='arrive'?'SKIP TO YOUR APARTMENT':HUBMODE==='in'?'SKIP TO McWEY':HUBMODE==='cruise'?'SKIP THE DRIVE':'SKIP TO YOUR CAR')+'<span class="kbhint"> (TAB)</span><span class="padhint"> (Y)</span>';if(own)return;
 if(name==='drive')banner('OCEAN DRIVE, MIAMI',touchMode?'Left thumb steers &amp; drives · push to the edge for turbo':padMode?'Left stick steers &amp; drives · LB turbo':'W/S gas &amp; brake · A/D steer · Shift turbo');
 else if(name==='lobby')banner('McWEY TOWER','Take the elevator to the 52nd floor');}
/* The helicopter ride is switched off for now: it only behaved like a car. Every trip is by car (the boat still takes you to the yacht).
   p.heli is still granted after the Mall so old saves and the job unlocks keep working; flip HELI_RIDE to bring the chopper back. */
const HELI_RIDE=false,rideHeli=()=>HELI_RIDE&&!!myProg().heli;
function goDrive(){if(rideHeli()){loadHub('lobby');banner('BY HELICOPTER','Landed on McWey Tower · take the elevator up');return;}startCine();}
let fading=false;function fadeTo(fn,o){if(contextLost||fading)return false;fading=true;
 if(o&&o.climb){setTimeout(()=>{let done=false;const run=snap=>{if(done)return;done=true;SNAP=null;try{if(!contextLost)fn();}finally{climbDissolve(snap);fading=false;}};
  SNAP=()=>run(climbSnap());setTimeout(()=>run(null),400);},o.ms||800);return true;}
 $('fade').classList.add('on');setTimeout(()=>{try{if(!contextLost)fn();}finally{setTimeout(()=>{$('fade').classList.remove('on');fading=false;},60);}},380);return true;}
/* McWey still owes a debrief/brief (VISIT.next is only taken into NEXTJOB by chatGo): leaving home or taking the job goes to him first, never back to the last job */
const mcDue=()=>VISIT.next!==NEXTJOB;
/* You can drive straight to the next job from anywhere: home, Nine's, the club, the mall, Ocean Drive. McWey only insists on a
   visit for the first meeting (the loan), the start of a new act, and the final debrief. Skipping a debrief only skips his talk:
   the money was settled when the job ended. (Tristan asked for this free travel; a McWey stop before every job also looped,
   because his TAKE THE JOB led back to the car menu.) */
const mcMust=()=>mcDue()&&(VISIT.next==='end'||!(myProg().seen||{}).loan||VISIT.next===3||VISIT.next===8||VISIT.next===11||VISIT.next===14);
/* take McWey's next job without a visit (his talk is skipped, the pay was settled when the last job ended) */
function takeNextJob(){if(!mcDue())return;const pr=myProg();NEXTJOB=VISIT.next;JOBPICK=null;LASTPAY=null;HUBFIRST=false;VISIT.debrief=null;if(missionBriefReset(missionId(NEXTJOB),pr.wflags))saveProg();}
/* start the day in your own place (after sleeping, or when PLAY is pressed and McWey has nothing new to hand you) */
function wakeAtHome(){const h=myProg().home||0;loadHub('home'+h,'home');banner(HOMEDEF[h].name,mcMust()?'McWey wants a word · your car is outside':'Your car is outside · go wherever you like, the job waits');}
function jobDirect(){takeNextJob();
 const r=JOBPICK?startMission(JOBPICK):startLevel(NEXTJOB);showObjCard();return r;}
/* leaving for somewhere from a home rides the elevator down first (the Seabreeze, Coral Tower); everywhere else your car drives off */
function travel(go,t1,t2){const g=G,L=g&&HUBMODE==='home'&&HOME_LIFT[g.home];
 if(L)return fadeTo(()=>enterElevator(true,{from:L.from,to:L.to,title:L.title,dur:L.from===69?4.4:2.4,then:go}));return departTo(go,t1,t2);}
function onHubTrigger(t){if(fading)return false;if(t==='leave')return homeLeave();if(t==='lift')return liftUp();if(t==='exit'){sfx('blip');return fadeTo(()=>loadHub('drive','parked'));}if(t==='tower'){sfx('blip');return fadeTo(()=>loadHub('lobby'));}else if(t==='elevator'){sfx('ding');return fadeTo(enterElevator);}else if(t==='mcwey'){return fadeTo(talkMcWey);}return true;}
function updateHub(dt){const g=G;g.T+=dt;g.time+=dt;if(g.np)g.np.t+=dt;radioTick(dt);tapeTick(dt);carDoorTick(g.park,dt);carDoorTick(g.hcar,dt);carDoorTick(g.pcar,dt);
 if(g.seq){updateSeq(dt);if(G!==g)return;if(g.def.hub!=='drive')npcStep(dt);else if(g.parked)parkedStreet(dt);if(g.slots)homeTick(dt);updateFX(dt);seqCam(dt);return;}
 if(g.cine)updateCine(dt);else if(g.def.hub==='drive'&&!g.parked)updateDrive(dt);else if(g.def.hub==='cruise')cruiseTick(dt);else{if(g.range)rangePre(dt);hubInteract();updatePlayer(dt);if(g.seatP)seatHold(g);if(g.range){rangeTick(dt);updateDoors(dt);}if(g.solids&&g.player)for(const s of g.solids)boxPush(s,g.player);npcStep(dt);slapTick(dt);if(g.seatP)seatHold(g);if(g.mcDesk)officeTick(g,dt);if(g.parked)parkedStreet(dt);if(g.slots)homeTick(dt);if(g.club)clubTick(dt);if(g.casino)casTick(dt,g);}
 updateFX(dt);
 if(!g.hubDone&&!g.cine){const p=g.def.hub==='drive'?g.pcar:g.player,rr2=g.def.hub==='drive'?1.7:0.75;
  /* after a scene leaves you standing on a trigger (stepping out of the elevator onto the way back down), it waits until you have walked off it */
  if(g.trigLock&&g.trigs.every(t=>!trigOn(t)||Math.hypot(t.x-p.x,t.z-p.z)>1.4))g.trigLock=false;
  if(!g.trigLock)for(const t of g.trigs){if(!trigOn(t))continue;if(Math.hypot(t.x-p.x,t.z-p.z)<rr2){g.hubDone=onHubTrigger(t.t)!==false;break;}}}
 updateCamera(dt);}
/* ================= HUB SCENES: short scripted moments between places =================
   You pull up, get out and walk in; or you walk to your car, get in and drive off while a travel card names where you are going.
   g.seq runs a list of steps in order. Any tap, click, Enter/Space or pad A (or the SKIP button) jumps every remaining step
   to its end state, so a skipped scene leaves the world exactly where the full one would have.
   A car is either the Ocean Drive pcar (heading h) or a plain {x,z,a,spin} (a = yaw, 0 faces +x, PI/2 faces north). */
function seqPathLen(P){let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L;}
function seqPathAt(P,s){for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=l||i===P.length-1){const k=l>0?clamp(s/l,0,1):1;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];}s-=l;}return P[P.length-1].slice();}
function seqCarSet(c,x,z,a){const d=Math.hypot(x-c.x,z-c.z);if(c.h!==undefined&&c.v!==undefined){c.h=a+Math.PI/2;c.wr=(c.wr||0)-d/0.25;}else{c.a=a;c.spin=(c.spin||0)+d*3.2;}c.x=x;c.z=z;}
/* the car faces along the path a little ahead of where it is, so corners come out as smooth turns */
function seqCarAt(st,s){const P=st.path,L=st.L,q=seqPathAt(P,s),ah=seqPathAt(P,Math.min(L,s+0.9)),bh=seqPathAt(P,Math.max(0,s-0.3));let dx=ah[0]-bh[0],dz=ah[1]-bh[1];
 if(Math.hypot(dx,dz)<1e-4){const n=P.length,a=P[n-2]||P[0],b=P[n-1];dx=b[0]-a[0];dz=b[1]-a[1];}seqCarSet(st.car,q[0],q[1],Math.atan2(-dz,dx));}
/* the auto-walk shoulders swinging doors open the way a walking player would */
function seqDoors(g,p,dx,dz){for(const d of g.doors||[]){if(d.kind==='slide'||Math.abs(d.w)>1)continue;const e=doorEnd(d),mx=(d.hx+e[0])/2,mz=(d.hz+e[1])/2;if(Math.hypot(mx-p.x,mz-p.z)>0.95)continue;
 const a=d.base+d.th,s=Math.sign(-Math.sin(a)*dx+Math.cos(a)*dz)||1;d.w=s*6;d.pusher='p';sfx('door',0.5);}}
/* scripted walks set the velocity too: the character models pick the walk cycle (and its stride) from vx/vz, so a walk without it slides */
function walkVel(p,vx,vz){p.vx=vx;p.vz=vz;}
/* one frame of walking toward q at speed sp; true once there */
function autoWalk(p,q,sp,dt){const dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz);if(d<0.02){walkVel(p,0,0);return true;}const m=Math.min(d,sp*dt);
 p.x+=dx/d*m;p.z+=dz/d*m;p.a=Math.atan2(dx,dz);p.walk=(p.walk||0)+m*9;walkVel(p,dx/d*sp,dz/d*sp);return m>=d-1e-6;}
function startSeq(steps,done,keep){const g=G;g.seq={t:0,i:0,st:0,steps,done:done||null,keep:!!keep,rel:false};g.card=null;g.hideP=steps[0]&&steps[0].k==='hide';g.hubDone=g.hubDone||false;
 $('banner').classList.remove('on');$('bSkip').innerHTML='SKIP<span class="kbhint"> (ENTER)</span><span class="padhint"> (A)</span>';return g.seq;}
function seqStep(g,s,dt){const S=g.seq,p=g.player;
 switch(s.k){
  case 'hide':g.hideP=true;if(p)walkVel(p,0,0);if(!s.quiet)sfx('door');return true;
  case 'card':g.card={t1:s.t1,t2:s.t2,t0:S.t};return true;
  case 'wait':return S.st>=s.dur;
  case 'drive':{if(g.hideP&&s.car)g.inCar=s.car;if(s.L===undefined){s.L=seqPathLen(s.path);if(s.sfx!==false)arriveSfx();}const u=Math.min(1,S.st/s.dur),e=s.ease==='in'?u*u:s.ease==='out'?1-Math.pow(1-u,3):u*u*(3-2*u);seqCarAt(s,e*s.L);return u>=1;}
  case 'walk':{if(!p)return true;s.j=s.j||0;const sp=s.sp||2.6;let left=sp*dt;while(left>1e-6&&s.j<s.path.length){const q=s.path[s.j],dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz);
    if(d>1e-4){p.a=Math.atan2(dx,dz);seqDoors(g,p,dx/d,dz/d);walkVel(p,dx/d*sp,dz/d*sp);}const m=Math.min(d,left);if(d>1e-4){p.x+=dx/d*m;p.z+=dz/d*m;}p.walk=(p.walk||0)+m*9;left-=m;if(m>=d)s.j++;}
   if(s.j>=s.path.length||S.st>(s.max||9)){seqEnd(g,s);return true;}return false;}
  /* getting in: the door swings open, you step into the doorway and drop out of sight, the door shuts behind you */
  case 'in':{const c=s.car;if(!c||!p){g.hideP=true;return true;}
   if(!s.ph){s.ph=1;s.t=0;carDoorOpen(c,s.side);walkVel(p,0,0);p.a=Math.atan2(c.x-p.x,c.z-p.z);}s.t+=dt;
   if(s.ph===1){if(c.dr.t>=0.8||s.t>0.6){s.ph=2;s.t=0;s.seat=carPt(c,s.side,0.34,s.along||-0.15);}return false;}
   if(s.ph===2){if(autoWalk(p,s.seat,1.7,dt)||s.t>0.6){walkVel(p,0,0);g.hideP=true;g.inCar=c;carDoorClose(c);s.ph=3;s.t=0;}return false;}
   return c.dr.t<=0&&s.t>0.12;}
  /* getting out: the door opens, you step out of the doorway to `at`, and the door swings shut on its own while you walk on */
  case 'out':if(!s.car){g.hideP=false;if(p){p.x=s.at[0];p.z=s.at[1];if(s.a!==undefined)p.a=s.a;}if(!s.quiet)sfx('door');return true;}
   {const c=s.car;if(!p){g.hideP=false;return true;}
   if(!s.ph){s.ph=1;s.t=0;s.side=carSideOf(c,s.at[0],s.at[1]);const k=carAxes(carYaw(c));s.along=clamp((s.at[0]-c.x)*k.fx+(s.at[1]-c.z)*k.fz,-0.35,0.2);carDoorOpen(c,s.side);}s.t+=dt;
   if(s.ph===1){if(c.dr.t>=0.8||s.t>0.6){s.ph=2;s.t=0;const q=carPt(c,s.side,0.34,s.along);g.hideP=false;g.inCar=null;p.x=q[0];p.z=q[1];}return false;}
   if(autoWalk(p,s.at,1.9,dt)||s.t>0.8){p.x=s.at[0];p.z=s.at[1];if(s.a!==undefined)p.a=s.a;walkVel(p,0,0);carDoorClose(c);return true;}return false;}
  case 'say':{const n=s.n;if(n){n.said=true;g.talkT=s.lines.length*1.5+0.4;const qg=g.quipGen=(g.quipGen||0)+1;s.lines.forEach((ln,i)=>setTimeout(()=>{if(G===g&&g.quipGen===qg)popup(n.x,n.z,ln,'#ffe9a8');},i*1500));}return true;}
  case 'call':return s.fn()!==false;}
 return true;}
/* where a step leaves the world when it is skipped (and where a finished walk ends) */
function seqEnd(g,s){const p=g.player;
 if(s.k==='hide'){g.hideP=true;if(p)walkVel(p,0,0);}
 else if(s.k==='in'){g.hideP=true;g.inCar=s.car||null;if(p)walkVel(p,0,0);carDoorShut(s.car);}
 else if(s.k==='drive'){if(g.hideP&&s.car)g.inCar=s.car;if(s.L===undefined)s.L=seqPathLen(s.path);seqCarAt(s,s.L);}
 else if(s.k==='out'){g.hideP=false;g.inCar=null;if(p){p.x=s.at[0];p.z=s.at[1];if(s.a!==undefined)p.a=s.a;walkVel(p,0,0);}carDoorShut(s.car);}
 else if(s.k==='walk'&&p){const n=s.path.length,q=s.path[n-1],o=n>1?s.path[n-2]:[p.x,p.z];if(Math.hypot(q[0]-o[0],q[1]-o[1])>1e-4)p.a=Math.atan2(q[0]-o[0],q[1]-o[1]);p.x=q[0];p.z=q[1];if(s.face!==undefined)p.a=s.face;s.j=n;walkVel(p,0,0);}
 else if(s.k==='say'&&s.n)s.n.said=true;}
function seqFinish(g){const S=g.seq;if(!S)return;if(S.keep){S.i=S.steps.length;return;}g.seq=null;g.card=null;g.trigLock=true;
 $('bSkip').innerHTML=(HUBMODE==='home'?'GO SOMEWHERE':HUBMODE==='arrive'?'SKIP TO YOUR APARTMENT':HUBMODE==='in'?'SKIP TO McWEY':HUBMODE==='cruise'?'SKIP THE DRIVE':'SKIP TO YOUR CAR')+'<span class="kbhint"> (TAB)</span><span class="padhint"> (Y)</span>';
 if(S.done)S.done(g);}
function seqSkip(){const g=G,S=g&&g.seq;if(!S||S.i>=S.steps.length)return;
 while(S.i<S.steps.length){const s=S.steps[S.i++];if(s.k==='call'){s.fn();if(G!==g)return;continue;}if(s.k==='card')continue;seqEnd(g,s);}
 seqFinish(g);}
function updateSeq(dt){const g=G,S=g.seq;S.t+=dt;S.st+=dt;
 const inp=!!(pressed.perk||pressed.grab||mouse.down||keys.Enter||keys.Space),tap=!!(g.click||S.tap);g.click=null;S.tap=false;
 if(!S.rel){if(!inp)S.rel=true;}else if((inp||tap)&&S.t>0.35&&S.i<S.steps.length){pressed.perk=pressed.grab=false;mouse.down=false;keys.Enter=keys.Space=false;seqSkip();return;}
 for(let n=0;n<12&&S.i<S.steps.length;n++){const s=S.steps[S.i];if(!seqStep(g,s,dt))break;if(G!==g)return;S.i++;S.st=0;}
 if(S.i>=S.steps.length&&!S.keep)seqFinish(g);}
/* the camera stays on the parking spot while a car pulls up (so it never looks at the void past the map edge), and on the car when it leaves */
function seqCam(dt){const g=G,S=g.seq,s=S&&S.steps[Math.min(S.i,S.steps.length-1)];let tx,tz;
 if(s&&s.k==='drive'){const c=s.car;if(s.camEnd){const e=s.path[s.path.length-1];tx=e[0];tz=e[1];}else{tx=Math.max(c.x,s.camMin===undefined?-1e9:s.camMin);tz=c.z;}}
 else if(g.player){tx=g.player.x;tz=g.player.z;}else return;
 const k=1-Math.exp(-dt*3);g.cam.x+=(tx-g.cam.x)*k;g.cam.z+=(tz-1-g.cam.z)*k;}
function seqCamTo(g,x,z){g.cam.x=x;g.cam.z=z-1;}
/* letterbox bars, plus the travel card when there is one */
function drawSeqHUD(c,g,u){const S=g.seq,k=clamp(S.t/0.45,0,1),bh=Math.round(vh*0.1*k);c.fillStyle='#000';c.fillRect(0,0,vw,bh);c.fillRect(0,vh-bh,vw,bh);
 const C=g.card;if(!C)return;const a=clamp((S.t-C.t0)/0.5,0,1),y=vh-bh-64*u;c.globalAlpha=a;c.fillStyle='#ff5fb8';c.fillRect(vw/2-70*u,y-8*u,140*u,2*u);
 c.font=PXF(15*u);txt(c,C.t1,vw/2,y,'#ff5fb8','center',15*u);c.font=VTF(24*u);txt(c,C.t2,vw/2,y+24*u,'#ffd36b','center',24*u);c.globalAlpha=1;}

/* ---- leaving by car: walk to the driver's door, get in, pull out and drive off, then the next place loads ---- */
function departCar(g){if(!g)return null;if(g.def.hub==='drive'&&g.parked)return g.pcar;return g.hcar||g.park||null;}
function departTo(go,t1,t2){const g=G;if(!g||!g.def.hub||g.seq||!g.player||fading)return fadeTo(go);const c=departCar(g);if(!c)return fadeTo(go);
 const p=g.player,heli=c===g.park&&rideHeli(),a=c.h!==undefined&&c.v!==undefined?c.h-Math.PI/2:(c.a||0),fx=Math.cos(a),fz=-Math.sin(a),sx=-fz,sz=fx,
  side=((p.x-c.x)*sx+(p.z-c.z)*sz)>=0?1:-1,door=[c.x+sx*side*0.72-fx*0.15,c.z+sz*side*0.72-fz*0.15],far=Math.hypot(door[0]-p.x,door[1]-p.z),
  steps=[{k:'walk',path:[door],sp:3.2,max:Math.min(6,far/3.2+0.6)},heli?{k:'hide'}:{k:'in',car:c,side},{k:'card',t1,t2},{k:'wait',dur:0.25}];
 if(heli)steps.push({k:'wait',dur:1.4});
 else steps.push({k:'drive',car:c,path:departPath(g,c,a),dur:2.1,ease:'in'});
 steps.push({k:'call',fn:()=>fadeTo(go)});g.hubDone=true;startSeq(steps,null,true);return true;}
/* out of the bay or off the kerb and away down the road */
function departPath(g,c,a){const x=c.x,z=c.z;
 if(g.def.hub==='drive')return[[x,z],[x+2.4,z+0.5],[x+5.2,8.5],[x+24,8.5]];
 if(g.lot)return venueDepartPath(g,c);if(g.mansion)return mvDepartPath(c);if(g.rhome){const rp=rhDepartPath(g,c);if(rp)return rp;}const fx=Math.cos(a),fz=-Math.sin(a);if(g.club)return[[x,z],[x+fx*3,z+fz*3+0.7],[x+fx*24,z+fz*24+0.7]];return[[x,z],[x+fx*24,z+fz*24]];}
/* ---- pulling up at Nine's or the club: drive in along the street, park, walk to the door ---- */
function hubArrive(g){if(!g||g!==G||!g.park||!g.player||rideHeli())return;const c=g.park,p=g.player,x1=c.x,z=c.z,end=[p.x,p.z];c.a=0;c.spin=0;seqCamTo(g,x1,z);
 const lot=!!g.lot;startSeq([{k:'hide',quiet:1},{k:'drive',car:c,path:lot?venueArrivePath(g,c):[[x1-15,z],[x1,z]],dur:lot?2.8:2.3,ease:'out',camEnd:1},{k:'wait',dur:0.3},{k:'out',car:c,at:lot?[x1-0.25,z-0.72]:[x1-0.25,z+0.68],a:lot?Math.PI:0},{k:'walk',path:[end],max:5}],g=>{if(g.def===HUBS.club)banner('VELVET PALMS','Tip the dancers · talk to Tony');else if(g.def===HUBS.mall)mallHello(g);else if(g.casino)casHello(g);else banner("NINE OF NINE'S",'Exotic machinery of death');});}

/* ---- coming home ---- */
/* Room 14: the car pulls into the motel lot; you walk through the gap in the patio rail and in by the back door.
   The Studio: you pull up outside The Seabreeze, the doorman and the concierge greet you, and the lobby elevator takes you up to 3.
   The Penthouse: the car rolls down into Coral Tower's private garage, and the private elevator goes from P1 to 69, opening on the entrance hall. */
const HOME_ARRIVE={1:{hub:'slobby'},2:{hub:'garage'}};
function goHome(){arm();if(invHome())return;empNews();tenNews();const h=myProg().home||0;if(HOME_ARRIVE[h]){loadHub(HOME_ARRIVE[h].hub,'arrive');return;}loadHub('home'+h,'home');homeArrive(G);}
const HOME0_CAR={x:13.0,z:2.2,a:0};
function homeCar(g){if(g.home!==0)return;const c=HOME0_CAR;g.hcar={x:c.x,z:c.z,a:c.a,spin:0};g.solids=g.solids||[];g.solids.push({x:c.x,z:c.z,w:2.35,d:1.05});
 g.trigs.push({x:c.x-0.5,z:c.z+0.78,t:'leave'});g.car={x:c.x,z:c.z};}
function homeArrive(g){if(g&&g.home===3)return mansionArrive(g);if(g&&g.rhome)return rhArrive(g);if(!g||g.home!==0||!g.hcar)return;const c=g.hcar,c0=HOME0_CAR;seqCamTo(g,c0.x,c0.z+1);
 startSeq([{k:'hide',quiet:1},{k:'card',t1:'SUNSET MOTEL',t2:'ROUTE 1 · ROOM 14'},{k:'drive',car:c,path:[[-7,c0.z],[c0.x,c0.z]],dur:2.6,ease:'out',camEnd:1},{k:'wait',dur:0.35},
  {k:'out',car:c,at:[c0.x-0.3,c0.z+0.72],a:0},{k:'walk',path:[[12.3,3.6],[11.9,4.5],[11.5,6.3],[11.5,7.5],[11.5,8.8]],face:0}],g=>homeBanner(g));}
/* stepping out of your own building's elevator into the corridor (studio, floor 3) or the entrance hall (penthouse, floor 69) */
const HOME_LIFT={1:{at:[9.7,23],path:[[12.4,23],[15.5,22.7],[15.5,21.5],[15.5,20.2]],title:'THE SEABREEZE',from:3,to:1},2:{at:[12.7,23],path:[[14.8,22.9],[15.9,22.5]],title:'CORAL TOWER',from:69,to:'P1'}};
function enterHomeByLift(t){loadHub('home'+t,'home');const g=G,L=HOME_LIFT[t],p=g.player;if(!L||!p)return;p.x=L.at[0];p.z=L.at[1];p.a=Math.PI/2;seqCamTo(g,p.x+1,p.z);sfx('ding');
 startSeq([{k:'walk',path:L.path,face:Math.PI,sp:2.4}],g=>homeBanner(g));}
/* the lobby and the garage: what each place has in it beyond the map, and the scene that plays when you get there */
function slobbySetup(g){g.slob=1;g.lights.push({x:10,y:1.7,z:6.6,r:5,c:[1,0.78,0.6]},{x:16,y:1.6,z:2.9,r:5,c:[0.9,0.8,0.65]},{x:17.5,y:1.5,z:5,r:5,c:[0.8,0.55,0.7]},{x:10,y:1.4,z:8.6,r:4,c:[0.3,0.9,1]});
 for(let x=0;x<g.W;x++)g.deco.push({t:'cline',x,z:10});g.deco.push({t:'awning',x:10,z:8,fx:10,w:3.2,c:hex(0x2bb7b9)},{t:'carpet',x:10,z:8,fx:10,w:2});
 g.car={x:10,z:9.55};}
function garageSetup(g){g.garage={bar:0};const W=g.W;for(const z of [7,8]){const i=z*W;g.wh[i]=0.02;g.wallT[i]=g.topT[i]=7;}
 g.lights.push({x:4,y:2,z:5,r:6,c:[0.65,0.8,1]},{x:11,y:2,z:5,r:6,c:[0.65,0.8,1]},{x:18,y:2,z:5,r:6,c:[0.65,0.8,1]},{x:12,y:2,z:9,r:7,c:[0.55,0.7,0.95]},{x:2,y:1.4,z:8,r:4,c:[1,0.35,0.2]});
 g.parkedCars=[{x:5.5,z:5.75,c:[0.95,0.95,0.92]},{x:11,z:5.75,c:[0.08,0.08,0.1]}];g.solids=g.solids||[];for(const q of g.parkedCars)g.solids.push({x:q.x,z:q.z,w:1.05,d:2.35});
 g.car={x:17.5,z:5.75};}
function arriveHubSetup(g,name){const p=g.player;g.hideP=true;if(name==='slobby'){const c=g.hcar={x:-6,z:9.55,a:0,spin:0};g.solids=g.solids||[];g.solids.push({x:10,z:9.55,w:2.35,d:1.05});
  const cc=g.npcs.find(n=>n.kind==='concierge');seqCamTo(g,10,8.5);
  startSeq([{k:'hide',quiet:1},{k:'card',t1:'THE SEABREEZE',t2:'OCEAN DRIVE · HOME'},{k:'drive',car:c,path:[[-6,9.55],[10,9.55]],dur:2.5,ease:'out',camEnd:1},{k:'wait',dur:0.3},
   {k:'out',car:c,at:[9.7,8.85],a:Math.PI},{k:'walk',path:[[10,8.2],[10,7.4],[10,6.0]],sp:2.3},{k:'say',n:cc,lines:NPCLINES.concierge[0]}],g=>{g.obj='TAKE THE ELEVATOR UP TO YOUR FLOOR';banner('THE SEABREEZE','Your apartment is on the 3rd floor');});}
 else if(name==='garage'){const c=g.hcar={x:-9,z:8.1,a:0,spin:0};g.solids=g.solids||[];g.solids.push({x:17.5,z:5.75,w:1.05,d:2.35});seqCamTo(g,8,8);
  startSeq([{k:'hide',quiet:1},{k:'card',t1:'CORAL TOWER',t2:'PRIVATE GARAGE · LEVEL P1'},{k:'drive',car:c,path:[[-9,8.1],[12.6,8.1],[15.6,7.7],[17.2,6.7],[17.5,5.75]],dur:4.2,ease:'inout',camMin:8},{k:'wait',dur:0.35},
   {k:'out',car:c,at:[16.75,5.6],a:-Math.PI/2},{k:'walk',path:[[16.3,6.3]],sp:2.2}],g=>{g.obj='TAKE THE PRIVATE ELEVATOR TO 69';banner('CORAL TOWER','Private elevator to the penthouse, floor 69');});}
 else g.hideP=false;
 if(p)p.a=Math.PI;const lt=g.trigs.filter(t=>t.t==='lift');if(lt.length)g.car={x:lt.reduce((a,t)=>a+t.x,0)/lt.length,z:lt[0].z};return true;}
/* the lobby elevator: up to the apartment, and the skip button goes straight there */
function liftUp(){const L=G&&G.def.lift;if(!L)return false;sfx('ding');return fadeTo(()=>enterElevator(false,{from:L.from,to:L.to,title:L.title,dur:L.dur,then:()=>enterHomeByLift(L.home)}));}
/* walking out of a home asks where to: the next job, McWey, a shop. Backing out of the menu leaves you standing by the door,
   and the door waits until you have walked off it before it asks again */
function homeLeave(){const g=G;g.trigLock=true;openCarMenu();return false;}
function drawSlobby(B,g){/* the concierge desk top with a bell and the guest book, the elevator call panel and floor lights, a rug, the street kerb */
 B.box(TRS(5.5,0.96,4.5,0,3.1,0.05,0.95),[0.97,0.97,0.96],false,TUV[63]);B.box(TRS(5.5,0.93,4.5,0,3.14,0.03,0.99),GOLD);B.box(TRS(6.6,1.02,4.4,0,0.12,0.07,0.12),GOLD);
 B.box(TRS(4.6,1.0,4.45,0.2,0.42,0.03,0.3),[0.95,0.92,0.82]);B.box(TRS(5.5,0.6,4.99,0,2.9,0.5,0.02),[0.17,0.72,0.73]);
 B.box(TRS(13.7,0.7,2.04,0,0.12,0.22,0.04),GOLD);B.box(TRS(13.7,0.74,2.07,0,0.05,0.05,0.02),[1,0.8,0.3],true);
 for(let i=0;i<4;i++)B.box(TRS(14.5+i,1.05,2.05,0,0.3,0.05,0.02),[1,0.75,0.35],true);
 B.box(TRS(10,0.008,5.2,0,2.6,0.012,2.6),[0.12,0.5,0.52]);B.box(TRS(10,0.01,5.2,0,2.3,0.012,2.3),[0.62,0.42,0.5]);
 for(let x=1;x<g.W-1;x++)B.box(TRS(x+0.5,0.06,9.02,0,1.0,0.12,0.06),[0.78,0.76,0.72]);}
function drawGarage(D,g,F){const B=F===undefined?D:F,gr=g.garage,c=g.hcar,T=g.T,Y=[1,0.82,0.1],K=[0.08,0.08,0.09],WL=[0.86,0.86,0.82];
 /* the barrier arm moves; everything else goes into the fixed batch F once (see drawHubDyn) */
 {const near=!!c&&c.x>-5&&c.x<4;gr.bar=clamp(gr.bar+(near?0.05:-0.03),0,1);const ang=gr.bar*1.35,px=1.7,pz=9.0;
  for(let i=0;i<5;i++){const r=0.2+i*0.38,m=A.mul(A.mul(A.T(px,0.92,pz),A.RX(ang)),A.T(0,0,-r));D.box(A.mul(m,A.S(0.07,0.07,0.38)),i%2?[0.95,0.95,0.92]:[0.85,0.1,0.12]);}}
 if(!B)return;
 /* the ramp mouth: dark walls and a lintel, a red/white barrier arm that swings up as your car comes in */
 for(const z of [6.95,9.05])B.box(TRS(-1.6,0.55,z,0,3.4,1.1,0.12),[0.2,0.2,0.22]);B.box(TRS(0.15,1.08,6.95,0,0.1,0.06,0.14),Y,true);B.box(TRS(0.15,1.08,9.05,0,0.1,0.06,0.14),Y,true);
 B.box(TRS(-3.4,0.01,8,0,3.0,0.01,2.0),[0.02,0.02,0.03]);
 B.box(TRS(1.7,0.5,9.0,0,0.22,1.0,0.22),Y);
 /* bay lines, a reserved sign on your bay, pillar stripes, the lane arrows */
 for(const x of [3.5,8.5,14.5,20.5])B.box(TRS(x,0.006,6,0,0.07,0.01,2.1),WL);for(const x of [8.5,14.5])B.box(TRS(x,0.006,10,0,0.07,0.01,1.8),WL);
 B.box(TRS(17.5,0.007,4.75,0,1.4,0.012,0.4),[0.95,0.8,0.25],true);
 for(const x of [3.5,8.5,14.5,20.5])for(const z of [4.5,10.5])for(const y of [0.18,0.42])B.box(TRS(x,y,z,0,1.03,0.1,1.03),y<0.3?Y:K);
 for(let x=3;x<22;x+=4)for(const s of [-1,1])B.box(TRS(x+0.2+s*0.18,0.006,8+s*0.18,s*0.7,0.42,0.008,0.08),WL);
 for(const q of g.parkedCars)carCache(B,'lambo|'+q.c,q.x,q.z,1,q.s?-Math.PI/2:Math.PI/2,0,(K,x,z,sc,a,sp)=>drawLambo(K,x,z,sc,a,q.c,sp));
 /* the private elevator: a gold surround and a lit 69 over the doors */
 B.box(TRS(13,1.08,2.04,0,4.2,0.1,0.06),GOLD);B.box(TRS(13,1.08,2.08,0,0.9,0.06,0.02),[1,0.82,0.4],true);for(const x of [10.96,15.04])B.box(TRS(x,0.55,2.05,0,0.08,1.1,0.08),GOLD);
 B.box(TRS(15.5,0.7,2.04,0,0.12,0.22,0.04),GOLD);B.box(TRS(15.5,0.74,2.07,0,0.05,0.05,0.02),[1,0.3,0.2],true);B.box(TRS(13,0.007,2.75,0,4.2,0.012,1.4),[0.55,0.04,0.12]);}
function npcStep(dt){const g=G,p=g.player;if(g.talkT>0)g.talkT-=dt;const vi=Math.min(3,VISIT.debrief===null?0:VISIT.debrief+1);
 for(const n of g.npcs){if(n.kind==='guest'&&g.club){if(!n.busy)clubWalk(n,dt,g,p);}else if(n.kind==='guest'&&g.mall)mallWalk(n,dt,g,p);else if((n.kind==='guest'||n.kind==='pgirl')&&!n.bed&&!n.tub&&!n.massage)guestStep(n,dt,g,p);else if(n.cast)castStep(n,dt,g,p);if(n.kind==='dancer'||n.kind==='sdancer'||n.kind==='patron')continue;const dx=p.x-n.x,dz=p.z-n.z,d=Math.hypot(dx,dz);
  if(d<(n.kind==='guest'||(n.cast&&(n.vx||n.vz))?1.6:3)){const ta=Math.atan2(dx,dz);n.a+=clamp(angDiff(n.a,ta),-4*dt,4*dt);}else if(n.kind!=='guest')n.a+=clamp(angDiff(n.a,n.a0),-2*dt,2*dt);if(n.seat)n.a=n.a0+clamp(angDiff(n.a0,n.a),-0.9,0.9);
  if(d<2.2&&!n.said&&!(g.talkT>0)&&(NPCLINES[n.kind]||HOME_NPC_LINES[n.kind]||n.kind==='recep'||n.kind==='hguard')){n.said=true;const L=n.kind==='recep'&&RECEP_GRADE[VISIT.grade]?RECEP_GRADE[VISIT.grade]:n.kind==='hguard'?[hguardLine()]:n.gf?[gfLine(n)]:HOME_NPC_LINES[n.kind]?[storyPick(n.kind,HOME_NPC_LINES[n.kind])]:(NPCLINES[n.kind][vi]||NPCLINES[n.kind][0]);g.talkT=L.length*1.5+0.4;const qg=g.quipGen=(g.quipGen||0)+1;let t=0;for(const line of L){setTimeout(()=>{if(G===g&&g.quipGen===qg)popup(n.x,n.z,line,'#ffe9a8');},t);t+=1500;}}
  if(d<n.r+p.r&&d>1e-4){const k=(n.r+p.r-d);p.x+=dx/d*k;p.z+=dz/d*k;}}}
let ENG=null;
function engineOn(on){if(!AC)return;if(!ENG){if(!on)return;const o1=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),gg=AC.createGain();o1.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=500;gg.gain.value=0;o1.connect(f);o2.connect(f);f.connect(gg);gg.connect(sfxG);o1.start();o2.start();ENG={o1,o2,f,g:gg,on:false};}
 if(ENG.on!==on){ENG.on=on;ENG.g.gain.setTargetAtTime(on?0.05:0,AC.currentTime,0.15);}
 /* a silent engine still costs the audio thread its oscillators every sample: once it has faded out, it is stopped and built again next drive */
 if(!on){const E=ENG,t=AC.currentTime+1;ENG=null;try{E.o1.stop(t);E.o2.stop(t);}catch(e){}}}
function engineRev(v,boost){if(!ENG)return;const fr=42+Math.abs(v)*8.5+(boost?12:0);ENG.o1.frequency.setTargetAtTime(fr,AC.currentTime,0.06);ENG.o2.frequency.setTargetAtTime(fr*0.501,AC.currentTime,0.06);ENG.f.frequency.setTargetAtTime(350+Math.abs(v)*95,AC.currentTime,0.06);}
Object.assign(SFX,{horn:(t,v=1)=>{tone(t,0.35,'square',392,392,0.08*v);tone(t,0.35,'square',494,494,0.06*v);},ding:(t)=>{tone(t,0.9,'sine',1318,1318,0.18);tone(t+0.22,1.1,'sine',1046,1046,0.16);},
 crash:(t)=>{noise(t,0.35,'lowpass',2600,200,0.9);pb(GB.chop,t,0.6,0.7);tone(t,0.25,'sine',80,30,0.8);}});
function updateDrive(dt){const g=G,c=g.pcar,p=g.player;carStep(g,c,carInput(c),dt);const fx=Math.sin(c.h),fz=Math.cos(c.h);
 trafficMove(g,dt);carVsTraffic(g,dt);
 engineRev(c.v,g.turbo);copTick(dt);}
/* Fixed hub geometry: the parts of a hub's per-frame drawing that never move (Nine's shop, the club, the garage) are built once
   into g.fixB, uploaded once and drawn every frame next to dynB, instead of being rebuilt and re-uploaded every frame.
   hubFixStart returns the batch to build into when it needs (re)building, or false when it is current; hubFixEnd uploads it. */
let FIXB_LAST=null;
function hubFixStart(g){const want=g.garage||g.club||g.mansion||g.rhome||g.mcDesk||g.def===HUBS.bunker;if(!want)return undefined;const k=ENH()?1:0;
 if(g.fixB&&g.fixB.buf&&g.fixK===k)return false;
 if(FIXB_LAST&&FIXB_LAST!==g&&FIXB_LAST.fixB&&FIXB_LAST.fixB.buf){gl.deleteBuffer(FIXB_LAST.fixB.buf);FIXB_LAST.fixB.buf=null;}FIXB_LAST=g;
 if(!g.fixB||!g.fixB.buf)g.fixB=new Batch();g.fixB.reset();g.fixB.round=dynB.round;g.fixK=k;return g.fixB;}
function hubFixEnd(g,F){if(F)F.upload(true);}
function drawHubDyn(B,O){const g=G;if(g.cops)drawCops(B,g);if(g.def.hub==='cruise'){drawCruise(B,g);return;}const FX=g.def.hub==='drive'?undefined:hubFixStart(g);
 if(g.def.hub==='drive'){const c=g.pcar;if(g.parked&&rideHeli())drawHeli(B,c.x,c.z,0,g.T);else{drawRide(B,c.x,c.z,1,c.h-Math.PI/2,null,c.wr||0);if(g.player&&(g.cine?!g.cine.pout:!g.parked||(g.hideP&&g.inCar===c)))drawDriver(g,c.x,c.z,c.h-Math.PI/2);}if(myProg().boat){const T0=g.tower||g.car;drawSpeedboat(B,T0.x+1,14.3+Math.sin(g.T*1.5)*0.05,0,[1,0.3,0.75]);}if((g.parked||g.cine&&g.cine.pout)&&g.player&&!g.hideP)drawChar(IBhi,g.player);if(!(g.parked&&rideHeli()))drawRideDoor(B,c.x,c.z,c.h-Math.PI/2,c.dr);for(const t of g.traffic)if(inView(t.x,0.6,t.z,2.6))drawCar(B,t.x,t.z,t.col,t.dir,t.wr||0,undefined,1);
  if(g.car){const T0=g.tower||g.car,pcx=T0.x+4.3,pcz=T0.z+0.7;carCache(B,'lambo|red',pcx,pcz,1,0,0,(K,x,z,sc,a,sp)=>drawLambo(K,x,z,sc,a,[0.82,0.04,0.08],sp));for(const sz of [-0.36,0.36])B.box(TRS(pcx,0.14,pcz+sz,0,2.3,0.035,0.05),GOLD,true);B.box(TRS(pcx,0.05,pcz,0,2.5,0.02,0.92),[0.95,0.72,0.25],true);}
  for(const n of g.npcs)drawChar(IBhi,n);
  if(g.cine&&g.cine.shot===1){const e=g.cine.eye,tg=g.cine.tgt,zz=g.H+3.9,k=(zz-e[2])/(tg[2]-e[2]);drawRetroSun(B,e[0]+(tg[0]-e[0])*k+1.5,2.2,zz,2.0,-0.9,0.9);}
if(!g.cine&&!g.seq){const y=2.4+Math.sin(g.T*4)*0.2;B.box(A.mul(A.mul(A.T(g.car.x,y,g.car.z),A.RY(g.T*2)),A.mul(A.RX(0.785),A.S(0.45,0.45,0.45))),GOLD,true);
  for(let i=0;i<6;i++)B.box(TRS(g.car.x+Math.sin(g.T*2+i)*0.9,0.02,g.car.z+Math.cos(g.T*2+i)*0.9,0,0.25,0.01,0.25),[1,0.85,0.3],true);}}
 else{for(const n of g.npcs)drawChar(IBhi,n);if(g.player&&!g.hideP)drawChar(IBhi,g.player);if(g.park){if(rideHeli())drawHeli(B,g.park.x,g.park.z,0,g.T);else{drawRide(B,g.park.x,g.park.z,1,g.park.a||0,undefined,g.park.spin||0);if(g.hideP&&g.inCar===g.park)drawDriver(g,g.park.x,g.park.z,g.park.a||0);drawRideDoor(B,g.park.x,g.park.z,g.park.a||0,g.park.dr);}}
  if(g.hcar){drawRide(B,g.hcar.x,g.hcar.z,1,g.hcar.a||0,undefined,g.hcar.spin||0);if(g.hideP&&g.inCar===g.hcar)drawDriver(g,g.hcar.x,g.hcar.z,g.hcar.a||0);drawRideDoor(B,g.hcar.x,g.hcar.z,g.hcar.a||0,g.hcar.dr);}if(g.garage)drawGarage(B,g,FX);if(g.slob)drawSlobby(B,g);if(g.def===HUBS.bunker)drawBunker(B,g,FX);drawTapes(B,g);drawTrophies(B,g);if(g.dealer)drawDealer(B,g);if(g.up2)drawUp2(B,g);if(g.casino)casDyn(B,g);if(g.slots){if(g.home===3)drawMansion(B,g,FX);else if(g.rhome){drawRHome(B,g,FX);drawHomeX(B,g);drawLocker(B,g);}else{hlFinWrap(B,g,HB=>{drawHomeDecor(HB,g);drawHome(HB,g);});drawHomeX(B,g);drawLocker(B,g);}}if(g.club)drawClub(B,g,FX);
  if(g.tankB){const t=g.tankB;drawTankLife(B,g.T,t.x0,t.x1,(t.z0+t.z1)/2,0.08,1.35,0.35,0.9,0.4,2.15);}
  if(g.fount)drawFountainWater(B,g.fount,g.T);if(g.mcDesk)drawMcOffice(B,g,FX);if(g.tv)drawLobbyTV(B,g);if(g.lounge)drawLounge(B,g);if(g.cast)drawCast(B,g);
  if(!g.seq){const y=1.6+Math.sin(g.T*4)*0.12;B.box(A.mul(A.mul(A.T(g.car.x,y,g.car.z),A.RY(g.T*2)),A.mul(A.RX(0.785),A.S(0.22,0.22,0.22))),GOLD,true);}}
 for(const q of g.parts){if(q.bill){drawPartBill(B,q);continue;}B.box(A.mul(A.T(q.x,q.y,q.z),A.S(q.s,q.s,q.s)),q.c,q.t==='s');}hubFixEnd(g,FX);}
function drawHubHUD(c,g,u,m){if(g.cine)return;if(g.seq){drawSeqHUD(c,g,u);return;}copHUD(c,g,u);if(g.def.hub==='cruise'){cruiseHUD(c,g,u,m);radioHUD(c,g,u);return;}const d=g.def;c.font=PXF(7*u);txt(c,d.where,m,m,'#ffd36b','left',7*u);c.font=VTF(22*u);txt(c,g.obj||d.obj,m,m+10*u,'#fff','left',22*u);
 c.font=PXF(13*u);txt(c,'$'+fmt(wallet()),vw-m,m,'#7dff9a','right',13*u);if(myProg().debt>0){c.font=VTF(15*u);txt(c,'OWED TO McWEY $'+fmt(myProg().debt),vw-m,m+38*u,'#ff8a95','right',15*u);}c.font=VTF(16*u);txt(c,CHARS[selIdx].name+' LV'+myProg().lvl,vw-m,m+20*u,'#e9c7ff','right',16*u);
 const R=Math.max(44,Math.min(vw,vh)*0.13),rcx=m+R,rcy=touchMode?m+62*u+R:vh-m-R;drawRadar(c,rcx,rcy,R);
 if(d.hub==='drive'&&!g.parked){const c2=g.pcar,mph=Math.round(Math.abs(c2.v)*9);c.font=PXF(26*u);txt(c,String(mph),vw-m,vh-m-58*u,g.turbo?'#ff5fb8':'#ffd36b','right',26*u);c.font=PXF(8*u);txt(c,'MPH',vw-m,vh-m-26*u,'#e9c7ff','right',8*u);
  const bw=110*u;c.fillStyle='rgba(0,0,0,.7)';c.fillRect(vw-m-bw,vh-m-12*u,bw,6*u);c.fillStyle='#ff5fb8';c.fillRect(vw-m-bw,vh-m-12*u,bw*c2.boost,6*u);c.font=PXF(6*u);txt(c,'TURBO',vw-m-bw,vh-m-24*u,'#ff5fb8','left',6*u);}
 const s=project(g.car.x,1,g.car.z);if(s&&(s[0]<0||s[0]>vw||s[1]<0||s[1]>vh)){const cx=vw/2,cy=vh/2,a=Math.atan2(s[1]-cy,s[0]-cx),r=Math.min(vw,vh)*0.4;c.save();c.translate(cx+Math.cos(a)*r,cy+Math.sin(a)*r);c.rotate(a);c.fillStyle='#ffd36b';c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.moveTo(16*u,0);c.lineTo(-9*u,-11*u);c.lineTo(-9*u,11*u);c.closePath();c.stroke();c.fill();c.restore();}
 if(g.tv)drawTVTicker(c,g,u);if(g.range)drawRangeHUD(c,g,u,m);
 if(g.say&&g.say.t<g.say.dur){g.say.t+=1/60;drawSay(c,g.say,u);}
 if(g.ia&&g.ia.k==='talk'){const s3=project(g.ia.x,1.9,g.ia.z);if(s3){const lbl=padMode?'(A)':touchMode?'TAP':'E';c.font=VTF(12*u);const tw=c.measureText(lbl).width;c.fillStyle='rgba(10,4,18,.55)';c.fillRect(s3[0]-tw/2-4*u,s3[1]-17*u,tw+8*u,14*u);txt(c,lbl,s3[0],s3[1]-16*u,'#ffd36b','center',12*u);}}
 else if(g.ia){const s3=project(g.ia.x,1.9,g.ia.z);if(s3){c.font=VTF(18*u);const lbl=(padMode?'(A) ':touchMode?'TAP: ':'[E] / CLICK: ')+g.ia.lbl,tw=c.measureText(lbl).width;c.fillStyle='rgba(10,4,18,.85)';c.fillRect(s3[0]-tw/2-7*u,s3[1]-24*u,tw+14*u,22*u);c.fillStyle='#ffd36b';c.fillRect(s3[0]-tw/2-7*u,s3[1]-24*u,3*u,22*u);txt(c,lbl,s3[0],s3[1]-22*u,'#fff','center',18*u);}}
 drawSlapHint(c,g,u);
 c.font=VTF(18*u);for(const pp of g.popups){const s2=project(pp.x,1.6+pp.t*0.5,pp.z);if(!s2)continue;c.globalAlpha=clamp(2.2-pp.t*1.3,0,1);const tw=c.measureText(pp.txt).width;c.fillStyle='rgba(10,4,18,.75)';c.fillRect(s2[0]-tw/2-6*u,s2[1]-2*u,tw+12*u,22*u);txt(c,pp.txt,s2[0],s2[1],pp.col,'center',18*u);}c.globalAlpha=1;}
/* ---- after the briefing: lift down, your car, Nine of Nine's gun shop ---- */
let HUBMODE='in',NEXTJOB=0,MISSION='c0',JOBPICK=null; // MISSION: the job being played; JOBPICK: a non-campaign job taken from McWey's menu
function trigOn(t){return HUBMODE==='home'?t.t==='leave':HUBMODE==='arrive'?t.t==='lift':HUBMODE==='in'?t.t!=='exit'&&t.t!=='leave':HUBMODE==='out'?t.t==='exit':false;}
function hubModeSetup(name){const g=G,p=g.player;if(HUBMODE==='cruise')return true;if(HUBMODE==='home'){homeSetup(g,g.def.homeT!==undefined?g.def.homeT:+name.slice(4));return true;}if(HUBMODE==='arrive')return arriveHubSetup(g,name);
 if(HUBMODE==='out'){const el=g.trigs.filter(t=>t.t==='elevator');if(el.length&&p){p.x=el.reduce((a,t)=>a+t.x,0)/el.length;p.z=el[0].z+1.3;p.a=0;g.cam.x=p.x;g.cam.z=p.z-1;}
  g.obj='HEAD OUT TO YOUR CAR';banner('McWEY TOWER','Your car is parked outside');return true;}
 if(HUBMODE==='parked'){g.parked=true;g.tower={x:g.car.x,z:g.car.z};const c=g.pcar;c.x=g.tower.x-5.5;c.z=g.tower.z+1.05;c.h=Math.PI/2;c.v=0;
  if(p){p.x=g.tower.x;p.z=g.tower.z+0.1;p.a=Math.PI*0.75;p.vx=p.vz=0;g.cam.x=p.x;g.cam.z=p.z-1;}g.car={x:c.x,z:c.z};g.npcs=g.npcs.filter(n=>n.kind!=='valet');g.valet=null;
  g.obj='CLICK YOUR CAR';banner('OCEAN DRIVE',touchMode?'Walk to your car and tap it':'Walk to your car and click it');return true;}
 if(name==='club'){HUBMODE='bunker';clubSetup(g);return true;}
 if(name==='mall'){HUBMODE='bunker';mallSetup(g);return true;}
 if(name==='mall2'){HUBMODE='bunker';up2Setup(g);return true;}
 if(name==='casino'){HUBMODE='bunker';casSetup(g);return true;}
 if(name==='bunker'){HUBMODE='bunker';bunkerSetup(g);nineSetup(g);g.park={x:g.car.x,z:g.car.z};venueLot(g);const n=g.npcs.find(q=>q.kind==='nine');if(n){g.car={x:n.x,z:n.z};n.a=n.a0=Math.PI;}
  g.obj='SEE NINE · TRY THE RANGE';banner("NINE OF NINE'S",'Exotic machinery of death · shooting range out back');return true;}
 return false;}
function parkedStreet(dt){const g=G,p=g.player;for(const t of g.traffic){t.x+=t.dir*t.sp*dt;if(t.x>g.W+2)t.x=-2;if(t.x<-2)t.x=g.W+2;
  if(p&&Math.abs(p.x-t.x)<1.6&&Math.abs(p.z-t.z)<0.8){p.z+=Math.sign(p.z-t.z||-1)*0.12;if(!(t.honk>0)){t.honk=1.5;sfx('horn');popup(t.x,t.z,pick(['HEY!','*HONK*','WATCH IT!']),'#ffd36b');}}if(t.honk>0)t.honk-=dt;}}
function hubTargets(g){const t=[];if(g.club){if(g.club.talk)return t;t.push({k:'car',x:g.park.x,z:g.park.z,r:2.3,lbl:rideHeli()?'YOUR CHOPPER':'YOUR CAR'});for(const d of g.club.dancers)if(!d.walking&&!d.lapDance)t.push(gfReady(d.dname)?{k:'gftalk',fn:()=>gfTalk(G,d),d,x:d.x,z:d.z,r:3.1,lbl:'TALK TO '+d.dname}:{k:'tip',d,x:d.x,z:d.z,r:3.1,lbl:'THROW $100 AT '+d.dname});const v=g.club.vip;if(v.active){t.push({k:'laptip',x:v.chairX,z:v.chairZ,r:2.8,lbl:'THROW $100 AT '+v.dancer.dname+' · MOVE TO STAND UP'});return t;}if(g.club.tony)t.push({k:'tony',x:g.club.tony.x,z:g.club.tony.z,r:3.4,lbl:v.escort?'TALK TO TONY':'TONY · BOOK A VIP ROOM ($500)'});return t;}if(g.slots){trophyTargets(g,t);const o=g.slots.o;if(o)t.push({k:'catalog',x:o.x,z:o.z,r:1.9,lbl:'PHONE · FURNITURE & SIDE JOBS'});const mv=g.home===3;if(!mv||g.mfl===1){const bp=homeBedPos(g);const gs=Math.min(bedN()-1,g.npcs.filter(q=>q.kind==='pgirl').length);t.push({k:'bed',x:bp.x,z:bp.z,r:2.0,lbl:gs?'GO TO BED WITH THE GIRL'+(gs>1?'S':''):'GO TO SLEEP'});if(gs&&!g.player.bed){const B=bigBedWorld(g.home,bedN());t.push({k:'massage',fn:()=>massageStart(g),x:B.x+1.25*B.s,z:B.z,r:1.6,lbl:'GET A MASSAGE'});}}if(!mv||g.mfl===-1){const lp=homeLockerPos(g);t.push({k:'locker',x:lp.x,z:lp.z,r:1.8,lbl:'GUN LOCKER · '+myProg().locker.items.length+'/'+LOCKER_CAP});}if(mv&&!g.seatP)mansionTargets(g,t);if(g.rhome&&!g.seatP)rhTargets(g,t);const f=homeFurn();if(g.home===1&&f.hifi&&g.slots.b)t.push({k:'hifi',x:g.slots.b.x-0.4,z:g.slots.b.z+0.3,r:1.9,lbl:'HI-FI · CHANGE TRACK'});hlTargets(g,t);if(g.seatP){const u=[];seatTargets(g,u);return u;}seatTargets(g,t,homeSeats(g));return t;}const car=g.park||(g.parked?g.pcar:null);if(car)t.push({k:'car',x:car.x,z:car.z,r:2.3,lbl:rideHeli()?'YOUR CHOPPER':'YOUR CAR'});const n=g.npcs.find(q=>q.kind==='nine');if(n)t.push({k:'nine',x:n.x,z:n.z,r:2.7,lbl:'NINE OF NINE'});if(g.dealer)dealerTargets(g,t);if(g.mall)mallTargets(g,t);if(g.up2)up2Targets(g,t);if(g.casino)casTargets(g,t);if(g.mcDesk)officeTargets(g,t);if(g.def===HUBS.lobby||g.def===HUBS.office||g.def===HUBS.bunker||g.def===HUBS.mall||g.def===HUBS.mall2){const p=g.player;let nb=null,nd=1.9;if(p)for(const q of g.npcs){if(!NPC_CHAT[q.kind])continue;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<nd){nd=d;nb=q;}}if(nb)t.push({k:'talk',n:nb,x:nb.x,z:nb.z,r:1.9,lbl:'TALK'});if(g.lounge)seatTargets(g,t);}return t;}
/* a tap in a hub: the target drawn nearest the finger wins (homes pack a bar, its stools and a sofa close together), among those you
   can reach; the floating TAP prompt over the one in reach counts as that target. Returns the target, false (too far) or null. */
function hubTapPick(ts,cx,cy,p,ia){let go=null,gd=80,far=false;
 for(const t of ts){const s=project(t.x,0.8,t.z);if(!s)continue;let d=Math.hypot(s[0]-cx,s[1]-cy);
  if(t===ia){const s2=project(t.x,1.9,t.z);if(s2)d=Math.min(d,Math.hypot(s2[0]-cx,s2[1]-cy+12));}
  if(d>=80)continue;if(Math.hypot(t.x-p.x,t.z-p.z)<t.r+3){if(d<gd){gd=d;go=t;}}else far=true;}
 return go||(far?false:null);}
/* touch in a hub: USE (what is in reach, same as E / pad A) and pause; in a job the regular touch buttons have both */
function hubTouchLabel(t){let l=String(t.lbl||'USE').split(' · ')[0].replace(/^THROW \$100 AT .*/,'TIP $100');if(l.length>22)l=l.slice(0,21)+'…';return l;}
function hubTouchUI(){const el=$('hubUI'),g=G,on=!!(touchMode&&state==='play'&&g&&g.def&&g.def.hub&&!g.rangeOn&&!g.cine);if(el._on!==on){el._on=on;el.style.display=on?'block':'none';}if(!on)return;
 const b=$('bUse'),ia=!g.hubDone&&!g.seq&&g.player&&g.player.alive?g.ia:null,l=ia?hubTouchLabel(ia):'';if(b.dataset.l!==l){b.dataset.l=l;b.textContent=l;b.style.display=l?'flex':'none';}
 {const r=$('bRadio'),rv=typeof radioCar==='function'&&radioCar(g)?'flex':'none';if(r&&r.style.display!==rv)r.style.display=rv;}}
function hubInteract(){const g=G,p=g.player;if(!p||g.hubDone)return;const ts=hubTargets(g);let best=null,bd=1e9;
 for(const t of ts){const d=Math.hypot(t.x-p.x,t.z-p.z);if(d<t.r&&d<bd){bd=d;best=t;}}g.ia=best;let go=null;
 if(pressed.grab&&best){go=best;pressed.grab=false;}
 if(g.click){const cx=g.click[0],cy=g.click[1];g.click=null;const hit=hubTapPick(ts,cx,cy,p,best);if(hit===false)popup(p.x,p.z,'GET CLOSER','#ffd36b');else if(hit)go=hit;}
 if(go){mouse.down=false;if(go.fn)go.fn(go);else if(go.k==='car')openCarMenu();else if(go.k==='catalog')openStore('home');else if(go.k==='locker')openStore('locker');else if(go.k==='bed')goSleep();else if(go.k==='hifi')hifiNext();else if(go.k==='tip')tipDancer(go.d);else if(go.k==='tony'){if(g.club.vip.escort)tonyTalk();else openStore('vip');}else if(go.k==='vip_end')stopLapdance();else if(go.k==='laptip')lapTip();else if(go.k==='talk')npcTalk(g,go.n);else if(go.k==='sit'){if(go.s.tub)tubIn(g,go.s);else sitDown(g,go.s);}else if(go.k==='stand')seatUp(g);else if(go.k==='shop')openMallShop(go.shop);else if(go.k==='dir')mallDirectory();else if(go.k==='vic'||go.k==='show')openDealer(go.car);else openShop();}}
/* wallet + armory, saved per character next to lvl/xp/perks */
function arm(){const p=myProg();if(typeof p.wallet!=='number')p.wallet=0;if(p.debt===undefined){p.debt=MC_LOAN;if(p.paid===undefined)p.paid=false;}
 if(!p.cars)p.cars=['beater'];if(p.car===undefined||!CARS[p.car])p.car='beater';if(!p.carx)p.carx={};if(!p.jewel)p.jewel={};if(!p.seen)p.seen={};
 if(!p.arm)p.arm={};const a=p.arm;for(const [k,v] of Object.entries({owned:[],eq:null,mags:0,vest:0,stock:[],key:-1,met:false,jobs:0}))if(a[k]===undefined)a[k]=v;return a;}
function wallet(){arm();return myProg().wallet;}
let LASTPAY=null;
/* McWey's cut is a rate you can renegotiate (mcNegotiate): a share of every campaign take while you owe him, then a smaller partner's
   share once you're square ("you work with me"). The Lex job pays out whole, as he says it does. p.rate={debt,part} keeps each haggled rate. */
const MC_RATE={debt:{base:0.6,min:0.4,max:0.7},part:{base:0.15,min:0.05,max:0.25}},MC_STEP=0.05;
const mcKind=p=>p.debt>0?'debt':'part',mcPct=v=>Math.round(v*100)+'%';
function mcRate(p){p=p||myProg();const k=mcKind(p),R=MC_RATE[k],v=p.rate&&p.rate[k];if(k==='part'&&p.wflags&&p.wflags.mc_chair)return 0; /* you took his chair (Act 5): McWey counts your money for nothing now */return typeof v==='number'&&isFinite(v)?clamp(Math.round(v*100)/100,R.min,R.max):R.base;}
function cutOf(take){const p=myProg();arm();if(p.debt>0)return Math.min(p.debt,Math.ceil(take*mcRate(p)));return levelIdx===7?0:Math.ceil(take*mcRate(p));}
function payout(){if(!G||G.paid||!G.take&&!(MISSIONS[MISSION]&&MISSIONS[MISSION].tenant!=null))return;G.paid=1;const a=arm(),p=myProg();medsUsed(p);restUsed(p);
 /* non-campaign jobs: no cut, no debt, no story flags; only their own reward flags */
 if(!missionIsCampaign(MISSION)){p.wallet+=G.take;econBooks(p,mallRent(p));empPay(p);stkTick(p,-1);p.couchBlood=0;for(const r of MISSIONS[MISSION].rewards||[])if(r&&typeof r.flag==='string')dlgObj(p,'wflags')[r.flag]=1;if(MISSIONS[MISSION].kind==='empire')empTaken(p,MISSIONS[MISSION].front);if(MISSIONS[MISSION].kind==='heist')heistDone(G);if(MISSIONS[MISSION].kind==='invasion')invDone(p);copHeat(p,G);if(MISSIONS[MISSION].tenant!=null)G.tenPaid=tenCollect(p,MISSIONS[MISSION].tenant);saveProg();return;}
 const cut=cutOf(G.take),before=p.debt;p.debt-=cut;p.wallet+=G.take-cut;
 if(G.sjPay)p.wallet+=G.sjPay;p.gift=null;if(G.sj)p.sidejob=null;p.couchBlood=0;if(levelIdx===2)p.sharkDead=1;LASTPAY={take:G.take,cut,debt:p.debt,before,squared:false,lvl:levelIdx};
 LASTPAY.rent=mallRent(p);LASTPAY.upkeep=econBooks(p,LASTPAY.rent);LASTPAY.emp=empPay(p);LASTPAY.stk=stkTick(p,levelIdx);if(levelIdx===3)p.boat=1;if(levelIdx===4){p.suits2=1;p.suit='power';PS2C.applySuit(rideId());}if(levelIdx===5)p.heli=1;if(levelIdx>=14&&typeof act5Pay==='function')act5Pay(G,dlgObj(p,'wflags'));if(levelIdx===13&&G.jet){const w=dlgObj(p,'wflags');if(G.accident==='clean')w.vale_clean=1;else delete w.vale_clean;if(G.valeSpared)w.vale_spared=1;else delete w.vale_spared;} if(levelIdx===7){if(G.enemies.some(e=>e.boss&&!e.alive)){p.lexDead=1;delete dlgObj(p,'wflags').lex_spared;}else dlgObj(p,'wflags').lex_spared=1;p.respect=1;LASTPAY.yacht=true;LASTPAY.cleared=p.debt;p.debt=0;p.paid=true;}else if(p.debt<=0&&!p.paid){p.paid=true;LASTPAY.squared=true;}ngpFinish(p);invRoll(p);copHeat(p,G);a.jobs++;saveProg();}
 /* the kit is the only inventory: it is what you carry into a job and what you walk out with. During a job p.kit stays untouched;
    the run snapshot rewinds retries (stageKit), walking away restores entryKit, and only a finished job commits what you hold. */
 function kit(){arm();return myProg().kit;}
 function handOf(k){return k.guns[k.active]?k.active:k.guns[1-k.active]?1-k.active:k.melee?'melee':null;}
 function kitHand(k){const h=handOf(k);return typeof h==='number'?k.guns[h].type:h==='melee'?k.melee:null;}
 /* p.kit is never written during a job, so it still equals entryKit: leaving only drops the run (and with it anything picked up or set aside on the job) */
function runWalkAway(p){if(!p.run)return false;delete p.run;return true;}
 function runEnter(id){const p=myProg();arm();if(p.run&&p.run.mission!==id)runWalkAway(p);
  if(p.run)p.run.t=Date.now();else p.run={v:KIT_V,mission:id,stage:missionStart(id),entryKit:kitClone(p.kit),stageKit:kitClone(p.kit),t:Date.now()};
  const r=p.run;if(!missionVariantOK(id,r.var))r.var=missionVariant(id,missionCtx()); // chosen once per run: retries and resumes keep it
  if(!missionIsCampaign(id)&&!(Number.isInteger(r.ret)&&r.ret>=0&&r.ret<CAMPAIGN_LEN))r.ret=Number.isInteger(NEXTJOB)?NEXTJOB:Math.min(JOBS.sel,JOBS.top); // the campaign job to go back to
  saveProg();return kitClone(r.stageKit);}
 function kitFromPlay(){const g=G,pl=g.player,k=kitClone(g.live),h=g.hand,w=pl.weapon,stow=[];let hand=null;
  if(typeof h==='number')k.guns[h]=null;else if(h==='melee')k.melee=null;
  if(w&&WD[w.type]&&w.type!=='fists'){const wd=WD[w.type];
   if(wd.melee){if(k.melee&&k.melee!==w.type)stow.push({type:k.melee});k.melee=w.type;hand='melee';}
   else{const s=typeof h==='number'?h:k.guns[k.active]==null?k.active:k.guns[1-k.active]==null?1-k.active:k.active;if(k.guns[s])stow.push(k.guns[s]);
    let mag=Math.max(0,w.ammo|0);if(mag>wd.mag){poolAdd(k,wd.cal,mag-wd.mag);mag=wd.mag;}k.guns[s]={type:w.type,mag};k.active=s;hand=s;}}
  if(!k.guns[k.active]&&k.guns[1-k.active])k.active=1-k.active;
  if(k.armour)k.armour.plates=Math.max(0,Math.min(pl.kitPlates||0,pl.armor|0));
  return {kit:normKit(k),stow,hand};}
 function kitCommit(){const p=myProg(),r=p.run;if(!G||G.def.hub||!G.live||!r||r.mission!==MISSION)return false;
  const m=kitFromPlay();p.kit=m.kit;p.locker.items.push(...(r.stow||[]),...m.stow);delete p.run;saveProg();return true;}
 function applyLoadout(k){const p=G&&G.player;if(!p)return;G.live=kitClone(k);const h=G.hand=handOf(k);
  if(typeof h==='number'){const s=k.guns[h],wd=WD[s.type];p.weapon={type:s.type,ammo:s.mag};if(s.mag<=0&&isCal(wd.cal)){const n=Math.min(G.live.pool[wd.cal]|0,wd.mag);G.live.pool[wd.cal]-=n;p.weapon.ammo=n;}G.live.guns[h]=null;}
  else if(h==='melee'){p.weapon={type:k.melee,ammo:0};G.live.melee=null;}
  p.kitPlates=k.armour?k.armour.plates:0;p.armLv=k.armour?ARMOUR[k.armour.type].lv:'II';p.armor=(p.armor||0)+p.kitPlates;p.armMax=p.armor;p.armSpd=(k.armour&&ARMOUR[k.armour.type].spd)||1;
  medsApply(G,p);restApply(G,p);
  const gf=myProg().gift;if(!G.stageManaged&&gf&&WD[gf])G.items.push({x:p.x+0.7,z:p.z,type:gf,ammo:WD[gf].ammo||0,vx:0,vz:0,rot:0.6,flying:false,fresh:false,flyT:0});}
 function loadoutTxt(){const k=kit(),parts=[];for(const s of k.guns)if(s)parts.push(WD[s.type].name);if(k.melee)parts.push(WD[k.melee].name);
  const am=Object.keys(k.pool).filter(c=>k.pool[c]>0).map(c=>k.pool[c]+' '+CAL[c].name),ar=k.armour&&ARMOUR[k.armour.type];
  return 'LOADOUT: '+(parts.join(' + ')||'BARE HANDS')+(am.length?' · '+am.join(' · '):'')+(ar?' · '+ar.name+(k.armour.plates<ar.plates?' (DAMAGED)':''):'');}
/* the car menu */
function openCarMenu(){if(state!=='play'||!G)return;sfx('blip');state='carmenu';$('carWallet').textContent='WALLET $'+fmt(wallet())+(myProg().debt>0?'  ·  OWED TO McWEY $'+fmt(myProg().debt):'')+'  ·  RIDE: '+carName(myCar());$('carLoad').textContent=loadoutTxt();
 $('bCarJob').innerHTML=(mcMust()?'SEE McWEY':'NEXT JOB: '+(JOBPICK?missionName(JOBPICK):LEVELS[mcDue()?VISIT.next:NEXTJOB].name))+'<span class="kbhint"> (ENTER)</span><span class="padhint"> (A)</span>';
 $('bCarMcWey').style.display=mcMust()?'none':'';$('bCarMcWey').innerHTML='McWEY TOWER'+'<span class="kbhint"> (M)</span><span class="padhint"> (LT)</span>';
 {const eo=empOpen(),b=$('bCarEmpire');b.style.display=eo?'':'none';if(eo){const p=myProg(),inc=empIncome(p),hit=EMP_PLACES.some(f=>empRaid(f,p));b.innerHTML='THE EMPIRE &middot; '+(hit?'<span style="color:#ffd36b">UNDER ATTACK!</span>':empTitle(p)+(inc?' &middot; +$'+fmt(inc)+' A JOB':''))+'<span class="kbhint"> (E)</span><span class="padhint"> (BACK)</span>';}}$('bCarHome').style.display=HUBMODE==='home'?'none':'';$('bCarShop').style.display=G.def===HUBS.bunker?'none':'';$('bCarPhone').style.display=hasGear('phone')&&G.def!==HUBS.bunker?'':'none';$('bCarClub').style.display=G.def===HUBS.club?'none':'';$('bCarDealer').style.display=G.def===HUBS.mall?'none':'';stkCarBtn();proGate();tmapRefresh();show('sCar');}
function closeCarMenu(){if(state!=='carmenu')return;sfx('blip');state='play';show(null);}
$('bCarJob').onclick=()=>{if(state!=='carmenu'||fading)return;sfx('pick');state='play';show(null);const mc=mcDue();
 const must=mcMust();travel(must?goDrive:jobDirect,must?'McWEY TOWER':JOBPICK?missionName(JOBPICK):LEVELS[mc?VISIT.next:NEXTJOB].name,must?'THE MAN WANTS A WORD':"TONIGHT'S JOB");};
$('bCarMcWey').onclick=()=>{if(state!=='carmenu'||fading)return;sfx('pick');state='play';show(null);travel(goDrive,'McWEY TOWER',mcDue()?'THE MAN WANTS A WORD':'FIFTY-TWO FLOORS OF GOLD');};
$('bCarPhone').onclick=()=>{if(state!=='carmenu'||fading)return;sfx('ring');state='play';show(null);SHOP_REMOTE=true;openShop();};
$('bCarShop').onclick=()=>{if(state!=='carmenu'||fading)return;sfx('pick');state='play';show(null);travel(()=>{loadHub('bunker');hubArrive(G);},"NINE OF NINE'S",'EXOTIC MACHINERY OF DEATH');};
$('bCarBack').onclick=()=>closeCarMenu();
$('bCarHome').onclick=()=>{if(state!=='carmenu'||fading)return;sfx('pick');state='play';show(null);departTo(goHome,HOMEDEF[myProg().home||0].name,'HOME');};
$('bCarClub').onclick=()=>{if(state!=='carmenu'||fading)return;if(clubBanned()){sfx('blip');banner('VELVET PALMS',"Tony's bouncers won't let you in. Do another job first.");return;}sfx('pick');state='play';show(null);travel(()=>{loadHub('club');hubArrive(G);},'VELVET PALMS',"GENTLEMEN'S CLUB");};
$('bCarDealer').onclick=()=>{if(state!=='carmenu'||fading)return;sfx('pick');state='play';show(null);travel(()=>{loadHub('mall');hubArrive(G);},'BISCAYNE GALLERIA','JEWELRY · FURNITURE · REAL ESTATE · CARS');};
/* jewelry from Gold Coast Jewelers in the mall (mall.js). p.jewel[k]: true while worn, 'off' while it sits in the box. Every piece shows on the PS2 model */
const JEWEL={watch:{name:'GOLD WATCH',price:2500,desc:'Tells time. Mostly tells people you have money.'},bracelet:{name:'GOLD ID BRACELET',price:4000,desc:'Chunky links on the other wrist. Your name, engraved, misspelled.'},chain:{name:'GOLD CHAIN',price:6000,desc:'Real gold, a diamond drop. No green marks on this neck.'},
 rings:{name:'PINKY RINGS',price:9000,desc:'Two rings. One on each hand that matters.'},medal:{name:'GOLD MEDALLION',price:12000,desc:'A saint the size of a coaster, on a long chain. He protects you from good taste.'},cuban:{name:'CUBAN LINKS',price:20000,desc:'Three heavy chains. Your neck works out now.'}};
let storeFocus=0,storeMode='shop';
function openStore(mode){storeMode=mode||'shop';storeFocus=0;state='store';show('sStore');renderStore('');}
function closeStore(){if(state!=='store')return;sfx('blip');if(storeMode==='dealer'){closeDealer();return;}if(mallMode()){closeMallShop();return;}if(storeMode==='home'||storeMode==='locker'||storeMode==='vip'||storeMode==='mhire'||storeMode==='hldecor'){state='play';show(null);return;}openCarMenuForce();}
function openCarMenuForce(){state='play';openCarMenu();}
function renderStore(msg){arm();for(const id of ['stHome','stHomeH','stCars','stCarsH'])$(id).style.display='';$('stFace').style.display='none';$('stSay').style.display='none';if(storeMode==='locker')return renderLocker(msg);if(storeMode==='dealer')return renderDealer(msg);if(mallMode())return renderMallShop(msg);if(storeMode==='vip')return renderVip(msg);if(storeMode==='mhire')return mansionHireRender(msg);if(storeMode==='hldecor')return hlDecorRender(msg);const p=myProg(),id=rideId();$('stWallet').textContent='$'+fmt(p.wallet);$('stOwed').textContent=p.debt>0?'OWED TO McWEY $'+fmt(p.debt):'DEBT CLEARED';
 $('stCars').innerHTML=['beater','mid','sig'].map((k,i)=>{const c=CARS[k],own=p.cars.includes(k),cur=p.car===k,lock=c.needs&&!p.cars.includes(c.needs);const act=cur?'DRIVING':own?'DRIVE IT':lock?'NEEDS THE '+carName(c.needs):'BUY $'+fmt(c.price);
  return `<button class="scard${cur?' on':''}" data-car="${k}"${lock?' style="opacity:.55"':''}><div class="pn">${carName(k)}</div><div class="pd">${c.desc}</div><div class="sp">${act}<span class="kbhint"> (${i+1})</span></div></button>`;}).join('');
 $('stGold').innerHTML=Object.keys(JEWEL).map((k,i)=>{const j=JEWEL[k],own=!!p.jewel[k];return `<button class="scard${own?' on':''}" data-jw="${k}"><div class="pn">${j.name}</div><div class="pd">${j.desc}</div><div class="sp">${own?'WEARING IT':'BUY $'+fmt(j.price)}<span class="kbhint"> (${i+4})</span></div></button>`;}).join('');
 const hm=storeMode==='home';for(const id of ['stGold','stGoldH'])$(id).style.display=hm?'none':'';if(!hm){for(const id of ['stCars','stCarsH'])$(id).style.display='none';$('stSay').style.display='';$('stSay').textContent="Cars? Victory Vic sells those now: VICTORY MOTORS, on your car menu.";}$('stCarsH').textContent=hm?'PARTY & SIDE JOBS · ON THE ANSWERING MACHINE':'MIAMI MOTORS';
 if(hm)$('stCars').innerHTML=((p.home||0)<3?hlDecorCard():'')+hlPartyCard()+tenCards()+sjOffers().map(k=>{const j=SIDEJOBS[k],on=p.sidejob===k;return `<button class="scard${on?' on':''}" data-sj="${k}"><div class="pn">${j.name}</div><div class="pd">${j.from}: ${j.desc}</div><div class="sp">${on?'TAKEN':'TAKE · $'+fmt(sjPay(k,NEXTJOB))}</div></button>`;}).join('');$('stHomeH').textContent=hm?'FURNITURE · '+HOMEDEF[p.home||0].name:'SUNSHINE REALTY';
 document.querySelector('#sStore .shT').textContent=hm?'HOME SHOPPING':'OCEAN DRIVE SHOPPING';document.querySelector('#sStore .shS').textContent=hm?'DELIVERED WHILE YOU WAIT · NO QUESTIONS':'GOLD · HOMES · NO REFUNDS';
 $('stHome').innerHTML=hm?catOf(p.home||0).map((it,i)=>{const gn=it.k==='girls'?girlsN(homeFurn()):0,own=it.k==='girls'?gn>=GIRLS_MAX:!!homeFurn()[it.k];return `<button class="scard${own?' on':''}" data-fu="${it.k}"><div class="pn">${it.name}${it.k==='girls'?' ('+gn+'/'+GIRLS_MAX+')':''}</div><div class="pd">${it.desc}</div><div class="sp">${own?(it.k==='girls'?'HOUSE FULL':'INSTALLED'):it.k==='girls'?'HIRE ONE $'+fmt(girlPrice(it)):'BUY $'+fmt(it.price)}<span class="kbhint"> (${i+1})</span></div></button>`;}).join('')
  :HOMEDEF.map((h,i)=>{const own=(p.homes||[0]).includes(i),cur=(p.home||0)===i,lock=h.needs&&!p[h.needs];const act=cur?'LIVING HERE':own?'MOVE BACK IN':lock?(h.lockTxt||'AFTER THE SHARK IS DEAD'):'BUY $'+fmt(h.price);
   return `<button class="scard${cur?' on':''}" data-ho="${i}"${lock?' style="opacity:.55"':''}><div class="pn">${h.name}</div><div class="pd">${h.desc}</div><div class="sp">${act}<span class="kbhint"> (${i+7})</span></div></button>`;}).join('');
 $('stMsg').textContent=msg||'';const cs=document.querySelectorAll('#sStore .scard');cs.forEach((b,i)=>b.style.outline=padMode&&i===storeFocus?'3px solid #ffd36b':'');}
function buyCar(k){const p=myProg(),c=CARS[k];if(p.car===k)return renderStore('You are already driving it.');
 if(p.cars.includes(k)){p.car=k;saveProg();sfx('pick');return renderStore('Keys in hand: '+carName(k)+'.');}
 if(c.needs&&!p.cars.includes(c.needs))return renderStore('Buy the '+carName(c.needs)+' first.');if(p.wallet<c.price){sfx('blip');if(storeMode==='dealer')dealerSay(pick(VIC_POOR));return renderStore('Not enough cash. Come back richer.');}
 p.wallet-=c.price;p.cars.push(k);p.car=k;saveProg();sfx('cash');if(storeMode==='dealer')dealerSay(pick(VIC_SOLD).replace('{car}',carName(k)));renderStore('SOLD: '+carName(k)+'. The '+carName('beater')+' goes back to the Sunset Motel lot.');}
function buyJewel(k){const p=myProg(),j=JEWEL[k];if(!j)return;if(p.jewel[k]){p.jewel[k]=p.jewel[k]===true?'off':true;saveProg();sfx('pick');applyJewelLooks();PS2C.rebuild(rideId());return renderStore(p.jewel[k]===true?'You put on the '+j.name+'.':'The '+j.name+' goes back in the box.');}
 if(p.wallet<j.price){sfx('blip');if(storeMode==='jewel')return mallPoor();return renderStore('Not enough cash. Come back richer.');}
 p.wallet-=j.price;p.jewel[k]=true;saveProg();sfx('cash');if(storeMode==='jewel')mallSay(pick(MALL_SHOPS.jewel.sold));applyJewelLooks();PS2C.rebuild(rideId());renderStore('SOLD: '+j.name+'. Wear it well.');}
$('sStore').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;if(b.id==='bStoreLeave'){closeStore();return;}if(b.dataset.car)buyCar(b.dataset.car);else if(b.dataset.jw)buyJewel(b.dataset.jw);else if(b.dataset.ac)buyAcc(b.dataset.ac);else if(b.dataset.ho!==undefined)buyHome(+b.dataset.ho);else if(b.dataset.fu)buyFurn(b.dataset.fu);else if(b.dataset.sj)takeSideJob(b.dataset.sj);else if(b.dataset.ten!==undefined)tenantGo(+b.dataset.ten);else if(b.dataset.hlparty)hlThrowParty();else if(b.dataset.hlact)hlDecorClick(b.dataset.hlact);else if(b.dataset.ks)lockerStash(b.dataset.ks);else if(b.dataset.lt!==undefined)lockerTake(+b.dataset.lt);else if(b.dataset.cx)buyCarMod(b.dataset.cx);else if(b.dataset.mf){const q=b.dataset.mf.split(':');buyFurnAt(+q[0],q[1]);}else if(b.dataset.inv)buyProp(b.dataset.inv);else if(b.dataset.ts)buySuit(b.dataset.ts);else if(b.dataset.sg)buyShades(b.dataset.sg);else if(b.dataset.gear)buyGear(b.dataset.gear);else if(b.dataset.med)buyMed(b.dataset.med);else if(b.dataset.arc)arcadeCard(b.dataset.arc);else if(b.dataset.vipchat!==undefined){closeStore();tonyTalk();}else if(b.dataset.vip!==undefined)startLapdance(+b.dataset.vip);else if(b.dataset.mh!==undefined)mansionHire(+b.dataset.mh);});
function renderVip(msg){const p=myProg(),g=G;
 $('stWallet').textContent='$'+fmt(p.wallet);$('stOwed').textContent='VIP ROOM · $500';
 document.querySelector('#sStore .shT').textContent='TONY · VIP ROOMS';
 document.querySelector('#sStore .shS').textContent='PICK A GIRL · SHE WALKS YOU TO A ROOM';
 for(const id of ['stGold','stGoldH','stHome','stHomeH'])$(id).style.display='none';
 for(const id of ['stCars','stCarsH'])$(id).style.display='';
 $('stCarsH').textContent="TONIGHT'S GIRLS";
 const ds=g&&g.club?g.club.dancers:[];
 $('stCars').innerHTML=ds.map((d,i)=>`<button class="scard" data-vip="${i}"><div class="pn">${d.dname}</div><div class="pd">${d.npcVip?'In a VIP room with another guest right now.':d.walking?'Heading back to the stage.':'Private dance in a fur-lined lounge, just the two of you.'}</div><div class="pd" style="color:#ff6fae">${gfHearts(d.dname)}</div><div class="sp">BOOK · $500<span class="kbhint"> (${i+1})</span></div></button>`).join('')
  +`<button class="scard" data-vipchat="1"><div class="pn">JUST TALK</div><div class="pd">Have a drink and hear what Tony knows.</div><div class="sp">CHAT<span class="kbhint"> (${ds.length+1})</span></div></button>`;
 $('stMsg').textContent=msg||'';}
/* the apartment gun locker (W6d): what you carry is your kit for the next job; everything else waits here (LOCKER_CAP items) */
const KSLOT={g0:0,g1:1,melee:'melee',armour:'armour'};
function lockerCard(it,data,head,act){const w=it.type&&WD[it.type],k=kit();let d;
 if(it.armour){const a=ARMOUR[it.armour];d='PLATES '+it.plates+'/'+a.plates+(a.spd?' · SLOWER':'');}else if(w.melee)d='MELEE';else if(w.cal)d='MAG '+(it.mag|0)+'/'+w.mag+' · '+CAL[w.cal].name+' '+(k.pool[w.cal]|0);else d=(it.mag|0)+' LEFT';
 return `<button class="scard" ${data}>${head?`<div class="sx">${head}</div>`:''}${w?`<canvas class="sic" width="120" height="44" data-w="${it.type}"></canvas>`:''}<div class="pn">${itemName(it)}</div><div class="pd">${d}</div><div class="sp">${act}</div></button>`;}
function renderLocker(msg){const p=myProg(),k=kit(),L=p.locker.items,full=L.length>=LOCKER_CAP;
 $('stWallet').textContent='$'+fmt(p.wallet);$('stOwed').textContent='';
 document.querySelector('#sStore .shT').textContent='GUN LOCKER';document.querySelector('#sStore .shS').textContent='YOU WORK WITH WHAT YOU CARRY · THE REST WAITS HERE';
 $('stCarsH').textContent='CARRYING';$('stGoldH').textContent='IN THE LOCKER · '+L.length+'/'+LOCKER_CAP;for(const id of ['stGold','stGoldH'])$(id).style.display='';for(const id of ['stHome','stHomeH'])$(id).style.display='none';$('stHome').innerHTML='';
 const act=full?'LOCKER FULL':'PUT IN LOCKER',empty=lbl=>`<button class="scard" style="opacity:.45"><div class="pn">${lbl}</div><div class="pd">EMPTY</div></button>`;
 $('stCars').innerHTML=[0,1].map(s=>k.guns[s]?lockerCard(k.guns[s],'data-ks="g'+s+'"',k.active===s&&k.guns[1-s]?'GUN '+(s+1)+' · DRAWN FIRST':'GUN '+(s+1),act):empty('GUN '+(s+1))).join('')+
  (k.melee?lockerCard({type:k.melee},'data-ks="melee"','MELEE',act):slot3On()?empty('MELEE'):'')+(k.armour?lockerCard({armour:k.armour.type,plates:k.armour.plates},'data-ks="armour"','ARMOUR',act):empty('ARMOUR'));
 const freeGun=!k.guns[0]||!k.guns[1],ag=kitGun(k);
 $('stGold').innerHTML=L.map((it,i)=>{let o=null;if(it.armour){if(k.armour)o=ARMOUR[k.armour.type].name;}else if(WD[it.type].melee){if(k.melee)o=WD[k.melee].name;}else if(!freeGun)o=WD[ag.type].name;return lockerCard(it,'data-lt="'+i+'"',o?'SWAPS WITH '+o:'',o?'SWAP':'TAKE');}).join('')||'<div class="pd">Nothing in here yet. Guns you buy with full hands are delivered here.</div>';
 for(const cv of document.querySelectorAll('#sStore canvas.sic')){const x=cv.getContext('2d');drawIcon(x,cv.dataset.w,6,6,4.5,WD[cv.dataset.w].excl?'#ffd36b':'#f4ecff');}
 $('stMsg').textContent=msg||'';const cs=document.querySelectorAll('#sStore .scard');if(storeFocus>=cs.length)storeFocus=0;cs.forEach((b,i)=>b.style.outline=padMode&&i===storeFocus?'3px solid #ffd36b':'');}
function lockerStash(id){const p=myProg(),s=KSLOT[id];if(s===undefined)return;const it=itemOfSlot(kit(),s);if(!it)return;
 if(!kitStash(kit(),p.locker,s)){sfx('blip');return renderStore('The locker is full. Take something out or sell it at Nine\'s.');}saveProg();sfx('pick');renderStore(itemName(it)+' goes in the locker.');}
function lockerTake(i){const p=myProg(),it=p.locker.items[i];if(!it)return;if(!kitTake(kit(),p.locker,i))return;saveProg();sfx('pick');renderStore('You take the '+itemName(it)+'.');}
function storeKey(e){const c=e.code,m=/^Digit([1-9])$/.exec(c);if(c==='Escape'||c==='Backspace'){closeStore();return;}if(!m)return;const i=+m[1];if(storeMode==='locker'||storeMode==='mhire'||storeMode==='hldecor'||storeMode==='vip'){const b=document.querySelectorAll('#sStore .scard')[i-1];if(b)b.click();return;}if(storeMode==='home'){const it=catOf(myProg().home||0)[i-1];if(it)buyFurn(it.k);return;}if(storeMode==='dealer'||mallMode()){const b=document.querySelectorAll('#sStore .scard')[i-1];if(b)b.click();return;}if(i<=3)return;else if(i<=6)buyJewel(Object.keys(JEWEL)[i-4]);else buyHome(i-7);}
function storePad(dir){const cs=document.querySelectorAll('#sStore .scard');if(dir){storeFocus=(storeFocus+dir+cs.length)%cs.length;renderStore($('stMsg').textContent);}if(pdown(0)&&cs[storeFocus])cs[storeFocus].click();else if(pdown(1))closeStore();}
/* jewelry flags for the low-poly fallback looks; the PS2 models read PROG directly when rebuilt */
function applyJewelLooks(){for(const c of CHARS){const j=(PROG[c.id]&&PROG[c.id].jewel)||{},L=LOOKS[c.id],w=k=>j[k]===true;if(!L)continue;L.watch=w('watch');L.chain=w('chain')||w('cuban');L.medallion=w('medal');L.bling=w('rings');}applyShadeLooks();if(typeof applyAccLooks==='function')applyAccLooks();}
/* Felix's sunglasses on the classic model: aviators keep the gold-wire look, the rest are a coloured bar; the signature glasses/shades come back when you take them off */
const SHADE_LENS={amber:[0.55,0.32,0.08],black:[0.07,0.06,0.09],blue:[0.2,0.55,0.95],pink:[0.95,0.35,0.6],smoke:[0.22,0.22,0.26]},SHADE_FRAME={gold:[0.95,0.76,0.3],black:[0.07,0.06,0.09],white:[0.95,0.95,0.95]};
function applyShadeLooks(){if(typeof SHADES==='undefined')return;for(const c of CHARS){const L=LOOKS[c.id];if(!L)continue;if(!L._sh0)L._sh0={glasses:L.glasses,shades:L.shades,aviators:L.aviators};const k=shadesOn(PROG[c.id]),S=k&&SHADES[k];
 Object.assign(L,L._sh0);L.shadeC=null;L.shadeF=null;if(S){L.glasses=null;L.aviators=S.shape==='avi';L.shades=!L.aviators;L.shadeC=SHADE_LENS[S.lens];L.shadeF=SHADE_FRAME[S.frame];}}}
function placeOldCar(){if(G&&G.front&&G.bays){const b=G.bays.find(q=>!q.mine&&!q.car&&Math.abs(q.x-G.car.x)>4);if(b){G.oldCar={x:b.x,z:b.z,a:0};return;}}const g=G,cx=g.arrive?g.arrive.x1:g.car.x,a=g.arr,lane=(x,z)=>a&&z>=a.zT&&z<a.zT+2&&(g.carA?x>cx:x<cx),free=(x,z)=>{for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=0;dz++){const ix=Math.floor(x+dx),iz=Math.floor(z+dz);if(ix<1||iz<1||ix>=g.W-1||iz>=g.H-1||g.solid[iz*g.W+ix]||g.furn[iz*g.W+ix])return false;}return true;};
 for(const [ox,oz] of [[-3,0],[3,0],[0,2.2],[0,-2.2],[-3,2],[3,2]]){const x=cx+ox,z=g.car.z+oz;if(free(x,z)&&!lane(x,z)&&Math.hypot(x-g.player.x,z-g.player.z)>2){g.oldCar={x,z,a:0};return;}}}
function menuKey(e){const c=e.code;if(state==='store'){storeKey(e);return;}if(state==='carmenu'&&c==='KeyI'&&(!$('bCarStocks')||$('bCarStocks').style.display!=='none')){openStocks();return;}if(state==='carmenu'&&c==='KeyE'&&$('bCarEmpire').style.display!=='none'){openEmpire();return;}if(state==='carmenu'&&c==='KeyM'&&$('bCarMcWey').style.display!=='none'){$('bCarMcWey').click();return;}if(state==='carmenu'&&c==='KeyP'&&$('bCarPhone').style.display!=='none'){$('bCarPhone').click();return;}if(state==='carmenu'&&c==='KeyH'&&$('bCarHome').style.display!=='none'){$('bCarHome').click();return;}if(state==='carmenu'&&(c==='KeyD'||c==='KeyS')&&$('bCarDealer').style.display!=='none'){$('bCarDealer').click();return;}if(state==='carmenu'&&c==='KeyC'&&$('bCarClub').style.display!=='none'){$('bCarClub').click();return;}
 if(state==='carmenu'){if(tmapKey(c))return;else if((c==='KeyG'||c==='Digit2')&&$('bCarShop').style.display!=='none')$('bCarShop').click();else if(c==='Escape'||c==='Backspace')closeCarMenu();return;}
 shopKey(e);}
