import {readFileSync,writeFileSync} from 'node:fs';
import {transformSync} from 'esbuild';
for(const name of ['eligibility','flexiLedger']){
  const source=readFileSync(new URL(name+'.ts',import.meta.url),'utf8');
  const {code}=transformSync(source,{loader:'ts',format:'esm',target:'es2022'});
  writeFileSync(new URL(name+'.mjs',import.meta.url),'// Generated from '+name+'.ts by build-engine.mjs. Do not edit.\n'+code);
}
