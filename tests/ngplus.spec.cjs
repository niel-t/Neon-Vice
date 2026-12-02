const { test, expect } = require('./fixtures.cjs');

// NEW GAME+ (ngplus.js) and KINGPIN (empire.js): replay the campaign at a higher tier after the ending; the Commission after King of Miami.
test('new game+: locked until the ending, tiers add guards, better guns and pay, finishing Act 5 opens the next tier', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(() => {
    NOARRIVE = true; const out = {};
    selIdx = 2; sessionReset(2); const p = myProg(); arm(); p.debt = 0; p.paid = true;
    JOBS.top = 10; out.locked = [ngpOpen(), ngpBtn()];
    JOBS.top = 17; JOBS.best[16] = { g: 'B', t: 300, s: 1000, c: 2, ch: 'don', d: 'easy' };
    out.open = ngpOpen(); out.tier0 = ngpTier();
    startLevel(5); out.base = [G.enemies.length, G.ngp];
    // the floor select switch
    show('sSelect'); state = 'select'; updateSelect();
    document.querySelector('#cFloor [data-ngp]').click(); out.tier1 = ngpTier(); out.btn = document.querySelector('#cFloor [data-ngp]').textContent;
    document.querySelector('#cFloor [data-ngp]').click(); out.wrap = ngpTier();
    p.ngp = 1; startLevel(5); const g = G;
    out.ng = [g.enemies.length, g.ngp, g.enemies.filter(e => !e.boss && e.weapon && ['pistol', 'smg', 'm16', 'shotgun'].includes(e.weapon.type) && !e.kind).length, g.enemies.some(e => (e.rmul || 1) < 1)];
    out.near = g.enemies.filter(e => Math.hypot(e.x - g.player.x, e.z - g.player.z) < 10 && e.ngpNew).length;
    g.score = 1000; g.ngpPaid = 0; ngpPay(g); out.pay = g.score; ngpPay(g); out.payOnce = g.score;
    // finishing the last floor on the top tier opens tier 2
    startLevel(16); out.last = G.ngp; MISSION = 'c16'; ngpFinish(p); out.max = p.ngpMax; p.ngp = 2; out.tier2 = ngpTier();
    return out;
  });
  expect(r.locked).toEqual([false, '']);
  expect(r.open).toBe(true);
  expect(r.tier0).toBe(0);
  expect(r.base[1]).toBe(0);
  expect(r.tier1).toBe(1);
  expect(r.btn).toContain('NG+');
  expect(r.wrap).toBe(0);
  expect(r.ng[0]).toBe(r.base[0] + 2);
  expect(r.ng[1]).toBe(1);
  expect(r.ng[2]).toBe(0);
  expect(r.ng[3]).toBe(true);
  expect(r.near).toBe(0);
  expect([r.pay, r.payOnce]).toEqual([1500, 1500]);
  expect(r.last).toBe(1);
  expect(r.max).toBe(2);
  expect(r.tier2).toBe(2);
});

test('kingpin: after King of Miami the Commission raids, holding a raid counts toward the title', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(() => {
    NOARRIVE = true; const out = {};
    selIdx = 1; sessionReset(1); const p = myProg(); arm(); p.debt = 0; p.paid = true; JOBS.top = 16;
    const w = dlgObj(p, 'wflags'), e = empSave(p);
    out.before = empActive('commission');
    for (const x of EMP_PLACES) w['own_' + x.k] = 1; for (const g in EMP_GANGS) if (g !== 'commission') w['wiped_' + g] = 1;
    empCrown(p); out.king = [empKing(p), !!w.king_miami, empActive('commission'), empTitle(p)];
    // their heat only climbs
    e.heat.commission = 50; e.raid = {}; empPay(p); out.heat = e.heat.commission;
    // a raid you hold is a year on the throne
    const x = EMP_FRONTS[0]; e.raid[x.k] = { g: 'commission', d: e.day + 5 };
    MISSION = 'e_' + x.k; empTaken(p, x.k); out.reign = [e.reign, !!e.raid[x.k], e.heat.commission];
    e.reign = 3; out.title = empTitle(p);
    // the Empire screen still renders with the Commission in play
    loadHub('drive', 'parked'); openCarMenu(); $('bCarEmpire').click(); out.screen = state;
    return out;
  });
  expect(r.before).toBe(false);
  expect(r.king).toEqual([true, true, true, 'KING OF MIAMI']);
  expect(r.heat).toBeGreaterThanOrEqual(60);
  expect(r.reign[0]).toBe(1);
  expect(r.reign[1]).toBe(false);
  expect(r.title).toBe('KINGPIN');
  expect(r.screen).toBe('empire');
});
