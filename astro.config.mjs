// 網站設定。網址與 base 跟著 GitHub repo 名稱走：
// 部署到 repo VictorChen1017/personal_site → 網站在 https://victorchen1017.github.io/personal_site/
// 若哪天改用 VictorChen1017.github.io 這個 repo，BASE 改成 '/' 即可，站內連結都會跟著變。
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const SITE = 'https://victorchen1017.github.io';
// PREVIEW=1 時是給 Victor 看的私人預覽版：根目錄、輸出到 dist-preview/，之後由 scripts/build-preview.mjs 改成相對連結。
const PREVIEW = !!process.env.PREVIEW;
const BASE = PREVIEW ? '/' : '/personal_site/';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  outDir: PREVIEW ? './dist-preview' : './dist',
  integrations: [
    sitemap({
      // 趣味版 /lab/ 不進 sitemap（它本身也有 noindex）
      filter: (page) => !new URL(page).pathname.startsWith(`${BASE}lab/`),
    }),
  ],
});
