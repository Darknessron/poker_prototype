# River Room 玩家端

2026-12-17 設計交接版。支援繁中、簡中與英文。資料均供展示。

## 瀏覽與修改

1. 先將 ZIP 完整解壓縮。要看原型，直接用瀏覽器開啟 [prototype.html](prototype.html)。這個單檔也能單獨傳給只需瀏覽的人。
2. 要修改，請在 Codex 開啟包含本說明與 [AGENTS.md](AGENTS.md) 的整個資料夾。直接開 [index.html](index.html)，編輯同一層的原始碼後重新整理即可。
3. 在手機瀏覽器檢查，或在桌機瀏覽器使用裝置模式，以 390 × 844 為主，並抽查 320 × 640、375 × 667、430 × 932、844 × 390。無須啟動伺服器、安裝前端套件或建立原生專案。
4. 交付前請在這個資料夾中執行以下指令，重新產生 [prototype.html](prototype.html)。使用 Node.js 內建模組，已在 Node.js 24 測試。只有產生單檔時需要 Node.js。

```sh
node build_preview.mjs
```

對照兩個入口後再交付。要讓下一位工程師繼續編輯，請傳完整資料夾，連同修改過的原始碼及 assets 一併保留。

## 設計基準

- 黑黃主題沿用 player-theme.css。背景 #0E0E10，卡片 #1D1D1D，主要文字 #FAFAF7，操作色 #FFF344。卡片使用細邊框，頂部按鈕與底部導覽列使用半透明底。
- 字型優先 SF Pro Display，依裝置回退至系統字型。上方分頁和底部導覽列共用 --rr-nav-size，預設 13px，選中字重 600，一般字重 400。日期、時間與輔助文字最小 12px，手機輸入欄位至少 16px。
- 首頁顯示品牌，其他頁面顯示頁名。返回按鈕與標題相隔 14px，帶返回按鈕的頁面隱藏積分、通知與底部導覽。保留觸控範圍、鍵盤焦點與減少動態偏好。
- 優先檢查 320px 寬的英文 Records、新聞日期及盲注表格。日期使用 YYYY/MM/DD，時間使用 24 小時制。

## 快速入口

| 入口 | 如何操作 |
| --- | --- |
| [首頁](index.html#lobby) | 輪播、俱樂部與地點、最新一則新聞、今天賽事。 |
| [新聞](index.html#news) | 依分類搜尋新聞。點搜尋框右側日曆，依序點選起訖日期，包含首尾兩天。同一天點兩次可查單日。 |
| [賽事](index.html#events) | 切換[積分桌](index.html#club/studio/cash)、賽事及[歷史](index.html#club/studio/history)。點搜尋框右側開啟篩選彈窗，選擇日期及場次條件。按「套用」生效，按右上角 × 放棄變更。 |
| [賽事詳情](index.html#event/hk-studio-friday-bounty) | 展開場地與規則，切換參賽設定、獎項、盲注。開放的場次可模擬預先登記。 |
| [記錄](index.html#records) | 排序獲獎紀錄、檢視名次。[無紀錄狀態](index.html?awards=none#records) |
| [個人](index.html#profile) | 在偏好設定直接切換語言與時區。點鉛筆編輯個人資料，點頭像可選擇12 款撲克俱樂部頭像，按儲存後生效。 |
| [我的積分](index.html#wallet) | 點選頂部積分可查看異動紀錄及模擬轉移。[切換示範玩家](index.html?player=RR-1142#wallet) |
| [通知](index.html#notifications) | 點鈴鐺、篩選未讀、閱讀詳情並開啟相關場次。重新整理後所有通知恢復未讀。 |

## 原始碼索引

| 檔案 | 用途 |
| --- | --- |
| index.html、app.js、styles.css | 頁面結構、路由、首頁、賽程、新聞、個人及基礎樣式 |
| ui-tokens.css、player-theme.css | 基本變數、黑黃主題（近黑底 #0E0E10、深灰卡片 #1D1D1D、亮黃 #FFF344）、字體與間距 |
| player-avatars.js | 12 款 SVG 玩家頭像 |
| event-panels.js、event-detail.css | 賽事詳情、參賽名單、積分分配與盲注 |
| player-wallet.js / .css、chip-ledger.js | 積分、異動紀錄及本機示範帳本 |
| player-awards.js / .css | 獲獎紀錄與名次 |
| notification-center.js / .css | 通知列表、詳情與未讀提示 |
| club-slide-data.js、club-slides.js | 封面資料與輪播操作 |
| recorded-content.js、recorded-translations.js、ui-translations.js | 示範資料、內容翻譯與介面文字 |
| assets/ | 38 張 WebP 圖片，含新聞原圖、縮圖、獎盃與橫幅 |
| build_preview.mjs | 將玩家原始碼與圖片打成單一 HTML |

## 示範範圍

- 賽程的「今天」固定為 2026 年 12 月 11 日，與裝置當天日期無關。
- 預設玩家為 Jamie Chan（RR-1001）。請只使用測試資料。所有登記、通知及積分操作均為本機模擬。
- 不含後台專案、原生 App、伺服器、正式帳號、瀏覽器個人狀態或 Git 歷史。部分示範功能使用瀏覽器本機儲存空間，是否能讀寫視瀏覽器對 file:// 的設定而定。不同裝置不會同步。


