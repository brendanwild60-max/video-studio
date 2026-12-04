# Video studio

Animated videos made entirely from code. Always follow the `channel-style` skill (`.claude/skills/channel-style/SKILL.md`).

## Folders
- `projects/<name>/` one video: `script.md`, `voice.wav`, `words.json`, `scene.js`, `notes.md`, `chunks/`
- `engines/canvas2d/` engine (`engine.js`), live preview (`preview.html`), server (`serve.mjs`), renderer (`render.mjs`)
- `tools/` voice (`tts.ps1`) and word timing (`align.py`)
- `videos/` finished MP4s
- `.claude/skills/` the channel style

## Workflow
1. Script: write `projects/<name>/script.md`. Narration paragraphs; under each, a line `> CAMERA: what the camera sees`. Read it out loud, cut textbook sentences.
2. Voice: record or generate `voice.wav` (ElevenLabs, Fish Audio, Cartesia, or free and local: `python tools/voice.py projects/<name> --voice am_michael`; compare voices with `python tools/voice.py --samples` and open /voice-samples/ in the preview server. Write years as digits, they are read as years. `tools/tts.ps1` is the old robotic fallback).
3. Timing: `python tools/align.py projects/<name>` writes `words.json` (faster-whisper word timestamps).
4. Scene: build `scene.js` from the script, the skill and `words.json`.
5. Fix: `node engines/canvas2d/serve.mjs`, open http://localhost:5173/engines/canvas2d/preview.html?p=projects/<name>. Pause, press N, write a note. Notes save to `projects/<name>/notes.md`. Then: "fix the notes in notes.md". If a note repeats, add a rule to the skill's mistakes log.
5b. Stills: `node engines/canvas2d/snap.mjs projects/<name>` writes one frame per shot as contact sheets to `projects/<name>/snaps/` for a fast review without rendering.
6. Render once at the end: `node engines/canvas2d/render.mjs projects/<name>`. Renders 5 s chunks in parallel and only re-renders changed chunks (`--chunks 2,3` to force some, `--force` for all). Output goes to `videos/<name>.mp4`.
6b. Reach: `python tools/captions.py projects/<name>` writes `captions.srt` (upload as closed captions). List 30-60 s segments that open on a hook in `projects/<name>/shorts.json` and run `python tools/shorts.py projects/<name>` for vertical Shorts with a title band and burned-in captions (Shorts only; the main video never has on-screen text). `node engines/canvas2d/thumb.mjs projects/<name>` for the thumbnail. For a browser upload under 10 MB, two-pass encode at ~370k video bitrate.
7. Upload: write a search-first title, description, chapters, tags and a Shorts release plan into `projects/<name>/upload.md`.
