import test from 'node:test';
import assert from 'node:assert/strict';
import {openingMarkup, openingFrame, openingCopy} from '../lic/jeevan-utsav/opening.mjs';
import {readFileSync} from 'node:fs';
const scripts=JSON.parse(readFileSync(new URL('../lic/jeevan-utsav/audio/opening-scripts.json',import.meta.url)));
test('both language variants show four individually labelled English aspirations',()=>{
 for(const language of ['gu','hi']){
  const html=openingMarkup(language,'<svg/>');
  assert.equal((html.match(/class="chapter-panel/g)||[]).length,4);
  for(const goal of ['Career','Family','Business','Travel'])assert.ok(html.includes('class="chapter-name">'+goal));
  assert.ok(html.includes(openingCopy[language].headline));
  assert.equal(scripts[language],openingCopy[language].script);
 }
});
test('four photos reveal before the reserve takes over',()=>{
 const props={};const el={style:{setProperty(k,v){props[k]=+v}}};
 openingFrame(el,0);assert.equal(props['--reserve-in'],0);
 openingFrame(el,.49);assert.equal(props['--photos-out'],1);assert.equal(props['--travel-in'],1);
 openingFrame(el,1);assert.equal(props['--photos-out'],0);assert.equal(props['--reserve-in'],1);
});
