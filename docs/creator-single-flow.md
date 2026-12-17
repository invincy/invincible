# Creator Studio: one video flow

## Video clips shorter than their scenes

Quick Review and Motion Studio load the timeline when a source clip ends before
its scene. Both show the required source end and the available footage duration.
Review plays available footage and marks the missing portion of that scene.
MP4 export requires a clip that covers the full trim. Use a longer source or a
valid trim in Motion Studio, keeping the narration and scene boundaries in sync.

The focused Chromium regression covered valid footage, the missing portion, the
next scene, and the MP4 export guard with synthetic media and fixture project
storage. It did not change or verify the signed-in Winter project.

## Long documentaries and reusable Shorts

Landscape 16:9 masters already use the native Studio renderer and MP4 exporter.
Keep the first documentary within the existing ten-minute limit. The optional
`shortCuts` manifest field saves up to 30 named cuts, each with `id`, `title`,
optional `hook`, `firstSceneId`, and `lastSceneId`. Cuts span complete existing
scenes, in order, for up to 180 seconds. The hook is planning metadata, never
additional synthesized narration. Source changes appear in the next cut review.

In Motion Studio, open Settings → Advanced → **Shorts from this video** (the
standalone Studio has the same Advanced disclosure). Choose the first and last
scene, give the cut an independent title/hook, and Save cut, then Save the video.
Review portrait opens a temporary native preview with the exact source recording
trimmed to those scenes. Play, seek, export a narrated portrait MP4, or download
editable JSON for individual framing adjustments through the existing reviewed
import in a separate project. This does not replace the landscape master.
Remove cut changes only the cut metadata; the underlying scenes and media remain.

Scene IDs, local animation keys, map source offsets, media IDs and source bytes
are retained. Main and scene-attached sounds are cropped at measured source
positions; no audio speed conversion runs here. Missing media, invalid scene
references, boundaries through sound fades and cuts beginning midway through
looping audio fail with actionable messages. Repeating audio is supported when
the cut starts at a loop boundary. The native portrait compositor must be reviewed;
this is not automatic per-object reframing or a guarantee of readable map labels.

Verification: `node --test tests/creator-short-cuts.mjs` and
`node tests/creator-short-cuts-browser.cjs` cover preservation, source gaps,
voiceover samples, source trimming, loop boundaries, cloud reload and a real native
1080×1920 MP4 containing audio. The original film still needs its measured audio,
reviewed animation, preview and full MP4 verification.

Motion Studio opens its saved video draft without importing a plugin plan in the
background. Plans enter through explicit review/apply; an existing draft still needs
confirmation before replacement. Old plugin metadata remains readable without locking
instruction edits, hiding map export controls or taking priority over a native plan.
Export requires at least one scene.

For direct Codex production: create/open the project, generate the final MP3, run local
Whisper and choose **Download timing for Codex**. This includes exact segment/word times,
narration, instructions and the private audio asset ID. In Motion Studio use **Copy
ChatGPT brief** for the current manifest schema and media IDs, then **Review import**
and **Apply reviewed import**, preview and export. Built-in planning remains optional.
Project narration/instructions populate Script even before a transcript exists.
New recordings default to final speed 1.2× with female Gemini Aoede and Social media /
engaging delivery, as explicitly requested by the owner. Saved final MP3s retain
their displayed speed without a second acceleration. Connect laptop is available
directly on the timing step; pairing failures retain the recording for retry.
Selecting a scene reuses the preview renderer instead of rebuilding unchanged maps.
Use **Sync** beside Save to load a newer saved draft from a plugin or another device
without leaving Motion Studio. The selected scene and playhead stay in place. If
local edits or a focused editor are open, Sync keeps them and directs you to review
the newer cloud draft before saving.

### First draft and scene-by-scene revisions

The Director is an optional first-draft planner, not the project owner. A normal
workflow does not toggle the plugin off and on: call it for a proposal, explicitly
review/import that proposal, then edit the native result. The older Director apply
path needs its own authenticated integration verification before relying on it.
Codex and Gemini can use the same timing handoff and Video Studio manifest schema.
The timing step offers a selectable JSON handoff as well as copy/download; this
retains exact timestamps and recovers the privately saved audio reference.

Review each draft scene for geography, appearance, motion and audio cues. A draft
can be revised freely; uncertain geography must be identified rather than silently
certified. Before editing, read the latest project version. Preserve scene IDs,
other scenes, audio, and unrelated layers. A complete-manifest import must carry
those unchanged sections forward exactly. Use native scene/object controls for
small edits where practical. Explicit whole-project replacement is a separate action.
Preview the affected scene and full timeline, save, export and inspect the MP4.

Inside the desktop spatial shell, Creator home and project surfaces use the shell's
stationary backdrop and navigation. The embedded project Script surface is transparent
as well; standalone Creator pages retain their own background. Connected-space smoke,
voiceover browser checks, the production build and site-reference check passed. A live
signed-in visual comparison across other modules and physical mobile remains open.

## Creator home and project entry

Creator Studio opens on a project-first home. Existing projects are searchable
and open directly; the publishing pipeline remains available as a secondary
disclosure. Motion Studio, Map Editor, Battlefield Editor, Voiceover, Image
Studio and Assets & 3D are visible from the home. Motion Studio opens its own
project-selection view and never creates an untitled project. Choosing a saved
project opens that project's existing Motion Studio workspace; its Recent
projects selector keeps Motion Studio active when switching projects. Other
project tools retain their existing project picker, while Voiceover and Image
Studio retain their standalone routes.

The Creator Studio **New project** action immediately opens a local, unsaved
**Untitled project** on the Script step. It does not interrupt the flow with the
compact project-setup dialog. Naming the project, adding or generating the
voiceover, and entering the animation instructions happen in the normal
Script-first project sequence. The project keeps the existing Creator schema
and is written through the existing revision-aware save path.

Inside a project, a visible project toolbar links Motion Studio, Script &
scenes, Map Editor, Battlefield Editor, Assets & 3D, Image Studio and
Voiceover. Save now and Save & return use the existing revision-aware save
path. Direct tool URLs retain the project ID and select the requested existing
workbench area; no project, manifest, map or renderer schema is replaced.

The Script step owns narration and voiceover creation. After the final MP3 is
generated, **Next · Script & scenes** appears beside Download MP3. It preserves
the in-memory final MP3 while activating the project's second navigation step.
Script & scenes owns Whisper timing, timed-transcript correction, animation
instructions and scene-plan review. The browser does not open a separate page
or reload, so the generated recording remains available to Whisper.
Timing defaults to the paired laptop's local Whisper service, with OpenAI
available as a selectable cloud timestamp provider inside a saved project. The
cloud path sends the final MP3 through Invincible's authenticated server
function, receives segment and word timestamps, and saves the same project
checkpoint; no separate browser API key is exposed. The scene-planning choice
is independent: OpenAI is the recommended planner, while local Qwen remains an
optional fallback. Local Whisper remains available and free.
After generation, Final speed previews the chosen pace. Download MP3 and Next ·
Script & scenes both prepare the same pitch-preserving, speed-adjusted MP3.
Whisper receives those adjusted bytes rather than the original recording, so
the downloaded duration, transcript timestamps and scene timing agree.
Opening previews cannot be analysed as the final recording. The visible
MP3 ready → Whisper timing → Sync plan progress leads into locked timestamps,
animation instructions, sync-plan review, and finally Apply to project → Open
Motion Studio. On desktop, animation instructions use the wider left card while
the locked Whisper transcript remains visible in a separate right card. The
planner reports elapsed progress, renders the review as soon as generation
finishes, and enables Motion Studio only after the plan and final MP3 are saved.
While Qwen works, state clearly that no further click is required and that the
Review sync plan stage will open automatically; do not leave a disabled button
as the only explanation of progress.
After the final reviewed scene, one Apply action imports every locked scene and
the exact analyzed MP3 into Motion Studio. Planning requests production-safe
fallbacks, so missing verified geography becomes an explicit Canvas context
scene instead of a dead handoff. Applying immediately saves a recoverable local
Motion Studio draft. The remaining user choice is Preview full video, optionally
edit a scene, then Export MP4; do not send the user through another importer.
The sync-plan review also lists every requested production resource. Existing
project assets are reused. Historical territory requests are checked against
the bundled dated reference pack; a safe label-only locator can be created
automatically, while factual polygon extents remain queued for Map Editor
review. Missing visual resources keep their declared fallback and offer a
direct **Open Map Editor** or **Open Assets** action. A single missing asset no
longer blocks the rest of the plan.
OpenAI planning now selects the existing native Map Editor engine for geographic
segments and supplies its validated version-1 camera, label and illustrative
route instructions. Motion Studio receives those scenes as `map`, not Canvas.
The visible numbered flow reads **1 Script → 2 Sync plan → 3 Review maps → 4
Motion & export**. After a plan is applied, every generated map opens in the real
Map Editor in timeline order; Save or discard continues to the next map, and the
last map returns automatically to Motion Studio. A persistent guidance strip
states the current step and next action. Canvas remains available for
non-geographic diagrams, while project-wide Map Editor, Battlefield Editor,
Assets & 3D and Image Studio stay visible as optional tools. This does not add a
second renderer or replace a saved project's map schema.
As soon as Whisper finishes, Creator Studio checkpoints the final MP3, original
source MP3, locked transcript and current animation instructions for that
account and project. After an app restart, selecting Script & scenes opens this
checkpoint directly and re-enables Generate sync plan without repeating Script,
MP3 generation or Whisper. An interrupted Qwen request is not treated as a
completed plan; the saved inputs remain ready for a deliberate retry.
Step 2 always opens this Whisper / sync-plan workspace. Without a checkpoint it
shows the truthful ready-for-a-final-MP3 state; it never falls back to the old
empty storyboard. The old Studio / Script / More workbench strip is likewise
not part of the Step 2 header.

On wide project screens, Script and Recording share the main column and Voice
uses the side column. Script & scenes gives the Whisper / sync-plan workspace
the full project width. Phones preserve each step without horizontal overflow.

For historical projects, Map Editor's dated reference picker accepts multiple
comma-separated polity names. **Load complete year view** prepares all active
territory outlines for that year as a colour-coded review pack. The user must
still inspect the source and explicitly approve the GeoJSON before import.

### Video Director plugin — November 14, 2026

The first private ChatGPT plugin increment exposes the shared semantic contract
and deterministic compiler over a loopback streamable-HTTP MCP server. It is
read-only: ChatGPT can load the exact renderer vocabulary and compile a complete
locked plan, but applying that draft still uses Creator's existing reviewed
project flow. See [Invincible Video Director plugin](invincible-video-director-plugin.md).

### UX overhaul verification — November 13, 2026

The focused Creator browser scenario passed project creation, the project/tool
picker, instructions persistence, direct project navigation, save controls,
advanced setup, 16-scene import, reload/draft recovery and existing production
workflows. Creator home layouts passed without horizontal overflow at 320×568,
390×844, 768×1024, 1280×720 and 1440×900; the project editor also retained its
existing phone and desktop responsive checks. The voiceover-start manifest
contract and Studio/composition unit suites passed 30 cases. The focused Map
Editor unit/browser suite passed, including native MapLibre editing and
responsive layout. The complete repository unit run passed 264 tests with two
existing fixture skips; all 15 Functions and all five creator-media backend
tests passed. UI contracts, the production build, site references and diff
whitespace checks passed.

The full single-flow browser scenario reached native MP4 export but twice timed
out waiting for Chromium's download event in this environment. The focused
Studio unit contract for export capability passed, and this overhaul does not
change the exporter; a new end-to-end encoded MP4 is therefore not claimed.
Live signed-in Firebase upload, physical mobile/Safari and production
publication were not exercised. No deployment was performed.

## User workflow

Open a saved project in Studio. The opening screen has four steps:

1. **Add assets & voiceover**: choose or drop PNG/JPEG/WebP, MP4/WebM, MP3/WAV or self-contained GLB files (up to 100 MB each, audio/video up to ten minutes). Search the private shared library. Images/clips can be added as scenes; audio can be added as voiceover, music or effect. GLB is available in the focused Map Editor.
2. **Import your complete video**: Copy ChatGPT brief includes the current version-2 manifest, exact IDs and available media metadata. Add the script and measured speech cues; import one JSON, Review import, then Apply reviewed import. JSON is not executable and does not invent missing artwork, geography or narration alignment.
3. **Review scenes & audio**: map, battlefield, graphics, image and video scenes share the same timeline. Edit scene opens the existing map/battlefield tools and returns to Studio. Image overlays can appear on maps; geographic map artwork and tactical formations remain different coordinate systems.
4. **Save / Export MP4**: Save retains a local recovery version and synchronizes the owner's complete video/brand draft. Export downloads a 1080p 30-fps MP4 with attached audio. The standalone Map Editor's silent MP4 command remains available under the existing tools.

### 2.5D scenes

In Video Studio, choose **Add scene → 2.5D · Train template** for an editable portrait starting point. For a blank scene, add **Canvas / explainer**, open **Objects**, and enable **2.5D camera**. Add shared artwork as image objects. Give distant layers a low depth and foreground layers a higher depth. Depth 0 pins an overlay to the frame. Object order still controls which layers appear in front. Pan X and Pan Y are fractions of the frame, and End zoom is relative to the starting size.

The same Canvas scene can be authored in JSON. Set `engineData.parallax` to `{ "panX": 0.12, "panY": 0, "zoom": 1.08 }` and set `depth` from 0 to 1 on individual overlays. The camera eases from the initial frame to the specified pose across the scene, while object keyframes keep their existing timing. Preview and MP4 use the same projection. The browser still needs H.264 WebCodecs support for MP4 export.

### Lightweight 3D scenes

Choose **Add scene → 3D · Train stage**. Open **3D camera** to set the start and end turn, tilt and zoom. Open **3D models** to add or remove a train, rocket, tree or box, or set each object's start and end position, height, rotation and scale. A directional light casts shadows on the ground as objects move. Add screen-space titles and graphics through the existing object controls.

To reuse your own model, upload a self-contained static GLB under **Shared media**, select **Register 3D model**, then add it under **3D models**. For Motion Studio, use up to 8 MB and 20,000 triangles per model, up to six models per scene, and embedded textures up to 2048 px. Camera and model settings are editable in the version-2 JSON and use the existing preview and MP4 timeline. The renderer loads on demand and requires WebGL 2.

Script and the older production/asset-note tools remain available. Local Advanced / recording audio is an explicit session preview. It is not an upload or a cross-device attachment; use the shared uploader for persistent narration.

## Shared library

All Studio upload routes, Map Editor file uploads and the older production-clip uploader use the same account-owned library. A cloud-ID is a SHA-256 content identity, cloud- followed by 64 lowercase hex digits. Reuploading identical bytes reuses the stored original. References do not grant access to another account.

The dedicated creator-media Functions codebase exposes creatorMedia in asia-south1. It checks Firebase authentication on each action. Original files live privately under creatorMedia/{uid}/originals/{assetId} in the configured CREATOR_MEDIA_BUCKET. Backend-only metadata lives under _creatorMedia/{uid}/assets/{assetId}; pending upload receipts are separate. Metadata records name, MIME/type, size, dimensions/duration when available, credit, stable ID and completion time. The client first measures media metadata; commit verifies size, binary signature and SHA-256 of the uploaded bytes. Metadata is descriptive, not evidence for historical claims.

Uploads use an authenticated prepare call and a generation-conditional resumable upload session. Completed files are immutable; a failed retry cannot overwrite another original. The private bucket denies public exposure and allows CORS from the existing GitHub Pages origin. Originals are not placed in public Git, JSON or Firestore documents. Read actions authorize the account before issuing a 15-minute signed URL. Saved project/manifest JSON never stores that expiring URL. The client caches fetched originals locally for editing.

Map artwork uses cloudAssetId, retaining old hosted and project-private references for compatibility. A shared artwork picker is inside Images & 3D assets. Scene/library exports preserve cloud identity. Studio uses the same stable ID as fileId and retrieves the original through the authenticated media client on a new device. Existing hosted references are retained, not silently reuploaded. Older local Studio originals are uploaded when the owner explicitly saves; original source bytes are preserved.

## Video draft synchronization

Owners' drafts live at _creatorMedia/{uid}/drafts/{projectId}, alongside a revision and saved brand profiles. The backend verifies the existing Creator project owner. Payloads are bounded to 900 KB to leave room below the Firestore document limit. The local store is still an account-scoped recovery cache with immutable versions. Opening Motion Studio or Quick Preview refreshes the owner's saved cloud revision automatically when the editor has no unsaved edits. A newer revision with unsaved edits requires review before saving. A failed cloud read or validation displays the reason, offers a retry, and keeps any available local copy visible. When the record was fetched but fails validation, the owner can download its original manifest. Overlay weights accept CSS numeric weights and normalize numeric strings, normal, and bold. Saving requires a verified cloud base, and the backend still rejects stale saves. Map engine data accepts the shared, validated background settings for colour, grid, blueprint, and artwork, including on cloud drafts written by the plugin. Invited editors retain their existing Creator/map access and local Studio editing; shared cloud-draft editing and sharing another owner's private media are not added by this release.

## Deployment and checks

Deploy only functions:creator-media with CREATOR_MEDIA_BUCKET configured. This does not redeploy existing AI/TTS functions or change Firestore rules. The dedicated runtime service account has object access to this bucket, Firestore service access, and signing permission on itself. Client database rules do not open _creatorMedia. Backend source and fixtures are excluded from public Pages staging.

Run npm test, npm run test:video-studio, the existing Map Editor/history/map-animation/default/universal checks, npm run build and npm run check. The new single-flow browser test uploads synthetic image/audio, imports one map-plus-army-overlay manifest, exports with audio from an independent browser context, and checks account isolation and stale-draft conflicts through a controlled remote service. Backend tests exercise the actual handler's authentication/account scope and original-byte validation. These are distinct from signed-in production acceptance.

## Motion Studio extension — November 10, 2026

The existing Studio now exposes Canvas / explainer scenes alongside Map and Battlefield;
these are modes in the same project, compositor, manifest and MP4 exporter. The internal
`graphic` engine name and schema versions 1/2 remain compatible. Canvas supports plain,
grid, blueprint and image backgrounds. Background image IDs reference the same assets
as overlays. Grid spacing and text sizes are reference pixels at a 1080-pixel short edge.
Bundled Latin/Hindi font aliases and standard system/serif/monospace choices are available.

The Objects disclosure below preview edits screen-space overlays on every engine:
text, image, rectangle, circle, line and arrow. Select in the preview or object track;
drag to move and use the corner handle to scale. Track bodies move visibility windows;
track edges trim them. Numeric controls remain available for keyboard/mobile precision.
Motion keys edit position/scale/rotation/opacity at the playhead, with linear/smooth/hold
easing. Dragging an animated object inserts/updates a key at the current scene-local time.
Object edits retain bounded undo/redo history; external manifest edits invalidate that
history so undo cannot erase a later audio/import/scene change. Selection guides are DOM
controls and do not enter exported frames. This does not add timeline waveform editing,
formula typesetting, grouped screen objects, arbitrary custom font uploads or 3D physics.

Battlefields optionally contain up to 200 `projectiles`. Each has id, normalized from/to,
launchSeconds, flightSeconds, arcHeight, radius, color, impactSeconds and impactRadius.
The flight is a deterministic parabolic trajectory; impact is an expanding fading cue.
All timing fits within the scene; scene resizing retimes flights and impacts. These are
explicit authored cues, not automatic collision detection. Formation movement remains
authored through the existing paths. Place the target at the arrival position/time.

Sound effects/music can repeat one original trimmed source segment with `loop:true`
and `sourceDurationSeconds`; clip duration controls the total repeated span. Volume and
fades cover that whole span. Preview and export use the same clip timing and loop bounds;
voiceover looping is rejected. Add cannon and impact clips at scene start plus launch
and arrival times. No sound is synthesized or automatically attached to a projectile.

Copy ChatGPT brief documents the complete accepted schema. JSON supplies every render
property, including backgrounds, fonts, shapes, paths, effects and audio clips; manual
controls edit that same canonical data. Media files must exist and be accessible via
exact references. Unknown fields and missing files fail explicitly. No executable JSON
commands, inferred speech alignment or invented media IDs are supported.

`creator/video-studio/motion-example.json` is a six-second asset-free import example,
not a finished film or a scientific/historical reconstruction. Import using the existing
Review import / Apply reviewed import controls, then Export MP4.

### Verification and continuation

Base checkout: `b66808a41729ccb97433c9bddcee2152e9facbc9`.
All 231 repository Node cases ran: 229 passed, two existing skips. Focused Studio cases:
30 passed, including six new tests for schema roundtrip, invalid imports, trajectory
seeks/retiming, audio-loop samples/scheduling, typography scaling and the AI brief.
The later loop-seam interpolation correction passed the six affected new tests.
Site references and diff whitespace checks passed. An isolated DOM check exercised font
edits, undo/redo, key insertion, blueprint selection, duplicate/delete and cleanup.

Browser verification is **unfinished**: the required Video Studio command stopped when
Chromium aborted at startup (`socket() failed: Operation not permitted`). No workaround
or permissions change was attempted. Consequently canvas/pointer layout, real WebAudio
loop seams, mobile interaction, saved-account behavior and a new encoded MP4 are not
certified. Production Firebase permissions and deployment were not exercised.

On a machine with Chrome, run `npm run test:video-studio` and
`node tests/creator-motion-studio-browser.cjs` (set CHROMIUM_EXECUTABLE if necessary).
The added browser scenario exercises the real import, manual font edit, undo/redo,
save/reload, responsive width and native JSON-to-MP4 export. Inspect its resulting
`.test-output/creator-motion-studio.mp4`, verify both streams when adding real audio,
and review dragging/resizing/track trims on desktop and mobile before publishing.
Publication was subsequently authorized by the user. The GitHub Pages workflow publishes the master branch; its run result is the authority for deployment status. Browser/media verification limits above still apply.

Completed sync plans are stored with the signed-in account's Creator-project checkpoint.
Reopening Step 2 restores the finished plan at review instead of making the user
regenerate it. The compatible pending-draft cache remains a fallback; a stale plan or a
plan from another project is not shown.

The native OpenAI handoff uses the saved scene endpoints when they are available.
Rounded map durations are fitted to those bounds at import. Adjacent scenes may share
a boundary, and a real overlap remains a validation error. Previously generated
plans can use this fix without running transcription or scene planning again.

In Motion Studio, **Create & import → View current draft JSON** loads the active
draft into the existing JSON editor. This works without clipboard access. Review
edited or uploaded JSON before applying it, then use **Save** to sync the draft.
Hindi Canvas overlays use the bundled Devanagari font in both preview and export.

During generated-map review, the project bar's **Save now** checkpoints the active
map into the video draft without advancing the review. **Save scene & continue**
checkpoints before advancing. The embedded map frame starts in the video aspect ratio.
Native Map and Canvas scenes can be converted from **Selected scene** through the
review step, preserving the scene ID, timing, and separate overlays.
Blue Marble supports optional modern OpenFreeMap place labels and borders.
The private media panel reports connection failures and times out with a retry action.

Applied Director projects reopen on **Saved sync plan** with one **Continue · Review
maps** action. The Director's `area=Studio` handoff enters generated-map review directly.
Exact scene start/end timestamps outrank rounded duration hints; Map animations are
retimed to those locked bounds before Motion Studio validation. A failed map handoff
returns to the still-saved Sync plan instead of leaving a blank Studio surface. Saved
maps are skipped on retry, unfinished maps resume in order, and the last map returns to
Motion Studio automatically.

## Reviewed-plan handoff verification — November 13, 2026

A signed-in production test applied a four-scene OpenAI sync plan with its exact
12.10-second MP3, opened the resulting Motion Studio timeline, played the full-video
preview and completed the browser's H.264/AAC MP4 export. The test exposed an outer-page
handoff defect: Motion Studio was loaded internally while the Script workspace remained
visible. Applying a reviewed plan now switches the outer project workspace to Review maps
or Motion & export as soon as the import succeeds. Cancelling replacement keeps the
current Script workspace and existing Motion Studio draft unchanged. The focused Creator
browser flow and the complete repository test suite cover the corrected navigation and
existing project compatibility; production Firebase rules and Functions were not changed.

## Visual continuity and atmospheric diagrams — November 14, 2026

Natural pauses between locked transcript segments hold the preceding visual instead of
showing the brand background as a black interruption. Transcript and voiceover timing
remain unchanged. Non-geographic atmospheric mechanism scenes compile to an editable
Canvas cross-section with an ocean surface, converging surface winds, rising air and
restrained cloud cues. Older saved ITCZ-style Canvas instructions without an explicit
preset receive the same compatibility treatment when reopened.

## Structured agent updates — November 16, 2026

Motion & export exposes `window.invincibleAgent` while that workspace is mounted:
`getProjectJSON()`, `getSceneSummary()`, `validateJSON(payload)` and
`applyPatch(payload)` return promises with `{ok, revision, ...}` or
`{ok:false, errors:[{code,message}]}`. Reads identify staged manual edits; the
manifest returned by getProjectJSON is the last saved canonical video when present.
The existing `_creatorMedia/{uid}/drafts/{projectId}` record remains authoritative
for the assembled video, tied to the existing Creator project and owner. No new
collection, server or project URL is introduced. Script/storyboard remains its
existing planning data; Review maps and Motion use the same video manifest.

Use `expectedRevision` from the read response. Full manifests replace the video.
A patch uses `{patchSceneId:"scene-4", expectedRevision:3, changes:{...}}`.
Nested objects merge. Arrays of objects with IDs merge by ID; omitted items and
empty arrays are preserved. Arrays without IDs (camera keys, coordinates) require
an explicit `{$replace:[...]}`. This also supports intentional layer removal by
replacing that array after reading it. A patch cannot rename its scene ID. Shared
native sources detach before a scene's inline map is edited, preserving siblings.
All results pass the existing manifest/map validators before persistence.

Browser agents without console access use View scene summary (read-only), View
instructions, and the existing Review import / Apply reviewed import buttons.
The summary is separate from import input and cannot become a replacement manifest.
Apply now saves through the same cloud save service as manual Save and Save now.
Local file references are uploaded with the existing content-addressed media
prepare/upload/commit flow before saving their cloud identities. Native maps are
inline configuration, not missing media files: they need no fabricated cloud map
receipt. Cloud media must already exist or have original bytes available locally.
URLs and legacy map storage references retain their existing renderer/access checks.

A preview failure leaves valid scene configuration intact and reports the media
error; it never changes the engine to Canvas. Export still requires successful
media decoding and the existing native renderer. Cloud saves use the existing
transactional revision check; failed cloud saves do not advance the local draft
pointer. Reload prefers the saved cloud video. The top project Save now action
now saves the active Motion workspace as well as focused map edits.

External agents can use the visible controls with the signed-in owner session.
No new public HTTP write endpoint is exposed. The existing authenticated callable
remains the persistence transport; client validation is not a security boundary,
and its server ownership/revision enforcement is unchanged.

## AI-free scene templates — 17 December 2026

Motion Studio → Scenes → **Scene templates** creates editable native scenes from
short user-supplied text. Choose Editorial / AdiChimp, Campaign / NGO or Learn /
Science styling. Templates include a sourced news headline, verified impact
figure, call to action, causal explanation, question/answer reveal, framed real
photo and a caption/credit overlay for existing footage. For the photo template,
select a source image scene first; for the footage caption, select an image or
video. Imported media remains in the existing private asset library.

The recipes use existing bundled fonts, rounded local plates, image borders,
frame corners, timed motion and native portrait/landscape layouts. They neither
call an LLM nor create a new renderer, media upload, or paid API request. New
scenes append after the existing visual timeline without moving earlier scene
starts or narration; the footage template adds only new overlay layers to the
selected scene. Review the resulting composition and edit the duration to match
speech. Source/credit fields are mandatory where applicable, but user-supplied
claims and rights still need verification. Private NGO footage must be approved
for the intended use; a frame/label is not anonymization.

The public Geography library and Monsoon lesson now link back to the public
Geography library rather than the owner-only Company to Crown entry. The existing
private history routes remain compatible. The public site and repository still
serve client code, not private originals; this is navigation separation, not a
new security boundary or a separately hosted Learn product.

Run `node --test tests/creator-scene-templates.mjs tests/creator-video-studio.mjs
tests/creator-studio-composition.mjs` and
`node tests/creator-scene-templates-browser.cjs` for focused checks.
The templates are an initial reusable layer library; automatic script-to-template
selection, batch campaign packs, interactive Learn publishing and a larger curated
artwork library are separate next steps.

The public Geography library also uses one reviewed topic-card template and
a data-only catalog (`learn/geography/catalog.js`). Adding a public lesson only
requires its catalog metadata and already-published lesson/cover. The renderer
rejects private/remote paths, escapes display content, and keeps planned topics
non-clickable. It does not publish private Creator assets automatically.

Verification: 72 focused Creator unit cases, two public-catalog cases, actual
Studio browser template add/save/reload and preview (390px and 1440px),
public catalog navigation/no Firebase requests, site references and whitespace
checks passed. Browser tests use isolated fake media/auth responses, not a
production account. Five existing Learn science/audio tests also failed on the
unchanged base commit (16 of 21 passed); this release does not alter those
models or recordings. No new end-to-end MP4 or live-account export is claimed.
