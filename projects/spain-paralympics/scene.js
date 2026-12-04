// The Paralympic Gold That Wasn't: ~1:49. Style: channel-style skill. Every time comes from words.json.
(() => {
  const { W, H, C, prog, lerp, ease, rand, phrase, frame, camera, tags, glow, fadeAt, clamp, person } = VS;
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, p) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(p))).join(',')})`; };
  const rect = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const rrect = (ctx, col, x, y, w, h, r) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
  const poly = (ctx, col, pts) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
  const circle = (ctx, col, x, y, r) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const line = (ctx, col, w, x1, y1, x2, y2) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.lineCap = 'butt'; };
  const T = (ctx, t, x, y, label, a, b, lift) => tags.addWorld(ctx, t, x, y, label, a, b, lift);
  const BALL = '#bc7044'; // red/brass midpoint, precomputed as hex so mix() can read it
  const KITS = [C.red, C.foam, C.paper, C.brass, C.stone, C.sea];
  const FLOOR = 700, CARLOS = 7;
  const FULL = (ctx, col, a = 1) => { ctx.globalAlpha = a; rect(ctx, col, -1400, -1400, W + 2800, H + 2800); ctx.globalAlpha = 1; };

  // ---------- props ----------
  function motes(ctx, t, n = 26) {
    for (let k = 0; k < n; k++) {
      const x = (rand(k) * W + t * (6 + rand(k + 1) * 10)) % W, y = rand(k + 2) * H + Math.sin(t * 0.5 + k) * 20;
      ctx.globalAlpha = 0.08 + 0.06 * Math.sin(t + k);
      circle(ctx, C.paper, x, y, 2 + rand(k + 3) * 3);
    }
    ctx.globalAlpha = 1;
  }
  const card = (ctx, t) => { FULL(ctx, C.dusk); motes(ctx, t); };

  function hoop(ctx, x, face = 1) {
    ctx.save(); ctx.translate(x, 0); ctx.scale(face, 1);
    rect(ctx, C.rock, -14, 520, 28, FLOOR + 60 - 520);
    rect(ctx, C.rock, 0, 520, 120, 16);
    rect(ctx, C.paper, 110, 470, 18, 120);
    rect(ctx, C.red, 128, 560, 70, 8);
    ctx.globalAlpha = 0.7;
    for (let k = 0; k < 4; k++) line(ctx, C.paper, 2, 134 + k * 18, 568, 140 + k * 14, 612);
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  // Hanging scoreboard. No digits: the final score is not in the script.
  function scoreboard(ctx, t, x, y, s = 1, win = 0, buzz = -99) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    line(ctx, C.rock, 4, -120, -150, -120, -60); line(ctx, C.rock, 4, 120, -150, 120, -60);
    rrect(ctx, C.rock, -220, -60, 440, 130, 10);
    rect(ctx, C.red, -190, -35, 160, 80);
    rect(ctx, C.foam, 30, -35, 160, 80);
    if (win > 0) { circle(ctx, C.light, -110, -82, 12); glow(ctx, -110, -82, 16, win * (0.6 + 0.4 * Math.sin(t * 5))); }
    const f = Math.max(0, 1 - Math.abs(t - buzz) * 3);
    if (f > 0) glow(ctx, 0, 5, 50, f);
    ctx.globalAlpha = 0.5; rect(ctx, C.light, -190 + ((t * 120) % 350), 52, 30, 6); ctx.globalAlpha = 1;
    ctx.restore();
  }
  // o: { banks 0..6 lit roof banks, crowd, crowdA, board, inside(ctx) drawn before the dimming }
  function arena(ctx, t, o = {}) {
    const banks = o.banks ?? 6, L = banks / 6;
    FULL(ctx, C.night);
    rect(ctx, C.dusk, -1400, 250, W + 2800, FLOOR - 250);
    if (o.crowd !== false) {
      for (let r = 0; r < 7; r++) for (let c = 0; c < 64; c++) {
        const k = r * 64 + c, x = -300 + c * 40 + (r % 2) * 20, y = 300 + r * 54;
        ctx.globalAlpha = (o.crowdA ?? 1) * (0.5 + 0.3 * Math.sin(t * (1.2 + rand(k) * 2) + k));
        const col = KITS[Math.floor(rand(k + 7) * KITS.length)];
        circle(ctx, col, x, y, 11); rect(ctx, col, x - 13, y + 10, 26, 26);
      }
      ctx.globalAlpha = 1;
    }
    rect(ctx, C.rock, -1400, FLOOR - 24, W + 2800, 24);
    rect(ctx, C.brass, -1400, FLOOR, W + 2800, 1400);
    ctx.globalAlpha = 0.55; ctx.strokeStyle = C.paper; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-1400, FLOOR + 40); ctx.lineTo(W + 1400, FLOOR + 40); ctx.moveTo(960, FLOOR + 40); ctx.lineTo(960, H + 400); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(960, 880, 200, 60, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    hoop(ctx, 150, 1); hoop(ctx, W - 150, -1);
    if (o.board !== false) scoreboard(ctx, t, 960, 240, 0.8);
    if (o.inside) o.inside(ctx);
    if (L < 1) FULL(ctx, C.night, (1 - L) * 0.78);
    for (let i = 0; i < 6; i++) {
      const x = 160 + i * 320, lit = clamp(banks - i);
      rect(ctx, C.rock, x - 80, 110, 160, 34);
      if (lit > 0) { ctx.globalAlpha = lit; rect(ctx, C.light, x - 70, 140, 140, 10); ctx.globalAlpha = 1; glow(ctx, x, 150, 50, lit * (0.85 + 0.15 * Math.sin(t * 3 + i))); }
    }
  }
  const gym = (ctx, t) => arena(ctx, t, { crowd: false, board: false });

  function player(ctx, t, x, y, h, kit, seed = 0, run = 0, face = 1) {
    const bob = run ? Math.abs(Math.sin(t * 8 + seed)) * 6 : Math.sin(t * 2 + seed) * 1.5;
    person(ctx, x, y - bob, h, kit, run ? 0.3 + 0.3 * Math.sin(t * 8 + seed) : 0.05, face);
  }
  function notebook(ctx, x, y, s = 1, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
    rect(ctx, C.paper, -14, -18, 28, 36); rect(ctx, C.brass, -14, -18, 5, 36);
    for (let k = 0; k < 4; k++) rect(ctx, C.rock, -5, -10 + k * 8, 14, 2);
    ctx.restore();
  }
  function ball(ctx, t, x, floorY, r = 14, ph = 0) {
    const y = floorY - r - Math.abs(Math.sin(t * 3.2 + ph)) * 110;
    circle(ctx, BALL, x, y, r); line(ctx, C.rock, 2, x - r, y, x + r, y);
  }
  function chairPlayer(ctx, t, x, y, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    circle(ctx, C.rock, x - 4, y - 44, 44); circle(ctx, C.dusk, x - 4, y - 44, 32); circle(ctx, C.rock, x - 4, y - 44, 7);
    rect(ctx, C.rock, x - 40, y - 120, 10, 70);
    person(ctx, x + 4, y - 56, 92, C.red, 0.4 + 0.2 * Math.sin(t * 3), 1);
    rect(ctx, C.rock, x - 34, y - 62, 64, 10);
    circle(ctx, C.rock, x + 44, y - 10, 10);
    ctx.restore();
  }
  const teamX = (i) => 960 + (i - 5.5) * 105;
  function podium(ctx) {
    rect(ctx, C.stone, 300, 880, 1320, 160);
    rect(ctx, C.brass, 300, 880, 1320, 14);
  }
  // twelve players; rise and medal are numbers or functions of the player index. only: draw one.
  function team(ctx, t, rise = 1, medal = 1, only = -1) {
    for (let i = 0; i < 12; i++) {
      if (only >= 0 && i !== only) continue;
      const r = typeof rise === 'function' ? rise(i) : rise;
      const x = teamX(i), y = lerp(1060, 880, r);
      player(ctx, t, x, y, 120, C.red, i);
      const m = typeof medal === 'function' ? medal(i) : medal;
      if (m > 0) {
        const my = y - 58 - (1 - m) * 160;
        ctx.globalAlpha = m;
        line(ctx, C.paper, 3, x - 9, my - 26, x, my); line(ctx, C.paper, 3, x + 9, my - 26, x, my);
        circle(ctx, C.light, x, my, 10);
        ctx.globalAlpha = 1;
        glow(ctx, x, my, 10, m * 0.6);
      }
    }
  }
  // eligibility form, 500x660 centered at (x, y). o: check, stamp, sign, empty (0..1)
  function form(ctx, t, x, y, o = {}) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 1.3) * 4);
    rect(ctx, C.paper, -250, -330, 500, 660);
    rect(ctx, C.red, -250, -330, 500, 60);
    for (let k = 0; k < 7; k++) rect(ctx, C.stone, -200, -220 + k * 44, k % 3 === 2 ? 260 : 400, 10);
    if (o.empty > 0) { ctx.globalAlpha = 0.35 * o.empty; circle(ctx, C.red, -168, 142, 60); ctx.globalAlpha = 1; }
    rect(ctx, C.stone, -200, 110, 64, 64); rect(ctx, C.paper, -192, 118, 48, 48);
    rect(ctx, C.stone, -110, 136, 200, 8);
    if (o.check > 0) { ctx.globalAlpha = o.check; line(ctx, C.rock, 8, -186, 142, -170, 160); line(ctx, C.rock, 8, -170, 160, -146, 124); ctx.globalAlpha = 1; }
    rect(ctx, C.stone, -40, 268, 240, 6);
    if (o.sign > 0) {
      ctx.strokeStyle = C.rock; ctx.lineWidth = 4; ctx.beginPath();
      const n = Math.floor(40 * o.sign);
      for (let k = 0; k <= n; k++) { const sx = -30 + k * 5.5, sy = 248 + Math.sin(k * 0.9) * 12 - Math.sin(k * 0.3) * 6; k ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }
      ctx.stroke();
    }
    if (o.stamp > 0) { ctx.globalAlpha = 0.6 * o.stamp; circle(ctx, C.red, -150, 250, 52 * (2 - o.stamp)); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  // event tile: paper when lit, night when dark. kind: ball | run | swim | pong | wheel
  function icon(ctx, t, kind, x, y, on = 1, s = 1) {
    const tile = mix(C.night, C.paper, on), g = mix(C.paper, C.rock, on);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, tile, -80, -80, 160, 160, 18);
    ctx.globalAlpha = 0.3 + 0.7 * on;
    if (kind === 'ball') { circle(ctx, g, 0, 0, 46); line(ctx, tile, 5, -46, 0, 46, 0); line(ctx, tile, 5, 0, -46, 0, 46); }
    else if (kind === 'run') person(ctx, 0, 56, 110, g, 0.6, 1, g);
    else if (kind === 'swim') { circle(ctx, g, -20, -22, 16); for (let k = 0; k < 3; k++) { ctx.strokeStyle = g; ctx.lineWidth = 7; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const px = -55 + i * 5.5, py = 6 + k * 22 + Math.sin(i * 0.7 + t * 2) * 5; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); } }
    else if (kind === 'pong') { circle(ctx, g, -10, -8, 38); ctx.save(); ctx.rotate(0.5); rect(ctx, g, -8, 22, 16, 44); ctx.restore(); circle(ctx, g, 42, -44, 10); }
    else if (kind === 'wheel') { circle(ctx, g, -6, 26, 38); circle(ctx, tile, -6, 26, 28); person(ctx, 4, 8, 78, g, 0.5, 1, g); rect(ctx, g, -30, 0, 50, 8); }
    ctx.restore();
  }
  const big = (ctx, txt, x, y, size, fg) => {
    ctx.font = `${size}px Impact, "Arial Black", sans-serif`; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.12; ctx.strokeStyle = C.night; ctx.strokeText(txt, x, y); ctx.fillStyle = fg; ctx.fillText(txt, x, y);
  };

  // ---------- shots ----------
  function s1(ctx, t, q, a, b) {
    arena(ctx, t);
    for (let i = 0; i < 5; i++) player(ctx, t, 560 + i * 120 + Math.sin(t * 0.9 + i) * 70, 900 + (i % 2) * 70, 120, C.foam, i + 20, 1, -1);
    for (let i = 0; i < 5; i++) player(ctx, t, 700 + i * 130 + Math.sin(t * 0.9 + i + 1) * 70, 940 + (i % 2) * 60, 120, C.red, i, 1, 1);
    ball(ctx, t, 1000 + Math.sin(t * 0.9) * 70, 990);
    T(ctx, t, 960, 190, 'SYDNEY 2000', q.sydney, b);
  }
  function s2(ctx, t, q, a, b) {
    arena(ctx, t);
    chairPlayer(ctx, t, 960, 990, 1 - prog(t, q.thisWas - 0.7, q.thisWas));
    const inn = prog(t, q.thisWas, q.thisWas + 1.2);
    if (inn > 0) for (let i = 0; i < 4; i++) {
      const side = i < 2 ? -1 : 1, x = 960 + side * lerp(700, 120 + (i % 2) * 160, inn);
      player(ctx, t, x, 960 + (i % 2) * 40, 125, C.red, i, inn < 1 ? 1 : 0, -side);
    }
    T(ctx, t, 960, 830, 'INTELLECTUAL DISABILITY', q.intellectual, b);
  }
  function s3(ctx, t, q, a, b) {
    card(ctx, t);
    frame(ctx, 1.45, 900, 700);
    rect(ctx, C.rock, 1180, 330, 10, 310); circle(ctx, C.light, 1185, 330, 18); glow(ctx, 1185, 330, 40, 0.8 + 0.2 * Math.sin(t * 2));
    player(ctx, t, 1060, 690, 130, C.sea, 3, 0, -1);
    rect(ctx, C.brass, 700, 640, 560, 40); rect(ctx, C.brass, 720, 680, 30, 220); rect(ctx, C.brass, 1210, 680, 30, 220);
    const reach = prog(t, a + 0.6, a + 1.8);
    person(ctx, 560, 900, 140, C.red, 0.15 + reach * 0.6, 1);
    rect(ctx, C.paper, lerp(600, 850, reach), lerp(780, 560, reach), 60, 80);
  }
  function s4(ctx, t, q, a, b) {
    card(ctx, t);
    const slide = prog(t, q.filed, q.filed + 1.0), fy = lerp(1160, 720, prog(t, q.filed - 0.5, q.filed + 0.4));
    rect(ctx, C.rock, 640, fy - 60, 640, 500);
    const y = lerp(540, 760, slide);
    form(ctx, t, 960, y, { check: prog(t, q.test, q.test + 0.4, ease.out), stamp: prog(t, q.doctors, q.doctors + 0.3, ease.out), sign: prog(t, q.signature, q.signature + 0.8, ease.linear) });
    rect(ctx, C.brass, 620, fy, 680, 480);
    T(ctx, t, 960, y - 330, 'ELIGIBILITY FORM', q.form, b);
  }
  function s5(ctx, t, q, a, b) {
    ctx.save(); frame(ctx, 2.4, 960, 300);
    arena(ctx, t, { board: false });
    scoreboard(ctx, t, 960, 260, 1, prog(t, q.final, q.final + 0.4));
    T(ctx, t, 850, 265, 'SPAIN', q.spain, b);
    T(ctx, t, 1070, 265, 'RUSSIA', q.russia, b);
    ctx.restore();
  }
  function s6(ctx, t, q, a, b) {
    arena(ctx, t);
    podium(ctx);
    team(ctx, t, (i) => prog(t, a + 0.3 + i * 0.12, a + 0.9 + i * 0.12), (i) => prog(t, q.medals + i * 0.08, q.medals + 0.7 + i * 0.08, ease.out));
    T(ctx, t, 960, 760, 'GOLD', q.medals + 0.2, b);
  }
  function spotlight(ctx, t, z, fy, d) {
    const cx = teamX(CARLOS);
    frame(ctx, z, cx, fy);
    arena(ctx, t); podium(ctx); team(ctx, t);
    FULL(ctx, C.night, 0.45 * d);
    glow(ctx, cx, 800, 70, d * 0.6);
    team(ctx, t, 1, 1, CARLOS);
    return cx;
  }
  function s7(ctx, t, q, a, b) {
    ctx.save(); spotlight(ctx, t, 1.9, 760, prog(t, a + 0.4, a + 1.4)); ctx.restore();
  }
  function s8(ctx, t, q, a, b) {
    ctx.save();
    const cx = spotlight(ctx, t, 2.8, 800, 1);
    notebook(ctx, cx + 22, 850, 1.1, prog(t, q.journalist, q.journalist + 0.4, ease.out));
    T(ctx, t, cx, 765, 'CARLOS RIBAGORDA', q.carlos, b);
    T(ctx, t, cx + 22, 840, 'CAPITAL MAGAZINE', q.capital, b, 120);
    ctx.restore();
  }
  function s9(ctx, t, q, a, b) {
    gym(ctx, t);
    for (let i = 0; i < 5; i++) player(ctx, t, 1150 + i * 110, 930 + (i % 2) * 30, 125, C.red, i + 3, 0, -1);
    const w = prog(t, a, a + 3.2), x = lerp(-120, 880, w);
    player(ctx, t, x, 960, 125, C.red, 9, w < 1 ? 1 : 0, 1);
    rect(ctx, C.rock, x - 52, 880, 44, 34); notebook(ctx, x - 32, 872, 0.8);
  }
  function s10(ctx, t, q, a, b) {
    gym(ctx, t);
    for (const r of [0, 1, 2]) for (let i = r; i < 6; i += 3) {
      const ph = t * 1.1 + i * 1.3;
      player(ctx, t, 960 + Math.sin(ph) * 520, 900 + r * 45, 125, C.red, i, 1, Math.cos(ph) > 0 ? 1 : -1);
    }
    ball(ctx, t, 990 + Math.sin(t * 1.1 + 2.6) * 520, 995);
  }
  function s11(ctx, t, q, a, b) {
    card(ctx, t);
    form(ctx, t, 820, 540, { empty: 0.6 + 0.4 * Math.sin(t * 4) });
    ctx.save(); ctx.translate(1380, 560); ctx.rotate(0.06);
    rect(ctx, C.paper, -150, -200, 300, 400); rect(ctx, C.brass, -150, -200, 14, 400);
    const n = prog(t, a + 0.3, b - 0.5, ease.linear) * 9;
    for (let k = 0; k < 9; k++) { const f = clamp(n - k); if (f > 0) rect(ctx, C.rock, -110, -150 + k * 36, 230 * f * (k % 3 === 2 ? 0.6 : 1), 6); }
    ctx.restore();
    T(ctx, t, 652, 682, 'TEST: NONE', q.tested, b);
  }
  function s12(ctx, t, q, a, b) {
    FULL(ctx, C.night);
    rect(ctx, C.rock, 420, 260, 16, 760); circle(ctx, C.light, 428, 250, 22); glow(ctx, 428, 250, 50, 0.85 + 0.15 * Math.sin(t * 6) * Math.sin(t * 1.7));
    rect(ctx, C.rock, -200, 1000, W + 400, 300);
    rect(ctx, C.sea, 640, 300, 760, 80);
    rect(ctx, C.rock, 660, 380, 720, 620);
    const RACK = [C.foam, C.brass, C.sea, C.stone, C.paper, C.dusk];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      rect(ctx, RACK[(r * 6 + c * 5) % RACK.length], 690 + c * 112, 410 + r * 170, 90, 130);
      rect(ctx, C.night, 700 + c * 112, 420 + r * 170, 70, 14);
    }
    const pull = prog(t, a + 0.4, a + 1.6), s = lerp(1, 2.4, pull);
    ctx.save(); ctx.translate(1020, lerp(760, 640, pull)); ctx.scale(s, s);
    rect(ctx, C.red, -45, -65, 90, 130); rect(ctx, C.paper, -35, -55, 70, 14); rect(ctx, C.paper, -35, 20, 50, 6); rect(ctx, C.paper, -35, 32, 40, 6);
    const ph = ((t * 0.9) % 1) * Math.PI;
    rect(ctx, C.stone, -45, -62, 90 * Math.cos(ph), 124);
    ctx.restore();
  }
  function s13(ctx, t, q, a, b) {
    card(ctx, t);
    const lit = prog(t, q.ten, q.ten + 0.6, ease.out);
    for (let i = 0; i < 12; i++) {
      const x = 960 + (i - 5.5) * 112, fake = i !== 3 && i !== 9;
      const l = fake ? clamp(lit * 1.4 - (Math.abs(i - 5.5) / 5.5) * 0.4) : 0;
      if (l > 0) glow(ctx, x, 520, 34, l);
      player(ctx, t, x, 620, 140, C.red, i);
    }
    const n = Math.round(lerp(0, 10, prog(t, q.ten, q.ten + 0.8, ease.linear)));
    T(ctx, t, 960, 470, `${n} OF 12`, q.ten, b, 110);
  }
  function s14(ctx, t, q, a, b) {
    FULL(ctx, C.night);
    frame(ctx, 1.5, 960, 600);
    rect(ctx, C.dusk, -200, 200, W + 400, 520);
    ctx.save(); ctx.translate(960, 0); ctx.rotate(Math.sin(t * 1.2) * 0.04);
    rect(ctx, C.rock, -3, 0, 6, 260); poly(ctx, C.rock, [[-60, 300], [-30, 250], [30, 250], [60, 300]]); glow(ctx, 0, 300, 50, 0.9);
    ctx.restore();
    const hold = prog(t, q.investigated - 0.3, q.investigated + 0.5);
    for (let i = 0; i < 3; i++) person(ctx, 700 + i * 260, 690, 130, C.sea, i === 1 ? hold * 0.8 : 0.05, 1);
    rect(ctx, C.brass, 420, 680, 1080, 40); rect(ctx, C.rock, 440, 720, 1040, 300);
    rect(ctx, C.paper, 560, 664, 90, 16); rect(ctx, C.paper, 1290, 664, 90, 16);
    if (hold > 0) {
      const dx = 1010, dy = 560 + (1 - hold) * 80;
      rect(ctx, C.paper, dx, dy, 80, 100);
      for (let k = 0; k < 4; k++) rect(ctx, C.stone, dx + 10, dy + 14 + k * 14, 56, 5);
      const st = prog(t, q.confirmed, q.confirmed + 0.3, ease.out);
      if (st > 0) { ctx.globalAlpha = 0.75 * st; circle(ctx, C.red, dx + 50, dy + 74, 18 * (2 - st)); ctx.globalAlpha = 1; }
      T(ctx, t, dx + 40, dy, 'INVESTIGATION', q.investigated, b);
    }
  }
  function s15(ctx, t, q, a, b) {
    card(ctx, t);
    rect(ctx, C.brass, 360, 760, 1200, 40); rect(ctx, C.rock, 380, 800, 1160, 300);
    const bx = 760, shut = prog(t, q.shut - 0.3, q.shut);
    rect(ctx, C.night, bx, 570, 400, 40);
    for (let i = 0; i < 5; i++) {
      const m = prog(t, a + 0.2 + i * 0.1, a + 1.0 + i * 0.1), x = lerp(1250 + i * 40, 820 + i * 70, m), y = lerp(560, 640, m);
      line(ctx, C.paper, 3, x - 9, y - 26, x, y); line(ctx, C.paper, 3, x + 9, y - 26, x, y);
      circle(ctx, C.light, x, y, 16); glow(ctx, x, y, 16, 0.6 * (1 - shut));
    }
    rect(ctx, mix(C.rock, C.brass, 0.25), bx, 610, 400, 150);
    rect(ctx, C.rock, bx, 570, 400, lerp(-180, 40, shut));
  }
  function s16(ctx, t, q, a, b) {
    card(ctx, t);
    const cols = [C.red, C.red, C.red, C.foam, C.foam, C.brass, C.brass, C.sea, C.sea, C.stone, C.stone, C.paper];
    for (let i = 0; i < 12; i++) player(ctx, t, 340 + i * 112, 700, 130, cols[i], i);
    ctx.globalAlpha = 0.6; rect(ctx, C.night, -1400, -1400, 1400 + lerp(620, 1760, prog(t, a + 0.3, b)), H + 2800); ctx.globalAlpha = 1;
    T(ctx, t, 452, 570, 'ONE TEAM', q.oneTeam, b);
  }
  function s17(ctx, t, q, a, b) {
    card(ctx, t);
    const heads = [C.red, C.foam, C.brass, C.sea, C.stone, C.red, C.sea, C.brass, C.foam, C.stone, C.red, C.foam, C.brass, C.sea, C.stone, C.foam, C.red, C.brass];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      const k = r * 6 + c, x = 450 + c * 205, y = 290 + r * 250 + Math.sin(t * 1.2 + k) * 3;
      rect(ctx, C.paper, x - 75, y - 100, 150, 200); rect(ctx, heads[k], x - 75, y - 100, 150, 26);
      for (let l = 0; l < 4; l++) rect(ctx, C.stone, x - 55, y - 55 + l * 22, 110, 6);
      const g = prog(t, q.trust + (c + r) * 0.12, q.trust + 0.4 + (c + r) * 0.12);
      ctx.globalAlpha = 0.8; circle(ctx, mix(C.red, C.stone, g), x + 35, y + 60, 26); ctx.globalAlpha = 1;
    }
    T(ctx, t, 960, 190, 'EVERY COUNTRY', q.country, b);
  }
  const ROWS = [['wheel', 'run', 'swim', 'pong', 'ball'], ['run', 'swim', 'pong', 'ball', 'run'], ['wheel', 'ball', 'swim', 'run', 'pong']];
  function s18(ctx, t, q, a, b) {
    card(ctx, t);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      const on = r === 1 ? 1 - prog(t, q.removed + c * 0.15, q.removed + 0.6 + c * 0.15) : 1;
      icon(ctx, t, ROWS[r][c], 560 + c * 200, 260 + r * 280, on);
    }
    T(ctx, t, 960, 455, 'EVENTS SUSPENDED', q.removed + 0.3, b);
  }
  function s19(ctx, t, q, a, b) {
    FULL(ctx, C.night);
    rect(ctx, C.rock, -200, 180, W + 400, 640);
    for (let k = 0; k < 8; k++) rect(ctx, C.dusk, -100 + k * 300, 220, 160, 90);
    rect(ctx, C.night, 660, 420, 600, 400);
    for (let k = 0; k <= 12; k++) rect(ctx, C.stone, 660 + k * 49, 420, 10, 400);
    rect(ctx, C.stone, 660, 420, 600, 12); rect(ctx, C.brass, 945, 600, 30, 40);
    rect(ctx, C.dusk, -200, 820, W + 400, 500);
    const kits = [C.foam, C.brass, C.sea, C.red, C.paper, C.stone, C.foam, C.brass, C.red];
    for (let i = 0; i < 9; i++) player(ctx, t, 420 + i * 135, 960 + (i % 2) * 30, 120 + (i % 3) * 8, kits[i], i, 0, i < 4 ? 1 : -1);
    ctx.globalAlpha = 0.35;
    for (let k = 0; k < 140; k++) { const x = rand(k) * (W + 200) - 100, y = ((rand(k + 50) * 1400 + t * 800) % 1400) - 200; rect(ctx, C.foam, x - y * 0.08, y, 3, 34); }
    ctx.globalAlpha = 1;
  }
  function s20(ctx, t, q, a, b) {
    FULL(ctx, C.night); motes(ctx, t);
    const p = prog(t, a + 0.3, b - 0.3), yr = Math.round(lerp(2000, 2012, p)), frac = (lerp(0, 12, p)) % 1;
    ctx.save(); ctx.translate(960, 560);
    rect(ctx, C.rock, -6, -360, 12, 44);
    rect(ctx, C.paper, -260, -320, 520, 640); rect(ctx, C.red, -260, -320, 520, 110);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) rect(ctx, C.stone, -230 + c * 68, -180 + r * 90, 52, 70);
    if (p > 0 && p < 1) { ctx.globalAlpha = 0.6 * (1 - frac); rect(ctx, C.paper, -260, -320 - frac * 30, 520, 640); ctx.globalAlpha = 1; }
    T(ctx, t, 0, -320, String(yr), a + 0.2, b);
    ctx.restore();
  }
  function s21(ctx, t, q, a, b) {
    card(ctx, t);
    const kinds = ['run', 'swim', 'pong', 'ball'];
    for (let c = 0; c < 4; c++) {
      const x = 960 + (c - 1.5) * 300, on = c < 3 ? prog(t, q.three + c * 0.3, q.three + 0.5 + c * 0.3, ease.out) : 0;
      if (on > 0) glow(ctx, x, 560, 60, on * 0.7);
      icon(ctx, t, kinds[c], x, 560, on, 1.4);
    }
    T(ctx, t, 960, 420, 'LONDON 2012', q.london, b);
    T(ctx, t, 1410, 450, 'BASKETBALL: NO', q.bballNot, b);
  }
  function s22(ctx, t, q, a, b) {
    const banks = lerp(6, 0, prog(t, a + 0.4, b - 0.9, ease.linear));
    arena(ctx, t, { banks, crowd: false, inside: (c) => { player(c, t, 420, 990, 110, C.red, 7, 0, 1); notebook(c, 440, 962, 0.9); } });
  }

  // YouTube thumbnail: the undercover player, notebook up, three words that are not in the title.
  function thumb(ctx, q) {
    const t = 2.0;
    arena(ctx, t, { banks: 3 });
    FULL(ctx, C.night, 0.35);
    glow(ctx, 1420, 560, 140, 0.5);
    person(ctx, 1420, 1240, 820, C.red, 1, -1);
    notebook(ctx, 1150, 560, 5);
    big(ctx, 'ONE WAS', 90, 430, 180, C.paper);
    big(ctx, 'UNDERCOVER', 90, 640, 180, C.light);
  }

  const SHOTS = [
    ['in october 2000', s1], ['not the wheelchair', s2], ['to play in', s3], ['a test a', s4],
    ['spain beat russia', s5], ['twelve players climbed', s6], ['one of those', s7], ['he was carlos', s8],
    ['he had joined', s9], ['he trained with', s10], ['he later wrote', s11], ['after the games', s12, true],
    ['of the twelve', s13], ['the international paralympic', s14], ['spain had to', s15], ['but the damage', s16],
    ['the committee could', s17], ['so it removed', s18], ['athletes who had', s19], ['it took twelve', s20, true],
    ['at london 2012', s21], ['and the man', s22],
  ];

  window.SCENE = {
    thumb,
    duration: (dur) => dur + 1.5,
    setup(words, dur) {
      const p = (s, n = 0) => phrase(words, s, n);
      const q = {
        sydney: p('sydney paralympics'), thisWas: p('this was basketball'), intellectual: p('intellectual disability'),
        test: p('a test a'), doctors: p("doctor's signature"), signature: p('signature and'), form: p('a form filed'), filed: p('filed with'),
        spain: p('spain beat'), russia: p('russia in the final'), final: p('the final'), medals: p('the gold medals'),
        journalist: p('a journalist'), carlos: p('carlos'), capital: p('called capital'), tested: p('ever tested'),
        ten: p('ten had no'), investigated: p('committee investigated'), confirmed: p('and confirmed'), back: p('medals back'),
        oneTeam: p('one team'), trust: p('trust the tests'), country: p('any country'), removed: p('removed every'),
        london: p('at london'), three: p('three sports'), bballNot: p('basketball was not'),
      };
      q.shut = q.back + 0.3;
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
      const shakeAt = s.i === 12 ? q.ten : s.i === 14 ? q.shut : null;
      camera(ctx, t, s.a, s.b, W / 2, H / 2, shakeAt);
      s.fn(ctx, t, q, s.a, s.b);
      let f = prog(t, q.end - 0.8, q.end, ease.linear);
      for (const x of q.shots) if (x.fade) f = Math.max(f, fadeAt(t, x.a));
      if (f > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = f; ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    },
  };
})();
