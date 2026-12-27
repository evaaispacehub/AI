const $ = q => document.querySelector(q), t = pair => pair[lang === 'en' ? 1 : 0];
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
const TOPIC = { found: ['创业者', '#ffd23f'], pay: ['AI 与支付', '#ff6b8f'], invest: ['投资人', '#5b97ff'], mind: ['研究者与教育', '#c07bff'], field: ['产业与算力', '#25e0c8'] };
const out = { target: '_blank', rel: 'noopener' }, watch = e => e.site === 'YouTube' ? '在 YouTube 观看' : '在小红书观看';
const stage = $('.stage'), wave = $('.wave'), tape = $('.tape'), line = [...TALKS].reverse();
let at = line.length - 1, topic = '';

// The tape: one group of bars per episode, one bar per minute
let seed = 7; const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const spots = line.map((e, i) => {
  const el = make('button', { type: 'button', ariaLabel: `${lang === 'en' ? 'No.' : '第'} ${e.no}${lang === 'en' ? '' : ' 期'} · ${t(e.title)}` });
  const bars = make('span'); el.style.flexGrow = e.min; el.style.setProperty('--k', TOPIC[e.gate][1]); el.style.setProperty('--m', e.min);
  for (let m = 0; m < e.min; m++) { const b = make('i'), swell = Math.sin(Math.PI * (m + 0.7) / (e.min + 0.4)); b.style.setProperty('--h', (0.16 + swell * (0.34 + rand() * 0.5)).toFixed(3)); b.style.setProperty('--d', `${(-rand() * 1.4).toFixed(2)}s`); bars.append(b); }
  el.append(bars, make('small', { textContent: e.no })); el.onclick = () => tune(i, true);
  el.onpointerenter = p => { if (p.pointerType === 'mouse') tune(i); }; wave.append(el); return el;
});
wave.addEventListener('keydown', k => {
  const by = { ArrowLeft: -1, ArrowRight: 1 }[k.key]; if (!by) return; k.preventDefault(); step(by); spots[at].focus({ preventScroll: true });
});
function step(by) { let i = at + by; while (line[i] && topic && line[i].gate !== topic) i += by; if (line[i]) tune(i, true); }
function tune(i, move) {
  if (i !== at || !stage.firstChild) {
    at = i; const e = line[i], from = document.activeElement?.dataset.by;
    const some = by => line.some((x, j) => (j - i) * by > 0 && (!topic || x.gate === topic));
    const arrow = (by, label) => { const b = make('button', { type: 'button', ariaLabel: label, textContent: by < 0 ? '←' : '→', disabled: !some(by), onclick: () => step(by) }); b.dataset.by = by; return b; };
    const cover = make('a', { className: 'cover', href: e.url, ...out, tabIndex: -1 }, make('img', { src: e.img, alt: '', width: 960, height: 540 }), make('span', { ariaHidden: 'true' }));
    cover.setAttribute('aria-hidden', 'true');
    stage.style.setProperty('--k', TOPIC[e.gate][1]);
    stage.replaceChildren(cover, make('div', { className: 'about' },
      make('p', { className: 'no' }, make('b', { textContent: String(e.no).padStart(2, '0') }), make('span', {}, t(e.label), make('br'), `${e.date} · ${e.min} ${lang === 'en' ? 'min' : '分钟'}`)),
      make('h2', { textContent: t(e.title) }), make('p', { className: 'who' }, make('b', { textContent: t(e.who) }), make('span', { textContent: t(e.role) })), make('p', { className: 'gist', textContent: t(e.text) }),
      make('div', { className: 'act' }, make('a', { className: 'go', href: e.url, ...out, textContent: watch(e) }), make('div', { className: 'turn' }, arrow(-1, '上一期'), arrow(1, '下一期')))));
    if (from) (stage.querySelector(`[data-by="${from}"]:enabled`) || stage.querySelector('.turn button:enabled'))?.focus();
    spots.forEach((s, j) => { s.ariaPressed = j === i; s.tabIndex = j === i ? 0 : -1; });
  }
  if (move && tape.scrollWidth > tape.clientWidth) tape.scrollTo({ left: spots[i].offsetLeft + spots[i].offsetWidth / 2 - tape.clientWidth / 2, behavior: 'smooth' });
}
tune(at); tape.scrollLeft = 1e5;

// The shelf: covers that go straight to the video
const rack = $('.rack'), covers = TALKS.map(e => {
  const li = make('li', {}, make('a', { href: e.url, ...out }, make('span', { className: 'cover' }, make('img', { src: e.img, alt: '', loading: 'lazy', width: 960, height: 540 }), make('i', { textContent: `${e.min} ${lang === 'en' ? 'min' : '分钟'}` })), make('b', { textContent: t(e.title) }), make('small', { textContent: t(e.who) })));
  li.style.setProperty('--k', TOPIC[e.gate][1]); rack.append(li); return li;
});
rack.append(make('li', { className: 'join' }, make('a', { href: 'mailto:service@aispacehub.ai?subject=%E8%AE%BF%E8%B0%88%E5%98%89%E5%AE%BE' }, make('b', { textContent: '下一位聊谁？' }), make('span', { textContent: '推荐访谈嘉宾' }))));
for (const [key, name, hue, n] of [['', '全部', '#fff', TALKS.length], ...Object.entries(TOPIC).map(([k, [name, hue]]) => [k, name, hue, TALKS.filter(e => e.gate === k).length])]) {
  const b = make('button', { type: 'button', ariaPressed: !key }, make('span', { textContent: name }), make('small', { textContent: n })); b.style.setProperty('--k', hue); $('.picks').append(b);
  b.onclick = () => {
    topic = key; for (const o of $('.picks').children) o.ariaPressed = o === b;
    covers.forEach((li, i) => { li.hidden = !!key && TALKS[i].gate !== key; }); spots.forEach((s, i) => s.classList.toggle('dim', !!key && line[i].gate !== key));
    const keep = !key || line[at].gate === key ? at : line.findLastIndex(e => e.gate === key); at = -1; tune(keep, true);
  };
}

// Notes open in a reader
const read = $('.read'); let page = 0;
const lists = [[true, '现场观察'], [false, '研究专题']].map(([own, name]) => make('div', {}, make('h3', { textContent: name }), make('ul', {}, ...NOTES.map((n, i) => [n, i]).filter(([n]) => n.own === own).map(([n, i]) =>
  make('li', {}, make('button', { type: 'button', onclick: () => open(i) }, make('time', { textContent: t(n.date) }), make('span', {}, make('b', { textContent: t(n.title) }), make('small', { textContent: t(n.text) })), make('i', { textContent: '+', ariaHidden: 'true' })))))));
$('.lists').append(...lists);
function open(i) {
  page = i; const n = NOTES[i], body = make('div', { className: 'body' }); body.innerHTML = t(n.body);
  const next = NOTES[i + 1];
  read.replaceChildren(make('button', { type: 'button', className: 'shut', textContent: '关闭', onclick: () => read.close() }), ...(n.img ? [make('img', { src: n.img, alt: '' })] : []),
    make('article', {}, make('small', { textContent: `${t(n.kind)} · ${t(n.date)}` }), make('h3', { id: 'read-title', textContent: t(n.title) }), make('p', { className: 'first', textContent: t(n.text) }), body),
    ...(next ? [make('button', { type: 'button', className: 'after', onclick: () => open(i + 1) }, make('small', { textContent: '下一篇' }), make('b', { textContent: t(next.title) }))] : []));
  if (!read.open) read.showModal(); read.scrollTop = 0; read.querySelector('.shut').focus({ preventScroll: true });
}
read.addEventListener('click', e => { if (e.target === read) read.close(); });
