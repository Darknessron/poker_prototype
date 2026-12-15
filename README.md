# River Room 河牌俱樂部｜靜態網頁原型

直接在瀏覽器開啟 [玩家端](prototype.html) 或 [營運後台](operations/prototype.html)。兩個單檔都包含所需的樣式、腳本和圖片，可以各自複製到其他位置開啟。手機瀏覽器與 WebView 使用同一份玩家網頁。

營運後台採桌機版面，建議使用 1280 px 以上的瀏覽器視窗。較窄的桌機視窗仍保留側欄，寬表格可在表格區內左右捲動。玩家畫面請直接開啟獨立的玩家端網頁。

## 示範資料

- 首頁顯示香港德州撲克體驗館的封面輪播、俱樂部名稱、最新一則新聞與今天賽事。賽事按開賽時間由上往下排列。原型的「今天」固定為 2026 年 12 月 11 日。可直接開啟[現金桌](prototype.html#club/studio/cash)、[歷史賽事](prototype.html#club/studio/history)或[俱樂部資訊](prototype.html#club/studio/info)。
- 玩家底部導覽依序為「首頁、新聞、賽事、記錄、個人」。點「賽事」可切換「現金桌、賽事、歷史」三個分頁，預設顯示賽事。「記錄」可查看個人錦標賽獲獎紀錄，語言與通知等設定在「個人」內。
- 頁首固定顯示 River Room、籌碼餘額和通知鈴鐺。新聞與賽事頁的放大鏡會在第二列展開搜尋，賽事頁的日曆可跳到指定日期。按關閉或 Esc 即可回到分頁。點新聞開啟單篇文章，部分文章可直接進入相關場次。
- 已結束的賽事從獎項頁開始，切到「玩家」可搜尋與排序。未來場次可在資訊或買入頁預先登記。場地與完整規則可分別展開。
- 點玩家頁首的餘額可查看「我的籌碼」。預設玩家是 Jamie Chan（RR-1001），可在頁面網址加上 `?player=RR-1142#wallet` 切換示範玩家。
- 後台首次開啟時使用主管身分，登出後可切換示範帳號。可在「俱樂部設定」編輯封面輪播，每張圖片上限 2 MB。歷史賽事的「查看結果」會在後台開啟唯讀賽果表。籌碼訂單列表可直接確認收款，取消操作放在訂單詳情。
- 所有操作均為模擬，請只用測試資料。介面設定、籌碼紀錄及自訂封面使用瀏覽器儲存空間。兩頁能否共用資料取決於瀏覽器對本機檔案的儲存規則。不同裝置不會同步。後台的「重設系統資料」會一併重設共用的本機示範紀錄。

## 修改與匯出

編輯玩家端 [index.html](index.html) 或後台 [operations/index.html](operations/index.html) 及其引用的 CSS、JavaScript 與圖片，重新整理相應的 `index.html` 即可預覽。

兩端共用 `ui-tokens.css` 的基本樣式和 `player-theme.css` 的 VELLUM 主題。玩家賽事詳情在 `event-detail.css`。後台主要版面在 `operations/styles.css`，編輯器樣式在 `operations/editors.css`。兩端使用 `recorded-content.js` 與 `recorded-translations.js` 的範例內容。

只在需要更新兩個獨立單檔時，於專案根目錄執行下列匯出指令。使用 Node.js 內建模組，無須安裝套件。

```sh
node build_preview.mjs
```

匯出會覆寫 `prototype.html` 和 `operations/prototype.html`。直接開啟網頁不需要 Node.js、伺服器或外部資料庫。
