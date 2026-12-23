// 建置後的檢查（npm run check 的最後一步）。全部讀 dist/，不需要瀏覽器。
// 檢查：站內壞連結、趣味版 noindex、sitemap 不含 /lab/、專業版只有一處通往趣味版、
//       沒有電話與住址、sites 分流、CV 顯示規則。
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { loadCv, cvView } from '../src/lib/cv.mjs';

const DIST = 'dist';
const BASE = '/personal_site/'; // 要和 astro.config.mjs 的 BASE 一致
const ALLOW_MISSING_PDF = !process.env.REQUIRE_CV_PDF; // CI 印完 PDF 後會設 REQUIRE_CV_PDF=1

const results = [];
const pass = (name, detail = '') => results.push({ ok: true, name, detail });
const fail = (name, detail) => results.push({ ok: false, name, detail });

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
if (!existsSync(DIST)) { console.error('✗ 找不到 dist/，先跑 npm run build'); process.exit(1); }
const files = walk(DIST);
const html = files.filter((f) => f.endsWith('.html'));
const rel = (f) => '/' + relative(DIST, f).split('\\').join('/');
const isLab = (f) => rel(f).startsWith('/lab/');
const read = (f) => readFileSync(f, 'utf8');

// 1. 站內連結與圖片都找得到檔案
{
  const broken = [];
  for (const f of html) {
    const s = read(f);
    for (const m of s.matchAll(/(?:href|src)="([^"#?]+)[^"]*"/g)) {
      let url = m[1];
      if (/^(https?:|mailto:|data:|\/\/)/.test(url)) continue;
      if (!url.startsWith('/')) continue; // 相對路徑目前沒用到
      if (!url.startsWith(BASE)) { broken.push(`${rel(f)} → ${url}（沒有 ${BASE} 開頭）`); continue; }
      let p = join(DIST, decodeURIComponent(url.slice(BASE.length)));
      if (url.endsWith('/')) p = join(p, 'index.html');
      if (existsSync(p)) continue;
      if (ALLOW_MISSING_PDF && url.endsWith('.pdf')) continue;
      broken.push(`${rel(f)} → ${url}`);
    }
  }
  broken.length ? fail('站內連結與圖片', [...new Set(broken)].join('\n')) : pass('站內連結與圖片', `${html.length} 頁`);
}

// 2. 趣味版每頁 noindex；專業版每頁沒有 noindex
{
  const labMissing = html.filter((f) => isLab(f) && !/<meta name="robots" content="noindex/.test(read(f))).map(rel);
  const proNoindex = html.filter((f) => !isLab(f) && !f.endsWith('404.html') && /name="robots" content="noindex/.test(read(f))).map(rel);
  labMissing.length ? fail('趣味版 noindex', `缺 noindex：${labMissing.join('、')}`) : pass('趣味版 noindex', `${html.filter(isLab).length} 頁都有`);
  proNoindex.length ? fail('專業版可被搜尋', `誤加 noindex：${proNoindex.join('、')}`) : pass('專業版可被搜尋');
}

// 3. sitemap 與 robots.txt 不提 /lab/
{
  const maps = files.filter((f) => /sitemap.*\.xml$/.test(f));
  const leak = maps.filter((f) => read(f).includes('/lab/'));
  const robots = existsSync(join(DIST, 'robots.txt')) ? read(join(DIST, 'robots.txt')) : '';
  if (!maps.length) fail('sitemap', '沒有產生 sitemap');
  else if (leak.length || robots.includes('lab')) fail('sitemap 不含趣味版', `出現在：${[...leak.map(rel), robots.includes('lab') ? 'robots.txt' : ''].filter(Boolean).join('、')}`);
  else {
    const urls = maps.flatMap((f) => [...read(f).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])).filter((u) => !u.endsWith('.xml'));
    pass('sitemap 不含趣味版', `列出 ${urls.length} 個專業版網址`);
  }
}

// 4. 專業版每頁最多一處連到 /lab/
{
  const bad = html.filter((f) => !isLab(f)).map((f) => [rel(f), (read(f).match(new RegExp(`href="${BASE}lab/`, 'g')) ?? []).length]).filter(([, n]) => n > 1);
  bad.length ? fail('專業版只有一處通往趣味版', bad.map(([p, n]) => `${p}：${n} 處`).join('\n')) : pass('專業版只有一處通往趣味版');
}

// 5. 沒有電話與住址（建置結果與資料檔都查）
{
  // 只用通用規則（手機號碼、+886、「某某路／街 … 號」），不在原始碼裡寫出真實地址的任何片段
  const patterns = [/09\d{2}[- ]?\d{3}[- ]?\d{3}/, /\+886[\s-]?\d/, /[路街](?:[一二三四五六七八九十]段)?\d+(?:巷\d+)?(?:弄\d+)?號/];
  const targets = [...files.filter((f) => /\.(html|xml|txt|js|css|json)$/.test(f)), 'data/cv.yaml', 'data/site.yaml'];
  const hits = targets.filter((f) => patterns.some((re) => re.test(readFileSync(f, 'utf8')))).map((f) => f.startsWith(DIST) ? rel(f) : f);
  hits.length ? fail('沒有電話與住址', `疑似出現在：${hits.join('、')}`) : pass('沒有電話與住址', `${targets.length} 個檔案`);
}

// 6. sites 分流：只標 lab 的專案不出現在專業版
{
  const projDir = 'content/projects';
  const labOnly = readdirSync(projDir).filter((d) => !d.startsWith('_') && existsSync(join(projDir, d, 'index.md'))).filter((d) => {
    const fm = read(join(projDir, d, 'index.md')).split('---')[1] ?? '';
    const m = fm.match(/^sites:\s*\[([^\]]*)\]/m);
    return m && !m[1].includes('pro');
  });
  const leaks = labOnly.filter((slug) => html.some((f) => !isLab(f) && read(f).includes(`${BASE}projects/${slug}/`)) || existsSync(join(DIST, 'projects', slug)));
  leaks.length ? fail('sites 分流', `只標 lab 卻出現在專業版：${leaks.join('、')}`) : pass('sites 分流', `只標 lab 的 ${labOnly.length} 個專案沒有出現在專業版`);
}

// 7. CV：顯示條目數量和資料檔一致，show:false 與英文空白的條目不出現
{
  const cv = loadCv();
  const problems = [];
  for (const [lang, page] of [['zh', 'cv/index.html'], ['en', 'en/cv/index.html']]) {
    const s = read(join(DIST, page));
    const expected = cvView(cv, lang).flatMap((sec) => sec.items.map((it) => it.id));
    const shown = [...s.matchAll(/data-cv-id="([^"]+)"/g)].map((m) => m[1]);
    if (expected.join() !== shown.join()) problems.push(`${page}：應顯示 ${expected.length} 筆，實際 ${shown.length} 筆`);
    const hidden = cv.entries.filter((e) => !expected.includes(e.id)).map((e) => e.id);
    const leaked = hidden.filter((id) => shown.includes(id));
    if (leaked.length) problems.push(`${page}：不該顯示卻出現 ${leaked.join('、')}`);
    for (const e of cv.entries.filter((x) => !x.show)) if (s.includes(e.title.zh)) problems.push(`${page}：出現 show:false 的「${e.title.zh}」`);
    results.push({ ok: true, name: `CV ${lang === 'zh' ? '中文' : '英文'}`, detail: `顯示 ${shown.length} 筆，略過 ${cv.entries.length - shown.length} 筆` });
  }
  if (problems.length) fail('CV 顯示規則', problems.join('\n'));
}

let failed = 0;
for (const r of results) {
  console.log(`${r.ok ? '✓' : '✗'} ${r.name}${r.detail ? `：${r.detail.includes('\n') ? '\n    ' + r.detail.split('\n').join('\n    ') : r.detail}` : ''}`);
  if (!r.ok) failed++;
}
console.log(failed ? `\n${failed} 項沒過` : '\n全部通過');
process.exit(failed ? 1 : 0);
