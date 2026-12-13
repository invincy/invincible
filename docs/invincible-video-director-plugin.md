# Invincible Creator Studio connection

The existing private MCP connection keeps its installed identity and endpoint:

`https://asia-south1-life-by-adichimp.cloudfunctions.net/creatorPluginMcp/mcp`

It uses OAuth 2.1 authorization code with PKCE and the existing Invincible
Firebase session. No project, asset, OAuth token, or connection data is deleted
by this update.

## Current bounded tools

- `list_creator_voices` reads Gemini languages, speakers and delivery options
  without synthesis. Gujarati remains Preview.
- `generate_creator_voiceover` queues approved plain text using the existing
  Creator TTS backend. Defaults: Aoede, Social delivery, final speed 1.2×.
  Identical retries reuse a stable `idempotencyKey`; changed recipes need a new key.
- `get_creator_voiceover` retrieves job status and the final MP3's renewable
  15-minute private download link, checksum and decoded duration. Retrieval never
  synthesizes. The final MP3 must play at rate 1. No project or timeline is edited.

- `get_creator_contract` returns the planning schema and renderer capabilities.
- `get_my_profile`, `list_creator_projects`, and `get_creator_project_context`
  read the signed-in account and existing project state.
- `get_creator_video_draft` reads the saved Motion Studio manifest, revision,
  stable scene IDs, timing, and private asset catalogue.
- `get_creator_resolved_scene` reads one scene and its resolved map source at
  the same saved revision shown in the AI Agent Panel. Use it for focused edits.
- `list_creator_assets` lists existing private assets without uploading or
  duplicating files. Creator media IDs are content-addressed, so exact bytes
  reuse the same asset ID.
- `apply_creator_scene_patch` validates and saves one scene patch with an
  exact `expectedRevision`. Unmentioned scenes and layers remain unchanged.
  A map edit under `changes.engineData.project` detaches that scene from a
  shared map source, so sibling scenes keep their map unchanged.
- `request_creator_scene_jpg` and `get_creator_scene_jpg_status` queue and
  poll a timestamped selected-scene JPG through the paired renderer. A blank
  offset means the scene midpoint; the timeline itself is never changed.
- `get_creator_workflow_status` reports the saved project phase without
  invoking a transcription provider.
- `list_creator_style_presets`, `get_creator_style_preset`,
  `apply_creator_style_preset` and `update_creator_style_preset` read and
  apply built-in or custom visual styles.

The old full-plan Director registrations are no longer exposed. The server
does not create projects, replace a full timeline, or publish a video. Existing
project IDs, voiceover timing, stable scene IDs, and unrelated layers remain
the source of truth.

The **Agent Notebook** opens from the project workflow strip in a dialog.
It contains the runbook, a read-only project context and scene index, private
media IDs, full or per-scene JSON, validation without saving, and cloud save.
Opening it leaves the current project step in place. Loading data can open
Motion & export if its agent API is unavailable. Notebook and plugin edits
use the same saved Motion Studio draft and revision. Agents can read and patch
scene JSON through the plugin without a browser. The plugin JPG request needs
a connected renderer, and MP4 export runs in Motion & export.

## Next plugin improvements

1. Add a compact scene index with stable IDs, names, time ranges, engine types
   and the draft revision. This lets an agent find a scene before using the
   existing resolved-scene read.
2. Add a dry-run scene patch that reuses save validation and returns field-level
   changes and missing asset IDs without committing them. Return the resulting
   revision and changed scene IDs after a real save.
3. Let a scene patch attach existing private media by validated asset ID, so
   adding one image does not require importing a full manifest.
4. Extend the existing JPG flow with a few requested timestamps and explicit
   renderer availability, for checking motion across a scene.

## Selected-scene preview

Motion Studio now includes **Export selected scene JPG** beside the existing
all-scenes preview export. It renders only the currently selected scene using
the same renderer and timeline timing, making map, formation, elephant, asset,
and colour checks quick before a full MP4 export.

## Production rules

Reuse the project's final MP3 and measured timing. If new timing is needed,
use the configured OpenAI timing service. Use supplied assets and
verified geography, label estimates or reconstructions, and never invent
precise troop movements. For the Second Battle of Panipat, prefer the existing
top-down battlefield formations, elephant assets, commander assets, and
symbolic routes. Use browser control only for visual review; scene JSON changes
go through the revision-safe tool.

## Verification and deployment

### Voiceover jobs — 2 December 2026

Source changes alone do not activate host tools. Deploy both the existing MCP
service and new `creatorTtsRecordingJob` trigger in the `creator-tts` codebase.
Keep the endpoint, plugin identity, OAuth credentials and scopes unchanged.
Set `CREATOR_TTS_ACCOUNT_UID` to the same existing restricted owner UID in both
codebases, and `CREATOR_STORAGE_BUCKET` to the existing private Creator bucket
in both. The TTS runtime needs object creation there; MCP needs object reads and
signed-URL permission. Verify actual runtime access without weakening client rules.

After installing checked-in dependencies and running Functions/TTS tests:

```sh
firebase deploy --only functions:creator-tts,functions:creatorPluginMcp --project life-by-adichimp
```

The worker reuses the existing account guard, Google service and hourly usage lock.
It transactionally claims each job before synthesis with automatic retries disabled.
Gemini generates at natural pace, final speed is applied once, and a complete final
MP3 decode measures duration. Interrupted jobs require backend/output inspection
before explicitly starting a new paid request. An uncertain response must reuse
its original key; polling and expired-link renewal never spend synthesis quota.

Server-only recipes/jobs: `_creatorVoiceoverJobs/{uid}/jobs/{jobId}`. Private MP3s:
`creatorVoiceovers/{uid}/{jobId}.mp3` in the existing bucket. No permanent public
download token, client rule change, history deletion or automatic project attachment.
Existing browser-only history cannot recover audio that was never uploaded.

After deployment, refresh the existing connection's tool catalogue, call
`get_my_profile` and `list_creator_voices`, then generate the approved Gujarati
and Hindi scripts with separate keys. Poll, download and listen to both MP3s.
Fixture passes do not verify speech quality, production permissions or host tool
rediscovery. Do not reinstall or create a duplicate plugin to refresh the catalogue.

Run `node --test functions/test/creator-plugin-oauth.test.js` for the cloud
tool surface and patch/manifest guards. Run `node --check` on the changed
server and Motion Studio files. Deploy only the existing Firebase function
`creatorPluginMcp`; do not change the OAuth resource URL or create a second
plugin connection.

## Connection entry point — November 22, 2026

Creator Studio exposes **Connect ChatGPT** in its header. The existing
`creator/plugin-connect.html` page now shows setup actions without an OAuth
request, links to ChatGPT settings, and lets users copy the canonical MCP address.
The OAuth consent action still requires a request initiated by ChatGPT. An
Invincible Firebase sign-in alone does not establish a ChatGPT connection.

Malformed OAuth input remains an error after account restoration. Callback
navigation stops if the signed-in account changes during authorization. The
permission description includes scene writes supported by the current plugin.
The page never infers ChatGPT account linking from Firebase sign-in.

Verification: JavaScript syntax and six focused Node tests passed for the entry
link, signed-out/signed-in setup, malformed requests, the callback, account change
and clipboard fallback. The full repository build/browser checks could not run
in the partial connector checkout. Live authenticated linking and refresh still
require an actual ChatGPT OAuth request. No Firebase deployment is included.


## Session connection diagnosis — November 25, 2026

The packaged workflow now discovers live tools before selecting operations and
distinguishes missing host tools, an authenticated authorization error, and a
signed-out Creator browser. Anonymous MCP probes establish server availability
only. They cannot establish whether the host holds a valid saved connection.
The source OAuth implementation issues one-hour access tokens and rotating
90-day refresh tokens. An authenticated cross-session refresh remains unverified.

The skill feature-detects optional tools, uses native creation for new films when
the live server lacks a creation tool, and retains the selected timing provider.
Verification covers package JSON/YAML, live tool names, retained connection
configuration and source diff checks. No server authentication logic changed.

## Standing documentary motion — December 13, 2026 (v1.4.0)

The existing private Director package now carries the versioned, generated
[documentary motion reference](../plugins/invincible-video-director/skills/direct-video/references/documentary-motion.md)
and reads it before planning or editing Invincible/AdiChimp videos, Shorts,
narrated Learn and plan presentations in ordinary chats as well as Projects.
The canonical authoring source is the Visual focus and motion section of
`docs/adichimp/DIRECTION.md`. Regenerate the context and package reference
using `node scripts/build-adichimp-context.mjs`; no competing instruction
bundle. Implicit invocation remains enabled for relevant requests, but a
new chat only benefits when its host actually loads this skill or the repo
context; this update is not an account-wide ChatGPT setting.

The existing plugin identity, audience, tool connection, OAuth configuration,
onboarding, default prompts and toolkit skill are unchanged. Private package
release and read-back verified version 1.4.0 and the exact generated reference.
The Creator Studio planner now injects the compact standing directions into
both existing provider requests and accepts an empty optional film-specific
field. The storyboard, Map Editor and Motion Studio copy-brief paths use the
same generated direction. No renderer, provider, model or Firebase backend
was redeployed; direct backend callers still need the skill or their own
production instructions.
