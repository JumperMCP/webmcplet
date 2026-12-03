# WebMCPlet launch video

The launch video, rendered from code with [Remotion](https://www.remotion.dev/).
Every frame comes from files in this folder: the script, list data computed with
WebMCPlet itself, and a generated (or recorded) voice-over. To change the video,
edit a file and render again.

## Quick start (macOS)

Needs Node.js 20 or later (`brew install node`).

```sh
cd launch-video
npm install          # Remotion, rough.js, and Kokoro as a fallback voice
npm run voice        # speak each line of both videos (see Voice); -- --all re-speaks every line
npm run studio       # preview in the browser, scrub, hot reload
npm run render       # both videos, 1920x1080, 30 fps: out/webmcplet-launch.mp4
                     # and out/webmcplet-showcase.mp4 (render:launch or
                     # render:showcase for one)
```

Screenshots for the finale (`npm run lists -- --shots`) use your installed Google
Chrome through Playwright; without Chrome, run `npx playwright install chromium` once.

npm 11 and later may list packages whose install scripts it did not run
(esbuild, sharp, onnxruntime-node, protobufjs). The voice and render steps do
not need them on macOS: esbuild and sharp ship their binaries as platform
packages, and onnxruntime-node is only used by the optional Kokoro engine. If a
step reports a missing binary, approve that package with
`npm install-scripts approve <package>` and run `npm install` again.

Without `npm run voice` the video still previews and renders, silent, with each
scene's length estimated from its word count.

## Stages

Each stage reads files and writes files, so any one can be re-run alone. Nothing a
stage writes is committed (see `.gitignore`); `npm run timeline`, which studio,
stills and render run first, builds the list data when it is missing.

| Stage | Command | Reads | Writes |
| --- | --- | --- | --- |
| Script | edit by hand | | `script.yaml` |
| Data | `npm run data` | pinned Awesome Open\* README, `../build.cjs`, `../webmcplet.js` | `src/generated/data.json` |
| Lists | `npm run lists` (`-- --shots` on your Mac) | `lists.yaml`, each list's README at its current commit | `src/generated/lists.json`, `public/lists/*.jpg` |
| Voice | `npm run voice` (`-- --script <file>` for one video) | `script.yaml`, `showcase.yaml` | `public/voice/*.wav`, `public/voice/manifest.json` |
| Timeline | `npm run timeline` (runs before studio, stills, render) | `script.yaml`, `showcase.yaml`, voice manifest | `src/generated/timeline.json`, `timeline-showcase.json` |
| Stills | `npm run stills` | everything above | `out/stills/*.png`, `out/stills/contact.png`, `out/stills/showcase/*.png` |
| Render | `npm run render` (`render:launch` / `render:showcase` for one) | everything above | `out/webmcplet-launch.mp4`, `out/webmcplet-showcase.mp4` |

- **Script** (`script.yaml`): one entry per scene: the component that draws it, the
  voice-over line, an optional handwritten note, and for scenes not animated yet a
  `picture` description shown on a storyboard panel.
- **Data**: the list is built from a pinned revision of the Awesome Open\* README
  by WebMCPlet's own `build.cjs markdown`. Queries in `script.yaml` run through
  WebMCPlet's real `find`, and the exact-phrase count shows what Cmd+F would find.
  The tool call and result JSON on screen are these results.
- **Lists**: the finale's card wall. `lists.yaml` holds the 15 lists from the
  outreach sheet with their "What to try" question and section or query. The step
  pins each list's commit and runs the question through WebMCPlet's search on its
  README, so the answers are real; only the deployment is illustrative, and every
  zoomed card says so. `--shots` captures each site with Playwright; the sites are
  not reachable from the cloud, so run it on the Mac. Cards without a capture show
  a drawn stand-in.
- **Voice**: by default the local Chatterbox TTS Server at `http://127.0.0.1:5801`,
  cloning the owner's own "British female" reference voice with a fixed seed
  (about 12 s per line). Set `voice.engine: kokoro` in `script.yaml` to use
  [Kokoro](https://github.com/hexgrad/kokoro) (Apache-2.0) inside Node instead,
  with no server. Each line is split at its beat marks (` / ` short, ` // ` long); every phrase is
  spoken on its own, cached, and joined with exact silence, so pauses land where
  the script puts them. `voice.pronounce` fixes names (WebMCPlet), and
  `exaggeration`, `cfg_weight` and `temperature` set the delivery, per scene too. For your own voice, save
  `public/voice/<scene>.wav` and set `recorded: true` on that scene.
  `voice.polish` runs each finished line through ffmpeg (rumble cut, less boxy
  low mids, more presence and air, loudness to -16 LUFS). It is a stopgap for a
  muffled reference recording; a cleaner recording is the real fix. It needs
  `ffmpeg` on PATH (`brew install ffmpeg`), and is skipped with a warning without it.
- **Timing**: a scene lasts as long as its line plus `pad`. Scene animations are
  timed as fractions of their scene, so a rewritten line re-times its scene.
- **Captions**: burned in from the script text, one per phrase (long phrases
  split), timed from the spoken phrases.

## Layout

- `src/Video.tsx`: the scene sequence, captions, voice and watermark.
- `src/scenes/`: one component per animated scene (`Curated`, `OneScript`,
  `AgentTools`, `Finale`) and `Placeholder` for storyboard panels.
- `src/components/`: `Rough` (hand-drawn shapes with rough.js that "boil" every 4
  frames), `BrowserWindow`, `ListPage`, `Camera` (eased zoom and pan between
  shots), `HandNote`, `Caption`, `Paper` (grain), `Watermark`.
- `src/theme.ts`: colours from the Awesome Open\* site tokens (mist, white, ink,
  Prussian), the one pink accent, fonts (Caveat, IBM Plex
  Mono, Space Grotesk from Google Fonts, OFL).

## Assets

- `public/brand/awesome-topic.png`: the Awesome Lists logo from
  [github/explore](https://github.com/github/explore/tree/main/topics/awesome),
  CC-BY-4.0.
- `public/brand/jumper01_256.png`: the Jumper MCP watermark. Add it from the
  jumpermcp.dev repository; the watermark is skipped while the file is missing.

Remotion is free for individuals and companies of up to three people
([licence](https://www.remotion.dev/license)).

## The showcase video (for list maintainers)

A second, shorter video from the same setup: Composio's Awesome Claude Skills
before (a README on GitHub) and after (the companion page the WebMCPlet Action
builds), based on the independent showcase at
https://jumpermcp.github.io/webmcplet/composio/. Its script is `showcase.yaml`,
which takes fps, size, voice, handwriting font and watermark from `script.yaml`;
its scenes are in `src/showcase/`. Both videos share `src/theme.ts` (colors and
fonts) and the components in `src/components/`, so a change there shows in both.

```sh
npm run showcase-data      # the showcase's list.json, run through WebMCPlet's search
npm run voice:showcase     # this video's lines only (npm run voice does both)
npm run render:showcase    # out/webmcplet-showcase.mp4
```

`showcase-data` fetches the published `list.json`; where that site is not
reachable, build the showcase locally (see `showcase/composio/README.md` on
`main`) and pass `-- --list <path to list.json>`. Add `--shots` to capture the
live page and its search panel into `public/showcase/` for the "design & UX"
beat (`--from <url>` points it at a local build). The end card says the
showcase is independent and not endorsed by Composio.
