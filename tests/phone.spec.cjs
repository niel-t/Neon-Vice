const { test, expect } = require('./fixtures.cjs');

// THE BRICK PHONE (phone.js): from the pause menu in any hub; the books, the Exchange and the Empire (which come back to the
// phone when closed), Nine, and the home phone at home. Not offered on a job floor.
test('phone: books, Exchange and Empire round trips, home phone only at home, not on a floor', async ({ openGame }) => {
  const page = await openGame();
  await page.evaluate(() => { NOARRIVE = true; selIdx = 1; sessionReset(1); const p = myProg(); arm(); p.wallet = 54321; p.debt = 0; p.paid = true; JOBS.top = 9;
    dlgObj(p, 'wflags'); mallProps(p).laundro = 1; goHome(); for (let i = 0; i < 4 && G.seq; i++) seqSkip(); state = 'play'; show(null); });
  await page.evaluate(() => togglePause());
  await expect(page.locator('#bPhone')).toBeVisible();
  await page.locator('#bPhone').click();
  await expect(page.locator('#sPhone')).toHaveClass(/on/);
  const books = await page.locator('#phBooks').innerText();
  expect(books).toContain('$54,321'); expect(books).toContain('RENT A JOB');
  await expect(page.locator('#phHome')).toBeVisible();
  // the Exchange opens from the phone and closing it comes back to the phone
  await page.locator('#phStocks').click();
  await expect.poll(() => page.evaluate(() => state)).toBe('stocks');
  await page.evaluate(() => { if (typeof stkCoachOn === 'function' && stkCoachOn()) { STK_COACH_I = -1; } closeStocks(); });
  await expect.poll(() => page.evaluate(() => state)).toBe('phone');
  await expect(page.locator('#sPhone')).toHaveClass(/on/);
  // hang up: back to the pause menu it came from
  await page.locator('#phBack').click();
  expect(await page.evaluate(() => state)).toBe('pause');
  // the Empire is only listed once it is open; with the Royal Flush done it round-trips too
  const emp = await page.evaluate(() => { const was = empOpen(); return was; });
  if (emp) {
    await page.evaluate(() => { state = 'play'; openPhone(); });
    await page.locator('#phEmpire').click();
    await expect.poll(() => page.evaluate(() => state)).toBe('empire');
    await page.evaluate(() => closeEmpire());
    await expect.poll(() => page.evaluate(() => state)).toBe('phone');
    await page.evaluate(() => closePhone());
  }
  // O opens it from play in a hub, Escape hangs up back to play
  await page.evaluate(() => { state = 'play'; show(null); });
  await page.keyboard.press('KeyO');
  expect(await page.evaluate(() => state)).toBe('phone');
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => state)).toBe('play');
  // on a job floor the phone stays in the pocket
  await page.evaluate(() => { startLevel(0); state = 'play'; show(null); togglePause(); });
  await expect(page.locator('#bPhone')).toBeHidden();
  expect(await page.evaluate(() => { togglePause(); return openPhone(); })).toBe(false);
});
