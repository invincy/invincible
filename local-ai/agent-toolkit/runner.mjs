import {readFile,writeFile,mkdir,stat,realpath,readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {NodeIO} from '@gltf-transform/core';
import {dedup,prune} from '@gltf-transform/functions';
import {optimize} from 'svgo';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{Resvg}=require('@resvg/resvg-js');
const tracer=require('@visioncortex/vtracer'),validator=require('gltf-validator');
const root=path.dirname(fileURLToPath(import.meta.url));
export const OPERATIONS=['demo','model','vectorize','svg-render','svg-optimize','glb-inspect','glb-optimize','map-simplify'];
export const MAX_INPUT_BYTES=32*1024*1024;
const run=(file,args)=>execFileSync(file,args,{encoding:'utf8',timeout:45000,maxBuffer:4*1024*1024});
export function validateRequest(request){
 if(!request||typeof request!=='object'||Array.isArray(request)||Object.keys(request).some(k=>!['operation','input','source'].includes(k)))throw Error('Use operation, optional input, and optional model source only.');
 if(!OPERATIONS.includes(request.operation))throw Error('Unsupported toolkit operation.');
 if(request.source!==undefined&&(request.operation!=='model'||typeof request.source!=='string'||!request.source.trim()||Buffer.byteLength(request.source)>8000))throw Error('Model source must be 1–8,000 UTF-8 bytes.');
 if(request.input!==undefined&&(typeof request.input!=='string'||!request.input.trim()||request.input.includes('\0')))throw Error('Choose an input file.');
 if(request.input&&request.source)throw Error('Choose a file or model source, not both.');
 if(!['demo','model'].includes(request.operation)&&!request.input)throw Error('This operation needs an input file.');
 return request;
}
async function inputBytes(file){
 const info=await stat(file);if(!info.isFile()||info.size>MAX_INPUT_BYTES)throw Error('Use an input file up to 32 MiB.');
 return readFile(file);
}
export function glbDescription(bytes){
 if(bytes.length<20||bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length||bytes.readUInt32LE(16)!==0x4e4f534a)throw Error('Use a valid self-contained GLB 2 file.');
 const length=bytes.readUInt32LE(12);if(length>1024*1024||20+length>bytes.length)throw Error('GLB JSON is outside the supported bounds.');
 const json=JSON.parse(bytes.subarray(20,20+length).toString('utf8'));
 if(!Array.isArray(json.buffers)||json.buffers.length!==1||json.buffers.some(b=>b.uri!==undefined)||(json.images||[]).some(i=>i.uri!==undefined))throw Error('External GLB resources are not supported. Embed buffers and images.');
 const nonTrianglePrimitives=(json.meshes||[]).some(m=>(m.primitives||[]).some(p=>(p.mode??4)!==4));
 const count=(json.meshes||[]).reduce((n,m)=>n+(m.primitives||[]).reduce((k,p)=>k+((p.mode??4)===4?(json.accessors?.[p.indices??p.attributes?.POSITION]?.count||0)/3:0),0),0);
 const report={bytes:bytes.length,triangles:count,animations:json.animations?.length||0,skins:json.skins?.length||0,requiredExtensions:json.extensionsRequired||[],hasMorphTargets:(json.meshes||[]).some(m=>(m.primitives||[]).some(p=>p.targets?.length))};
 report.nonTrianglePrimitives=nonTrianglePrimitives;
 report.creatorStaticBudget=report.bytes<=8*1024*1024&&report.triangles>0&&report.triangles<=20000&&!nonTrianglePrimitives&&!report.animations&&!report.skins&&!report.requiredExtensions.length&&!report.hasMorphTargets&&(json.nodes||[]).length<=128&&(json.meshes||[]).length<=64&&(json.images||[]).length<=4;
 report.note='Budget screening only; Creator Studio remains the authoritative import validator.';
 return report;
}
function safeSvg(source){
 if(!/<svg[\s>]/.test(source)||/<!DOCTYPE|<!ENTITY|<script[\s>]|<foreignObject[\s>]/i.test(source)||/\b(?:href|xlink:href)\s*=\s*["'](?!#|data:)/i.test(source)||/url\(\s*["']?(?!#)[^)]/i.test(source))throw Error('Use an SVG without executable content or external references.');
 return source;
}
export async function publicWorkflowInput(repoRoot,file){
 if(typeof file!=='string'||!file||path.isAbsolute(file)||file.split(/[\\/]/).some(p=>p==='..'||p.startsWith('.')))throw Error('Use a tracked, non-hidden repository-relative input path.');
 const base=await realpath(repoRoot),resolved=await realpath(path.resolve(base,file));
 if(!resolved.startsWith(base+path.sep))throw Error('Input resolves outside the repository.');
 run('git',['-C',base,'ls-files','--error-unmatch','--',file]);
 await inputBytes(resolved);return resolved;
}
export async function runToolkit(request,output){
 validateRequest(request);
 if(request.input)await inputBytes(request.input);
 await mkdir(output,{recursive:false});
 const out=name=>path.join(output,name),put=(name,data)=>writeFile(out(name),data,{flag:'wx'});
 const report={operation:request.operation,tools:[],checks:{},outputs:[]};
 async function model(source){
  if(Buffer.byteLength(source)>8000||!source.trim()||/\bload\s*\(/i.test(source))throw Error('Use a self-contained Sculta script up to 8,000 bytes.');
  await put('model.sculta',source);
  const bin=path.join(root,'node_modules/sculta-3d/bin/sculta.mjs');
  const raw=run(process.execPath,[bin,'eval','--strict','--json','--out',out('model.glb'),'--render',out('model.png'),'--draw',out('model-blueprint.svg'),out('model.sculta')]);
  const observation=JSON.parse(raw);if(!observation.ok)throw Error('Sculta geometry checks failed.');
  run(process.execPath,[bin,'eval','--strict','--out',out('model.stl'),out('model.sculta')]);
  await put('model-checks.json',JSON.stringify(observation,null,2));report.tools.push('Sculta');report.checks.model=observation.parts;
 }
 async function inspect(file,opt=false){
  const original=await inputBytes(file),summary=glbDescription(original);
  const validation=await validator.validateBytes(new Uint8Array(original),{maxIssues:100});
  if(validation.issues.numErrors)throw Error('GLB validation failed: '+validation.issues.numErrors+' errors.');
  await put('glb-validation.json',JSON.stringify(validation,null,2));report.tools.push('Khronos glTF Validator');report.checks.glb=summary;
  if(opt){
   if(summary.animations||summary.skins||summary.hasMorphTargets||summary.requiredExtensions.length)throw Error('This conservative optimizer accepts static GLBs without required extensions.');
   const io=new NodeIO(),doc=await io.readBinary(new Uint8Array(original));await doc.transform(dedup(),prune());const candidate=Buffer.from(await io.writeBinary(doc));
   const check=await validator.validateBytes(new Uint8Array(candidate),{maxIssues:100});if(check.issues.numErrors)throw Error('Optimized GLB did not validate.');
   const candidateSummary=glbDescription(candidate);if(candidateSummary.triangles!==summary.triangles)throw Error('Conservative optimization unexpectedly changed geometry.');
   const smaller=candidate.length<original.length;await put('prepared.glb',smaller?candidate:original);
   report.tools.push('glTF Transform');report.checks.optimization={beforeBytes:original.length,candidateBytes:candidate.length,chosenBytes:smaller?candidate.length:original.length,usedCandidate:smaller};
  }
 }
 const op=request.operation;
 if(op==='model'||op==='demo')await model(request.source||(request.input?(await inputBytes(request.input)).toString('utf8'):await readFile(path.join(root,'fixtures/plate.sculta'),'utf8')));
 if(op==='glb-inspect'||op==='glb-optimize'||op==='demo')await inspect(op==='demo'?out('model.glb'):request.input,op!=='glb-inspect');
 if(op==='svg-render'||op==='svg-optimize'){
  const source=safeSvg((await inputBytes(request.input)).toString('utf8'));
  if(op==='svg-render'){await put('render.png',new Resvg(source).render().asPng());report.tools.push('resvg-js');}
  else{const value=optimize(source,{multipass:true,plugins:[{name:'preset-default',params:{overrides:{cleanupIds:false}}}]}).data;await put('prepared.svg',value);report.tools.push('SVGO');report.checks.svg={beforeBytes:Buffer.byteLength(source),afterBytes:Buffer.byteLength(value)};}
 }
 if(op==='vectorize'||op==='demo'){
  let bytes;
  if(op==='demo'){
   const source='<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#f7f9fd"/><circle cx="128" cy="128" r="80" fill="#1d4e9e"/></svg>';
   bytes=new Resvg(source).render().asPng();await put('illustration.png',bytes);report.tools.push('resvg-js');
  }else bytes=await inputBytes(request.input);
  const svg=tracer.convertBuffer(bytes,{preset:'poster'});await put('traced.svg',svg);
  const prepared=optimize(svg,{multipass:true}).data;await put('traced.prepared.svg',prepared);await put('traced.png',new Resvg(prepared).render().asPng());
  report.tools.push('VTracer','SVGO','resvg-js');report.checks.vector={paths:(svg.match(/<path[\s>]/g)||[]).length,embeddedImages:/<image[\s>]/.test(svg)};
 }
 if(op==='map-simplify'){
  const bytes=await inputBytes(request.input),geo=JSON.parse(bytes);if(geo.type!=='FeatureCollection'||!Array.isArray(geo.features))throw Error('Use a GeoJSON FeatureCollection.');
  const input=out('source.geojson');await put('source.geojson',bytes);
  run(process.execPath,[path.join(root,'node_modules/mapshaper/bin/mapshaper'),input,'-simplify','20%','keep-shapes','-o','format=geojson',out('prepared.geojson')]);report.tools.push('Mapshaper');
 }
 for(const name of await readdir(output)){const bytes=await readFile(out(name));report.outputs.push({name,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});}
 report.tools=[...new Set(report.tools)];await put('result.json',JSON.stringify(report,null,2)+'\n');return report;
}
async function main(){
 const [operation,input,output]=process.argv.slice(2);
 if(operation==='capabilities'){console.log(JSON.stringify({operations:OPERATIONS,execution:'Node CPU/WASM; isolated output directory',maxInputBytes:MAX_INPUT_BYTES,catalog:'docs/agent-toolkit/catalog.json'},null,2));return;}
 if(!output)throw Error('Usage: node runner.mjs OPERATION INPUT_OR_DASH NEW_OUTPUT_DIRECTORY');
 console.log(JSON.stringify(await runToolkit({operation,...(input!=='-'?{input:path.resolve(input)}:{})},path.resolve(output)),null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(error=>{console.error(error.message);process.exitCode=1;});
