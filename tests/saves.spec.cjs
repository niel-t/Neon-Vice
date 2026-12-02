const { test, expect } = require('./fixtures.cjs');

// SAVE BACKUP (saves.js): the whole save as a code to copy, share or download and paste back on any device, a rolling backup
// copy that a wiped save can't overwrite, and the phone-app files (manifest, service worker, icons) the page links to.
test('save backup: a save code restores every key, bad codes are refused, and the rolling backup survives a wipe', async ({ openGame }) => {
  const page = await openGame({ nb86jobs: { top: 6, sel: 6 } });
  // a save with progress and a field the game doesn't know about, which must survive the round trip untouched
  await page.evaluate(() => { selIdx = 0; const p = myProg(); p.wallet = 123456; p.futureField = { keep: 'me' }; saveProg(); });
  const code = await page.evaluate(() => saveEncode(saveSnapshot()));
  expect(code).toMatch(/^NV1:/);
  const back = await page.evaluate(c => saveDecode(c).then(s => ({ top: JSON.parse(s.keys.nb86jobs).top, prog: s.keys.nb86prog === localStorage.getItem('nb86prog') })), code);
  expect(back).toEqual({ top: 6, prog: true });
  // the plain fallback reads back too, and junk or cut-short codes are refused with a message instead of loading
  expect(await page.evaluate(() => { const raw = new TextEncoder().encode(JSON.stringify(saveSnapshot())); return saveDecode('NV0:' + b64FromBytes(raw)).then(s => !!s.keys.nb86prog); })).toBe(true);
  for (const bad of ['hello', 'NV1:AAAA', code.slice(0, 40)]) expect(await page.evaluate(c => saveDecode(c).then(() => 'loaded', e => e.message), bad)).not.toBe('loaded');

  // the rolling backup: written on demand, and a wiped save does not replace it
  expect(await page.evaluate(() => saveBackupNow(true))).toBe(true);
  const wiped = await page.evaluate(() => { const keep = localStorage.getItem('nb86prog'), keepJ = localStorage.getItem('nb86jobs');
    localStorage.setItem('nb86prog', JSON.stringify({ don: {} })); localStorage.setItem('nb86jobs', JSON.stringify({ top: 0 }));
    const wrote = saveBackupNow(true), bak = JSON.parse(localStorage.getItem('nb86bak'));
    localStorage.setItem('nb86prog', keep); localStorage.setItem('nb86jobs', keepJ);
    return { wrote, top: JSON.parse(bak.keys.nb86jobs).top, list: saveBackups().map(b => b.k) }; });
  expect(wiped).toEqual({ wrote: false, top: 6, list: ['nb86bak'] });

  // the screen: settings > SAVE BACKUP shows the code; a wiped player pastes it back and gets everything again
  await page.evaluate(() => { $('bSettings').click(); });
  await page.locator('#bSaveCode').click();
  await expect(page.locator('#sSave')).toHaveClass(/on/);
  await expect.poll(() => page.locator('#svCode').inputValue()).toMatch(/^NV1:/);
  await page.evaluate(() => { localStorage.setItem('nb86prog', JSON.stringify({})); localStorage.setItem('nb86jobs', JSON.stringify({ top: 0 })); });
  await page.locator('#svPaste').fill(code);
  await page.locator('#svLoad').click();
  await expect(page.locator('#svConfirm')).toBeVisible();
  await Promise.all([page.waitForEvent('load'), page.locator('#svYes').click()]);
  await page.waitForFunction(() => typeof myProg === 'function');
  const after = await page.evaluate(() => { selIdx = 0; const p = myProg(); return { wallet: p.wallet, keep: p.futureField && p.futureField.keep, top: JOBS.top, undo: !!localStorage.getItem('nb86undo') }; });
  expect(after).toEqual({ wallet: 123456, keep: 'me', top: 6, undo: true });
  // Escape leaves the screen back to the settings list
  await page.evaluate(() => { $('bSettings').click(); $('bSaveCode').click(); });
  await expect(page.locator('#sSave')).toHaveClass(/on/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#sPause')).toHaveClass(/on/);
});

test('phone app: the page links a valid manifest with icons, and the service worker file is served', async ({ openGame, artifactURL }) => {
  const page = await openGame();
  const m = await page.evaluate(async () => { const href = document.querySelector('link[rel=manifest]').href; const j = await (await fetch(href)).json();
    const icons = await Promise.all(j.icons.map(async i => (await fetch(new URL(i.src, href))).ok));
    const sw = await fetch('sw.js'); return { name: j.short_name, display: j.display, start: j.start_url, icons, sw: sw.ok && (await sw.text()).includes('network-first'), apple: !!document.querySelector('link[rel=apple-touch-icon]') }; });
  expect(m).toEqual({ name: 'Neon Vice', display: 'fullscreen', start: './', icons: [true, true, true], sw: true, apple: true });
  // the install button stays hidden until the browser offers an install
  expect(await page.locator('#bInstall').isVisible()).toBe(false);
});
