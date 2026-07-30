// BankLens Centralized Configuration Module

const BankLensConfig = {
  // Toggle data source: 'mock' (local mock-data.js) or 'json' (fetched generated files)
  DATA_SOURCE: 'json',

  // JSON files relative endpoints
  JSON_PATHS: {
    KPIS: '../generated/kpis.json',
    CHARTS: '../generated/charts.json',
    TABLES: '../generated/tables.json',
    INSIGHTS: '../generated/insights.json',
    METADATA: '../generated/metadata.json',
    TIMELINE: '../generated/timeline.json'
  },

  // Cache configuration
  CACHE_EXPIRY_MS: 300000, // 5 minutes in-memory cache lifespan

  // Future API backend links (placeholders for later integrations)
  API_ENDPOINTS: {
    BASE_URL: 'http://127.0.0.1:5000/api',
    DASHBOARD: '/dashboard',
    ANALYTICS: '/analytics',
    SQL_EXECUTE: '/sql/execute'
  }
};

// Export to window
window.BankLensConfig = BankLensConfig;
