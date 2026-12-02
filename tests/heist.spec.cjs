const { test, expect } = require('./fixtures.cjs');

// HEISTS (heist.js): case La Perla in the casino, plan on the phone (crew, gear, approach), then pull the vault job.
test('heist: case the casino, plan on the phone, quiet run with Pixel, loud run with Tony, refill clock', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(() => {
    NOARRIVE = true; const out = {};
    selIdx = 1; sessionReset(1); const p = myProg(); arm(); p.wallet = 50000; p.debt = 0; p.paid = true; JOBS.top = 9;
    // casing: three USE targets in the casino until each is noted
    loadHub('casino'); if (G.seq) seqSkip();
    let t = []; heistCaseTargets(G, t); out.caseN = t.length;
    for (const x of t) x.fn();
    t = []; heistCaseTargets(G, t); out.caseAfter = t.length;
    const s = heistSave(p); out.cased = heistCased(s);
    // the planning board opens from the phone
    state = 'play'; show(null); openPhone(); out.phHeist = $('phHeist').style.display !== 'none';
    $('phHeist').click(); out.st = state; out.blocked = $('hsGo').disabled;
    document.querySelector('[data-hcrew="pixel"]').click();
    document.querySelector('[data-hgear="key"]').click(); out.paidKey = 50000 - p.wallet;
    document.querySelector('[data-hhow="quiet"]').click();
    out.ready = !$('hsGo').disabled; out.msg = $('hsMsg').textContent;
    // back goes to the phone
    closeHeist(); out.back = state; closePhone();
    // quiet run: the first guard who spots you is Pixel's glitch, the vault opens in 4 s, three bags, clean job
    startMission('h_perla'); const g = G, h = g.heist;
    out.job = [MISSION, !!h, h.quiet, h.need, h.bags.length, g.obj.label, g.solid[Math.floor(h.vault.z) * g.W + Math.floor(h.vault.x)]];
    out.gearSpent = Object.keys(heistSave(p).gear).length;
    const e = g.enemies.find(q => q.alive); out.glitch = heistSpotted(e); out.alarm1 = h.alarm;
    const pl = g.player; pl.x = h.door.x + 0.6; pl.z = h.door.z;
    out.act = objAction(pl) && objAction(pl).h; objGrab(pl); out.alarmCard = h.alarm;
    heistTick(2); out.prog = heistProgress(); heistTick(3);
    out.open = [h.open, g.solid[Math.floor(h.vault.z) * g.W + Math.floor(h.vault.x)], g.obj.label];
    const s0 = g.score;
    for (const b of h.bags) { pl.x = b.x; pl.z = b.z; out.bagAct = objAction(pl) && objAction(pl).b; objGrab(pl); }
    out.bags = [g.obj.n, g.obj.done, g.score - s0];
    // the job pays: the run counts and the vault refills four jobs later
    for (const q of g.enemies) q.alive = false;
    g.take = g.score; payout(); const s1 = heistSave(p);
    out.runs = [s1.runs, s1.crew, s1.how, heistBlock(s1)];
    // a loud run with Big Tony: alarm at once, extra armour, backup from the alley
    s1.last = -99; s1.crew = 'tony'; s1.gear = { drill: 1 }; s1.how = 'loud';
    startMission('h_perla'); const g2 = G, h2 = g2.heist;
    out.loud = [h2.loud, h2.alarm, h2.need, g2.player.armor >= 1];
    g2.player.x = h2.door.x + 0.6; g2.player.z = h2.door.z;
    out.loudAct = objAction(g2.player).b; objGrab(g2.player);
    const n0 = g2.enemies.length; heistTick(3.1); out.wave = g2.enemies.length - n0;
    // a guard seeing you in a loud run changes nothing
    out.spotLoud = heistSpotted(g2.enemies[0]);
    return out;
  });
  expect(r.caseN).toBe(3);
  expect(r.caseAfter).toBe(0);
  expect(r.cased).toBe(true);
  expect(r.phHeist).toBe(true);
  expect(r.st).toBe('heist');
  expect(r.blocked).toBe(true);
  expect(r.paidKey).toBe(4000);
  expect(r.ready).toBe(true);
  expect(r.msg).toContain('Ready');
  expect(r.back).toBe('phone');
  expect(r.job).toEqual(['h_perla', true, true, 4, 3, 'OPEN THE VAULT', 1]);
  expect(r.gearSpent).toBe(0);
  expect([r.glitch, r.alarm1]).toEqual([true, false]);
  expect(r.act).toBe('SWIPE THE KEYCARD');
  expect(r.alarmCard).toBe(false);
  expect(r.prog).toBeCloseTo(0.5, 2);
  expect(r.open).toEqual([true, 0, 'TAKE THE CASH']);
  expect(r.bagAct).toBe('BAG');
  const bag = Math.round(40000 * 0.85);
  expect(r.bags).toEqual([3, true, 3 * bag + Math.round(3 * bag * 0.5)]);
  expect(r.runs[0]).toBe(1);
  expect(r.runs[1]).toBe('');
  expect(r.runs[3]).toContain('refills');
  expect(r.loud).toEqual([true, true, 20, true]);
  expect(r.loudAct).toBe('DRILL');
  expect(r.wave).toBe(2);
  expect(r.spotLoud).toBe(false);
});
