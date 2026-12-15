# River Room 河牌俱樂部｜靜態網頁原型

直接在瀏覽器開啟 [玩家端](prototype.html) 或 [營運後台](operations/prototype.html)。兩個單檔都包含所需的樣式、腳本和圖片，可以各自複製到其他位置開啟。手機瀏覽器與 WebView 使用同一份玩家網頁。

營運後台採桌機版面，建議使用 1280 px 以上的瀏覽器視窗。較窄的桌機視窗仍保留側欄，寬表格可在表格區內左右捲動。後台的「玩家端預覽」可在抽屜內核對玩家畫面。

## 示範資料

- 首頁預設開啟香港德州撲克體驗館的賽程。原型的「今天」固定為 2026 年 12 月 11 日，較早的賽事列在「歷史」。
- 玩家底部導覽依序為「首頁、新聞、賽事、記錄、個人」。點「賽事」可略過首頁封面直接查詢賽程，「記錄」可查看個人錦標賽獲獎紀錄，語言與通知等設定在「個人」內。
- 點玩家頁首的餘額可查看「我的籌碼」。預設玩家是 Jamie Chan（RR-1001），可在頁面網址加上 `?player=RR-1142#wallet` 切換示範玩家。
- 後台首次開啟時使用主管身分，登出後可切換示範帳號。可在「俱樂部設定」編輯封面輪播，並在「玩家端預覽」核對。每張圖片上限 2 MB。
- 所有操作均為模擬，請只用測試資料。介面設定、籌碼紀錄及自訂封面使用瀏覽器儲存空間。兩頁能否共用資料取決於瀏覽器對本機檔案的儲存規則。不同裝置不會同步。後台的「重設系統資料」會一併重設共用的本機示範紀錄。

## 修改與匯出

編輯玩家端 [index.html](index.html) 或後台 [operations/index.html](operations/index.html) 及其引用的 CSS、JavaScript 與圖片，重新整理相應的 `index.html` 即可預覽。

兩端共用 `ui-tokens.css` 的基本樣式和 `player-theme.css` 的 VELLUM 主題。玩家賽事詳情在 `event-detail.css`。後台主要版面在 `operations/styles.css`，編輯器和玩家預覽分別在 `operations/editors.css`、`operations/preview.css`。兩端使用 `recorded-content.js` 與 `recorded-translations.js` 的範例內容。

只在需要更新兩個獨立單檔時，於專案根目錄執行下列匯出指令。使用 Node.js 內建模組，無須安裝套件。

```sh
node build_preview.mjs
```

匯出會覆寫 `prototype.html` 和 `operations/prototype.html`。直接開啟網頁不需要 Node.js、伺服器或外部資料庫。
