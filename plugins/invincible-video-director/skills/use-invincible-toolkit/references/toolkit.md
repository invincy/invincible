# Toolkit selection and execution

Read the current repository guide and catalog, rather than carrying installation
claims from an old conversation:

- [Execution and narration guide](https://github.com/invincy/invincible/blob/master/docs/agent-toolkit/README.md)
- [Structured catalog](https://github.com/invincy/invincible/blob/master/docs/agent-toolkit/catalog.json)
- [Pinned runner](https://github.com/invincy/invincible/tree/master/local-ai/agent-toolkit)
- [Cloud workflow](https://github.com/invincy/invincible/actions/workflows/agent-toolkit.yml)

| Need | Route |
| --- | --- |
| Solid prop or simple dimensioned part | Sculta runner; evaluate build123d/JSCAD when their strengths fit |
| Raster illustration to paths | VTracer runner |
| SVG to PNG or conservative SVG preparation | resvg-js/SVGO runner |
| GLB validation and conservative static preparation | Khronos validator/glTF Transform runner |
| Geographic simplification | Mapshaper runner |
| Interactive website assets | Existing Three.js; select suitable Motion/Lucide/shadcn or Fiber/Drei/Rapier capabilities from the catalog |
| Explanatory animation or document extraction | Evaluate Manim/Motion Canvas or Docling; these are not installed by the CPU/WASM runner |

## Existing plugin API bridge

The same Invincible MCP server has a prepared bridge; its cloud activation is
deferred to the owner's laptop setup. Discover tools rather than assuming a
package version deploys backend code. If `get_creator_toolkit_capabilities` is
exposed and available, submit `request_creator_toolkit_job` with `operation`, a
public repository `inputPath` or self-contained model `source`, one stable
`idempotencyKey` and `publicInputs: true`. Read `get_creator_toolkit_job` with the
returned `tk_...` ID. Retrieve `get_creator_toolkit_download` only after completion.
Downloads renew a short-lived ZIP link without dispatching again. Do not poll
in a tight loop or submit a new key following an uncertain response.

This reuses the existing GitHub workflow, not a second hosted runtime. Results
expire after one day; transfer wanted files to the destination project before
expiry. Only small job metadata is stored in Firebase. Private project originals,
customer data, narration and signed URLs cannot be sent through this route.
For absent/disabled API tools use the existing shell or authorized workflow path
below. Activation instructions live in the repository's
`docs/agent-toolkit/activation.md`; no credentials belong in chat or source.

From a repository checkout in a Node 24 cloud-agent shell:

```sh
npm ci --prefix local-ai/agent-toolkit --ignore-scripts --no-audit --no-fund
node local-ai/agent-toolkit/runner.mjs capabilities
node local-ai/agent-toolkit/runner.mjs model local-ai/agent-toolkit/fixtures/plate.sculta /tmp/invincible-toolkit-new-result
```

Read `runner.mjs` or the repository guide for inputs and outputs. Choose a fresh
output directory; the runner rejects overwrites. The same commands work on a
suitable local host. Cloud availability means the current host can execute them,
or an authorized GitHub host can dispatch `agent-toolkit.yml`; it does not mean
every catalog repository is hosted behind Invincible's MCP server.

For GitHub execution, use the exposed connector's dispatch API or an already
authenticated CLI, then inspect the run and retrieve its artifact. Example:

```sh
gh workflow run agent-toolkit.yml --repo invincy/invincible --ref master -f operation=demo
```

Inspect its actual run ID/status before claiming success. If dispatch is absent,
run the pinned tools in the current cloud shell when available. Do not ask the
user to open a cloud browser merely to run a CLI that already works here.
The public workflow accepts only public/synthetic model source or tracked files;
never transfer private project originals or signed links to it.

## Direct narration access

Discover the live Invincible catalog and call `get_my_profile`. For an existing
connector-generated recording, use `get_creator_voiceover` with the known
`vo_...` job ID. This renews its private MP3 URL without generation. For approved
new speech, call `list_creator_voices`, then `generate_creator_voiceover` with a
stable idempotency key, and poll that same job. Reuse the key after uncertainty.

Preserve approved text, audio bytes, measured duration and project-specific speed.
The recorded final-speed MP3 is played at `playbackRate: 1`; do not apply its final speed a
second time. Voice-catalog availability does not establish model permissions or
pronunciation quality. Do not change defaults to a model absent from the live list.

An uploaded legacy `cloud-...` asset ID is not a `vo_...` recording job ID.
`list_creator_assets` returns metadata, not an original-file download. Use only
an exposed owned-media download route for those files, or state the missing
operation and use the existing editor where necessary. Do not invent IDs or
regenerate an unchanged recording to work around missing retrieval.

Use the browser for unsupported UI operations and visual review, not for narration
generation/retrieval that the current plugin already supports.
