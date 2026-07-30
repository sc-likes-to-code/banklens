// BankLens Data Service Abstraction Layer

const BankLensDataService = {
  // Exposes: getDashboardData()
  async getDashboardData() {
    const config = window.BankLensConfig;

    if (config.DATA_SOURCE === 'mock') {
      return {
        kpis: window.BankLensMockData.kpis,
        charts: window.BankLensMockData.charts,
        recentCustomers: window.BankLensMockData.recentCustomers,
        timelineEvents: window.BankLensMockData.timelineEvents
      };
    }

    try {
      const kpis = await window.BankLensJsonService.load(config.JSON_PATHS.KPIS);
      const charts = await window.BankLensJsonService.load(config.JSON_PATHS.CHARTS);
      const tables = await window.BankLensJsonService.load(config.JSON_PATHS.TABLES);
      const metadata = await window.BankLensJsonService.load(config.JSON_PATHS.METADATA);
      
      let timeline = [];
      try {
        timeline = await window.BankLensJsonService.load(config.JSON_PATHS.TIMELINE);
      } catch (timelineErr) {
        console.warn("Failed to load timeline events, utilizing baseline fallback", timelineErr);
        timeline = window.BankLensMockData.timelineEvents;
      }
      
      return {
        kpis: kpis,
        charts: charts,
        recentCustomers: tables.recentCustomers,
        timelineEvents: timeline,
        metadata: metadata
      };
    } catch (err) {
      console.error("DataService failed to gather dashboard inputs, falling back to mock...", err);
      return this._getFallbackDashboard();
    }
  },

  // Exposes: getCustomerAnalytics()
  async getCustomerAnalytics() {
    const config = window.BankLensConfig;

    if (config.DATA_SOURCE === 'mock') {
      return {
        charts: window.BankLensMockData.charts,
        segmentation: null,
        analytics: null,
        executiveSummary: null
      };
    }

    try {
      const charts = await window.BankLensJsonService.load(config.JSON_PATHS.CHARTS);
      const segmentation = await window.BankLensJsonService.load(resolveJSONPath('segmentation.json'));
      const analyticsData = await window.BankLensJsonService.load(resolveJSONPath('analytics.json'));
      const metadata = await window.BankLensJsonService.load(config.JSON_PATHS.METADATA);
      
      let executiveSummary = null;
      try {
        executiveSummary = await window.BankLensJsonService.load(resolveJSONPath('executive_summary.json'));
      } catch (e) {
        console.warn("Failed to load executive summary, utilizing baseline mappings", e);
      }
      
      return {
        charts: charts,
        segmentation: segmentation,
        analytics: analyticsData,
        executiveSummary: executiveSummary,
        metadata: metadata
      };
    } catch (err) {
      console.error("DataService failed to gather customer analytics, falling back...", err);
      return { charts: window.BankLensMockData.charts, segmentation: null, analytics: null, executiveSummary: null };
    }
  },

  // Exposes: getChurnAnalysis()
  async getChurnAnalysis() {
    const config = window.BankLensConfig;

    if (config.DATA_SOURCE === 'mock') {
      return {
        charts: window.BankLensMockData.charts,
        segmentation: null,
        statistics: null
      };
    }

    try {
      const charts = await window.BankLensJsonService.load(config.JSON_PATHS.CHARTS);
      const segmentation = await window.BankLensJsonService.load(resolveJSONPath('segmentation.json'));
      const statistics = await window.BankLensJsonService.load(resolveJSONPath('statistics.json'));
      
      return {
        charts: charts,
        segmentation: segmentation,
        statistics: statistics
      };
    } catch (err) {
      console.error("DataService failed to gather churn analytics, falling back...", err);
      return { charts: window.BankLensMockData.charts, segmentation: null, statistics: null };
    }
  },

  // Exposes: getSQLAnalytics()
  async getSQLAnalytics() {
    const config = window.BankLensConfig;

    if (config.DATA_SOURCE === 'mock') {
      return {
        queries: window.BankLensMockData.sqlExplorer
      };
    }

    try {
      const tables = await window.BankLensJsonService.load(config.JSON_PATHS.TABLES);
      
      const queries = window.BankLensMockData.sqlExplorer.map(q => {
        const cached = tables.queries ? tables.queries[q.id] : null;
        return {
          ...q,
          headers: cached ? cached.headers : q.headers,
          rows: cached ? cached.rows : q.rows
        };
      });
      
      return { queries: queries };
    } catch (err) {
      console.error("DataService failed to load SQL terminal query outputs, falling back...", err);
      return { queries: window.BankLensMockData.sqlExplorer };
    }
  },

  // Exposes: getBusinessInsights()
  async getBusinessInsights() {
    const config = window.BankLensConfig;

    if (config.DATA_SOURCE === 'mock') {
      return {
        insights: window.BankLensMockData.insights
      };
    }

    try {
      const insights = await window.BankLensJsonService.load(config.JSON_PATHS.INSIGHTS);
      return {
        insights: insights
      };
    } catch (err) {
      console.error("DataService failed to gather insights, falling back to mock...", err);
      return { insights: window.BankLensMockData.insights };
    }
  },

  // Exposes: getPersonas()
  async getPersonas() {
    const config = window.BankLensConfig;
    if (config.DATA_SOURCE === 'mock') return null;
    try {
      return await window.BankLensJsonService.load(resolveJSONPath('personas.json'));
    } catch (e) {
      return null;
    }
  },

  // Exposes: getPriorityActions()
  async getPriorityActions() {
    const config = window.BankLensConfig;
    if (config.DATA_SOURCE === 'mock') return null;
    try {
      return await window.BankLensJsonService.load(resolveJSONPath('priority_actions.json'));
    } catch (e) {
      return null;
    }
  },

  // Exposes: getMetadata()
  async getMetadata() {
    const config = window.BankLensConfig;
    if (config.DATA_SOURCE === 'mock') {
      return {
        generated_at: new Date().toISOString(),
        total_records_processed: 10000,
        status: "success"
      };
    }

    try {
      return await window.BankLensJsonService.load(config.JSON_PATHS.METADATA);
    } catch (err) {
      return { generated_at: new Date().toISOString(), total_records_processed: 10000 };
    }
  },

  _getFallbackDashboard() {
    return {
      kpis: window.BankLensMockData.kpis,
      charts: window.BankLensMockData.charts,
      recentCustomers: window.BankLensMockData.recentCustomers,
      timelineEvents: window.BankLensMockData.timelineEvents
    };
  }
};

function resolveJSONPath(fileName) {
  const config = window.BankLensConfig;
  const kpiPath = config.JSON_PATHS.KPIS;
  const dir = kpiPath.substring(0, kpiPath.lastIndexOf('/') + 1);
  return dir + fileName;
}

// Export to window
window.BankLensDataService = BankLensDataService;
window.resolveJSONPath = resolveJSONPath;
