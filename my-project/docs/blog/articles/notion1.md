---
title: arcgis小教室#1
date:
  created: 2024-08-08 
  updated: 2024-08-08
categories:
    - notion
  
---

此區介紹發表blog時遵守的標籤列表

<!-- more -->  

# 如何設定地質符號的symbology

Tags: Symbology
Created by: Victor Chen
Created time: April 12, 2024 6:09 PM
For (job): 2024暑期生, 論文
Last edited: July 3, 2024 1:48 PM
建議閱讀順序: 9

操作影片：

[【arcgis pro小教室】#3 如何用arcgis pro設定地層位態的圖層外觀](https://www.youtube.com/watch?si=U07XPWFddZzN1AvC&v=Bb5mxzPiEfo&feature=youtu.be)

步驟

1. 安裝geology 24k style

在上方工具列中，insert>add>add style 新增圖例

在portal>arcgis online 中搜尋 geology 24k，並將這個style下載下來

![Untitled](symbology/Untitled.png)

1. 接著在圖層的symbology中，就可以找到這個style，直接套用即可
    
    
2. 在symbology中設定圖徵旋轉

在rotation中，將field 設置成紀錄strike的欄位，並將rotation style勾選geographic 即可

<aside>
💡 備註，若使用的圖例為 photographic bedding，需要將strike加90度!

</aside>

![Untitled](symbology/Untitled%201.png)

1. 固定圖徵比例尺

contents>map>general>reference style 固定一個比例尺

就不會隨著縮放改變大小

![Untitled](symbology/Untitled%202.png)

1. 設定labeling，顯示dip

首先調整標籤的顏色、大小、位置

![Untitled](symbology/Untitled%203.png)

將place overlapping 打開，重疊的部分就不會被省略

![Untitled](symbology/Untitled%204.png)

6.最後需要設定 讓symbology符號不要跟著視角轉

參考 [讓位態符號不要跟著視角旋轉](https://www.notion.so/53a9392b555a4632964396d71cdbe4f5?pvs=21)