/**
 * 工具函數模組
 */

/**
 * 格式化貨幣顯示
 * @param {number} amount - 金額
 * @param {string} currency - 幣別
 * @returns {string} 格式化的貨幣字串
 */
function formatCurrency(amount, currency = CONFIG.DEFAULT_CURRENCY) {
  if (typeof amount !== 'number') {
    return 'N/A';
  }

  const formatted = amount.toLocaleString('zh-TW', {
    minimumFractionDigits: CONFIG.DECIMAL_PLACES,
    maximumFractionDigits: CONFIG.DECIMAL_PLACES,
  });

  return `${CONFIG.CURRENCY_SYMBOL}${formatted}`;
}

/**
 * 格式化日期顯示
 * @param {string} dateString - ISO 日期字串
 * @returns {string} 格式化的日期字串
 */
function formatDate(dateString) {
  if (!dateString) {
    return '';
  }

  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}年${month}月${day}日`;
}

/**
 * 取得當前日期字串
 * @returns {string} 格式化的當前日期
 */
function getCurrentDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}年${month}月${day}日`;
}

/**
 * 顯示錯誤訊息
 * @param {string} message - 錯誤訊息
 */
function showError(message) {
  const errorElement = document.getElementById('error-message');
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';

    // 5 秒後自動隱藏
    setTimeout(() => {
      errorElement.style.display = 'none';
    }, 5000);
  }

  console.error('[ERROR]', message);
}

/**
 * 隱藏錯誤訊息
 */
function hideError() {
  const errorElement = document.getElementById('error-message');
  if (errorElement) {
    errorElement.style.display = 'none';
  }
}

/**
 * 顯示載入指示器
 */
function showLoading() {
  const loadingElement = document.getElementById('loading');
  if (loadingElement) {
    loadingElement.style.display = 'block';
  }
}

/**
 * 隱藏載入指示器
 */
function hideLoading() {
  const loadingElement = document.getElementById('loading');
  if (loadingElement) {
    loadingElement.style.display = 'none';
  }
}

/**
 * 除錯日誌
 * @param {...any} args - 要記錄的內容
 */
function log(...args) {
  console.log('[DEBUG]', ...args);
}

/**
 * 顯示成功訊息
 * @param {string} message - 成功訊息
 */
function showSuccess(message) {
  const successElement = document.getElementById('success-message');
  if (successElement) {
    successElement.textContent = message;
    successElement.style.display = 'block';

    // 3 秒後自動隱藏
    setTimeout(() => {
      successElement.style.display = 'none';
    }, 3000);
  }

  console.log('[SUCCESS]', message);
}
