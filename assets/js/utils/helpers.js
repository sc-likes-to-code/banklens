// BankLens Reusable Client Utilities

const BankLensHelpers = {
  // Format numeric values to currency strings (e.g., 76485.89 -> $76,485.89)
  formatCurrency(value) {
    const num = parseFloat(value);
    if (isNaN(num)) return '$0.00';
    return '$' + num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  },

  // Format numeric ratios to percentages (e.g., 20.37 -> 20.37%)
  formatPercentage(value) {
    const num = parseFloat(value);
    if (isNaN(num)) return '0.00%';
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + '%';
  },

  // Format integers with thousand separators commas (e.g., 10000 -> 10,000)
  formatNumber(value) {
    const num = parseInt(value, 10);
    if (isNaN(num)) return '0';
    return num.toLocaleString('en-US');
  },

  // Parse and format dates to clean string layouts (e.g., ISO string -> Thursday, Jul 30, 2026)
  formatDate(dateVal) {
    const date = new Date(dateVal);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  },

  // Validate response statuses for AJAX/Fetch connections
  checkResponse(response) {
    if (!response.ok) {
      throw new Error(`HTTP network error! Status: ${response.status} ${response.statusText}`);
    }
    return response;
  }
};

// Export to window
window.BankLensHelpers = BankLensHelpers;
