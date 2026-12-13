# Gemini 3.8 TTS canary (December 2026)

Do not make either 3.8 model the default until live Aoede recordings have been approved in Hindi and Gujarati. The legacy Cloud TTS API, voice IDs, saved job request hashes, private recording paths, MP3 formats and presentation assets stay unchanged. Select a 3.8 model explicitly for new test recordings only. No existing audio is regenerated or retimed.

## Live gate
The 3.8 models are served through Agent Platform, not texttospeech.googleapis.com. The Firebase runtime service account must have Agent Platform API enabled and aiplatform.endpoints.predict permission in the configured project. Keep the existing Cloud TTS API and IAM intact. Do not enable or change billing/IAM as part of the canary unless authorized.

On a trusted workstation or Cloud Shell with the project account's Application Default Credentials, gcloud, Node 22+, ffmpeg and ffprobe available:

```sh
GOOGLE_CLOUD_PROJECT=life-by-adichimp node functions-tts/scripts/gemini38-canary.cjs --live
```

This generates two new short recordings using Aoede and Gemini 3.8 Flash, with natural synthesis and exactly one pitch-preserving 1.2x post-processing pass. It writes a new temporary folder only. Listen to both MP3s: Hindi and Gujarati financial terms, native pronunciation, tone, sentence cadence, and no spoken instructions. Check duration and replay at 1x. If either is unsatisfactory, keep 2.5. Compare against known good recordings (never overwrite). Run the same connector job with a fresh idempotency key in a test deployment, verifying actual duration, downloads, and that old recordings retain checksums.

## Rollout
The branch retains 2.5 as the default everywhere. Explicit 3.8 choices are evaluation-only. Once the canary passes, deploy frontend and both function codebases together, refresh the private connector schema, then choose 3.8 Flash as the new default for fresh jobs in a subsequent change. Preserve historical model IDs and job hashes; changing the default for legacy inputs without an explicit model can change idempotency, so version that behavior or keep the legacy API default. Use new idempotency keys for new audio. No LIC/video presentation manifests, saved MP3s, or scene timings are in scope. Never silently retry paid requests with another model.

Google documentation:
- https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/text-to-speech/migration-guide
- https://docs.cloud.google.com/gemini/platform/models/text-to-speech
- https://docs.cloud.google.com/text-to-speech/docs/gemini-tts
