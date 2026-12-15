# River Room 河牌俱樂部｜玩家端與營運後台 Prototype

## 俱樂部營運後台

下載後在瀏覽器開啟 [operations/prototype.html](operations/prototype.html)，即可使用獨立後台。也可以在專案根目錄執行以下指令，重新打包並開啟本機服務。

```sh
python3 -B operations/serve.py
```

前往 [http://localhost:8888/](http://localhost:8888/)。首次開啟會以主管登入，登出後可查看其他示意帳號。除了下方說明的共用籌碼帳本，後台資料保存在目前瀏覽器。直接開啟檔案與使用本機服務各自儲存。請只使用測試資料。

後台原始碼位於 [operations](operations/)，與玩家端共用根目錄的資料、翻譯和素材。若只需重新產生獨立 HTML，可執行 `python3 -B operations/build_preview.py`。

### 編輯俱樂部封面輪播

在「俱樂部設定」編輯香港德州撲克體驗館的封面。每張投影片可上傳一張不超過 2 MB 的圖片，填寫標題、副文與連結。連結可留空、填入完整的 HTTP 或 HTTPS 網址，或使用 `#club/studio/cash`、`#event/hk-studio-friday-bounty` 這類玩家端路徑。用上下箭頭改變順序，並在「玩家端預覽」核對。

若要在同一區網的手機上查看修改，請在專案根目錄執行以下指令，並另外依下方說明啟動 8000 玩家端。

```sh
python3 -B operations/serve.py --bind 127.0.0.1 --bind "$(ipconfig getifaddr en0)"
```

使用同一個區網 IP 開啟 8888 後台和 8000 玩家端。儲存後重新整理玩家頁即可看到香港德州撲克體驗館的最新輪播。區網預覽服務僅在記憶體保留這些封面、文案與連結，同一區網的裝置可讀取，請使用適合公開展示的圖片與網址。後台的編輯資料仍保存在瀏覽器。重啟服務後，若要再次分享自訂輪播，請在原本的瀏覽器重新儲存俱樂部。

### 籌碼管理與玩家互轉

先依上節啟動 8888 後台和 8000 玩家端。兩台裝置都使用同一個區網 IP。此服務只適合在可信任的區網使用測試資料，玩家身分由預覽網址指定，沒有正式身分驗證。

1. 在後台「籌碼管理」查看館內庫存與轉移紀錄。開帳為 1,000,000,000 籌碼，四筆已完成訂單共發放 271,500。主管可查全館紀錄，現場人員可處理訂單，內容編輯無法進入籌碼管理。
2. 切到「籌碼訂單」，選 Jamie Chan 的 3,000 籌碼待收款訂單並確認收款。這時庫存扣除 3,000，玩家從 12,800 增至 15,800。臨櫃訂單需先指定帳戶才能發放。訂單金額保留原幣別，實際入帳依訂單的籌碼數量計算。
3. 玩家頁預設為 Jamie Chan（RR-1001）。點頁首餘額，在「我的籌碼」選擇「轉移籌碼」。搜尋 Milo，比對暱稱、編號及 Email，轉給 RR-1142。另開玩家端網址並在根路徑後加上 `?player=RR-1142#wallet` 可查看收款方。雙方及後台都能用同一交易編號核對。
4. 8888 服務將已結算的訂單摘要、交易和庫存保存於 `operations/.chips.sqlite3`，可用 `--ledger-db` 指定獨立測試檔案。網頁會定期更新。待收款訂單仍保留在建立訂單的瀏覽器。執行後台「重設系統資料」會一併還原共用帳本，影響連線中的所有玩家。
5. 離線 HTML、iOS 和 Android 以裝置內的帳本運作。瀏覽器是否讓不同本機檔案共用儲存空間依平台而異。跨裝置核對請使用上述區網服務。

在專案根目錄執行 `python3 -B -m unittest discover -s operations -p test_ledger.py` 可檢查餘額、重複請求、取消訂單、並發轉出與重設。

## Android 離線版

用 Android Studio 開啟 [android-player](android-player/) 目錄，選擇手機或模擬器後按 Run。建置 APK、簽署與編輯離線內容的步驟請見 [Android 專案說明](android-player/README.md)。

## iPhone 離線版

用 Xcode 開啟 [ios-player/RiverRoom.xcodeproj](ios-player/RiverRoom.xcodeproj)，選擇 iPhone 模擬器，按 `⌘R` 即可執行。真機簽署與離線素材更新步驟請見 [iOS 專案說明](ios-player/README.md)。

## 用區網 IP 啟動預覽（macOS）

手機和 Mac 連上同一個 Wi-Fi 後，兩台裝置都用同一個網址，例如 [http://192.168.0.141:8000/](http://192.168.0.141:8000/)。IP 可能隨網路變動，請以終端機當次印出的網址為準。

需要 Python 3.7 以上，無需安裝其他套件。請在信任的區網內使用，網路上的其他裝置也可能開啟預覽頁。

1. 若終端機已在執行舊的 `http.server`，先按 `Ctrl+C` 停止。
2. 在 Mac 終端機貼上以下整段指令，從家目錄 `~` 也能執行。若專案放在其他位置，請將第一行的路徑改為包含 `prototype.html` 的資料夾。

```sh
cd "$HOME/Documents/ChatGPT/Work/river-room/red-room" &&
test -f prototype.html &&
lan_ip=$(ipconfig getifaddr en0) &&
test -n "$lan_ip" &&
preview_dir=$(mktemp -d) &&
ln -s "$PWD/prototype.html" "$preview_dir/index.html" &&
echo "http://${lan_ip}:8000/" &&
python3 -m http.server 8000 --bind "$lan_ip" --directory "$preview_dir"
```

3. 看到 `Serving HTTP` 後，在手機或電腦瀏覽器開啟終端機印出的網址。請保持終端機開啟，結束預覽時按 `Ctrl+C`。

**請保留 `--directory "$preview_dir"`。** 這個暫存目錄只連結到 `prototype.html`。若省略 `--directory`，Python 會分享啟動時所在的整個目錄，從 `~` 啟動就可能讓區網裝置讀到個人檔案。

## 修改後更新預覽

修改 HTML、CSS、JavaScript 或素材後，另開一個終端機，執行以下指令重新產生 `prototype.html`。若使用其他專案路徑，請一併調整第一行。

```sh
cd "$HOME/Documents/ChatGPT/Work/river-room/red-room" &&
python3 build_preview.py
```

打包完成後，在手機或電腦重新整理即可，無需重啟伺服器。打包會覆寫 `prototype.html`，請直接修改原始檔。單檔版內嵌圖片、樣式和互動功能，使用裝置系統字體，可離線開啟。玩家端共用的顏色、字級、間距與元件變數定義在 `ui-tokens.css`。修改共用樣式後，請同步更新 iOS 的 `WebSource/` 與 Android 的 `app/src/main/web/`，保留兩端的離線功能與頭像選擇器。

## 常見問題

- **看到檔案列表**　立即按 `Ctrl+C` 停止伺服器，再完整執行上方指令。`GET / HTTP/1.1` 回傳 200 也可能是目錄列表。`favicon.ico` 回傳 404 只影響分頁圖示。
- **沒有印出網址**　確認第一行路徑下有 `prototype.html`。若 Wi-Fi 介面不是 `en0`，到 Mac「系統設定 → Wi-Fi → 詳細資訊 → TCP/IP」查看 IPv4 位址，將 `lan_ip=$(ipconfig getifaddr en0) &&` 換成 `lan_ip=192.168.0.141 &&`，並填入實際 IP。
- **出現 `Address already in use`**　連接埠已被使用。請停止舊的預覽服務，或將指令內兩處 `8000` 換成同一個未使用的連接埠。
- **賽事日期與手機不同**　原型將「今天」固定為 2026 年 12 月 11 日。更早的賽事列在「歷史」，當天及之後的賽事列在「活動」。
