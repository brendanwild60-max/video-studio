// 30 Days of Locking In: ~2:13. Style: channel-style skill. Every time comes from words.json.
(() => {
  const { W, H, C, prog, lerp, ease, rand, phrase, frame, person, camera, tags, glow, fadeAt, clamp } = VS;
  const D = {
    skyTop: '#8fa6bb', skyLow: '#c9d3db', grey: '#9aa1a8', summer: '#9cc8e8', sun: '#ffe7a8',
    brick: '#8e4a3b', brickDark: '#6e392e', steel: '#5c6670', street: '#7d8087', pave: '#a3a29c',
    grass: '#5f8a5a', tree: '#3f6b45', wood: '#6e392e',
  };
  const FLOOR = 820;
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, p) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(p))).join(',')})`; };
  const rect = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const rrect = (ctx, col, x, y, w, h, r) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
  const poly = (ctx, col, pts) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
  const circle = (ctx, col, x, y, r) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const T = (ctx, t, x, y, label, a, b, lift) => tags.addWorld(ctx, t, x, y, label, a, b, lift);
  const ME = C.red; // the main character's hoodie

  // ---------- people ----------
  // pose: stand | walk | jog | run | lie | sit | pushup | squat | slump
  function hero(ctx, t, x, y, h, pose, face = 1, coat = ME) {
    ctx.save();
    ctx.translate(x, y);
    if (pose === 'lie') { ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, h, coat, 0, 1); }
    else if (pose === 'walk') { person(ctx, 0, -Math.abs(Math.sin(t * 6)) * 4, h, coat, 0.25 + 0.25 * Math.sin(t * 6), face); }
    else if (pose === 'jog' || pose === 'run') {
      const f = pose === 'run' ? 13 : 9;
      ctx.rotate(face * (pose === 'run' ? 0.14 : 0.07));
      person(ctx, 0, -Math.abs(Math.sin(t * f)) * (pose === 'run' ? 12 : 7), h, coat, 0.5 + 0.45 * Math.sin(t * f), face);
    } else if (pose === 'sit') { ctx.scale(1, 0.82); person(ctx, 0, 0, h, coat, 0.15, face); }
    else if (pose === 'slump') { ctx.rotate(0.12 * face); ctx.scale(1, 0.8); person(ctx, 0, 0, h, coat, 0, face); }
    else if (pose === 'pushup') { ctx.rotate(-Math.PI / 2 + 0.28 + 0.14 * Math.sin(t * 4)); person(ctx, 0, 0, h, coat, 0.9, 1); }
    else if (pose === 'squat') { ctx.scale(1, 1 - 0.22 * (0.5 + 0.5 * Math.sin(t * 4))); person(ctx, 0, 0, h, coat, 0.6, face); }
    else person(ctx, 0, 0, h, coat, 0, face);
    ctx.restore();
  }
  function cloud(ctx, t, x, y, s = 1, rain = true) {
    ctx.fillStyle = D.grey;
    for (const [dx, dy, r] of [[-40, 0, 34], [0, -18, 44], [44, 0, 32], [10, 12, 36]]) circle(ctx, D.grey, x + dx * s, y + dy * s, r * s);
    if (!rain) return;
    ctx.fillStyle = C.foam;
    for (let i = 0; i < 9; i++) {
      const u = (t * 1.8 + i / 9) % 1;
      ctx.globalAlpha = 1 - u;
      ctx.fillRect(x + (-50 + rand(i) * 100) * s, y + (30 + u * 110) * s, 4 * s, 14 * s);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- bedroom ----------
  // o: { light 0..1, night, curtains 'closed'|'open', clock fn|string, ring, phone 'stand'|'dresser'|'hand'|'none'|'outside',
  //      vape, cans, pose, px, face, bedMade, lamp, book, glass, sun 0..1 }
  function clockText(o, t) { return typeof o.clock === 'function' ? o.clock(t) : o.clock || '7:00'; }
  function bedroom(ctx, t, o) {
    const L = o.light ?? 0;
    // wall and floor brighten with the light
    rect(ctx, o.night ? mix(C.night, C.dusk, 0.4) : mix('#17263c', D.skyLow, L * 0.75), -400, -400, W + 800, FLOOR + 400);
    rect(ctx, mix('#2a2420', D.wood, 0.4 + 0.5 * L), -400, FLOOR, W + 800, 600);
    // window
    const wx = 700, wy = 200, ww = 380, wh = 340;
    const g = ctx.createLinearGradient(0, wy, 0, wy + wh);
    if (o.night) { g.addColorStop(0, C.night); g.addColorStop(1, C.dusk); }
    else { g.addColorStop(0, mix(C.dusk, D.summer, L)); g.addColorStop(1, mix(C.dusk, D.sun, L)); }
    ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
    if (o.night) { circle(ctx, C.paper, wx + 290, wy + 80, 26); circle(ctx, C.night, wx + 302, wy + 72, 22); }
    else if (o.sun) { ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip(); const sy = lerp(wy + wh + 40, wy + 150, o.sun); circle(ctx, D.sun, wx + 190, sy, 46); glow(ctx, wx + 190, sy, 60, 0.7 * o.sun); ctx.restore(); }
    rect(ctx, C.stone, wx - 10, wy - 10, ww + 20, 12); rect(ctx, C.stone, wx - 10, wy + wh, ww + 20, 14); rect(ctx, C.stone, wx + ww / 2 - 5, wy, 10, wh);
    // curtains: closed leaves a thin bright gap
    const open = o.curtains === 'open' ? 1 : 0;
    const cw = lerp(ww / 2 - 6, 60, open);
    rect(ctx, mix(D.brickDark, C.red, 0.3), wx - 20, wy - 20, cw + 20, wh + 60);
    rect(ctx, mix(D.brickDark, C.red, 0.3), wx + ww - cw, wy - 20, cw + 20, wh + 60);
    if (!open && !o.night) { ctx.fillStyle = D.sun; ctx.globalAlpha = 0.25 + 0.5 * L; ctx.fillRect(wx + ww / 2 - 6, wy, 12, wh); ctx.globalAlpha = 1; }
    // poster on the wall
    rect(ctx, mix(C.dusk, C.sea, 0.8), 240, 260, 220, 160); rect(ctx, C.foam, 270, 290, 160, 8); rect(ctx, C.foam, 270, 312, 110, 8);
    // bed
    rect(ctx, D.wood, 160, 600, 24, 220);
    rect(ctx, mix(C.stone, C.paper, 0.5), 180, 690, 600, 70);
    rect(ctx, D.wood, 180, 760, 600, 30); rect(ctx, D.wood, 180, 790, 18, 30); rect(ctx, D.wood, 762, 790, 18, 30);
    rrect(ctx, C.paper, 200, 652, 130, 46, 16);
    // dresser on the far right (where the phone goes on day 3)
    rect(ctx, D.wood, 1700, 640, 200, 180); rect(ctx, mix(D.wood, C.rock, 0.4), 1712, 668, 176, 54); rect(ctx, mix(D.wood, C.rock, 0.4), 1712, 740, 176, 54);
    // desk with cans
    rect(ctx, D.wood, 1200, 640, 380, 22); rect(ctx, D.wood, 1214, 662, 16, 158); rect(ctx, D.wood, 1550, 662, 16, 158);
    for (let i = 0; i < (o.cans || 0); i++) { const cx = 1240 + i * 46; rrect(ctx, i % 2 ? '#3f6b45' : C.sea, cx, 586 + (i % 3 === 2 ? 30 : 0), 30, 54 - (i % 3 === 2 ? 30 : 0), 4); rect(ctx, C.foam, cx, 600 + (i % 3 === 2 ? 30 : 0), 30, 6); }
    if (o.laptop) { rect(ctx, C.rock, 1360, 560, 150, 80); rect(ctx, C.rock, 1340, 636, 190, 8); }
    // nightstand + clock
    rect(ctx, D.wood, 800, 700, 130, 120);
    rrect(ctx, C.rock, 810, 640, 110, 60, 8);
    const ring = o.ring && (typeof o.ring === 'function' ? o.ring(t) : true);
    const jig = ring ? Math.sin(t * 60) * 2 : 0;
    ctx.font = 'bold 34px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = C.red; ctx.fillText(clockText(o, t), 865 + jig, 671);
    ctx.textAlign = 'left';
    if (ring) {
      ctx.strokeStyle = C.light; ctx.lineWidth = 5;
      for (let k = 0; k < 3; k++) { const u = (t * 2.5 + k / 3) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(865, 668, 70 + u * 70, -2.4, -0.7); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    if (o.vape) { rrect(ctx, D.steel, 836, 676, 12, 24, 4); }
    if (o.glass) { rect(ctx, C.foam, 890, 664, 24, 36); }
    if (o.lamp) { rect(ctx, C.rock, 900, 590, 8, 50); poly(ctx, C.light, [[880, 590], [928, 590], [918, 560], [890, 560]]); glow(ctx, 904, 585, 60, 0.8); }
    // phone
    const phoneAt = { stand: [820, 684], dresser: [1790, 616], none: null, outside: null }[o.phone] || null;
    if (phoneAt) { rrect(ctx, C.rock, phoneAt[0], phoneAt[1], 22, 40, 4); rect(ctx, C.foam, phoneAt[0] + 3, phoneAt[1] + 4, 16, 30); }
    // person
    const pose = o.pose || 'lie';
    if (pose === 'lie') {
      hero(ctx, t, 330, 690, 150, 'lie');
      if (!o.bedMade) rrect(ctx, C.sea, 330, 664, 440, 60, 18);
      if (o.phoneInHand) { rrect(ctx, C.rock, 330, 600, 26, 44, 4); rect(ctx, C.foam, 333, 604, 20, 34); glow(ctx, 343, 622, 40, 0.5); }
      if (o.book) { rect(ctx, C.red, 330, 600, 60, 44); rect(ctx, C.paper, 336, 604, 48, 36); }
    } else {
      if (o.bedMade !== false) rrect(ctx, o.bedMade ? C.sea : mix(C.sea, C.foam, 0.2), o.bedMade ? 200 : 380, o.bedMade ? 690 : 676, o.bedMade ? 580 : 380, o.bedMade ? 26 : 50, 14);
      hero(ctx, t, o.px ?? 700, pose === 'sit' ? 760 : FLOOR, 150, pose, o.face ?? 1);
    }
    if (o.dim !== false) { ctx.fillStyle = C.night; ctx.globalAlpha = 0.45 * (1 - L); ctx.fillRect(-400, -400, W + 800, H + 800); ctx.globalAlpha = 1; }
  }

  // ---------- other sets ----------
  function card(ctx, t) {
    rect(ctx, C.dusk, -400, -400, W + 800, H + 800);
    ctx.fillStyle = C.foam;
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.12; ctx.fillRect((rand(i) * W + t * (6 + rand(i + 3) * 10)) % W, rand(i + 9) * H + Math.sin(t * 0.5 + i) * 20, 4, 4); }
    ctx.globalAlpha = 1;
  }
  // big alarm clock with a hand slapping snooze
  function clockClose(ctx, t, q, a) {
    card(ctx, t);
    rect(ctx, D.wood, -400, 760, W + 800, 500);
    rrect(ctx, C.rock, 620, 420, 680, 340, 40);
    rrect(ctx, C.night, 660, 460, 600, 220, 20);
    const slaps = [q.snooze, q.again1, q.again2];
    let hit = 0; for (const s of slaps) hit = Math.max(hit, 1 - clamp(Math.abs(t - s) / 0.25));
    const ringing = !slaps.some((s) => t > s - 0.05 && t < s + 0.6);
    const jig = ringing ? Math.sin(t * 60) * 3 : 0;
    ctx.font = 'bold 150px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = C.red; ctx.fillText(t > slaps[2] + 0.4 ? '7:18' : t > slaps[1] + 0.4 ? '7:09' : '7:00', 960 + jig, 575);
    ctx.textAlign = 'left';
    rrect(ctx, C.red, 860, 390 + hit * 20, 200, 34, 10);
    if (ringing) {
      ctx.strokeStyle = C.light; ctx.lineWidth = 8;
      for (let k = 0; k < 3; k++) { const u = (t * 2.5 + k / 3) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(960, 560, 380 + u * 120, -2.5, -0.65); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // the hand comes down on each snooze
    const hy = lerp(-120, 300, hit);
    ctx.fillStyle = C.stone; ctx.beginPath(); ctx.roundRect(900, hy - 260, 120, 300, 50); ctx.fill();
    rect(ctx, ME, 890, hy - 600, 140, 380);
    T(ctx, t, 960, 400, 'Snooze', q.snooze, q.byTheTime - 0.15);
  }
  // 30-day calendar. mode: same | one | done | start
  function calendar(ctx, t, q, mode, a) {
    card(ctx, t);
    rrect(ctx, C.paper, 420, 160, 1080, 780, 24);
    rect(ctx, C.red, 420, 160, 1080, 90);
    const cell = (i) => [470 + (i % 7) * 142, 290 + Math.floor(i / 7) * 128];
    ctx.font = 'bold 26px Consolas, monospace'; ctx.textBaseline = 'top';
    for (let i = 0; i < 30; i++) {
      const [x, y] = cell(i);
      rrect(ctx, mix(C.paper, C.stone, 0.6), x, y, 124, 110, 10);
      ctx.fillStyle = C.rock; ctx.fillText(String(i + 1), x + 10, y + 8);
      if (mode === 'same' || mode === 'one') {
        const s = prog(t, a + 0.15 + i * 0.09, a + 0.35 + i * 0.09, ease.out);
        if (s > 0 && !(mode === 'one' && i === 2 && t > q.oneSmall)) {
          ctx.globalAlpha = s; ctx.fillStyle = C.red; ctx.font = 'bold 30px Consolas, monospace';
          ctx.fillText('11:00', x + 18, y + 54); ctx.globalAlpha = 1; ctx.font = 'bold 26px Consolas, monospace';
        }
      }
      if (mode === 'one' && i === 2) {
        const s = prog(t, q.oneSmall, q.oneSmall + 0.5, ease.out);
        if (s > 0) { ctx.strokeStyle = C.light; ctx.lineWidth = 8; ctx.globalAlpha = s; ctx.strokeRect(x - 4, y - 4, 132, 118); ctx.globalAlpha = 1; }
      }
      if (mode === 'done') {
        const s = prog(t, a + 0.1 + i * 0.12, a + 0.3 + i * 0.12, ease.out);
        if (s > 0) {
          ctx.strokeStyle = D.grass; ctx.lineWidth = 10; ctx.globalAlpha = s;
          ctx.beginPath(); ctx.moveTo(x + 36, y + 62); ctx.lineTo(x + 56, y + 82); ctx.lineTo(x + 94, y + 40); ctx.stroke(); ctx.globalAlpha = 1;
        }
      }
      if (mode === 'start' && i === 0) {
        const s = prog(t, q.dayOne, q.dayOne + 0.8, ease.inOut);
        ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.beginPath();
        ctx.ellipse(x + 62, y + 55, 76, 66, 0, -Math.PI / 2, -Math.PI / 2 + s * Math.PI * 2); ctx.stroke();
      }
    }
    ctx.textBaseline = 'middle';
    if (mode === 'same') T(ctx, t, 960, 300, 'Same day again', q.same, 1e9);
    if (mode === 'one') T(ctx, t, cell(2)[0] + 62, cell(2)[1] + 10, 'One small thing', q.oneSmall, 1e9);
    if (mode === 'done') T(ctx, t, 960, 300, '30 / 30', q.didntChange, 1e9);
    if (mode === 'start') T(ctx, t, cell(0)[0] + 62, cell(0)[1] + 10, 'Your day one', q.dayOne, 1e9);
  }
  function kitchen(ctx, t, q, mode, a) {
    rect(ctx, mix(C.dusk, C.stone, 0.35), -400, -400, W + 800, H + 800);
    rect(ctx, mix('#2a2420', D.wood, 0.7), -400, FLOOR, W + 800, 600);
    // counter + sink
    rect(ctx, C.stone, 700, 600, 900, 30); rect(ctx, D.wood, 700, 630, 900, 190);
    rect(ctx, C.rock, 1080, 600, 240, 16); rect(ctx, D.steel, 1180, 520, 14, 84); rect(ctx, D.steel, 1180, 520, 60, 12);
    // window
    rect(ctx, C.sea, 900, 200, 500, 260); rect(ctx, C.stone, 1144, 200, 12, 260);
    // bin
    rect(ctx, D.steel, 1660, 700, 120, 120); rect(ctx, C.rock, 1650, 690, 140, 16);
    if (mode === 'bin') {
      hero(ctx, t, 1500, FLOOR, 150, 'stand', 1);
      const u = prog(t, q.throwOut, q.throwOut + 0.7, ease.inOut);
      const vx = lerp(1540, 1710, u), vy = lerp(690, 700, u) - Math.sin(u * Math.PI) * 140;
      if (u < 1) rrect(ctx, D.steel, vx, vy, 14, 28, 4);
      T(ctx, t, 1720, 690, 'Vape: gone', q.vape2, 1e9);
    }
    if (mode === 'sink') {
      hero(ctx, t, 1000, FLOOR, 150, 'stand', 1);
      for (let i = 0; i < 4; i++) {
        const s = prog(t, q.pour + i * 0.5, q.pour + i * 0.5 + 0.4, ease.out);
        const x = 1100 + i * 50;
        ctx.save(); ctx.translate(x, 560); ctx.rotate(s * 2.2);
        rrect(ctx, i % 2 ? '#3f6b45' : C.sea, -15, -54, 30, 54, 4); ctx.restore();
        if (s > 0.5 && s < 1) { ctx.fillStyle = C.light; ctx.globalAlpha = 0.8; ctx.fillRect(x + 20, 560, 6, 50); ctx.globalAlpha = 1; }
      }
      T(ctx, t, 1180, 520, 'Energy drinks: gone', q.energy2, 1e9);
    }
    if (mode === 'rough') {
      rect(ctx, D.wood, 300, 660, 420, 20); rect(ctx, D.wood, 320, 680, 16, 140); rect(ctx, D.wood, 680, 680, 16, 140);
      rect(ctx, C.foam, 560, 620, 30, 40);
      hero(ctx, t, 420, FLOOR, 150, 'slump', 1);
      cloud(ctx, t, 420, 560, 1, true);
      T(ctx, t, 330, 640, 'Tired', q.tired, 1e9);
      T(ctx, t, 520, 600, 'Cranky', q.cranky, 1e9);
      T(ctx, t, 420, 500, 'Just one more?', q.oneMore, 1e9);
    }
  }
  // dawn street that scrolls with the runner. o: { speed, pose, sun 0..1, rain, tagFn }
  function street(ctx, t, a, o) {
    const s = o.sun ?? 0.5;
    const g = ctx.createLinearGradient(0, -200, 0, 760);
    g.addColorStop(0, mix(C.night, D.summer, s)); g.addColorStop(1, mix(C.dusk, D.sun, s));
    ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, 1200);
    if (!o.rain) { const sy = lerp(820, 360, s); circle(ctx, D.sun, 1500, sy, 70); glow(ctx, 1500, sy, 90, 0.7); }
    const scroll = o.scroll ?? (t - a) * (o.speed || 0);
    for (let i = -3; i < 30; i++) {
      const x = i * 300 - (scroll % 9000), w = 220 + rand(i) * 40, h = 220 + rand(i + 5) * 160;
      if (x < -500 || x > W + 400) continue;
      rect(ctx, rand(i + 2) > 0.5 ? D.brick : D.brickDark, x, 760 - h, w, h);
      poly(ctx, C.rock, [[x - 14, 760 - h], [x + w / 2, 760 - h - 70], [x + w + 14, 760 - h]]);
      rect(ctx, mix(C.rock, C.light, s * 0.6), x + 30, 760 - h + 50, 40, 50); rect(ctx, mix(C.rock, C.light, s * 0.6), x + w - 70, 760 - h + 50, 40, 50);
      rect(ctx, C.rock, x + w / 2 - 25, 760 - 90, 50, 90);
    }
    for (let i = -2; i < 20; i++) { const x = i * 520 + 160 - ((scroll * 1.0) % 10400); if (x < -400 || x > W + 400) continue; rect(ctx, C.rock, x, 640, 16, 140); circle(ctx, D.tree, x + 8, 620, 70); }
    rect(ctx, D.pave, -400, 760, W + 800, 120); rect(ctx, D.street, -400, 880, W + 800, 400);
    ctx.fillStyle = C.paper;
    for (let i = 0; i < 16; i++) ctx.fillRect(((i * 220 - scroll * 1.3) % 3520 + 3520) % 3520 - 400, 990, 110, 10);
    if (o.rain) { cloud(ctx, t, 960, 160, 3, false); ctx.fillStyle = C.foam; for (let i = 0; i < 120; i++) { const u = (t * 1.5 + rand(i)) % 1; ctx.globalAlpha = 0.5; ctx.fillRect(rand(i + 4) * W, u * H, 3, 22); } ctx.globalAlpha = 1; }
    const pose = typeof o.pose === 'function' ? o.pose(t) : o.pose;
    hero(ctx, t, 900, 830, 150, pose, 1);
    if (o.tagFn) o.tagFn(ctx, t);
  }
  function breakfast(ctx, t, q) {
    card(ctx, t);
    rect(ctx, D.wood, -400, 640, W + 800, 600);
    circle(ctx, C.paper, 960, 600, 230); circle(ctx, C.stone, 960, 600, 190);
    circle(ctx, C.paper, 880, 570, 70); circle(ctx, C.light, 880, 570, 30);
    rrect(ctx, C.brass, 1000, 540, 110, 90, 16); rrect(ctx, D.brickDark, 1000, 540, 110, 16, 8);
    rect(ctx, D.grass, 900, 650, 120, 20);
    rrect(ctx, C.foam, 1260, 420, 80, 160, 10); rect(ctx, C.light, 1266, 470, 68, 104);
    // steam
    ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.globalAlpha = 0.4;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let j = 0; j < 10; j++) { const y = 480 - j * 14, x = 860 + k * 50 + 10 * Math.sin(j * 0.8 + t * 3); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.globalAlpha = 1;
    T(ctx, t, 960, 380, 'Real breakfast', q.breakfast, 1e9);
  }
  function workDesk(ctx, t, q, a, b) {
    card(ctx, t);
    rect(ctx, D.wood, -400, 760, W + 800, 500);
    rrect(ctx, C.rock, 560, 240, 800, 500, 20); rrect(ctx, C.night, 590, 270, 740, 420, 10);
    for (let i = 0; i < 6; i++) rect(ctx, C.sea, 640, 320 + i * 44, 300 + rand(i) * 300, 16);
    const p = prog(t, a + 0.3, b - 0.4, ease.inOut);
    rrect(ctx, C.dusk, 640, 610, 640, 34, 17); rrect(ctx, D.grass, 640, 610, Math.max(34, 640 * p), 34, 17);
    rect(ctx, C.rock, 520, 740, 880, 24);
    T(ctx, t, 640 + 640 * p, 610, p > 0.98 ? 'Done' : `${Math.round(p * 100)}%`, a + 0.3, 1e9);
  }
  // split screen: day 1 vs day 30
  function split(ctx, t, q, a) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip();
    ctx.translate(-60, 0);
    bedroom(ctx, t, { light: 0.15, curtains: 'closed', clock: '11:00', pose: 'lie', phoneInHand: true, vape: true, cans: 5 });
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip();
    ctx.translate(480, 0);
    street(ctx, t, a, { speed: 320, pose: 'run', sun: 0.8 });
    ctx.restore();
    rect(ctx, C.night, W / 2 - 4, 0, 8, H);
    tags.add(t, 480, 200, 'Day 1', q.daysAgo, 1e9);
    tags.add(t, 1440, 200, 'Day 30', q.belongs, 1e9);
  }

  // ---------- shot list ----------
  const BED = (o, z, fx, fy, extra) => ({ bed: o, z: z || 1, fx: fx ?? 960, fy: fy ?? 540, extra });
  let q0 = null;
  const hm = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
  const SHOTS = [
    ['day 1 the alarm', BED({ light: 0.1, curtains: 'closed', clock: '7:00', ring: true, pose: 'lie', phone: 'stand', vape: true, cans: 5 }, 1.1, 760, 560,
      (c, t) => T(c, t, 865, 640, 'Day 1', 0.3, 1e9))],
    ['you hit snooze', (c, t, q, a) => clockClose(c, t, q, a)],
    ['by the time you open', BED({ light: 0.25, curtains: 'closed', pose: 'lie', phone: 'stand', vape: true, cans: 5,
      clock: (t) => { const m = Math.round(lerp(7 * 60 + 18, 11 * 60, prog(t, q0.byTheTime, q0.eleven, ease.inOut))); return hm(Math.floor(m / 60), m % 60); } }, 1.15, 760, 560,
      (c, t) => T(c, t, 865, 640, '11:00 am', q0.eleven, 1e9))],
    ['you reach for your phone', BED({ light: 0.25, curtains: 'closed', clock: '11:04', pose: 'lie', phoneInHand: true, phone: 'none', vape: true, cans: 5 }, 2.0, 420, 640,
      (c, t) => T(c, t, 343, 600, '1 hour of scrolling', q0.hour, 1e9))],
    ['the vape is on', BED({ light: 0.3, curtains: 'closed', clock: '12:10', pose: 'lie', phoneInHand: true, phone: 'none', vape: true, cans: 5 }, 1.0, 1000, 560,
      (c, t) => { T(c, t, 842, 676, 'Vape', q0.vape, 1e9); T(c, t, 1340, 586, 'Energy drinks', q0.energy, 1e9); })],
    ['you tell yourself', BED({ light: 0.3, curtains: 'closed', clock: '12:31', pose: 'lie', phone: 'stand', vape: true, cans: 5 }, 1.6, 520, 620,
      (c, t) => T(c, t, 330, 620, 'Tomorrow...', q0.tomorrow, 1e9))],
    ['but tomorrow looks', (c, t, q, a) => calendar(c, t, q, 'same', a)],
    ['nothing changes until', (c, t, q, a) => calendar(c, t, q, 'one', a)],
    ['so on day 3', BED({ light: 0.3, curtains: 'closed', clock: '10:52', pose: 'stand', px: 1000, face: 1, phone: 'dresser', vape: true, cans: 5, bedMade: false }, 1.0, 960, 560,
      (c, t) => T(c, t, 865, 640, 'Day 3', q0.day3, 1e9)), true],
    ['you put the phone on', BED({ light: 0.3, curtains: 'closed', clock: '10:55', pose: 'stand', px: 1650, face: 1, phone: 'dresser', vape: true, cans: 5, bedMade: false }, 1.4, 1500, 600,
      (c, t) => T(c, t, 1800, 616, 'Other side of the room', q0.otherSide, 1e9))],
    ['when the alarm goes', BED({ light: 0.45, curtains: 'closed', clock: '9:00', ring: (t) => t < q0.standUp + 0.8, phone: 'dresser', vape: true, cans: 5, bedMade: false,
      pose: 'walk', face: 1 }, 1.0, 1100, 560, (c, t) => T(c, t, 1800, 616, 'Ringing', q0.alarm3, q0.standUp + 0.8)), false, null,
      (o, t) => ({ ...o, pose: t < q0.standUp ? 'lie' : t < q0.standUp + 0.5 ? 'sit' : 'walk', px: lerp(700, 1660, prog(t, q0.standUp + 0.5, q0.upAt9 - 0.2, ease.linear)), bedMade: t < q0.standUp ? undefined : false })],
    ["you're up at 9", BED({ light: 0.6, curtains: 'open', sun: 0.6, clock: '9:00', pose: 'stand', px: 1640, face: -1, phone: 'dresser', vape: true, cans: 5, bedMade: false }, 1.0, 1100, 560,
      (c, t) => { T(c, t, 865, 640, '9:00 am', q0.nine, 1e9); T(c, t, 1640, 640, 'Better', q0.better, 1e9); })],
    ['day 7 you throw', (c, t, q, a) => kitchen(c, t, q, 'bin', a), true],
    ['you pour the last', (c, t, q, a) => kitchen(c, t, q, 'sink', a)],
    ['the first few days', (c, t, q, a) => kitchen(c, t, q, 'rough', a)],
    ['but by day 10', BED({ night: true, light: 0, curtains: 'open', clock: '11:40', pose: 'lie', phone: 'none', cans: 0 }, 1.0, 900, 540,
      (c, t) => T(c, t, 865, 640, 'Day 10', q0.day10, 1e9)), true],
    ['you fall asleep', BED({ night: true, light: 0, curtains: 'open', clock: '11:41', pose: 'lie', phone: 'none', cans: 0 }, 1.5, 600, 600,
      (c, t) => T(c, t, 865, 640, 'Before midnight', q0.midnight, 1e9))],
    ['you wake up before', BED({ light: 0.7, curtains: 'open', clock: '6:58', cans: 0, phone: 'dresser', pose: 'lie' }, 1.15, 860, 520,
      (c, t) => T(c, t, 865, 640, '7:00 am', q0.sevenAm, 1e9)), false, null,
      (o, t) => ({ ...o, sun: prog(t, q0.wakeBefore, q0.sunUp + 1.5), light: lerp(0.35, 0.85, prog(t, q0.wakeBefore, q0.sunUp + 1)), clock: t > q0.sevenAm ? '7:00' : '6:58', pose: t > q0.wakeBefore + 0.8 ? 'sit' : 'lie', px: 640 })],
    ['day 14 you put', { street: { speed: 90, pose: 'walk', sun: 0.35 }, tagFn: (c, t) => T(c, t, 900, 680, 'Day 14', q0.day14, 1e9) }, true],
    ['just a walk', { street: { speed: 90, pose: (t) => (t > q0.jog ? 'jog' : 'walk'), sun: 0.45 }, speedFn: (t) => (t > q0.jog ? 220 : 90),
      tagFn: (c, t) => { T(c, t, 900, 680, '20 min', q0.twenty, q0.jog - 0.2); T(c, t, 900, 680, 'Jogging', q0.jog, 1e9); } }],
    ['day 21', BED({ light: 0.75, curtains: 'open', sun: 0.4, clock: '6:00', pose: 'sit', px: 640, phone: 'dresser', cans: 0, glass: true, bedMade: true }, 1.0, 900, 540,
      (c, t) => { T(c, t, 865, 640, 'Day 21', q0.day21, 1e9); T(c, t, 865, 610, '6:00 am', q0.six, 1e9); }), true],
    ['water first', BED({ light: 0.85, curtains: 'open', sun: 0.6, clock: '6:04', phone: 'dresser', cans: 0, bedMade: true, pose: 'stand', px: 1000 }, 1.2, 1000, 600,
      (c, t) => { T(c, t, 902, 664, 'Water', q0.water, q0.pushUp - 0.2); T(c, t, 1000, 640, 'Push-ups', q0.pushUp, q0.squats - 0.1); T(c, t, 1000, 640, 'Squats', q0.squats, 1e9); }), false, null,
      (o, t) => ({ ...o, glass: t < q0.water + 0.6, pose: t < q0.pushUp - 0.1 ? 'stand' : t < q0.squats - 0.1 ? 'pushup' : 'squat', px: t < q0.pushUp - 0.1 ? 960 : t < q0.squats - 0.1 ? 1060 : 1000 })],
    ["it's not about being", { street: { speed: 320, pose: 'run', sun: 0.3, rain: true }, tagFn: (c, t) => T(c, t, 900, 680, 'Show up anyway', q0.showingUp, 1e9) }],
    ['your days look', (c, t, q) => breakfast(c, t, q)],
    ['you finish the work', (c, t, q, a, b) => workDesk(c, t, q, a, b)],
    ['at night the phone', BED({ night: true, light: 0, curtains: 'open', clock: '10:30', pose: 'lie', phone: 'none', cans: 0, lamp: true, book: true, dim: false }, 1.3, 560, 600,
      (c, t) => { T(c, t, 360, 600, 'Reading', q0.read, 1e9); })],
    ['day 30 the alarm', BED({ light: 0.35, curtains: 'open', sun: 0.15, clock: '5:30', ring: true, pose: 'sit', px: 640, phone: 'dresser', cans: 0, bedMade: false }, 1.1, 800, 540,
      (c, t) => { T(c, t, 865, 640, 'Day 30', q0.day30, 1e9); T(c, t, 640, 640, 'Already awake', q0.awake, 1e9); }), true],
    ['you get up make', BED({ light: 0.5, curtains: 'open', sun: 0.3, clock: '5:33', phone: 'dresser', cans: 0, pose: 'stand', px: 820 }, 1.0, 900, 540,
      (c, t) => T(c, t, 480, 690, 'Bed made', q0.makeBed + 0.3, 1e9)), false, null,
      (o, t) => ({ ...o, bedMade: t > q0.makeBed + 0.3 ? true : false, pose: t > q0.headOut ? 'walk' : 'stand', px: t > q0.headOut ? lerp(820, 1500, prog(t, q0.headOut, q0.headOut + 2, ease.linear)) : 820 })],
    ['for a run while', { street: { speed: 340, pose: 'run', sun: 0.55 }, tagFn: (c, t) => T(c, t, 900, 680, 'Quiet city', q0.quiet, 1e9) }],
    ['30 days ago', (c, t, q, a) => split(c, t, q, a)],
    ["you didn't change", (c, t, q, a) => calendar(c, t, q, 'done', a)],
    ["so here's your day one", (c, t, q, a) => calendar(c, t, q, 'start', a), true],
  ];

  // YouTube thumbnail: day 1 vs day 30, big title. Drawn at 1920x1080, saved at 1280x720.
  function thumb(ctx, q) {
    const t = 3.3;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip();
    ctx.translate(W / 4, H / 2); ctx.scale(1.25, 1.25); ctx.translate(-555, -600);
    bedroom(ctx, t, { light: 0.1, curtains: 'closed', clock: '11:00', pose: 'lie', phoneInHand: true, vape: true, cans: 5 });
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip();
    ctx.translate(W * 0.75, H / 2); ctx.scale(1.9, 1.9); ctx.translate(-900, -690);
    street(ctx, t, 0, { speed: 320, pose: 'run', sun: 0.9, scroll: 400 });
    ctx.restore();
    rect(ctx, C.paper, W / 2 - 6, 0, 12, H);
    // arrow from day 1 to day 30
    poly(ctx, C.light, [[W / 2 - 70, 430], [W / 2 + 30, 430], [W / 2 + 30, 390], [W / 2 + 110, 470], [W / 2 + 30, 550], [W / 2 + 30, 510], [W / 2 - 70, 510]]);
    const label = (txt, x, y, size, bg, fg) => {
      ctx.font = `bold ${size}px Consolas, "Courier New", monospace`;
      const w = ctx.measureText(txt).width + size * 0.6, h = size * 1.25;
      rect(ctx, bg, x - w / 2, y - h / 2, w, h);
      ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + size * 0.05);
      ctx.textAlign = 'left';
    };
    label('30 DAYS', W / 2, 150, 210, C.night, C.paper);
    label('DAY 1', W / 4, 930, 88, C.night, C.red);
    label('DAY 30', W * 0.75, 930, 88, C.night, C.light);
  }

  window.SCENE = {
    thumb,
    duration: (dur) => dur + 1.5,
    setup(words, dur) {
      const p = (s, n = 0) => phrase(words, s, n);
      const q = {
        snooze: p('hit snooze'), again1: p('then again'), again2: p('then again', 1), byTheTime: p('by the time') - 0.15, eleven: p("it's 11"),
        hour: p('an hour'), vape: p('the vape'), energy: p('energy drinks'), tomorrow: p("tomorrow i'll"), same: p('exactly the same'), oneSmall: p('one small thing'),
        day3: p('day 3'), otherSide: p('other side'), alarm3: p('when the alarm'), standUp: p('stand up'), upAt9: p("you're up at 9"), nine: p("you're up at 9") + 0.4, better: p('but better'),
        throwOut: p('throw out'), vape2: p('the vape', 1), pour: p('you pour'), energy2: p('energy drinks', 1), tired: p("you're tired"), cranky: p('cranky'), oneMore: p('one more'),
        day10: p('day 10'), midnight: p('before midnight'), wakeBefore: p('wake up before'), sevenAm: p('7 a m'), sunUp: p('the sun is'),
        day14: p('day 14'), twenty: p('20 minutes'), jog: p('you jog'), day21: p('day 21'), six: p("you're up at 6"), water: p('water first'), pushUp: p('push up'), squats: p('squats'),
        showingUp: p('showing up'), breakfast: p('real breakfast'), read: p('you read'), day30: p('day 30'), awake: p('already awake'), makeBed: p('make your bed'), headOut: p('head out'),
        quiet: p('still quiet'), daysAgo: p('30 days ago'), belongs: p('belongs to you'), didntChange: p("didn't change"), dayOne: p("here's your day one") + 0.3,
      };
      q0 = q;
      const end = dur + 1.5;
      const shots = SHOTS.map(([cue, spec, fade, shake, dyn], i) => ({ i, a: Math.max(0, p(cue) - 0.15), spec, fade, shake, dyn }));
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
      const sp = s.spec;
      camera(ctx, t, s.a, s.b, W / 2, H / 2, null);
      if (typeof sp === 'function') sp(ctx, t, q, s.a, s.b);
      else if (sp.bed) {
        frame(ctx, sp.z, sp.fx, sp.fy);
        const o = s.dyn ? s.dyn(sp.bed, t) : sp.bed;
        bedroom(ctx, t, o);
        if (sp.extra) sp.extra(ctx, t);
      } else if (sp.street) {
        const o = { ...sp.street, tagFn: sp.tagFn };
        if (sp.speedFn) {
          // integrate speed so the scroll never jumps when the pace changes
          o.scroll = (Math.min(t, q.jog) - s.a) * 90 + Math.max(0, t - q.jog) * 220;
          street(ctx, t, s.a, o);
        } else street(ctx, t, s.a, o);
      }
      let f = prog(t, q.end - 0.8, q.end, ease.linear);
      for (const x of q.shots) if (x.fade) f = Math.max(f, fadeAt(t, x.a));
      if (f > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = f; ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    },
  };
})();
