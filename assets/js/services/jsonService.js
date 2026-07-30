// BankLens JSON Loading Service

const BankLensJsonService = {
  // Exposes: load(url)
  async load(url) {
    // 1. Check in-memory cache first
    const cachedData = window.BankLensCacheService.get(url);
    if (cachedData) {
      return cachedData;
    }

    // 2. Perform fetch request
    try {
      const response = await fetch(url);
      window.BankLensHelpers.checkResponse(response);
      const data = await response.json();
      
      // Cache the result using the Config expiry setting
      const expiry = window.BankLensConfig ? window.BankLensConfig.CACHE_EXPIRY_MS : 300000;
      window.BankLensCacheService.set(url, data, expiry);
      
      return data;
    } catch (error) {
      console.error(`BankLens JSON Loading Service failed to load: ${url}`, error);
      throw error;
    }
  }
};

// Export to window
window.BankLensJsonService = BankLensJsonService;
