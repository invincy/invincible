import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const scope={Intl,Date};vm.createContext(scope);vm.runInContext(readFileSync('lic/shared/plan-setup.js','utf8'),scope);
const age=(text,date)=>JSON.parse(JSON.stringify(scope.LICPlanSetup.birthAge(text,new Date(date+'T00:00:00Z'))));
test('DOB supports compact Indian entry and explicit separators without locale guessing',()=>{
 const expected=age('21051993','2026-12-16');assert.equal(expected.completed,33);assert.equal(expected.nearest,34);
 for(const text of ['21/05/1993','21 05 1993','21-05-1993','1993-05-21'])assert.deepEqual(age(text,'2026-12-16'),expected);
});
test('DOB rejects impossible, future, incomplete and ambiguous dates',()=>{
 for(const text of ['31021993','29021993','210593','20270101','05/21/1993','junk',''])assert.throws(()=>age(text,'2026-12-16'));
});
test('completed and nearest birthday handle birthday boundaries and leap-day births',()=>{
 assert.equal(age('16121993','2026-12-15').completed,32);
 assert.equal(age('16121993','2026-12-16').completed,33);
 assert.equal(age('29022000','2025-02-28').completed,25);
 assert.equal(age('21051993','2026-06-01').nearest,33);
});
