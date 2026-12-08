# AdiChimp production direction
Version: v1.0 | Updated: 2026-12-08

## Scope and precedence
Apply the PLAYBOOK to the approved script and project brief. Preserve existing
recordings, IDs, geometry, timing and unrelated scenes during revisions. Do not
rewrite approved narration to satisfy a new rule without the user's instruction.
Use CREATIVE_BIBLE.md, VIDEO_PRODUCTION.md, MAP_EDITOR.md and
`docs/map-editor-production-standard.md` for detailed native production standards.
This file supplies narrative intent, not a new visual theme or renderer.

For HyperFrames requests, read `docs/hyperframes-integration.md` first. Discover
the actual session's tools and account connection. Local HyperFrames skills and the native Studio cloud queue are separate
surfaces. Use our own infrastructure, without HeyGen accounts or hosted services. Keep
the approved film, narration and editable source; do not recreate the project,
change financial/factual claims or introduce another renderer just because a
new framework is installed. Reuse the existing asset and revision-safe workflow.

## Visual focus and motion
- Start each beat with one clear thing to notice and a purpose: locate, compare,
  explain a mechanism, show evidence or reveal a consequence.
- Reveal map layers, arrows and labels as needed by the spoken idea. Avoid making
  viewers simultaneously read a dense map, decode a diagram and absorb new terms.
- Keep relevant geographic context visible during map passages. Default to north-up;
  use the saved terrain/presentation and restrained motion during holds. A diagram,
  photograph or cross-section may replace the map when it explains the idea better.
- Motivate each camera move and visual-mode change by a conceptual or emotional shift.
  Cut a technically impressive move if it delays understanding. No timer-based cuts,
  compulsory zooms or constant visual disruption. Hold long enough to comprehend.
- Use source-checked coordinates, dated historical extents and reviewed route data.
  Distinguish surveyed geography from approximate influence and illustrative diagrams.
  Reveal relevant date-specific polity overlays in history films, per existing policy.
- Reuse existing artwork and native capabilities. Keep Hindi shaping, labels,
  attribution and faces readable at output resolution and phone size. Respect safe areas.
- Add essential screen labels. Do not automatically burn transcript subtitles or
  extra fact cards into the film. Any packaging text belongs outside the film unless
  the current brief asks for it. Never leak production/debug instructions into frames.

## Narration and audio
- Write clean spoken narration separately from delivery notes. For each beat record
  tone, emphasis words and any useful pause using a spoken anchor phrase.
- Vary cadence with the meaning: inviting question, clear mechanism, deliberate reveal,
  reflective consequence. Avoid uniform lecture cadence and artificial excitement.
- Pauses are editorial choices, not fixed 0.5-second commands. Before recording they
  are intentions; after recording they must be measured, not inserted into locked audio.
- Existing default for new narration: female Gemini Aoede, Social media / engaging,
  final speed 1.2x. Apply final-speed conversion once. Existing final MP3s retain their
  original bytes and timing. Current user voice preferences override defaults.
- Music supports mood without obscuring words. Sound effects mark meaningful events;
  avoid a whoosh on every layer. Use licensed originals with real durable references.
- Let natural silence/holds work where appropriate. Do not generate sound or buy
  assets just because a direction cue exists; unresolved resources stay explicit.

## Packaging and Shorts
- Make title and thumbnail communicate one accurate promise. They may share wording
  if useful; a ban on repeated words is not a production requirement.
- Prefer one dominant visual relationship over competing focal points. Thumbnail
  text is optional; 3-4 words is a starting point, not a guaranteed CTR formula.
- Review packaging at phone size. Do not imply that changing a thumbnail ensures a
  particular CTR. Record packaging changes and analytics windows when evaluating them.
- Shorts need their own understandable opening and payoff. Select measured scene
  boundaries using existing shortCuts; verify 9:16 framing instead of blindly cropping.
- Default Shorts titles to roughly 40-50 characters when practical; use 3-4 relevant
  hashtags in metadata and omit #Shorts from titles. Avoid unnecessary clickbait.

## Handoff and version lock
Save PRODUCTION_BRIEF.json beside each film's research at its existing location,
otherwise `creator/history-data/<project>/`. Keep approved narration and editorial
beat IDs in that sidecar; map beat IDs to the actual native scene IDs separately.
The schema's plannedSeconds are pacing estimates only. They are never export cues.
After recording, use the exact audio identity and measured phrase/word timings to
build the current Studio manifest; validate it with existing native validators.
Do not import the editorial sidecar through Review import or invent renderer fields.

The Studio Copy ChatGPT brief includes a bundled snapshot of PLAYBOOK and DIRECTION
for AdiChimp manifests. Repository agents read these files via AGENTS.md. Neither
path automatically upgrades a deployed backend/local worker or fetches GitHub live.

## Final editorial review
Watch/listen to the rough cut. Identify any section where the audience lacks a reason
to care, must decode too much at once, or waits through a redundant summary. Use
natural consequences to bridge sections; do not make every answer a cliffhanger.
Review narration-led cue arrivals, busy maps, scene boundaries and the final payoff.
Then follow the existing representative-segment and full native MP4 acceptance checks.
