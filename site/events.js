const $ = q => document.querySelector(q), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
const HUE = { learn: '#ffd23f', use: '#ff8a3d', find: '#ff4f81', manage: '#b86bff', invest: '#4d8dff', talk: '#25e0c8' };

const hosts = keys => make('ul', { className: 'hosts' }, ...keys.map(key => make('li', {}, emblem(key, 0.8))));
document.querySelectorAll('[data-hosts]').forEach(el => el.append(hosts(el.dataset.hosts.split(' '))));
// tickets count the days, and leave once the event is over
document.querySelectorAll('.ticket').forEach(el => {
  const now = Date.now(), days = Math.ceil((new Date(el.dataset.start) - now) / 864e5);
  if (now > new Date(el.dataset.end)) el.remove(); else el.querySelector('em').textContent = days > 0 ? `还有 ${days} 天` : '今天';
});

// The wall: we stand inside a curve of photos. pos is the column in front of us.
const wall = $('.wall'), sky = $('.sky'), months = $('.months'), picks = $('.picks'), cities = $('.sift select');
let gate = '', city = '', pos = 0, goal = 0, speed = 0, last = 0, cols = 0, rows = 3, size = 270, held = null, moved = 0, shown = [], awake = false, open = -1;
const pics = [...PAST].reverse().map(e => {
  const el = make('button', { type: 'button', className: 'pic' }, ...(e.photos.length ? [make('img', { src: e.cover, alt: '', loading: 'lazy', draggable: false })] : []), make('span', {}, make('small', { textContent: `${e.when}　${e.where}` }), make('b', { textContent: e.title })));
  el.style.setProperty('--k', HUE[e.gate]); sky.append(el); const p = { e, el, x: 0, y: 0, a: 0, tx: 0, ty: 0, ta: 1 };
  el.onclick = () => { if (moved < 8) view(shown.indexOf(p)); }; el.onfocus = () => { if (el.matches(':focus-visible')) { go(p.tx); } }; return p;
});
const tags = [...new Set(pics.map(p => p.e.month))].map(m => {
  const el = make('div', { className: 'tag', textContent: `${m} 月` }), b = make('button', { type: 'button', textContent: `${m} 月` }); sky.append(el); months.append(b);
  const q = { m, el, b, x: 0, tx: 0, a: 0, ta: 1 }; b.onclick = () => go(q.mid); return q;
});
function lay(jump) {
  const w = wall.clientWidth, small = w < 700; rows = small ? 2 : 3; size = small ? 218 : Math.min(300, w * 0.2, Math.max(205, (innerHeight - 410) / 1.92)); wall.style.setProperty('--h', `${Math.round(rows * (size * 0.64 + 14) + 120)}px`);
  shown = pics.filter(p => (!gate || p.e.gate === gate) && (!city || p.e.city === city)); let x = 0;
  // few photos: fewer rows, larger pictures
  const less = shown.length < 5 ? 1 : shown.length < 11 ? 2 : 3; if (less < rows) { size = Math.min(w * 0.74, size * (small ? 1.35 : less === 1 ? 1.75 : 1.35)); rows = less; }
  sky.style.setProperty('--w', `${size}px`); const step = size * 0.64 + 14; for (const p of pics) p.ta = 0;
  for (const q of tags) {
    const own = shown.filter(p => p.e.month === q.m), n = Math.ceil(own.length / rows); q.ta = own.length ? 1 : 0; q.b.disabled = !own.length; if (!own.length) continue;
    own.forEach((p, i) => { const c = Math.floor(i / rows); p.tx = x + c; p.ty = (i % rows - (rows - 1) / 2) * step + 22; p.ta = 1; });
    q.tx = x; q.mid = x + (n - 1) / 2; q.ty = -(rows * step) / 2 - 12; x += n + 0.35;
  }
  cols = Math.max(0, x - 1.35); if (jump) for (const p of [...pics, ...tags]) { p.x = p.tx; p.y = p.ty; p.a = p.ta; }
  for (const p of pics) p.el.tabIndex = p.ta ? 0 : -1; go(goal); paint(); wake();
}
const edge = () => { const v = Math.min(cols / 2, wall.clientWidth / size / 2.4 - 0.5); return Math.max(0, v); };
function go(to) { const m = edge(); goal = Math.min(cols - m, Math.max(m, to)); speed = 0; wake(); }
function paint() {
  const R = Math.max(760, wall.clientWidth * 0.72), arc = (size + 16) / R;
  const put = (el, x, y, a) => { const t = (x - pos) * arc, out = Math.abs(t) > 1.15 || a < 0.02; el.style.visibility = out ? 'hidden' : 'visible'; if (out) return; el.style.opacity = a; el.style.transform = `translate3d(${(Math.sin(t) * R).toFixed(1)}px,${y.toFixed(1)}px,${((1 - Math.cos(t)) * R * 0.8).toFixed(1)}px) rotateY(${(-t).toFixed(4)}rad) scale(${(0.6 + 0.4 * a).toFixed(3)})`; };
  for (const p of pics) put(p.el, p.x, p.y, p.a); for (const q of tags) put(q.el, q.x, q.ty || 0, q.a);
  let near = null; for (const q of tags) if (q.ta && (!near || Math.abs(q.mid - pos) < Math.abs(near.mid - pos))) near = q; for (const q of tags) { q.b.classList.toggle('at', q === near); if (q === near) q.b.setAttribute('aria-current', 'true'); else q.b.removeAttribute('aria-current'); }
}
function wake() { if (!awake) { awake = true; last = performance.now(); requestAnimationFrame(run); } }
function run(at) {
  const dt = Math.min(0.05, (at - last) / 1000), k = calm ? 1 : 1 - Math.exp(-dt * 7); last = at; let busy = !!held;
  if (!held && Math.abs(speed) > 0.05) { goal += speed * dt; speed *= Math.exp(-dt * 3.2); const m = edge(); goal = Math.min(cols - m, Math.max(m, goal)); busy = true; }
  pos += (goal - pos) * (held ? 1 : k); if (Math.abs(goal - pos) > 0.002) busy = true;
  for (const p of [...pics, ...tags]) { for (const [v, t] of [['x', 'tx'], ['y', 'ty'], ['a', 'ta']]) if (p[t] !== undefined && p[v] !== p[t]) { p[v] = (p[v] || 0) + (p[t] - (p[v] || 0)) * k; if (Math.abs(p[t] - p[v]) < 0.004) p[v] = p[t]; else busy = true; } }
  paint(); if (busy) requestAnimationFrame(run); else awake = false;
}
wall.onpointerdown = e => { if (e.button) return; held = { x: e.clientX, goal: pos, at: e.timeStamp, was: e.clientX }; goal = pos; moved = 0; speed = 0; };
addEventListener('pointermove', e => {
  if (!held) return; const d = e.clientX - held.x; moved = Math.max(moved, Math.abs(d)); if (moved > 8) wall.classList.add('held');
  const m = edge(), to = held.goal - d / (size + 16); goal = Math.min(cols - m + 0.3, Math.max(m - 0.3, to)); const dt = (e.timeStamp - held.at) / 1000; if (dt > 0.008) { speed = speed * 0.5 - (e.clientX - held.was) / (size + 16) / dt * 0.5; held.at = e.timeStamp; held.was = e.clientX; } wake();
});
const drop = e => { if (!held) return; if (e.type === 'pointercancel' || e.timeStamp - held.at > 90 || moved < 8) speed = 0; held = null; wall.classList.remove('held'); if (moved >= 8) { speed = Math.max(-14, Math.min(14, speed)); const m = edge(); if (goal < m || goal > cols - m) go(goal); } wake(); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
wall.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); go(goal + e.deltaX / size); } }, { passive: false });
wall.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && e.target === wall) { e.preventDefault(); go(goal + d); } };

// filters
const chip = (key, text) => { const b = make('button', { type: 'button', textContent: text, onclick: () => { gate = gate === key ? '' : key; mark(); lay(); } }); b.dataset.g = key; if (key) b.style.setProperty('--k', HUE[key]); picks.append(b); };
const mark = () => { picks.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === gate)); if (gate) $('.voyage').style.setProperty('--c', HUE[gate]); else $('.voyage').style.removeProperty('--c'); cities.value = city; };
chip('', '全部'); for (const g of Object.keys(HUE)) if (PAST.some(e => e.gate === g)) chip(g, WHEEL[g].title);
const names = new Map([['', '全部城市']]); for (const e of PAST) if (e.city) names.set(e.city, e.where); for (const [v, n] of names) cities.append(make('option', { value: v, textContent: n })); cities.onchange = () => { city = cities.value; if (city && !pics.some(p => p.e.city === city && (!gate || p.e.gate === gate))) gate = ''; mark(); lay(); };

// one event, up close
const shot = $('.shot');
function view(i) {
  if (!shown[i]) return; open = i; const e = shown[i].e, big = make('img', { alt: '' }), row = make('div', { className: 'thumbs' });
  const face = k => { big.src = `p/${e.photos[k]}.jpg`; row.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-pressed', n === k)); };
  if (e.photos.length > 1) e.photos.forEach((p, k) => row.append(make('button', { type: 'button', ariaLabel: `照片 ${k + 1}`, onclick: () => face(k) }, make('img', { src: `p/${p}.jpg`, alt: '' }))));
  const info = make('div', { className: 'info' }, make('small', { textContent: `${e.when}　${e.role}` }), make('h3', { id: 'shot-title', textContent: e.title }), make('p', { textContent: e.text }), make('p', { textContent: [e.where, ...e.place].join(' · ') }));
  if (HOSTS[e.id]) info.append(make('h4', { textContent: '主办与合作方' }), hosts(HOSTS[e.id]));
  if (e.credit) info.append(make('p', { className: 'credit', textContent: e.credit }));
  if (e.links) info.append(make('p', { className: 'links' }, ...e.links.map(([href, n]) => make('a', { href, target: '_blank', rel: 'noopener', textContent: n }))));
  if (e.more) { const d = make('details', {}, make('summary', { textContent: '完整介绍' })), body = make('div'); body.innerHTML = e.more; d.append(body); info.append(d); }
  const turn = (d, n) => make('button', { type: 'button', textContent: n, disabled: !shown[i + d], onclick: () => { view(i + d); go(shown[i + d].tx); } });
  shot.replaceChildren(make('div', { className: 'ways' }, turn(-1, '上一场'), turn(1, '下一场'), make('button', { type: 'button', textContent: '关闭', onclick: () => shot.close() })), ...(e.photos.length ? [make('div', { className: 'big' }, big), ...(e.photos.length > 1 ? [row] : [])] : [make('div', { style: 'height:60px' })]), info);
  if (e.photos.length) face(0); if (!shot.open) shot.showModal(); shot.scrollTop = 0;
}
shot.onclick = e => { if (e.target === shot) shot.close(); }; shot.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && shown[open + d]) view(open + d); };

// arriving with #singapore, #e44 or #learn
function arrive() {
  const h = location.hash.slice(1); if (!h || h === 'next') return; const one = pics.find(p => `e${p.e.id}` === h);
  if (names.has(h)) { city = h; gate = ''; } else if (HUE[h]) { gate = h; city = ''; } else if (one) { gate = city = ''; } else if (h !== 'past') return;
  mark(); lay(); $('#past').scrollIntoView({ behavior: 'instant' }); if (one) { go(one.tx); view(shown.indexOf(one)); }
}
mark(); lay(true); pos = goal = cols; go(cols); pos = goal; paint();
// first look: sail from the first month to the latest
if (!calm && !location.hash) { pos = edge(); paint(); const io = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; io.disconnect(); const from = pos, to = cols - edge(), t0 = performance.now(); goal = pos; (function sail(at) { if (held || goal !== pos && Math.abs(goal - pos) > 1) return; const t = Math.min(1, (at - t0) / 3600), s = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; pos = goal = from + (to - from) * s; paint(); if (t < 1) requestAnimationFrame(sail); })(t0); }, { threshold: 0.4 }); io.observe(wall); }
addEventListener('hashchange', arrive); arrive(); let width = wall.clientWidth; new ResizeObserver(() => { if (wall.clientWidth !== width) { width = wall.clientWidth; lay(); } }).observe(wall);
