# Map Editor production standard — every film

This is the standing production standard for **all** Invincible Map Editor work: geography, borders, country overlays, history, routes, explainers and future topics. It is not a Panipat-only brief. Apply it before planning, editing, importing, previewing or exporting map scenes. Explicit instructions for the current film override stylistic defaults; preserve the existing editor and source accuracy.

## History documentary motion profile

This is the standing creative baseline for historical map documentaries. Apply it without requiring the owner to repeat these preferences. Current film instructions override these defaults. This profile guides authored project data; it is not a new renderer mode or a promise that selecting a visual preset automatically creates choreography.

### A moving, explanatory map

- Keep the geographic map visible beneath the storytelling. Build purposeful moves from the recorded narration: establish the region, travel to the named port/capital/front, arrive on the spoken cue, explain the relationship, then widen or travel onward.
- A readable hold normally retains subtle, bounded camera drift or sway. As starting authoring targets, use roughly 1–3% of the frame over 6–10 seconds, a small zoom change, and gentle pitch when it helps the terrain. These are creative targets, not fixed global camera settings. Shorter shots need smaller movement. Keep the focal location and its labels in the safe area.
- Movement must remain smooth through shot boundaries. Avoid identical reset-and-push moves for every scene, random oscillation, spins, abrupt zoom reversals, bobbing portraits and moving geography away while it is being explained. A brief true hold is allowed when comprehension needs it.
- Camera drift alone is not adequate animation. Reveal the relevant ports, forts, army units, commander artwork, treaty seals, revenue flows, arrows and small diagrams as the explanation introduces them. Prefer a causal visual action over another paragraph on a map.
- Use the native camera/layer timelines and absolute-time evaluation. A style preset's entrance fade is not continuous map motion. Never invent unsupported JSON fields to claim this profile is implemented.

### Date-appropriate political geography

- Show the contemporary powers relevant to the passage, with reviewed geographic extents and clear boundary treatment. Name labels alone do not satisfy the dynasty-map requirement. Never show an otherwise empty India as a finished historical map.
- Separate trading posts (point symbols), revenue rights (a distinct patterned/thematic treatment), indirect influence/protection (a distinct outline or fill treatment) and direct rule (territorial fill). Use a concise visual key when these coexist. They can overlap in time; do not imply strictly separate successive stages.
- Maintain a source/date/precision and control-status record for each extent. A polity atlas may aggregate claims and dependencies; it cannot automatically establish direct administration or distinguish princely states. Check its coverage and interpretation before use.
- For an uncertain edge, use an appropriate generalized or disputed treatment and retain the qualification. If a required area is missing, record it as pending and resolve it before claiming that passage's territorial coverage is complete. Do not manufacture a precise boundary or silently use a modern border.
- Detailed sources and production notes belong in project metadata/credits. Keep only short qualifications necessary for the viewer to interpret the map, plus required provider attribution, on the picture.

### Consistent faction identities

Use one project-owned faction registry across extent fills, borders, military artwork, portrait plates, geographic labels and diagrams. Editorial colours identify powers; they are not evidence of historical uniforms or flags.

| Power | Starting palette | Treatment |
| --- | --- | --- |
| Mughal | Emerald `#155A3D`, ivory `#F4EAD4`, muted gold `#C6AB65` | Green territory/force accents, ivory text, restrained royal plate |
| Company / British | Navy `#18365A`, white `#F4F6FA`, red `#BA3042` | Navy/white labels and plates, selective red borders/routes/force accents |
| Maratha | Saffron `#C57C28`, ivory `#F4EAD4`, dark brown `#4C2F1B` | Distinct territory and force identity with restrained royal treatment |
| Other powers | A deliberately distinct, legible palette | Record the choice once in the same project registry; reuse it consistently |

- Keep the typography system coherent while carrying each faction's identity through colour, plate background, border and artwork treatment. Prefer restrained royal serif headings/portrait names where the renderer supports them, with a clear Hindi-capable family for geographic text.
- For authored documentary labels, keep the chosen font size and a consistent placement relative to each geographic marker during camera movement. Use native `labelPlacement` right/left/top/bottom to prevent automatic side changes; auto remains available for unreviewed layouts. Review the full camera path for clipping and overlap. Native `labelCardColor`/`labelBorderColor` carry faction styling per label. The optional EIC Company seal is an editorial navy/white/red ship emblem, not a certified period flag.
- For a 1920×1080 landscape history review, start around 24–32 px for contextual regions and 28–40 px for important cities, then judge the actual encoded output at viewing size. These project defaults override the older large-card starting sizes below for this use case. A genuinely dominant chapter title or statistic can be larger; map labels should not compete with it.
- De-conflict labels against other labels, leaders, routes and borders. Reveal fewer secondary names, reposition a label or use a short leader instead of allowing overlaps. Do not hide a named port to make a decorative polity label fit.
- Avoid a collection of unrelated gold pills or giant text across the terrain. Use compact faction-aware plates or local halos; keep the map readable. Remove stale automatic plates when explicit layout overrides move their text.
- Apply these choices through the supported native style/element settings. If per-faction geographic card backgrounds or font treatments are unsupported, extend and verify the shared renderer/schema once; a generic visual preset or unused JSON is not a completed implementation.

### Faction identity plates are not troop formations

This is a standing semantic and composition requirement whenever a historical
shot identifies opposing powers, kingdoms, dynasties, or chartered companies.
Keep the existing approved nameplate typography and colour. The picture
above or beside that plate must identify the **power**, not merely its army.

| Visual role | What belongs there |
| --- | --- |
| Kingdom, dynasty or political power identity | The relevant leader for the depicted year and a distinct, source-reviewed emblem, standard or seal. |
| Chartered company or institution identity | Its own period-appropriate flag, seal or company mark; a named individual only when the narration is about that person. |
| Troop formation or army strength | Soldiers, cavalry, artillery, or unit markers at the appropriate map position or in an explicitly comparative force diagram. |
| Place | A geographic label and relevant place marker; do not confuse a city with a faction or force. |

A soldier group above a political nameplate is a role error, even if its
uniform and faction colour are correct. Keep formation imagery on the
deployment/comparison layer. A unit marker can carry a small faction symbol
for identification without becoming the faction's main identity plate.
Use a clearly labelled, sourced historical likeness or an explicitly artistic
reconstruction. Verify that an emblem or flag belongs to that power and date;
do not invent heraldry, substitute a modern flag, or confuse a company's
insignia with the national flag. When a historical symbol cannot be established,
use a truthful text/leader identity without the unverified mark, flag the
missing asset in the handoff, and do not substitute a soldier cluster.

Owner correction — the 1769 Madras scene supplied for Company to Crown:
retain the blue Mysore and red British Company nameplate designs. Above Mysore,
show Hyder Ali as the named leader and a date-appropriate, verified Mysore
emblem; above British Company, show the East India Company's own verified
period flag or seal. Keep military formations and their movement on the map,
separate from these two political identities. The screenshot is a composition
correction, not verification of its historical geography or a licence to
invent either emblem. Apply the same semantic separation in other films.

### Leaders, armies and historical storytelling

- Look for a relevant ruler or commander whenever the narration explains a political decision, alliance, battle, succession or annexation. Use their portrait/cutout when it improves that explanation; do not use decorative leaders in every shot.
- Choose the person for the narrated year and role. Never represent an entire dynasty with its most famous ruler regardless of whether that person belongs in the period. Record person, faction, applicable dates, asset ID, source/rights and whether the likeness is historical or an artistic reconstruction.
- Reuse the existing asset catalog before generating more. Use clean transparent PNGs, correct proportions and facing, a faction-matched nameplate and deliberate entrance/exit. Keep faces, map targets and troop routes clear of each other. Missing required artwork is pending work, not permission to replace the person with a large text badge and call it finished.
- Army/cannon/fort/seal imagery should explain scale, confrontation, trade or authority. Do not imply exact deployments, troop counts or tactical movements without evidence. An illustrative force icon is not a surveyed military position.

### Creative judgment across agents and sessions

The owner expects agents to choose and execute polished visual storytelling without being prompted separately for artwork, motion, typography and composition in each chat. Treat this as standing direction for Codex, Gemini/Antigravity and other assistants that read this repository. Read this profile and the existing film handoff before proposing or changing shots. Preserve the latest project-specific choices; do not ask the owner to repeat them.

References teach animation and composition; they are not instructions to install their frameworks, change renderers or create another production pipeline. Apply what is useful through the existing supported editor. A missing native capability should be identified precisely rather than answered with an unsolicited tool migration.

- **Art direction:** simple vectors can be excellent when deliberately designed. Generic boxes, stock-looking human symbols and default arrows are not an acceptable substitute for the detailed historical artwork requested in this film. Use a coherent illustration treatment, clean alpha, consistent proportions, thoughtful lighting/shadow and faction identity. Depth must support hierarchy without hiding geography. Do not call a generated likeness an authentic portrait.
- **Choreography:** compose an explanatory sequence, not a collection of entrances. Establish the subject, reveal the relationship, emphasize the consequence, then clear space for the next idea. Coordinate timing, acceleration, overlap and settling with the actual narration. Vary shot structure when the explanation changes; avoid making every scene a fade plus a zoom.
- **Human and army scenes:** use relevant commander/soldier artwork when it adds meaning. Let a command diagram organize the relationship while the people and force imagery communicate its human scale. Keep diagrams compact and intentionally designed. Never invent an asset, deployment or numerical pictogram scale to make a scene appear finished.
- **Motion vocabulary:** consider restrained layered depth, progressive route drawing, staged formation assembly, focal highlights, dated territory reveals and transitions between connected places. Choose only actions that clarify this passage; do not add all effects to every shot. Use subtle map motion during readable holds rather than bobbing every object.
- **Self-review:** judge the actual moving result for hierarchy, rhythm, clean artwork, label collisions, meaningful action and visual continuity. Identify and fix prototype-looking treatment before presenting it as polished. A named preset, populated JSON, working save or successful render is not evidence of good art direction.
- **Continuity:** record newly established owner preferences, the selected visual treatment and unresolved asset/capability gaps in the existing film handoff. Promote broadly applicable preferences into this guide; keep scripts, people, dates and individual shot layouts in project data. These instructions require an agent to load them; they do not imply automatic cross-service memory or guarantee another model's compliance.

#### References to study, not dependencies to install

| Reference | Transferable lesson |
| --- | --- |
| [Motion Canvas](https://github.com/motion-canvas/motion-canvas) and [animation flow](https://motioncanvas.io/docs/flow/) | Coordinate explanatory animation with voiceover and sequence actions rather than applying isolated effects. |
| [GEOlayers guidance](https://github.com/GEOlayers/Help) | Preserve geographic anchoring and visual continuity through camera movement. |
| [MapLibre line animation](https://maplibre.org/maplibre-gl-js/docs/examples/animate-a-line/) | Reveal a route progressively instead of displaying a completed arrow at once. |
| [deck.gl transitions](https://deck.gl/docs/developer-guide/animations-and-transitions) | Study smooth geographic camera travel and layer transitions. |

### Shared shot contract and review gate

Extend the existing audio-derived cue sheet with: polity/control-status reference, dated extent reference, relevant leader/asset IDs, camera start/arrival/hold-drift/exit, layer reveal/action/exit, and review status. Store it with the existing project handoff so the next agent resumes the same direction.

Before a longer render, review one continuous representative minute with the actual narration. Check the busy frame and transitions at output size and a smaller viewing size. Reject overlapping labels, conspicuous static stretches without an editorial reason, repeated aimless camera moves, missing required political extents, wrong-period leaders, unverified faction symbols, soldier clusters substituting for political identity plates, empty decorative plates, or static icons standing in for a necessary explanatory action.

All-stream decode, frame count, lack of black frames and a successful save are technical checks. They do not establish that the animation is good, the historical map is accurate or the speech/visual cues are aligned. Describe an unfinished sample as a review cut and list its actual remaining work.

## Built-in Creator Studio defaults

New projects on the main Creator Studio page save a resolved default map immediately. The same defaults initialize a project's first map if it has none. Existing map JSON is not restyled or migrated.

The central configuration is `creator/map-defaults.js`. New maps use NASA GIBS Blue Marble, attributed Terrarium terrain, north-up/smooth camera defaults and portrait 9:16. Their `historicalMap.presentation` contains a complete versioned snapshot. New projects use Documentary Terrain (version 2): 56 px primary labels, 48 px secondary labels, 34 px regional labels, bundled Hindi-capable typography, restrained gold routes, compact rounded location cards and portrait-safe framing. Saved version-1 card projects remain unchanged. No film names, narration, locations or timings belong in this configuration.

Use the main editor's **Style** controls to apply a preset explicitly or override typography, routes, markers, captions, automatic framing, margins, colors and date visibility; change an individual label size in its inspector. Remaining presentation properties can be edited in the existing map JSON panel. Explicit map, camera, layer scale/color/font size, image corners and terrain settings remain authoritative. Show dates defaults off; narration is never turned into captions. New image placement fits the original proportions to 220 reference pixels; imported geographic image corners are retained. GLB scale remains an authored physical scale.

Saved projects read their own snapshot, not today's defaults, so later configuration changes do not change an older film. Legacy maps without a presentation snapshot retain the original rendering. New label cards use the same compositor in editor preview, WebM, deterministic MP4 and native-map Studio composition. Map MP4 remains silent; this change does not add audio alignment or generation.

Run `npm run test:map-defaults` with Chrome available through `CHROMIUM_EXECUTABLE` for main-page creation, save/reload, overrides, responsive layout and a real 1080×1920 MP4 test. The new scene uses synthetic content and real NASA tiles; it does not certify geographic research or editorial quality of any film.

## 1. Read the real implementation before building

Start with [the repository README](../README.md), [Creator map architecture](creator-history-phase1.md), and the current project/scene JSON. Inspect these existing components rather than rebuilding the editor:

- `creator/map-style-library.js`: actual imagery, terrain sources and credits.
- `creator/map-animation-import.js`: accepted instruction schema and copied brief.
- `creator/map-editor-model.js`, `creator/map-editor-renderer.js`: normalization, layers and artwork rendering.
- `creator/history-model.js`, `creator/history-player.js`, `creator/map-video-export.js`: timeline, camera, preview and export.
- `creator/map-animation-example.json`: reusable declarative reference for the main Map Editor, not a final visual-quality benchmark.
- `creator/history-data/border-flags-v3/manifest.json` and `SOURCES.md`: the existing sourced flag-map treatment the user wants to build on. Read each texture's corners, regional coverage and source notes.

The earlier border/country-overlay work is a visual reference for real NASA imagery, georeferenced artwork, separate boundaries and deliberate camera movement. Do not copy one film's territorial claims, country list, timing or colours into every other film. Some flag textures cover only regional clips, not entire countries. Use their recorded geographic corners and never stretch a regional clip across a whole country.

If a desired label/card/animation feature is not supported, implement it in the actual renderer, schema/normalization and relevant tests. Adding unused JSON properties is not implementation. Preview and export must consume the same canonical scene state.

## 2. Preserve the existing Map Editor

Keep current tools, library reuse, named asset references, imports/exports, camera controls, terrain controls, layer ordering, scene timing, undo/redo, dragging, cancellation, resolution/aspect controls, save/recovery and project compatibility.

Validate imports on an isolated copy before mutation. Append with fresh IDs where appropriate. Never silently replace existing scenes/assets, clear recovery history, change another project's appearance or alter Firebase/auth/storage rules to make a film work. Any explicit replacement must follow the existing reviewed replacement flow and retain a recoverable original.

Keep film-specific art and styling scoped to that project. Do not add a global overlay that leaks a film's titles, dates, sources or narration into other exports.

## 3. Imagery and terrain: use the existing NASA treatment

Prefer the existing imagery library over fabricated backgrounds or generated maps:

| Existing style | Appropriate use | Actual source/limit |
| --- | --- | --- |
| `satellite` | Regional/country overview, country overlays and the earlier natural-imagery look | NASA GIBS Blue Marble shaded relief/bathymetry; maximum source zoom 8; a composite, not live or street-resolution imagery |
| `terrain` | Passes, mountain barriers and terrain-led explanations | NASA GIBS ASTER GDEM colour shaded relief; maximum source zoom 12 |
| Terrain elevation | Subtle real relief beneath either treatment | Existing Mapzen/AWS Terrarium DEM, with its own attribution |
| `atlas` | Explicitly requested modern reference cartography | OpenFreeMap; modern labels/borders must be intentional |
| `physical` | Deliberate simplified treatment or clearly reported fallback | Generalized Natural Earth coastline |

Retain a saved project's selected style. For a new film, choose natural imagery for regional country/border composition and topography for relief-led shots; show representative frames before a long render. Use restrained saturation/contrast so the terrain remains readable beneath overlays.

Do not substitute concentric ellipses, random noise or an attractive gradient for real geographic relief. Do not use a separate fake-map harness to certify the production map. Stay within source detail limits: a 4K export does not create high-resolution terrain or imagery. Check tile/DEM readiness at the actual camera positions and output size. Report provider failures instead of presenting an unnoticed fallback as the finished shot.

Keep required source/provider/license attribution correct. A NASA basemap is not evidence for a historical boundary, battle deployment or sovereign claim.

## 4. Geographic overlays and boundaries

Use properly georeferenced Polygon/MultiPolygon/LineString data and image corners. Country highlights and flag fills follow reviewed masks; no hand-drawn screen-space approximations presented as factual borders.

Keep these meanings separate:
- geographic basemap;
- sourced political/historical boundaries for the stated date;
- territorial claims and actual administration/control;
- illustrative routes, thematic shading and decorative artwork.

Use the existing IB/LoC/LAC/claim semantics and distinct line patterns where relevant. Boundary lines never receive travel arrowheads. Avoid coincident outlines and flag textures that hide the boundary distinctions. Generalized geometry must retain its precision/source caveat in project metadata.

For every factual boundary/highlight record source URL, relevant date and precision note, and preserve the editor's independent geometry review. A JSON `reviewed: true` flag is not evidence of review. Never invent a border from a place name or silently substitute modern state borders for historical territories.

Starting treatments, adjustable to the film:
- rivers: blue `#65B7E6`, clean directional geographic paths where warranted;
- arid/desert regions: warm yellow `#E2B75D`, roughly 0.18–0.28 opacity;
- fertile/resource regions: muted green with restrained opacity;
- country/flag fills: enough transparency to retain terrain, with reviewed masks and legible borders;
- routes: contrasting, smoothly revealed lines; arrowheads indicate travel only.

Do not show every layer continuously. Reveal the feature when its meaning is introduced, hold for comprehension, then remove or subordinate it. Show generalized regional shading as regional shading, not a surveyed historical frontier or an inescapable travel funnel.

## 5. Large typography and polished cards

Presentation-based location labels/events support optional `markerStyle: "city"` (vector fort) and `"battle"` (crossed swords) alongside their location cards. Use the native Location marker inspector or animation layer metadata. These are illustrative place emblems, not verified buildings or exact battlefield footprints. They remain at the saved geographic anchor and share preview/export drawing. Existing missing/`dot` styles retain their prior appearance. Select markers explicitly for the current project; do not infer them globally from place names.

Default film text is **essential geographic labels only**. Add short opening titles, years, statistics or other text only when the current user brief authorizes them. Do not automatically turn narration into captions, paragraphs, fact cards, equipment notes, debugging labels or editorial footers. Required provider attribution remains.

Use one coherent type family with good shaping for the requested language. At a 1080-pixel **short edge** (`min(width,height)`), start with:
- key city/capital/location labels: 48–64 px, semibold/bold;
- secondary geographic/region labels: 40–48 px;
- explicitly requested short opening years/titles: 72–96 px for dominant type, with a legible supporting title.

Scale with output resolution, not editor panel width. Treat these as readability targets; if the renderer's current 12/20 px defaults cannot achieve them, fix that rendering path. Do not claim compliance from a large JSON `scale` value without measuring the actual output.

Use restrained rounded navy cards (`rgba(16,27,43,0.86)`), warm white text, a fine muted gold border/accent, comfortable padding and roughly 16–24 px corner radius at the reference size. Use a dark local halo where a card would hide important geography. No broad opaque dashboard panels over the map.

Place labels near their anchors with short leaders when needed. Prioritize the main location; de-conflict labels and keep them clear of routes, border distinctions, commander faces and destination UI. Reposition, shorten an authorized label, or show fewer labels before shrinking type. Check long names and Hindi shaping.

Make label/card entrances intentional: usually a short 0.2–0.4 s fade/slide/settle and a quiet exit. Labels must be readable when their feature is named. No perpetual bouncing, repeated zoom pulses, typewriter narration or decorative motion on every word. Inspect transition bounds as well as settled positions.

## 6. Camera, routes and visual pacing

Build a shot sequence around the recorded explanation. Establish the location, widen to explain a relationship, move to the relevant pass/river/country, then return to the anchor when the story requires it.

For each shot specify its source cue, camera start/arrival/hold, active overlays and exit. Arrive at the relevant geographic feature by the important spoken cue. Choose transition lengths for the actual available speech; do not force a fixed duration on every move.

Use smooth acceleration/deceleration, a readable hold and a clear focal point. Reveal routes progressively with the narration rather than drawing a finished line at once. Keep geography north-up by default; intentional bearing changes must preserve orientation. Avoid random spinning, violent zoom jumps, drifting targets, excessive pitch and a zoom so broad the named location becomes tiny.

Use the same projection and camera evaluation in preview and export. Never certify camera quality using a harness that ignores bearing/pitch or uses a different coordinate transform.

## 7. Assets and army scenes, whenever applicable

Inventory actual PNG/GLB files before placement: dimensions, alpha, crop, facing, provenance, resolution and intended role. Use the named library assets when supplied. Missing files, low-resolution previews, baked-in nameplates and matte fringes must be resolved or explicitly retained as unfinished work; do not silently replace them with text badges.

Register images consistently by asset ID and resolved URL. Preload required artwork and fail clearly if it cannot load. Preserve aspect ratio, full intended subject and clean alpha. A repaired/generated artistic likeness must not be described as a verified historical portrait.

Explicit image `tintColor` can tint faction artwork in the existing Studio and native Map Editor renderers. Missing/white colour retains the source; a non-white colour applies a shaded tint while preserving the original alpha, footprint and asset reference. Studio's image inspector calls this control **Tint**. Treat these colours as an editorial identification aid, not evidence of historical uniform colours. The same cached tint is used for preview and export; native raster opacity transitions are disabled so fades follow timeline time.

For armies, declare whether a scene is a **schematic comparison** or a **geographic deployment**. A left/right comparison does not establish west/east historical positions. Geographic deployments follow source-supported sectors and directions; do not invent exact troop coordinates or unit-type percentages.

Use a common personnel scale within each comparison, retain ranges/uncertainty, compare like-for-like forces and keep equipment separate from personnel. If qualifications are needed to avoid a misleading comparison but the user has prohibited such screen text, redesign the visual instead of hiding the qualification. Animate assembly, route following, deployment and settling deliberately; do not use endless formation oscillation as a substitute for tactical storytelling.

## 8. Audio is the master clock

Use the actual supplied MP3/WAV and the approved script. Deduplicate pasted script copies. Inspect/decode the recording and preserve its existing speed. TTS speed settings describe how a recording was made; never apply them a second time. Do not regenerate narration unless requested.

Store an audio-derived cue sheet with spoken anchor, source start/end, visual action, animation start/arrival/exit and review status. Use actual alignment/listening, never equally spaced words, character-count timing or a duration match alone. Keep estimates and weak alignments visibly marked. A supplied script helps reference alignment but is not proof that every word is present in the recording.

Evaluate animation from absolute timeline time so direct seeking and sequential playback agree. Confirm pauses, transitions, onset and tail. Narration remains metadata/audio unless captions were explicitly requested.

## 9. Real export and acceptance evidence

Render every output frame at its actual timeline timestamp using the real Map Editor map, camera, assets and overlays. Encoding 13 held scene screenshots at 30 fps is a slideshow, not animated video. Representative stills are useful for layout review only.

Use the existing native framebuffer/resolution handling and asset/tile readiness checks. Do not upscale a small editor screenshot, ignore failed assets, or label a fallback render complete. Preserve cancellation and restoration of the editor state.

Match the agreed output ratio/resolution; portrait Full HD is 1080×1920 and landscape Full HD is 1920×1080. Use the intended frame rate (normally 30 fps). The current deterministic Map Editor MP4 path is silent: add the original narration with an explicitly aligned finishing/mux step, or implement and test an audio-capable path. Do not claim that merely attaching an audio metadata path makes a silent export synchronized.

Before delivery:
1. Import/validate the production JSON and exercise affected editor tools, save/recovery and old-project compatibility.
2. Inspect full-resolution and phone-size frames, including the busiest shot, longest label and every transition.
3. Play continuous motion with the real audio; correct late labels, routes, camera arrivals, dropped words, jumps, collisions and missing artwork.
4. Check encoded dimensions, frame rate, stream durations, all-stream decode and motion through relevant intervals.
5. Run the focused map model/animation/browser suites and broader checks required by the root instructions for the changes made. Useful commands include `npm run test:map-editor`, `npm run test:map-animation`, the affected `tests/creator-history-browser.cjs` scenario and `npm run check`.
6. Record actual results and unreviewed portions. Mock drawing-call tests and attractive screenshots cannot establish audiovisual quality. If listening was unavailable, state that limitation.

Fix demonstrated problems, then recheck affected passages. Do not claim “perfect”, “fully synced” or “production ready” without evidence. Preserve the user's current publishing/approval instructions.

## 10. Durable project handoff

For every film, keep a project-specific production brief beside its assets under `creator/history-data/<project>/` (or the project's existing location). Include:
- original audio reference/hash, deduplicated approved script and unchanged-speed policy;
- reviewed cue sheet, plus clearly separated pending/estimated cues;
- canonical importable editor JSON, camera/overlay schedule and required assets;
- source/date/precision and asset/license manifest;
- preview/output references, completed checks and remaining work;
- exact branch/commit and a short next-action list.

Commit authorized project materials or provide durable artifact references so another agent can continue. Do not leave the only copy in a chat, temporary sandbox link, one machine's absolute path or an unnamed local draft. Project plans and review prototypes are not finished native editor sessions. Keep this universal guide separate from each film's content.

## Reusable asset library

Before generating new military or commander artwork, read [the reusable asset catalog](../creator/asset-libraries/README.md). The Historical Army & Commanders v1 library contains 19 named PNG references from the Panipat project. Import its native library JSON through Images & 3D assets → Import asset library; preserve source/rights notes. Keep new reusable collections and manifests in that directory so future films can discover them.

## Discovery and maintenance

The root `AGENTS.md`, README and `.agents/rules/map-editor-production.md` route future agents here. Keep the detailed standard in this one file; update project-specific briefs separately.

Antigravity rule discovery/activation format was checked against its [official Rules documentation](https://antigravity.google/docs/rules/). Repository rules are available after the agent opens an up-to-date checkout; stale checkouts/older branches need the latest rules brought forward. A configured rule is guidance, not a guarantee that an agent's output passed the acceptance checks above.


## History films: kingdom and polity overlays

Every future history film must include date-appropriate kingdom/polity overlays for the powers relevant to the narration. Plan their reveal, terrain transparency, boundary treatment and camera framing as part of the map sequence. Use sourced historical extents with dates and precision notes; label schematic influence/extent in metadata and never present it as a surveyed frontier. Do not substitute modern borders or invent exact boundaries. Current user instructions remain authoritative.

The current Panipat geography v7 revision is explicitly unchanged in this respect: the user asked to save this rule for future videos, not add kingdom overlays to that export.

Image tint is opt-in through `tintColor`; legacy image `color` remains inert so older saved artwork keeps its appearance.

For authored city reveals, `markerStyle:"city", markerEmblem:"fort"` uses the native navy/white/red fort illustration. `markerMotion:"build"` adds a deterministic entrance, location ripple and flag movement; `labelReveal:"wipe"` reveals a fixed-size plate without relayout. Optional `markerSize` is 24–160 reference pixels. These are editorial symbols, not authenticated dated flags. Drive layer offsets from measured words when narration names locations sequentially. Script timing → Word cues → Measure word cues measures the existing final MP3 with OpenAI while preserving segment IDs, bounds, narration and the saved sync plan. Copy measured timing exports that checkpoint for review.

City nameplates can use authored `fontFamily` and `labelFrame:"cartouche"` for a double-line frame with red end accents. Choose `markerStyle:"none"` to keep the geographic pointer without a building icon. These explicit layer choices override the broad style preset and keep fixed-size text and anchor offsets during camera travel. All earlier marker treatments remain available.

`labelFlag:"union-1606"` or `"union-1801"` embeds a British identity flag before a city name. It reserves constant space without changing the text size or authored placement. Optional `labelFlagKeyframes:[{timeSeconds,flag}]` use absolute native-map source time to switch dated designs during a comparison; `none` remains available. These label flags identify the British faction editorially, rather than asserting a flag flown at a specific building or on a Company vessel. Choose the design for the depicted date; the Royal Family's [flag history](https://www.royal.uk/union-jack) dates the first design to 1606 and the present design to 1801.

## Historical paper

For a new historical sequence choose **Map library → Historical paper** or set `"basemap":"paper","terrain":false` in the animation brief. Frame the region that explains the narration. Keep leaders, verified emblems or period flags with faction names. Place troop symbols at force locations. Check the crop, credits and label clearance in each aspect ratio. Existing projects keep their selections.

The native preview and export share the same grain, frame and projected geography. This is an illustrative atlas. For evidence of period boundaries, use dated, reviewed overlay geometry or an appropriately licensed archival map. The bundled physical data describes modern generalized features and includes river centerlines through lakes.

Source files from Natural Earth, public domain, 1:50 million
- [Land](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_land.geojson) → creator/history-data/paper-shore.geojson
- [Rivers and lake centerlines](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_rivers_lake_centerlines.geojson) → creator/history-data/paper-water.geojson

Simplified with ogr2ogr at 0.025° and 0.015° respectively, rounded to three decimal places and grouped into multipart geometries without feature attributes. Use more detailed sources for close city views.
