# River Room 玩家端｜Android 1.0.1

這個目錄是完整的 Android Studio 專案，可以單獨複製到另一台電腦。App 使用 Java 和 Android WebView，網頁與圖片隨 APK 提供，全程使用系統字體，啟動後不需要區網伺服器。

## 在 Android Studio 執行

1. 選擇 File → Open，開啟含有 `settings.gradle` 的 `android-player` 目錄。
2. 使用 JDK 17，在 SDK Manager 安裝 Android SDK Platform 36 與 Build-Tools 36.0.0。專案使用 Android Gradle Plugin 9.0.1 和 Gradle Wrapper 9.1.0。初次同步需要網路下載尚未快取的建置工具。
3. 選取 `app` 和 Android 8.0（API 26）以上的手機或模擬器，按 Run。請使用已更新的 Android System WebView。

## 用終端機建置

在本目錄執行，並確保 `ANDROID_HOME` 指向 Android SDK，或使用 Android Studio 建立的 `local.properties`。

```sh
./gradlew :app:assembleDebug
```

Windows 使用 `gradlew.bat :app:assembleDebug`。產物位於 `app/build/outputs/apk/debug/app-debug.apk`。

Debug 版的應用程式 ID 為 `com.riverroom.player.preview.debug`，可與原本的測試版並存，兩者的本機資料分開儲存。

## 簽署交付版

Release 版的應用程式 ID 為 `com.riverroom.player.preview`，版本為 1.0.1（versionCode 2）。用 Android Studio 的 Build → Generate Signed Bundle / APK，選 APK 和自己的簽章金鑰。若要覆蓋原本的測試版，請使用與舊版相同的金鑰。專案不含私人簽章資料。

## 修改離線內容

- `app/src/main/java/com/riverroom/player/preview/PlayerActivity.java` 管理 WebView、系統返回鍵和鍵盤避讓。
- `app/src/main/web/index.html` 和 `styles.css` 控制介面，`app.js` 和 `event-panels.js` 控制操作流程。
- `recorded-content.js`、`recorded-translations.js`、`ui-translations.js` 提供示範資料及繁體中文、簡體中文、英文。圖片、字型和授權文件位於 `app/src/main/web/assets/`。

修改後直接重新建置。Gradle 會將網頁、腳本、樣式和引用的素材合併成 `assets/prototype.html`，不需另外執行 Python 或 Node.js。

## 驗收重點

開啟飛航模式後，首頁應直接顯示香港德州撲克體驗館的賽事。以 2026 年 12 月 11 日為「今天」。新聞推送預設顯示全部四類，個人資料顯示玩家 ID 及錦標賽獲獎列表。電話、分享、行事曆只顯示 App 內預覽，頭像從內建圖片挑選。
