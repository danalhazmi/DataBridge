"""DataBridge bounded ETL runner. Browser equivalent: src/engine.mjs."""
from datetime import date, datetime, timezone
from time import perf_counter
from uuid import uuid4
import math
import re
import pandas as pd

FIELDS = ("order_id","customer_id","product_id","quantity","amount","order_date","currency")
NUM = re.compile(r"^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$", re.ASCII)
def norm(value):
    if value is None: return ""
    return str(value).strip()
def num(value):
    try: return bool(NUM.fullmatch(value)) and math.isfinite(float(value))
    except (ValueError, TypeError): return False
def valid_date(value):
    try: return bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}", value, re.ASCII)) and date.fromisoformat(value).isoformat() == value
    except ValueError: return False

def run_pipeline(sources, mapping, rules):
    start = perf_counter()
    sources = {s["kind"]: s["rows"] for s in sources}
    if "orders" not in sources: raise ValueError("Add an order source first.")
    records = sources["orders"]
    if len(records) > 10000: raise ValueError("Maximum 10,000 order records.")
    cm = {norm(r.get("customer_id")):r for r in sources.get("customers", [])}
    pm = {norm(r.get("product_id")):r for r in sources.get("products", [])}
    seen=set(); accepted=[]; rejected=[]
    counts = dict(missing=0, type=0, duplicate=0, reference=0)
    for i,raw in enumerate(records,1):
        r = {k:norm(raw.get(mapping.get(k,""))) for k in FIELDS}
        r["currency"]=r["currency"].upper()
        errors=[]
        if rules.get("required",True) and any(not r[k] for k in FIELDS):
            errors.append("Missing required field");counts["missing"]+=1
        if rules.get("types",True) and (not num(r["amount"]) or float(r["amount"])<0 or not num(r["quantity"]) or not float(r["quantity"]).is_integer() or float(r["quantity"])<=0 or not valid_date(r["order_date"]) or not re.fullmatch("[A-Z]{3}",r["currency"])):
            errors.append("Invalid type or value");counts["type"]+=1
        if rules.get("unique",True) and r["order_id"] and r["order_id"] in seen:
            errors.append("Duplicate order ID");counts["duplicate"]+=1
        if rules.get("reference",True) and (("customers" in sources and r["customer_id"] not in cm) or ("products" in sources and r["product_id"] not in pm)):
            errors.append("Unmatched reference");counts["reference"]+=1
        if errors:
            rejected.append(dict(r,source_row=i,reason="; ".join(errors)));continue
        if r["order_id"]: seen.add(r["order_id"])
        c,p=cm.get(r["customer_id"],{}),pm.get(r["product_id"],{})
        accepted.append(dict(r,quantity=float(r["quantity"]) if num(r["quantity"]) else None,amount=float(r["amount"]) if num(r["amount"]) else None,region=c.get("region","Unmapped"),segment=c.get("segment","Unmapped"),product=p.get("product","Unmapped"),category=p.get("category","Unmapped")))
    # DataFrame conversion keeps destination column order consistent and nulls JSON-safe.
    if accepted:
        df = pd.DataFrame.from_records(accepted)
        accepted = df.astype(object).where(pd.notna(df),None).to_dict(orient="records")
    total=len(records)
    return dict(id="RUN-"+uuid4().hex[:10].upper(),started_at=datetime.now(timezone.utc).isoformat(),total=total,accepted=len(accepted),rejected=len(rejected),quality=round(100*len(accepted)/total,2) if total else 0,counts=counts,rows=accepted,issues=rejected,duration_ms=max(1,round((perf_counter()-start)*1000)),status="Completed with exceptions" if rejected else "Completed",engine="Python")
