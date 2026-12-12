# Company to Crown: landscape learning presentation

The learning entry is `learn/index.html` (`?part=1` or `?part=2`). It is a
read-only presentation of the existing saved Motion Studio drafts. It never
uploads assets, saves a second draft, generates narration or modifies a project.
`learn/company-to-crown.js` contains navigation metadata and stable project/scene
IDs only. Scene timing, maps, artwork and audio remain in the canonical draft.

| Part | Existing project | Revision inspected | Native scenes |
| --- | --- | --- | --- |
| One | `884dd08c-6cf3-4e59-a94e-2f0ad5d1d1f0` | 100 | 49 |
| Two | `78e46fa4-09ad-459a-8f7b-67ceaece0415` | 1 | 22 |

The player resolves the latest saved revision when a part is explicitly opened.
That revision stays fixed throughout the playback/export session. Chapter times
are derived from stable scene IDs, so a timing revision does not leave obsolete
hardcoded navigation timestamps. A removed chapter scene produces an actionable
error rather than a jump into an unrelated scene. The historical date indicator
uses the authored chapter date/range; it does not interpolate invented years.
Historical chronology can rewind independently of the narration playhead.

On phones, a prominent portrait guide asks the viewer to rotate and enter
fullscreen. In landscape it becomes a dismissible fullscreen prompt and clears
in landscape fullscreen. Fullscreen is requested directly from a tap; landscape
locking is attempted only when supported, with manual rotation instructions
otherwise. Returning to portrait pauses active narration without restarting it.
Browsers without fullscreen support retain an explicit manual-view fallback.
`tests/creator-mobile-view-browser.cjs` covers this guide independently of media.

## Playback and export

`creator/presentation/` is the reusable runtime, separated from the film metadata.
The renderer delegates native maps, graphics, portraits and animation to the
existing `createStudioRenderer`. It loads one scene's artwork at a time and
releases the previous scene/map before allocating another. The fetched-original
cache is bounded to 24 MiB and does not retain larger originals. Scene changes
can buffer while a new native map initializes; seamless prewarmed maps are not
claimed. There is at most one active native map per presentation renderer.
The native frame stays at the authored Full HD dimensions in preview and export;
CSS fits it to the screen. Reducing the native map viewport without compensating
its zoom would change the visible geography, so that optimization is not applied.

The lightweight HTML/CSS/JS shell loads without Firebase, the map engine, the
editor UI or the encoding vendor bundle. Auth and rendering load on Open. The
other part and its media remain unloaded until selected. Playback uses streamed
HTML audio and the original media URLs, not whole-recording Web Audio decoding.
Media-element audio supplies narration time. Intentional narration gaps use a
monotonic clock. A boundary that needs a new scene/recording pauses preparation
and resumes from the same timestamp. Seeks are serialized and coalesced; stale
operations cannot restart playback. Hidden pages pause.

Part One retains the original three-clip edit: the first 101.56 seconds of the
original recording, the 18.472583333333333-second Mir Jafar insertion, then the
original resumed at source time 111.3 for 140.727375 seconds. Part Two retains
`MW-Part-Two-master.wav`, duration 261.83975 seconds. No playback-speed multiplier
or synthesis runs. Existing speed adjustments in the source bytes are retained.

Download narrated MP4 loads the existing encoder on demand. It uses the same
timestamp-based native renderer at Full HD/30 fps and the existing audio mixer,
including original trims, insertions, fades and gains. Export alone decodes the
needed source recordings. The preview renderer is released during export and
restored afterward. Downloading creates a local MP4; it does not upload another
copy to cloud media. Missing originals block completion.

## Access and eventual integration

The initial release uses the owner's existing Firebase session and authorized
media service. Private media stays private. The sign-in screen is intentional;
this is not an unauthenticated public asset publishing endpoint. Account changes
stop playback, close the presentation and clear its cached media.

AptitudeLab integration can reuse the generic runtime with another journey
descriptor. Public lessons need a deliberately published read-only release and
authorized delivery of its referenced media. Do not expose private originals or
weaken ownership checks to remove the sign-in screen.

Do not delete the Creator projects yet: they currently own the canonical scene
definitions read by this player. Media is already stored once under stable
content identities; opening this view does not double that storage. If authoring
ownership moves later, migrate the canonical metadata and verify the replacement
loader/export first. Archiving a project entry and deleting its media are
different actions. Preserve all original recordings during cleanup.

## Verification

Run `node --test tests/creator-presentation.mjs` and
`node tests/creator-presentation-browser.cjs` with a working Playwright Chromium.
The browser check uses the real shell/runtime, native MapLibre rendering and MP4
encoder with controlled account/media fixtures. It checks lazy initial loading,
historical date changes, restored map pixels after backward seeking, inserted
audio boundaries, pausing, desktop/landscape-phone layouts, part isolation,
account-change cleanup and web/export frame parity. Its short narrated export
spans a map/date transition and a three-clip narration edit. Synthetic tone audio
is test evidence for timing, not evidence that the original narration was heard.

The production drafts were separately read and validated with all 49/22 scenes,
original audio references and chapter IDs intact. Live signed-in playback with
private originals, subjective narration listening, physical-device performance
and full original-film MP4 exports require separate acceptance evidence. Do not
describe controlled browser fixtures as completion of those checks.

### Verification recorded on 12 December 2026

- Six presentation unit tests and 69 focused native Creator/map unit cases passed.
- The presentation browser scenario passed in Chrome for Testing 159: backward
  seek restored identical native map pixels, the edited narration streamed across
  its three clip boundaries, part loading remained isolated and an account switch
  cleared the player. Desktop 1440×900 and landscape 844×390 / 667×375 controls fit;
  portrait 390×844 remained usable without horizontal overflow.
- The test shell fetched 20,902 bytes of subresources before Open (about 25 KB
  including HTML). This excludes the on-demand auth, map, fonts and lesson media;
  it is a controlled local-load measurement, not a phone/network speed claim.
- A 1.5-second native proof spanning the map/date transition and inserted audio
  encoded to 1920×1080, 30 fps, H.264 with Opus audio. FFprobe and a full FFmpeg
  decode passed. Frequency checks confirmed original → insert → original source
  audio in the exported window. The audio tail differed by under one frame.
- Existing map-animation, map-editor and history-workspace browser checks passed.
  The initial unbranded Chromium lacks H.264 encoding; a working Chrome for
  Testing runtime was used for the narrated presentation export proof.
- The older full Studio composition browser scenario timed out at its initial
  ready/save control before the new presentation was loaded. That unrelated
  editor scenario is not reported as passing; the new mounted player and native
  export were exercised directly by the dedicated presentation check.
- Production build and site-reference checks passed. The full root unit suite
  reported 432 passed, two skipped and two pre-existing Jeevan Utsav opening
  assertion failures. The 50 default-Functions and 13 media-service tests passed
  separately because the root command stops before them on those assertions.

No live draft was changed, no media uploaded or deleted, and no TTS was generated.
