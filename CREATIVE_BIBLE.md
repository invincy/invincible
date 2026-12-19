# Invincible creative bible

Use with [AGENTS.md](AGENTS.md) and the [permanent Map Editor production standard](docs/map-editor-production-standard.md). This captures established project direction, not automatic access to ChatGPT memory. A film's current brief overrides aesthetic defaults; record new durable preferences here only when established by the user.

## Editorial identity

For AdiChimp, use the [storytelling playbook](docs/adichimp/PLAYBOOK.md) and
[production direction](docs/adichimp/DIRECTION.md). They define promise alignment,
progressive explanation, natural causal transitions and the editorial quality gate.
Keep the approved film's version, narration and measured timing intact on revisions.

Creator voiceover defaults: Gemini Aoede, female, Social media / engaging delivery,
with final playback/export speed 1.2×. This is the owner's intended default. Apply
the final-speed conversion once; never speed up an already-final MP3 again.

Make documentary-style historical, geographic and science explainers. The viewer should understand where something happened, how places relate and why a process matters. Established interests include Panipat, the Siliguri Corridor, Gaganyaan and Himalayan earthquakes; these are topic references, not reusable factual claims, fixed scene lists or universal overlays.

Build a clear sequence: establish the location or question, reveal the relevant relationship/process, then show its consequence. Use the approved script and actual voiceover as the structure. Every camera move, route, highlight and asset entrance should explain a spoken idea. Give the viewer time to read geography; avoid arbitrary cinematic motion, repetitive orbiting, bouncing icons and effects on every word.

History needs dated sources and honest uncertainty. Geography needs precise locations and scale. Science needs correct units, dates and a clear distinction between measured observations, models and illustrative diagrams. Do not add unsupported statistics or make an illustration look like verified evidence. Do not invent details to complete a visually pleasing shot.

## Documentary motion — permanent direction

Apply the [standing documentary motion standard](docs/adichimp/DIRECTION.md#visual-focus-and-motion)
for every documentary, Short, science/geography explainer and narrated presentation.
Use actual spoken-anchor visuals, meaningful continuity and subtle motion during
readable holds; keep text sparse, anchored and gently animated. The standard is
not limited to the AdiChimp brand or a particular ChatGPT Project.

## Visual identity

- Default new shorts to portrait 9:16, normally 1080×1920 at 30 fps. Preserve an existing project's format unless the user requests a change.
- Aim for premium documentary restraint: real terrain/imagery, warm white text, deep navy or the existing dark documentary card colour, and selective muted gold accents. Keep natural terrain colours; use semantic river/border/highlight colours when they communicate meaning. Do not recolour all geography gold or apply this video palette to unrelated dashboard/LIC pages.
- Reuse versioned presentation settings in `creator/map-defaults.js` and [Documentary Terrain](docs/documentary-terrain.md). Saved maps retain their settings; a new style default must not rewrite old projects. Do not introduce a parallel CSS/JSON theme system.
- Use the existing locally bundled Latin/Devanagari fonts through `creator/map-fonts.js`. Check Hindi shaping, long place names, contrast and output-size legibility. Prefer a coherent family, clear weight hierarchy, generous spacing and unobtrusive local halos or compact label backing only where needed, rather
  than decorative font mixing or large repeated text cards.
- Follow the permanent standard's output-scaled label targets (key locations 48–64 px at a 1080-pixel short edge). Start from the actual saved preset and verify encoded output; do not shrink labels to squeeze in extra information. Keep labels near geographic anchors, clear of routes, borders and faces.
- Use the existing presentation safe areas for platform controls and captions if requested. Inspect at full resolution and phone size, including moving transitions. Keep the map's focal point legible in the narrow portrait composition.

Default screen text is essential geographic labels. Titles, dates, statistics, fact cards and narration captions require the current brief's authorization. Never add transcript subtitles automatically. Keep required source attribution. Use concise editor controls and actionable messages; keep production reasoning outside the viewer's picture.

## Motion and imagery

North-up is the geographic default. Establish an anchor before moving; arrive at a named location by its spoken cue, hold for comprehension and ease into the next relationship. Reveal travel progressively and preserve the actual direction. A comparison layout does not prove geographic deployment.

Reuse existing project and shared-library assets before generating or downloading alternatives. Check crop, alpha, facing, resolution, rights and historical status. Country-flag textures are artwork, not boundary evidence. A schematic battlefield, generated portrait or science illustration must not be presented as a measured reconstruction.

## Creative acceptance

A successful passage answers the narration visually, uses accurate geography, remains readable on a phone and moves purposefully without clutter. Review with the real recording. Report uncertain sources, provisional cues, missing assets and unreviewed passages; polished appearance alone is not approval. See [VIDEO_PRODUCTION.md](VIDEO_PRODUCTION.md) for the production handoff and delivery checks.


## History films: kingdom and polity overlays

Use the [faction identity plate rule](docs/map-editor-production-standard.md#faction-identity-plates-are-not-troop-formations): a political nameplate identifies a power through its relevant leader and verified emblem, or an institution through its own period-appropriate symbol. Soldiers represent forces or comparisons on their own layer, not the political identity above a nameplate. Preserve approved plate styling and verify the dated symbols rather than inventing them.

Every future history film must include date-appropriate kingdom/polity overlays for the powers relevant to the narration. Plan their reveal, terrain transparency, boundary treatment and camera framing as part of the map sequence. Use sourced historical extents with dates and precision notes; label schematic influence/extent in metadata and never present it as a surveyed frontier. Do not substitute modern borders or invent exact boundaries. Current user instructions remain authoritative.

The current Panipat geography v7 revision is explicitly unchanged in this respect: the user asked to save this rule for future videos, not add kingdom overlays to that export.

## Create assets from references on demand

For new AdiChimp, Learn, campaign and LIC work, use a small set of approved
examples as direction. Generate only the assets needed for the current spoken
beat or interaction. Existing catalog entries are optional ingredients. The
first People pack is a rough layout aid, not an approved visual quality target.

Start with the [visual reference manifest](docs/visual-references/README.md).
Choose the closest reference by purpose and inspect its actual sampled frames
and notes; use a second only if needed. These are owner preferences and
creative cues, not blanket approval of every scene or source claim. Keep
private original media in authorized storage.

- Tejas airborne short — for a moving subject, keep its silhouette readable,
  establish direction, and use changing foreground, terrain and cloud depth to
  show speed. For a new aircraft, verify its own geometry and markings.
- Dhoop / skin colour short — for a science explainer, connect an everyday
  question to a visible mechanism. Choreograph the change with the phrase
  that explains it. Check the scientific explanation independently.
- LIC Bima Platinum Anniversary — for a personal story, establish the people
  and their shared moment through gesture and setting before showing policy
  numbers. See lic/bima-platinum/anniversary-video.mjs for the film handoff.
  Reuse the current plan's own approved calculations and recordings.
- Historical formations — for wide views, prioritize readable silhouettes,
  direction and spacing. Use period-reviewed artwork for close shots. Mark
  illustrative positions and quantities as such.

For the first new subject, record a short note in the existing project handoff:
reference and accessible source, what to borrow, what must change, subject
and action, camera and crop, lighting and palette, required views or moving
parts, spoken cue, rights and factual constraints. If the original cannot be
opened, mark the reference uninspected and use the written direction.
Build one representative shot in the native workflow and review it at phone
size with the real audio when available. Correct the shot before producing
variations. Keep the successful recipe and source with the project. Promote
assets to the shared catalog only where there is a recurring need. Never put
private footage, customer information or signed URLs in public project docs.
