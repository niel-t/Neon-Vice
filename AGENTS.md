# Working on Neon Vice

- GitHub `main` (https://github.com/niel-t/Neon-Vice) is authoritative and GitHub Pages
  (https://niel-t.github.io/Neon-Vice) is the live game. The old GitLab repository is a mirror
  that is being retired; do not treat it as the source of truth. Work on a branch and open a pull request.
- The game is `index.html` plus ordered classic scripts (no framework, no runtime npm dependencies).
  The exact order is the `order` list in `scripts/check.cjs`; every script is also in `scripts/build.cjs`.
  Content and engine scripts come first (`art.js`, `levels.js`, `world.js`, `missions.js`, `models.js`,
  `renderer.js`, `weapons.js`, `ai.js`, ... and the feature files), then the game core that used to be
  index.html's inline script: `sound.js`, `data.js`, `level.js`, `combat.js`, `update.js`, `drawchars.js`,
  `hubs.js`, `takeover.js`, `vehicles.js`, `menu.js`, `hud.js`, `flow.js`, then `music.js`.
  All of them share one global scope, so top-level code may only call functions from its own file or an
  earlier one. Check scripts that slice production code by markers read it through `scripts/source.cjs`.
  Coordinate edits to shared globals. Keep broad extraction separate from save/level fixes.
- Run `npm run check` for classic-script/data changes. Run `npm test` for gameplay,
  save, rendering, input, assembly or test-tooling changes. The all-floor integration
  smoke uses real `startLevel` and simulation, not a complete UI campaign.
  Run the applicable local integration suite before merging/pushing main.
- Level indexes are stored in saves and story flags. Keep existing indexes stable;
  append levels or implement a deliberate migration. Ragged maps are padded by the loader.
- Preserve origin-local `nb86`, `nb86prog`, `nb86jobs` and unknown save fields.
  Never overwrite unreadable existing saves; keep storage failures visible.
- Add production assets to `scripts/build.cjs` alongside HTML references. Browser tests
  exercise `public`; Pages deploys that same artifact only after checks succeed.
- Documentation-only edits need no game tests. Keep checks proportional to the risk.
