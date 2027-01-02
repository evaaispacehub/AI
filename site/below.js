// The lower part of the home page: research, interviews and partners, each with its newest items and a way in
{
  const t = pair => pair[lang === 'en' ? 1 : 0];
  $('.books').append(...PAPERS.map(bookCover));
  $('.latest ul').append(...NOTES.filter(n => n.own).slice(0, 3).map(n => make('li', {}, make('a', { href: `research.html#${n.id}` }, make('small', { textContent: t(n.date) }), make('b', { textContent: t(n.title) })))));
  $('.listen ul').append(...TALKS.slice(0, 4).map(e => make('li', {}, make('a', { href: e.url, target: '_blank', rel: 'noopener' },
    make('span', { className: 'cover' }, make('img', { src: e.img, alt: '', loading: 'lazy', width: 960, height: 540 }), make('i', { ariaHidden: 'true' })), make('span', { className: 'about' }, make('small', { textContent: `${t(e.who)} · ${e.min} ${lang === 'en' ? 'min' : '分钟'}` }), make('b', { textContent: t(e.title) }))))));
  logoRows($('.together .ribbon'));
}
