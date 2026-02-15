/**
 * 資料管理模組
 * 負責載入、驗證和管理所有資料
 */

// 全域資料儲存
const DataStore = {
  markets: null,        // 原始市場資料陣列
  pricing: null,        // 原始售價資料陣列
  products: null,       // 原始品項資料陣列

  // 索引 Maps（快速查詢）
  marketMap: new Map(),      // marketId -> market object
  customerMap: new Map(),    // customerId -> customer object
  productMap: new Map(),     // productId -> product object
  pricingMap: new Map(),     // 'customerId-productId' -> pricing object

  // 資料載入狀態
  isLoaded: false,
};

/**
 * 從指定路徑載入 JSON 資料
 * @param {string} path - 檔案路徑
 * @returns {Promise<Object|null>} 解析後的資料，失敗時返回 null
 */
async function loadJSONFile(path) {
  try {
    const response = await fetch(path);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${path}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`載入檔案失敗: ${path}`, error);
    return null;
  }
}

/**
 * 驗證市場資料格式
 * @param {Object} data - 市場資料
 * @returns {boolean} 是否有效
 */
function validateMarketsData(data) {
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
    for (const customer of market.customers) {
      if (!customer.customerId || !customer.customerName) {
        return false;
      }
    }
  }

  return true;
}

/**
 * 驗證售價資料格式
 * @param {Object} data - 售價資料
 * @returns {boolean} 是否有效
 */
function validatePricingData(data) {
  if (!data || !Array.isArray(data.pricing)) {
    return false;
  }

  for (const price of data.pricing) {
    if (!price.customerId || !price.productId) {
      return false;
    }
    if (typeof price.sellingPrice !== 'number') {
      return false;
    }
  }

  return true;
}

/**
 * 驗證品項資料格式
 * @param {Object} data - 品項資料
 * @returns {boolean} 是否有效
 */
function validateProductsData(data) {
  if (!data || !Array.isArray(data.products)) {
    return false;
  }

  for (const product of data.products) {
    if (!product.productId || !product.productName) {
      return false;
    }
    if (typeof product.purchaseCost !== 'number') {
      return false;
    }
  }

  return true;
}

/**
 * 建立索引 Maps 以加速查詢
 */
function buildIndices() {
  // 清空現有索引
  DataStore.marketMap.clear();
  DataStore.customerMap.clear();
  DataStore.productMap.clear();
  DataStore.pricingMap.clear();

  // 建立市場和客戶索引
  if (DataStore.markets) {
    for (const market of DataStore.markets.markets) {
      DataStore.marketMap.set(market.marketId, market);

      for (const customer of market.customers) {
        DataStore.customerMap.set(customer.customerId, {
          ...customer,
          marketId: market.marketId,
          marketName: market.marketName,
        });
      }
    }
  }

  // 建立品項索引
  if (DataStore.products) {
    for (const product of DataStore.products.products) {
      DataStore.productMap.set(product.productId, product);
    }
  }

  // 建立售價索引 (複合鍵: customerId-productId)
  if (DataStore.pricing) {
    for (const price of DataStore.pricing.pricing) {
      const key = `${price.customerId}-${price.productId}`;
      DataStore.pricingMap.set(key, price);
    }
  }

  log('索引建立完成', {
    markets: DataStore.marketMap.size,
    customers: DataStore.customerMap.size,
    products: DataStore.productMap.size,
    pricing: DataStore.pricingMap.size,
  });
}

/**
 * 初始化並載入所有資料
 * @returns {Promise<boolean>} 是否載入成功
 */
async function initializeData() {
  showLoading();

  try {
    // 並行載入所有資料檔案
    const [marketsData, pricingData, productsData] = await Promise.all([
      loadJSONFile(CONFIG.DATA_PATHS.MARKETS),
      loadJSONFile(CONFIG.DATA_PATHS.PRICING),
      loadJSONFile(CONFIG.DATA_PATHS.PRODUCTS),
    ]);

    // 驗證資料
    if (!validateMarketsData(marketsData)) {
      throw new Error('市場資料格式錯誤');
    }
    if (!validatePricingData(pricingData)) {
      throw new Error('售價資料格式錯誤');
    }
    if (!validateProductsData(productsData)) {
      throw new Error('品項資料格式錯誤');
    }

    // 儲存資料
    DataStore.markets = marketsData;
    DataStore.pricing = pricingData;
    DataStore.products = productsData;

    // 建立索引
    buildIndices();

    DataStore.isLoaded = true;
    log('資料載入成功');

    return true;
  } catch (error) {
    console.error('資料載入失敗:', error);
    showError(`${UI_TEXTS.LOAD_ERROR}: ${error.message}`);
    return false;
  } finally {
    hideLoading();
  }
}

/**
 * 取得指定市場的所有客戶
 * @param {string} marketId - 市場識別碼
 * @returns {Array} 客戶陣列
 */
function getCustomersByMarket(marketId) {
  const market = DataStore.marketMap.get(marketId);
  return market ? market.customers : [];
}

/**
 * 取得客戶的售價資訊
 * @param {string} customerId - 客戶識別碼
 * @param {string} productId - 品項識別碼
 * @returns {Object|null} 售價物件
 */
function getPricing(customerId, productId) {
  const key = `${customerId}-${productId}`;
  return DataStore.pricingMap.get(key) || null;
}

/**
 * 取得客戶的所有售價項目
 * @param {string} customerId - 客戶識別碼
 * @returns {Array} 售價項目陣列
 */
function getPricingByCustomer(customerId) {
  const pricingList = [];

  for (const [key, pricing] of DataStore.pricingMap) {
    if (pricing.customerId === customerId) {
      const product = DataStore.productMap.get(pricing.productId);
      pricingList.push({
        ...pricing,
        productName: product ? product.productName : 'Unknown',
        productUnit: product ? product.unit : '',
        purchaseCost: product ? product.purchaseCost : 0,
      });
    }
  }

  return pricingList;
}

/**
 * 取得所有市場列表
 * @returns {Array} 市場陣列
 */
function getAllMarkets() {
  return DataStore.markets ? DataStore.markets.markets : [];
}
