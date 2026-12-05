import test from 'node:test';import assert from 'node:assert/strict';
import {compileAnimation} from '../creator/map-animation-import.js';
import {scenePackage,appendScenePackage} from '../creator/map-editor-model.js';
import {validateMap} from '../creator/history-model.js';
import {drawLocationMarker} from '../creator/map-markers.js';
import {labelFlagAt,labelFlagInset} from '../creator/map-label-layout.js';
const plan=()=>({format:'invincible-map-animation',version:1,duration:3,layers:[{id:'city',type:'label',name:'City',position:[77,29],start:0,end:3,markerStyle:'city'}]});
test('marker selection survives animation import and scene packaging without moving its location',()=>{const p=compileAnimation({scenes:[]},plan()).project,l=p.historicalMap.visual.layers.find(l=>l.name==='City');assert.equal(l.markerStyle,'city');assert.deepEqual(l.position,[77,29]);const next=appendScenePackage({scenes:[]},scenePackage(p,p.historicalMap,p.scenes[0].id));assert.equal(next.historicalMap.visual.layers.find(l=>l.name==='City').markerStyle,'city');validateMap(next.historicalMap,next);});
test('invalid marker choices are rejected before import mutation',()=>{const p={scenes:[]},input=plan();input.layers[0].markerStyle='crown';assert.throws(()=>compileAnimation(p,input),/location marker/);assert.deepEqual(p,{scenes:[]});});
test('legacy dot markers leave the existing compositor in charge',()=>{const ctx=new Proxy({},{get(){throw Error('Legacy marker must not touch the canvas');}});assert.equal(drawLocationMarker(ctx,{style:undefined}),false);assert.equal(drawLocationMarker(ctx,{style:'dot'}),false);});
test('framed labels retain their font and can explicitly hide the location icon',()=>{
 const input=plan();Object.assign(input.layers[0],{markerStyle:'none',labelFrame:'cartouche',fontFamily:'Georgia, serif'});
 const p=compileAnimation({scenes:[]},input).project;validateMap(p.historicalMap,p);const l=p.historicalMap.visual.layers[0];assert.equal(l.fontFamily,'Georgia, serif');assert.equal(l.labelFrame,'cartouche');
 const ctx=new Proxy({},{get(){throw Error('Hidden marker must not draw an icon');}});assert.equal(drawLocationMarker(ctx,{style:'none'}),true);
 const bad=structuredClone(p);bad.historicalMap.visual.layers[0].labelFrame='unknown';assert.throws(()=>validateMap(bad.historicalMap,bad),/label frame/);
});
test('embedded flag metadata keeps the label width constant across dated design changes',()=>{
 const input=plan();Object.assign(input.layers[0],{labelFrame:'cartouche',labelFlag:'union-1606',labelFlagKeyframes:[{timeSeconds:0,flag:'union-1606'},{timeSeconds:2,flag:'union-1801'}]});
 const p=compileAnimation({scenes:[]},input).project,l=p.historicalMap.visual.layers[0];validateMap(p.historicalMap,p);assert.equal(labelFlagAt(l,1.9),'union-1606');assert.equal(labelFlagAt(l,2),'union-1801');assert.equal(labelFlagAt(l,1.9),'union-1606');assert.equal(labelFlagInset(l),64);assert.equal(labelFlagInset({}),0);
 const bad=structuredClone(p);bad.historicalMap.visual.layers[0].labelFlagKeyframes.reverse();assert.throws(()=>validateMap(bad.historicalMap,bad),/increasing/);
});
test('animated fort metadata survives native import with bounded values',()=>{
 const input=plan();Object.assign(input.layers[0],{markerEmblem:'fort',markerSize:76,markerMotion:'build',labelReveal:'wipe'});
 const p=compileAnimation({scenes:[]},input).project;validateMap(p.historicalMap,p);
 const saved=appendScenePackage({scenes:[]},scenePackage(p,p.historicalMap,p.scenes[0].id)).historicalMap.visual.layers[0];
 for(const key of ['markerEmblem','markerSize','markerMotion','labelReveal'])assert.equal(saved[key],input.layers[0][key]);
 for(const invalid of [{markerSize:0},{markerMotion:'random'},{labelReveal:'random'}]){const copy=structuredClone(p);Object.assign(copy.historicalMap.visual.layers[0],invalid);assert.throws(()=>validateMap(copy.historicalMap,copy));}
});
test('authored Company label metadata survives native import and packaging',()=>{
 const input=plan();Object.assign(input.layers[0],{markerEmblem:'eic',labelPlacement:'right',labelCardColor:'#18365A',labelBorderColor:'#BA3042'});
 const p=compileAnimation({scenes:[]},input).project,l=p.historicalMap.visual.layers[0];
 assert.equal(l.markerEmblem,'eic');assert.equal(l.labelPlacement,'right');
 const next=appendScenePackage({scenes:[]},scenePackage(p,p.historicalMap,p.scenes[0].id));validateMap(next.historicalMap,next);
 const saved=next.historicalMap.visual.layers[0];assert.equal(saved.labelCardColor,'#18365A');assert.equal(saved.labelBorderColor,'#BA3042');
 for(const invalid of [{labelPlacement:'random'},{labelCardColor:'red'},{markerEmblem:'invented'}]){
  const copy=structuredClone(p);Object.assign(copy.historicalMap.visual.layers[0],invalid);assert.throws(()=>validateMap(copy.historicalMap,copy));
 }
});
