// 小型靜態伺服器：把 dist/ 掛在 /personal_site/ 底下，給印 PDF 與版面測試用。
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';

export const BASE = '/personal_site/';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain', '.pdf': 'application/pdf' };

export function serveDist(port = 4321) {
  const server = createServer(async (req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!url.startsWith(BASE)) { res.writeHead(404); return res.end(); }
    let p = join('dist', url.slice(BASE.length));
    try { if ((await stat(p)).isDirectory()) p = join(p, 'index.html'); } catch {}
    try {
      const body = await readFile(p);
      res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' });
      res.end(body);
    } catch { res.writeHead(404); res.end('not found'); }
  });
  return new Promise((ok) => server.listen(port, () => ok({ url: `http://localhost:${port}${BASE}`, close: () => server.close() })));
}
