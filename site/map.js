// The map: every field is a dotted land that grows around the guests who live there
const chart = (() => {
  const map = $('.map'), canvas = $('.map canvas'), g = canvas.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, keys = Object.keys(TOPIC);
  const find = n => TALKS.find(e => e.no === n); let slim = false, w = 0, h = 0, dots = [], over = '', chosen = '', mouse = null, card = null, seen = false;
  $('.shelf .lead p').textContent = lang === 'en' ? `${GUESTS.length} guests in ${keys.length} fields. Tap a guest for their interviews, or a field to see only that field.` : `${GUESTS.length} 位嘉宾，${keys.length} 个领域。点嘉宾看访谈，点领域名称只看这一类。`;

  const lands = keys.map(key => {
    const n = TALKS.filter(e => e.gate === key).length, el = make('button', { type: 'button', className: 'land', ariaPressed: 'false' }, make('span', { textContent: TOPIC[key][0] }), make('small', { textContent: n, ariaHidden: 'true' }));
    el.style.setProperty('--k', TOPIC[key][1]); el.onclick = () => choose(chosen === key ? '' : key); hover(el, key); map.append(el); return { key, el };
  });
  for (const p of GUESTS) {
    const first = find(p.talks[0]); p.name ??= first.who; p.role ??= first.role;
    p.el = make('button', { type: 'button', className: 'pin', ariaExpanded: 'false' }, make('img', { src: `interviews/guests/${p.id}.jpg`, alt: '', width: 72, height: 72 }), make('span', { textContent: t(p.name).replace(/ \(.+\)/, '') }));
    p.el.style.setProperty('--k', TOPIC[p.land][1]); p.el.onclick = () => (card?.guest === p ? shut() : show(p)); hover(p.el, p.land); map.append(p.el);
  }
  const next = make('a', { className: 'next-guest', href: 'mailto:service@aispacehub.ai?subject=%E8%AE%BF%E8%B0%88%E5%98%89%E5%AE%BE' }, make('b', { textContent: '下一位聊谁？' }), make('span', { textContent: '推荐访谈嘉宾' })); map.append(next);
  function hover(el, key) { el.addEventListener('pointerenter', () => { over = key; draw(); }); el.addEventListener('pointerleave', () => { over = ''; draw(); }); }

  function place() {
    w = map.clientWidth; h = map.clientHeight; slim = w < 900; const at = p => (slim ? p.slim : p.wide), ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = w * ratio; canvas.height = h * ratio; g.setTransform(ratio, 0, 0, ratio, 0, 0);
    const put = (el, x, y) => { el.style.left = `${x}px`; el.style.top = `${y}px`; };
    for (const p of GUESTS) { [p.x, p.y] = [at(p)[0] * w / 100, at(p)[1] * h / 100]; put(p.el, p.x, p.y); }
    next.x = at(NEXT)[0] * w / 100; next.y = at(NEXT)[1] * h / 100; put(next, next.x, next.y);
    const reach = slim ? 58 : Math.max(72, w * 0.074);
    for (const l of lands) { const own = GUESTS.filter(p => p.land === l.key), xs = own.map(p => p.x); put(l.el, Math.min(w - l.el.offsetWidth / 2, Math.max(l.el.offsetWidth / 2, (Math.min(...xs) + Math.max(...xs)) / 2)), Math.max(22, Math.min(...own.map(p => p.y)) - reach * (slim ? 1.06 : 0.86))); }
    // a dot belongs to the nearest land; where two lands are equally near there is sea
    dots = []; const gap = slim ? 7 : 8.5, homes = [...GUESTS, { land: '', x: next.x, y: next.y }];
    for (let row = 0, y = gap; y < h; y += gap * 0.866, row++) for (let x = row % 2 ? gap : gap / 2; x < w; x += gap) {
      const wave = 1 + 0.16 * Math.sin(x / 31 + Math.sin(y / 23) * 1.7) + 0.13 * Math.sin(y / 19 - x / 47), pull = {};
      for (const p of homes) { const far = Math.hypot((x - p.x) / 1.12, y - p.y - 12) / (reach * wave); pull[p.land] = (pull[p.land] || 0) + Math.exp(-far * far); }
      const [first, second] = Object.entries(pull).sort((a, b) => b[1] - a[1]); if (first[1] < 0.34 || second[1] > first[1] * 0.62) continue;
      dots.push({ x, y, land: first[0], deep: Math.min(1, (first[1] - 0.34) / 0.4) });
    }
    if (card) set(); draw();
  }
  function draw(now = 0) {
    if (!w) return; g.clearRect(0, 0, w, h); const lit = over || chosen, groups = new Map();
    for (const d of dots) {
      let light = 0.3 + d.deep * 0.3 + 0.2 * Math.sin(now / 1500 + d.x / 70 - d.y / 95); if (lit) light = d.land === lit ? light + 0.35 : light * 0.45;
      if (mouse) light += 0.7 * Math.max(0, 1 - Math.hypot(d.x - mouse.x, d.y - mouse.y) / 110); if (!d.land) light *= 0.55;
      const step = Math.max(1, Math.min(8, Math.round(light * 8))), id = `${d.land}|${step}`; if (!groups.has(id)) groups.set(id, []); groups.get(id).push(d);
    }
    for (const [id, list] of groups) { const [land, step] = id.split('|'); g.globalAlpha = step / 8; g.fillStyle = land ? TOPIC[land][1] : '#fff'; g.beginPath(); for (const d of list) { const r = (slim ? 1.5 : 1.9) + step * 0.08; g.moveTo(d.x + r, d.y); g.arc(d.x, d.y, r, 0, 7); } g.fill(); }
    // guests who shared an episode
    GUESTS.forEach((a, i) => GUESTS.slice(i + 1).forEach(b => {
      if (!a.talks.some(n => b.talks.includes(n))) return; const on = card && (card.guest === a || card.guest === b);
      g.globalAlpha = on ? 1 : 0.6; g.strokeStyle = '#fff'; g.lineWidth = on ? 2.5 : 1.5; g.setLineDash([2, 7]); g.lineCap = 'round'; g.lineDashOffset = -now / 90; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2 + (a.y - b.y) * 0.12, (a.y + b.y) / 2, b.x, b.y); g.stroke(); g.setLineDash([]);
    })); g.globalAlpha = 1;
  }

  function show(p) {
    shut(); const rows = p.talks.map(find).sort((a, b) => b.no - a.no);
    const box = make('div', { className: 'who-card', role: 'group', ariaLabel: t(p.name) }, make('h3', { textContent: t(p.name) }), make('p', { textContent: t(p.role) }),
      make('ul', {}, ...rows.map(e => make('li', {}, make('a', { href: e.url, ...out }, t(e.title), make('small', { textContent: `${e.site === 'YouTube' ? 'YouTube' : '小红书'} · ${e.min} ${lang === 'en' ? 'min' : '分钟'}` }))))), make('button', { type: 'button', ariaLabel: '关闭嘉宾信息', textContent: '×', onclick: () => { shut(); p.el.focus(); } }));
    p.el.after(box); p.el.ariaExpanded = 'true'; card = { guest: p, box }; set(); draw();
    const low = box.getBoundingClientRect().bottom - innerHeight; if (low > -16) scrollBy({ top: low + 24, behavior: still ? 'auto' : 'smooth' });
  }
  function set() {
    const { guest: p, box } = card, side = slim ? 0 : 58; if (slim) { box.style.top = `${p.y + 62}px`; return; }
    box.style.left = `${p.x + side + 340 > w ? p.x - side - 340 : p.x + side}px`; box.style.top = `${Math.max(0, Math.min(h - box.offsetHeight, p.y - 60))}px`;
  }
  function shut() { if (!card) return; card.box.remove(); card.guest.el.ariaExpanded = 'false'; card = null; draw(); }
  function choose(key) {
    shut(); chosen = key; for (const l of lands) { l.el.ariaPressed = l.key === key; l.el.classList.toggle('off', !!key && l.key !== key); } for (const p of GUESTS) p.el.classList.toggle('off', !!key && p.land !== key); pick(key); draw();
  }

  map.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = map.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; }); map.addEventListener('pointerleave', () => { mouse = null; draw(); });
  document.addEventListener('click', e => { if (card && !e.target.closest('.who-card,.pin')) shut(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && card) { const { guest } = card; shut(); guest.el.focus(); } });
  new ResizeObserver(place).observe(map); document.fonts?.ready.then(place); let last = 0;
  const run = now => { if (!seen) return; if (now - last > 40) { last = now; draw(now); } requestAnimationFrame(run); };
  if (!still) new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(run); }).observe(map);
  pick(''); return { choose };
})();
