// BankLens Executive Insights Presentation Renderer

const BankLensInsightRenderer = {
  // Exposes: renderBusinessInsights(containerId, insights)
  renderBusinessInsights(containerId, insights) {
    const container = document.getElementById(containerId);
    if (!container || !insights) return;

    let cardsHTML = '';

    // Group 1: High Risk
    if (insights.highRisk) {
      cardsHTML += `<h3 class="mb-4">High Churn Risk Indicators</h3>`;
      cardsHTML += `<div class="grid grid-cols-2 gap-lg mb-6">`;
      insights.highRisk.forEach(item => {
        cardsHTML += this._renderCardHTML(item);
      });
      cardsHTML += `</div>`;
    }

    // Group 2: Behavioral
    if (insights.behavioral) {
      cardsHTML += `<h3 class="mb-4">Customer Behavioural Insights</h3>`;
      cardsHTML += `<div class="grid grid-cols-2 gap-lg mb-6">`;
      insights.behavioral.forEach(item => {
        cardsHTML += this._renderCardHTML(item);
      });
      cardsHTML += `</div>`;
    }

    // Group 3: Regional & Financial
    if (insights.regional || insights.financial) {
      cardsHTML += `<h3 class="mb-4">Regional & Financial Aggregations</h3>`;
      cardsHTML += `<div class="grid grid-cols-2 gap-lg mb-6">`;
      if (insights.regional) {
        insights.regional.forEach(item => {
          cardsHTML += this._renderCardHTML(item);
        });
      }
      if (insights.financial) {
        insights.financial.forEach(item => {
          cardsHTML += this._renderCardHTML(item);
        });
      }
      cardsHTML += `</div>`;
    }

    // Group 4: Recommendations & Opportunities
    if (insights.recommendedActions || insights.opportunities) {
      cardsHTML += `<h3 class="mb-4">Strategic Opportunities & Recommended Actions</h3>`;
      cardsHTML += `<div class="grid grid-cols-2 gap-lg mb-6">`;
      if (insights.recommendedActions) {
        insights.recommendedActions.forEach(item => {
          cardsHTML += `
            <div class="card insight-card ${item.severity} hover-lift">
              <div class="insight-icon ${item.severity}">
                <i data-lucide="shield-alert"></i>
              </div>
              <div class="insight-content">
                <div class="insight-header">
                  <h4 class="insight-title">${item.title}</h4>
                  <span class="badge badge-${item.severity}">Action Item</span>
                </div>
                <p class="insight-desc mb-2">${item.desc}</p>
                <button class="btn btn-secondary btn-sm btn-action-trigger" data-action="${item.action}">${item.action}</button>
              </div>
            </div>
          `;
        });
      }
      if (insights.opportunities) {
        insights.opportunities.forEach(item => {
          cardsHTML += `
            <div class="card insight-card ${item.severity} hover-lift">
              <div class="insight-icon ${item.severity}">
                <i data-lucide="trending-up"></i>
              </div>
              <div class="insight-content">
                <div class="insight-header">
                  <h4 class="insight-title">${item.title}</h4>
                  <span class="badge badge-${item.severity}">Growth Plan</span>
                </div>
                <p class="insight-desc mb-2">${item.desc}</p>
                <button class="btn btn-primary btn-sm btn-action-trigger" data-action="${item.opportunity}">${item.opportunity}</button>
              </div>
            </div>
          `;
        });
      }
      cardsHTML += `</div>`;
    }

    container.innerHTML = cardsHTML;

    // Attach callbacks to actions buttons
    this.setupActionListeners();

    // Trigger Lucide SVG re-render
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  },

  _renderCardHTML(item) {
    const iconMap = { danger: 'alert-triangle', warning: 'alert-circle', success: 'check-circle', info: 'info' };
    const icon = iconMap[item.severity] || 'info';

    return `
      <div class="card insight-card ${item.severity} hover-lift">
        <div class="insight-icon ${item.severity}">
          <i data-lucide="${icon}"></i>
        </div>
        <div class="insight-content">
          <div class="insight-header">
            <h4 class="insight-title">${item.title}</h4>
            <span class="badge badge-${item.severity}">${item.severity === 'danger' ? 'Critical' : item.severity}</span>
          </div>
          <p class="insight-desc">${item.desc}</p>
        </div>
      </div>
    `;
  },

  setupActionListeners() {
    document.querySelectorAll('.btn-action-trigger').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        alert(`Strategic Action Triggered: "${btn.getAttribute('data-action')}"\n(This action will initiate campaigns inside the Salesforce CRM API in later phases.)`);
      });
    });
  }
};

// Export to window
window.BankLensInsightRenderer = BankLensInsightRenderer;
