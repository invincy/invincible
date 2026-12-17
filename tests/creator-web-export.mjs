import test from 'node:test';
import assert from 'node:assert/strict';
import {webChapters,playerPage,checkAudio} from '../creator/video-studio/web-export.mjs';
const scenes=[0,4,8,12].map(startSeconds=>({startSeconds,notes:'private-draft'}));
test('selected pair and review cutoff',()=>{
 assert.deepEqual(webChapters({startSeconds:4,timeline:{duration:8,scenes}}),[0,4]);
 assert.deepEqual(webChapters({timeline:{duration:6,scenes}}),[0,4]);
});
test('page exposes no draft metadata or executable title',()=>{
 const page=playerPage({title:'</title><script>alert(1)</script>',times:[0,4],scenes},'data:video/mp4;base64,AA==');
 assert.doesNotMatch(page,/private-draft|<script>alert/);
 assert.match(page,/data-time="4"/);
 assert.throws(()=>playerPage({times:[1]},'https://example.com'));
});
test('missing audio and large exports are never reported as verified',async()=>{
 assert.match(await checkAudio({},1,false),/No audio/);
 assert.match(await checkAudio({},181,true),/skipped/);
});
test('interactive controls and history are included in the offline file',()=>{
 const html=playerPage({title:'Review',times:[0,3,12]},'data:video/mp4;base64,AA==');
 for(const id of ['back','toggle','prev','next','open','share','download','list']){
  assert.equal(html.split('id="'+id+'"').length,2);
 }
 assert.match(html,/window.onpopstate/);
 assert.doesNotMatch(html,/<script src=|<link rel="stylesheet"/);
 assert.doesNotThrow(()=>new Function(html.match(/<script>([\s\S]+)<\/script>/)[1]));
});
