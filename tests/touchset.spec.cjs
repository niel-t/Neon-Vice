const { test, expect } = require('./fixtures.cjs');

// TOUCH CONTROLS (touchset.js): button size, left-handed mirror, aim assist strength, a fixed move stick and vibration,
// all saved with the settings and used by the real touch handlers.
const touch = (page, type, id, x, y) => page.evaluate(([type, id, x, y]) => {
  const hud = document.getElementById('hud'), t = new Touch({ identifier: id, target: hud, clientX: x, clientY: y });
  hud.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [t], changedTouches: [t] }));
}, [type, id, x, y]);

test('touch controls: size, handedness, assist and a fixed stick change the real controls and persist', async ({ openGame }) => {
  const page = await openGame();
  // the screen: settings > TOUCH CONTROLS, each button cycles its option
  await page.evaluate(() => { $('bSettings').click(); });
  await page.locator('#bTouchSet').click();
  await expect(page.locator('#sTouch')).toHaveClass(/on/);
  await expect(page.locator('#tsSize')).toHaveText('BUTTON SIZE: MEDIUM');
  await page.locator('#tsSize').click();
  await expect(page.locator('#tsSize')).toHaveText('BUTTON SIZE: LARGE');
  await page.locator('#tsLeft').click();
  await page.locator('#tsAssist').click(); // normal -> strong
  await page.locator('#tsFixed').click();
  await expect(page.locator('#tsAssist')).toHaveText('AIM ASSIST: STRONG');
  const css = await page.evaluate(() => document.getElementById('tsStyle').textContent);
  expect(css).toContain('scaleX(-1)'); expect(css).toContain('scale(-1.3,1.3)');
  // saved with the settings
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('nb86')).touch)).toEqual({ size: 'l', left: true, assist: 'strong', fixed: true, buzz: true });
  await page.keyboard.press('Escape');
  await expect(page.locator('#sPause')).toHaveClass(/on/);

  // in a floor, left-handed: a thumb on the RIGHT half moves (from the fixed corner), one on the LEFT half aims
  await page.evaluate(() => { NOARRIVE = true; startLevel(0); state = 'play'; show(null); touchMode = true; });
  const vp = await page.evaluate(() => ({ w: vw, h: vh, a: tsAnchor() }));
  await touch(page, 'touchstart', 1, vp.w * 0.7, vp.h * 0.5);
  await touch(page, 'touchstart', 2, vp.w * 0.2, vp.h * 0.5);
  const sticksNow = await page.evaluate(() => ({ L: sticks.L && [sticks.L.id, sticks.L.ox, sticks.L.oy, !!sticks.L.fix], R: sticks.R && sticks.R.id }));
  expect(sticksNow).toEqual({ L: [1, vp.a.x, vp.a.y, true], R: 2 });
  expect(vp.a.x).toBeGreaterThan(vp.w / 2);
  // a fixed stick keeps its base where it is however far the thumb travels
  await touch(page, 'touchmove', 1, vp.a.x - 200, vp.a.y);
  expect(await page.evaluate(() => [sticks.L.ox, sticks.L.oy])).toEqual([vp.a.x, vp.a.y]);
  await touch(page, 'touchend', 1, 0, 0); await touch(page, 'touchend', 2, 0, 0);
  expect(await page.evaluate(() => [sticks.L, sticks.R])).toEqual([null, null]);
  // aim assist strength comes from the setting
  expect(await page.evaluate(() => [tsAssist(), (SET.touch.assist = 'off', tsAssist()), (SET.touch.assist = 'normal', tsAssist())])).toEqual([0.5, 0, 0.32]);
  // back to right-handed: the left half moves again and floats under the thumb
  await page.evaluate(() => { SET.touch.left = false; SET.touch.fixed = false; tsApply(); });
  await touch(page, 'touchstart', 3, 100, 200);
  expect(await page.evaluate(() => sticks.L && [sticks.L.id, sticks.L.ox, sticks.L.oy])).toEqual([3, 100, 200]);
  await touch(page, 'touchend', 3, 0, 0);
  // vibration goes through rumble() on touch, and is skipped when switched off
  const buzz = await page.evaluate(() => { const got = []; navigator.vibrate = ms => (got.push(ms), true); rumble(0.9, 0.9, 260); SET.touch.buzz = false; rumble(0.9, 0.9, 260); return got; });
  expect(buzz.length).toBe(1); expect(buzz[0]).toBeGreaterThan(0);
});
