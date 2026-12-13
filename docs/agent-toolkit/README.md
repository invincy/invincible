# Reusable agent toolkit

Use this guide before writing a new asset-generation or preparation helper.
The goal is reusable tools across videos, websites, 3D models, maps and documents.
Use the [47-entry catalog](catalog.json) to discover candidates. Its `tested`
status records the bounded evaluation on 12 December 2026, not universal access.

For documentary motion, Shorts, and narrated presentations, apply the
[standing motion standard](../adichimp/DIRECTION.md#visual-focus-and-motion)
before selecting a tool. It adapts the iArt/Vox-style map, direction, and
kinetic typography references to our native editor and audio clock; the
reference links do not imply installed runtimes or a new production pipeline.

## Execution routes

| Route | What runs | Requirement |
| --- | --- | --- |
| Current cloud-agent shell | Pinned CPU/WASM runner | Node 24, npm access, repository checkout |
| GitHub Actions: Agent toolkit | Same runner, short queued job, downloadable artifact | Repository Actions access and workflow dispatch capability |
| Existing Invincible plugin | Project reads/patches, asset metadata, voiceover generation and known-job retrieval | Working authenticated connection and exposed tool schemas |
| GPU/model or source-build candidate | ComfyUI, image-to-3D, specialist rigs/renderers | Separate evaluated runtime; a catalog row alone does not activate it |

GitHub stores the source; Actions supplies temporary cloud compute. The workflow
is not a permanently running agent or an additional public API. Jobs stop when
complete and new artifacts expire after one day. A cloud-agent shell can run the
same operations directly, without a laptop or GitHub dispatch.

## Available runner operations

| Operation | Input | Outputs |
| --- | --- | --- |
| `demo` | `-` | Synthetic model, STL, GLB, preview, drawing, SVG conversion and validation receipts |
| `model` | Sculta source file or cloud `model_source` | Strict GLB, STL, PNG preview, SVG drawing and geometry report |
| `vectorize` | PNG/JPEG supported by VTracer | SVG paths, prepared SVG and PNG preview |
| `svg-render` | Self-contained SVG | PNG |
| `svg-optimize` | Self-contained SVG | Prepared SVG, preserving named animation IDs |
| `glb-inspect` | Self-contained GLB | Format validation and static budget screening |
| `glb-optimize` | Static GLB without required extensions | Validated conservative candidate; retain original bytes when the candidate is larger |
| `map-simplify` | GeoJSON FeatureCollection | Simplified GeoJSON, keeping shapes |

Inspect the source/result, not only the exit code. The native Creator importer
remains the final authority for its static 8 MiB / 20,000-triangle budget and
additional hierarchy, texture and extension rules. GLB format validity does not
establish correct skin weights, visual quality or useful character animation.
The optimizer rejects animated/skinned/morph assets rather than changing them.

From the repository root:

```sh
npm ci --prefix local-ai/agent-toolkit --ignore-scripts --no-audit --no-fund
node local-ai/agent-toolkit/runner.mjs capabilities
node local-ai/agent-toolkit/runner.mjs model local-ai/agent-toolkit/fixtures/plate.sculta /tmp/invincible-model-result
```

Choose a new output directory for every operation; existing directories are
rejected. Model source is limited to 8,000 UTF-8 bytes and cannot load other files.
Other input files are bounded to 32 MiB. Use explicit model units. STL dimensions
and glTF's meter-based coordinate conventions must be checked at the destination.
The sample is a 60 × 40 × 4 mm plate, not a structural/printability assessment.

PNG/JPEG tracing inputs are limited to 4 megapixels and 4096 pixels per side;
SVG raster output is limited to 16 megapixels and 4096 pixels per side. The runner
loads libraries only for the selected operation, streams checksum reads, removes
partial output on failure, and rejects generated output above 16 files / 64 MiB
before publication. This output check is after generation, not a kernel disk or
peak-memory quota. Do not use untrusted pathological geometry as a stress test.

Run `npm --prefix local-ai/agent-toolkit test` for the isolated operation checks.
Dependencies are locked separately from the website and are excluded from Pages
by the existing `local-ai` staging boundary. No website runtime migration is needed.

## GitHub cloud execution

Open the repository's **Actions → Agent toolkit → Run workflow**, or use an
already-authorized GitHub CLI/API host:

```sh
gh workflow run agent-toolkit.yml --repo invincy/invincible --ref master -f operation=demo
gh run list --repo invincy/invincible --workflow agent-toolkit.yml --limit 5
gh run watch RUN_ID --repo invincy/invincible --exit-status
gh run download RUN_ID --repo invincy/invincible --dir ./toolkit-result
```

For `model`, supply the declarative `model_source` string or an `input_path`
pointing to a tracked public repository file. Other operations use `input_path`.
Workflow inputs are passed as environment data, never interpolated as shell code.
Only non-hidden tracked paths whose resolved target stays inside the repository
are accepted. Operations use argument arrays, not a shell command supplied by
the caller. Each run has read-only repository permission and a ten-minute timeout.

An agent must feature-detect Actions dispatch/download in its current connector.
This chat's GitHub connector exposes run/artifact reads but no dispatch action,
and its shell initially had no GitHub CLI login. Do not invent a dispatch tool
or claim an operation ran remotely from a queued request or local result. Source
changes trigger the synthetic test/demo job on push, allowing cloud acceptance
without adding a GitHub credential to Invincible's Google backend.

This repository is public. Use only public or synthetic inputs in these jobs.
Private narration and customer material stay in the existing authenticated media
service. Do not paste signed links, private files, secrets or narration into
workflow inputs. The toolkit does not automatically upload or commit artifacts.

## Prepared API on the existing plugin

The backend source now registers four tools on `creatorPluginMcp`:

| Tool | Purpose |
| --- | --- |
| `get_creator_toolkit_capabilities` | Report configuration, permitted account, operations and limits |
| `request_creator_toolkit_job` | Submit one public/synthetic workflow job with a stable idempotency key |
| `get_creator_toolkit_job` | Read/recover that account's job without redispatching |
| `get_creator_toolkit_download` | Renew a completed ZIP link without regeneration |

**Backend activation is deferred.** A plugin guidance update does not deploy these
tools. Follow the [laptop activation handoff](activation.md) when ready. The live
narration API remains independent. No second plugin, editor, worker service,
model install, public upload API or website runtime dependency was added.

The bridge uses existing OAuth scopes and the already-configured TTS owner UID,
a server-only GitHub credential scoped to this repository's Actions, and the same
workflow/runner. It supports only public inputs, not private uploaded files.
It limits submissions to 20 per UTC day and blocks another recent active job.
Small hashed job receipts are retained for seven days with Firestore TTL enabled;
source, generated files and signed download URLs are not copied into Firestore.
Result access expires after one day. Same-key requests deduplicate while their
receipt remains; do not treat an expired/TTL-deleted key as a durable asset ID.
Ambiguous dispatches are recovered using an exact opaque workflow title, never
automatically submitted again. Links last about one minute and can be renewed.

## Narration through the existing plugin

1. Discover live tools and call `get_my_profile`. Browser sign-in is separate.
2. Reuse the project's existing narration and timing before generating anything.
3. For an existing **voiceover job**, call `get_creator_voiceover` with its known
   `vo_...` job ID. A completed job supplies a 15-minute private MP3 URL, hash,
   measured duration and speed metadata. Repeat retrieval to renew the URL.
4. For requested new narration, inspect `list_creator_voices`, then use
   `generate_creator_voiceover` with approved text and a stable idempotency key.
   Poll the same job; an uncertain response is not permission for another paid job.
5. Download the returned recording through the host's ordinary file/network route.
   Play a final-speed MP3 at `playbackRate: 1`. Preserve project-specific exceptions.

The live voice catalog checked on 12 December exposes Gemini 2.5 Flash/Pro TTS,
Aoede and Hindi/Gujarati, with Aoede/social/final 1.2× defaults. This is not evidence
that a proposed newer model has been deployed or that Gujarati pronunciation has
passed listening review. Preserve the currently selected model and approved files.

`list_creator_assets` returns bounded metadata. An uploaded legacy `cloud-...`
asset ID is not a voiceover job ID, and the current exposed catalog has no generic
original-file download tool. For such files, use an actually supported owned-media
download route or report the missing operation; never invent a job or regenerate
an unchanged original. Tool schema availability, successful profile/catalog reads,
and an actual MP3 retrieval are different acceptance checks.

## Selecting other catalog tools

Use build123d for exact parametric CAD; JSCAD for JavaScript solid geometry;
Manim/Motion Canvas for specialist explanatory clips; Three.js and suitable
Motion/Lucide/shadcn components for websites; Mapshaper/Turf/D3 Geo for geographic
preparation; Docling for document structure. Match these to the existing project
stack rather than introducing a parallel editor or renderer.

Hullyeah, BoneDry, Jolteon, Rootcause and hypbr remain experimental candidates.
The BoneDry public npm lookup returned E404 during evaluation. ComfyUI,
Hunyuan3D and TRELLIS.2 need separate model/runtime evaluation. No GPU models,
background-removal service, paid provider, or permanently running server is
installed by the Actions runner. Check current code/model licenses for the
chosen use. The initial Mapshaper package install reports a transitive
geographiclib deprecation notice; its synthetic functional test is separate
from a dependency audit.

## Release evidence

Local operation tests, cloud workflow evidence and plugin release/read-back are
recorded in [the release note](release.md). Preserve source commit and actual
artifact links when continuing; do not turn a local pass into a cloud claim.
