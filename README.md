# 記憶翻牌小遊戲

純 HTML／CSS／JS 製作的記憶翻牌遊戲。翻開兩張相同的牌就算配對成功，全部配對完成就過關。

▶ 線上遊玩：https://howard-han.github.io/concentration_game/

## 玩法與規則

- 一次翻兩張牌：相同就保持翻開；不同的話，0.8 秒後蓋回。
- 計時器從翻開第一張牌開始，全部配對完成時停止。每翻兩張算一步。
- 每一關保留**前三佳成績**：時間短的排前面，時間相同時步數少的排前面。成績只存在這台裝置的瀏覽器（localStorage），不需要輸入名字。
- 右下角的 ♪ 按鈕可以開關背景音樂，預設是開啟並循環播放。瀏覽器不允許網頁自動播放聲音，所以第一次進站要先點一下頁面，音樂才會開始。

## 內建關卡

| 難度 | 主題 | 盤面 | 牌面 |
|---|---|---|---|
| 簡單 | 水果 | 4×3（6 對） | Emoji |
| 普通 | 服飾 | 6×5（15 對） | Emoji |
| 困難 | 貓狗 | 8×6（24 對） | 圖片 |

手機直向時，欄數比列數多的盤面會自動轉成直式，例如 8×6 會變成 6×8。

## 管理頁：新增關卡

管理頁是 `admin.html`（首頁沒有放連結）。要用 GitHub Token 登入，只有對這個 repo 有寫入權限的人才能進入。

1. 到 GitHub → Settings → Developer settings → **Fine-grained tokens**，建立一個 Token：
   - Repository access：只選 `concentration_game`
   - Permissions：**Contents → Read and write**
2. 打開管理頁，貼上 Token 並登入。Token 只存在這個分頁的 sessionStorage，關掉分頁就會清除，不會寫進程式碼。
3. 填寫關卡資料：
   - ID：小寫英數與 `-`，不能和已有的關卡重複。
   - 名稱、難度、欄數 × 列數：欄數 × 列數必須是偶數。
   - 牌面：可以貼 emoji，也可以上傳圖片，數量至少要是「欄數 × 列數 ÷ 2」。
4. 按下儲存後，圖片會上傳到 `assets/cards/<id>/`，並更新 `levels.json`。GitHub Pages 大約 1 分鐘後就會出現新關卡。

## 關卡資料格式

所有關卡都寫在 `levels.json`，也可以直接手動編輯這個檔案：

```json
{
  "id": "fruit-easy",
  "name": "水果",
  "difficulty": "簡單",
  "cols": 4,
  "rows": 3,
  "cards": [
    { "type": "emoji", "value": "🍎" },
    { "type": "image", "src": "assets/cards/catdog/01.jpg" }
  ]
}
```

每一局會從 `cards` 隨機挑出「欄數 × 列數 ÷ 2」種牌面，每種放兩張，再洗牌。

## 專案結構

```
index.html          關卡選擇（依難度分組，顯示各關最佳成績）
game.html           遊戲頁（game.html?level=<id>）
admin.html          管理頁（需 GitHub Token）
css/style.css       全站樣式（CSS 變數管理配色）
js/common.js        讀取關卡、成績存取、共用工具
js/game.js          遊戲邏輯、計時、排行
js/admin.js         Token 驗證、透過 GitHub API 寫入
js/music.js         背景音樂播放器
levels.json         關卡資料
assets/cards/       圖片牌面
assets/music/       背景音樂
```

## 本機開發

瀏覽器用 `file://` 開啟時無法讀取 `levels.json`，所以要先啟動一個本機伺服器：

```bash
python -m http.server 8765
```

然後打開 http://localhost:8765/ 。

## 設計風格

「星空玩具」：深空背景搭配星光和香檳金，元件採用粗框加底部實心陰影的立體玩具感。標題字體是 Noto Serif TC，內文是 Noto Sans TC。過關成績會用一張斜放的票卡呈現。
