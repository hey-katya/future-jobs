// All 158 roles from the report as one ridge: a line per role, from jobs displaced (down) to jobs created (up).
function Outlook(box, onRead) {
  const NS = 'http://www.w3.org/2000/svg', roles = [...WEF_ROLES].sort((a, b) => a[3] - b[3]);
  const svg = document.createElementNS(NS, 'svg'); box.append(svg);
  let marks = [], bars = [], hover = -1, xAt = () => 0;
  const make = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text) n.textContent = text; svg.append(n); return n; };
  const sign = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%';
  function draw() {
    const W = box.clientWidth; if (!W) return;
    const small = W < 640, rows = small ? 26 : 24, left = small ? 0 : 52, top = 16 + (marks.length + 0.4) * rows, plot = small ? 250 : 310, H = top + plot + 14;
    const step = (W - left) / roles.length, y = v => top + (46 - v) / (46 + 32) * plot; xAt = i => left + (i + 0.5) * step;
    svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    for (const v of [40, 20, 0, -20]) { make('path', { d: `M${left} ${y(v)}H${W}`, class: v ? 'grid' : 'zero' }); if (!small) make('text', { x: 0, y: y(v) + 4, class: 'axis' }, sign(v)); }
    const at = new Map(marks.map((m, n) => [m, n]));
    bars = roles.map((r, i) => { const own = at.get(r[0]); return make('path', { d: `M${xAt(i)} ${y(r[1])}V${y(-r[2])}`, class: 'bar' + (own === 0 ? ' own' : own ? ' near' : ''), 'stroke-width': own === undefined ? Math.max(1, step * 0.34) : Math.max(3, step * 0.6) }); });
    roles.forEach((r, i) => make('circle', { cx: xAt(i), cy: y(r[3]), r: at.has(r[0]) ? 5 : Math.min(2, step * 0.4), class: at.get(r[0]) === 0 ? 'dot own' : 'dot' }));
    // labels sit in rows above the ridge, the leftmost on the lowest row so the leaders do not cross text
    const order = marks.map(m => roles.findIndex(r => r[0] === m)).filter(i => i >= 0).sort((a, b) => a - b);
    const row = n => top - 14 - (order.length - 1 - n) * rows, own = i => roles[i][0] === marks[0] ? ' own' : '';
    order.forEach((i, n) => make('path', { d: `M${xAt(i)} ${row(n) + 7}V${y(roles[i][1]) - 5}`, class: 'lead' + own(i) }));
    order.forEach((i, n) => {
      const x = xAt(i), value = ' ' + sign(roles[i][3]); let name = roles[i][0];
      const t = make('text', { y: row(n), class: 'name' + own(i) }, name + value), wide = () => t.getComputedTextLength();
      while (wide() > W && name.length > 8) { name = name.slice(0, -2).trimEnd(); t.textContent = name + '…' + value; }
      t.setAttribute('x', Math.max(0, Math.min(W - wide(), x > W * 0.5 ? x + 3 - wide() : x - 3)));
    });
  }
  const point = i => { bars[hover]?.classList.remove('hover'); hover = i; bars[i]?.classList.add('hover'); };
  const pick = e => { const b = svg.getBoundingClientRect(), i = roles.findIndex((_, n) => xAt(n) + (xAt(1) - xAt(0)) / 2 > e.clientX - b.left); if (i !== hover && i >= 0) { point(i); onRead(roles[i]); } };
  svg.addEventListener('pointermove', pick); svg.addEventListener('pointerdown', pick);
  svg.addEventListener('pointerleave', () => { point(-1); onRead(null); });
  new ResizeObserver(draw).observe(box); document.fonts?.ready.then(draw);
  return { sign, show(list, label) { marks = list; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); draw(); svg.querySelectorAll('.name,.lead,.own,.near').forEach(n => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease' })); } };
}
