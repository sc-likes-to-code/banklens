// BankLens Charts Engine (Chart.js Wrapper)

const BankLensCharts = {
  // Theme styling helpers
  getThemeColors() {
    const isDark = document.body.classList.contains('dark-theme');
    return {
      textPrimary: isDark ? '#F8FAFC' : '#0F172A',
      textSecondary: isDark ? '#CBD5E1' : '#475569',
      borderColor: isDark ? '#334155' : '#E2E8F0',
      primary: '#2563EB',
      primaryLight: 'rgba(37, 99, 235, 0.15)',
      success: '#16A34A',
      successLight: 'rgba(22, 163, 74, 0.15)',
      danger: '#DC2626',
      dangerLight: 'rgba(220, 38, 38, 0.15)',
      warning: '#F59E0B',
      warningLight: 'rgba(245, 158, 11, 0.15)',
      info: '#06B6D4',
      infoLight: 'rgba(6, 182, 212, 0.15)',
      chartColors: [
        '#2563EB', // Blue
        '#10B981', // Emerald
        '#F59E0B', // Amber
        '#8B5CF6', // Purple
        '#EC4899', // Pink
        '#06B6D4'  // Cyan
      ]
    };
  },

  // Set default configurations for Chart.js
  initDefaults() {
    const colors = this.getThemeColors();
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.color = colors.textSecondary;
    Chart.defaults.plugins.tooltip.backgroundColor = '#0F172A';
    Chart.defaults.plugins.tooltip.titleColor = '#FFFFFF';
    Chart.defaults.plugins.tooltip.bodyColor = '#E2E8F0';
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.cornerRadius = 6;
    Chart.defaults.plugins.tooltip.boxWidth = 8;
    Chart.defaults.plugins.tooltip.boxHeight = 8;
    Chart.defaults.plugins.tooltip.usePointStyle = true;
    Chart.defaults.responsive = true;
    Chart.defaults.maintainAspectRatio = false;
  },

  // Chart Gradient Creator
  createLinearGradient(ctx, colorStart, colorEnd) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, colorStart);
    gradient.addColorStop(1, colorEnd);
    return gradient;
  },

  // Render Dashboard Specific Charts
  renderDashboardCharts() {
    const data = window.BankLensMockData.charts;
    const colors = this.getThemeColors();

    // 1. Customer Distribution (Pie/Doughnut)
    const custDistCanvas = document.getElementById('chart-customer-distribution');
    if (custDistCanvas) {
      new Chart(custDistCanvas, {
        type: 'doughnut',
        data: {
          labels: data.customerDistribution.labels,
          datasets: [{
            data: data.customerDistribution.data,
            backgroundColor: [colors.primary, colors.borderColor],
            borderWidth: 2,
            borderColor: document.body.classList.contains('dark-theme') ? '#1E293B' : '#FFFFFF'
          }]
        },
        options: {
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true } }
          },
          cutout: '75%'
        }
      });
    }

    // 2. Gender Distribution (Doughnut)
    const genderDistCanvas = document.getElementById('chart-gender-distribution');
    if (genderDistCanvas) {
      new Chart(genderDistCanvas, {
        type: 'doughnut',
        data: {
          labels: data.genderDistribution.labels,
          datasets: [{
            data: data.genderDistribution.data,
            backgroundColor: [colors.chartColors[3], colors.primary],
            borderWidth: 2,
            borderColor: document.body.classList.contains('dark-theme') ? '#1E293B' : '#FFFFFF'
          }]
        },
        options: {
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true } }
          },
          cutout: '75%'
        }
      });
    }

    // 3. Geography Distribution (Bar)
    const geoDistCanvas = document.getElementById('chart-geography-distribution');
    if (geoDistCanvas) {
      const ctx = geoDistCanvas.getContext('2d');
      const grad = this.createLinearGradient(ctx, 'rgba(37, 99, 235, 0.85)', 'rgba(37, 99, 235, 0.2)');
      new Chart(geoDistCanvas, {
        type: 'bar',
        data: {
          labels: data.geographyDistribution.labels,
          datasets: [{
            label: 'Customers',
            data: data.geographyDistribution.data,
            backgroundColor: grad,
            borderRadius: 4,
            borderWidth: 0
          }]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor }, ticks: { color: colors.textSecondary } },
            x: { grid: { display: false }, ticks: { color: colors.textSecondary } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    // 4. Monthly Churn Trend (Line)
    const churnTrendCanvas = document.getElementById('chart-monthly-churn-trend');
    if (churnTrendCanvas) {
      const ctx = churnTrendCanvas.getContext('2d');
      const grad = this.createLinearGradient(ctx, 'rgba(220, 38, 38, 0.15)', 'rgba(220, 38, 38, 0)');
      new Chart(churnTrendCanvas, {
        type: 'line',
        data: {
          labels: data.monthlyChurnTrend.labels,
          datasets: [{
            label: 'Churn Rate (%)',
            data: data.monthlyChurnTrend.data,
            borderColor: colors.danger,
            borderWidth: 2.5,
            pointBackgroundColor: colors.danger,
            pointHoverRadius: 6,
            fill: true,
            backgroundColor: grad,
            tension: 0.35
          }]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor }, ticks: { color: colors.textSecondary } },
            x: { grid: { display: false }, ticks: { color: colors.textSecondary } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    // 5. Products Owned (Bar)
    const productsOwnedCanvas = document.getElementById('chart-products-owned');
    if (productsOwnedCanvas) {
      new Chart(productsOwnedCanvas, {
        type: 'bar',
        data: {
          labels: data.productsOwned.labels,
          datasets: [{
            label: 'Customers',
            data: data.productsOwned.data,
            backgroundColor: colors.chartColors,
            borderRadius: 4
          }]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor }, ticks: { color: colors.textSecondary } },
            x: { grid: { display: false }, ticks: { color: colors.textSecondary } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    // 6. Customer Activity Trend (Double Line)
    const activityCanvas = document.getElementById('chart-customer-activity');
    if (activityCanvas) {
      new Chart(activityCanvas, {
        type: 'line',
        data: {
          labels: data.customerActivity.labels,
          datasets: [
            {
              label: 'Active Member Count',
              data: data.customerActivity.active,
              borderColor: colors.success,
              borderWidth: 2,
              pointBackgroundColor: colors.success,
              fill: false,
              tension: 0.3
            },
            {
              label: 'Inactive Member Count',
              data: data.customerActivity.inactive,
              borderColor: colors.warning,
              borderWidth: 2,
              pointBackgroundColor: colors.warning,
              fill: false,
              tension: 0.3
            }
          ]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor }, ticks: { color: colors.textSecondary } },
            x: { grid: { display: false }, ticks: { color: colors.textSecondary } }
          },
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true } } }
        }
      });
    }

    // 7. Revenue Contribution (Doughnut)
    const revCanvas = document.getElementById('chart-revenue-contribution');
    if (revCanvas) {
      new Chart(revCanvas, {
        type: 'doughnut',
        data: {
          labels: data.revenueContribution.labels,
          datasets: [{
            data: data.revenueContribution.data,
            backgroundColor: [colors.primary, colors.success, colors.warning, colors.borderColor],
            borderWidth: 2,
            borderColor: document.body.classList.contains('dark-theme') ? '#1E293B' : '#FFFFFF'
          }]
        },
        options: {
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true } }
          },
          cutout: '70%'
        }
      });
    }
  },

  // Render Customer Analytics specific page charts
  renderCustomerCharts() {
    const data = window.BankLensMockData.charts;
    const colors = this.getThemeColors();

    // 1. Demographics Age Distribution
    const ageDemogCanvas = document.getElementById('chart-demographics-age');
    if (ageDemogCanvas) {
      new Chart(ageDemogCanvas, {
        type: 'bar',
        data: {
          labels: ['18-25', '26-35', '36-45', '46-55', '56-65', '65+'],
          datasets: [{
            label: 'Active Customers',
            data: [1200, 2400, 2900, 1800, 1100, 600],
            backgroundColor: colors.primary,
            borderRadius: 4
          }]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor } },
            x: { grid: { display: false } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    // 2. Financial Balance Range Distribution
    const balDistCanvas = document.getElementById('chart-financial-balances');
    if (balDistCanvas) {
      new Chart(balDistCanvas, {
        type: 'bar',
        data: {
          labels: ['< $10k', '$10k-$50k', '$50k-$100k', '$100k-$150k', '$150k-$200k', '> $200k'],
          datasets: [{
            label: 'Accounts Count',
            data: [1500, 2800, 3100, 1800, 600, 200],
            backgroundColor: colors.success,
            borderRadius: 4
          }]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor } },
            x: { grid: { display: false } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    // 3. Behavioral Activity (Active vs Inactive by Products Owned)
    const actProdCanvas = document.getElementById('chart-behavioral-activity-product');
    if (actProdCanvas) {
      new Chart(actProdCanvas, {
        type: 'bar',
        data: {
          labels: ['1 Product', '2 Products', '3 Products', '4 Products'],
          datasets: [
            {
              label: 'Active Members',
              data: [2800, 2100, 200, 51],
              backgroundColor: colors.success
            },
            {
              label: 'Inactive Members',
              data: [2284, 2490, 66, 9],
              backgroundColor: colors.borderColor
            }
          ]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor }, stacked: true },
            x: { grid: { display: false }, stacked: true }
          },
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true } } }
        }
      });
    }
  },

  // Render Churn Analysis specific charts
  renderChurnCharts() {
    const data = window.BankLensMockData.charts;
    const colors = this.getThemeColors();

    // 1. Churn by Age
    const churnAge = document.getElementById('chart-churn-age');
    if (churnAge) {
      new Chart(churnAge, {
        type: 'bar',
        data: {
          labels: data.churnByAge.labels,
          datasets: [{
            label: 'Churn Rate (%)',
            data: data.churnByAge.churnRates,
            backgroundColor: colors.danger,
            borderRadius: 4
          }]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor }, ticks: { callback: value => value + '%' } },
            x: { grid: { display: false } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    // 2. Churn by Gender
    const churnGender = document.getElementById('chart-churn-gender');
    if (churnGender) {
      new Chart(churnGender, {
        type: 'doughnut',
        data: {
          labels: ['Male Churn', 'Female Churn'],
          datasets: [{
            data: [16.4, 25.1],
            backgroundColor: [colors.primary, colors.chartColors[4]],
            borderWidth: 2,
            borderColor: document.body.classList.contains('dark-theme') ? '#1E293B' : '#FFFFFF'
          }]
        },
        options: {
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true } }
          },
          cutout: '70%'
        }
      });
    }

    // 3. Churn by Geography
    const churnGeo = document.getElementById('chart-churn-geography');
    if (churnGeo) {
      new Chart(churnGeo, {
        type: 'bar',
        data: {
          labels: ['France', 'Germany', 'Spain'],
          datasets: [{
            label: 'Churn Rate (%)',
            data: [16.1, 32.4, 16.6],
            backgroundColor: [colors.primary, colors.danger, colors.warning],
            borderRadius: 4
          }]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor }, ticks: { callback: value => value + '%' } },
            x: { grid: { display: false } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    // 4. Churn by Balance
    const churnBal = document.getElementById('chart-churn-balance');
    if (churnBal) {
      new Chart(churnBal, {
        type: 'bar',
        data: {
          labels: data.churnByBalance.labels,
          datasets: [{
            label: 'Churn Rate (%)',
            data: data.churnByBalance.churnRates,
            backgroundColor: colors.chartColors[3],
            borderRadius: 4
          }]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor }, ticks: { callback: value => value + '%' } },
            x: { grid: { display: false } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    // 5. Churn by Credit Score
    const churnCredit = document.getElementById('chart-churn-credit');
    if (churnCredit) {
      new Chart(churnCredit, {
        type: 'line',
        data: {
          labels: data.churnByCreditScore.labels,
          datasets: [{
            label: 'Churn Rate (%)',
            data: data.churnByCreditScore.churnRates,
            borderColor: colors.danger,
            borderWidth: 2,
            pointBackgroundColor: colors.danger,
            fill: false,
            tension: 0.2
          }]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor }, ticks: { callback: value => value + '%' } },
            x: { grid: { display: false } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    // 6. Churn by Products
    const churnProd = document.getElementById('chart-churn-products');
    if (churnProd) {
      new Chart(churnProd, {
        type: 'bar',
        data: {
          labels: ['1 Product', '2 Products', '3 Products', '4 Products'],
          datasets: [{
            label: 'Churn Rate (%)',
            data: [27.7, 7.6, 82.7, 100.0],
            backgroundColor: [colors.primary, colors.success, colors.warning, colors.danger],
            borderRadius: 4
          }]
        },
        options: {
          scales: {
            y: { grid: { color: colors.borderColor }, ticks: { callback: value => value + '%' } },
            x: { grid: { display: false } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    // 7. Churn by Activity Status
    const churnActivity = document.getElementById('chart-churn-activity');
    if (churnActivity) {
      new Chart(churnActivity, {
        type: 'doughnut',
        data: {
          labels: ['Active Member Churn', 'Inactive Member Churn'],
          datasets: [{
            data: [14.2, 26.8],
            backgroundColor: [colors.success, colors.danger],
            borderWidth: 2,
            borderColor: document.body.classList.contains('dark-theme') ? '#1E293B' : '#FFFFFF'
          }]
        },
        options: {
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true } }
          },
          cutout: '70%'
        }
      });
    }
  },

  // Redraw all charts on theme toggle
  rebuildCharts() {
    this.initDefaults();
    
    // Find active charts and rebuild them
    const activeCharts = Chart.instances;
    const chartIds = Object.keys(activeCharts);
    chartIds.forEach(id => {
      activeCharts[id].destroy();
    });

    const path = window.location.pathname;
    if (path.includes('dashboard') || path.endsWith('/') || path.includes('index.html')) {
      this.renderDashboardCharts();
    } else if (path.includes('customer-analytics')) {
      this.renderCustomerCharts();
    } else if (path.includes('churn-analysis')) {
      this.renderChurnCharts();
    }
  }
};

// Export to window
window.BankLensCharts = BankLensCharts;
