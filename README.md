# 八相墨文

八相墨文是一套虛構文字，用八角墨環上的方位和筆勢傳達意思。這個網站可以把一句話畫成墨文、查字典、看教學、做練習，也收了墨文所在的故事世界。

網站：https://yazelin.github.io/octaink-site/

## 頁面

- 生成器：在八個方位選詞，寫成一個字；也能從字典和常用詞加詞，逐字編輯、把好幾個字排成一句，匯出 SVG、PNG、WebP、JSON。
- 字典：128 個基本詞與常用詞，可用中文或英文查。
- 教學：方位、內外側、筆勢，以及怎麼讀一個字。
- 練習：六種題型、兩種難度。
- 世界觀：2048 年花蓮外海的墨環，以及兩部同世界的 Larch 作品《墨的回信》與《黑潮之刃》。
- 故事：《墨的回信》的完整故事與設定，配遊戲裡的畫面（完整劇透）。

## 本機開啟

全部是靜態檔案，不用安裝套件：

```sh
python3 -m http.server 8788
```

再開 `http://127.0.0.1:8788/`。

這個 repo 只放建置好的網站檔案。墨文的設計、範圍和每一項要不要做由林亞澤決定，程式、測試與建置由 AI 完成。

## 授權

- 網站程式與內容：[MIT](LICENSE)。
- `ink-fluid.js` 改寫自 Pavel Dobryakov 的 [WebGL Fluid Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation)（MIT），原授權保留在檔頭。
- 字型不在 MIT 範圍內，各自依原授權，見 [assets/fonts/README.md](assets/fonts/README.md)：青柳隷書しも（SIMO，可免費使用與再散布，附原始使用方法與解說）、Noto Serif TC（SIL Open Font License 1.1）。
