const { test, expect } = require('./fixtures.cjs');

// OPERATOR STORIES (opstory.js): three personal jobs per operator, offered on the phone and played as a chain of steps.
test('operator stories: each operator sees only their own jobs, unlocked by floor, and every job plays through', async ({ openGame }) => {
  const page = await openGame();
  const r = await page.evaluate(() => {
    NOARRIVE = true; const out = { lists: {}, runs: [] };
    for (const s of [0, 1, 2]) {
      selIdx = s; sessionReset(s); const p = myProg(); arm(); p.debt = 0; p.paid = true;
      JOBS.top = 4; out.lists[CHARS[s].id + '@4'] = opList().map(o => o.d.id + (o.open ? '+' : '-'));
      JOBS.top = 16; out.lists[CHARS[s].id] = opList().map(o => o.d.id + (o.open ? '+' : '-'));
      for (const o of opList()) {
        startMission(o.d.id); const g = G, j = g.opj, run = { id: o.d.id, twist: g.twist, steps: j.d.steps.length, labels: [], left: 0 };
        for (let k = 0; k < j.d.steps.length; k++) {
          const st = j.d.steps[j.i], t = j.tg[j.i]; run.labels.push(g.obj.label === st.lbl);
          if (st.k === 'grab' || st.k === 'meet') { g.player.x = t.x + 0.3; g.player.z = t.z; run.act = opAction(g.player) && opAction(g.player).b; objGrab(g.player); }
          else if (st.k === 'boss') { run.boss = [t.e.opName, t.e.maxhp, t.e.alive]; t.e.alive = false; opTick(0.016); }
          else if (st.k === 'waves') { let n = 0; for (let w = 0; w < 30 && j.i === k; w++) { opTick(1); for (const e of t.list || []) e.alive = false; n = (t.list || []).length; } run.wave = n; }
        }
        run.done = g.obj.done; run.n = g.obj.n;
        for (const e of g.enemies) e.alive = false; g.take = g.score || 1; payout(); run.flag = !!(p.wflags && p.wflags[o.d.id]);
        out.runs.push(run);
      }
    }
    // the phone lists the PERSONAL jobs of the operator in play
    selIdx = 2; sessionReset(2); JOBS.top = 16; goHome(); for (let i = 0; i < 4 && G.seq; i++) seqSkip(); state = 'play'; show(null); openPhone();
    out.phone = [...document.querySelectorAll('#phOps [data-op]')].map(b => b.dataset.op);
    return out;
  });
  expect(r.lists['don@4']).toEqual(['o_don1+', 'o_don2-', 'o_don3-']);
  expect(r.lists['money@4']).toEqual(['o_money1+', 'o_money2-', 'o_money3-']);
  for (const k of ['don', 'consigliere', 'money']) expect(r.lists[k].every(x => x.startsWith('o_' + k.slice(0, 4)) && x.endsWith('+'))).toBe(true);
  expect(r.runs.length).toBe(9);
  for (const run of r.runs) {
    expect(run.twist, run.id).toBe('op');
    expect(run.labels.every(Boolean), run.id).toBe(true);
    expect([run.done, run.n], run.id).toEqual([true, run.steps]);
    expect(run.flag, run.id).toBe(true);
    if (run.boss) expect(run.boss[2], run.id).toBe(true);
    if (run.wave !== undefined) expect(run.wave, run.id).toBeGreaterThanOrEqual(4);
  }
  expect(r.phone).toEqual(['o_don1', 'o_don2', 'o_don3']);
});
