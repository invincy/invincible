import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url),plugin=new URL('plugins/invincible-video-director/',root);
const json=async file=>JSON.parse(await readFile(new URL(file,plugin),'utf8'));
test('plugin identity and presentation remain coherent across portable and compatibility manifests',async()=>{
 const p=await json('plugin.json'),legacy=await json('.codex-plugin/plugin.json');assert.equal(p.name,'invincible-video-director');assert.equal(p.version,'1.4.0');assert.equal(legacy.version,p.version);
 assert.deepEqual(legacy.interface,p.extensions['com.openai'].interface);assert.deepEqual(p.extensions['com.openai'].interface.defaultPrompt,['Turn this timed narration into a reviewed Invincible video plan.','Check why this Creator scene plan does not produce the map I expect.']);
});
test('the plugin retains only the original Invincible server, OAuth endpoint and scopes',async()=>{
 for(const file of ['mcp.json','.mcp.json']){const config=await json(file);assert.deepEqual(Object.keys(config.mcpServers),['invincible-creator']);const server=config.mcpServers['invincible-creator'];assert.equal(server.url,'https://asia-south1-life-by-adichimp.cloudfunctions.net/creatorPluginMcp/mcp');assert.equal(server.type,'streamable-http');const auth=server.extensions['com.openai'].auth;assert.equal(auth.type,'oauth');assert.deepEqual(auth.defaultScopes,['creator.read','creator.compile','creator.write']);assert.deepEqual(auth.baseScopes,['creator.read','creator.compile']);assert.equal(JSON.stringify(config).includes('mcp.heygen.com'),false);}
});
test('packaged routing guide exists and makes deployment and self-hosted boundaries explicit',async()=>{
 const guide=await readFile(new URL('skills/direct-video/references/hyperframes.md',plugin),'utf8');assert.match(guide,/no HeyGen account/i);assert.match(guide,/get_creator_cloud_render_capabilities/);assert.match(guide,/expectedRevision/);assert.match(guide,/does not import arbitrary HyperFrames HTML/);const skill=await readFile(new URL('skills/direct-video/SKILL.md',plugin),'utf8');assert.match(skill,/references\/hyperframes.md/);
});
test('callable and MCP deployment bundles use the same queue implementation',()=>{execFileSync(process.execPath,['scripts/sync-cloud-render-service.mjs','--check'],{cwd:root,stdio:'pipe'});});

test('implicit documentary workflow includes the generated motion standard',async()=>{
 const guide=await readFile(new URL('skills/direct-video/references/documentary-motion.md',plugin),'utf8');
 const skill=await readFile(new URL('skills/direct-video/SKILL.md',plugin),'utf8');
 const metadata=await readFile(new URL('skills/direct-video/agents/openai.yaml',plugin),'utf8');
 assert.match(skill,/references\/documentary-motion.md/);
 assert.match(guide,/Version: v1.1/);
 assert.match(guide,/phrase-level visual beats/);
 assert.match(metadata,/allow_implicit_invocation: true/);
});
