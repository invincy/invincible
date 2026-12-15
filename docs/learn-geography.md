# Learn Geography: Indian Monsoon

Goal: [#244](https://github.com/invincy/invincible/issues/244).
The [Geography topic library](../learn/index.html?subject=geography) opens the
[Indian Monsoon chapter picker](../learn/index.html?subject=geography&topic=monsoon).
Himalayas is an illustrated future topic, clearly marked as such. Existing
Company to Crown routes and private Creator projects retain their original flow.

## Visual direction and learning sequence

The lesson is a no-scroll presentation. A slim breadcrumb/stage bar sits above an
edge-to-edge visual stage. A single floating dock holds Watch/Explore, the current
cause/selection slider, a display/comparison toggle and Replay. Extra explanations,
sources, chapter selection and optional native fullscreen stay in the stage menu.
There is no sidebar, dashboard, textbook panel or duplicated script on screen.

1. Heating & rising air — rendered coastal cross-section; heating drives live
   sunlight, surface warmth, buoyancy and the two-column circulation.
2. Earth’s rotation — an analytic local horizontal parcel model on a rotatable
   satellite-textured Earth; compare latitude, rotation and four launch headings.
3. Pressure belts & circulation — equatorial/subpolar lows, subtropical/polar
   highs, Hadley/Ferrel/Polar cells, trades/westerlies/polar easterlies.
4. Seasons & ITCZ — tilted-axis globe, month control, seasonal heating and an
   explicitly regional schematic convergence zone.
5. India’s summer monsoon — Mascarene high, monsoon trough, cross-equatorial
   flow, Arabian Sea and Bay of Bengal moisture pathways.
6. Jet streams — Somali low-level jet, seasonal subtropical westerly jet shift,
   tropical easterly jet and Tibetan upper-level high; distinct height layers.
7. Rain, mountains & retreat — rendered Western Ghats cross-section, lifting,
   condensation, rain shadow, a globe comparison,
   monsoon trough/breaks, withdrawal and northeast-monsoon rain on the southeast coast.
8. Variability — ENSO, positive/negative IOD and the complete connected mechanism.

The presentation advances automatically after each narrated chapter, with a
4.5-second next-chapter cue. Explore cancels the pending advance and hands the
same scene state to the learner. Any chapter is reachable from the stage pill;
direct links use `&stage=1` through `&stage=8`. Loading/auth-independent geography
never preloads History's private media or account client. Chapter audio is loaded
on demand, rather than downloading the entire course at startup.

## Model and scientific limits

`model.js` preserves Prototype 1's hydrostatic equal-area two-column model:
`p(z) = p_surface * exp(-g*z/(R*T))`. Reference temperature 288.15 K; heating
adds up to 20 K. Equal/opposite mass transfer conserves combined column mass.
The prescribed equilibrium reverses the horizontal contrast near 1.5 km; upper
comparison is at 3 km. Heating alone first expands the column without lowering
surface pressure. Upper outflow then redistributes mass and establishes a surface
low. Pressure decreases with height in both columns. This is a teaching model,
not a solved weather forecast. Warm land is LEFT in the revised coastal artwork.

`coriolis/model.js` solves `du/dt = f*v`, `dv/dt = -f*u`, with
`f = 2*Omega*sin(latitude)` and Omega = 7.292115e-5 rad/s. Initial speed 20 m/s;
a three-hour flight is time-compressed. Speed is conserved; acceleration is
perpendicular to travel. Northern southbound motion turns screen-left in the
initial view, while remaining travel-right. The equator has no horizontal term.
Pressure-gradient/friction forces are deliberately absent after launch. The
local tangent-plane path is magnified eight times on the globe and is not an
exact global trajectory. Blue is velocity, orange is Coriolis acceleration.

`atmosphere-model.js` records ideal annual-mean pressure belts at 0/30/60/90°
and the three surface wind families. Belts are not permanent, zonally uniform
walls. The Ferrel cell is indirectly driven by mid-latitude weather systems.
`seasonalState` separates approximate solar declination (±23.44°) from an Indian
Ocean/South Asia ITCZ anchor (~5°S in January, ~20°N in July). The latter is NOT a
universal global ITCZ latitude or forecast. Geography, oceans and weather matter.

Monsoon paths are original schematic routes over real geographic imagery.
Atmospheric heights are exaggerated for visibility. The low-level Somali jet
(about 1–1.5 km) is not conflated with upper-tropospheric jets. The Tibetan high
shown is upper-level, not an invented surface low on an elevated plateau.
The autumn/northeast flow can acquire Bay moisture and bring southeast-coast rain.
ENSO and IOD alter probabilities; neither guarantees drought/flood. Ocean spots
show explanatory anomalies, never current SST measurements or predicted totals.

## Rendering and media architecture

`scene.js` owns the coastal artwork plus live 2D canvas. `rain-scene.js` uses
rendered Western Ghats art and live moist-ascent, cloud, rain and descent overlays. `earth-source.js` owns
the single Three.js Earth scene and its original dynamic paths, arrowheads,
labels, camera, clouds and comparison overlays. `earth.mjs` is its checked-in
bundle, built using an existing dependency, with no new service/runtime CDN:

```
node_modules/.bin/esbuild learn/geography/earth-source.js --bundle --format=esm --minify --outfile=learn/geography/earth.mjs
```

`course.js` supplies chapter metadata and deterministic concept states. `lesson.js`
uses the existing `creator/presentation/audio.js` and `controller.js`; native audio
time is the master clock. Watch and Explore share each renderer/state. There is
no HyperFrames dependency or parallel Watch-video pipeline. Explore's ambient
motion is capped at roughly 30 fps; pixels/DPR are capped. Hidden pages pause,
reduced-motion removes ambient looping, and the globe supports touch/mouse drag
and keyboard arrows. Scene labels avoid overlaps and retain geographic leaders.

Art provenance is in `learn/geography/images/README.md`; Three.js's full MIT
notice is in `THIRD_PARTY_NOTICES.txt`. NASA Blue Marble July 2004 is a static
satellite mosaic; month controls alter overlays, not the date of the imagery.
Original generated backgrounds intentionally contain no scientific arrows/text.

Each chapter's `narration.json` stores original Hindi+English scripts.
`recordings.js` stores final decoded duration, SHA-256 and byte count. All audio
was generated through the existing Creator Studio connection, Aoede, Social,
final 1.2× applied once; native playback stays at rate 1. Original Prototype 1
recordings are retained. `heating-coast.mp3` adds direction-neutral wording in
place of the old right-side reference; the original `heating.mp3` is untouched.
Stable idempotency keys avoid duplicate jobs. Quota/concurrency denials were
left intact; subsequent attempts were bounded, with terminal job statuses checked
before another request. No limits, voice models or backend settings were changed.

Chapter links use stage=1 through stage=8 and start Watch on selection. The MP3 boundaries anchor each passage. Within passages, direction.js uses approximate sub-cues for the visual changes, without measured
word alignment. Replays/seeks derive visuals from absolute audio time. No private
film, account media, original historical narration or financial presentation was
copied into this public course. New educational MP3s are intentionally site assets.

## Primary sources and curriculum references

- [UW–Madison CIMSS: sea breeze](https://cimss.ssec.wisc.edu/wxwise/gifs/seabrz.html):
  expansion, upper horizontal gradient, mass redistribution and surface flow.
- [NOAA global circulation](https://www.noaa.gov/jetstream/global/global-atmospheric-circulations)
  and [Met Office](https://weather.metoffice.gov.uk/learn-about/weather/atmosphere/global-circulation-patterns):
  cells, average belts and prevailing surface winds.
- [NOAA Coriolis](https://oceanservice.noaa.gov/education/tutorial_currents/04currents1.html)
  and [Penn State METEO 300](https://courses.ems.psu.edu/meteo300/book/export/html/709):
  rotating-frame/local horizontal dynamics.
- [NASA: seasons](https://spaceplace.nasa.gov/seasons/en/): axial tilt and changing direct sunlight.
- [Penn State: orographic effect](https://courses.ems.psu.edu/earth111/node/751):
  expansion/cooling, condensation and descending leeward air.
- [NCERT Class XI, Climate](https://www.ncert.nic.in/textbook/pdf/kegy104.pdf):
  regional seasonal circulation, ITCZ, monsoon and rainfall/terrain.
- [IMD monsoon FAQ](https://mausam.imd.gov.in/imd_latest/monsoonfaq.pdf):
  heat low versus upper ridge, monsoon trough, Mascarene high, Somali jet,
  tropical easterly jet, Tibetan high, breaks, moisture systems and variability.
- [IMD seasonal forecast background](https://mausam.imd.gov.in/backend/assets/press_release_pdf/lrfapr21_presrelease_15apr.pdf):
  ENSO/monsoon association is not one-to-one.
- [Japan Meteorological Agency IOD](https://www.data.jma.go.jp/tcc/tcc/products/elnino/iodevents.html):
  SST-anomaly contrast and phase definitions.
- [PMF IAS mechanism outline](https://www.pmfias.com/indian-monsoons-mechanism-of-indian-monsoons-itcz-inter-tropical-convergence-zone/)
  guides topic coverage. Its text/figures were not copied. Simplifications such
  as equating the tropical easterly jet with the African easterly jet are not reused.

## December 15 coastal lesson

The opening follows hot sand, rising air, column weight, ocean heat capacity and wave mixing, surface wind, offshore return and sinking. Six new recordings replace the previous playback list. Watch isolates the individual flows, then a single tracer follows the completed circulation. Explore still uses the two-column model. The depth of mixing and the tracer path are illustrative. The film uses the same scene and keeps chapters 2–8.

## December 14 revision

The chapter picker opens before any audio loads. The four breeze recordings replace the opening, buoyancy, circulation and friction passages for playback. The existing pressure recordings remain active. Sound cues are separate from narration and stop on pause. Watch compares the winter and summer westerly jet, the active and break phases, and warm and cool Pacific anomalies. The camera follows the selected region and releases on interaction.

## Verification — 13 December 2026 (IST)

- 21 focused model/media cases pass: hydrostatic mass/pressure, directional
  Coriolis and conserved speed, mirrored belts, seasonal anchors, distinct jet
  layers, deterministic concept seeking and all 31 media identities.
- Full native-audio browser journey passes: 31 actual MP3s, 522.12925 decoded
  seconds, native rate 1 throughout, eight automatic chapter handoffs and the final
  connected-system scene. Observed run 569.09 seconds including chapter holds and
  buffering; no page or WebGL errors. Future chapter modules/audio load on demand.
- `tests/learn-geography-browser.cjs` independently passes all six coastal MP3s,
  eight no-scroll viewports, real heating/lighting changes, pressure isolation,
  pause/replay, blocked audio and stale-play cancellation. Its equal-height
  comparison frame was visually reviewed against the narration.
- `tests/learn-monsoon-browser.cjs` passes globe drag and keyboard rotation,
  hemisphere/heading comparisons, ITCZ/pressure visibility, every chapter's
  Explore controls, four viewport classes (including 320 px), minimal text and
  recovery to the 2D lesson when WebGL2 is unavailable.
- Coast, satellite globe, pressure/cell/wind views, ITCZ, India routes, jet layers,
  rendered Western Ghats, retreat and ocean-anomaly views were visually reviewed
  in desktop and portrait screenshots. Labels are limited and avoid overlaps.
- Production React build, site references and UI design-system checks pass.
  Root units: 465 total, 461 pass, 2 skip, 2 established Utsav opening assertion
  failures. The geography cases all pass. No financial model was changed.
- Integrated Functions: 59/59; Media Functions: 13/13. Existing History's
  preload/cancellation, draggable rail/keyboard and mobile guide checks pass.

Human pronunciation/style listening and physical-device performance remain owner
acceptance items. Automated browser playback does not establish either. Source
recordings, private films, account permissions and the existing financial
presentations are preserved. No MP4 export was requested for this interactive
course. Live release verification is recorded after Pages publishes.
## Satellite Orbits

Open [the public lesson](../learn/geography/orbit/) or use the geography topic
alias `?subject=geography&topic=orbit`. The chapter picker uses the 79-second
AdiChimp film as its clock, with the existing Hindi-English audio and WebVTT
captions. Explore pauses playback and the launch scrubber previews the same film.
The other controls reuse the Earth and satellite artwork. They model a standard
four-signal fix, tangential insertion at 20,200 km, circular speed and period,
and one-way vacuum delay. Earth radius 6,371 km; GM 398,600 km³/s². The
two-body model ignores drag and perturbations. Motion is accelerated. Signal
geometry is illustrative; LVM3 is not presented as a GPS mission.
Run `node tests/learn-orbit.cjs` with Playwright and an H.264-capable browser
(CHROME can specify its executable). Set LEARN_URL to a served learn/index.html
to test outside the fixture. Tested the topic link, CC, seek, Watch/Explore,
thresholds, replay and small/landscape/desktop layouts in Chrome.


### Chapter 1 revision — 15 December 2026

The first Watch chapter now introduces the downhill river analogy, heating and
surface low, slower ocean heating, sea breeze, the equal-height upper pressure
comparison, the complete circulation and a NASA-texture India/Earth transition.
The shared `wind-sequence.js` deterministic canvas function also drives the
landscape and condensed portrait exports. Existing Explore state and controls
remain in `lesson.js` and `model.js`. New recordings are Aoede at final 1.1×
(played at 1), 146.538 seconds total. Within-passage timings are editorial
estimates. The initial aloft dispersion precedes the surface low, while the
complete return leg and upper labels are revealed later for teaching clarity.
The land–sea heating contrast is one contributor to monsoon circulation.

Watch and Explore share the coastal canvas. The river uses a curved channel,
accelerating streaks and impact spray. The warm air parcel expands before
lifting. Its outline represents a volume of air, not a visible cloud.
Render drawWind at the passage fraction and elapsed seconds, using short=true
only for the condensed recordings. Check both aspect ratios at the waterfall,
parcel lift, ocean cutaway, surface inflow and upper return.

V3 draws the valley, moving river, shore and waves procedurally. The coast stays
visible while the waterline rises for the ocean cutaway. Only the India globe
uses an image. Explore uses the same scene with adjustable ground heating.

### Atlas edition
Watch and Explore share wind-sequence.js. Seven Aoede social recordings (1.1×
baked in, playback rate 1) run 143.805 s. The schematic river mesh stores
RGB terrain tint and scaled elevation in alpha. India relief uses Natural Earth
coastlines via QGIS and NOAA ETOPO1 via Basemap. The summer dashed vector
is a conceptual pressure-gradient force, not a trajectory or forecast.
The coastal section is a projected teaching model with an exaggerated mixing
layer. The portrait film uses separate condensed readings. Within-clip cues
are estimated. Test both orientations and zero heating.

### Relative-pressure edition
The same-height pressure example is computed hydrostatically with effective
isothermal column temperatures of 304 K (land) and 298 K (sea). The simplified
mass redistribution gives 1012 and 1014 hPa at sea level and 855.01 and
853.80 hPa at 1500 m. These are illustrative conditions, not measured weather.
Both movie orientations share the full approved comparative explanation.
Sinking is introduced during the upper-air passage; upper return is revealed
with the final loop. Ambient blue particles and cooling warm parcels illustrate
mixing schematically. Within-passage phrase timing remains editorial.
