# Learn Geography: Indian Monsoon foundations

Goal: [#242](https://github.com/invincy/invincible/issues/242).
Open `learn/index.html?subject=geography`. History's existing `?part=1` and
`?part=2` routes and saved Creator projects remain unchanged.

## Approved scope and next stages

Prototype 1 teaches heating, expansion/buoyancy, upper-level pressure differences,
column-mass redistribution, surface pressure and the complete thermal circulation.
It uses one SVG scene and one model for both narrated Watch and interactive Explore.
No globe, numerical fluid solver, HyperFrames dependency, new editor, backend
deployment, authentication change or private-film migration is introduced.

The subsequent learning sequence is Coriolis, global circulation and pressure
belts, seasonal ITCZ movement, then Indian monsoon flow/moisture/terrain and
relevant jets. A rotatable globe belongs to those later spatial explanations;
cross-sections remain available where they explain vertical motion better.

## Source and model

- [University of Wisconsin–Madison CIMSS: sea breeze](https://cimss.ssec.wisc.edu/wxwise/gifs/seabrz.html)
  explains expansion, the upper horizontal gradient, removal/addition of column
  mass, surface gradients and the return circulation.
- [NOAA: The Sea Breeze](https://www.noaa.gov/jetstream/ocean/sea-breeze)
  provides the surface/upper return-flow mechanism and same-altitude comparison.

`learn/geography/model.js` describes two equal-area, isothermal hydrostatic
columns with pressure `p(z) = p_surface * exp(-g*z/(R*T))`. The reference column
is 288.15 K; the heated column adds up to 20 K. An equal-and-opposite surface
pressure transfer conserves combined column mass. At full redistribution,
the pressure contrast reverses at 1.5 km; the upper comparison is at 3 km.

This is a prescribed illustrative equilibrium, not a solved weather simulation.
Explore's heating slider controls the established circulation. Watch first
changes temperature without redistributing column mass, then introduces upper
flow, then changes mass/surface pressure. It does not teach that heating alone
instantly lowers surface pressure. Pressure decreases with height in BOTH columns.
Higher/Lower always compares left/right at the same altitude. Directions,
relative strength and exaggerated column expansion are schematic, not observations.

`scene.js` owns the only SVG scene. `lesson.js` hands the same live state to
Explore, pauses narration and accepts heating input; returning to Watch restores
the saved narration position. Labels do not alter physics. Reduced motion keeps
static arrows and particles. Hidden pages pause playback and exploration.

## Narration and timing

Six new Hindi+English recordings were generated through the existing Creator
Studio connection with Gemini Aoede, Social delivery, final speed 1.2x applied
once. Browser playback stays at rate 1. The final decoded duration is
105.1917916667 seconds. `narration.json` stores the text; `recordings.js` stores
each final file's decoded duration, size and SHA-256 identity.

These six new educational lesson MP3s are intentionally released as site assets.
No existing project audio, private film, original recording or account media was
published, overwritten or retimed. Expiring signed URLs are not source references.

Watch reuses `creator/presentation/audio.js` and `controller.js`. Audio time is
the master clock. Each separately recorded passage is one conceptual visual
anchor; heating and redistribution ease in over the first 1.2 seconds of their
passage. These are clip-boundary cues, not word-level alignment. Particle positions
are evaluated from absolute narration time, so backward seek/replay restores the
same frame. Explore uses its own elapsed phase only while the user controls it.
MP3 container duration includes encoder padding; decoded durations drive the
authored timeline, as in the existing presentation runtime.

Two jobs hit the backend's combined quota/concurrency guard. No limits or models
were changed. Later bounded attempts completed; all six saved MP3s passed checksum
verification and full FFmpeg decoding. Human pronunciation/style listening is
still an owner review item; automated playback does not establish speech quality.

## Verification — 12 December 2026

- Eight focused unit cases cover equal-pressure/no-flow, expansion without a
  surface low, mass conservation/opposite gradients, decreasing pressure with
  height, heating response, label isolation, measured boundaries, deterministic
  seeking and all six released media identities.
- `node tests/learn-geography-browser.cjs` exercises the real scene and MP3s,
  Watch/Explore handoff, label visibility, zero/strong heating, pause/seek/replay,
  blocked playback, delayed playback cancellation, reduced motion and layout at
  320x568, 390x844, 844x390, 768x1024, 1024x768, 1280x720, 1440x900 and 1920x1080.
- Existing History presentation units (9) and preload/rail browser checks pass.
  Its mobile guide check initially timed out on the final synthetic coarse-pointer
  resize; the unchanged baseline and a bounded retry both passed. The History
  renderer, original narration and export code were not changed.
- Production React build, UI design-system checks and site references pass.
  Root units: 442 pass, 2 skip, 2 unchanged Utsav opening assertion failures before
  the final media-identity case was added; all eight final geography units pass.
  Default Functions: 50 pass. Media Functions: 13 pass.

The complete 105.1917916667-second narrated journey passed in Chromium, playing
all six actual MP3s once in order at rate 1 and stopping on the final step. Missing
audio, autoplay denial and delayed-play cancellation also passed; no browser
page errors were reported. The two-column scene was visually reviewed on desktop
and phone screenshots, with primary playback beside the diagram and Explore's
heating control above it on phones.

Local screenshots are development evidence, not a physical-device performance
claim. Live publication is checked separately. No MP4 export was requested for
this interactive lab.
