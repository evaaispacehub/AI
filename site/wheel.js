// The six gateways as a wheel: point at one, it lights up and shows the business behind it.
// first: the gateway lit at the start (none keeps what is already in `info`). enter: link to the page of a gateway.
function makeWheel(wheel, info, { first = null, enter = null } = {}) {
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  let on = null, hold = false, mouse = false, turn = 0, before = 0, seen = false;
  const beam = el('i', { className: 'beam' }), core = el('div', { className: 'core' }, el('img', { src: 'a/logo-full.svg', alt: 'AI SPACEHUB' })), arm = [];
  wheel.append(el('i', { className: 'ring outer' }), el('i', { className: 'ring inner' }), beam, core);
  GATE_KEYS.forEach((key, i) => {
    const b = el('button', { type: 'button', className: 'orb' }, el('b', { textContent: GATES[key][0] }), el('span', { textContent: WHEEL[key].en }));
    b.style.setProperty('--c', GATES[key][1]); b.onclick = () => { if (enter && mouse) location.href = enter(key); else pick(key); }; b.onfocus = () => { if (b.matches(':focus-visible')) pick(key); };
    b.onpointerenter = e => { if (e.pointerType === 'mouse') { pick(key); } }; b.onpointerdown = e => { mouse = e.pointerType === 'mouse'; }; b.onkeydown = () => { mouse = true; }; wheel.append(b); arm.push({ key, b, a: i * 60 - 90 });
  });
  wheel.onpointerenter = () => { hold = true; }; wheel.onpointerleave = () => { hold = false; };
  function pick(key) {
    if (on === key) return; on = key; const g = WHEEL[key];
    for (const el2 of [wheel, info]) el2.style.setProperty('--c', GATES[key][1]);
    arm.forEach(q => { q.b.classList.toggle('on', q.key === key); q.b.setAttribute('aria-pressed', q.key === key); }); place();
    info.replaceChildren(el('div', { className: 'gate-body' }, el('p', { className: 'gate-name' }, el('b', { textContent: g.title }), el('span', { textContent: g.titleEn })),
      ...g.work.map(w => el('div', { className: 'work' }, el('h3', { textContent: w.name }), el('p', { textContent: w.line }),
        ...(!enter && w.pages.length ? [el('p', { className: 'pages' }, ...w.pages.map(([t, , to]) => el('a', { textContent: t, href: `business/${to}/` })))] : []))),
      el('p', { className: 'act' }, el('a', { className: 'go', href: `gate.html#${key}`, textContent: `进入“${g.title}”` }))));
  }
  function place() {
    const r = wheel.clientWidth * 0.33; beam.hidden = !on;
    for (const q of arm) { const a = (q.a + turn) * Math.PI / 180; q.b.style.transform = `translate(-50%,-50%) translate(${(Math.cos(a) * r).toFixed(1)}px,${(Math.sin(a) * r).toFixed(1)}px)`; if (q.key === on) { beam.style.width = `${r}px`; beam.style.transform = `rotate(${q.a + turn}deg)`; } }
  }
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(wheel); new ResizeObserver(place).observe(wheel); if (first) pick(first);
  if (!calm) (function loop(at) { const dt = Math.min(0.05, (at - before) / 1000); before = at; if (seen && !hold && !wheel.contains(document.activeElement)) { turn += dt * 4; place(); } requestAnimationFrame(loop); })(0);
}
