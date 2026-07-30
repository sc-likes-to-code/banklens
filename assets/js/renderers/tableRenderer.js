// BankLens Data Tables Presentation Renderer

const BankLensTableRenderer = {
  // Exposes: renderCustomerTable(tableBodyId, customers)
  renderCustomerTable(tableBodyId, customers) {
    const tableBody = document.getElementById(tableBodyId);
    if (!tableBody || !customers) return;

    let tableHTML = '';
    customers.forEach(cust => {
      const riskClass = 
        cust.churnRisk === 'Low' ? 'badge-success' :
        cust.churnRisk === 'Medium' ? 'badge-warning' :
        cust.churnRisk === 'High' ? 'badge-danger' : 'badge-danger pulse-glow-danger';

      const statusBadge = cust.isActive 
        ? '<span class="badge badge-success">Active</span>' 
        : '<span class="badge badge-warning">Inactive</span>';

      tableHTML += `
        <tr class="pointer customer-row" data-customer-id="${cust.id}">
          <td class="text-semibold">${cust.id}</td>
          <td>${cust.name}</td>
          <td>${cust.age}</td>
          <td>${cust.gender}</td>
          <td>${cust.country}</td>
          <td class="text-semibold">${cust.creditScore}</td>
          <td>${window.BankLensHelpers ? window.BankLensHelpers.formatCurrency(cust.balance) : '$' + cust.balance.toLocaleString()}</td>
          <td class="text-center">${cust.products}</td>
          <td>${statusBadge}</td>
          <td><span class="badge ${riskClass}">${cust.churnRisk}</span></td>
        </tr>
      `;
    });

    tableBody.innerHTML = tableHTML;
    
    // Attach click events on the rows to open modal dossier details
    this.setupCustomerRowClicks(customers);
  },

  setupCustomerRowClicks(customers) {
    const rows = document.querySelectorAll('.customer-row');
    rows.forEach(row => {
      row.addEventListener('click', () => {
        const custId = row.getAttribute('data-customer-id');
        const customer = customers.find(c => c.id === custId);

        if (customer && window.BankLensComponents) {
          const bodyHTML = `
            <div class="flex align-center gap-md mb-4 pb-4" style="border-bottom: 1px solid var(--border-color)">
              <div class="navbar-avatar" style="width: 48px; height: 48px; font-size: 1.25rem;">
                ${customer.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h3 style="font-size: 1.25rem">${customer.name}</h3>
                <p class="text-xs color-muted">Customer ID: ${customer.id} &bull; ${customer.country}</p>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-md text-sm">
              <div>
                <span class="color-muted block text-xs">Age / Gender</span>
                <p class="text-medium mt-1">${customer.age} years / ${customer.gender}</p>
              </div>
              <div>
                <span class="color-muted block text-xs">Activity Status</span>
                <p class="text-medium mt-1">${customer.isActive ? '<span class="badge badge-success">Active member</span>' : '<span class="badge badge-warning">Inactive member</span>'}</p>
              </div>
              <div>
                <span class="color-muted block text-xs">Credit Score</span>
                <p class="text-medium text-bold mt-1 color-primary">${customer.creditScore} (${customer.creditScore > 700 ? 'Excellent' : customer.creditScore > 600 ? 'Good' : 'Fair'})</p>
              </div>
              <div>
                <span class="color-muted block text-xs">Products Owned</span>
                <p class="text-medium mt-1">${customer.products} Active Products</p>
              </div>
              <div>
                <span class="color-muted block text-xs">Current Balance</span>
                <p class="text-medium text-bold mt-1">${window.BankLensHelpers ? window.BankLensHelpers.formatCurrency(customer.balance) : '$' + customer.balance}</p>
              </div>
              <div>
                <span class="color-muted block text-xs">Estimated Salary</span>
                <p class="text-medium mt-1">${window.BankLensHelpers ? window.BankLensHelpers.formatCurrency(customer.salary) : '$' + customer.salary}</p>
              </div>
            </div>
            <div class="mt-6 p-4 bg-tertiary" style="border-radius: var(--radius-md); background-color: var(--bg-tertiary)">
              <div class="flex align-center justify-between mb-2">
                <span class="text-xs text-bold uppercase color-muted">Churn Risk Classification</span>
                <span class="badge badge-${customer.churnRisk === 'Low' ? 'success' : customer.churnRisk === 'Medium' ? 'warning' : 'danger'}">${customer.churnRisk} Risk</span>
              </div>
              <p class="text-xs color-secondary">
                ${customer.churnRisk === 'Low' ? 'Customer demonstrates regular transactions, stable balances, and steady digital interactions. No immediate marketing campaigns needed.' : 
                  customer.churnRisk === 'Medium' ? 'Medium risk flagged due to high balance drop in the last 30 days. Recommended behavior-based email newsletter triggers.' : 
                  'CRITICAL: Customer exhibits key attrition behaviors - inactive member status, poor credit scores, and zero balance movement. Priority outreach required.'}
              </p>
            </div>
          `;

          window.BankLensComponents.openModal('customer-details-modal', {
            title: `Customer Account Dossier`,
            body: bodyHTML
          });
        }
      });
    });
  },

  // Exposes: renderDemographicsTable(tbodyId, segmentation)
  renderDemographicsTable(tbodyId, segmentation) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody || !segmentation || !segmentation.geography) return;

    const countries = ['France', 'Germany', 'Spain'];
    let html = '';

    countries.forEach(c => {
      const seg = segmentation.geography[c];
      if (seg) {
        const pct = (seg.customer_count / 10000 * 100).toFixed(1);
        html += `
          <tr>
            <td class="text-semibold">${c}</td>
            <td class="text-semibold">${window.BankLensHelpers.formatNumber(seg.customer_count)}</td>
            <td>${pct}%</td>
            <td>${window.BankLensHelpers.formatCurrency(seg.average_balance)}</td>
            <td><span class="badge badge-${seg.churn_percentage > 25 ? 'danger' : 'success'}">${seg.churn_percentage.toFixed(2)}%</span></td>
          </tr>
        `;
      }
    });

    tbody.innerHTML = html;
  },

  // Exposes: renderFinancialTiersTable(tbodyId, segmentation)
  renderFinancialTiersTable(tbodyId, segmentation) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody || !segmentation || !segmentation.credit_score) return;

    const tiers = ['Excellent', 'Good', 'Fair', 'Poor'];
    let html = '';

    tiers.forEach(t => {
      const seg = segmentation.credit_score[t];
      if (seg) {
        html += `
          <tr>
            <td class="text-semibold">${t}</td>
            <td>${window.BankLensHelpers.formatNumber(seg.customer_count)}</td>
            <td class="text-semibold">${seg.average_credit_score.toFixed(1)}</td>
            <td>${window.BankLensHelpers.formatCurrency(seg.average_balance)}</td>
            <td>${window.BankLensHelpers.formatCurrency(seg.average_salary)}</td>
            <td><span class="badge badge-${seg.churn_percentage > 20 ? 'danger' : 'success'}">${seg.churn_percentage.toFixed(2)}%</span></td>
          </tr>
        `;
      }
    });

    tbody.innerHTML = html;
  },

  // Exposes: renderDormancyTable(tbodyId, segmentation)
  renderDormancyTable(tbodyId, segmentation) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody || !segmentation || !segmentation.products_owned) return;

    const prods = ['1', '2', '3', '4'];
    let html = '';

    prods.forEach(p => {
      const seg = segmentation.products_owned[p];
      if (seg) {
        html += `
          <tr>
            <td class="text-semibold">${p} Product${p !== '1' ? 's' : ''}</td>
            <td class="text-semibold">${window.BankLensHelpers.formatNumber(seg.customer_count)}</td>
            <td>${window.BankLensHelpers.formatCurrency(seg.average_balance)}</td>
            <td>${window.BankLensHelpers.formatCurrency(seg.average_salary)}</td>
            <td><span class="badge badge-${seg.churn_percentage > 30 ? 'danger' : 'success'}">${seg.churn_percentage.toFixed(2)}%</span></td>
          </tr>
        `;
      }
    });

    tbody.innerHTML = html;
  },

  // Exposes: renderSQLResultTable(containerId, queryResult)
  renderSQLResultTable(containerId, queryResult) {
    const container = document.getElementById(containerId);
    if (!container || !queryResult) return;

    if (!queryResult.headers || queryResult.headers.length === 0) {
      container.innerHTML = `
        <div class="p-6 text-center text-sm color-muted">
          No records returned. Query executed successfully.
        </div>
      `;
      return;
    }

    // Draw full HTML Table
    let tableHTML = `
      <div class="sql-result-wrapper" style="overflow-x: auto; max-height: 350px;">
        <table class="table sql-console-table">
          <thead>
            <tr>
    `;

    queryResult.headers.forEach(h => {
      tableHTML += `<th>${h}</th>`;
    });

    tableHTML += `
            </tr>
          </thead>
          <tbody>
    `;

    queryResult.rows.forEach(row => {
      tableHTML += `<tr>`;
      row.forEach(val => {
        tableHTML += `<td>${val}</td>`;
      });
      tableHTML += `</tr>`;
    });

    tableHTML += `
          </tbody>
        </table>
      </div>
      <div class="p-2 bg-secondary text-xs color-muted flex justify-between" style="border-top: 1px solid var(--border-color)">
        <span>Query executed successfully.</span>
        <span>Rows returned: ${queryResult.rows.length}</span>
      </div>
    `;

    container.innerHTML = tableHTML;
  }
};

// Export to window
window.BankLensTableRenderer = BankLensTableRenderer;
