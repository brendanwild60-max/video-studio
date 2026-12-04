---
name: publish-video
description: Finish a video in A:\video-studio after its scene is approved - render, captions, Shorts, thumbnail and upload copy. Use for "publish", "finish", "render and package", "make the shorts and upload text" for a project in projects/<name>.
---

# Publish a finished video

Run from `A:\video-studio`. `<name>` is the folder under `projects/`. Follow `channel-style`; the main video never has on-screen narration text.

## Before you start
Confirm `projects/<name>/` has `scene.js`, `voice.wav`, `words.json` and no open items in `notes.md`. If any is missing or notes are unresolved, stop and say which; do not render.

## Steps (stop at the first failure and report the output)
1. Render once: `node engines/canvas2d/render.mjs projects/<name>` -> `videos/<name>.mp4`. Only changed chunks re-render; `--force` only if asked.
2. Captions: `python tools/captions.py projects/<name>` -> `captions.srt`.
3. Shorts: if `shorts.json` is missing, propose 30-60 s segments that open on a hook (name, start, end, title) and wait for a yes before writing it. Then `python tools/shorts.py projects/<name>`.
4. Thumbnail: `node engines/canvas2d/thumb.mjs projects/<name>`.
5. Upload copy: write `projects/<name>/upload.md` with a search-first title, description, chapters from `words.json`, tags, and a Shorts release plan. Chapters start at 0:00 and are at least 10 s apart.

## Report
List each output file with its size. For a browser upload under 10 MB, say it needs a two-pass encode at ~370k video bitrate, and do it only if asked.
