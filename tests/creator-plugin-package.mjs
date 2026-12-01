import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../plugins/invincible-video-director/', import.meta.url));
const json = name => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const portable = json('plugin.json');
const legacy = json('.codex-plugin/plugin.json');
const mcp = json('mcp.json');

test('portable and compatibility manifests preserve the same identity and presentation', () => {
  assert.equal(portable.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
  assert.match(portable.version, /^\d+\.\d+\.\d+$/);
  for (const field of ['name', 'version', 'description', 'author', 'repository', 'keywords']) {
    assert.deepEqual(legacy[field], portable[field], field);
  }
  assert.deepEqual(legacy.interface, portable.extensions['com.openai'].interface);
  assert.deepEqual(legacy.extensions['com.openai'].onboardingSkill, portable.extensions['com.openai'].onboardingSkill);
  assert.ok(portable.extensions['com.openai'].interface.shortDescription.length <= 30);
});

test('both manifests resolve packaged skills and identical MCP connection settings', () => {
  const legacyMcp = json(legacy.mcpServers);
  for (const config of [legacyMcp, mcp]) {
    for (const server of Object.values(config.mcpServers)) {
      if (server.headers && Object.keys(server.headers).length === 0) delete server.headers;
    }
  }
  assert.deepEqual(legacyMcp.mcpServers, mcp.mcpServers);
  assert.equal(mcp.$schema, 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json');
  assert.ok(fs.existsSync(path.join(root, legacy.skills)));
  const skill = portable.extensions['com.openai'].onboardingSkill;
  assert.ok(fs.existsSync(path.join(root, skill)));
  assert.match(fs.readFileSync(path.join(root, skill), 'utf8'), /^---\r?\nname: direct-invincible-video\r?\ndescription: /);
  const server = mcp.mcpServers['invincible-creator'];
  assert.equal(server.type, 'streamable-http');
  assert.equal(server.url, 'https://asia-south1-life-by-adichimp.cloudfunctions.net/creatorPluginMcp/mcp');
  assert.equal(server.extensions['com.openai'].auth.type, 'oauth');
  assert.deepEqual(server.extensions['com.openai'].auth.client, {mode:'dcr'});
  assert.deepEqual(server.extensions['com.openai'].auth.defaultScopes, ['creator.read','creator.compile','creator.write']);
});
