---
name: use-invincible-toolkit
description: Use when creating or preparing 3D models, SVG graphics, geographic data, website assets or production helpers with Invincible's reusable cloud toolkit. Select an existing tool, discover its actual runtime, run a bounded operation and verify the output.
---

# Use Invincible's reusable tools

Read [tool selection and execution](references/toolkit.md). Reuse the existing
Invincible repository and its AGENTS.md when available. Choose a capability from
the catalog before building another helper. Keep the selected project's existing
editor, media and rendering contracts.

Discover the current host's tools and runtime. When exposed, check
`get_creator_toolkit_capabilities`; only an available bridge can accept
`request_creator_toolkit_job`. Read status with `get_creator_toolkit_job` and
renew completed ZIP links with `get_creator_toolkit_download`. This backend is
prepared in source and requires separate credential setup and deployment; never
assume this package update activated it. Keep one stable idempotency key per
recipe. Its GitHub workflow accepts public/synthetic inputs only.

Run the pinned CPU/WASM runner in
a suitable cloud-agent shell, or dispatch the existing GitHub Actions workflow
when the host has an authorized dispatch capability. A research candidate is not
an installed tool. Never invent a remote tool or assume a powered-off laptop can
execute a local process.

Use a new output directory, preserve source assets, inspect the resulting files
and report the tool/version, checks and unresolved limits. Keep private media out
of public workflow inputs, logs and artifacts. For narration, prefer the existing
authenticated Invincible tools over browser UI when their exposed schemas support
the request; consult the same reference for job IDs and original recordings.
