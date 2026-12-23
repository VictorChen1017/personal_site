// 私人預覽版：建一份根目錄版本到 dist-preview/，再把所有站內連結改成相對路徑（資料夾連結補上 index.html），
// 讓它能當成一包靜態檔案在任何地方打開，不需要伺服器。正式網站不用這個。
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, renameSync } from 'node:fs';
import { join, relative, dirname, posix } from 'node:path';

const OUT = 'dist-preview';
execSync('npx astro build', { stdio: 'inherit', env: { ...process.env, PREVIEW: '1' } });
// 預覽頁的主機不收以 _ 開頭的路徑，把 _astro/ 改名成 assets/
renameSync(join(OUT, '_astro'), join(OUT, 'assets'));

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
let changed = 0, missing = [];
for (const file of walk(OUT).filter((f) => f.endsWith('.html'))) {
  const fromDir = dirname(relative(OUT, file)).split('\\').join('/');
  let html = readFileSync(file, 'utf8').replaceAll('/_astro/', '/assets/');
  html = html.replace(/(href|src|srcset)="(\/[^"]*)"/g, (m, attr, val) => {
    const fix = (url) => {
      if (url.startsWith('//')) return url;
      const [path, hash = ''] = url.split('#');
      let target = path.slice(1);
      if (target === '' || target.endsWith('/')) target += 'index.html';
      if (!existsSync(join(OUT, target)) && !target.endsWith('.pdf')) missing.push(`${relative(OUT, file)} → ${url}`);
      let rel = posix.relative(fromDir === '.' ? '' : fromDir, target) || 'index.html';
      return rel + (hash ? `#${hash}` : '');
    };
    changed++;
    if (attr === 'srcset') return `${attr}="${val.split(',').map((part) => { const [u, w] = part.trim().split(/\s+/); return [fix(u), w].filter(Boolean).join(' '); }).join(', ')}"`;
    return `${attr}="${fix(val)}"`;
  });
  html = html.replace('<head>', '<head><meta name="robots" content="noindex, nofollow">');
  // 預覽限定：頁面最下方一條捷徑列，方便直接跳到兩個入口和音樂頁（正式網站沒有）
  const up = (t) => posix.relative(fromDir === '.' ? '' : fromDir, t) || 'index.html';
  const bar = `<nav aria-label="預覽捷徑" style="position:fixed;right:8px;bottom:64px;z-index:99;display:flex;gap:6px;font:14px system-ui,sans-serif">`
    + [['專業版', 'index.html'], ['趣味版', 'lab/index.html'], ['音樂', 'lab/music/index.html']]
      .map(([l, t]) => `<a href="${up(t)}" style="background:#111;color:#fff;padding:10px 12px;border-radius:6px;text-decoration:none;opacity:.85">${l}</a>`).join('')
    + `</nav>`;
  html = html.replace('</body>', bar + '</body>');
  if (relative(OUT, file) === 'index.html') {
    html = html.replace(/(<title>[^<]*<\/title>)/, '$1<meta name="claude:search" content="陳冠羽個人網頁的私人預覽版。專業版有首頁、作品、研究與中英 CV，地景土色寬側欄、雜誌式版面；頁尾的小圓點通往趣味版的復古桌面與音樂時間軸。">');
  }
  writeFileSync(file, html);
}
console.log(`改了 ${changed} 個站內連結`);
if (missing.length) { console.error('找不到的連結：\n' + missing.join('\n')); process.exit(1); }
