import test from 'node:test';
import assert from 'node:assert/strict';
import {execute,autoMapping,makeSample,parseCSV,parseInput,csv,defaultRules} from '../src/engine.mjs';
test('sample pipeline accounts for every order and enriches records',()=>{
 const s=makeSample();const run=execute(s,autoMapping(s[0].rows),defaultRules);
 assert.equal(run.total,1264);assert.equal(run.accepted+run.rejected,run.total);assert.ok(run.rejected>0);
 assert.ok(run.rows.every(r=>r.region!=='Unmapped'&&r.product!=='Unmapped'));
 assert.equal(new Set(run.rows.map(r=>r.order_id)).size,run.accepted);
 assert.ok(run.counts.duplicate>0);assert.ok(run.counts.missing>0);assert.ok(run.counts.type>0);
 console.log('Sample: '+run.accepted+' accepted '+run.rejected+' quarantine. Quality '+run.quality+'%.');
});
test('CSV quoted delimiters and newline; rejects invalid column counts',()=>{
 assert.deepEqual(parseCSV('name,notes\r\n"A, B","Line 1\nLine 2"'),[{name:'A, B',notes:'Line 1\nLine 2'}]);
 assert.throws(()=>parseCSV('a,b\n1'));assert.throws(()=>parseCSV('a,a\n1,2'));
 assert.throws(()=>parseCSV('a\n"unclosed'));
});
test('mapping supports alternate column names, validates duplicates and bad dates',()=>{
 const rows=[{id:'A',customer:'C',sku:'P',qty:'2',total:'15.50',date:'2026-01-02',ccy:'sar'},{id:'A',customer:'C',sku:'P',qty:'2',total:'15.50',date:'2026-01-02',ccy:'SAR'},{id:'B',customer:'C',sku:'P',qty:'0',total:'-1',date:'2026-02-30',ccy:'SAR'}];
 const r=execute([{kind:'orders',rows}],autoMapping(rows),defaultRules);assert.equal(r.accepted,1);assert.equal(r.rejected,2);assert.equal(r.rows[0].currency,'SAR');assert.equal(r.rows[0].amount,15.5);
});
test('JSON rejects nested records and CSV exports neutralize spreadsheet formulas',()=>{
 assert.throws(()=>parseInput('[{"nested":{"a":1}}]','x.json'));
 assert.deepEqual(parseInput('{"records":[{"id":1}]}','x.json'),[{id:1}]);
 assert.match(csv([{a:'=CMD()',b:10}]),/"'=CMD\(\)"/);
});
test('rules configuration has actual effect',()=>{
 const s=makeSample();const a=execute(s,autoMapping(s[0].rows),defaultRules);
 const b=execute(s,autoMapping(s[0].rows),{required:false,types:false,unique:false,reference:false});
 assert.ok(b.accepted>a.accepted);assert.equal(b.rejected,0);
});
