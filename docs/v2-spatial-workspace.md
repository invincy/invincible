# Invincible V2: spatial prototype

## Current workspace — Electric Blue, 12 December 2026

The historical prototype notes below are superseded by the current shared
desktop/phone shell. Both widths use the thirteen destinations in
`shared/navigation.js`; phones no longer switch to a separate two-region app.
The phone dock provides Home, Work, Apps and previous/next controls. Apps opens
a labelled icon grid. Native pages keep their existing runtimes and URLs inside
the same account-keyed connected frames. Visited drafts survive navigation;
account changes still tear the frames down. Edge swipes change spaces without
claiming maps, fields, draggable items or horizontally scrolling editors.

`shared/visual-theme.js` owns the default Electric Blue and the existing saved
theme/motion keys. Explicit Gold/Forest choices remain valid. Workspace controls
and the shared Profile → Settings dialog expose all themes on phones and PCs.
The shared backdrop owns one SVG whose ring and circuit endpoints use the same
viewport geometry. Resizing cannot stretch the circle or leave disconnected
traces. Embedded documents hide their duplicate backdrop/navigation, so scrolling
and page changes leave the parent background stationary. Reduced motion and
hidden-page pausing apply to the circuit animation.

Phone Dashboard shortcuts form compact icon squares above the focus, reminders
and session content in one vertical scroll. The current priority can be completed
once, within the focus area, rather than repeated in Reminders. The desktop halo
keeps its open composition; Gold's desktop sizing no longer depends on a browser
reporting a fine pointer. The native and React routes share compact translucent
surfaces. Garage metrics are flat readings; Portfolio uses the selected blue
palette; Creator's Open action no longer stretches across an empty row. Repeated
page labels, taglines, routine sync messages and navigation instructions recede.
Journal's drawing surface, LIC artwork, policy calculations and recordings retain
their existing implementations.

Verification and known baseline limits are recorded in
`docs/ui-ux-design-system.md` under the Electric Blue release.

Baseline: `master` at `3579614` (PR #64). Branch: `codex/invincible-v2-spatial-prototype`.
This is the initial two-region technical prototype, not the completion of all six phases.

## Run the actual application

From the repository root:

```sh
npm ci
npm ci --prefix react
npm run dev:v2
```

Open **http://localhost:5173/invincible/v2/**. Use the URL printed by Vite if that port is occupied.
Do not double-click the HTML source or build output: ES modules and the existing Firebase auth adapter require an HTTP origin.
The entry document has a dark startup screen and explicit recovery text for missing modules, slow startup or a file URL; it does not leave an empty white document.

For a production-build preview:

```sh
npm run build:v2
npm run preview:v2
```

The default preview URL is **http://localhost:4173/invincible/v2/**.
The source entry is `react/v2/index.html`; the separate Vite config emits only to ignored `v2-dist/`.
V2 does not run the V1 asset-cleaning/HTML-sync scripts or register a service worker.
No V1 generated assets, HTML loaders, routes, workers, Functions, Firebase config or rules are changed.

### Published same-origin preview

GitHub Pages currently publishes the root of `master` at `https://invincy.github.io/invincible/`.
`npm run stage:v2` generates a separate, checked-in `v2/` directory for a preview at `https://invincy.github.io/invincible/v2/`.
This command only builds local publishing files; it does not merge, push to master, change Pages settings or deploy.
CI rebuilds those files, checks that they match the source, and runs the V2 production smoke checks against that exact package.

On the existing origin, V2 uses the same Firebase project, default app and browser-local auth persistence as V1.
It should reuse a restored V1 session **in the same browser profile**. A session in Chrome is not automatically available in the Codex in-app browser, even on the same URL.
PR #65 was merged after explicit publication approval and deployed at the existing `/invincible/v2/` route. The user's subsequent signed-in screenshot confirms the connected Dashboard renders on that origin. Automated checks still use controlled records, not the user's account.
No Firebase domain authorization was changed.

Authentication uses the existing `AuthProvider`, default Firebase app and persistence policy, which in turn use `shared/firebase-config.js` for `life-by-adichimp`.
Localhost has its own browser session, separate from the production origin; using the same Firebase project does not transfer a Google session across origins.
No new credential or project is needed. If Firebase reports an unauthorized preview domain, obtain approval for that specific domain before changing its authorization. No domain change was made here.

## What works

- Main Dashboard immediately followed by My Workspace in a real horizontal overflow canvas.
- Free stopping at arbitrary offsets; adjacent regions remain visible together. No CSS scroll snap or page-switch animation.
- Native horizontal trackpad/wheel and touch input, scrollbar, direct navigation, keyboard arrows/Home/End on the canvas.
- `#dashboard` and `#workspace` direct links, browser back/forward and exact fractional-position restoration within history; viewport resizing preserves that position.
- Independent vertical region scrolling. Lazy region chunks mount when their region is visible or within a 20% viewport margin. Region shells retain their position; shared data, timer and inspector selection live above transient content. With only two adjacent regions, both may be nearby and mounted together.
- One existing, unchanged `FocusOrb` renderer: prominent in the Dashboard, compact in the reserved header space elsewhere. Cyan/gold/emerald, hover/drag/inertia, reduced motion and cleanup remain in the existing component.
- Task lanes for Backlog/In Progress/Today/Completed with saved drag/drop and Move-menu actions, active mission, next action, saved working notes inspector and a step-based project journey.
- My Workspace uses the same task summary, journey and timer state through a small widget registry; it does not copy business records.
- The V2 timer uses a deadline and account-scoped session storage. It survives region navigation and reload, without marking any task complete or recording a business-data write. It is not synchronized with V1's timer.
- Startup/auth/loading/empty/error/cached-data states, retry, sign-out cleanup and account-keyed component lifetime.

The writable `DashboardPage` is not mounted in V2: its `useTodayPlan` seeds a daily plan and other effects write records. The V2 presentation reuses its authoritative task/step/progress model and existing Orb instead. Its daily-plan resolver mirrors the existing active-item rule, without falling back to fabricated task-status focus after a plan is loaded. Only explicit Kanban moves write records through the separate `move-task.js` action; mounting V2 still performs no business writes.

## Data and safety boundary

The only business reads are:
- `users/{uid}/tasks`
- `users/{uid}/dailyPlans/{local-date}`

Reads begin only after the existing AuthProvider restores a user. Listeners unsubscribe and ignore late callbacks when disposed; changing UID replaces the whole signed-in subtree. Listener failures clear the affected records. Retry reconnects both sources. The local date is checked on focus and every 15 seconds for daily-plan rollover.

Explicit Kanban moves transactionally update `status` and `updatedAt` on the existing task. Moving into Today also merges the current local day's plan, preserving existing items and activating the next unfinished step (or the task when no step is available). A missing task is rejected rather than recreated. Other lane moves leave plan items and task steps intact, matching V1's lane semantics. There are no automatic seed writes, callable requests, migrated IDs or copied production records.
The in-place project editor now supports explicit title, description, notes, parent-step and substep saves. The plan importer previews structured text before creating or appending. Draft recovery, content-conflict checks and idempotent append/create transactions are described below.
Layout editing and layout persistence are not implemented; no layout records are mixed with tasks.
Orb theme reuses the existing local preference key. Timer state stores only duration/deadline, under a separate per-account V2 key.

## Foundation stability audit: unresolved on this baseline

| Risk | Source evidence | Gate before enabling V2 writes |
| --- | --- | --- |
| Creator concurrent overwrites | `creator/project.js` saves whole project fields/scene arrays with `setDoc`; local drafts do not perform revision conflict checks | Revision-aware transactions and explicit conflict handling |
| Workday lost updates | `react/src/WorkdayPage.jsx` persists whole arrays and performs automatic carry-forward writes | Operation-based transactions against latest server state |
| Task drafts lost after reload | `react/src/TaskPage.jsx` keeps pending edits in refs; Dashboard NewTask keeps form state in memory | Durable account/document drafts, retry and conflict recovery |
| Timer reset across V1 navigation | `react/src/DashboardPage.jsx` owns seconds/running in component state | Shared timer service and a deliberate V1/V2 session contract |
| Dashboard/AI focus mismatch | Dashboard follows dailyPlans; status-based AI tool focus remains documented in `docs/code-review.md` | One shared active-focus resolver across client and tools |
| Legacy step-field truncation | `stepFields` preserves fields in steps but maps the legacy subtasks mirror down to text/done | Lossless compatibility and round-trip tests before any write/migration |

The initial V2 read-only boundary avoided these writes. Current V2 task editing adds durable account-scoped drafts, explicit save/retry, transactional content-conflict checks and a child-data map compatible with legacy parent-array writers. The legacy step mirror retains its existing extra fields during V2 edits. These targeted changes do not close the broader V1/Creator/Workday findings above. Completed projects are excluded from V2's active focus even when their saved step reference is unfinished.

## Verification (2026-10-13)

- `npm run test`: 19 frontend/domain tests (including six V2 regressions) and eight backend tests passed.
- `npm run build:v2` and `npm run check`: passed. V2 startup includes the existing Firebase SDK, approximately 591 KB before gzip / 155 KB gzip; Vite reports the large-entry advisory. Region chunks load separately.
- V1 `npm run build` and `npm run check`: passed in an isolated scratch copy so the working branch's V1 generated assets and HTML loaders remain byte-for-byte unchanged.
- V2 browser integration: Chromium and Firefox passed horizontal wheel scrolling, free 43% stopping, simultaneous adjacent regions, resize preservation, direct navigation, keyboard focus, back/forward/reload, shared timer/reload, live read updates, read-only notes, error/retry, account switching, sign-out, single Orb canvas and actual production-bundle anonymous auth startup.
- Responsive coverage: 320×640, 393×852, 768×1024, 1024×768 and 1440×900. Captured and inspected phone, desktop and between-region screenshots.
- Chromium simulated touch swipe passed. This is not physical-device testing.
- Existing Garage, native navigation, Dashboard/reminders (14 viewports), Orb and Task copy browser suites passed. The Orb harness needed Windows path normalization; one concurrent-run cadence assertion measured 24 frames against a 25-frame lower bound, then the isolated rerun passed unchanged assertions.
- Existing Orb regression covers 18 fixed-time renders, palettes, particle tiers, motion, drag/inertia, context loss/restore, DPR/resize, visibility pauses and GPU cleanup.
- Test fixtures use controlled records and **never production data**. Signed-in production Firebase permissions, real Google session reuse, Safari/iPad, actual-device animation/power behavior and cross-device data synchronization are unverified.
- Existing locked React/Functions dependencies report audit findings; no unrelated dependency migration or backend change was attempted. Functions tests ran under local Node 24, while deployment targets Node 22.

The first remote Node 22 run passed unit/backend, build, reference and V2 Chromium/Firefox checks. The existing Orb regression failed because the CI runner reported a low-capability tier while the test expected the desktop tier. Its desktop fixture now explicitly supplies 8 cores/8 GB; the separate 4-core/4-GB fixture continues to verify the lower tier. Production Orb code and particle budgets are unchanged.

Cadence assertions now check the requested 24/40/30 fps scheduling delays, ongoing rendering and upper frame-count bounds, rather than requiring a minimum achieved frame rate from the test machine. Local execution of the updated Orb regression and both browser engines against the exact `v2/` publishing package passed. Rendering throughput and battery use still require real-device verification.

Reproduce:

```sh
npm ci
npm ci --prefix react
npm ci --prefix functions
npx playwright install chromium firefox
npm run test
npm run build:v2
npm run check
npm run test:v2:browser
```

For the older browser suites on Windows, set `CHROMIUM_EXECUTABLE` to the installed Playwright Chromium executable before `npm run test:browser`.

## Remaining phases

1. Resolve shared persistence risks and verify authenticated production access before allowing V2 business writes.
2. Extract shared Dashboard controls behind stable state services; retain all V1 functionality.
3. Workspace editor: drag handles, keyboard reorder, responsive positions, resize, compact/standard/expanded views, minimize/remove, restore defaults and separate layout persistence.
4. Integrate dedicated React module regions incrementally, then native modules. Do not mount every heavy module at once.
5. Preserve Journal's functioning bundle until source/parity is recovered, and preserve Portfolio's external Apps Script integration.
6. Add AI/Orb access and project resumption only through the existing authorized backend; no new API keys.
7. Physical-device, Safari, signed-in integration and performance verification.

The initial publication was approved separately. Rules, account data and the backend remain unchanged.

## Dashboard proportions correction (2026-10-13)

The initial mission section and stacked timer/journey cards placed the Kanban below the first screen. The Dashboard now places its compact timer beside the mission and Orb, with a slim journey progress strip. At desktop heights of 700px or less, timer and journey share the right column. Phones place the timer in a single row and prioritize the board before the journey. Long mission, action and card text is clamped; full task content remains available in the inspector. The new View milestones action opens that same inspector. My Workspace retains its expanded widgets.

All layout changes are scoped to V2 in `react/src/dashboard.css`. Verification passed: 19 frontend/domain and eight backend tests, site-reference check, V2 publishing build, isolated V1 build/check, and existing Dashboard/reminders browser checks over 14 viewports. V2 Chromium and Firefox checks cover 320×640, 393×852, 768×1024, 1024×768, 1280×600, 1366×768, 1500×674, 1870×842 and 1440×900, including long titles. They assert the full first card in all four desktop lanes is visible before scrolling; larger phones show the first two cards, while the smallest phone shows headings and the start of each card. Navigation, touch, timer, milestone inspection and account isolation still pass. Screenshots were inspected. Actual account contents and physical devices were not manipulated or retested.

## Coherent Spatial Workspace Redesign (2026-10-14)

Redesigned the frontend composition and visual hierarchy across both Main Dashboard and My Workspace into a unified, polished spatial environment:

1. **Integrated Cockpit Composition**:
   - Replaced disjointed cards with a harmonious 3-column cockpit:
     - **Left Column**: Active Mission card with clean daily plan context, next action badge, direct "Resume work ↗" trigger, and integrated Project Journey with a compact progress track and "View milestones" inspector trigger.
     - **Center Column**: Dedicated Focus Orb stage (`.v2-orb-stage`) with subtle aperture ring, centered 3D living Orb, and an interactive theme switcher (`◐ theme · change theme`) responsive to column width.
     - **Right Column**: Compact Focus Session timer with status indicator dot, crisp high-contrast golden tabular numerals (`24:59`), and accessible Start/Pause and Reset controls.
2. **First-Screen Kanban Board**:
   - Four distinct lanes (`Backlog`, `In progress`, `Today`, `Completed`) with status badges and restrained status color accents (cyan, gold, emerald).
   - High data-density task cards with progress tracks, step counters, and clean typography.
   - All 4 lane headers and top task cards remain visible simultaneously without scrolling the outer canvas across standard 16:9/16:10 displays (1440×900, 1920×1080, 2560×1440) as well as constrained laptop viewports (1280×600, 1366×768, 1500×674).
   - Long task lists scroll independently within `.v2-lane-cards`.
3. **Dedicated Mobile & Tablet Compositions**:
   - **Mobile (≤ 600px)**: Active mission and compact Orb anchor share row 1 side-by-side, followed by a streamlined full-width timer bar in row 2, and 2-column Kanban lanes in rows 3-4 so task cards are reachable before scrolling.
   - **Tablet (601px - 1000px)**: 2-column header adapting mission/journey and Orb alongside a horizontal timer strip and 4-column board.
4. **Coherent My Workspace Region**:
   - Consistent visual architecture, typography, and card treatments with Main Dashboard.
   - Detailed milestone roadmap with step-by-step progress, completion statuses, and expandable task details.
   - Pipeline overview showing task distributions across all four workflow stages with status badges.
   - Shared timer state and real-time synchronization between regions.
5. **Verification**:
   - Passed all 19 domain and 8 cloud function unit tests (`npm run test`).
   - Passed full browser suite (`npm run test:v2:browser`) in Chromium and Firefox across 9 viewports (320×640, 393×852, 768×1024, 1024×768, 1280×600, 1366×768, 1500×674, 1870×842, 1440×900).
   - Verified free horizontal stopping, region seam alignment, history restoration, keyboard navigation, and production auth gate.

## Orb-as-guide focus scene (2026-10-14, review branch)

This branch replaces the cockpit described immediately above. Main Dashboard now shows one mission, its next saved action, project progress, a focus timer and a direct route to My Workspace as separate foreground fragments around the existing interactive Orb. The Orb is one fixed renderer aligned with a responsive anchor and remains draggable; horizontal wheel input over it still moves the continuous canvas. The four-lane Kanban board is in My Workspace, where task selection opens the same read-only notes and steps inspector. The Workspace also retains the shared journey and timer.

The desktop focus scene uses viewport-aware Orb sizing and positions the fragments without enclosing panel outlines. Long project titles clamp visually while their full text remains in the saved-work inspector. At widths of 900px and below, content follows a vertical tablet/phone composition; phone screens show the Orb first and can scroll vertically. The board uses four columns on desktop and two on narrower screens, with internal lane scrolling. These are deliberately different layouts for different ranges, not separate pages or duplicate data sources.

Source: `react/v2/DashboardRegion.jsx`, `react/v2/KanbanBoard.jsx`, `react/v2/WorkspaceRegion.jsx`, `react/src/dashboard-guide.css` and `react/v2/spatial.css`. Unused V2 cockpit rules were removed from `react/src/dashboard.css`; the V1 rules before that section remain intact. The staged `v2/` assets are review output only and have not been deployed.

Validation: `npm run test:v2`, `npm run test`, `npm run build`, `npm run stage:v2`, `npm run check`, `npm run test:browser`, and the staged V2 Chromium/Firefox browser suite passed. The V2 suite covers 320–2560px widths, short 1280×600 viewports, live fixture updates, history, account isolation, timer continuity, direct Orb dragging when WebGL is available, the non-WebGL fallback and zero writes. Fixture screenshots were inspected. This does not establish visual parity with the illustrative reference, physical-device performance or production Firebase permissions; those need later review.

### Focus hierarchy and space navigation revision

The first review showed repeated copy around the active project and an Orb that was still too small. The Dashboard now keeps project title, next step, one Resume action and a compact progress readout in a single left cluster. It removes the second notes/milestones actions and explanatory copy. Desktop Orb anchor sizing rises from a maximum of 520px to 780px (150%); narrow screens use a separate viewport-aware cap. The Orb may extend behind the foreground content while navigation and account controls stay above it.

At that review stage, the top navigation was the only visible map: two labeled space destinations with an active node and underline. The duplicated region headings were visually hidden for semantics, and navigation focus moved to the active visible link. The footer explained sideways exploration. My Workspace used one short title above its board. Chromium/Firefox responsive checks covered the enlarged Orb, task inspection, history/focus behavior and the unchanged read-only data boundary. The Dashboard map introduced below supersedes that two-destination wayfinding concept.

## Floating-islands navigation (2026-10-14)

The Main Dashboard now serves as the entry map. Three stable, named islands (Create, Organize, Grow) connect to the pulsing Orb with fine paths. Selecting or scrolling toward an island reveals three connected page points; scrolling outward, pressing Escape, or choosing Back to map restores the overview. Mobile/tablet use tap targets and a vertical destination list instead of trapping page scroll. The Orb renderer is still singular; V2 disables rigid spin and drag rotation so spatial points stay visually stable while particle/hover motion remains. V1 keeps the original Orb behavior.

Each point takes its label and URL from `shared/navigation.js`, so it opens an existing page rather than a placeholder. The same-origin pages currently use their existing V1 runtimes; Portfolio opens its external origin in a new tab. A brief approach transition precedes same-origin navigation, and browser Back returns to the V2 dashboard. This is a first navigation layer, not a migration of those modules into V2 or a continuous camera through their interiors. My Workspace remains the separate working view with Kanban and existing widgets, not an island on the map. Widget arrangement and pinning are future work.

The new `ConstellationNav` contains only the spatial groupings; the shared navigation registry continues to own page identities and links. No account records, Firebase paths, rules, backend functions, or write permissions changed. V2 remains read only. Verification: V2/unit/backend tests, V1 and V2 production builds, site reference check, V2 Chromium/Firefox browser suite, and the V1 browser suites passed with the installed Windows Chromium path. Browser checks cover named destinations, actual link URLs, wheel approach/return, 320–2560px layouts, phone branch reveal, reduced motion, task/timer continuity and zero writes. Signed-in production permissions, physical-device motion/performance and Safari remain unverified.

## Page glows on the Orb (2026-10-14)

The three grouped islands and the lines drawn from the Orb center have been replaced with nine soft page glows. Their labels and URLs come directly from `shared/navigation.js`; Dashboard is the home view and My Workspace remains separate. The points sit at varied positions on and partly across the irregular Orb silhouette. The active task title is a central button that opens the existing read-only inspector. Same-origin page links retain the brief travel overlay before opening their existing runtimes; Portfolio still opens in a new tab. This is not yet a continuous camera zoom into page interiors.

V2 adds a denser particle field to the existing Orb renderer without changing V1's default density. Each page glow now contains a small semantic line icon, with no surrounding button ring. Pointer movement anywhere on the page gently influences the V2 Orb, while its shader motion continues without pointer input. A separate low-density 2D canvas adds slowly drifting background particles and faint lines only when they pass near each other. It stops animating when hidden or when reduced motion is preferred. The Orb remains a single WebGL canvas and keeps its fallback; no Firebase paths, permissions, account records or backend functions changed.

Verification uses the V2 Chromium/Firefox browser suite to check all nine links, varied marker positions, the central task inspector, removal of route-line elements, one background canvas, responsive layout, page travel, account isolation, and zero writes. Fixture screenshots were inspected at laptop, desktop and phone widths. Physical-device performance, production sign-in and Safari remain to be checked.

## Writable Kanban lanes (2026-10-15)

My Workspace now supports native desktop card dragging, a pointer-based grip for touch/mouse, and a native Move menu for keyboard and touch alternatives. Lanes highlight while dragging. Card-body scrolling remains available on phones; the grip reserves its gesture for dragging. Move-menu focus follows the task after a lane change. Cards show pending feedback and return to the original lane with a visible error when a save fails. This is movement between status lanes; manual ordering within a lane is not persisted.

The read subscription stays separate from the explicit transaction action. Only the signed-in account's existing `users/{uid}/tasks/{id}` and, for Today, `users/{uid}/dailyPlans/{local-date}` are written. Notes, steps, legacy subtasks and other fields are preserved. No rules or backend changes are required. Earlier zero-write checks in this document describe browsing without an explicit move.

Browser fixtures verify desktop drag/drop, same-lane no-op, saved status after reload, Today activation and atomic failure, denied-write rollback/retry, preserved task notes, deleted-task rejection and touch-grip movement. Production Firebase permissions and physical-device behavior require a real signed-in check; fixtures do not establish them.

Validation: `npm test`, `npm run build:v2`, `npm run stage:v2`, `npm run check` and `npm run test:v2:browser` passed locally. The browser suite covers Chromium and Firefox, with actual emulated touch input for the phone grip; desktop and phone screenshots were inspected.

## Project editor and structured plan import (2026-10-15)

My Workspace adds New project and Paste plan. Existing card/current-task selection opens the project editor. The importer accepts the documented [custom GPT format](plan-format.md): project metadata, numbered parent steps, one level of indented checkbox substeps, and optional working notes. It parses locally with no model/API call. Malformed lines and deeper ambiguous hierarchy produce visible errors; saving is disabled until the format is corrected. Preview content is editable before saving. New projects start in Backlog; appending preserves the selected project's title, description, notes, lane and existing steps.

Parent steps retain their existing IDs and unknown properties. Child records are stored in an additive `stepSubsteps` map keyed by parent ID in the same task document, instead of relying on legacy parent-array writers to preserve a new nested field. The V2 content adapter combines these records for editing. The compatibility mirror retains existing legacy fields, while keeping text/done current. No new backend service or rules changes are needed. Older pages still show parent steps; V2 owns child editing. Manual lane status remains separate from step completion.

Editor and importer drafts persist locally under account-scoped keys. Closing/reloading retains drafts; no cloud write occurs before an explicit save. Inputs are disabled during save. Task edits compare current content to the opening version inside a Firestore transaction and refuse a conflicting overwrite; the user can copy their changes or explicitly discard the draft to load current data. Appends read current server content, never replace an array from a stale preview, reject missing targets and de-duplicate stable imported IDs on retries. New-project creation uses a stable document ID/token across an interrupted save. Existing steps/notes and unrelated lane changes are preserved.

Verification includes parser/compatibility unit tests and Chromium/Firefox UI scenarios for preview, create, append, child completion, explicit saves, denied writes, draft reload recovery, concurrent-content conflicts, status-only changes, legacy-field preservation, retry after committed-but-unconfirmed append, manual project creation, invalid format rejection, account isolation and phone dialog overflow. Fixture screenshots were inspected. Production permissions, cross-device synchronization with a real account and physical-device/Safari behavior still require live checks.

Validation: 24 frontend/domain tests and eight backend tests passed, along with V2 production build/stage and site-reference checks. The full V2 Chromium/Firefox suite and focused importer/editor scenarios passed locally. V1 source, generated loaders, rules, Firebase config and backend code are unchanged.

## Full-screen task focus workspace (2026-10-15)

Selecting a saved project from My Workspace, the active project on the Orb, or Resume work now opens a dedicated V2 task focus workspace. Wide screens use an approximately 30/70 composition: the complete route remains visible as a navigation rail on the left, while the active step, working notes and substeps occupy the larger work area on the right. The layout uses the page background and restrained separators instead of nesting the work inside another dashboard card. Phones prioritize active work and stack the route below it so editing remains usable without horizontal overflow.

The workspace keeps the existing explicit-save and account-scoped draft behavior. It supports title and description editing, project lane changes, step selection and ordering, parent and child completion, project notes, adding/removing steps and returning to the plan importer. Escape and the back control return to My Workspace and restore focus. New-project creation continues to use the compact dialog because it has no saved route to focus yet.

Automated browser coverage verifies opening the workspace from a saved card, editing and saving content, draft recovery and conflicts, a 70/30 wide-screen ratio at 1920×1080, phone stacking at 393×852, keyboard closure and absence of horizontal overflow. Chromium and Firefox cover the full V2 interaction suite. Real signed-in production editing and physical-device behavior remain to be checked by the account owner after deployment.

## Flowing task workbench (2026-10-15)

The flowing task workbench supersedes the 30/70 split view above. A saved project's steps now form a gently undulating spatial path on one open canvas. SVG Bézier connections, compact circular state nodes and a restrained traveling particle communicate sequence without introducing another WebGL renderer. The selected node reveals one anchored editing surface; other steps remain compact. The permanent route is reduced to a slim numbered rail.

Desktop supports wheel zoom, empty-space panning, node dragging and fit-to-workflow. A saved `workflowLayout` field stores stable-ID node positions, viewport, zoom and selected step through the existing explicit transactional project save. Older projects receive deterministic positions in memory and remain readable without migration. Layout is part of the same content conflict version so an older open editor cannot silently overwrite a newer arrangement. Mobile replaces the free canvas with a horizontal touch route and one full-width contextual editor.

Existing step and substep records, compatibility mirrors, project progress and manual lane status remain unchanged. Markdown-style checklist lines in a step's notes can be copied into structured subtasks through an explicit de-duplicating action; the original freeform notes are retained. The implementation uses CSS and SVG rather than adding a canvas library because the existing route is linear and does not need graph layout, ports or graph-level state.

Verification covers legacy projects without layout data, layout normalization and content versioning, node rendering, wheel zoom, node dragging, fit-to-workflow, desktop and mobile compositions, project edits, nested completion, draft recovery, content conflicts, lane changes and existing plan import. Production Firebase authorization and physical touch behavior still require a signed-in real-device check.


## Main dashboard cutover — October 20, 2026

The root router now mounts SpatialApp for Dashboard instead of DashboardPage, outside the legacy AppShell. Home links in shared/navigation.js and the manifest's existing root start_url already point here. AI widgets and every other React/native route keep their entry, shell, auth and storage. `/v2/` continues to render the same component for saved links and isolated development; there is no Open V1 escape or second dashboard implementation.

DashboardPage.jsx and its generated chunk are removed. Shared FocusOrb, task models, dashboard/orb CSS, useTasks and useTodayPlan remain because other routes use them. Streak transactions, month-end finance notifications and the explicitly confirmed legacy importer are retained in DashboardTools, behind compact account controls. These use the same per-user collections. No records, rules, authentication configuration, worker scopes, backend services or Creator Studio files change. The production server is static GitHub Pages; it never depended on the old dashboard component running.

V2's existing per-account/session focus timer continues unchanged; an in-memory V1 countdown cannot be migrated. No data migration is needed. Controlled browser checks cover the canonical root auth gate, both dashboard entries, streak complete/undo, finance dialog, account teardown, project writes/imports, timer/history and desktop/mobile layouts. Real signed-in production Firebase permissions remain unverified.

## Compact LIC hub and startup motion

LIC now uses three compact labelled icon shortcuts instead of large cards. Staff follow-ups, Agent CRM and agent tools retain their original routes. The orb starts at nine times its normal animation speed and decelerates continuously over two seconds. Ambient dots start independently scattered, swirl during that same opening window, and fade their connecting lines in as they settle. Reduced-motion rendering remains static; no data/authentication changes. Local repository tests, production build/stage and site references pass; desktop LIC layout inspected in the cloud preview. Full V2/orb/LIC browser CI validates interactions. Known unrelated Journal notebook timeout remains outside this change.

## Dashboard globe gestures and density

The globe and shortcut layout use 75% of their previous desktop diameter. The touch layout retains its original diameter. Both use finer, brighter individual particles with less prominent filaments. The opening rotation and background particle network use a gradually decaying startup curve.

Dragging the globe with a mouse or finger rotates the particle field. Release speed controls how quickly it coasts, and mouse movement over the globe also leaves momentum when the pointer exits. The gesture surface sits beneath the shortcut and plan controls. Reduced motion keeps the field static between direct interactions.

The production and V2 builds, site references, particle and startup tests, and Chromium mouse and emulated touch gestures were verified. Physical touch behavior and signed-in production remain unverified.

## Larger shortcuts and faster globe flicks

The globe, dashboard header, shared menus and Journal navigation use larger icons. The globe keeps its original animated filaments and flecks. Additional fine dots use simpler motion, bringing the total to 174,000 points on desktop and 114,000 on mobile. Lower-capability devices use 66,000 points. The desktop globe and its shortcut layout are 15% larger than the preceding release. The mobile diameter is unchanged.

A dedicated circular surface accepts presses and swipes across empty areas of the globe. App shortcuts remain separate targets. Quick releases produce a stronger spin and longer coast, including on the fallback globe. Reduced motion suppresses automatic movement and keeps deliberate flicks available.

## Spatial workspace layout

The Dashboard uses a black backdrop, the existing particle network, and raised focus and session surfaces. On phones, the Globe, In focus, and Session views share one horizontal scroll track. Tapping the named controls also switches panels.

Finance, Portfolio, Tasks, Workday, Reminders, Invincible AI, Garage, Creator projects, Voiceover, Image Generator, Motion Studio, and Map Editor use three-panel workspaces. Desktop shows the panels side by side. At 900 px and below, a horizontally snapped track shows one panel at a time. The LIC hub is a compact four-link list on phones, with the primary AI destination already available in navigation. The Map Editor reserves gestures on the canvas for map manipulation and has separate Tools, Map, and Layers buttons. The layout leaves saved maps and export settings intact.

The packaged Journal notebook and individual LIC workspaces and presentations still use their own layouts.

Local browser checks covered Dashboard touch navigation, Finance desktop and phone panels with fixture data, Map Editor editing and responsive layout, Garage records and dialogs, Portfolio, Reminders, and Task and Workday controls. Release 2026.11.11.5 includes these layouts. Signed-in production data and physical phone gestures remain unverified.

Release 2026.11.11.6 increases the desktop particle field by 10% around the existing shortcut positions. The phone layout uses its existing diameter.

The Dashboard fades the ambient network behind the visible globe, using its current position on desktop and mobile. The gold filament heads are slightly brighter. Particle positions, counts, animation and shortcut positions are unchanged.

Release 2026.11.12.2 gives the gold globe a muted blue background network. One in four supplemental globe dots is larger and brighter. The filament layer, total particle budget and motion are unchanged.

Release 2026.11.12.3 makes cyan the default for new preferences, reduces the globe and shortcut layout by 15%, softens shortcut halos, and moves the desktop side cards outward. Half of the supplemental globe dots keep their fine size, a quarter retain the previous accent size, and a quarter are larger. The globe uses a 1.25 brightness multiplier, and the ambient network keeps its published intensity.

Release 2026.11.12.4 lowers the globe and ambient particle counts by 25%. The globe reduces its supplemental dots and retains the flowing trail layer and the three dot sizes.
The desktop focus, timer, and workspace cards use compact widths and consistent corner gutters to keep them clear of the globe.

Release 2026.11.12.5 brings the desktop cards closer to the globe and increases their width. The side gutters follow the globe diameter so the layout stays grouped on wider and shorter displays.

## Connected desktop spaces — release 2026.11.12.13

Desktop (above 900 px) now has one horizontal workspace. The order is Portfolio,
LIC, Garage, Workday, Reminders, Journal, Finance, Dashboard, Workspace, Creator
Studio, Voiceover, Images and Invincible AI. The order and canonical destinations
live in shared/navigation.js. Icon navigation, previous/next arrows, horizontal
trackpad movement and Shift + scroll move through the spaces. Browser history,
reload, direct region hashes and fractional scrolling remain supported. Resizing
preserves the current position, including after crossing the mobile breakpoint.

Existing native/React tools run in same-origin frames, loaded only when visited.
Visited tools remain mounted to retain unfinished input while moving between
spaces. The account-keyed shell destroys them on account changes. Cross-tool
links enter their matching space, while project links continue inside the
existing Creator runtime. The project path is retained in the shell hash for
reload. Embedded pages hide duplicate global navigation and assistant launchers.
Timelines, maps, horizontal editors, text fields and open dialogs keep their own
wheel interaction. Original standalone URLs still work independently.

Workspace uses three equal slabs: Backlog/current project, In progress/Today,
and Completed/focus session. All four statuses, move menus, drag/drop, deletion,
step editing and the shared timer remain available. Creator has Projects,
Create with AI and Overview panels; existing search, filtering, project creation,
sharing and production remain in their original implementations. AI gains an
expanded composer, equal panels, compact icon actions and shorter desktop copy.
Shared desktop panels have a 1560 px maximum width. The globe is unchanged.

Mobile keeps its current Dashboard, Workspace and page layouts. The packaged
Journal notebook and specialist LIC tools/presentations keep their existing
internal layouts; they are reachable within the connected desktop shell.

Validation: production build, V2 stage, site references and 19 V2 unit tests pass.
The full V2 browser suite passes in Chromium and Firefox, including resize,
history, fractional scrolling, task editing, moves, timer, account isolation and
mobile layouts. New connected-space fixtures cover route order, lazy loading,
equal panels, live drafts and project reload. Firefox typing checks explicitly
click the input before typing to avoid its automation focus issue across frames.
Root tests passed 254 with two skips before the added navigation unit test;
Functions passed 15 and media passed five after installing its locked dependencies.

Actual-page browser checks passed for Voiceover, Map Editor, Creator's complete
upload/JSON/export flow (including an audio MP4), Portfolio, Garage, Reminders,
shared navigation, task copy, Journal notebook, LIC hub, LIC follow-ups, Workday,
account menu and the globe. Port-bound navigation/reminder/orb fixtures now use
an available port. Creator storyboard fixtures now stub the imported TTS module
and wait for authenticated content. Its creation, import and editing checks run,
but the later no-page-scroll assertion still fails at 1440x1000. The identical
failure was reproduced using the pre-change shared stylesheet from ca49ac6.
Journal idea capture, LIC CRM and cashier browser fixtures time out; the CRM
emulator command shut down before producing a test result. These remain open
verification limits. No production Firebase writes, rules changes, migrations,
backend deploys or service-key changes were made. Signed-in production and
physical-device interactions are not established by local fixtures.

## Shared reminders and desktop Finance — November 12, 2026

Release 2026.11.12.14 replaces the duplicate Quick to-dos card with Reminders,
using the same records as the full page. Today's task priority stays separate
and still completes the canonical task/step everywhere. Existing quick items
migrate atomically; scheduled/unscheduled reminders support complete, restore,
delete and Calendar handoff. Full-page reminder rows use the whole panel width.
See firebase-storage.md for retention, migration and permissions.

Finance now has equal, full-width Overview, Accounts and Payments panels on
desktop. The workspace fits its viewport; balances/cash flow and cards/checklist/
activity use tabs, and long lists use responsive paging. Existing month records,
portfolio links, edits, totals, import, salary, reconciliation and chart remain
available. Dialogs can scroll when editing; the main dashboard does not require
vertical scrolling. Mobile retains its previous Finance layout. LIC's three
desktop panels use the available width instead of the old narrow maximum.

Verification: unified-reminder browser coverage passes concurrent migration,
unknown-field preservation, expiry, cross-tab sync, unscheduled items, complete/
restore, delete, denied-save draft retention, scheduling, reload and account
isolation. Finance passes standalone and embedded desktop/laptop dimensions,
including a 1024x434 embedded viewport, all summary/payment tabs, paging, bill/
checklist changes, failed-save recovery, chart and unchanged mobile layout.
Root tests: 258 passed, two skipped; Functions: 15; media: five.
Production account data and physical-device behavior are not established by
controlled browser fixtures.

Final release checks: production build, V2 stage, site-reference check, seven
reminder unit cases and 19 V2 unit cases pass. The full V2 suite passes in Chromium
and Firefox, including production anonymous startup. Existing browser checks pass
for storage/Garage, LIC hub, Reminders, navigation, globe, task copy, Journal
notebook, LIC follow-ups, Workday and account menu. The broad browser chain stops
at the previously documented Creator storyboard scroll assertion at 1440x1000.
The subsequent Journal tools, LIC CRM and cashier fixtures still time out at
the same previously documented interactions; these are not claimed as passing.
The CRM emulator's existing incomplete verification remains open. The initial
production-auth smoke used stale generated assets; rebuilding both published
entries and selecting the staged V2 directory resolved that check.

## Theme One — November 12, 2026

The desktop spatial app presents the canvas full-window. Its header strip is
removed; account, reminders, daily tools and saved ideas remain available in a
small floating corner control. All desktop spaces use one shallow, wide arc at
the bottom. The active page icon moves to the center and grows; selecting an
icon navigates to that space, and horizontal canvas movement recenters the arc
automatically. The icon positions wrap around, so a space leaving one end of
the dial reappears at the other end. The arc has no straight top divider.
Labels remain visible for the current icon and accessible names remain on every icon. This replaces the former thin page counter and top-row
space links. Mobile keeps its established header and two-space layout.

For the full-window desktop dashboard, the globe anchor is 10% smaller across
the desktop breakpoints. The particle tier, count and source detail stay fixed;
the smaller footprint brings the existing particles closer together. Mobile
globe sizing is unchanged.

Globe particle points use a fixed screen-space scale across window dimensions,
while the renderer still caps pixel density for performance. This keeps the
particle marks' on-screen size and apparent intensity more consistent when the
window or device viewport changes; display calibration can still vary by screen.
Particle motion is bounded to a 1.13-unit radius after all deformations and
pointer forces, limiting the animated shell to roughly 10% beyond its nominal
radius while preserving its rotation and irregular motion.

Theme Two is a selectable desktop treatment that keeps the spatial pages and
looping dock while adding a compressed forest-portal backdrop, emerald orb and
layered glass cards. The backdrop is a single optimized 164 KB WebP; motion and
depth use the existing orb renderer and lightweight CSS layers. A persistent
three-button picker switches directly between Themes One, Two and Three, and
the selected theme is remembered on the device. Each desktop theme scopes its
own scene, palette and panels so theme-specific visuals stay contained.

Theme Three, Electric HUD, is another selectable desktop treatment. It uses a
quiet navy technical grid, thin cyan circuit traces, precise glass panels and
the existing animated globe and navigation. Its outer plan arc reflects
completed items in the current daily plan, and the focus timer ring follows the
actual 25-minute countdown. Ambient effects default to Subtle; Off/Subtle/Full
is saved per device. Effects pause when the page is hidden and stop for reduced
motion preferences. No additional particle engine or heavy background artwork
is used. Themes One and Two remain available. Theme One's mobile dashboard
uses its original single-flow layout: an independently sized full-width globe
followed by focus, reminders, timer and workspace controls. The three-panel
dashboard treatment remains desktop-only for this theme.
