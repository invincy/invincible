# Laptop activation handoff

Status: implemented and tested in source; not deployed or credential-activated.
Keep the existing private plugin ID, MCP URL, OAuth audience and scopes. Do not
create another plugin, database, Cloud Run service or GPU worker for this batch.

## What is already prepared

`functions/src/creator/toolkit-jobs.js` supplies account-owned, scope-checked,
idempotent jobs; `toolkit-github.js` dispatches only
`invincy/invincible` / `agent-toolkit.yml` on `master`. The existing MCP server
registers availability, submission, status and download tools. Tool operations
and resource budgets share `toolkit-contract.json` with the isolated runner.

The GitHub workflow installs its existing pinned dependencies only in an
ephemeral job. It uses read-only checkout credentials, a ten-minute timeout,
one-day result retention and no persistent npm/model cache. A manual/API
operation does not rerun the synthetic CI tests; actual operation validation
and output checks still run. PRs and master pushes run the checks and sample.

## Activation order

1. Pull the merged source on the laptop. Run `npm ci --prefix functions` and
   `npm --prefix functions test`. Keep existing Firebase project settings intact.
2. Create a fine-grained GitHub token limited to **invincy/invincible**, with
   **Actions: read and write**. No Contents write permission is needed. Give it
   an expiry and rotation plan. Never paste it in chat, Git, a workflow input,
   frontend JavaScript or a committed environment file.
3. Store the value interactively with
   `firebase functions:secrets:set CREATOR_TOOLKIT_GITHUB_TOKEN --project life-by-adichimp`.
   The MCP function now declares this secret binding; provision it even if
   initially deploying with execution disabled. The deploy identity must be
   allowed to bind secrets and the runtime identity to access this specific secret.
4. In the existing private Functions parameter configuration, set
   `CREATOR_TOOLKIT_ENABLED=true`. Keep the existing non-empty
   `CREATOR_TTS_ACCOUNT_UID` (the permitted owner) and all render/media values.
   `false` is the source default and makes capabilities unavailable.
5. Configure Firestore TTL on the **toolkitJobs** collection group using its
   **expiresAt** timestamp field. This is required for bounded metadata storage;
   TTL is asynchronous and does not expire job access immediately. The API
   independently enforces the one-day `expiresAtMs` result deadline. Only small
   job receipts live here, never original media or generated output. The single
   `toolkitControl/quota` document per account is overwritten, not appended.
6. Deploy only the existing function, using the project's existing Firebase CLI
   login: `firebase deploy --only functions:creatorPluginMcp --project life-by-adichimp`.
   No Firestore/Storage rules or other Functions need deployment for this bridge.
7. Refresh/reconnect the existing Invincible plugin if the host caches its tool
   catalog. Confirm `get_my_profile`, then `get_creator_toolkit_capabilities`.
   `available: true` establishes configuration only, not workflow permission.
8. Submit a **public synthetic** plate (`operation: model`,
   `source: units("mm")\npart=box(20,10,4)`, `publicInputs: true`, a fresh stable
   `idempotencyKey`). Save its returned `tk_...` ID. Check that same ID until
   completed, then download/unzip the result and inspect PNG, dimensions,
   STL/GLB and the checksum receipt. Repeat with the **same** key and confirm
   no extra run. Renew its ZIP link and verify no generation occurs.

Use the disabled flag and redeploy the same function to stop new toolkit work.
This does not cancel an already accepted GitHub run. Let it finish or cancel
that exact run in GitHub. Existing narration and rendering parameters remain.

## Limits and recovery

The route is public-only: model source, repository paths, logs and results are
not a private-media pipeline. No customer records, narrations, signed URLs or
proprietary assets. The runtime validates bounded public tracked file paths;
the bridge rejects supplied account IDs, arbitrary branches, workflows, URLs,
commands or storage destinations.

A stable idempotency key identifies one exact recipe for the receipt's seven-day
retention. Job metadata stores only its hash and operation. Jobs/results expire
for API access after one day; wanted outputs must be copied to their intended
project before then. After expiry, retrieval never regenerates them. TTL removal
is not permanent duplicate protection: old keys must not be reused as asset IDs.

A timed-out dispatch may have succeeded. Keep its job ID, then read status. The
bridge asks GitHub for the run ID on dispatch and can recover an uncertain run by
its exact `Toolkit tk_...` title among the latest 100 workflow dispatches. It
never automatically retries a POST. If recovery remains unresolved, inspect
GitHub manually before authorizing another request. GitHub reruns are explicit
operator actions and can spend compute again. Only a successful run's current
attempt artifact is downloadable; expired/missing artifacts return an error.

The API returns GitHub's signed ZIP redirect without proxying the ZIP or sending
the GitHub token to artifact storage. Its link lasts about one minute; call
download again to renew. Do not store signed URLs as project assets.

Primary API contracts checked for this implementation:
[workflow dispatch](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event)
(`return_run_details`, Actions write permission) and
[artifact download](https://docs.github.com/en/rest/actions/artifacts#download-an-artifact)
(short-lived 302 redirect).
