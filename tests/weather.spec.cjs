const { test, expect } = require('./fixtures.cjs');

// WEATHER AND TIME OF DAY (weather.js): each job has its own hour and weather, shown on the road and the job, and it changes what guards notice.
test('weather: rolled per job and shared by the drive and the job, drawn outdoors only, and it dulls guards', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(async () => {
    NOARRIVE = true; const out = {};
    selIdx = 1; sessionReset(1); const p = myProg(); const a = arm(); p.debt = 0; p.paid = true; JOBS.top = 5;
    // same job count, same weather; across many jobs every kind and hour turns up
    WX.force = null; WX.key = null; const w1 = JSON.stringify([wxRoll().kind, wxRoll().time.k, wxRoll().min]); WX.key = null; out.same = w1 === JSON.stringify([wxRoll().kind, wxRoll().time.k, wxRoll().min]);
    const kinds = new Set(), times = new Set(); for (let j = 0; j < 200; j++) { a.jobs = j; const w = wxRoll(); kinds.add(w.kind); times.add(w.time.k); } out.kinds = [...kinds].sort(); out.times = [...times].sort(); a.jobs = 0;
    // a storm on a job: guards hear and see less
    WX.force = { kind: 'storm', time: 'late', min: 10 }; WX.key = null; startLevel(1); state = 'play'; show(null);
    out.job = [wxSight(), wxHear(), wxShot(), /AM|PM/.test(wxLine()), wxLine().includes('THUNDERSTORM')];
    wxFrame(0.016); await new Promise(r => setTimeout(r, 50)); for (let k = 0; k < 5; k++) wxFrame(0.05);
    const c = $('wxc'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let px = 0; for (let k = 3; k < d.length; k += 4) if (d[k]) px++;
    out.drawn = [getComputedStyle(c).display, px > 1000, getComputedStyle($('wxTint')).display, WX.drops.length > 20];
    // fog
    WX.force = { kind: 'fog', time: 'dusk' }; WX.key = null; out.fog = [wxSight(), wxHear()];
    // indoors: none of it, and no effect
    WX.force = { kind: 'rain', time: 'night' }; WX.key = null; goHome(); for (let i = 0; i < 6 && G.seq; i++) seqSkip(); state = 'play'; wxFrame(0.016);
    out.home = [getComputedStyle($('wxc')).display, wxSight(), wxHear()];
    // the guard really uses it: a guard 9 m away in plain view sees you on a clear night, not in fog
    const look = kind => { WX.force = { kind, time: 'dusk' }; WX.key = null; startLevel(0); state = 'play'; const g = G, pl = g.player, e = g.enemies.find(e => e.alive && !e.boss);
      for (const o of g.enemies) if (o !== e) { o.alive = false; o.sunk = true; }
      g.solid.fill(0); g.furn.fill(0); e.x = pl.x; e.z = pl.z - Dd().vision * 0.9; e.a = e.ga = Math.atan2(pl.x - e.x, pl.z - e.z); e.state = 'idle'; pl.vx = pl.vz = 0;
      for (let k = 0; k < 10; k++) update(0.05); return e.state; };
    out.clear = look('clear'); out.fogSee = look('fog');
    WX.force = null; return out;
  });
  expect(r.same).toBe(true);
  expect(r.kinds).toEqual(['clear', 'fog', 'rain', 'storm']);
  expect(r.times).toEqual(['dawn', 'dusk', 'late', 'night']);
  expect(r.job[0]).toBeCloseTo(0.85 * 0.9, 5);
  expect(r.job.slice(1)).toEqual([0.65, 0.8, true, true]);
  expect(r.drawn, JSON.stringify(r.drawn)).toEqual(['block', true, 'block', true]);
  expect(r.fog).toEqual([0.75, 1]);
  expect(r.home).toEqual(['none', 1, 1]);
  expect(r.clear).not.toBe('idle');
  expect(r.fogSee).toBe('idle');
});
