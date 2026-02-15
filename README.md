# 客戶資料管理系統

一個簡單易用的客戶資料管理系統，使用純 JavaScript 開發，資料儲存於本地檔案系統。

## 功能特色

### 資料管理
- **市場客戶管理**: 建立和維護市場與客戶的關聯
- **售價管理**: 管理每個客戶對各品項的售價
- **成本管理**: 記錄品項的進貨成本

### 報表功能
- **出貨單**: 為每個市場生成出貨單
- **總數報表**: 統計每個市場的銷售總額和成本

### 技術特點
- ✅ 無需安裝資料庫
- ✅ 完全離線運作
- ✅ 資料以 JSON 格式儲存，易於備份
- ✅ 繁體中文介面
- ✅ 無需複雜設定，開箱即用

## 系統需求

- 現代網頁瀏覽器 (Chrome 86+, Firefox 最新版, Edge 86+)
- 本地 HTTP 伺服器（開發用）

## 快速開始

### 1. 下載專案

```bash
git clone <repository-url>
cd soy
```

### 2. 準備資料檔案

確保 `data/` 目錄存在，並根據範例檔案建立您的資料：

```bash
# 複製範例檔案作為起點
cp data/markets.example.json data/markets.json
cp data/pricing.example.json data/pricing.json
cp data/products.example.json data/products.json
```

然後編輯這些檔案，填入您的實際資料。

### 3. 啟動本地伺服器

```bash
# 使用 Python
python -m http.server 8000

# 或使用 Node.js
npx http-server

# 或使用 PHP
php -S localhost:8000
```

### 4. 開啟應用程式

在瀏覽器中開啟 `http://localhost:8000`

## 專案結構

```
soy/
├── index.html              # 應用程式主頁面
├── data/                   # 資料檔案目錄
│   ├── markets.json       # 市場客戶資料（您的資料）
│   ├── pricing.json       # 售價資料（您的資料）
│   ├── products.json      # 商品成本資料（您的資料）
│   ├── markets.example.json   # 市場資料範例
│   ├── pricing.example.json   # 售價資料範例
│   └── products.example.json  # 品項資料範例
├── js/                    # JavaScript 程式碼
│   ├── data-manager.js       # 資料存取
│   ├── ui-controller.js      # 使用者介面
│   ├── report-generator.js   # 報表生成
│   └── constants.js          # 常數定義
├── css/                   # 樣式檔案
│   └── style.css            # 主要樣式
├── reports/               # 報表輸出目錄
├── docs/                  # 文件目錄
├── PROJECT.md             # 專案需求文件
├── CLAUDE.md              # 開發指南
└── README.md              # 本文件
```

## 資料格式說明

### markets.json - 市場客戶資料

```json
{
  "markets": [
    {
      "marketId": "M001",
      "marketName": "台北市場",
      "customers": [
        {
          "customerId": "C001",
          "customerName": "客戶名稱",
          "contact": "聯絡人",
          "phone": "02-1234-5678",
          "address": "台北市信義區範例路1號"
        }
      ]
    }
  ]
}
```

### pricing.json - 客戶品項售價

```json
{
  "pricing": [
    {
      "customerId": "C001",
      "productId": "P001",
      "sellingPrice": 100,
      "currency": "TWD",
      "effectiveDate": "2026-02-15"
    }
  ]
}
```

### products.json - 品項進貨成本

```json
{
  "products": [
    {
      "productId": "P001",
      "productName": "品項A",
      "purchaseCost": 80,
      "currency": "TWD",
      "supplier": "供應商名稱",
      "unit": "個"
    }
  ]
}
```

完整的資料格式定義請參考 [CLAUDE.md](CLAUDE.md)

## 使用說明

### 管理客戶資料

1. 點選「客戶管理」
2. 選擇市場
3. 新增或編輯客戶資訊
4. 儲存變更

### 設定售價

1. 點選「售價管理」
2. 選擇客戶和品項
3. 輸入售價
4. 儲存變更

### 生成報表

1. 點選「報表」
2. 選擇報表類型（出貨單 / 總數報表）
3. 選擇市場
4. 生成報表
5. 列印或下載

## 資料備份

**重要**: 請定期備份您的資料檔案！

```bash
# 建立備份目錄
mkdir -p backups

# 備份資料（附上日期）
cp -r data/ backups/data-$(date +%Y%m%d)/

# 或使用 tar 壓縮備份
tar -czf backups/data-backup-$(date +%Y%m%d).tar.gz data/
```

### 備份建議
- 每日備份一次資料檔案
- 保留最近 7 天的備份
- 將重要備份同步到雲端硬碟（Google Drive, Dropbox 等）

## 常見問題

### Q: 資料會儲存在哪裡？
A: 所有資料以 JSON 檔案格式儲存在 `data/` 目錄中。這些是純文字檔案，您可以用任何文字編輯器開啟查看。

### Q: 可以在多台電腦使用嗎？
A: 可以！只需將整個專案資料夾複製到其他電腦即可。建議使用雲端硬碟（Google Drive, OneDrive）或 USB 隨身碟同步資料。

### Q: 如何匯入現有的客戶資料？
A: 將您的資料整理成對應的 JSON 格式（參考 `*.example.json` 範例檔案），然後放入 `data/` 目錄。如果您有 Excel 資料，可以使用線上工具將 Excel 轉換為 JSON。

### Q: 支援多使用者同時編輯嗎？
A: 目前不支援。本系統設計為單使用者使用。如需多人協作，建議使用版本控制系統（如 Git）或雲端同步服務。

### Q: 為什麼無法開啟 HTML 檔案？
A: 您不能直接雙擊 `index.html` 開啟（file:// 協議），必須透過 HTTP 伺服器執行。請參考「快速開始」章節啟動本地伺服器。

### Q: 資料會上傳到網路嗎？
A: 不會。所有資料都儲存在您的電腦本地，完全離線運作，不會上傳到任何伺服器。

### Q: 如何匯出報表為 PDF？
A: 在報表頁面使用瀏覽器的列印功能（Ctrl+P 或 Cmd+P），然後選擇「另存為 PDF」。

## 疑難排解

### 無法載入資料
1. 檢查資料檔案是否存在於 `data/` 目錄
2. 使用 `python -m json.tool < data/markets.json` 驗證 JSON 格式是否正確
3. 檢查瀏覽器控制台（F12）的錯誤訊息

### 繁體中文顯示亂碼
1. 確保所有 JSON 檔案使用 UTF-8 編碼儲存
2. 在 HTML 中確認有 `<meta charset="UTF-8">`

### File System Access API 不支援
- 使用 Chrome 86+ 或 Edge 86+ 瀏覽器
- 或改用傳統的檔案上傳/下載方式

## 開發文件

- **[CLAUDE.md](CLAUDE.md)**: Claude Code 開發指南（詳細的技術文件和編碼規範）
- **[PROJECT.md](PROJECT.md)**: 專案需求文件（繁體中文）

## 授權

[待定義]

## 貢獻

歡迎貢獻！請參考 CLAUDE.md 了解編碼規範和開發流程。

## 聯絡資訊

如有問題或建議，請聯絡：[待填寫]

---

**最後更新**: 2026-02-15
