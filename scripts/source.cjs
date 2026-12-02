// The game's own source as one text, in load order: index.html with the split-out game scripts (C10) put back where their
// <script src> tags stand. Check scripts slice production code out of it by markers, so it reads as it did before the split.
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const GAME_PARTS = ['sound.js', 'data.js', 'level.js', 'combat.js', 'update.js', 'drawchars.js', 'hubs.js', 'takeover.js', 'vehicles.js', 'menu.js', 'hud.js', 'flow.js'];
function gameSource() {
  const root = resolve(__dirname, '..');
  let html = readFileSync(resolve(root, 'index.html'), 'utf8');
  for (const f of GAME_PARTS) html = html.replace(`<script src="${f}"></script>`, () => `<script>\n${readFileSync(resolve(root, f), 'utf8')}</script>`);
  return html;
}
module.exports = { gameSource, GAME_PARTS };
