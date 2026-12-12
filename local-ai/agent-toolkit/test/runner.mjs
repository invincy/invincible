import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,mkdir,symlink,rm,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {runToolkit,validateRequest,glbDescription,publicWorkflowInput,rasterDimensions} from '../runner.mjs';
const require=createRequire(import.meta.url),{Resvg}=require('@resvg/resvg-js');
const root=await mkdtemp(path.join(tmpdir(),'invincible-toolkit-'));
test.after(()=>rm(root,{recursive:true,force:true}));
test('demo produces strict solid geometry, a valid static GLB and vector paths',async()=>{
 const dir=path.join(root,'demo'),result=await runToolkit({operation:'demo'},dir);
 assert.equal(result.checks.model.plate.watertight,true);assert.deepEqual(result.checks.model.plate.size,[60,40,4]);
 assert.equal(result.checks.glb.triangles,544);assert.equal(result.checks.glb.creatorStaticBudget,true);assert.equal(result.checks.vector.embeddedImages,false);assert.ok(result.checks.vector.paths>0);
 const validation=JSON.parse(await readFile(path.join(dir,'glb-validation.json')));assert.equal(validation.issues.numErrors,0);
 assert.ok(result.checks.optimization.chosenBytes<=result.checks.optimization.beforeBytes,'keep the original if optimization enlarges it');
 for(const output of result.outputs){assert.match(output.sha256,/^[a-f0-9]{64}$/);assert.ok(output.bytes>0);}
});
test('an agent can supply a new model and explicit millimeter dimensions',async()=>{
 const result=await runToolkit({operation:'model',source:'units("mm")\npart = box(20,10,4)'},path.join(root,'custom'));
 assert.deepEqual(result.checks.model.part.size,[20,10,4]);
});
test('SVG rendering and optimization work and retain animation IDs',async()=>{
 const file=path.join(root,'graphic.svg');await writeFile(file,'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect id="animate-this" width="80" height="80" fill="#123456"/></svg>');
 await runToolkit({operation:'svg-render',input:file},path.join(root,'svg-render'));
 const png=await readFile(path.join(root,'svg-render/render.png'));assert.equal(png.readUInt32BE(16),100);
 await runToolkit({operation:'svg-optimize',input:file},path.join(root,'svg-optimize'));assert.match(await readFile(path.join(root,'svg-optimize/prepared.svg'),'utf8'),/animate-this/);
});
test('raster conversion produces paths, not an embedded image',async()=>{
 const file=path.join(root,'input.png');await writeFile(file,new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="blue"/></svg>').render().asPng());
 const result=await runToolkit({operation:'vectorize',input:file},path.join(root,'vector'));
 assert.ok(result.checks.vector.paths>0);assert.equal(result.checks.vector.embeddedImages,false);
});
test('map simplification preserves feature properties and closes its polygon',async()=>{
 const ring=Array.from({length:241},(_,i)=>[Math.cos(i/240*2*Math.PI),Math.sin(i/240*2*Math.PI)]);ring[240]=ring[0];
 const file=path.join(root,'map.geojson');await writeFile(file,JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{name:'synthetic'},geometry:{type:'Polygon',coordinates:[ring]}}]}));
 await runToolkit({operation:'map-simplify',input:file},path.join(root,'map'));
 const result=JSON.parse(await readFile(path.join(root,'map/prepared.geojson'))),coords=result.features[0].geometry.coordinates[0];
 assert.ok(coords.length<ring.length);assert.deepEqual(coords[0],coords.at(-1));assert.equal(result.features[0].properties.name,'synthetic');
});
test('invalid operations, oversized source and external resources are rejected',async()=>{
 assert.throws(()=>validateRequest({operation:'shell',command:'echo unsafe'}));assert.throws(()=>validateRequest({operation:'model',source:'x'.repeat(8001)}));
 assert.throws(()=>validateRequest({operation:'model',input:'file',source:'box(1,1,1)'}));assert.throws(()=>glbDescription(Buffer.from('invalid')));
 const file=path.join(root,'external.svg');await writeFile(file,'<svg><image href="file:///etc/passwd"/></svg>');
 await assert.rejects(runToolkit({operation:'svg-render',input:file},path.join(root,'external')),/external references/);
 await assert.rejects(runToolkit({operation:'model',source:'part=load("private.glb")'},path.join(root,'model-load')),/self-contained/);
});
test('output directories cannot silently overwrite existing artifacts',async()=>{
 const dir=path.join(root,'existing');await mkdir(dir);await writeFile(path.join(dir,'keep.txt'),'keep');
 await assert.rejects(runToolkit({operation:'demo'},dir),/EEXIST/);assert.equal(await readFile(path.join(dir,'keep.txt'),'utf8'),'keep');
});
test('failed renders remove partial output and reject executable or oversized image inputs',async()=>{
 const file=path.join(root,'oversized.svg'),dir=path.join(root,'oversized');
 await writeFile(file,'<svg xmlns="http://www.w3.org/2000/svg" width="100000" height="100000"/>');
 await assert.rejects(runToolkit({operation:'svg-render',input:file},dir),/dimensions/);
 await assert.rejects(stat(dir),/ENOENT/);
 await writeFile(file,'<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" onload="alert(1)"/>');
 await assert.rejects(runToolkit({operation:'svg-optimize',input:file},dir),/executable/);
 const png=Buffer.alloc(24);Buffer.from([137,80,78,71,13,10,26,10]).copy(png);png.write('IHDR',12);png.writeUInt32BE(9000,16);png.writeUInt32BE(9000,20);
 assert.throws(()=>rasterDimensions(png),/megapixels/);assert.throws(()=>rasterDimensions(Buffer.from('invalid image')),/PNG\/JPEG/);
 const jpeg=Buffer.from([255,216,255,192,0,8,8,0,20,0,30,1]);assert.deepEqual(rasterDimensions(jpeg),{width:30,height:20});
});
test('cloud inputs must be tracked public paths and cannot escape with traversal or symlinks',async()=>{
 const repo=path.join(root,'repo');await mkdir(repo);execFileSync('git',['init',repo],{stdio:'ignore'});
 await writeFile(path.join(repo,'input.svg'),'<svg/>');await writeFile(path.join(repo,'untracked.svg'),'<svg/>');await symlink(path.join(root,'graphic.svg'),path.join(repo,'escape.svg'));
 execFileSync('git',['-C',repo,'add','input.svg','escape.svg']);
 assert.equal(await publicWorkflowInput(repo,'input.svg'),path.join(repo,'input.svg'));
 for(const file of ['../graphic.svg','/etc/passwd','.git/config','untracked.svg','escape.svg'])await assert.rejects(publicWorkflowInput(repo,file));
});
