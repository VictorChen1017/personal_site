---
title: 架站筆記#3 yml文件介紹
date:
  created: 2024-08-06 17:00:00
  updated: 2024-08-06
categories:
    - site
  
---

該篇說明yml文件的主要編寫方式，該文件的完整性決定mkdocs是否可以編譯成功

<!-- more -->  

# 編寫說明

## 1. site_name
設置網站的名稱，顯示在網站的標題和導航欄中。

```yaml
site_name: My Docs
```

## 2. nav
設置網站的導航結構，定義各個頁面在導航欄中的位置和層次。

```yaml
nav:
    - Home: index.md
    - About: about.md
    - Section:
        - SubPage: subpage.md
```

## 3. theme
設置網站的主題，可以使用內建主題或自定義主題。

```yaml
theme:
    name: material
```
## 4. site_url
設置網站的根 URL，這在生成的 HTML 文件中用於絕對鏈接。

```yaml
site_url: https://example.com
```

## 5. site_description
設置網站的描述，這會添加到 HTML 頁面的 meta 標籤中。

```yaml
site_description: Documentation for My Project
```

## 6. site_author
設置網站的作者，這也會添加到 HTML 頁面的 meta 標籤中。

```yaml
site_author: John Doe
```
## 7. markdown_extensions
添加或配置 Markdown 擴展，以增強 Markdown 的功能。

```yaml
markdown_extensions:
    - toc:
        permalink: true
    - tables
    - admonition
```

## 8. extra_css
添加自定義 CSS 文件，用於覆蓋或擴展主題的樣式。

```yaml
extra_css:
    - 'css/custom.css'
```

## 9. extra_javascript
添加自定義 JavaScript 文件，用於添加或擴展網站的功能。

```yaml
extra_javascript:
    - 'js/custom.js'
```