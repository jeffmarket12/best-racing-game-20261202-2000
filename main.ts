import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'node:url';

// Paths are resolved from this file's location, never from the working
// directory: the grader runs the entry from another directory.
const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = path.join(outDir, 'game');
const screenshotsDir = path.join(outDir, 'screenshots');

fs.mkdirSync(gameDir, { recursive: true });
fs.mkdirSync(screenshotsDir, { recursive: true });

const copyRecursive = (src, dest, filterFn = () => true) => {
  const stats = fs.statSync(src);
  if (stats.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    fs.readdirSync(src).forEach(child => {
      copyRecursive(path.join(src, child), path.join(dest, child), filterFn);
    });
  } else {
    if (filterFn(src)) {
      fs.copyFileSync(src, dest);
    }
  }
};

copyRecursive(path.join(here, 'game'), gameDir);
copyRecursive(path.join(here, 'screenshots'), screenshotsDir, (f) => f.endsWith('.jpg'));

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game: { max_files: 993, max_bytes: 50331648, path_max_bytes: 1000 }
};

try {
  const dossierBytes = buildDossier(outDir, caps);
  fs.writeFileSync(path.join(outDir, 'dossier.json'), dossierBytes);
  console.log("Successfully wrote dossier.json and built dossier.");
} catch (err) {
  if (err instanceof DossierError) {
    console.error("Dossier error:", err.message);
    if (err.refusals?.length) {
      console.error("Refusals:", err.refusals);
    }
    process.exit(1);
  }
  throw err;
}
