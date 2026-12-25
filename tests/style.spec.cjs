const { test, expect } = require('./fixtures.cjs');

// Art style (Tristan, 2026-12-25: "Sunset Pastel"): the pastel sunset look is the default, LOOK in the options
// switches to the old night look and back, and each look builds its shaders and light with it.
test('style: sunset pastel is the default look, and LOOK switches to night and back', async ({ openGame }) => {
  const page = await openGame();
  expect(await page.evaluate(() => [ART_STYLE, ART_PASTEL, document.documentElement.classList.contains('pastel')])).toEqual(['pastel', true, true]);
  // the page's neon palette is swapped for its sunset twin
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.btn')).backgroundColor)).toBe('rgb(255, 127, 168)');
  await page.evaluate(() => startLevel(0));
  await expect.poll(() => page.evaluate(() => typeof RU !== 'undefined' && !!RU && !RU.menu)).toBe(true);
  // golden hour: a low warm sun, a peach sky
  const light = await page.evaluate(() => ({ ld: RU.ld[1], warm: RU.lc[0] > RU.lc[2], sky: RU.fogC[0] > 0.5 }));
  expect(light.ld).toBeGreaterThan(-0.8);
  expect(light).toMatchObject({ warm: true, sky: true });
  await page.evaluate(() => { state = 'title'; syncSetBtns(); });
  await expect(page.locator('#bStyle')).toHaveText('LOOK: SUNSET');
  await Promise.all([page.waitForNavigation(), page.evaluate(() => document.getElementById('bStyle').click())]);
  await expect.poll(() => page.evaluate(() => typeof syncSetBtns === 'function' && (syncSetBtns(), [ART_STYLE, localStorage.getItem('nvstyle')]))).toEqual(['classic', 'classic']);
  await expect(page.locator('#bStyle')).toHaveText('LOOK: NIGHT');
  expect(await page.evaluate(() => document.documentElement.classList.contains('pastel'))).toBe(false);
  await Promise.all([page.waitForNavigation(), page.evaluate(() => document.getElementById('bStyle').click())]);
  await expect.poll(() => page.evaluate(() => typeof ART_STYLE !== 'undefined' && ART_STYLE)).toBe('pastel');
});

// Photo materials (2026-12-25 pilot): the new renderer loads the CC0 photo texture strips and draws the level with them.
test('style: the new renderer loads the photo materials and draws a level with them', async ({ openGame }) => {
  test.setTimeout(240_000);
  const page = await openGame({ nvgfx: undefined });
  await expect.poll(() => page.evaluate(() => NX.ready || NX.failed), { timeout: 30_000 }).toBe(true);
  await page.evaluate(() => startLevel(0));
  await expect.poll(() => page.evaluate(() => NX.frames || 0), { timeout: 150_000 }).toBeGreaterThan(2);
  await expect.poll(() => page.evaluate(() => !!NX.photo), { timeout: 30_000 }).toBe(true);
  const f0 = await page.evaluate(() => NX.frames);
  await expect.poll(() => page.evaluate(() => NX.frames), { timeout: 60_000 }).toBeGreaterThan(f0 + 2);
  expect(await page.evaluate(() => ({ failed: NX.failed, live: NX.live, dark: NX.dark }))).toEqual({ failed: false, live: true, dark: 0 });
});
