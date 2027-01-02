// Eva's page. No text in here, so both languages share this file.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const seen = (el, share, run) => new IntersectionObserver((list, o) => { if (list.some(x => x.isIntersecting)) { o.disconnect(); run(); } }, { threshold: share }).observe(el);

// first screen: sun, name and portrait shift by different amounts with the pointer
const hero = $('.hero');
if (!calm && matchMedia('(hover:hover)').matches) hero.addEventListener('pointermove', e => { hero.style.setProperty('--x', (e.clientX / innerWidth * 2 - 1).toFixed(3)); hero.style.setProperty('--y', (e.clientY / innerHeight * 2 - 1).toFixed(3)); });

// numbers count up once
const nums = $$('[data-n]');
if (!calm) seen($('.nums'), .5, () => { const start = performance.now(); (function step(now) { const p = Math.min(1, Math.max(0, (now - start) / 1300)), k = 1 - (1 - p) ** 4; for (const n of nums) n.textContent = Math.round(n.dataset.n * k); if (p < 1) requestAnimationFrame(step); })(start); });

// the route: the sun travels the arc to the chosen stop, and by itself once when it comes into view
const sky = $('.sky'), orb = $('.orb'), stops = $$('.path li'), line = $('.gone'), wide = matchMedia('(min-width:761px)');
let at = 0, from = 0, frame, tour;
const spot = i => { const r = sky.getBoundingClientRect(), b = $('button', stops[i]).getBoundingClientRect(); return wide.matches ? (i + .5) / 6 : b.top - r.top + 22; };
function put(t) {
  if (!wide.matches) { orb.style.left = ''; return; }
  const svg = line.ownerSVGElement.getBoundingClientRect(), x = (1 - t) ** 2 * 60 + 2 * t * (1 - t) * 600 + t * t * 1140, y = (1 - t) ** 2 * 340 - 2 * t * (1 - t) * 180 + t * t * 340;
  orb.style.left = `${x / 1200 * svg.width}px`; orb.style.top = `${y / 380 * svg.height}px`; line.style.transition = 'none'; line.style.strokeDashoffset = 1 - line.ownerSVGElement.arc(t);
}
{ // share of the arc's length at each t, so the bright line ends exactly at the sun
  const n = 200, len = [0], P = t => [(1 - t) ** 2 * 60 + 2 * t * (1 - t) * 600 + t * t * 1140, (1 - t) ** 2 * 340 - 2 * t * (1 - t) * 180 + t * t * 340];
  for (let i = 1; i <= n; i++) { const a = P((i - 1) / n), b = P(i / n); len[i] = len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]); }
  line.ownerSVGElement.arc = t => len[Math.round(t * n)] / len[n];
}
function go(i) {
  stops.forEach((li, j) => { li.classList.toggle('on', j === i); $('button', li).setAttribute('aria-pressed', j === i); }); at = i; cancelAnimationFrame(frame);
  if (!wide.matches) { orb.style.left = ''; orb.style.top = `${spot(i)}px`; return; }
  const to = spot(i), a = from, start = performance.now(); if (calm) { from = to; return put(to); }
  (function step(now) { const p = Math.min(1, Math.max(0, (now - start) / 900)), k = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2; from = a + (to - a) * k; put(from); if (p < 1) frame = requestAnimationFrame(step); })(start);
}
stops.forEach((li, i) => { const b = $('button', li); b.onclick = () => { clearInterval(tour); go(i); }; });
go(calm ? 5 : 0); addEventListener('resize', () => go(at));
if (!calm) seen(sky, .4, () => { tour = setInterval(() => { if (at >= 5) return clearInterval(tour); go(at + 1); }, 1500); });

// 100 dots, one lit per interview
const dots = $('.hundred'), DONE = 22, hue = ['#ffc21f', '#ff8a3d', '#ff4f81', '#b86bff', '#4d8dff'];
for (let i = 0; i < 100; i++) { const d = document.createElement('i'); if (i < DONE) { d.className = 'lit'; d.style.setProperty('--i', i); d.style.setProperty('--c', hue[Math.floor(i / DONE * 5)]); } dots.append(d); }
seen(dots, .5, () => dots.classList.add('on'));

// photos: drag with the mouse; touch and keys scroll natively
const reel = $('.reel'); let grab;
reel.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) grab = [e.clientX, reel.scrollLeft]; });
addEventListener('pointermove', e => { if (grab) { reel.classList.add('held'); reel.scrollLeft = grab[1] + grab[0] - e.clientX; } }); addEventListener('pointerup', () => { grab = null; reel.classList.remove('held'); });

// an event leaves the list when it is over
const soon = $('.soon'); for (const li of $$('li', soon)) if (Date.now() > Date.parse(li.dataset.end)) li.remove(); if (!$('li', soon)) soon.hidden = true;

$('#share').onclick = async e => { const b = e.currentTarget, was = b.dataset.was ||= b.textContent, here = $('link[rel=canonical]').href; try { await navigator.clipboard.writeText(here); b.textContent = b.dataset.done; } catch { b.textContent = 'eva.aispacehub.ai'; } setTimeout(() => { b.textContent = was; }, 1800); };
