# 客戶資料管理系統 - Claude Code 開發指南

## 專案概述

這是一個使用純 JavaScript 開發的客戶資料管理系統，所有資料儲存在本地檔案系統中。

- **介面語言**: 繁體中文 (Traditional Chinese, zh-TW)
- **技術棧**: 純 JavaScript (Vanilla JS)
- **資料儲存**: 本地 JSON 檔案

## 技術架構

### 核心技術
- **前端**: 純 JavaScript (Vanilla JS，無框架)
- **資料儲存**: 本地檔案系統 (JSON 格式)
- **語言**: 繁體中文

### 架構原則
1. **無後端架構**: 所有邏輯運行於瀏覽器端
2. **檔案式儲存**: 使用 File System Access API 或本地 JSON 檔案
3. **簡潔優先**: 避免過度工程化，專注核心功能
4. **離線優先**: 系統可完全離線運作

## 專案結構

```
/Users/jyunfan/src/soy/
├── index.html              # 主要應用程式入口
├── data/                   # 資料檔案目錄
│   ├── markets.json       # 市場-客戶資料（不提交到 Git）
│   ├── pricing.json       # 客戶-品項-售價資料（不提交到 Git）
│   ├── products.json      # 品項-進貨成本資料（不提交到 Git）
│   ├── markets.example.json   # 市場資料範例（範本）
│   ├── pricing.example.json   # 售價資料範例（範本）
│   └── products.example.json  # 品項資料範例（範本）
├── js/                    # JavaScript 模組
│   ├── data-manager.js    # 資料存取層
│   ├── ui-controller.js   # UI 控制層
│   ├── report-generator.js # 報表生成器
│   ├── constants.js       # 常數定義（UI 文字）
│   └── utils.js           # 工具函數
├── css/                   # 樣式檔案
│   └── style.css          # 主要樣式
├── reports/               # 報表輸出目錄
├── docs/                  # 文件目錄
├── PROJECT.md             # 專案需求文件
├── CLAUDE.md              # Claude Code 開發指南（本檔案）
├── README.md              # 專案說明文件
└── .gitignore             # Git 忽略規則
```

## 資料格式定義

### markets.json - 市場客戶資料表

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
          "address": "台北市信義區範例路1號",
          "notes": ""
        }
      ]
    }
  ]
}
```

**欄位說明：**
- `marketId`: 市場唯一識別碼 (字串)
- `marketName`: 市場名稱 (字串)
- `customers`: 該市場的客戶陣列
  - `customerId`: 客戶唯一識別碼 (字串)
  - `customerName`: 客戶名稱 (字串)
  - `contact`: 聯絡人 (字串)
  - `phone`: 電話 (字串)
  - `address`: 地址 (字串)
  - `notes`: 備註 (字串，可選)

### pricing.json - 客戶品項售價資料表

```json
{
  "pricing": [
    {
      "customerId": "C001",
      "productId": "P001",
      "sellingPrice": 100,
      "currency": "TWD",
      "effectiveDate": "2026-02-15",
      "notes": ""
    }
  ]
}
```

**欄位說明：**
- `customerId`: 客戶識別碼 (字串，對應 markets.json)
- `productId`: 品項識別碼 (字串，對應 products.json)
- `sellingPrice`: 售價 (數字)
- `currency`: 幣別 (字串，預設 "TWD")
- `effectiveDate`: 生效日期 (字串，ISO 8601 格式)
- `notes`: 備註 (字串，可選)

### products.json - 品項進貨成本資料表

```json
{
  "products": [
    {
      "productId": "P001",
      "productName": "品項名稱",
      "purchaseCost": 80,
      "currency": "TWD",
      "supplier": "供應商名稱",
      "unit": "個",
      "description": "商品說明"
    }
  ]
}
```

**欄位說明：**
- `productId`: 品項唯一識別碼 (字串)
- `productName`: 品項名稱 (字串)
- `purchaseCost`: 進貨成本 (數字)
- `currency`: 幣別 (字串，預設 "TWD")
- `supplier`: 供應商 (字串)
- `unit`: 單位 (字串，例如：個、箱、公斤)
- `description`: 商品說明 (字串，可選)

## JavaScript 編碼規範

### 一般原則
1. **ES6+ 語法**: 使用現代 JavaScript 特性 (const/let, arrow functions, async/await)
2. **模組化**: 每個檔案負責單一職責
3. **純函數優先**: 盡可能使用純函數，避免副作用
4. **錯誤處理**: 所有 I/O 操作必須包含錯誤處理

### 命名規範
- **變數/函數**: camelCase (例: `customerData`, `loadMarkets()`)
- **常數**: UPPER_SNAKE_CASE (例: `DEFAULT_CURRENCY`, `MAX_ITEMS`)
- **類別**: PascalCase (例: `DataManager`, `ReportGenerator`)
- **檔案名**: kebab-case (例: `data-manager.js`, `ui-controller.js`)

### 中文字串處理

所有使用者介面文字使用繁體中文，字串常數集中管理於 `js/constants.js`：

```javascript
// js/constants.js
const UI_TEXTS = {
  // 資料管理
  CUSTOMER: '客戶',
  PRODUCT: '品項',
  MARKET: '市場',
  SELLING_PRICE: '售價',
  PURCHASE_COST: '進貨成本',

  // 動作
  ADD: '新增',
  EDIT: '編輯',
  DELETE: '刪除',
  SAVE: '儲存',
  CANCEL: '取消',

  // 報表
  SHIPPING_ORDER: '出貨單',
  SUMMARY_REPORT: '總數報表',

  // 訊息
  SAVE_SUCCESS: '儲存成功',
  LOAD_ERROR: '載入資料失敗',
  DELETE_CONFIRM: '確定要刪除嗎？'
};

const DEFAULT_CURRENCY = 'TWD';
```

### 程式碼註解規範
- 使用繁體中文撰寫註解
- 函數應包含 JSDoc 註解說明參數和返回值
- 複雜邏輯需要註解說明

```javascript
/**
 * 載入市場資料
 * @param {string} filename - 檔案名稱
 * @returns {Promise<Object|null>} 市場資料物件，失敗時返回 null
 */
async function loadMarkets(filename) {
  // 實作...
}
```

## 檔案存取模式

### 讀取資料

```javascript
/**
 * 從 data/ 目錄載入 JSON 資料
 */
async function loadData(filename) {
  try {
    const response = await fetch(`./data/${filename}`);
    if (!response.ok) {
      throw new Error(`無法載入 ${filename}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('載入資料失敗:', error);
    return null;
  }
}

// 使用範例
const marketsData = await loadData('markets.json');
const productsData = await loadData('products.json');
```

### 儲存資料

使用 File System Access API (需使用者互動觸發):

```javascript
/**
 * 儲存資料到本地檔案
 * @param {Object} data - 要儲存的資料物件
 * @param {string} filename - 建議的檔案名稱
 */
async function saveData(data, filename) {
  try {
    // 顯示儲存對話框
    const handle = await window.showSaveFilePicker({
      suggestedName: filename,
      types: [{
        description: 'JSON 檔案',
        accept: { 'application/json': ['.json'] }
      }]
    });

    // 寫入檔案
    const writable = await handle.createWritable();
    await writable.write(JSON.stringify(data, null, 2));
    await writable.close();

    console.log('儲存成功:', filename);
  } catch (error) {
    if (error.name !== 'AbortError') {
      console.error('儲存失敗:', error);
      alert('儲存失敗，請重試');
    }
  }
}
```

### 資料驗證

```javascript
/**
 * 驗證市場資料格式
 */
function validateMarketData(data) {
  if (!data || !Array.isArray(data.markets)) {
    return false;
  }

  for (const market of data.markets) {
    if (!market.marketId || !market.marketName) {
      return false;
    }
    if (!Array.isArray(market.customers)) {
      return false;
    }
  }

  return true;
}
```

## 報表生成規範

### 出貨單報表 (每市場一張)

- **格式**: HTML（可列印）
- **包含內容**: 市場名稱、客戶清單、品項、售價
- **功能**: 列印、匯出 PDF

```javascript
/**
 * 生成指定市場的出貨單
 * @param {string} marketId - 市場識別碼
 * @returns {string} HTML 字串
 */
function generateShippingOrder(marketId) {
  // 1. 載入市場資料
  // 2. 載入該市場所有客戶的售價資料
  // 3. 載入品項資料
  // 4. 生成 HTML 表格
  // 5. 返回可列印的 HTML
}
```

### 總數報表 (每市場一張)

- **統計內容**: 各市場總銷售額、總成本、毛利
- **分組方式**: 按市場、品項
- **視覺化**: 可選圖表顯示（Chart.js 或純 HTML）

```javascript
/**
 * 生成指定市場的總數報表
 * @param {string} marketId - 市場識別碼
 * @returns {Object} 包含總計資料的物件
 */
function generateSummaryReport(marketId) {
  // 1. 計算總售價
  // 2. 計算總成本
  // 3. 計算毛利 (售價 - 成本)
  // 4. 按品項分組統計
  // 5. 返回統計結果
}
```

### 報表生成流程

1. 從資料檔案載入所有相關資料
2. 按市場分組處理
3. 計算價格、成本、利潤
4. 生成 HTML 報表
5. 提供列印/下載功能

## 開發流程

### 新增功能時

1. 閱讀 [PROJECT.md](PROJECT.md) 了解需求
2. 檢查現有程式碼結構
3. 遵循既有模式和命名規範
4. 更新相關文件

### 測試方式

- 使用瀏覽器開發者工具測試
- 準備測試資料檔案於 `data/` 目錄（使用 *.example.json 作為起點）
- 測試檔案 I/O 操作
- 驗證繁體中文顯示正確
- 測試列印功能

### 本地執行

```bash
# 使用 Python 啟動 HTTP 伺服器
python -m http.server 8000

# 或使用 Node.js
npx http-server

# 或使用 PHP
php -S localhost:8000
```

然後在瀏覽器開啟 `http://localhost:8000`

**重要**: 必須使用 HTTP 伺服器，不能直接用 file:// 協議開啟 HTML，因為需要 fetch API 載入 JSON 檔案。

## 重要決策與限制

### 為何選擇純 JavaScript？

- ✅ 簡單部署，無需建置流程
- ✅ 適合小型專案
- ✅ 容易學習和維護
- ✅ 無依賴項，載入快速

### 為何使用本地檔案系統？

- ✅ 無需資料庫設定
- ✅ 資料完全由使用者控制
- ✅ 適合單機使用場景
- ✅ 資料可人工閱讀和編輯（JSON 格式）
- ✅ 容易備份（複製檔案即可）

### 瀏覽器相容性

- **目標瀏覽器**: 現代瀏覽器 (Chrome 86+, Firefox 最新版, Edge 86+)
- **File System Access API**: 需 Chrome 86+ 或 Edge 86+
- **降級方案**:
  - 使用 `<input type="file">` 上傳檔案
  - 使用 `<a download>` 下載檔案
  - 或使用 localStorage 作為臨時儲存

### 資料安全性

- ✅ 資料儲存於使用者本地
- ✅ 無網路傳輸，無隱私疑慮
- ⚠️ 建議使用者定期備份 `data/` 目錄
- ⚠️ 無版本控制（建議使用者自行建立備份機制）

## 常見任務參考

### 新增資料欄位

1. 更新 `data/` 中對應的 JSON schema（修改 example 檔案）
2. 修改 UI 表單欄位（在 `index.html` 或動態生成的表單）
3. 更新 `data-manager.js` 的驗證邏輯
4. 更新報表生成器（如需在報表中顯示）

### 新增報表類型

1. 在 `report-generator.js` 建立新報表函數
2. 定義報表 HTML 模板
3. 實作資料聚合邏輯
4. 在 UI 新增報表入口（按鈕或選單）

### 修改 UI 文字

1. 編輯 `js/constants.js` 的 `UI_TEXTS` 物件
2. 確保使用正確的繁體中文用語
3. 保持一致的術語（例如：統一使用「客戶」而非混用「客戶」和「顧客」）

### 新增市場或客戶

1. 修改 `data/markets.json`
2. 為新客戶分配唯一的 `customerId`
3. 為新市場分配唯一的 `marketId`
4. 在 `pricing.json` 中為新客戶設定品項售價

## 效能考量

### 資料量限制

- 適合中小型資料（建議每個 JSON 檔案 < 1MB）
- 如資料量過大，考慮：
  - 分割檔案（例如：按年份、按市場）
  - 使用 IndexedDB 而非 JSON 檔案
  - 實作分頁載入

### 最佳化建議

- 載入時一次讀取所有資料到記憶體
- 使用 Map 或 Object 建立索引以加速查詢
- 報表生成完成後快取結果
- 避免重複的 DOM 操作

## 除錯技巧

### 常見問題

1. **CORS 錯誤**: 確保使用 HTTP 伺服器，不要用 file:// 協議
2. **JSON 格式錯誤**: 使用 `python -m json.tool < file.json` 驗證格式
3. **編碼問題**: 確保所有檔案使用 UTF-8 編碼
4. **File System Access API 不支援**: 提供降級方案或提示使用者使用 Chrome/Edge

### 除錯工具

```javascript
// 啟用詳細日誌
const DEBUG = true;

function log(...args) {
  if (DEBUG) {
    console.log('[DEBUG]', ...args);
  }
}
```

## 未來擴充方向

- 🔄 資料同步（使用雲端儲存 API）
- 📊 圖表視覺化（整合 Chart.js）
- 🔍 進階搜尋和篩選
- 📱 響應式設計（手機平板支援）
- 💾 IndexedDB 支援（更大資料量）
- 🌐 多語言支援（簡體中文、英文）
- 🔐 資料加密（本地加密敏感資料）
