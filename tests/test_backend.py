import os, tempfile, sqlite3, unittest
from pathlib import Path
from fastapi.testclient import TestClient
import backend.main as api
from backend.engine import run_pipeline,FIELDS

def request():
    base=dict(order_id="A",customer_id="C",product_id="P",quantity="2",amount="20.50",order_date="2026-01-12",currency="sar")
    return dict(sources=[dict(kind="orders",rows=[base,dict(base),dict(base,order_id="B",amount="invalid"),dict(base,order_id="D",customer_id="missing")]),dict(kind="customers",rows=[dict(customer_id="C",region="Western",segment="Enterprise")]),dict(kind="products",rows=[dict(product_id="P",product="Sensor",category="Hardware")])],mapping={k:k for k in FIELDS},rules=dict(required=True,types=True,unique=True,reference=True))
class TestBackend(unittest.TestCase):
    def test_engine(self):
        r=run_pipeline(**request())
        self.assertEqual(r["total"],4)
        self.assertEqual(r["accepted"],1)
        self.assertEqual(r["rejected"],3)
        self.assertEqual(r["rows"][0]["region"],"Western")
        self.assertEqual(r["rows"][0]["currency"],"SAR")
        self.assertEqual(r["counts"],dict(missing=0,type=1,duplicate=1,reference=1))
    def test_storage(self):
        with tempfile.TemporaryDirectory() as td:
            old_db,old_url=api.DB,api.DATABASE_URL
            api.DB=Path(td)/"test.sqlite3";api.DATABASE_URL=None
            try:
                with TestClient(api.app) as client:
                    self.assertEqual(client.get("/api/health").json()["destination"],"SQLite")
                    response=client.post("/api/run",json=request())
                    self.assertEqual(response.status_code,200,response.text)
                    r=response.json()
                    with sqlite3.connect(api.DB) as c:
                        self.assertEqual(c.execute("select count(*) from integrated_orders").fetchone()[0],1)
                        self.assertEqual(c.execute("select count(*) from rejected_orders").fetchone()[0],3)
                        self.assertEqual(c.execute("select quality from pipeline_runs").fetchone()[0],25)
                    bad=request();bad["sources"]=[dict(kind="orders",rows=[{"bad": {"nested":1}}])]
                    self.assertEqual(client.post("/api/run",json=bad).status_code,422)
            finally:api.DB,api.DATABASE_URL=old_db,old_url
if __name__=="__main__": unittest.main()
