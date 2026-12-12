import test from 'node:test';
import assert from 'node:assert/strict';
import {electricBackdropGeometry} from '../shared/electric-backdrop.js';
import {readVisualTheme, readBackdropMotion} from '../shared/visual-theme.js';

test('Electric Blue is the default; explicit previous choices and unavailable storage remain valid', () => {
  for (const value of [null, '', 'bad']) assert.equal(readVisualTheme({getItem:()=>value}), 'three');
  for (const value of ['one','two','three']) assert.equal(readVisualTheme({getItem:()=>value}), value);
  assert.equal(readVisualTheme({getItem:()=>{throw Error('Unavailable');}}), 'three');
  assert.equal(readBackdropMotion({getItem:()=>null}), 'subtle');
  for (const value of ['off','subtle','full']) assert.equal(readBackdropMotion({getItem:()=>value}),value);
});

test('traces terminate on the same circular halo at phone, landscape, tablet and desktop sizes', () => {
  for (const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080]]) {
    const {cx,cy,radius,endpoints,paths} = electricBackdropGeometry(width,height);
    assert.equal(cx,width/2);assert.equal(cy,height/2);assert.ok(radius>0&&radius<Math.min(width,height)/2);
    for (const end of endpoints) assert.ok(Math.abs(Math.hypot(end.x-cx,end.y-cy)-radius)<1e-6);
    for (const path of paths) assert.ok(!/NaN|Infinity/.test(path));
    assert.equal(paths.length,4);
  }
});
