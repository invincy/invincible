import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {baseStyle,validateBasemap} from '../creator/map-style-library.js';
import {createDefaultMap} from '../creator/map-defaults.js';
import {compileAnimation,animationBrief} from '../creator/map-animation-import.js';
import {paperPresentation} from '../creator/paper-map.js';

test('Paper uses local geographic data and keeps the existing defaults intact',async()=>{
 const map=createDefaultMap({basemap:{id:'paper'}});
 validateBasemap(map);
 assert.equal(map.visual.terrain.enabled,false);
 const style=await baseStyle(map);
 for(const [key,type] of [['land','MultiPolygon'],['waterways','MultiLineString']]){
  const data=JSON.parse(await readFile(new URL(style.sources[key].data),'utf8'));
  assert.equal(data.type,type);
  assert.ok(data.coordinates.length);
 }
 assert.ok(style.layers.some(l=>l.id==='atlas-grid'));
 assert.equal(createDefaultMap().basemap.id,'satellite');
 assert.ok(!(await baseStyle(createDefaultMap({basemap:{id:'physical'}}))).sources.waterways);
 const before=structuredClone(map.presentation);
 assert.equal(paperPresentation(map.presentation).uppercase,false);
 assert.deepEqual(map.presentation,before);
});

test('Paper animation import defaults to flat terrain and preserves the input',()=>{
 const plan={format:'invincible-map-animation',version:1,duration:4,aspectRatio:'16:9',basemap:'paper',camera:[{time:0,center:[80,19],zoom:4,pitch:0,bearing:0}],layers:[]};
 const map=compileAnimation({scenes:[]},plan).project.historicalMap;
 assert.equal(map.basemap.id,'paper');
 assert.equal(map.visual.terrain.enabled,false);
 assert.equal(plan.terrain,undefined);
 assert.match(animationBrief(),/paper/);
});
