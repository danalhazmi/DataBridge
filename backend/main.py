from pathlib import Path
from contextlib import contextmanager
from typing import Literal, Any
import json, os, sqlite3
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator
from .engine import run_pipeline

ROOT = Path(__file__).resolve().parents[1]
DB = Path(os.getenv("DATABRIDGE_DB", str(ROOT / "data" / "databridge.sqlite3")))
DATABASE_URL = os.getenv("DATABASE_URL")
app = FastAPI(title="DataBridge API", version="1.0.0", description="Bounded order integration and validation.")
class Source(BaseModel):
    kind: Literal["orders","customers","products"]
    rows: list[dict[str, Any]] = Field(max_length=10000)
    @field_validator("rows")
    @classmethod
    def flat(cls, rows):
        for r in rows:
            if len(r)>100 or any(v is not None and not isinstance(v,(str,int,float,bool)) for v in r.values()):
                raise ValueError("Only flat records with at most 100 fields are supported")
        return rows
class RunRequest(BaseModel):
    sources: list[Source] = Field(min_length=1,max_length=3)
    mapping: dict[str,str]
    rules: dict[str,bool]

@app.middleware("http")
async def limit_body(request: Request, call_next):
    if request.method == "POST":
        length=request.headers.get("content-length")
        if length is None or not length.isdigit() or int(length)>10_000_000:
            return JSONResponse({"detail":"Request must be under 10 MB."},status_code=413)
    return await call_next(request)

@contextmanager
def connection():
    if DATABASE_URL:
        import psycopg
        with psycopg.connect(DATABASE_URL) as conn:
            yield conn, "%s"
    else:
        DB.parent.mkdir(parents=True,exist_ok=True)
        conn=sqlite3.connect(DB,timeout=10)
        try:
            with conn: yield conn, "?"
        finally: conn.close()

def persist(run):
    with connection() as (conn,p):
        conn.execute("CREATE TABLE IF NOT EXISTS pipeline_runs (id TEXT PRIMARY KEY, started_at TEXT, total INTEGER, accepted INTEGER, rejected INTEGER, quality REAL, duration_ms INTEGER, status TEXT)")
        conn.execute("CREATE TABLE IF NOT EXISTS integrated_orders (run_id TEXT NOT NULL, row_num INTEGER NOT NULL, order_id TEXT, customer_id TEXT, product_id TEXT, quantity REAL, amount REAL, order_date TEXT, currency TEXT, region TEXT, segment TEXT, product TEXT, category TEXT, PRIMARY KEY(run_id,row_num))")
        conn.execute("CREATE TABLE IF NOT EXISTS rejected_orders (run_id TEXT NOT NULL, row_num INTEGER NOT NULL, order_id TEXT, reason TEXT, payload TEXT, PRIMARY KEY(run_id,row_num))")
        conn.execute(f"INSERT INTO pipeline_runs VALUES ({','.join([p]*8)})",tuple(run[k] for k in ("id","started_at","total","accepted","rejected","quality","duration_ms","status")))
        cur=conn.cursor()
        cur.executemany(f"INSERT INTO integrated_orders VALUES ({','.join([p]*13)})",[(run["id"],i,*[r.get(k) for k in ("order_id","customer_id","product_id","quantity","amount","order_date","currency","region","segment","product","category")]) for i,r in enumerate(run["rows"],1)])
        cur.executemany(f"INSERT INTO rejected_orders VALUES ({','.join([p]*5)})",[(run["id"],r["source_row"],r["order_id"],r["reason"],json.dumps(r,ensure_ascii=False)) for r in run["issues"]])

@app.get("/api/health")
def health():
    return {"status":"ok","engine":"Python","destination":"PostgreSQL" if DATABASE_URL else "SQLite"}
@app.post("/api/run")
def run(req: RunRequest):
    try:
        if len({s.kind for s in req.sources})!=len(req.sources): raise ValueError("Only one source per role.")
        result=run_pipeline([s.model_dump() for s in req.sources],req.mapping,req.rules)
        persist(result)
        return result
    except ValueError as exc: raise HTTPException(400,str(exc)) from exc
    except Exception as exc:
        raise HTTPException(500,"Pipeline or SQL destination failed. Check server logs and database configuration.") from exc

if (ROOT/"dist").is_dir():
    app.mount("/", StaticFiles(directory=ROOT/"dist",html=True),name="web")
else:
    @app.get("/")
    def home(): return {"message":"Build the frontend with npm run build. API docs at /docs."}
