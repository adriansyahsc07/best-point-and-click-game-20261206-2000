// The Last Light of Marrow Bay — the entrypoint that hands the game in.
//
// This program (Node 22, standard library only) is what the grader runs: it
// copies this repository's game/ and screenshots/ into the output directory
// and writes /output/dossier.json with the vendored make.fun library, so the
// judge can read the game, its screenshots and its source. Outside the
// grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output directory itself is never removed — only what sits inside it is
// swept away first, so a stale file from an earlier run can never leak into
// the entry. Both grader runs then write byte-identical trees.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: the text budget shapes the dossier,
// the rest refuse an entry the scorer would refuse anyway (too many or too
// heavy screenshots, too much game, a path too long).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function sweepContents(dir: string): void {
  // Empty the directory without touching the directory itself.
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

mkdirSync(outDir, { recursive: true });
sweepContents(outDir);
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log('dossier.json written');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(listAllRefusals(outDir, caps, err));
  process.exitCode = 1;
}

// ---- every refusal, not just the first ----
//
// buildDossier stops at the first thing it refuses. The list below walks the
// same ground itself — game/ tree, screenshots/ names and bytes, index.html —
// and prints every problem it finds, so one local run tells you everything
// to fix before you submit.

function listAllRefusals(dir: string, caps: DossierCaps, err: Error): string {
  const problems: string[] = [];
  const fmt = (n: number) => n.toLocaleString('en-US');

  // game/: plain files and directories only, within the file/byte/path caps.
  const gameDir = join(dir, 'game');
  let gameEntries = 0;
  let gameBytes = 0;
  let indexBytes: number | null = null;
  const walk = (rel: string) => {
    let items;
    try {
      items = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
    } catch {
      problems.push(`game/${rel ? rel + '/' : ''} cannot be read`);
      return;
    }
    for (const item of items) {
      const path = rel === '' ? item.name : `${rel}/${item.name}`;
      gameEntries++;
      if (Buffer.byteLength(path) > caps.game_path_max_bytes) {
        problems.push(`game/${path}: path is ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(caps.game_path_max_bytes)})`);
      }
      const full = join(gameDir, path);
      const st = lstatSync(full);
      if (st.isDirectory()) walk(path);
      else if (st.isFile()) {
        gameBytes += st.size;
        if (path === 'index.html') indexBytes = st.size;
      } else {
        problems.push(`game/${path}: not a plain file or directory (no symlinks or special files)`);
      }
    }
  };
  if (!existsSync(gameDir)) {
    problems.push('game/ is missing (it holds the playable game, index.html at its root)');
  } else {
    walk('');
    if (gameEntries > caps.game_max_files) {
      problems.push(`game/ has ${fmt(gameEntries)} files and directories (max ${fmt(caps.game_max_files)})`);
    }
    if (gameBytes > caps.game_max_bytes) {
      problems.push(`game/ files total ${fmt(gameBytes)} bytes (max ${fmt(caps.game_max_bytes)})`);
    }
    if (indexBytes === null) problems.push('game/index.html is missing (the page a browser opens)');
    else if (indexBytes > 1048576) problems.push(`game/index.html is ${fmt(indexBytes)} bytes (max 1,048,576)`);
  }

  // screenshots/: 3 or 4 images, well named, small enough, really PNG or JPEG.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = caps.screenshots?.max ?? 4;
  const maxShotBytes = caps.screenshots?.max_bytes ?? 262144;
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing (it holds 3 or 4 screenshots; the first by name is the cover)');
  } else {
    const names = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (names.length === 0) problems.push('screenshots/ holds no image');
    if (names.length > maxShots) problems.push(`screenshots/ has ${fmt(names.length)} files (max ${fmt(maxShots)}): ${names.join(', ')}`);
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of names) {
      const full = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push(`screenshots/${name}: names use letters, digits and . _ -, 1 to 128 characters, never starting with . or -`);
      }
      const size = lstatSync(full).size;
      if (size > maxShotBytes) problems.push(`screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      const head = readFileSync(full).subarray(0, 8);
      if (!head.equals(pngMagic) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  }

  if (problems.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  const head = `main.ts: no dossier.json written: buildDossier refuses this entry (${problems.length} ${problems.length === 1 ? 'reason' : 'reasons'}):`;
  return [head, ...problems.map((p) => `  ${p}`), `(buildDossier stopped at the first it met: ${err.message})`].join('\n');
}
