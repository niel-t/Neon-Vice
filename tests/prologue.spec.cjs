const { test, expect } = require('./fixtures.cjs');

// PROLOGUE AND GRADUAL UNLOCKS (prologue.js): a new operator's first PLAY is the night that sent them to Miami; the car menu opens up as you go.
test('prologue: first PLAY plays the operator\'s past, then on to McWey; offered once', async ({ openGame }) => {
  const page = await openGame();
  await page.evaluate(() => { NOARRIVE = true; selIdx = 1; JOBS.top = 0; JOBS.sel = 0; const p = myProg(); p.seen = {}; delete p.run; $('bPlay').click(); });
  await expect.poll(() => page.evaluate(() => typeof MISSION === 'string' && MISSION), { timeout: 10000 }).toBe('prologue');
  const r = await page.evaluate(async () => {
    const out = {}; const g = G;
    out.op = CHARS[selIdx].id; out.start = [g.def.name, g.def.prologue, !g.def.hub, g.enemies.filter(e => e.alive).length, g.items.length, myProg().seen.prologue, proDue()];
    for (const e of g.enemies) e.alive = false; g.time = 40; finishLevel(); out.res = state;
    pendingPerks = 0; await new Promise(r => setTimeout(r, 1000)); state = 'results'; $('bNextLvl').click(); await new Promise(r => setTimeout(r, 4000));
    out.after = [state, G.def.hub || null, MISSION];
    return out;
  });
  expect(r.op).toBe('money');
  expect(r.start).toEqual(['GLASS & PRYCE · 1985', 'money', true, 5, 1, 1, false]);
  expect(r.res).toBe('results');
  expect(r.after[1], JSON.stringify(r.after)).not.toBe(null);
});

test('unlocks: the car menu opens up floor by floor', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(() => {
    NOARRIVE = true; selIdx = 0; sessionReset(0); const p = myProg(); arm(); p.debt = 0; p.paid = true; delete p.unl; loadHub('drive', 'parked');
    const vis = () => ['bCarClub', 'bCarDealer', 'bCarStocks', 'bCarCasino'].map(id => $(id).style.display !== 'none');
    const out = {};
    for (const t of [0, 1, 2, 4]) { JOBS.top = t; state = 'play'; openCarMenu(); out[t] = vis(); if (t === 1) out.ping = $('bCarClub').classList.contains('sxPing'); closeCarMenu(); }
    // a save already far along gets everything without fanfare
    delete p.unl; $('bCarClub').classList.remove('sxPing'); JOBS.top = 12; state = 'play'; openCarMenu(); out.old = [vis(), $('bCarClub').classList.contains('sxPing')]; closeCarMenu();
    return out;
  });
  expect(r[0]).toEqual([false, false, false, false]);
  expect(r[1]).toEqual([true, false, false, false]);
  expect(r.ping).toBe(true);
  expect(r[2]).toEqual([true, true, true, false]);
  expect(r[4]).toEqual([true, true, true, true]);
  expect(r.old).toEqual([[true, true, true, true], false]);
});
