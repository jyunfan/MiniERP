/**
 * UI 控制器模組
 * 處理使用者互動和 UI 更新
 */

/**
 * 初始化市場選單
 */
function initializeMarketSelect() {
  const marketSelect = document.getElementById('market-select');
  const markets = getAllMarkets();

  // 清空現有選項（保留預設選項）
  marketSelect.innerHTML = '<option value="">-- 請選擇市場 --</option>';

  // 加入市場選項
  for (const market of markets) {
    const option = document.createElement('option');
    option.value = market.marketId;
    option.textContent = market.marketName;
    marketSelect.appendChild(option);
  }

  log('市場選單初始化完成', markets.length);
}

/**
 * 處理市場選擇變更
 */
function handleMarketChange() {
  const marketSelect = document.getElementById('market-select');
  const selectedMarketId = marketSelect.value;

  const btnShippingOrder = document.getElementById('btn-shipping-order');
  const btnSummaryReport = document.getElementById('btn-summary-report');

  // 啟用/停用按鈕
  if (selectedMarketId) {
    btnShippingOrder.disabled = false;
    btnSummaryReport.disabled = false;
  } else {
    btnShippingOrder.disabled = true;
    btnSummaryReport.disabled = true;
  }
}

/**
 * 處理生成出貨單
 */
function handleGenerateShippingOrder() {
  const marketSelect = document.getElementById('market-select');
  const marketId = marketSelect.value;

  if (!marketId) {
    showError(UI_TEXTS.ERROR_NO_MARKET);
    return;
  }

  hideError();

  const market = DataStore.marketMap.get(marketId);
  const title = `${UI_TEXTS.SHIPPING_ORDER} - ${market.marketName}`;
  const htmlContent = generateShippingOrderHTML(marketId);

  displayReport(title, htmlContent);
}

/**
 * 處理生成總數報表
 */
function handleGenerateSummaryReport() {
  const marketSelect = document.getElementById('market-select');
  const marketId = marketSelect.value;

  if (!marketId) {
    showError(UI_TEXTS.ERROR_NO_MARKET);
    return;
  }

  hideError();

  const market = DataStore.marketMap.get(marketId);
  const title = `${UI_TEXTS.SUMMARY_REPORT} - ${market.marketName}`;
  const htmlContent = generateSummaryReportHTML(marketId);

  displayReport(title, htmlContent);
}

/**
 * 綁定所有事件監聽器
 */
function bindEventListeners() {
  // 市場選擇
  const marketSelect = document.getElementById('market-select');
  marketSelect.addEventListener('change', handleMarketChange);

  // 生成出貨單按鈕
  const btnShippingOrder = document.getElementById('btn-shipping-order');
  btnShippingOrder.addEventListener('click', handleGenerateShippingOrder);

  // 生成總數報表按鈕
  const btnSummaryReport = document.getElementById('btn-summary-report');
  btnSummaryReport.addEventListener('click', handleGenerateSummaryReport);

  // Modal 關閉按鈕
  const btnCloseModal = document.getElementById('btn-close-modal');
  const btnClose = document.getElementById('btn-close');
  btnCloseModal.addEventListener('click', closeReport);
  btnClose.addEventListener('click', closeReport);

  // 列印按鈕
  const btnPrint = document.getElementById('btn-print');
  btnPrint.addEventListener('click', printReport);

  // Modal 背景點擊關閉
  const modal = document.getElementById('report-modal');
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeReport();
    }
  });

  log('事件監聽器綁定完成');
}

/**
 * 應用程式初始化
 */
async function initializeApp() {
  log('應用程式啟動中...');

  // 載入資料
  const success = await initializeData();

  if (!success) {
    showError('無法載入資料，請檢查資料檔案是否存在');
    return;
  }

  // 初始化 UI
  initializeMarketSelect();
  bindEventListeners();

  // 初始化訂單模組
  initializeOrderModule();

  log('應用程式啟動完成');
}

/**
 * 當 DOM 載入完成後啟動應用程式
 */
document.addEventListener('DOMContentLoaded', initializeApp);
