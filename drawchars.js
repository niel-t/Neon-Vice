'use strict';
/* Split out of index.html's inline script (C10): drawing weapons and characters, and the briefing scene.
   Classic script: shares the page's global scope with the other game scripts, and loads in the order index.html lists them. */
if(!gl)throw new Error('no webgl');/* no WebGL: stop here too, so the page shows the one clear error instead of a chain of missing names */
/* ================= DRAW: WEAPONS & CHARACTERS ================= */
/* weapon models in weapon-local frame: grip at origin, barrel +z, up +y, metres (handguns real size, long guns ~0.85x).
   Each part is [x,y,z,sx,sy,sz,col,rx,rz,tag]: a box turned rx about x (+ tips the far end up) then rz about the barrel axis.
   tag 's' = slide (snaps back on a shot), 'p' = pump fore-end (rides back when racked). Proportions follow the real guns:
   Beretta 92F, Colt Python 6", Remington 870, side-by-side coach gun, IMI Uzi, Colt M16A1, AK-47, Desert Eagle .50, M79. */
const WC={blue:hex(0x24252b),poly:hex(0x18181b),park:hex(0x34363a),grip:hex(0x2b221d),walnut:hex(0x5c3519),rub:hex(0x111111),case:hex(0x77706a),lea:hex(0x5b3a22),ito:hex(0x262a5c)};
const wp=(x,y,z,sx,sy,sz,c,rx,rz,tag)=>[x,y,z,sx,sy,sz,c,rx||0,rz||0,tag||''];
/* round stock: a square plus the same square turned 45 degrees reads as a barrel from every side */
const wcyl=(x,y,z,d,l,c,tag)=>[wp(x,y,z,d*0.86,d*0.86,l,c,0,0,tag),wp(x,y,z,d*0.86,d*0.86,l,c,0,Math.PI/4,tag)];
const wmir=ps=>ps.flatMap(q=>q[0]?[q,[-q[0],...q.slice(1)]]:[q]);
const BERETTA=c=>wmir([
 wp(0,0.047,0.0,0.03,0.036,0.088,c,0,0,'s'),wp(0,0.039,0.099,0.03,0.02,0.11,c,0,0,'s'),wp(0,0.056,0.147,0.028,0.012,0.016,c,0,0,'s'),
 ...wcyl(0,0.054,0.095,0.017,0.11,STEEL,'s'),wp(0.0155,0.048,-0.028,0.002,0.026,0.022,DARK,0,0,'s'),
 wp(0.017,0.057,-0.032,0.005,0.008,0.014,c,0,0,'s'),wp(0,0.068,0.146,0.004,0.01,0.012,c,0,0,'s'),wp(0,0.068,-0.034,0.022,0.008,0.008,c,0,0,'s'),
 wp(0,0.017,0.082,0.026,0.014,0.13,c),wp(0,0.016,0.0,0.028,0.022,0.07,c),
 wp(0,-0.012,0.05,0.008,0.006,0.062,c),wp(0,0.001,0.08,0.008,0.028,0.006,c,-0.25),wp(0,0.0,0.04,0.006,0.022,0.006,DARK,0.3),
 wp(0,-0.045,-0.012,0.03,0.106,0.048,c,0.2),wp(0,-0.047,-0.013,0.034,0.08,0.038,WC.grip,0.2),wp(0,-0.098,-0.024,0.03,0.009,0.05,DARK,0.2),
 wp(0,0.055,-0.049,0.01,0.018,0.012,c,-0.4)]);
const WPARTS={
 pistol:BERETTA(WC.blue),
 silenced:[...BERETTA(WC.blue),...wcyl(0,0.054,0.236,0.034,0.16,DARK),wp(0,0.054,0.317,0.02,0.02,0.002,WC.rub)],
 revolver:wmir([wp(0,0.038,0.03,0.024,0.05,0.075,SILV),wp(0,0.068,0.03,0.018,0.008,0.075,SILV),...wcyl(0,0.042,0.03,0.044,0.044,SILV),
  ...wcyl(0,0.051,0.145,0.017,0.155,SILV),wp(0,0.064,0.145,0.007,0.012,0.155,SILV),wp(0,0.064,0.1,0.0075,0.006,0.018,DARK),wp(0,0.064,0.145,0.0075,0.006,0.018,DARK),wp(0,0.064,0.19,0.0075,0.006,0.018,DARK),
  wp(0,0.032,0.145,0.016,0.02,0.155,SILV),wp(0,0.051,0.2235,0.008,0.008,0.002,DARK),wp(0,0.074,0.212,0.004,0.012,0.016,SILV,-0.2),wp(0,0.074,0.0,0.012,0.006,0.012,SILV),
  wp(0,0.07,-0.016,0.008,0.024,0.012,SILV,-0.5),wp(0,0.0,0.035,0.008,0.006,0.04,SILV),wp(0,0.01,0.055,0.008,0.022,0.006,SILV),wp(0,0.008,0.028,0.005,0.02,0.005,SILV,0.3),
  wp(0,0.0,-0.012,0.022,0.04,0.035,SILV,0.35),wp(0,-0.04,-0.028,0.032,0.09,0.04,WC.walnut,0.35),wp(0.0162,-0.03,-0.024,0.002,0.012,0.012,GOLD,0.35)]),
 shotgun:wmir([wp(0,0.045,0.07,0.036,0.06,0.19,WC.blue),wp(0.0185,0.056,0.08,0.002,0.022,0.07,DARK),wp(0,0.006,0.02,0.03,0.02,0.07,WC.blue),
  wp(0,-0.012,0.03,0.008,0.006,0.06,WC.blue),wp(0,-0.002,0.058,0.008,0.024,0.006,WC.blue),wp(0,-0.002,0.03,0.005,0.018,0.005,DARK,0.3),
  ...wcyl(0,0.058,0.4,0.022,0.47,WC.blue),wp(0,0.072,0.4,0.008,0.006,0.47,WC.blue),wp(0,0.077,0.63,0.005,0.005,0.005,SILV),wp(0,0.058,0.6355,0.014,0.014,0.002,DARK),
  ...wcyl(0,0.026,0.36,0.024,0.39,WC.blue),...wcyl(0,0.026,0.562,0.027,0.02,WC.blue),
  wp(0,0.026,0.29,0.044,0.042,0.17,WOOD,0,0,'p'),...[0,1,2,3,4].map(i=>wp(0.0225,0.026,0.226+i*0.032,0.002,0.03,0.008,WC.walnut,0,0,'p')),
  wp(0,0.026,-0.085,0.034,0.052,0.13,WOOD,-0.14),wp(0,0.028,-0.25,0.038,0.05,0.21,WOOD,0.02),wp(0,-0.012,-0.295,0.037,0.07,0.15,WOOD,-0.3),wp(0,-0.008,-0.362,0.04,0.12,0.018,WC.rub,-0.06)]),
 double:wmir([wp(0,0.04,0.03,0.042,0.055,0.1,WC.case),...wcyl(0.0115,0.055,0.32,0.022,0.48,WC.blue),wp(0,0.068,0.32,0.008,0.006,0.48,WC.blue),wp(0,0.044,0.32,0.008,0.008,0.48,WC.blue),
  wp(0.0115,0.055,0.5605,0.013,0.013,0.002,DARK),wp(0,0.036,0.16,0.036,0.026,0.15,WOOD),wp(0.012,0.072,-0.012,0.006,0.022,0.012,WC.case,-0.5),wp(0,0.07,0.0,0.01,0.006,0.03,WC.case,0,0.3),
  wp(0,0.0,0.03,0.005,0.02,0.005,DARK,0.3),wp(0,0.0,0.046,0.005,0.02,0.005,DARK,0.3),wp(0,-0.012,0.04,0.008,0.006,0.06,WC.blue),
  wp(0,0.025,-0.08,0.034,0.045,0.12,WOOD,-0.1),wp(0,0.0,-0.24,0.038,0.09,0.2,WOOD,-0.05),wp(0,-0.006,-0.345,0.04,0.1,0.012,WC.rub,-0.05)]),
 smg:wmir([wp(0,0.05,0.08,0.044,0.055,0.3,WC.park),wp(0,0.08,0.08,0.04,0.008,0.28,WC.blue),...[0,1,2,3,4,5].map(i=>wp(0,0.0845,-0.02+i*0.04,0.036,0.002,0.006,DARK)),
  wp(0,0.09,0.12,0.012,0.012,0.018,WC.blue,0,0,'s'),wp(0,0.093,-0.04,0.03,0.014,0.016,WC.blue),wp(0.012,0.093,0.205,0.005,0.018,0.016,WC.blue),wp(0,0.09,0.205,0.003,0.012,0.003,WC.blue),
  ...wcyl(0,0.05,0.24,0.032,0.02,WC.blue),...wcyl(0,0.05,0.27,0.016,0.04,WC.blue),wp(0,0.05,0.2905,0.01,0.01,0.002,DARK),
  wp(0,-0.04,0.005,0.036,0.1,0.046,WC.poly,0.06),wp(0,-0.135,0.0,0.026,0.09,0.034,WC.blue,0.06),wp(0,-0.181,-0.003,0.03,0.008,0.038,WC.blue,0.06),
  wp(0,-0.012,0.06,0.008,0.006,0.07,WC.blue),wp(0,0.005,0.094,0.008,0.035,0.006,WC.blue),wp(0,0.004,0.05,0.005,0.02,0.005,DARK,0.3),
  wp(0,0.015,0.17,0.042,0.022,0.1,WC.poly),wp(0.025,0.04,0.06,0.004,0.012,0.22,WC.blue),wp(0,0.04,0.172,0.054,0.03,0.008,WC.blue),wp(0.02,0.034,0.01,0.004,0.01,0.012,WC.blue)]),
 m16:wmir([wp(0,0.025,0.03,0.03,0.045,0.17,WC.park),wp(0,0.06,0.04,0.03,0.03,0.19,WC.park),wp(0.0155,0.062,0.045,0.002,0.016,0.05,DARK),
  wp(0,0.102,0.04,0.012,0.01,0.13,WC.park),wp(0,0.085,0.1,0.012,0.03,0.014,WC.park),wp(0,0.09,-0.02,0.016,0.035,0.022,WC.park),wp(0,0.072,-0.062,0.03,0.008,0.014,WC.park),wp(0.02,0.065,-0.02,0.012,0.012,0.02,WC.park),
  wp(0,0.05,-0.16,0.034,0.05,0.21,WC.poly),wp(0,0.01,-0.2,0.034,0.05,0.15,WC.poly,-0.2),wp(0,0.025,-0.272,0.038,0.1,0.014,DARK),
  ...wcyl(0,0.06,0.225,0.046,0.19,WC.poly),...wcyl(0,0.06,0.133,0.052,0.012,WC.park),...wcyl(0,0.06,0.39,0.014,0.15,WC.park),
  wp(0,0.075,0.355,0.016,0.035,0.02,WC.park,-0.3),wp(0,0.1,0.355,0.004,0.025,0.004,WC.park),...wcyl(0,0.06,0.49,0.022,0.05,DARK),wp(0,0.06,0.5155,0.012,0.012,0.002,WC.rub),
  wp(0,0.0,0.085,0.032,0.03,0.07,WC.park),wp(0,-0.05,0.09,0.022,0.09,0.062,WC.park,-0.12),wp(0,-0.123,0.105,0.022,0.06,0.058,WC.park,-0.3),
  wp(0,-0.035,-0.025,0.028,0.08,0.034,WC.poly,0.4),wp(0,-0.005,0.02,0.008,0.005,0.06,WC.park),wp(0,0.0,0.01,0.005,0.02,0.005,DARK,0.3),wp(-0.017,0.03,-0.035,0.003,0.01,0.012,WC.park)]),
 bat:[...wcyl(0,0,-0.04,0.046,0.016,WOODL),...wcyl(0,0,0.04,0.034,0.13,DARK),...wcyl(0,0,0.15,0.031,0.12,WOODL),...wcyl(0,0,0.26,0.044,0.1,WOODL),...wcyl(0,0,0.48,0.066,0.36,WOODL),
  ...wcyl(0,0,0.67,0.058,0.02,WOODL),wp(0,0.0285,0.45,0.004,0.006,0.1,DARK)],
 knife:wmir([wp(0,0,-0.048,0.03,0.03,0.016,DARK),...wcyl(0,0,0.0,0.028,0.085,WC.lea),...[0,1,2,3].map(i=>wcyl(0,0,-0.03+i*0.02,0.03,0.004,DARK)).flat(),wp(0,0,0.05,0.016,0.052,0.008,DARK),
  wp(0,0.004,0.13,0.005,0.034,0.15,STEEL),wp(0,-0.002,0.215,0.005,0.022,0.04,STEEL,0.35),wp(0.0027,0.01,0.12,0.001,0.006,0.1,GUNL)]),
 machete:wmir([wp(0,0,0.05,0.028,0.036,0.12,DARK),wp(0.0145,0,0.03,0.002,0.008,0.008,SILV),wp(0.0145,0,0.07,0.002,0.008,0.008,SILV),
  wp(0,0.012,0.29,0.004,0.066,0.38,STEEL),wp(0,0.018,0.5,0.004,0.08,0.06,STEEL),wp(0,0.026,0.545,0.004,0.06,0.04,STEEL,-0.6),wp(0,0.044,0.31,0.0045,0.008,0.42,GUNL)]),
};
WPARTS.goldak=wmir([wp(0,0.035,0.07,0.032,0.05,0.24,GOLD),wp(0,0.064,0.07,0.028,0.014,0.22,GOLD),wp(0,0.07,0.21,0.026,0.02,0.04,GOLD),
 wp(0,0.032,0.27,0.04,0.038,0.13,WOOD),wp(0,0.068,0.27,0.026,0.02,0.13,WOOD),...wcyl(0,0.068,0.39,0.014,0.11,GOLD),...wcyl(0,0.04,0.42,0.016,0.18,GOLD),
 wp(0,0.06,0.47,0.016,0.05,0.02,GOLD),wp(0,0.09,0.47,0.004,0.016,0.004,GOLD),wp(0,0.04,0.525,0.02,0.02,0.03,GOLD),wp(0,0.04,0.5405,0.01,0.01,0.002,DARK),
 wp(0.022,0.05,0.13,0.014,0.01,0.012,GOLD),wp(0.017,0.04,0.04,0.002,0.008,0.07,GOLD),
 wp(0,-0.034,0.141,0.024,0.09,0.055,GOLD,-0.25),wp(0,-0.106,0.172,0.024,0.07,0.05,GOLD,-0.6),
 wp(0,-0.04,-0.005,0.028,0.085,0.035,WOOD,0.3),wp(0,-0.008,0.05,0.008,0.005,0.07,GOLD),wp(0,0.0,0.035,0.005,0.02,0.005,DARK,0.3),
 wp(0,0.02,-0.11,0.03,0.045,0.12,WOOD,-0.1),wp(0,-0.005,-0.25,0.034,0.075,0.18,WOOD,-0.12),wp(0,-0.02,-0.345,0.036,0.085,0.012,GOLD,-0.12)]);
WPARTS.golddeagle=wmir([wp(0,0.05,0.04,0.034,0.038,0.13,GOLD,0,0,'s'),wp(0.0172,0.05,-0.005,0.002,0.026,0.03,DARK,0,0,'s'),wp(0,0.072,-0.02,0.022,0.008,0.01,GOLD,0,0,'s'),
 wp(0,0.055,0.17,0.03,0.03,0.13,GOLD),wp(0,0.074,0.17,0.014,0.008,0.13,GOLD),wp(0,0.055,0.236,0.016,0.016,0.002,DARK),wp(0,0.08,0.228,0.004,0.008,0.01,GOLD),
 wp(0,0.02,0.1,0.03,0.016,0.16,GOLD),wp(0,-0.012,0.06,0.008,0.006,0.06,GOLD),wp(0,0.0,0.088,0.008,0.028,0.006,GOLD,-0.3),wp(0,0.0,0.045,0.006,0.02,0.006,DARK,0.3),
 wp(0,-0.045,-0.01,0.034,0.11,0.054,GOLD,0.22),wp(0,-0.047,-0.011,0.037,0.08,0.044,WC.rub,0.22),wp(0,0.06,-0.035,0.012,0.02,0.012,GOLD,-0.4)]);
WPARTS.goldgl=wmir([...wcyl(0,0.06,0.25,0.052,0.3,GOLD),wp(0,0.06,0.401,0.036,0.036,0.002,DARK),wp(0,0.045,0.05,0.042,0.06,0.11,GOLD),wp(0,0.026,0.17,0.046,0.03,0.12,WOOD),
 wp(0,0.092,0.13,0.022,0.01,0.05,GOLD),wp(0,-0.01,0.03,0.008,0.006,0.05,GOLD),wp(0,0.0,0.03,0.005,0.02,0.005,DARK,0.3),wp(0,0.08,0.0,0.012,0.008,0.03,GOLD,0,0.3),
 wp(0,0.02,-0.08,0.036,0.05,0.13,WOOD,-0.15),wp(0,-0.01,-0.23,0.042,0.1,0.18,WOOD,-0.08),wp(0,-0.018,-0.33,0.044,0.11,0.025,WC.rub,-0.08)]);
WPARTS.katana=wmir([...wcyl(0,0,0.06,0.03,0.2,DARK),...[0,1,2,3,4,5,6].map(i=>wp(0,0,-0.02+i*0.027,0.032,0.014,0.014,WC.ito,0,Math.PI/4)),wp(0,0,-0.042,0.034,0.036,0.012,GOLD),
 ...wcyl(0,0,0.165,0.08,0.008,GOLD),wp(0,0.004,0.18,0.012,0.032,0.02,GOLD),
 wp(0,0.006,0.32,0.007,0.032,0.26,STEEL,-0.03),wp(0,0.014,0.58,0.007,0.03,0.26,STEEL,-0.06),wp(0,0.024,0.74,0.007,0.02,0.08,STEEL,-0.3),wp(0.0037,-0.004,0.45,0.001,0.006,0.5,hex(0xf7f9fc),-0.04)]);
WPARTS.tknife=[-0.035,0,0.035].flatMap(ox=>[wp(ox,0,0.02,0.02,0.024,0.07,DARK),wp(ox,0,0.0,0.021,0.008,0.012,STEEL),wp(ox,0.004,0.105,0.006,0.03,0.11,STEEL),wp(ox,0.0,0.17,0.006,0.018,0.03,STEEL,-0.4)]);
/* 1986 additions. Colt M1911A1 (blued, walnut grips, gold medallion), Ingram MAC-10 (stamped box, wire stock folded, front strap),
   Franchi SPAS-12 (perforated heat shield, skeleton stock with hook), Ruger Mini-14 Ranch (stainless, hardwood stock),
   Marlin 336 (lever loop 'l', gold trigger, tube magazine), Remington 700-style .30-06 (scope, bolt 'b', white-line spacer), 9 iron */
WPARTS.colt45=wmir([wp(0,0.05,0.058,0.028,0.032,0.205,WC.blue,0,0,'s'),wp(0,0.0675,0.058,0.008,0.004,0.18,WC.blue,0,0,'s'),
 ...[0,1,2,3,4].map(i=>wp(0.0145,0.05,-0.036+i*0.007,0.002,0.024,0.003,DARK,0,0,'s')),wp(0.0145,0.057,0.03,0.002,0.012,0.032,DARK,0,0,'s'),
 wp(0,0.071,0.152,0.004,0.008,0.008,WC.blue,0,0,'s'),wp(0,0.071,-0.038,0.016,0.007,0.006,WC.blue,0,0,'s'),
 ...wcyl(0,0.05,0.162,0.024,0.006,STEEL,'s'),wp(0,0.05,0.1655,0.012,0.012,0.002,DARK,0,0,'s'),
 wp(0,0.022,0.062,0.026,0.022,0.13,WC.blue),wp(0.0145,0.03,0.036,0.003,0.006,0.03,WC.blue),
 wp(0,-0.012,0.05,0.008,0.006,0.055,WC.blue),wp(0,0.0,0.078,0.008,0.026,0.006,WC.blue,-0.2),wp(0,0.0,0.04,0.006,0.02,0.008,DARK,0.2),
 wp(0,-0.038,-0.018,0.026,0.096,0.042,WC.blue,0.22),wp(0,-0.038,-0.017,0.031,0.07,0.034,WC.walnut,0.22),wp(0.0158,-0.03,-0.015,0.001,0.01,0.01,GOLD,0.22),
 wp(0,0.026,-0.054,0.022,0.012,0.024,WC.blue,-0.3),wp(0,-0.087,-0.03,0.026,0.008,0.044,DARK,0.22),wp(0,0.067,-0.056,0.008,0.016,0.01,WC.blue,-0.5)]);
WPARTS.mac10=wmir([wp(0,0.06,0.055,0.05,0.06,0.27,WC.park),wp(0,0.0905,0.06,0.006,0.002,0.12,DARK),wp(0,0.096,0.11,0.012,0.012,0.016,WC.blue,0,0,'s'),
 wp(0,0.098,-0.068,0.014,0.016,0.006,WC.park),wp(0.005,0.098,0.175,0.003,0.014,0.006,WC.park),wp(0.0255,0.06,0.04,0.002,0.03,0.12,WC.blue),
 ...wcyl(0,0.06,0.215,0.022,0.05,WC.blue),...wcyl(0,0.06,0.246,0.019,0.012,DARK),wp(0,0.06,0.2525,0.01,0.01,0.002,DARK),
 wp(0,-0.03,0.0,0.036,0.12,0.044,WC.park,0.06),wp(0,-0.03,0.0,0.04,0.09,0.036,WC.poly,0.06),wp(0,-0.1,-0.004,0.03,0.04,0.034,DARK,0.06),wp(0,-0.122,-0.006,0.034,0.008,0.04,DARK,0.06),
 wp(0,0.005,0.085,0.006,0.05,0.006,WC.park),wp(0,-0.018,0.06,0.006,0.005,0.05,WC.park),wp(0,0.01,0.045,0.005,0.025,0.006,DARK,0.2),
 wp(0,0.012,0.19,0.006,0.034,0.01,WC.lea,0.2),wp(0.023,0.05,0.045,0.004,0.004,0.25,STEEL),wp(0,0.05,-0.088,0.054,0.036,0.008,WC.park)]);
WPARTS.spas12=wmir([wp(0,0.05,0.06,0.04,0.065,0.2,WC.poly),wp(0.0205,0.05,0.07,0.002,0.024,0.06,DARK),
 ...wcyl(0,0.066,0.39,0.022,0.44,WC.park),wp(0,0.082,0.33,0.034,0.016,0.3,WC.poly),...[0,1,2,3,4,5,6].map(i=>wp(0,0.0905,0.21+i*0.04,0.02,0.002,0.014,DARK)),
 ...[0,1,2,3,4,5,6].map(i=>wp(0.0172,0.08,0.21+i*0.04,0.002,0.008,0.014,DARK)),wp(0,0.066,0.6105,0.013,0.013,0.002,DARK),wp(0,0.092,0.594,0.006,0.016,0.01,WC.park),
 ...wcyl(0,0.03,0.36,0.026,0.36,WC.park),...wcyl(0,0.03,0.548,0.03,0.022,WC.park),
 wp(0,0.034,0.28,0.05,0.046,0.15,WC.poly),...[0,1,2,3,4,5].map(i=>wp(0.026,0.034,0.215+i*0.026,0.002,0.036,0.008,DARK)),
 wp(0,-0.035,-0.005,0.032,0.09,0.04,WC.poly,0.35),wp(0,-0.012,0.04,0.008,0.006,0.06,WC.park),wp(0,0.0,0.068,0.008,0.026,0.006,WC.park,-0.25),wp(0,0.0,0.03,0.005,0.02,0.005,DARK,0.3),
 wp(0,0.062,-0.19,0.012,0.012,0.3,WC.park,0.02),wp(0,-0.012,-0.2,0.012,0.012,0.28,WC.park,-0.1),wp(0,0.01,-0.34,0.04,0.11,0.018,WC.rub),wp(0,-0.052,-0.325,0.01,0.03,0.04,WC.park,0.6)]);
WPARTS.mini14=wmir([wp(0,0.055,0.06,0.03,0.04,0.2,SILV),wp(0.018,0.05,0.2,0.006,0.008,0.3,SILV),wp(0,0.08,-0.02,0.014,0.014,0.01,SILV),
 ...wcyl(0,0.058,0.42,0.016,0.4,SILV),wp(0,0.05,0.43,0.024,0.03,0.03,SILV),wp(0.004,0.08,0.6,0.003,0.02,0.008,SILV),wp(0,0.058,0.6205,0.009,0.009,0.002,DARK),
 wp(0,0.074,0.28,0.026,0.012,0.12,WOOD),wp(0,0.035,0.3,0.042,0.04,0.3,WOOD),wp(0,0.025,-0.07,0.036,0.05,0.14,WOOD,-0.12),wp(0,0.005,-0.24,0.038,0.085,0.22,WOOD,-0.06),wp(0,-0.005,-0.355,0.04,0.095,0.012,WC.rub,-0.06),
 wp(0,-0.012,0.09,0.024,0.07,0.04,WC.blue,-0.15),wp(0,0.0,0.01,0.008,0.006,0.06,SILV),wp(0,0.005,0.0,0.005,0.02,0.006,DARK,0.3)]).concat([wp(0.024,0.062,0.08,0.014,0.008,0.012,SILV,0,0,'s')]);
WPARTS.lever=wmir([wp(0,0.05,0.04,0.03,0.055,0.14,WC.blue),wp(0.0155,0.062,0.045,0.002,0.02,0.05,DARK),...wcyl(0,0.066,0.33,0.02,0.44,WC.blue),...wcyl(0,0.038,0.29,0.016,0.36,WC.blue),
 wp(0,0.052,0.47,0.026,0.05,0.014,WC.blue),wp(0,0.045,0.2,0.036,0.04,0.17,WC.walnut),wp(0,0.08,0.54,0.004,0.014,0.01,GOLD),wp(0,0.082,0.13,0.012,0.012,0.008,WC.blue),wp(0,0.066,0.5505,0.01,0.01,0.002,DARK),
 wp(0,0.088,-0.026,0.008,0.024,0.012,WC.blue,-0.4),wp(0,0.008,0.0,0.005,0.02,0.006,GOLD,0.3),
 wp(0,-0.02,0.062,0.008,0.04,0.008,WC.blue,0,0,'l'),wp(0,-0.045,0.0,0.008,0.008,0.124,WC.blue,0,0,'l'),wp(0,-0.03,-0.062,0.008,0.035,0.008,WC.blue,0.2,0,'l'),wp(0,0.012,0.05,0.008,0.016,0.03,WC.blue,0,0,'l'),
 wp(0,0.035,-0.09,0.032,0.045,0.12,WC.walnut,-0.15),wp(0,0.01,-0.25,0.036,0.085,0.22,WC.walnut,-0.08),wp(0,0.0,-0.365,0.038,0.095,0.012,WC.rub,-0.08)]);
WPARTS.hunter=wmir([...wcyl(0,0.06,0.03,0.034,0.16,WC.blue),...wcyl(0,0.06,0.37,0.02,0.52,WC.blue),...wcyl(0,0.06,0.6,0.016,0.1,WC.blue),wp(0,0.06,0.6505,0.009,0.009,0.002,DARK),
 ...wcyl(0,0.112,0.04,0.03,0.24,DARK),...wcyl(0,0.112,0.2,0.046,0.08,DARK),...wcyl(0,0.112,-0.11,0.04,0.07,DARK),wp(0,0.112,0.2405,0.036,0.036,0.002,hex(0x3a5a9a)),
 wp(0,0.142,0.04,0.016,0.02,0.016,DARK),wp(0.022,0.112,0.04,0.016,0.016,0.016,DARK),wp(0,0.085,-0.03,0.016,0.02,0.014,DARK),wp(0,0.085,0.09,0.016,0.02,0.014,DARK),
 wp(0,0.04,0.25,0.04,0.045,0.3,WOOD),wp(0,0.04,0.41,0.038,0.04,0.02,DARK),wp(0,0.018,0.02,0.03,0.008,0.1,WC.blue),wp(0,0.0,0.01,0.008,0.006,0.06,WC.blue),wp(0,0.005,0.0,0.005,0.02,0.006,DARK,0.3),
 wp(0,0.03,-0.12,0.034,0.05,0.13,WOOD,-0.18),wp(0,0.01,-0.29,0.038,0.09,0.24,WOOD,-0.05),wp(0,0.06,-0.26,0.034,0.025,0.14,WOOD),
 wp(0,0.0,-0.405,0.041,0.1,0.004,hex(0xeeeeee),-0.05),wp(0,0.0,-0.415,0.04,0.1,0.016,WC.rub,-0.05)]).concat([
 wp(0.032,0.055,-0.035,0.03,0.008,0.008,STEEL,0,0,'b'),wp(0.05,0.05,-0.035,0.018,0.018,0.018,STEEL,0,0,'b'),wp(0,0.06,-0.065,0.026,0.026,0.03,STEEL,0,0,'b')]);
WPARTS.golf=wmir([...wcyl(0,0,0.05,0.026,0.2,WC.rub),...[0,1,2,3,4].map(i=>wcyl(0,0,-0.03+i*0.04,0.028,0.004,hex(0xff6fae))).flat(),...wcyl(0,0,0.45,0.012,0.6,SILV),...wcyl(0,0,0.76,0.017,0.04,SILV),
 wp(0,-0.036,0.795,0.014,0.078,0.042,STEEL),wp(0.0075,-0.036,0.795,0.001,0.06,0.032,GUNL),wp(0,-0.074,0.795,0.016,0.008,0.044,STEEL)]);
WPARTS.dual=WPARTS.pistol.map(q=>[q[0]-0.07,...q.slice(1)]).concat(WPARTS.pistol.map(q=>[q[0]+0.07,...q.slice(1)]));
const CB=c=>Math.hypot(c.x-G.cam.x,c.z-G.cam.z)<11?IBhi:IBlo;const FAB=()=>TUV[44],SKN=()=>TUV[45],MET=()=>TUV[46];
/* WGOLD: set around the player's own weapon once it is mastered (MASTERY III): the metal parts come out gold.
   WKICK (0..1+): set around a gun that just fired: muzzle climbs, the gun drives back into the hand and the slide snaps back.
   WPUMP (0..1): set around a shotgun being racked: the fore-end rides back. */
var WGOLD=false,WKICK=0,WPUMP=0;const WMETAL=[GUN,GUNL,SILV,STEEL,WC.blue,WC.park,WC.case],WROUGH=[WOOD,WOODL,WC.walnut,WC.rub,WC.poly,WC.grip,WC.lea,WC.ito,DARK];
const WLOC={};
function drawWeapon(B,m,type){const ps=WPARTS[type];if(!ps)return;const Lm=WLOC[type]||(WLOC[type]=ps.map(q=>A.mul(A.mul(A.mul(A.T(q[0],q[1],q[2]),A.RX(q[7]||0)),A.RZ(q[8]||0)),A.S(q[3],q[4],q[5]))));
 const pr=B.r,pt=B.tp,pu=B.uv;B.tp=0;B.uv=MET();const k=WKICK>0?Math.min(1.4,WKICK):0;
 if(k)m=A.mul(m,A.mul(A.T(0,0.01*k,-0.03*k),A.RX(-0.2*k)));
 const ms=k?A.mul(m,A.T(0,0,-0.026*Math.min(1,k*1.5))):m,mp=WPUMP>0?A.mul(m,A.T(0,0,-0.075*WPUMP)):m;
 /* 'l' = lever, swung down about its pivot under the receiver; 'b' = bolt, lifted and drawn back */
 const ml=WPUMP>0?A.mul(m,A.mul(A.mul(A.T(0,0.02,0.06),A.RX(0.75*WPUMP)),A.T(0,-0.02,-0.06))):m,mb=WPUMP>0?A.mul(m,A.T(0,0.012*Math.min(1,WPUMP*3),-0.07*WPUMP)):m;
 for(let i=0;i<ps.length;i++){const q=ps[i],c=q[6],tg=q[9];B.r=WROUGH.includes(c)?0.62:0.18;B.box(A.mul(tg==='s'?ms:tg==='p'?mp:tg==='l'?ml:tg==='b'?mb:m,Lm[i]),WGOLD&&WMETAL.includes(c)?GOLD:c);}
 B.r=pr;B.tp=pt;B.uv=pu;}
/* muzzle flash: a hot core, a plume along the barrel and star petals (pistols 3, rifles 4 from the flash hider, shotguns 5 and
   bigger), shrinking over its 60 ms. Suppressed guns only blink. f.a = firing angle, f.r = roll, f.j = jitter. */
function flashKind(t){const b=BT(t);return t==='goldgl'?'g':b==='shotgun'||b==='double'?'s':b==='m16'||b==='smg'?'r':t==='revolver'||t==='golddeagle'||t==='colt45'?'m':'p';}
function drawFlash(B,f){if(f.sil){B.box(TRS(f.x,f.y,f.z,0,0.045,0.045,0.045),[0.9,0.9,0.8],true);return;}
 if(f.a===undefined){const s=f.big?0.32:0.2;B.box(TRS(f.x,f.y,f.z,frnd(0,TAU),s,s*0.6,s),[1,0.95,0.6],true);return;}
 const K=f.k||'p',life=clamp(f.t/0.06,0,1),sc={p:0.8,m:1.05,r:1,s:1.35,g:1.2}[K]*(0.5+0.5*life),sa=Math.sin(f.a),ca=Math.cos(f.a),j=0.75+0.5*(f.j||0.5);
 const hot=[1,0.97,0.78],warm=[1,0.66,0.22],P=[f.x,f.y,f.z],R=f.r||0;
 B.box(A.mul(frameFrom(P,[sa,0,ca]),A.mul(A.RZ(R),A.S(0.1*sc,0.1*sc,0.09*sc))),hot,true);
 const L=(K==='r'?0.46:K==='s'?0.5:K==='m'?0.36:K==='g'?0.2:0.26)*sc*j;
 B.box(A.mul(frameFrom([f.x+sa*L*0.5,f.y,f.z+ca*L*0.5],[sa,0,ca]),A.mul(A.RZ(R),A.S(0.075*sc,0.075*sc,L))),warm,true);
 B.box(A.mul(frameFrom([f.x+sa*L*0.35,f.y,f.z+ca*L*0.35],[sa,0,ca]),A.mul(A.RZ(R+0.6),A.S(0.04*sc,0.04*sc,L*0.75))),hot,true);
 const n={p:3,m:4,r:4,s:5,g:6}[K],pl=(K==='s'?0.24:K==='r'?0.2:0.15)*sc;
 for(let i=0;i<n;i++){const an=R+i*TAU/n,rx=Math.cos(an),ry=Math.sin(an),d=[ca*rx+sa*0.55,ry,-sa*rx+ca*0.55];
  B.box(A.mul(frameFrom([f.x+d[0]*pl*0.5,f.y+d[1]*pl*0.5,f.z+d[2]*pl*0.5],d),A.S(0.028*sc,0.028*sc,pl)),i%2?warm:hot,true);}}
/* a puff of grey smoke drifting off the muzzle (rises and fades through the 'm' particle path) */
function muzzleSmoke(x,y,z,sa,ca,n){const g=G;if(!g||!g.parts||g.parts.length>900)return;for(let i=0;i<n;i++){const v=frnd(0.2,0.9);
 g.parts.push({t:'m',x:x+sa*frnd(0,0.15),y:y+frnd(-0.03,0.03),z:z+ca*frnd(0,0.15),vx:sa*v+frnd(-0.15,0.15),vy:0,vz:ca*v+frnd(-0.15,0.15),s:frnd(0.05,0.09),c:[0.5,0.5,0.54],life:frnd(0.45,0.85)});}}
/* recoil + pump state of a character's gun this frame, for drawWeapon */
function weaponAnim(c,type){const wd=WD[type];WKICK=0;WPUMP=0;if(!wd||wd.melee||!c)return;
 if(c.atkT>0&&!wd.toss)WKICK=clamp(c.atkT/(c.atkDur||0.08),0,1)*clamp((wd.kick||0.1)*3.2,0.35,1.4);
 if((type==='shotgun'||wd.cyc)&&c.pumpAt!==undefined&&typeof G!=='undefined'&&G){const t=(G.T-c.pumpAt-(wd.cyc==='bolt'?0.4:wd.cyc==='lever'?0.22:0.3))/(wd.cyc==='bolt'?0.5:0.32);if(t>0&&t<1)WPUMP=Math.sin(Math.PI*t);}}
function PB(B,m,x,y,z,sx,sy,sz,col,em,uv){B.box(A.mul(A.mul(m,A.T(x,y,z)),A.S(sx,sy,sz)),col,em,uv);}
function flashLook(Lk){const o={};for(const k in Lk)o[k]=(Array.isArray(Lk[k])&&Lk[k].length===3)?[1,1,1]:Lk[k];o.torsoTile=null;o.shirtTile=null;return o;}
/* ---- vector helpers + IK ---- */
const v3=(x,y,z)=>[x,y,z],vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vmul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vlen=a=>Math.hypot(a[0],a[1],a[2]),vnorm=a=>{const l=vlen(a)||1e-6;return[a[0]/l,a[1]/l,a[2]/l];};
function frameFrom(p,fwd,up){const z=vnorm(fwd);let x=vcross(up||[0,1,0],z);if(vlen(x)<1e-3)x=vcross([0,0,-1],z);x=vnorm(x);const y=vcross(z,x);return[x[0],y[0],z[0],p[0],x[1],y[1],z[1],p[1],x[2],y[2],z[2],p[2]];}
function seg(B,M,p0,p1,t,col,uv,td){const d=vsub(p1,p0),L=vlen(d)||1e-4,y=vmul(d,1/L);let x=vcross([0,0,1],y);if(vlen(x)<0.15)x=vcross([1,0,0],y);x=vnorm(x);const z=vcross(x,y);const c=vmul(vadd(p0,p1),0.5),tz=td||t;
 B.box(A.mul(M,[x[0]*t,y[0]*L,z[0]*tz,c[0],x[1]*t,y[1]*L,z[1]*tz,c[1],x[2]*t,y[2]*L,z[2]*tz,c[2]]),col,false,uv);}
function ik2(S,T,a,b,pole){let d=vsub(T,S),L=vlen(d);const mx=(a+b)*0.999;if(L>mx){T=vadd(S,vmul(d,mx/L));L=mx;}if(L<1e-4)L=1e-4;const dir=vmul(vsub(T,S),1/L);
 const ca=clamp((a*a+L*L-b*b)/(2*a*L),-1,1),sa=Math.sqrt(1-ca*ca);let pp=vsub(pole,vmul(dir,vdot(pole,dir)));if(vlen(pp)<1e-4)pp=[0,-1,0];pp=vnorm(pp);return{e:vadd(S,vadd(vmul(dir,a*ca),vmul(pp,a*sa))),t:T};}
const easeOut=t=>1-Math.pow(1-t,3);
function handPose(c,wt,wd,ph,stride){const atk=c.atkT>0?clamp(c.atkT/c.atkDur,0,1):0,p=1-atk;const ready=c.player||c.state==='chase'||c.aiming;
 const swing=Math.sin(ph)*stride*0.9;
 if(!c.weapon){if(ready){let R=[0.1,0.7,0.19],L=[-0.1,0.72,0.17];if(atk>0){const e=Math.sin(p*Math.PI);if(c.jab)R=[0.04,0.73,0.19+0.3*e];else L=[-0.04,0.73,0.17+0.3*e];}return{R,L,tw:atk>0?(c.jab?-0.25:0.25)*Math.sin(p*Math.PI):0};}
  return{R:[0.2,0.42,swing],L:[-0.2,0.42,-swing]};}
 if(!wd.melee){const k=atk*0.07;
  if(BT(wt)==='dual'){const kR=c.alt?0:k,kL=c.alt?k:0;if(!ready)return{R:[0.2,0.43,0.1],L:[-0.2,0.43,0.1],guns:[[[0.2,0.43,0.12],[0,-0.8,0.6]],[[-0.2,0.43,0.12],[0,-0.8,0.6]]]};
   return{R:[0.15,0.66,0.37-kR],L:[-0.15,0.66,0.37-kL],guns:[[[0.15,0.68,0.39-kR],[0,kR*2,1]],[[-0.15,0.68,0.39-kL],[0,kL*2,1]]]};}
  if(wd.two){if(!ready)return{R:[0.12,0.5,0.12],L:[-0.03,0.55,0.32],w:[0.12,0.52,0.14],dir:[-0.15,-0.45,1]};
   const g=[0.1,0.665,0.2-k];return{R:g,L:[0.06,0.65,0.2-k+wd.len*0.55],w:[g[0],g[1]+0.02,g[2]],dir:[0,k*1.2,1],lean:-k};}
  if(!ready)return{R:[0.19,0.42,0.1],L:[-0.2,0.42,-swing],w:[0.19,0.44,0.12],dir:[0,-0.8,0.6]};
  const g=[0.06,0.67,0.36-k];return{R:g,L:[g[0]-0.065,g[1]-0.035,g[2]-0.01],w:[g[0],g[1]+0.02,g[2]+0.02],dir:[0,k*2,1],lean:-k*0.5};}
 if(BT(wt)==='bat'){if(atk>0){const q=easeOut(p),th=lerp(2.3,-1.4,q),hp=[Math.sin(th)*0.2+0.03,0.65,Math.cos(th)*0.2+0.12];return{R:hp,L:[hp[0]-0.04,hp[1]-0.04,hp[2]-0.03],w:hp,dir:[Math.sin(th-0.25),0.12,Math.cos(th-0.25)],tw:lerp(0.8,-0.9,q)};}
  return{R:[0.14,0.66,0.06],L:[0.1,0.6,0.08],w:[0.14,0.66,0.06],dir:[0.15,0.85,-0.45]};}
 if(wt==='knife'){if(atk>0){const e=Math.sin(p*Math.PI);return{R:[0.07,0.62,0.22+0.3*e],L:[-0.14,0.6,0.16],w:[0.07,0.62,0.22+0.3*e],dir:[0,0.1,1],tw:-0.35*e};}
  return{R:[0.14,0.52,0.24],L:[-0.14,0.6,0.15],w:[0.14,0.52,0.24],dir:[0,0.35,1]};}
 if(BT(wt)==='machete'){if(atk>0){const q=easeOut(p),hp=[lerp(0.2,-0.06,q),lerp(0.94,0.5,q),lerp(0.08,0.4,q)];return{R:hp,L:[-0.16,0.55,0.12],w:hp,dir:[lerp(0.2,-0.4,q),lerp(0.9,-0.6,q),lerp(0.3,0.7,q)],tw:lerp(0.45,-0.55,q)};}
  return{R:[0.16,0.6,0.18],L:[-0.18,0.5,0.08],w:[0.16,0.6,0.18],dir:[0.15,0.7,0.65]};}
 return{R:[0.2,0.42,0.05],L:[-0.2,0.42,0.05]};}
function drawChar(B,c){const Lk=c.hitT>0?flashLook(c.look):c.look;const BT=Lk.body||c.body,LT=BT==='fat'?1.22:BT==='big'?1.2:BT==='thin'?0.8:BT==='slim'?0.9:BT==='stocky'?1.1:1,SW=BT==='big'?1.1:BT==='thin'?0.93:BT==='stocky'?1.04:1,CW=BT==='big'?1.12:BT==='thin'?0.94:BT==='slim'?0.96:BT==='stocky'?1.06:1;const upright=c.alive&&!(c.down>0);const sc=c.sc||1;const bw=Lk.bw||1,bh=Lk.bh||1,bd=Lk.bd||1;
 {const pid=c.player?CHARS[selIdx].id:c.kind==='mcwey'?'mcwey':c.kind==='nine'?'nine':c.kind==='vic'?'vic':c.kind==='jeweler'?'schmaltzy':c.kind==='tailor'?'felix':c.kind==='furnman'?'lola':c.kind==='realtor'?'barbara':'look';if(B!==stageB&&!(c.hitT>0)&&PS2C.add(c,'game',sc*0.74,menuT,B,pid))return;}
 let base=A.mul(A.mul(A.T(c.x,(c.y||0)+liftAt(c.x,c.z),c.z),A.RY(c.a)),A.S(sc,sc,sc));
 const fe=c.fall===undefined?1:1-Math.pow(1-c.fall,2);
 if(!c.alive)base=A.mul(base,A.mul(A.T(0,0.13*bd*fe,0),A.RX(-Math.PI/2*fe)));else if(c.down>0)base=A.mul(base,A.mul(A.T(0,0.13*bd*fe,0),A.RX(Math.PI/2*fe)));
 const M=A.mul(base,A.S(bw,bh,bd)),US=A.S(1/bw,1/bh,1/bd);
 const sp=upright?Math.hypot(c.vx,c.vz):0,ph=c.walk||0,stride=Math.min(0.22,sp*0.04),lift=Math.min(0.11,sp*0.018);
 const ca=Math.cos(c.a),sa=Math.sin(c.a);let lmx=0,lmz=1;if(sp>0.05){lmx=(c.vx*ca-c.vz*sa)/sp;lmz=(c.vx*sa+c.vz*ca)/sp;}
 const T0=menuT;const bob=upright?(-Math.abs(Math.sin(ph))*(0.008+sp*0.006)+Math.sin(T0*2.2+c.x*3)*0.004):0;
 const flinch=c.hitT>0?c.hitT/0.12:0;
 const tt=Lk.torsoTile?TUV[Lk.torsoTile]:null,lt=Lk.legTile?TUV[Lk.legTile]:null,aUV=Lk.tattoo&&(Lk.tank||Lk.tee)?TUV[32]:null,hC=Lk.gloves||(Lk.wraps?[0.93,0.91,0.86]:Lk.skin);
 const armC=(Lk.tank||Lk.tee)?Lk.skin:Lk.jacket;const wt=c.weapon?c.weapon.type:'fists',wd=WD[wt];
 const hp=upright?handPose(c,wt,wd,ph,stride):{R:[0.21,0.42,0.02],L:[-0.21,0.42,0.02],w:c.weapon?[0.21,0.44,0.05]:null,dir:[0,-1,0.2]};
 const hipY=0.46+bob;
 B.r=0.5;B.tp=0;B.uv=FAB();
 /* legs (IK) */
 for(const s of [-1,1]){B.r=1;B.tp=0.22;B.uv=FAB();const off=s<0?0:Math.PI,f=Math.sin(ph+off),lf=Math.max(0,Math.cos(ph+off))*lift;const hip=[s*0.085,hipY,0];
  const foot=upright?[s*0.09+lmx*f*stride,0.035+lf,0.02+lmz*f*stride]:[s*0.09,0.035,0.02];
  const r=ik2(hip,foot,0.235,0.235,[lmx*0.4,0.1,1]);B.tp=0.12;seg(B,M,hip,r.e,0.135*LT,Lk.pants,lt);B.tp=0;PB(B,M,r.e[0],r.e[1],r.e[2],0.122*LT,0.122*LT,0.128*LT,Lk.pants,false,lt);B.tp=Lk.flares?-0.35:0.32;seg(B,M,r.e,r.t,0.122*LT,Lk.pants,lt);B.tp=0;
  if(Lk.stripe)seg(B,M,vadd(hip,[s*0.065,0,0]),vadd(r.e,[s*0.065,0,0]),0.015,[1,1,1]);
  B.r=0.55;B.tp=0;const fy=r.t[1];PB(B,M,r.t[0],Math.max(0.03,fy-0.005),r.t[2]+0.035,0.12,Lk.boots?0.09:0.06,0.2,Lk.shoes);if(Lk.boots)PB(B,M,r.t[0],fy+0.06,r.t[2]+0.01,0.125,0.08,0.13,Lk.shoes);}
 B.r=0.6;B.tp=0;B.uv=FAB();
 /* torso */
 const tw=upright?((hp.tw||0)+Math.sin(ph)*0.1*Math.min(1,sp/3)*(c.weapon&&!wd.melee?0.3:1)):0;const lean=upright?(Math.min(0.16,sp*0.022)-flinch*0.28+(hp.lean||0)*2):0;
 const TM=A.mul(M,A.mul(A.mul(A.T(0,hipY,0),A.mul(A.RY(tw),A.RX(lean))),A.T(0,-hipY,0)));const by=bob;
 B.r=0.75;PB(B,TM,0,0.47+by,0,0.34*CW,0.13,0.21,Lk.pants,false,lt);
 B.r=0.6;B.tp=-0.3;PB(B,TM,0,0.6+by,0,0.35*CW,0.27,0.22,Lk.jacket,false,tt);B.tp=0;
 B.r=0.8;PB(B,TM,0,0.74+by,-0.005,0.455*CW*(BT==='big'?1.08:1),0.11,0.22,Lk.jacket,false,tt);
 B.r=1;for(const sd of [-1,1])PB(B,TM,sd*0.205*SW*CW,0.755+by,0,0.12,0.11,0.13,(Lk.tank||Lk.tee)?Lk.skin:Lk.jacket,false,(Lk.tank||Lk.tee)?null:tt);B.r=0.6;
 if(!Lk.tank&&!Lk.tee&&!Lk.vest&&!Lk.apron){for(const yy of [0.55,0.61])PB(B,TM,0,yy+by,0.113,0.022,0.022,0.012,DARK);PB(B,TM,-0.115,0.705+by,0.112,0.075,0.012,0.012,Lk.jacket.map(v=>v*0.7));PB(B,TM,-0.125,0.718+by,0.114,0.035,0.022,0.01,hex(0xff4fa6));for(const sd of [-1,1])PB(B,TM,sd*0.12,0.53+by,0.112,0.085,0.016,0.012,Lk.jacket.map(v=>v*0.72));}
 if(BT==='big')PB(B,TM,0,0.8+by,-0.03,0.3,0.06,0.15,Lk.tank||Lk.tee?Lk.skin:Lk.jacket);
 if(Lk.belly)PB(B,TM,0,0.46+by,0.08,0.32,0.12,0.1,Lk.jacket,false,tt);
 if(Lk.belly)PB(B,TM,0,0.53+by,0.1,0.36,0.24,0.12,Lk.jacket,false,tt);
 if(!Lk.tank&&!Lk.tee){PB(B,TM,0,0.63+by,0.116,0.15,0.28,0.012,Lk.shirt,false,Lk.shirtTile?TUV[Lk.shirtTile]:null);for(const sd of [-1,1]){B.box(A.mul(A.mul(TM,A.T(sd*0.085,0.665+by,0.121)),A.mul(A.RZ(sd*0.32),A.S(0.06,0.21,0.018))),Lk.jacket.map(v=>v*0.78));B.box(A.mul(A.mul(TM,A.T(sd*0.055,0.785+by,0.105)),A.mul(A.RZ(sd*0.7),A.S(0.07,0.045,0.04))),Lk.shirt);}PB(B,TM,0,0.5+by,0.117,0.36,0.03,0.01,DARK);PB(B,TM,0,0.5+by,0.12,0.04,0.03,0.01,GOLD);}
 if(Lk.chain)PB(B,TM,0,0.71+by,0.125,0.12,0.035,0.01,GOLD);
 if(Lk.pin)PB(B,TM,-0.12,0.7+by,0.122,0.035,0.035,0.01,GOLD);
 if(Lk.tie&&!Lk.tank&&!Lk.tee){B.tp=0.45;PB(B,TM,0,0.62+by,0.12,0.065,0.22,0.01,Lk.tie);B.tp=0;B.r=0.8;PB(B,TM,0,0.74+by,0.118,0.05,0.04,0.024,Lk.tie);B.r=0.6;}
 if(Lk.vest){PB(B,TM,0,0.63+by,0,0.445,0.3,0.245,Lk.vest);if(Lk.pouches)for(const px of [-0.12,0,0.12])PB(B,TM,px,0.56+by,0.13,0.08,0.08,0.03,Lk.vest.map(v=>v*0.8));}
 if(Lk.apron){const az=0.124+(Lk.belly?0.055:0);PB(B,TM,0,0.47+by,az,0.34,0.5,0.012,Lk.apron);PB(B,TM,0,0.75+by,0.12,0.3,0.02,0.01,Lk.apron);B.r=0;for(const q of (Lk.apronSplats||[]))PB(B,TM,q[0],q[1]+by,az+0.008,q[2]*2.6,q[2]*2.6,0.005,[0.95,0.95,0.95],false,TUV[51]);B.r=0.6;}
 if(Lk.medallion){PB(B,TM,0,0.67+by,0.128,0.065,0.065,0.012,GOLD);PB(B,TM,0,0.74+by,0.122,0.1,0.02,0.01,GOLD);}
 if(Lk.accBelt)accClassicTorso(B,TM,by,CW,Lk);
 if(Lk.ripped){PB(B,TM,0.09,0.55+by,0.118,0.07,0.04,0.006,Lk.skin);PB(B,TM,-0.07,0.68+by,0.118,0.05,0.03,0.006,Lk.skin);}
 if(Lk.staff)PB(B,TM,0,0.69+by,0,0.43,0.045,0.24,hex(0xffd36b));
 if(Lk.wallet)PB(B,TM,0.2,0.42,0.05,0.012,0.12,0.012,SILV);
 B.r=0;for(const w of c.wounds)PB(B,TM,w[0],w[1],0.116+(Lk.belly&&w[1]<0.62?0.05:0),0.16,0.16,0.005,[0.95,0.95,0.95],false,TUV[(Math.abs(w[0]*100)|0)%2?49:51]);B.r=0.6;
 B.uv=FAB();
 /* arms (IK) */
 for(const s of [1,-1]){B.r=1;B.tp=0.2;B.uv=(Lk.tank||Lk.tee)?SKN():FAB();const S=[s*0.215*SW,0.75+by,0],tgt=s>0?hp.R:hp.L;const r=ik2(S,tgt,0.175,0.175,[s*0.7,-0.6,-0.35]);
  if(Lk.tee||(!Lk.tank&&false))PB(B,TM,s*0.23,0.73+by,0,0.13,0.11,0.145,Lk.jacket,false,tt);
  B.tp=0.1;seg(B,TM,S,r.e,0.105*LT,armC,aUV);B.tp=0;PB(B,TM,r.e[0],r.e[1],r.e[2],0.097*LT,0.097*LT,0.097*LT,armC,false,aUV);B.tp=0.3;seg(B,TM,r.e,r.t,0.102*LT,armC,aUV);B.tp=0;
  if(!Lk.tank&&!Lk.tee){const cuff=vadd(r.t,vmul(vnorm(vsub(r.e,r.t)),0.04));seg(B,TM,cuff,vadd(cuff,vmul(vnorm(vsub(r.e,r.t)),0.025)),0.095,Lk.shirt);}
  if(Lk.watch&&s<0){const wp=vadd(r.t,vmul(vnorm(vsub(r.e,r.t)),0.05));seg(B,TM,wp,vadd(wp,vmul(vnorm(vsub(r.e,r.t)),0.025)),0.1,GOLD);}
  if(Lk.bands&&s<0){const wp=vadd(r.t,vmul(vnorm(vsub(r.e,r.t)),0.06));seg(B,TM,wp,vadd(wp,vmul(vnorm(vsub(r.e,r.t)),0.04)),0.105,DARK);}
  B.r=1;B.tp=0;B.uv=SKN();PB(B,TM,r.t[0],r.t[1],r.t[2],0.085,0.085,0.085,hC);if(c.player&&CHARS[selIdx].id==='consigliere'&&wt==='fists'){B.r=0.5;B.uv=MET();PB(B,TM,r.t[0],r.t[1],r.t[2]+0.04,0.1,0.035,0.035,GOLD);B.uv=SKN();}}
 B.r=0.7;B.tp=0;B.uv=FAB();if(Lk.tee){PB(B,TM,0.23,0.73+by,0,0.13,0.11,0.145,Lk.jacket,false,tt);PB(B,TM,-0.23,0.73+by,0,0.13,0.11,0.145,Lk.jacket,false,tt);}
 B.r=0.18;B.tp=0;B.uv=MET();
 /* weapon */
 if(c.weapon){if(hp.guns){for(const [gp,gd] of hp.guns)drawWeapon(B,A.mul(A.mul(TM,frameFrom(gp,gd,[0,1,0])),US),'pistol');}
  else if(hp.w){WGOLD=!!c.player&&mastLv(wt)>=3;weaponAnim(c,wt);drawWeapon(B,A.mul(A.mul(TM,frameFrom(hp.w,hp.dir,Math.abs(hp.dir[1])>0.8?[0,0,-1]:[0,1,0])),US),wt);WGOLD=false;WKICK=WPUMP=0;}}
 B.r=0.9;B.tp=0;B.uv=SKN();
 /* head */
 const H=A.mul(A.mul(base,A.T(0,0.93*(bh-1),0.018)),A.mul(A.mul(A.T(0,hipY*bh,0),A.mul(A.RY(tw*0.6),A.RX(lean*0.7))),A.T(0,-hipY*bh,0)));const hy=by;const hc=Lk.hair||DARK;
 if(!c.headless){PB(B,H,0,0.82+hy,0,Lk.belly?0.17:0.1,0.07,Lk.belly?0.16:0.1,Lk.skin);B.r=1;PB(B,H,0,0.957+hy,-0.008,0.232,0.215,0.235,Lk.skin);B.r=0.6;PB(B,H,0,0.872+hy,0.012,0.198,0.105,0.19,Lk.skin.map(v=>v*0.96));PB(B,H,0,0.842+hy,0.058,0.09,0.04,0.07,Lk.skin.map(v=>v*0.96));B.r=0.9;
  PB(B,H,-0.125,0.93+hy,0,0.02,0.06,0.05,Lk.skin.map(v=>v*0.9));PB(B,H,0.125,0.93+hy,0,0.02,0.06,0.05,Lk.skin.map(v=>v*0.9));
  if(Lk.belly)PB(B,H,0,0.84+hy,0.07,0.2,0.07,0.12,Lk.skin.map(v=>v*0.95));
  if(Lk.hair&&Lk.hs==='buzz')PB(B,H,0,1.052+hy,-0.005,0.246,0.014,0.246,Lk.hair);
  else if(Lk.hair){if(Lk.hs==='mohawk')PB(B,H,0,1.1+hy,-0.01,0.05,0.1,0.24,Lk.hair);else if(Lk.hs==='big')PB(B,H,0,1.06+hy,-0.02,0.33,0.17,0.32,Lk.hair);else PB(B,H,0,1.065+hy,-0.01,0.25,0.05,0.25,Lk.hair);if(Lk.hs!=='mohawk')PB(B,H,0,0.98+hy,-0.115,0.25,0.12,0.03,Lk.hair);if(Lk.hs==='normal'||Lk.hs==='slick'){PB(B,H,0.02,1.085+hy,0.06,0.2,0.05,0.11,Lk.hair);PB(B,H,-0.124,1.0+hy,-0.02,0.03,0.11,0.19,Lk.hair);PB(B,H,0.124,1.0+hy,-0.02,0.03,0.11,0.19,Lk.hair);}}
  if(Lk.hat==='cap'){PB(B,H,0,1.075+hy,0,0.26,0.07,0.26,Lk.hatC);PB(B,H,0,1.05+hy,0.16,0.24,0.02,0.12,Lk.hatC);}
  else if(Lk.hat==='fedora'){PB(B,H,0,1.1+hy,0,0.23,0.1,0.23,Lk.hatC);PB(B,H,0,1.06+hy,0,0.38,0.016,0.38,Lk.hatC);PB(B,H,0,1.075+hy,0,0.236,0.025,0.236,DARK);}
  else if(Lk.hat==='beanie'){PB(B,H,0,1.07+hy,-0.005,0.262,0.1,0.262,Lk.hatC);PB(B,H,0,1.03+hy,0,0.268,0.03,0.268,Lk.hatC.map(v=>v*0.8));}
  else if(Lk.hat==='bandana'){PB(B,H,0,1.0+hy,0,0.255,0.06,0.255,Lk.hatC);PB(B,H,0,0.98+hy,-0.14,0.06,0.08,0.04,Lk.hatC);}
  if(Lk.accHat||Lk.accEar)accClassicHead(B,H,hy,Lk);
  if(Lk.beard){PB(B,H,0,0.855+hy,0.1,0.25,0.09,0.06,Lk.beard);PB(B,H,0,0.88+hy,0.0,0.252,0.1,0.2,Lk.beard);}
  if(Lk.stache)PB(B,H,0,0.884+hy,0.113,0.11,0.025,0.02,hc);
  if(Lk.glasses){PB(B,H,0,0.972+hy,0.113,0.22,0.035,0.012,Lk.glasses);PB(B,H,-0.055,0.972+hy,0.115,0.07,0.05,0.008,hex(0x6a8aa0));PB(B,H,0.055,0.972+hy,0.115,0.07,0.05,0.008,hex(0x6a8aa0));}
  else if(Lk.aviators){PB(B,H,0,0.992+hy,0.114,0.23,0.012,0.01,GOLD);PB(B,H,-0.055,0.967+hy,0.115,0.085,0.055,0.008,[0.25,0.15,0.05]);PB(B,H,0.055,0.967+hy,0.115,0.085,0.055,0.008,[0.25,0.15,0.05]);}
  else if(Lk.shades){PB(B,H,0,0.972+hy,0.113,0.23,0.05,0.012,Lk.shadeC||DARK);if(Lk.shadeF)PB(B,H,0,0.998+hy,0.115,0.236,0.014,0.012,Lk.shadeF);}
  else{PB(B,H,-0.055,0.972+hy,0.111,0.035,0.025,0.01,DARK);PB(B,H,0.055,0.972+hy,0.111,0.035,0.025,0.01,DARK);PB(B,H,-0.055,1.0+hy,0.112,0.05,0.012,0.01,hc);PB(B,H,0.055,1.0+hy,0.112,0.05,0.012,0.01,hc);}
  if(Lk.glasses||Lk.aviators||Lk.shades){PB(B,H,-0.116,0.975+hy,0.05,0.008,0.012,0.13,DARK);PB(B,H,0.116,0.975+hy,0.05,0.008,0.012,0.13,DARK);}
  if(Lk.earpiece){PB(B,H,0.126,0.93+hy,0.02,0.02,0.04,0.03,DARK);PB(B,H,0.126,0.86+hy,-0.02,0.008,0.1,0.008,DARK);}
  B.r=0.5;PB(B,H,0,0.915+hy,0.115,0.042,0.06,0.05,Lk.skin.map(v=>v*0.93));B.r=0.9;PB(B,H,0,0.862+hy,0.108,0.07,0.012,0.01,[0.35,0.12,0.12]);
  if(Lk.stubble)PB(B,H,0,0.865+hy,0.055,0.246,0.075,0.135,Lk.skin.map(v=>v*0.72));if(Lk.scar)PB(B,H,0.068,0.95+hy,0.112,0.016,0.075,0.008,[0.62,0.22,0.22]);
  if(Lk.cigar){PB(B,H,0.05,0.875+hy,0.17,0.025,0.025,0.11,CIGAR);if(c.alive)PB(B,H,0.05,0.875+hy,0.228,0.028,0.028,0.012,EMBER,true);}}
 else{PB(B,H,0,0.8,0,0.13,0.04,0.13,BLOODC);PB(B,H,0,0.83,0,0.06,0.04,0.06,hex(0xe8d8c8));}}
function drawItem(B,it,hl){const y=(it.flying?0.6:0.035)+liftAt(it.x,it.z);const m=A.mul(A.mul(A.T(it.x,y,it.z),A.RY(it.rot)),A.RZ(Math.PI/2));drawWeapon(B,m,it.type);
 if(hl){const b=0.6+Math.sin(G.T*8)*0.08;B.box(A.mul(A.mul(A.T(it.x,b,it.z),A.RY(G.T*3)),A.mul(A.RX(0.785),A.S(0.1,0.1,0.1))),[1,1,1],true);}}

function drawDisco(B,g){const d=g.disco;if(!d)return;const y=1.95,R=0.36,rot=g.T*0.9;B.box(TRS(d.x,y+1.2,d.z,0,0.02,2.0,0.02),DARK);
 for(let la=-2;la<=2;la++){const lat=la*0.55,rr=Math.cos(lat)*R,yy=y+Math.sin(lat)*R,n=la===0?12:la*la===1?10:6;
  for(let i=0;i<n;i++){const lon=i*TAU/n+rot+la*0.3;const sp=Math.sin(g.T*7+i*3.1+la*5)>0.93;
   B.box(A.mul(A.mul(A.mul(A.T(d.x+Math.sin(lon)*rr,yy,d.z+Math.cos(lon)*rr),A.RY(lon)),A.RX(-lat)),A.S(0.17*Math.cos(lat)+0.05,0.15,0.03)),sp?[1,1,1]:[0.62,0.64,0.72],sp);}}
 for(let i=0;i<46;i++){const a=i*2.39+g.T*0.9,r=1.2+((i*37)%50)/50*4.2;const x=d.x+Math.sin(a)*r,z=d.z+Math.cos(a)*r;if(isBlock(Math.floor(x),Math.floor(z)))continue;
  B.box(TRS(x,0.014,z,a,0.08,0.006,0.08),NEON[i%4].map(v=>Math.min(1,v+0.3)),true);}}
function discoLights(g){const d=g.disco;if(!d)return[];const out=[];for(let i=0;i<3;i++){const a=g.T*1.3+i*TAU/3;out.push({x:d.x+Math.sin(a)*2.6,y:0.9,z:d.z+Math.cos(a)*2.6,r:3.6,c:NEON[i].map(v=>v*1.4)});}return out;}
/* ================= BRIEFING SCENE (Sal) ================= */
const briefB=new Batch();let briefBuilt=false,salChar=null,briefParts=[],blinkT=2;
const SALLOOK={skin:hex(0xf2c2a2),jacket:hex(0x2552b5),shirt:hex(0xf4f4f8),tie:hex(0x2a2026),pants:hex(0x2552b5),shoes:hex(0x2a1a14),beard:hex(0xa5532a),watch:true,chain:true,bling:true};
const PHONE_BASE=[0.5,0.9,0.6];
/* the desk scene is tinted per act; an act without its own tint (or a broken level index) uses the last one, so the briefing never fails to build */
let briefKey='';const briefAct=()=>{const a=VISIT.next==='end'?5:((LEVELS[VISIT.next]||{}).act||1);return a>=1&&a<BRIEF_SKY.length?a:BRIEF_SKY.length-1;};const BRIEF_SKY=[null,[1,1,1],[1.7,0.95,0.7],[1.6,1.35,0.75],[0.75,0.85,1.5],[1.6,0.75,0.45]],BRIEF_SUN=[null,[1,0.25,0.7],[1.5,0.6,0.3],[1.4,1.05,0.45],[0.55,0.7,1.3],[1.3,0.55,0.35]],BRIEF_BLIND=[null,[0.4,0.15,0.36],[0.55,0.3,0.12],[0.55,0.45,0.15],[0.2,0.28,0.5],[0.5,0.2,0.12]];
function buildBrief(){const B=briefB;B.reset();B.round=0.45;
 for(let x=-3;x<3;x++)for(let z=-2;z<3;z++)B.quad([[x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z]],0,1,0,TUV[4],[0.7,0.6,0.6]);
 const wz=-1.3;for(let x=-3;x<3;x++)for(let y=0;y<4;y++)B.quad([[x,y,wz],[x+1,y,wz],[x+1,y+1,wz],[x,y+1,wz]],0,0,1,TUV[y===0?13:42],y===0?[0.8,0.8,0.8]:BRIEF_SKY[briefAct()]);
 B.box(TRS(-1.3,0.3,wz+0.31,0,2.24,0.6,0.64),hex(0x15121a));B.quad([[-2.35,0.6,wz+0.025],[-0.25,0.6,wz+0.025],[-0.25,2.45,wz+0.025],[-2.35,2.45,wz+0.025]],0,0,0,TUV[57],[0.8,2.0,3.0]);
 B.box(TRS(-1.3,0.63,wz+0.31,0,2.1,0.06,0.58),[1,1,1],false,TUV[38]);B.box(TRS(-1.3,2.53,wz+0.31,0,2.26,0.14,0.66),hex(0x15121a));B.box(TRS(-1.3,2.45,wz+0.31,0,2.0,0.02,0.5),[0.5,0.95,1.2],true);
 for(const gx of [-2.37,-0.23])B.box(TRS(gx,1.53,wz+0.61,0,0.05,1.9,0.05),GOLD);for(const gy of [0.61,2.46])B.box(TRS(-1.3,gy,wz+0.61,0,2.19,0.05,0.05),GOLD);
 tankDecor(B,-2.35,-0.25,wz+0.06,wz+0.56,0.66,7);
 for(let i=0;i<7;i++)B.box(TRS(-3+i,2,wz+0.03,0,0.04,4,0.04),GOLD);B.box(TRS(0,0.88,0.95,0,0.36,0.08,0.03),GOLD);
 for(let i=0;i<7;i++){const y=0.95+i*0.19,x0=0.1+i*0.05;B.quad([[x0,y,wz+0.012],[x0+2.1,y,wz+0.012],[x0+2.15,y+0.075,wz+0.012],[x0+0.05,y+0.075,wz+0.012]],0,0,0,WUV,BRIEF_BLIND[briefAct()]);}
 const pk=[1,0.28,0.72],cy=[0.25,0.9,1];B.box(TRS(2.2,2.5,wz+0.04,0,0.9,0.05,0.04),pk,true);B.box(TRS(2.2,1.7,wz+0.04,0,0.05,1.6,0.04),pk,true);
 for(let i=0;i<5;i++)B.box(A.mul(A.mul(A.T(2.2+Math.cos(i*1.26)*0.28,2.5+Math.sin(i*1.26)*0.18,wz+0.05),A.RZ(i*1.26)),A.S(0.45,0.04,0.03)),cy,true);
 B.box(TRS(0,1.15,-0.45,0,0.75,1.2,0.14),hex(0x2a120c));B.box(TRS(0,1.78,-0.45,0,0.68,0.12,0.16),hex(0x3a1a10));B.box(TRS(0,0.5,-0.12,0,0.72,0.12,0.62),hex(0x2a120c));for(const sd of [-1,1])B.box(TRS(sd*0.42,0.72,-0.1,0,0.1,0.06,0.55),hex(0x3a1a10));
 B.box(TRS(0,0.4,0.62,0,1.9,0.8,0.62),[0.55,0.42,0.36],false,TUV[4]);B.box(TRS(0,0.815,0.62,0,1.98,0.04,0.7),[0.85,0.65,0.55],false,TUV[4]);
 B.box(TRS(PHONE_BASE[0],0.87,PHONE_BASE[2],0.15,0.24,0.08,0.2),hex(0xc0182a));B.box(TRS(PHONE_BASE[0],0.915,PHONE_BASE[2]+0.03,0.15,0.11,0.012,0.11),[0.95,0.95,0.95]);
 B.box(TRS(0.8,0.845,0.78,0,0.13,0.03,0.13),hex(0x8a8a9a));B.box(TRS(0.82,0.868,0.78,0.6,0.09,0.014,0.014),[0.95,0.92,0.88]);B.box(TRS(0.86,0.868,0.81,0.6,0.016,0.016,0.016),EMBER,true);
 drawWeapon(B,A.mul(A.mul(A.mul(A.T(-0.25,0.85,0.8),A.RY(1.2)),A.RZ(Math.PI/2)),A.S(1.7,1.7,1.7)),'revolver');
 for(let i=0;i<3;i++)B.box(A.mul(A.mul(A.T(-0.62+i*0.03,0.86+i*0.05,0.62),A.RY(0.2+i*0.1)),A.S(0.2,0.05,0.09)),[1,1,1],false,TUV[11]);
 B.box(TRS(0.15,0.96,0.48,0,0.07,0.26,0.07),[0.55,0.28,0.08]);B.box(TRS(0.15,1.12,0.48,0,0.03,0.07,0.03),hex(0x1a1a1a));B.box(TRS(0.3,0.87,0.76,0,0.07,0.08,0.07),[0.8,0.5,0.2]);
 B.box(TRS(-0.02,0.836,0.82,0.3,0.26,0.005,0.33),[0.92,0.9,0.85]);B.box(TRS(-0.08,0.84,0.86,-0.2,0.24,0.005,0.3),[0.95,0.93,0.88]);
 B.box(TRS(-0.78,0.845,0.45,0,0.13,0.03,0.13),GOLD);B.box(TRS(-0.78,0.94,0.45,0,0.025,0.18,0.025),GOLD);B.box(TRS(-0.78,1.04,0.48,0,0.32,0.08,0.14),[0.2,0.8,0.45],true);
 /* whisky on the rocks, brick phone, gold lighter */
 B.box(TRS(-0.42,0.875,0.78,0,0.09,0.11,0.09),[0.75,0.82,0.85]);B.box(TRS(-0.42,0.86,0.78,0,0.075,0.07,0.075),[0.85,0.5,0.15]);B.box(TRS(-0.41,0.9,0.785,0.4,0.03,0.03,0.03),[0.9,0.95,1]);
 B.box(TRS(0.62,0.85,0.92,0.3,0.09,0.05,0.24),hex(0xd8d2c0));B.box(TRS(0.62,0.877,0.95,0.3,0.06,0.006,0.12),hex(0x2a2a2a));B.box(TRS(0.66,0.9,0.8,0.3,0.012,0.12,0.012),hex(0x1a1a1a));
 B.box(TRS(-0.2,0.84,0.95,0.6,0.06,0.02,0.1),GOLD);
 {const J=mcHaul();for(let i=0;i<Math.min(J*2,16);i++){const col=i/4|0,ly=i%4;B.box(A.mul(A.mul(A.T(0.42+(col%2)*0.24,0.86+ly*0.05,0.42+(col>>1)*0.14),A.RY(0.1*(ly%2))),A.S(0.2,0.05,0.09)),[1,1,1],false,TUV[11]);}briefKey=J+'|'+briefAct();}
 B.upload(true);
 salChar=makeChar(0,0,SALLOOK,false);salChar.y=-0.36;salChar.pose='sal';salChar.splat={torso:[],legs:[],face:[]};salChar.talk=0;salChar.blink=0;briefBuilt=true;}
function updateBrief(dt){if(!briefBuilt)buildBrief();const s=salChar;const talking=typeI<typeFull.length;
 s.gset=G&&G.secMode==='lap'?'mclap':'mc';s.gtalk=talking?2.2:Math.max(0,(s.gtalk||0)-dt);
 s.talk=talking?Math.abs(Math.sin(menuT*16))*(0.45+0.55*Math.abs(Math.sin(menuT*4.7))):Math.max(0,s.talk-dt*4);
 blinkT-=dt;if(blinkT<=0){s.blink=0.13;blinkT=rnd(2,4.5);}s.blink-=dt;
 if(Math.random()<dt*5)briefParts.push({x:0.86,y:0.88,z:0.81,vx:rnd(-0.03,0.03),vy:0.2,vz:rnd(-0.03,0.03),s:rnd(0.015,0.03),life:2.2});
 for(let i=briefParts.length-1;i>=0;i--){const p=briefParts[i];p.life-=dt;p.x+=(p.vx+Math.sin(menuT*2+i)*0.04)*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s*=Math.exp(dt*0.25);if(p.life<=0)briefParts.splice(i,1);}}
// World x pan that puts McWey's head (0,1.25,0) mid-way across the screen left of the dialogue log (same width as .dlog).
function briefPan(eye,tgt,asp){const n=v=>{const l=Math.hypot(...v);return v.map(c=>c/l);},f=n([tgt[0]-eye[0],tgt[1]-eye[1],tgt[2]-eye[2]]),r=n([-f[2],0,f[0]]),
 h=[-eye[0],1.25-eye[1],-eye[2]],xc=h[0]*r[0]+h[2]*r[2],dp=h[0]*f[0]+h[1]*f[1]+h[2]*f[2],
 k=-Math.max(340,Math.min(0.36*vw,820))/vw*asp*Math.tan(25*DEG);return (k*dp-xc)/(k*f[0]-r[0]);}
function briefView(asp){let eye=[0.05,1.36,2.0],tgt=[-0.55,1.12,0];if(asp<1){eye=[0.25,1.5,3.1];tgt=[0,1.12,0];}
 else{const dx=briefPan(eye,tgt,asp);eye[0]+=dx;tgt[0]+=dx;} // centre McWey in the space left of the log
 const fl=Math.sin(menuT*1.3)>0.95?0.3:1;
 return{eye,tgt,lights:[{x:-0.78,y:1.15,z:0.6,r:2.4,c:[1.1,0.85,0.5]},{x:1.8,y:1.9,z:-0.7,r:3.6,c:BRIEF_SUN[briefAct()].map(v=>v*fl)},{x:-1.3,y:1.7,z:-0.55,r:3.4,c:[0.3,0.85,1.4]},{x:0.7,y:2.1,z:1.7,r:3.8,c:[1.05,0.88,0.78]},{x:-0.6,y:1.4,z:-0.8,r:2,c:[0.8,0.1,0.3]}]};}
function drawBriefDyn(B,P){B.reset();P.reset();hdChar(IBhi,salChar,menuT);drawBriefSec(IBhi,menuT);
 const r=salChar.recv;if(r){const b=[PHONE_BASE[0]-0.1,0.88,PHONE_BASE[2]];for(let i=0;i<=12;i++){const t=i/12,x=lerp(r[0],b[0],t),z=lerp(r[2],b[2],t),y=lerp(r[1],b[1],t)-Math.sin(t*Math.PI)*0.22;B.box(TRS(x,y,z,t*6,0.022,0.022,0.022),hex(0xa0101e));}}
 for(const p of briefParts)B.box(A.mul(A.T(p.x,p.y,p.z),A.S(p.s,p.s,p.s)),[0.72,0.7,0.78]);
 drawTankLife(B,menuT,-2.35,-0.25,-0.99,0.05,1.55,0.3,0.72,0.7,2.25);tankGlass(P,-2.35,-0.25,-1.28,-0.7,0.6,2.45);}
