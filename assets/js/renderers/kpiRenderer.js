// BankLens KPI Cards Presentation Renderer

const BankLensKPIRenderer = {
  // Exposes: renderDashboardKPIs(data)
  renderDashboardKPIs(kpis) {
    if (!kpis) return;

    // Maps config keys to DOM container targets
    const mapping = {
      totalCustomers: { label: 'Total Customers', icon: 'users', color: 'primary' },
      activeCustomers: { label: 'Active Customers', icon: 'user-check', color: 'success' },
      churnRate: { label: 'Churn Rate', icon: 'user-minus', color: 'danger' },
      avgBalance: { label: 'Average Balance', icon: 'wallet', color: 'info' },
      avgSalary: { label: 'Average Salary', icon: 'briefcase', color: 'primary' },
      avgCreditScore: { label: 'Average Credit Score', icon: 'credit-card', color: 'warning' }
    };

    const cards = document.querySelectorAll('.metric-card');
    
    cards.forEach(card => {
      const labelEl = card.querySelector('.metric-label');
      if (!labelEl) return;

      const labelText = labelEl.textContent.trim();
      const matchKey = Object.keys(mapping).find(key => mapping[key].label === labelText);

      if (matchKey && kpis[matchKey]) {
        const item = kpis[matchKey];
        const valEl = card.querySelector('.counter-val');
        
        if (valEl) {
          // Update data-target attributes for anim.js to read
          valEl.setAttribute('data-target', item.value);
          if (item.isPercent) valEl.setAttribute('data-percent', 'true');
          if (item.isCurrency) valEl.setAttribute('data-currency', 'true');
          valEl.textContent = '0'; // reset for re-animation trigger
        }

        // Update footer trend indicators if present
        const trendEl = card.querySelector('.metric-trend');
        const footerLabel = card.querySelector('.metric-footer span:last-child');
        
        if (trendEl && item.trend) {
          const isUp = item.isUp;
          trendEl.className = `metric-trend ${isUp ? 'up' : 'down'}`;
          
          const iconEl = trendEl.querySelector('i');
          if (iconEl) {
            iconEl.setAttribute('data-lucide', isUp ? 'arrow-up-right' : 'arrow-down-right');
          }
          
          const textEl = trendEl.querySelector('span') || trendEl;
          textEl.textContent = item.trend;
        }

        if (footerLabel && item.subtitle) {
          footerLabel.textContent = item.subtitle;
        }
      }
    });

    // Re-render Lucide icons inside KPI footers
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  },

  // Exposes: renderGenericKPIs(kpis)
  // Handles secondary metrics pages like Customer Analytics page
  renderGenericKPIs(kpis) {
    if (!kpis) return;

    const cards = document.querySelectorAll('.metric-card');
    cards.forEach(card => {
      const labelEl = card.querySelector('.metric-label');
      if (!labelEl) return;

      const labelText = labelEl.textContent.trim();
      let value = null;
      let targetSuffix = '';

      if (labelText === 'Average Customer Age') {
        value = kpis.average_age || 40.2;
        targetSuffix = ' yrs';
      } else if (labelText === 'Average Account Balance') {
        value = kpis.average_balance || 76485.89;
      } else if (labelText === 'Active Member Ratio') {
        value = kpis.active_members_percent || 51.51;
        targetSuffix = '%';
      } else if (labelText === 'Average Credit Score') {
        value = kpis.average_credit_score || 650.5;
      }

      if (value !== null) {
        const valEl = card.querySelector('.counter-val') || card.querySelector('.metric-value');
        if (valEl) {
          if (valEl.classList.contains('counter-val')) {
            valEl.setAttribute('data-target', value);
            if (labelText === 'Average Account Balance') valEl.setAttribute('data-currency', 'true');
            if (labelText === 'Active Member Ratio') valEl.setAttribute('data-percent', 'true');
            valEl.textContent = '0';
          } else {
            if (labelText === 'Average Account Balance') {
              valEl.textContent = window.BankLensHelpers.formatCurrency(value);
            } else {
              valEl.textContent = value.toLocaleString() + targetSuffix;
            }
          }
        }
      }
    });
  }
};

// Export to window
window.BankLensKPIRenderer = BankLensKPIRenderer;
