# Shared LIC presentation sharing

Every registered plan presentation and calculator has a compact Share action on the right. It opens one native dialog containing that plan's eligible age/cover/term/payment choices, a calculated premium/benefit preview, Share plan, Copy link and narrated MP4 creation. The share dialog prepares a separate presentation; it starts from the current page's profile, retains its draft while reopening, and refreshes if the underlying page profile changes. It does not save customer records or send messages automatically.

The shared registry includes Bima Platinum (770), Jeevan Lakshya (733) and Jeevan Utsav (771). Recipient links use each plan's existing presentation and calculator, without login or editable plan settings. Their header Share action offers a read-only preview plus Share/Copy of that same validated profile; it does not reopen configuration or video creation. Invalid shared profiles and internal video composition frames get no Share action. Plan 733 starts at its selected benefit preview; Back/replay cannot reopen the configuration step. Its goal and profile survive calculator/restart links. Incomplete or invalid public links display an error rather than a default illustration. Only allowlisted plan inputs go in URLs; names and free-text customer goals are excluded. Public links are readable by anyone holding them and are not signed quotations.

## Shared components

| File | Responsibility |
| --- | --- |
| `lic/shared/plans.mjs` | Plan registry: profile fields, dependencies, existing calculation-model adapter, current-page profile, preview and video adapter. |
| `lic/shared/share-dialog.mjs` / `.css` | Accessible Share action and scrollable native dialog; fields, validation, focus, draft and closing behavior. |
| `lic/shared/sharing.js` | Strict link parsing, allowlisted serialization, read-only summary, native link share, clipboard and selectable-link fallback. |
| `lic/shared/video-tools.js` | Export progress/cancel, preview, download, file-sharing capability/error states, stale-video clearing and page-leave cleanup. |
| `lic/shared/video-project.mjs` | Measured recorded-slide composition into the existing Creator Studio schema/timeline; supports a variable number of stages and a five-row moving stage list. |
| `lic/shared/video-export.mjs` | One call path to the existing Studio renderer and H.264/AAC MP4 exporter. |
| `lic/<plan>/video.mjs` | Only plan-specific stage content, source recordings, graphics and result bindings. |

Bima's previous sharing/video entry points are thin compatibility adapters. No shared Studio renderer, account adapter, database path or permission rule changes. The separate Presentation Builder remains an authoring tool; this work does not introduce another editor or parallel video renderer.

## Adding another plan

For the Plans catalogue, add one `.plan-card` in `lic/agent/index.html` using the
existing thumbnail / plan-copy / plan-actions structure. Include the name, plan
number and useful aliases in `data-search`. Reuse approved product artwork and
route to the existing presentation/calculator; do not add a poster-sized card or
placeholder financial claims. `lic/agent/plans.css` handles extra rows and desktop
columns, and `plans.mjs` filters all catalogue entries on load.

1. Provide a verified benefit/premium model and tests against official examples. Missing quote evidence stays unknown; never scale/interpolate brochure premiums to fill gaps.
2. Register a unique plan ID and folder in `plans.mjs`. Supply `keys`, `numeric`, `booleans`, `defaults`, `model()`, `cover`, `fields(profile)`, `normalize(profile,key)`, `current()`, `preview`, notes and `loadVideo`. Return `age`, `term`, `ppt`, `installment` and `period` for common profile summaries; `null` premiums require a truthful formatter.
3. Load the shared styles/scripts and add `data-lic-plan` to that plan's pages. The dialog creates its header action automatically. Use `sharingFor(plan).read()` before rendering defaults, lock public profile settings, skip auth/navigation imports for public views, and keep the public profile on internal links.
4. Supply plan-specific recorded slides to `prepareRecordedSlides`. Keep stable stage IDs, source recordings and measured durations. The shared export includes the source recording at its original speed once; interactive plan narration can retain its own configured playback rate. No word alignment, new narration or copied financial artwork is assumed.
5. Test author-to-cold-recipient sharing, malformed links, dependency changes, unknown premiums, phone/desktop geometry, native-share cancel/clipboard fallback, existing narration/navigation and an actual decoded MP4 in a browser with H.264/AAC support.

## Current plan limits

733 has 15 verified annual premium examples at ₹2 lakh cover, including the separate age-35/term-25 illustration. Other eligible combinations show LIC quote required. Future bonuses remain non-guaranteed; sharing excludes customer names, rider assumptions and assumed bonus rates. Its video is a five-stage base-plan summary using the existing recordings, with separate survival and in-force-death benefits. Old 100%-BSA maturity artwork is not used for the 110%-BSA death-maturity case; graphics bind directly to the model. Death safeguards and an LIC quote still apply.

770 keeps its original premium/additions/income/booster/maturity graph and five supplied recordings. The separate booster-deferral page remains in its interactive link, since it uses device speech without an exportable supplied recording.

Native export produces portrait 1080×1920, 30fps H.264/AAC files locally. Browsers without those encoders offer an explicit supported-browser/link alternative. Linux CI without codecs tests this fallback, not a fictional full export. Physical phone share sheets, actual delivery, Safari/iOS, subjective listening and production customer permissions require separate verification; no production customer data changes are part of this feature.


### Bima opening story — 1 December 2026

770 public links now begin with the original business/market/stability opening. Its MP4 includes those three recordings plus the product reveal before the five benefit stages (nine measured scenes in total). This supersedes the earlier five-stage-only export scope. Shared scene sections keep the opening and benefit stage lists separate.


## Presentation-matching native export — 1 December 2026

The generic recorded-slide layout is no longer used by either registered plan. The website's HTML/CSS and existing controller are now the source for exported layout and visual state. Plan video adapters supply only a validated public profile URL, original recordings, stable scene IDs and controller targets. They contain no second set of positions, crops, headings or financial graphics.

`lic/shared/presentation-video.mjs` opens a same-origin read-only composition frame at the phone reference viewport (390×844). Each plan exposes `LICPresentationComposition` only in that internal frame: `root`, `setScene(page,step)`, `seek(seconds,duration)` and `stop()`. Ordinary presentation audio/navigation stays unchanged. The source frame is silent, while decoded original recordings remain the master clock for the Studio audio mixer/encoder. Bima uses its existing chart sync function, journey renderer and CSS animations; 733 uses its existing scene functions and scheduled visual cues evaluated from absolute time. Seeking backwards resets the source scene. Buttons are hidden without reflow; the content keeps its original geometry. No device/browser chrome is exported.

`creator/video-studio/presentation-layout.js` compiles the source's measured boxes, Range text wrapping, colors, gradients, original images, object-fit crops, masks, blend modes, borders and styled SVG into native Canvas/SVG drawing. This is a shared native Studio capability, not a screenshot or screen-recording path: production never calls screenshot, getDisplayMedia, captureStream, MediaRecorder or foreignObject. Browser screenshots are references in tests only. Static image/text data is cached; SVG graphics are rasterized at output resolution, not enlarged from thumbnail-sized bitmaps. Source-document fonts render in its own native canvas; a parent native canvas feeds the existing Studio encoder to meet its realm checks.

The output keeps the source stage aspect ratio at 1080px width. Current reference dimensions are 1080×2338 for Bima and 1080×1920 for Jeevan Lakshya. The validated Studio manifest is the audio/scene timing handoff; editable visual composition remains the presentation HTML/CSS/controller, not a separate standalone Studio overlay import. The older generic recorded-slide helpers remain for compatibility, but are not the active path for either plan. This adapter implements the primitives used by these presentations; new CSS/features must pass website/native comparison checks before enabling another plan's export. Do not claim arbitrary HTML or bit-for-bit browser-effect equivalence.

Bima keeps nine original recordings/scenes (opening, product reveal and five benefits); optional booster deferral still stays interactive because no supplied recording exists for that page. 733 now includes the original optional-rider explanation before showing its protection scenario (six recordings total), so the native scene's rider amount is not presented without its condition. Base premiums still exclude rider charges; rider premiums need a separate quotation, and future bonuses remain non-guaranteed. No financial formulas, premium tables, source recordings or original image files are changed.

The composition browser check compares all 15 encoded-scene layouts to the website reference, exercises progressive graph extension and reverse seeking, and checks that the internal frame never plays duplicate narration. Pixel comparisons allow small font/shadow/antialiasing differences; successful geometry checks do not establish subjective listening, physical phone sharing or iOS encoder support. Test a native short segment before a complete MP4 and decode the actual full file.


### 733 motion revision — 1 December 2026

733 now has seven measured video scenes: premium, survival maturity, the original grey death transition, rider, premiums cease, family income and family maturity. The added scene reuses family.whatif.mp3. Existing scene IDs/audio bytes remain stable; downstream starts shift by the added recording's actual duration. The same presentation helpers set the coin role and animate premium notes into 733, income coins out to the child and maturity stacks from the gold rupee. Animation coordinates come from the actual coin/character geometry; the export seeks that same motion. New visual edits do not require a duplicate video animation. Current voices remain pending the owner's replacement audio.


## Presentation selection and sharing parity — 9 December 2026

Bima Platinum now follows the presentation-first chooser used by Jeevan Utsav:
choose Business or Anniversary, enter the plan details, then Present or Share.
There is no profile form before choosing a story. Change presentation and browser
Back/Forward retain the entered fields; explicit scenario links reopen that setup.
Calculator return links retain either scenario. Present and Share use the same
validated, locked recipient URL.

All four variants have sharing during playback: Bima Business, Bima Anniversary
(including its opening), Utsav Income & Choice and Utsav Goals Journey. The common
header action now permits recipients to forward the exact selected plan without
editable settings. Income & Choice retains its existing dedicated sharing path so
its strategy/build/draw/lump parameters remain intact. The compact Bima header
groups Share with Restart to preserve touch targets on narrow screens.

See the matching dated entries in docs/lic-bima-platinum.md and docs/code-review.md
for verification and known baseline failures.


## Shared scene strip and uninterrupted playback — 9 December 2026

The existing Business, Anniversary, Utsav Income & Choice, Utsav Goals Journey and
Jeevan Lakshya presentations use one shared scene-navigation.js/.css control.
Their bottom strip shows a numbered active button and labelled clickable dashes
for the other scenes. A dash jumps directly forwards/backwards; Left/Right and
Home/End work on the strip. Counts follow the actual route, including individual
benefits, Regular/Flexi variants and author-only setup. The active target is kept
in view; Bima's footer remains reachable when short screens scroll the illustration.
The old bottom Next/Back prompts are replaced. Existing Play/Pause, Share and
profile locks remain available. Internal composition frames do not mount the strip.

Bima's automatic five-benefit journey now proceeds into the recorded Booster
choices explanation after Maturity. All three Booster recordings continue in
sequence using the same player. Direct jumps use the existing controller teardown
and restart the selected recording, cancelling stale playback. Lakshya's final
family benefit continues into closing and then its details. Pausing, deliberate
exploration and browser audio-gesture restrictions retain their existing behavior.
No premium model, benefit calculation, approved narration or audio bytes changed.

Validation: all five variants passed direct forward/back jumps, keyboard operation,
active numbering and control bounds at 320×480, 390×844, 844×390 and 1440×900.
Real recording endings passed Income → Booster → Maturity → Booster choices and
all three Booster phases in both Bima stories, Utsav auto-advancement and Lakshya
final benefit → closing → details. Four-variant profile/sharing parity passed.
HyperFrames media-clock, pause/seek and money motion passed for both Bima stories;
native frames passed deterministic reverse seeking and silent Booster phase/bounds
checks using Chrome for Testing. The initial open-source Chromium build could not
decode the opening's AAC; verification used the supported codec build instead.
No new whole-film encode was needed for the navigation-only revision.

Site references, JS syntax and whitespace passed. Root Node checks: 411 passed,
2 skipped, 2 existing Utsav opening assertions failed (unchanged narration/ordering
expectations). Backend checks were attempted: functions 25 passes/3 module-load
failures, functions-media 2 passes/2 module-load failures because this checkout
lacks firebase-functions/v2/https. Physical-device share sheets and iOS playback
were not verified.

### Jeevan Lakshya author entry — 11 December 2026

Before its narrated introduction, the author selects age, eligible term and custom
cover and reviews the computed annual premium/PPT on the plan setup screen.
Start preserves those inputs. Goal choice stays in the introduction and its
selected-goal narration goes directly into the benefit story, without another
financial configuration step. LICPlanContext exposes the same selected profile to
the existing Share dialog, so it prefills those values before and after Start.
Recipient links keep their selected profile and goal and open read-only at the
benefit preview; this author-flow change does not add recipient input prompts.

### One setup before all five presentations — 16 December 2026

Business, Anniversary, Income & Choice, Goals Journey and Jeevan Lakshya now use
`lic/shared/plan-setup.js` and `.css` for the same Age / Date of birth switch,
PPT, Sum Assured and plan-specific controls. Presentation choice still comes first
where there are two stories. Present follows validated input; narration never
starts while the initial form is open. Legacy unconfigured Bima URLs route to the
existing chooser/setup. Existing valid recipient links keep direct read-only playback.

DOB accepts DDMMYYYY, separated day/month/year and explicit ISO year-month-day.
It rejects incomplete, impossible and future dates, calculates completed and
nearer-birthday ages against today's India calendar date, and displays both.
Minimum completed-age constraints remain checked. Bima's 30-day minimum is
checked for DOB entry. Only calculated entry age reaches existing model/sharing
keys; DOB is not put in URLs, storage, customer records or a backend request.
An official LIC quotation still determines underwriting eligibility.

Bima retains independent eligible PPT/term, payment mode, purchase channel and
existing-policyholder incentive; the last two are under More options. Its
calculator reuses this form. Lakshya exposes PPT and term together and enforces
PPT = term − 3 in either direction. Its setup surface is outside the transformed
presentation frame, avoiding clipping/theme overrides; author Edit details remains
available. Utsav exposes Regular/Flexi before playback; Income & Choice additionally
shows accumulation years and the relevant annual/one-time withdrawal amount.
Goals Journey now collects inputs before its introduction and omits the later
configuration stop/countdown from the interactive route. Replay retains selected
inputs. Setup is separate from the numbered narration route; author editing and
existing sharing remain available. No financial model, audio bytes or timing changed.

Validation: three DOB parsing/birthday unit tests and 24 focused setup/financial/
sharing unit checks pass. Twenty setup-to-start cases across five variants and
320×568, 390×844, 844×390 and 1440×900 pass: invalid DOB blocks launch, calculated
age and custom inputs reach the actual presentation, author editing retains values,
there is no pre-setup playback, no horizontal overflow, and no DOB in the link.
Legacy Bima entry also passes. Phone setup surfaces were visually reviewed.
Bima's six-size custom rates/incentives/benefits/calculator regression and Lakshya's
four-size upfront premium/real-audio progression/recipient/native-frame regression
pass. Hindi/Gujarati share cancellation/copy/read-only regressions pass.

The root build and site-reference/whitespace checks pass. Initial broad Node run:
469 passed, two skipped, six failures in untouched Learn/Monsoon and Utsav opening
expectations. Functions 59 and media 13 pass. Broad browser checks pass through
Finance before the existing historical FocusOrb fixture fails on its missing
commit path. This executor required the installed headless-shell path rather than
the stale default or unsupported full Chrome sandbox. Physical-device keyboards,
share sheets and iOS autoplay have not been verified. UI screenshots were used
only to review forms; no production video or browser capture pipeline was added.

The current four-size presentation-choice/Back/Forward/sharing regression also
passes for both Bima stories and both Utsav presentations. Two additional legacy
browser suites remain stale beyond this change: lic-choice-sequence still clicks
hidden Next/Back buttons and expects the superseded lifetime closing; the older
lic-jeevan-lakshya-browser still expects removed goal-selection controls after
Skip. Their failures were inspected, not repaired by changing approved presentation
content. The newer upfront and setup suites cover the current author/recipient flow.
