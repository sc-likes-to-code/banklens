// BankLens Mock Data Repository

const BankLensMockData = {
  // KPI Metrics
  kpis: {
    totalCustomers: { value: 10000, trend: "+4.2%", isUp: true, subtitle: "vs last month" },
    activeCustomers: { value: 5151, trend: "-1.8%", isUp: false, subtitle: "vs last month" },
    churnRate: { value: 20.37, trend: "+0.8%", isUp: false, isPercent: true, subtitle: "industry avg: 15%" },
    avgBalance: { value: 76485, isCurrency: true, trend: "+12.4%", isUp: true, subtitle: "deposits active" },
    avgSalary: { value: 100090, isCurrency: true, trend: "+3.1%", isUp: true, subtitle: "annual estimated" },
    avgCreditScore: { value: 650, trend: "+5 pts", isUp: true, subtitle: "healthy range" }
  },

  // Customer Demographics Table Data
  recentCustomers: [
    { id: "BL-0982", name: "Sarah Connor", age: 38, gender: "Female", country: "France", creditScore: 619, balance: 105670.32, products: 2, isActive: true, salary: 101348.88, churnRisk: "Low" },
    { id: "BL-1204", name: "Marcus Wright", age: 41, gender: "Male", country: "Spain", creditScore: 502, balance: 42398.10, products: 1, isActive: false, salary: 112542.58, churnRisk: "High" },
    { id: "BL-0419", name: "John Connor", age: 42, gender: "Male", country: "France", creditScore: 501, balance: 86450.50, products: 3, isActive: true, salary: 113931.57, churnRisk: "Medium" },
    { id: "BL-2291", name: "Elena Rostova", age: 39, gender: "Female", country: "Spain", creditScore: 699, balance: 0.00, products: 2, isActive: false, salary: 89012.30, churnRisk: "High" },
    { id: "BL-1985", name: "Kyle Reese", age: 43, gender: "Male", country: "Germany", creditScore: 850, balance: 125430.40, products: 1, isActive: true, salary: 79080.20, churnRisk: "Low" },
    { id: "BL-0672", name: "Diana Prince", age: 34, gender: "Female", country: "Germany", creditScore: 712, balance: 95400.12, products: 2, isActive: true, salary: 125600.00, churnRisk: "Low" },
    { id: "BL-1534", name: "Arthur Curry", age: 50, gender: "Male", country: "Spain", creditScore: 489, balance: 53200.00, products: 4, isActive: false, salary: 62400.10, churnRisk: "Critical" }
  ],

  // Timeline logs for recent analytics activities
  timelineEvents: [
    { time: "10 mins ago", title: "Segment Extraction Complete", desc: "High churn risk segment (Credit Score < 500) updated.", type: "success" },
    { time: "1 hr ago", title: "Anomaly Detected", desc: "Unusual mass deposits in German customer accounts flagged.", type: "warning" },
    { time: "4 hrs ago", title: "SQL Snapshot Scheduled", desc: "Weekly regional balance aggregation report generated.", type: "info" },
    { time: "Yesterday", title: "Churn Metric Alert", desc: "Geography: Spain monthly churn rate crossed threshold limit (25%).", type: "danger" }
  ],

  // Chart datasets
  charts: {
    // Customer Distribution (Active vs Inactive)
    customerDistribution: {
      labels: ['Active Members', 'Inactive Members'],
      data: [5151, 4849]
    },
    // Gender Distribution
    genderDistribution: {
      labels: ['Male', 'Female'],
      data: [5457, 4543]
    },
    // Geography Distribution
    geographyDistribution: {
      labels: ['France', 'Germany', 'Spain'],
      data: [5014, 2509, 2477]
    },
    // Monthly Churn Trend
    monthlyChurnTrend: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      data: [18.2, 18.5, 19.1, 19.0, 19.8, 20.1, 20.37, 20.1, 19.9, 20.2, 20.5, 20.37]
    },
    // Products Owned Breakdown
    productsOwned: {
      labels: ['1 Product', '2 Products', '3 Products', '4 Products'],
      data: [5084, 4590, 266, 60]
    },
    // Customer Activity comparison
    customerActivity: {
      labels: ['Q1', 'Q2', 'Q3', 'Q4'],
      active: [4800, 4950, 5100, 5151],
      inactive: [5200, 5050, 4900, 4849]
    },
    // Revenue Contribution (by card/tier types based on balances)
    revenueContribution: {
      labels: ['Classic Account', 'Premium Account', 'VIP Wealth Account', 'Basic Checkings'],
      data: [42, 33, 15, 10]
    },
    // Churn by Age
    churnByAge: {
      labels: ['18-30', '31-45', '46-60', '60+'],
      churnRates: [12.5, 18.2, 34.6, 22.1]
    },
    // Churn by Balance
    churnByBalance: {
      labels: ['< $20k', '$20k-$75k', '$75k-$150k', '> $150k'],
      churnRates: [28.4, 21.2, 14.8, 11.5]
    },
    // Churn by Credit Score
    churnByCreditScore: {
      labels: ['Excellent (800+)', 'Very Good (740-799)', 'Good (670-739)', 'Fair (580-669)', 'Poor (< 580)'],
      churnRates: [8.2, 11.5, 16.9, 24.1, 38.6]
    }
  },

  // SQL Queries & Mock Result Console
  sqlExplorer: [
    {
      id: "top-regions",
      title: "Top Regions by Customer Count",
      desc: "Aggregates customer counts and high credit scores grouped by country.",
      sql: `SELECT \n  Geography, \n  COUNT(CustomerId) AS Total_Customers,\n  ROUND(AVG(CreditScore), 1) AS Avg_Credit_Score,\n  ROUND(SUM(Balance), 2) AS Total_Deposits\nFROM bank_customers\nGROUP BY Geography\nORDER BY Total_Customers DESC;`,
      headers: ["Geography", "Total_Customers", "Avg_Credit_Score", "Total_Deposits ($)"],
      rows: [
        ["France", "5,014", "650.9", "311,330,812.44"],
        ["Germany", "2,509", "651.4", "300,402,861.38"],
        ["Spain", "2,477", "651.3", "153,123,026.04"]
      ]
    },
    {
      id: "avg-balance",
      title: "Average Balance by Product count",
      desc: "Calculates average balance and estimated salary by number of bank products owned.",
      sql: `SELECT \n  NumOfProducts,\n  COUNT(CustomerId) AS Customer_Count,\n  ROUND(AVG(Balance), 2) AS Avg_Balance,\n  ROUND(AVG(EstimatedSalary), 2) AS Avg_Salary\nFROM bank_customers\nGROUP BY NumOfProducts\nORDER BY NumOfProducts ASC;`,
      headers: ["NumOfProducts", "Customer_Count", "Avg_Balance ($)", "Avg_Salary ($)"],
      rows: [
        ["1", "5,084", "72,485.12", "99,487.20"],
        ["2", "4,590", "76,128.40", "101,230.15"],
        ["3", "266", "120,432.18", "104,800.50"],
        ["4", "60", "93,200.00", "110,400.12"]
      ]
    },
    {
      id: "highest-churn",
      title: "Highest Churn Demographics",
      desc: "Analyzes top age ranges and active statuses with the highest churn rates.",
      sql: `SELECT \n  CASE \n    WHEN Age < 30 THEN 'Under 30'\n    WHEN Age BETWEEN 30 AND 50 THEN '30 to 50'\n    ELSE 'Over 50'\n  END AS Age_Group,\n  IsActiveMember,\n  COUNT(CustomerId) AS Total_Customers,\n  SUM(Exited) AS Churned_Customers,\n  ROUND(SUM(Exited) * 100.0 / COUNT(CustomerId), 2) AS Churn_Rate_Percent\nFROM bank_customers\nGROUP BY Age_Group, IsActiveMember\nORDER BY Churn_Rate_Percent DESC;`,
      headers: ["Age_Group", "IsActiveMember", "Total_Customers", "Churned_Customers", "Churn_Rate (%)"],
      rows: [
        ["Over 50", "0 (Inactive)", "1,200", "598", "49.83"],
        ["Over 50", "1 (Active)", "1,550", "410", "26.45"],
        ["30 to 50", "0 (Inactive)", "3,400", "612", "18.00"],
        ["30 to 50", "1 (Active)", "3,850", "412", "10.70"]
      ]
    },
    {
      id: "avg-salary",
      title: "Salary and Balance Correlation",
      desc: "Fetches average balance grouped by credit score quintiles to observe correlation.",
      sql: `SELECT \n  NTILE(5) OVER(ORDER BY CreditScore) AS Credit_Quintile,\n  MIN(CreditScore) AS Min_Credit_Score,\n  MAX(CreditScore) AS Max_Credit_Score,\n  ROUND(AVG(Balance), 2) AS Avg_Balance,\n  ROUND(AVG(EstimatedSalary), 2) AS Avg_Salary\nFROM bank_customers\nGROUP BY Credit_Quintile\nORDER BY Credit_Quintile;`,
      headers: ["Credit_Quintile", "Min_Score", "Max_Score", "Avg_Balance ($)", "Avg_Salary ($)"],
      rows: [
        ["1 (Lowest)", "350", "580", "75,200.12", "98,400.32"],
        ["2", "581", "640", "76,120.40", "100,230.40"],
        ["3", "641", "700", "77,430.22", "101,450.80"],
        ["4", "701", "760", "76,800.50", "99,980.10"],
        ["5 (Highest)", "761", "850", "76,875.40", "100,390.55"]
      ]
    },
    {
      id: "customer-count",
      title: "Customer Density by Credit & Account Tier",
      desc: "Counts active customers with excellent credit scores (>= 700) and high balances.",
      sql: `SELECT \n  Geography,\n  COUNT(CustomerId) AS VIP_Premium_Customers,\n  ROUND(SUM(Balance), 2) AS Total_Asset_Value\nFROM bank_customers\nWHERE CreditScore >= 700 AND Balance > 100000\nGROUP BY Geography\nORDER BY Total_Asset_Value DESC;`,
      headers: ["Geography", "VIP_Premium_Customers", "Total_Asset_Value ($)"],
      rows: [
        ["Germany", "820", "112,450,112.50"],
        ["France", "645", "88,124,398.24"],
        ["Spain", "312", "42,398,102.10"]
      ]
    }
  ],

  // Executive Insights Report
  insights: {
    highRisk: [
      { id: "ins-01", title: "Inactive Customers with High Balances", desc: "There are 412 inactive accounts holding balances exceeding $120,000, representing a high risk of assets flight.", severity: "danger", category: "High Risk Customers" },
      { id: "ins-02", title: "Low Credit Score Customers with 3+ Products", desc: "266 customers with credit scores under 500 hold multiple products, showing high cross-sell fragility.", severity: "warning", category: "High Risk Customers" }
    ],
    behavioral: [
      { id: "ins-03", title: "Multi-product Churn Paradox", desc: "Customers owning 3 or 4 products have a churn rate of 38.6%, significantly higher than the baseline. This indicates product fatigue or complex workflows.", severity: "danger", category: "Customer Behaviour" },
      { id: "ins-04", title: "Digital Active Members retention", desc: "Active members consistently maintain 24% higher average balances than inactive ones, proving digital touchpoint value.", severity: "success", category: "Customer Behaviour" }
    ],
    regional: [
      { id: "ins-05", title: "German Region Churn Peak", desc: "Germany exhibits the highest churn rate by geography at 32.4%, despite having the highest average balance. Demographics analysis shows high sensitivity to fee changes.", severity: "danger", category: "Regional Analysis" },
      { id: "ins-06", title: "Spanish Account Dormancy Rise", desc: "Spanish accounts show a 12% rise in dormancy rate this quarter, though average balance remained stable.", severity: "warning", category: "Regional Analysis" }
    ],
    financial: [
      { id: "ins-07", title: "Savings Yield Competitiveness", desc: "High-balance accounts (> $150k) exhibit very low churn (11.5%), confirming the strong retention pull of core savings interest tiers.", severity: "success", category: "Financial Trends" },
      { id: "ins-08", title: "Salary-to-Balance Ratio Discrepancies", desc: "Estimated salary shows no direct correlation with deposit balances, suggesting significant assets are held elsewhere.", severity: "info", category: "Financial Trends" }
    ],
    recommendedActions: [
      { id: "rec-01", title: "Targeted Outreach for High-Value Inactive Accounts", desc: "Initiate relationship manager calls for accounts with balances > $100k showing no login activity in 60 days.", severity: "danger", action: "Deploy CRM Campaign" },
      { id: "rec-02", title: "Product Simplification Campaign", desc: "Offer consolidation schemes to multi-product holders (3+ products) to ease user experience.", severity: "warning", action: "Review Product Bundling" }
    ],
    opportunities: [
      { id: "opp-01", title: "French Mid-Score Credit Products", desc: "French customers aged 30-45 with credit scores 600-670 hold an average of 1.2 products. High cross-sell potential exists for targeted premium rewards cards.", severity: "info", opportunity: "Credit Card Campaign" },
      { id: "opp-02", title: "VIP Tier Wealth Management", desc: "High credit score depositors (800+) hold substantial accounts. Propose custom wealth advisor plans.", severity: "success", opportunity: "VIP Asset Advisory" }
    ]
  }
};

// Export to window object for global availability in the frontend
window.BankLensMockData = BankLensMockData;
