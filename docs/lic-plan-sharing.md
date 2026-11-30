# Shared LIC presentation sharing

Every registered plan presentation and calculator has a compact Share action on the right. It opens one native dialog containing that plan's eligible age/cover/term/payment choices, a calculated premium/benefit preview, Share plan, Copy link and narrated MP4 creation. The share dialog prepares a separate presentation; it starts from the current page's profile, retains its draft while reopening, and refreshes if the underlying page profile changes. It does not save customer records or send messages automatically.

Both current plans are registered: Bima Platinum (770) and Jeevan Lakshya (733). Recipient links use each plan's existing presentation and calculator, without login or editable plan settings. Plan 733 starts at its selected benefit preview; Back/replay cannot reopen the configuration step. Its goal and profile survive calculator/restart links. Incomplete or invalid public links display an error rather than a default illustration. Only allowlisted plan inputs go in URLs; names and free-text customer goals are excluded. Public links are readable by anyone holding them and are not signed quotations.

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
