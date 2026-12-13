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
