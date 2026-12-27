<p align="center">
  <img src="assets/databridge-banner.png" width="100%" alt="DataBridge Enterprise Data Integration & Quality Platform">
</p>

<h1 align="center">DATABRIDGE</h1>

<p align="center">
  <strong>Enterprise Data Integration & Quality Platform</strong>
</p>

<p align="center">
  An interactive data engineering workspace for integrating source data, mapping schemas, validating records, transforming datasets, and visualizing data infrastructure.
</p>

<p align="center">
  <a href="https://danalhazmi.github.io/DataBridge/"><strong>VIEW INTERACTIVE PLATFORM → (after Pages deployment)</strong></a>
</p>

<p align="center">
  <strong>1,264</strong> Sample Orders &nbsp;&nbsp;·&nbsp;&nbsp;
  <strong>1,216</strong> Accepted &nbsp;&nbsp;·&nbsp;&nbsp;
  <strong>48</strong> Quarantined &nbsp;&nbsp;·&nbsp;&nbsp;
  <strong>96.2%</strong> Acceptance
</p>

<br>

---

## 01 | THE CHALLENGE

Enterprise information systems often maintain operational records across separate applications. Before those records can support analytics or downstream workflows, teams must resolve inconsistent schemas, missing values, duplication, invalid data types, and reference mismatches.

DataBridge models this integration process through an executable order pipeline, using order transactions, customer master data, and product reference data as sources.

The project addresses three questions:

1. How can diverse source fields be mapped into a consistent target schema?
2. How can invalid records be identified, explained, and isolated before loading?
3. How can processing results and data lineage be presented in a clear operational workspace?

<br>

---

## 02 | SYSTEM CAPABILITIES

| Area | Capability |
|---|---|
| **Data Sources** | Import CSV and flat JSON, inspect files, assign source roles, and restore example datasets |
| **Pipeline Studio** | Configure and execute a four-stage integration workflow; move nodes and validate required links |
| **Schema Mapping** | Match input columns to canonical order fields and configure mappings |
| **Data Quality** | Check required fields, data types, duplicate IDs and reference integrity; review quarantine reasons |
| **Transformation** | Normalize field values, convert numeric fields and enrich orders with customer and product reference data |
| **Data Explorer** | Inspect accepted and rejected records and export CSV results |
| **3D Architecture** | Rotate, zoom and inspect a conceptual model of the integration stages |
| **Execution History** | Review recent executions in the current workspace session |
| **SQL Destination** | Persist runs, integrated orders and rejected records via FastAPI in local Python mode |

<br>

---

## 03 | PLATFORM

### Product Website

An introduction to the integration workflow and interactive workspace.

<p align="center">
  <img src="assets/db-01-landing.jpg" width="75%" alt="DataBridge product website">
</p>

<br>

### Operations Overview

Key processing metrics, quality trends and pipeline summary, calculated from execution results.

<p align="center">
  <img src="assets/db-02-overview.jpg" width="75%" alt="Operations overview">
</p>

<br>

### Data Sources

Source inventory, file inspection and dataset imports.

<p align="center">
  <img src="assets/db-03-sources.jpg" width="75%" alt="Data sources">
</p>

<br>

### Pipeline Studio

An interactive editor for the supported sequential extraction, validation, transformation and loading workflow.

<p align="center">
  <img src="assets/db-04-pipeline.jpg" width="75%" alt="Pipeline studio">
</p>

<br>

### Schema Mapping

Source-to-target mappings for order records.

<p align="center">
  <img src="assets/db-06-mapping.jpg" width="75%" alt="Schema mapping">
</p>

<br>

### Data Quality

Validation outcomes, rule findings and quarantined data.

<p align="center">
  <img src="assets/db-07-quality.jpg" width="75%" alt="Data quality">
</p>

<br>

### Data Explorer

Integrated order records and rejected-record inspection.

<p align="center">
  <img src="assets/db-08-data-explorer.jpg" width="75%" alt="Data explorer">
</p>

<br>

### 3D Architecture

Interactive procedural infrastructure visualization with stage inspection, camera controls, and a software 3D fallback.

<p align="center">
  <img src="assets/db-05-architecture.jpg" width="75%" alt="3D integration architecture">
</p>

<br>

### Execution History

Recent runs and processing summaries.

<p align="center">
  <img src="assets/db-09-history.jpg" width="75%" alt="Execution history">
</p>

<br>

---

## 04 | DATA QUALITY & EXECUTION

The bundled synthetic scenario begins with **1,264 order records**. With default mapping and validation settings, the tested engines accept **1,216 records** and quarantine **48 records** — an acceptance rate of approximately **96.2%**. These values are reproducible sample results, not live enterprise performance metrics.

The workflow extracts source records, validates and standardizes order attributes, enriches valid orders from customer and product references, and returns accepted and rejected outputs. Multiple rule findings can refer to the same record.

In Python mode, a SQL transaction persists the run summary and both result sets. In browser mode, processing takes place in the active browser session, with CSV export for retention.

<br>

---

## 05 | ARCHITECTURE & TECHNOLOGY

```text
Order transactions ──────┐
Customer reference ──────┼── Extract → Validate → Transform → Load
Product reference ───────┘                  │                 │
                                        Quarantine     Integrated records
```

| Layer | Technology |
|---|---|
| Interface | React, TypeScript, CSS, Vite |
| Pipeline editor | React Flow |
| Architecture visualization | Three.js, WebGL, Canvas software fallback |
| Browser execution | JavaScript |
| Server execution | Python, FastAPI, Pandas |
| Data persistence | SQLite; optional PostgreSQL configuration |
| Delivery | Docker, GitHub Actions, GitHub Pages |

The project includes automated browser-engine and Python API tests. The SQLite destination and browser workflow were verified. PostgreSQL deployment configuration is provided but was not integration-tested.

See [technical design](docs/TECHNICAL_DESIGN.md) for the processing contract and database schema.

<br>

---

## 06 | PROJECT STRUCTURE

```text
DataBridge/
├── assets/                  # Banner and interface screenshots
├── backend/                 # FastAPI, Python ETL, SQL persistence
├── docs/                    # Arabic setup and technical design
├── dist/                    # Prebuilt browser application
├── public/                  # Static assets and fonts
├── samples/                 # Synthetic CSV and JSON inputs
├── src/                     # React, TypeScript, JS execution
├── tests/                   # Engine and API tests
├── .github/workflows/       # CI and browser deployment
├── Dockerfile
├── compose.yaml
├── package.json
├── requirements.txt
├── start-windows.bat
└── README.md
```

<br>

---

## 07 | INSTALLATION & EXECUTION

After GitHub Pages deployment, try the [public interactive platform](https://danalhazmi.github.io/DataBridge/), or run the complete local Python workspace below.

### Windows

Extract the archive, open DataBridge in VS Code, and double-click `start-windows.bat`, or use:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000` and launch the interactive workspace.

### Browser development

```bash
npm ci
npm test
npm run dev
```

### Static deployment

The prebuilt browser application is available on the `gh-pages` deployment branch. Enable GitHub Pages using **Deploy from a branch**, select `gh-pages` and `/ (root)`, then save. The optional GitHub Actions workflow supports future automated builds if you switch the publishing source. The browser version processes data locally in memory without connecting to the SQL server. For more details, see the [Arabic guide](docs/START_HERE_AR.md).

### Project scope

DataBridge is an AI-assisted portfolio prototype with synthetic example inputs and real processing logic. External ERP, CRM and production warehouse connectors, shared accounts, automated scheduling and production security controls are outside the current scope.

<br>

---

<p align="center">
  <strong>Designed & Developed by Dana Alhazmi</strong>
</p>

<p align="center">
  Data Integration · Data Engineering · Systems Architecture · Full-Stack Development · 3D Visualization
</p>
