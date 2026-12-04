// Render a project's YouTube thumbnail from SCENE.thumb() to projects/<name>/thumbnail.png (1280x720).
// Usage: node engines/canvas2d/thumb.mjs projects/<name>
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import { startServer, ROOT } from './serve.mjs';

const proj = process.argv[2];
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: exe, headless: true, timeout: 30000 });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('page error:', String(e)));
await page.goto(`http://127.0.0.1:${server.address().port}/engines/canvas2d/preview.html?render&p=${encodeURIComponent(proj)}`);
await page.waitForFunction('window.__ready === true', { timeout: 30000 });
const b64 = await page.evaluate('window.__thumb()');
await browser.close();
server.close();
if (!b64) { console.log('scene has no SCENE.thumb'); process.exit(1); }
const full = path.join(ROOT, proj, 'thumbnail_1080.png');
const out = path.join(ROOT, proj, 'thumbnail.png');
fs.writeFileSync(full, Buffer.from(b64, 'base64'));
spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', full, '-vf', 'scale=1280:720:flags=lanczos', out]);
fs.unlinkSync(full);
console.log(`wrote ${out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
