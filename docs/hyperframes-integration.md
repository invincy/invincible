# HyperFrames inside Invincible

Reviewed 8 December 2026. **Use our own infrastructure; no HeyGen account,
OAuth, API keys, hosted rendering or account billing.**

## What the framework can improve

HyperFrames is an open-source HTML/CSS/JavaScript motion/video framework. Its
authoring techniques can improve an interactive presentation when implemented in
that presentation's source. It is not an insurance calculator, automatic
redesign or voice unifier, and a rendered MP4 does not update a deployed webpage.

733 already has seekable presentation/export motion: a savings/cover opening,
curved premiums, one rider support bundle, recurring income, progressive gold road
and maturity. Keep its selected profile, validated financial model, rider
conditions and approved recordings. Good candidates for a small design study
are the icon entrance, money-flight easing and income-to-maturity pacing; compare
one affected beat before deciding whether a change improves it.

The existing `LICPresentationComposition` bridge and shared native adapter reuse
the webpage's layout/controller. Installing a framework does not turn its timer/
audio application into a HyperFrames composition. Do not create another generic
card video or silently migrate every WAAPI/CSS animation to another library.
Current 733 exports start at premium; page-opening changes are not automatically
added to the video scene list.

## What is available

| Surface | Evidence | Boundary |
| --- | --- | --- |
| Local HyperFrames skills/CLI | Six related skills installed; CLI 0.10.22 runs, and required Chrome/FFmpeg/FFprobe doctor checks pass. | A cloud-only chat does not inherit laptop files, local processes or credentials. |
| Invincible MCP | Existing authenticated profile and contract reads succeeded. | The live catalogue at audit start lacked full-video cloud controls. Six controls were added to the same server; live deployment verification is recorded on the PR. |
| Our native cloud renderer | Existing saved-revision queue, native Studio compositor/mixer and pinned `@hyperframes/engine 0.10.22` streaming encoder. | It renders native Studio scene types, not arbitrary HyperFrames HTML. The deployed creatorRender function was confirmed active/configured. End-to-end worker output remains separate from a configuration read. |
| Updated agent controls | Six MCP controls now use the same private queue/service as the browser. | The MCP backend was deployed and all six names are advertised live. The current chat's cached tool set has not yet exposed them for invocation; a fresh discovery is required. |

There is no new external MCP server in the plugin. Its original Invincible
endpoint, account connection, OAuth scopes and private identity are preserved.
The initially considered provider-hosted route was discarded before publishing;
no HeyGen account was connected, no content uploaded and no vendor-hosted render started.

## Cloud controls

Discover these in the current tool catalogue before using them:

- `get_creator_cloud_render_capabilities`: configuration/limits; it is not a live
  worker/IAM probe.
- `request_creator_cloud_render`: owner project + saved draft `expectedRevision`.
- `get_creator_latest_cloud_render`: recover after closing the app/changing devices.
- `get_creator_cloud_render_status`: queued/rendering/completed/failed/cancelled state.
- `cancel_creator_cloud_render`: stop the active job without editing the draft.
- `get_creator_cloud_render_download`: fresh 15-minute private link after completion.

Read operations use existing Creator read scope; submit/cancel require existing
write+compile scopes. The account comes from OAuth, never a caller-supplied UID.
Ownership, stale-revision rejection, original private media, same-revision
idempotency, one active render and the 20/day limit are shared with the browser.
A canonical queue service is synchronized into both independent deployment
bundles; `node scripts/sync-cloud-render-service.mjs --check` prevents drift.

The controls do not accept uploaded manifests, executable HTML or arbitrary
files. Native Studio drafts and 733's existing presentation adapter remain
different entry points. No new renderer, editor, project schema or production
733 migration was introduced.

## Activation on our cloud

Use the existing project-owner Cloud Shell/CLI authorization, with no downloaded
service-account keys. First activate the private worker as described in
[cloud export](creator-cloud-render.md), then deploy the controls:

```sh
bash scripts/deploy-cloud-render.sh
bash scripts/deploy-creator-render-controls.sh
```

The second script reads the deployed renderer's parameters and MCP identity,
adds bounded queue/invoker/read/signing permissions and deploys only the existing
`creatorPluginMcp`. The worker stays IAM-private. It preserves unrelated
environment parameters, rules, OAuth endpoints, TTS and other Functions.
Windows has equivalent PowerShell scripts.

Our Google Cloud compute/build/storage can incur costs. Open-source does not
mean free hosting. The existing Firebase CLI account can read this project and deploy its Functions.
The renderer was already active: this work only configures the existing MCP
identity for its queue/invoker, private output read and self-signing, preserving
existing IAM bindings and application environment values. The worker/billing
configuration and saved projects are not replaced. The targeted creatorPluginMcp deployment succeeded. The existing authenticated
profile still works, the live contract says Invincible-owned Cloud Run and no
HeyGen account, and live tool discovery advertises all six controls. IAM read-back
confirmed the four required bindings. Version 1.1.0 of the same private plugin
was saved and read back with only the original Invincible server. This chat has
not invoked a new end-to-end cloud render; live output acceptance remains distinct
from deployment and discovery. Exact release evidence is recorded on the PR.

After activation, discover the tools and verify an owned short narrated job,
its exact revision, recovery, cancellation, completed download and cross-account
denial. Do not claim cloud acceptance from a package, queue response or local
fixture alone.

## Agent rules and checks

Read the plugin's [workflow guide](../plugins/invincible-video-director/skills/direct-video/references/hyperframes.md)
and the repository's existing production rules. Keep the final audio bytes/speed,
stable scene IDs and selected financial values. Improve the existing page once;
a framework name does not synchronize timers or select the right financial claim.
Changing to an HTML/capture renderer needs its own bounded review under the
production rules, not an automatic switch.

Read-only CLI diagnostics were run with telemetry disabled and no generation.
The initial guessed FFprobe path was invalid; using its discovered existing
location passed all required checks. The advertised newer CLI did not change the
native encoder pin. Optional voice/music/transcription/Docker components are
not needed for this access audit.

Backend tests cover scope/identity forwarding, strict input, unavailable
configuration, MCP registrations and the shared queue's ownership, revision,
idempotency, cancellation and download behavior. Deployment scripts are source/
syntax-reviewed, not claimed executed on Google Cloud. Release and package
read-back evidence are recorded on the PR.

No new narration, financial claim, 733 UI, paid generation, private upload or
completed HyperFrames-authored film is claimed. The current source and motion
bridge establish a useful fit, not an automatic improvement or lossless HTML
import.

Primary reference:
[HyperFrames open-source project](https://github.com/heygen-com/hyperframes).


## Bima Platinum frame-adapter adoption — 9 December 2026

The Business and Anniversary presentations now use the official core 0.10.22 GSAP
frame adapter and pinned GSAP 3.13.0. Their paused motion timeline follows the
original recording clock, and the native LIC bridge seeks the same timeline before
Canvas/SVG drawing. This supersedes the earlier audit's statement that Bima's
interactive presentation had no HyperFrames code. It is a bounded adapter adoption,
not a full HyperFrames Studio/player migration, arbitrary HTML cloud rendering or
conversion of other LIC plans. See [Bima implementation and validation](lic-bima-platinum.md#hyperframes-motion-upgrade--9-december-2026).
