/**
 * UI 文字常數 - 繁體中文
 */
const UI_TEXTS = {
  // 系統訊息
  LOADING: '載入中...',
  LOADING_DATA: '正在載入資料...',
  LOAD_SUCCESS: '資料載入成功',
  LOAD_ERROR: '載入資料失敗',

  // 資料實體
  MARKET: '市場',
  CUSTOMER: '客戶',
  PRODUCT: '品項',
  SELLING_PRICE: '售價',
  PURCHASE_COST: '進貨成本',
  UNIT: '單位',
  GROSS_PROFIT: '毛利',

  // 報表標題
  SHIPPING_ORDER: '出貨單',
  SUMMARY_REPORT: '總數報表',

  // 表格標題
  CUSTOMER_NAME: '客戶名稱',
  CONTACT: '聯絡人',
  PHONE: '電話',
  ADDRESS: '地址',
  PRODUCT_NAME: '品項名稱',
  NOTES: '備註',

  // 總數報表欄位
  TOTAL_REVENUE: '總銷售額',
  TOTAL_COST: '總成本',
  TOTAL_PROFIT: '總毛利',
  PRODUCT_BREAKDOWN: '品項明細',
  TRANSACTION_COUNT: '交易次數',

  // 動作
  SELECT_MARKET: '請選擇市場',
  GENERATE: '生成',
  PRINT: '列印報表',
  CLOSE: '關閉',

  // 訂單輸入
  ORDER_DATE: '訂單日期',
  ORDER_INPUT: '訂單輸入',
  ORDER_ITEMS: '訂單品項',
  QUANTITY: '數量',
  SUBTOTAL: '小計',
  ORDER_TOTAL: '訂單總金額',
  SAVE_ORDER: '儲存訂單',
  CLEAR_ORDER: '清空表單',

  // 錯誤訊息
  ERROR_NO_MARKET: '請先選擇市場',
  ERROR_NO_DATA: '查無資料',
  ERROR_INVALID_JSON: 'JSON 格式錯誤',
  ERROR_MISSING_FILE: '找不到資料檔案',

  // 訂單錯誤訊息
  ERROR_ORDER_NO_DATE: '請選擇訂單日期',
  ERROR_ORDER_NO_CUSTOMER: '請選擇客戶',
  ERROR_ORDER_NO_ITEMS: '請至少輸入一個品項的數量',

  // 訂單成功訊息
  ORDER_SAVE_SUCCESS: '訂單已成功儲存',
  ORDER_LOADED_FROM_CSV: '已載入既有訂單',

  // 出貨單報表
  ERROR_NO_ORDER_DATE: '請選擇訂單日期',
  NO_ORDERS_FOR_DATE: '此日期無訂單資料',
  CUSTOMER_SUBTOTAL: '客戶小計',
  MARKET_TOTAL: '市場合計',

  // 確認訊息
  CONFIRM_CLEAR_ORDER: '確定要清空所有數量嗎？',
};

/**
 * 系統設定常數
 */
const CONFIG = {
  DEFAULT_CURRENCY: 'TWD',
  CURRENCY_SYMBOL: 'NT$',
  DATE_FORMAT: 'YYYY-MM-DD',

  // 資料檔案路徑
  DATA_PATHS: {
    MARKETS: './data/markets.example.json',
    PRICING: './data/pricing.example.json',
    PRODUCTS: './data/products.example.json',
  },

  // 報表設定
  REPORT_DATE_FORMAT: 'YYYY年MM月DD日',
  DECIMAL_PLACES: 0, // TWD 不使用小數
};

/**
 * 報表模板常數
 */
const REPORT_TEMPLATES = {
  GENERATED_DATE: '報表產生日期',
  NO_DATA_AVAILABLE: '暫無資料',
  TOTAL_ITEMS: '總計',
};
