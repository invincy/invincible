# Agent toolkit release — 12 December 2026

## Change

Adds an isolated, pinned Node CPU/WASM runner with Sculta modeling, VTracer,
resvg-js/SVGO, conservative static GLB preparation/validation and Mapshaper.
The GitHub Actions workflow installs the tools for a bounded cloud job and retains
result artifacts for seven days. It does not deploy another permanent service.

Root instructions and Gemini/Copilot pointers route future repository work through
the shared catalog. The existing private plugin gains a toolkit selection guide
and a dedicated packaged skill; narration guidance now prefers exposed generation
and known-job retrieval tools to browser UI. Identity, endpoint, OAuth scopes,
audience, original prompts and saved projects are preserved.

## Local verification

Eight runner checks passed: strict model output and independent format validation,
custom dimensions, SVG rendering/ID preservation, raster paths, map simplification,
invalid/external input rejection, overwrite prevention and tracked-path boundaries.
Seven focused repository/plugin checks pass. The full root unit run reports
446 passed, two skipped and two unchanged Life Reserve opening failures; no
fully green root-suite claim is made. Site references, JSON/YAML parsing,
dependency-lock consistency and whitespace checks pass. The cloud entry script
also completed its local synthetic run. Workflow inputs are data, no repository write credential is
persisted, and no private original is used in the public synthetic job.

A separate instruction-led use of the packaged toolkit generated a fresh
30 × 20 × 3 mm plate with a nominal 4 mm hole using Sculta 0.4.6. Independent STL
inspection found one watertight component and 528 triangles, with correct external
dimensions and polygonal aperture. GLB inspection passed and its preview was
reviewed. This is a procedural asset check, not a print/load test.

## Live narration discovery

Authenticated profile, project/draft reads, asset metadata listing and the voice
catalog succeeded through the existing Invincible connection. The live catalog
exposes Aoede, Hindi/Gujarati and Gemini 2.5 Flash/Pro TTS with the existing default
final 1.2× speed. No new recording, speed change or paid synthesis was made.
An existing known job was not supplied for a fresh MP3 retrieval check. The
current tools do not expose generic download of legacy uploaded originals.

## Cloud and plugin release

Both the push and PR toolkit jobs passed on code commit
`ea4b537819b1695df22b580e2eeac681b86a00cc`:
[PR cloud run](https://github.com/invincy/invincible/actions/runs/49007733068)
and [push cloud run](https://github.com/invincy/invincible/actions/runs/49007726967).
Downloaded artifact `16631425629` and verified the ZIP plus every result-file
SHA-256. Its 13 files contain a watertight 60 × 40 × 4 mm model, GLB validation
with zero errors/warnings, and an SVG with two traced paths. The initial cloud
attempt ran the tools successfully but artifact upload excluded its hidden output
folder; switching to a visible temporary directory fixed that failure.

The original private Video Director plugin was updated to 1.2.0. Read-back matches
both versioned manifests, the amended video guidance, and the new toolkit skill
and reference. Both original MCP configuration files are byte-identical to the
previous release. The authenticated profile still succeeds after the update.
This is a package/read-back and connection check; it does not assert that this
already-open chat's cached skill catalog has refreshed.

The broader V2 workflow is not claimed green. Its Video Studio job passes all
39 unit cases, then its unchanged browser fixture expects `recordings in the Audio
timeline` while the UI returns `1 clips in the Audio timeline`. The existing root
Life Reserve assertions also remain failing. No unrelated UI/test repair is
included in this toolkit release.
