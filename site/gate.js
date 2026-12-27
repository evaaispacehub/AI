// One page per gateway: its business, the pages under it, and what has happened there.
const MARK = { learn: ['学', '#ffd23f'], use: ['用', '#ff8a3d'], find: ['找', '#ff4f81'], manage: ['管', '#b86bff'], invest: ['投', '#4d8dff'], talk: ['聊', '#25e0c8'] };
const KEYS = Object.keys(MARK), six = document.querySelector('.six'), page = document.querySelector('.page');
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
for (const k of KEYS) { const a = make('a', { href: `#${k}` }, make('b', { textContent: MARK[k][0] }), make('span', { textContent: WHEEL[k].work.map(w => w.name).join('、') })); a.style.setProperty('--c', MARK[k][1]); a.dataset.k = k; six.append(a); }
function show() {
  const key = KEYS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'learn', g = WHEEL[key], next = KEYS[(KEYS.indexOf(key) + 1) % 6];
  document.body.style.setProperty('--c', MARK[key][1]); document.title = `${lang === 'en' ? say(g.title) : g.title} · AI SPACEHUB`;
  six.querySelectorAll('a').forEach(a => { if (a.dataset.k === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const one = g.work.length === 1, seen = Object.values(EVENTS).flat().filter(e => e.gate === key), soon = seen.filter(e => e.href), past = seen.filter(e => e.photo).slice(0, 4);
  page.replaceChildren(
    make('section', { className: 'head' }, make('div', { className: 'seal', ariaHidden: 'true' }, make('i'), make('i'), make('i'), make('b', { textContent: MARK[key][0] })),
      make('div', {}, make('h1', { textContent: g.title }), make('p', { className: 'names' }, ...g.work.map(w => make('span', { textContent: w.name.replace('、', '、\u200b') }))), ...(one ? [make('p', { className: 'text', textContent: g.work[0].text })] : []), make('p', { className: 'act' }, make('a', { className: 'go', href: 'mailto:service@aispacehub.ai?subject=%E8%81%94%E7%B3%BB%E4%B8%8E%E5%90%88%E4%BD%9C', textContent: '洽谈合作' })))),
    ...g.work.map(w => make('section', { className: 'biz' }, ...(one ? [] : [make('div', {}, make('h2', { textContent: w.name }), make('p', { textContent: w.text }))]),
      ...(w.pages.length ? [make('ul', {}, ...w.pages.map(([t, line, to]) => make('li', {}, make('a', { href: `business/${to}/` }, make('b', { textContent: t }), make('span', { textContent: line })))))] : []))),
    ...(seen.length ? [make('section', { className: 'seen' }, make('h2', { textContent: '相关活动' }), make('ul', {},
      ...soon.map(e => make('li', { className: 'soon' }, make('a', { href: e.href }, make('small', { textContent: `${e.date}　${e.role}` }), make('b', { textContent: e.title })))),
      ...past.map(e => make('li', {}, make('a', { href: `events.html#e${e.id}` }, make('img', { src: e.photo, alt: '', loading: 'lazy' }), make('small', { textContent: `${e.date}　${e.role}` }), make('b', { textContent: e.title }))))),
      make('p', { className: 'act' }, make('a', { className: 'quiet', href: `events.html#${key}`, textContent: '看全部活动' })))] : []),
    make('a', { className: 'onward', href: `#${next}` }, make('span', { textContent: '下一个入口' }), make('b', { textContent: MARK[next][0] }), make('span', { textContent: `${WHEEL[next].title}：${WHEEL[next].work.map(w => w.name).join('、')}` })));
  page.lastChild.style.setProperty('--c', MARK[next][1]); scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', show); show();
