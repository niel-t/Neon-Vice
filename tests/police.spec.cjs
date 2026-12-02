const { test, expect } = require('./fixtures.cjs');

// METRO-DADE (police.js): loud jobs raise police heat; with two stars cruisers chase you at the wheel; get boxed in and you are busted, outrun them and you lose them.
test('police: heat from loud jobs, a chase on the road, busted when boxed in, lost when outrun', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(() => {
    NOARRIVE = true; const out = {};
    selIdx = 1; sessionReset(1); const p = myProg(); arm(); p.debt = 0; p.paid = true; JOBS.top = 5; p.cops = 0;
    out.heat = [copHeat(p, { shots: 20, kills: 3 }), copHeat(p, { shots: 60, kills: 14 }), copHeat(p, { shots: 2, kills: 0 }), copHeat(p, { shots: 999, kills: 99, alarm: 1 }), copHeat(p, { shots: 999, kills: 99 })];
    const road = () => { CRUISE = { id: 'r_nails', name: 'TEST', sub: '', area: 'X', t: 0 }; HUBS.cruise = cruiseDef('r_nails', 'TEST', 'X'); loadHub('cruise', 'cruise'); for (let i = 0; i < 4 && G.seq; i++) seqSkip(); };
    // one star: no chase
    p.cops = 1; road(); for (let k = 0; k < 120; k++) update(0.05); out.calm = G.cops;
    // three stars: three cruisers after 4 s, they close in
    p.cops = 3; road(); for (let k = 0; k < 100; k++) update(0.05);
    out.chase = [!!G.cops, G.cops && G.cops.list.length];
    // sit still with one on you: busted
    const c = G.pcar, w0 = p.wallet = 20000; const q = G.cops.list[0]; for (let k = 0; k < 80 && G.cops; k++) { q.x = c.x + 1.8; q.z = c.z; q.v = 0; c.vx = c.vz = 0; update(0.05); }
    out.bust = [G.cops, p.cops, w0 - p.wallet];
    // again, and this time outrun them (teleport them far away and keep them there)
    p.cops = 4; road(); for (let k = 0; k < 90; k++) update(0.05); out.chase4 = G.cops && G.cops.list.length;
    for (let k = 0; k < 200 && G.cops; k++) { for (const o of G.cops.list) { o.x = G.pcar.x + 40 > G.W - 2 ? 2 : G.pcar.x + 40; o.z = 2; o.v = 0; } update(0.05); }
    out.lost = [G.cops, p.cops];
    // indoors: nothing
    p.cops = 5; goHome(); for (let i = 0; i < 6 && G.seq; i++) seqSkip(); state = 'play'; for (let k = 0; k < 120; k++) update(0.05); out.home = G.cops || null;
    return out;
  });
  expect(r.heat).toEqual([1, 3, 2, 4, 5]);
  expect(r.calm == null).toBe(true);
  expect(r.chase).toEqual([true, 3]);
  expect(r.bust[0]).toBe(null);
  expect(r.bust[1]).toBe(0);
  expect(r.bust[2]).toBe(3000 + 1000);
  expect(r.chase4).toBe(4);
  expect(r.lost).toEqual([null, 2]);
  expect(r.home).toBe(null);
});
