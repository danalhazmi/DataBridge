<p align="center">
  <img src="assets/databridge-banner.webp" width="100%" alt="DataBridge Enterprise Data Integration & Quality Platform">
</p>

<h1 align="center">DATABRIDGE</h1>

<p align="center">
  <strong>Enterprise Data Integration & Quality Platform</strong>
</p>

<p align="center">
  An interactive data engineering workspace for integrating source data, mapping schemas, validating records, transforming datasets, and visualizing data infrastructure.
</p>

<p align="center">
  <a href="https://danalhazmi.github.io/DataBridge/">
    <strong>VIEW INTERACTIVE PLATFORM →</strong>
  </a>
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
3. How can processing results and the integration flow be presented in a clear operational workspace?

<br>

---

## 02 | SYSTEM CAPABILITIES

The platform organizes the integration lifecycle into a series of connected operational views, from source ingestion and schema mapping to validation, execution and record inspection.

| Area | Capability |
|---|---|
| **Operations Overview** | Review execution volumes, acceptance rates, quality findings and recent runs |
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

## 03 | PLATFORM INTERFACE

### Product Website

An introduction to the integration workflow and interactive workspace.

<p align="center">
  <img src="assets/01-landing.webp" width="75%" alt="DataBridge product website">
</p>

<br>

### Operations Overview

Key processing metrics, quality distribution and pipeline summary, calculated from execution results.

<p align="center">
  <img src="assets/02-operations-overview.webp" width="75%" alt="Operations overview">
</p>

<br>

### Data Sources

Source inventory, file inspection and dataset imports.

<p align="center">
  <img src="assets/03-data-sources.webp" width="75%" alt="Data sources">
</p>

<br>

### Pipeline Studio

An interactive editor for the supported sequential extraction, validation, transformation and loading workflow.

<p align="center">
  <img src="assets/04-pipeline-studio.webp" width="75%" alt="Pipeline studio">
</p>

<br>

### 3D Architecture

An interactive 3D representation of the integration architecture, with stage inspection, rotation, zoom and camera controls. The visualization represents the logical workflow rather than a connection to live physical infrastructure.

<p align="center">
  <img src="assets/05-architecture-3d.webp" width="75%" alt="3D integration architecture">
</p>

<p align="center">
  <img src="assets/11-architecture-focus.webp" width="75%" alt="Focused inspection of the validation stage">
</p>

<br>

### Schema Mapping

Source-to-target mappings for order records.

<p align="center">
  <img src="assets/06-schema-mapping.webp" width="75%" alt="Schema mapping">
</p>

<br>

### Data Quality

Validation outcomes, rule findings and quarantined data.

<p align="center">
  <img src="assets/07-data-quality.webp" width="75%" alt="Data quality">
</p>

<br>

### Data Explorer

Integrated order records and rejected-record inspection.

<p align="center">
  <img src="assets/08-data-explorer.webp" width="75%" alt="Data explorer">
</p>

<br>

### Execution History

Recent runs and processing summaries.

<p align="center">
  <img src="assets/09-execution-history.webp" width="75%" alt="Execution history">
</p>

<br>

---

## 04 | PIPELINE RESULTS & DATA QUALITY

The bundled synthetic scenario begins with **1,264 order records**. With default mapping and validation settings, the tested engines accept **1,216 records** and quarantine **48 records** — an acceptance rate of approximately **96.2%**. These values are reproducible sample results, not live enterprise performance metrics.

The example uses **120 customer reference records** and **24 product reference records** to validate and enrich order transactions.

| Validation rule | Records flagged |
|---|---:|
| Missing required fields | 19 |
| Invalid data types or values | 15 |
| Duplicate order IDs | 14 |
| Unmatched reference records | 19 |

A record may be flagged by multiple rules. As a result, the rule counts overlap and do not sum to the number of quarantined orders.

Valid records are standardized, converted to numeric values where applicable, and enriched with customer region and segment, product name and category. Rejected records retain their validation reasons for inspection and export.

In Python mode, a SQL transaction persists the run summary and both result sets. In browser mode, processing takes place in the active browser session, with CSV export for retention.

<br>

---

## 05 | ARCHITECTURE & DATA MODEL

The integration architecture connects order transactions with customer and product reference datasets through a defined extract, validate, transform and load workflow.

<p align="center">
  <img src="assets/10-system-architecture-diagram.png" width="80%" alt="DataBridge system architecture and logical integration flow">
</p>

The local database separates execution metadata from accepted and quarantined records.

| Table | Purpose |
|---|---|
| **pipeline_runs** | Run identifier, execution time, record counts, acceptance rate and status |
| **integrated_orders** | Standardized order attributes and joined customer and product reference fields |
| **rejected_orders** | Rejected source records, row identifiers and validation reasons |

The run identifier connects the integrated and rejected datasets to the corresponding execution. The local engine persists these records in a single SQL transaction.

### Technology stack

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
├── assets/
│   ├── databridge-banner.webp
│   ├── 01-landing.webp
│   ├── 02-operations-overview.webp
│   ├── 03-data-sources.webp
│   ├── 04-pipeline-studio.webp
│   ├── 05-architecture-3d.webp
│   ├── 06-schema-mapping.webp
│   ├── 07-data-quality.webp
│   ├── 08-data-explorer.webp
│   ├── 09-execution-history.webp
│   ├── 10-system-architecture-diagram.png
│   └── 11-architecture-focus.webp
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

Try the [public interactive platform](https://danalhazmi.github.io/DataBridge/), or run the complete local Python workspace below.

### Windows

Clone or download the repository, open DataBridge in VS Code, and double-click `start-windows.bat`, or use:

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

The [public interactive platform](https://danalhazmi.github.io/DataBridge/) is published on GitHub Pages from the `gh-pages` deployment branch. The optional GitHub Actions workflow supports future automated builds if the publishing source is switched to Actions. The browser version processes data locally in memory without connecting to the SQL server. For more details, see the [Arabic guide](docs/START_HERE_AR.md).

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
