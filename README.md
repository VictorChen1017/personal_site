# 陳冠羽的個人網頁

- 專業版：https://victorchen1017.github.io/personal_site/
- 用 Astro 建置，推到 `main` 由 GitHub Actions 自動檢查並部署到 GitHub Pages。

## 本機預覽

需要 Node.js 22.23 以上。

```bash
npm install
npm run dev      # 即時預覽 http://localhost:4321/personal_site/
npm run check    # 資料檢查 → 建置 → 建置結果檢查
```

## 寫東西

只會碰到 `content/`（文章）和 `data/`（CV、音樂、網站資料）。格式、範例和規則見 [AGENTS.md](AGENTS.md)；要改版面，先查 [docs/architecture.md](docs/architecture.md)。
