// 把 /cv/ 和 /en/cv/ 兩頁用無頭瀏覽器印成 PDF，放進 dist/cv/。
// 網頁和 PDF 來自同一份 data/cv.yaml。需要 Playwright 的 Chromium（GitHub Actions 會裝）。
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { serveDist } from './serve-dist.mjs';

const jobs = [
  { path: 'cv/', out: 'dist/cv/chen-guanyu-cv-zh.pdf', name: '陳冠羽' },
  { path: 'en/cv/', out: 'dist/cv/chen-guanyu-cv-en.pdf', name: 'Chen, Guan-Yu' },
];
const server = await serveDist(4322);
const browser = await chromium.launch();
let failed = false;
try {
  for (const j of jobs) {
    const page = await browser.newPage();
    await page.goto(server.url + j.path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: j.out, format: 'A4', printBackground: true, margin: { top: '16mm', bottom: '16mm', left: '16mm', right: '16mm' } });
    const pages = (readFileSync(j.out, 'latin1').match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
    const ok = pages >= 1 && pages <= 2;
    console.log(`${ok ? '✓' : '✗'} ${j.out}：${pages} 頁${ok ? '' : '（超過 2 頁）'}`);
    if (!ok) failed = true;
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
