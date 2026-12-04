---
name: channel-style
description: The channel's visual and sound style for every animated video made in this studio. Read before planning, building, fixing or rendering any scene, video, script-to-video job, or render in A:\video-studio.
---

# Channel style: 2D flat explainer

Every number here is a rule, not a suggestion. If a scene needs to break one, say so in chat first.

## Format
- Canvas 1920x1080, 30 fps, drawn with the 2D canvas API through `engines/canvas2d/engine.js`.
- One `scene.js` per project. `draw(ctx, t)` must be a pure function of `t` (seconds): no `Math.random()` without `VS.rand(seed)`, no state carried between frames. The renderer jumps to any frame in any order.
- Safe area: keep tags and key objects inside 96 px from every edge.

## Look
- Flat shapes only. No outlines, no gradients except the sky (one vertical 2-stop gradient), no drop shadows.
- Palette (use these hex values only, plus alpha):
  - night `#0f1b2d`, dusk `#1f3550`, sea `#24476b`, foam `#8fb3d9`
  - stone `#d9d2c3`, rock `#3a3f4a`, brass `#b08a4a`, red `#c8553d`, light `#ffd27a`, paper `#f4efe6`
- Day palette (daylight scenes; defined as `DAY` in the scene):
  - skyTop `#8fa6bb`, skyLow `#c9d3db`, grey sky `#9aa1a8`, summer sky `#9cc8e8`, sun `#ffe7a8`
  - brick `#8e4a3b`, brickDark `#6e392e`, steel `#5c6670`, street `#7d8087`, pavement `#a3a29c`
  - molasses `#3d2210`, molassesLit `#7a4a22`, tank paint `#5a3a2a`, grass `#5f8a5a`, tree `#3f6b45`, water `#4f6f8c`
- Insert cards (thermometers, documents, maps) sit on `dusk` with the object centered and filling 60% of the frame.
- Light sources are `#ffd27a` with additive glow: 2 circles at radius r and 2.4r, alpha 0.35 and 0.12.
- Characters: simple geometric figures (round head, trapezoid body, no faces beyond 2 dot eyes). Height 90-140 px in wide shots. Never stick figures.

## Camera
- Each shot is still. Every shot slowly pushes in: scale 1.00 -> 1.06 over the shot, centered on the shot's focus point (`VS.camera`).
- Shot length 2.5 s minimum, 7 s maximum.
- Cuts land on the first word of the sentence that starts the new idea (from `words.json`), 0.15 s before the word starts.
- Transitions: hard cut, or 0.4 s fade through `#0f1b2d` when time or place jumps.
- After a disaster or shock moment: handheld shake for 1.2 s, amplitude 6 px, decaying, frequency 7 Hz (`VS.shake`).

## Telling the story on screen
- Show, don't tell. No subtitles. Never put narration text on screen.
- Pixel name tags only (`VS.tag`): monospace bold 26 px, uppercase, `#f4efe6` text on `#0f1b2d` at 0.85 alpha, 10 px padding, 3 px pointer line to the object.
- A tag says at most 4 words. Max 3 tags on screen at once.
- Tags appear in 0.35 s (ease out) when their word is spoken and leave 0.25 s before the cut.
- Numbers that matter (years, counts) can count up inside a tag.

## Motion
- Default easing `VS.ease.inOut` (cubic). Entrances 0.4-0.8 s. Nothing moves faster than 900 px/s.
- Ambient motion in every shot (waves, stars twinkle, smoke) so no frame is ever frozen.

## Sound
- Narrator: Kokoro voice `am_michael`, speed 0.95, 0.45 s pause between paragraphs (`python tools/voice.py projects/<name>`). Same voice on every video; it is part of the brand.
- The voice track drives timing. Run `tools/align.py` and use word times; never hard-code seconds for anything tied to speech.
- No sound effects unless the script needs one. If used: at least 18 dB under the voice, and never the same effect twice within 10 s.
- Music is the creator's own file, mixed 20 dB under the voice.

## Mistakes log (add a rule every time a fix note repeats)
Each round: date, the repeated problem, the rule that prevents it.

- (2026-11-16, molasses-flood) People hidden behind a wagon drawn after them: draw large props first, characters last, and give every carried or moving character a capped drift so they never end on top of each other.
- (2026-11-16, molasses-flood) Floods and water filling half the frame as a flat slab: keep liquid depth under 45 px at street scale, frame zoomed shots so liquid is at most 40% of the frame, and give every liquid surface moving streaks.
- (2026-11-16, molasses-flood) Colors from the wrong palette object (`C.brickDark` undefined -> silently wrong fill): day colors live in `D`, base colors in `C`; grep for `C\.` names not in the engine palette before rendering.
- (2026-11-16, locking-in) A wall turned black because `mix()` was nested: `mix()` returns `rgb(...)` and only reads hex. Always pass hex values into `mix()`; precompute an in-between hex if needed.
- (2026-11-16, locking-in) A rising sun drew below the window frame: anything seen through a window or screen gets clipped to that opening.
- (2026-11-16, locking-in) Progress stories: show the change in the set itself (room light and wall color climb with the days, clutter disappears), not only in tags.
- Before rendering, run `node engines/canvas2d/snap.mjs projects/<name>` and review every shot's still; it also prints any shot outside 2.5-7 s.
- (round 0) Tags overlapping each other: `VS.tag` stacks tags that would overlap; never position two tags within 60 px vertically by hand.
