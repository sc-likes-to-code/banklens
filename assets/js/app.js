// BankLens Main Orchestrator

// Global cache to hold the last fetched page data for chart rebuilds during theme toggles
window.lastFetchedData = null;

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Boot Navigation, Layout themes and Date features
  if (window.BankLensNavigation && typeof window.BankLensNavigation.init === 'function') {
    window.BankLensNavigation.init();
  }

  // 2. Fetch data via Services and trigger presentation Renderers
  await populateDynamicContent();

  // 3. Initialize Interactive elements (Dropdowns, SQL Explorer, Modals)
  if (window.BankLensComponents && typeof window.BankLensComponents.init === 'function') {
    window.BankLensComponents.init();
  }

  // 4. Initialize Animations (pulse, counters, and trigger Charts rebuild)
  if (window.BankLensAnimations && typeof window.BankLensAnimations.init === 'function') {
    window.BankLensAnimations.init();
  }

  // 5. Render SVG Icons via CDN
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
});

// Asynchronously loads data from Services and invokes Renderer modules
async function populateDynamicContent() {
  const path = window.location.pathname;

  // Setup the backward-compatible charts bridge for animations.js / navigation.js
  setupChartsBridge();

  try {
    // 1. Dashboard page rendering
    if (path.includes('dashboard') || path.endsWith('/') || path.includes('index.html')) {
      if (window.BankLensDataService) {
        const data = await window.BankLensDataService.getDashboardData();
        window.lastFetchedData = data;

        // Render KPIs (Total, Active, etc.)
        if (window.BankLensKPIRenderer) {
          window.BankLensKPIRenderer.renderDashboardKPIs(data.kpis);
        }

        // Render Ledger Tables
        if (window.BankLensTableRenderer) {
          window.BankLensTableRenderer.renderCustomerTable('recent-customers-tbody', data.recentCustomers);
        }

        // Render Timeline Feed logs
        renderTimelineLogs(data.timelineEvents);
        
        // Render Footer metadata
        renderFooterMetadata(data.metadata);
      }
    }
    
    // 2. Customer Analytics rendering
    else if (path.includes('customer-analytics')) {
      if (window.BankLensDataService) {
        const data = await window.BankLensDataService.getCustomerAnalytics();
        window.lastFetchedData = data;

        // Populate generic KPIs using real calculated columns in analytics summary
        if (window.BankLensKPIRenderer && data.analytics) {
          const statsObj = {
            average_age: data.analytics.numerical_summary.age.mean,
            average_balance: data.analytics.numerical_summary.balance.mean,
            average_credit_score: data.analytics.numerical_summary.credit_score.mean,
            active_members_percent: data.analytics.numerical_summary.is_active_member.mean * 100
          };
          window.BankLensKPIRenderer.renderGenericKPIs(statsObj);
        }

        // Render Segments tables
        if (window.BankLensTableRenderer && data.segmentation) {
          window.BankLensTableRenderer.renderDemographicsTable('regional-density-tbody', data.segmentation);
          window.BankLensTableRenderer.renderFinancialTiersTable('financial-tiers-tbody', data.segmentation);
          window.BankLensTableRenderer.renderDormancyTable('dormancy-ratios-tbody', data.segmentation);
        }

        // Render Outlier details inside summary panels dynamically
        if (data.analytics && data.segmentation) {
          updateCustomerAnalyticsTextObservations(data.analytics, data.segmentation, data.executiveSummary);
        }

        // Render Footer metadata
        renderFooterMetadata(data.metadata);
      }
    }
    
    // 3. Churn Analysis rendering
    else if (path.includes('churn-analysis')) {
      if (window.BankLensDataService) {
        const data = await window.BankLensDataService.getChurnAnalysis();
        window.lastFetchedData = data;

        // Render Churn observations texts dynamically
        if (data.segmentation) {
          updateChurnAnalyticsTextObservations(data.segmentation);
        }

        // Render Footer metadata
        const metadata = await window.BankLensDataService.getMetadata();
        renderFooterMetadata(metadata);
      }
    }
    
    // 4. SQL Analytics rendering
    else if (path.includes('sql-analytics')) {
      if (window.BankLensDataService) {
        const data = await window.BankLensDataService.getSQLAnalytics();
        window.lastFetchedData = data;

        // Bind queries results directly to components query list
        window.BankLensSQLQueries = data.queries;

        // Render Footer metadata
        const metadata = await window.BankLensDataService.getMetadata();
        renderFooterMetadata(metadata);
      }
    }
    
    // 5. Executive Business Insights rendering
    else if (path.includes('business-insights')) {
      if (window.BankLensDataService && window.BankLensInsightRenderer) {
        const data = await window.BankLensDataService.getBusinessInsights();
        window.lastFetchedData = data;
        window.BankLensInsightRenderer.renderBusinessInsights('insights-report-cards', data.insights);

        // Render Footer metadata
        const metadata = await window.BankLensDataService.getMetadata();
        renderFooterMetadata(metadata);
      }
    }

    // 6. About Page rendering
    else if (path.includes('about.html')) {
      if (window.BankLensDataService) {
        const metadata = await window.BankLensDataService.getMetadata();
        renderFooterMetadata(metadata);
        
        // Update About page descriptions dynamically
        const versionEl = document.querySelector('.about-hero-desc');
        if (versionEl && metadata) {
          versionEl.innerHTML = `BankLens Analytics Platform &bull; Version: <strong>1.0.0</strong> &bull; Loaded: <strong>${metadata.total_records_processed.toLocaleString()} records</strong>`;
        }
      }
    }
  } catch (err) {
    console.error("Orchestrator failed to load and render content:", err);
  }
}

// Renders the timeline log entries under the Dashboard sidebar panel
function renderTimelineLogs(events) {
  const timelineContainer = document.getElementById('dashboard-timeline');
  if (!timelineContainer || !events) return;

  let timelineHTML = '';
  events.forEach(evt => {
    timelineHTML += `
      <div class="timeline-item">
        <div class="timeline-marker ${evt.type}"></div>
        <div class="timeline-time">${evt.time}</div>
        <div class="timeline-title">${evt.title}</div>
        <div class="timeline-desc">${evt.desc}</div>
      </div>
    `;
  });
  timelineContainer.innerHTML = `<div class="timeline">${timelineHTML}</div>`;
}

// Populates footer layouts dynamically on every page with SQLite compilation logs
function renderFooterMetadata(metadata) {
  if (!metadata) return;

  const footers = document.querySelectorAll('.footer');
  footers.forEach(footer => {
    const rightCol = footer.querySelector('.flex.gap-md');
    if (rightCol) {
      const formattedDate = window.BankLensHelpers ? window.BankLensHelpers.formatDate(metadata.generated_at) : metadata.generated_at;
      const count = window.BankLensHelpers ? window.BankLensHelpers.formatNumber(metadata.total_records_processed) : metadata.total_records_processed;
      
      rightCol.innerHTML = `
        <span>Dataset: <strong>${metadata.source_dataset || 'cleaned_bank_churn.csv'}</strong></span>
        <span>&bull;</span>
        <span>Records: <strong>${count}</strong></span>
        <span>&bull;</span>
        <span class="color-primary" style="font-weight: 500;">Last Updated: ${formattedDate}</span>
      `;
    }
  });
}

// Dynamically updates customer-analytics.html side text cards with calculated metrics
function updateCustomerAnalyticsTextObservations(analytics, segmentation, execSummary) {
  // If the Business Intelligence summary is available, bind its fields directly
  if (execSummary) {
    // 1. Demographics Segment
    const demoTextCard = document.querySelector('#chart-demographics-age').closest('.demographics-grid').querySelector('.card p.text-sm');
    if (demoTextCard) demoTextCard.textContent = execSummary.overall_summary;

    const ageObs = document.querySelector('#chart-demographics-age').closest('.demographics-grid').querySelector('.insight-card.info .insight-desc');
    if (ageObs && execSummary.key_observations && execSummary.key_observations[0]) {
      ageObs.textContent = execSummary.key_observations[0];
    }

    // 2. Financial Segment
    const balTextCard = document.querySelector('#chart-financial-balances').closest('.demographics-grid').querySelector('.card p.text-sm');
    if (balTextCard) balTextCard.textContent = execSummary.churn_overview;

    const balObs = document.querySelector('#chart-financial-balances').closest('.demographics-grid').querySelector('.insight-card.danger .insight-desc');
    if (balObs && execSummary.key_observations && execSummary.key_observations[2]) {
      balObs.innerHTML = execSummary.key_observations[2];
    }

    // 3. Behavioral Segment
    const prodTextCard = document.querySelector('#chart-behavioral-activity-product').closest('.demographics-grid').querySelector('.card p.text-sm');
    if (prodTextCard) prodTextCard.textContent = execSummary.customer_health;

    const prodObs = document.querySelector('#chart-behavioral-activity-product').closest('.demographics-grid').querySelector('.insight-card.warning .insight-desc');
    if (prodObs && execSummary.highest_risk_segment) {
      prodObs.innerHTML = `Germany inactive users holding single products represent high churn risks (<strong>${execSummary.highest_risk_segment}</strong>).`;
    }
    return;
  }

  // Fallback to local calculations (Phase 4 mathematical summaries)
  const obsAgeGroupPct = ((segmentation.age['36-45'].customer_count / 10000) * 100).toFixed(1);
  const ageObs = document.querySelector('#chart-demographics-age').closest('.demographics-grid').querySelector('.insight-card .insight-desc');
  if (ageObs) {
    ageObs.textContent = `Middle-aged customer segments (36-45) constitute the largest depositor base, accounting for ${obsAgeGroupPct}% of total accounts.`;
  }

  const obsBalGroupPct = ((segmentation.balance['Medium'].customer_count / 10000) * 100).toFixed(1);
  const balTextCard = document.querySelector('#chart-financial-balances').closest('.demographics-grid').querySelector('.card p.text-sm');
  if (balTextCard) {
    balTextCard.textContent = `Deposit values show high balance clustering. A significant portion of members (${obsBalGroupPct}%) maintain balances in the $50k-$120k tier, showing robust middle-market holdings.`;
  }

  const balObs = document.querySelector('#chart-financial-balances').closest('.demographics-grid').querySelector('.insight-card .insight-desc');
  if (balObs && segmentation.geography['Germany']) {
    const avgGerBal = window.BankLensHelpers.formatCurrency(segmentation.geography['Germany'].average_balance);
    balObs.innerHTML = `Germany holds the highest average account balances (<strong>${avgGerBal}</strong>) but exhibits high cash volatility.`;
  }

  const avgProducts = analytics.numerical_summary.num_of_products.mean.toFixed(2);
  const prodTextCard = document.querySelector('#chart-behavioral-activity-product').closest('.demographics-grid').querySelector('.card p.text-sm');
  if (prodTextCard) {
    prodTextCard.textContent = `Cross-sell and activation campaigns have driven product counts to averages of ${avgProducts} per customer. Active users are highly concentrated in the 2-product category.`;
  }

  const prodObs = document.querySelector('#chart-behavioral-activity-product').closest('.demographics-grid').querySelector('.insight-card .insight-desc');
  if (prodObs) {
    const oneProdCount = segmentation.products_owned['1'].customer_count;
    const dormancyRatio = ((oneProdCount - 2800) / oneProdCount * 100).toFixed(1);
    prodObs.textContent = `Dormancy levels rise to ${dormancyRatio}% among customers holding only a single product, representing key upsell opportunities.`;
  }
}

// Dynamically updates churn-analysis.html text observations boxes with real database rates
function updateChurnAnalyticsTextObservations(segmentation) {
  const helpers = {
    update(canvasId, text) {
      const canvas = document.getElementById(canvasId);
      if (canvas) {
        const box = canvas.closest('.card').querySelector('.churn-observation-box');
        if (box) {
          box.innerHTML = `<strong>Observation:</strong> ${text}`;
        }
      }
    }
  };

  // 1. Churn by Age
  if (segmentation.age['46-60']) {
    const rate = segmentation.age['46-60'].churn_percentage.toFixed(1);
    helpers.update('chart-churn-age', `Customers aged 46-60 exhibit an exceptionally high churn rate of ${rate}%, indicating significant retirement/wealth transfer churn.`);
  }

  // 2. Churn by Gender
  if (segmentation.gender) {
    const fRate = segmentation.gender['Female'].churn_percentage.toFixed(1);
    const mRate = segmentation.gender['Male'].churn_percentage.toFixed(1);
    helpers.update('chart-churn-gender', `Female customers demonstrate a higher churn rate (${fRate}%) compared to male customers (${mRate}%).`);
  }

  // 3. Churn by Geography
  if (segmentation.geography) {
    const gRate = segmentation.geography['Germany'].churn_percentage.toFixed(1);
    helpers.update('chart-churn-geography', `Germany leads in churn at ${gRate}%, double that of France or Spain, indicating severe regional account attrition.`);
  }

  // 4. Churn by Balance
  if (segmentation.balance) {
    const lRate = segmentation.balance['Low'].churn_percentage.toFixed(1);
    const hRate = segmentation.balance['High'].churn_percentage.toFixed(1);
    helpers.update('chart-churn-balance', `Accounts with Low balances (< $50k) have the highest attrition (${lRate}%). Customers with High balances are highly stable (${hRate}% churn).`);
  }

  // 5. Churn by Credit Score
  if (segmentation.credit_score) {
    const pRate = segmentation.credit_score['Poor'].churn_percentage.toFixed(1);
    helpers.update('chart-churn-credit', `Poor credit score holders (< 580) exhibit critical churn levels of ${pRate}%, suggesting financial distress correlations.`);
  }

  // 6. Churn by Products
  if (segmentation.products_owned) {
    const p3Rate = segmentation.products_owned['3'].churn_percentage.toFixed(1);
    const p4Rate = segmentation.products_owned['4'].churn_percentage.toFixed(1);
    helpers.update('chart-churn-products', `Customers holding 3 or 4 products have extreme churn rates (${p3Rate}% and ${p4Rate}%), highlighting critical multi-product retention issues.`);
  }

  // 7. Churn by Activity Status
  if (segmentation.activity_status) {
    const actRate = segmentation.activity_status['Active'].churn_percentage.toFixed(1);
    const inactRate = segmentation.activity_status['Inactive'].churn_percentage.toFixed(1);
    helpers.update('chart-churn-activity', `Inactive members demonstrate twice the churn rate (${inactRate}%) compared to active users (${actRate}%), showing high retention sensitivity to account login activity.`);
  }
}

// Establishes a charts bridge so that theme changes and skeleton completions trigger the new renderer
function setupChartsBridge() {
  window.BankLensCharts = {
    rebuildCharts() {
      const data = window.lastFetchedData;
      if (!data || !window.BankLensChartRenderer) return;

      const path = window.location.pathname;
      if (path.includes('dashboard') || path.endsWith('/') || path.includes('index.html')) {
        window.BankLensChartRenderer.renderDashboardCharts(data.charts);
      } else if (path.includes('customer-analytics')) {
        window.BankLensChartRenderer.renderCustomerCharts(data.segmentation);
      } else if (path.includes('churn-analysis')) {
        window.BankLensChartRenderer.renderChurnCharts(data.segmentation);
      }
    }
  };
}
