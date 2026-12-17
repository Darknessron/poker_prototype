# River Room 互動原型

| 入口 | 建議裝置 | 網址 |
| --- | --- | --- |
| 玩家端 | 手機 | [開啟玩家端](https://poker-prototype.netlify.app/) |
| 營運後台 | 桌機，建議寬度至少 1280 px | [開啟營運後台](https://poker-prototype.netlify.app/operations/) |
| 玩家端 APK | Android 手機 | [下載 River Room](https://poker-prototype.netlify.app/riverroom.apk) |

玩家端在桌機會顯示手機外框。兩個網址都對外開放，後台預設使用示範主管身分。請只使用測試資料。原型沒有遠端資料庫，操作結果不會跨裝置同步。

## 本機預覽

在專案根目錄使用 Node.js 執行以下指令，無須安裝套件。

```sh
node build.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

用瀏覽器開啟 [玩家端](http://127.0.0.1:8080/) 或 [營運後台](http://127.0.0.1:8080/operations/)。也可各自複製 `dist/index.html` 與 `dist/operations/index.html` 離線展示。

## 更新及發布

玩家端交接包在 `src/player/src/`，可直接開啟 `index.html`。玩家端建置會執行交接包的 `build_preview.mjs` 重建 `prototype.html`，並在 Netlify 建置時為手機底部的網站徽章預留空間。後台在 `src/operations/`，建置會依 `sources.json` 檢查原始檔，介面調整位於該端的建置模組和 `design/`。

推送至 `main` 後，Netlify 依 `netlify.toml` 執行建置，只發布 `dist/`。舊的 `/prototype.html` 和 `/operations/prototype.html` 書籤會導向各自的新入口。頁內切換使用網址的 `#` 片段。

Android 自 1.1.0 起需連網，啟動時直接載入 [線上玩家端](https://poker-prototype.netlify.app/)，不內嵌離線網頁。使用 1.0.0 的玩家需先下載並覆蓋安裝新版。之後僅更新網頁時，完全關閉並重新開啟 App 即可載入更新。發行 Android 新版時，使用相同金鑰簽署，替換 `downloads/riverroom.apk` 並更新 `downloads/_headers` 的下載檔名。公開下載網址保持不變，簽章金鑰與密碼請留在本機。
