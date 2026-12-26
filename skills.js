// Skills molecule: the black body and the contour lines around it come from one distance field.
// The lavender choice is liquid inside that body: it drains from the old skill, runs through the necks as a bead,
// fills the new skill, and the landing sends one wave out through the lines.
function Molecule(canvas, onLit) {
  const ctx = canvas.getContext('2d'), CELL = 5, BLEED = 60, INK = '#171615', LINE = '#969593', AI = '#ab9dff'; // lines sit halfway between dark grey and the background
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), RINGS = [7, 13, 19, 25, 31, 38, 46, 55, 65, 76];
  let rings = RINGS, balls = [], swell = [], W = 0, H = 0, raf = 0, last = 0, down = -1, edge = 0, bulge = 10, wave = null, seen = calm.matches ? 1 : 0, opening = false;
  const head = { at: 0, v: 0 }, tail = { at: 0, v: 0 }; let goal = 0;
  const len = (x, y) => Math.sqrt(x * x + y * y); // Math.hypot is several times slower
  const lerp = (a, b, t) => a + (b - a) * t;
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
  // Every ball and every neck adds to one smooth sum, so no line can have a corner where two of them meet.
  // The blend gets wider away from the body, which rounds the outer lines the most.
  const part = new Float64Array(64);
  const blend = (n, m, k) => { let s = 0; for (let i = 0; i < n; i++) { const e = (m - part[i]) / k; if (e > -7) s += Math.exp(e); } return m - k * Math.log(s); };
  function body(x, y) {
    let m = 1e4, n = 0;
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i], px = x - b.x, py = y - b.y; let d = part[n++] = len(px, py) - b.r; if (d < m) m = d;
      if (!i) continue;
      const a = balls[i - 1], dx = b.x - a.x, dy = b.y - a.y, qx = x - a.x, qy = y - a.y, t = Math.max(0, Math.min(1, (qx * dx + qy * dy) / (dx * dx + dy * dy)));
      d = part[n++] = len(qx - dx * t, qy - dy * t) - 4 - swell[i]; if (d < m) m = d;
    }
    if (m > 150) return m; // past the last line
    const d = blend(n, m, 20); return d > 0 ? blend(n, m, 20 + d * 0.2) : d;
  }
  const along = u => { const n = balls.length, c = Math.max(0, Math.min(n - 1, u)), i = Math.min(Math.floor(c), Math.max(0, n - 2)), a = balls[i], b = balls[i + 1] || a; return { x: lerp(a.x, b.x, c - i), y: lerp(a.y, b.y, c - i) }; };
  // The old ball drains into a stream, the stream runs through the necks, and the new ball fills from where it came in.
  const bend = u => { let x = 0, y = 0; for (const s of [-0.2, -0.1, 0, 0.1, 0.2]) { const p = along(u + s); x += p.x / 5; y += p.y / 5; } return { x, y }; }; // turns inside a ball are round
  function drop() {
    const out = [], gap = head.at - tail.at, busy = Math.abs(gap) > 0.01 || balls.some((b, i) => i === goal && b.fill < 0.98);
    for (const b of balls) if (b.fill > 0.12) { const R = b.r - 5, off = R * 0.9 * Math.max(0, 1 - b.fill); out.push({ x: b.x + b.ox * off, y: b.y + b.oy * off, r: R * b.fill }); }
    if (busy) { const m = Math.ceil(Math.abs(gap) * 26); for (let k = 0; k <= m; k++) { const t = m ? k / m : 1; out.push({ ...bend(tail.at + gap * t), r: 5.5 + 9 * t ** 3 }); } }
    return out;
  }
  function draw() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W + BLEED + edge, H); ctx.translate(BLEED, 0);
    if (!balls.length) return;
    // the neck widens while the drop passes through it
    const full = (u, i) => Math.sin(Math.PI * Math.max(0, Math.min(1, u - i + 1)));
    swell = balls.map((_, i) => i ? bulge * Math.max(full(head.at, i), full(tail.at, i), Math.min(head.at, tail.at) <= i - 0.5 && Math.max(head.at, tail.at) >= i - 0.5 ? 1 : 0) : 0);
    const nx = Math.ceil((W + BLEED + edge) / CELL) + 1, ny = Math.ceil(H / CELL) + 1, f = new Float32Array(nx * ny), h = new Float32Array(nx * ny), g = new Float32Array(nx * ny).fill(99), wet = drop();
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = i * CELL - BLEED, y = j * CELL, d = f[j * nx + i] = body(x, y); let push = 0;
      if (wave && d > 0 && d < 120) { const q = (len(x - wave.x, y - wave.y) - wave.at) / 38; if (q > -3 && q < 3) push = wave.amp * Math.min(1, d / 14) * Math.exp(-q * q); }
      h[j * nx + i] = d - push; if (d > 12) continue;
      let w = 1e4; for (const c of wet) w = smin(w, len(x - c.x, y - c.y) - c.r, 10);
      g[j * nx + i] = Math.max(w, d + 5);
    }
    const walk = (field, i, j, level, fn) => {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [a * CELL - BLEED, b * CELL, field[b * nx + a] - level]), poly = [], cut = [];
      for (let k = 0; k < 4; k++) {
        const p = c[k], q = c[(k + 1) % 4];
        if (p[2] < 0) poly.push(p);
        if (p[2] < 0 !== q[2] < 0) { const t = p[2] / (p[2] - q[2]), s = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; poly.push(s); cut.push(s); }
      }
      fn(poly, cut);
    };
    const shape = () => ({ solid: new Path2D(), edge: new Path2D() }), black = shape(), wash = shape(), lines = new Path2D(), out = rings.map(r => r * (1 - (1 - seen) ** 4));
    const fillCell = (s, i, j) => (poly, cut) => {
      if (!cut.length && poly.length) s.solid.rect(i * CELL - BLEED - 0.4, j * CELL - 0.4, CELL + 0.8, CELL + 0.8);
      else if (poly.length) { poly.forEach((p, n) => n ? s.edge.lineTo(p[0], p[1]) : s.edge.moveTo(p[0], p[1])); s.edge.closePath(); }
    };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const at = j * nx + i, v = f[at], v1 = f[at + 1], v2 = f[at + nx], v3 = f[at + nx + 1], lo = Math.min(v, v1, v2, v3);
      if (lo < 0) { walk(f, i, j, 0, fillCell(black, i, j)); if (g[j * nx + i] < CELL * 2) walk(g, i, j, 0, fillCell(wash, i, j)); }
      const l0 = h[at], l1 = h[at + 1], l2 = h[at + nx], l3 = h[at + nx + 1], near = Math.min(l0, l1, l2, l3), far = Math.max(l0, l1, l2, l3);
      for (const r of out) if (near < r && far >= r) walk(h, i, j, r, (_, cut) => {
        for (let n = 0; n + 1 < cut.length; n += 2) { lines.moveTo(cut[n][0], cut[n][1]); lines.lineTo(cut[n + 1][0], cut[n + 1][1]); }
      });
    }
    const paint = (s, color) => { ctx.fillStyle = ctx.strokeStyle = color; ctx.lineWidth = 0.8; ctx.fill(s.solid); ctx.fill(s.edge); ctx.stroke(s.edge); };
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; // the lines take on the colour of the choice around it, and the glow travels with the bead
    const p = along(head.at), glow = ctx.createRadialGradient(p.x, p.y, 60, p.x, p.y, 210); glow.addColorStop(0, AI); glow.addColorStop(0.25, AI); glow.addColorStop(1, LINE);
    ctx.strokeStyle = glow; ctx.lineWidth = 1; ctx.stroke(lines);
    paint(black, INK);
    for (const b of balls) if (b.knownK > 0.01) { ctx.globalAlpha = b.knownK; ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 5, 0, 7); ctx.fillStyle = '#d3d2cf'; ctx.fill(); ctx.globalAlpha = 1; }
    paint(wash, AI);
    // a name turns dark once the liquid is under it
    balls.forEach((b, i) => onLit(i, b.fill > 0.55));
  }
  // Springs and easing run on elapsed time, so the flow is the same on 60 and 120 Hz screens.
  function tick(now) {
    const dt = Math.min(0.04, Math.max(0, (now - last) / 1000)); last = now; raf = 0; let live = false;
    const ease = (b, key, to, speed, min) => { const d = to - b[key]; if (calm.matches || Math.abs(d) < min) b[key] = to; else { b[key] += d * (1 - Math.exp(-dt * speed)); live = true; } };
    const pouring = !calm.matches && balls.some((b, i) => i !== goal && b.fill > 0.12); // the stream lets go once the old ball is nearly empty
    for (const [s, speed] of [[head, 13], [tail, 15]]) {
      if (s === tail && pouring) { s.v = 0; live = true; continue; }
      for (let left = dt; left > 0; left -= 1 / 240) { const h = Math.min(left, 1 / 240); s.v += (speed * speed * (goal - s.at) - 2 * speed * s.v) * h; s.at += s.v * h; }
      if (calm.matches || (Math.abs(goal - s.at) < 0.003 && Math.abs(s.v) < 0.03)) { s.at = goal; s.v = 0; } else live = true;
    }
    balls.forEach((b, i) => {
      const here = i === goal && Math.abs(head.at - i) < 0.4, to = here ? 1 : 0, speed = here ? 13 : 15, damp = here ? 0.7 : 1;
      if (calm.matches) { b.fill = to; b.fv = 0; }
      else {
        for (let left = dt; left > 0; left -= 1 / 240) { const h = Math.min(left, 1 / 240); b.fv += (speed * speed * (to - b.fill) - 2 * damp * speed * b.fv) * h; b.fill += b.fv * h; }
        if (Math.abs(to - b.fill) < 0.003 && Math.abs(b.fv) < 0.03) { b.fill = to; b.fv = 0; } else live = true;
        if (b.fill < 0.2) b.rang = false; else if (here && !b.rang && b.fill > 0.5) { b.rang = true; wave = { x: b.x, y: b.y, t: 0, at: 0, amp: 0 }; }
      }
      // liquid leaves towards the next skill and comes in from the previous one
      const to2 = balls[i + (i === goal ? b.side : Math.sign(goal - i))], L = to2 && to2 !== b ? len(to2.x - b.x, to2.y - b.y) : 0, k = b.fill < 0.02 ? 1 : 1 - Math.exp(-dt * 20);
      if (L) { b.ox += ((to2.x - b.x) / L - b.ox) * k; b.oy += ((to2.y - b.y) / L - b.oy) * k; }
      const pass = i === goal ? 0 : Math.max(0, 1 - 2.5 * Math.abs(head.at - i)); // a ball grows as it fills, and swallows a passing bead
      ease(b, 'r', (b.base + 9 * Math.max(0, b.fill) + 5 * pass) * (i === down ? 0.96 : 1), i === down ? 26 : 14, 0.15); ease(b, 'knownK', b.known ? 1 : 0, 18, 0.02);
    });
    if (wave) { wave.t += dt; const u = wave.t / 0.95; if (u >= 1) wave = null; else { wave.at = 60 + wave.t * 520; wave.amp = 12 * (1 - u) ** 1.5 * Math.min(1, u * 8); live = true; } }
    if (opening && seen < 1) { seen = Math.min(1, seen + dt / 0.9); live = true; }
    draw(); if (live) raf = requestAnimationFrame(tick);
  }
  const aim = i => { if (i !== goal && balls[i]) balls[i].side = Math.sign(head.at - i) || Math.sign(goal - i); goal = i; };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  return {
    layout(skills, w, h, selected) {
      const same = balls.length === skills.length, old = same ? balls : null;
      W = w; H = h; const dpr = Math.min(2, devicePixelRatio || 1);
      const n = skills.length, tall = W < 640; edge = tall ? 16 : 0; bulge = tall ? 5 : 10; // on a phone the rings run to the screen edge
      canvas.width = (W + BLEED + edge) * dpr; canvas.height = H * dpr; canvas.style.width = W + BLEED + edge + 'px'; // same scale as the names on top
      const k = tall ? 0.85 : Math.min(1, W / 760);
      rings = RINGS.map(r => tall ? r : r * k);
      const size = s => (50 + s.demand / 100 * 42) * k, left = size(skills[0]) + 9 + rings.at(-1) - 24, right = size(skills[n - 1]) + 9 + rings.at(-1) + 12; // the last ring stays inside, clear of the text
      balls = skills.map((s, i) => {
        const u = n > 1 ? i / (n - 1) : 0.5, r = size(s);
        const x = tall ? W * (W < 480 ? (i % 2 ? 0.74 : 0.26) : i % 2 ? 0.69 : 0.31) : left + u * (W - left - right);
        const y = tall ? 165 + u * (H - 330) : H * (i % 2 ? 0.68 : 0.32) + Math.sin(i * 2.4) * 18;
        return { x, y, r: old ? old[i].r : r, base: r, known: false, knownK: 0, fill: old ? old[i].fill : +(i === selected), fv: 0, ox: 0, oy: 0, side: 0, rang: true };
      });
      wave = null; aim(selected); if (!same) { head.at = tail.at = goal; head.v = tail.v = 0; }
      draw(); wake(); return balls.map(b => ({ x: b.x, y: b.y, r: b.base }));
    },
    mark(selected, known) { aim(selected); balls.forEach((b, i) => { b.known = known(i); }); wake(); },
    // the first time it is on screen, the lines spread out from the body
    open() { opening = true; wake(); },
    press(i) { if (i !== down) { down = i; wake(); } },
  };
}
