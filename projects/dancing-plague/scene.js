// The Dancing Plague of 1518: ~2:39. Style: channel-style skill. Every time comes from words.json.
(() => {
  const { W, H, C, prog, lerp, ease, rand, phrase, frame, camera, tags, glow, fadeAt, clamp } = VS;
  const D = {
    skyTop: '#8fa6bb', skyLow: '#c9d3db', grey: '#9aa1a8', summer: '#9cc8e8', sun: '#ffe7a8',
    brick: '#8e4a3b', brickDark: '#6e392e', steel: '#5c6670', street: '#7d8087', pave: '#a3a29c',
    grass: '#5f8a5a', tree: '#3f6b45', water: '#4f6f8c',
  };
  const GROUND = 800;
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, p) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(p))).join(',')})`; };
  const rect = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const rrect = (ctx, col, x, y, w, h, r) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
  const poly = (ctx, col, pts) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
  const circle = (ctx, col, x, y, r) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const T = (ctx, t, x, y, label, a, b, lift) => tags.addWorld(ctx, t, x, y, label, a, b, lift);
  const COATS = [C.sea, C.brass, D.grass, D.brick, C.dusk, D.steel, D.tree, C.foam];
  const HER = C.red; // Frau Troffea

  // ---------- people ----------
  // Geometric figure with two arms. armL/armR 0..1 raise each arm; coif adds a white head cloth.
  function figure(ctx, x, y, h, coat, armL = 0, armR = 0, face = 1, tilt = 0, coif = false) {
    const u = h / 120;
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(face, 1);
    ctx.fillStyle = coat;
    for (const [ax, a, s] of [[-14, armL, 1], [14, armR, -1]]) {
      ctx.save(); ctx.translate(ax * u, -70 * u); ctx.rotate(s * a * 2.4); ctx.fillRect(-4.5 * u, 0, 9 * u, 40 * u); ctx.restore();
    }
    ctx.beginPath(); ctx.moveTo(-26 * u, 0); ctx.lineTo(-16 * u, -78 * u); ctx.lineTo(16 * u, -78 * u); ctx.lineTo(26 * u, 0); ctx.closePath(); ctx.fill();
    circle(ctx, C.stone, 0, -98 * u, 20 * u);
    if (coif) { ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(0, -100 * u, 22 * u, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = C.night;
    ctx.fillRect(4 * u, -102 * u + (coif ? 4 * u : 0), 4 * u, 4 * u); ctx.fillRect(12 * u, -102 * u + (coif ? 4 * u : 0), 4 * u, 4 * u);
    ctx.restore();
  }
  // A dancer who can't stop: hops, sways, flails both arms, turns now and then. amp 0..1.
  function dancer(ctx, t, x, y, h, coat, seed, amp = 1, coif = seed % 2 === 0) {
    const ph = t * (4.2 + rand(seed) * 1.8) + seed * 6.1;
    const hop = Math.abs(Math.sin(ph)) * 12 * amp * (h / 120);
    const face = Math.sin(ph * 0.23 + seed) > 0 ? 1 : -1;
    figure(ctx, x, y - hop, h, coat, 0.25 + 0.65 * amp * (0.5 + 0.5 * Math.sin(ph)), 0.25 + 0.65 * amp * (0.5 - 0.5 * Math.sin(ph * 1.1)),
      face, Math.sin(ph * 0.5) * 0.18 * amp, coif);
  }
  const lying = (ctx, x, y, h, coat, coif) => { ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); figure(ctx, 0, 0, h, coat, 0.1, 0.1, 1, 0, coif); ctx.restore(); };

  // ---------- town street ----------
  // o: { sky: 'day'|'hot'|'autumn'|'dusk', night 0..1, heads(t) alpha of neighbors in windows }
  function sky(ctx, t, o) {
    const n = o.night || 0;
    const [top, low] = { day: [D.summer, D.skyLow], hot: [D.summer, D.sun], autumn: [D.grey, D.skyLow], dusk: [C.dusk, C.brass] }[o.sky || 'day'];
    const g = ctx.createLinearGradient(0, -400, 0, GROUND);
    g.addColorStop(0, mix(top, C.night, n)); g.addColorStop(1, mix(low, C.dusk, n));
    ctx.fillStyle = g; ctx.fillRect(-1200, -800, W + 2400, GROUND + 800);
    if (n > 0.5) { ctx.globalAlpha = (n - 0.5) * 2; circle(ctx, C.paper, 1500, 120, 40); circle(ctx, mix(C.night, C.dusk, 0.5), 1516, 108, 34); ctx.globalAlpha = 1; }
    else if (o.sky === 'hot' || o.sky === 'day') { const k = o.sky === 'hot' ? 1 : 0.6; circle(ctx, D.sun, 1520, 110, 60); glow(ctx, 1520, 110, 80, k * (1 - n * 2)); }
    // drifting clouds
    ctx.globalAlpha = 0.55 * (1 - n);
    for (let i = 0; i < 5; i++) {
      const x = ((rand(i) * 3000 + t * (12 + rand(i + 1) * 10)) % 3400) - 900, y = -60 + rand(i + 2) * 160;
      for (const [dx, dy, r] of [[-50, 0, 40], [0, -22, 52], [52, 0, 38]]) circle(ctx, C.paper, x + dx, y + dy, r);
    }
    ctx.globalAlpha = 1;
  }
  function houses(ctx, t, o) {
    const n = o.night || 0, heads = o.heads ? o.heads(t) : 0;
    for (let i = -4; i < 12; i++) {
      const w = 270, x0 = i * w - 135, top = 300 + rand(i + 40) * 70;
      const wall = rand(i + 7) > 0.5 ? C.stone : C.paper, beam = D.brickDark;
      rect(ctx, wall, x0 + 12, 540, w - 24, GROUND - 540);
      rect(ctx, wall, x0, top, w, 540 - top);
      poly(ctx, rand(i + 3) > 0.5 ? D.brick : C.rock, [[x0 - 12, top + 2], [x0 + w / 2, top - 170], [x0 + w + 12, top + 2]]);
      // timber frame
      rect(ctx, beam, x0, top, w, 10); rect(ctx, beam, x0, 532, w, 14); rect(ctx, beam, x0, top, 10, 540 - top); rect(ctx, beam, x0 + w - 10, top, 10, 540 - top);
      rect(ctx, beam, x0 + w / 2 - 5, top, 10, 540 - top); rect(ctx, beam, x0 + 12, 546, 10, GROUND - 546); rect(ctx, beam, x0 + w - 22, 546, 10, GROUND - 546);
      poly(ctx, beam, [[x0 + 10, 532], [x0 + 22, 532], [x0 + w / 2 - 5, top + 12], [x0 + w / 2 - 17, top + 12]]);
      poly(ctx, beam, [[x0 + w - 10, 532], [x0 + w - 22, 532], [x0 + w / 2 + 5, top + 12], [x0 + w / 2 + 17, top + 12]]);
      // windows: lit at night
      const win = mix(C.night, C.light, n * 0.8);
      for (const wx of [x0 + 40, x0 + w - 92]) {
        rect(ctx, win, wx, top + 50, 52, 64);
        if (heads > 0 && rand(i * 5 + wx) > 0.45) {
          // a neighbor leaning out to watch, bobbing a little
          ctx.save(); ctx.beginPath(); ctx.rect(wx, top + 50, 52, 64); ctx.clip();
          const hy = top + 50 + 64 - 26 * heads + Math.sin(t * 2 + i) * 2;
          circle(ctx, C.stone, wx + 26, hy, 18); ctx.fillStyle = C.night; ctx.fillRect(wx + 18, hy + 4, 4, 4); ctx.fillRect(wx + 30, hy + 4, 4, 4);
          ctx.restore();
        }
      }
      rect(ctx, win, x0 + 36, 600, 50, 60);
      rrect(ctx, C.rock, x0 + w / 2 + 20, GROUND - 140, 74, 140, [30, 30, 0, 0]);
    }
    // cobbles
    rect(ctx, D.pave, -1200, GROUND, W + 2400, 900);
    ctx.fillStyle = D.street;
    for (let r = 0; r < 14; r++) for (let c = -12; c < 40; c++) {
      const y = GROUND + 12 + r * 44, x = c * 80 + (r % 2) * 40 + rand(r * 61 + c) * 10;
      ctx.beginPath(); ctx.roundRect(x, y, 60, 26, 10); ctx.fill();
    }
  }
  function town(ctx, t, o) { sky(ctx, t, o); houses(ctx, t, o); }
  // crowd of dancers in the street. n visible, appearing one by one from tIn every dt. ext stretches the area.
  function crowd(ctx, t, n, o = {}) {
    const list = [];
    const x0 = o.x0 ?? 150, x1 = o.x1 ?? 1770, y0 = o.y0 ?? 830, y1 = o.y1 ?? 1050;
    for (let i = 0; i < n; i++) {
      const s = o.tIn !== undefined ? prog(t, o.tIn + i * o.dt, o.tIn + i * o.dt + 0.4, ease.out) : 1;
      if (s <= 0) continue;
      const d = rand(i * 3 + 2);
      const x = lerp(x0, x1, rand(i * 3 + 1)), y = lerp(y0, y1, d);
      if (o.gap && Math.abs(x - 960) < 110 && y > 900) continue; // keep Frau Troffea clear
      list.push({ i, x, y, h: lerp(o.hMin ?? 100, o.hMax ?? 140, (y - y0) / Math.max(1, y1 - y0)), s });
    }
    list.sort((a, b) => a.y - b.y);
    for (const p of list) { ctx.globalAlpha = p.s; dancer(ctx, t, p.x, p.y, p.h * (0.6 + 0.4 * p.s), COATS[p.i % COATS.length], p.i + 3, o.amp ?? 1); }
    ctx.globalAlpha = 1;
  }

  // ---------- council chamber ----------
  function council(ctx, t, q, o) {
    rect(ctx, mix(C.dusk, C.stone, 0.3), -400, -400, W + 800, GROUND + 400);
    rect(ctx, D.brickDark, -400, GROUND, W + 800, 600);
    rect(ctx, mix(D.brickDark, C.rock, 0.5), -400, 620, W + 800, 16);
    // tall arched windows with light falling in
    for (const wx of [260, 700]) {
      rrect(ctx, D.sun, wx, 160, 150, 300, [75, 75, 0, 0]);
      rect(ctx, C.stone, wx + 70, 160, 10, 300);
      ctx.globalAlpha = 0.08 + 0.02 * Math.sin(t * 1.5); poly(ctx, D.sun, [[wx, 460], [wx + 150, 460], [wx + 420, GROUND + 200], [wx + 120, GROUND + 200]]); ctx.globalAlpha = 1;
    }
    // chart or poster on the right wall
    rrect(ctx, C.paper, 1440, 220, 320, 360, 8);
    if (o.poster) {
      circle(ctx, C.brass, 1600, 400, 90); circle(ctx, D.brick, 1600, 400, 70);
      rect(ctx, C.rock, 1520, 300, 10, 90);
      const k = prog(t, o.posterAt, o.posterAt + 0.4, ease.out);
      ctx.strokeStyle = C.red; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.globalAlpha = k;
      ctx.beginPath(); ctx.moveTo(1490, 290); ctx.lineTo(1710, 510); ctx.moveTo(1710, 290); ctx.lineTo(1490, 510); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineCap = 'butt';
    } else {
      // a body with hot blood
      figure(ctx, 1600, 540, 260, C.stone, 0, 0, 1);
      const heat = o.heat ? prog(t, o.heat, o.heat + 0.6) : 0;
      ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.globalAlpha = heat;
      for (let k = 0; k < 4; k++) { ctx.beginPath(); for (let j = 0; j < 12; j++) { const y = 500 - j * 18, x = 1520 + k * 52 + 10 * Math.sin(j * 1.1 + t * 6 + k); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // councilors behind the table
    const robes = [C.night, C.sea, C.rock, C.dusk, C.night];
    robes.forEach((r, i) => {
      const stand = o.stand && i === 2 ? prog(t, o.stand, o.stand + 0.6) : 0;
      const fy = 720 - stand * 60, fh = 200;
      figure(ctx, 480 + i * 170, fy, fh, r, 0, stand, i < 2 ? 1 : -1);
      rect(ctx, C.brass, 480 + i * 170 - 20, fy - fh * 0.98 - 26, 40, 14);
    });
    rect(ctx, D.brickDark, 360, 660, 880, 40); rect(ctx, mix(D.brickDark, C.rock, 0.4), 380, 700, 840, 100);
    // papers flutter on the table
    for (let i = 0; i < 4; i++) rect(ctx, C.paper, 450 + i * 200, 650 + Math.sin(t * 2 + i) * 1.5, 70, 12);
    // doctors walk in from the right and stop by the chart
    if (o.doctors !== undefined) {
      for (let k = 0; k < 2; k++) {
        const p = prog(t, o.doctors + k * 0.3, o.doctors + 1.6 + k * 0.3, ease.inOut);
        const x = lerp(2100 + k * 160, 1330 - k * 130, p), walking = p > 0 && p < 1;
        const point = o.point && k === 0 ? prog(t, o.point, o.point + 0.5) : 0;
        figure(ctx, x, GROUND + 20 - (walking ? Math.abs(Math.sin(t * 7)) * 5 : 0), 170, C.night, 0.1, walking ? 0.2 + 0.2 * Math.sin(t * 7) : point * 0.75, -1 + 2 * (point > 0 ? 1 : 0));
        rect(ctx, C.night, x - 22, GROUND + 20 - 170 * 1.0 - 42, 44, 34); rect(ctx, C.brass, x - 22, GROUND + 20 - 170 * 1.0 - 14, 44, 8);
      }
    }
  }

  // ---------- horse market with the stage ----------
  // o: { build 0..1, stageDancers, musicians, helpers, crowd n, crowdIn }
  function market(ctx, t, o) {
    ctx.save(); ctx.translate(960, 620); ctx.scale(0.75, 0.75); ctx.translate(-960, -GROUND);
    sky(ctx, t, { sky: o.sky || 'day' }); houses(ctx, t, {});
    ctx.restore();
    rect(ctx, D.pave, -1200, 620, W + 2400, 900);
    ctx.fillStyle = D.street;
    for (let r = 0; r < 12; r++) for (let c = -12; c < 40; c++) { ctx.beginPath(); ctx.roundRect(c * 80 + (r % 2) * 40, 632 + r * 40, 60, 24, 10); ctx.fill(); }
    // stage: posts rise, then planks slide on
    const b = o.build ?? 1;
    const top = 640, x0 = 520, x1 = 1400;
    for (let i = 0; i < 6; i++) {
      const s = prog(b, i * 0.08, i * 0.08 + 0.3, ease.out);
      rect(ctx, D.brickDark, lerp(x0 + 10, x1 - 34, i / 5), lerp(820, top, s), 24, lerp(0, 820 - top, s));
    }
    const pl = prog(b, 0.5, 1, ease.out);
    if (pl > 0) {
      rect(ctx, mix(D.brickDark, C.brass, 0.35), x0, top - 24, (x1 - x0) * pl, 24);
      rect(ctx, D.brickDark, x0, top, (x1 - x0) * pl, 46);
      ctx.fillStyle = mix(D.brickDark, C.rock, 0.5);
      for (let k = 1; k < 12; k++) if (k / 12 < pl) ctx.fillRect(x0 + (k * (x1 - x0)) / 12, top - 24, 4, 24);
    }
    const feet = top - 24;
    // musicians at the left end of the stage
    if (o.musicians) {
      const beat = Math.abs(Math.sin(t * 7));
      figure(ctx, 600, feet, 130, C.brass, 0.35 + 0.4 * beat, 0.35 + 0.4 * (1 - beat), 1);
      circle(ctx, C.red, 650, feet - 50, 34); rect(ctx, C.paper, 620, feet - 54, 60, 8);
      figure(ctx, 720, feet, 130, D.grass, 0.55, 0.55, 1, Math.sin(t * 3) * 0.05);
      ctx.save(); ctx.translate(735, feet - 108); ctx.rotate(0.5); rect(ctx, C.stone, 0, 0, 70, 9); ctx.restore();
      // notes floating up from the pipe
      ctx.fillStyle = C.paper;
      for (let k = 0; k < 4; k++) { const u = (t * 0.7 + k / 4) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(800 + u * 120, feet - 150 - u * 220, 9, 0, 7); ctx.fill(); ctx.fillRect(806 + u * 120, feet - 190 - u * 220, 4, 40); }
      ctx.globalAlpha = 1;
    }
    // dancers on the stage, with hired men holding them up
    for (let i = 0; i < (o.stageDancers || 0); i++) {
      const x = 900 + i * 130;
      if (o.helpers && i % 2 === 0) {
        figure(ctx, x + 50, feet, 150, C.rock, 0.1, 0, -1);
        dancer(ctx, t, x, feet, 130, COATS[i % COATS.length], i + 11, 0.7);
        figure(ctx, x - 48, feet, 150, C.rock, 0, 0.55, 1);
      } else dancer(ctx, t, x, feet, 130, i === 1 ? HER : COATS[(i + 3) % COATS.length], i + 11, 1, i === 1 || i % 2 === 0);
    }
    if (o.crowd) crowd(ctx, t, o.crowd, { y0: 840, y1: 1060, x0: 120, x1: 1800, tIn: o.crowdIn, dt: o.crowdDt || 0.05, hMin: 110, hMax: 150 });
  }

  // ---------- hill road to the shrine ----------
  const ROAD = [[180, 1060], [640, 900], [1060, 820], [1280, 640], [1420, 520]];
  const along = (u) => {
    const seg = Math.min(ROAD.length - 2, Math.floor(u * (ROAD.length - 1))), f = u * (ROAD.length - 1) - seg;
    return [lerp(ROAD[seg][0], ROAD[seg + 1][0], f), lerp(ROAD[seg][1], ROAD[seg + 1][1], f)];
  };
  function hills(ctx, t, q, a, b) {
    sky(ctx, t, { sky: 'day' });
    poly(ctx, D.tree, [[-400, 700], [300, 420], [800, 560], [1300, 330], [1700, 300], [2300, 520], [2300, 1400], [-400, 1400]]);
    poly(ctx, D.grass, [[-400, 900], [400, 760], [900, 820], [1300, 560], [1600, 470], [2300, 640], [2300, 1400], [-400, 1400]]);
    ctx.strokeStyle = D.pave; ctx.lineWidth = 46; ctx.lineJoin = 'round'; ctx.beginPath(); ROAD.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    // trees sway a little
    for (let i = 0; i < 7; i++) { const x = 100 + i * 290, y = 760 + rand(i) * 120 - (i > 3 ? 220 : 0); rect(ctx, D.brickDark, x - 8, y - 20, 16, 70); circle(ctx, D.tree, x + Math.sin(t * 1.2 + i) * 3, y - 40, 56); }
    // chapel on the hilltop
    rect(ctx, C.stone, 1440, 360, 240, 170); poly(ctx, C.rock, [[1420, 362], [1560, 250], [1700, 362]]);
    rect(ctx, C.stone, 1640, 230, 60, 140); poly(ctx, C.rock, [[1630, 232], [1670, 160], [1710, 232]]);
    rect(ctx, C.brass, 1666, 120, 8, 44); rect(ctx, C.brass, 1654, 132, 32, 8);
    rrect(ctx, C.rock, 1530, 440, 60, 90, [30, 30, 0, 0]);
    // wagons climbing with dancers bouncing inside
    for (let k = 0; k < 3; k++) {
      const u = prog(t, a + k * 0.9, b + 3 + k * 0.9, ease.linear) * 0.95;
      if (u <= 0) continue;
      const [x, y] = along(u), s = lerp(1, 0.5, u);
      ctx.save(); ctx.translate(x, y - 10); ctx.scale(s, s);
      for (let j = 0; j < 3; j++) { const hop = Math.abs(Math.sin(t * 6 + j + k)) * 8; circle(ctx, C.stone, -50 + j * 50, -110 - hop, 18); rect(ctx, COATS[(j + k * 2) % 8], -62 + j * 50, -92 - hop, 24, 30); }
      rect(ctx, D.brickDark, -100, -70, 200, 60);
      for (const wx of [-60, 60]) { circle(ctx, C.rock, wx, -10, 30); ctx.save(); ctx.translate(wx, -10); ctx.rotate(t * 4); rect(ctx, D.brickDark, -28, -3, 56, 6); rect(ctx, D.brickDark, -3, -28, 6, 56); ctx.restore(); }
      // horse
      rect(ctx, D.brickDark, 120, -100, 110, 50); rect(ctx, D.brickDark, 210, -140, 26, 60); rect(ctx, D.brickDark, 206, -150, 50, 24);
      for (const lx of [126, 210]) rect(ctx, D.brickDark, lx + Math.sin(t * 8 + lx) * 5, -52, 12, 46);
      ctx.restore();
    }
  }

  // ---------- inserts on dusk ----------
  function card(ctx, t) {
    rect(ctx, C.dusk, -800, -800, W + 1600, H + 1600);
    ctx.fillStyle = C.foam;
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.12; ctx.fillRect((rand(i) * W + t * (6 + rand(i + 3) * 10)) % W, rand(i + 9) * H + Math.sin(t * 0.5 + i) * 20, 4, 4); }
    ctx.globalAlpha = 1;
  }
  function candle(ctx, t, x, y) {
    rect(ctx, C.brass, x - 20, y - 6, 40, 10); rect(ctx, C.paper, x - 8, y - 70, 16, 64);
    const f = 1 + 0.12 * Math.sin(t * 13 + x);
    poly(ctx, C.light, [[x - 8 * f, y - 74], [x, y - 104 * f], [x + 8 * f, y - 74]]); glow(ctx, x, y - 84, 26 * f, 0.9);
  }
  function altar(ctx, t, q) {
    card(ctx, t);
    rect(ctx, C.stone, 460, 600, 1000, 340); rect(ctx, mix(C.stone, C.paper, 0.6), 420, 570, 1080, 40);
    rect(ctx, C.red, 860, 610, 200, 330); rect(ctx, C.brass, 940, 680, 40, 140); rect(ctx, C.brass, 910, 720, 100, 30);
    candle(ctx, t, 560, 570); candle(ctx, t, 1360, 570);
    const s = prog(t, q.redShoes - 0.2, q.redShoes + 0.4, ease.out);
    for (const [x, f] of [[830, 1], [1090, -1]]) {
      ctx.save(); ctx.translate(x, 570 - s * 10); ctx.scale(f, 1); ctx.globalAlpha = s;
      rrect(ctx, C.red, -80, -70, 160, 70, [30, 50, 6, 6]); rrect(ctx, C.red, -80, -110, 60, 60, 16);
      const c = prog(t, q.cross, q.cross + 0.5, ease.out);
      ctx.globalAlpha = s * c; rect(ctx, C.paper, 10, -58, 10, 44); rect(ctx, C.paper, -3, -44, 36, 10);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  // open ledger. mode 'tally' (how many died?) or 'write' (the city wrote it all down)
  function ledger(ctx, t, q, mode, a, b) {
    card(ctx, t);
    rrect(ctx, D.brickDark, 410, 220, 1100, 700, 18);
    rrect(ctx, C.paper, 440, 240, 520, 660, 8); rrect(ctx, C.paper, 960, 240, 520, 660, 8); rect(ctx, C.stone, 954, 240, 12, 660);
    ctx.fillStyle = C.rock;
    for (let i = 0; i < 12; i++) ctx.fillRect(500, 300 + i * 48, 300 + rand(i) * 100, 10);
    if (mode === 'tally') {
      for (let g = 0; g < 7; g++) {
        const gx = 1020 + (g % 3) * 140, gy = 320 + Math.floor(g / 3) * 170;
        const s = prog(t, a + 0.2 + g * 0.18, a + 0.4 + g * 0.18, ease.out);
        ctx.globalAlpha = s * (g > 3 ? 0.35 : 1); // later counts faded and uncertain
        for (let k = 0; k < 4; k++) ctx.fillRect(gx + k * 22, gy, 8, 90);
        ctx.save(); ctx.translate(gx - 10, gy + 70); ctx.rotate(-0.9); ctx.fillRect(0, 0, 120, 8); ctx.restore();
      }
      ctx.globalAlpha = prog(t, q.howMany - 0.3, q.howMany + 0.3);
      ctx.font = 'bold 200px Consolas, monospace'; ctx.fillStyle = C.red; ctx.textAlign = 'center'; ctx.fillText('?', 1300, 830); ctx.textAlign = 'left';
      ctx.globalAlpha = 1;
    } else {
      const p = prog(t, a + 0.4, b - 0.8, ease.linear);
      const lines = 11, done = p * lines;
      for (let i = 0; i < lines; i++) { const w = 380 * clamp(done - i); if (w > 0) ctx.fillRect(1020, 300 + i * 52, w, 10); }
      const li = Math.min(lines - 1, Math.floor(done)), qx = 1020 + 380 * clamp(done - li), qy = 300 + li * 52;
      ctx.save(); ctx.translate(qx, qy + Math.sin(t * 20) * 3); ctx.rotate(-0.6);
      poly(ctx, C.stone, [[0, 0], [30, -150], [60, -220], [36, -120]]); rect(ctx, C.rock, -2, -16, 6, 20); ctx.restore();
    }
  }
  function rye(ctx, t, q) {
    card(ctx, t);
    rect(ctx, D.brickDark, -400, 860, W + 800, 400);
    for (let k = 0; k < 3; k++) {
      const bx = 760 + k * 200, sway = Math.sin(t * 1.3 + k) * 18;
      ctx.strokeStyle = C.brass; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(bx, 860); ctx.quadraticCurveTo(bx, 560, bx + sway, 330); ctx.stroke();
      for (let j = 0; j < 9; j++) {
        const y = 330 + j * 26, x = bx + sway * (1 - j / 12);
        for (const s of [-1, 1]) {
          const bad = (j * 2 + (s > 0 ? 1 : 0) + k) % 5 === 1;
          const g = bad ? prog(t, q.ergot, q.ergot + 0.8, ease.out) : 0;
          ctx.fillStyle = mix(C.brass, C.night, g);
          ctx.beginPath(); ctx.ellipse(x + s * 18, y, 12 + g * 4, 20 + g * 22, s * 0.4, 0, 7); ctx.fill();
        }
      }
    }
    // hallucination rings
    const h = prog(t, q.halluc, q.halluc + 0.6);
    if (h > 0) {
      ctx.lineWidth = 6;
      for (let k = 0; k < 4; k++) { const u = (t * 0.6 + k / 4) % 1; ctx.strokeStyle = k % 2 ? C.light : C.foam; ctx.globalAlpha = h * (1 - u) * 0.8; ctx.beginPath(); ctx.arc(960, 480, 200 + u * 500, 0, 7); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
  }
  function legs(ctx, t, q) {
    card(ctx, t);
    const cut = prog(t, q.blood, q.blood + 1.4, ease.inOut);
    for (const lx of [560, 760]) {
      rrect(ctx, mix(C.stone, C.rock, cut * 0.7), lx, 200, 110, 640, 50);
      rrect(ctx, mix(C.stone, C.rock, cut * 0.7), lx - (lx < 700 ? 40 : -10), 800, 150, 60, 26);
      // blood line drains up from the foot
      rect(ctx, C.red, lx + 48, lerp(820, 230, cut), 14, Math.max(0, lerp(590, 0, cut)) + 10 * (1 - cut));
    }
    dancer(ctx, t, 1360, 820, 300, C.red, 2, 1, true);
    const x = prog(t, q.hard, q.hard + 0.35, ease.out);
    if (x > 0) {
      ctx.strokeStyle = C.red; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.globalAlpha = x;
      ctx.beginPath(); ctx.moveTo(1180, 420); ctx.lineTo(1540, 860); ctx.moveTo(1540, 420); ctx.lineTo(1180, 860); ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineCap = 'butt';
    }
  }
  function books(ctx, t, q) {
    card(ctx, t);
    rect(ctx, D.brickDark, -400, 820, W + 800, 400);
    const cols = [C.red, C.sea, C.brass, D.grass, C.rock, D.brick];
    for (let i = 0; i < 6; i++) rrect(ctx, cols[i], 640 + (rand(i) - 0.5) * 60, 760 - i * 70, 640, 60, 6);
    for (let i = 0; i < 6; i++) rect(ctx, C.paper, 640 + (rand(i) - 0.5) * 60 + 620, 766 - i * 70, 14, 48);
    // a magnifying glass sweeping across
    const gx = 960 + Math.sin(t * 0.9) * 260, gy = 330 + Math.cos(t * 0.7) * 40;
    ctx.globalAlpha = 0.35; circle(ctx, C.foam, gx, gy, 110); ctx.globalAlpha = 1;
    ctx.strokeStyle = C.brass; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(gx, gy, 110, 0, 7); ctx.stroke();
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(0.8); rect(ctx, D.brickDark, 110, -15, 160, 30); ctx.restore();
  }
  function panels(ctx, t, q) {
    card(ctx, t);
    const cues = [q.famine, q.winters, q.disease];
    cues.forEach((c, i) => {
      const x = 260 + i * 500, y = 260, w = 400, h = 520;
      const on = prog(t, c - 0.1, c + 0.4, ease.out);
      ctx.save(); ctx.globalAlpha = 0.3 + 0.7 * on; ctx.translate(x + w / 2, y + h / 2); ctx.scale(0.94 + 0.06 * on, 0.94 + 0.06 * on); ctx.translate(-x - w / 2, -y - h / 2);
      rrect(ctx, C.paper, x, y, w, h, 18);
      if (i === 0) { // empty bread basket
        ctx.fillStyle = C.brass; ctx.beginPath(); ctx.ellipse(x + 200, y + 330, 140, 80, 0, 0, Math.PI); ctx.fill();
        rect(ctx, mix(C.brass, D.brickDark, 0.4), x + 60, y + 322, 280, 16);
        for (let k = 0; k < 4; k++) circle(ctx, mix(C.brass, C.paper, 0.4), x + 120 + k * 50, y + 360 + rand(k) * 20, 6);
      } else if (i === 1) { // snow on a roof
        poly(ctx, C.rock, [[x + 70, y + 330], [x + 200, y + 200], [x + 330, y + 330]]); rect(ctx, C.stone, x + 100, y + 330, 200, 130);
        poly(ctx, C.foam, [[x + 70, y + 330], [x + 200, y + 200], [x + 330, y + 330], [x + 300, y + 330], [x + 200, y + 236], [x + 100, y + 330]]);
        ctx.fillStyle = C.foam;
        for (let k = 0; k < 14; k++) { const u = (t * 0.25 + rand(k)) % 1; ctx.fillRect(x + 30 + rand(k + 5) * 340, y + 30 + u * 460, 8, 8); }
      } else { // sick bed
        rect(ctx, D.brickDark, x + 50, y + 260, 20, 160); rect(ctx, D.brickDark, x + 60, y + 360, 300, 30);
        lying(ctx, x + 210, y + 350, 110, D.steel, false);
        rrect(ctx, C.sea, x + 150, y + 318, 200, 46, 14);
        ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 3); circle(ctx, C.red, x + 88, y + 250, 8); circle(ctx, C.red, x + 74, y + 266, 6); ctx.globalAlpha = 1;
      }
      ctx.restore();
    });
    tags.add(t, 460, 300, 'Famine', q.famine, 1e9);
    tags.add(t, 960, 300, 'Cold winters', q.winters, 1e9);
    tags.add(t, 1460, 300, 'Disease', q.disease, 1e9);
  }
  function saint(ctx, t, q) {
    sky(ctx, t, { sky: 'autumn' });
    rect(ctx, C.stone, 560, 160, 800, 660); poly(ctx, C.rock, [[540, 164], [960, -60], [1380, 164]]);
    circle(ctx, mix(C.stone, C.rock, 0.3), 960, 300, 100); circle(ctx, C.dusk, 960, 300, 70);
    rrect(ctx, C.rock, 860, 440, 200, 300, [100, 100, 0, 0]);
    figure(ctx, 960, 720, 220, mix(C.stone, C.paper, 0.3), 0.5, 0.5, 1);
    const curse = prog(t, q.curse - 0.2, q.curse + 0.6);
    ctx.strokeStyle = C.red; ctx.lineWidth = 8;
    for (let k = 0; k < 3; k++) { const u = (t * 0.8 + k / 3) % 1; ctx.globalAlpha = curse * (1 - u); ctx.beginPath(); ctx.arc(960, 560, 140 + u * 260, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
    rect(ctx, D.pave, -400, GROUND + 20, W + 800, 600);
    // a crowd looking up, trembling
    for (let i = 0; i < 12; i++) {
      const x = 300 + i * 120 + rand(i) * 30, y = 960 + rand(i + 4) * 60, shake = Math.sin(t * 22 + i) * 1.5 * (0.4 + curse);
      ctx.save(); ctx.translate(x + shake, y); ctx.scale(1, 0.85); figure(ctx, 0, 0, 120, COATS[i % 8], 0.1, 0.15, i % 2 ? 1 : -1, 0, i % 3 === 0); ctx.restore();
    }
  }
  // row of figures in the dark; each lights up in color and starts to dance at its time
  function silhouettes(ctx, t, times, opt = {}) {
    card(ctx, t);
    rect(ctx, C.night, -400, 840, W + 800, 400);
    const cols = opt.cols || 9, rows = opt.rows || 1;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const x = rows > 1 ? 200 + c * (1520 / (cols - 1)) : 260 + c * 175, y = rows > 1 ? 500 + r * 120 : 840, h = rows > 1 ? 90 : 170;
      const on = prog(t, times(i, x, y), times(i, x, y) + 0.5, ease.out);
      if (on > 0) { dancer(ctx, t, x, y, h, mix(C.night, COATS[i % 8], on), i + 5, on, false); }
      else figure(ctx, x, y, h, C.night, 0, 0, 1);
    }
  }
  function rhine(ctx, t, q, a) {
    card(ctx, t);
    // land and the river, flowing north (up)
    ctx.globalAlpha = 0.5; poly(ctx, C.sea, [[620, -100], [1300, -100], [1360, 1200], [560, 1200]]); ctx.globalAlpha = 1;
    ctx.strokeStyle = C.foam; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath();
    for (let j = 0; j <= 40; j++) { const y = -60 + j * 30, x = 960 + Math.sin(j * 0.45) * 90 + Math.sin(j * 0.13) * 60; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.lineCap = 'butt';
    // shimmer on the water
    ctx.fillStyle = C.paper;
    for (let k = 0; k < 10; k++) { const u = (t * 0.15 + k / 10) % 1, j = 40 - u * 40, y = -60 + j * 30, x = 960 + Math.sin(j * 0.45) * 90 + Math.sin(j * 0.13) * 60; ctx.globalAlpha = 0.6; ctx.fillRect(x - 6, y, 12, 4); }
    ctx.globalAlpha = 1;
    const towns = [[0.12, 1], [0.27, -1], [0.42, 1], [0.58, -1], [0.82, 1]];
    towns.forEach(([u, s], i) => {
      const j = u * 40, y = -60 + j * 30, x = 960 + Math.sin(j * 0.45) * 90 + Math.sin(j * 0.13) * 60 + s * 130;
      const last = i === towns.length - 1;
      const on = prog(t, a + 0.6 + i * 0.7, a + 1 + i * 0.7, ease.out);
      circle(ctx, last ? mix(C.paper, C.red, on) : C.paper, x, y, 16 + 6 * on);
      if (on > 0) glow(ctx, x, y, 30, on);
      if (last) T(ctx, t, x, y - 12, 'Strasbourg', a + 0.6 + i * 0.7, 1e9);
    });
    T(ctx, t, 960, 400, 'Rhine', q.rhine, 1e9, 40);
    tags.add(t, 960, 980, '100+ years', q.hundred, 1e9, 40);
  }

  // ---------- shot list ----------
  // [first words of the shot, draw(ctx, t, q, a, b), fade-through-night at the cut]
  let q0 = null;
  const herIn = (t) => lerp(-140, 960, prog(t, q0.stepped - 0.3, q0.dance - 0.2, ease.inOut));
  const dayCount = (t, a, b) => 1 + Math.min(5, Math.floor(prog(t, a + 0.1, b - 0.2, ease.linear) * 6));
  const SHOTS = [
    ['in july', (c, t, q, a, b) => {
      frame(c, 1, 960, 540); town(c, t, { sky: 'day', heads: (t) => prog(t, q.strasbourg, q.strasbourg + 1) });
      const amp = prog(t, q.dance - 0.2, q.dance + 0.6);
      if (amp > 0) dancer(c, t, 960, 900, 150, HER, 1, amp, true);
      else figure(c, herIn(t), 900 - Math.abs(Math.sin(t * 6)) * 4, 150, HER, 0.1, 0.2 + 0.2 * Math.sin(t * 6), 1, 0, true);
      T(c, t, 960, 330, 'Strasbourg, 1518', q.strasbourg, 1e9);
    }],
    ['there was no music', (c, t, q) => {
      frame(c, 1.45, 960, 640); town(c, t, { sky: 'day', heads: () => 1 });
      dancer(c, t, 960, 900, 150, HER, 1, 1, true);
      T(c, t, 960, 720, 'No music', q.noMusic, 1e9, 60); T(c, t, 960, 720, 'No festival', q.noFest, 1e9, 60);
    }],
    ['and she didn\'t stop', (c, t, q, a, b) => {
      // days and nights spin past while she keeps dancing
      const n = 0.5 - 0.5 * Math.cos(prog(t, a, b, ease.linear) * Math.PI * 2 * 3);
      frame(c, 1.1, 960, 600); town(c, t, { sky: 'day', night: n * 0.9 });
      dancer(c, t, 960, 900, 150, HER, 1, 1, true);
      T(c, t, 960, 700, `Day ${dayCount(t, a, b)}`, q.sixDays - 0.6, 1e9);
    }],
    ['her name was', (c, t, q) => {
      frame(c, 1.9, 960, 760); town(c, t, { sky: 'day' });
      const k = prog(t, q.bled, q.bled + 0.6);
      c.globalAlpha = k; for (let i = 0; i < 6; i++) circle(c, C.red, 920 + rand(i) * 80, 905 + rand(i + 9) * 16, 5 + rand(i + 3) * 4); c.globalAlpha = 1;
      dancer(c, t, 960, 900, 150, HER, 1, 1, true);
      T(c, t, 960, 760, 'Frau Troffea', q.frau, 1e9, 50);
    }],
    ['and her husband', (c, t, q) => {
      frame(c, 1.5, 1040, 700); town(c, t, { sky: 'day', heads: () => 1 });
      const walk = prog(t, q.husband - 0.3, q.husband + 0.9);
      const hxp = lerp(1500, 1110, walk);
      if (t < q.collapsed) dancer(c, t, 960, 900, 150, HER, 1, 1, true);
      else if (t < q.gotUp) lying(c, 900, 900, 150, HER, true);
      else if (t < q.again) figure(c, 960, 900, 150, HER, 0.1, 0.1, 1, 0, true);
      else dancer(c, t, 960, 900, 150, HER, 1, 1, true);
      const reach = t > q.husband + 0.9 && t < q.collapsed ? 0.45 + 0.05 * Math.sin(t * 4) : 0.05;
      figure(c, hxp, 900 - (walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 7)) * 4 : 0), 160, C.rock, 0, reach, -1);
      T(c, t, hxp, 740, 'Her husband', q.husband, 1e9, 40);
    }],
    ['then other people', (c, t, q) => {
      frame(c, 1, 960, 560); town(c, t, { sky: 'day', heads: () => 1 });
      const n = Math.round(lerp(1, 34, prog(t, q.joined, q.thirty + 0.6, ease.inOut)));
      crowd(c, t, 34, { tIn: q.joined, dt: (q.thirty + 0.6 - q.joined) / 34, gap: true });
      dancer(c, t, 960, 940, 150, HER, 1, 1, true);
      T(c, t, 960, 560, `${n} dancers`, q.joined, 1e9);
    }],
    ['by august', (c, t, q) => {
      frame(c, 0.8, 960, 700); town(c, t, { sky: 'hot', heads: () => 1 });
      crowd(c, t, 170, { y0: 830, y1: 1300, x0: -150, x1: 2070, hMin: 95, hMax: 160, tIn: q.august - 0.3, dt: 0.012 });
      const n = Math.round(lerp(34, 400, prog(t, q.august, q.fourHundred + 0.4, ease.inOut)));
      tags.add(t, 960, 560, `${n} dancers`, q.august, 1e9);
    }],
    ['they weren\'t celebrating', (c, t, q) => {
      frame(c, 1.7, 960, 760); town(c, t, { sky: 'hot' });
      dancer(c, t, 780, 890, 150, COATS[0], 7, 1, false); dancer(c, t, 1140, 890, 150, COATS[1], 8, 1, true);
      dancer(c, t, 960, 920, 160, HER, 1, 1, true);
      T(c, t, 960, 740, 'Not celebrating', q.celebrating, q.help - 0.1, 50); T(c, t, 960, 740, 'Help us!', q.help, 1e9, 50);
    }],
    ['wept and begged', (c, t, q) => {
      // only the feet and legs: they keep going
      frame(c, 2.4, 960, 860); town(c, t, { sky: 'hot' });
      dancer(c, t, 860, 900, 150, COATS[2], 9, 1, false); dancer(c, t, 1070, 905, 150, HER, 1, 1, true);
      T(c, t, 960, 880, "Can't stop", q.kept, 1e9, 60);
    }],
    ['the city council', (c, t, q) => {
      council(c, t, q, { doctors: q.doctors - 0.4 });
      T(c, t, 820, 560, 'City council', q.council, 1e9); T(c, t, 1400, 600, 'Doctors', q.doctors, 1e9, 140); T(c, t, 1600, 260, 'Not a curse', q.curses, 1e9, 30);
    }],
    ['they said the problem', (c, t, q) => {
      frame(c, 1.45, 1440, 500); council(c, t, q, { doctors: -10, point: q.problem, heat: q.hotBlood - 0.2 });
      T(c, t, 1600, 330, 'Hot blood', q.hotBlood, 1e9, 40); T(c, t, 1600, 600, 'Cure: more dancing', q.moreDancing, 1e9, -120);
    }],
    ['so the city built', (c, t, q, a) => {
      frame(c, 1, 960, 540); market(c, t, { build: prog(t, a + 0.3, q.horse + 1.2, ease.linear) });
      T(c, t, 960, 616, 'Wooden stage', q.stage, 1e9, 90); T(c, t, 960, 330, 'Horse market', q.horse, 1e9);
    }],
    ['hired musicians', (c, t, q) => {
      frame(c, 1.9, 700, 520); market(c, t, { musicians: true, stageDancers: 2 });
      T(c, t, 650, 560, 'Drums', q.drums, 1e9, 60); T(c, t, 760, 500, 'Pipes', q.pipes, 1e9, 60);
    }],
    ['and even paid', (c, t, q) => {
      frame(c, 1.35, 1050, 520); market(c, t, { musicians: true, stageDancers: 4, helpers: true });
      T(c, t, 952, 470, 'Paid to dance', q.paid, 1e9, 40);
    }],
    ['it made everything worse', (c, t, q, a) => {
      frame(c, 0.95, 960, 560); market(c, t, { sky: 'hot', musicians: true, stageDancers: 4, helpers: true, crowd: 110, crowdIn: q.drewIn - 1.5, crowdDt: 0.03 });
      T(c, t, 960, 300, 'Worse', q.worse, q.drewIn - 0.1); T(c, t, 960, 760, 'More people', q.drewIn, q.heat - 0.1); T(c, t, 1520, 140, 'Summer heat', q.heat, 1e9, 30);
    }],
    ['some accounts say', (c, t, q) => {
      frame(c, 1.6, 960, 760); town(c, t, { sky: 'hot' });
      dancer(c, t, 760, 880, 150, COATS[3], 12, 1, true); dancer(c, t, 1180, 885, 150, COATS[4], 13, 1, false);
      const fall = prog(t, q.collapsed2, q.collapsed2 + 0.6, ease.inOut);
      if (fall <= 0) dancer(c, t, 960, 910, 155, COATS[0], 14, 1, false);
      else { c.save(); c.translate(960, 910); c.rotate(-fall * Math.PI / 2); figure(c, 0, 0, 155, COATS[0], 0.2 * (1 - fall), 0.2, 1); c.restore(); }
      T(c, t, 900, 880, 'Exhaustion', q.exhaustion, 1e9, 40);
    }],
    ['historians still argue', (c, t, q, a, b) => { ledger(c, t, q, 'tally', a, b); tags.add(t, 1300, 640, 'How many?', q.howMany, 1e9, 180); }],
    ['the council changed', (c, t, q) => {
      council(c, t, q, { poster: true, posterAt: q.music2 - 0.3, stand: q.changed });
      T(c, t, 1600, 260, 'No dancing', q.bannedDance, 1e9, 30); T(c, t, 1600, 560, 'No music', q.music2, 1e9, -110);
    }],
    ['and sent the dancers', (c, t, q, a, b) => {
      frame(c, 1, 960, 540); hills(c, t, q, a, b);
      T(c, t, 1560, 350, 'Shrine', q.shrine, 1e9, 140); T(c, t, 1560, 350, 'Saint Vitus', q.vitus, 1e9, 140);
    }, true],
    ['there they were given', (c, t, q) => { altar(c, t, q); tags.add(t, 960, 450, 'Red shoes', q.redShoes, 1e9, 20); }],
    ['by september', (c, t, q) => {
      frame(c, 1, 960, 540); town(c, t, { sky: 'autumn' });
      // one red shoe left in the empty street, leaves blowing past
      rrect(c, C.red, 1100, 930, 80, 34, [16, 26, 4, 4]); rrect(c, C.red, 1100, 910, 30, 30, 8);
      for (let i = 0; i < 14; i++) { const u = (t * 0.12 + rand(i)) % 1; c.save(); c.translate(-100 + u * 2200, 300 + rand(i + 2) * 600 + Math.sin(t * 2 + i) * 30 + u * 200); c.rotate(t * 3 + i); rect(c, i % 2 ? C.brass : D.brick, -10, -5, 20, 10); c.restore(); }
      T(c, t, 960, 330, 'September', q.sept, 1e9);
    }, true],
    ['nobody knows', (c, t, q) => {
      frame(c, 2.2, 1120, 860); town(c, t, { sky: 'dusk' });
      rrect(c, C.red, 1100, 930, 80, 34, [16, 26, 4, 4]); rrect(c, C.red, 1100, 910, 30, 30, 8);
      for (let i = 0; i < 6; i++) { const u = (t * 0.12 + rand(i)) % 1; c.save(); c.translate(600 + u * 1200, 760 + rand(i + 2) * 200); c.rotate(t * 3 + i); rect(c, C.brass, -10, -5, 20, 10); c.restore(); }
      T(c, t, 1140, 910, 'Why?', q.why, 1e9, 60);
    }],
    ['one theory is', (c, t, q) => { rye(c, t, q); tags.add(t, 960, 380, 'Ergot', q.ergot, 1e9, 80); tags.add(t, 960, 900, 'Hallucinations', q.halluc, 1e9, -60); }],
    ['but ergut also', (c, t, q) => { legs(c, t, q); tags.add(t, 700, 220, 'Cuts off blood', q.blood, 1e9, 30); tags.add(t, 1360, 420, 'Hard to dance', q.hard, 1e9, 40); }],
    ['most historians point', (c, t, q) => { books(c, t, q); tags.add(t, 960, 400, 'Historians', q.hist2, 1e9, 70); }],
    ['strasburg had', (c, t, q) => panels(c, t, q)],
    ['people were starving', (c, t, q) => {
      frame(c, 1, 960, 560); saint(c, t, q);
      T(c, t, 520, 880, 'Starving', q.starving, 1e9); T(c, t, 1400, 880, 'Afraid', q.afraid, 1e9); T(c, t, 960, 480, "Saint's curse", q.curse, 1e9, 60);
    }],
    ['when people believe', (c, t, q) => {
      silhouettes(c, t, (i) => [q.believe + 0.4, q.pushed, q.body, q.body + 0.4, q.fears, q.fears + 0.3, 1e9, 1e9, 1e9][[4, 3, 5, 2, 6, 1, 7, 0, 8].indexOf(i)]);
      tags.add(t, 960, 620, 'Fear', q.fears, 1e9);
    }],
    ["it's called mass", (c, t, q, a) => {
      silhouettes(c, t, (i) => (i === 4 ? -1 : a + 0.2 + Math.abs(i - 4) * 0.35));
      tags.add(t, 960, 620, 'Mass psychogenic illness', q.mass, 1e9);
    }],
    ['and it\'s spread', (c, t, q, a) => {
      silhouettes(c, t, (i, x, y) => a + 0.2 + Math.hypot(x - 960, (y - 680) * 2) / 520, { cols: 11, rows: 4 });
      tags.add(t, 960, 470, 'Like a fever', q.fever, q.firstTime - 0.1); tags.add(t, 960, 470, 'Not the first time', q.firstTime, 1e9);
    }],
    ['dancing plagues had', (c, t, q, a) => rhine(c, t, q, a), true],
    ['but 1518 is', (c, t, q, a, b) => { ledger(c, t, q, 'write', a, b); tags.add(t, 1200, 290, '1518', q.y1518, 1e9, 40); tags.add(t, 700, 290, 'Written down', q.wrote, 1e9, 40); }],
  ];

  // YouTube thumbnail: the crowd that couldn't stop, big title. Drawn at 1920x1080, saved at 1280x720.
  function thumb(ctx, q) {
    // One big figure against a setting sun, the crowd dimmed behind her, text on the empty left.
    const t = 2.7;
    ctx.save(); frame(ctx, 1.1, 960, 560); town(ctx, t, { sky: 'dusk', night: 0.35 });
    crowd(ctx, t, 70, { y0: 800, y1: 1080, x0: -100, x1: 2100, hMin: 120, hMax: 190 });
    ctx.restore();
    ctx.globalAlpha = 0.6; rect(ctx, C.night, 0, 0, W, H); ctx.globalAlpha = 1;
    circle(ctx, D.sun, 1290, 470, 230); glow(ctx, 1290, 470, 250, 0.45);
    // action marks around her arms
    ctx.fillStyle = C.paper;
    for (const [x, y, r] of [[1000, 470, -0.5], [960, 560, -0.2], [1640, 300, 0.5], [1680, 400, 0.2], [1060, 380, -0.8], [1580, 220, 0.8]]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillRect(-45, -7, 90, 14); ctx.restore();
    }
    ctx.save(); ctx.translate(1290, 1260); ctx.scale(5.6, 5.6); figure(ctx, 0, 0, 150, HER, 0.95, 0.85, 1, -0.12, true); ctx.restore();
    const label = (txt, x, y, size, bg, fg) => {
      ctx.font = `bold ${size}px Consolas, "Courier New", monospace`;
      const w = ctx.measureText(txt).width + size * 0.6, h = size * 1.25;
      rect(ctx, bg, x - w / 2, y - h / 2, w, h);
      ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + size * 0.05); ctx.textAlign = 'left';
    };
    const big = (txt, y, size, fg) => { ctx.font = `bold ${size}px Consolas, "Courier New", monospace`; ctx.textBaseline = 'middle'; ctx.fillStyle = C.night; ctx.fillText(txt, 118, y + 10); ctx.fillStyle = fg; ctx.fillText(txt, 110, y); };
    big("COULDN'T", 300, 200, C.paper);
    big('STOP', 520, 330, C.light);
    label('1518', 330, 790, 120, C.red, C.paper);
  }

  window.SCENE = {
    thumb,
    duration: (dur) => dur + 1.5,
    setup(words, dur) {
      const p = (s, n = 0) => phrase(words, s, n);
      const q = {
        stepped: p('stepped into'), strasbourg: p('in strasbourg') + 0.2, dance: p('started to dance') + 0.5, noMusic: p('no music'), noFest: p('no festival'), sixDays: p('six days'),
        frau: p('frau'), bled: p('feet bled'), husband: p('her husband'), collapsed: p('she collapsed'), gotUp: p('got up'), again: p('danced again'),
        joined: p('joined her'), thirty: p('more than 30'), august: p('by august'), fourHundred: p('as many as 400'),
        celebrating: p('celebrating'), help: p('for help'), kept: p('kept moving'),
        council: p('city council'), doctors: p('the doctors'), curses: p('curses'), problem: p('the problem'), hotBlood: p('hot blood'), moreDancing: p('more dancing'),
        stage: p('wooden stage'), horse: p('horse market'), drums: p('drums'), pipes: p('pipes'), paid: p('paid strong'),
        worse: p('everything worse'), drewIn: p('drew in'), heat: p('summer heat'), collapsed2: p('people collapsed') + 0.3, exhaustion: p('exhaustion'), howMany: p('how many'),
        changed: p('council changed'), bannedDance: p('banned public'), music2: p('dancing and music') + 0.5, shrine: p('a shrine'), vitus: p('pray to') + 0.4,
        redShoes: p('red shoes'), cross: p('with a cross'), sept: p('by september') + 0.1, why: p('exactly why'),
        ergot: p('ergut'), halluc: p('hallucinations'), blood: p('cuts off'), hard: p('hard to dance'),
        hist2: p('most historians') + 0.2, famine: p('famine'), winters: p('cold winters'), disease: p('and disease') + 0.3,
        starving: p('were starving'), afraid: p('afraid'), curse: p('angry saint'),
        believe: p('people believe'), pushed: p('pushed'), body: p('make the body'), fears: p('fears most'), mass: p('mass psychogenic'),
        fever: p('like a fever'), firstTime: p('first time'), rhine: p('the rhine'), hundred: p('than 100'), y1518: p('but 1518') + 0.1, wrote: p('wrote it'),
      };
      q0 = q;
      const end = dur + 1.5;
      const shots = SHOTS.map(([cue, fn, fade], i) => ({ i, a: Math.max(0, p(cue) - 0.15), fn, fade }));
      shots[0].a = 0;
      shots.forEach((s, i) => (s.b = i + 1 < shots.length ? shots[i + 1].a : end));
      const bad = shots.filter((s) => s.b - s.a > 7.2 || s.b - s.a < 2.4).map((s) => `shot ${s.i + 1} "${SHOTS[s.i][0]}" ${(s.b - s.a).toFixed(2)}s`);
      if (bad.length) console.warn('shot length outside 2.5-7 s:', bad.join('; '));
      q.shots = shots; q.end = end;
      return q;
    },
    draw(ctx, t, q) {
      let s = q.shots[0];
      for (const x of q.shots) if (t >= x.a) s = x;
      camera(ctx, t, s.a, s.b, W / 2, H / 2, null);
      s.fn(ctx, t, q, s.a, s.b);
      let f = prog(t, q.end - 0.8, q.end, ease.linear);
      for (const x of q.shots) if (x.fade) f = Math.max(f, fadeAt(t, x.a));
      if (f > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = f; ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    },
  };
})();
