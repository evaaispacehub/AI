// Home page behaviour: theme, menu, event dates, search, photo viewer, old links.
const root = document.documentElement;
const zh = root.lang.startsWith('zh');
const say = (cn, en) => (zh ? cn : en);
const one = (sel, from = document) => from.querySelector(sel);
const all = (sel, from = document) => Array.from(from.querySelectorAll(sel));
const files = new URL('.', document.currentScript.src);

one('.theme').addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
  try { localStorage.setItem('sh-theme', dark ? 'dark' : 'light'); } catch { /* private window */ }
});

const menu = one('#menu');
const menuButton = one('.bar .menu');
function showMenu(open) {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => showMenu(!menu.classList.contains('open')));
menu.addEventListener('click', event => { if (event.target.closest('a')) showMenu(false); });
addEventListener('keydown', event => { if (event.key === 'Escape') showMenu(false); });

// A dated event says by itself that it has started or ended.
for (const plan of all('.plan[data-when]')) {
  const [start, end] = plan.dataset.when.split('/').map(Date.parse);
  const now = Date.now();
  if (now < start) continue;
  const over = now > end;
  plan.dataset.state = over ? 'ended' : 'ongoing';
  one('.plan-state', plan).textContent = over ? say('已结束', 'Ended') : say('正在进行', 'In progress');
  if (over) one('.plan-go', plan).hidden = true;
}

// Past events: search and role. Months before the two latest stay folded until asked for.
const archive = one('#archive');
const pastEvents = all('.past', archive);
const pastSearch = one('input[type="search"]', archive);
const earlier = one('.earlier', archive);
let only = null;
function siftPast() {
  const words = pastSearch.value.trim().toLowerCase();
  const role = one('input[name="role"]:checked', archive).value;
  let found = 0;
  for (const item of pastEvents) {
    const fits = (!role || item.dataset.role === role) && (!only || only.has(item)) && item.textContent.toLowerCase().includes(words);
    item.hidden = !fits;
    if (fits) found += 1;
  }
  for (const month of all('.month', archive)) month.hidden = !all('.past', month).some(item => !item.hidden);
  if (words || role || only) unfold();
  one('.none', archive).hidden = found > 0;
  one('output', archive).textContent = say(`${found} 场`, `${found} ${found === 1 ? 'event' : 'events'}`);
}
function unfold() {
  archive.classList.remove('brief');
  earlier.hidden = true;
}
archive.classList.add('brief');
earlier.addEventListener('click', unfold);
one('form', archive).addEventListener('submit', event => event.preventDefault());
one('form', archive).addEventListener('input', () => { only = null; siftPast(); });
siftPast();
// The atlas calls this with the events of one city.
window.showPast = (events, name) => {
  one('form', archive).reset();
  only = new Set(events);
  siftPast();
  one('output', archive).textContent = `${name} · ${one('output', archive).textContent}`;
  archive.scrollIntoView();
};

const notes = one('#notes');
const noteForm = one('form', notes);
noteForm.addEventListener('submit', event => event.preventDefault());
noteForm.addEventListener('input', () => {
  const words = one('input', noteForm).value.trim().toLowerCase();
  const kind = one('select', noteForm).value;
  let found = 0;
  for (const note of all('.note', notes)) {
    note.hidden = (kind && one('.note-kind', note).textContent !== kind) || !note.textContent.toLowerCase().includes(words);
    if (!note.hidden) found += 1;
  }
  one('.none', notes).hidden = found > 0;
});

const viewer = one('.viewer');
const picture = one('img', viewer);
let photos = [];
let place = 0;
function showPhoto(step) {
  place = (place + step + photos.length) % photos.length;
  picture.src = new URL(`p/${photos[place]}.jpg`, files);
  one('.viewer-turn span', viewer).textContent = `${place + 1} / ${photos.length}`;
}
picture.addEventListener('load', () => viewer.classList.toggle('long', picture.naturalHeight > picture.naturalWidth * 2));
archive.addEventListener('click', event => {
  const button = event.target.closest('.past-photo');
  if (!button) return;
  const item = button.closest('.past');
  const title = one('h4', item).textContent;
  photos = button.dataset.photos.split(' ');
  place = 0;
  one('b', viewer).textContent = picture.alt = title;
  one('.viewer-text p', viewer).textContent = one('h4 + p', item).textContent;
  one('.viewer-turn', viewer).hidden = photos.length < 2;
  showPhoto(0);
  viewer.showModal();
});
for (const button of all('[data-turn]', viewer)) button.addEventListener('click', () => showPhoto(Number(button.dataset.turn)));
one('.viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', event => {
  if (photos.length < 2) return;
  if (event.key === 'ArrowLeft') showPhoto(-1);
  if (event.key === 'ArrowRight') showPhoto(1);
});

one('.copy').addEventListener('click', async event => {
  const button = event.currentTarget;
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText('service@aispacehub.ai');
    button.textContent = say('已复制', 'Copied');
    setTimeout(() => { button.textContent = label; }, 1800);
  } catch { /* the address is next to the button */ }
});

// Links shared before this page was rebuilt, and links back from the business pages (#business-0 to #business-6).
const moved = { explore: 'business', past: 'archive', now: 'platform', talks: 'voices', eva: 'events', circle: 'circles', future: 'roadmap' };
function follow() {
  const name = location.hash.slice(1);
  const number = /^business-([0-6])$/.exec(name);
  if (number) {
    const item = all('.work-item')[number[1]];
    item.open = true;
    item.scrollIntoView({ behavior: 'instant' });
  } else if (moved[name]) {
    one(`#${moved[name]}`).scrollIntoView({ behavior: 'instant' });
  }
}
addEventListener('hashchange', follow);
addEventListener('load', follow);
