// Imprime la page /cv en PDF A4 avec Chrome sans interface.
// Usage : npm run build && npm run cv:pdf
// Le PDF va dans public/ (versionné, servi tel quel) et dans dist/ (build courant).
import { spawn, execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { setTimeout as attendre } from 'node:timers/promises';

const PORT = 4329;
const SORTIE = 'public/sylvain-soh-cv.pdf';

const chromes = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const chrome = chromes.find((c) => existsSync(c));
if (!chrome) {
  console.error('Chrome introuvable. Indiquez son chemin avec CHROME_PATH=…');
  process.exit(1);
}
if (!existsSync('dist/cv/index.html')) {
  console.error('Pas de build : lancez d’abord npm run build.');
  process.exit(1);
}

// Astro lancé directement (pas via npx) ; Astro 7 peut détacher son serveur, d'où le « preview stop » final.
const ASTRO = 'node_modules/astro/bin/astro.mjs';
const serveur = spawn(process.execPath, [ASTRO, 'preview', '--port', String(PORT)], { stdio: 'ignore' });

try {
  // attend que le serveur réponde
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(`http://localhost:${PORT}/cv/`);
      if (r.ok) break;
    } catch {}
    if (i > 50) throw new Error('Le serveur de prévisualisation ne répond pas.');
    await attendre(200);
  }

  mkdirSync('public', { recursive: true });
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--run-all-compositor-stages-before-draw',
    '--virtual-time-budget=4000',
    `--print-to-pdf=${SORTIE}`,
    `http://localhost:${PORT}/cv/`,
  ], { stdio: 'ignore' });

  copyFileSync(SORTIE, 'dist/sylvain-soh-cv.pdf');
  console.log(`CV imprimé : ${SORTIE}`);
} finally {
  serveur.kill();
  try {
    execFileSync(process.execPath, [ASTRO, 'preview', 'stop'], { stdio: 'ignore' });
  } catch {}
}
