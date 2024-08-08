---
title: 架站筆記#2 在同一終端機中暫時中止伺服器
date:
  created: 2024-08-06 
  updated: 2024-08-06
categories:
    - site
  
---

如何執行mkdocs的相關指令
<!-- more -->  

暫時中止伺服器: 在終端機中，按下 Ctrl + C 來停止正在運行的 MkDocs 伺服器。這將終止伺服器進程，讓你可以輸入其他命令。

執行 mkdocs build 指令: 輸入以下命令來生成靜態網站文件：
```bash
mkdocs build
```

重新啟動伺服器: 在生成靜態網站文件後，你可以重新啟動 MkDocs 開發伺服器，以便繼續預覽網站。輸入以下命令來重新啟動伺服器：
```bash
mkdocs serve
```