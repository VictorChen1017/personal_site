---
title: 架站筆記#6 自訂義網站渲染
date:
  created: 2024-08-08 12:06:00 
  updated: 2024-08-08
categories:
    - site
  
---

自訂義網站渲染 修改自訂義路徑的html檔案

<!-- more --> 

教程說明

[https://squidfunk.github.io/mkdocs-material/customization/#extending-the-theme](https://squidfunk.github.io/mkdocs-material/customization/#extending-the-theme)

1.首先需要從套件的安裝資料夾中，找出渲染網頁的原檔
本機端資料夾範例  
 "C:\Users\USER\anaconda3\Lib\site-packages\material\templates"

不同環境的安裝位置稍微不同
  
</br>
2.然後將templates資料夾，直接複製至專案資料夾中，可以改名字，這裡以overrides為例  
"C:\Users\USER\Documents\GitHub\personal_site\my-project\overrides"
  
</br>
3.接著根據教程說明，修改mkdocs.yml

```
theme:
  name: material # 主題
  custom_dir: overrides # 資料夾儲存位置，注意路徑在./my-project中
```
  
</br>
4.接著找到名詞對應表
.\overrides\partials\languages\en.html

找到你需要編輯的名詞，例如我希望將blog的繼續閱讀連結，從continue reading改成more....
```
# 修改前
 "blog.continue": "continue reading",
# 修改後
 "blog.continue": "more...",
```
儲存後即可自動渲染完成