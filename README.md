# Invincible

Invincible is a personal dashboard for projects, focus sessions, work, finance, reminders, vehicles, journaling, and an AI assistant. The public site is served from this repository through GitHub Pages at `https://invincy.github.io/invincible/`.

This document is the starting point for understanding what runs today, where to edit it, and what we are doing next. The React migration is **partial**.

Agents can reuse the [production toolkit](docs/agent-toolkit/README.md) for
CPU/WASM 3D modeling, SVG/raster preparation, GLB checks and map simplification.
It includes pinned commands, a GitHub Actions cloud runner and a wider research
catalog. Narration generation/retrieval uses the existing authenticated Invincible
connection where exposed, without opening a browser.

UI work follows the [UI/UX design system and audit workflow](docs/ui-ux-design-system.md),
including shared interaction tokens, desktop/mobile acceptance viewports and
incremental verification gates.

## Current structure

| Area | Entry point | Code to edit | Runtime |
| --- | --- | --- | --- |
| Dashboard | `index.html` | `react/v2/SpatialApp.jsx` | Main React app |
| Invincible AI | `ai/index.html` | `react/src/features/invincible-ai/` | Main React app + Firebase callable Function |
| Task workspace | `task/index.html` | `react/src/TaskPage.jsx`, `task-model.js`, `useTasks.js` | Main React app |
| Finance | `journal/finance.html` | `react/src/FinancePage.jsx`, `finance-storage.js` | Main React app |
| Reminders | `reminders/index.html` | `react/src/RemindersPage.jsx`, `reminder-model.js`, `reminders/reminders.css` | Main React app |
| Workday | `workday/index.html` | `react/src/WorkdayPage.jsx`, `WorkdayCases.jsx`, `workday-case-storage.js`, `workday-case-model.mjs` | Main React app |
| Garage | `garage/index.html` | `garage/garage.js`, `garage-model.js` | Native JavaScript modules |
| Creator Studio | `creator/index.html`, `project.html` | `creator/creator.js`, `project.js`, `scene-tools.js` | Native JavaScript modules |
| Journal | `journal/index.html` | `journal/journal-strokes-hook.js`, `advanced-tools.js`; existing `assets/journal-v11.js` | Separate bundled React app |
| LIC | `lic/index.html`, `lic/agent/index.html` (Plans), `lic/jeevan-lakshya/index.html`, `lic/bima-platinum/index.html`, `lic/jeevan-utsav/index.html`, `lic/follow-up/index.html` | `lic/` | Native pages; follow-ups use Firebase |
| Portfolio | `portfolio.html` | `react/src/portfolio/` | Main React app; private Firebase holdings |

The main React app chooses and lazily loads its page in `react/src/App.jsx`. Its HTML entry points load the same generated JS/CSS assets. Garage, Creator, Journal, and LIC have their own entry points; they are not silently redirected through React.

## Creator Studio: one video flow

Company to Crown also opens as a [landscape learning presentation](learn/index.html).
Both parts reference their existing saved scenes and private media, with chapter
navigation, streamed original narration and an on-demand narrated MP4 export.
No second media upload or independent film draft is created. See the
[presentation architecture and verification](docs/company-to-crown-presentation.md).

Learn also includes an illustrated [Geography library](learn/index.html?subject=geography)
and an eight-stage [Indian Monsoon presentation](learn/index.html?subject=geography&topic=monsoon).
A rendered coastal cross-section leads into a rotatable satellite-textured Earth:
Coriolis, pressure belts/cells, seasonal ITCZ, monsoon pathways, jets, rainfall,
retreat and ocean variability. Each scene shares its live state between narrated
Watch and direct Explore. See the [model, sources and verification](docs/learn-geography.md).
The public [Comet Tails astronomy chapter](learn/geography/comets/) shares a native
renderer between narrated Watch, interactive orbit Explore, portrait Short and
landscape documentary. See [the pilot architecture](docs/learn-comets.md).

Studio now opens with shared cloud uploads, one complete-video JSON import, the scene/audio timeline and MP4 export on the same screen. Assets uploaded through Studio, Maps or production clips use the same private account library; owners can sync complete video drafts across devices. Existing projects and detailed editors remain available. See [the workflow and storage contract](docs/creator-single-flow.md).

Creator Studio works directly with Codex through its native project tools, measured
Whisper timing and reviewed video JSON import. Director is not required. Legacy
plugin plans remain readable and editable, but do not take over Motion Studio or
lock revised instructions. Timing uses local Whisper; a failed connection retains
the MP3 for retry without automatically buying cloud transcription. The separately
maintained [Director integration](docs/invincible-video-director-plugin.md) is outside
the normal Creator workflow.

AdiChimp scripts and animation share the versioned [storytelling context](docs/adichimp/ADICHIMP_CONTEXT.md).
The **AdiChimp Production Studio** ChatGPT Project is optional. If used, upload
the current context file and paste the [Project instructions](docs/adichimp/CHATGPT_PROJECT_INSTRUCTIONS.txt).
The [standing documentary motion standard](docs/adichimp/DIRECTION.md#visual-focus-and-motion)
applies to all Invincible moving productions, even ordinary new chats. The Video
Director skill carries the same generated reference; Creator Studio applies the
compact defaults automatically in the sync planner, and includes the full
motion standard in its storyboard, Map Editor and Motion Studio briefs.
Additional film instructions take priority and are optional. The [playbook](docs/adichimp/PLAYBOOK.md)
explains the canonical files and editorial sidecar. Regenerate all consumers with
`node scripts/build-adichimp-context.mjs`; verify freshness with `--check`.

Motion Studio includes a small [renderer-native visual styling library](docs/creator-visual-styles.md) for History, Geography, Science and Finance. Presets inherit at video, scene and element scope, preserve existing layout/maps/timing, support saved variants, render identically in preview and MP4, and are available through the authenticated Creator agent/plugin tools.

Motion Studio also has a [cloud export integration](docs/creator-cloud-render.md):
saved-revision jobs, recoverable progress, cancellation and private MP4 downloads.
Its worker reuses the native scene renderer and audio mixer with HyperFrames
encoding. Activating the private Cloud Run worker and creatorRender callable is a
separate Google Cloud deployment; the UI reports unavailable until configured.

The existing Video Director plugin has controls for our own saved-revision cloud
queue, after backend activation. No HeyGen account or hosted service is used.
See [HyperFrames capabilities, plan fit and agent routing](docs/hyperframes-integration.md).
This does not turn native Studio drafts or LIC webpages into HyperFrames projects.

## Universal Creator Studio

Creator Studio is a shared production workspace for independent videos. Film content stays in each project’s JSON, assets, voiceover and timing; the shared Map Editor never selects rendering by a film title or ID. Optional overlays use explicitly registered, versioned plugin factories. New projects share the saved default style, while older projects retain their appearance.

## Creator Map Editor defaults

New Creator projects automatically save the Documentary Terrain style: NASA imagery, attributed terrain, readable typography, restrained gold routes, safe portrait framing and timeline-driven motion. The main Map Editor’s Style controls support project overrides; existing maps retain their saved appearance. See [the production standard](docs/map-editor-production-standard.md#built-in-creator-studio-defaults). No repeated style prompt or demo page is required. See [Documentary Terrain](docs/documentary-terrain.md) for hierarchy, optional information graphics, scene overrides and imagery limits.

## Local image generation

The local image-generation work adds a simple Create an image panel to Creator Studio and the local AI screen. Manual controls and Qwen use the same validated Universal Agent tool and fixed SD 1.5 graph. See [local image generation](docs/local-image-generation.md) for worker authentication, sandbox-preserving startup, tested behavior and the Windows-encrypted restricted-worker launcher. Nothing is deployed by this checkout.

## Creator voiceover

Creator Studio → **Voiceover** opens the Google TTS workspace: paste narration, choose language/voice, adjust delivery, preview, generate and download an MP3. The page uses authenticated backend Functions; production activation and limits are documented in [Creator voiceover](docs/creator-tts.md). Private Google credentials never belong in the browser or repository.

## Shared code and ownership

- `shared/navigation.js` owns page links, route matching, mobile-tab defaults, and preference validation. React's `AppShell.jsx` and native `site-nav.js` render that same data. Native HTML contains only a navigation mount and a Dashboard fallback link.
- `shared/firebase-config.js` owns the Firebase project configuration. `react/src/firebase.js` adapts the installed SDK; `shared/firebase-client.js` adapts the browser CDN SDK. These runtime adapters share configuration and persistence policy, but do not duplicate the app's database state.
- `react/src/features/today-plan/useTodayPlan.js` still stores the daily focus queue used by the timer and Task workspace. The removed **Today's Plan card** is no longer part of the UI; removing its data hook would break the active focus workflow.
- `react/src/task-model.js` owns browser task normalization. Backend validation/domain code lives in `functions/src/domain/` and `functions/src/tools/`. Their different validation rules are intentional.
- `react-dist/` is generated deployment output. Rebuild it from `react/src/`; do not fix the compiled main-app bundle by hand.

## LIC Life Reserve

LIC → Plans → Life Reserve opens the Jeevan Utsav 771 presentation chooser. The
original Goals Journey retains its multi-goal annual-anniversary Flexi simulations
and downloadable portrait summary. See [model, limitations and tests](docs/lic-life-reserve.md).

The Plans card first offers **Goals Journey** (the preserved presentation) or
**Income & Choice**, a concise Hindi/Gujarati walkthrough of annual
benefits, deferred reserve growth and optional annual/one-time withdrawals.
Both presentations end with one combined page: income already received in blue, and a separate red family-protection payout at the same year, including the remaining Flexi Reserve. Original direct and shared links keep their current behavior.

## Firebase and sign-in

LIC → **Follow-up Manager** opens the native customer workspace at `lic/follow-up/`. Upload or paste CSV, map columns, preview every row, then import. Policy number and name are required; the standard `858.csv` headers map automatically. `OP_Neft1`, `OP_Neft2`, and `OP_Neft3` identify **other policies with NEFT registered**, as clarified for this report. They do not confirm NEFT on the current policy or contain bank-account details. Search includes all three linked numbers. The dedicated missing/invalid-mobile + OP-NEFT view finds policyholders who need contact details; reported wrong numbers are also included in the broader Uncontactable view. Not yet contacted means a valid mobile with no logged attempt, while No answer records an attempt without claiming contact.

**Contact Availability** adds All Policies, Mobile Available, No Mobile, OP-NEFT Available, No Mobile + OP-NEFT, and Neither Mobile / OP-NEFT. It combines with search, View/follow-up status, Plan and the separate **This-policy NEFT** filter (All / Yes / No / Unknown). Each option shows its count within those other filters; changing availability resets pagination. Mobile Available requires a validated, callable current number, honours corrections, and excludes reported wrong numbers. Blank, NA, zero-only and invalid mobile values count as unavailable. OP-NEFT availability uses the mapped references to other policies with NEFT. Filtering does not write to Firebase or alter history. Cards show blue mobile, green this-policy NEFT and violet OP-NEFT badges. The card accent prioritises confirmed this-policy NEFT, then other-policy NEFT, then a usable mobile; all three channels remain visible independently.

This-policy NEFT is optional and defaults to **Unknown**, never No. The original 858.csv has no dedicated current-policy NEFT column; its Status column is policy/claim status. Future CSVs may map NEFT / NEFT Status / NEFT Registered with explicit Yes/No values. Blank/unmapped values do not erase a known imported status. In Open / log → **Update mobile / NEFT**, choose Yes, No or Unknown and save the response. Manual NEFT overrides persist through imports; **Use CSV** removes the override. Each manual change is recorded in existing conversation history without marking a call/contact attempt.

Click a valid mobile to open the device's calling app. Select a quick response, optionally edit notes and the next follow-up date, then save. History and schedules persist in the existing Firebase account. Corrected mobiles survive CSV reimports. Reimports match the complete policy-number string, preserving leading zeroes, workflow fields and history; blank cells do not clear existing details, and linked policy lists are combined. Conflicting duplicate rows and malformed dates/amounts block import; identical duplicate rows collapse. Imports are limited to 5 MB / 5,000 rows and save in 100-policy transactions, with safe retry after partial failure. No customer CSV or customer details are checked into this public repository.

The default view is **Active cases**. Saving **Completed** or using **Remove from active list** archives the case without deleting remarks or history. Use **Archived cases** (or **All saved cases + history**) to find it, then **Restore to active list** to reopen it. CSV import defaults to **Replace active list**: after all incoming rows save, absent active cases move to the archive. The preview shows the number to remove. **Add/update only** keeps other cases active. Cases previously archived because they were missing return automatically when their policy number reappears; completed or manually removed cases remain archived until explicitly restored. Matching policies always retain past remarks/history.

Run `node --test tests/lic-follow-up.mjs` and `node tests/lic-follow-up-browser.cjs` for focused coverage. Optionally set `LIC_SAMPLE_CSV` to a local sample file to validate the original 104-policy sample without adding it to Git. Browser fixtures exercise the actual page/storage adapter with synthetic data; they do not establish production Firebase access.

Internal pages use Firebase project `life-by-adichimp` and the same persisted Google account on the site origin. Authentication must finish restoring before protected data loads. Native and React SDK adapters prefer browser local persistence and fall back to IndexedDB. The native Portfolio shares this Firebase session. See [Portfolio implementation](docs/portfolio.md) for import and pricing limitations.

Personal data belongs under `users/{uid}`. Shared Creator and Workday records have explicit owner/editor fields. [Firebase storage notes](docs/firebase-storage.md) contain the path map and recovery behavior; [AI architecture](docs/invincible-ai-phase-1.md) describes the callable/tool boundary.

Legacy task `subtasks` mirrors are still written alongside `steps` for compatibility. Removing that stored duplication requires a planned data migration and verification of all consumers; it is not a source-file cleanup.

## Styles and generated assets

The main Dashboard is the spatial workspace in `react/v2/SpatialApp.jsx`, mounted by the root React router without the older AppShell. Other React modules keep their existing shell; native modules retain their own entry points. Dashboard/orb styles remain in `dashboard.css`, with the spatial shell in `react/v2/spatial.css` and scene layout in `dashboard-guide.css`.

`npm run build` clears generated assets, builds content-hashed entry/chunk/CSS filenames, and refreshes all six HTML loaders automatically. Do not add query versions to the JavaScript entry: lazy chunks must import the identical entry URL. JavaScript is split by page and the shared Firebase SDK; CSS intentionally remains one generated asset to preserve existing cross-page style order. Native navigation is an ES module; every native page must load it with `type="module"`.

Journal contains one active application bundle. Its original React source/build project is not present in this repository. The readable stroke hook adapter controls drawing persistence; recovering Journal's source is required before a complete integration into the main React app. Older bundles remain recoverable through Git history.

`manifest.webmanifest`, `pwa-register.js`, and `service-worker.js` are the main PWA entry points. `reminders/service-worker.js` is a deliberate retirement endpoint for old installations: it deletes only old Reminders caches and unregisters itself. Do not delete that URL while old installations may still request it. Reliable offline app loading and scheduled notification delivery are not verified features of the current main worker.

## Local development and checks

The spatial workspace (formerly V2) is now the main Dashboard at `/invincible/`. The former V1 Dashboard component and generated chunk are removed; its shared hooks and Firebase services remain for other modules. Its Kanban supports saved lane moves, project creation/editing and structured plan imports. Run `npm ci`, `npm ci --prefix react`, then `npm run dev:v2` and open the printed `/invincible/v2/` URL (normally `http://localhost:5173/invincible/v2/`). Do not open the HTML file directly. `npm run build:v2` writes only to `v2-dist/`; `npm run preview:v2` serves that build. See [V2 implementation and stability audit](docs/v2-spatial-workspace.md) for the desktop connected spaces, mobile scope, shared authentication/data boundary and verification. `npm run build` builds the canonical home and existing React module entries. `/invincible/v2/` remains a compatible entry to the same spatial component.

V2 uses an open focus scene: Main Dashboard places one compact project focus, timer and Workspace entry around a large interactive Orb. Nine icon glows on the Orb use the shared navigation registry; the current task opens its project editor from the center. Desktop navigation connects Finance, Dashboard, Workspace, Creator, Voiceover, Images and AI, with the other life tools further left. My Workspace groups its four task statuses into three equal panels. Phones use the same thirteen connected destinations, a compact Apps drawer, previous/next controls and the existing four-lane board. Electric Blue is the default on new devices; Gold and Forest remain selectable in Workspace controls or Profile → Settings. The shared circuit halo stays fixed while pages and their content scroll. V2 scene rules are in `react/src/dashboard-guide.css`; shared dashboard/orb styles remain in `react/src/dashboard.css`.

In My Workspace, drag a card between lanes or use its Move menu. The grip supports touch dragging while the rest of each card keeps normal scrolling. Moves update the existing owner's task status; entering Today atomically adds/activates the next unfinished step in the existing daily plan. Failed saves restore the original lane. Lane moves preserve notes, steps and unknown fields, and do not persist card order within a lane.

Choose **Paste plan** to preview the [custom GPT plan format](docs/plan-format.md), then create a project or append to an existing one. Numbered steps contain checkbox substeps and optional notes. **New project** uses a compact editor; selecting a saved project opens its flowing task workbench, where steps appear as connected spatial nodes and the selected node reveals its title, notes, subtasks, status and completion controls. The workbench supports pan, zoom, node repositioning, fit-to-workflow and a touch-friendly mobile route. Drafts are stored per account on this device until an explicit successful save or discard. Existing-project saves check for concurrent content edits; append transactions read the latest record and retain existing content. Child records are stored in the task's `stepSubsteps` map, keyed by parent step ID, so legacy writers of the parent `steps`/`subtasks` arrays cannot erase them. Parent completion drives the existing project progress; lane status is still controlled by Kanban moves.

`npm run stage:v2` prepares the separate `v2/` publishing directory for a same-origin GitHub Pages preview. The canonical home is deployed by the existing Pages workflow from `master`; the same-origin Firebase session is reused in the same browser profile.

Install dependencies using the checked-in locks:

```sh
npm ci --prefix react
npm ci --prefix functions
```

The Functions deployment targets Node 22. The cleanup checks here also ran under the available Node 24 runtime; deployment compatibility still needs its own Node 22 environment.

```sh
npm run build          # Vite build into react-dist/
npm run check          # local asset references and module navigation loaders
npm run test           # navigation, storage, worker retirement, and backend tools
npm run test:browser   # Garage, navigation, dashboard and reminder browser integration
```

Browser tests need Playwright and Chromium. Set `CHROMIUM_EXECUTABLE` to an installed browser executable when the provided runtime path is unavailable. Browser fixtures use a controlled Firestore adapter, not production account data. Optional live-rule tests use `npm --prefix functions run test:emulator`.

After changing a feature, run the checks relevant to its behavior. Never interpret a mock test or successful build as proof of production Firebase permissions.

The Task workspace shows a Copy button beside Add to today for every open step. It copies that step's complete Working notes text, including line breaks, to the clipboard and briefly confirms success. Copying does not save, edit, or change a step's status. `tests/task-copy-browser.cjs` exercises the shared step view with controlled data, including the Test Runs step, a denied clipboard write, and 320px/393px phone widths. For this change, `npm run test`, `npm run build`, `npm run check`, and the targeted Chromium browser test passed on a GitHub Actions runner. Clipboard behavior in other browsers and a signed-in production session remains unverified.

## Work completed and next steps

The October 3 cleanup removed 15 obsolete files, including seven old Journal bundles, unused pre-React Workday/Reminders scripts and styling, and the unused Today's Plan card. It removed unused focus-queue methods, an unused Garage helper, an unused import/worker constant, and exact duplicate CSS rules. Navigation configuration is shared, old inline navigation copies are gone, ignore rules are centralized, and Dashboard HTML is now a small entry point.

The [code review](docs/code-review.md) records validation and remaining risks. The next work should follow this order:

1. Verify Google-session reuse and read/write/edit/delete access against deployed Firebase with a real signed-in account.
2. Resolve the AI's status-derived focus versus the dashboard's daily queue. Overdue reminders and atomic daily completion are now covered by regression tests.
3. Add conflict handling for simultaneous Creator edits before broadening collaboration.
4. Migrate Garage and Creator into the main React app while preserving paths, record IDs, and saved data.
5. Recover Journal's source and migrate its drawing UI. Route splitting and Dashboard CSS consolidation are complete; remaining pages need their own responsive/style audit.

This cleanup changes code organization and removes unreachable implementations. It does not delete user database records or claim that every remaining product issue is resolved.

## Tablet and reminders follow-up

Overdue reminders have their own visible group. Daily completion reads the latest reminder and atomically marks it complete plus creates one deterministic next occurrence. Repeated completion is a no-op. Completing a missed daily reminder schedules the next calendar day at its original local time, skipping missed dates; historical duplicates are not deleted. Save failures retain the card/form for retry. Loading states appear while auth, routes, tasks and reminders restore.

The responsive browser check uses 24 realistic long-text task records across 14 viewports, including 1024×768, 1180×820, 768×1024, 820×1180, and 320–507px split-screen widths. These are controlled records in Chromium, not actual user data or iPad Safari. Signed-in production permissions and physical-device checks remain outstanding.

## Particle orb rendering

`react/src/FocusOrb.jsx` owns the WebGL renderer and interaction lifecycle; `orb-particles.js` owns the deterministic particle tiers. All three stream families taper from a 3.4-point head to a 45% tail, with a power-curve alpha fade and sampling that tightens with the radius. The globe motion, tilt, breathing, pointer/drag/inertia formulas, palettes, fallback dots, reduced-motion fixed time and `theme` prop remain unchanged.

| Setting | Previous | Current |
| --- | --- | --- |
| Desktop particles | 59,120 | 19,456 |
| Particles at ≤1024px | 55,520 | 14,544 |
| Low-capability desktop / mobile | Same budgets as above | 14,544 / 11,112 |
| Desktop vertex buffer | 1,182,400 bytes | 389,120 bytes |
| Mobile vertex buffer | 1,110,400 bytes | 290,880 bytes (222,240 at low tier) |
| Idle / interactive desktop cadence | 45 fps cap, rAF with skipped frames | 24 / 40 fps target, timer then rAF |
| Idle / interactive mobile cadence | 30 fps cap, rAF with skipped frames | 24 / 30 fps target, timer then rAF |
| Maximum pixel ratio, desktop / mobile | 1.5 / 1 | 1.25 / 1 |
| WebGL antialias | Enabled | Disabled; low-power preference retained |

These orb tiers apply only where the orb is mounted (700px and wider); phones below 700px create no orb canvas or WebGL resources. Low capability means a reported `hardwareConcurrency <= 4` or `deviceMemory <= 4`; absent values do not force that tier. Cadence figures are scheduling targets: display refresh and device load can lower actual fps. Static GL state is initialized once and projection/viewport/point scale update only on resize. Context restoration rebuilds program/buffer/state while keeping interaction and time state. Visibility and intersection pause both scheduling stages; unmount removes observers/listeners and releases GPU resources.

`npm run test:browser` includes `tests/focus-orb-browser.cjs`, which records before/after cyan/emerald/gold screenshots at 280, 480 and 800 CSS pixels with reduced motion and fixed shader time 8. The baseline defaults to PR #59's merged commit; `ORB_BASELINE_REF` can select another baseline, and `ORB_CAPTURE_BASELINE_ONLY=1` captures just that baseline. Comparison images and counts are in ignored `.test-output/orb/`. Browser checks cover paced idle/hover and mobile interaction, context loss/restoration, resize/DPR, drag/inertia, low tiers, reduced motion, offscreen/document visibility pause and unmount cleanup. These are Chromium software-rendering checks, not real-device power, battery, total-memory or Safari measurements.

## Creator Studio storyboard

In New Content, paste the complete recording narration into **Full voiceover**. Use **Storyboard → Paste a table from ChatGPT** for tab-separated columns **Voiceover, Visual/Animation, Assets, Duration**. Headers may be included (and reordered); without headers, use that exact column order. Quoted cells support multiline text. Preview the table, then append the shots or explicitly replace existing shots. Invalid columns/durations are rejected before changing any shots.

Tables headed **Visual / Animation**, **Assets Required**, and **Timeline** also work. A range such as `4–11s` becomes a seven-second shot and remains visible as its source timeline. Pasting a complete table immediately shows a preview and an import button; the shots are added only after you choose that button. If you pasted the table into Full voiceover, use **Preview it as shots** beside that field. The table stays there while you review; after you add the shots, its Voiceover column becomes the separate full narration. The project page's advanced import accepts the same four-column table as well.

In **New Content**, adding reviewed shots puts them in the unsaved form. The footer stays visible as you scroll, shows the shot count and total duration, and has **Save and open project**. Enter a working title and use that button to save the project. Once the project opens, later storyboard edits use the project's automatic save flow.

On the project page, **Scenes** is the main workspace. Paste the four-column table there; an empty project opens the paste panel automatically. Each scene keeps its voiceover, visual plan, assets and duration together. Open **Scene production** below that plan to edit Character, Image and Video prompts. **Draft prompts from plan** fills blank prompts using that scene's Visual/Animation and Assets plus the shared visual settings; it leaves written prompts alone. The focused scene view and asset tracker remain one click away. If Full voiceover is blank, imported shot narration creates a continuous recording script. Full voiceover and visual settings stay editable below the scenes. The old plain-script quick split sits under **Have only a plain script?**; importing a completed prompt table is under **More tools**. **Copy generator brief** uses the current shot plan without changing shot order or timing.

Every shot can be edited, added, removed or moved with the arrow buttons. Desktop shows four planning columns; phones stack the fields into shot cards. Saving opens the project workspace, where the same scenes remain editable and autosave. Full narration, production notes, workflow stages, advanced prompt import and asset tracking remain available. Pasting directly into the storyboard leaves an existing full narration unchanged.

Run `node --test tests/creator-storyboard.mjs` for import/compatibility tests and `node tests/creator-storyboard-browser.cjs` for the controlled storage/browser workflow. The latter is also part of `npm run test:browser` and accepts `CHROMIUM_EXECUTABLE`, or uses Playwright's installed Chromium.


## Creator production workbench

Open a content project to use **Storyboard**, **Production**, **Assets** and **Overview**. Paste a four-column TSV or six-column Markdown table into Storyboard, review column mapping and every row, then append scenes. Exact duplicates are skipped. Assign multiple production methods, switch to Blender or AI Video queues, and group Blender scenes under one animation project with shared file/resources and modeling/animation/rendering flags. Editing includes scenes needing final assembly. Producing an asset never completes its scene automatically.

Assets keeps file/URL metadata with scene and animation-group associations. Overview shows required work and a chronological script derived from narration; full-script edits are applied to scenes only after a review. Existing project scripts, hooks, notes, sharing, focused prompt editing and asset links remain available. Details and storage constraints are recorded in [Firebase storage notes](docs/firebase-storage.md).

Run the repository checks and Creator browser suite: npm run test, npm run build, npm run check, npm run test:browser. CI runs these for Creator changes. Signed-in Firebase access needs separate verification.

Recorded voiceover timing can be pasted in an optional final **Timestamp** column. For the planning TSV use `Voiceover`, `Visual / Animation`, `Assets Required`, `Timeline`, `Timestamp`; prompt Markdown tables may append Timestamp after Video Prompt. Example audio timing: `00:31.250–00:40.800`. This stays separate from the planned Timeline and is editable beside scene narration. Creator stores the supplied timing exactly; it does not analyze or align the audio itself. Existing tables without Timestamp still work.


### Direct Creator scene completion

Use **Complete** at the bottom right of the active scene, or select **Completed**, to finish a scene immediately. Asset links/uploads, task flags, narration readiness and checklists are optional bookkeeping, not completion gates. Completed changes to a **Completed** button that can reopen the scene. Task and shared-asset states remain independent; finishing Blender work never finishes a scene automatically. The existing project autosave and recovery draft persist the decision. Project progress counts completed scenes and remaining tracked work without requiring already completed scenes to be backfilled.

### Free dashboard and saved ideas

Drag the main dashboard background or swipe to pan in any direction. Wheel moves the camera; Ctrl-wheel, pinch or the compact +/− controls zoom it. Home returns to the starting view. Select an area, choose **Save area**, then add a title and Future idea, YouTube idea or custom category. **Ideas** reopens saved images and notes, downloads a capture, or returns to its camera view. Only an explicit save writes a new idea. Today’s Plan is accessible in the orb centre on desktop and mobile and uses the existing queue.

Journal’s drawing toolbar now has consistent icons, a 24-colour palette plus custom colour/hex entry, width and opacity previews, separate pen/highlighter preferences, and adjustable whole-stroke/area erasers. Existing handwriting, selection, undo/redo, Pencil guard and stroke syncing remain. Run `node tests/journal-tools-browser.cjs` for the controlled settings/renderer checks.


## LIC workspaces — October 28, 2026

The LIC home at `lic/index.html` has three entry points: **My Follow-ups** for staff service cases, **Customer CRM** for customer/policy details and premium dates, and **Agent Tools** for plans and sales presentations. Existing follow-up records and Bima Platinum URLs remain intact. The CRM is not a customer login portal. Agent Tools is a navigation area for the agent's work, not a new account or sharing permission.

CRM uses shared Invincible sign-in and private `users/{uid}/licCustomers` documents, separately from staff follow-up records. Add a customer with contact details, date of birth, notes and up to 50 policies. Each policy stores its number as text, optional plan, premium and next due date. Views show overdue, due today/next 30 days and missing dates, using India's calendar date. Premium dates are manual; no LIC billing lookup, automatic payment status, notifications or automatic next-date advancement is implied. Editing a policy's next date updates the CRM after payment.

Saving is explicit. Transactions preserve unknown fields, reject stale revisions, and retain one mutation ID for retry after uncertain acknowledgements. Failed saves keep the form; switching accounts clears records/drafts and stops listeners. Staff imports never populate CRM automatically. No Firebase project, rules, auth configuration or existing stored records are migrated.

## Workday office cases — October 31, 2026

Workday now opens a private LIC office case list. The existing report tool is preserved under **Report Generator** (`workday/?view=reports`), with its original data paths, drafts, routines and sharing behavior. Cases and reports stay separate.

Create a task, policy/name reference, note or photo; a title is optional for quick capture. Set High/Normal/Low priority and Open/In progress/Waiting/Completed status. Search combines with status and priority filters. Reopen a case to append dated notes and photos; completed cases remain available in the Completed or All cases filter. Mobile offers Take photo and Add photos. Photos are JPEG-compressed for online saving; inspect document readability before relying on a saved copy.

Cases use owner-only `users/{uid}/workdayCases/{caseId}` with append-only notes and compressed photos in `entries/{entryId}`. Each photo has its own document (data URL capped at 750,000 characters); no Firebase Storage bucket or new rules deployment is needed. Up to six photos can be added per save, with further batches later. Metadata and that save's entries commit atomically. Revision checks reject concurrent edits, stable operation IDs avoid duplicate acknowledgement retries, and failures retain the open form/photos. Unsaved forms are not a cross-reload draft store.

Run `node --test tests/workday-cases.mjs` and `node tests/workday-cases-browser.cjs`. Browser fixtures exercise actual case components/storage against synthetic Firestore and do not establish deployed Firebase permissions or a physical phone's camera behavior.

Workday now uses LIC blue and yellow while retaining the connected-dot background and compact layout. Each successful creation/save appends an automatic activity entry with a server timestamp in the same transaction as the case changes. Blank-note saves are logged too; failed saves and acknowledgement retries do not add duplicate events. Existing cases display their recorded creation time without a background migration. Cards show the latest saved date/time on phones as well as desktop.

The approved orb logo is shared by React, spatial and native page headers through `shared/branding.js`, including mobile. The in-app header is distinct from the browser-managed installed launcher icon. Reinstallation is not needed for header changes; these arrive with the published web app.


App pages and headers use `shared/app-theme.css` for a black canvas with module-specific accents and neutral surfaces. Workday retains LIC blue/yellow and the connected dots. The approved logo is shared by native/React headers and loading states. Manifest icon URLs are content-versioned to prompt browser update detection; installed-app name/icon changes can still require **Review app update** approval in Chrome. Reinstalling is not needed to fix an in-app header.

The small app icon uses a simple vector blue I and gold ring. Browser/header marks use the SVG; 32/180/192/512px PNG and maskable PNG are rendered from the same source for installed app compatibility.

### LIC Agent CRM

LIC opens Agent CRM beside the independent My Follow-ups module. The CRM reuses
Invincible's Google login and saves directly through the existing Firestore Web
SDK. Due/verification views are calculated when the page opens or resumes;
WhatsApp sending stays manual. No CRM Cloud Functions or scheduler are needed.
Personal workspaces reuse existing owner-only storage. Apply the precise
workspace/invitation rules in `firestore.rules` once to enable shared workspaces;
shared creation stays disabled until those permissions are available. Existing records are preserved. See
[architecture, validation and limits](docs/lic-agent-crm.md).

## LIC cash counter

Share `cashier/` for standalone access. Guest mode starts immediately on first use without Firebase. Entries, drafts and closed sessions stay in that browser profile until site data is removed, subject to storage limits. Load online first. Use separate browser profiles on shared devices. Sign in opens Google mode using Invincible’s Firebase account. Cashier remembers the chosen mode. Account → Use guest mode keeps Google signed in. Sign out also ends the shared Invincible login. Copy guest history explicitly copies selected completed sessions and preserves originals. Entries → Session history reopens prior sessions. Browser fixtures cover mode restoration, archived entries, sign-out and guest draft recovery. Production permissions require a signed-in check.

LIC → Cashier opens `lic/cashier/`. The cash-counting screen stays visible. Tap Add premium to open the compact keypad, choose Add another for multiple premiums, and Add & done to return. Back preserves an unadded amount for later; Save & Next stays disabled until that amount is added or cleared. Save & Next returns to the main screen with Add premium highlighted. Tap any denomination to open the shared keypad, use +1/+5/+10/+50/+100 for bundles, or tap the inline minus/plus controls. White is the default. The header theme switch saves a device preference. To Collect and Return sit side by side below the note rows. Tap Return to enter the actual mix or confirm the suggested denominations. Overpayments require explicit confirmation before Save & Next; any subsequent cash edit invalidates that confirmation. Short payments and change mismatches block Save & Next. Stock warnings allow saving and retain negative expected counts until reconciled.

Save & Next writes the next draft and pending entries together to device storage, scoped to account and counter. Signed-in Firestore sync runs in order using stable IDs. Keep pending entries on the original device and retry before closing. In Google mode, starting a counter and final settlement need connectivity. Only use one device per drawer. A changed local draft in another tab requires reload. Entries supports corrections and voids with prior values retained. Drawer movements and exchanges affect expected cash separately from collections. Enter actual counts at close, review discrepancies, then print or share the report.

Tally cash reconciles LIC net collections with the current physical drawer, including skipped transactions. The displayed collection total uses the last LIC tally plus subsequent recorded collection changes; raw entry totals remain available under reconciliation details. It updates the counter balance and stores the latest reconciliation, with variance and cumulative tally adjustments separate from opening cash and actual drawer movements. No customer entry or transaction serial is created. Optional physical denomination counts replace estimated stock; total-only tallies keep any unallocated difference separate from the note counts.

Install Cashier from `cashier/` and LIC Workspace from `lic/` using their separate manifests and Install buttons (or the browser's Add to Home Screen option). Invincible's existing app identity remains unchanged. Cashier precaches its guest shell after an online visit; LIC requires connectivity for account data. The Pages stage fingerprints each app and stamps its service worker on relevant releases. Update prompts activate the waiting worker on request. Changes never clear browser data or other app caches. Signed-in Cashier startup and account sync still require connectivity.

Focused verification uses `node --test tests/lic-cashier.mjs` and `node tests/lic-cashier-browser.cjs` with controlled Firestore fixtures. These do not verify production permissions.

## Map Editor production standard — every video

All agents and contributors must read the [permanent Map Editor production standard](docs/map-editor-production-standard.md) before map work. It applies to every topic: NASA imagery, sourced country/flag/border overlays, readable geographic labels and rounded cards, deliberate camera/routes/terrain animation, audio-derived timing and genuine frame-by-frame exports. It preserves the existing Map Editor and distinguishes project drafts from verified final video. The repository's Antigravity rule is always-on; project-specific briefs remain separate.

## Historical Creator production — Phase 1 draft

Creator's existing workbench now includes **Maps** and **Clips**. Maps supports sourced events/GeoJSON, scene-linked camera/timing, local voiceover preview and real-time WebM export. Clips groups adjacent storyboard scene IDs and retains prompts, keyframe references and versioned manual video assets. Map projects use the main visual editor; obsolete standalone demos and sample-project buttons have been retired. React, Firebase auth, existing paths and import columns remain unchanged.

[Architecture, official Kling feasibility and remaining work](docs/creator-history-phase1.md) distinguishes implemented behavior from unfinished territorial geometry, live OAuth/account verification, paid generation, full sequence export and P4 integrations. No production deployment or billed generation is included. Run `node --test tests/creator*.mjs`, `npm --prefix functions test` and `node tests/creator-history-browser.cjs` (Playwright Chromium required). MapLibre's pinned local files regenerate with `npm run vendor:creator-map`.

## Unified Video Studio (Phase 1 review branch)

Open a saved Creator project and choose **Video Studio** for a separate, opt-in
video draft. Import reviewed structured JSON, reuse image assets, configure brand
intro/outro templates, upload original MP3/WAV narration, scrub the common timeline
and export 1080p portrait/landscape MP4 with feature-detected audio encoding.
Existing Creator projects, Map Editor and LIC pages retain their own behavior.
Drafts/presets/media are account-scoped **on this device**, with explicit save;
JSON carries references rather than media bytes. No automatic cloud migration.
See [workflow, schema and verification limits](docs/unified-video-studio-phase1.md).

## Reusable Map Editor artwork

See [creator/asset-libraries/README.md](creator/asset-libraries/README.md) for named, importable collections. Historical Army & Commanders v1 includes 19 commander, infantry, cavalry, elephant and artillery PNG references for reuse across projects.

## Clean unified Studio composition

Saved Creator projects now open in Studio, with Script and Assets one click away.
The review branch adds map/battlefield/image/video assembly, focused scene editing,
multiple voice/music/effect tracks and deterministic portrait MP4 composition.
See [workflow, compatibility and actual export evidence](docs/unified-studio-composition.md).

## Jeevan Lakshya Plan 733

LIC → Plans retains the existing `lic/agent/` route and opens either Jeevan Lakshya or Bima Platinum presentations/calculators. Plan 733 uses the shared, brochure-verified `lic/jeevan-lakshya/benefits.mjs` model. Exact ₹2 lakh annual brochure samples are retained; other base premiums use a candidate rate matrix and are indicative until confirmed with LIC. Three anomalous cells require an LIC quotation. Future bonus assumptions default to zero and remain separate from contractual benefits. See [verification and scope](docs/lic-jeevan-lakshya.md).

