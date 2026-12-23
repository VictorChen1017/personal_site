// 版面自動測試（需要 Playwright 的 Chromium，GitHub Actions 會跑）：
// 手機 375px 側欄預設收起、按鈕可開關；電腦 1280px 側欄固定顯示；
// 深色模式預設跟隨系統、切換後重新整理仍保留；趣味版手機／電腦各顯示對的版面。
import { chromium } from 'playwright';
import { serveDist } from '../scripts/serve-dist.mjs';

const server = await serveDist(4323);
const browser = await chromium.launch();
let failed = 0;
const t = async (name, fn) => {
  try { await fn(); console.log(`✓ ${name}`); } catch (e) { failed++; console.log(`✗ ${name}：${e.message}`); }
};
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
const visibleX = (page) => page.$eval('#sidebar', (el) => { const r = el.getBoundingClientRect(); return getComputedStyle(el).visibility !== 'hidden' && r.right > 0; });

try {
  await t('手機 375px：側欄預設收起，按選單打開、點暗處關閉', async () => {
    const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
    await page.goto(server.url);
    assert(!(await visibleX(page)), '一進來側欄就是開的');
    await page.click('[data-drawer-open]');
    await page.waitForTimeout(300);
    assert(await visibleX(page), '按了選單鈕側欄沒出來');
    await page.mouse.click(360, 400);
    await page.waitForTimeout(300);
    assert(!(await visibleX(page)), '點暗處沒關起來');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert(!overflow, '頁面有橫向捲動');
    await page.close();
  });
  await t('電腦 1280px：側欄固定顯示，沒有手機頂列', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(server.url);
    assert(await visibleX(page), '側欄沒顯示');
    assert(!(await page.isVisible('.topbar')), '電腦版出現手機頂列');
    await page.close();
  });
  await t('深色模式：跟隨系統，切換後重新整理仍保留', async () => {
    const ctx = await browser.newContext({ colorScheme: 'dark', viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(server.url);
    assert((await page.getAttribute('html', 'data-theme')) === 'dark', '系統是深色但網頁不是');
    await page.click('.sidebar [data-theme-toggle]');
    await page.reload();
    assert((await page.getAttribute('html', 'data-theme')) === 'light', '切成淺色後重新整理又變回深色');
    await ctx.close();
  });
  await t('趣味版：手機顯示像素部落格、電腦顯示桌面', async () => {
    const m = await browser.newPage({ viewport: { width: 375, height: 800 } });
    await m.goto(server.url + 'lab/');
    assert(await m.isVisible('.phone') && !(await m.isVisible('.desk')), '手機版面不對');
    await m.close();
    const d = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await d.goto(server.url + 'lab/');
    assert(await d.isVisible('.desk') && !(await d.isVisible('.phone')), '電腦版面不對');
    await d.click('.taskbar [data-start]');
    assert(await d.isVisible('#start-menu'), '出發選單打不開');
    await d.close();
  });
  await t('音樂時間軸：手機與電腦都沒有橫向捲動', async () => {
    for (const width of [375, 1280]) {
      const p = await browser.newPage({ viewport: { width, height: 900 } });
      await p.goto(server.url + 'lab/music/');
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert(!overflow, `${width}px 有橫向捲動`);
      await p.close();
    }
  });
} finally {
  await browser.close();
  server.close();
}
console.log(failed ? `\n${failed} 項沒過` : '\n全部通過');
process.exit(failed ? 1 : 0);
