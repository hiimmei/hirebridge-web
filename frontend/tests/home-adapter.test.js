import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeJob,normalizeCompany} from '../src/api/homeAdapter.js';
test('snake case job response maps to UI',()=>{const j=normalizeJob({id:1,salary_min:5000000,salary_max:10000000,level:'INTERN',work_type:'REMOTE',skills:['JS'],company:{id:2,name:'Example'}});assert.equal(j.salaryMin,5000000);assert.equal(j.level,'intern');assert.equal(j.workType,'remote');assert.equal(j.skills[0].name,'JS');assert.equal(j.company.verified,false);});
test('missing skills and company are safe',()=>{const j=normalizeJob({id:1});assert.deepEqual(j.skills,[]);assert.equal(j.company,null);});
test('approved company is verified',()=>assert.equal(normalizeCompany({verify_status:'APPROVED'}).verifiedStatus,'verified'));
