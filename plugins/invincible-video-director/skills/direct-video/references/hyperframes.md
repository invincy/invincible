# HyperFrames inside Invincible: no HeyGen account

## Route by the existing source

HyperFrames is used as an open-source dependency on our own infrastructure.
Do not add HeyGen OAuth, API keys, hosted rendering or account billing. The
current MCP configuration contains only the original Invincible server.

| Work | Route |
| --- | --- |
| Edit 733 or another interactive LIC page | Existing `lic/<plan>/` HTML/CSS/controller and financial model. Review actual narrated states and publish through the normal repository/Pages workflow. A framework does not update a deployed page automatically. |
| Edit an existing Studio film | Read the saved Motion Studio draft/revision and private asset catalogue, then use bounded scene patches. Preserve source IDs, original audio and unrelated scenes. |
| Render without the laptop | Feature-detect the Invincible cloud controls below. They reuse the private saved-revision queue and our Cloud Run worker, with HyperFrames encoding. |
| Author precise HTML motion with a shell | Use local HyperFrames skills/CLI, preserving the current work's source/assets/timing. An installed skill is not a cloud service or automatically available in a cloud-only chat. |

## Discover actual cloud controls

Use the host's existing authenticated Invincible connection. Call
`get_my_profile`, then `get_creator_contract` when exposed.

The updated backend declares:
- `get_creator_cloud_render_capabilities`
- `request_creator_cloud_render`
- `get_creator_latest_cloud_render`
- `get_creator_cloud_render_status`
- `cancel_creator_cloud_render`
- `get_creator_cloud_render_download`

Feature-detect these names in the current session. Repository code or a saved
plugin release does not prove backend deployment or tool discovery. If absent,
report the missing deployed capability once; do not invent arguments or repeatedly
ask for reinstalls.

Capabilities describe configuration, not a live IAM/worker health probe. If
unavailable, follow `docs/creator-cloud-render.md` in the repository. Activation
needs the owner's existing Google Cloud deployment access, not a HeyGen login.
Use the normal Cloud Shell/CLI authorization; never package credential files,
read token stores, impersonate another owner or make the worker public.

## Submit, recover and verify

Read the saved Motion Studio draft and its **draft revision**, not the project's
separate write revision. Pass that value as `expectedRevision` with the owned
`projectId` to `request_creator_cloud_render`. It must be saved and its media
uploaded through the existing private library. Do not supply an executable HTML
page, arbitrary manifest, account ID or local file path to this control.

Submission is idempotent for owner/project/revision. On an uncertain response,
recover latest/status or repeat the same revision; never increment a revision
merely to create another job. The existing account quota, ownership checks and
one-active-render limit still apply. Poll with bounded waits and report the
actual queued/rendering/completed/failed/cancelled state. Cancellation stops the
job, not the project. Only request a fresh private download after completion;
links expire after 15 minutes and must not be stored as permanent project media.

A queued job is not a verified MP4. Verify the requested revision, output
dimensions, original sound and decoded frames. Browser automation remains for
visual review; do not silently substitute screenshot loops for the native
compositor. Cloud compute/storage costs are on our existing project and are not
zero merely because the framework is open source.

## Improve 733 without a duplicate presentation

HyperFrames can help author seekable web motion. It is not an insurance calculator,
an automatic redesign or a voice unifier. Implement a visual improvement once in
the existing presentation/controller and preserve the shared composition bridge.
Keep the selected profile, validated premiums, rider conditions, savings/cover
opening, single rider bundle, recurring annual income, golden path and maturity.
Keep original recordings until replacements are supplied.

The current native cloud worker renders saved Studio scene types through the
existing compositor/mixer. It does not import arbitrary HyperFrames HTML or turn
a public LIC page into a Studio film automatically. 733's page/video bridge is
a separate existing adapter; reuse it rather than rebuilding generic cards.
Current exported scene selection must be inspected before promising that a
new opening beat is included in the video.

For an alternative renderer, first document the actual native limitation and
follow the repository's production rules. Do not migrate the project, regenerate
narration, change timing/financial claims or introduce a parallel editor merely
because HyperFrames is installed. Review one affected beat before a full export.

## Local audit and reporting

Use a pinned CLI compatible with the project; the worker currently uses
`@hyperframes/engine 0.10.22`. Do not upgrade it because a standalone CLI has a
newer release. Read-only diagnostics can run with telemetry disabled; inspect
the doctor's `ok` and required checks rather than its process exit alone.
Optional local voice/music/transcription/Docker components are not needed just
to author motion. Never start a provider login or paid generation for an audit.

Report separately: installed skills, local runtime health, packaged plugin,
deployed tools, configured worker, authenticated job, verified MP4 and published
presentation changes. One does not establish the next.

Reference: https://github.com/heygen-com/hyperframes (open-source framework,
not a request to use the company's hosted services).
