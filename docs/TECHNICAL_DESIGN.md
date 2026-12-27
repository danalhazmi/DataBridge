# DataBridge architecture

## System boundaries

- React + TypeScript and React Flow for client-side interaction.
- WebGL Three.js procedural topology; a Canvas software 3D renderer is used when WebGL is unavailable.
- Browser mode processes CSV and flat JSON in memory, with no upload to a server and no shared database. Reload resets session state.
- Python mode automatically activates when the same-origin health endpoint reports a Python engine. POST /api/run executes validation and transformation using Python and Pandas, then commits results to a SQL destination in a transaction.
- SQLite works without additional services. PostgreSQL is optional via DATABASE_URL or Docker Compose; local SQLite is the verified destination. The hosted static demo does not connect to SQL.

## Logical data flow
Orders (fact records), customer and product reference data → Extract → Validate → Transform → Load.
One source per role. The visual editor supports repositioning stages and deleting/reconnecting required sequential links; it is not an arbitrary DAG execution platform. Rules and schema mapping affect real computation. The execution engine validates all records, standardizes order fields, converts numeric values, enriches via exact reference joins, and isolates invalid rows. Date values must use valid ISO YYYY-MM-DD; currency is an uppercase three-letter code, not converted by exchange rates. Duplicates are checked against earlier accepted records. Rule counts may overlap.

## SQL destination
```
pipeline_runs      (id PK, started_at, total, accepted, rejected, quality, duration_ms, status)
integrated_orders  (run_id, row_num PK, order_id, customer_id, product_id, quantity, amount,
                    order_date, currency, region, segment, product, category)
rejected_orders    (run_id, row_num PK, order_id, reason, payload)
```
All three inserts share a transaction. Accepted and quarantine outputs are returned to the executing requester. SQL writes are local/optional, not exposed through public read endpoints. UI history is session-scoped; the SQL records persist locally. No automatic scheduler, arbitrary REST connectors, production authentication, live business systems, or warehouse management portal are included. Files are restricted to 5 MB per source, 10,000 records, flat fields; API requests to 10 MB. Do not expose the local write API publicly without authentication, stricter quotas, and appropriate data retention controls.

## Reproducible checks
```bash
npm ci
npm test
npm run build
python -m pip install -r requirements.txt httpx
python -m unittest discover -s tests -p 'test_*.py'
```

## Deployment
GitHub Pages hosts the compiled browser mode using .github/workflows/pages.yml. The same dist is served by FastAPI locally. Dockerfile builds both layers; compose.yaml supplies PostgreSQL for a local containerized environment.
