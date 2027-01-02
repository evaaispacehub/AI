const $ = q => document.querySelector(q), t = pair => pair[lang === 'en' ? 1 : 0];
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
$('.papers').append(...PAPERS.map(p => { const book = bookCover(p); return make('article', {}, book, make('div', {}, make('h2', { textContent: t(p.title) }), make('p', { textContent: t(p.ask) }), make('a', { className: 'go', href: book.getAttribute('href'), textContent: t(p.join) }))); }));

// Notes open in a reader
const read = $('.read');
const lists = [[false, '研究专题'], [true, '现场观察']].map(([own, name]) => make('div', {}, make('h3', { textContent: name }), make('ul', {}, ...NOTES.map((n, i) => [n, i]).filter(([n]) => n.own === own).map(([n, i]) =>
  make('li', {}, make('button', { type: 'button', onclick: () => open(i) }, make('time', { textContent: t(n.date) }), make('span', {}, make('b', { textContent: t(n.title) }), make('small', { textContent: t(n.text) })), make('i', { textContent: '+', ariaHidden: 'true' })))))));
$('.lists').append(...lists);
function open(i) {
  const n = NOTES[i], body = make('div', { className: 'body' }); body.innerHTML = t(n.body);
  const next = NOTES[i + 1]; history.replaceState(null, '', `#${n.id}`);
  read.replaceChildren(make('button', { type: 'button', className: 'shut', textContent: '关闭', onclick: () => read.close() }), ...(n.img ? [make('img', { src: n.img, alt: '' })] : []),
    make('article', {}, make('small', { textContent: `${t(n.kind)} · ${t(n.date)}` }), make('h3', { id: 'read-title', textContent: t(n.title) }), make('p', { className: 'first', textContent: t(n.text) }), body),
    ...(next ? [make('button', { type: 'button', className: 'after', onclick: () => open(i + 1) }, make('small', { textContent: '下一篇' }), make('b', { textContent: t(next.title) }))] : []));
  if (!read.open) read.showModal(); read.scrollTop = 0; read.querySelector('.shut').focus({ preventScroll: true });
}
read.addEventListener('click', e => { if (e.target === read) read.close(); });
read.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
const fromHash = () => { const i = NOTES.findIndex(n => `#${n.id}` === location.hash); if (i >= 0) open(i); }; addEventListener('hashchange', fromHash); fromHash();
