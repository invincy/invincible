# Life Reserve — Jeevan Utsav 771

## Combined income and family protection — December 6, 2026

The former final two pages are now one closing page in both presentations.
Income & Choice uses six Flexi / five Regular pages; the shared Goals Journey
uses five pages. The existing closing scene IDs (5 / 6) remain; the separate
protection page is removed from the interactive routes and native recording list.

The blue figure is **Income already received** through the selected policy-year
end: Regular Income counts actual eligible anniversary payments, while Flexi
counts only actual capped withdrawals. It never includes deferred credits or
unwithdrawn interest. The red panel is a separate **family payout if death occurs
at that same age**, broken into Sum Assured on Death, accrued GA, any applicable
105% minimum adjustment and the remaining post-withdrawal Flexi Reserve. Past
income is neither added to nor deducted from the claim. No combined headline
misrepresents lifetime payments as death-claim proceeds. Before income starts,
received income and reserve are both zero. Eligibility, premium and ledger rules
are unchanged. The year selector recomputes both amounts together.

The page retains a compact conditional lifetime annual-benefit line, quote/share
controls, detailed conditions and indicative-premium marking. Goals Journey's
share image now includes the selected year, paid income and separate family payout.
The title/cards and red shield replace the duplicate cylinder/summary ending.
The view holds both figures when narration ends. Portrait and short-landscape
layouts reflow with text at least 12px; local Hindi/Gujarati fonts are reused.

Six new Aoede source recordings (Hindi/Gujarati × income/Regular/Flexi) produce
four mode-specific closing tracks. Original final speed is 1.2×, playback is 1.
`audio/family-value-v2-scripts.json` and `audio/family-value-v2-recordings.json`
retain text, job IDs and identities. `scripts/build-family-value-audio.py` rebuilds
the joined tracks without synthesis or retiming. The visual handoff uses the
measured PCM join between received-income and protection speech, not an estimated
word schedule. The Gujarati Regular encode rounds its gapless tail by three samples;
the build checks nonnegative padding of at most 10 samples and records it. Old
recordings remain available but no longer play over the revised ending.

Validation: 35 affected unit tests passed, including the selected 31-year/PPT-16
example, separate lifetime/claim amounts, zero and capped withdrawals and all new
source/combined audio identities. All 32 Hindi/Gujarati × option × presentation ×
viewport cases passed, including exact amounts, red protection, year selection,
local fonts, Back/replay and share download. Real-audio transitions to the merged
ending pass in both presentations; the ending remains on screen. Profile editing
recalculates paid income, reserve, protection and indicative status. Existing
Income & Choice, shared Goals Journey, lifetime and reserve-purpose browser suites
passed. Site-reference and whitespace checks passed. Physical phones, Safari/iOS,
subjective pronunciation review and a newly encoded full MP4 remain unverified.
Release/live evidence is recorded on the release PR.

## Family Protection — December 6, 2026

Both presentations now insert a dedicated Family Protection page before their
existing closing summary. Income & Choice has seven Flexi pages / six Regular
pages; Goals Journey has seven authoring pages / six shared pages. Existing scene
IDs and closing audio stay intact. The original native video recording list also
includes the new scene with the same absolute-time motion.

`protection-model.mjs` applies LIC 512N363V02 Part C 1.A, 1.B and 2 to an assumed
in-force adult policy at the selected policy-year end. Sum Assured on Death is
max(BSA, 7 × annualized base premium). Guaranteed Additions accrue at ₹40 per
₹1,000 BSA through min(illustrated year, PPT). The 105% premium floor is applied
to the death benefit before adding any remaining Flexi Reserve. The reserve is
read from that year's canonical ledger after its actual capped withdrawal; no
premiums, paid income or withdrawn reserve are added again. Before income starts,
the reserve is zero. Regular Income has no Flexi addition and previously received
income is not deducted. Riders, loans, lapse/paid-up and servicing adjustments
remain excluded. Indicative premium status is visible next to the figures.

The page defaults to the scenario endpoint (or last illustrated goal in Goals
Journey) and allows changing the year without unlocking the prospect profile.
Changing it pauses narration and recalculates the whole breakdown. The base cover
stays distinct from the increasing total family payout. This does not change any
existing income, withdrawal, summary or eligibility calculation.

Six approved plain-text Gemini Aoede source recordings cover base protection,
Regular and Flexi in Hindi and Gujarati. Final speed 1.2× is applied once by the
existing Creator Studio connection; public playback remains 1. The four combined
tracks use decoded PCM joins with a 0.35-second reading gap and 0.5-second ending
hold. `scripts/build-family-protection-audio.py` verifies originals and rebuilds
these files without synthesis or retiming. Retained job IDs, hashes, sizes and
measured durations are in `audio/family-protection-recordings.json` and
`audio/family-protection.mjs`; there are no signed URLs or account credentials.
The visual reserve addition starts at the measured join. This is semantic-segment
synchronization, not a claim of word-level alignment. Subjective pronunciation
review remains with the owner.

The page loads a local OFL Noto Sans Gujarati font (Google Fonts source:
https://github.com/google/fonts/tree/main/ofl/notosansgujarati), with its license,
and reuses the existing Noto Devanagari font. This does not rely on installed
Gujarati fonts. The landscape reflow is scoped to the new page.

Verification: 31 affected unit tests pass, including source-backed and indicative
premiums, short-PPT 7× cover, early-year and PPT-complete GA, the 105% floor,
zero/capped withdrawals, actual Flexi balance and all ten audio byte identities.
All four combined tracks fully decode with exact retained PCM sample counts.
The Family Protection browser suite covers both presentations, both languages,
both options and four screen sizes (32 combinations), year changes, profile edits,
local font loading, Back/Next and actual-audio automatic handoff. Existing Income
& Choice, shared Goals Journey, lifetime-finale and reserve-purpose browser suites
also pass. Site-reference and whitespace checks pass. Production mobile devices,
Safari/iOS, subjective listening and a new full MP4 export are not established by
these browser checks. Live release evidence is recorded on the release PR.

## Income & Choice — December 5, 2026

The LIC Plans card now opens `lic/jeevan-utsav/presentations.html` with two choices:
**Goals Journey** (the original `index.html`) and **Income & Choice**
(`income-choice.html`). Language carries through the chooser. Existing original
presentation URLs, scripts, MP3s, financial engine and sharing behavior are unchanged.

The new six-scene presentation reuses the existing opening imagery/recording and
the canonical eligibility, premium lookup and anniversary Flexi ledger. Its flow
is opening → premium/wait/exact first-benefit year → 10% of BSA → two policy
options → reserve usage examples → personal summary and quote request. No default
Travel/Family/Business events or age-based goal assumptions are introduced.

Regular Income, a one-time Flexi withdrawal and annual Flexi withdrawals are
**illustration strategies**, not three policy options. The default annual example
retains the first three annual benefit credits, then requests the annual benefit
amount each year while interest remains in the reserve. The authoring dialog can
change entry age/PPT/BSA, accumulation years, annual draw and one-time draw. Its
shortcuts select the annual benefit alone or the benefit plus interest on the
built reserve. Every Flexi request passes through the existing 75% cap; capped
requests are identified. No automatic policy servicing or withdrawal is performed.

`choice-model.mjs` validates and round-trips the complete new presentation profile.
Shared links stay on `income-choice.html`, hide authoring settings and retain the
three clean usage presets. The quote request and share link reflect the currently
selected scenario. Summary totals and remaining reserve refer to the stated
policy-year endpoint, which is ten anniversary withdrawals after the selected
build period. Regular comparisons use that same endpoint. Figures exclude death
benefit and surrender value. No customer details are stored or sent to Firebase.

The screens use one headline and key figures; detailed conditions are available
from the asterisk on the last page. Exact benefit commencement and 10% BSA remain
in the main journey, and the withdrawal screen keeps a compact illustration marker; the
75%/once-per-policy-year detail is available in the closing disclosure. Notes distinguish premium from BSA, deferred benefits from premiums,
guaranteed additions from the reserve, option deadlines, written requests,
anniversary versus completed-month calculation and conditional tax treatment.

The initial twelve Gemini Aoede recordings cover Hindi and Gujarati at final speed 1.2x,
applied once. The current options/Flexi replacements and measured cues are described
in the Narration-led Flexi demonstration section below. `audio/income-choice-scripts.json` holds the final plain-text scripts;
`audio/income-choice-recordings.json` holds durable job IDs, checksums, sizes and
measured durations, without signed URLs. Existing opening and Regular experience
audio are reused. The backend permits only one active recording per account;
terminal active-limit failures were retried sequentially, without regenerating
completed clips. All twelve downloaded originals matched their SHA-256 checksums,
decoded fully and matched their measured final durations. No additional speed
filter or alternative voice provider was used.

Animation uses the actual audio clock. The current options/Flexi demonstration
and closing recap follow measured semantic-segment joins; opening photo cues keep
their existing measured timings. This is not a new word-level alignment. Human listening/pronunciation review remains for the owner. The old
video-export path remains attached to the old presentation; this new interactive
presentation does not claim a new MP4 export feature.

Validation: 13 focused model/eligibility/premium/growth tests passed; eight new
Hindi/Gujarati walkthroughs passed at 320x568, 390x844, 1366x768 and 844x390,
including containment, presets, exact model balances, matching-language MP3
requests, preserved original chooser target, authoring/caps and quote links.
All six original shared-presentation walkthroughs passed. The LIC hub/Plans matrix
passed all eight existing viewports. React build and site references passed;
Functions (46 tests) and media Functions (5 tests) passed. The broad root unit
suite reported 358 passes and two unchanged opening-test failures already recorded
below. The broad browser suite passed through Finance, then stopped because its
Focus Orb fixture requests a historical commit absent from this shallow checkout.
No unrelated application code, Firebase rules or production data were changed.

Native presentation: `lic/jeevan-utsav/`, launched from LIC → Plans → Life Reserve. It is a local, session-only educational planner; no customer data is saved or sent to Firebase. The seven full-viewport scenes follow the approved aspiration → plan → activation → income option → multi-goal simulator → summary progression. The reserve is original SVG artwork, not a bank account or a depiction of a surrender value.

## Canonical rules and model

Official sources: [LIC Plan 771 product page (UIN 512N363V02)](https://licindia.in/en/web/guest/lic-s-jeevan-utsav2), including the sales brochure effective 22 September 2025 and the policy document. Use the exact issued policy and official LIC Benefit Illustration for customer-specific quotations.

- `eligibility.ts`: full PPT age table (minimum completed age, maximum age nearer birthday); adulthood UI accepts age nearer birthday 18–65. Exact policy-year commencement (11 for PPT 5–8, PPT+3 for PPT 9–16). Displayed future ages are approximate because no DOB or commencement date is collected. Basic Sum Assured minimum ₹5 lakh; ₹25,000 increments through ₹24 lakh, ₹1 lakh increments thereafter. Planner UI cap ₹10 crore is a technical limit, not a product limit; actual maximum depends on underwriting.
- Annual eligible benefit = 10% BSA for the assumed in-force, fully paid policy and survival. Guaranteed Additions = ₹40 per ₹1,000 BSA per premium-paying year, contributing to death benefit, not the Flexi ledger. Option-change deadline is six months before the **beginning** of the first income policy year. No maturity benefit.
- `flexiLedger.ts`: sequential, annual-anniversary-only scenario model. Each eligible year adds annual benefit after interest on the prior unwithdrawn balance, with annual compounding at 5.5%; withdrawal is capped at 75% of available benefits including interest, rounded down to paise, and a second positive draw in that policy year is blocked. Requests remain visible when capped. Moving a goal recomputes all later years. The UI allows one milestone per selected goal category; same-year milestones can be moved to different years, but cannot create a second withdrawal.
- The real policy uses completed-month calculation for interest and written requests; this planner is *not* a servicing calculator, is not a binding quote, and excludes loans, lapse, paid-up, tax and other servicing adjustments. Premiums are not estimated without verified rate tables. Use official LIC BI for premium and exact personalized benefits.
- Source TS compiles to checked-in browser ES modules using `node lic/jeevan-utsav/build-engine.mjs` (the repository's esbuild dependency).

## Verification

Run `node --test tests/lic-jeevan-utsav.mjs` and `node tests/lic-jeevan-utsav-browser.cjs`. Browser test uses Playwright's Chromium headless shell by default (or CHROMIUM_PATH). It exercises five goals, invalid BSA, age-65 term filtering, cap, duplicate-year block, shared PNG download, Regular versus Flexi and no-goal paths, and scene containment at 320×568, 390×844, 430×932 and 1366×768. The existing LIC hub browser checks cover the new plan link and the unchanged other cards. No actual policy servicing transaction is performed.

## Cinematic and narration revision (Dec 2)

The opening uses an original male protagonist portrait with a camera drift and staged aspiration reveal. Premium rings build progressively; the phase rail, Regular/Flexi credit flow, live multi-goal withdrawal ring motion and summary transitions are animated. Voice transport plays one clip per scene; it pauses or switches on navigation and follows the actual audio clock for phase emphasis. The user can review interactive content without being forced to wait for audio.

Creator Studio's existing Google TTS screen supports an explicit Life Reserve authoring job at `creator/tts.html?lifeReserve=1`. It uses the selected Google voice and seven plain-text scripts in `audio/narration.json` and exports a complete narration pack. The pack is also cached locally on the browser for preview and can be manually loaded from the Life Reserve music-note control. No other TTS provider is used by the published feature. Public playback requires the seven final scene MP3s installed in `audio/scene-1.mp3` through `audio/scene-7.mp3`; a device-local pack is not public deployment. The actual Studio generation requires a signed-in account and remains unverified in this session. Browser testing exercised clip playback and pause using a pre-existing MP3 as a test fixture only, never as the production script. The financial rules are unchanged.

### Opening V2 — visual release

Scene 1 now uses the original hero portrait and four matching life-event photos, arranged in four diagonal cuts with soft transparent left edges and English labels. Four coloured icon-and-English-label markers remain at the bottom; the reserve replaces the image cuts on the upper-right side of the portrait during the final line. Gujarati and Hindi are the only language selector labels. `audio/opening-scripts.json` holds the owner-approved short scripts; expected Aoede final-speed MP3 files are `audio/opening-gu.mp3` and `audio/opening-hi.mp3`. Until these have been produced, checked in and registered in `openingAudio` in `opening.mjs`, the opening plays a silent 8.5-second sequence and does not advance automatically. Subsequent Hindi scenes retain their existing audio and Gujarati scenes never silently substitute Hindi. The owner approved publishing the visual revision before the new recording is available; the interface marks unavailable voice tracks as pending, does not request missing files, and preserves existing Hindi tracks for later scenes. No eligibility or ledger changes.


### Visual journey V2 — Dec 2
The active route is six screens: opening, configuration, premium-to-income,
income choice, option-specific experience, whole-life close. No goal-selection
screen is required; the Flexi experience illustrates Travel, Family and Business
without treating them as customer-selected goals. Existing age/PPT/BSA and
anniversary ledger calculations are unchanged. Both income options now use the
same six-screen progress sequence. The closing screen emphasizes lifetime eligible
income and family protection; the policy details disclosure and shared summary
retain the no-maturity-benefit and other material conditions.
Only the four post-configuration screens are redesigned. The old recordings
must not play over the revised visuals. New Hindi/Gujarati plain-text scripts
are in `audio/revised-scripts.json` (five recordings per language, including
two alternate experience tracks). Generate them in Creator Studio using Aoede
at final 1.2×, then verify each final MP3 and register its exact path in
`revised-audio.mjs`. Motion currently uses independent visual animation;
measured voice cue synchronization remains pending until the new clips exist.


### V2 narration release
Ten final-speed Gemini Aoede MP3s now cover both languages and both income options. They were generated from the committed revised scripts using Creator Studio, with final speed 1.2× applied once; all ten decoded successfully. The visual journey uses word-timestamp-based cue emphasis tied to the actual audio clock; interaction suspends automatic emphasis. The original eligibility and anniversary ledger were unchanged. Live playback was verified for all four language/mode combinations before cue integration.

### Shared prospect polish — December 3, 2026

Shared presentations allow Regular/Flexi comparison while keeping the supplied
age/PPT/BSA fixed. The selected option drives the experience, closing summary,
and quote request. Slide 2 shows cumulative eligible annual benefit credits
through approximate age 75, conditional on survival and all premiums paid. This
excludes Flexi interest and does not represent total withdrawals or a return rate.
For age 30/PPT 10/BSA ₹5 lakh, 33 benefits total ₹16.5 lakh.

The shared closing offers a WhatsApp quote-request message containing the profile
and selected-option link. The prospect chooses their agent in WhatsApp and sends
it themselves. No receiving agent number is configured in this presentation.
The premium lookup still contains 13 sourced age/term entries, with BSA rebates;
it is not a complete age-by-term premium table. Unsupported profiles require an
official quote. No premium rates were added in this revision.

Verification uses `node tests/lic-jeevan-utsav-shared-browser.cjs` and the existing
financial rules tests. The older opening tests have stale script/photo expectations
that already differ from the unchanged current opening.
The shared regression passed at 320×568, 390×844 and 1366×768 in Hindi and
Gujarati, covering cumulative benefits, both comparison paths, quote message
parameters and scene containment. Financial rules (4 tests), site references and
diff whitespace checks passed. Older opening tests still fail against pre-existing
script/photo expectations; their files and the opening were not modified.

### Candidate base premium matrix — December 3, 2026

Inspected the public LICPlanCalc Jeevan Utsav calculator and followed its widget
module to `/_astro/engine-jeevan-utsav-771.CQo5xPmF.js`. Its numeric base-rate object
contains 711 age/PPT entries over ages 0–65. These exactly cover the existing
eligibility engine, including 555 combinations in the adult presentation's range.
Only that data object was extracted. Website benefit formulas, copy and rider
logic were not imported. The source URL, retrieval date and SHA-256 of the engine
are recorded in `lic/jeevan-utsav/premium-rates.candidate.mjs`.

All 13 existing brochure/worked-example rates match the extracted matrix. All
711 rates are positive, in ₹0.05 increments and nondecreasing by age for a fixed
PPT. These checks establish coverage and consistency, not independent LIC tariff
verification. Existing sourced rates take priority. Additional rates are marked
indicative in the presentation, share preview and exported summary. The existing
PPT-specific BSA rebates are applied once, with annual base premium rounding and
all original benefit, eligibility, language and narration behavior retained.
No interpolation, online discount, rider premium or modal premium was added.

Regression includes all matrix eligibility pairs, source samples, rebate slabs,
and a formerly unsupported age-31 profile in the shared Hindi/Gujarati phone and
desktop walkthroughs. Confirm a current LIC quote before treating candidate
premiums as a binding quotation.
Release validation passed 16 focused financial/sharing unit tests, the six
Hindi/Gujarati shared walkthrough cases (320×568, 390×844, 1366×768), and the
site-reference/whitespace checks. Age 31/PPT 10 now displays ₹56,475 as indicative;
all original 13 source-backed amounts are unchanged.


### Presentation pacing and goal continuity - December 3, 2026

The premium journey introduces the selected age and allows at least 12 seconds
before automatic progression. It reuses the current Hindi/Gujarati recording and
adds the remaining time as a reading hold. Manual navigation, playback controls,
editing and disclosures cancel pending progression. Plain scene taps keep the
walkthrough running. Income option selection carries into the next chapter.

Regular and Flexi use the same three annual benefit cycles for comparison.
Regular shows the cumulative amount received alongside three annual payouts.
Flexi shows the accumulated amount after those three credits. The three-goal
sequence builds annual benefits, pauses on the balance before withdrawal, shows
the draw and holds the remainder. The next goal starts with that remainder and
the cylinder keeps a consistent capacity. The existing age/goal tabs and a thin
policy-year rail provide continuous orientation.

Regression covers casual taps during the premium reading hold, cancellation on
manual Next, comparison amounts, phase-specific figure reveals, carryover across
goals and constant cylinder scale through the native composition entry point.
Hindi/Gujarati scene containment is checked on two phone sizes and desktop.

Validation passed 16 focused financial/sharing tests and all six Hindi/Gujarati
phone/desktop walkthrough cases. The playback regression uses the real premium
MP3, including its ended event and delayed automatic navigation. Native
composition seeks verify staged results, balance carryover and stable capacity.

### Flexi narration alignment correction — December 3, 2026

The prior chapter fractions filled the jar after the narration had already named
the withdrawal. Flexi now uses a shared, language-specific MP3 clock in
`flexi-timing.mjs`. Each goal has a growth interval, withdrawal interval and
remainder hold. One withdrawal progress value controls the goal's received amount,
the transfer motion and the jar reduction. The next growth starts from that
actual remainder. The age/year rail advances during accumulation; Hindi/Gujarati
captions show the number of years until the next goal.

The v5 Hindi/Gujarati MP3s reuse the existing final-speed Gemini Aoede speech.
FFmpeg inserted a 3-second growth lead-in and a 1-second hold inside the first
sentence break, then removed four seconds of trailing silence. No speech was
removed and no speed filter was applied. Decoded durations remain 26.9555 and
27.47175 seconds. Silence detection confirms Family begins near 12.60/12.32s
and Business near 19.46/19.39s respectively. New spoken wording about waiting
several years is not recorded: that transition is currently an on-screen caption
and animated policy-year progression. No new TTS was claimed.

Regression seeks exercise both languages at growth start/end, transfer midpoint
and completion for all three goals, asserting simultaneous money receipt/jar
reduction, carryover, and constant cylinder scale. A six-pixel premium-screen
spacing buffer accommodates Linux font metrics without scrolling.

### Annual growth holds and sound design — December 4, 2026

The Flexi cylinder now moves through each policy year's actual ledger result and
holds its anniversary balance for the last 38% of that year's animation slot.
The year span stays visible during refill: three initial annual credits, then
four years between Travel, Family and Business. Age/year advances with those
credits. A light surface ripple and a cyan rail indicate growth; the balance
briefly turns gold when its annual value settles. The withdrawal transfer travels
into the goal image while the received amount and jar reduction share one clock.
No calculation, eligibility or withdrawal rule changed.

`flexi-growth.mjs` owns the annual animation fraction. The reproducible
`scripts/build-life-reserve-sfx.py` reads that fraction and the canonical cue
schedule to synthesize quiet rising tones, annual credit ticks and withdrawal
sweeps/arrival tones. It mixes them into the existing v5 final-speed Aoede MP3s,
producing v6 Hindi/Gujarati MP3 assets. No external audio provider, new speech,
speed change or extra spoken waiting line is needed. Both presentation playback
and native video preparation use the mixed MP3, so effects pause, stop, seek and
change scenes with narration. Edited goal intervals use the clean v5 track when
they do not match the mix's annual cadence, preventing misleading credit ticks.

Validation: all six Hindi/Gujarati 320x568, 390x844 and 1366x768 walkthroughs
passed, including actual mixed-MP3 metadata, normal playback rate, eleven exact
annual ledger holds, simultaneous goal receipt/jar reduction, carryover and
constant cylinder capacity. The 16 existing financial/sharing checks and two
new growth/cadence checks passed. Decoded MP3 sample counts match v5 exactly:
646932 Hindi / 659322 Gujarati at 24 kHz. Peak levels are -4.2 / -7.2 dBFS,
with no clipping. Speech-sample correlation was checked separately from the
intentionally added sound in silent intervals. Native Chrome manual playback
was unavailable because the computer-use connection failed; do not describe
this as a fresh human listening/pronunciation review.

### Narration-led progression correction — December 4, 2026

Owner review found the flow felt stalled after narration. The premium scene's
12-second minimum display time was adding roughly 4–5 seconds of silence after
its actual 7–8 second recording. Automatic progression now uses a 200ms transition
for every narrated scene. Pause/manual exploration remain available for reading.
The actual-recording regression checks progression within 1.8 seconds of seeking
to the final 80ms, incidental taps preserving progression, and manual navigation
cancelling the old recording's completion callback. All six Hindi/Gujarati phone
and desktop cases passed. Calculation and audio speed are unchanged.

The default Flexi demonstration still has several deliberate growth intervals
with effects but no speech. These need stronger narration, rather than another
layer of sound or another arbitrary hold. `audio/flow-revision.pending.json`
contains reviewed plain-text Hindi/Gujarati premium transitions and a fuller
Travel → four years of growth → Family → four years of growth → Business story.
These are NOT active recordings. Generate with Gemini Aoede in the existing
Creator Studio workflow at final 1.2x, measure the new phrase cues, then rebuild
the motion/sound mix. Current browser-control tools were unavailable and the
connected Creator tool list contained no voiceover generation tool. No new
speech was generated or claimed; existing recordings remain active.


### Plugin voiceover generation verified - December 4, 2026

The live authenticated Invincible Creator Connection now exposes
`generate_creator_voiceover`, `get_creator_voiceover` and `list_creator_voices`.
Four real final-speed Aoede MP3s have been generated through that connection:
`audio/v7-hi-3.mp3`, `audio/v7-gu-3.mp3`,
`audio/v7-hi-experience-flexi.mp3`, `audio/v7-gu-experience-flexi.mp3`.
The same scripts are retained in `flow-revision.pending.json`. Durable job IDs,
settings, checksums, durations and playback-rate metadata are recorded in
`audio/flow-recordings-v7.json`, without expiring signed URLs.

Concurrent jobs hit a quota/active-job limit. Once the first job completed, one
bounded sequential retry of each failed recording succeeded. All four original
MP3 checksums and decoded sample durations match the service response; playback
must stay at rate 1 because final 1.2x has already been applied. No browser, new
login or external TTS provider was used. Human listening/pronunciation review
and cue alignment remain pending. Active `revisedAudio` paths are unchanged:
these recordings must not inherit the old narration's animation clock.


### Narrated presentation integration - December 4, 2026

Premium scenes now play the newly generated v7 Hindi/Gujarati recordings.
The default Flexi journey uses v8 sound mixes built from the original v7 MP3s.
The narration explains annual accumulation, Travel, the next four years,
Family, another four years, Business, and the withdrawal guardrail. No silent
padding or second speed change was added. Both web playback and native video
preparation read the same active audio map.

Timing is measured from the actual recordings using multilingual MMS_FA CTC
forced alignment against the supplied approved text, with uroman normalization.
This analysis helper was run outside the production application; no Whisper,
new ASR transcript or additional speech generation was used. The measured words,
sentence spans, confidence scores, original MP3 hashes and method/version details
are retained in `audio/flow-alignment-v7.json`. The browser needs no model or
alignment dependencies. `flexi-timing.mjs` is the common clock for animation and
the reproducible sound mix. Travel/Family/Business begin at 6.3626/13.8456/18.3674s
in Hindi and 7.9447/17.5904/22.6934s in Gujarati. Reserve growth finishes before
each goal cue. The transfer, amount received and jar reduction use one progress
value; anniversary holds and remaining balances still use the original ledger.

Custom goal intervals keep the original clean recording and a separate legacy
clock. Editing a goal reloads the appropriate recording before replay. The next
track preloads while the current screen plays; only the main narration element
plays. The 200ms narration-led transition remains, with no 12-second forced hold.
Versioned entry points refresh the web and native-video modules. The Flexi photo
is now a real image layer, fixing its absence in the native painter while keeping
the existing web appearance and mobile layout.

Validation passed 23 financial/sharing/clock checks, all six Hindi/Gujarati
phone/desktop walkthroughs (320x568, 390x844, 1366x768), real MP3 play/seek and
scene-change autoplay, eleven anniversary balances, and edited-goal fallback
and restore. Both native video preparations load six correct audio tracks and
render the actual Family withdrawal frame at 1080x2338; the corrected Hindi
frame was visually inspected. No full MP4 export was requested for this release.
Mixed files preserve the raw recording sample counts, with speech-sample
correlations 0.99878/0.99837 and peaks -4.04/-4.85dBFS. Site references and
whitespace checks passed. Independent listening/pronunciation review remains
unverified: audio input is unsupported and local browser control is not exposed
in this session. Do not describe acoustic alignment as a human listening review.

### Income & Choice colour review — December 5, 2026

The new presentation and chooser use `lic-brand.css`: a white/soft-paper canvas,
blue text and controls, and restrained yellow highlights. Blue `#1D4E9E` and
yellow `#FBC707` match the bundled LIC logo asset; these are asset matches,
not a claim about an official brand manual. Supporting neutrals are ink
`#15366B`, paper `#F7F9FD`, and muted text `#596D8B`.

Design-review alternatives are available through `?theme=navy` and
`?theme=blue`. They share the same content and calculations. The classic theme
is the default. The original Goals Journey presentation is unchanged.
All six scenes were captured at 390×844 in Hindi and Gujarati, plus the
chooser, two usage presets, and two alternative-colour benefit frames.
Eight responsive browser walks and the site-reference check passed after
the colour update. These are review drafts, not a live deployment.

The follow-up polish replaces the approximate-age symbol with Hindi/Gujarati
words, gives the cylinder balance a solid readable backing above moving water
lines, shows the retained-credit years and their accumulated reserve, and splits
the closing BSA/PPT and first-benefit details into two balanced lines. Photo
labels, presets, narration and financial calculations are unchanged. Four model
checks, eight responsive/language walkthroughs, chooser/custom-cap checks and
the site-reference check passed. Revised Hindi/Gujarati reserve and summary
frames were visually reviewed at 390×844; the changes remain on the draft PR.

The LIC Plans card now uses the product name **Jeevan Utsav** with **Plan 771**
beneath it, as requested. This changes only the launch-card label; both
presentation routes, language selection and the other plan cards are preserved.

Hindi Income & Choice now uses Withdrawal, Annual Withdrawal, One-time Withdrawal
and Total Withdrawn in place of the formal Hindi term. Two revised Aoede clips
(annual example and closing) use the same English word with the existing social
delivery and final 1.2× speed. New v2 filenames preserve the old recordings,
and recording metadata tracks the active bytes and durations. Motion continues
to follow each new clip’s measured duration. No financial calculations changed.

### Personal setup and reserve timeline — December 5, 2026

Income & Choice now opens with Age, PPT and Basic Sum Assured before any
narration or default scene starts. The start button validates the profile and
scales default withdrawal examples with BSA. Prepared shared links keep their
locked, direct-to-presentation behavior; custom strategy inputs remain in the
existing settings dialog. No data is persisted.

Premium/wait/income markers, annual benefit previews, regular-income rows,
reserve timeline and summary show the corresponding approximate policy-year-end
age. The reserve cylinder is paired with a right-hand annual trail showing the
same current ledger year, actual animated withdrawal and remaining reserve.
Future amounts are withheld until reached. `choice-motion.mjs` reads canonical
ledger rows and stages credit, interest and withdrawal once per year; no product
calculation moved into animation code. The option-page 5.5% reveal, Flexi fill,
interest callout, highlighted flows and timeline follow the real narration clock.
Reduced-motion users retain the staged values without decorative travel effects.

Gujarati financial labels and the three affected Gujarati recordings now use
English Withdrawal/Withdraw. Hindi and Gujarati benefit narration simply state
10% of Basic Sum Assured; the corrective premium-return sentence was removed
from those recordings and the closing disclosure. Five new Aoede v3 MP3s retain
social delivery and 1.2× final speed applied once. Checksums, byte counts and full
FFmpeg decode checks passed; metadata identifies the active clips. Visual motion
is audio-fraction driven, not a claim of new measured word-level alignment or
human pronunciation review.

Verification covers canonical row boundaries, separate credit/interest/withdrawal
stages, six focused model/motion tests, eight Hindi/Gujarati responsive walks,
real audio advancing the reserve, year-end ages, timeline placement/selection,
5.5% reveal, profile-before-audio launch, BSA scaling, eligibility, cap handling,
shared links, site references and whitespace. Gujarati 390×844 setup, age labels,
interest reveal and withdrawal frames were reviewed visually.

### Connected closing explanation — December 5, 2026

The Flexi closing page now recaps the actual scenario as linked stages: income
retained first, money withdrawn, and the balance still in Flexi at the displayed
endpoint. Each stage carries its policy-year range and corresponding age. For
BSA ₹10 lakh, PPT 10, three retained benefits and ₹1 lakh annual withdrawals,
the displayed path is ₹3,16,802.50 built by PY15 → ₹10 lakh withdrawn in PY16–25
→ ₹5,41,144.44 still in Flexi at the end of PY25. This last figure is the modeled
remaining balance after the stated withdrawals, rather than an unexplained
additional payout. The financial ledger is unchanged.

`summary-motion.mjs` derives stages and amounts from canonical rows. Zero-build
examples omit the build stage; zero-withdrawal examples omit the withdrawal
stage; capped requests use actual payments and suppress an incorrect equal-draw
multiplication. Figures count through real accumulated rows and remain masked
until their narration stage. The final balance is labeled as money still in
Flexi, paired with the same reserve-cylinder motif. The linked cards are also
replay controls that seek to their own explanation.

Six new Aoede recordings (three semantic segments per language) retain social
delivery and final 1.2× speed. `audio/summary-v4-scripts.json` keeps the scripts;
`audio/summary-v4.mjs` retains private job IDs, raw checksums, decoded sample
counts, joined paths/checksums and cue boundaries, without signed download URLs.
The raw recordings are retained. Four joined variants per language cover build /
no-build and withdrawal / no-withdrawal cases. Speech was decoded to mono 48 kHz
signed 16-bit PCM, concatenated without padding, then encoded with libmp3lame at
160 kbps and a Xing header. No tempo filter or second speed conversion was used.
Each joined recording decodes to exactly the sum of its source sample counts.
Cue boundaries are measured segment joins, not guessed scene fractions or a new
word-level transcription/alignment. The regular-income closing is unchanged.

Validation covers the ₹10 lakh example, actual capped payments, all four story
variants, contiguous Hindi/Gujarati cue boundaries, stage-specific figure
revelation, replay seeking, and existing responsive/profile/shared-link checks.
All raw MP3 byte counts/checksums and every joined full-decode/sample-count check
passed. Human listening/pronunciation review is not claimed. Hindi and Gujarati
build/withdraw/balance phone frames were reviewed visually.

Immediate closing-card replay now waits for MP3 metadata before seeking, so a
quick tap cannot restart the build segment while the requested balance segment
is loading. The newest replay request wins; navigation cancels pending seeks.
Responsive browser checks include delayed audio metadata in both languages.

### Simple pitch and complete-payment tally — December 5, 2026

Withdrawals on the closing page now advance one actual payment at a time. For
the ₹1 lakh annual example, the receipt shows +₹1 lakh while Total Withdrawn
steps through ₹1 lakh, ₹2 lakh, ₹3 lakh … ₹10 lakh. The active receipt includes
its policy year, age and payment count; after that stage, the full period and
10 × ₹1 lakh caption remain. A short whole-value entrance marks each receipt,
with decorative movement disabled for reduced motion. Capped/custom examples
use actual ledger payments, never a rounded or assumed ₹1 lakh increment.

The six affected Hindi/Gujarati annual, on-demand and premium-introduction
recordings now keep the spoken pitch positive: the over-withdrawal warning,
spoken policy-limit/request clauses and generic policy-condition qualifier
were removed. The reserve scene uses a compact illustration marker, with an
actual-withdrawal marker for capped custom examples. The configured request
label also displays the actual applicable payment in those examples. Conditions
remain in the closing disclosure, and the canonical 75%/once-per-policy-year
calculation is unchanged. No unlimited access claim was added.

The existing scripts/recording manifests point to six new choice-v5 MP3s,
Aoede social delivery and final 1.2× speed applied once. Byte counts, SHA-256
and complete FFmpeg decode checks passed. Eleven financial/motion/timing checks
and all eight Hindi/Gujarati responsive walkthroughs passed, including complete
payment increments, per-receipt labels, replay loading, custom/capped amounts
and retained profile/shared-link behavior. Site references and whitespace passed.
First/second/third ₹1 lakh receipt frames were visually reviewed. No new word
alignment or human pronunciation review is claimed.

### Whole-year deposits and consistent opening — December 5, 2026

Income & Choice now displays complete ledger events in its main reserve drum:
the full 10% BSA annual credit, the full applicable interest, and the full actual
withdrawal. Money labels never count through intermediate rupees. Only the
water surface moves briefly between the resulting balances; reduced motion
removes that movement. Closing accumulation also uses whole credits and
interest, preserving the already-stepped actual withdrawal receipt totals.

The Regular/Flexi scene previews two retained benefits from the canonical
ledger, independently of the selected custom withdrawal strategy. For ₹10 lakh
BSA it shows +₹1 lakh at year 13, then +₹1,05,500 (Income + Interest) at year 14.
Fill levels use the actual cumulative balances. The opening scene, including
header, progress, controls and photograph fades, is now one deep navy canvas.
Subsequent scenes and the initial customer-detail form keep the Classic LIC
palette. The original Goals Journey styling and financial calculations remain
unchanged.

Validation: 13 focused financial/motion/timing checks and eight responsive
Hindi/Gujarati walkthroughs passed (320×568 through desktop and landscape),
including exact deposit captions, dark-to-light navigation, playback, summary
replays, shared links and actual capped withdrawals. Site-reference and
whitespace checks passed. Opening and Flexi deposit frames visually reviewed.

### Narration-led Flexi demonstration — December 5, 2026

The main drum no longer loops through every policy year and ten withdrawals.
It demonstrates at most three retained-benefit anchors, then this year's full
annual credit, applicable interest, one actual withdrawal and a held remaining
balance. For the default three-year build, these are PY13–15 and the PY16
withdrawal. The drum ends at PY16; the separate closing recap still explains the
full ten-withdrawal horizon through PY25. No unexplained jump to the final balance
is inserted into the drum scene.

`choice-motion.mjs` now consumes seconds and measured audio cue boundaries,
rather than dividing the narration equally across all ledger rows. Its numeric
labels remain whole amounts. During the single withdrawal, only the water level
moves continuously, over 1.6 seconds; the whole red amount moves to the current
year's receipt on the right. On arrival the receipt and remaining-balance labels
update once, then hold. The route is measured from the actual drum and receipt
geometry, so it follows the responsive layout. Reduced motion keeps the same
cue order and full amounts while removing water travel and the moving label.
The example remains based entirely on the canonical ledger and actual capped
withdrawals. No-build/no-withdrawal variants omit their inapplicable narration.
Long build phases use first/middle/last ledger anchors with the selected year
range, rather than compressing fifteen annual events into a few seconds.

Sixteen new Aoede segments (eight per language), Social delivery and 1.2× final
speed, are retained with job IDs, checksums and sizes in
`audio/paced-v6-recordings.json`; scripts are in `audio/paced-v6-scripts.json`.
`audio/paced-v6.mjs` is the active recording/cue manifest for the options and
Flexi drum scenes. The earlier options/annual/on-demand entries in
`income-choice-recordings.json` and `income-choice-scripts.json` remain historical;
premium, benefit, regular experience, opening and closing keep their recordings.
The builder script `scripts/build-utsav-paced-audio.py` verifies source identity,
decodes final-speed mono 48 kHz PCM, appends short reading holds, and creates
four conditional drum tracks plus one options track per language. It applies no
tempo filter. Every joined MP3 fully decodes to the exact joined sample count.
Cue joins are measured; word-level alignment and human pronunciation review are
not claimed. Initial overlapping synthesis jobs hit the backend's one-recording
lock; only those failed segments were generated serially once after the lock
cleared. No backend quota or permission changes were made.

The Regular, Flexi and 5.5% reveals now follow their own measured speech segments.
Selecting an option no longer resets that scene's narration/animation. Premium /
Wait / Income and annual-benefit examples remain readable together without
unverified timer-based highlights. Opening photo cues and the three-part closing
recap keep their existing timing; the closing tally still advances one complete
actual payment at a time. No additional pitch warnings or disclosure text were
added.

Validation: 15 focused model/motion/timing checks passed; eight Hindi/Gujarati
responsive walkthroughs passed; normal-motion playback verified one red outflow,
actual full receipt, bounded moving label and held remaining balance at four
viewports. Custom/capped, shared-link, builder and closing-replay checks passed.
Site references, source syntax and whitespace passed. Phone build/outflow/hold
frames and Gujarati held receipt were visually reviewed.

### Share from the beginning and direct pitch — December 5, 2026

Income & Choice has a permanent 44 px Share action beside Edit in the header,
including on the initial details form and read-only shared presentations. Sharing
before playback validates and uses the live Age/PPT/BSA fields without starting
narration or silently substituting a default profile. During the presentation it
retains current language, usage strategy, build years, annual draw and one-time
draw. Native sharing pauses narration; cancellation neither copies a link nor
opens an error. Desktop clipboard success gets a short confirmation. If clipboard
access is unavailable, a native dialog provides the selectable public URL and a
Copy link action; background scene shortcuts are blocked while it is open.
The final-page Share action uses the same function. Header branding now names
Jeevan Utsav; its compact logo/text/actions remain separate at 320 px.

Goals Journey already had a persistent authoring-header Share action. Both Hindi
and Gujarati tests verified that its existing dialog remains available from the
opening. No Goals Journey narration, servicing controls or shared-link rules were
changed.

The active Income & Choice Hindi/Gujarati pitch no longer says to look at the
screen, read the figures below or watch a particular number. Premium, benefit,
Withdrawal, 5.5% transition and all three closing-recap sections state their
meaning directly. The Regular closing is also shorter and direct. Sixteen new
Aoede/Social/final-1.2x recordings replace only those spoken sections; other speech
segments are reused. `audio/direct-v7-scripts.json` and
`audio/direct-v7-recordings.json` keep text and source identities;
`audio/direct-v7.mjs` is the active basic/options/drum/closing audio manifest.
`audio/income-choice-scripts.json` reflects the current scripts; earlier v4–v6
recordings/manifests are historical and retained with their original metadata.

`scripts/build-utsav-direct-pitch.py` verifies every source checksum/size and full
decode, reuses unchanged v6 clips, and rebuilds only affected paced joins plus the
closing variants. It concatenates decoded final-speed mono 48 kHz PCM with short
reading holds, with no tempo filter. Every output decodes to exactly the joined
sample count. New joins report decoded duration as their playback/cue duration;
container duration is kept separately. Existing one-withdrawal choreography,
canonical financial amounts, per-payment closing totals and replay behavior are
preserved. Measured semantic joins are verified; new word-level alignment or
human pronunciation review is not claimed.

Validation: 16 focused model/motion/script/timing tests, all eight Hindi/Gujarati
responsive walkthroughs and all four normal-motion outflow checks passed.
Additional Hindi/Gujarati sharing checks cover pre-playback/current/custom and
read-only recipient links, native cancellation, clipboard and manual fallback,
invalid input, modal keyboard isolation and the preserved Goals Journey header.
Site references, syntax and whitespace passed. The opening authoring header and
pre-playback clipboard confirmation were reviewed at phone size.

### Flowing speech focus and distinct closing — December 5, 2026

Income & Choice now animates the Premium orbit with two travelling rings and
satellites. Premium, Wait, Income and Life Cover take visual focus in sequence;
the benefit equation resolves into the annual amount and staged annual receipts.
The options comparison highlights the narrated Regular or Flexi card and grays
out the other, independently of the customer's selection. Credit, interest and
withdrawal keep their existing canonical amounts and measured semantic timing.
The final page is now a dated receipt-style outcome summary under Life Reserve,
without another reserve cylinder. Existing closing recordings, actual-payment
counts, remaining-balance labels and stage replay remain in use.

`choice-focus.mjs` and its page-scoped stylesheet derive decorative travel and
focus entrances from absolute audio time, so pause and seek freeze/restore the
same frame. Reduced motion retains focus and values without travel/scale effects.
Premium/benefit focus anchors are provisional, pause-guided editorial cues from
the existing final-speed v7 MP3s, **not verified word-level alignment**. FFmpeg
silencedetect (`noise=-32dB:d=0.09`) identified sentence/phrase gaps; internal
Income/rate anchors are estimates and require listening review for exact onset.
The options and drum/closing continue to use their measured segment joins.
No speech was regenerated or accelerated.

Forward/Back navigation and drum replay no longer silently disable automatic
continuation. Explicit Pause, dialogs and sharing pause playback; Play resumes
automatic progression. The next recording preloads, and the end-of-recording
advance checks the current scene/version and open dialogs before moving on.

Validation: 16 financial/motion/script/timing checks, eight Hindi/Gujarati
responsive walks (320×568, 390×844, desktop and landscape), four real-audio
withdrawal checks, both-language sharing checks, and five new normal/reduced-
motion focus/navigation scenarios passed. These check ring movement, paused
motion, rewind, grayed Regular versus active Flexi, selection independence, real
media-ended progression after Forward, explicit Pause preservation, and the
absence of a second cylinder. Phone premium/options/closing frames were reviewed.
Build, site references, syntax and whitespace passed. Full root tests reported
370 pass, two skipped and the same two pre-existing opening-script/photo
expectation failures documented above. Functions (46) and media (5) passed.
The broad browser suite passed Storage, Garage, LIC hub, Reminders, Navigation,
Dashboard/reminders and Finance before its pre-existing Focus Orb fixture failed
on historical commit `2acf40fa` (the referenced file is absent). No unrelated
fixture, opening narration or historical repository content was changed to mask
those failures. Physical Android/iOS playback and human pronunciation/exact
word-onset listening remain unverified.

### Lifetime ending and removal of repeated explanations — December 5, 2026

The updated Income & Choice presentation now has one purpose per chapter:
Premium journey, annual benefit, receive/save comparison, a single Flexi reserve
demonstration, and a dated outcome snapshot followed by lifetime continuation.
The comparison no longer fills a second cylinder, previews annual reserve amounts
or explains 5.5% before explaining it again in the next scene. It uses receive /
save symbols and its two existing measured speech segments only (8.64s Hindi,
8.88s Gujarati). The reserve scene owns accumulation, interest and one withdrawal.
The repeated three-option switcher is removed from that scene; Regular / annual
Flexi / one-time Flexi remain available in the existing illustration settings.

Regular Income now goes from the comparison directly to its lifetime closing,
skipping the redundant three-payout demonstration. Counters, progress, automatic
advance, preloading, Back and keyboard navigation follow that five-scene route;
Flexi retains six scenes. Choosing Regular/Flexi changes the route without
restarting the shared comparison audio. Preloading derives the next recording
from the latest selected scenario rather than the previous scenario's model.

The closing no longer narrates reserve-building a second time. Previously retained
benefits are a dated, non-interactive snapshot, followed by a concise total-
withdrawal explanation, remaining balance and the lifetime message. The configured
annual Income Benefit comes forward with “हर साल। जीवनभर।” / “દર વર્ષે. જીવનભર.”
and subsequent years leading toward infinity. Financial totals stay frozen at
the stated illustration endpoint; no lifetime total or extra modeled withdrawals
are invented. Survival/all-due-premiums qualifications remain visible. Regular
uses the same lifetime message. Hindi/Gujarati full closing tracks are now
24.408s / 25.368s for the default Flexi case.

LIC's Jeevan Utsav 771 / UIN 512N363V02
[official brochure, survival benefits on page 5](https://licindia.in/documents/20121/1319704/Jeevan%2BUtsav%2BSales%2BBrochure.pdf/7d6a89ca-68cc-a86e-6ccb-f1910506da35?t=1760092288795&version=1.0)
confirms annual Regular/Flexi Income Benefits on survival from the specified
starting year, subject to all due premiums being paid. The illustration's
finite withdrawal window is not the end of that lifetime benefit.

The launcher previously listed the original Goals Journey first. It now makes
Life Reserve / Income & Choice the first, clearly updated presentation, with the
original labeled separately. Existing original/shared URLs remain distinct and
usable. The service worker uses network-first navigation; no cache-only cause
was established. The updated entry uses a fresh revision URL and new HTML module /
stylesheet versions, and its live bytes must be checked after publication.

Six new account-owned recordings were generated serially through Invincible
Creator Connection: balance, lifetime and concise withdrawal-total segments in
both languages, Aoede / Social / final 1.2x. `audio/lifetime-v8-scripts.json` keeps
the plain text; `audio/lifetime-v8-recordings.json` retains source job IDs, bytes,
checksums and speed metadata without private download URLs. The reproducible
`scripts/build-utsav-lifetime-audio.py` verifies raw bytes, decodes mono 48 kHz PCM,
reuses the existing receive/save speech and joins ten final tracks: two options
tracks and eight conditional closing tracks. The final reading hold is padded
by at most one 1152-sample MPEG frame to avoid short-frame decoder padding. No
tempo conversion is applied; every joined MP3 fully decodes to its exact joined
sample count. `audio/lifetime-v8.mjs` is the active options/closing manifest;
non-closing demonstration speech and earlier source recordings are preserved.
The lifetime phase starts at its measured PCM join. Pause, seek and replay use
that same boundary. No new word-level alignment or human listening review is
claimed.

Validation: 20 focused financial/motion/audio-identity checks; 32 Hindi/Gujarati
closing combinations across four viewports and four usage settings; eight
existing responsive walkthroughs; four real-audio outflows; five focus/pause/
seek/automatic-continuation scenarios; both-language sharing; and four new
chapter-sequence/settings cases passed. The new cases cover Regular skipping,
automatic continuation, Back and mode changes, distinct choice/demo content,
non-replayed buildup, and the one-time setting. Phone comparison, reserve and
Hindi/Gujarati lifetime frames were reviewed visually. Build, site references,
syntax and whitespace passed. Full root checks report 374 pass, two skipped and
the same two pre-existing opening expectations; 46 Functions and five media
checks pass. The broad browser suite passes through Finance before the unchanged
historical Focus Orb fixture fails. Physical Android/iOS playback and human
pronunciation/listening review remain unverified.

### Finite rupee transfers and one accumulation phase — December 5, 2026

The comparison's rupees no longer use the shared 1.6-second modulo/bounce. A
renderer-independent `option-transfer.mjs` samples three finite, staggered paths
from the actual Regular/Flexi narration cue. Regular transfers go from a bank to
a hand and settle. Flexi transfers enter behind the wallet face, fade inside,
and leave a held saved state. Completed symbols never respawn; pause and seek
sample the same position/opacity. Reduced motion uses the still illustration.
The rest of the previously approved opening and Premium-ring motion is retained.

The Flexi demonstration previously showed retained benefits in PY13–15, then
separately narrated another credit and another interest stage in PY16. It now
explains accumulation once, walks through the same annual ledger through the
first withdrawal year, and then withdraws once and holds the remainder. Default
PPT 10 therefore remains Premiums for 10 years, with Income-example policy years
13–16 clearly labeled separately. The extra PY16 credit/interest explanation is
removed. No financial assumption changed: for BSA ₹5 lakh and a ₹50,000 draw,
PY16 available reserve is still ₹2,17,113.32 and remaining reserve ₹1,67,113.32.

`choice-motion.mjs` supports the new `accumulate` cue alongside historical cues.
The phase uses up to four whole annual balance anchors, including the first-draw
year's already-due credit and interest. Only the water level eases briefly; the
amounts stay canonical whole ledger events. The CSS water/rail transition is
removed for this phase because the audio clock supplies the easing and must
freeze on pause/seek. Zero-build examples reuse the existing Income-only speech
and never narrate interest that is absent. No-draw/capped/one-time/long-build
profiles retain their model and the existing lifetime closing.

Two new Invincible Creator Connection recordings provide the single accumulation
explanation in Hindi and Gujarati: Aoede, Social, final 1.2x applied once.
`audio/flow-v9-scripts.json` and `audio/flow-v9-recordings.json` retain text and source
identities without signed download URLs. `scripts/build-utsav-flow-audio.py`
checks source bytes, reuses the existing withdrawal/hold or Income-only recordings,
and creates eight conditional tracks with PCM-derived joins and frame-aligned
final reading holds. Every joined MP3 fully decodes to the exact joined sample
count, with no second speed conversion. The default demonstration is now 18.864s
Hindi / 20.016s Gujarati. `audio/flow-v9.mjs` is active for the reserve; the prior
options/closing audio remains active. New word-level alignment and human
pronunciation/listening review are not claimed.

Verification: four new unit cases test continuity across former loop resets,
permanently settled transfers, default years 13/14/15/16 in one phase, unchanged
cash amounts, conditional examples and recording identities. Eight new normal-
motion responsive/language checks verify the rendered paths, pause/seek, wallet
settlement, reduced motion, captions, a single accumulation phase, and water
matching the final available amount. All eight existing responsive walkthroughs,
four real-audio outflows, four sequence/settings cases, five focus/pause/seek
checks, both-language sharing and 32 lifetime-ending combinations pass. Phone
Regular-transfer, wallet-transfer and full-reserve frames were visually reviewed.
Build, site references, syntax and whitespace pass. Root checks: 378 pass, two
skipped, the same two baseline opening-expectation failures; Functions 46 and
media five pass. Broad browser checks pass through Finance before the unchanged
historical Focus Orb fixture fails. Physical Android/iOS playback remains unverified.

### Explain the remaining reserve and illustrative withdrawals — December 5, 2026

The closing receipt now says “after N withdrawals” within the example instead of
N/10 or a ten-times multiplication caption. Ten illustrated withdrawals are not
a lifetime quota. The balance is labeled remaining Flexi Reserve, with a
future-needs/emergency purpose line, and becomes “Future Reserve” in the compact
lifetime ending. Fresh Hindi/Gujarati narration explains that this is the reserve
left after withdrawals and can support future needs/emergencies through withdrawals
under the policy rules. It does not describe a new payout or unrestricted cash.
For BSA ₹10 lakh, the example still accumulates ₹3,16,802.50 in PY13–15,
withdraws ₹10 lakh over PY16–25, and retains ₹5,41,144.44 at PY25. No calculation,
withdrawal cap, illustration horizon, theme, font or strategy-control behavior changed.

Two Aoede/Social recordings at final 1.2x are retained with source identities and
scripts in `audio/reserve-v10-recordings.json` and `reserve-v10-scripts.json`.
`scripts/build-utsav-reserve-purpose.py` replaces only the remaining-reserve speech
and creates eight measured closing tracks in `audio/reserve-v10.mjs`, retaining
the existing withdrawal and lifetime speech. No-draw examples reuse the previous
generic reserve explanation so they do not claim withdrawals occurred. Source
hashes, fully decoded PCM joins and final decoded sample counts were verified;
playback rate remains 1. Signed download URLs are not retained.

Verification: three new unit cases check the unchanged totals, an eligible
eleventh withdrawal after the illustrated ten, conditional audio and recording
identities. Eight new responsive/language cases check the after-N receipt,
reserve-purpose copy, lifetime label, amounts and zero-scroll layout. All eight
existing responsive walks, four real-audio outflows, five focus/pause/seek cases,
32 lifetime endings, four sequence/settings cases and both-language sharing pass.
Phone receipt and remaining-reserve frames were visually reviewed. Build, site
references and whitespace pass. Root checks: 381 pass, two skipped, the same two
baseline opening-expectation failures; Functions 46 and media five pass. Broad
browser checks pass through Finance before the unchanged historical Focus Orb
fixture fails. Physical Android/iOS playback and human pronunciation/listening
review remain unverified.
