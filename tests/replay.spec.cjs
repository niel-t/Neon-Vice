const { test, expect } = require('./fixtures.cjs');

// VHS REPLAYS (replay.js): the last fifteen seconds of a floor are kept as small JPEGs; WATCH THE TAPE plays them on an old TV.
test('replays: a floor tapes itself, the results offer WATCH THE TAPE, it plays and ejects, hubs tape nothing', async ({ openGame }) => {
  const page = await openGame();
  await page.evaluate(() => {
    NOARRIVE = true; selIdx = 1; sessionReset(1); const p = myProg(); arm(); p.debt = 0; p.paid = true; JOBS.top = 3;
    startLevel(0); state = 'play'; show(null);
  });
  await expect.poll(() => page.evaluate(() => VHS.buf.length), { timeout: 30000 }).toBeGreaterThan(12);
  const r = await page.evaluate(async () => {
    const out = {};
    out.blob = [VHS.buf[0].b.type, VHS.buf[0].b.size > 500, VHS.cv.width];
    out.capped = VHS.buf.length <= VHS_MAX;
    const g = G; for (const e of g.enemies) e.alive = false; g.time = 95; g.score = 4000; g.gpts = 99999; finishLevel();
    out.btn = !!$('bTape') && $('sResults').contains($('bTape'));
    await new Promise(r => setTimeout(r, 150)); const n = VHS.buf.length; await new Promise(r => setTimeout(r, 400)); out.frozen = VHS.buf.length === n;
    $('bTape').click(); await new Promise(r => setTimeout(r, 800));
    out.open = [getComputedStyle($('vhs')).display, !!VHS.play, VHS.play && VHS.play.fr.length >= 12, VHS.play && VHS.play.i > 0];
    // the picture is not blank
    const c = $('vhsCv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let lit = 0; for (let k = 0; k < d.length; k += 16) if (d[k] + d[k + 1] + d[k + 2] > 60) lit++;
    out.lit = lit > 200;
    out.mime = vhsMime();
    $('vhsX').click(); out.shut = [getComputedStyle($('vhs')).display, VHS.play];
    // a new floor starts a fresh tape; hubs tape nothing
    startLevel(0); out.fresh = VHS.buf.length;
    goHome(); for (let i = 0; i < 6 && G.seq; i++) seqSkip(); state = 'play'; for (let k = 0; k < 20; k++) vhsGrab(0.2); await new Promise(r => setTimeout(r, 200)); out.hub = VHS.buf.length;
    return out;
  });
  expect(r.blob).toEqual(['image/jpeg', true, 320]);
  expect(r.capped).toBe(true);
  expect(r.btn).toBe(true);
  expect(r.frozen).toBe(true);
  expect(r.open).toEqual(['flex', true, true, true]);
  expect(r.lit).toBe(true);
  expect(r.mime).not.toBe('');
  expect(r.shut).toEqual(['none', null]);
  expect(r.fresh).toBe(0);
  expect(r.hub).toBe(0);
});
