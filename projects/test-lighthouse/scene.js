// The Keeper: 20 s test scene. Style: channel-style skill. All timing from words.json.
(() => {
  const { W, H, C, prog, lerp, ease, rand, at, camera, tags, glow, fadeAt, clamp } = VS;

  // ---------- pieces ----------
  function sky(ctx, horizon) {
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, C.night); g.addColorStop(1, C.dusk);
    ctx.fillStyle = g; ctx.fillRect(-100, -100, W + 200, horizon + 100);
  }
  function stars(ctx, t, horizon) {
    ctx.fillStyle = C.paper;
    for (let i = 0; i < 90; i++) {
      const x = rand(i) * W, y = rand(i + 500) * (horizon - 60);
      ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * (1 + rand(i + 900) * 2) + i));
      const s = rand(i + 77) > 0.85 ? 4 : 2;
      ctx.fillRect(Math.round(x), Math.round(y), s, s);
    }
    ctx.globalAlpha = 1;
  }
  function sea(ctx, t, top) {
    ctx.fillStyle = C.sea; ctx.fillRect(-100, top, W + 200, H - top + 100);
    ctx.fillStyle = C.foam;
    for (let row = 0; row < 7; row++) {
      const y = top + 30 + row * row * 14 + row * 20;
      const speed = 20 + row * 12, len = 40 + row * 18;
      ctx.globalAlpha = 0.15 + row * 0.05;
      for (let k = -1; k < 9; k++) {
        const x = ((k * 260 + rand(row) * 260 + t * speed) % (W + 300)) - 150;
        ctx.fillRect(Math.round(x), Math.round(y + Math.sin(t * 1.6 + k + row) * 3), len, 3 + row * 0.6);
      }
    }
    ctx.globalAlpha = 1;
  }
  function rocks(ctx, cx, baseY, s = 1) {
    ctx.fillStyle = C.rock;
    ctx.beginPath();
    ctx.moveTo(cx - 330 * s, baseY + 40 * s);
    ctx.lineTo(cx - 250 * s, baseY - 20 * s); ctx.lineTo(cx - 170 * s, baseY - 50 * s);
    ctx.lineTo(cx - 60 * s, baseY - 70 * s); ctx.lineTo(cx + 90 * s, baseY - 60 * s);
    ctx.lineTo(cx + 200 * s, baseY - 30 * s); ctx.lineTo(cx + 320 * s, baseY + 40 * s);
    ctx.closePath(); ctx.fill();
  }
  // Rotating beam seen from the side: length follows cos(angle), lantern flares when it faces us.
  function beam(ctx, x, y, t, on = 1, s = 1) {
    if (on <= 0) return;
    const a = t * 1.1;
    const dir = Math.cos(a), facing = Math.max(0, Math.sin(a));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = C.light;
    ctx.globalAlpha = 0.3 * on * (0.4 + 0.6 * Math.abs(dir));
    const L = 1500 * dir * s;
    ctx.beginPath();
    ctx.moveTo(x, y - 10 * s); ctx.lineTo(x + L, y - 120 * s); ctx.lineTo(x + L, y + 110 * s); ctx.lineTo(x, y + 10 * s);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    glow(ctx, x, y, (26 + 30 * facing) * s, on);
  }
  // Lighthouse with base at (x, baseY). Returns key points.
  function lighthouse(ctx, x, baseY, s, t, lightOn, litWindows = 3) {
    const h = 520 * s, wb = 120 * s, wt = 78 * s, top = baseY - h;
    ctx.fillStyle = C.stone;
    ctx.beginPath();
    ctx.moveTo(x - wb / 2, baseY); ctx.lineTo(x - wt / 2, top); ctx.lineTo(x + wt / 2, top); ctx.lineTo(x + wb / 2, baseY);
    ctx.closePath(); ctx.fill();
    // red bands
    ctx.fillStyle = C.red;
    for (const f of [0.22, 0.58]) {
      const y0 = baseY - h * f, y1 = y0 - 60 * s;
      const w0 = lerp(wb, wt, f), w1 = lerp(wb, wt, f + (60 * s) / h);
      ctx.beginPath();
      ctx.moveTo(x - w0 / 2, y0); ctx.lineTo(x - w1 / 2, y1); ctx.lineTo(x + w1 / 2, y1); ctx.lineTo(x + w0 / 2, y0);
      ctx.closePath(); ctx.fill();
    }
    // windows, lit from the bottom up as Ada climbs
    for (let i = 0; i < 3; i++) {
      const y = baseY - h * (0.38 + i * 0.2);
      ctx.fillStyle = i < litWindows ? C.light : C.rock;
      ctx.fillRect(Math.round(x - 9 * s), Math.round(y), Math.round(18 * s), Math.round(30 * s));
    }
    // door
    ctx.fillStyle = C.rock;
    ctx.fillRect(Math.round(x - 20 * s), Math.round(baseY - 70 * s), Math.round(40 * s), Math.round(70 * s));
    // gallery, lantern, dome
    ctx.fillStyle = C.rock; ctx.fillRect(x - 70 * s, top - 14 * s, 140 * s, 14 * s);
    ctx.fillStyle = lightOn > 0 ? C.light : C.dusk;
    ctx.globalAlpha = 0.35 + 0.65 * lightOn; ctx.fillRect(x - 42 * s, top - 84 * s, 84 * s, 70 * s); ctx.globalAlpha = 1;
    ctx.fillStyle = C.rock;
    for (const dx of [-42, -14, 14, 38]) ctx.fillRect(x + dx * s, top - 84 * s, 4 * s, 70 * s);
    ctx.fillStyle = C.red;
    ctx.beginPath(); ctx.moveTo(x - 52 * s, top - 84 * s); ctx.lineTo(x, top - 130 * s); ctx.lineTo(x + 52 * s, top - 84 * s); ctx.closePath(); ctx.fill();
    return { lamp: [x, top - 50 * s], door: [x, baseY - 70 * s], gallery: [x, top - 14 * s] };
  }
  // Geometric person: round head, trapezoid body, 2 dot eyes. (x, feetY), height hgt.
  function person(ctx, x, feetY, hgt, coat = C.red, armUp = 0) {
    const u = hgt / 120;
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(x - 26 * u, feetY); ctx.lineTo(x - 16 * u, feetY - 78 * u); ctx.lineTo(x + 16 * u, feetY - 78 * u); ctx.lineTo(x + 26 * u, feetY);
    ctx.closePath(); ctx.fill();
    // arm
    ctx.save(); ctx.translate(x + 14 * u, feetY - 70 * u); ctx.rotate(-armUp * 1.9);
    ctx.fillRect(0, 0, 9 * u, 40 * u); ctx.restore();
    ctx.fillStyle = C.stone; ctx.beginPath(); ctx.arc(x, feetY - 98 * u, 20 * u, 0, 7); ctx.fill();
    ctx.fillStyle = C.night;
    ctx.fillRect(x + 4 * u, feetY - 102 * u, 4 * u, 4 * u); ctx.fillRect(x + 12 * u, feetY - 102 * u, 4 * u, 4 * u);
  }
  function gear(ctx, x, y, r, a, teeth = 12) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = C.brass;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const rr = i % 2 ? r : r * 1.18, ang = (i / (teeth * 2)) * Math.PI * 2;
      ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.rock; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, 7); ctx.fill();
    ctx.restore();
  }
  function ship(ctx, x, y, s, tilt) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    ctx.fillStyle = C.red;
    ctx.beginPath(); ctx.moveTo(-110 * s, -30 * s); ctx.lineTo(110 * s, -30 * s); ctx.lineTo(80 * s, 10 * s); ctx.lineTo(-90 * s, 10 * s); ctx.closePath(); ctx.fill();
    ctx.fillRect(-4 * s, -190 * s, 8 * s, 160 * s);
    ctx.fillStyle = C.paper;
    ctx.beginPath(); ctx.moveTo(8 * s, -180 * s); ctx.lineTo(90 * s, -45 * s); ctx.lineTo(8 * s, -45 * s); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8 * s, -150 * s); ctx.lineTo(-80 * s, -45 * s); ctx.lineTo(-8 * s, -45 * s); ctx.closePath(); ctx.fill();
    ctx.restore();
    glow(ctx, x + 100 * s, y - 40 * s, 6 * s, 0.8);
  }

  // ---------- shots ----------
  function shotExterior(ctx, t, a, b, cues, final) {
    const horizon = 700;
    const lx = 1180, base = 840, s = 1;
    camera(ctx, t, a, b, lx, 560);
    sky(ctx, horizon); stars(ctx, t, horizon); sea(ctx, t, horizon);
    rocks(ctx, lx, base + 30, 1.2);
    // shot 1: windows light one by one while she climbs; shot 4: all lit
    const climb = final ? 1 : prog(t, cues.climbed, cues.night1, ease.linear);
    const pts = lighthouse(ctx, lx, base, s, t, 1, final ? 3 : Math.floor(climb * 3.999));
    beam(ctx, pts.lamp[0], pts.lamp[1], t, 1, s);
    if (!final) {
      // Ada walks to the door and goes in as the climb starts
      const walk = prog(t, 0.4, cues.climbed, ease.inOut);
      const inside = prog(t, cues.climbed - 0.2, cues.climbed + 0.3, ease.linear);
      ctx.globalAlpha = 1 - inside;
      person(ctx, lerp(lx - 260, lx - 30, walk), base, 120);
      ctx.globalAlpha = 1;
      tags.add(t, lerp(lx - 260, lx - 30, walk), base - 130, 'Ada, keeper', cues.ada, cues.climbed + 0.4);
      const step = Math.round(clamp(climb) * 112);
      if (t > cues.n112 - 0.4) tags.add(t, lx + 70, pts.gallery[1] + 120, `Step ${step} / 112`, cues.n112 - 0.4, b);
    } else {
      person(ctx, lx + 52, pts.gallery[1], 40, C.red);
      const yr = Math.round(lerp(1890, 1930, prog(t, cues.forty, cues.endNight, ease.inOut)));
      tags.add(t, pts.gallery[0] + 90, pts.gallery[1], `${yr}`, cues.forty - 0.3, b - 0.25);
    }
  }

  function shotLantern(ctx, t, a, b, cues) {
    camera(ctx, t, a, b, 1000, 560);
    ctx.fillStyle = C.dusk; ctx.fillRect(-100, -100, W + 200, H + 200);
    // windows to the night
    ctx.fillStyle = C.night;
    for (let i = 0; i < 4; i++) ctx.fillRect(140 + i * 430, 120, 380, 560);
    ctx.save(); ctx.beginPath(); for (let i = 0; i < 4; i++) ctx.rect(140 + i * 430, 120, 380, 560); ctx.clip();
    stars(ctx, t, 700); ctx.restore();
    ctx.fillStyle = C.rock; ctx.fillRect(-100, 820, W + 200, 400);
    // lens: striped drum, stripes scroll to show it turning
    const lx = 1000, ly = 470, lw = 300, lh = 420;
    ctx.save(); ctx.beginPath(); ctx.roundRect(lx - lw / 2, ly - lh / 2, lw, lh, 40); ctx.clip();
    ctx.fillStyle = C.foam; ctx.globalAlpha = 0.5; ctx.fillRect(lx - lw / 2, ly - lh / 2, lw, lh);
    ctx.globalAlpha = 0.8; ctx.fillStyle = C.paper;
    const turn = (t * 60) % 60;
    for (let x = -lw / 2 - 60; x < lw / 2 + 60; x += 60) ctx.fillRect(lx + x + turn, ly - lh / 2, 14, lh);
    ctx.restore(); ctx.globalAlpha = 1;
    // flame on the wick
    const fl = 1 + 0.08 * Math.sin(t * 13) + 0.05 * Math.sin(t * 7.3);
    ctx.fillStyle = C.light;
    ctx.beginPath(); ctx.ellipse(lx, ly + 40, 26 * fl, 50 * fl, 0, 0, 7); ctx.fill();
    glow(ctx, lx, ly + 40, 70 * fl, 1);
    ctx.fillStyle = C.rock; ctx.fillRect(lx - 40, ly + 90, 80, 30); ctx.fillRect(lx - 10, ly + 120, 20, 230);
    // clockwork gears (wound from 'wound')
    const spin = t * 0.6 + prog(t, cues.wound, cues.wound + 1.2) * 3;
    gear(ctx, 1460, 700, 90, spin);
    gear(ctx, 1600, 590, 50, -spin * 1.8 - 0.2, 8);
    // Ada: trims, then winds
    const toGear = prog(t, cues.wound - 0.4, cues.wound + 0.3);
    const arm = 0.5 + 0.3 * Math.sin(t * 5) * (1 - toGear);
    person(ctx, lerp(720, 1300, toGear), 820, 300, C.red, arm);
    tags.add(t, lx, ly + 10, 'Wick', cues.wick, b);
    tags.add(t, 1460, 620, 'Clockwork', cues.clockwork, b);
    tags.add(t, lx - 120, ly - 190, 'Lens', cues.lens, b);
  }

  function shotWreck(ctx, t, a, b, cues) {
    camera(ctx, t, a, b, 1200, 640, cues.rocks);
    const horizon = 560;
    sky(ctx, horizon); stars(ctx, t, horizon); sea(ctx, t, horizon);
    rocks(ctx, 1400, 760, 1.3);
    const on = 1 - prog(t, cues.stopped, cues.stopped + 0.25, ease.linear);
    const pts = lighthouse(ctx, 1640, 700, 0.55, t, on, 3);
    beam(ctx, pts.lamp[0], pts.lamp[1], t + 1.4, on, 0.55);
    const sail = prog(t, a, cues.rocks, ease.inOut);
    const hit = prog(t, cues.rocks, cues.rocks + 0.6, ease.out);
    const sx = lerp(260, 1040, sail) + hit * 25;
    ship(ctx, sx, 800 + Math.sin(t * 2.2) * 6, 1, Math.sin(t * 1.7) * 0.03 + hit * 0.22);
    tags.add(t, 1380, 700, 'Rocks', cues.rocks, b);
  }

  window.SCENE = {
    setup(words, dur) {
      const w = (x, n = 0, f = 0) => at(words, x, n, f);
      const c = {
        ada: w('ada', 0, 2.7), climbed: w('climbed', 0, 2.8), n112: w('112', 0, 3.3), night1: w('night', 0, 6.1),
        up: w('up', 0, 7.3), wick: w('wick', 0, 9), wound: w('wound', 0, 9.4), clockwork: w('clockwork', 0, 9.7), lens: w('lens', 0, 10.9),
        if: w('if', 0, 12), stopped: w('stopped', 0, 12.7), rocks: w('rocks', 0, 14.2),
        so: w('so', 0, 15.6), forty: w('40', 0, w('forty', 0, 16)), endNight: (words.find((x, i) => x.w === 'night' && i > 30) || { end: dur }).end,
      };
      // cuts 0.15 s before the first word of each new idea
      c.cut1 = c.up - 0.15; c.cut2 = c.if - 0.15; c.cut3 = c.so - 0.15;
      c.end = dur + 0.8;
      return c;
    },
    duration: (dur) => dur + 0.8,
    draw(ctx, t, c) {
      if (t < c.cut1) shotExterior(ctx, t, 0, c.cut1, c, false);
      else if (t < c.cut2) shotLantern(ctx, t, c.cut1, c.cut2, c);
      else if (t < c.cut3) shotWreck(ctx, t, c.cut2, c.cut3, c);
      else shotExterior(ctx, t, c.cut3, c.end, c, true);
      // fade through night across the time jump into the last shot, and out at the end
      const f = Math.max(fadeAt(t, c.cut3), prog(t, c.end - 0.5, c.end, ease.linear));
      if (f > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = f; ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    },
  };
})();
