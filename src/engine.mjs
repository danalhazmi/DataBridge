// Deterministic, bounded browser ETL. No network, no credentials, no real customer data.
export const LIMIT = 10000;
export const REQUIRED = ['order_id','customer_id','product_id','quantity','amount','order_date','currency'];
export const STAGES = ['Extract','Validate','Transform','Load'];
export const fields = {
  order_id:['order_id','order','orderid','id','transaction_id'],customer_id:['customer_id','customer','customerid','client_id'],
  product_id:['product_id','sku','product','productid','item_id'],quantity:['quantity','qty','units'],
  amount:['amount','total','sales','revenue','value'],order_date:['order_date','date','created_at','transaction_date'],
  currency:['currency','currency_code','ccy']
};
export function makeSample(){
 const customers=Array.from({length:120},(_,i)=>({customer_id:'C'+String(i+1).padStart(4,'0'),segment:['Enterprise','Mid-market','Retail'][i%3],region:['Western','Central','Eastern','Northern'][i%4]}));
 const products=Array.from({length:24},(_,i)=>({product_id:'P'+String(i+1).padStart(3,'0'),product:['Industrial sensor','Network gateway','Control module','Power supply','Optical transceiver','Edge controller'][i%6]+' '+(Math.floor(i/6)+1),category:['Hardware','Components','Infrastructure'][i%3]}));
 const orders=Array.from({length:1248},(_,i)=>({order_id:'ORD-'+String(10001+i),customer_id:customers[(i*7)%120].customer_id,product_id:products[(i*5)%24].product_id,quantity:String(1+i%9),amount:((25+(i*137)%4400)/3).toFixed(2),order_date:'2026-12-'+String(1+i%26).padStart(2,'0'),currency:'SAR'}));
 for(let i=0;i<18;i++)orders[i*23+5].customer_id='';
 for(let i=0;i<9;i++)orders[i*37+12].amount='invalid';
 for(let i=0;i<5;i++)orders[i*43+16].order_date='2026-02-31';
 for(let i=0;i<16;i++)orders.push({...orders[100+i*11]});
 return [{id:'orders',name:'Sales orders',type:'CSV',filename:'sales_orders.csv',rows:orders,kind:'orders'},{id:'customers',name:'Customer master',type:'JSON',filename:'customers.json',rows:customers,kind:'customers'},{id:'products',name:'Product catalog',type:'JSON',filename:'products.json',rows:products,kind:'products'}];
}
export function parseCSV(input){
 const s=input.replace(/^\uFEFF/,''); let rows=[], row=[], cell='', q=false, ended=false;
 for(let i=0;i<s.length;i++){const c=s[i]; if(q){if(c==='"'&&s[i+1]==='"'){cell+='"';i++}else if(c==='"'){q=false;ended=true}else cell+=c;continue}
 if(c==='"'&&cell===''){q=true;ended=false;continue} if(c===','){row.push(cell);cell='';ended=false;continue}
 if(c==='\r'||c==='\n'){if(c==='\r'&&s[i+1]==='\n')i++;row.push(cell); if(row.some(x=>x.trim()!==''))rows.push(row);row=[];cell='';ended=false;continue}
 if(ended&&c.trim())throw Error('Unexpected character after a quoted CSV field.');cell+=c;
 }
 if(q)throw Error('Unclosed quoted field.');if(cell!==''||row.length){row.push(cell);if(row.some(x=>x.trim()!==''))rows.push(row)}
 const headers=rows.shift()?.map(x=>x.trim());if(!headers?.length||headers.some(x=>!x)||new Set(headers).size!==headers.length)throw Error('CSV headers must be non-empty and unique.');
 if(rows.length>LIMIT)throw Error('Maximum 10,000 records per source.');
 return rows.map((r,i)=>{if(r.length!==headers.length)throw Error('Column count mismatch on CSV row '+(i+2)); return Object.fromEntries(headers.map((h,j)=>[h,r[j]]))});
}
export function parseInput(text,filename){
 if(text.length>5_000_000)throw Error('Files must be smaller than 5 MB.');
 if(filename.toLowerCase().endsWith('.csv'))return parseCSV(text);
 if(!filename.toLowerCase().endsWith('.json'))throw Error('Choose a CSV or JSON file.');
 const obj=JSON.parse(text.replace(/^\uFEFF/,'')); const rows=Array.isArray(obj)?obj:obj.records;
 if(!Array.isArray(rows)||rows.length>LIMIT||rows.some(x=>!x||Array.isArray(x)||typeof x!=='object'||Object.values(x).some(v=>v!==null&&typeof v==='object')))throw Error('JSON must contain up to 10,000 flat objects.');
 return rows;
}
export const defaultRules={required:true,types:true,unique:true,reference:true};
const norm=s=>String(s??'').trim();
export function autoMapping(rows){
 const headers=[...new Set(rows.slice(0,100).flatMap(Object.keys))];
 return Object.fromEntries(REQUIRED.map(k=>[k,headers.find(h=>fields[k].includes(h.toLowerCase().trim()))??'']));
}
const validDate=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return !isNaN(+d)&&d.toISOString().slice(0,10)===s};
const number=s=>s!==''&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)&&Number.isFinite(Number(s));
export function execute(sources,mapping, rules=defaultRules){
 const start=performance.now(), order=sources.find(s=>s.kind==='orders'), customers=sources.find(s=>s.kind==='customers'),products=sources.find(s=>s.kind==='products');
 if(!order)throw Error('Add an order source first.');
 if(order.rows.length>LIMIT)throw Error('Maximum 10,000 order records.');
 let accepted=[], rejected=[],seen=new Set(), counts={missing:0,type:0,duplicate:0,reference:0};
 const cm=new Map((customers?.rows??[]).map(r=>[norm(r.customer_id),r])),pm=new Map((products?.rows??[]).map(r=>[norm(r.product_id),r]));
 order.rows.forEach((raw,i)=>{
  const r=Object.fromEntries(REQUIRED.map(k=>[k,norm(raw[mapping[k]])]));
  r.currency=r.currency.toUpperCase();
  let errors=[];if(rules.required&&REQUIRED.some(k=>r[k]==='')){errors.push('Missing required field');counts.missing++}
  if(rules.types&&(!number(r.amount)||Number(r.amount)<0||!number(r.quantity)||!Number.isInteger(Number(r.quantity))||Number(r.quantity)<=0||!validDate(r.order_date)||!/^[A-Z]{3}$/.test(r.currency))){errors.push('Invalid type or value');counts.type++}
  if(rules.unique&&r.order_id&&seen.has(r.order_id)){errors.push('Duplicate order ID');counts.duplicate++}
  if(rules.reference&&((customers&&!cm.has(r.customer_id))||(products&&!pm.has(r.product_id)))){errors.push('Unmatched reference');counts.reference++}
  if(errors.length){rejected.push({...r,source_row:i+1,reason:errors.join('; ')});return}
  if(r.order_id)seen.add(r.order_id);
  const c=cm.get(r.customer_id),p=pm.get(r.product_id);
  accepted.push({...r,quantity:number(r.quantity)?Number(r.quantity):null,amount:number(r.amount)?Number(r.amount):null,region:c?.region??'Unmapped',segment:c?.segment??'Unmapped',product:p?.product??'Unmapped',category:p?.category??'Unmapped'});
 });
 const total=order.rows.length, duration=Math.max(1,Math.round(performance.now()-start));
 return {id:'RUN-'+Date.now().toString(36).toUpperCase(),started_at:new Date().toISOString(),total,accepted:accepted.length,rejected:rejected.length,quality:total?Math.round(10000*accepted.length/total)/100:0,counts,rows:accepted,issues:rejected,duration_ms:duration,status:rejected.length?'Completed with exceptions':'Completed',engine:'Browser'};
}
export function csv(rows){if(!rows.length)return '';const keys=[...new Set(rows.flatMap(Object.keys))];const esc=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s)&&typeof v!=='number')s="'"+s;return '"'+s.replaceAll('"','""')+'"'};return [keys.map(esc).join(','),...rows.map(r=>keys.map(k=>esc(r[k])).join(','))].join('\r\n')}
