// Shared 2D engine. Loaded by preview.html and the renderer. Exposes window.VS.
// A scene file sets window.SCENE = { setup(words, duration) -> cues, draw(ctx, t, cues) }.
window.VS = (() => {
  const W = 1920, H = 1080, FPS = 30;
  const C = {
    night: '#0f1b2d', dusk: '#1f3550', sea: '#24476b', foam: '#8fb3d9',
    stone: '#d9d2c3', rock: '#3a3f4a', brass: '#b08a4a', red: '#c8553d', light: '#ffd27a', paper: '#f4efe6',
  };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ease = {
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    linear: (t) => t,
  };
  // progress 0..1 of t between a and b
  const prog = (t, a, b, e = ease.inOut) => e(clamp((t - a) / (b - a)));

  // deterministic pseudo-random from an integer seed
  const rand = (seed) => {
    let x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  // Start time of the nth (0-based) spoken word matching `word`, from words.json.
  function at(words, word, nth = 0, fallback = 0) {
    const key = String(word).toLowerCase().replace(/[^\w']/g, '');
    const hits = words.filter((w) => w.w === key);
    return hits[nth] ? hits[nth].start : fallback;
  }

  // Shot camera: slow push-in 1.00 -> 1.06 around focus (fx, fy) across [a, b], plus optional shake.
  function camera(ctx, t, a, b, fx = W / 2, fy = H / 2, shakeAt = null) {
    const s = lerp(1, 1.06, prog(t, a, b, ease.linear));
    let dx = 0, dy = 0;
    if (shakeAt !== null) [dx, dy] = shake(t, shakeAt);
    ctx.translate(fx + dx, fy + dy);
    ctx.scale(s, s);
    ctx.translate(-fx, -fy);
  }

  // Handheld shake: 1.2 s, 6 px, 7 Hz, decaying.
  function shake(t, start) {
    const u = t - start;
    if (u < 0 || u > 1.2) return [0, 0];
    const amp = 6 * (1 - u / 1.2);
    return [amp * Math.sin(u * 7 * 2 * Math.PI), amp * Math.cos(u * 7 * 2 * Math.PI * 1.13)];
  }

  // Pixel name tags. Call tags.begin() each frame, tags.add(...) per tag, tags.flush(ctx) last.
  // Tags are drawn in screen space (after camera reset) and stacked so they never overlap.
  const tags = {
    list: [],
    begin() { this.list = []; },
    // x, y: screen point of the object; label: <= 4 words; tIn: word time; tOut: when to leave
    add(t, x, y, label, tIn, tOut, lift = 70) {
      const aIn = prog(t, tIn, tIn + 0.35, ease.out);
      const aOut = 1 - prog(t, tOut - 0.25, tOut, ease.linear);
      const alpha = Math.min(aIn, aOut);
      if (alpha <= 0) return;
      this.list.push({ x, y, label: String(label).toUpperCase(), alpha, rise: (1 - aIn) * 12, lift });
    },
    flush(ctx) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = 'bold 26px Consolas, "Courier New", monospace';
      ctx.textBaseline = 'middle';
      const placed = [];
      for (const tg of this.list) {
        const w = ctx.measureText(tg.label).width + 20, h = 26 + 20;
        let bx = clamp(tg.x - w / 2, 96, W - 96 - w);
        let by = tg.y - tg.lift - h + tg.rise;
        // push up until it clears every placed tag (60 px rule)
        for (let guard = 0; guard < 20; guard++) {
          const hit = placed.find((p) => bx < p.x + p.w && bx + w > p.x && Math.abs(by - p.y) < h + 14);
          if (!hit) break;
          by = hit.y - h - 14;
        }
        by = clamp(by, 96, H - 96 - h);
        placed.push({ x: bx, y: by, w });
        ctx.globalAlpha = tg.alpha;
        ctx.strokeStyle = C.paper;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tg.x, tg.y - 8);
        ctx.lineTo(clamp(tg.x, bx + 8, bx + w - 8), by + h);
        ctx.stroke();
        ctx.globalAlpha = tg.alpha * 0.85;
        ctx.fillStyle = C.night;
        ctx.fillRect(Math.round(bx), Math.round(by), Math.round(w), h);
        ctx.globalAlpha = tg.alpha;
        ctx.fillStyle = C.paper;
        ctx.fillText(tg.label, Math.round(bx + 10), Math.round(by + h / 2 + 1));
      }
      ctx.restore();
    },
  };

  // Light glow: 2 circles at r and 2.4r.
  function glow(ctx, x, y, r, k = 1) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = C.light;
    ctx.globalAlpha = 0.12 * k; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.35 * k; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.restore();
  }

  // Fade through night: alpha of the black overlay around a cut at time c (0.4 s total).
  const fadeAt = (t, c) => 1 - clamp(Math.abs(t - c) / 0.2);

  // Start time of a spoken phrase ("then the tank burst"), nth occurrence. Throws if missing,
  // so a script edit that breaks a cue is caught in the preview, not in the final render.
  const norm = (s) => String(s).toLowerCase().replace(/[^\w' ]/g, '').split(/\s+/).filter(Boolean);
  function phrase(words, text, nth = 0) {
    const p = norm(text);
    let seen = 0;
    for (let i = 0; i + p.length <= words.length; i++) {
      if (p.every((w, j) => words[i + j].w === w) && seen++ === nth) return words[i].start;
    }
    throw new Error(`cue not found in words.json: "${text}" #${nth}`);
  }

  // Frame a world point: (x, y) goes to screen center at zoom z.
  function frame(ctx, z, x, y) {
    ctx.translate(W / 2, H / 2);
    ctx.scale(z, z);
    ctx.translate(-x, -y);
  }

  // Geometric person: round head, trapezoid body, 2 dot eyes. (x, feetY) with height hgt.
  // armUp 0..1 raises the arm; face -1 looks left.
  function person(ctx, x, feetY, hgt, coat = C.red, armUp = 0, face = 1, skin = C.stone) {
    const u = hgt / 120;
    ctx.save();
    ctx.translate(x, feetY);
    ctx.scale(face, 1);
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-26 * u, 0); ctx.lineTo(-16 * u, -78 * u); ctx.lineTo(16 * u, -78 * u); ctx.lineTo(26 * u, 0);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(14 * u, -70 * u); ctx.rotate(-armUp * 1.9);
    ctx.fillRect(0, 0, 9 * u, 40 * u); ctx.restore();
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -98 * u, 20 * u, 0, 7); ctx.fill();
    ctx.fillStyle = C.night;
    ctx.fillRect(4 * u, -102 * u, 4 * u, 4 * u); ctx.fillRect(12 * u, -102 * u, 4 * u, 4 * u);
    ctx.restore();
  }

  // Tag anchored to a world point under the current camera transform.
  tags.addWorld = function (ctx, t, x, y, label, tIn, tOut, lift) {
    const p = ctx.getTransform().transformPoint(new DOMPoint(x, y));
    this.add(t, p.x, p.y, label, tIn, tOut, lift);
  };

  return { W, H, FPS, C, clamp, lerp, ease, prog, rand, at, phrase, frame, person, camera, shake, tags, glow, fadeAt };
})();

// Loads a project and returns { draw(t), duration, audioUrl }.
window.loadProject = async (p) => {
  const data = await fetch(`/${p}/words.json`, { cache: 'no-store' }).then((r) => r.json());
  await new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = `/${p}/scene.js?v=${Date.now()}`;
    s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
  const cues = window.SCENE.setup(data.words, data.duration);
  const duration = window.SCENE.duration ? window.SCENE.duration(data.duration) : data.duration + 0.8;
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  return {
    duration,
    cues,
    audioUrl: `/${p}/voice.wav`,
    draw(t) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      VS.tags.begin();
      ctx.save();
      window.SCENE.draw(ctx, t, cues);
      ctx.restore();
      VS.tags.flush(ctx);
    },
  };
};
