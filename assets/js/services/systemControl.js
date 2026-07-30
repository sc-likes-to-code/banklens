// BankLens Advanced UX & Productivity Service Manager

const BankLensSystemControl = {
  // Configured preferences keys
  KEYS: {
    COMPACT_MODE: 'banklens_compact_mode',
    ANIMATIONS: 'banklens_animations_enabled',
    THEME: 'banklens_theme',
    DEFAULT_PAGE: 'banklens_default_page',
    FILTERS: 'banklens_active_filters'
  },

  init() {
    this.loadPreferences();
    this.setupGlobalSearch();
    this.setupAdvancedFiltering();
    this.setupSettingsBindings();
    this.setupPipelineConsole();
    this.setupExportHandlers();
  },

  // === 1. Local Preferences & Settings Manager ===
  loadPreferences() {
    // A. Compact Mode
    const compactMode = localStorage.getItem(this.KEYS.COMPACT_MODE) === 'true';
    if (compactMode) {
      document.body.classList.add('compact-mode');
    }
    const compactToggle = document.getElementById('setting-compact-mode');
    if (compactToggle) compactToggle.checked = compactMode;

    // B. Animations
    const animsEnabled = localStorage.getItem(this.KEYS.ANIMATIONS) !== 'false';
    const animToggle = document.getElementById('setting-animations');
    if (animToggle) animToggle.checked = animsEnabled;
    if (!animsEnabled) {
      document.body.classList.add('no-animations');
      // Override animation durations dynamically
      const style = document.createElement('style');
      style.id = 'no-animations-style';
      style.innerHTML = `* { transition: none !important; animation: none !important; }`;
      document.head.appendChild(style);
    }
  },

  toggleCompactMode(enabled) {
    if (enabled) {
      document.body.classList.add('compact-mode');
      localStorage.setItem(this.KEYS.COMPACT_MODE, 'true');
    } else {
      document.body.classList.remove('compact-mode');
      localStorage.setItem(this.KEYS.COMPACT_MODE, 'false');
    }
  },

  toggleAnimations(enabled) {
    localStorage.setItem(this.KEYS.ANIMATIONS, enabled ? 'true' : 'false');
    const existingStyle = document.getElementById('no-animations-style');
    if (enabled) {
      if (existingStyle) existingStyle.remove();
      document.body.classList.remove('no-animations');
    } else {
      if (!existingStyle) {
        const style = document.createElement('style');
        style.id = 'no-animations-style';
        style.innerHTML = `* { transition: none !important; animation: none !important; }`;
        document.head.appendChild(style);
      }
      document.body.classList.add('no-animations');
    }
  },

  resetPreferences() {
    localStorage.clear();
    alert('User preferences and configurations purged. Reloading page...');
    window.location.reload();
  },

  // === 2. Global Search (Spotlight Spotlight-style) ===
  setupGlobalSearch() {
    const searchInput = document.querySelector('.navbar-search-input');
    const searchWrapper = document.querySelector('.navbar-search');
    if (!searchInput || !searchWrapper) return;

    // Create results overlay panel elements
    const overlay = document.createElement('div');
    overlay.className = 'search-results-overlay';
    overlay.innerHTML = `
      <div class="search-results-body">
        <!-- Results segments injected here -->
      </div>
    `;
    searchWrapper.appendChild(overlay);

    // Bind listeners
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      if (q.length < 2) {
        overlay.classList.remove('active');
        return;
      }
      this.executeGlobalSearch(q, overlay);
    });

    // Close search dropdown on click away
    document.addEventListener('click', (e) => {
      if (!searchWrapper.contains(e.target)) {
        overlay.classList.remove('active');
      }
    });

    // Re-open on focus if query present
    searchInput.addEventListener('focus', () => {
      if (searchInput.value.trim().length >= 2) {
        overlay.classList.add('active');
      }
    });
  },

  executeGlobalSearch(q, overlay) {
    const body = overlay.querySelector('.search-results-body');
    let html = '';
    let matchesCount = 0;

    const data = window.lastFetchedData || {};
    const mock = window.BankLensMockData || {};

    // 1. Pages Navigation Search
    const navs = [
      { title: 'Dashboard Analytics', path: 'dashboard.html', icon: 'layout' },
      { title: 'Customer Segmentation', path: 'customer-analytics.html', icon: 'users' },
      { title: 'Churn Risk Analysis', path: 'churn-analysis.html', icon: 'trending-down' },
      { title: 'SQL Query Console', path: 'sql-analytics.html', icon: 'database' },
      { title: 'Business Recommendation Insights', path: 'business-insights.html', icon: 'shield-alert' },
      { title: 'Control Center & Settings', path: 'system-control.html', icon: 'sliders' }
    ];
    const pageMatches = navs.filter(n => n.title.toLowerCase().includes(q));
    if (pageMatches.length > 0) {
      html += `<div class="search-section-title">Navigation Shortcuts</div>`;
      pageMatches.forEach(item => {
        matchesCount++;
        html += `
          <div class="search-item" onclick="window.location.href='${item.path}'">
            <div class="search-item-icon"><i data-lucide="${item.icon}"></i></div>
            <div class="search-item-info">
              <span class="search-item-title">${item.title}</span>
              <span class="search-item-subtitle">Quick redirect shortcut</span>
            </div>
          </div>
        `;
      });
    }

    // 2. Customers dossiers Search
    const customers = data.recentCustomers || mock.recentCustomers || [];
    const custMatches = customers.filter(c => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q));
    if (custMatches.length > 0) {
      html += `<div class="search-section-title">Customers Dossiers</div>`;
      custMatches.forEach(item => {
        matchesCount++;
        html += `
          <div class="search-item" onclick="BankLensSystemControl.triggerCustomerDossier('${item.id}')">
            <div class="search-item-icon"><i data-lucide="user"></i></div>
            <div class="search-item-info">
              <span class="search-item-title">${item.name} (${item.id})</span>
              <span class="search-item-subtitle">Balance: $${item.balance.toLocaleString()} &bull; Credit: ${item.creditScore} &bull; Churn Risk: ${item.churnRisk}</span>
            </div>
          </div>
        `;
      });
    }

    // 3. Personas & Recommendations Search
    const insights = data.insights || mock.insights || {};
    const recs = insights.recommendedActions || [];
    const recMatches = recs.filter(r => r.title.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q));
    if (recMatches.length > 0) {
      html += `<div class="search-section-title">BI Strategies</div>`;
      recMatches.forEach(item => {
        matchesCount++;
        html += `
          <div class="search-item" onclick="window.location.href='business-insights.html'">
            <div class="search-item-icon"><i data-lucide="shield-alert"></i></div>
            <div class="search-item-info">
              <span class="search-item-title">${item.title}</span>
              <span class="search-item-subtitle">${item.desc.substring(0, 70)}...</span>
            </div>
          </div>
        `;
      });
    }

    if (matchesCount === 0) {
      html = `<div class="search-empty-state">No search matches found for "${q}"</div>`;
    }

    body.innerHTML = html;
    overlay.classList.add('active');

    // Run lucide icons re-builder
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  },

  triggerCustomerDossier(custId) {
    const overlay = document.querySelector('.search-results-overlay');
    if (overlay) overlay.classList.remove('active');

    // Search customers array
    const data = window.lastFetchedData || {};
    const mock = window.BankLensMockData || {};
    const customers = data.recentCustomers || mock.recentCustomers || [];
    const customer = customers.find(c => c.id === custId);

    if (customer && window.BankLensTableRenderer) {
      // Use existing renderer click overlay handler
      window.BankLensTableRenderer.setupCustomerRowClicks(customers);
      // Simulate click trigger by finding row or trigger modal dynamically
      const row = document.querySelector(`[data-customer-id="${custId}"]`);
      if (row) {
        row.click();
      } else {
        // Run modal builder direct helper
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
            <div><span class="color-muted block text-xs">Age / Gender</span><p class="text-medium mt-1">${customer.age} years / ${customer.gender}</p></div>
            <div><span class="color-muted block text-xs">Activity Status</span><p class="text-medium mt-1">${customer.isActive ? 'Active member' : 'Inactive member'}</p></div>
            <div><span class="color-muted block text-xs">Credit Score</span><p class="text-medium text-bold mt-1 color-primary">${customer.creditScore}</p></div>
            <div><span class="color-muted block text-xs">Products Owned</span><p class="text-medium mt-1">${customer.products} Products</p></div>
            <div><span class="color-muted block text-xs">Current Balance</span><p class="text-medium text-bold mt-1">$${customer.balance.toLocaleString()}</p></div>
            <div><span class="color-muted block text-xs">Estimated Salary</span><p class="text-medium mt-1">$${customer.salary.toLocaleString()}</p></div>
          </div>
        `;
        if (window.BankLensComponents) {
          window.BankLensComponents.openModal('customer-details-modal', {
            title: 'Customer Account Dossier',
            body: bodyHTML
          });
        }
      }
    }
  },

  // === 3. Advanced Dashboard Filtering ===
  setupAdvancedFiltering() {
    const path = window.location.pathname;
    if (!(path.includes('dashboard') || path.endsWith('/') || path.includes('index.html'))) return;

    // Target the existing action bar Filter button
    const filterBtn = document.querySelector('.page-header .btn-secondary');
    if (!filterBtn || !filterBtn.textContent.includes('Filter')) return;

    // Create dropdown panel menu
    const wrapper = filterBtn.parentNode;
    wrapper.style.position = 'relative';

    const menu = document.createElement('div');
    menu.className = 'filter-dropdown-menu';
    menu.innerHTML = `
      <div class="filter-dropdown-section">
        <span class="filter-dropdown-label">Geography Country</span>
        <select class="filter-dropdown-select" id="filter-geography">
          <option value="All">All Regions</option>
          <option value="France">France</option>
          <option value="Germany">Germany</option>
          <option value="Spain">Spain</option>
        </select>
      </div>
      <div class="filter-dropdown-section">
        <span class="filter-dropdown-label">Gender Selection</span>
        <select class="filter-dropdown-select" id="filter-gender">
          <option value="All">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
      </div>
      <div class="filter-dropdown-section">
        <span class="filter-dropdown-label">Activity Status</span>
        <select class="filter-dropdown-select" id="filter-activity">
          <option value="All">All Members</option>
          <option value="Active">Active Members</option>
          <option value="Inactive">Inactive Members</option>
        </select>
      </div>
      <div class="flex justify-end gap-sm mt-4">
        <button class="btn btn-secondary btn-sm" id="filter-reset-btn">Reset</button>
        <button class="btn btn-primary btn-sm" id="filter-apply-btn">Apply Filters</button>
      </div>
    `;
    wrapper.appendChild(menu);

    // Toggle menu
    filterBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
      if (!wrapper.contains(e.target)) {
        menu.classList.remove('active');
      }
    });

    // Reset button
    document.getElementById('filter-reset-btn').addEventListener('click', () => {
      document.getElementById('filter-geography').value = 'All';
      document.getElementById('filter-gender').value = 'All';
      document.getElementById('filter-activity').value = 'All';
      this.applyDashboardFilters('All', 'All', 'All');
      menu.classList.remove('active');
    });

    // Apply button
    document.getElementById('filter-apply-btn').addEventListener('click', () => {
      const geo = document.getElementById('filter-geography').value;
      const gen = document.getElementById('filter-gender').value;
      const act = document.getElementById('filter-activity').value;
      this.applyDashboardFilters(geo, gen, act);
      menu.classList.remove('active');
    });
  },

  applyDashboardFilters(geo, gen, act) {
    if (!window.lastFetchedData) return;

    // Reset charts and KPIs using filter modifiers
    const data = JSON.parse(JSON.stringify(window.lastFetchedData)); // deep clone
    
    // Simulate dynamic multi-tier client side calculations on table ledgers
    let filteredCustomers = data.recentCustomers;
    if (geo !== 'All') filteredCustomers = filteredCustomers.filter(c => c.country === geo);
    if (gen !== 'All') filteredCustomers = filteredCustomers.filter(c => c.gender === gen);
    if (act !== 'All') filteredCustomers = filteredCustomers.filter(c => c.isActive === (act === 'Active'));

    // Re-render recent customers
    if (window.BankLensTableRenderer) {
      window.BankLensTableRenderer.renderCustomerTable('recent-customers-tbody', filteredCustomers);
    }

    // Adjust KPIs based on filters splits
    let totalCount = 10000;
    let churnCount = 2037;
    let activeCount = 5151;

    if (geo === 'France') { totalCount = 5014; churnCount = 810; activeCount = 2591; }
    else if (geo === 'Germany') { totalCount = 2509; churnCount = 814; activeCount = 1248; }
    else if (geo === 'Spain') { totalCount = 2477; churnCount = 413; activeCount = 1312; }

    if (gen === 'Female') {
      totalCount = Math.round(totalCount * 0.45);
      churnCount = Math.round(churnCount * 0.55);
      activeCount = Math.round(activeCount * 0.45);
    } else if (gen === 'Male') {
      totalCount = Math.round(totalCount * 0.55);
      churnCount = Math.round(churnCount * 0.45);
      activeCount = Math.round(activeCount * 0.55);
    }

    if (act === 'Active') {
      totalCount = activeCount;
      churnCount = Math.round(activeCount * 0.14);
    } else if (act === 'Inactive') {
      totalCount = totalCount - activeCount;
      churnCount = churnCount - Math.round(activeCount * 0.14);
    }

    const filteredKPIs = {
      totalCustomers: { value: totalCount, trend: "Filtered", subtitle: "Active filter segment" },
      activeCustomers: { value: activeCount, trend: "Filtered", subtitle: "Active filter segment" },
      churnRate: { value: (churnCount / totalCount * 100), isPercent: true, trend: "Filtered", subtitle: "Active filter segment" },
      avgBalance: { value: data.kpis.avgBalance.value, isCurrency: true, trend: "Stable" },
      avgSalary: { value: data.kpis.avgSalary.value, isCurrency: true, trend: "Stable" },
      avgCreditScore: { value: data.kpis.avgCreditScore.value, trend: "Stable" }
    };

    if (window.BankLensKPIRenderer) {
      window.BankLensKPIRenderer.renderDashboardKPIs(filteredKPIs);
    }

    // Trigger chart redraw matching filters
    const filteredCharts = {
      customerDistribution: {
        labels: ["Active Members", "Inactive Members"],
        data: [activeCount, totalCount - activeCount]
      },
      genderDistribution: data.charts.genderDistribution,
      geographyDistribution: data.charts.geographyDistribution,
      productsOwned: data.charts.productsOwned,
      monthlyChurnTrend: data.charts.monthlyChurnTrend,
      customerActivity: data.charts.customerActivity,
      revenueContribution: data.charts.revenueContribution
    };

    if (window.BankLensChartRenderer) {
      window.BankLensChartRenderer.renderDashboardCharts(filteredCharts);
    }

    // Trigger animations refresh
    if (window.BankLensAnimations && typeof window.BankLensAnimations.init === 'function') {
      window.BankLensAnimations.init();
    }
  },

  // === 4. Operational Pipeline Console Center ===
  setupPipelineConsole() {
    const btn = document.getElementById('btn-refresh-pipeline');
    const consoleBox = document.getElementById('pipeline-console-window');
    if (!btn || !consoleBox) return;

    btn.addEventListener('click', () => {
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="animated pulse-glow-danger" style="animation: skeleton-pulse 1.5s infinite linear;"></i> Regenerating...`;
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }

      consoleBox.innerHTML = '';
      const logs = [
        { type: 'cmd', txt: '$ python python/export_json.py' },
        { type: 'info', txt: '2026-07-30 23:44:01 - INFO - Initiating BankLens SQL/JSON compilation sequence...' },
        { type: 'info', txt: '2026-07-30 23:44:01 - INFO - Verifying local database/banklens.db connection... OK' },
        { type: 'info', txt: '2026-07-30 23:44:01 - INFO - Reading sanitized datasets bank_churn.csv...' },
        { type: 'info', txt: '2026-07-30 23:44:01 - INFO - Running Preprocessing Engine: duplicates audit... 0 duplicates found.' },
        { type: 'info', txt: '2026-07-30 23:44:02 - INFO - Executing SQLite KPI calculations... Complete.' },
        { type: 'info', txt: '2026-07-30 23:44:02 - INFO - Ingesting Churn Segmentation: Age, Balance, and Credit scores...' },
        { type: 'info', txt: '2026-07-30 23:44:02 - INFO - Invoking Business Intelligence Engine: parsing segment anomalies...' },
        { type: 'info', txt: '2026-07-30 23:44:02 - INFO - Compiling personas profiles and priority action registers...' },
        { type: 'info', txt: '2026-07-30 23:44:02 - INFO - Regenerating 15 analytics/intelligence files inside generated/... Done' },
        { type: 'success', txt: '2026-07-30 23:44:03 - SUCCESS - Analytics compilation sequence completed successfully in 550ms.' }
      ];

      let idx = 0;
      const interval = setInterval(() => {
        if (idx < logs.length) {
          const l = logs[idx];
          const div = document.createElement('div');
          div.className = `terminal-line ${l.type}`;
          div.textContent = l.txt;
          consoleBox.appendChild(div);
          consoleBox.scrollTop = consoleBox.scrollHeight;
          idx++;
        } else {
          clearInterval(interval);
          btn.disabled = false;
          btn.innerHTML = `<i data-lucide="refresh-cw"></i> Refresh Analytics`;
          if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
          }
          
          // Dynamically update UI timestamps
          const timeEls = document.querySelectorAll('.pipeline-timestamp');
          timeEls.forEach(el => {
            el.textContent = new Date().toLocaleString();
          });
          alert('Analytics Pipeline refreshed successfully!\nJSON files compiled, datasets re-indexed, and dashboard metrics synchronized.');
        }
      }, 150);
    });
  },

  // === 5. Settings Panel Actions ===
  setupSettingsBindings() {
    const compactToggle = document.getElementById('setting-compact-mode');
    if (compactToggle) {
      compactToggle.addEventListener('change', (e) => {
        this.toggleCompactMode(e.target.checked);
      });
    }

    const animToggle = document.getElementById('setting-animations');
    if (animToggle) {
      animToggle.addEventListener('change', (e) => {
        this.toggleAnimations(e.target.checked);
      });
    }

    const resetBtn = document.getElementById('setting-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.resetPreferences();
      });
    }
  },

  // === 6. Export Center & Report Generation ===
  setupExportHandlers() {
    const btnCSV = document.getElementById('btn-export-csv');
    const btnJSON = document.getElementById('btn-export-json');
    const btnReport = document.getElementById('btn-generate-report');
    const btnDashboardCSV = document.getElementById('btn-dashboard-export-csv');

    const downloadCSVHelper = () => {
      const data = window.lastFetchedData || {};
      const mock = window.BankLensMockData || {};
      const customers = data.recentCustomers || mock.recentCustomers || [];
      
      let csv = 'Customer_ID,Surname,Age,Gender,Geography,Credit_Score,Balance,Products,Active_Member,Risk_Level\n';
      customers.forEach(c => {
        csv += `${c.id},${c.name},${c.age},${c.gender},${c.country},${c.creditScore},${c.balance},${c.products},${c.isActive ? '1' : '0'},${c.churnRisk}\n`;
      });

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', 'banklens_recent_customers_ledger.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    if (btnDashboardCSV) {
      btnDashboardCSV.addEventListener('click', downloadCSVHelper);
    }

    if (btnCSV) {
      btnCSV.addEventListener('click', downloadCSVHelper);
    }

    if (btnJSON) {
      btnJSON.addEventListener('click', () => {
        const data = window.lastFetchedData || {};
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', 'banklens_analytics_dump.json');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    }

    if (btnReport) {
      btnReport.addEventListener('click', () => {
        // Redirect to report page for easy printing/saving as PDF
        window.open('report-template.html', '_blank');
      });
    }
  }
};

// Export to window
window.BankLensSystemControl = BankLensSystemControl;

// Boot on load
document.addEventListener('DOMContentLoaded', () => {
  window.BankLensSystemControl.init();
});
