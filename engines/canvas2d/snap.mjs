// Review stills without rendering the film: one frame per shot (or given times), tiled into contact sheets.
// Usage: node engines/canvas2d/snap.mjs projects/<name> [--at 0.5] [--times 3.2,10,44.1] [--out dir]
//   --at: where inside each shot to grab (0 = start, 1 = end), default 0.6
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import { startServer, ROOT } from './serve.mjs';

const args = process.argv.slice(2);
const proj = args[0];
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const at = +(opt('--at') ?? 0.6);
const out = path.resolve(opt('--out') || path.join(ROOT, proj, 'snaps'));
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) fs.unlinkSync(path.join(out, f));

const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: exe, headless: true });
const page = await browser.newPage();
const errors = [];
page.on('console', (m) => { if (['error', 'warning', 'warn'].includes(m.type())) errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`http://127.0.0.1:${server.address().port}/engines/canvas2d/preview.html?render&p=${encodeURIComponent(proj)}`);
await page.waitForFunction('window.__ready === true', { timeout: 30000 }).catch(() => {});
if (errors.length) console.log('page messages:\n  ' + errors.join('\n  '));

let times;
if (opt('--times')) times = opt('--times').split(',').map(Number);
else {
  const shots = await page.evaluate('window.__cues && window.__cues.shots ? window.__cues.shots.map(s => [s.a, s.b]) : null');
  times = shots ? shots.map(([a, b]) => a + (b - a) * at) : [];
}
const files = [];
for (const [i, t] of times.entries()) {
  const b64 = await page.evaluate((x) => window.__frame(x), t);
  const f = path.join(out, `s${String(i + 1).padStart(2, '0')}_${t.toFixed(2)}.png`);
  fs.writeFileSync(f, Buffer.from(b64, 'base64'));
  files.push(f);
}
await browser.close();
server.close();

// contact sheets of 6 (3x2), 640 px per tile
for (let s = 0; s * 6 < files.length; s++) {
  const group = files.slice(s * 6, s * 6 + 6);
  const inputs = group.flatMap((f) => ['-i', f]);
  const n = group.length;
  const filter = group.map((_, i) => `[${i}:v]scale=640:-1[v${i}]`).join(';') +
    ';' + group.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${n}:layout=${Array.from({ length: n }, (_, i) => `${(i % 3) * 640}_${Math.floor(i / 3) * 360}`).join('|')}:fill=black`;
  const sheet = path.join(out, `sheet_${s + 1}.png`);
  const r = n === 1 ? spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', group[0], '-vf', 'scale=640:-1', sheet])
    : spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filter, sheet]);
  if (r.status !== 0) console.log(String(r.stderr));
  console.log(sheet);
}
