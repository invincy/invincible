# Working on Invincible

Read README.md first. Use docs/firebase-storage.md for persistence paths and docs/code-review.md for the outstanding review findings.

## Reusable tools and direct narration access

Before building a new model, graphic, website feature, map or production helper,
read [the agent toolkit](docs/agent-toolkit/README.md) and select an existing
capability that fits. Its [catalog](docs/agent-toolkit/catalog.json) distinguishes
tested tools from research candidates. The pinned CPU/WASM runner is in
`local-ai/agent-toolkit`; it runs in a suitable cloud-agent shell and in the
`Agent toolkit` GitHub Actions workflow without a paired laptop. Run its capability
check first. A catalog entry is not proof of installation or host authorization.
The existing MCP server also has a prepared toolkit API bridge. Feature-detect
`get_creator_toolkit_capabilities` and use its job/status/download tools only when
available. Backend activation is deferred to the laptop handoff in
`docs/agent-toolkit/activation.md`; a package version is not deployment evidence.

Use the authenticated Invincible plugin before browser UI for supported narration
operations: discover `list_creator_voices`, `generate_creator_voiceover` and
`get_creator_voiceover`. Read the profile first. Reuse known recording job IDs and
stable generation idempotency keys. Retrieval renews a private download link;
it must not regenerate or retime an original. Preserve each recording's existing
speed; a final-speed MP3 returned with playbackRate 1 is played at rate 1.
An uploaded legacy asset ID is not a voiceover job ID. Never invent IDs or claim
that listing asset metadata downloads the recording. See the toolkit guide for
current access boundaries. Keep private originals out of public Actions inputs,
logs and artifacts. Use the browser for unsupported UI work or visual review.

## Visual benchmark lookup — new scenes and assets

Before designing new visual artwork, a scene, Learn chapter, LIC presentation
or campaign composition, select the closest entry in the
[visual reference manifest](docs/visual-references/README.md). Inspect its four
actual source frames and notes; use an optional second reference only when it
adds something. Follow the minimal production loop there. For existing films,
preserve approved choices. If visual access is unavailable, explicitly mark
the reference uninspected rather than inventing what it shows. Reference
lookup is a lightweight step, not an automatic media-generation or paid API call.

## Documentary motion — standing standard for every video and guided presentation

For any Invincible/AdiChimp documentary, Short, explainer, narrated Learn lesson
or plan presentation, even when the task starts in an ordinary chat, read
[the standing documentary motion standard](docs/adichimp/DIRECTION.md#visual-focus-and-motion)
before planning or editing. It is non-optional production direction, not a
brand preset or topic-only note. Plan spoken-anchor visuals, purposeful motion
through holds, progressive object reveals, minimal kinetic text and actual
render/audio QA; brief purposeful holds are allowed. Keep the native contract,
facts, approved audio and current film choices intact. Use the shared
Creator Studio/Map Editor handoffs and Video Director skill. Never wait for the
owner to repeat these preferences.

## Map Editor — permanent standard for every film

For **any** Map Editor or map-video task, read and follow [docs/map-editor-production-standard.md](docs/map-editor-production-standard.md) before planning, editing, importing, previewing or exporting. This applies to every project and future video, not only Panipat. It defines the existing NASA imagery/country-overlay reference, source accuracy, large typography and rounded cards, intentional camera/layer animation, audio timing, preservation of editor features and actual-video acceptance checks. Current user instructions override style defaults. Keep film-specific content in its own brief.

For historical map documentaries, apply the [History documentary motion profile](docs/map-editor-production-standard.md#history-documentary-motion-profile) by default: narration-led camera travel with subtle motion during holds, sourced date-specific polity extents and control distinctions, consistent faction identities, restrained non-overlapping labels, and relevant period-correct leader/army artwork. Save the shot and faction choices with the project handoff; the owner should not need to repeat this direction to each agent. A visual preset or successful encode alone does not satisfy the profile. Keep [faction identity plates separate from troop formations](docs/map-editor-production-standard.md#faction-identity-plates-are-not-troop-formations): kingdoms use the period-correct leader and verified emblem, companies use their own verified period flag or seal, and soldiers belong to force/deployment visuals rather than above political nameplates. Do not invent missing emblems.

- Main React source is in react/src; react-dist is generated and checked in for GitHub Pages. Rebuild using npm run build; it refreshes every active HTML loader with content-hashed JS/CSS names. Keep the entry URL identical to lazy imports; do not add a query alias. Dashboard layout belongs only in dashboard.css.
- Native pages still exist. Keep shared/navigation.js as the single page/tab configuration and load site-nav.js as an ES module. Do not paste navigation lists into HTML.
- Firebase config lives in shared/firebase-config.js. React and CDN auth adapters must use the same project, default app, and persistence policy. Restore auth before protected reads; stop stale account listeners on account changes.
- Preserve existing database paths and steps/subtasks compatibility unless the task explicitly includes a data migration. Do not remove ownership checks or broaden rules to fix an access error.
- Keep one active Journal bundle. Its original source project is missing; do not assume react's build regenerates it. Review the readable Journal stroke adapter before changing persistence.
- Keep reminders/service-worker.js as a retirement endpoint until legacy installations no longer need it.
- Match verification to the risk of the change. For cosmetic V2 edits limited to `react/src/dashboard-guide.css`, `react/v2/ConstellationNav.jsx`, or `react/v2/PageIcon.jsx`, run the V2 build/stage checks, `npm run test:v2`, and `npm run test:v2:smoke`; do not wait for Firebase/editor scenarios, Firefox, the full responsive matrix, or V1 regressions. For V2 interaction or state changes, run the relevant unit tests and full V2 browser suite. For auth, persistence, shared navigation, build tooling, test infrastructure, or V1 changes, run the full repository checks. Check dynamic UI states before pruning CSS or event handlers. Add tests for meaningful behavior changes, not cosmetic edits alone.
- Record what changed, what was verified, and what remains uncertain in the existing documentation. Production Firebase permissions require a real signed-in check; fixtures and builds cannot establish them.

## Shared Antigravity / Codex project instructions

Before making or editing a video, read the shared [Creator Studio video workflow](creator/video-workflow.html). This is the same guide available from Creator Studio and shared with Gemini.

Use Creator Studio's four-step workflow for video production: Script, Sync plan,
Review maps, and Motion & export. Reuse the saved MP3 and measured timing where
available. For new timing, use the project's selected Local Whisper or OpenAI mode.
Codex, Gemini and human edits use the same native project and manifest.
Treat generated scenes as drafts for scene-by-scene review, not verified geography.
Before a revision, open **Motion & export → Create & import → View current draft JSON**
to read the active draft. Preserve stable scene IDs,
unselected scenes, audio timing and unrelated layers. Change only the requested
scene/property. Do not regenerate the whole film for a colour, artwork or geography
correction. Apply changes through **Review import → Apply reviewed import → Save**.
When the user requests a finished video, preview the result and verify the MP4 export.

The owner's intended voice defaults are Gemini Aoede (female), Social media /
engaging delivery, and 1.2× final speed. Preserve them. Retiming must happen once;
reopening the final MP3 must retain its displayed speed without accelerating it again.

These rules belong to `invincy/invincible`. Keep the detailed production knowledge here and in the generated motion reference bundled with the existing Video Director skill. A short, conditional user preference may point ordinary chats to this standard; do not apply the whole project architecture or film-specific content to unrelated work.

### Read only the context the task needs

- HyperFrames, cloud-session video tools or LIC presentation motion: read
  [the integration guide](docs/hyperframes-integration.md). Distinguish the
  existing Invincible connection, local CLI/skills, and the native Studio cloud
  queue. Use the open-source framework on our infrastructure; do not introduce
  HeyGen accounts, OAuth, API keys or hosted rendering. Discover live tools
  and account access; installed skills or a packaged MCP URL are not proof of
  an authenticated cloud operation. Improve an existing presentation in its
  own source/controller and preserve its financial model and approved audio.
- AdiChimp research/story/script: [shared playbook](docs/adichimp/PLAYBOOK.md).
  Animation/audio/packaging: [production direction](docs/adichimp/DIRECTION.md).
  Read [learning evidence](docs/adichimp/LESSONS_LEARNED.md) before drawing retention
  conclusions. Record the context version/hash in each film's editorial brief.
  The editorial brief is a sidecar, never an alternative Studio import schema.
- Creative direction: [CREATIVE_BIBLE.md](CREATIVE_BIBLE.md).
- Map editing, geography, JSON, assets or export: [MAP_EDITOR.md](MAP_EDITOR.md) and the permanent production standard linked above.
- Narration, timing, composition or video delivery: [VIDEO_PRODUCTION.md](VIDEO_PRODUCTION.md).
- Existing Creator contracts: [one video flow](docs/creator-single-flow.md) and [universal architecture](docs/creator-studio-universal.md). Older phase notes describe history; inspect current code before treating a deferred feature as unavailable.

Explicit current user instructions override creative defaults. Preserve existing safety, data and compatibility requirements. The permanent map standard remains the detailed quality authority; these companion files route work through the current implementation rather than creating a competing standard. Respect applicable nested instructions. Check the checked-out branch and actual files; do not assume another checkout's capabilities or uncommitted work are present.

### Execution boundaries

- Inspect `git status`, relevant diffs, current entry points, schema and tests before editing. Preserve unrelated tracked, untracked and staged changes, including edits within a file you touch. Do not reset, clean, switch branches or rewrite another agent's work to simplify a task.
- Creator is native JavaScript. Reuse its existing scenes, timeline, Map Editor, media library, JSON import/review, save/recovery and MP4 export. Extend common capabilities once; keep film choreography in project data. Do not migrate Creator to React as a side effect.
- Do not create duplicate editors, standalone film/demo pages, title-selected renderer modes or parallel production pipelines without explicit user approval. Existing examples are reference/test data, not permission to create another Panipat page. Never bypass this by renaming a demo a harness.
- Production browser screenshot loops, screen recording and browser-frame capture require explicit user approval after documenting the specific native-export limitation and the smallest proposed remedy. Inspect and fix the native path first when within scope. Native deterministic frame rendering is required and is not screenshot capture; browser automation may drive the real editor/exporter or verify UI.
- Keep UI concise: short action labels, useful status/errors and advanced controls in the existing disclosure areas. Keep implementation notes in documentation, not film overlays or long UI explanations. Preserve accessibility, mobile operation and existing controls.
- Make reasonable reversible choices and finish the authorized work. Ask only for missing decisions that affect correctness, approval of a prohibited alternative, or genuinely destructive/out-of-scope actions. Publish completed Invincible website changes through the existing GitHub Pages workflow and verify the live result. The owner has authorized the commits and pushes required for these releases. Other deployments require separate authorization.

### Bounded verification and completion

Choose checks by affected behavior before running them. Documentation-only work needs source/path/link consistency and diff/whitespace review, not app rebuilds or a full browser matrix. Focused Creator/map changes need the affected unit and browser checks from MAP_EDITOR.md; shared auth, persistence, navigation, build or test-infrastructure changes still require the broader checks specified above. This is not permission to skip those checks.

Run each required check once; repeat only after a relevant fix or a diagnosed transient failure. Investigate a failure, then report an evidenced baseline/environment limitation rather than looping installs, renders or unrelated repairs. For video work, verify a short representative segment before the complete native export; do not repeatedly export the full film for minor iteration.

Before declaring completion, compare the result with the requested acceptance criteria, review the final diff/status and list changed files, checks/results, output references and any unfinished verification. A plan, JSON file, passing fixture or attractive still alone does not establish a finished video. Preserve durable project handoff data so either agent can resume without reconstructing the chat.
