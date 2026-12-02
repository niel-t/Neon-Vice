const { test, expect } = require('./fixtures.cjs');

// THE BOOKS (economy.js): upkeep on owned homes after each job, a banner that sums rent and upkeep, and the Metro-Dade payoff.
test('economy: home upkeep and the books after a job, and paying off Metro-Dade cools the heat once per job', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(() => {
    NOARRIVE = true; const out = {};
    selIdx = 1; sessionReset(1); const p = myProg(); arm(); p.wallet = 100000; p.paid = true; p.debt = 0;
    // Room 14 is free to run; the Studio and the Penthouse cost 0.5% of their price
    p.homes = [0]; out.free = econUpkeep(p);
    p.homes = [0, 1, 2]; out.upkeep = econUpkeep(p);
    // a finished job pays rent from a property, charges upkeep and reports both
    mallProps(p).laundro = 1;
    startLevel(1); EMP_NEWS.length = 0; G.take = 1000; G.paid = 0; const w0 = p.wallet; payout();
    out.books = EMP_NEWS.find(n => n[0].startsWith('THE BOOKS'));
    out.net = p.wallet - w0 - (1000 - cutOf(1000));
    out.lastpay = LASTPAY.upkeep; out.rent = LASTPAY.rent;
    // upkeep never takes the wallet below zero
    p.wallet = 30; out.capped = econBooks(p, 0); out.after = p.wallet;
    // Metro-Dade: costs money, cools every active crew by 40, once per job
    p.wallet = 100000; JOBS.top = 9; const e = empSave(p); for (const g in EMP_GANGS) e.heat[g] = 60;
    out.cost = econBribeCost(p); out.state0 = econBribeState(p);
    out.msg = econBribe(); out.heat = Object.keys(EMP_GANGS).filter(g => empActive(g)).map(g => e.heat[g]);
    out.paid = 100000 - p.wallet; out.again = econBribeState(p);
    return out;
  });
  expect(r.free).toBe(0);
  expect(r.upkeep).toBe(250); // 60 + 200, rounded to $50
  // rent = the laundromat's $500 plus whatever tenants pay in the homes you don't live in
  expect(r.rent).toBeGreaterThanOrEqual(500);
  const f = n => n.toLocaleString('en-US');
  expect(r.books).toEqual(['THE BOOKS · +$' + f(r.rent - 250), 'RENT +$' + f(r.rent) + ' · UPKEEP -$250']);
  expect(r.net).toBe(r.rent - 250);
  expect(r.lastpay).toBe(250);
  expect([r.capped, r.after]).toEqual([30, 0]);
  expect(r.state0).toBe('ok'); expect(r.cost).toBeGreaterThanOrEqual(2000);
  expect(r.heat.every(h => h === 20)).toBe(true);
  expect(r.paid).toBe(r.cost); expect(r.again).toBe('used');
});

test('economy: the Empire screen shows the payoff button and it works from a tap', async ({ openGame }) => {
  const page = await openGame();
  await page.evaluate(() => { NOARRIVE = true; selIdx = 1; sessionReset(1); const p = myProg(); arm(); p.wallet = 100000; JOBS.top = 9;
    const e = empSave(p); for (const g in EMP_GANGS) e.heat[g] = 50; loadHub('drive', 'parked'); openCarMenu(); $('bCarEmpire').click(); });
  const b = page.locator('#emList [data-act="bribe"]');
  await expect(b).toContainText('PAY OFF METRO-DADE');
  await b.click();
  await expect(page.locator('#emMsg')).toContainText('cooler');
  await expect(page.locator('#emList [data-act="bribe"]')).toBeDisabled();
});
