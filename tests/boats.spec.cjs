const { test, expect } = require('./fixtures.cjs');

// DRIVABLE SPEEDBOATS (boats.js): trips to places on the water cross Biscayne Bay in your runabout.
test('boats: a waterfront trip goes by boat once you own one, the boat drives on water, bounces off the shore and docks at the place', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(async () => {
    NOARRIVE = true; const out = {};
    selIdx = 1; sessionReset(1); const p = myProg(); arm(); p.debt = 0; p.paid = true; JOBS.top = 12;
    const ids = Object.keys(MISSIONS).filter(id => MISSIONS[id].venue && BAY_SITES.includes(MISSIONS[id].venue.site));
    p.boat = 0; out.noBoat = bayTrip(ids[0]); p.boat = 1;
    out.ids = ids.length; out.street = Object.keys(MISSIONS).filter(id => MISSIONS[id].venue && MISSIONS[id].venue.site === 'nails').map(bayTrip);
    const id = ids[0]; CRUISE = { id, name: 'TEST DOCK', sub: '', area: 'THE BAY', t: 0 }; HUBS.cruise = bayDef(id, 'TEST DOCK', 'THE BAY'); loadHub('cruise', 'cruise');
    for (let i = 0; i < 4 && G.seq; i++) seqSkip();
    const g = G, c = g.pcar;
    out.start = [!!g.def.boat, bayWater(g, Math.floor(c.x), Math.floor(c.z)), !boatDry(g, c), g.traffic.length > 0, g.buoys.length > 2];
    // full throttle east: it gets going and stays on the water
    const x0 = c.x; keys.KeyW = true; for (let k = 0; k < 60; k++) update(0.05); keys.KeyW = false;
    out.moved = [c.x - x0 > 8, Math.hypot(c.vx, c.vz) > 6, !boatDry(g, c), g.wake.length > 5];
    // aim it at the north shore: it stops at the water's edge
    c.h = Math.PI; c.vx = 0; c.vz = -10; for (let k = 0; k < 80; k++) { keys.KeyW = true; update(0.05); } keys.KeyW = false;
    out.shore = [!boatDry(g, c), c.z > 4];
    // put it by the dock: it arrives and the job starts
    c.x = g.dest.x; c.z = g.dest.z; c.vx = c.vz = 0; update(0.05); out.arrived = g.arrived;
    await new Promise(r => setTimeout(r, 2000)); out.mission = [MISSION, !G.def.hub];
    return out;
  });
  expect(r.noBoat).toBe(false);
  expect(r.ids).toBeGreaterThanOrEqual(3);
  expect(r.street.every(v => v === false)).toBe(true);
  expect(r.start).toEqual([true, true, true, true, true]);
  expect(r.moved).toEqual([true, true, true, true]);
  expect(r.shore).toEqual([true, true]);
  expect(r.arrived).toBe(true);
  expect(r.mission[1]).toBe(true);
});
