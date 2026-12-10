# Bima Platinum custom selections

Updated November 27, 2026. The existing presentation at `lic/bima-platinum/`
and calculator at `lic/bima-platinum/calculator.html` share `benefits.js`,
`premium-rates.js` and `profile.js`. No Firebase/customer data is read or saved.

## Source and financial rules

The owner supplied the 408-page **plan 770-LIC_s Bima Platinum.pdf**, SHA-256
`c1274ec81b4d935f62ed904163c7ba712badc4c0c9a4464af6e20395ef150cb1`.
PDF pages 127-135 contain 3,603 base annual premium rates per Rs.1,000 Basic
Sum Assured. `scripts/extract-bima-rates.py <pdf>` regenerates the checked-in
data with PyMuPDF, preserves tables across page breaks, stops before Class I
extras, and checks every eligible cell. The full PDF is not published.

Rules were cross-checked against the [official LIC brochure](https://licindia.in/documents/20121/1860176/LIC%2BBima%2Bplatinum%2BSales%2Bbrochure.pdf/ae9590c9-2c2d-6dca-c180-5bbb3f956dab?t=1788330413553)
sections 2-4 and 8-10, and the [official policy](https://licindia.in/documents/20121/1860176/Final_Policy%2BDocument%2BLIC%27s%2BBima%2BPlatinum.pdf/9235a4a2-d3c7-0c4c-72e2-6c6f05c22603?t=1788330356571).
The supplied manual pages 5, 15-21 and 106-108 additionally cover modes,
CIS incentives, existing-policyholder eligibility and benefit timing.

- Age/PPT ranges: 11-55/7, 8-55/10, 6-53/12, 3-50/15, 30 days-47/18.
  Age 0 means under one year and at least 30 days. The selector is an entry-age
  illustration, not a date-of-birth underwriting check.
- Term: PPT+10 through 40, constrained by maturity ages 28-75. Invalid PPT/term
  options are removed when age/PPT changes; the nearest valid term is retained.
- BSA starts at Rs.3 lakh, in multiples of Rs.10,000. Premium uses the exact
  table cell times BSA/1,000, rounded to the nearest rupee. No interpolation.
- Mode factors: yearly 1, half-yearly .509, quarterly .2568, monthly .0861.
  Instalments round to the nearest rupee. Total outgo uses actual instalments
  times frequency and PPT, not a monthly equivalent of yearly premium.
- GA uses annualized premium **without modal loading** times the applicable
  rate/1,000 times PPT*(PPT+1)/2. Base rate is 70; high-BSA, eligible online/CIS
  and eligible existing-policyholder incentives are additive. There is no
  high-BSA premium rebate. Direct online is unavailable for minor lives.
- Regular income is 10% BSA at the end of PPT through the anniversary before
  maturity. Booster is 70% BSA at PPT+5. Maturity is BSA plus accrued GA.
- Life cover displays Sum Assured on Death = max(BSA, 11*annualized premium),
  with accrued GA additional. This is not a final claim quotation: the policy
  also applies 105% premiums-paid and surrender-value floors, commencement of
  risk for minors, deductions and exclusions. No invented surrender value is
  displayed. Full scheduled benefits assume survival and all premiums paid.
- Agent, direct-online and CIS illustrations are supported. POSP restrictions,
  optional rider premiums, underwriting extras and income deferral are outside
  this calculator. Actual issuance/rounding and eligibility require LIC's quote.

Independent anchors: all 20 brochure sample premiums match. The manual's
age-35/term-40/PPT-7/BSA-20-lakh example gives yearly Rs.611,900 and half-yearly
Rs.311,457. Age 25/PPT 15/term 30/BSA 5 lakh gives yearly Rs.53,700, monthly
Rs.4,624, agent-channel base+high-SA GA Rs.489,744 and maturity Rs.989,744.
With direct-online and eligible-existing incentives, GA is Rs.642,789 and
maturity Rs.1,142,789. Modal loading never inflates GA or Sum Assured on Death.

## Interaction and preserved behavior

Page 4 contains the only presentation selectors. It waits for explicit
confirmation after narration so the customer can finish choosing. Invalid
cover clears the premium preview, hides the calculator link and blocks Next.
Page 5 has no duplicate controls; Back preserves every choice. Calculator and
presentation links carry the profile in URL parameters; invalid incoming
profiles fall back to the labelled defaults. No personal identifiers are used.

English field labels and Hinglish supporting copy match the existing narration.
The five supplied recordings, one-player reuse, pause/resume, manual stages,
replay and progressive timeline remain. Additions stay inside the premium
period; premium arrows point down and income arrows up. The path remains
symbolic, not an account balance. Selected mode changes displayed instalments;
the graph still marks the premium period in policy years.

The standalone calculator's old fixed-policy options, comparison and unrelated
affordability illustrations are replaced with the same custom profile, live
rupee amounts, expandable life-cover details and a year-by-year payout table.
Page 6 now explains optional booster deferral after completion of the five-stage
journey. Its receive/grow cards use the carried selection, without new profile
controls. The graph progresses from the due date to maturity; the illustrated
amount is **only the deferred booster**, separate from regular income and base
maturity. Back restores completed maturity; the journey can still replay.

`boosterProjection` requires an explicit assumed rate and accumulates only from
the booster due date, for completed months. The page uses 5.78% annual effective
interest as a **dated reference assumption**: LIC policy Part D clause 10 gives
that rate for benefits due May 1, 2026-April 30, 2027. The selected new policy's
future booster rate is unknown. Visible copy says the output is an example and
the future rate is not yet determined. Details explain the five-year semi-annual
G-Sec yield minus one percentage point, the rate lock for each deferred benefit,
written request three months before due date, no outstanding loan, withdrawal
of the entire accumulated booster and possible loan effects.

The new page uses browser-provided Hindi speech when available, with visible
Device voice status. It does not pretend to have a new recorded MP3. Narration
chunks drive due/growth/final phases; pause/resume and stale-event cancellation
are implemented. With no device voice the timed animation still completes and
pauses correctly. Hiding the tab pauses; Back/pagehide cancels callbacks and
speech. Existing five recorded journey clips and the unlocked player remain.
Actual platform voice quality and pronunciations have not been verified.

## Verification

Focused commands:

```
node --test tests/lic-bima-benefits.mjs tests/lic-presentation.mjs
node tests/lic-bima-custom-browser.cjs
node tests/lic-booster-browser.cjs
node tests/lic-opening-browser.cjs
node tests/lic-business-events-browser.cjs
node tests/lic-journey-browser.cjs
```

The existing LIC CI job includes the new model and custom-profile checks.
Screenshots are saved under `.test-output/lic-bima-custom`,
`.test-output/lic-booster` and `.test-output/lic-journey` and uploaded by CI. Custom checks cover invalid
inputs/no stale results, high-SA/channel/existing incentives, all displayed
benefits, valid combinations, payment modes, both cross-links and Back.
Responsive checks cover 320x480, 360x640, 390x844, 430x932, 844x390 and 1440x900;
the real-audio journey also covers 320x568. Local custom screenshots block
external Google Fonts for deterministic fallback-font rendering.

Production issuance, physical-device Safari/iOS, DOB underwriting and a real
LIC issued quote are unverified. Local check results and publication are
recorded in the accompanying PR and `docs/code-review.md`.


## Full official illustration comparison, November 27

The official brochure section 22 (printed/PDF pp.34-36) has one complete
25-year standard-life illustration: age 35, BSA Rs.10 lakh, PPT 12, term 25,
offline/yearly, no existing-policyholder incentive. The full table is preserved
as independent numeric expectations in `tests/fixtures/lic-bima-illustration.json`.
Every one of its 25 rows matches the model for cumulative annualized premiums,
regular income, booster, cumulative GA and maturity. The illustrated death
benefit also matches death SA plus that year's accrued GA throughout this
specific example; this does not calculate arbitrary surrender-value floors.
The illustration's non-guaranteed GSV/SSV columns are outside the calculator.

| Amount | Official illustration | Shared model |
| --- | ---: | ---: |
| Yearly premium | 146,650 | 146,650 |
| Sum Assured on Death at inception | 1,613,150 | 1,613,150 |
| Total premiums | 1,759,800 | 1,759,800 |
| Annual income, year 12 end through 24 | 100,000 | 100,000 |
| Booster, year 17 end | 700,000 | 700,000 |
| Guaranteed Additions after PPT | 915,096 | 915,096 |
| Maturity, year 25 | 1,915,096 | 1,915,096 |

These checks supplement the 20 independent annual-premium samples and the
rate-book worked example already tested. They establish agreement for those
illustrated inputs, not underwriting approval for every custom profile.


## Public interactive sharing — November 29, 2026

Sender controls on presentation Page 4 and the calculator offer **Share plan**
and **Copy link**. The link uses the same public GitHub Pages runtime with
`view=shared` and the seven validated plan fields. Native Web Share opens the
platform share sheet; unsupported/denied sharing falls back to clipboard, then
to a selectable URL. Cancelled shares are not reported as sent or copied.
Invalid inputs disable sharing and clear stale fallback URLs.

A recipient opens directly on the product reveal with the carried cover, age,
PPT, term and instalment summary. There are no editable policy inputs. Journey,
recordings, pause/replay, booster page and the year-by-year calculator remain
interactive. Calculator/presentation/restart links retain public mode. The
recipient view hides staff navigation and developer controls; its calculator
never imports site-nav/Firebase. Cold-session browser tests assert zero auth
or database requests across the complete public journey and calculator.

No account, customer record, Firebase write, access-rule change or stored share
record is involved. The public URL contains only age and plan inputs, with no
name, phone, policy number or customer ID. Anyone with the link can view it;
readonly describes the interface, not an immutable signed quote. Editing URL
parameters can create another illustration, but cannot change the sender's
original selection or any saved account data. Malformed/incomplete links show
an error and never silently substitute sample amounts.

Verification: three URL/validation unit tests plus the existing 29 focused tests;
cold-session author-to-recipient integration at 320x480, 390x844, 844x390 and
1440x900, native-share and clipboard fixtures, denied-copy/manual-URL fallback,
cancellation, invalid links, exact shared amounts, no input controls and no auth
requests. Public-link screenshots are under `.test-output/lic-public-share`.
Video file export is a separate next step; these controls share a live webpage.


## Share the selected plan as a video

The author controls on the product reveal and calculator offer Create video, a local MP4 preview, Download MP4, and Share video when the device supports sharing files. The public recipient view stays read-only. Changing any plan field clears the previous video and cancels work in progress; Cancel and leaving the page abort an export. Nothing is uploaded or sent automatically.

The export reuses the native Creator Studio graphic compositor, manifest validation, audio mixer and H.264/AAC MP4 exporter. It uses the exact five supplied journey recordings at their decoded durations, without new narration, guessed word timing or playback-speed changes. The five scenes show the selected monetary amounts, existing progressively extended graph and original advisor artwork at 1080×1920, 30fps. Additions stay inside the premium period. The file covers the five recorded benefits; the separate booster-deferral page remains in the interactive link, since its device speech has no supplied exportable recording.

Compatible AAC audio is required, so a browser with only Opus or no WebCodecs shows an actionable error instead of making a silent or less portable file. Mobile file sharing is capability-dependent; downloading the file is always offered after export. Physical phone share sheets and actual message delivery require device verification.


## Common Share panel — 29 November 2026

The right-side Share action now opens the shared plan-specific selector and link/video tools. Both current plans use the same sharing/export infrastructure. See [shared architecture and add-plan instructions](lic-plan-sharing.md) and the current verification record in code-review.md. This supersedes the earlier inline Bima share/video controls; its financial calculations and original graph/audio remain intact.


## Narrated flow, additions and booster review — December 8, 2026

The four active opening MP3s and five journey MP3s contained 1.77–1.90 seconds
of trailing silence each (FFmpeg silencedetect, -40 dB, 150 ms minimum). Removed
only their trailing tails, retaining about 230 ms after detected speech. Existing
spoken content, recording order, player reuse and playback speed remain. Journey
clips now last approximately 7.03, 4.17, 3.69, 6.85 and 4.35 seconds; the native
export continues to measure their decoded durations. The earlier unchanged-byte
and duration descriptions refer to the recordings before this revision. Prefetch
starts while the customer selects the plan on the reveal page.

During the additions explanation, the selected total GA and PPT now occupy the
foreground beside the existing premium-period graph. GA remains accrued during
PPT, with payment included at maturity; no new cash payout or return is implied.
The graph, five stages, carried profile and business events remain in place.

The booster device-voice script now explains PPT+5, 70% of BSA and the selected
rupee amount, receive/defer choices, the written-request deadline and loan
condition, growth beginning at the booster due date, the illustrated number of
years and future-rate uncertainty, withdrawal and separation from regular income
and base maturity. Visible phase captions summarize the narration. Growth draws
with the growth explanation, follows speech boundaries where supported, and
otherwise uses an estimated duration. It completes on the voice end event.
No new paid synthesis, provider switch or generated recording was used. Real
physical-device pronunciation/voice quality remains unverified; booster device
speech is still outside the existing recorded MP4 export.

Verification: 30 focused financial/presentation units passed. Seven journey and
seven booster viewport cases passed, including real journey audio endings,
selected GA, pause/resume, replay, Back and no horizontal overflow. Booster
voice-unavailable fallback passed. GA foreground and booster phone screenshots
were inspected. Site references and whitespace checks passed. Opening and native
export follow-up results are recorded in docs/code-review.md.


## Business and Anniversary scenarios — 8 December 2026

LIC → Plans → Bima Platinum → Present now opens `presentations.html`, following
Jeevan Utsav's existing presentation-picker pattern. It offers Business & Stability
and An Anniversary Promise. Existing direct and public Business links remain valid.
Only validated plan fields are carried; the picker excludes customer identifiers.

`index.html?scenario=anniversary` plays the 20.6-second illustrated opening inside
the existing stage, with layered couple/travel art, warm heart particles and the
original Aoede 1.2× recording. It uses a 4,617,968-byte H.264/AAC MP4 and a small
WebP poster. Reduced-motion preference waits for deliberate playback; normal
playback attempts to start, with native controls if blocked. End or Continue opens
the existing product setup at Page 4. Back returns to the anniversary opening.
Sharing, page hiding and page exit pause the film. Business never loads that MP4.

The same `benefits.js`, `premium-rates.js`, selector, journey and booster page remain
authoritative. Anniversary journey captions connect the selected amounts to shared
budgeting, holiday contributions and a larger travel goal, including actual policy
years and illustrated ages. They do not promise a fully funded holiday, immediate
income, a lifelong payout or that Guaranteed Additions are annual spending cash.
All earlier approved product recordings and financial calculations remain intact.

Scenario is optional presentation metadata, separately allowlisted from the seven
required financial fields. Copy/share, public recipient links, calculator links
and return navigation retain it. Incomplete financial links still show an error.
No new account, Creator project, database write, auth change or cloud deployment
is needed. Shared recipients perform no Firebase/auth request.

Create video prefixes the same anniversary film and its audio to the existing
product-reveal and five-benefit presentation adapter. Native Studio decodes the
source video; no screen recording or browser screenshots produce video frames.
The prefix uses the measured video-track duration, excluding trailing AAC padding.
Its selected-policy amounts, audio clips and product scenes move together.

Validation: 35 focused benefit/presentation/sharing unit checks; scenario browser
checks at 320×480, 390×844, 844×390 and 1440×900 covering real MP4 playback,
automatic handoff, Back/replay, share/copy, exact amounts, calculator return,
read-only public links and zero public Firebase requests. The native export adapter
prepared all seven clips and drew the opening, product scene and reverse seek.
The source MP4 fully decoded with FFmpeg. A new complete selected-policy Anniversary
MP4 was not encoded during these integration checks; physical-phone behavior and
subjective pronunciation remain owner review items. Existing Business/public/catalog
regression results are recorded in `docs/code-review.md`.


## GA percentage and Anniversary benefit theme — 8 December 2026

Both Business and Anniversary now show the selected Guaranteed Additions rate
prominently alongside the calculated total additions. The product reveal and
calculator also identify the applicable percentage. The calculation basis is
cumulative annualized premiums paid at each year-end during PPT, not Sum Assured
or investment yield. The base rate is 7% (₹70 per ₹1,000); eligible incentives can
increase it. The selected age-35 / PPT-12 / term-25 / ₹10 lakh agent example shows
8% and ₹9,15,096 total GA. Regular Income remains 10% BSA and Booster 70% BSA.
Verified against LIC's official sales brochure, Guaranteed Additions section:
https://www.licindia.in/documents/20121/1860176/LIC%2BBima%2Bplatinum%2BSales%2Bbrochure.pdf/ae9590c9-2c2d-6dca-c180-5bbb3f956dab?t=1788330413553
The premium tables and benefit model are unchanged.

Anniversary now carries its own couple artwork, planning/travel poses, warm
teal/rose treatment, shared-goal headings, travel wishlist and gentle hearts
through the reveal, five benefits and Booster choice. The wife participates in
planning and choosing destinations. Selected amounts, policy years and ages stay
visible; travel is a budget contribution. The Business advisor theme is retained.

Six new Aoede recordings, retimed once to 1.2×, replace the common GA explanation
and five Anniversary product/benefit recordings. Scripts, settings, durations and
SHA-256 hashes are in assets/audio/anniversary-theme-recordings.json. Native export
uses the same recordings and new artwork; no browser capture creates its frames.
Prior MP3s remain intact. This supersedes the prior entry's statement that the
active Anniversary product recordings were unchanged.

Validation: 36 focused Bima unit checks passed, including selected GA rates 7%,
7.6%, 8% and 10.375% with exact amounts/basis. Business journey checks passed seven
viewports (320×480 through 1440×900), with real audio endings, pause, replay and
revised reveal/date spacing. Scenario and public-share checks passed four sizes;
new Anniversary art, selected 8%/₹9,15,096, calculator return and anonymous sharing
were checked. Native export decoded seven clips, prepared a 100.367-second
selected-policy timeline and drew intro/reveal/GA/income frames plus reverse seek.
Rendered web and native frames were visually inspected. Site references and
whitespace checks passed.

The broader root test run reports 408 passed, 2 skipped and 2 failures in unchanged
Jeevan Utsav opening tests (Gujarati script equality and an old animation-property
expectation). Functions and media tests were attempted separately after the root
suite stopped; missing installed firebase-functions/v2/https dependencies prevent
their complete run in this checkout. No backend files changed. A complete new MP4
encode, physical-phone behavior and subjective voice pronunciation were not
verified in this revision.


## Select before Present / Share — 8 December 2026

Bima Platinum's presentations.html is now the sender setup screen. Set the seven
financial inputs, choose Business or Anniversary, then use Present, Share plan or
Copy link. Present and Share produce exactly the same validated, read-only URL.
Invalid input disables both launch and sharing. Only allowlisted financial fields
and story context enter links; customer names and unknown parameters are removed.
The calculator's sender shortcut returns here with its selected profile.

Both presentation modes now use a fixed profile and a summary, with no mounted
age/cover/PPT/term/mode/channel selectors during playback. Existing direct links
still work, using the full encoded profile or the existing default example when
no financial fields are supplied. Partial or invalid encoded profiles show an
error; they never become a misleading default illustration. Public calculator
round trips stay read-only. Old shared picker links redirect to the presentation.
The existing sender sharing dialog reads the selected presentation profile.

Auto playback advances from the product reveal into the five benefits when its
recording ends, without a selection/confirmation stop. Manual playback retains
Next and Back. Existing art, narration, model, GA rates and native export remain.
This replaces the previous entries' in-presentation setup/selector flow.

Verification: 37 focused Bima unit checks; sender setup/custom-premium checks at
six sizes, Anniversary scenario checks at four sizes (including actual audio-end
auto-continuation), Business journey at seven sizes, and public sharing at four
sizes passed. Checks cover invalid-input blocking, exact Present/Copy URL equality,
read-only recipient fields, selected values, Back, calculator return, sharing
fallbacks and no public auth requests. Native export prepared all seven clips and
drew representative frames/reverse seek. Sender and viewer screenshots inspected;
syntax, site references and whitespace checks passed. The broader root run before
the final added invalid-profile case reports 408 passed / 2 skipped / 2 unchanged
Jeevan Utsav opening failures. Backend code and dependencies were not changed.
Physical-device share sheets and a complete newly encoded MP4 were not verified.


## Concise GA sales explanation — 8 December 2026

Verified the GA basis again against LIC's official Bima Platinum sales brochure,
section 4 (PDF pages 5–6): each year's applicable GA rate applies to total
Annualized Premiums in respect of premiums paid up to that point. It is cumulative
premiums, not just that year's premium. The existing benefit model is unchanged.
Source: https://www.licindia.in/documents/20121/1860176/LIC%2BBima%2Bplatinum%2BSales%2Bbrochure.pdf/ae9590c9-2c2d-6dca-c180-5bbb3f956dab?t=1788330413553

Both stories now give the selected percentage visual priority, one short basis
caption (total Annualized Premiums paid so far), and the exact total additions
with the premium-year count. Removed the base-rate/incentive lecture and the
investment-yield disclaimer from the GA pitch. The anniversary context is now a
single shared-future line. The calculator keeps the correct calculation basis.

Replaced the active common GA recording with ga-simple.mp3: Aoede, 1.2× applied
once, 7.046625 seconds (previous active recording 17.815833 seconds). Its concise
Hindi-English script refers to the on-screen selected rate, so 7%, 7.6%, 8% and
other eligible rates remain accurate without an incorrect fixed spoken number.
Updated recording metadata/hashes and the native export adapter; prior audio
files remain available but are not the active GA narration. The selected-policy
Anniversary native timeline now rounds to 89.6 seconds.

Booster narration focuses on the amount, receive/compound choice and an illustrative
future goal. Removed spoken request/loan procedure and repeated negative rate
phrasing; the existing expandable option details and official policy link retain
those terms. Projection cards remain labelled Illustrative, with the assumed rate
and its applicable reference dates, and state when the policy rate is set. Business
chart captions use concise positive illustrative wording. Financial calculations,
share inputs, recipient read-only flow, artwork and other recordings are retained.

Verification: all 37 focused Bima tests passed, including selected GA percentages,
exact amounts and removal of negative yield wording. Anniversary scenario checks
passed four sizes, with selected values, sharing, read-only playback, real narration
and native export preparation/representative frames/reverse seeking. Business journey
and Booster checks passed seven sizes; Booster voice-unavailable fallback and
expandable procedural details passed. New MP3 checksum and complete FFmpeg decode
passed. Web/native GA frames inspected. Site references and whitespace passed.
Root tests report 409 passed / 2 skipped / 2 unchanged Jeevan Utsav opening failures.
No new full MP4 encode or physical-phone voice pronunciation check is claimed.

Live follow-up: renamed the Anniversary opening action to “अब अपना plan समझें” so the button reflects the preselected, read-only presentation. The old “choose” wording no longer appears in this CTA.


## Anniversary first-paint isolation — 8 December 2026

Reproduced the reported Business flash by holding presentation.js at the network
boundary: before DOMContentLoaded, index.html rendered its default Business scene
while the Anniversary section was hidden. Selecting Anniversary only in the late
controller allowed that content to be painted on a cold/slow load.

The head now resolves the allowlisted scenario before external stylesheets and
preloads the matching opening artwork. Inline startup CSS suppresses Business
layers and the old modal for Anniversary, showing its poster immediately with a
brief loading state. Navigation/playback actions wait until the selected profile
and handlers are ready. The controller releases that gate only after selecting
the correct scene. Anniversary also hides the Business desktop helper; Business
keeps its responsive opening preload and advisor image hints.

The Anniversary native-export iframe now initializes at the product reveal rather
than the Business opening. Its intro still comes from the existing MP4 prefix;
no audio, timing, artwork, financial model or sharing profile was replaced.
The interactive presentation continues to use its existing JavaScript/CSS controller
and native presentation bridge. HyperFrames is part of the separate cloud encoder
(cloud-render/render.mjs imports @hyperframes/engine), not the interactive player.

Verification: the new delayed-controller regression failed on the original code
and passed after the fix for direct mobile, shared mobile and shared desktop links.
It checks pre-init poster visibility, hidden Business content, scenario-specific
preloading, gated actions, successful initialization and reload. Existing scenario
checks passed at four sizes, including real opening playback, automatic handoff,
Back/replay, read-only selected values, sharing/copy, calculator round trip and
public access. Native export initializes at page 4, decodes the seven clips and
renders forward/reverse and representative benefit frames. All 37 focused Bima
unit cases passed. Business real-audio auto/manual navigation and five opening
viewport cases passed; changing visible-viewport checks passed separately. Updated
stale opening-suite assertions to match the previously approved preselected-plan
flow, rather than expecting removed customer selectors. Site and whitespace checks
passed. Root suite: 409 passed / 2 skipped / 2 unchanged Utsav opening failures.
No full MP4 encode, physical-device trace or new cloud-render execution is claimed.

Startup route follow-up: preserve scenario=anniversary on the opening return link. The sender returns to the same selected story; a shared picker redirect restarts Anniversary instead of defaulting to Business. The delayed-start browser regression checks both return paths.


## HyperFrames motion upgrade — 9 December 2026

Both existing Bima Platinum stories now use the official HyperFrames core 0.10.22
`createGSAPFrameAdapter` with GSAP 3.13.0. The vendored distributions, original
license notices, version manifest and checksums are in `lic/shared/vendor`;
`scripts/vendor-lic-motion.mjs` reproduces the pinned browser files. No runtime
CDN, new account, root dependency or backend deployment is required.

`motion.mjs` supplies paused, finite timelines inside the existing controller:
heading and product arrivals, illustration reframing, progressive benefit graphs,
premium/income/Booster coin transfers and restrained Anniversary hearts/motes.
Business uses a cream accent; Anniversary uses rose, shared-planning/travel art
and softer financial cards. The selected percentage and exact amount retain
priority. The audio, premium model, share profile and scenario startup gate are
preserved.

Interactive playback samples the real media clock, including pause/replay/seek.
The existing native composition calls the same adapter before drawing each frame;
`__timelines` and `hf-seek` expose the seekable timeline for framework integration.
These are per-recording cues, not word-level forced alignment. Reduced-motion
viewers receive settled frames. Failed/unavailable narration also leaves readable
content, and completed maturity remains settled. Clip the moving Business plate
inside its own layer. Use non-scrollable clipping for the benefit illustration so
focus/click cannot horizontally scroll the art and cut off headings or markers.

This adopts HyperFrames' real frame adapter; it does not replace the existing LIC
player with HyperFrames Studio or migrate other LIC plans. Native Canvas/SVG frames
remain the production path; no browser screenshot loop is used for encoding.

Verification: focused Bima unit suite 37 passed. The media-clock browser check
covers both scenarios, paused timelines, completed maturity, coin transfers and
exact pixel equality after forward/reverse native seeking. Scenario/startup,
Business opening/real audio, journey and Booster responsive checks passed, including
fallback narration. Vendor checksums and syntax passed. Root tests report 409 passed,
2 skipped and 2 unchanged Jeevan Utsav opening failures. Site references and
whitespace passed. Physical-device audio/visual review remains unverified.

A representative native segment encoded with the same HyperFrames H.264/AAC
encoder/mixer used by `cloud-render/render.mjs`, with stream/duration checks and
complete FFmpeg decode. This executor's Chrome lacks direct AAC AudioEncoder;
that check uses the existing native frames plus HyperFrames/FFmpeg route rather
than claiming browser AAC or a new authenticated cloud-worker job.

Full-export acceptance: the complete Anniversary native render passed: 89.6 seconds,
2,688 frames at 30 fps, 1080 × 2338 H.264 video with 48 kHz mono AAC audio,
9,937,720 bytes. Complete FFmpeg decode and duration/stream checks passed; sampled
middle/end frames and finite audio RMS were inspected. Original recordings feed
the existing mixer. GitHub Pages workflow 421 succeeded for abec73f; public
Anniversary startup, reveal, selected 8%/₹9,15,096 GA and paused motion were checked
on the live site. The local complete render does not assert a new remote-worker job.


## Recorded Booster choices — 9 December 2026

Removed speechSynthesis/SpeechSynthesisUtterance from the separate Booster choice
section in both Business and Anniversary. Its due/receive-or-compound/growth beats
now play real MP3s through the already-unlocked presentation audio element. The
first beat reuses the scenario's approved Booster recording; two new common Aoede,
Hindi-English recordings cover choices and illustrative growth, with 1.2× final
speed applied once and playback at 1. Scripts, job identities, durations and hashes
are in `assets/audio/booster-recordings.json`. No selected amount is hardcoded in
these common recordings; all on-screen values still use the validated policy model.

Recorded ended events advance beats. Media time controls the graph reveal, so
pause, seek and replay agree. Navigation cancels callbacks, timers and animation
frames. Blocked autoplay retains a tap-to-resume action; missing MP3s show an honest
caption/animation fallback, without trying device speech. Loading-time pause and
late rejected play requests cannot replace a newer recording. The three relevant
visuals appear in sequence; the final graph prominently shows the projected amount.
Existing optional policy details and the illustrative rate context remain.

The native export now appends the same three Booster choice scenes and exact MP3s
for both scenarios. The iframe selects/pauses these phases without starting audible
playback; absolute-time seeking drives the same graph. This supersedes the previous
limitation that Booster deferral was omitted from downloaded videos. Existing
opening, benefit recordings, premium tables, model, sender-selected read-only flow
and Anniversary first-paint isolation are preserved.

### Personalized selected-value narration: feasible, not enabled by this fix

The existing Gemini backend can generate a final MP3 from the exact selected model
result. The reliable next implementation is sender-side preparation: compute the
selected plan, build rupee/year phrases from that result, generate once and cache
recordings keyed by validated age/PPT/term/BSA/mode/channel/existing-policy status,
scenario, model/script version and voice settings. The recipient should only play
saved audio; neither device voices nor recipient-side paid synthesis are needed.

The current connector outputs are owner-private, 15-minute signed downloads.
Those URLs cannot be embedded as durable public narration in shared links. A full
implementation needs a bounded, revocable share record/media path, bound to the
same selected-profile snapshot; changing inputs must invalidate that audio rather
than speaking another plan's premium. Keep owner-only generation, quotas and
idempotency. Share only plan inputs and narration, with no customer names/contact
records. Do not weaken existing media permissions or expose a paid public TTS API.
No new backend, share storage, authentication or access rules were deployed here.


Verification: 38 focused Bima cases passed, including a pending-play pause/late
AbortError regression. Real-recording playback passed all seven Business viewports
and both Anniversary phone sizes; the final compact-copy check repeated Business
390×844 and Anniversary 390×844/320×480, plus missing-recording fallback and blocked
autoplay tap-to-retry. These use real MP3 endings, the shared player, paused media
clock, replay, Back, exact selected values and usable controls; device speech is
instrumented to fail if called. Startup/scenario/sharing/public-recipient checks
passed at four sizes. Native phase renders passed forward/reverse pixel equality,
no background audio and chart bounds in both Business and Anniversary. Reduced
motion shows a settled growth graph.

The representative native segment and the complete changed Anniversary Booster
section encoded through the existing HyperFrames H.264/AAC encoder/mixer and
fully decoded: 34.6 seconds, 1,038 frames, 1080×2338, 48 kHz mono AAC, 1,995,181 bytes.
Sampled encoded frames and finite audio RMS were checked. The final concise-copy
revision was checked with native frames after that encode; the unchanged whole
opening/benefits film was not redundantly rendered. Both new MP3 checksums and
full decoding passed. Site references, syntax and whitespace passed. Root suite:
409 passed, 2 skipped, 2 pre-existing Jeevan Utsav opening failures; the subsequently
added Booster lifecycle case passed in the focused suite. Physical-phone and
human Hindi voice-quality/pronunciation listening remain unverified.


## Anniversary availability and direct explanation — 9 December 2026

Replaced the active Anniversary reveal and first premium recordings to remove the
budget/choose-your-plan instructions. The gift reveal now states the existing
on-screen 31 March 2027 closing date as a limited-period availability message, then
introduces the plan explanation. The first premium recording explains the already
selected Premium Paying Term. Its context line retains the exact selected years
and installment and a short shared-future line, without asking for a decision.
The existing media-ended Auto handoff proceeds from reveal to premium to additions;
there is no new confirmation, recipient form or plan selection step.

New Aoede Hindi-English MP3s, final 1.2× applied once and played at rate 1:
`anniversary-reveal-limited.mp3` (12.997792 s) and
`anniversary-premium-explained.mp3` (8.025250 s). Scripts, identities and checksums
are in the updated anniversary-theme-recordings.json; supersedes records and the
prior MP3s retain the earlier versions. The native video adapter uses these same
files and their actual decoded durations. Business recordings, all financial
calculations, Anniversary opening film and the other benefit recordings remain.

Verification: 39 focused Bima cases passed, including the closing-date script,
absence of choose/budget wording, direct ended-event handoff and player reuse.
Scenario/startup/sharing/read-only checks passed at four viewports, with real
recorded reveal→premium→GA progression. The native adapter decoded both new clips
at the expected durations and passed frame/reverse-seek checks; both motion variants
and Booster native phases passed. New MP3 hashes, duration metadata and complete
FFmpeg decode passed. Site reference, syntax and whitespace checks passed. Root:
411 passed / 2 skipped / 2 unchanged Jeevan Utsav opening failures. No redundant
whole-film MP4 encode or human Hindi pronunciation listening is claimed for this
two-recording copy revision.


## Consistent presentation setup and in-presentation Share — 9 December 2026

Changed Bima Platinum's existing chooser to presentation → details → Present/Share,
matching Jeevan Utsav's presentation-first entry. The setup mounts only after a
story is chosen. Change presentation and browser Back/Forward preserve live input;
valid scenario deep links and calculator returns restore the selected setup.
Present and Share produce the same validated locked profile URL.

The common Share action is now available in shared presentations as a read-only
preview with Share/Copy. It does not expose profile editing or video creation;
invalid public links and silent video composition frames get no Share controls.
The Anniversary opening receives the same action as the other headers. Compact
Bima headers group Share and Restart without losing 44px touch targets. Utsav's
Income & Choice keeps its strategy-specific sharing controller. Existing narration,
financial calculations and scene content were not edited.

Verification: new flow/resharing browser coverage passed at 320×480, 390×844,
844×390 and 1440×900 across all four variants, including exact native-share and
clipboard URLs, retained inputs, invalid input, Back/Forward, read-only controls
and header bounds. Existing Bima custom-profile, scenario/startup/native-timing,
cross-plan shared-link and seven-size full-journey checks passed. Real HyperFrames
motion passed for Business/Anniversary and deterministic Booster reverse seeking.
Site references, module syntax and whitespace passed. Root Node suite: 411 passed,
2 skipped, 2 unchanged failures in lic-jeevan-utsav-opening.mjs (aspiration labels
and photo-to-reserve ordering). Physical-device share sheets were not exercised.

Utsav's existing Hindi/Gujarati Share regression also passed: before/during
playback, recipient re-share, native cancellation, clipboard/manual fallback,
validation and strategy parameters. Backend suites were attempted separately:
functions had 25 passes/3 module-load failures; functions-media had 2 passes/2
module-load failures because Firebase backend dependencies are absent in this
checkout (including firebase-functions/v2/https). No backend source was changed.


## Bottom scene navigation — 9 December 2026

Business and Anniversary now use the common numbered-active/dash scene strip.
It exposes each benefit as a direct jump, keeps the selected profile and uses
the existing audio/motion controller. In Auto mode, completion of the five-benefit
journey opens the recorded Booster choices without another tap. The footer stays
reachable on short scrolling screens. See the matching dated shared-scene entry
in docs/lic-plan-sharing.md for all-plan coverage, tests and verification limits.


## FD comparison and customer questions — 9 December 2026

The existing calculator now includes a same-cashflow FD comparison with editable
nominal FD rate, marginal tax slab (0/5/10/15/20/25/30%) and optional 4% cess.
The full selected profile is retained. Deposits follow actual yearly/half-yearly/
quarterly/monthly installment dates, including mode loading, starting at policy
commencement. Regular Income and the additional 70% Booster are withdrawn on
their policy anniversaries. The FD's remaining balance at maturity is compared
with the policy's full BSA plus GA, without deducting prior benefits again.

Quarterly net growth is interpolated for monthly intervals; the interest-tax
deduction is an explicit timing approximation. Renewal rate and tax assumptions
remain constant, with their limitations visible. The initial 6.05% reference is
SBI's published 5–10 year general-public rate, checked on 9 December 2026, rather
than a guaranteed 30-year FD offer. Tax is applied to interest, not to withdrawals.
No personal tax slab or insurance exemption is inferred. A taxed FD gets an
after-tax winner only after the viewer explicitly assumes LIC payouts qualify
for exemption. The tool does not calculate taxable LIC receipts. Surcharge,
rebates/deductions, early closure penalties, deferral and life-cover valuation
are excluded. If an FD cannot fund a withdrawal, show the first shortfall and
total unfunded payments; do not invent borrowing or additional deposits.

Existing-policyholder eligibility now displays the exact additional GA beside
the checkbox and in a dedicated calculator result. Compare two otherwise
identical model results, preserving cover/channel incentives. The premium,
Regular Income and Booster remain unchanged. For age 30, PPT 15, term 30,
₹3 lakh BSA, yearly agent channel: premium ₹32,295; GA ₹2,71,278 → ₹2,78,059.95;
extra GA ₹6,781.95; maturity ₹5,71,278 → ₹5,78,059.95; IRR 5.270464% → 5.294992%.
At 6.05% quarterly compounding the same FD withdrawals leave ₹8,58,088.08 before
tax, ₹4,68,776.61 at 20% + cess, and ₹3,21,250.86 at 30% + cess. Currency UI rounds
to rupees; the financial model retains precision.

After the recorded Booster explanation, both stories open a customer question
sheet: FD comparison, loan terms, benefits/extra GA, income deferral and a link
to the existing plan catalogue. It is also reachable directly from the last
scene and calculator. Exploring pauses narration; closing restores focus and
leaves replay and the numbered scene strip available. Public profiles stay
read-only; FD assumptions are local, never added to shared policy inputs.
The financial journey table is available behind a disclosure.

The question sheet and FD cashflow engine are shared modules; product-specific
facts remain in Bima's adapter. This release enables them for Bima Platinum,
without implying other plans have identical benefits or loan conditions.
The existing pinned HyperFrames GSAP frame adapter animates card entrances and
the exact comparison bars. Reduced motion settles frames immediately. It uses
our existing vendored runtime; no account, backend deployment or hosted render
was introduced. Native video composition does not mount the interactive sheet.
Original recordings and the premium/benefit model are unchanged.

Verification: 47 focused financial/sharing/presentation units passed. New browser
checks passed at 320×480, 390×844, 844×390 and 1440×900: calculations, tax/cess,
extra-GA toggle, modal deposit timing, invalid-input clearing, shared read-only
profiles, question topics, focus, Escape and containment. Real HyperFrames frame
changes and reverse seeking passed; tax assumptions carry between inline and
dialog views. Both stories' actual recorded endings open the sheet; close and
replay passed. Updated shared scene-navigation regression passed all five variants
at those four sizes, plus real recording Auto flow, direct jumps and revisits.
Mobile/desktop screenshots were visually inspected. Site references, syntax and
whitespace checks passed.

Root units: 419 passed, 2 skipped, 2 unchanged Utsav opening failures. Backend
suites: Functions 25 passed / 3 module-load failures; media 2 passed / 2 module-load
failures, because firebase-functions/v2/https is absent. The broad legacy browser
entry requires an unavailable browser path; using the available full Chrome
binary is blocked by this environment's Unix-socket restrictions. Focused tests
use the working headless browser. Earlier native-motion/scenario runs passed
both real media-clock motion variants before hitting unavailable AAC/MP4 decode
in this browser; no new MP4 export is claimed. No backend source was changed.

Sources: [SBI rates](https://sbi.bank.in/web/interest-rates/deposit-rates/retail-domestic-term-deposits),
[SBI reinvestment](https://sbi.bank.in/web/personal-banking/investments-deposits/deposits/reinvestment-plan),
[LIC policy, Parts C and D](https://licindia.in/documents/20121/1860176/Final_Policy%2BDocument%2BLIC%27s%2BBima%2BPlatinum.pdf/9235a4a2-d3c7-0c4c-72e2-6c6f05c22603?t=1788330356571),
[LIC brochure, incentives section](https://licindia.in/documents/20121/1860176/LIC%2BBima%2Bplatinum%2BSales%2Bbrochure.pdf/ae9590c9-2c2d-6dca-c180-5bbb3f956dab?t=1788330413553),
[insurance tax conditions](https://wm.incometaxindia.gov.in/w/schedule-ii-9).


## Visual revision: progress rail and Explore destination — 9 December 2026

Replaced the oversized yellow active pill and dash-only navigation across all
LIC presentation variants with one continuous, 1px progress rail. All scene
numbers remain visible: future numbers are faded, completed numbers slightly
stronger, and the current number uses a small point on the rail. Every step keeps
the same width; 44px tap height, labelled scene jumps, keyboard navigation and
reduced motion remain. The Anniversary opening uses a compact header Play/Pause
button instead of the browser's video toolbar, so its seek bar cannot compete
with the scene rail. The original video and narration are unchanged.

Removed the large question-entry button from Booster. Explore is now the final
presentation destination (Business 11, Anniversary 9), reachable from the rail and
opened directly when the recorded Booster explanation ends. The full-screen
ending has the same rail, selected-profile summary and five illustrated cards:
blue FD comparison, mint policy loan, lavender benefits/extra GA, peach income
choice, and a full pale-lime card linking to the existing plan catalogue. The
heading is “Explore your plan”; question-page wording and the plain catalogue
text link are removed. The existing HyperFrames frame adapter supplies staggered
card entrances. Closing returns to the underlying presentation; selecting another
number closes the ending and uses the original story controller. The FD tool,
tax assumptions, selected policy and financial results are unchanged.

Public profiles remain locked and invalid profiles still show no calculated
defaults. Web exploration is excluded from native composition. The calculator
uses the same redesigned cards. Asset/module version changes cover every LIC
presentation so existing mobile browsers load the updated shared rail.

Verification: 47 focused financial/sharing/presentation cases passed. Both browser
suites passed at 320×480, 390×844, 844×390 and 1440×900. The shared suite checks all
five presentation variants, direct/back/forward jumps, keyboard focus, constant
step widths, visible faded numbers, transparent active states, 1px rails and
footer bounds. The Explore suite checks five distinct card colours, catalogue
card, removed CTA, selected-profile parity, tax controls and actual recorded
endings opening the final destination automatically. Real HyperFrames frame and
reverse-seek checks passed. Phone opening, Booster footer and Explore screenshots
were visually inspected. Site references, syntax and whitespace passed.

Root units retain 419 passes, 2 skips and the same 2 Utsav opening failures. The
broad browser run passed Garage/storage, responsive Garage, all eight LIC catalogue
sizes and Reminders, then stopped because this fresh checkout lacks
react/node_modules/esbuild. Backend code and auth were not changed. No new full
video render or physical-phone playback review is claimed.


## Narrated interactive Explore — 10 December 2026

The four Bima Platinum Explore cards now open three-step recorded walkthroughs
inside the existing full-screen destination, in both presentation and calculator.
FD explains equal dated deposits, equal income/Booster withdrawals, then exposes
the live rate/tax comparison. Loan explores completed policy years, in-force or
paid-up percentage limits and recovery. Benefits separates income, Booster and
full maturity, compares hypothetical existing-holder extra GA without changing
the locked policy, and illustrates cover components by policy year. Income choice
explores receive/defer, explicit assumed-rate Booster growth and full-balance
withdrawal versus cancellation of future deferral. The inline calculator also has
“सुनकर समझें” opening the same FD walkthrough.

`lic/shared/guided-explanation.mjs` owns one recorded guide audio element, step
selection, progress, automatic advancement on the real `ended` event, pause,
replay, reduced motion and teardown. HyperFrames' existing GSAP frame adapter
seeks the illustration from the MP3 clock, including reverse seeks. Changing a
control refreshes only the illustration; the recording, input focus and locked
profile remain. The FD result step keeps the live figures immediately readable
rather than replaying independent entrance fades every time tax changes. Closing,
Back, topic changes, hidden tabs and pagehide stop the current explanation.
Blocked autoplay offers Play. Failed/loading-timeout recordings expose the exact
transcript; Play retries the same step. No browser/device speech is substituted.

Twelve new Hindi+English Gemini Aoede recordings use the existing authenticated
Creator voiceover backend, Flash TTS, the owner's social delivery setting with a
calm conversational direction and 1.2x final speed. Final MP3s play at 1x, so speed
is applied once. Stable assets and checksums, measured durations, scripts, job IDs
and generation settings are in `assets/audio/explore/recordings.json` and
`explore-recordings.mjs`. Signed download URLs are not published. The voice backend
allows one active generation, so recordings were completed serially after initial
busy rejections. Existing presentation recordings and the financial model are
preserved. Interactive exploration remains a web experience outside native video
composition; no new full-video export or physical-device listening review is claimed.

Pure exploratory helpers reject invalid years/rates. Loan figures remain
percentages of surrender value, without inventing a rupee loan quote. Cover shows
components before claim floors/deductions. Deferred growth labels its assumed
future rate explicitly. Narration explains concepts while selected amounts stay
on screen, so changing a tax or illustration control cannot leave spoken amounts
stale. The standard comparison continues to withdraw Regular Income and the full
70% Booster at their due dates, then compare the FD balance with full maturity.

Verification: 58 focused financial, profile, narration/presentation and helper
checks passed. Root units: 423 passed, 2 skipped and the same 2 pre-existing Utsav
opening assertions. Explore regression covers calculations, tax/cess, profile
parity, focus, actual main-story endings and HyperFrames comparison seeking.
The recorded-guide browser suite covers all 12 real MP3s at 320x480, 390x844,
844x390 and 1440x900: automatic steps, real media clock, pause/replay, interactive
values, containment and immutable selected policy. It additionally checks the
calculator Listen entry, reduced motion, missing-recording transcript and retry,
no device speech and audio cleanup on Back/topic/close. Every MP3 was completely
decoded with FFmpeg and independently checked against its SHA-256 and duration.
Phone screenshots were visually inspected. Site references, syntax and whitespace
checks passed. Previously documented broad-suite environment limits remain;
backend, authentication and storage code were not changed.

## FD comparison palette and household assumption — 10 December 2026

The FD explanation and calculator now use white, LIC yellow/blue and FD light/dark
blue. The palette is scoped to the FD topic; Back restores the other topic's
palette. Shared profile inputs, navigation and audio clocks are preserved. Only the
fd-tax clip was revised through Invincible Creator Gemini Aoede, using the same
voice/delivery/direction and 1.2× final speed applied once. It now explains eligible
tax-exempt payouts and the default FD tax assumption without a go-check prompt.
The other 11 MP3s are unchanged. Hash, byte size, job provenance and duration are
updated in both recording manifests; audio URLs use a content hash for caching.

Default assumed FD-interest slab: 15%, with the existing optional 4% cess enabled
(15.6% effective). Household context is the couple's **combined ₹15 lakh annual
income**, not ₹15 lakh each. It does not determine either individual's marginal
rate; the editable tax control remains a modelling assumption. Pure compareFD()
math keeps its explicit before-tax default for existing callers.

Eligible-policy illustrations label LIC payouts tax-exempt and explain conditions
without a go-check/adviser prompt. The local guard checks annual premium outgo
against ₹5 lakh and 10% of the model's actual death sum assured (not simply BSA).
It does not assess other policies or personal exclusions. Above either limit,
LIC remains labelled before tax and no after-tax winner is asserted; taxable LIC
proceeds are not modelled. Statutory aggregation and other exclusions remain in
the concise note and assumptions disclosure. Sources checked: the official
[CBDT circular](https://incometaxindia.gov.in/communications/circular/circular-1-2024.pdf),
[insurance taxation explainer](https://wmstatic-prd.incometaxindia.gov.in/documents/20117/42998/Taxation-of-Life-Insurance-Policies_2026-01-06_06-26-46_8485b8_en.pdf/c07ca1c4-f304-d904-0833-ce25fe6df097?download=true&t=1774071853844&version=1.0)
and the linked LIC policy/brochure. Exemption is conditional, not universal.

Verification: 22 focused financial/helper checks passed, including all 3,603
premium table entries and 20 independent brochure premium examples. Explore and
real-recording browser suites passed at 320x480, 390x844, 844x390 and 1440x900;
they cover tax changes, same-withdrawal maths, sharing, profile immutability,
focus, navigation, all 12 recordings, media clocks and pause/replay. Added a
high-premium browser guard and white-theme/control-contrast assertions. Phone
and desktop comparison screenshots were visually inspected. Site references,
module syntax and whitespace checks passed. Root unit run: 424 passed, 2 skipped,
3 unrelated failures: two unchanged Jeevan Utsav opening assertions and the
Windows Cloud Shell fixture's missing bash executable. The replacement MP3 decodes completely and its checksum/size and ffprobe duration
match its manifest. No video export, physical-device listening or individual tax
assessment was performed.

## Page 5 year scale and larger cards — 10 December 2026

The lower financial journey now maps policy year to one linear horizontal scale.
For the selected 15-pay / 30-year example, the first 15 years occupy three times
the width of the following five-year Booster gap. Seven- and eighteen-pay examples
use the same scale. GA remains within PPT and does not extend time; the Booster
rise sits at its actual year, followed by maturity at the selected term. Small
year ticks make that scale visible. Vertical heights remain symbolic benefit
milestones, not a compounded balance or account-value forecast. Reduced the
premium-phase rise and oversized GA percentage callout. Amount calculations,
selected policy and all recordings are unchanged.

The five cards beside the advisor use larger titles, 54px collapsed cards and a
minimum 108px active card with 13px detail text. Short screens scroll rather than
shrink the cards. Playback sits beside the scene navigation in the Page 5 footer,
clear of benefit amounts. Other scenes retain their existing control layout.

Verification: 36 focused presentation/benefit tests passed, including a regression
that proves the premium/Booster time-distance ratio for 7-, 15- and 18-pay examples.
The journey browser checks passed at 320x480, 320x568, 360x640, 390x844, 430x932,
844x390 and 1440x900: five actual audio stages, progressive reveal, GA staying
within PPT, cash directions, expanded-card sizing, replay, Back and bounds after
scrolling. Additional phone/desktop 15-pay screenshots and exact 3:1 year-scale
checks passed; screenshots were visually reviewed. The legacy journey fixture
was updated to use the current scene navigation instead of hidden Next buttons;
its obsolete Page 4 selector geometry checks were removed from this Page 5 test.
Site references, syntax and whitespace checks passed. Root units: 425 passed,
2 skipped, 3 unchanged failures (two Jeevan Utsav opening assertions; Windows
Cloud Shell fixture missing Bash). No new audio, financial quote or MP4 export.
