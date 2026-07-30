// BankLens In-Memory Caching Service

const BankLensCacheService = {
  _cache: {},

  // Exposes: get()
  get(key) {
    const cachedItem = this._cache[key];
    if (!cachedItem) return null;

    // Check expiry timestamp
    if (Date.now() > cachedItem.expiry) {
      this.invalidate(key);
      return null;
    }

    return cachedItem.value;
  },

  // Exposes: set()
  set(key, value, expiryMs = 300000) {
    this._cache[key] = {
      value: value,
      expiry: Date.now() + expiryMs
    };
    return value;
  },

  // Exposes: invalidate(key)
  invalidate(key) {
    delete this._cache[key];
  },

  // Exposes: clear()
  clear() {
    this._cache = {};
  }
};

// Export to window
window.BankLensCacheService = BankLensCacheService;
