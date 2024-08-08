---
title: 架站筆記#4 blog插件管理
date:
  created: 2024-08-07  
  updated: 2024-08-07
categories:
    - site
  
---

在mkdocs中，blogging外掛與原生blog的設置差異

<!-- more --> 

## 插件管理

官方技術教學

https://www.mkdocs.org/dev-guide/plugins/

插件列表

https://github.com/mkdocs/catalog



## blogging插件

```
nav:
...
- blog: blog/index.md

plugins:
  - search
  - blogging:
      dirs:
        - blog
      locale: zh_TW  # 使用正確的語言代碼
      time_format: '%Y-%m-%d %H:%M:%S'
      features:
        tags: {}
```

## blog 預設插件

```
  - blog:
      blog_dir: blog
      blog_toc: true
      post_dir: "{blog}/articles"
      post_date_format: medium
      post_url_date_format: yyyy
      categories_allowed:
        - outreach
        - Journal Articles
        - Thesis

```

categories_allowed:清單代表可以允許的標籤
由於需要更改yml，不容易查看，因此在本網站中不適用，以文章說明方式顯示(待補充)

```
categories_allowed: # 貼文分類?
    - learning portfolio
    - article
    - update

```

貼文標籤

```
date:
  created: 2024-05-29 
  updated: 2024-07-03
authors:
    - SRLab
categories:
    - Journal Articles
tags:
  - DEMs of difference (DoD)
  - digital elevation model (DEM)
  - DEM vertical referencing
  - Fourier transformation & spectral analysis
  - sediment export & erosion rate
title: "Assessing Decadal Sediment Erosion Rates: Insights from Improved DEMs of Differencing (2024)"
```

設定導覽頁教學

https://squidfunk.github.io/mkdocs-material/setup/setting-up-navigation/#section-index-pages

備註：選擇該設定後，導航預設會將頂級欄進入第一頁，切記不可以將無返回頁的頁面(例如純html)放入第一欄中，以免無法回到主頁面。

```
  features: # 設定導覽頁固定在上方
    - navigation.instant #及時載入
    - toc.follow
    - toc.integrate # 內頁索引集成在導航欄中
    - navigation.top # 顯示返回頂部按鈕
    - navigation.tabs # 頂級索引固定在功能欄中
    - navigation.tabs.sticky
```