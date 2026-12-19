import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {studioBrief} from '../creator/video-studio/handoff.js';
import {adichimpContextHash,adichimpContextVersion,invincibleMotionDirection,invinciblePlannerDirection} from '../creator/video-studio/adichimp-context.js';
import {withMotionDefaults} from '../creator/video-studio/motion-instructions.js';

test('both consumers match the canonical source files',()=>{
 execFileSync(process.execPath,['scripts/build-adichimp-context.mjs','--check'],{cwd:new URL('..',import.meta.url),stdio:'pipe'});
});

test('AdiChimp handoff includes versioned direction without mutating the locked film',()=>{
 const manifest={schemaVersion:2,brandPresetId:'adichimp',title:'Locked film',scenes:[{id:'scene-existing',startSeconds:0,durationSeconds:12}],assets:[],audioClips:[{id:'voice',fileId:'existing-voice',startSeconds:0,durationSeconds:12}]};
 const before=structuredClone(manifest),brief=studioBrief(manifest);
 assert.ok(brief.includes(adichimpContextHash));
 assert.match(brief,/ADICHIMP EDITORIAL DIRECTION/);
 assert.match(brief,/github\.com\/invincy\/invincible\/tree\/master\/docs\/visual-references/);
 assert.match(brief,/Preserve approved narration and measured timing/);
 assert.match(brief,/editorial sidecar/);
 assert.match(brief,/exact supplied voiceover cues/);
 assert.ok(brief.includes(JSON.stringify(before)));
 assert.deepEqual(manifest,before);
 // Baseline analytics are evidence for editorial analysis, never render commands.
 assert.ok(!brief.includes('HIMALAYAS-BASELINE'));
 assert.ok(!brief.includes('Paste this into Project instructions'));
});

test('other brands receive the universal motion direction but not AdiChimp editorial rules',()=>{
 const brief=studioBrief({schemaVersion:2,brandPresetId:'other',scenes:[],assets:[],audioClips:[]});
 assert.ok(!brief.includes('ADICHIMP EDITORIAL DIRECTION'));
 assert.ok(brief.includes(invincibleMotionDirection));
 assert.match(brief,/github\.com\/invincy\/invincible\/tree\/master\/docs\/visual-references/);
 assert.ok(brief.includes(adichimpContextHash));
 assert.match(brief,/schemaVersion 2/);
});

test('same versioned reference is in every handoff and automatic planning defaults stay subordinate',()=>{
 assert.equal(adichimpContextVersion,'v1.1');
 assert.match(invincibleMotionDirection,/phrase-level visual beats/);
 assert.match(invincibleMotionDirection,/Soldiers belong in force\/deployment/);
 assert.match(invinciblePlannerDirection,/never use soldier clusters as a substitute for polity identity/);
 assert.match(invincibleMotionDirection,/Avoid long static frames/);
 assert.match(invincibleMotionDirection,/oversized fact-card blocks/);
 assert.match(invincibleMotionDirection,/quality gate/i);
 assert.equal(withMotionDefaults(''),invinciblePlannerDirection);
 const custom='Hold at this diagram for a crucial comparison.';
 assert.ok(withMotionDefaults(custom).startsWith(custom+'\n\n'));
 assert.equal(withMotionDefaults(withMotionDefaults(custom)),withMotionDefaults(custom),'Never duplicate defaults');
 assert.equal(withMotionDefaults('a'.repeat(11999)),'a'.repeat(11999),'Preserve long explicit instructions');
});
