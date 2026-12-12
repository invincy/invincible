# Invincible UI/UX design system and audit workflow

This is the operating contract for the Invincible UI/UX Design Agent. It turns
visual work into small, testable changes across the hybrid React and native-page
architecture without changing stored data or feature behavior.

## Reference knowledge, not borrowed UI

The agent may consult [Nielsen Norman Group's usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/),
[Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
and [Google Material Design 3](https://m3.material.io/) to understand human
factors: clarity, recognition, feedback, touch ergonomics, hierarchy,
accessibility, responsive behavior and complete interaction states.

These are learning references only. Invincible does **not** adopt their visual
design, component library, branding or page templates. Reviews do not need three
separate framework reports. The authority for implementation is the concrete
Invincible sizing and behavior system below.

For example, a theme selector should normally show meaningful visual previews
with selected/focus states and accessible names. It should not repeat “Theme 1”
beside an unexplained icon merely to fill space. A visible label remains when
the choice or consequence would otherwise be ambiguous.

## Invincible sizing system

### Typography

| Role | Phone | Desktop | Use |
| --- | ---: | ---: | --- |
| Supporting caption | 12 px minimum | 12–13 px | timestamps, compact metadata; never primary instructions |
| Secondary text | 14 px | 14–15 px | labels and supporting information |
| Body text | 16 px | 16 px | normal readable content and form values |
| Card title | 18–20 px | 18–22 px | one clear title per card |
| Section title | 22–26 px | 24–32 px | major content groups |
| Page title | 28–34 px | 32–48 px | one primary page heading |

Do not use text below 12 px. Do not solve crowded cards by shrinking type; remove
redundant wording, increase the card, reflow content or move secondary details
behind disclosure. Body copy uses roughly 1.45–1.6 line height and stays near
45–75 characters per line.

### Buttons and icons

- Standard desktop buttons are 44–48 px tall; phone primary buttons are 48–52 px.
- Button text is at least 14 px; primary actions normally use 15–16 px semibold.
- Icon-only controls keep a 44 px desktop and 48 px phone hit area even when the
  visible glyph is 20–24 px.
- Use an icon when it improves recognition or scanning. Familiar icon-only
  actions need an accessible name and tooltip. Unfamiliar, destructive or
  consequential actions keep a short visible label.
- Do not combine an icon and text that merely repeat each other. Combine them
  when the icon aids scanning and the label prevents ambiguity.

### Cards and panels

Cards size to their content and grid rather than using arbitrary fixed heights.

| Context | Width | Internal padding | Gap |
| --- | --- | ---: | ---: |
| Phone | full available width | 16 px | 12–16 px |
| Tablet | one or two columns, minimum 280 px each | 18–20 px | 16–20 px |
| Desktop compact card | 280–360 px | 20 px | 20–24 px |
| Desktop standard card | 360–480 px | 20–24 px | 20–24 px |
| Desktop wide panel | 560–720 px | 24–32 px | 24–32 px |

The main content area is normally capped around 1200–1440 px on large displays,
unless the feature is intentionally spatial, timeline-based or canvas-based.
Cards need a visible title, a clear primary value/action, and no explanatory
paragraph when a label, preview, icon or state can communicate the same meaning.
When a desktop card has enough width, use that width to create a horizontal
scan path: a meaningful large icon or visual may sit on the left, with the title
and supporting text beside it and the action at the far edge. Do not stack a
small icon, title and description into one narrow column while leaving the other
half of the card empty. Reflow to a compact stack only when the available width
cannot support the horizontal composition.

### Responsive behavior

App pages share the selected dashboard backdrop and bottom destination tray.
Journal keeps its own canvas and navigation. Keep one clear title for each
area. Use supporting text only when it helps someone act or understand a
status. Keep it readable at the design system's text sizes.

Use Creator Studio home as the approved reference for paired work areas:
one plain heading per section, matching translucent borderless panels over
the theme backdrop, and readable flat rows with unboxed icons. Page headers
need the page title and primary action. Surface sync problems when they
require attention and keep routine success messages out of the visual layout.
At widths up to 900 px, Creator Studio home uses a single vertical scroll area.
The project list comes first, with the publishing pipeline and filters below.
The Tools button opens a two-column dialog with six icon-and-name shortcuts
and the connection link. Phone headers and project cards use icons for New
project, Tools, Open and Edit. Stage changes are available in the publishing
pipeline. Desktop keeps the action labels and the project card stage controls.
The landing-page browser check covers the layout from 320 to 1440 px and
checks that the first project’s Open button is visible at 390 × 844 px.

### Creator project on phones

All four workflow steps fit in the initial toolbar view, with an underline
marking the active step. The Tools button opens a dialog for secondary actions.
On phones, the Tools and Agent Notebook buttons use labeled icons with
44 px tap targets. Escape closes the dialog and returns focus to Tools. The
embedded Script and Recording panels scroll together in reading order. The project header
anchors Recent Projects to the viewport, and Motion Studio menus fit
within the editor header.

Chromium layout checks covered all three dashboard themes at 320, 390 and
430 px with fixture projects, including Script, Sync plan, map review,
Motion Studio, quick preview, Map Editor, Battlefield Editor, Assets and
the Agent Notebook.

### LIC on phones

The LIC hub shows Staff, CRM, Plans and Cashier together as four compact phone
shortcuts, so users reach each area without an extra tab tap. The floating AI
launcher is hidden on LIC phones because the primary navigation already has an
AI destination. Agent CRM gives its workspace selector its own row beside the
workspace creation action.

Plans uses a compact catalogue: one column on phones, two from 760 px and three
from 1200 px. Each card has a small existing photo thumbnail, plan number, name,
one short purpose line and 44 px Present / Calculate controls. Jeevan Utsav keeps
its Hindi/Gujarati selector beside Present and uses its existing hero photograph,
replacing the sparse drum artwork. Presentation Builder stays in the header.
A progressive search field filters names and plan numbers, with an announced
result count and a clearable empty state. Without JavaScript, all plan links and
the language form remain usable. Cards grow for longer copy and additional plans;
there is no fixed-height clipping or second scrolling panel.

The standard three cards fit above phone navigation at 393 × 699. The responsive
hub/catalogue checks passed at eight viewports from 320 × 568 to 1920 × 1080,
including touch targets, search/reset, Gujarati form navigation, existing routes,
long-copy expansion and horizontal containment. The 390 × 844 catalogue was
visually reviewed. The catalogue does not change product calculations or narration.

On phones, staff follow-ups show Search, View and Plan directly above the
results. The contact and NEFT disclosure shows a count when either filter
is active and retains the selections when closed.

Garage provides tap targets for Usage, Service and Reminders above its
swipeable panels. On the separate Reminders page, Overdue, Today and
Upcoming use one vertical scroll.

### Quick Review

Open Quick Review from the project Tools menu. It loads the same draft and
renderer as Motion Studio, with a scene picker, previous and next controls,
a scene-local playhead, and a midpoint JPG download. Desktop puts controls
beside the frame. Phones put the frame first and keep the controls underneath.
Open Motion Studio returns to the full timeline and edit/export controls.
Keep the legacy workbench bar and connection settings out of the review view.
On narrow Voiceover panels, the recording player gets its own row above
Download and Next so the actions cannot squeeze the playback controls.

### Motion Studio desktop

The Motion Studio launcher opens a dedicated project selector without creating
or saving an untitled project. Selecting a project opens that same project's
Motion Studio workspace; the in-project Recent projects menu preserves Motion
Studio while switching. Creator Studio's New project action opens an unsaved
Untitled project directly on Script, without showing the compact setup dialog.
The workflow runs from Script to
Script & scenes, then Map Editor when visuals need maps, and finally Motion
Studio for assembly. The separate Invincible AI Voiceover tool keeps its name.
Within Script, keep MP3 generation and Download MP3 together, followed by the
Next · Script & scenes action. Activating it must preserve the in-memory MP3,
select the second project step and reveal MP3 ready → Whisper timing → Sync
plan across the available width. Transcript correction and animation
instructions belong to Script & scenes, not beneath the Script editor. Do not
reload or open a separate browser page during this handoff.
Treat the post-generation Final speed selector as an output setting, not a
listening-only control. Playback previews the selected pace; Download and Next
must use the same pitch-preserving processed MP3, and Whisper must time that
processed duration.
At desktop widths, show animation instructions and locked timestamps in two
separate cards, with the instruction card wider. During local planning, show
elapsed progress instead of a silent disabled button. The final transition is
Review sync plan → Apply to project → Open Motion Studio; keep it unavailable
until both the plan and its final MP3 have been saved locally.
Script & scenes is a resumable project stage, not a transient reveal controlled
only by the Step 1 button. Persist its final audio, Whisper timestamps and
animation instructions per account and project immediately after transcription.
Direct navigation to step 2 always opens the Whisper / sync-plan workspace. If
a checkpoint exists, restore it; do not force the user through Script, MP3
generation or Whisper again after a restart. If none exists, show the empty
timing state rather than the legacy storyboard or its duplicate workbench tabs.

Carry the selected Invincible theme backdrop into the editor, including its
ambient details. Keep the background free of page-specific artwork and use
translucent surfaces where the backdrop would compete with text. Media inside
the video preview belongs to the project.

The Electric Blue halo is the broken cyan ring from the dashboard. Keep it
centered in the shared Electric backdrop with the circuit grid and lines.
The ring is decorative on Creator pages. Gold and Forest keep their own
backgrounds.

Creator home and project pages use the same theme palette for navigation
and primary actions. The embedded Script and Sync plan share the selected
accent while the project supplies the backdrop. The Voiceover tool uses
the dashboard backdrop when opened on its own, and the Invincible AI
embed uses a neutral surface. A 390 px Chromium check switched Golden
Orbit → Emerald Forest → Electric Blue → Golden Orbit on already-open
Creator pages and inspected accents, artwork and circuits.

Open on the editing workspace: scenes on the left, preview in the center,
selected-scene controls on the right, and the timeline below. Keep Save and
Export in one compact toolbar. Place AI generation, media, JSON import, and
service status behind clearly named controls that open when needed.

Use readable labels, generously sized line icons, and one heading per area.
Keep the desktop workspace inside the window and scroll the panel that owns
overflow. On narrow screens, reflow the panels while keeping the main editing
actions reachable.

Mobile is not a scaled-down desktop. Multi-column cards stack, secondary actions
move into menus or disclosures, long labels wrap, and primary actions remain
reachable. Desktop uses additional width for hierarchy and parallel information,
not for stretching text or filling space with oversized empty cards.

## November interface audit

Checked the main app destinations and the linked Creator and LIC tools at
320 and 1440 px. Fixture checks exercised Dashboard, Creator, LIC hub and
plans, staff follow-ups, CRM, Presentation Builder, Garage, Reminders,
Finance, Workday, Task Workspace, Portfolio, and profile settings. Quick
Review was also exercised at 390 px with scene playback, keyboard seeking,
a native JPG download, and the Motion Studio handoff. Golden Orbit's central
plan sits clear of destination labels in the short desktop layout.

This coverage uses local fixtures and the public entry points. Signed-in
production records, external media, and some legacy workflow browser suites
still require separate verification.

## Product principles

1. **One system, distinct workspaces.** Shared chrome, interaction states,
   spacing and accessibility remain consistent. Feature accents may differ.
2. **The task stays primary.** Each screen presents one clear primary action;
   secondary tools recede without becoming undiscoverable.
3. **Mobile is a first-class layout.** Reflow and prioritise; do not shrink a
   desktop canvas until it technically fits.
4. **Clarity before decoration.** Motion, glow and depth must explain hierarchy,
   state or movement. They never replace labels or status text.
5. **Safe evolution.** Existing routes, authentication, persistence, ownership
   checks and user records are outside a visual refactor unless separately
   approved and tested.

## Enforceable foundations

`shared/app-theme.css` owns the cross-app foundations. Use its `--ui-*` tokens
for minimum controls, focus treatment, spacing and radii. Feature styles may
add semantic aliases but must not redefine the shared contract.

- Interactive controls are at least `--ui-control-min` (44 CSS pixels) in the
  dimension users tap. Dense visual glyphs may be smaller inside that target.
- Every keyboard-operable element has an obvious `:focus-visible` treatment.
- Text labels remain available to assistive technology; icons alone need an
  accessible name and a tooltip where discovery benefits.
- Normal body text targets WCAG AA contrast. Status is never communicated only
  by colour.
- Use spacing from the 4/8/12/16/24/32 token scale. New card radii use the
  shared control/card radii unless the feature already has a documented motif.
- Respect `prefers-reduced-motion`; pause decorative animation when hidden.
- Fixed mobile chrome includes safe-area insets and must not cover content,
  dialogs, toasts or primary actions.
- `shared/navigation.js` is the only destination registry. React and native
  renderers must preserve route labels, active state and direct URLs.

Run `npm run check:ui` to enforce the registry, token and agent-contract baseline.

## Responsive acceptance matrix

Audit the smallest relevant state plus representative phone, tablet and desktop:

| Class | Required viewport checks | What to verify |
| --- | --- | --- |
| Small phone | 320×568 and 390×844 | no page overflow, 44 px targets, keyboard/fixed chrome clearance |
| Phone landscape | 844×390 | reachable primary action, no trapped content |
| Tablet | 768×1024 and 1024×768 | intentional reflow, readable density, scroll ownership |
| Desktop | 1280×720 and 1440×900 | hierarchy, efficient use of width, no clipped controls |
| Large desktop | 1920×1080 when spatial/media UI changes | bounded line length and panel width; no excessive empty or stretched content |

Also test loading, empty, error, long-content, open-dialog and active/selected
states whenever the changed component owns them.

## Iterative audit loop

1. **Inventory:** identify the route, runtime (React/native), source owner,
   shared dependencies, data boundary and focused tests.
2. **Baseline:** capture desktop and mobile screenshots and record undersized
   type, missing/unclear icons, poor card proportions, overflow, hierarchy,
   target-size, focus, contrast and content issues. Do not infer a problem from
   CSS alone when a dynamic state can be inspected.
3. **Prioritise:** fix blockers and accessibility first, then responsive
   structure, shared consistency and polish. Separate behavioural changes from
   cosmetic changes.
4. **Implement one slice:** prefer shared tokens/components where two or more
   screens have the same need. Keep generated `react-dist/` edits build-owned.
5. **Verify:** run `npm run check:ui`, the feature unit tests, its focused
   browser test, and `npm run build && npm run check` when production assets or
   shared navigation change. Inspect screenshots at the acceptance viewports.
6. **Report:** list changed routes/components, before/after outcome, commands,
   screenshot sizes, known limits and the next proposed slice. Never describe
   an untested device, browser or signed-in production path as verified.

## Rollout order

1. **Foundation (active):** shared tokens, shared navigation, Dashboard controls
   and automated contract checks.
2. **Creator Studio:** project list, Storyboard and Studio navigation first;
   then production panels and media tools. Preserve Map Editor standards and
   project compatibility.
3. **Finance:** desktop hierarchy, mobile cockpit, forms/dialogs, charts and
   empty/error states. Preserve finance storage and calculations.
4. **Remaining screens:** Task, Reminders, Workday, Garage, Journal, LIC,
   Portfolio and Invincible AI, prioritised by severity and shared-component
   leverage rather than wholesale restyling.

Each phase is a separate reviewable branch/commit series. Major information
architecture changes, new navigation destinations, feature removal, schema
changes, merge and deployment require explicit approval.

## Focused verification commands

```text
npm run check:ui
node tests/navigation-browser.cjs
npm run test:v2
npm run test:v2:smoke
npm run build
npm run check
```

Creator and Finance slices add their existing focused unit/browser commands.
Physical-device Safari, live Firebase permissions and production publication
remain separate checks unless explicitly performed.

### LIC destination cards — 11 December 2026

The owner prefers square cards for LIC workspace destinations, plans and
presentation choices. Use one native link or button for the whole card, with a
recognisable icon/artwork and short name. Keep the main plan card focused on
opening its presentation; calculators remain available within the plan. Avoid
nested Present/Calculate actions. Allow unusual long labels to grow rather than
clip text. Form controls and the explicit Start action after financial setup
retain their existing jobs.

The LIC hub now shows four square links in two phone columns/four desktop
columns. Plans use two phone columns and three desktop columns with the existing
plan destinations and search. Both Bima story choices and the Utsav presentation
variants use square cards. The Utsav language selector lives on its presentation
picker and forwards Hindi/Gujarati plus any existing age/PPT/cover parameters.
The Builder shortcut remains a labelled, keyboard-accessible square icon.

Verified at 320x568, 360x640, 393x699, 844x390, 999x700, 1000x700, 1280x720 and
1920x1080: square geometry, minimum touch targets, hit testing, native mouse and
Enter navigation, focus, mobile More navigation, search/clear/no-results, long
labels, Bima scenario setup and Utsav language/profile forwarding. Phone and
desktop screenshots were visually inspected. Three UI system checks, site
references and whitespace checks passed. Root unit run: 425 passed, 2 skipped,
3 unchanged failures (two Utsav opening assertions; Windows Cloud Shell fixture
requires Bash). No auth, storage, premium model, narration or video-rendering
change was made.

### Plans artwork composition — 11 December 2026

The owner supplied a visual reference for integrated people/artwork within the
Plans cards rather than small framed thumbnails. The existing
`dad&daughter.png` and `advisor-anniversary.webp` both contain real alpha
transparency (0–255); `life-hero.webp` is an opaque RGB photograph. Black in an
image preview is not evidence of a black image background. Original image bytes
were inspected and retained unchanged.

`lic/agent/index.html` and `plans.css` now give the existing square links light
blue illustrated surfaces, large unboxed artwork, a readable plan name/number,
a short purpose caption and a quiet corner arrow. The Utsav photograph blends
with CSS masks/gradients rather than being represented as a transparent cutout.
The reference informed the composition; its navigation and decorative background
were not copied. The selected shared backdrop/navigation, plan routes, search,
presentation setup, languages, audio, calculators and financial models retain
their existing behavior. The Plans heading is now LIC Plans.

Verification: the existing LIC responsive browser suite passed at 320x568,
360x640, 393x699, 844x390, 999x700, 1000x700, 1280x720 and 1920x1080, covering
square geometry, touch/hit targets, focus and Enter navigation, whole-card links,
search/clear/empty results, long names and existing Bima/Utsav entry flows.
Additional read-only geometry probes checked complete purpose captions and
full-card artwork. Phone/desktop screenshots at 393px/1280px were visually
inspected. Three UI-system checks, site references and whitespace passed. This
is a native catalogue HTML/CSS change; no React rebuild, recording generation,
Firebase operation or physical-device Safari verification was needed or claimed.

### Electric Blue and connected phones — 12 December 2026

Electric Blue is the default when no valid theme preference exists. Existing
explicit Gold/Forest preferences are preserved. All three themes and motion
controls are available on phones through Workspace controls and Profile →
Settings; the shared settings also work on standalone native/React pages.

The shell uses the existing thirteen-destination registry at every width. Its
phone Apps grid, Home/Work buttons and previous/next controls replace the old
header/footer instructions. Pages retain their own vertical scrolling, forms
and nested horizontal editors. Visited frames retain unsaved drafts and are
removed on account changes. Region restoration guards against resize/scroll-snap
races; inactive regions cannot capture keyboard focus. The parent owns the
stationary backdrop, and connected child documents hide duplicate navigation
and backgrounds. Journal paper and specialist LIC presentations keep their
existing content surfaces.

The Electric halo and four circuit traces share actual viewport coordinates;
trace endpoints lie on the circle in portrait, landscape and desktop layouts.
The grid, ring and moving highlights remain decorative. Off/Subtle/Full,
reduced motion and document visibility remain honoured. Gold's desktop globe
size now follows viewport width even when a browser reports no pointer type.

The phone Dashboard uses square line-icon shortcuts and one vertical content
flow. Its priority checkbox is within the current project's focus card, rather
than repeated in Reminders. Garage has compact metric readings, preserved
vehicle silhouettes and quieter panels. Portfolio inherits the blue palette,
including its balance tile. Creator has compact Open/Edit actions and no empty
"No date"/"Project" fillers. Repeated page labels, taglines and routine sync
success messages are removed or hidden; error, offline, form and destructive
confirmation states remain available. No storage schema, ownership rules,
financial model, narration bytes or video renderer was changed.

Verification:

- Shared UI contract: 3 passed. V2 model/plan/canvas units: 19 passed. Geometry
  and default-preference checks cover eight sizes, valid old choices and
  unavailable storage.
- Full connected-workspace scenarios pass in Chromium and Firefox: navigation,
  fractional stops, resize, history/reload, focus timer, task edits/moves,
  nested editor drafts, conflict/denied-save recovery and account isolation.
  The Gold/orb suite explicitly selects Gold; default Blue is checked separately.
- Electric-specific scenarios pass in both engines at 320×568, 390×844,
  844×390, 768×1024, 1024×768, 1280×720, 1440×900 and 1920×1080. They check one
  fixed backdrop, circular geometry, thirteen phone destinations, retained
  Creator drafts, vertical dashboard scrolling, target sizes, saved settings
  and theme switching. Phone/desktop screenshots were inspected.
- Actual-page suites pass for Garage CRUD/recovery and responsive dialogs,
  shared navigation, account updates/settings, LIC hub/catalogue, Reminders,
  unified reminders, Finance, task copy/editing, Workday cases/photos, Portfolio
  and the Journal notebook. Creator home passes three themes at eight sizes.
- LIC CRM emulator rules and actual Agent CRM browser workflows pass, including
  import, customers, follow-ups, responsive views and account isolation.
- Backend units after integrating current master: Functions 59 passed; media 13 passed. Root units: 448 passed,
  2 skipped, with the same two existing Utsav opening assertions failing.
- Production and V2 builds, V2 stage, site references and whitespace checks pass.

Known baseline limits: the older Creator storyboard suite waits for a hidden
inspector, Journal tools waits for its former capture dialog, legacy CRM waits
for "Open sales presentation", and Cashier waits for a removed #status element.
All four failures reproduced in an untouched checkout at 54a6a75. The standalone
orb comparison also references a historical Git object absent from this checkout;
the current full V2 suite independently exercises the real Gold globe and
fallback. These failures are not reported as passing. Physical Android/iOS
interaction and signed-in production records are not established by fixtures.
