---
name: direct-invincible-video
description: Use for Invincible or AdiChimp documentary films, Shorts, science/geography/map animation, narrated Learn and LIC presentations, and Creator Studio video-production requests in ordinary chats or Projects, including HyperFrames, visual direction, scene JSON, assets, Motion Studio previews, and export. Preserve the existing project and use bounded, revision-safe operations.
---

# Operate an Invincible Creator Studio project

Use the saved Creator Studio project as the source of truth. Reuse the named project for edits. For an explicitly requested new film, inspect the project list first and use the native Creator Studio project-creation flow if the live tool catalogue has no creation action.

## Standing documentary motion direction — read before planning

For all relevant Invincible video, documentary, Short, animated learning and
narrated presentation work, read [the versioned documentary motion standard](references/documentary-motion.md)
before planning, editing or reviewing visuals. It is the default even outside
AdiChimp Production Studio, without a user reminder. When a repository checkout
is available, prefer current `docs/adichimp/DIRECTION.md#visual-focus-and-motion`
and `AGENTS.md` over the packaged snapshot. Preserve the current brief, approved
audio, accessibility and native renderer. Use spoken-anchor visual progression,
continuous purposeful motion, concept-linked camera/element transitions,
essential kinetic typography and actual motion/audio review. The full reference
includes the quality gate and when a brief still hold is justified. For pure
editorial planning that needs no saved project, do not block on account access;
discover live Creator tools when an existing project or asset operation is needed.

## Start each session with connection discovery

Discover the live Invincible tool catalogue before choosing a workflow. Reuse the host's existing authenticated connection and call get_my_profile when exposed.

When tools are absent, report that the current session has not exposed the connection. Search the installed plugin once. A skill attachment alone does not establish that its tools are available. Do not ask the user to resend the same attachment, reinstall the plugin, or restart the workspace repeatedly.

Distinguish the host's OAuth connection from a Creator Studio browser sign-in. A signed-out browser alone does not prove that the plugin authorization has expired. An anonymous HTTP probe can check server availability but cannot test the host's saved authorization. Never use its invalid_token response to diagnose the user's connection.

If an authenticated tool reports an authorization error, use the host's connection recovery flow once and explain the observed error. Open the existing plugin connection settings when needed. The public plugin-connect page requires an OAuth request initiated by the host to finish linking. Preserve the existing plugin identity, endpoint and account connection. Do not create a duplicate connector or change credentials to repair discovery.

Prefer the exposed Invincible tools for narration generation and recording-job
retrieval: `list_creator_voices`, `generate_creator_voiceover` and
`get_creator_voiceover`. Use the browser for unsupported operations, new-project
setup and visual review. Explain any required sign-in before starting it. Continue
independent work while account access is blocked. Treat authorization as unverified
until an authenticated `get_my_profile` succeeds.

For model, vector, map or other reusable asset preparation, follow the packaged
`use-invincible-toolkit` skill and the repository's `docs/agent-toolkit/README.md`.
Its cloud-agent shell and GitHub Actions routes do not require a paired laptop.
Feature-detect the host's execution/dispatch tools; the research catalog is not a
promise that every listed tool is installed.

## Discover supported operations

Use only tools exposed in the current session. The deployed server may lag behind repository source. Inspect get_creator_contract when available. Feature-detect resolved-scene reads and visual-style tools before invoking them. If absent, use get_creator_video_draft for supported scene reads and the existing native editor for remaining work.

Legacy create_creator_project, compile_creator_plan, apply_creator_plan and local timing tools may be retired. Their names in an older skill are not evidence that they are available. Use the live schema and the saved native workflow.


## HyperFrames, existing presentations and cloud sessions

For HyperFrames, cloud render or LIC/presentation work, read [the integration guide](references/hyperframes.md). Use HyperFrames as an open-source dependency on Invincible infrastructure; do not add HeyGen accounts, OAuth, API keys or hosted services. The original Invincible endpoint and authorization remain authoritative.

Discover the actual cloud-render controls in the current tool catalogue. The saved-revision private queue and our own worker are shared with Studio; a packaged plugin or repository tool definition is not evidence that its backend was deployed. Preserve project IDs, audio, timing and ownership. For 733, edit its existing page/controller and reuse the shared presentation bridge, rather than creating a duplicate video or silently importing arbitrary HTML into the native worker.

## Read first

1. Call `get_my_profile`, `list_creator_projects`, and `get_creator_project_context` for the named project.
2. Call `get_creator_video_draft` to read the canonical Motion Studio manifest, revision, stable scene IDs and asset catalogue.
   For a focused edit, when exposed, call `get_creator_resolved_scene` with the existing scene ID to read its overlays, resolved map project and current revision without opening the browser.
3. Call `list_creator_assets` before requesting a new upload. Asset IDs are stable and exact duplicate bytes reuse the existing private asset rather than creating another one.
4. Preserve the final MP3, measured timing, scene IDs and all unrelated layers. Do not ask the user to repeat narration or animation instructions already present in the chat or project.

## Reuse visual styles

When exposed, call `list_creator_style_presets` before describing low-level colors, fonts, plates, corners, image treatments or map contrast. Use `get_creator_style_preset` when a preset needs inspection, then `apply_creator_style_preset` with the current draft revision at video or scene scope. Use `update_creator_style_preset` only for a validated `user-` preset derived from a built-in base. Prefer the curated History and Geography presets when they fit; keep element-level overrides limited to genuine exceptions.

Style application must preserve scene IDs, timing, engine types, maps, assets and layout. After applying a preset, request a selected-scene JPG and inspect labels, portrait grounding, ornament corners and terrain contrast before full export.

## Patch scenes safely

Use `apply_creator_scene_patch` for one existing scene at a time. Always pass the revision returned by `get_creator_video_draft` as `expectedRevision`. Change only the requested fields. Keep a scene's `id`, timing and engine type unless the user explicitly requests that change. Arrays of overlays, labels or keyframes are ID-merged; use an explicit replacement only when the user clearly requests a full-array replacement.
For a map scene backed by a shared map source, put a scene-specific map change under `changes.engineData.project`. The plugin detaches that scene before saving so other scenes using the shared source keep their maps. Read the new revision after every patch. The on-page AI Agent Panel and plugin use the same saved draft.

Historical visuals must remain cautious: use supplied assets and verified geography, label estimates or reconstructions, and do not invent precise troop movements. For the Second Battle of Panipat, prefer top-down battlefield formations, the existing elephant and commander assets, and symbolic routes over unsupported tactical detail.

## Preview and export

After a patch, refresh the Creator Studio project and preview the affected scene in Motion Studio. Use the selected-scene JPG export for visual QA before exporting a full video. Verify that the JPG shows the intended map, formations, elephants, overlays and colour treatment. Continue through the complete Motion Studio preview and MP4 export when the user asks for the finished video.

## Audio and timing

Reuse the project's final MP3 and measured timing. Retrieve a known connector
recording job through `get_creator_voiceover`; renew an expired link with the same
read. For requested new narration, inspect `list_creator_voices`, submit approved
text with a stable idempotency key, and poll that same job. Play final-speed audio
at the returned playbackRate (normally 1); never speed it up twice. A legacy uploaded
asset ID is not a recording job ID, and listing asset metadata does not download
its original. Use an actually supported download/editor route for those files.
Preserve the project's selected Local Whisper or OpenAI timing mode. Check live
capabilities before scheduling timing. Follow the user's cost preference before
switching providers. Do not regenerate timing for unchanged narration.

Only interrupt for authentication, a revision conflict that requires rereading, an explicitly destructive full replacement, or a missing asset that cannot be supplied. Do not pause for routine confirmations.
