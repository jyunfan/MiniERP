/**
 * 訂單管理模組
 * 負責訂單輸入、計算和儲存
 */

// 訂單狀態
const OrderState = {
  date: null,
  marketId: null,
  customerId: null,
  customerName: null,
  items: [], // { productId, productName, unit, quantity, sellingPrice, subtotal }
  totalAmount: 0,
};

/**
 * 初始化訂單日期為今天
 */
function initializeOrderDate() {
  const dateInput = document.getElementById('order-date');
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  dateInput.value = today;
  OrderState.date = today;
}

/**
 * 初始化訂單市場選單
 */
function initializeOrderMarketSelect() {
  const marketSelect = document.getElementById('order-market-select');
  const markets = getAllMarkets();

  marketSelect.innerHTML = '<option value="">-- 請選擇市場 --</option>';

  for (const market of markets) {
    const option = document.createElement('option');
    option.value = market.marketId;
    option.textContent = market.marketName;
    marketSelect.appendChild(option);
  }

  log('訂單市場選單初始化完成，共', markets.length, '個市場');
}

/**
 * 處理市場選擇變更
 */
function handleOrderMarketChange() {
  const marketSelect = document.getElementById('order-market-select');
  const customerSelect = document.getElementById('order-customer-select');
  const selectedMarketId = marketSelect.value;

  OrderState.marketId = selectedMarketId;

  if (selectedMarketId) {
    // 載入該市場的客戶
    const customers = getCustomersByMarket(selectedMarketId);

    customerSelect.innerHTML = '<option value="">-- 請選擇客戶 --</option>';

    for (const customer of customers) {
      const option = document.createElement('option');
      option.value = customer.customerId;
      option.textContent = customer.customerName;
      customerSelect.appendChild(option);
    }

    customerSelect.disabled = false;
    log('已載入市場客戶，共', customers.length, '個客戶');
  } else {
    // 清空客戶選單
    customerSelect.innerHTML = '<option value="">-- 請先選擇市場 --</option>';
    customerSelect.disabled = true;

    // 隱藏訂單表格
    hideOrderItemsTable();
  }

  // 重置客戶選擇
  OrderState.customerId = null;
  OrderState.customerName = null;
}

/**
 * 處理客戶選擇變更
 */
async function handleOrderCustomerChange() {
  const customerSelect = document.getElementById('order-customer-select');
  const customerId = customerSelect.value;

  if (customerId) {
    OrderState.customerId = customerId;
    OrderState.customerName = customerSelect.options[customerSelect.selectedIndex].text;

    log('已選擇客戶:', OrderState.customerName, '(', customerId, ')');

    // 生成品項表格（所有品項數量初始為 0）
    generateOrderItemsTable(customerId);
    showOrderItemsTable();

    // 嘗試載入既有訂單 CSV 並填入數量
    await tryLoadExistingOrder();
  } else {
    OrderState.customerId = null;
    OrderState.customerName = null;
    hideOrderItemsTable();
  }
}

/**
 * 生成訂單品項表格（分組佈局：每 20 rows 一組）
 * @param {string} customerId - 客戶識別碼
 */
function generateOrderItemsTable(customerId) {
  const gridContainer = document.getElementById('order-items-grid');
  const pricingList = getPricingByCustomer(customerId);

  if (pricingList.length === 0) {
    gridContainer.innerHTML = `
      <div class="no-data">${REPORT_TEMPLATES.NO_DATA_AVAILABLE}</div>
    `;
    return;
  }

  // 分組：每組最多 20 個品項
  const ITEMS_PER_GROUP = 20;
  const groups = [];
  for (let i = 0; i < pricingList.length; i += ITEMS_PER_GROUP) {
    groups.push(pricingList.slice(i, i + ITEMS_PER_GROUP));
  }

  log('品項總數:', pricingList.length, '，分成', groups.length, '組');

  // 清空容器
  gridContainer.innerHTML = '';

  // 初始化訂單項目
  OrderState.items = [];

  // 為每組生成表格
  for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
    const group = groups[groupIndex];
    const groupDiv = createOrderGroupTable(group, groupIndex);
    gridContainer.appendChild(groupDiv);
  }

  // 綁定數量輸入事件
  bindQuantityInputEvents();

  // 重置總金額
  updateOrderTotal();
}

/**
 * 建立單一品項組的表格
 * @param {Array} items - 品項陣列
 * @param {number} groupIndex - 組索引
 * @returns {HTMLElement} 表格容器
 */
function createOrderGroupTable(items, groupIndex) {
  const groupDiv = document.createElement('div');
  groupDiv.className = 'order-group';

  let html = `
    <table class="order-group-table">
      <thead>
        <tr>
          <th class="product-name-col">${UI_TEXTS.PRODUCT_NAME}</th>
          <th>${UI_TEXTS.UNIT}</th>
          <th class="price-col">${UI_TEXTS.SELLING_PRICE}</th>
          <th>${UI_TEXTS.QUANTITY}</th>
          <th class="subtotal-col">${UI_TEXTS.SUBTOTAL}</th>
        </tr>
      </thead>
      <tbody>
  `;

  for (const pricing of items) {
    const itemId = pricing.productId;

    // 加入訂單狀態
    OrderState.items.push({
      productId: pricing.productId,
      productName: pricing.productName,
      unit: pricing.productUnit,
      sellingPrice: pricing.sellingPrice,
      quantity: 0,
      subtotal: 0,
    });

    html += `
      <tr>
        <td class="product-name-col">${pricing.productName}</td>
        <td>${pricing.productUnit}</td>
        <td class="price-col">${formatCurrency(pricing.sellingPrice)}</td>
        <td>
          <input
            type="number"
            class="quantity-input"
            id="qty-${itemId}"
            data-product-id="${itemId}"
            min="0"
            step="1"
            value="0"
            placeholder="0"
          >
        </td>
        <td class="subtotal-col" id="subtotal-${itemId}">NT$0</td>
      </tr>
    `;
  }

  html += `
      </tbody>
    </table>
  `;

  groupDiv.innerHTML = html;
  return groupDiv;
}

/**
 * 綁定數量輸入事件
 */
function bindQuantityInputEvents() {
  const quantityInputs = document.querySelectorAll('.quantity-input');

  for (const input of quantityInputs) {
    input.addEventListener('input', handleQuantityChange);
  }

  log('已綁定', quantityInputs.length, '個數量輸入框的事件');
}

/**
 * 處理數量變更
 * @param {Event} event - 輸入事件
 */
function handleQuantityChange(event) {
  const input = event.target;
  const productId = input.dataset.productId;
  const quantity = parseInt(input.value) || 0;

  // 更新訂單狀態
  const item = OrderState.items.find((i) => i.productId === productId);
  if (item) {
    item.quantity = quantity;
    item.subtotal = item.sellingPrice * quantity;

    // 更新畫面上的小計
    const subtotalElement = document.getElementById(`subtotal-${productId}`);
    if (subtotalElement) {
      subtotalElement.textContent = formatCurrency(item.subtotal);
    }
  }

  // 更新總金額
  updateOrderTotal();
}

/**
 * 更新訂單總金額
 */
function updateOrderTotal() {
  const total = OrderState.items.reduce((sum, item) => sum + item.subtotal, 0);
  OrderState.totalAmount = total;

  const totalElement = document.getElementById('order-total-amount');
  if (totalElement) {
    totalElement.textContent = formatCurrency(total);
  }
}

/**
 * 顯示訂單品項表格
 */
function showOrderItemsTable() {
  const container = document.getElementById('order-items-container');
  if (container) {
    container.style.display = 'block';
  }
}

/**
 * 隱藏訂單品項表格
 */
function hideOrderItemsTable() {
  const container = document.getElementById('order-items-container');
  if (container) {
    container.style.display = 'none';
  }
}

/**
 * 處理儲存訂單
 */
async function handleSaveOrder() {
  // 驗證必填欄位
  if (!OrderState.date) {
    showError(UI_TEXTS.ERROR_ORDER_NO_DATE);
    return;
  }

  if (!OrderState.customerId) {
    showError(UI_TEXTS.ERROR_ORDER_NO_CUSTOMER);
    return;
  }

  // 收集有數量的項目
  const orderItems = OrderState.items.filter((item) => item.quantity > 0);

  if (orderItems.length === 0) {
    showError(UI_TEXTS.ERROR_ORDER_NO_ITEMS);
    return;
  }

  log('準備儲存訂單，共', orderItems.length, '個品項');

  // 生成 CSV
  const csv = generateOrderCSV(orderItems);

  // 檢查瀏覽器是否支援 File System Access API
  if (!window.showDirectoryPicker) {
    // 降級：使用下載方式
    const filename = `${OrderState.date}-${OrderState.customerId}.csv`;
    downloadCSV(csv, filename);
    showError('您的瀏覽器不支援自動儲存，請手動將檔案移至 data/orders 目錄');
    log('使用降級模式（下載）');
    return;
  }

  // 使用目錄儲存方式
  const result = await saveOrderToDirectory(csv, OrderState.date, OrderState.customerId);

  if (result.success) {
    showSuccess(`訂單已儲存至 data/orders/${result.path}`);
  } else if (!result.cancelled) {
    showError('儲存訂單失敗，請重試');
  }
}

/**
 * 生成訂單 CSV 內容
 * @param {Array} orderItems - 訂單項目陣列
 * @returns {string} CSV 字串
 */
function generateOrderCSV(orderItems) {
  // CSV 標題行
  const headers = ['日期', '客戶ID', '客戶名稱', '品項ID', '品項名稱', '數量', '單價', '小計'];
  let csv = headers.join(',') + '\n';

  // 資料行
  for (const item of orderItems) {
    const row = [
      OrderState.date,
      OrderState.customerId,
      OrderState.customerName,
      item.productId,
      item.productName,
      item.quantity,
      item.sellingPrice,
      item.subtotal,
    ];
    csv += row.join(',') + '\n';
  }

  return csv;
}

/**
 * 從 IndexedDB 取得儲存的目錄 handle
 * @returns {Promise<FileSystemDirectoryHandle|null>}
 */
async function getSavedDirectoryHandle() {
  return new Promise((resolve) => {
    const request = indexedDB.open('OrdersDB', 1);

    request.onerror = () => {
      log('無法開啟 IndexedDB');
      resolve(null);
    };

    request.onsuccess = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains('directories')) {
        resolve(null);
        return;
      }

      const transaction = db.transaction(['directories'], 'readonly');
      const store = transaction.objectStore('directories');
      const getRequest = store.get('ordersDir');

      getRequest.onsuccess = () => {
        resolve(getRequest.result || null);
      };

      getRequest.onerror = () => {
        resolve(null);
      };
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('directories')) {
        db.createObjectStore('directories');
      }
    };
  });
}

/**
 * 儲存目錄 handle 到 IndexedDB
 * @param {FileSystemDirectoryHandle} directoryHandle
 * @returns {Promise<boolean>}
 */
async function saveDirectoryHandle(directoryHandle) {
  return new Promise((resolve) => {
    const request = indexedDB.open('OrdersDB', 1);

    request.onerror = () => {
      log('無法儲存目錄 handle');
      resolve(false);
    };

    request.onsuccess = (event) => {
      const db = event.target.result;
      const transaction = db.transaction(['directories'], 'readwrite');
      const store = transaction.objectStore('directories');

      const putRequest = store.put(directoryHandle, 'ordersDir');

      putRequest.onsuccess = () => {
        log('目錄 handle 已儲存');
        resolve(true);
      };

      putRequest.onerror = () => {
        log('儲存目錄 handle 失敗');
        resolve(false);
      };
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('directories')) {
        db.createObjectStore('directories');
      }
    };
  });
}

/**
 * 儲存訂單到目錄結構（使用 File System Access API）
 * @param {string} csvContent - CSV 內容
 * @param {string} date - 訂單日期（YYYY-MM-DD 格式）
 * @param {string} customerId - 客戶識別碼
 * @returns {Promise<Object>} 儲存結果 { success, path?, cancelled?, error? }
 */
async function saveOrderToDirectory(csvContent, date, customerId) {
  try {
    let ordersDir = null;

    // 1. 嘗試使用記住的目錄
    const savedDir = await getSavedDirectoryHandle();
    if (savedDir) {
      try {
        // 驗證權限
        const permission = await savedDir.queryPermission({ mode: 'readwrite' });
        if (permission === 'granted') {
          ordersDir = savedDir;
          log('使用記住的目錄');
        } else {
          // 嘗試請求權限
          const newPermission = await savedDir.requestPermission({ mode: 'readwrite' });
          if (newPermission === 'granted') {
            ordersDir = savedDir;
            log('權限已重新授予，使用記住的目錄');
          }
        }
      } catch (error) {
        log('記住的目錄無效或權限失效:', error);
        ordersDir = null;
      }
    }

    // 2. 如果沒有記住的目錄或權限失效，讓使用者選擇
    if (!ordersDir) {
      ordersDir = await window.showDirectoryPicker({
        mode: 'readwrite',
        startIn: 'documents',
      });

      // 儲存新選擇的目錄
      await saveDirectoryHandle(ordersDir);
      log('目錄已記住');
    }

    // 3. 解析日期：'2026-02-15' → ['2026', '02', '15']
    const [year, month, day] = date.split('-');

    // 3. 建立或取得年份目錄
    const yearDir = await ordersDir.getDirectoryHandle(year, { create: true });

    // 4. 建立或取得月份目錄
    const monthDir = await yearDir.getDirectoryHandle(month, { create: true });

    // 5. 建立或取得日期目錄
    const dayDir = await monthDir.getDirectoryHandle(day, { create: true });

    // 6. 建立或取得 CSV 檔案
    const filename = `${customerId}.csv`;
    const fileHandle = await dayDir.getFileHandle(filename, { create: true });

    // 7. 寫入 CSV 內容
    const writable = await fileHandle.createWritable();
    const BOM = '\uFEFF'; // UTF-8 BOM
    await writable.write(BOM + csvContent);
    await writable.close();

    const path = `${year}/${month}/${day}/${filename}`;
    log('訂單已儲存至:', path);

    return { success: true, path: path };
  } catch (error) {
    if (error.name === 'AbortError') {
      // 使用者取消選擇
      log('使用者取消儲存訂單');
      return { success: false, cancelled: true };
    }
    console.error('儲存訂單失敗:', error);
    return { success: false, error: error.message };
  }
}

/**
 * 下載 CSV 檔案（降級方案）
 * @param {string} csvContent - CSV 內容
 * @param {string} filename - 檔案名稱
 */
function downloadCSV(csvContent, filename) {
  // 建立 Blob（UTF-8 BOM 用於 Excel 正確顯示中文）
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

  // 建立下載連結
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // 釋放 URL 物件
  URL.revokeObjectURL(url);

  log('CSV 檔案已下載:', filename);
}

// 載入請求計數器，防止快速切換時的競態條件
let loadRequestId = 0;

/**
 * 解析訂單 CSV 內容，擷取品項數量
 * @param {string} csvText - CSV 原始文字
 * @returns {Map<string, number>} productId -> quantity 的對應表
 */
function parseOrderCSV(csvText) {
  const quantityMap = new Map();

  // 移除 BOM 字元（如果存在）
  const cleanText = csvText.replace(/^\uFEFF/, '');

  const lines = cleanText.split('\n');

  // 跳過標題行，從第二行開始
  // CSV 格式：日期,客戶ID,客戶名稱,品項ID,品項名稱,數量,單價,小計
  // 索引：      0     1      2       3      4     5    6    7
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === '') continue;

    const fields = line.split(',');
    if (fields.length < 6) {
      log('CSV 行格式不正確，跳過第', i + 1, '行:', line);
      continue;
    }

    const productId = fields[3].trim();
    const quantity = parseInt(fields[5].trim(), 10);

    if (productId && !isNaN(quantity) && quantity > 0) {
      quantityMap.set(productId, quantity);
    }
  }

  return quantityMap;
}

/**
 * 從目錄載入既有訂單 CSV
 * @param {string} date - 訂單日期（YYYY-MM-DD 格式）
 * @param {string} customerId - 客戶識別碼
 * @returns {Promise<Object>} 載入結果 { found, data?, error? }
 */
async function loadOrderCSV(date, customerId) {
  try {
    const savedDir = await getSavedDirectoryHandle();
    if (!savedDir) {
      log('尚未設定訂單目錄，視為新訂單');
      return { found: false };
    }

    // 驗證讀取權限
    let ordersDir = null;
    try {
      const permission = await savedDir.queryPermission({ mode: 'read' });
      if (permission === 'granted') {
        ordersDir = savedDir;
      } else {
        const newPermission = await savedDir.requestPermission({ mode: 'read' });
        if (newPermission === 'granted') {
          ordersDir = savedDir;
        }
      }
    } catch (error) {
      log('目錄權限驗證失敗:', error);
      return { found: false, error: 'permission' };
    }

    if (!ordersDir) {
      log('無法取得目錄讀取權限');
      return { found: false, error: 'permission' };
    }

    // 導航到 YYYY/MM/DD 目錄
    const [year, month, day] = date.split('-');

    let yearDir, monthDir, dayDir;
    try {
      yearDir = await ordersDir.getDirectoryHandle(year);
      monthDir = await yearDir.getDirectoryHandle(month);
      dayDir = await monthDir.getDirectoryHandle(day);
    } catch (error) {
      log('目錄不存在，視為新訂單:', `${year}/${month}/${day}`);
      return { found: false };
    }

    // 嘗試取得 CSV 檔案
    const filename = `${customerId}.csv`;
    let fileHandle;
    try {
      fileHandle = await dayDir.getFileHandle(filename);
    } catch (error) {
      log('CSV 檔案不存在，視為新訂單:', filename);
      return { found: false };
    }

    // 讀取檔案內容
    const file = await fileHandle.getFile();
    const csvText = await file.text();

    // 解析 CSV
    const quantityMap = parseOrderCSV(csvText);

    log('成功載入既有訂單:', filename, '共', quantityMap.size, '個品項');
    return { found: true, data: quantityMap };
  } catch (error) {
    console.error('載入訂單 CSV 失敗:', error);
    return { found: false, error: error.message };
  }
}

/**
 * 載入指定市場在指定日期的所有客戶訂單
 * @param {string} date - 訂單日期（YYYY-MM-DD 格式）
 * @param {string} marketId - 市場識別碼
 * @returns {Promise<Map<string, Map<string, number>>>} customerId -> (productId -> quantity)
 */
async function loadMarketOrderCSVs(date, marketId) {
  const customers = getCustomersByMarket(marketId);
  const marketOrders = new Map();

  const loadPromises = customers.map(async (customer) => {
    const result = await loadOrderCSV(date, customer.customerId);
    if (result.found && result.data && result.data.size > 0) {
      marketOrders.set(customer.customerId, result.data);
    }
  });

  await Promise.all(loadPromises);

  log('已載入市場訂單，共', marketOrders.size, '個客戶有訂單');
  return marketOrders;
}

/**
 * 將載入的數量套用到訂單品項表格
 * @param {Map<string, number>} quantityMap - productId -> quantity 的對應表
 */
function applyLoadedQuantities(quantityMap) {
  for (const item of OrderState.items) {
    const loadedQty = quantityMap.get(item.productId);

    if (loadedQty !== undefined && loadedQty > 0) {
      item.quantity = loadedQty;
      item.subtotal = item.sellingPrice * loadedQty;

      const inputElement = document.getElementById(`qty-${item.productId}`);
      if (inputElement) {
        inputElement.value = loadedQty;
      }

      const subtotalElement = document.getElementById(`subtotal-${item.productId}`);
      if (subtotalElement) {
        subtotalElement.textContent = formatCurrency(item.subtotal);
      }
    }
  }

  updateOrderTotal();
}

/**
 * 嘗試載入既有訂單（在日期和客戶都已選擇時觸發）
 */
async function tryLoadExistingOrder() {
  if (!OrderState.date || !OrderState.customerId) return;
  if (OrderState.items.length === 0) return;

  const currentRequestId = ++loadRequestId;

  log('嘗試載入既有訂單:', OrderState.date, OrderState.customerId);

  const result = await loadOrderCSV(OrderState.date, OrderState.customerId);

  // 如果在載入期間使用者又觸發了新的載入，放棄本次結果
  if (currentRequestId !== loadRequestId) {
    log('載入結果已過期，放棄套用');
    return;
  }

  if (result.found && result.data) {
    applyLoadedQuantities(result.data);
    showSuccess(UI_TEXTS.ORDER_LOADED_FROM_CSV);
    log('既有訂單已載入並顯示');
  } else if (result.error === 'permission') {
    log('目錄權限不足，以新訂單模式繼續');
  } else {
    log('無既有訂單，以新訂單模式繼續');
  }
}

/**
 * 處理清空表單
 */
function handleClearOrder() {
  if (!confirm(UI_TEXTS.CONFIRM_CLEAR_ORDER)) {
    return;
  }

  // 重置所有輸入
  const quantityInputs = document.querySelectorAll('.quantity-input');
  for (const input of quantityInputs) {
    input.value = 0;
  }

  // 更新狀態和畫面
  for (const item of OrderState.items) {
    item.quantity = 0;
    item.subtotal = 0;

    const subtotalElement = document.getElementById(`subtotal-${item.productId}`);
    if (subtotalElement) {
      subtotalElement.textContent = 'NT$0';
    }
  }

  updateOrderTotal();

  log('訂單表單已清空');
}

/**
 * 處理日期變更
 */
async function handleOrderDateChange() {
  const dateInput = document.getElementById('order-date');
  OrderState.date = dateInput.value;
  log('訂單日期已更新:', OrderState.date);

  // 如果已選擇客戶，重新載入該日期的訂單
  if (OrderState.customerId) {
    generateOrderItemsTable(OrderState.customerId);
    showOrderItemsTable();
    await tryLoadExistingOrder();
  }
}

/**
 * 綁定訂單相關事件
 */
function bindOrderEventListeners() {
  // 日期變更
  const dateInput = document.getElementById('order-date');
  if (dateInput) {
    dateInput.addEventListener('change', handleOrderDateChange);
  }

  // 市場選擇
  const marketSelect = document.getElementById('order-market-select');
  if (marketSelect) {
    marketSelect.addEventListener('change', handleOrderMarketChange);
  }

  // 客戶選擇
  const customerSelect = document.getElementById('order-customer-select');
  if (customerSelect) {
    customerSelect.addEventListener('change', handleOrderCustomerChange);
  }

  // 儲存按鈕
  const btnSave = document.getElementById('btn-save-order');
  if (btnSave) {
    btnSave.addEventListener('click', handleSaveOrder);
  }

  // 清空按鈕
  const btnClear = document.getElementById('btn-clear-order');
  if (btnClear) {
    btnClear.addEventListener('click', handleClearOrder);
  }

  log('訂單事件監聽器綁定完成');
}

/**
 * 初始化訂單模組
 */
function initializeOrderModule() {
  initializeOrderDate();
  initializeOrderMarketSelect();
  bindOrderEventListeners();
  log('訂單模組初始化完成');
}
