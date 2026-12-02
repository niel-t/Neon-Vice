const { test, expect } = require('./fixtures.cjs');

// TROPHIES AND HIDDEN TAPES (tapes.js): twenty tapes in fixed, reachable spots across the hubs; a trophy cabinet in every home.
test('tapes: every hub tape lies on reachable floor, picking one up counts, unlocks its song and shows on the phone', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(() => {
    NOARRIVE = true; const out = { hubs: {} };
    selIdx = 1; sessionReset(1); const p = myProg(); arm(); p.debt = 0; p.paid = true; JOBS.top = 17; p.homes = [0, 1, 2, 3, 5];
    const hubs = [...new Set(HUB_TAPES.map(t => t.hub))];
    for (const h of hubs) {
      loadHub(h, h.startsWith('home') ? 'home' : 'in'); for (let i = 0; i < 6 && G.seq; i++) seqSkip(); G.tapes = null; G.seq = null;
      tapeTick(0.016); const g = G, W = g.W, pl = g.player;
      // flood fill from where you stand
      const seen = new Uint8Array(W * g.H), q = [Math.floor(pl.z) * W + Math.floor(pl.x)]; seen[q[0]] = 1;
      for (let k = 0; k < q.length; k++) { const c = q[k], x = c % W, z = c / W | 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (z + dz) * W + x + dx; if (x + dx < 0 || z + dz < 0 || x + dx >= W || z + dz >= g.H || seen[n] || g.solid[n]) continue; seen[n] = 1; q.push(n); } }
      out.hubs[h] = { want: HUB_TAPES.filter(t => t.hub === h).length, n: g.tapes.length, reach: g.tapes.every(t => seen[Math.floor(t.z) * W + Math.floor(t.x)]) };
      for (const t of g.tapes) { pl.x = t.x; pl.z = t.z; tapeTick(0.016); }
    }
    out.found = tapeN(); out.song = tapeOK('n_voltage'); out.hifi = HIFI_TRACKS.includes('n_voltage');
    // the same spots every time
    loadHub('drive', 'in'); for (let i = 0; i < 6 && G.seq; i++) seqSkip(); G.seq = null; p.tapes = {}; G.tapes = null; tapeTick(0.016); const a = G.tapes.map(t => [t.x, t.z]);
    G.tapes = null; tapeSetup(G); out.same = JSON.stringify(a) === JSON.stringify(G.tapes.map(t => [t.x, t.z]));
    return out;
  });
  for (const h in r.hubs) { expect(r.hubs[h].n, h).toBe(r.hubs[h].want); expect(r.hubs[h].reach, h).toBe(true); }
  expect(r.found).toBe(20);
  expect([r.song, r.hifi]).toEqual([true, true]);
  expect(r.same).toBe(true);
});

test('trophies: a cabinet by the door in every home, one plinth per big win, USE reads them', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(() => {
    NOARRIVE = true; const out = {};
    selIdx = 2; sessionReset(2); const p = myProg(); arm(); p.debt = 0; p.paid = true; JOBS.top = 8; p.homes = [0, 1, 2];
    out.homes = [];
    for (const h of ['home0', 'home1', 'home2']) { loadHub(h, 'home'); for (let i = 0; i < 6 && G.seq; i++) seqSkip(); G.seq = null; G.trophy = null; tapeTick(0.016); out.homes.push(!!(G.trophy && G.trophy.ok)); }
    out.n = trophyN();
    const t = hubTargets(G).find(q => q.k === 'trophy'); out.lbl = t && t.lbl;
    let said = null; const b = banner; banner = (a, c) => { said = [a, c]; }; trophyLook(); banner = b; out.said = said;
    // the phone lists them too
    goHome(); for (let i = 0; i < 6 && G.seq; i++) seqSkip(); state = 'play'; show(null); openPhone(); $('phTapes').click(); out.phone = $('phMsg').textContent;
    return out;
  });
  expect(r.homes).toEqual([true, true, true]);
  expect(r.n).toBe(2);
  expect(r.lbl).toBe('TROPHY CABINET · 2/7');
  expect(r.said[0]).toContain('(2/7)');
  expect(r.phone).toContain('TAPES 0/20');
  expect(r.phone).toContain('TROPHIES 2/7');
});
