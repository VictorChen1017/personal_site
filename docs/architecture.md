# 網站架構圖

內容只放在 `content/` 與 `data/`；兩個入口各有自己的版型，從同一批內容挑出標了自己的那幾篇來顯示。要改哪一塊，先查下表找到對應檔案。

```
content/（六種格式的 md）──┐
data/site.yaml、cv.yaml、music.yaml ─┼─→ 檢查（src/content.config.ts、src/lib/cv.mjs、src/lib/music.mjs）
                           │            沒過就停，指出檔案與欄位
                           ▼
                    astro build ──→ 依每篇的 sites 分流
                           │            ├─ pro → 專業版（src/layouts/ProLayout.astro）
                           │            └─ lab → 趣味版（src/layouts/LabLayout.astro，noindex）
                           ▼
          CV PDF（scripts/build-cv-pdf.mjs）→ 建置結果檢查（scripts/check-dist.mjs）
                           → 版面測試（tests/layout.mjs）→ GitHub Pages
```

## 頁面 → 檔案

網址都在 `https://victorchen1017.github.io/personal_site/` 底下。

| 頁面 | 網址 | 頁面檔 | 版型／元件 | 內容來源 |
|---|---|---|---|---|
| 專業版首頁 | `/` | `src/pages/index.astro` | `src/layouts/ProLayout.astro` | `data/site.yaml`（一句介紹）＋精選專案＋最新研究＋最近更新 |
| 作品列表 | `/projects/` | `src/pages/projects/index.astro` | `src/components/ListPage.astro` | `content/projects/*/index.md` |
| 作品頁 | `/projects/<slug>/` | `src/pages/projects/[slug]/index.astro` | — | `content/projects/<slug>/index.md`＋該專案的日誌 |
| 開發日誌內頁 | `/projects/<slug>/log/<日期>/` | `src/pages/projects/[slug]/log/[log].astro` | `src/lib/devlogs.ts` | `content/projects/<slug>/log/*.md` |
| 研究列表／內頁 | `/research/`、`/research/<slug>/` | `src/pages/research/` | `ListPage.astro`、`src/components/ArticlePage.astro` | `content/research/` |
| 地圖作品列表／內頁 | `/maps/`、`/maps/<slug>/` | `src/pages/maps/` | 同上 | `content/maps/` |
| 長文列表／內頁 | `/writing/`、`/writing/<slug>/` | `src/pages/writing/` | 同上 | `content/writing/` |
| CV 中文 | `/cv/` | `src/pages/cv/index.astro` | `src/components/cv/CvPage.astro` | `data/cv.yaml`（顯示規則 `src/lib/cv.mjs`） |
| CV 英文 | `/en/cv/` | `src/pages/en/cv/index.astro` | 同上 | `data/cv.yaml` 的英文欄 |
| CV PDF | `/cv/chen-guanyu-cv-zh.pdf`、`-en.pdf` | `scripts/build-cv-pdf.mjs` | 列印樣式在 `src/styles/pro.css` 最後 | 由上面兩頁印出（只在 GitHub Actions 產生） |
| 找不到頁面 | 任何錯網址 | `src/pages/404.astro` | — | — |
| 趣味版首頁 | `/lab/` | `src/pages/lab/index.astro` | `src/layouts/LabLayout.astro`、`src/components/lab/Win.astro` | 標了 `lab` 的專案＋`data/music.yaml` 最新一首 |
| 趣味版專案頁 | `/lab/projects/<slug>/` | `src/pages/lab/projects/[slug].astro` | 同上 | `content/projects/<slug>/` |
| 代表那個時代的音樂 | `/lab/music/` | `src/pages/lab/music.astro`（含部落格樣式） | `src/components/lab/Me.astro`（大頭貼） | `data/music.yaml`（檢查 `src/lib/music.mjs`） |
| 趣味版開發日誌 | `/lab/log/`、`/lab/log/<專案>/<日期>/` | `src/pages/lab/log/` | — | 標了 `lab` 的專案的日誌 |

## 共用零件

| 零件 | 檔案 |
|---|---|
| 專業版側欄（手機抽屜）、聯絡方式、深色模式鈕 | `src/components/Sidebar.astro`；開關的程式在 `ProLayout.astro` 底部 |
| 專業版配色（淺色、深色） | `src/styles/tokens.css` |
| 專業版版面、CV、列印樣式 | `src/styles/pro.css` |
| 趣味版桌面、視窗、工作列、手機像素部落格 | `src/styles/lab.css` |
| 每頁標題、描述、分享預覽、noindex | `src/components/Seo.astro` |
| 網址前綴、日期格式、sites 篩選 | `src/lib/site.ts` |
| 趣味版大頭貼圖檔 | `src/assets/avatar-lab.png` |
| sitemap 設定（排除 /lab/） | `astro.config.mjs` |
| robots.txt、網站小圖示 | `public/` |
| 建置與部署 | `.github/workflows/deploy.yml` |

## 檢查與測試

| 檔案 | 檢查什麼 |
|---|---|
| `src/content.config.ts` | 六種格式的欄位（建置時） |
| `scripts/check-data.mjs` | `data/cv.yaml`、`data/music.yaml` |
| `scripts/check-dist.mjs` | 壞連結、趣味版 noindex、sitemap、專業版只有一處通往趣味版、電話住址、sites 分流、CV 顯示筆數 |
| `tests/negative.mjs` | 故意寫錯，確認上面的檢查會擋 |
| `tests/layout.mjs` | 手機抽屜、電腦側欄、深色模式保留、趣味版手機／電腦版面、橫向捲動 |
