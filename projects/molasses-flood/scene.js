// The Great Molasses Flood: ~2:40. Style: channel-style skill. Every time comes from words.json.
(() => {
  const { W, H, C, prog, lerp, ease, rand, phrase, frame, person, camera, tags, glow, fadeAt, clamp } = VS;
  const D = {
    skyTop: '#8fa6bb', skyLow: '#c9d3db', grey: '#9aa1a8', summer: '#9cc8e8', sun: '#ffe7a8',
    brick: '#8e4a3b', brickDark: '#6e392e', steel: '#5c6670', street: '#7d8087', pave: '#a3a29c',
    mol: '#3d2210', molLit: '#7a4a22', paint: '#5a3a2a', grass: '#5f8a5a', tree: '#3f6b45', water: '#4f6f8c',
  };
  const GY = 800;                         // ground line of the street set
  const TANK = { x: 700, w: 320, h: 380 }; // 50 ft tall
  const PIER = 1500;                      // street ends, harbor begins

  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, p) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(p))).join(',')})`; };
  // piecewise-linear value over [[time, value], ...]
  const pw = (t, k) => {
    if (t <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return lerp(k[i - 1][1], k[i][1], (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
    return k[k.length - 1][1];
  };
  const gauss = (d, w) => Math.exp(-(d * d) / (w * w));
  const rect = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const poly = (ctx, col, pts) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
  const circle = (ctx, col, x, y, r) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const T = (ctx, t, x, y, label, a, b, lift) => tags.addWorld(ctx, t, x, y, label, a, b, lift);

  // ---------- world state: one timeline for every street shot, so continuity holds ----------
  function state(t, q) {
    const after = t >= q.burst;
    return {
      burst: after ? prog(t, q.burst, q.burst + 0.7, ease.out) : 0,
      fR: pw(t, [[q.burst, 860], [q.burst + 2, 1000], [q.snapped + 0.5, 1180], [q.knocked + 0.5, 1330], [q.along, 1470]]),
      fL: pw(t, [[q.burst, 540], [q.burst + 2, 400], [q.rolled + 3, 90]]),
      crest: after ? 190 * prog(t, q.burst, q.burst + 0.8, ease.out) * (1 - prog(t, q.burst + 1, q.worst, ease.linear)) : 0,
      pool: after ? 42 * prog(t, q.burst + 0.3, q.burst + 3) * (1 - 0.75 * prog(t, q.cleanup, q.blamed, ease.linear)) : 0,
      gush: after ? Math.sin(Math.PI * prog(t, q.burst, q.burst + 1.8, ease.linear)) : 0,
      cool: prog(t, q.cooled, q.cooled + 3),
      rail: prog(t, q.snapped, q.snapped + 0.8, ease.out),
      train: t < q.trainComing - 0.6 ? null : lerp(2300, 1440, prog(t, q.trainComing - 0.6, q.stopped + 0.2, ease.out)),
      fire: prog(t, q.knocked, q.knocked + 0.8, ease.out),
      grey: prog(t, q.died - 0.5, q.died + 1) * (1 - prog(t, q.cleanup, q.cleanup + 4)) ,
      harborBrown: after ? 0.7 * prog(t, q.burst + 2, q.stayedBrown) : 0,
      pumping: (t > q.pumpA && t < q.pumpAEnd) || (t > q.pumpB && t < q.pumpBEnd),
    };
  }
  function floodH(x, S, t) {
    if (x > PIER) return 0;
    let h = x >= S.fL && x <= S.fR ? S.pool : S.pool * Math.max(0, 1 - (x > S.fR ? x - S.fR : S.fL - x) / 60);
    h += S.crest * (gauss(x - (S.fR - 50), 110) + gauss(x - (S.fL + 50), 110));
    h += 330 * S.gush * gauss(x - TANK.x, 170);
    if (h > 2) h += 3 * Math.sin(x * 0.04 + t * 3);
    return Math.max(0, h);
  }

  // ---------- street set pieces ----------
  function sky(ctx, t, S, mode) {
    const top = mode === 'summer' ? D.summer : mix(D.skyTop, D.grey, S.grey);
    const low = mode === 'summer' ? '#d6ecf7' : mix(D.skyLow, D.grey, S.grey * 0.8);
    const g = ctx.createLinearGradient(0, -200, 0, GY);
    g.addColorStop(0, top); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(-1200, -800, 4400, GY + 800);
    if (mode === 'summer') { circle(ctx, D.sun, 1500, 180, 60); glow(ctx, 1500, 180, 80, 0.8); }
    ctx.fillStyle = C.paper;
    for (let i = 0; i < 6; i++) {
      const x = ((rand(i) * 2600 + t * (8 + i * 2)) % 3000) - 700, y = 80 + rand(i + 20) * 260;
      ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(x, y, 140 + rand(i + 5) * 80, 26, 0, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function harbor(ctx, t, S) {
    rect(ctx, mix(D.water, D.mol, S.harborBrown), PIER, GY + 30, 2600, 900);
    ctx.fillStyle = C.foam; ctx.globalAlpha = 0.35;
    for (let r = 0; r < 5; r++) for (let k = 0; k < 8; k++) {
      const x = PIER + ((k * 230 + r * 90 + t * (15 + r * 6)) % 1900);
      ctx.fillRect(Math.round(x), GY + 60 + r * 50 + Math.sin(t + k) * 3, 50 + r * 10, 3);
    }
    ctx.globalAlpha = 1;
    for (let x = PIER - 6; x < PIER + 40; x += 22) rect(ctx, C.rock, x, GY, 10, 120); // pilings
  }
  function ship(ctx, t, x) {
    const y = GY + 40 + Math.sin(t * 1.3) * 3;
    poly(ctx, C.rock, [[x - 200, y - 60], [x + 210, y - 60], [x + 170, y + 10], [x - 170, y + 10]]);
    rect(ctx, C.paper, x - 120, y - 110, 200, 50);
    rect(ctx, C.rock, x - 70, y - 300, 8, 240); rect(ctx, C.rock, x + 60, y - 280, 8, 220);
    rect(ctx, C.rock, x - 120, y - 260, 108, 6); rect(ctx, C.rock, x + 10, y - 240, 108, 6);
    return y - 60;
  }
  function buildings(ctx, mode) {
    const list = [[-420, 220, 330], [-190, 190, 280], [20, 150, 300], [180, 170, 380], [360, 140, 250]];
    for (const [x, w, h] of list) {
      rect(ctx, D.brick, x, GY - h, w, h);
      for (let wy = GY - h + 30; wy < GY - 60; wy += 64) for (let wx = x + 22; wx < x + w - 30; wx += 46) rect(ctx, D.brickDark, wx, wy, 24, 36);
      rect(ctx, C.rock, x - 6, GY - h - 10, w + 12, 12);
      if (mode !== 'summer') rect(ctx, C.paper, x - 6, GY - h - 18, w + 12, 9);
    }
  }
  function tank(ctx, t, S, mode, q) {
    if (mode === 'summer') return;
    const { x, w, h } = TANK, top = GY - h;
    const body = mode === '1915' ? D.steel : D.paint;
    const rumble = q.rumble && t > q.rumble - 0.2 && t < q.burst ? 2.5 * Math.sin(t * 60) : 0;
    const built = mode === '1915' ? 0.72 : 1;
    const drawHalf = (side) => {
      ctx.save();
      const px = side < 0 ? x - w / 2 : x + w / 2;
      ctx.translate(px + rumble, GY);
      ctx.rotate(side * S.burst * (side < 0 ? 1.3 : 1.4));
      ctx.translate(-px, -GY);
      const x0 = side < 0 ? x - w / 2 : x, hb = h * built;
      // jagged tear on the inner edge once burst
      const pts = side < 0
        ? [[x0, GY], [x0, GY - hb], [x, GY - hb], ...(S.burst > 0 ? [[x - 14, GY - hb * 0.7], [x + 8, GY - hb * 0.45], [x - 10, GY - hb * 0.2]] : []), [x, GY]]
        : [[x, GY], ...(S.burst > 0 ? [[x - 10, GY - hb * 0.2], [x + 8, GY - hb * 0.45], [x - 14, GY - hb * 0.7]] : []), [x, GY - hb], [x0 + w / 2, GY - hb], [x0 + w / 2, GY]];
      poly(ctx, body, pts);
      ctx.fillStyle = C.rock; ctx.globalAlpha = 0.35;
      for (let sy = GY - 60; sy > GY - hb; sy -= 62) ctx.fillRect(x0, sy, w / 2, 4);
      // flat cylinder shading: a darker band on the outer edge
      ctx.globalAlpha = 0.25;
      ctx.fillRect(side < 0 ? x0 : x0 + w / 2 - 44, GY - hb, 44, hb);
      ctx.globalAlpha = 1;
      ctx.restore();
    };
    drawHalf(-1); drawHalf(1);
    if (built === 1) {
      // roof: falls in when the tank bursts
      ctx.save();
      ctx.translate(rumble, S.burst * h * 0.85);
      ctx.rotate(S.burst * 0.25);
      poly(ctx, C.rock, [[x - w / 2 - 8, top], [x, top - 40], [x + w / 2 + 8, top]]);
      ctx.restore();
    } else {
      // scaffolding around the half-built tank
      ctx.fillStyle = C.rock;
      for (const sx of [x - w / 2 - 30, x - w / 2 - 10, x + w / 2 + 6, x + w / 2 + 26]) ctx.fillRect(sx, top - 40, 6, h + 40);
      for (let sy = GY - 50; sy > top - 40; sy -= 55) { ctx.fillRect(x - w / 2 - 34, sy, 40, 5); ctx.fillRect(x + w / 2 + 2, sy, 40, 5); }
    }
  }
  function firehouse(ctx, S, mode) {
    ctx.save();
    ctx.translate(1160 + 70 * S.fire, GY);
    ctx.rotate(0.06 * S.fire);
    rect(ctx, C.red, 0, -200, 200, 200);
    rect(ctx, C.rock, -6, -212, 212, 14);
    if (mode !== 'summer') rect(ctx, C.paper, -6, -220, 212, 9);
    rect(ctx, C.rock, 50, -120, 100, 120);
    ctx.fillStyle = C.rock; ctx.beginPath(); ctx.arc(100, -120, 50, Math.PI, 0); ctx.fill();
    rect(ctx, D.brickDark, 20, -185, 40, 40); rect(ctx, D.brickDark, 140, -185, 40, 40);
    ctx.restore();
  }
  function elevated(ctx, t, S, q) {
    const y0 = 590, dip = (x) => (x > 1040 && x < 1400 ? S.rail * 140 * Math.sin((Math.PI * (x - 1040)) / 360) : 0);
    for (const cx of [980, 1140, 1300, 1460, 1620, 1780, 1940, 2100, 2260, 2420]) {
      ctx.save();
      ctx.translate(cx, y0 + 22 + dip(cx));
      ctx.rotate(cx === 1140 ? S.rail * 0.3 : cx === 1300 ? -S.rail * 0.25 : 0);
      rect(ctx, D.steel, -7, 0, 14, GY - y0 - 22);
      ctx.restore();
    }
    // deck as smooth pieces; it breaks in two at x 1220 when snapped
    const pieces = S.rail > 0.05 ? [[930, 1212], [1228, 2600]] : [[930, 2600]];
    for (const [a, b] of pieces) {
      const top = [];
      for (let x = a; x <= b; x += 8) top.push([x, y0 + dip(x)]);
      top.push([b, y0 + dip(b)]);
      poly(ctx, D.steel, [...top, ...top.slice().reverse().map(([x, y]) => [x, y + 22])]);
      ctx.fillStyle = C.rock;
      for (let x = a + 12; x < b - 6; x += 40) ctx.fillRect(x, y0 + dip(x) + 6, 4, 10);
    }
    if (S.train !== null && t < q.died - 0.2) {
      for (let i = 0; i < 3; i++) {
        const cx = S.train + i * 160;
        rect(ctx, D.tree, cx, y0 - 58, 150, 58);
        for (let k = 0; k < 4; k++) rect(ctx, C.light, cx + 14 + k * 34, y0 - 48, 20, 18);
      }
    }
  }
  function pavement(ctx, mode) {
    rect(ctx, mode === 'summer' ? D.grass : D.pave, -1200, GY, PIER + 1200, 900);
    rect(ctx, D.street, -1200, GY + 120, PIER + 1200, 140);
    if (mode === 'summer') {
      rect(ctx, D.pave, -1200, GY + 120, PIER + 1200, 140);
    } else {
      ctx.fillStyle = C.paper;
      for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse(-300 + rand(i + 300) * 1700, GY + 8, 40 + rand(i) * 50, 9, 0, 0, 7); ctx.fill(); }
    }
  }
  function pipe(ctx, t, S) {
    if (!S.pumping) return;
    rect(ctx, D.steel, TANK.x + TANK.w / 2, GY - 22, PIER + 240 - TANK.x - TANK.w / 2, 14);
    ctx.fillStyle = D.molLit;
    for (let x = PIER + 240 - ((t * 140) % 60); x > TANK.x + TANK.w / 2; x -= 60) ctx.fillRect(x - 18, GY - 19, 18, 8);
  }
  // people and wagon: carried by the wave front, then stuck, then pulled out
  const PEOPLE = [
    { x: 300, side: -1, coat: C.red }, { x: 470, side: -1, coat: D.steel },
    { x: 960, side: 1, coat: C.rock }, { x: 1060, side: 1, coat: C.red }, { x: 1400, side: 1, coat: D.brickDark },
  ];
  function personAt(p, i, t, q) {
    const S = state(t, q);
    const tw = Math.min(t, q.burst);
    const x0 = p.x + 25 * Math.sin(tw * 0.35 + i * 1.7);
    const drift = [160, 140, 140, 120, 60][i]; // how far the wave carries each one
    const x = p.side > 0 ? Math.min(x0 + drift, Math.max(x0, S.fR - 60)) : Math.max(x0 - drift, Math.min(x0, S.fL + 60));
    const moved = Math.abs(x - x0);
    const tumble = clamp(moved / 250) * 0.7 * p.side * (1 - prog(t, q.along, q.worst));
    const sink = 25 * prog(t, q.struggled - 1, q.sank + 0.5) - 55 * prog(t, q.rescuers, q.rescuers + 2.5);
    return { x, y: GY + sink, tumble, caught: moved > 2 };
  }
  function people(ctx, t, q, mode) {
    if (mode === 'summer' || mode === '1915' || t > q.died - 0.2) return;
    // horse and wagon
    const S = state(t, q), x0 = 1240;
    const x = Math.max(x0, S.fR - 90), rot = clamp((x - x0) / 150) * 0.5 * (1 - 0.6 * prog(t, q.along, q.worst));
    ctx.save(); ctx.translate(x, GY); ctx.rotate(rot);
    rect(ctx, C.stone, -150, -95, 120, 60);
    circle(ctx, C.rock, -125, -30, 28); circle(ctx, C.rock, -55, -30, 28);
    rect(ctx, D.brickDark, 0, -110, 110, 50);
    for (const lx of [8, 30, 78, 98]) rect(ctx, D.brickDark, lx, -62, 10, 62);
    poly(ctx, D.brickDark, [[100, -110], [140, -150], [160, -140], [125, -95]]);
    rect(ctx, C.rock, -30, -90, 32, 6);
    ctx.restore();
    PEOPLE.forEach((p, i) => {
      const a = personAt(p, i, t, q);
      const struggle = t > q.stuck - 0.5 && t < q.sank + 1 ? 0.5 + 0.5 * Math.sin(t * 7 + i) : a.caught ? 0.8 : 0;
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.tumble);
      person(ctx, 0, 0, 120, p.coat, struggle, p.side > 0 ? 1 : -1);
      ctx.restore();
    });
  }
  function sailors(ctx, t, q) {
    if (t < q.sailors - 0.2 || t > q.died - 0.2) return;
    [2, 3, 4].forEach((pi, k) => {
      const target = personAt(PEOPLE[pi], pi, q.rescuers, q).x + 55;
      const run = prog(t, q.sailors + 0.4 + k * 0.3, q.rescuers - 0.3, ease.inOut);
      const x = lerp(1700 + k * 40, target, run);
      const y = run < 0.15 ? lerp(GY - 20, GY, run / 0.15) : GY;
      const pull = t > q.rescuers ? 0.6 + 0.3 * Math.sin(t * 4 + k) : 0.2 * Math.sin(t * 12 + k);
      person(ctx, x, y, 125, C.paper, pull, -1);
    });
  }
  function flood(ctx, t, S) {
    if (S.pool <= 0 && S.crest <= 0 && S.gush <= 0) return;
    const col = mix(D.molLit, D.mol, S.cool);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-1200, H + 600);
    for (let x = -1200; x <= PIER; x += 8) ctx.lineTo(x, GY - floodH(x, S, t));
    if (S.pool > 1) ctx.lineTo(PIER + 70, GY + 34);
    ctx.lineTo(PIER, H + 600);
    ctx.closePath(); ctx.fill();
    // surface streaks: drift fast while warm, nearly stop once it turns thick
    ctx.fillStyle = D.molLit;
    const speed = 40 * (1 - 0.9 * S.cool);
    for (let r = 0; r < 6; r++) for (let k = 0; k < 14; k++) {
      const x = -400 + ((k * 170 + r * 60 + t * speed * (1 + r * 0.2)) % 1900);
      const top = GY - floodH(x, S, t);
      const y = Math.max(top + 14, GY - 10) + r * 34 + r * r * 6;
      if (x > PIER - 30 || top > GY - 4) continue;
      ctx.globalAlpha = 0.25 + 0.2 * (1 - S.cool);
      ctx.fillRect(Math.round(x), Math.round(y), 40 + r * 14, 4);
    }
    ctx.globalAlpha = 1;
    // glossy top line while warm
    ctx.strokeStyle = D.molLit; ctx.globalAlpha = 0.9 * (1 - S.cool); ctx.lineWidth = 5;
    ctx.beginPath();
    let on = false;
    for (let x = -1200; x <= PIER; x += 8) {
      const h = floodH(x, S, t);
      if (h > 6) { const y = GY - h + 4; on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } else on = false;
    }
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  function fireboats(ctx, t, q) {
    if (t < q.cleanup || t > q.blamed) return;
    for (const [bx, k] of [[1640, 0], [1860, 1]]) {
      const y = GY + 60 + Math.sin(t * 1.5 + k) * 4;
      poly(ctx, C.red, [[bx - 70, y - 20], [bx + 80, y - 20], [bx + 60, y + 10], [bx - 55, y + 10]]);
      rect(ctx, C.paper, bx - 30, y - 60, 60, 40);
      // water arc toward the street
      const on = prog(t, q.fireboats + k * 0.4, q.fireboats + k * 0.4 + 0.6);
      ctx.strokeStyle = C.foam; ctx.lineWidth = 7; ctx.globalAlpha = 0.8 * on;
      ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 120;
      ctx.beginPath(); ctx.moveTo(bx - 20, y - 60);
      ctx.quadraticCurveTo(bx - 260, y - 360, bx - 420 - k * 150, GY - 10);
      ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
  }
  function park(ctx, t) {
    for (const [x, s] of [[300, 1], [620, 1.25], [980, 1.1], [1300, 0.9]]) {
      rect(ctx, C.rock, x - 10 * s, GY - 120 * s, 20 * s, 120 * s);
      circle(ctx, D.tree, x, GY - 170 * s, 80 * s); circle(ctx, D.tree, x - 50 * s, GY - 130 * s, 55 * s); circle(ctx, D.tree, x + 55 * s, GY - 135 * s, 55 * s);
    }
    rect(ctx, C.rock, 780, GY + 30, 140, 12); rect(ctx, C.rock, 790, GY + 42, 10, 30); rect(ctx, C.rock, 900, GY + 42, 10, 30);
    // the smell: faint brown wisps rising where the tank stood
    ctx.strokeStyle = D.molLit; ctx.lineWidth = 6;
    for (let i = 0; i < 5; i++) {
      const u = ((t * 0.25 + i / 5) % 1);
      ctx.globalAlpha = 0.35 * Math.sin(Math.PI * u);
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) {
        const y = GY + 40 - u * 260 - k * 14, x = 560 + i * 70 + 18 * Math.sin(k * 0.7 + t * 2 + i);
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function hose(ctx) {
    rect(ctx, C.red, 1040, GY - 60, 30, 60); rect(ctx, C.red, 1032, GY - 70, 46, 14);
    ctx.strokeStyle = C.rock; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(1040, GY - 30); ctx.bezierCurveTo(980, GY + 10, 920, GY - 4, TANK.x + TANK.w / 2, GY - 10); ctx.stroke();
  }

  // The whole street. mode: 'jan' | '1915' | 'summer'. Extra draws (tags, props) run inside the same camera.
  function street(ctx, t, q, mode, extra) {
    const S = state(t, q);
    sky(ctx, t, S, mode);
    harbor(ctx, t, mode === 'summer' ? { harborBrown: 0 } : S);
    const deckY = ship(ctx, t, 1800);
    pavement(ctx, mode);
    buildings(ctx, mode);
    tank(ctx, t, S, mode, q);
    firehouse(ctx, mode === 'summer' ? { fire: 0 } : S, mode);
    if (mode !== 'summer') elevated(ctx, t, S, q);
    if (mode === 'summer') park(ctx, t);
    if (mode === 'jan') pipe(ctx, t, S);
    people(ctx, t, q, mode);
    if (mode === 'jan') sailors(ctx, t, q);
    if (mode === 'jan') flood(ctx, t, S);
    if (mode === 'jan') fireboats(ctx, t, q);
    if (extra) extra(ctx, t, S, deckY);
  }

  // ---------- inserts ----------
  function card(ctx, t) {
    rect(ctx, C.dusk, -400, -400, W + 800, H + 800);
    ctx.fillStyle = C.foam;
    for (let i = 0; i < 40; i++) { // drifting dust so the frame never freezes
      ctx.globalAlpha = 0.12;
      const x = (rand(i) * W + t * (6 + rand(i + 3) * 10)) % W, y = (rand(i + 9) * H + Math.sin(t * 0.5 + i) * 20);
      ctx.fillRect(x, y, 4, 4);
    }
    ctx.globalAlpha = 1;
  }
  function barrel(ctx, x, y, s = 1) {
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.roundRect(x - 40 * s, y - 110 * s, 80 * s, 110 * s, 14 * s); ctx.fill();
    rect(ctx, C.rock, x - 40 * s, y - 88 * s, 80 * s, 7 * s); rect(ctx, C.rock, x - 40 * s, y - 28 * s, 80 * s, 7 * s);
  }
  function flowLine(ctx, t, x0, x1, y) {
    rect(ctx, D.steel, x0, y - 7, x1 - x0, 14);
    ctx.fillStyle = D.molLit;
    for (let x = x0 + ((t * 120) % 50); x < x1 - 10; x += 50) ctx.fillRect(x, y - 4, 16, 8);
  }
  function distill(ctx, t, q) {
    card(ctx, t);
    rect(ctx, C.rock, -400, 820, W + 800, 400);
    rect(ctx, D.paint, 280, 520, 200, 300);
    poly(ctx, C.rock, [[272, 520], [380, 490], [488, 520]]);
    flowLine(ctx, t, 480, 800, 760);
    circle(ctx, C.brass, 900, 690, 130);
    rect(ctx, C.brass, 870, 380, 60, 200);
    ctx.strokeStyle = C.brass; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(930, 400); ctx.lineTo(1080, 400); ctx.lineTo(1080, 780); ctx.stroke();
    glow(ctx, 900, 790, 40, 0.6 + 0.2 * Math.sin(t * 9));
    for (let i = 0; i < 5; i++) {
      const s = prog(t, q.industrial + i * 0.3, q.industrial + i * 0.3 + 0.4, ease.out);
      if (s > 0) barrel(ctx, 1240 + i * 120, 820, s);
    }
    T(ctx, t, 1480, 690, 'Industrial alcohol', q.industrial, q.muchOf - 0.15);
  }
  function munitions(ctx, t, q) {
    card(ctx, t);
    rect(ctx, C.rock, -400, 820, W + 800, 400);
    for (let i = 0; i < 3; i++) barrel(ctx, 320 + i * 110, 820);
    flowLine(ctx, t, 520, 1080, 760);
    for (let i = 0; i < 10; i++) {
      const s = prog(t, q.explosives - 0.2 + i * 0.12, q.explosives + i * 0.12 + 0.3, ease.out);
      if (s <= 0) continue;
      const x = 1160 + (i % 5) * 90, y = 820 - Math.floor(i / 5) * 0;
      const hgt = 150 * s, sx = x + (Math.floor(i / 5) ? 45 : 0), sy = y - (Math.floor(i / 5) ? 0 : 0);
      rect(ctx, D.steel, sx - 20, sy - hgt * 0.75, 40, hgt * 0.75);
      ctx.fillStyle = D.steel; ctx.beginPath(); ctx.ellipse(sx, sy - hgt * 0.75, 20, hgt * 0.25, 0, Math.PI, 0); ctx.fill();
      rect(ctx, C.brass, sx - 20, sy - hgt * 0.2, 40, 10 * s);
    }
    T(ctx, t, 1360, 640, 'Explosives', q.explosives, q.tankBuilt - 0.15);
    T(ctx, t, 1600, 640, 'World War I', q.war, q.tankBuilt - 0.15);
  }
  // Close-up of the tank wall. mode: leak | paint | kids | rivets
  function wall(ctx, t, q, mode, a) {
    rect(ctx, D.steel, -400, -400, W + 800, H + 800);
    const seamsY = [340, 720], seamX = 960;
    const drips = (list, t0, maxL) => {
      ctx.fillStyle = D.mol;
      list.forEach(([x, y], i) => {
        const L = clamp((t - t0 - i * 0.25) * 60, 0, maxL);
        if (L <= 0) return;
        ctx.beginPath(); ctx.roundRect(x - 6, y, 12, L, 6); ctx.fill();
        circle(ctx, D.mol, x, y + L, 10);
      });
    };
    const leakList = [[300, 344], [620, 344], [1250, 344], [1560, 344], [480, 724], [1100, 724], [1400, 724], [962, 520], [962, 160]];
    if (mode === 'leak') drips(leakList, a, 300);
    if (mode === 'paint') {
      drips(leakList, a - 6, 300);
      // paint goes on in 4 columns, one after another, top to bottom
      for (let c = 0; c < 4; c++) {
        const p = prog(t, q.painted + c * 0.6, q.painted + c * 0.6 + 0.7, ease.inOut);
        if (p <= 0) continue;
        rect(ctx, D.paint, c * 480 - (c === 0 ? 400 : 0), -400, 480 + (c === 0 ? 400 : 0) + (c === 3 ? 400 : 0), 400 + p * (H + 400));
        if (p < 1) {
          const ry = p * (H + 400) - 400;
          rect(ctx, C.rock, c * 480 + 230, ry, 20, 600);
          ctx.fillStyle = D.paint; ctx.beginPath(); ctx.roundRect(c * 480 + 20, ry - 30, 440, 60, 30); ctx.fill();
          rect(ctx, C.rock, c * 480 + 20, ry - 4, 440, 8);
        }
      }
    }
    if (mode === 'kids' || mode === 'rivets') rect(ctx, D.paint, -400, -400, W + 800, H + 800);
    // seams and rivets
    ctx.fillStyle = C.rock;
    for (const y of seamsY) { ctx.globalAlpha = 0.6; ctx.fillRect(-400, y - 3, W + 800, 6); ctx.globalAlpha = 1; for (let x = -380; x < W + 400; x += 46) circle(ctx, C.rock, x, y + 16, 7); }
    ctx.globalAlpha = 0.6; ctx.fillRect(seamX - 3, -400, 6, H + 800); ctx.globalAlpha = 1;
    const rivets = []; for (let y = -380; y < H + 400; y += 46) rivets.push(y);
    if (mode === 'rivets') {
      // the crack opens up the seam as rivets pop, bottom first
      const order = rivets.map((y, i) => ({ y, tp: q.popping + (rivets.length - 1 - i) * 0.12 + rand(i) * 0.1 }));
      const opened = order.filter((r) => t > r.tp).length / order.length;
      const gap = 4 + 14 * opened;
      rect(ctx, D.mol, seamX - gap / 2, H + 400 - opened * (H + 800), gap, opened * (H + 800));
      for (const r of order) {
        if (t < r.tp) { circle(ctx, C.rock, seamX + 18, r.y, 8); continue; }
        circle(ctx, D.mol, seamX + 18, r.y, 9);
        const u = t - r.tp;
        if (u < 0.8) {
          ctx.globalAlpha = 1 - u / 0.8;
          circle(ctx, C.rock, seamX + 18 + (rand(r.y) - 0.3) * 900 * u, r.y - 200 * u + 600 * u * u, 8 + 50 * u);
          ctx.globalAlpha = 1;
        }
      }
      T(ctx, t, seamX + 18, 520, 'Rivets', q.rivets, a + 99);
    } else {
      for (const y of rivets) circle(ctx, C.rock, seamX + 18, y, 8);
    }
    if (mode === 'leak') T(ctx, t, 620, 500, 'Leaks', q.leaked, q.painted - 0.5);
    if (mode === 'kids') {
      const kd = [[760, 724], [1180, 724]];
      ctx.fillStyle = D.mol;
      kd.forEach(([x, y], i) => {
        ctx.beginPath(); ctx.roundRect(x - 6, y, 12, 70, 6); ctx.fill();
        for (let k = 0; k < 3; k++) { const u = ((t * 0.9 + k / 3 + i * 0.4) % 1); circle(ctx, D.mol, x, y + 80 + u * 70, 7); }
      });
      person(ctx, 700, H + 40, 300, C.red, 0.95, 1);
      person(ctx, 1250, H + 40, 280, D.steel, 0.95, -1);
      rect(ctx, D.steel, 735, 940, 50, 60); rect(ctx, C.foam, 735, 940, 50, 6);
      rect(ctx, C.foam, 1155, 950, 50, 60); rect(ctx, C.paper, 1155, 950, 50, 6);
      T(ctx, t, 1180, 960, 'Tin cans', q.cans, a + 99);
    }
  }
  function thermo(ctx, t, q, mode) {
    card(ctx, t);
    const cx = 960, yTop = 180, yBot = 800, v2y = (v) => lerp(yBot, yTop + 40, (v + 10) / 60);
    // snow while it is cold
    if (mode !== 'cool') {
      const n = mode === 'cold' ? 70 : Math.round(70 * (1 - prog(t, q.jumped, q.jumped + 1.5)));
      ctx.fillStyle = C.paper;
      for (let i = 0; i < n; i++) {
        const x = (rand(i) * W + Math.sin(t + i) * 30), y = (rand(i + 50) * H + t * (60 + rand(i + 7) * 60)) % H;
        ctx.globalAlpha = 0.7; ctx.fillRect(x, y, 5, 5);
      }
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(cx - 40, yTop, 80, yBot - yTop + 40, 40); ctx.fill();
    circle(ctx, C.paper, cx, yBot + 70, 82);
    circle(ctx, C.red, cx, yBot + 70, 62);
    const v = mode === 'cold' ? 2 + Math.sin(t * 2) * 0.3
      : mode === 'rise' ? lerp(2, 40, prog(t, q.jumped - 0.3, q.jumped + 1.2))
      : lerp(40, 20, prog(t, q.cooled - 0.4, q.thick + 0.8));
    rect(ctx, C.red, cx - 18, v2y(v), 36, yBot + 60 - v2y(v));
    ctx.font = 'bold 30px Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.foam;
    for (let d = -10; d <= 50; d += 10) { rect(ctx, C.foam, cx - 80, v2y(d) - 2, 28, 4); ctx.fillText(`${d}°`, cx - 92, v2y(d)); }
    ctx.textAlign = 'left';
    T(ctx, t, cx + 110, v2y(v), `${Math.round(v)}°F`, mode === "rise" ? q.jumped - 0.3 : -99, 1e9, -23);
    if (mode === 'cool') {
      // a pool of molasses turning dark and slow
      const c = prog(t, q.cooled, q.thick + 0.5);
      ctx.fillStyle = mix(D.molLit, D.mol, c);
      ctx.beginPath();
      ctx.moveTo(1250, 900);
      for (let x = 1250; x <= 1750; x += 10) ctx.lineTo(x, 780 + (1 - c) * 10 * Math.sin(x * 0.05 + t * 4) - 40 * Math.sin(Math.PI * (x - 1250) / 500));
      ctx.lineTo(1750, 900); ctx.closePath(); ctx.fill();
      T(ctx, t, 1500, 740, 'Thicker', q.thick, 1e9);
    }
  }
  function newspaper(ctx, t, q, a) {
    card(ctx, t);
    const s = prog(t, a, a + 0.7, ease.out);
    ctx.save(); ctx.translate(960, 560 + (1 - s) * 700); ctx.rotate(-0.04);
    rect(ctx, C.paper, -520, -380, 1040, 760);
    rect(ctx, C.night, -460, -340, 920, 56);
    for (let i = 0; i < 2; i++) rect(ctx, C.rock, -460, -250 + i * 52, i ? 600 : 920, 36);
    rect(ctx, D.steel, -460, -130, 520, 420);
    rect(ctx, D.paint, -300, 30, 200, 260);
    const star = []; for (let i = 0; i < 16; i++) { const r = i % 2 ? 60 : 150; star.push([-200 + Math.cos(i * Math.PI / 8) * r, 40 + Math.sin(i * Math.PI / 8) * r]); }
    poly(ctx, C.red, star);
    for (let i = 0; i < 12; i++) rect(ctx, C.foam, 100, -120 + i * 34, 360 - (i % 3) * 40, 12);
    ctx.restore();
    T(ctx, t, 660, 380, 'Anarchists?', q.anarchists, 1e9);
    T(ctx, t, 760, 600, 'A bomb?', q.blown, 1e9);
  }
  function court(ctx, t, q) {
    rect(ctx, D.paint, -400, -400, W + 800, H + 800);
    for (let x = -360; x < W + 400; x += 240) rect(ctx, D.brickDark, x, -400, 12, H + 800);
    // calendar flipping through the years of hearings
    const yr = Math.round(lerp(1919, 1925, prog(t, q.hearings - 0.3, q.court + 0.5, ease.linear)));
    rect(ctx, C.paper, 300, 220, 180, 210); rect(ctx, C.red, 300, 220, 180, 50);
    T(ctx, t, 390, 230, `${yr}`, q.hearings - 0.3, 1e9);
    rect(ctx, D.brickDark, 560, 640, 800, 460);
    rect(ctx, C.rock, 540, 620, 840, 30);
    person(ctx, 960, 700, 300, C.night, 0, 1);
    // gavel: raised, then strikes on "weak"
    const strike = prog(t, q.weak - 0.15, q.weak + 0.05, ease.linear);
    const ang = -1.1 * (1 - strike) * prog(t, q.court, q.court + 0.6);
    ctx.save(); ctx.translate(1180, 600); ctx.rotate(ang);
    rect(ctx, C.brass, -6, -10, 160, 14); rect(ctx, C.brass, 130, -40, 40, 70);
    ctx.restore();
    rect(ctx, C.rock, 1290, 600, 80, 22);
    T(ctx, t, 1320, 590, 'Too weak', q.weak, 1e9);
    T(ctx, t, 760, 560, 'Company pays', q.pay, 1e9);
  }
  function blueprint(ctx, t, q, mode, a) {
    card(ctx, t);
    rect(ctx, C.sea, 520, 180, 1000, 720);
    ctx.strokeStyle = C.foam; ctx.lineWidth = 4;
    for (let x = 520; x <= 1520; x += 50) { ctx.globalAlpha = 0.15; ctx.beginPath(); ctx.moveTo(x, 180); ctx.lineTo(x, 900); ctx.stroke(); }
    for (let y = 180; y <= 900; y += 50) { ctx.beginPath(); ctx.moveTo(520, y); ctx.lineTo(1520, y); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.strokeRect(830, 320, 380, 480);
    ctx.beginPath(); ctx.ellipse(1020, 320, 190, 36, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1280, 320); ctx.lineTo(1280, 800); ctx.moveTo(1260, 320); ctx.lineTo(1300, 320); ctx.moveTo(1260, 800); ctx.lineTo(1300, 800); ctx.stroke();
    person(ctx, 360, 1000, 420, D.steel, mode === 'stamp' ? 0.4 + 0.6 * prog(t, q.check, q.check + 0.5) : 0.2, 1);
    if (mode === 'stamp') {
      // check marks on each dimension, then the stamp
      [[1300, 360], [1300, 760], [880, 860]].forEach(([x, y], i) => {
        const p = prog(t, q.check + 0.1 + i * 0.25, q.check + 0.35 + i * 0.25);
        if (p <= 0) return;
        ctx.strokeStyle = C.light; ctx.lineWidth = 8; ctx.globalAlpha = p;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14, y + 16); ctx.lineTo(x + 40, y - 20); ctx.stroke(); ctx.globalAlpha = 1;
      });
      const s = prog(t, q.sign - 0.1, q.sign + 0.15, ease.out);
      if (s > 0) {
        ctx.save(); ctx.translate(1300, 640); ctx.rotate(-0.12); ctx.scale(lerp(1.6, 1, s), lerp(1.6, 1, s)); ctx.globalAlpha = s;
        ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.strokeRect(-150, -60, 300, 120);
        rect(ctx, C.red, -120, -14, 240, 28);
        ctx.restore(); ctx.globalAlpha = 1;
      }
      T(ctx, t, 1300, 590, 'Engineer approved', q.sign, 1e9);
    } else {
      T(ctx, t, 1020, 320, 'New rule', q.requiring, 1e9);
    }
  }
  function spread(ctx, t, q, a) {
    card(ctx, t);
    for (let i = 0; i < 18; i++) {
      const c = i % 6, r = Math.floor(i / 6), x = 330 + c * 220, y = 300 + r * 230;
      const s = prog(t, a + 0.1 + i * 0.1, a + 0.35 + i * 0.1, ease.out);
      if (s <= 0) continue;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      rect(ctx, C.sea, -90, -80, 180, 160);
      ctx.strokeStyle = C.foam; ctx.lineWidth = 3; ctx.strokeRect(-40, -45, 80, 90);
      if (t > a + 0.6 + i * 0.1) { ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.strokeRect(10, 20, 64, 40); }
      ctx.restore();
    }
    T(ctx, t, 960, 300, 'Across the country', q.country, 1e9);
  }
  // the wave seen from the side, chasing down the street at speed
  function chase(ctx, t, q, a) {
    const S = { grey: 0 };
    sky(ctx, t, S, 'jan');
    const scroll = (t - a) * 700;
    for (let i = -2; i < 40; i++) {
      const x = i * 260 - (scroll % (260 * 40)) , w = 200 + rand(i) * 50, h = 220 + rand(i + 40) * 200;
      if (x < -400 || x > W + 400) continue;
      rect(ctx, rand(i + 3) > 0.5 ? D.brick : D.brickDark, x, GY - h, w, h);
      rect(ctx, C.paper, x - 6, GY - h - 14, w + 12, 9);
      for (let wy = GY - h + 30; wy < GY - 60; wy += 64) for (let wx = x + 20; wx < x + w - 30; wx += 46) rect(ctx, C.rock, wx, wy, 22, 34);
    }
    rect(ctx, D.pave, -400, GY, W + 800, 400);
    ctx.fillStyle = D.street;
    for (let i = 0; i < 30; i++) ctx.fillRect(((i * 120 - scroll * 1.2) % 3600 + 3600) % 3600 - 400, GY + 140, 60, 8);
    // two people running ahead of the wave
    const wx = 860 + 30 * Math.sin(t * 2);
    [[1300, 0], [1580, 1]].forEach(([x0, k]) => {
      const x = x0 - (t - a) * (90 + k * 40);
      person(ctx, x, GY + 60, 130, k ? C.red : D.steel, 0.4 + 0.4 * Math.sin(t * 14 + k), 1);
    });
    ctx.fillStyle = D.molLit;
    ctx.beginPath(); ctx.moveTo(-400, H + 200);
    for (let x = -400; x <= wx + 90; x += 10) {
      const d = wx - x;
      const h = d < 0 ? 240 * Math.max(0, 1 + d / 90) : 120 + 140 * Math.exp(-d / 260) + 10 * Math.sin(x * 0.03 + t * 8);
      ctx.lineTo(x, GY + 60 - h);
    }
    ctx.lineTo(wx + 90, H + 200); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 14; i++) {
      const u = (t * 1.6 + i / 14) % 1;
      circle(ctx, D.molLit, wx + 40 + u * 120 + rand(i) * 40, GY - 160 - Math.sin(u * Math.PI) * 80 + rand(i + 8) * 60, 10 - u * 6);
    }
    T(ctx, t, wx - 30, GY - 190, '35 mph', q.miles - 0.3, 1e9);
  }

  // ---------- shot list: [cue phrase, nth, draw(ctx, t, q, a) or street options, fade-in?] ----------
  const STREET = (mode, fx, fy, z, extra, shake) => ({ mode, fx, fy, z, extra, shake });
  const SHOTS = [
    ['on january', STREET('jan', 900, 560, 1.0, (c, t, S) => { T(c, t, 270, 430, 'Boston, 1919', q0.year, q0.byHarbor); T(c, t, 560, 600, 'North End', q0.northEnd, q0.byHarbor); })],
    ['by the harbor stood', STREET('jan', 760, 560, 1.3, (c, t) => T(c, t, TANK.x, GY - TANK.h - 30, '50 feet tall', q0.fifty, q0.holding))],
    ['holding more than', STREET('jan', 720, 620, 1.75, (c, t) => T(c, t, TANK.x, GY - TANK.h + 60, '2.3 million gallons', q0.million, q0.pumpA))],
    ["the molasses wasn't", STREET('jan', 1380, 640, 1.35, (c, t, S, deckY) => T(c, t, 1800, deckY - 120, 'Molasses ship', q0.pumpA + 0.3, q0.turned))],
    ['it was turned into', (c, t, q) => distill(c, t, q)],
    ['and much of that', (c, t, q) => munitions(c, t, q)],
    ['the tank had been built', STREET('1915', 760, 560, 1.2, (c, t) => T(c, t, TANK.x, GY - TANK.h * 0.72 - 60, '1915', q0.fourYears, q0.manInCharge)), true],
    ['the man in charge', STREET('1915', 980, 640, 1.9, (c, t) => {
      const flip = prog(t, q0.blueprint - 0.2, q0.blueprint + 0.4);
      person(c, 1000, GY, 125, C.night, 0.55, -1);
      c.save(); c.translate(960, GY - 76); c.rotate(Math.PI * flip); rect(c, C.paper, -40, -28, 80, 56); rect(c, C.sea, -32, -20, 40, 6); rect(c, C.sea, -32, -6, 60, 4); c.restore();
      T(c, t, 1000, GY - 130, 'Treasurer', q0.treasurer, q0.noOne);
      T(c, t, 960, GY - 76, 'Not an engineer', q0.engineer, q0.noOne);
    })],
    ['and no one ever tested', STREET('1915', 900, 640, 1.45, (c, t) => { hose(c); T(c, t, 1055, GY - 70, 'Water test: none', q0.tested, q0.leaked - 0.2); })],
    ['and it leaked', (c, t, q, a) => wall(c, t, q, 'leak', a)],
    ['so the company painted', (c, t, q, a) => wall(c, t, q, 'paint', a)],
    ['kids from the neighborhood', (c, t, q, a) => wall(c, t, q, 'kids', a)],
    ['that january had been', (c, t, q) => thermo(c, t, q, 'cold'), true],
    ['but on the', (c, t, q) => thermo(c, t, q, 'rise')],
    ['a ship had just', STREET('jan', 1150, 620, 1.25, (c, t) => T(c, t, TANK.x, GY - TANK.h - 20, 'Nearly full', q0.full, q0.halfPast))],
    ['just after half past', STREET('jan', 760, 560, 1.15, (c, t) => { T(c, t, 300, 420, '12:40 pm', q0.halfPast, q0.rivets); T(c, t, TANK.x, GY - TANK.h - 20, 'Rumble', q0.rumble, q0.rivets); })],
    ['it was the rivets', (c, t, q, a) => wall(c, t, q, 'rivets', a), false, 'popping'],
    ['then the tank burst', STREET('jan', 760, 600, 1.1, (c, t) => T(c, t, TANK.x - 40, GY - 320, '25 feet high', q0.feetHigh, q0.rolled), 'burst')],
    ['rolled through the streets', (c, t, q, a) => chase(c, t, q, a)],
    ['it snapped the steel', STREET('jan', 1220, 640, 1.5, (c, t) => T(c, t, 1220, 600, 'Elevated railway', q0.elevated, q0.trainComing), 'snapped')],
    ['a train was coming', STREET('jan', 1520, 570, 1.5, (c, t, S) => T(c, t, (S.train ?? 1440) + 75, 520, 'Stopped in time', q0.stopped, q0.knocked))],
    ['it knocked a firehouse', STREET('jan', 1260, 680, 1.6, (c, t) => T(c, t, 1260, GY - 220, 'Firehouse', q0.firehouse, q0.picked), 'knocked')],
    ['it picked up wagons', STREET('jan', 1320, 700, 1.6, (c, t) => T(c, t, 1380, GY - 150, 'Wagons and horses', q0.wagons, q0.worst - 0.2))],
    ['then came the worst', (c, t, q) => thermo(c, t, q, 'cool')],
    ['people who survived', STREET('jan', 1180, 690, 1.7, (c, t) => T(c, t, 1180, GY - 140, 'Stuck', q0.stuck, q0.sailors))],
    ['sailors from a', STREET('jan', 1450, 680, 1.25, (c, t, S, deckY) => T(c, t, 1800, deckY - 140, 'Training ship', q0.training, q0.rescuers))],
    ['rescuers waded through', STREET('jan', 1220, 680, 1.6, (c, t) => T(c, t, 1300, GY - 160, 'Waist deep', q0.syrup, q0.died - 0.2))],
    ['21 people died', STREET('jan', 900, 600, 1.0, (c, t) => { T(c, t, 700, 560, '21 died', q0.died, q0.cleanup); T(c, t, 1100, 520, '150 hurt', q0.hurt, q0.cleanup); })],
    ['the cleanup took', STREET('jan', 1400, 680, 1.2, (c, t) => T(c, t, 1640, GY - 40, 'Fireboats', q0.fireboats, q0.stayedBrown - 0.4))],
    ['and the harbor stayed', STREET('jan', 1700, 760, 1.4, (c, t) => T(c, t, 1700, GY + 120, 'Brown until summer', q0.stayedBrown, q0.blamed))],
    ['the company blamed', (c, t, q, a) => newspaper(c, t, q, a)],
    ['but after years', (c, t, q) => court(c, t, q)],
    ['because of the flood', (c, t, q, a) => blueprint(c, t, q, 'plain', a)],
    ['engineers to check', (c, t, q, a) => blueprint(c, t, q, 'stamp', a)],
    ['rules like it', (c, t, q, a) => spread(c, t, q, a)],
    ['and people in the north', STREET('summer', 900, 560, 1.0, (c, t) => T(c, t, TANK.x, GY - 40, 'Decades later', q0.decades, 1e9)), true],
    ['on hot summer days', STREET('summer', 720, 640, 1.5)],
  ];
  let q0 = null;

  window.SCENE = {
    duration: (dur) => dur + 1.5,
    setup(words, dur) {
      const p = (s, n = 0) => phrase(words, s, n);
      const w = (s, n = 0) => VS.at(words, s, n, NaN);
      const q = {
        year: w('1919'), northEnd: p('north end'), byHarbor: p('by the harbor'), fifty: p('fifty feet'), holding: p('holding'), million: p('million gallons'),
        pumpA: p("the molasses wasn't") - 0.15, pumpAEnd: p('it was turned') - 0.15, turned: p('it was turned'), industrial: p('industrial alcohol'),
        muchOf: p('and much of'), explosives: p('explosives'), war: p('the war'), tankBuilt: p('the tank had been built'), fourYears: p('four years'),
        manInCharge: p('the man in charge'), treasurer: p('treasurer'), engineer: p('an engineer'), blueprint: p('a blueprint'), noOne: p('and no one'),
        tested: p('ever tested'), leaked: p('it leaked'), painted: p('painted'), cans: p('tin cans'),
        jumped: p('jumped'), pumpB: p('a ship had just') - 0.15, pumpBEnd: p('just after half') - 0.15, full: p('nearly full'),
        halfPast: p('just after half past'), rumble: p('deep rumble'), rivets: p('the rivets'), popping: p('popping'),
        burst: p('burst open'), feetHigh: p('feet high'), rolled: p('rolled through'), miles: p('miles an hour'),
        snapped: p('it snapped'), elevated: p('elevated railway'), trainComing: p('a train was coming'), stopped: p('stopped just in time'),
        knocked: p('it knocked'), firehouse: p('firehouse'), picked: p('it picked up'), wagons: p('wagons'), along: p('swept them along') + 0.6,
        worst: p('the worst part'), cooled: p('cooled'), thick: p('turned thick'), stuck: p('got stuck'), struggled: p('struggled'), sank: p('they sank'),
        sailors: p('sailors from'), training: p('training ship'), rescuers: p('rescuers waded'), syrup: p('syrup'),
        died: p('people died'), hurt: p('were hurt'), cleanup: p('the cleanup took'), fireboats: p('fireboats sprayed'), stayedBrown: p('stayed brown'),
        blamed: p('the company blamed'), anarchists: p('anarchists'), blown: p('blown up'), hearings: p('years of hearings'), court: p('a court found'),
        weak: p('too weak'), pay: p('had to pay'), requiring: p('requiring'), check: p('engineers to check'), sign: p('and sign'), country: p('the country'),
        decades: p('for decades'),
      };
      q0 = q;
      const end = dur + 1.5;
      const shots = SHOTS.map(([cue, spec, fade, shakeKey], i) => ({ i, a: Math.max(0, p(cue) - 0.15), spec, fade, shakeKey }));
      if (shots[0].a > 0) shots[0].a = 0;
      shots.forEach((s, i) => (s.b = i + 1 < shots.length ? shots[i + 1].a : end));
      const bad = shots.filter((s) => s.b - s.a > 7.2 || s.b - s.a < 2.4).map((s) => `shot ${s.i + 1} "${SHOTS[s.i][0]}" ${(s.b - s.a).toFixed(2)}s`);
      if (bad.length) console.warn('shot length outside 2.5-7 s:', bad.join('; '));
      q.shots = shots; q.end = end;
      return q;
    },
    draw(ctx, t, q) {
      const shots = q.shots;
      let s = shots[0];
      for (const x of shots) if (t >= x.a) s = x;
      const sp = s.spec;
      if (typeof sp === 'function') {
        const shakeAt = s.shakeKey ? q[s.shakeKey] : null;
        camera(ctx, t, s.a, s.b, W / 2, H / 2, shakeAt);
        sp(ctx, t, q, s.a);
      } else {
        camera(ctx, t, s.a, s.b, W / 2, H / 2, sp.shake ? q[sp.shake] : null);
        frame(ctx, sp.z, sp.fx, sp.fy);
        street(ctx, t, q, sp.mode, sp.extra);
      }
      // fades through night on time jumps, and out at the end
      let f = prog(t, q.end - 0.8, q.end, ease.linear);
      for (const x of shots) if (x.fade) f = Math.max(f, fadeAt(t, x.a));
      if (f > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = f; ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    },
  };
})();
