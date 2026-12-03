import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const schema=JSON.parse(readFileSync(new URL('../docs/adichimp/PRODUCTION_BRIEF.schema.json',import.meta.url),'utf8'));
test('rules commit is optional and accepts only full lowercase Git hashes',()=>{
 const context=schema.properties.context;
 assert.deepEqual(context.required,['version','sourceHash']);
 assert.equal(context.additionalProperties,false);
 const field=context.properties.repositoryCommit;
 assert.equal(field.type,'string');
 const pattern=new RegExp(field.pattern);
 assert.ok(pattern.test('0123456789abcdef0123456789abcdef01234567'));
 for(const invalid of ['abc','A'.repeat(40),'g'.repeat(40),'a'.repeat(41),'a'.repeat(39)])assert.equal(pattern.test(invalid),false);
});
