// The Great Emu War: ~2:33. Style: channel-style skill. Every time comes from words.json.
(() => {
  const { W, H, C, prog, lerp, ease, rand, phrase, frame, camera, tags, glow, fadeAt, clamp, person } = VS;
  const D = {
    skyTop: '#8fa6bb', skyLow: '#c9d3db', grey: '#9aa1a8', summer: '#9cc8e8', sun: '#ffe7a8',
    brick: '#8e4a3b', brickDark: '#6e392e', steel: '#5c6670', street: '#7d8087', pave: '#a3a29c',
    grass: '#5f8a5a', tree: '#3f6b45', water: '#4f6f8c',
  };
  const HZ = 620; // horizon
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, p) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(p))).join(',')})`; };
  const rect = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const rrect = (ctx, col, x, y, w, h, r) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
  const poly = (ctx, col, pts) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
  const circle = (ctx, col, x, y, r) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const line = (ctx, col, w, x1, y1, x2, y2) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.lineCap = 'butt'; };
  const T = (ctx, t, x, y, label, a, b, lift) => tags.addWorld(ctx, t, x, y, label, a, b, lift);
  const FEATHER = '#4a3a30', KHAKI = D.tree, EARTH = D.brick;

  // ---------- characters ----------
  // Emu, feet at (x, y), about 200*s tall. pose: stand | walk | run | peck. face -1 looks left.
  function emu(ctx, t, x, y, s = 1, face = 1, pose = 'walk', seed = 0) {
    const sp = { run: 15, walk: 6 }[pose] || 0, ph = t * sp + seed * 2.3;
    const bob = sp ? Math.abs(Math.sin(ph)) * (pose === 'run' ? 10 : 4) : Math.sin(t * 2 + seed) * 2;
    ctx.save(); ctx.translate(x, y); ctx.scale(face * s, s);
    const reach = pose === 'run' ? 0.75 : 0.4;
    for (const k of [1, -1]) {
      const a = sp ? k * Math.sin(ph) * reach : k * 0.08;
      const fx = Math.sin(a) * 100, fy = -Math.max(0, Math.sin(ph * k) * (pose === 'run' ? 18 : 6)) * (sp ? 1 : 0);
      line(ctx, D.steel, 8, k * 6, -100 - bob, fx + k * 6, fy);
      line(ctx, D.steel, 6, fx + k * 6, fy, fx + k * 6 + 20, fy);
    }
    const by = -125 - bob, lean = pose === 'run' ? 0.25 : 0;
    ctx.save(); ctx.translate(0, by); ctx.rotate(lean);
    poly(ctx, FEATHER, [[-70, -6], [-50, 28], [10, 40], [55, 18], [60, -18], [20, -40], [-40, -34]]);
    poly(ctx, mix(FEATHER, C.rock, 0.5), [[-70, -6], [-92, 22], [-58, 22]]);
    // neck and head
    const peck = pose === 'peck' ? 0.5 + 0.5 * Math.sin(t * 4 + seed) : 0;
    const hx2 = lerp(70, 100, peck) + (pose === 'run' ? 16 : 0), hy = lerp(-110, 70, peck) + (sp ? Math.sin(ph * 2) * 3 : 0);
    line(ctx, C.foam, 15, 40, -16, hx2, hy);
    circle(ctx, C.rock, hx2, hy, 15);
    poly(ctx, C.stone, [[hx2 + 10, hy - 4], [hx2 + 34, hy + 2], [hx2 + 10, hy + 7]]);
    rect(ctx, C.paper, hx2 + 1, hy - 7, 5, 5);
    ctx.restore();
    ctx.restore();
  }
  // Soldier or farmer: geometric person with a slouch hat. kneel scales the body down.
  function man(ctx, x, y, h, coat = KHAKI, armUp = 0, face = 1, kneel = false, hat = C.brass) {
    const u = h / 120;
    ctx.save(); ctx.translate(x, y); if (kneel) ctx.scale(1, 0.72);
    person(ctx, 0, 0, h, coat, armUp, face);
    ctx.restore();
    const hy = y - (kneel ? 0.72 : 1) * 118 * u;
    rect(ctx, hat, x - 32 * u, hy, 64 * u, 8 * u);
    rrect(ctx, hat, x - 19 * u, hy - 18 * u, 38 * u, 20 * u, 6 * u);
  }
  // Lewis gun pointing right from (x, y) (bipod feet). fire 0..1, jam 0..1 (smoke, no flashes)
  function lewis(ctx, t, x, y, s = 1, fire = 0, jam = 0, face = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s);
    line(ctx, C.rock, 5, 60, -40, 40, 0); line(ctx, C.rock, 5, 60, -40, 80, 0);
    poly(ctx, D.brickDark, [[-120, -44], [-60, -54], [-60, -36], [-120, -20]]);
    rect(ctx, C.rock, -60, -58, 170, 26); rect(ctx, C.rock, 110, -50, 70, 10);
    circle(ctx, C.rock, -10, -66, 30); circle(ctx, D.steel, -10, -66, 10);
    if (fire > 0 && jam < 0.5 && (t * 14) % 1 < 0.55) {
      poly(ctx, C.light, [[180, -45], [230, -70], [215, -45], [240, -20], [180, -38]]);
      glow(ctx, 200, -45, 30, fire);
    }
    if (fire > 0 && jam < 0.5) for (let k = 0; k < 4; k++) { const u = (t * 3 + k / 4) % 1; ctx.globalAlpha = fire * (1 - u); rect(ctx, C.light, 240 + u * 900, -46 + Math.sin(k * 7) * u * 40, 40, 4); }
    ctx.globalAlpha = 1;
    if (jam > 0) for (let k = 0; k < 6; k++) { const u = (t * 0.6 + k / 6) % 1; ctx.globalAlpha = jam * (1 - u) * 0.7; circle(ctx, C.stone, 150 + Math.sin(k + t) * 10, -60 - u * 160, 14 + u * 26); }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  function truck(ctx, t, x, y, s = 1, bounce = 0, face = 1) {
    const b = Math.abs(Math.sin(t * 9)) * 10 * bounce;
    ctx.save(); ctx.translate(x, y - b); ctx.scale(s * face, s);
    rect(ctx, D.brickDark, -260, -150, 300, 70);
    rrect(ctx, D.steel, 40, -230, 130, 150, [20, 20, 0, 0]); rect(ctx, C.foam, 70, -210, 70, 50);
    rrect(ctx, D.steel, 170, -150, 90, 70, [0, 26, 0, 0]);
    ctx.restore();
    for (const wx of [-170, 180]) {
      const X = x + wx * s * face, Y = y - 40 * s;
      circle(ctx, C.rock, X, Y, 42 * s); circle(ctx, D.steel, X, Y, 16 * s);
      ctx.save(); ctx.translate(X, Y); ctx.rotate(t * 8 * face); rect(ctx, C.rock, -4 * s, -36 * s, 8 * s, 72 * s); ctx.restore();
    }
  }

  // ---------- the outback ----------
  // o: { sky: day|hot|sunset, wheat 0..1 (how much stands), farm, fence {x0, x1, y, broken}, dam, mound, dust }
  function land(ctx, t, o = {}) {
    const [top, low] = { day: [D.summer, D.sun], hot: [D.summer, D.sun], sunset: [C.red, C.light], dusk: [C.night, C.dusk] }[o.sky || 'day'];
    const g = ctx.createLinearGradient(0, -400, 0, HZ);
    g.addColorStop(0, top); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(-1600, -900, W + 3200, HZ + 900);
    if (o.sky === 'sunset') { circle(ctx, D.sun, 1400, HZ - 40, 90); glow(ctx, 1400, HZ - 40, 100, 0.4); }
    else if (o.sky !== 'dusk') { circle(ctx, D.sun, 1600, 120, 60); glow(ctx, 1600, 120, 80, o.sky === 'hot' ? 1 : 0.6); }
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 4; i++) { const x = ((rand(i) * 3000 + t * (8 + rand(i + 1) * 8)) % 3600) - 900, y = 60 + rand(i + 2) * 160; for (const [dx, dy, r] of [[-50, 0, 36], [0, -18, 46], [50, 0, 34]]) circle(ctx, C.paper, x + dx, y + dy, r); }
    ctx.globalAlpha = 1;
    // far ridge and plain
    poly(ctx, mix(C.dusk, EARTH, 0.55), [[-1600, HZ], [-200, HZ - 50], [500, HZ - 30], [1200, HZ - 70], [2000, HZ - 40], [3500, HZ], [3500, HZ + 10], [-1600, HZ + 10]]);
    rect(ctx, mix(EARTH, C.brass, 0.25), -1600, HZ, W + 3200, 900);
    // gum trees on the horizon
    for (let i = 0; i < 8; i++) { const x = -600 + i * 470 + rand(i + 20) * 120; rect(ctx, C.stone, x - 5, HZ - 70, 10, 74); for (const [dx, dy, r] of [[0, -90, 36], [-26, -74, 26], [28, -76, 28]]) circle(ctx, D.tree, x + dx + Math.sin(t + i) * 2, HZ + dy, r); }
    if (o.farm) {
      const fx = o.farm.x ?? 1400;
      rect(ctx, D.pave, fx, HZ - 90, 220, 100); poly(ctx, D.steel, [[fx - 16, HZ - 88], [fx + 110, HZ - 150], [fx + 236, HZ - 88]]);
      rect(ctx, C.night, fx + 90, HZ - 50, 40, 60); rect(ctx, C.night, fx + 26, HZ - 66, 36, 30);
      rect(ctx, D.steel, fx + 250, HZ - 80, 50, 90); circle(ctx, D.steel, fx + 275, HZ - 84, 25);
    }
    if (o.dam) { ctx.fillStyle = D.water; ctx.beginPath(); ctx.ellipse(o.dam.x, o.dam.y, o.dam.r, o.dam.r * 0.22, 0, 0, 7); ctx.fill(); ctx.fillStyle = C.foam; for (let k = 0; k < 6; k++) { const u = (t * 0.2 + k / 6) % 1; ctx.globalAlpha = 0.6 * Math.sin(u * Math.PI); ctx.fillRect(o.dam.x - o.dam.r * 0.7 + rand(k) * o.dam.r * 1.4, o.dam.y - 8 + rand(k + 3) * 16, 60, 5); } ctx.globalAlpha = 1; }
    // wheat field: rows of swaying stalks; o.wheat is the fraction still standing
    if (o.wheat !== undefined) {
      const rows = 9;
      for (let r = 0; r < rows; r++) {
        const y = HZ + 40 + r * r * 6 + r * 20, sc = 0.5 + r * 0.12;
        for (let c = 0; c < 46; c++) {
          const x = -400 + c * 60 + (r % 2) * 30 + rand(r * 50 + c) * 20;
          const up = rand(r * 97 + c * 13) < o.wheat;
          const sway = Math.sin(t * 1.6 + c * 0.4 + r) * 6;
          if (up) { line(ctx, C.brass, 4 * sc, x, y, x + sway * sc, y - 60 * sc); ctx.fillStyle = mix(C.brass, C.light, 0.3); ctx.beginPath(); ctx.ellipse(x + sway * sc, y - 70 * sc, 7 * sc, 16 * sc, 0, 0, 7); ctx.fill(); }
          else line(ctx, mix(C.brass, EARTH, 0.4), 4 * sc, x - 20 * sc, y, x + 24 * sc, y - 6 * sc);
        }
      }
    }
    if (o.fence) {
      const f = o.fence;
      for (let x = f.x0; x <= f.x1; x += 140) {
        const gone = f.broken && x > f.broken[0] && x < f.broken[1];
        if (!gone) rect(ctx, D.brickDark, x - 6, f.y - 90, 12, 96);
      }
      ctx.strokeStyle = C.stone; ctx.lineWidth = 3;
      for (const dy of [-80, -50, -20]) {
        ctx.beginPath();
        if (f.broken) { ctx.moveTo(f.x0, f.y + dy); ctx.lineTo(f.broken[0], f.y + dy + 6); ctx.moveTo(f.broken[1], f.y + dy + 6); ctx.lineTo(f.x1, f.y + dy); }
        else { ctx.moveTo(f.x0, f.y + dy); ctx.lineTo(f.x1, f.y + dy); }
        ctx.stroke();
      }
    }
    if (o.mound) { ctx.fillStyle = mix(EARTH, C.brass, 0.1); ctx.beginPath(); ctx.ellipse(o.mound.x, o.mound.y, o.mound.w, 70, 0, Math.PI, 0); ctx.fill(); }
    // dust drifting low over the ground
    ctx.fillStyle = C.stone;
    for (let k = 0; k < 18; k++) { const u = (t * 0.08 + rand(k)) % 1; ctx.globalAlpha = 0.25 * Math.sin(u * Math.PI); ctx.fillRect(-200 + u * 2400, HZ + 60 + rand(k + 9) * 380, 18, 4); }
    ctx.globalAlpha = 1;
  }
  // a herd of emus. n birds over [x0, x1] x [y0, y1]; dx moves them; tIn/dt staggers appearance
  function herd(ctx, t, n, o = {}) {
    const list = [];
    for (let i = 0; i < n; i++) {
      const d = rand(i * 7 + 3), y = lerp(o.y0 ?? HZ + 20, o.y1 ?? HZ + 200, d);
      const x = lerp(o.x0 ?? 0, o.x1 ?? W, rand(i * 7 + 1)) + (o.vx || 0) * (t - (o.t0 || 0)) * (0.8 + rand(i) * 0.4) + (o.scatter ? o.scatter(i) : 0);
      const s = o.tIn !== undefined ? prog(t, o.tIn + i * o.dt, o.tIn + i * o.dt + 0.3, ease.out) : 1;
      if (s > 0) list.push({ i, x, y, sc: lerp(o.sMin ?? 0.35, o.sMax ?? 0.7, (y - (o.y0 ?? HZ + 20)) / Math.max(1, (o.y1 ?? HZ + 200) - (o.y0 ?? HZ + 20))), s });
    }
    list.sort((a, b) => a.y - b.y);
    for (const p of list) { ctx.globalAlpha = p.s; emu(ctx, t, p.x, p.y, p.sc, o.face ?? -1, typeof o.pose === 'function' ? o.pose(p.i) : o.pose || 'walk', p.i); }
    ctx.globalAlpha = 1;
  }

  // ---------- inserts ----------
  function card(ctx, t) {
    rect(ctx, C.dusk, -800, -800, W + 1600, H + 1600);
    ctx.fillStyle = C.foam;
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.12; ctx.fillRect((rand(i) * W + t * (6 + rand(i + 3) * 10)) % W, rand(i + 9) * H + Math.sin(t * 0.5 + i) * 20, 4, 4); }
    ctx.globalAlpha = 1;
  }
  function chart(ctx, t, a, q) {
    card(ctx, t);
    rrect(ctx, C.paper, 460, 200, 1000, 680, 16);
    rect(ctx, C.rock, 560, 280, 8, 520); rect(ctx, C.rock, 560, 792, 820, 8);
    for (let i = 1; i < 5; i++) rect(ctx, C.stone, 568, 280 + i * 110, 812, 3);
    const pts = [[600, 360], [700, 340], [800, 380], [900, 350], [1000, 420], [1100, 610], [1200, 700], [1320, 740]];
    const p = prog(t, a + 0.2, q.crashed + 0.8, ease.inOut), n = p * (pts.length - 1);
    ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= Math.floor(n); i++) (i ? ctx.lineTo(...pts[i]) : ctx.moveTo(...pts[i]));
    const k = Math.min(pts.length - 2, Math.floor(n)), f = n - k;
    ctx.lineTo(lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f)); ctx.stroke();
    return [lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f)];
  }
  function office(ctx, t, q) {
    rect(ctx, mix(C.dusk, C.stone, 0.35), -400, -400, W + 800, 1200);
    rect(ctx, D.brickDark, -400, 820, W + 800, 600);
    rrect(ctx, D.summer, 1320, 200, 300, 380, 6); rect(ctx, C.stone, 1462, 200, 16, 380); rect(ctx, C.stone, 1320, 380, 300, 14);
    rect(ctx, C.red, 300, 180, 160, 240); rect(ctx, C.paper, 330, 210, 100, 60); // a flag-like banner on the wall
    man(ctx, 860, 760, 260, C.night, 0, 1, false, C.night);
    rect(ctx, D.brickDark, 500, 640, 900, 40); rect(ctx, mix(D.brickDark, C.rock, 0.3), 540, 680, 820, 140);
    rect(ctx, C.paper, 900, 620, 180, 24);
    const st = prog(t, q.yes - 0.3, q.yes + 0.05, ease.inOut), up = 1 - Math.abs(st * 2 - 1);
    if (t > q.yes) { ctx.globalAlpha = 0.85; rect(ctx, C.red, 940, 622, 100, 20); ctx.globalAlpha = 1; }
    rrect(ctx, D.brickDark, 960, 470 + st * 130 - up * 40, 60, 40, 8); rect(ctx, C.rock, 980, 420 + st * 130 - up * 40, 20, 54);
    // farmers waiting in front of the desk
    for (let i = 0; i < 3; i++) man(ctx, 1080 + i * 130, 960, 210, [C.sea, C.brass, D.grass][i], i === 1 ? 0.2 : 0, -1, false, D.brickDark);
  }
  function tally(ctx, t, q, a) {
    card(ctx, t);
    rrect(ctx, C.paper, 300, 220, 1320, 660, 16); rect(ctx, C.stone, 954, 260, 12, 580);
    // bullets on the left, emus on the right, filling in together (ten to one)
    const p = prog(t, a + 0.3, q.everyEmu, ease.inOut);
    for (let i = 0; i < 100; i++) { const s = clamp(p * 100 - i); if (s <= 0) continue; ctx.globalAlpha = s; const x = 360 + (i % 20) * 28, y = 300 + Math.floor(i / 20) * 100; rrect(ctx, C.brass, x, y, 14, 60, 6); rect(ctx, D.brickDark, x, y, 14, 16); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 10; i++) { const s = clamp(p * 10 - i); if (s <= 0) continue; ctx.globalAlpha = s; emu(ctx, t, 1050 + (i % 5) * 110, 520 + Math.floor(i / 5) * 280, 0.55, 1, 'stand', i); }
    ctx.globalAlpha = 1;
    tags.add(t, 640, 300, `${Math.round(lerp(0, 9860, p)).toLocaleString('en-US')} rounds`, a + 0.3, 1e9, 30);
    tags.add(t, 1290, 300, `${Math.round(lerp(0, 986, p))} emus`, a + 0.3, 1e9, 30);
    tags.add(t, 960, 900, '10 bullets per emu', q.everyEmu, 1e9, 20);
  }
  function letter(ctx, t, q) {
    card(ctx, t);
    ctx.save(); ctx.translate(960, 560); ctx.rotate(-0.04);
    rrect(ctx, C.paper, -380, -330, 760, 660, 10);
    ctx.fillStyle = C.rock; for (let i = 0; i < 9; i++) ctx.fillRect(-310, -250 + i * 56, 480 + rand(i) * 140, 12);
    const s = prog(t, q.no - 0.25, q.no, ease.out);
    if (s > 0) { ctx.save(); ctx.translate(120, 160); ctx.rotate(-0.25); ctx.scale(2 - s, 2 - s); ctx.globalAlpha = s; ctx.strokeStyle = C.red; ctx.lineWidth = 16; ctx.strokeRect(-170, -60, 340, 120); line(ctx, C.red, 16, -120, -20, 120, 20); line(ctx, C.red, 16, 120, -20, -120, 20); ctx.restore(); }
    ctx.restore();
  }
  function tank(ctx, t, q) {
    card(ctx, t);
    rect(ctx, mix(EARTH, C.dusk, 0.5), -400, 820, W + 800, 400);
    emu(ctx, t, 620, 840, 2.1, 1, 'stand', 1);
    // bullets glancing off
    for (let k = 0; k < 5; k++) { const u = (t * 1.3 + k / 5) % 1; ctx.globalAlpha = 1 - u; rect(ctx, C.light, lerp(1300, 820, Math.min(1, u * 2)) + (u > 0.5 ? (u - 0.5) * 300 : 0), 480 + k * 40 - (u > 0.5 ? (u - 0.5) * 500 : 0), 30, 5); }
    ctx.globalAlpha = 1;
    const s = prog(t, q.tanks - 0.3, q.tanks + 0.4, ease.out);
    ctx.save(); ctx.globalAlpha = s; ctx.translate(1420, 820);
    rrect(ctx, D.tree, -240, -60, 480, 60, 30); for (let k = 0; k < 6; k++) circle(ctx, C.rock, -200 + k * 80, -30, 24);
    rrect(ctx, D.tree, -200, -150, 380, 90, 14); rrect(ctx, D.tree, -100, -220, 200, 80, 20); rect(ctx, C.rock, 80, -196, 220, 22);
    ctx.restore();
  }
  function money(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.ellipse(0, -50, 60, 55, 0, 0, 7); ctx.fill();
    poly(ctx, C.brass, [[-20, -100], [20, -100], [36, -130], [-36, -130]]); rect(ctx, D.brickDark, -24, -104, 48, 8);
    for (let k = 0; k < 3; k++) circle(ctx, C.light, 70 + k * 30, -6 - k * 4, 18);
    ctx.restore();
  }

  // ---------- shot list ----------
  let q0 = null;
  const soldiersGun = (c, t, x, y, s, fire, jam) => { man(c, x - 60 * s, y, 150 * s, KHAKI, 0.4, 1, true); lewis(c, t, x + 40 * s, y, s, fire, jam); man(c, x - 170 * s, y, 150 * s, KHAKI, 0.2, 1, true); };
  const SHOTS = [
    ['in 1932', (c, t, q) => {
      frame(c, 1.15, 760, 640); land(c, t, { sky: 'hot', wheat: 1 });
      soldiersGun(c, t, 600, 860, 1.1, 0, 0);
      T(c, t, 760, 380, 'Australia, 1932', 0.3, 1e9);
    }],
    ['to fight a war', (c, t, q) => {
      frame(c, 1, 960, 600); land(c, t, { sky: 'hot', wheat: 1 });
      soldiersGun(c, t, 360, 900, 0.9, 0, 0);
      herd(c, t, 14, { x0: 1200, x1: 1800, y0: 720, y1: 960, sMin: 0.6, sMax: 0.95, pose: 'stand' });
      T(c, t, 1500, 680, 'The birds won', q.birdsWon, 1e9);
    }],
    ['after the first world', (c, t, q, a, b) => {
      // veterans arriving on the land, kit bags on their shoulders
      frame(c, 1, 960, 560); land(c, t, { sky: 'day', farm: { x: 1300 } });
      for (let i = 0; i < 4; i++) { const x = lerp(-100, 900, prog(t, a, b, ease.linear)) - i * 150; man(c, x, 900 - Math.abs(Math.sin(t * 6 + i)) * 4, 170, KHAKI, 0.15, 1); rrect(c, C.stone, x - 50, 760, 40, 60, 14); }
      T(c, t, 1410, 520, 'Land for soldiers', q.thousands, 1e9);
    }, true],
    ['land to farm', (c, t, q, a, b) => {
      frame(c, 1.1, 960, 640); land(c, t, { sky: 'day', farm: { x: 1250 }, wheat: prog(t, q.wheat - 0.4, q.wheat + 1.0) });
      // a farmer behind a plough horse
      const x = lerp(300, 900, prog(t, a, b, ease.linear));
      rect(c, D.brickDark, x + 80, 780, 140, 60); rect(c, D.brickDark, x + 200, 740, 30, 70); rect(c, D.brickDark, x + 196, 728, 54, 26);
      for (const lx of [x + 90, x + 200]) rect(c, D.brickDark, lx + Math.sin(t * 6 + lx) * 5, 838, 12, 60);
      line(c, C.rock, 5, x + 20, 840, x + 90, 800);
      man(c, x, 900, 170, C.sea, 0.25, 1);
      T(c, t, 1360, 520, 'Western Australia', q.western, q.wheat - 0.1); T(c, t, 960, 760, 'Wheat', q.wheat, 1e9, 140);
    }],
    ['then the great depression', (c, t, q, a) => { const [x, y] = chart(c, t, a, q); tags.add(t, x, y, 'Wheat price', q.crashed - 0.3, 1e9, 60); }],
    ['the money the government', (c, t, q) => {
      frame(c, 1.5, 860, 720); land(c, t, { sky: 'hot', wheat: 0.8, fence: { x0: 200, x1: 1700, y: 850 } });
      // a farmer sitting on the fence, head down
      c.save(); c.translate(820, 820); c.scale(1, 0.85); c.rotate(0.12); person(c, 0, 0, 170, C.sea, 0, 1); c.restore();
      rect(c, D.brickDark, 790, 668, 64, 8); rrect(c, D.brickDark, 803, 650, 38, 20, 6);
      T(c, t, 820, 640, 'No money came', q.never, 1e9, 50);
    }],
    ['and then in the spring', (c, t, q, a) => {
      frame(c, 1, 960, 560); land(c, t, { sky: 'day', wheat: 1 });
      herd(c, t, 90, { x0: 200, x1: 2000, y0: HZ - 4, y1: HZ + 70, sMin: 0.14, sMax: 0.28, vx: -40, t0: a, tIn: a + 0.2, dt: 0.04 });
      const n = Math.round(lerp(0, 20000, prog(t, q.spring, q.emus + 0.4, ease.inOut)) / 100) * 100;
      tags.add(t, 960, 420, `${n.toLocaleString('en-US')} emus`, q.spring, 1e9);
    }],
    ['emus are big', (c, t, q) => {
      frame(c, 1.5, 960, 720); land(c, t, { sky: 'day', wheat: 0.9 });
      emu(c, t, 1060, 930, 1.25, -1, 'stand', 3); man(c, 800, 930, 165, C.sea, 0, 1, false, D.brickDark);
      rect(c, C.paper, 1220, 680, 6, 250); rect(c, C.paper, 1200, 680, 46, 6); rect(c, C.paper, 1200, 924, 46, 6);
      T(c, t, 1223, 690, '2 meters tall', q.meters, 1e9, 40);
    }],
    ['and they can run', (c, t, q, a) => {
      // the camera tracks a running emu: the ground scrolls past
      frame(c, 1.3, 960, 700); const sc = (t - a) * 700;
      c.save(); c.translate(-(sc % 470), 0); land(c, t, { sky: 'day' }); c.restore();
      c.fillStyle = C.stone; for (let k = 0; k < 8; k++) { c.globalAlpha = 0.6; c.fillRect(((k * 280 - sc * 1.4) % 2400 + 2400) % 2400 - 240, 930 + rand(k) * 40, 70, 6); } c.globalAlpha = 1;
      emu(c, t, 1000, 920, 1.1, 1, 'run', 2); emu(c, t, 720, 870, 0.8, 1, 'run', 5);
      T(c, t, 1100, 700, '50 km/h', q.km, 1e9, 30);
    }],
    ['they ate the wheat', (c, t, q, a, b) => {
      frame(c, 1.25, 960, 720); land(c, t, { sky: 'day', wheat: lerp(0.95, 0.35, prog(t, a, b, ease.linear)) });
      herd(c, t, 9, { x0: 300, x1: 1600, y0: 760, y1: 980, sMin: 0.7, sMax: 1.0, pose: (i) => (i % 3 ? 'peck' : 'walk'), vx: -14, t0: a });
      T(c, t, 960, 700, 'Wheat: eaten', q.ate, 1e9, 60);
    }],
    ['and they knocked holes', (c, t, q, a) => {
      const hit = q.holes;
      frame(c, 1.3, 960, 700); land(c, t, { sky: 'day', wheat: 0.5, fence: { x0: -200, x1: 2200, y: 860, broken: t > hit ? [800, 1120] : null } });
      emu(c, t, lerp(1500, 860, prog(t, a, hit + 0.4, ease.linear)), 900, 1.0, -1, 'run', 4);
      // rabbits hop through the gap
      for (let k = 0; k < 4; k++) { const u = prog(t, q.rabbits - 0.6 + k * 0.35, q.rabbits + 1.6 + k * 0.35, ease.linear); if (u <= 0 || u >= 1) continue; const x = lerp(1250, 500, u), y = 900 - Math.abs(Math.sin(u * 18)) * 30; c.fillStyle = C.stone; c.beginPath(); c.ellipse(x, y - 18, 24, 16, 0, 0, 7); c.fill(); circle(c, C.stone, x - 22, y - 32, 11); rect(c, C.stone, x - 26, y - 58, 6, 22); rect(c, C.stone, x - 18, y - 58, 6, 22); }
      T(c, t, 960, 790, 'Broken fences', q.holes, q.rabbits - 0.1, 60); T(c, t, 960, 790, 'Rabbits get in', q.rabbits, 1e9, 60);
    }],
    ['so the farmers went', (c, t, q) => { office(c, t, q); T(c, t, 860, 560, 'Minister of Defence', q.minister, q.yes - 0.1, 30); T(c, t, 990, 600, 'Machine guns: yes', q.yes, 1e9, 60); }, true],
    ['in november', (c, t, q, a) => {
      frame(c, 1.05, 960, 600); land(c, t, { sky: 'hot', wheat: 0.4 });
      truck(c, t, lerp(-300, 980, prog(t, a, a + 2.6, ease.out)), 900, 1.1, 1 - prog(t, a + 2.2, a + 2.6));
      if (t > a + 2.6) man(c, 1250, 900, 175, KHAKI, prog(t, a + 2.6, a + 3.1) * 0.9, -1);
      T(c, t, 1250, 700, 'Major Meredith', q.meredith, 1e9, 40);
    }, true],
    ['arrived with two', (c, t, q) => {
      frame(c, 1.3, 1000, 680); land(c, t, { sky: 'hot', wheat: 0.4 });
      truck(c, t, 780, 900, 1.1, 0);
      man(c, 1250, 900, 175, KHAKI, 0.2, -1); man(c, 1060, 905, 170, KHAKI, 0.1, 1); man(c, 1420, 910, 170, KHAKI, 0, -1);
      T(c, t, 1240, 690, '2 soldiers', q.twoSoldiers, 1e9, 40);
    }],
    ['two lewis machine', (c, t, q) => {
      frame(c, 1.7, 960, 780); land(c, t, { sky: 'hot', wheat: 0.4 });
      lewis(c, t, 760, 900, 1.3, 0, 0); lewis(c, t, 1160, 900, 1.3, 0, 0);
      for (let i = 0; i < 4; i++) { rect(c, D.tree, 650 + i * 160, 930, 120, 70); rect(c, C.brass, 680 + i * 160, 950, 60, 10); }
      T(c, t, 960, 800, '2 Lewis guns', q.lewis, q.rounds - 0.1, 40); T(c, t, 960, 900, '10,000 rounds', q.rounds, 1e9, 30);
    }],
    ['on the first day', (c, t, q) => {
      frame(c, 1, 960, 580); land(c, t, { sky: 'hot', wheat: 0.3 });
      herd(c, t, 50, { x0: 1000, x1: 1700, y0: HZ + 10, y1: HZ + 70, sMin: 0.18, sMax: 0.28, pose: 'peck' });
      soldiersGun(c, t, 380, 930, 1.1, 0, 0);
      T(c, t, 1350, 600, '50 emus', q.fifty, 1e9, 60);
    }],
    ['they opened fire', (c, t, q) => {
      frame(c, 1.15, 960, 620); land(c, t, { sky: 'hot', wheat: 0.3 });
      const sp = prog(t, q.split, q.split + 2.5, ease.out);
      herd(c, t, 50, { x0: 1000, x1: 1700, y0: HZ + 10, y1: HZ + 90, sMin: 0.18, sMax: 0.3, pose: (i) => (t > q.split ? 'run' : 'peck'), scatter: (i) => (rand(i + 50) - 0.5) * 1400 * sp, face: undefined });
      soldiersGun(c, t, 380, 930, 1.1, t > q.fire ? 1 : 0, 0);
      T(c, t, 1350, 560, 'Every direction', q.direction, 1e9, 60);
    }],
    ['two days later', (c, t, q) => {
      frame(c, 1, 960, 600); land(c, t, { sky: 'day', dam: { x: 1250, y: 720, r: 380 } });
      soldiersGun(c, t, 430, 920, 1.1, 0, 0);
      c.fillStyle = mix(EARTH, C.brass, 0.1); c.beginPath(); c.ellipse(430, 960, 360, 60, 0, Math.PI, 0); c.fill();
      T(c, t, 430, 880, 'Ambush', q.ambush, 1e9, 60); T(c, t, 1250, 700, 'A dam', q.dam, 1e9, 40);
    }, true],
    ['a thousand emus', (c, t, q, a) => {
      frame(c, 1, 960, 600); land(c, t, { sky: 'day', dam: { x: 1250, y: 720, r: 380 } });
      herd(c, t, 120, { x0: 1300, x1: 2300, y0: HZ + 10, y1: HZ + 160, sMin: 0.16, sMax: 0.4, vx: -90, t0: a, face: -1 });
      c.fillStyle = mix(EARTH, C.brass, 0.1); c.beginPath(); c.ellipse(430, 960, 360, 60, 0, Math.PI, 0); c.fill();
      T(c, t, 1300, 640, '1,000 emus', q.thousand, 1e9, 60);
    }],
    ['the soldiers waited', (c, t, q, a, b) => {
      frame(c, 1.6, 620, 780); land(c, t, { sky: 'day', dam: { x: 1250, y: 720, r: 380 } });
      herd(c, t, 30, { x0: 900, x1: 1500, y0: HZ + 80, y1: HZ + 240, sMin: 0.4, sMax: 0.7, vx: -40, t0: a, face: -1 });
      soldiersGun(c, t, 520, 930, 1.1, 0, 0);
      c.fillStyle = mix(EARTH, C.brass, 0.1); c.beginPath(); c.ellipse(430, 960, 360, 50, 0, Math.PI, 0); c.fill();
      T(c, t, 700, 820, 'Wait...', q.close, 1e9, 60);
    }],
    ['opened fire and after', (c, t, q) => {
      frame(c, 1.4, 860, 760); land(c, t, { sky: 'day', dam: { x: 1250, y: 720, r: 380 } });
      const run = t > q.fire2 + 0.2;
      herd(c, t, 26, { x0: 900, x1: 1500, y0: HZ + 80, y1: HZ + 240, sMin: 0.4, sMax: 0.7, pose: run ? 'run' : 'walk', face: run ? 1 : -1, vx: run ? 300 : 0, t0: q.fire2 + 0.2 });
      const jam = prog(t, q.jammed, q.jammed + 0.4);
      soldiersGun(c, t, 520, 930, 1.1, t > q.fire2 ? 1 : 0, jam);
      T(c, t, 640, 840, 'Jammed', q.jammed, 1e9, 60);
    }],
    ['so meredith mounted', (c, t, q) => {
      frame(c, 1.4, 960, 720); land(c, t, { sky: 'hot', wheat: 0.3 });
      truck(c, t, 960, 920, 1.2, 0);
      man(c, 820, 760, 150, KHAKI, 0.3, 1); lewis(c, t, 900, 760, 0.9, 0, 0);
      T(c, t, 900, 640, 'Gun truck', q.mounted, 1e9, 40);
    }],
    ['but the ground was', (c, t, q, a) => {
      // side-on chase: everything scrolls left, the emus pull away from the bouncing truck
      frame(c, 1, 960, 600); const sc = (t - a) * 600;
      c.save(); c.translate(-(sc % 470), 0); land(c, t, { sky: 'hot' }); c.restore();
      const lead = prog(t, a, q.faster + 1.2, ease.inOut);
      herd(c, t, 7, { x0: 1150 + lead * 500, x1: 1500 + lead * 500, y0: 900, y1: 980, sMin: 0.7, sMax: 0.85, pose: 'run', face: 1 });
      const wob = Math.sin(t * 9) * 0.12;
      truck(c, t, 520, 960, 1.0, 1);
      c.save(); c.translate(400, 810 - Math.abs(Math.sin(t * 9)) * 10); c.rotate(wob); man(c, 0, 0, 140, KHAKI, 0.3, 1); lewis(c, t, 70, 0, 0.8, 0, 0); c.restore();
      T(c, t, 400, 640, "Can't aim", q.aim, q.faster - 0.1, 40); T(c, t, 1500, 680, 'Too slow', q.faster, 1e9, 60);
    }],
    ['after six days', (c, t, q) => {
      frame(c, 1.1, 900, 620); land(c, t, { sky: 'sunset', wheat: 0.25 });
      truck(c, t, 700, 920, 1.0, 0);
      man(c, 1000, 920, 170, KHAKI, 0.6, -1); lewis(c, t, 1100, 760, 0.7, 0, 0, -1);
      herd(c, t, 12, { x0: 1300, x1: 1800, y0: HZ + 30, y1: HZ + 140, sMin: 0.3, sMax: 0.5, pose: 'stand', face: -1 });
      T(c, t, 700, 680, '6 days', q.sixDays, 1e9, 40); T(c, t, 1000, 690, '2,500 rounds', q.half, 1e9, 60);
    }],
    ['meredith said', (c, t, q) => { tank(c, t, q); tags.add(t, 1420, 560, 'Like tanks', q.tanks, 1e9, 30); }],
    ['the farmers begged', (c, t, q, a) => {
      frame(c, 1.05, 960, 600); land(c, t, { sky: 'day', wheat: 0.3, farm: { x: 1350 } });
      man(c, 1300, 900, 170, C.sea, 0.9, -1, false, D.brickDark); man(c, 1450, 905, 165, C.brass, 0.5, -1, false, D.brickDark);
      truck(c, t, lerp(-300, 760, prog(t, q.cameBack - 0.8, q.cameBack + 1.4, ease.out)), 920, 1.0, 0.5);
      T(c, t, 1300, 690, 'Help!', q.begged, q.cameBack - 0.1, 40); T(c, t, 760, 640, 'Round two', q.cameBack, 1e9, 40);
    }, true],
    ['but by december', (c, t, q, a) => tally(c, t, q, a)],
    ['the army went home', (c, t, q, a, b) => {
      frame(c, 1, 960, 560); land(c, t, { sky: 'sunset', wheat: 0.3 });
      truck(c, t, lerp(900, 2300, prog(t, a + 0.3, b, ease.inOut)), 900, 0.9, 0.4);
      c.fillStyle = C.stone; for (let k = 0; k < 10; k++) { const u = (t * 0.5 + k / 10) % 1; c.globalAlpha = 0.4 * (1 - u); circle(c, C.stone, lerp(900, 2300, prog(t, a + 0.3, b, ease.inOut)) - 280 - u * 300, 880 - u * 60, 20 + u * 30); } c.globalAlpha = 1;
      herd(c, t, 6, { x0: 300, x1: 700, y0: HZ + 40, y1: HZ + 120, sMin: 0.3, sMax: 0.45, pose: 'stand', face: 1 });
      T(c, t, 1200, 640, 'Home for good', q.good, 1e9, 60);
    }],
    ['and the answer was', (c, t, q) => { letter(c, t, q); tags.add(t, 960, 260, 'Request denied', q.no, 1e9, 30); }],
    ['in the end it', (c, t, q) => {
      frame(c, 1.3, 960, 700); land(c, t, { sky: 'day', wheat: 1 });
      lewis(c, t, 860, 940, 1.2, 0, 0);
      const x = prog(t, q.guns, q.guns + 0.4, ease.out);
      if (x > 0) { c.globalAlpha = x; line(c, C.red, 26, 640, 640, 1180, 980); line(c, C.red, 26, 1180, 640, 640, 980); c.globalAlpha = 1; }
      T(c, t, 960, 640, 'Not guns', q.guns, 1e9, 30);
    }],
    ['it was money', (c, t, q) => {
      frame(c, 1, 960, 600); land(c, t, { sky: 'sunset', wheat: 1, fence: { x0: -400, x1: 2400, y: 760 } });
      herd(c, t, 10, { x0: 700, x1: 1700, y0: HZ + 10, y1: HZ + 110, sMin: 0.25, sMax: 0.4, pose: (i) => (i % 2 ? 'stand' : 'peck') });
      man(c, 420, 960, 190, C.sea, 0.7, 1, false, D.brickDark); money(c, 560, 830, 0.9);
      T(c, t, 560, 720, 'Bounty', q.money, 1e9, 40); T(c, t, 1400, 690, 'Emu fence', q.fences, 1e9, 30);
    }],
    ['today there are', (c, t, q, a) => {
      frame(c, 1, 960, 560); land(c, t, { sky: 'sunset' });
      herd(c, t, 70, { x0: -200, x1: 2200, y0: HZ + 10, y1: HZ + 240, sMin: 0.2, sMax: 0.55, pose: (i) => ['walk', 'stand', 'peck'][i % 3], vx: -12, t0: a });
      T(c, t, 960, 600, 'Hundreds of thousands', q.hundreds, 1e9, 60);
    }],
    ['and the war against', (c, t, q) => {
      frame(c, 1.2, 960, 560); land(c, t, { sky: 'sunset' });
      c.fillStyle = mix(EARTH, C.dusk, 0.4); c.beginPath(); c.ellipse(1000, 760, 520, 112, 0, Math.PI, 0); c.fill();
      emu(c, t, 1000, 648, 0.9, -1, 'stand', 1);
      T(c, t, 980, 460, 'The birds won', q.won, 1e9, 30);
    }],
  ];

  // YouTube thumbnail, in the style of the top Emu War videos: a huge emu face staring at the
  // viewer, hot orange sky, tiny soldiers firing at it, a heavy outlined title.
  function thumb(ctx, q) {
    const t = 1.3;
    ctx.save(); frame(ctx, 1, 960, 540); land(ctx, t, { sky: 'sunset', wheat: 1 }); ctx.restore();
    ctx.globalAlpha = 0.35; rect(ctx, C.red, 0, 0, W, H); ctx.globalAlpha = 1;
    // body and neck rising from the bottom right
    line(ctx, C.foam, 170, 1560, 1000, 1430, 560);
    poly(ctx, FEATHER, [[1180, 1080], [1260, 900], [1500, 820], [1800, 860], [1920, 960], [1920, 1080]]);
    // shaggy head
    const hx = 1400, hy = 440, R = 250, pts = [];
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, r = R * (i % 2 ? 0.86 : 1.08); pts.push([hx + Math.cos(a) * r, hy + Math.sin(a) * r]); }
    poly(ctx, C.rock, pts);
    // beak pointing left at the soldiers
    poly(ctx, C.stone, [[hx - 170, hy + 10], [hx - 470, hy + 110], [hx - 150, hy + 130]]);
    line(ctx, mix(C.stone, C.rock, 0.4), 8, hx - 160, hy + 80, hx - 440, hy + 112);
    // big angry eye
    circle(ctx, C.paper, hx - 40, hy - 10, 105);
    circle(ctx, '#e8902a', hx - 70, hy - 2, 66);
    circle(ctx, C.night, hx - 80, hy, 32);
    circle(ctx, C.paper, hx - 64, hy - 18, 12);
    line(ctx, C.night, 34, hx - 170, hy - 70, hx + 70, hy - 150);
    // army helmet
    ctx.fillStyle = KHAKI; ctx.beginPath(); ctx.ellipse(hx + 30, hy - 210, 190, 120, -0.15, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + 30, hy - 205, 270, 34, -0.15, 0, Math.PI * 2); ctx.fill();
    // soldiers firing at it, bottom left
    soldiersGun(ctx, t, 600, 1050, 1.5, 1, 0);
    // title: heavy white letters, thick dark outline
    const big = (txt, x, y, size, fg) => {
      ctx.font = `${size}px Impact, "Arial Black", sans-serif`; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
      ctx.lineWidth = size * 0.12; ctx.strokeStyle = C.night; ctx.strokeText(txt, x, y); ctx.fillStyle = fg; ctx.fillText(txt, x, y);
    };
    big('THE GREAT', 70, 190, 150, C.paper);
    big('EMU WAR', 60, 450, 280, C.light);
    ctx.save(); ctx.translate(90, 520); ctx.rotate(-0.05);
    ctx.font = '110px Impact, sans-serif'; const w = ctx.measureText('1932').width + 60;
    rect(ctx, C.night, 10, 10, w, 140); rect(ctx, C.red, 0, 0, w, 140);
    ctx.fillStyle = C.paper; ctx.textBaseline = 'middle'; ctx.fillText('1932', 30, 76);
    ctx.restore();
  }

  window.SCENE = {
    thumb,
    duration: (dur) => dur + 1.5,
    setup(words, dur) {
      const p = (s, n = 0) => phrase(words, s, n);
      const q = {
        birdsWon: p('birds won'), thousands: p('gave thousands'), western: p('western australia'), wheat: p('grew wheat') + 0.3,
        crashed: p('prices crashed'), never: p('never came'), spring: p('in the spring'), emus: p('emus arrived'),
        meters: p('two meters'), km: p('50 kilometers'), ate: p('ate the wheat'), holes: p('knocked holes'), rabbits: p('the rabbits'),
        minister: p('the minister'), yes: p('said yes'), meredith: p('major meredith'), twoSoldiers: p('two soldiers'), lewis: p('two lewis'), rounds: p('10 000 rounds'),
        fifty: p('about 50'), fire: p('opened fire') + 0.2, split: p('split up'), direction: p('every direction'),
        ambush: p('an ambush'), dam: p('a dam'), thousand: p('a thousand emus') + 0.3, close: p('were close'), fire2: p('opened fire', 1) + 0.2, jammed: p('gun jammed') + 0.2,
        mounted: p('mounted a gun'), aim: p("couldn't aim"), faster: p('were faster'), sixDays: p('six days'), half: p('a half thousand'), tanks: p('like tanks'),
        begged: p('begged for'), cameBack: p('came back'), everyEmu: p('for every emu'), good: p('for good'), no: p('always no'),
        guns: p("wasn't guns"), money: p('was money'), fences: p('long fences'), hundreds: p('hundreds of thousands'), won: p('birds won', 1),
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
      // gunfire gets the handheld shake
      const shakeAt = s.i === 16 ? q.fire : s.i === 20 ? q.fire2 : null;
      camera(ctx, t, s.a, s.b, W / 2, H / 2, shakeAt);
      s.fn(ctx, t, q, s.a, s.b);
      let f = prog(t, q.end - 0.8, q.end, ease.linear);
      for (const x of q.shots) if (x.fade) f = Math.max(f, fadeAt(t, x.a));
      if (f > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = f; ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    },
  };
})();
