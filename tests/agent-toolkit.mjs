import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
const root=new URL('../',import.meta.url),read=file=>readFile(new URL(file,root),'utf8');
test('tool catalog is unique, actionable and separates research from tested capability',async()=>{
 const catalog=JSON.parse(await read('docs/agent-toolkit/catalog.json'));
 assert.equal(new Set(catalog.tools.map(t=>t.repository)).size,catalog.tools.length);
 for(const tool of catalog.tools){assert.match(tool.repository,/^https:\/\/github.com\/[^/]+\/[^/]+$/);assert.ok(tool.agent_interface&&tool.runtime&&tool.limits);assert.ok(['tested','docs-reviewed','install-route-blocked'].includes(tool.status));}
 assert.equal(catalog.tools.find(t=>t.name==='BoneDry').status,'install-route-blocked');
});
test('Codex, Gemini, Copilot and plugin guidance lead to toolkit and direct narration routes',async()=>{
 for(const file of ['AGENTS.md','GEMINI.md','.github/copilot-instructions.md','README.md'])assert.match(await read(file),/docs\/agent-toolkit\/README\.md/);
 const skill=await read('plugins/invincible-video-director/skills/use-invincible-toolkit/SKILL.md');assert.match(skill,/references\/toolkit\.md/);
 const guide=await read('plugins/invincible-video-director/skills/use-invincible-toolkit/references/toolkit.md');
 for(const term of ['get_my_profile','list_creator_voices','generate_creator_voiceover','get_creator_voiceover','idempotency','playbackRate','legacy'])assert.ok(guide.includes(term),term);
 assert.ok(guide.includes('private project originals'));assert.ok(guide.includes('not installed'));
});
test('pinned runner package stays isolated from root dependencies and public Pages',async()=>{
 const pkg=JSON.parse(await read('local-ai/agent-toolkit/package.json')),lock=JSON.parse(await read('local-ai/agent-toolkit/package-lock.json'));
 assert.deepEqual(pkg.dependencies,lock.packages[''].dependencies);for(const version of Object.values(pkg.dependencies))assert.match(version,/^\d+\.\d+\.\d+(?:-[a-z0-9.]+)?$/);
 assert.match(await read('scripts/stage-pages.mjs'),/'local-ai'/);
 await access(new URL('local-ai/agent-toolkit/runner.mjs',root));
});
