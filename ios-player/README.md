# River Room 玩家端 1.0.1

這份 Xcode 專案適用於 iPhone 和 iPhone 模擬器，最低版本為 iOS 16。使用 Swift、UIKit 和 WKWebView，所有介面與素材都已放在專案裡。開啟及建置不需另外下載 SDK 套件、安裝 Node.js 或啟動網頁伺服器。

## 在 Mac 上試用

1. 解壓縮整個 ZIP，保留所有檔案的相對位置。
2. 用 Xcode 開啟 `RiverRoom.xcodeproj`，選擇 `RiverRoom` scheme。
3. 選擇已安裝的 iPhone 模擬器，按 ⌘R。使用模擬器不必設定簽署團隊。

## 裝到自己的 iPhone

1. 在 Xcode 的 Settings → Apple Accounts 加入自己的 Apple 帳號。
2. 點選 RiverRoom 專案，選 Targets → RiverRoom → Signing & Capabilities。保留 Automatically manage signing，在 Team 選擇自己的團隊。
3. 將 Bundle Identifier 改成自己可用的唯一識別碼，例如將 `com.yourname.riverroom.preview` 中的 `yourname` 換成自己的識別字。
4. 用傳輸線連接 iPhone，依 Mac 和 iPhone 上的提示完成配對、信任及開發者模式設定。選取這台 iPhone，按 ⌘R。
5. 使用 Personal Team 時，簽署到期後需重新建置及安裝。此專案沒有綁定原開發者的帳號、憑證或測試機。

## 原始碼與維護

- `Player.swift` 管理 App、手機安全區、離線載入和導覽限制。
- `Info.plist` 與 `Assets.xcassets` 包含啟動設定、配色及 App 圖示。
- `prototype.html` 是 App 隨附的完整離線頁面，開箱即可執行。
- `WebSource/` 是可編輯的分檔原始碼。`index.html`、`ui-tokens.css` 和 `styles.css` 管理排版，`app.js` 及 `event-panels.js` 負責互動。活動、新聞及語系資料位於 `recorded-content.js`、`recorded-translations.js` 和 `ui-translations.js`。`assets/` 包含離線圖片。介面使用系統字體，不載入字型檔。

只有修改 WebSource 時，才需要在本檔所在的目錄執行下列指令。腳本使用 Python 3 標準函式庫，會覆寫 `prototype.html`。重新在 Xcode 按 ⌘R 即可看到變更。

```sh
python3 WebSource/build.py
```

## 測試範圍

此為離線原型，示範日期固定為 2026 年 12 月 11 日。客服對話及個人資料保留在本機。電話、分享和行事曆只顯示預覽，頭像從內建圖片選取。專案不含營運後台。

[Apple 帳號與裝置測試說明](https://developer.apple.com/help/account/basics/about-your-developer-account/) · [開發者模式](https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device)
