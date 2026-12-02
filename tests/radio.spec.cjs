const { test, expect } = require('./fixtures.cjs');

// CAR RADIO (radio.js): stations while you drive, a new song every 90 s with a DJ line or an ad, one key or tap to change.
test('radio: plays a station while driving, R changes it, songs and DJ breaks roll on, the phone button shows only at the wheel', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(() => {
    NOARRIVE = true; const out = {};
    selIdx = 1; sessionReset(1); const p = myProg(); arm(); p.debt = 0; p.paid = true; JOBS.top = 5; SET.radio = 0;
    CRUISE = { id: 'c3', name: 'VICE MARINA', sub: '', area: 'THE PORT', t: 0 }; HUBS.cruise = cruiseDef('c3', 'VICE MARINA', 'THE PORT'); loadHub('cruise', 'cruise');
    for (let i = 0; i < 4 && G.seq; i++) seqSkip();
    radioTick(0.1); out.on = [RADIO.on, RADIO_ST[0].list.includes(G.track), !!RADIO.cap];
    const t0 = G.track;
    // a song every 90 s, a DJ line between them, an ad every third break
    const caps = []; for (let k = 0; k < 6; k++) { radioTick(RADIO_SONG + 0.1); caps.push(RADIO.cap.head); }
    out.songs = RADIO_ST[0].list.includes(G.track); out.caps = caps;
    // R changes the station
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyR' }));
    out.st = [SET.radio, RADIO_ST[1].list.includes(G.track), RADIO.cap.head];
    // the RADIO button on a phone, only at the wheel
    touchMode = true; hubTouchUI(); out.btn = getComputedStyle($('bRadio')).display;
    $('bRadio').dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true })); out.tap = SET.radio;
    // off the road the radio is off
    goHome(); for (let i = 0; i < 4 && G.seq; i++) seqSkip(); state = 'play'; radioTick(0.1); hubTouchUI(); out.off = [RADIO.on, getComputedStyle($('bRadio')).display];
    touchMode = false;
    return out;
  });
  expect(r.on).toEqual([true, true, true]);
  expect(r.songs).toBe(true);
  expect(r.caps.filter(h => /VICTORY|GOLD COAST|NINE|LA PERLA|REALTY|EXCHANGE|CRAZY|FEELGOOD/.test(h)).length).toBe(2);
  expect(r.caps.filter(h => h.includes('LAZLO')).length).toBe(4);
  expect(r.st[0]).toBe(1);
  expect(r.st[1]).toBe(true);
  expect(r.st[2]).toBe('WAVE 103');
  expect(r.btn).toBe('flex');
  expect(r.tap).toBe(2);
  expect(r.off).toEqual([false, 'none']);
});
