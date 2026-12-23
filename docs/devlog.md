# 網站開發日誌

新的寫在最上面。每則三段：問題、修法、學到什麼。

## 2026-12-21　手機版音樂頁找不到年份

**問題**：Victor 在手機上看音樂頁，往下滑之後看不到年份，也不知道自己在哪一年。

**修法**：手機版的「☰ 年份」列改成黏在標題列下方，滑到哪都點得到；歌單在每一年開頭加「■ 2019 年」這類年份標題，篩選某一年時標題會收起來。改在 src/pages/lab/music.astro。

**學到什麼**：電腦版的側欄抽屜一直看得到，搬到手機變成頁首一顆按鈕後，往下滑就消失了；長清單在手機上要有隨時看得到的定位。

## 2026-12-21　音樂時間軸換成真歌單（87 首）

**問題**：整理好的歌單同一個月常有好幾首，時期也會重疊，原本「一個時期一首、相鄰不能共用同月」的規則放不下；還有一首只有 bilibili 連結。

**修法**：Victor 同意改格式：一個時期底下 `songs` 放多首、時期可重疊，檢查只留上新下舊與 to 不早於 from（`src/lib/music.mjs`）。加了選填的 bilibili 連結與「連結是不是對的網站」檢查；沒有的連結不出現按鈕；`?si=` 分享參數自動拿掉；維護用備註（note、confidence 等）不上網頁。合併 2015.03–2018.08 共 42 個時期、87 首；之後再補到 2024.05，共 266 首。

**學到什麼**：資料格式先跟著真實資料走再定檢查規則，比先定規則再硬塞資料省事。

## 2026-12-20　台灣旅遊護照放上成就報表截圖

**問題**：作品頁只有文字，Victor 給了兩張成就報表截圖（捷運集章、探索率＋迷霧地圖），都是直的長圖。

**修法**：依 Victor 要求，造訪日期與紀錄期間先用馬賽克模糊（原圖不進 repo）；圖放進 `content/projects/taiwan-travel-passport/`，md 同一段放兩張圖；`src/styles/pro.css` 加規則，同一段兩張圖時電腦並排、手機上下。截圖沒當主圖，因為直圖裁成寬幅會只剩中間一截。

**學到什麼**：Astro 會把 md 引用的圖自動轉成 webp（225kB → 91kB），不用先自己壓。

## 2026-12-20　第一版：骨架、六種格式、專業版、趣味版

**問題**
- 依設計定稿和規劃文件，從零建出 Astro 網站；部署目標改成既有 repo `personal_site`（原本是 MkDocs），網址多了 `/personal_site/` 前綴。
- 雲端環境不能下載無頭瀏覽器，CV PDF 與版面測試沒辦法在這裡跑。

**修法**
- 動工前先把舊 repo 完整鏡像備份成 zip（含全部歷史）。
- `src/content.config.ts` 用嚴格欄位規格，拼錯、漏填、多寫都會擋；CV 與音樂資料另寫檢查（`src/lib/cv.mjs`、`src/lib/music.mjs`），建置時和 `npm run check:data` 共用同一份規則。
- 建置後的檢查集中在 `scripts/check-dist.mjs`；`tests/negative.mjs` 故意寫錯 6 種情況，確認檢查真的會擋。
- 站內連結一律經過 `u()` 加前綴，換 repo 名只要改 `BASE`。
- CV PDF 與版面測試寫好，交給 GitHub Actions 跑（`.github/workflows/deploy.yml`）。
- 音樂時間軸的「調整 ↑↓」只在本機預覽出現，正式網站以 `data/music.yaml` 的順序為準。

**學到什麼**
- 讀資料檔要用專案根目錄的路徑，不能用 `import.meta.url`：建置時程式會被搬到 `dist/` 底下，相對位置就錯了。
- YAML 的值裡有「冒號＋空格」要加引號，不然會被當成欄位。

## 2026-12-21 歌單補到 2026.12
- Victor 給 2024.6–2026.12 共 89 個連結（2024.6–10 為 YouTube 10 首，2024.11 起為 Spotify 79 首），每月一個時期，共 31 個時期。
- 曲名：Spotify 用頁面標題；YouTube 雲端 shell 被擋，改用雲端瀏覽器讀影片標題。只給 Spotify 的 youtube 留空，反之亦然。
- 合計 355 首、139 個時期；npm run check 與 negative 測試都通過。

## 2026-12-21 早年歌單 2005–2018.8
- Victor 給 40 個連結（Spotify 24、YouTube 16），新增 39 首；〈勢在必行〉同一首從 2015.4 移到 2015.3。合計 394 首。
- 只寫「2005」的三首 Enya 記成 2005-01 到 2005-12。
- 〈千本桜〉Victor 確認只留 2012.11，2015.8 那筆已拿掉。合計 393 首。
- 問題：年份抽屜「更早」原本照 site.yaml 的 music_since: 2015 只包到 2015，2014 以前的歌在篩選裡找不到。
- 修正：since 改取 music_since 與資料最早年份的較小者（src/pages/lab/music.astro），現在顯示「更早（2005–2016）」。

## 2026-12-22 補 2024.4 之後的連結、同月只顯示一次
- 2024.4 以後只有一邊連結的 93 首：補到 81 首（YouTube 74、Spotify 7），12 首找不到，對照寫在各首的 note。
- 〈阮的故鄉南都〉Victor 更正為〈阮的故鄉。高雄〉（2014 高雄氣爆後的應援歌，智冠科技文化藝術基金會出品），換成他給的影片。
- 時期起迄同一個月只顯示一次：src/lib/music.mjs 加 fmtRange，音樂頁與趣味版首頁改用它。
- 預覽頁上曾直接加了「電腦版拖動視窗、拉邊緣調寬」，原始碼沒有；已補回 src/layouts/LabLayout.astro（script）與 src/styles/lab.css，之後建置不會把它蓋掉。
- 同日稍後：Victor 給了剩下 12 首的連結，2024.4 以後每首都有 YouTube 和 Spotify。〈失業男子〉歌手依 Spotify 改為葉樹茵；〈少年遊〉Spotify 是優客李林原版；〈告別／不要告別〉Spotify 放劉文正〈不要告別〉（他說沒有原版）；〈-ERROR〉YouTube 是町田ちま翻唱、〈ペンタトニック〉YouTube 是 syudou × 須田景凪版。

## 2026-12-23 推上 GitHub
- Victor 說可以先推。repo VictorChen1017/personal_site 推送前和 12-20 備份同一版（a967428）；新網站推到 main（0d00371、222a3d8），舊 MkDocs 檔案留在 git 歷史。
- 問題：Actions 第一次在「安裝無頭瀏覽器」失敗，ubuntu-latest 已是 26.04，Playwright 1.57 不支援。修正：build 固定 runs-on: ubuntu-24.04，第二次建置全部通過。
- 部署那步 404：repo 是私人的、GitHub Pages 還沒開。這邊的 GitHub 權限不能改 Pages 設定，要 Victor 自己改（repo 改公開或用 Pro、Pages 來源選 GitHub Actions），再重跑。
- check-dist 的住址比對原本寫了真實地址片段，推之前改成通用規則（手機、+886、「路／街…號」），原始碼不再出現地址。
- Victor 改成公開、Pages 來源選 GitHub Actions 後重跑部署成功，網站上線：https://victorchen1017.github.io/personal_site/ （首頁、音樂頁、中文 CV PDF 都打得開）。
