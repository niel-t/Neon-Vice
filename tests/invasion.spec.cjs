const { test, expect } = require('./fixtures.cjs');

// HOME INVASIONS (invasion.js): a crew breaks in while you are out; heading home you walk in on them in your own place.
test('invasions: a break-in is rolled after a floor, heading home starts the fight in your own place, clearing it pays and ends it', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(() => {
    NOARRIVE = true; const out = {};
    selIdx = 1; sessionReset(1); const p = myProg(); const a = arm(); p.debt = 0; p.paid = true; JOBS.top = 6; p.homes = [0, 1, 2, 3, 4, 5, 6, 7];
    // the roll: never early, never twice in a row
    JOBS.top = 1; out.early = invRoll(p, 0); JOBS.top = 6;
    out.miss = invRoll(p, 0.5); out.hit = invRoll(p, 0); out.again = (p.inv = null, invRoll(p, 0));
    // every home makes a fight map with you inside and guards you can reach
    out.homes = {};
    for (let h = 0; h < 8; h++) {
      if (!HUBS['home' + h]) continue; p.home = h; const fu = homeFurn(); for (const it of catOf(h)) if (it.k !== 'girls') fu[it.k] = 1; p.inv = { h, lvl: 5, tried: 0 }; goHome();
      const g = G, W = g.W, pl = g.player;
      const seen = new Uint8Array(W * g.H), q = [Math.floor(pl.z) * W + Math.floor(pl.x)]; seen[q[0]] = 1;
      for (let k = 0; k < q.length; k++) { const c = q[k], x = c % W, z = c / W | 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (z + dz) * W + x + dx; if (seen[n] || g.solid[n] || g.furn[n]) continue; seen[n] = 1; q.push(n); } }
      const es = g.enemies.filter(e => e.alive);
      // your own furniture is in the fight: drawn as at home, blocking you and stopping bullets, and nobody from the household is there
      const fc = []; for (let i = 0; i < g.furn.length; i++) if (g.furn[i] === INV_FURN) fc.push(i);
      const c0 = fc[0], cover = c0 !== undefined && WORLD.cell.rayBlock(g, c0 % W, c0 / W | 0, true) && !WORLD.cell.rayBlock(g, c0 % W, c0 / W | 0, false) && !g.solid[c0];
      buildDynamic(); const drawn = !!g.slots && g.invHome === true && g.pets.length === 0;
      out.homes[h] = { mission: MISSION, hub: !!g.def.hub, n: es.length, reach: es.every(e => seen[Math.floor(e.z) * W + Math.floor(e.x)]), npcs: g.npcs.length, tried: p.inv.tried, furn: fc.length, cover, drawn };
    }
    // clear the last one: it ends where you stand, pays with no cut and the break-in is over
    p.home = 0; p.inv = { h: 0, lvl: 5, tried: 0 }; goHome(); const w0 = p.wallet;
    for (const e of G.enemies) e.alive = false; G.score = 3000;
    for (let k = 0; k < 4 && state === 'play'; k++) update(0.05);
    out.res = [state, MISSION]; payout(); out.paid = p.wallet - w0; out.after = p.inv; out.won = p.invWon;
    // walking away costs 10% of the wallet, and you get home
    p.inv = { h: 0, lvl: 5, tried: 1 }; p.wallet = 20000; goHome(); out.walk = [p.wallet, p.inv, MISSION !== 'inv_home' || !!G.def.hub];
    return out;
  });
  expect(r.early).toBe(false);
  expect([r.miss, r.hit, r.again]).toEqual([false, true, false]);
  expect(Object.keys(r.homes).length).toBeGreaterThanOrEqual(4);
  for (const h in r.homes) {
    const o = r.homes[h];
    expect([o.mission, o.hub, o.tried], 'home ' + h).toEqual(['inv_home', false, 1]);
    expect(o.n, 'home ' + h).toBeGreaterThanOrEqual(4);
    expect(o.reach, 'home ' + h).toBe(true);
    expect(o.npcs, 'home ' + h).toBe(0);
    expect(o.furn, 'home ' + h).toBeGreaterThan(0);
    expect([o.cover, o.drawn], 'home ' + h).toEqual([true, true]);
  }
  expect(r.res[0]).toBe('results');
  expect(r.paid).toBeGreaterThanOrEqual(3000);
  expect(r.after).toBe(null);
  expect(r.won).toBe(1);
  expect(r.walk[0]).toBe(18000);
  expect(r.walk[1]).toBe(null);
  expect(r.walk[2]).toBe(true);
});
