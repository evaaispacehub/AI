const $ = q => document.querySelector(q), t = pair => pair[lang === 'en' ? 1 : 0] ?? pair[0], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
const board = $('.board'), deal = $('.deal'), canvas = $('.board canvas'), g = canvas.getContext('2d'), at = { what: 0, where: 0 }, sides = { what: FIELDS, where: PLACES };
const ask = subject => ({ href: `mailto:service@aispacehub.ai?subject=${encodeURIComponent(subject)}` });

// Two sides to choose from: buttons on a wide screen, two menus on a phone
const buttons = {};
for (const [side, list] of Object.entries(sides)) {
  const menu = $(`.${side} select`);
  buttons[side] = list.map((x, i) => {
    const b = make('button', { type: 'button', onclick: () => pick(side, i) }, make('span', { textContent: t(x.name) })); if (x.hue) b.style.setProperty('--k', x.hue); else { b.classList.add(x.stage); b.append(make('small', { textContent: t(x.state) })); }
    $(`.${side} .opts`).append(b); menu.append(make('option', { value: i, textContent: t(x.name) })); return b;
  });
  menu.onchange = () => pick(side, +menu.value);
  $(`.${side} .opts`).addEventListener('keydown', e => { const by = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!by) return; e.preventDefault(); const n = (at[side] + by + list.length) % list.length; pick(side, n); buttons[side][n].focus(); });
}
function pick(side, i) {
  at[side] = i; buttons[side].forEach((b, j) => { b.ariaPressed = j === i; }); $(`.${side} select`).value = i;
  const f = FIELDS[at.what], p = PLACES[at.where]; board.style.setProperty('--k', f.hue);
  deal.replaceChildren(
    make('a', { className: `view ${p.stage}`, ...(p.event ? { href: `events.html#e${p.event}`, ariaLabel: lang === 'en' ? `See our event: ${t(p.name)}` : `看我们在这里的活动：${t(p.name)}` } : {}) }, ...(p.event ? [make('img', { src: `c/${String(p.event).padStart(2, 0)}.webp`, alt: '' })] : []), make('span', { textContent: t(p.photo || p.state) })),
    make('div', { className: 'body' }, make('h2', {}, make('span', { textContent: t(f.name) }), make('i', { textContent: '×' }), make('span', { textContent: t(p.name) })),
      make('dl', {}, make('div', {}, make('dt', { textContent: lang === 'en' ? 'What we can do together' : '可以一起做' }), make('dd', { textContent: t(f.text) })), make('div', {}, make('dt', { textContent: t(p.about || ['在这个地区的方向', 'Our focus in this region']) }), make('dd', { textContent: t(p.text) }))),
      make('a', { className: 'go', ...ask(`${lang === 'en' ? 'Partnership: ' : '合作：'}${t(f.name)} × ${t(p.name)}`), textContent: lang === 'en' ? 'Talk to us about this' : '就这个方向聊聊' })));
  burst = 1; if (!running) draw(0);
}

// Threads run from what, through us, to where
let w = 0, h = 0, threads = [], burst = 0, running = false, seen = false, before = 0;
function measure() {
  const r = board.getBoundingClientRect(), d = deal.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; canvas.width = w * ratio; canvas.height = h * ratio; g.setTransform(ratio, 0, 0, ratio, 0, 0);
  const wide = getComputedStyle($('.opts')).display !== 'none', mid = d.top - r.top + d.height / 2;
  threads = wide ? Object.entries(buttons).flatMap(([side, list]) => list.map((b, i) => { const q = b.getBoundingClientRect(), y = q.top - r.top + q.height / 2, gate = mid + (y - mid) * 0.34; return side === 'what' ? { side, i, a: [q.right - r.left, y], b: [d.left - r.left, gate] } : { side, i, a: [d.right - r.left, gate], b: [q.left - r.left, y] }; })) : [];
  if (!running) draw(0);
}
const point = ({ a, b }, k) => { const m = (a[0] + b[0]) / 2, n = 1 - k; return [n * n * n * a[0] + 3 * n * n * k * m + 3 * n * k * k * m + k * k * k * b[0], n * n * n * a[1] + 3 * n * n * k * a[1] + 3 * n * k * k * b[1] + k * k * k * b[1]]; };
function draw(now) {
  g.clearRect(0, 0, w, h); const hue = FIELDS[at.what].hue;
  for (const pass of [false, true]) for (const s of threads) {
    const on = at[s.side] === s.i; if (on !== pass) continue; const color = s.side === 'what' ? FIELDS[s.i].hue : on ? hue : '#fff', planned = s.side === 'where' && PLACES[s.i].stage === 'plan', m = (s.a[0] + s.b[0]) / 2;
    g.globalAlpha = on ? 1 : s.side === 'what' ? 0.4 : 0.26; g.strokeStyle = color; g.lineWidth = on ? 3 : 1.4; g.setLineDash(planned && !on ? [2, 6] : []); g.beginPath(); g.moveTo(...s.a); g.bezierCurveTo(m, s.a[1], m, s.b[1], ...s.b); g.stroke(); g.setLineDash([]);
    if (on) { g.globalAlpha = 0.18 + burst * 0.4; g.lineWidth = 12 + burst * 14; g.stroke(); }
    const n = on ? 6 : planned ? 0 : 1; g.fillStyle = on ? '#fff' : color; for (let i = 0; i < n; i++) { const k = (now / (on ? 1900 : 5200) + i / n + s.i * 0.37) % 1; g.globalAlpha = Math.sin(k * Math.PI); g.beginPath(); g.arc(...point(s, k), on ? 3.4 : 2.4, 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
}
function run(now) { if (!seen) { running = false; return; } burst = Math.max(0, burst - Math.min(0.05, (now - before) / 700)); before = now; draw(now); requestAnimationFrame(run); }
pick('what', 0); pick('where', 0); if (calm) burst = 0;
new ResizeObserver(measure).observe(board); new ResizeObserver(measure).observe(deal); document.fonts?.ready.then(measure);
if (!calm) new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !running) { running = true; requestAnimationFrame(run); } }).observe(board);

const emblem = ([file, width], alt) => make('img', { src: `site/logos/${file}`, alt, width, translate: false });
for (const p of PARTNERS) $('.rows').append(make('li', {}, make('i', {}, ...(p.logo ? [emblem(p.logo, '')] : [])), make('b', { textContent: t(p.name) }), make('span', { textContent: t(p.kind) }), make('p', { textContent: t(p.text) })));
// Two rows that drift in opposite directions
const ribbon = $('.ribbon'), half = Math.ceil(LOGOS.length / 2);
for (const list of [LOGOS.slice(0, half), LOGOS.slice(half)]) {
  const row = make('div'), names = make('ul', {}, ...list.map(([file, name, width]) => make('li', {}, emblem([file, width], name)))); row.append(names); ribbon.append(row);
  if (!calm) { const twin = names.cloneNode(true); twin.ariaHidden = 'true'; twin.querySelectorAll('img').forEach(i => { i.alt = ''; }); row.append(twin); }
}
