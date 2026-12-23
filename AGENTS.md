# AGENTS.md：給維護這個網站的 AI 讀

## 這個網站是什麼

陳冠羽（Victor）的個人網頁，一個 repo 長出兩個入口：

- **專業版**（`/personal_site/`）：給求職雇主與接案客戶，可被 Google 搜尋。
- **趣味版**（`/personal_site/lab/`）：放喜歡搓的專案與「代表那個時代的音樂」，公開但不宣傳，每頁 `noindex`、不進 sitemap，專業版只有頁尾一個「◦」通往這裡。

每篇內容用 `sites` 欄位決定出現在哪個入口：`[pro]`、`[lab]` 或 `[pro, lab]`。

技術：Astro 靜態網站，部署到 GitHub Pages（repo `VictorChen1017/personal_site`）。

## 開工與收工

1. 開工先讀 `docs/devlog.md` 最後幾則、`docs/features.json`。
2. 要改哪一頁，先查 `docs/architecture.md` 的「頁面 → 檔案」對照表。
3. 收工前跑 `npm run check`，必須通過；回報時貼出指令輸出，不靠自述。
4. 收工在 `docs/devlog.md` 加一則（問題、修法、學到什麼），再 commit。

## 怎麼新增內容

寫東西只會碰到 `content/` 和 `data/`。**一篇一個資料夾**，md 和它用到的圖片放在一起：

- 資料夾名稱就是網址，用小寫英文和連字號，例如 `taiwan-travel-passport`。
- 資料夾以 `_` 開頭是草稿區，建置時完全不讀，例如 `content/writing/_新想法/`。
- `draft: true` 的文章會檢查欄位，但不會出現在網站上。
- 圖片在 md 裡用相對路徑引用：`![圖說](./圖檔名.jpg)`；`cover`、`image` 欄位也寫 `./圖檔名.jpg`。
- 文字裡有「冒號＋空格」（例如 `draft: true`）時，整段要用雙引號包起來。

欄位規格寫在 `src/content.config.ts`。寫錯欄位、漏填必填欄、多出不認得的欄位，建置都會失敗並指出檔案與欄位。

### 共用欄位（專案、長文、研究、地圖作品）

| 欄位 | 必填 | 說明 |
|---|---|---|
| title | 是 | 標題 |
| date | 是 | 發表或完成日期，`2026-12-20` |
| summary | 是 | 一兩句，用在列表與搜尋結果描述 |
| sites | 是 | `[pro]`、`[lab]` 或 `[pro, lab]` |
| tags | 否 | 例如 `[GIS, 長照]` |
| cover | 否 | 封面圖，`./cover.jpg` |
| draft | 否 | `true` 時不顯示 |

### 1. 專案 `content/projects/<slug>/index.md`

```yaml
---
title: 台灣旅遊護照
date: 2026-12-20
summary: 一句話說明這個專案
sites: [pro]
status: 進行中          # 進行中 / 完成 / 暫停
period: { start: 2026-06, end: null }   # YYYY-MM；end: null 代表進行中
role: 個人專案，負責設計與開發
stack: [JavaScript, Leaflet]
links:
  demo: https://...      # 可省略
  github: https://...    # 可省略，GitHub 只是附加連結
featured: true           # 專業版首頁精選（只取一篇）
cover: ./cover.jpg       # 可省略
---
```

### 2. 開發日誌 `content/projects/<slug>/log/<YYYY-MM-DD>.md`

所屬專案由資料夾決定；`sites` 省略時跟隨專案。內文固定三段：

```markdown
---
title: 手機版地圖縮放卡頓
date: 2026-12-20
version: 0.4.1           # 可省略
---
## 問題
## 修法
## 學到什麼
```

### 3. 長文 `content/writing/<slug>/index.md`

共用欄位，另可加 `updated: 2027-01-05`。

### 4. 研究 `content/research/<slug>/index.md`

```yaml
kind: 碩士論文           # 碩士論文 / 海報 / 研討會 / 報告
status: 撰寫中           # 撰寫中 / 已發表
authors: [陳冠羽]
venue: 國立臺灣大學地理環境資源學系   # 可省略
files: { poster: poster.pdf }        # 可省略
```

### 5. 地圖作品 `content/maps/<slug>/index.md`

```yaml
image: ./map.png         # 主圖，必填，檔案要放在同一個資料夾
tools: [QGIS]
data_sources: [內政部國土測繪中心]
interactive: https://... # 有互動地圖才填
```

### 6. CV 條目 `data/cv.yaml`

CV 是唯一中英雙語的內容。每筆：

```yaml
- id: ntu-ms                       # 不可重複
  section: education               # education / research / work / programs / competitions / awards / skills / activities
  title: { zh: 中文那一行, en: "English line" }   # en 空白＝英文版不顯示
  start: 2025-09                   # YYYY-MM
  end: present                     # present＝迄今；省略＝單一月份
  # dates: [2024-07, 2023-06]      # 多個月份時用這個，不要和 start 同時寫
  bullets:
    - { zh: 說明, en: "Description" }        # 加 show: false 可隱藏單一說明
  show: true                       # false＝兩種語言都不顯示
  source: 2026中文                 # 來自哪一份 CV
```

改完要同時看 `/cv/` 與 `/en/cv/` 兩頁。

### 「代表那個時代的音樂」`data/music.yaml`

一個時期一段，**上面新、下面舊**；換位置＝整段剪下貼上。時期之間可以重疊。

```yaml
- from: "2018-04"          # YYYY-MM，必填
  to: "2018-04"            # 留空＝到現在
  note: 那時在做什麼        # 可省略，會顯示
  songs:                   # 至少一首
    - title: 洛神赋
      artist: 洛天依、星塵
      source: VOCALOID 原創曲   # 可省略，會顯示
      youtube: ""          # 三種連結都可省略或留空，有填的才出現按鈕
      spotify: ""
      bilibili: https://www.bilibili.com/video/av5891875
      note: 維護備註       # note／confidence／handwritten／candidates 不會顯示
```

檢查：月份格式、`to` 不早於 `from`、上新下舊、連結是對的網站（youtube.com／youtu.be、open.spotify.com、bilibili.com／b23.tv）。網頁上的連結會自動拿掉 `?si=` 分享參數。

### 網站共用資料 `data/site.yaml`

名字、一句介紹、聯絡方式（Email、GitHub、LinkedIn）、趣味版標題與介紹。

## 怎麼驗證

| 指令 | 做什麼 |
|---|---|
| `npm run dev` | 本機即時預覽（音樂頁會多出「調整 ↑↓」試換位置） |
| `npm run check` | 資料檢查 → 建置（含欄位檢查）→ 建置結果檢查。**收工前必跑** |
| `npm run test:negative` | 故意寫錯資料，確認檢查真的會擋 |
| `npm run cv:pdf`、`npm run test:layout` | 印 CV PDF、版面測試；需要 Playwright 的 Chromium（`npx playwright install chromium`），GitHub Actions 會跑 |

## 建置與部署

推到 `main` → `.github/workflows/deploy.yml` 跑全部檢查 → 全部通過才部署。任何一步失敗，網站停在上一版。

網址前綴寫在 `astro.config.mjs` 的 `BASE`（目前 `/personal_site/`），`scripts/check-dist.mjs`、`scripts/serve-dist.mjs` 也各有一份，改名時三處一起改。站內連結一律用 `src/lib/site.ts` 的 `u('/路徑/')`，不要寫死網址。

## 禁止事項

碰到就停下來，寫進回報：

- 不刪別人寫的內容。
- 不改測試或檢查規則讓它通過。
- 不把 `/lab/` 加進 sitemap、不拿掉 `noindex`、不在專業版多加通往 `/lab/` 的連結、不在 `robots.txt` 寫 lab。
- 不放電話與住址（網頁、資料檔、PDF 都不行，除非 Victor 明說 PDF 要放）。
- 不新增套件、不改部署設定。
- 趣味版保持原創：不放任何作業系統的標誌、原版桌布、原版圖示或開始鈕字樣，也不用作業系統的名字。
- 字色對背景的對比要 ≥ 4.5:1。

## 需要 Victor 決定的事

改視覺配色、改網址結構、刪除整篇內容、推送與部署、Search Console 與網域設定。
