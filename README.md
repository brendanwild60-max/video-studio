# Video studio

Animated history videos made entirely from code: no editing timeline, no stock footage.
The scene, voice, timing, captions and Shorts all come from text files in `projects/<name>/`.

```
script.md ──▶ voice.wav ──▶ words.json ──▶ scene.js ──▶ render ──▶ video + captions + Shorts
 narration     Kokoro TTS    faster-whisper  canvas 2D    parallel     captions.py, shorts.py
 + CAMERA      (local)       word timing     animation    5 s chunks
```

| Video | Folder |
|---|---|
| [The Great Emu War](https://youtu.be/enKb8JyjSRw) (and [3 Shorts](https://youtube.com/shorts/3k4LezohrC4)) | `projects/emu-war` |
| The Dancing Plague of 1518 | `projects/dancing-plague` |
| The Great Molasses Flood | `projects/molasses-flood` |
| The Paralympic Gold That Wasn't | `projects/spain-paralympics` |
| 30 Days of Locking In | `projects/locking-in` |

## Pipeline

1. **Script:** narration paragraphs, each followed by a `> CAMERA:` line saying what is on screen.
2. **Voice:** `python tools/voice.py projects/<name>` runs Kokoro, a free neural voice, offline on the CPU.
3. **Timing:** `python tools/align.py projects/<name>` gets word timestamps with faster-whisper, so animation lands on the exact word.
4. **Scene:** `scene.js` draws each shot with the small canvas engine in `engines/canvas2d/`. Preview it live with `node engines/canvas2d/serve.mjs`.
5. **Render:** `node engines/canvas2d/render.mjs projects/<name>` renders 5-second chunks in parallel and only re-renders chunks that changed.
6. **Reach:** `tools/captions.py` writes closed captions, and `tools/shorts.py` cuts vertical Shorts with burned-in captions. `upload.md` holds the title, description, chapters and Shorts plan.

`CLAUDE.md` and `.claude/skills/` hold the workflow and the channel's style rules. A Claude Code agent follows them when it builds a scene.

Voice models (`models/`) and rendered videos (`videos/`) are not in the repo. Get the Kokoro
model files from its release page.

Built by directing Claude Code, an AI coding assistant. I wrote the scripts and directed the visual style.
