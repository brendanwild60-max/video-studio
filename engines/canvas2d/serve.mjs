// Static server for the studio root + POST /notes?p=projects/<name> to save review notes.
// Usage: node engines/canvas2d/serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg', '.md': 'text/markdown', '.css': 'text/css' };

const inside = (p) => {
  const full = path.resolve(ROOT, '.' + decodeURIComponent(p));
  return full.startsWith(ROOT + path.sep) || full === ROOT ? full : null;
};

export function startServer(port = 5173) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    if (req.method === 'POST' && url.pathname === '/notes') {
      const dir = inside('/' + (url.searchParams.get('p') || ''));
      if (!dir || !fs.existsSync(dir)) { res.writeHead(400).end('bad project'); return; }
      let body = '';
      req.on('data', (d) => (body += d));
      req.on('end', () => { fs.writeFileSync(path.join(dir, 'notes.md'), body); res.writeHead(200).end('ok'); });
      return;
    }
    const file = inside(url.pathname === '/' ? '/engines/canvas2d/preview.html' : url.pathname);
    if (!file || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end('not found'); return; }
    const stat = fs.statSync(file);
    const type = TYPES[path.extname(file)] || 'application/octet-stream';
    // Range support so the <audio> element can seek.
    const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (range) {
      const start = range[1] ? +range[1] : 0;
      const end = range[2] ? +range[2] : stat.size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Cache-Control': 'no-store' });
      fs.createReadStream(file, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
      fs.createReadStream(file).pipe(res);
    }
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = +(process.argv[2] || 5173);
  await startServer(port);
  console.log(`studio preview: http://localhost:${port}/engines/canvas2d/preview.html?p=projects/<name>`);
}
