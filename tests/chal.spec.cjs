const { test, expect, modelSettle } = require('./fixtures.cjs');

// FRIEND CHALLENGE LINKS (chal.js): a finished floor makes a link; opening it shows the challenge, TAKE IT sets up the floor,
// and finishing that floor says whether you beat it.
test('challenge links: make a link from the results, open it, take it, beat it', async ({ openGame }) => {
  const page = await openGame();
  const made = await page.evaluate(async () => {
    NOARRIVE = true; selIdx = 1; sessionReset(1); const p = myProg(); arm(); p.debt = 0; p.paid = true; JOBS.top = 3;
    let copied = null; Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    navigator.clipboard.writeText = async t => { copied = t; };
    startLevel(0); const g = G; for (const e of g.enemies) e.alive = false; g.time = 95; g.score = 4000; g.gpts = 99999; finishLevel();
    $('bChal').click(); await new Promise(r => setTimeout(r, 50));
    return { copied, btn: $('bChal').textContent, grade: G.grade };
  });
  expect(made.btn).toBe('LINK COPIED');
  expect(made.copied).toContain('beat 1:35 with');
  const url = made.copied.match(/https?:\/\/\S+/)[0];
  expect(url).toContain('?ch=');
  // a friend opens the link (same browser here: give them a save that has reached floor 1)
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => typeof PS2C !== 'undefined' && PS2C.ready && menuT > 0), modelSettle).toBe(true);
  const r = await page.evaluate(() => {
    const out = {};
    out.card = [getComputedStyle($('chalCard')).display, $('chalTxt').textContent, location.search, !!localStorage.getItem('nb86chal')];
    out.ch = { ...CHAL };
    JOBS.top = 3; chalCard(); $('chalGo').click(); out.take = [JOBS.sel, state];
    // they play it: slower and the challenge stands
    NOARRIVE = true; selIdx = 0; sessionReset(0); const p = myProg(); arm(); p.debt = 0; p.paid = true;
    startLevel(0); let g = G; out.isChal = !!g.chal; for (const e of g.enemies) e.alive = false; g.time = 200; g.score = 4000; g.gpts = 99999; finishLevel();
    out.lose = $('rStats').textContent.includes('NOT THIS TIME'); out.kept = !!CHAL;
    // faster, same grade: beaten, and the challenge is cleared
    startLevel(0); g = G; for (const e of g.enemies) e.alive = false; g.time = 60; g.score = 4000; g.gpts = 99999; finishLevel();
    out.win = $('rStats').textContent.includes('BEATEN'); out.cleared = CHAL === null && !localStorage.getItem('nb86chal');
    // a broken link is ignored
    out.bad = [chalDecode('nonsense'), chalDecode(chalEncode({ f: 99, t: 10, g: 'A' }))];
    return out;
  });
  expect(r.card[0]).not.toBe('none');
  expect(r.card[1]).toContain('A CHALLENGE FROM THE MONEY MAN');
  expect(r.card[1]).toContain('MOTEL SUNSET');
  expect(r.card[2]).toBe('');
  expect(r.card[3]).toBe(true);
  expect(r.ch.f).toBe(0);
  expect(r.ch.t).toBe(95);
  expect(r.take).toEqual([0, 'select']);
  expect(r.isChal).toBe(true);
  expect([r.lose, r.kept]).toEqual([true, true]);
  expect([r.win, r.cleared]).toEqual([true, true]);
  expect(r.bad).toEqual([null, null]);
});
