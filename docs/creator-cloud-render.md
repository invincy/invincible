# Creator Studio: export without a paired laptop

The existing project, Script → Sync plan → Review maps → Motion & export sequence,
private library and canonical manifest remain authoritative. In Motion Studio,
open **Export options → Render in cloud**. Submission saves the current draft and
uploads device-only media through the existing library flow. The server renders
that exact saved revision. Queued work survives closing the page, changing devices
and later project edits. Reopen the project and use Refresh to recover its latest
job, progress, cancellation or download. Download requests issue fresh 15-minute
private URLs rather than saving expiring URLs in the project.

Cloud timing and planning already exist in Script & scenes. Select the existing
OpenAI cloud options when the paired laptop is off; those providers retain their
own costs. The older laptop/Qwen automatic-generation panel is still local.
Remote scene changes can use the existing native editor or authenticated Creator
scene tools. Installing HyperFrames does not host a Codex agent or include an AI
subscription. No new paid narration, transcription or model request is made by
the export endpoint.

## Implementation boundary

The existing Invincible plugin now defines availability, submit, latest-job,
status, cancellation and private-download controls for this same queue. They
require deployment of the updated MCP backend; a plugin update alone cannot
activate server code. No HeyGen account, OAuth, API or hosted service is used.
Read [HyperFrames integration and plan fit](hyperframes-integration.md).

`creatorRender` is a new authenticated callable in the existing `creator-media`
codebase. It checks the owning Creator project, saved draft revision, one active
job per account, at most 20 submissions per UTC day and the existing ten-minute /
Full HD / 30 fps limits. Backend-only job snapshots and output pointers live at
`_creatorMedia/{uid}/renders/{jobId}`; `renderProjects/{projectId}` holds the latest
job pointer. Firestore client rules and existing project/media paths are unchanged.

Cloud Tasks invokes an IAM-private Cloud Run worker using OIDC. The worker loads
the exact repository version deployed with its container. Chromium runs the
existing native Studio compositor and audio mixer. Absolute-time canvas frames
feed **@hyperframes/engine 0.10.22**'s streaming H.264 encoder; the original audio
samples are mixed with the existing trim/gain/loop/fade semantics and muxed as AAC.
The worker checks dimensions, duration, audio presence and complete FFmpeg decode
before publishing a completed job. Progress is written once per rendered second.
Cancellation is checked at those checkpoints and again before completing output.
Generation IDs and worker leases prevent late/duplicate tasks completing a newer
attempt. Completed objects remain private under
`creatorMedia/{uid}/renders/{jobId}/{lease}/video.mp4`.

This is remote export of the **existing editable Studio scene types**, using
HyperFrames encoding. It is not an arbitrary HyperFrames HTML importer, a new
HTML scene editor, an additional independent timeline or a claim that every
HyperFrames catalog effect is now available. No browser screenshots or screen
recordings produce video frames. Future HTML-scene authoring needs its own
reviewed schema, preview, isolation and compatibility work.

Private originals are resolved using the job owner's library records and checked
by hash. Local files, blob/data URLs and legacy project Storage artwork references
must be uploaded/re-added through the existing library before remote rendering.
Source media is limited to 300 MB per job. Public remote media uses HyperFrames'
public-HTTPS downloader, which checks DNS targets and redirect destinations.
External executable content is blocked in the worker browser; JSON imports cannot
supply executable code. Missing media or unavailable WebGL blocks completion.

## Activation on the existing Google Cloud project

Cloud compute, Cloud Build, Artifact Registry, task requests, stored outputs and
network transfer can incur charges. Zero minimum instances avoids a permanently
running rendering machine; maximum instances and the queue are limited to one.
These limits are not a monetary spending cap. No exact per-video price is claimed.

The deployment requires an authenticated Google Cloud administrator, Firebase
deployment access and an existing billed project. A laptop is not required:
[Google Cloud's mobile app supports Cloud Shell](https://support.google.com/cloud/answer/6143581),
and [Firebase's Cloud Shell](https://firebase.google.com/docs/cloud-shell) provides
pre-installed, authenticated gcloud and Firebase tools. Open Cloud Shell while
signed in with the project's owner account, and run:

```bash
git clone --depth 1 --branch master https://github.com/invincy/invincible.git invincible-cloud-setup
cd invincible-cloud-setup
bash scripts/deploy-cloud-render.sh
bash scripts/deploy-creator-render-controls.sh
```

If that directory already exists, reuse it after preserving any local edits and
updating its branch; do not delete an existing checkout to repeat setup. The Bash
script accepts optional positional project, region and existing bucket arguments.
It installs the media Functions dependencies before deploying only creatorRender.
The Windows PowerShell alternative remains:

```powershell
gcloud auth login
npx firebase-tools login
./scripts/deploy-cloud-render.ps1
./scripts/deploy-creator-render-controls.ps1
```

The script reads the deployed creatorMedia function's configured bucket. If that
lookup is unavailable, pass `-Bucket <existing-CREATOR_MEDIA_BUCKET>` explicitly.
It preserves other environment parameters, publishes the creatorRender
callable, and does not deploy rules, TTS, the default Functions codebase or a new
media bucket. Cloud Build receives only Creator runtime assets, shared modules
and cloud-render runtime files; credentials and node_modules are not uploaded.

These scripts deploy the backend. The corresponding frontend must also be merged
and published through the existing GitHub Pages workflow. Until then, the public
site will not show the new controls. Report backend deployment completion in the
chat so that frontend publication and signed-in acceptance can continue.

The new worker identity has Firestore access and access to the existing media
bucket. The existing media Functions identity gains task-enqueue permission and
permission to act as the dedicated task invoker. Only that invoker receives
Cloud Run invocation access. Keep Cloud Run IAM authentication enabled. Do not
make the worker public or add an unauthenticated browser-to-worker endpoint.
No service-account key download is necessary.

Until deployment completes, Cloud export reports unavailable and local export
continues working. An updated Pages frontend alone does not activate the worker.
Rollback: pause the creator-render queue and clear CREATOR_RENDER_WORKER_URL in
the media Functions environment, then redeploy only creatorRender. Existing local
exports, projects and media remain available. Remove the new Cloud Run service
and identities only after checking whether queued work or saved outputs are needed.
Manage output retention deliberately; the deployment does not alter the original
media bucket's lifecycle rules or delete existing files.

The worker has a 27-minute processing deadline within a 30-minute task request.
Complex maps can exceed that deadline even when the film is under ten minutes.
Long-documentary throughput and container resource sizing still require production
measurement; the duration limit is not a render-time guarantee. Standard system
fonts can differ between devices and the Linux worker; choose bundled Invincible
font families when reproducible text layout matters.

## Verification

Run the media service tests, focused Studio unit tests, mobile cloud panel test
and the actual worker render test:

```sh
npm --prefix functions-media test
node --test tests/creator-video-studio.mjs tests/creator-studio-composition.mjs
node tests/creator-cloud-render-browser.cjs
node tests/creator-cloud-workspace-browser.cjs
node --test tests/creator-cloud-deploy.mjs
npm --prefix cloud-render test
```

After actual deployment, sign in on a phone, open an owned saved project and
submit a short narrated map/graphic video. Close the app after acceptance, keep
the laptop off, reopen from another device and download the completed MP4. Verify
the expected revision, dimensions, audio, seeking and cancellation. Check a
different account cannot submit, inspect or download the owner's jobs. Test a
real project separately from fixtures: local tests do not verify production IAM,
Functions deployment, bucket configuration, billing or signed-in phone behavior.

### Local evidence — 8 December 2026

Passed: 44 focused Studio/isolation unit cases, 13 media/backend cases, 46 existing
default-Functions cases, the standalone mobile cloud controller, the real mounted
Motion Studio mobile integration, production build, site-reference and whitespace
checks. The actual worker produced H.264/AAC MP4s at 1080×1920 and 1920×1080,
including a native physical-map camera/route animation, multilingual text and
overlapping synthetic audio. Independent frame hashes confirm motion, decoded
audio is nonzero, and full-stream FFmpeg decoding passed. Inspected representative
exported frames. Missing originals failed instead of producing silent success.

Broad root run: 400 passed, two skipped and two unchanged Life Reserve opening
assertions failed. Broad browser checks passed storage, Garage, LIC hub,
Reminders, navigation and Finance, then stopped at the existing FocusOrb timeout.
The older Studio browser scenario did not reach its expected Video Studio entry;
its Firebase module requests are unavailable in this environment. The new mounted
Studio check uses explicit service fixtures and does not establish live account
permissions. No broad suite is described as fully green.

Google Cloud deployment, Docker-image execution, PowerShell deployment execution,
real signed-in cross-device use, extended-duration renders and subjective audio
listening remain unverified. The current environment has neither an authenticated
Google Cloud CLI nor Firebase deployment credentials. No cloud resources, billing,
production projects or media were changed by local verification.


## Agent controls on our own cloud

After the existing renderer is activated, the controls deployment reads its four
nonsecret parameters and the deployed MCP service account. It adds task enqueue,
permission to act as the dedicated invoker, read-only access to the existing media
bucket and signing permission on the MCP identity itself. The worker remains
IAM-private. It merges only renderer parameters into the existing ignored default-
Functions environment file and deploys only `creatorPluginMcp`; OAuth endpoints,
rules, TTS and unrelated Functions are unchanged.

`get_creator_cloud_render_capabilities` reports configuration and limits, not a
live IAM/worker probe. `request_creator_cloud_render` takes an owned `projectId`
and the saved draft's `expectedRevision`. The latest/status/cancel/download tools
reuse the same jobs as the browser controls. Submission/cancel require existing
Creator write+compile scopes; reads need Creator read. A shared canonical queue
service is copied into each independent Functions deployment bundle; check it
with `node scripts/sync-cloud-render-service.mjs --check`.

A cloud-only session can use deployed MCP controls without a laptop. This does
not let it import arbitrary HTML or silently migrate an LIC page into Studio.
After deployment, discover the live tools and verify an owned short job,
revision, recovery, cancellation, private download and cross-account denial.
Prepared code and local tests alone are not live cloud acceptance.

### Plugin controls activation evidence — 8 December 2026

A direct deployment read confirmed creatorRender was already ACTIVE with its
worker/queue/invoker/bucket configured. The MCP identity was granted its bounded
queue/invoker/read/signing permissions, existing application environment values
were preserved, and only creatorPluginMcp was deployed successfully. Its live
OAuth profile remains connected, its contract describes our Cloud Run renderer
without a HeyGen account, and tools/list advertises all six cloud controls. The
private plugin was updated/read back as 1.1.0 with one original Invincible server.
No worker replacement, public IAM grant, billing change or hosted-provider job
was made. This chat's cached catalogue still lacks invocation bindings for the
new controls, so a new full cloud-render/cancel/download cycle is not claimed.
