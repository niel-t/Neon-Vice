const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const vm = require('node:vm');

const read = f => readFileSync(resolve(__dirname, '..', f), 'utf8');
function missionData() {
  return vm.runInNewContext(`${read('levels.js')}\n;\n${read('missions.js')}\n;({LEVELS, CAMPAIGN_LEN, MISSIONS, missionIdx, missionStart, missionStage, missionBase, condOK, missionVariant, missionClear, missionBriefReset})`, {}, { timeout: 1000 });
}
// every flag a dialogue choice can set (set.flag anywhere in DLG)
function dialogueFlags() {
  const { DLG } = vm.runInNewContext(`${read('dialogue.js')}\n;({DLG})`, {}, { timeout: 1000 });
  const out = new Set(), walk = o => { if (!o || typeof o !== 'object') return; if (o.set && typeof o.set.flag === 'string') out.add(o.set.flag); Object.values(o).forEach(walk); };
  walk(DLG);
  return out;
}
const COND_KEYS = ['all', 'any', 'not', 'done', 'flag', 'has', 'op'];
function checkCond(c, where, MISSIONS, refs) {
  if (c === undefined) return;
  assert(c && typeof c === 'object' && !Array.isArray(c), `${where}: a condition is an object`);
  const keys = Object.keys(c);
  assert.equal(keys.length, 1, `${where}: a condition has exactly one of ${COND_KEYS.join('/')}`);
  const [k] = keys, v = c[k];
  assert(COND_KEYS.includes(k), `${where}: unknown condition ${k}`);
  if (k === 'all' || k === 'any') { assert(Array.isArray(v) && v.length, `${where}.${k}: non-empty list`); v.forEach((x, i) => checkCond(x, `${where}.${k}[${i}]`, MISSIONS, refs)); }
  else if (k === 'not') checkCond(v, `${where}.not`, MISSIONS, refs);
  else {
    assert(typeof v === 'string' && v, `${where}.${k}: a non-empty string`);
    if (k === 'done') assert(Object.prototype.hasOwnProperty.call(MISSIONS, v), `${where}: done:${v} is not a mission`);
    if (k === 'has') assert.fail(`${where}: has:${v} needs COLLECT (W14c), which does not exist yet`);
    if (k === 'flag') refs.add(v);
  }
}
const condFlags = (c, out = new Set()) => { if (c && typeof c === 'object') { if (typeof c.flag === 'string') out.add(c.flag); Object.values(c).forEach(x => condFlags(x, out)); } return out; };

// MISSIONS v1 (roadmap 2.4): campaign ids/indexes are save identifiers; every reference must resolve and nothing may be unreachable.
function checkMissions() {
  const { LEVELS, CAMPAIGN_LEN, MISSIONS, missionIdx, missionStart, missionStage, missionBase, condOK, missionVariant, missionClear, missionBriefReset } = missionData();
  // flags the game itself sets outside dialogue (payout in index.html): lex_spared when you spare Lex on the Royal Flush
  const dlgFlags = new Set([...dialogueFlags(), 'lex_spared', 'rep_quiet']), briefFlags = new Set(), rewardFlags = new Set();
  assert.equal(CAMPAIGN_LEN, 17, 'CAMPAIGN_LEN is a save identifier range: review index-keyed saves before changing it');
  assert.equal(LEVELS.length, CAMPAIGN_LEN, 'Every campaign mission wraps one level');
  const ids = Object.keys(MISSIONS);
  for (let i = 0; i < CAMPAIGN_LEN; i++) {
    const m = MISSIONS['c' + i];
    assert(m, `Missing campaign mission c${i}`);
    assert.equal(m.kind, 'campaign', `c${i}: campaign kind`);
    assert.equal(m.idx, i, `c${i}: idx must equal its id`);
    assert.equal(missionIdx('c' + i), i);
  }
  for (const id of ids) {
    const m = MISSIONS[id];
    assert(/^[a-z][a-z0-9_]*$/.test(id), `${id}: mission ids are lower-case identifiers`);
    assert(!(id in Object.prototype), `${id}: shadows an Object.prototype name`);
    assert(['campaign', 'bonus', 'story', 'side', 'empire', 'tenant', 'heist', 'invasion', 'prologue'].includes(m.kind), `${id}: unknown kind ${m.kind}`);
    if (m.kind === 'campaign') assert(/^c\d+$/.test(id) && m.idx < CAMPAIGN_LEN, `${id}: campaign missions are c0..c${CAMPAIGN_LEN - 1}`);
    else {
      assert(!/^c\d+$/.test(id), `${id}: cN ids are reserved for the campaign`);
      assert.equal(m.idx, undefined, `${id}: only campaign missions have an index`);
      assert(typeof m.name === 'string' && m.name, `${id}: needs a name`);
    }
    assert(Array.isArray(m.stages) && m.stages.length, `${id}: no stages`);
    assert(m.stages.every(s => typeof s === 'string' && s), `${id}: stage ids are strings`);
    assert.equal(new Set(m.stages).size, m.stages.length, `${id}: duplicate stage`);
    assert(m.stages.includes(m.start), `${id}: start ${m.start} is not one of its stages`);
    assert.equal(missionStart(id), m.start);
    assert.deepEqual({ ...missionStage(id, m.start) }, { stage: m.start, keep: true });
    const legacyOnly = m.stages.length === 1 && m.stages[0] === 'legacy';
    assert.deepEqual({ ...missionStage(id, 'no such stage') }, { stage: m.start, keep: legacyOnly }, `${id}: a vanished stage keeps the kit only on an unmigrated mission`);
    if (m.stages.includes('legacy')) {
      const base = m.kind === 'campaign' ? m.idx : m.base;
      assert(Number.isInteger(base) && LEVELS[base], `${id}: a legacy stage needs a campaign level (idx or base)`);
    }
    assert(m.rev === undefined || Number.isInteger(m.rev) && m.rev > 0, `${id}: rev is a positive integer`);
    if (m.kind === 'campaign') assert(m.unlock === undefined && m.rewards === undefined, `${id}: campaign missions unlock in order and pay through payout()`);
    const refs = new Set();
    checkCond(m.unlock, `${id}.unlock`, MISSIONS, refs);
    for (const r of m.rewards || []) { assert(r && typeof r.flag === 'string' && r.flag, `${id}: rewards are {flag}`); rewardFlags.add(r.flag); }
    for (const f of m.briefFlags || []) { assert(typeof f === 'string' && dlgFlags.has(f), `${id}: brief flag ${f} is not set by any dialogue choice`); briefFlags.add(f); }
    const grid = LEVELS[missionBase(id)].map;
    for (const [v, d] of Object.entries(m.variants || {})) {
      assert(/^[a-z][a-z0-9_]*$/.test(v) && v !== 'base', `${id}.${v}: variant ids are identifiers (not 'base'; '.' would break best keys)`);
      assert(Object.keys(d).every(k => ['when', 'spawn', 'clear'].includes(k)), `${id}.${v}: variants may set only when/spawn/clear`);
      assert(d.when, `${id}.${v}: a variant needs a when condition`);
      checkCond(d.when, `${id}.${v}.when`, MISSIONS, refs);
      if (d.spawn) {
        const [x, z] = d.spawn, row = grid[z];
        assert(Number.isInteger(x) && Number.isInteger(z) && row && row[x] !== undefined && !'#'.includes(row[x]), `${id}.${v}: spawn [${x},${z}] is not an open cell of ${LEVELS[missionBase(id)].name}`);
      }
      if (d.clear) assert(['required', 'optional'].includes(missionClear(id, v).boss), `${id}.${v}: clear.boss`);
    }
    assert(['required', 'optional'].includes(missionClear(id, 'base').boss), `${id}: clear.boss is required|optional`);
    assert(!m.clear || Object.keys(m.clear).every(k => k === 'boss'), `${id}: clear supports only boss`);
    for (const f of refs) assert(dlgFlags.has(f) || [...Object.values(MISSIONS)].some(q => (q.rewards || []).some(r => r.flag === f)), `${id}: flag ${f} is never set`);
  }
  // brief flags are reset whenever their brief replays, so they may pick variants but never gate an unlock
  for (const id of ids) for (const f of condFlags(MISSIONS[id].unlock)) assert(!briefFlags.has(f), `${id}: unlock reads brief flag ${f}`);
  for (const f of briefFlags) assert(!rewardFlags.has(f), `${f}: a brief flag cannot also be a reward`);
  // nothing stranded: replay the campaign in order, then unlock missions until a fixpoint, treating every reachable flag as set and not() as satisfiable
  const done = new Set(), flags = new Set(dlgFlags), ctx = { done: x => done.has(x), flag: f => flags.has(f), has: () => true };
  const optimistic = c => c == null || (c.not !== undefined ? true : c.all ? c.all.every(optimistic) : c.any ? c.any.some(optimistic) : condOK(c, ctx));
  for (let grew = true; grew;) {
    grew = false;
    for (const id of ids) if (!done.has(id) && (MISSIONS[id].kind === 'campaign' || optimistic(MISSIONS[id].unlock))) {
      done.add(id); grew = true; for (const r of MISSIONS[id].rewards || []) flags.add(r.flag);
    }
  }
  const stranded = ids.filter(id => !done.has(id));
  assert.deepEqual(stranded, [], `Missions that can never unlock: ${stranded.join(', ')}`);
  // runtime helpers
  assert.equal(missionVariant('c1', { flag: f => f === 'flamingo_back', done: () => false, has: () => false }), 'back');
  assert.equal(missionVariant('c1', { flag: () => false, done: () => false, has: () => false }), 'base');
  const wf = { flamingo_back: 1, keep: 1 };
  assert.equal(missionBriefReset('c1', wf), true);
  assert.deepEqual(wf, { keep: 1 });
  assert.equal(missionIdx('nope'), -1);
  assert.equal(missionStart('nope'), null);
  assert.equal(missionStart('toString'), null, 'Prototype keys are not missions');
  assert.equal(missionStage('toString', 'legacy'), null);
  // floor 2 used to be one map: runs saved there resume in the lobby with their kit, minus the old map's checkpoint
  for (const st of ['legacy', 's1', undefined]) assert.deepEqual({ ...missionStage('c2', st) }, { stage: 'lobby', keep: true, moved: true }, `c2 run saved at ${st}`);
  checkCorners(MISSIONS);
}

/* Going up a floor keeps you where you were: take the stairs in the top-right corner and you come out of the same switchback stairwell
   in the top-right corner of the next floor; the lift opens at the same spot along the top wall. Act 4 too: the garage ramps are
   two-cell switchbacks (compare the divider between the lanes); the hangar doors join the apron's north wall to the hangar's south wall. Positions are
   compared inside each floor's walls (the street rows of a front stage are left out), as fractions of its width and depth. Boarding
   the jet is a walk up its airstairs onto the runway, not a floor change, so it is left out. */
const SAME_SPOT = ['c2', 'c10', 'c11', 'c13'];
function interior(def) {
  const rows = def.map, last = rows.findIndex(r => r[0] === '=');
  return { w: rows[0].length - 2, h: (last < 0 ? rows.length : last) - 2 };
}
function checkCorners(MISSIONS) {
  for (const id of SAME_SPOT) {
    const defs = MISSIONS[id].stageDefs;
    for (const st of Object.values(defs)) for (const s of st.stairs || []) {
      if (s.id === 'board') continue;
      const to = defs[s.to], a = interior(st.def), b = interior(to.def), ar0 = to.arrivals[s.arrive].at;
      let at = s.at, ar = ar0;
      // a staircase is one straight flight along the top wall (stairs.js): the stair's 'at' is the flight's far-end cell, the arrival's
      // 'at' the landing just past it. Compare the far-end cells: both floors must have the flight against the same top wall, running
      // toward the same corner
      if (s.id === 'up' || s.id === 'down') {
        const side = (x, d) => (x < (d.w + 4) / 2 ? -1 : 1), sa = side(s.at[0], a), sb = side(ar0[0], b);
        assert(sa === sb, `${id} ${st.id}.${s.id}: the flight runs to the ${sa < 0 ? 'left' : 'right'} corner but ${to.id} has it in the other one`);
        assert(s.at[1] === 3 && ar0[1] === 3, `${id} ${st.id}.${s.id}: a flight runs along the top wall (z 3), not ${s.at[1]} / ${ar0[1]}`);
        at = [Math.floor(s.at[0]) + 0.5, s.at[1]]; ar = [Math.floor(ar0[0]) + sb + 0.5, ar0[1]];
      }
      // world coordinates carry the loader's one-cell padding ring and the wall ring: the first floor cell is at 2
      const fx = (x, d) => (x - 2) / Math.max(1, d.w - 1), fz = (z, d) => (z - 2) / Math.max(1, d.h - 1);
      const dx = Math.abs(fx(at[0], a) - fx(ar[0], b)), dz = Math.abs(fz(at[1], a) - fz(ar[1], b));
      // the hangar doors are one doorway between two spaces: the apron's north wall is the hangar's south wall, so you walk in at the
      // top of the apron and come out at the bottom of the hangar, at the same spot along the wall
      if (s.id === 'door') {
        assert(dx <= 0.12, `${id} ${st.id}.door at ${s.at} comes out at ${to.id} ${ar0}, not by the same doors (dx ${dx.toFixed(2)})`);
        assert(fz(at[1], a) < 0.2 && fz(ar[1], b) > 0.8, `${id} ${st.id}.door: the hangar doors are in the apron's north wall and the hangar's south wall (${s.at} / ${ar0})`);
        continue;
      }
      assert(dx <= 0.12 && dz <= 0.2, `${id} ${st.id}.${s.id} at ${s.at} comes out at ${to.id} ${ar0}, not the same spot on the next floor (dx ${dx.toFixed(2)}, dz ${dz.toFixed(2)})`);
    }
  }
}

module.exports = { checkMissions, missionData };
if (require.main === module) checkMissions();
