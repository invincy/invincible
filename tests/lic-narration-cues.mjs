import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FLEXI_TIMING,PREMIUM_TIMING,LEGACY_FLEXI_TIMING} from '../lic/jeevan-utsav/flexi-timing.mjs';
import {revisedAudio} from '../lic/jeevan-utsav/revised-audio.mjs';
const base=new URL('../lic/jeevan-utsav/',import.meta.url);
const alignment=JSON.parse(readFileSync(new URL('audio/flow-alignment-v7.json',base),'utf8')).recordings;
const manifest=JSON.parse(readFileSync(new URL('audio/flow-recordings-v7.json',base),'utf8'));
const hash=path=>createHash('sha256').update(readFileSync(new URL(path,base))).digest('hex');

for(const lang of ['hi','gu']){
 test(lang+': withdrawal starts on the measured goal word, after annual growth',()=>{
  const measured=alignment[lang+'-flexi'],clock=FLEXI_TIMING[lang];
  assert.equal(hash('audio/'+measured.source),measured.sha256,'Cue sheet belongs to the original MP3');
  assert.ok(Math.abs(clock.duration-measured.duration)<.002);
  clock.goals.forEach((cue,i)=>{
   const word=measured.words.find(w=>w.word===['Travel','Family','Business'][i]);
   assert.equal(cue.drawStart,word.start);
   assert.ok(word.score>.4,'Goal cue is supported by acoustic alignment');
   assert.ok(cue.growStart<cue.growEnd&&cue.growEnd<cue.drawStart&&cue.drawStart<cue.drawEnd&&cue.drawEnd<cue.holdEnd);
   if(i)assert.equal(cue.growStart,clock.goals[i-1].holdEnd);
  });
  assert.equal(clock.goals.at(-1).holdEnd,clock.duration);
  assert.equal(revisedAudio[lang]['experience-flexi'],'audio/v8-'+lang+'-experience-flexi.mp3');
  assert.notEqual(clock.duration,LEGACY_FLEXI_TIMING[lang].duration,'Custom clean recording keeps its separate clock');
 });
 test(lang+': premium cues and active source match the new recording',()=>{
  const measured=alignment[lang+'-premium'],clock=PREMIUM_TIMING[lang];
  assert.equal(hash('audio/'+measured.source),measured.sha256);
  assert.ok(Math.abs(clock.duration-measured.duration)<.002);
  assert.equal(clock.times[1],measured.sentences[1].start);
  assert.equal(revisedAudio[lang][3],'audio/v7-'+lang+'-3.mp3');
 });
}
test('Final mixed assets retain original speed and have committed checksums',()=>{
 for(const row of manifest.records){
  const r=row.recording;
  assert.equal(r.playbackRate,1);assert.equal(r.finalSpeed,1.2);assert.equal(r.speedApplied,true);
  assert.equal(hash('audio/'+r.presentationPath),r.presentationSha256);
 }
});
