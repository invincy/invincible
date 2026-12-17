// Publish tracked runtime files without development fixtures or server source.
import {execFileSync} from 'node:child_process';
import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const target=process.argv[2]&&path.resolve(process.argv[2]);
if(!target||target===root||target.startsWith(root+path.sep))throw Error('Choose a separate empty staging directory.');
await mkdir(target,{recursive:false});
const excluded=new Set(['.agents','.github','tests','scripts','react','functions','functions-tts','functions-media','functions-local-ai','local-ai','cloud-render']);
const files=execFileSync('git',['ls-files','--cached','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);
let count=0;
for(const file of files){
 if(file.startsWith('.')||excluded.has(file.split('/')[0])||/^(?:AGENTS\.md|package(?:-lock)?\.json|firebase[^/]*\.json|firestore[^/]*|storage\.rules)$/.test(file))continue;
 const output=path.join(target,file);await mkdir(path.dirname(output),{recursive:true});
 await cp(path.join(root,file),output);count++;
 // Installed Chrome apps can restore an older document whose Vite base was
 // /invincible/assets/. Keep hashed bundles available at that legacy path as
 // well as the current /invincible/react-dist/assets/ path. Project data and
 // service-worker state are untouched.
 if(file.startsWith('react-dist/assets/')){
  const legacyOutput=path.join(target,'assets',file.slice('react-dist/assets/'.length));
  await mkdir(path.dirname(legacyOutput),{recursive:true});
  await cp(path.join(root,file),legacyOutput);count++;
 }
}
console.log('Prepared '+count+' public files; development fixtures excluded.');

// A change to an app's published assets must change its service worker's
// bytes, so already installed clients discover the new release automatically.
// Hash the tracked git index rather than a hand-maintained version constant.
const index = execFileSync('git',['ls-files','--stage','-z'],{cwd:root,encoding:'utf8'})
 .split('\0').filter(Boolean).map(line=>({line,file:line.slice(line.indexOf('\t')+1)}));
const sharedPwa = f=> f.startsWith('shared/pwa-launch.') || f === 'scripts/stage-pages.mjs';
for(const [app,inScope] of [
 ['cashier', f=>f.startsWith('cashier/') || f.startsWith('lic/cashier/') || f.startsWith('shared/firebase') || sharedPwa(f)],
 ['lic', f=>f.startsWith('lic/') || f.startsWith('shared/') || f.startsWith('site-nav.') || f.startsWith('react-dist/') || f.startsWith('assets/branding/') || sharedPwa(f)]
]){
 const release=createHash('sha256').update(index.filter(({file})=>inScope(file)).map(({line})=>line).sort().join('\n')).digest('hex').slice(0,20);
 const file=path.join(target,app,'service-worker.js');
 const source=await readFile(file,'utf8');
 if(!source.includes('__INVINCIBLE_PWA_RELEASE__')) throw Error('Missing release marker for '+app);
 await writeFile(file,source.replace('__INVINCIBLE_PWA_RELEASE__',release));
 console.log(app+' PWA release '+release);
}
