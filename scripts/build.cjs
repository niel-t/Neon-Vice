const { mkdirSync, copyFileSync, readdirSync, rmSync } = require('node:fs');
const { resolve, join, dirname } = require('node:path');

const root = resolve(__dirname, '..');
const output = join(root, 'public');
// Add runtime assets here atomically with their HTML references.
const files = ['index.html', 'art.js', 'levels.js', 'world.js', 'plan.js', 'plans/motel.js', 'plans/penthouse.js', 'mesh.js', 'missions.js', 'mocap.js', 'style.js', 'models.js', 'gfxnext.js', 'next/three-renderer.js', 'next/three/build/three.core.js', 'next/three/build/three.module.js', 'next/three/examples/jsm/postprocessing/EffectComposer.js', 'next/three/examples/jsm/postprocessing/MaskPass.js', 'next/three/examples/jsm/postprocessing/OutputPass.js', 'next/three/examples/jsm/postprocessing/Pass.js', 'next/three/examples/jsm/postprocessing/RenderPass.js', 'next/three/examples/jsm/postprocessing/ShaderPass.js', 'next/three/examples/jsm/postprocessing/UnrealBloomPass.js', 'next/three/examples/jsm/shaders/CopyShader.js', 'next/three/examples/jsm/shaders/LuminosityHighPassShader.js', 'next/three/examples/jsm/shaders/OutputShader.js', 'renderer.js', 'weapons.js', 'ai.js', 'cover.js', 'dialogue.js', 'overworld.js', 'cars.js', 'gunshop.js', 'mall.js', 'accessories.js', 'venues.js', 'streets.js', 'act1.js', 'marina.js', 'act3.js', 'upstairs.js', 'mansion.js', 'homes.js', 'slap.js', 'club.js', 'music.js', 'guide.js', 'animals.js', 'homeitems.js', 'homelife.js', 'girlfriend.js', 'act4.js', 'act4sets.js', 'act5.js', 'act1play.js', 'act2play.js', 'act3play.js', 'act45play.js', 'story.js', 'stairs.js', 'drive.js', 'empire.js', 'stocks.js', 'casino.js', 'mcoffice.js', 'travel.js', 'saves.js', 'touchset.js', 'economy.js', 'phone.js', 'heist.js', 'opstory.js', 'ngplus.js', 'radio.js', 'chal.js', 'tapes.js', 'replay.js', 'invasion.js', 'weather.js', 'boats.js', 'police.js', 'prologue.js', 'sound.js', 'data.js', 'level.js', 'combat.js', 'update.js', 'drawchars.js', 'hubs.js', 'takeover.js', 'vehicles.js', 'menu.js', 'hud.js', 'flow.js', 'audio/guns.mp3', 'tex/photo-col.jpg', 'tex/photo-nrm.jpg', 'manifest.webmanifest', 'sw.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
function build() {
  mkdirSync(output, { recursive: true });
  for (const name of readdirSync(output)) {
    rmSync(join(output, name), { recursive: true });
  }
  for (const file of files) {
    mkdirSync(dirname(join(output, file)), { recursive: true });
    copyFileSync(join(root, file), join(output, file));
  }
  console.log(`Assembled public: ${files.join(', ')}`);
}

module.exports = { files };
if (require.main === module) build();
