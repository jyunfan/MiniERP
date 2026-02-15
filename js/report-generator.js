/**
 * 報表生成模組
 */

/**
 * 生成出貨單 HTML
 * @param {string} marketId - 市場識別碼
 * @returns {string} HTML 字串
 */
function generateShippingOrderHTML(marketId) {
  const market = DataStore.marketMap.get(marketId);

  if (!market) {
    return `<p class="error">${UI_TEXTS.ERROR_NO_DATA}</p>`;
  }

  const customers = market.customers;

  if (customers.length === 0) {
    return `<p class="no-data">${REPORT_TEMPLATES.NO_DATA_AVAILABLE}</p>`;
  }

  // 生成報表標題
  let html = `
    <div class="report-header">
      <h2>${UI_TEXTS.SHIPPING_ORDER}</h2>
      <div class="market-info">
        <strong>${UI_TEXTS.MARKET}:</strong> ${market.marketName}
      </div>
      <div class="report-date">
        <strong>${REPORT_TEMPLATES.GENERATED_DATE}:</strong> ${getCurrentDate()}
      </div>
    </div>
  `;

  // 為每個客戶生成表格
  for (const customer of customers) {
    const pricingList = getPricingByCustomer(customer.customerId);

    html += `
      <div class="customer-section">
        <h3>${UI_TEXTS.CUSTOMER_NAME}: ${customer.customerName}</h3>
        <div class="customer-details">
          <p><strong>${UI_TEXTS.CONTACT}:</strong> ${customer.contact || 'N/A'}</p>
          <p><strong>${UI_TEXTS.PHONE}:</strong> ${customer.phone || 'N/A'}</p>
          <p><strong>${UI_TEXTS.ADDRESS}:</strong> ${customer.address || 'N/A'}</p>
          ${customer.notes ? `<p><strong>${UI_TEXTS.NOTES}:</strong> ${customer.notes}</p>` : ''}
        </div>

        <table class="report-table">
          <thead>
            <tr>
              <th>${UI_TEXTS.PRODUCT_NAME}</th>
              <th>${UI_TEXTS.UNIT}</th>
              <th>${UI_TEXTS.SELLING_PRICE}</th>
              <th>${UI_TEXTS.NOTES}</th>
            </tr>
          </thead>
          <tbody>
    `;

    if (pricingList.length === 0) {
      html += `
            <tr>
              <td colspan="4" class="no-data">${REPORT_TEMPLATES.NO_DATA_AVAILABLE}</td>
            </tr>
      `;
    } else {
      for (const item of pricingList) {
        html += `
            <tr>
              <td>${item.productName}</td>
              <td>${item.productUnit}</td>
              <td class="number">${formatCurrency(item.sellingPrice)}</td>
              <td>${item.notes || ''}</td>
            </tr>
        `;
      }
    }

    html += `
          </tbody>
        </table>
      </div>
    `;
  }

  return html;
}

/**
 * 計算市場的總數統計
 * @param {string} marketId - 市場識別碼
 * @returns {Object} 統計資料物件
 */
function calculateMarketSummary(marketId) {
  const market = DataStore.marketMap.get(marketId);

  if (!market) {
    return null;
  }

  const customers = market.customers;

  // 初始化統計資料
  const summary = {
    marketName: market.marketName,
    totalRevenue: 0,
    totalCost: 0,
    totalProfit: 0,
    productBreakdown: new Map(), // productId -> { revenue, cost, profit, count }
  };

  // 遍歷所有客戶
  for (const customer of customers) {
    const pricingList = getPricingByCustomer(customer.customerId);

    for (const item of pricingList) {
      const revenue = item.sellingPrice;
      const cost = item.purchaseCost;
      const profit = revenue - cost;

      // 累加總計
      summary.totalRevenue += revenue;
      summary.totalCost += cost;
      summary.totalProfit += profit;

      // 累加品項明細
      if (!summary.productBreakdown.has(item.productId)) {
        summary.productBreakdown.set(item.productId, {
          productId: item.productId,
          productName: item.productName,
          unit: item.productUnit,
          revenue: 0,
          cost: 0,
          profit: 0,
          count: 0,
        });
      }

      const productSummary = summary.productBreakdown.get(item.productId);
      productSummary.revenue += revenue;
      productSummary.cost += cost;
      productSummary.profit += profit;
      productSummary.count += 1;
    }
  }

  return summary;
}

/**
 * 生成總數報表 HTML
 * @param {string} marketId - 市場識別碼
 * @returns {string} HTML 字串
 */
function generateSummaryReportHTML(marketId) {
  const summary = calculateMarketSummary(marketId);

  if (!summary) {
    return `<p class="error">${UI_TEXTS.ERROR_NO_DATA}</p>`;
  }

  let html = `
    <div class="report-header">
      <h2>${UI_TEXTS.SUMMARY_REPORT}</h2>
      <div class="market-info">
        <strong>${UI_TEXTS.MARKET}:</strong> ${summary.marketName}
      </div>
      <div class="report-date">
        <strong>${REPORT_TEMPLATES.GENERATED_DATE}:</strong> ${getCurrentDate()}
      </div>
    </div>

    <div class="summary-totals">
      <h3>總計統計</h3>
      <table class="summary-table">
        <tbody>
          <tr>
            <th>${UI_TEXTS.TOTAL_REVENUE}</th>
            <td class="number highlight">${formatCurrency(summary.totalRevenue)}</td>
          </tr>
          <tr>
            <th>${UI_TEXTS.TOTAL_COST}</th>
            <td class="number">${formatCurrency(summary.totalCost)}</td>
          </tr>
          <tr class="total-row">
            <th>${UI_TEXTS.TOTAL_PROFIT}</th>
            <td class="number highlight profit">${formatCurrency(summary.totalProfit)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;

  // 品項明細表
  if (summary.productBreakdown.size > 0) {
    html += `
      <div class="product-breakdown">
        <h3>${UI_TEXTS.PRODUCT_BREAKDOWN}</h3>
        <table class="report-table">
          <thead>
            <tr>
              <th>${UI_TEXTS.PRODUCT_NAME}</th>
              <th>${UI_TEXTS.UNIT}</th>
              <th>${UI_TEXTS.TRANSACTION_COUNT}</th>
              <th>${UI_TEXTS.TOTAL_REVENUE}</th>
              <th>${UI_TEXTS.TOTAL_COST}</th>
              <th>${UI_TEXTS.TOTAL_PROFIT}</th>
            </tr>
          </thead>
          <tbody>
    `;

    // 轉換為陣列並排序（按利潤降序）
    const productList = Array.from(summary.productBreakdown.values())
      .sort((a, b) => b.profit - a.profit);

    for (const product of productList) {
      html += `
            <tr>
              <td>${product.productName}</td>
              <td>${product.unit}</td>
              <td class="number">${product.count}</td>
              <td class="number">${formatCurrency(product.revenue)}</td>
              <td class="number">${formatCurrency(product.cost)}</td>
              <td class="number profit">${formatCurrency(product.profit)}</td>
            </tr>
      `;
    }

    html += `
          </tbody>
        </table>
      </div>
    `;
  }

  return html;
}

/**
 * 顯示報表於 Modal
 * @param {string} title - 報表標題
 * @param {string} htmlContent - 報表 HTML 內容
 */
function displayReport(title, htmlContent) {
  const modal = document.getElementById('report-modal');
  const modalTitle = document.getElementById('modal-title');
  const reportContent = document.getElementById('report-content');

  modalTitle.textContent = title;
  reportContent.innerHTML = htmlContent;
  modal.style.display = 'flex';
}

/**
 * 關閉報表 Modal
 */
function closeReport() {
  const modal = document.getElementById('report-modal');
  modal.style.display = 'none';
}

/**
 * 列印報表
 */
function printReport() {
  window.print();
}
