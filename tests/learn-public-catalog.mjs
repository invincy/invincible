import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {TOPICS,topicCard} from '../learn/geography/catalog.js';
test('public Learn cards have real cover paths, unique IDs and explicit published or planned status',()=>{
 assert.equal(new Set(TOPICS.map(t=>t.id)).size,TOPICS.length);
 for(const t of TOPICS){
  assert.ok(existsSync(new URL(t.image,new URL('../learn/',import.meta.url))));
  const html=topicCard(t);
  assert.ok(t.href?html.startsWith('<a '):html.startsWith('<article '));
  assert.ok(!html.includes('creator/'));
 }
});
test('catalog rejects private or remote locations and escapes editorial text',()=>{
 const t=TOPICS[0];
 for(const href of ['../creator/','?part=1','https://example.com','./geography/../creator/'])assert.throws(()=>topicCard({...t,href}),/public/);
 assert.throws(()=>topicCard({...t,image:'https://example.com/private.jpg'}),/public/);
 assert.match(topicCard({...t,title:'<script>test</script>'}),/&lt;script&gt;/);
});
