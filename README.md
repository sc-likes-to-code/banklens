# BankLens (v1.0.0) — Premium Business Intelligence & Banking Analytics Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Python Version](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://python.org)
[![Node Version](https://img.shields.io/badge/Node-16+-green.svg)](https://nodejs.org)
[![Database](https://img.shields.io/badge/Database-SQLite3-lightgrey.svg)](https://sqlite.org)

BankLens is an enterprise-grade wealth management and customer retention analytics platform. It processes raw banking customer datasets, runs statistical outlier audits and churn correlation models, and compiles actionable business intelligence recommendations.

---

## 🏗️ System Architecture

The application separates database query execution and intelligence compilation (Python + SQLite) from presentational service loaders (Vanilla JS + CSS).

```mermaid
graph TD
    A[Raw Client CSV Dataset] -->| preprocess.py | B(SQLite database/banklens.db)
    B -->| sql_analysis.py | C{Python export_json.py Pipeline}
    B -->| analytics.py / insights.py | C
    C -->| Compiles JSON matrices | D[generated/ JSON Data Files]
    D -->| jsonService.js | E[dataService.js Abstraction Layer]
    E -->| Presenters | F[Presentational Renderers]
    F -->| UI Display | G[Dashboard & BI Pages]
```

### Data Access & Filtering Lifecycle

```mermaid
sequenceDiagram
    participant User as Client Browser
    participant DS as dataService.js
    participant Cache as cacheService.js
    participant File as generated/ JSON Files
    
    User->>DS: Requests Portfolio Data (Filter: Country=Germany)
    DS->>Cache: Check In-Memory Cache (300s TTL)
    alt Cache Hit
        Cache-->>DS: Return Cached JSON
    else Cache Miss
        DS->>File: Fetch generated/charts.json & tables.json
        File-->>DS: Return Raw JSON Arrays
        DS->>Cache: Save Response in Cache
    end
    DS->>DS: Recalculate Metrics (Filter Country=Germany)
    DS-->>User: Re-render Chart.js & tables
```

---

## 🚀 Key Features

### 1. Business Intelligence Engine
- **Customer Risk Engine**: Categorizes account profiles into Critical, High, Medium, or Low risk tiers using rules on activity, credit ratings, age, and balances.
- **Explain-Why Recommendations**: Proposes strategy options backed by specific figures (e.g., German Retention campaigns backed by Germany's peak 32.44% attrition rate).
- **Executive Personas**: Maps demographic clusters to archetypes (*Premium Loyal*, *Dormant High Value*, etc.).

### 2. Operational Control Center
- **Control Center**: Features an online SQLite DB checker, pipeline logs console, and a simulated **Refresh Analytics** compiler.
- **Settings Panel**: Persists layout densities (Compact Mode), animations toggles, home view redirects, and cache purges.
- **Profile Summary**: Details authorized database access scopes and action log tables.

### 3. Productivity & Accessibility Utilities
- **Spotlight Search**: Injects an instant query search dropdown box under the header, returning navigation shortcuts, customer dossier profile modals, and BI recommended cards.
- **Keyboard Shortcuts**: Syncs visual preferences immediately using keys like `Ctrl + /` for Obsidian Dark & Polar Ice Light mode toggling.
- **Multi-Tier Filtering**: Toggles Country, Gender, and Activity parameters, triggering fast client-side redraws of Chart.js charts and count KPIs.
- **Export Utilities**: Direct downloads of tables to CSV spreadsheets, system settings dumps to JSON, and printable business report PDF formats.

---

## 🛠️ Technology Stack
- **Frontend Core**: HTML5, Vanilla ES6 JavaScript, CSS3 Grid/Variables layouts (No external frameworks or heavy layout engines).
- **Visualizations**: Chart.js (custom dark themes, canvas gradients).
- **Backend Analytics**: Python 3 (pandas, numpy).
- **Database Engine**: SQLite 3.

---

## 📂 Annotated Folder Structure

```
banklens/
├── index.html                   # Splash landing page
├── package.json                 # Node dev environment (live-server)
├── requirements.txt             # Python packages
├── README.md                    # Setup, instruction, and architecture manuals
├── LICENSE                      # MIT Open Source License
├── CHANGELOG.md                 # Chronological version logs
├── CONTRIBUTING.md              # Developers workflow guidelines
├── CODE_OF_CONDUCT.md           # Contributor Covenant Code of Conduct
├── SECURITY.md                  # Vulnerabilities reporting policy
├── datasets/                    # Raw and cleaned bank churn CSV files
├── database/                    # SQLite database schema sql and initializers
│   ├── schema.sql               # SQLite table definitions
│   └── init_database.py         # DB compiler and CSV populator
├── python/                      # Python Preprocessing, Analytics, SQL, and BI modules
│   ├── preprocess.py            # Sanitizes CSV records
│   ├── database.py              # Parameterized query connections wrappers
│   ├── analytics.py             # Analytics engine (segmentations, correlations)
│   ├── insights.py              # Business Intelligence (BI) Engine
│   └── export_json.py           # Orchestrates execution of all files exports
├── generated/                   # Real compiled JSON data files
└── assets/
    ├── css/                     # CSS stylesheets (variables, base, layouts)
    └── js/                      # Frontend JavaScript
        ├── app.js               # Main bootstrapper, triggers data service
        ├── services/            # Centralized services (config, dataService, systemControl)
        └── renderers/           # Decoupled presenters (kpi, chart, table, insight)
```

---

## ⚙️ Installation & Running

### 1. Database & JSON Setup
Ingest CSV records, seed the SQLite database, and compile the JSON matrices:
```bash
# Install Python packages
pip install -r requirements.txt

# Run SQLite Database Compiler
python database/init_database.py

# Compile Analytics & BI JSON Files
python python/export_json.py
```

### 2. Launch Local Dev Server
Serve the static web assets locally:
```bash
# Install development dependencies
npm install

# Run Live-Server
npm run dev
```
Navigate to the served address (defaults to `http://127.0.0.1:5500`) inside your web browser.

---

## ⚙️ Configuration (`config.js`)
Configured defaults are set inside `assets/js/services/config.js`:
- `DATA_SOURCE`: Set to `"json"` for production data, or `"mock"` for static fallbacks.
- `JSON_PATHS`: Specifies target mapping names.
- `CACHE_EXPIRY_MS`: In-memory caching TTL (defaults to `300000` ms).
