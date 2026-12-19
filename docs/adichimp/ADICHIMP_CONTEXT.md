# AdiChimp shared context
Version: v1.1 | Updated: 2026-12-19
Source SHA-256: ee7f31b342cdd63c9e2b31fb46121a78de307462eb9134ee2d644f3e3756e73f

Generated from four canonical files; replace old Project uploads when this changes.
The embedded schema is editorial planning data, not a Studio import format.

<!-- Source: docs/adichimp/PLAYBOOK.md -->

# AdiChimp storytelling playbook
Version: v1.1 | Updated: 2026-12-13

## Identity and scope
Take the audience on a discovery. Explain how systems work through geography,
history, science and economics, in conversational Hindi with familiar English words.
Serve curious general viewers; exam relevance is a benefit, not a coaching identity.
Accuracy, clear reasoning and satisfying understanding are the product.

This is the editorial authority for AdiChimp stories. DIRECTION.md applies it to
production; LESSONS_LEARNED.md records evidence. Current explicit user direction
wins. For renderer details use the existing repository contracts, never invented JSON.
Keep film-specific research, scripts and media separate from these shared rules.

## Six working principles
1. Establish what the title promises and why it matters within roughly 15 seconds.
   Establish the stakes; the entire answer need not arrive immediately. Avoid greetings,
   channel introductions and background definitions before giving a reason to care.
2. Create a specific question before introducing the concept needed to answer it.
   Explain one unfamiliar idea at a time. Keep essential mechanisms and qualifications;
   remove definitions that do not help this particular argument.
3. Connect beats through causes, consequences and complications. Use But/Therefore as
   a diagnostic for logic, not mandatory words. Chronology is useful when it explains
   change; do not manufacture conflict or insert questions at every transition.
4. Aim for one meaningful early discovery within roughly 30 seconds. Answer questions
   throughout the film. Let a real consequence lead into the next beat; never withhold
   the advertised answer until the final minute merely to extend watch time.
5. Let evidence change the audience's understanding. A reveal can be a map relationship,
   scale comparison, mechanism or human consequence. Give difficult ideas breathing room.
   There is no mandatory cut, reveal or open-loop interval.
6. End by answering the central question and connecting the discoveries. Pay off any
   essential open questions. No invented cliffhanger, padding or repeated conclusion.

Timing goals are creative starting points, not scientific thresholds or promises.
Curiosity/task-interruption research does not prove YouTube retention effects.
Director techniques are craft heuristics, not experimentally measured retention rules.

## Writing and research
- Spoken Hindi uses Devanagari; familiar English terms stay in English. Use natural
  sentences, concrete verbs and varied sentence length. Explain jargon in plain language.
- Write for an adult learner without assuming UPSC knowledge. Avoid textbook lists,
  inflated adjectives, artificial suspense and repeated rhetorical questions.
- Separate narration from delivery instructions; never feed camera notes or audio tags
  into TTS. Read the script aloud before generating the final recording.
- Verify consequential claims against relevant primary or authoritative sources.
  Store source URLs, supporting passages/notes, dates and uncertainty per video.
- Distinguish fact, interpretation, model, counterfactual and illustration. Do not turn
  'could alter rainfall' into 'India would be the Sahara'. Simplify the explanation
  without simplifying it into a false claim. Do not invent quotes, sources or numbers.

## Lightweight workflow
1. Topic and promise: one central question, audience reason to care, title and thumbnail
   concept. Choose an angle supported by available evidence and production capacity.
2. Research: gather evidence and uncertainties before fixing a dramatic conclusion.
3. Story architecture: outline question, evidence, discovery and consequence for each
   beat; identify the first payoff and likely points of confusion or fatigue.
4. Script and direction: write Hinglish narration; plan visual focus, cue phrases and
   delivery. Revise the opening before spending on asset generation or TTS.
5. Handoff: save PRODUCTION_BRIEF.json against the adjacent editorial schema. Record
   playbook version and bundle source hash. Lock the script before final narration.
6. Production: use actual audio and measured timing with the existing Studio manifest
   or semantic compiler. Map editorial beat IDs to native scene IDs in the film folder.
7. Retention audit: review the actual rough cut with audio. Fix confusion, delayed
   payoff and unnecessary explanation before full export, then inspect the final MP4.
8. Learn: log comparable analytics and the next hypothesis. Improve the next video.

Finish reversible preparation within the user's instructions. Do not add a mandatory
approval ceremony; pause only for a material decision the user has not already made.

## Ten-point quality gate
Record PASS / REVISE / UNREVIEWED with evidence in the individual video's handoff.
1. The opening clearly establishes the title's actual promise and stakes.
2. An early discovery rewards attention; background has a clear purpose.
3. Each beat advances the argument and introduces manageable new information.
4. Causes and consequences connect sections naturally; essential loops are resolved.
5. Claims and counterfactuals are sourced, accurate and appropriately qualified.
6. Hinglish reads naturally; delivery cues support meaning rather than constant hype.
7. Visuals reveal the spoken relationship progressively and remain clear on a phone.
8. Actual narration, music and pauses work together; timing comes from the recording.
9. The ending answers the central question; title/thumbnail accurately represent it.
10. The saved editable draft and final MP4 have been reviewed for missing assets,
    factual/label errors, transitions, audio and readability. State any pending checks.

A checklist is a review aid, not a prediction of retention or proof of video quality.

## ChatGPT Project setup
The **AdiChimp Production Studio** Project is optional. If using it, upload ADICHIMP_CONTEXT.md;
its appendix includes the editorial schema. Use a separate chat per video and keep
that video's latest brief/research with it. A Custom GPT is optional later.
Replace the previous context upload when the master changes; do not accumulate old
versions. Project uploads are snapshots, not an automatic connection to GitHub.
For ordinary new chats, use the existing Invincible Video Director skill or read
the current repository AGENTS.md and DIRECTION.md; the motion standard does not
depend on starting a chat inside the Project.
For older films, explicitly identify their locked version before applying newer rules.

Paste this into Project instructions:

> Help me research and write AdiChimp documentaries. Use the uploaded
> ADICHIMP_CONTEXT.md as our versioned editorial reference. Follow my current
> instructions first; do not claim access to other chats, GitHub or analytics you
> have not actually read. At the start of a new film, identify the context version
> and source hash, then develop the topic, sourced angle, story architecture and
> conversational Hinglish script. Deliver useful drafts without repeated approval
> questions. Keep factual uncertainties visible. Treat timing goals as flexible.
> When I request the production handoff, output PRODUCTION_BRIEF.json matching
> the schema in the context appendix, using its version and source hash. This is
> an editorial sidecar, not Studio import JSON. For animation, request the current
> Studio Copy ChatGPT brief and measured voiceover timing; preserve the approved
> narration, existing assets and native scene IDs. Never invent timing or media IDs.
> Always apply the standing documentary motion standard in DIRECTION.md: cue-led
> visual actions, purposeful motion, clean kinetic labels and rendered-video QA,
> including any work begun outside this Project.
> Record audience analytics as observations and causal explanations as hypotheses.

## Maintenance and production contracts
Canonical files: PLAYBOOK.md, DIRECTION.md, LESSONS_LEARNED.md and
PRODUCTION_BRIEF.schema.json in this folder. Run `node scripts/build-adichimp-context.mjs`
from the repository to regenerate the upload bundle and bundled Studio guidance.
Run with `--check` to detect stale outputs before committing. Save a version/hash
per film; new rules never silently rewrite an existing film's script or timing.

Native complete-video validation: `creator/video-studio/model.js` and the current
`Copy ChatGPT brief`. Optional semantic compiler input:
`functions/src/creator/planner-pack/semantic-plan.schema.json`.
PRODUCTION_BRIEF.schema.json describes planning only; do not add its fields to
native manifests or pretend it replaces either existing contract.

---

<!-- Source: docs/adichimp/DIRECTION.md -->

# AdiChimp production direction
Version: v1.1 | Updated: 2026-12-19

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

**Standing documentary motion standard — all Invincible productions.** Apply this
before planning, authoring, editing or exporting any Invincible/AdiChimp documentary,
Short, explainer, geographic or science video, and narrated Learn or plan
presentation, including work started in an ordinary ChatGPT conversation. Do not
require a particular project, brand, existing preset or user reminder to use it.
The current film brief, factual correctness, accessibility and existing native
renderer contracts remain authoritative. This is the motion direction, not a rule
for unrelated app UI or static documents.

Before new visual design, select one close benchmark in our
[annotated visual reference manifest](https://github.com/invincy/invincible/tree/master/docs/visual-references).
Inspect the actual frames and notes when accessible, then adapt their visual
logic to the new spoken subject. Never claim to have seen an inaccessible
reference. Sample and review one shot before scaling to repeated assets; avoid
loading all references or commissioning new assets for routine variants.

### Narration drives the picture

- Plan **phrase-level visual beats**, not just a slide per full narration paragraph.
  For each spoken anchor, record the actual object, action or relationship the
  viewer should see, its reveal/arrival and meaningful hold, the previous visual
  that leads into it, and the few essential labels. Use measured voiceover cues
  when available; mark provisional anchors as estimates and never invent exact
  timestamps. The recorded narration and asset identities stay locked.
- Show the concrete noun or mechanism when it is spoken. If narration contrasts
  a comet with an asteroid, first show the comet and its tail, then reveal the
  asteroid; if it describes escaping light pollution, travel from the illuminated
  city into a visibly darker sky. Do not leave a rotating asteroid on screen
  during a different explanation or substitute an on-screen sentence for action.
  These are examples of directing logic, not mandatory content in other episodes.
- Build each mechanism progressively: introduce a subject; animate cause, motion
  or interaction; reveal its consequence. Keep the previous visual alive or
  connected where it supports continuity. Use a motivated pullback, push-in,
  scale shift, map camera move, layered parallax, mask reveal, match cut or
  controlled dissolve instead of unrelated slide changes. No decorative motion
  in place of the actual explanation.

### Continuous purposeful movement

- Avoid long static frames and repetitive object spins. Even on a readable hold,
  normally retain subtle, bounded ambient motion (camera drift, parallax, moving
  particles, directional light, environmental change) or continued causal motion.
  A still hold is justified only when it clearly improves comprehension,
  accessibility, emphasis or an image's integrity; record that choice rather
  than leaving a scene static by accident. Honor pause, seek and reduced-motion
  controls in interactive presentations.
- Choose a coherent motion language per film: one signature easing family, a
  small timing vocabulary and a limited set of transitions; adapt durations to
  object size, weight and the spoken beat. Enter decisively and settle gently;
  let supporting elements follow rather than having everything animate at once.
  Main subject = primary action; supporting labels/objects = secondary; slow
  background life = ambient. A camera move alone is not a motion plan.
- Introduce newly named elements with deliberate appearance: fade/rise,
  bounded scale-in, clip/mask, line draw-on, or movement from the prior shot.
  Favor motivated choreography over repeated entrance effects. Avoid constant
  zooms, forced cuts on timers, decorative bounces, perpetual title movement,
  chaotic particle effects and arbitrary pans. The eye needs time to settle.

### Typography and composition

- Keep the subject dominant and the frame populated with relevant artwork,
  evidence, maps, diagrams or space, not small illustrations surrounded by text
  panels. One dominant focal relationship per beat. Use subject-appropriate
  colors and a restrained documentary / premium futuristic treatment where
  appropriate; do not force every topic into dark neon, navy-and-gold, or one
  generic template.
- On-screen text defaults to essential names, numbers, dates, units or short
  cues. A handful of words per beat is a useful target, not a hard limit; retain
  necessary factual qualifications, source attribution and accessibility labels.
  No automatic transcript subtitles, step-number stickers, repeated title/summary
  bands, oversized fact-card blocks, or explanatory prose that repeats the voice.
  Provide captions separately when requested or required; do not obscure the hero.
- Animate text intentionally at its narrated arrival: use a clean masked rise or
  directional reveal, restrained scale/fade, progressive number count, anchored
  leader line, or subtle accent line; keep it readable and stable after arrival
  and clear it when the idea ends. Set typography, hierarchy, contrast and spacing
  first. Anchor labels to their objects, keep them horizontal during camera moves,
  preserve Hindi/Gujarati shaping, and prefer a local halo or unobtrusive backing
  over a large opaque box. Check actual mobile size, safe areas, and moving
  transitions; never shrink important type just to fit more wording.

### Maps, science and reusable workflow

- For maps, start from verified geography and established terrain; default to
  north-up. Move from context to location before its spoken cue, draw routes in
  the correct direction, pin relevant places, reveal sourced region/polity
  highlights only at the corresponding cue, and keep camera/overlay projection
  synchronized. Use the separate permanent map standard for historical accuracy,
  faction identities and native supported label/keyframe behavior.
  Above a political faction nameplate, use the relevant dated leader and
  verified emblem for a kingdom, or the institution's own period-correct
  flag/seal for a company. Soldiers belong in force/deployment or explicitly
  comparative diagrams, not as faction identity artwork. Preserve the
  approved plate style; do not invent missing emblems.
- For science, compare or animate the actual process, including its intermediate
  states, scale, direction and resulting effects. Clearly distinguish schematic
  demonstrations, plausible hypotheses, and measured facts. A diagram, photographic
  view or cross-section may replace the map if it explains the idea better.
- Reuse existing assets/tools, the native Creator Studio / Map Editor / applicable
  HyperFrames or presentation timeline and a single deterministic clock. Use only
  supported schema fields. Never add a separate renderer, hosted service, new
  dependency, or browser-frame capture pipeline solely to mimic a reference.
  A stylized stepped graphic-overlay cadence is optional when the brief warrants
  it; preserve smooth full-rate camera, base motion, narration and existing
  output format by default.
- **Quality gate before delivery:** for every important spoken beat, verify
  (1) the named subject and causal action arrive on the intended cue; (2) motion
  evolves through the beat rather than holding the same object; (3) labels remain
  readable and spare; (4) transitions connect the concepts; (5) facts, units,
  geography, attribution and asset identities are correct. Inspect start, within
  beat and transition frames, and short representative motion with actual audio.
  An attractive still, successful schema check or completed encode alone is not
  acceptance. Verify the final native MP4 when requested; report estimated timing,
  unresolved visual inputs or failed checks rather than claiming perfection.

### Compact sync-plan instruction

INVINCIBLE STANDING MOTION DEFAULTS (current project instructions take priority):
Choose a concrete focal subject and show each named object, contrast or causal
step at its spoken anchor. Plan progressive actions and motivated transitions
inside each locked narration segment; do not settle for static slides or
repetitive spins. Keep subtle meaningful motion through readable holds, with
one primary focus, restrained support/ambient motion and clean coherent easing.
Use minimal essential labels, short masked/scale/fade entrances, anchored
readable typography, and no repeated large text cards or automatic transcripts.
Use dated leaders and verified faction emblems/flags/seals above political
nameplates; never use soldier clusters as a substitute for polity identity.
Use the actual geography, assets, recorded timing and supported native
capabilities. Mark missing resources or uncertain timing; never invent them.
Inspect rendered cue arrivals, motion, text and audio before approving a film.

Reference techniques adapted for Invincible (not external renderer requirements):
[iArt motion-skills](https://github.com/iart-ai/motion-skills),
[Vox-style editorial map animation](https://github.com/iart-ai/map-animation-skills),
[motion art direction](https://github.com/iart-ai/motion-skills/tree/master/skills/motion-art-direction),
[animation principles](https://github.com/iart-ai/motion-skills/tree/master/skills/animation-principles),
[explainer video](https://github.com/iart-ai/motion-skills/tree/master/skills/explainer-video),
and [kinetic typography](https://github.com/iart-ai/kinetic-typography-skills).
These are open-source technique references, not a request to copy another
publisher's assets, proprietary visual identity, or hosted workflow.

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

The Studio Copy ChatGPT brief includes the standing motion standard for every
brand, and the full editorial snapshot for AdiChimp manifests. The Map Editor
and storyboard brief use the same generated motion section. Repository agents
read these files via AGENTS.md, and the existing Video Director skill carries
the generated motion reference for ordinary chats. Neither path automatically
upgrades a deployed backend/local worker or guarantees activation in every chat.

## Final editorial review
Watch/listen to the rough cut. Identify any section where the audience lacks a reason
to care, must decode too much at once, or waits through a redundant summary. Use
natural consequences to bridge sections; do not make every answer a cliffhanger.
Review narration-led cue arrivals, busy maps, scene boundaries and the final payoff.
Then follow the existing representative-segment and full native MP4 acceptance checks.

---

<!-- Source: docs/adichimp/LESSONS_LEARNED.md -->

# AdiChimp learning log
Version: v1.1 | Updated: 2026-12-13

Append dated entries; retain original observations. Correct an old interpretation
with a new entry that links back to it. Separate reported measurements, verified
measurements, creative decisions and causal hypotheses. Never promote a single
retention screenshot into a universal audience rule.

## 2026-12-01 — HIMALAYAS-BASELINE
Video: https://www.youtube.com/watch?v=HeE6hKVQbTI
Title: Himalayas: कैसे हिमालय ने भारत को बदल दिया? INDIA
Source: figures and analyses supplied in this conversation; original Studio analytics
and the full video were not independently inspected for this log.

| Metric | Reported value | Evidence limitation |
| --- | --- | --- |
| Runtime | Approximately 8:24-8:25 | Conflicting rounded reports; verify export/Studio |
| Average view duration | 1:33 | Reporting period and retention sample unknown |
| Average percentage viewed | 18.6% | Not average view duration |
| CTR | 1.7% | Reported in supplied proposal; Reach evidence/window unverified |
| Views in recent 48 hours | 63 | Not established as the retention graph denominator |
| Browse / Suggested / Notifications | 46 / 16 / 1 views | Applies to that 48-hour window only |

Observations reported: substantial early attrition, with smaller later steps.
Exact percentages/timestamps require the underlying analytics. Browse/Suggested
traffic does not establish that every viewer is new or uninterested in education.
The claim that retention reaches zero at 4:25 is unverified; do not reuse it as fact.

Hypotheses to test, not established causes:
- Formation mechanics may delay the title's promise about India's transformation.
- Too many new tectonic terms together may increase comprehension effort.
- Uniform narration or resolved subtopics may weaken momentum.
Neither a retention graph nor a scene match establishes why an individual left.

Decision: keep the published Himalayas video as the baseline and apply these ideas
to the next three videos. A revised upload is not the current plan. Description
chapter errors were reported by another assistant and still need direct verification.

## 2026-12-01 — THREE-VIDEO-LEARNING-PLAN
For Video 1, prioritize promise alignment, an early discovery and manageable concepts.
For Videos 2 and 3, retain what works and choose the next largest evidenced problem.
Record the playbook version/hash, topic, runtime, packaging, publish date, main change,
traffic mix and promotion alongside each video. Avoid changing many features merely
to make a test look systematic; baseline clarity and accuracy apply to every film.

Compare the first seven days after each publication, with the exact observation date
and data lag. Save impressions, CTR, views, retention sample if available, 30/60/120s
retention, AVD in seconds and APV in percent. Use N/A rather than invented values.
Also compare equivalent narrative milestones when runtimes differ.

Different topics, audiences and distribution make this observational learning,
not a controlled A/B test. Seven days is a common window, not guaranteed statistical
sufficiency. With small samples, extend observation and keep conclusions provisional.
No numerical retention targets in the earlier chat are established benchmarks.
Promote an observation to a working rule only after repeated support; causal claims
still need a suitable comparison. Record contrary evidence and confounding factors.

## Entry template for each new film
- Entry ID / observation date / video URL / publish date:
- Context version + source hash / approved brief location:
- Topic / title / thumbnail / runtime / main production change:
- Analytics window / impressions / CTR / views / retention denominator:
- Browse / Suggested / Search / subscriber mix / paid promotion:
- 30s / 60s / 120s retention / AVD seconds / APV percent:
- Verified observations and evidence references:
- Hypotheses, alternatives and confounders:
- Decision / one priority for the next video / pending checks:

---

<!-- Source: docs/adichimp/PRODUCTION_BRIEF.schema.json -->

## Editorial production brief schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "AdiChimp editorial production brief v1",
  "description": "Planning sidecar only, never a Studio import manifest. Native timing, assets and renderer data follow the existing Studio/semantic contracts after recording.",
  "type": "object",
  "additionalProperties": false,
  "required": ["schemaVersion", "videoId", "context", "status", "title", "centralQuestion", "audienceStakes", "thumbnailConcept", "aspectRatio", "plannedDurationSeconds", "sources", "beats", "retentionAudit", "unresolvedQuestions", "handoff"],
  "properties": {
    "schemaVersion": {"const": "adichimp-production-brief-v1"},
    "videoId": {"type": "string", "pattern": "^[a-z0-9][a-z0-9-]{0,79}$"},
    "context": {"type": "object", "additionalProperties": false, "required": ["version", "sourceHash"], "properties": {"version": {"const": "v1.1"}, "sourceHash": {"type": "string", "pattern": "^[a-f0-9]{64}$"}}},
    "status": {"enum": ["draft", "approved-script", "in-production", "published"]},
    "title": {"type": "string", "minLength": 1, "maxLength": 200},
    "centralQuestion": {"type": "string", "minLength": 1, "maxLength": 1000},
    "audienceStakes": {"type": "string", "minLength": 1, "maxLength": 1000},
    "thumbnailConcept": {"type": "string", "minLength": 1, "maxLength": 1000},
    "aspectRatio": {"enum": ["16:9", "9:16"]},
    "plannedDurationSeconds": {"type": "number", "exclusiveMinimum": 0, "maximum": 600},
    "sources": {"type": "array", "maxItems": 100, "items": {"$ref": "#/$defs/source"}},
    "beats": {"type": "array", "maxItems": 100, "items": {"$ref": "#/$defs/beat"}, "minItems": 1},
    "retentionAudit": {"type": "object", "additionalProperties": false, "required": ["status", "findings"], "properties": {"status": {"enum": ["not-reviewed", "revise", "reviewed"]}, "findings": {"type": "array", "maxItems": 20, "items": {"type": "string", "minLength": 1, "maxLength": 1000}}}},
    "unresolvedQuestions": {"type": "array", "maxItems": 30, "items": {"type": "string", "minLength": 1, "maxLength": 1000}},
    "handoff": {"type": "object", "additionalProperties": false, "required": ["nativeContract", "timingStatus", "audioReference", "measuredTimingReference", "nativeManifestReference"], "properties": {"nativeContract": {"const": "invincible-video-studio-v2"}, "timingStatus": {"enum": ["not-recorded", "awaiting-measurement", "measured"]}, "audioReference": {"type": ["string", "null"], "minLength": 1, "maxLength": 1000}, "measuredTimingReference": {"type": ["string", "null"], "minLength": 1, "maxLength": 1000}, "nativeManifestReference": {"type": ["string", "null"], "minLength": 1, "maxLength": 1000}}}
  },
  "$defs": {
    "source": {
      "type": "object",
      "additionalProperties": false,
      "required": ["id", "url", "title", "supports", "uncertainty"],
      "properties": {
        "id": {"type": "string", "minLength": 1, "maxLength": 80},
        "url": {"type": "string", "format": "uri", "pattern": "^https?://"},
        "title": {"type": "string", "minLength": 1, "maxLength": 300},
        "supports": {"type": "string", "minLength": 1, "maxLength": 2000},
        "uncertainty": {"type": "string", "maxLength": 1000}
      }
    },
    "beat": {
      "type": "object",
      "additionalProperties": false,
      "required": ["id", "role", "question", "narration", "payoff", "nextConnection", "plannedSeconds", "claimSourceIds", "visual", "audio"],
      "properties": {
        "id": {"type": "string", "pattern": "^beat-[a-z0-9-]+$"},
        "role": {"enum": ["hook", "investigation", "discovery", "consequence", "conclusion"]},
        "question": {"type": "string", "minLength": 1, "maxLength": 1000},
        "narration": {"type": "string", "minLength": 1, "maxLength": 6000},
        "payoff": {"type": "string", "minLength": 1, "maxLength": 1000},
        "nextConnection": {"type": "string", "maxLength": 1000},
        "plannedSeconds": {"type": "number", "exclusiveMinimum": 0, "maximum": 600},
        "claimSourceIds": {"type": "array", "maxItems": 30, "items": {"type": "string", "minLength": 1, "maxLength": 80}},
        "visual": {"type": "object", "additionalProperties": false, "required": ["focus", "mode", "progressiveCues"], "properties": {"focus": {"type": "string", "minLength": 1, "maxLength": 1000}, "mode": {"enum": ["map", "diagram", "image", "video", "3d", "comparison", "hold"]}, "progressiveCues": {"type": "array", "maxItems": 20, "items": {"$ref": "#/$defs/cue"}}}},
        "audio": {"type": "object", "additionalProperties": false, "required": ["tone", "emphasisWords", "pauseAfterPhrases", "musicIntent", "effectIntents"], "properties": {"tone": {"type": "string", "minLength": 1, "maxLength": 300}, "emphasisWords": {"type": "array", "maxItems": 12, "items": {"type": "string", "minLength": 1, "maxLength": 100}}, "pauseAfterPhrases": {"type": "array", "maxItems": 12, "items": {"type": "string", "minLength": 1, "maxLength": 300}}, "musicIntent": {"type": "string", "maxLength": 500}, "effectIntents": {"type": "array", "maxItems": 12, "items": {"type": "string", "minLength": 1, "maxLength": 300}}}}
      }
    },
    "cue": {
      "type": "object",
      "additionalProperties": false,
      "required": ["spokenAnchor", "action"],
      "properties": {
        "spokenAnchor": {"type": "string", "minLength": 1, "maxLength": 300},
        "action": {"type": "string", "minLength": 1, "maxLength": 1000}
      }
    }
  },
  "allOf": [{"if": {"properties": {"handoff": {"properties": {"timingStatus": {"const": "measured"}}}}}, "then": {"properties": {"handoff": {"properties": {"audioReference": {"type": "string", "minLength": 1, "maxLength": 1000}, "measuredTimingReference": {"type": "string", "minLength": 1, "maxLength": 1000}}}}}}]
}
```
