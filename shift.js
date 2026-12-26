// Where working time goes: every task is a band, as thick on the left as it is today
// and as thick on the right as it would be at the chosen AI level.
function Shift(box) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), GAP = 15, HEAD = 34;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  svg.setAttribute('role', 'img'); box.append(svg);
  let rows = [], raf = 0, last = 0, W = 0, tight = null;
  const make = (tag, cls, text) => { const n = document.createElementNS(NS, tag); n.setAttribute('class', cls); if (text) n.textContent = text; svg.append(n); return n; };
  const place = (n, x, y) => { n.setAttribute('x', x); n.setAttribute('y', y); };
  // a phone has no room for today's share next to the name, so it moves to the right as "was 14"
  function labels(x1) {
    for (const r of rows) {
      let name = r.name; const tail = tight ? '' : ` ${r.share}%`; r.task.textContent = name + tail;
      while (r.task.getComputedTextLength() > x1 - 12 && name.length > 8) { name = name.slice(0, -2).trimEnd(); r.task.textContent = name + '…' + tail; }
      r.word.textContent = tight ? `was ${r.share}` : r.way;
    }
  }
  function draw() {
    if (!W || !rows.length) return;
    const small = W < 640, S = small ? 4 : 3.7, right = small ? 104 : 128, x1 = small ? W * 0.6 : W * 0.46, x2 = W - right, bend = (x1 + x2) / 2;
    const thick = v => Math.max(3, v * S), base = v => Math.max(22, v * S), slot = v => Math.max(17, thick(v));
    const left = rows.reduce((s, r) => s + base(r.share) + GAP, 0), end = rows.reduce((s, r) => s + slot(r.now) + GAP, 0), H = HEAD + Math.max(left, end);
    let a = HEAD, b = HEAD + Math.max(0, (left - end) / 2);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    rows.forEach(r => {
      const h = base(r.share), k = thick(r.now), room = slot(r.now), y = b + (room - k) / 2;
      r.band.setAttribute('d', `M0 ${a}H${x1}C${bend} ${a} ${bend} ${y} ${x2} ${y}V${y + k}C${bend} ${y + k} ${bend} ${a + h} ${x1} ${a + h}H0Z`);
      place(r.task, 10, a + h / 2 + 5); place(r.num, x2 + 10, b + room / 2 + 10.5); place(r.word, x2 + (small ? 56 : 62), b + room / 2 + 5);
      const label = Math.round(r.now) + '%'; if (r.num.textContent !== label) r.num.textContent = label;
      a += h + GAP; b += room + GAP;
    });
    if (small !== tight) { tight = small; labels(x1); }
    place(svg.children[0], 0, 14); place(svg.children[1], x2 + 10, 14);
  }
  // critically damped, so a new AI level bends the bands from wherever they are now
  function tick(t) {
    const dt = Math.min(0.04, (t - last) / 1000); last = t; let live = false;
    for (const r of rows) for (let rest = dt; rest > 0; rest -= 1 / 240) { const h = Math.min(rest, 1 / 240); r.v += (169 * (r.to - r.now) - 26 * r.v) * h; r.now += r.v * h; }
    for (const r of rows) if (Math.abs(r.to - r.now) < 0.03 && Math.abs(r.v) < 0.2) { r.now = r.to; r.v = 0; } else live = true;
    draw(); raf = live ? requestAnimationFrame(tick) : 0;
  }
  new ResizeObserver(() => { W = box.clientWidth; draw(); }).observe(box);
  return {
    // list: [{ name, share, to }], shares in percent
    show(list, fresh) {
      if (fresh || list.length !== rows.length) {
        svg.replaceChildren(); make('text', 'head', 'Your time today'); make('text', 'head', 'With AI');
        tight = null; rows = list.map(t => ({ ...t, now: t.to, v: 0, band: make('path', 'band'), task: make('text', 'task', t.name), num: make('text', 'num'), word: make('text', 'word') }));
      }
      rows.forEach((r, i) => {
        r.to = list[i].to; const d = r.to - r.share, way = d < 0 ? 'less' : d > 0 ? 'more' : 'same';
        r.band.setAttribute('class', 'band ' + way); r.way = way; if (tight === false) r.word.textContent = way; if (calm.matches) r.now = r.to;
      });
      svg.setAttribute('aria-label', 'Share of working time, today and with AI. ' + rows.map(r => `${r.name}: ${r.share}% to ${r.to}%`).join('. '));
      draw(); if (!raf && rows.some(r => r.now !== r.to)) { last = performance.now(); raf = requestAnimationFrame(tick); }
    },
  };
}
