// Kost No. 13 make.fun hand-in: copy the static game and its real browser captures,
// then write the exact dossier produced by the sealed make.fun library.
import { existsSync, mkdirSync, readdirSync, rmSync, cpSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repositoryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputRoot = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

if (!existsSync(outputRoot)) mkdirSync(outputRoot, { recursive: true });
for (const entry of readdirSync(outputRoot)) {
  rmSync(join(outputRoot, entry), { recursive: true, force: true });
}

cpSync(join(repositoryRoot, 'game'), join(outputRoot, 'game'), { recursive: true });
cpSync(join(repositoryRoot, 'screenshots'), join(outputRoot, 'screenshots'), { recursive: true });

const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(outputRoot, 'dossier.json'), buildDossier(outputRoot, dossierCaps));
console.log(`Kost No. 13 handed in at ${outputRoot}`);
