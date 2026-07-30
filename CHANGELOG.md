# Changelog

All notable changes to the BankLens platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-07-31
### Added
- Dedicated **Account Settings View** (`settings.html`) with density selectors, color themes, landing views, and local preferences cache purges.
- Dedicated **Executive User Profile View** (`profile.html`) detailing credentials, authorized database scopes, and logs tables.
- Spotlight global query search index dropdowns underneath the navbar search bar.
- Interactive multi-dimensional client-side filtering dropdown selectors.
- HTML report template (`report-template.html`) formatted for PDF print/downloads.
- Business Intelligence Engine (`insights.py`) executing automated rule-based risk classifiers, personas mapping, and strategic action registers.
- Dynamic data integration services pipeline compiling SQLite query tables.
- Preprocessing pipelines (`preprocess.py`) for data cleanup.

### Fixed
- Fixed positioning of search SVG icons inside navbar input boxes.
- Fixed button hover text visibility issues on landing pages.

## [0.5.0] - 2026-07-15
### Added
- Decoupled presenter rendering engines (`kpiRenderer.js`, `chartRenderer.js`, `tableRenderer.js`).
- Structured in-memory cache helpers (`cacheService.js`) and fetch services (`jsonService.js`).
- Mock KPIs, data timeline feeds, and charts dashboards.
