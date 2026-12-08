// Reproduce the checked-in browser motion dependencies without changing root dependencies.
import {mkdtemp,readFile,writeFile,copyFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),out=new URL('lic/shared/vendor/',root),scratch=await mkdtemp(path.join(tmpdir(),'lic-motion-'));
const packages=[{name:'gsap',version:'3.13.0',file:'dist/gsap.min.js',output:'gsap.min.js'},{name:'@hyperframes/core',version:'0.10.22',file:'dist/adapters/gsap.js',output:'hyperframes-gsap.mjs'}];
try{
 await mkdir(out,{recursive:true});
 const metadata=JSON.parse(await readFile(new URL('motion-versions.json',out),'utf8'));
 for(const p of packages){
  const folder=path.join(scratch,p.name.replaceAll('/','-'));await mkdir(folder);
  const archive=execFileSync(process.platform==='win32'?'npm.cmd':'npm',['pack',`${p.name}@${p.version}`,'--pack-destination',folder,'--silent'],{encoding:'utf8'}).trim().split('\n').at(-1);
  execFileSync('tar',['-xzf',path.join(folder,archive),'-C',folder]);
  const data=await readFile(path.join(folder,'package',p.file));
  await writeFile(new URL(p.output,out),data);
  const key=p.name==='gsap'?'gsap':'hyperframes-gsap';
  metadata[key].sha256=createHash('sha256').update(data).digest('hex');
  if(p.name!=='gsap')await copyFile(path.join(folder,'package','LICENSE'),new URL('HYPERFRAMES-LICENSE.txt',out));
 }
 await writeFile(new URL('motion-versions.json',out),JSON.stringify(metadata,null,2)+'\n');
 console.log('Vendored GSAP 3.13.0 and HyperFrames GSAP adapter 0.10.22.');
}finally{await rm(scratch,{recursive:true,force:true});}
