// Render a project to MP4 once, at the end.
// Usage: node engines/canvas2d/render.mjs projects/<name> [--chunks 0,3] [--force] [--workers N]
// Splits the film into 5 s chunks, renders them in parallel headless browser pages,
// skips chunks whose inputs have not changed, then joins them and adds the voice.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import { startServer, ROOT } from './serve.mjs';

const args = process.argv.slice(2);
const proj = args[0];
if (!proj) { console.error('usage: node engines/canvas2d/render.mjs projects/<name> [--chunks 0,3] [--force]'); process.exit(1); }
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const force = args.includes('--force');
const only = opt('--chunks') ? opt('--chunks').split(',').map(Number) : null;
const FPS = 30, CHUNK = 5;
// Leave cores free so the machine and ffmpeg do not choke.
const workers = +(opt('--workers') || Math.max(1, Math.min(4, Math.floor(os.cpus().length / 4))));

const projDir = path.join(ROOT, proj);
const name = path.basename(projDir);
const chunkDir = path.join(projDir, 'chunks');
fs.mkdirSync(chunkDir, { recursive: true });
fs.mkdirSync(path.join(ROOT, 'videos'), { recursive: true });

const BROWSERS = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
];
const exe = BROWSERS.find((p) => fs.existsSync(p));
if (!exe) { console.error('No Chrome or Edge found'); process.exit(1); }

// Chunk cache key: everything that can change a frame.
const hash = crypto.createHash('sha1');
for (const f of ['engines/canvas2d/engine.js', 'engines/canvas2d/preview.html', `${proj}/scene.js`, `${proj}/words.json`]) hash.update(fs.readFileSync(path.join(ROOT, f)));
const key = hash.digest('hex').slice(0, 12);
const manifestPath = path.join(chunkDir, 'manifest.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};

const server = await startServer(0);
const port = server.address().port;
const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--disable-gpu-vsync', '--mute-audio', '--disable-background-timer-throttling'] });

async function openPage() {
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto(`http://127.0.0.1:${port}/engines/canvas2d/preview.html?render&p=${encodeURIComponent(proj)}`);
  await page.waitForFunction('window.__ready === true', { timeout: 30000 });
  return page;
}

const first = await openPage();
const duration = await first.evaluate('window.__duration');
const total = Math.ceil(duration * FPS);
const nChunks = Math.ceil(total / (CHUNK * FPS));
const chunkFile = (i) => path.join(chunkDir, `chunk_${String(i).padStart(3, '0')}.mp4`);
const todo = [];
for (let i = 0; i < nChunks; i++) {
  const stale = manifest[i] !== key || !fs.existsSync(chunkFile(i));
  if (force || (only ? only.includes(i) : stale)) todo.push(i);
}
console.log(`${name}: ${duration.toFixed(2)} s, ${total} frames, ${nChunks} chunks, rendering ${todo.length} with ${workers} workers (${path.basename(exe)})`);

async function renderChunk(page, i) {
  const f0 = i * CHUNK * FPS, f1 = Math.min(total, f0 + CHUNK * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), chunkFile(i)], { stdio: ['pipe', 'ignore', 'pipe'] });
  let err = '';
  ff.stderr.on('data', (d) => (err += d));
  const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error(err)))));
  for (let f = f0; f < f1; f++) {
    const b64 = await page.evaluate((t) => window.__frame(t), f / FPS);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await done;
  manifest[i] = key;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest));
  console.log(`  chunk ${i} done (frames ${f0}-${f1 - 1})`);
}

const t0 = Date.now();
const queue = [...todo];
const pages = [first];
for (let w = 1; w < Math.min(workers, queue.length); w++) pages.push(await openPage());
await Promise.all(pages.map(async (page) => { while (queue.length) await renderChunk(page, queue.shift()); }));
await browser.close();
server.close();

// Join chunks (stream copy, no re-encode) and add the voice.
const list = path.join(chunkDir, 'list.txt');
fs.writeFileSync(list, Array.from({ length: nChunks }, (_, i) => `file '${chunkFile(i).replace(/\\/g, '/')}'`).join('\n'));
const out = path.join(ROOT, 'videos', `${name}.mp4`);
const audio = ['voice.wav', 'mix.wav'].map((f) => path.join(projDir, f)).filter((f) => fs.existsSync(f)).pop();
const join = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list];
if (audio) join.push('-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-t', duration.toFixed(3));
else join.push('-c', 'copy');
join.push('-movflags', '+faststart', out);
await new Promise((res, rej) => {
  const p = spawn('ffmpeg', join, { stdio: ['ignore', 'ignore', 'pipe'] });
  let err = ''; p.stderr.on('data', (d) => (err += d));
  p.on('close', (c) => (c === 0 ? res() : rej(new Error(err))));
});
console.log(`wrote ${out} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
