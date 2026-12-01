import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {studioBrief} from '../creator/video-studio/handoff.js';
import {adichimpContextHash} from '../creator/video-studio/adichimp-context.js';

test('both consumers match the canonical source files',()=>{
 execFileSync(process.execPath,['scripts/build-adichimp-context.mjs','--check'],{cwd:new URL('..',import.meta.url),stdio:'pipe'});
});

test('AdiChimp handoff includes versioned direction without mutating the locked film',()=>{
 const manifest={schemaVersion:2,brandPresetId:'adichimp',title:'Locked film',scenes:[{id:'scene-existing',startSeconds:0,durationSeconds:12}],assets:[],audioClips:[{id:'voice',fileId:'existing-voice',startSeconds:0,durationSeconds:12}]};
 const before=structuredClone(manifest),brief=studioBrief(manifest);
 assert.ok(brief.includes(adichimpContextHash));
 assert.match(brief,/ADICHIMP EDITORIAL DIRECTION/);
 assert.match(brief,/Preserve approved narration and measured timing/);
 assert.match(brief,/editorial sidecar/);
 assert.match(brief,/exact supplied voiceover cues/);
 assert.ok(brief.includes(JSON.stringify(before)));
 assert.deepEqual(manifest,before);
 // Baseline analytics are evidence for editorial analysis, never render commands.
 assert.ok(!brief.includes('HIMALAYAS-BASELINE'));
 assert.ok(!brief.includes('Paste this into Project instructions'));
});

test('other brands retain the existing renderer brief without AdiChimp direction',()=>{
 const brief=studioBrief({schemaVersion:2,brandPresetId:'other',scenes:[],assets:[],audioClips:[]});
 assert.ok(!brief.includes('ADICHIMP EDITORIAL DIRECTION'));
 assert.match(brief,/schemaVersion 2/);
});
