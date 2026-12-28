const CITIES = [
  ['singapore', '新加坡', 1.3, 103.85, 1, 1, '总部所在地', ['双总部与合规落地', 'global/singapore-dual-hq'], ['新加坡数据中心与算力市场', 'compute/singapore']],
  ['kuala-lumpur', '吉隆坡', 3.14, 101.69, 1, 1, '联合创始人 Doris 在这里', ['泛亚本地渠道与生态对接', 'global/asia-channels'], ['马来西亚数据中心与算力市场', 'compute/malaysia'], ['马来西亚 AIGC 视频大师课', 'education/aigc-masterclass']],
  ['jakarta', '雅加达', -6.2, 106.85, 1, 1, '', ['泛亚本地渠道与生态对接', 'global/asia-channels'], ['印尼与泰国数据中心市场', 'compute/indonesia-thailand']],
  ['bangkok', '曼谷', 13.75, 100.5, 1, 1, '', ['泛亚本地渠道与生态对接', 'global/asia-channels'], ['印尼与泰国数据中心市场', 'compute/indonesia-thailand']],
  ['manila', '马尼拉', 14.6, 120.98, 1, 1, '', ['泛亚本地渠道与生态对接', 'global/asia-channels']],
  ['tokyo', '东京', 35.68, 139.69, 1, 1, '', ['Global AI GTM 全球渠道网络', 'global/ai-gtm'], ['日本数据中心与算力市场', 'compute/japan']],
  ['shenzhen', '深圳', 22.54, 114.06, 1, 1, '', ['Easy Global 全球出海中枢', 'global/easy-global'], ['中国智能算力市场', 'compute/china']],
  ['hong-kong', '香港', 22.3, 114.17, 1, 0, ''],
  ['chengdu', '成都', 30.57, 104.07, 1, 0, '', , ['中国智能算力市场', 'compute/china']],
  ['dubai', '迪拜', 25.2, 55.27, 1, 1, '', ['Global AI GTM 全球渠道网络', 'global/ai-gtm']],
  ['sydney', '悉尼', -33.87, 151.21, 1, 1, '', , ['澳大利亚数据中心与算力市场', 'compute/australia']],
  ['new-york', '纽约', 40.7, -74, 1, 0, '', , ['美国数据中心与算力市场', 'compute/united-states']],
  ['shanghai', '上海', 31.23, 121.47, 0, 1, '', ['Easy Global 全球出海中枢', 'global/easy-global'], ['中国智能算力市场', 'compute/china']],
  ['beijing', '北京', 39.9, 116.4, 0, 1, '', ['Easy Global 全球出海中枢', 'global/easy-global'], ['中国智能算力市场', 'compute/china']],
  ['hangzhou', '杭州', 30.27, 120.15, 0, 0, '', ['Easy Global 全球出海中枢', 'global/easy-global'], ['中国智能算力市场', 'compute/china']],
  ['guangzhou', '广州', 23.13, 113.26], ['xian', '西安', 34.34, 108.94], ['dalian', '大连', 38.91, 121.6], ['nanning', '南宁', 22.82, 108.32],
  ['seoul', '首尔', 37.57, 126.98, 0, 0, '', , ['韩国数据中心与算力市场', 'compute/south-korea']],
  ['osaka', '大阪', 34.69, 135.5, 0, 0, '', , ['日本数据中心与算力市场', 'compute/japan']],
  ['ho-chi-minh', '胡志明市', 10.82, 106.63, 0, 1, '', ['泛亚本地渠道与生态对接', 'global/asia-channels'], ['越南数据中心与算力市场', 'compute/vietnam']],
  ['hanoi', '河内', 21.03, 105.85, 0, 0, '', , ['越南数据中心与算力市场', 'compute/vietnam']],
  ['riyadh', '利雅得', 24.7, 46.7], ['melbourne', '墨尔本', -37.8, 144.96, 0, 0, '', , ['澳大利亚数据中心与算力市场', 'compute/australia']], ['auckland', '奥克兰', -36.85, 174.76],
  ['munich', '慕尼黑', 48.14, 11.58, 0, 0, '', , ['德国数据中心与算力市场', 'compute/germany']], ['london', '伦敦', 51.5, -0.13],
  // regional sessions of an online event: the mark stands for the region, not for a place we have been to
  ['online-europe', '欧洲线上会场', 50, 15, 1, 1, 'HerSpace 线上大会的分会场，我们提供宣发支持'], ['online-north-america', '北美线上会场', 48, -98, 1, 1, 'HerSpace 线上大会的分会场，我们提供宣发支持'], ['online-australia', '澳洲线上会场', -25, 134, 1, 1, 'HerSpace 线上大会的分会场，我们提供宣发支持'],
].map(([id, zh, lat, lon, route, main, note, find, use, learn]) => {
  const online = id.startsWith('online-'), events = EVENTS[online ? 'online' : id] || [], pages = { find, use, learn };
  return { id, zh, online, lat, lon, route, main, note, events, pages, gates: GATE_KEYS.filter(g => events.some(e => e.gate === g) || pages[g]) };
});
const $ = q => document.querySelector(q);
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
const panel = $('.panel'), stage = $('.hero'), chips = $('.gates');
let gate = null, filter = null;

const globe = makeGlobe(stage, {
  cities: CITIES,
  frame(w, h, picked) {
    if (w < 860) return picked ? { x: w / 2, y: Math.min(h * 0.27, 250), r: w * 0.86 } : { x: w * 0.56, y: h - w * 0.62, r: w * 0.58 };
    const r = Math.min(h * 0.5, w * 0.36); return picked ? { x: w * 0.69, y: h * 0.52, r: r * 1.42 } : { x: w * 0.7, y: h * 0.53, r };
  },
  clear: ([x, y, x2, y2], w, h) => w < 860 ? !globe.picked && y < h - w * 1.2 : x < w * (globe.picked ? 0.42 : 0.4) || y < 70 || y2 > h - 20 || (y2 > h - 56 && x2 > w - 320),
  onPick: c => pick(c), onGate: g => show(g),
});

function pick(c, push = true) {
  if (!c && !globe.picked) return;
  const best = c && (filter && c.gates.includes(filter) ? filter : (c.events.find(e => e.href) || c.events[0] || {}).gate || c.gates[0] || 'talk');
  if (c && filter) sift(filter);
  globe.pick(c, best); document.body.classList.toggle('open', !!c); panel.inert = !c; $('.intro').inert = !!c;
  if (push) try { history.pushState(null, '', c ? `#${c.id}` : location.pathname + location.search); } catch { /* the panel works without history */ }
  if (!c) return;
  $('.panel h2').textContent = c.zh;
  $('.panel .count').textContent = c.online ? c.note : [c.events.length ? `${c.events.length} 场活动` : '还没有办过活动，可以先从合作谈起', c.note].filter(Boolean).join('，');
  $('.tabs').replaceChildren(...GATE_KEYS.map(g => { const b = make('button', { type: 'button', onclick: () => show(g) }, gateSign(g)); b.dataset.g = g; b.style.setProperty('--c', GATES[g][1]); b.classList.toggle('has', c.gates.includes(g)); return b; }));
  show(best); if (push) $('.panel h2').focus({ preventScroll: true });
}
function show(g) {
  const c = globe.picked; gate = g; globe.gate(g); panel.style.setProperty('--c', GATES[g][1]);
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g));
  $('.panel .line').textContent = `${WHEEL[g].title}：${WHEEL[g].work.map(w => w.name).join('、')}`; const list = c.events.filter(e => e.gate === g), page = c.pages[g];
  $('.found').replaceChildren(...list.slice(0, 4).map(e => {
    const text = make('span', {}, make('small', { textContent: `${e.date}　${e.role}` }), make('b', { textContent: e.title }));
    const inner = e.photo ? [make('img', { src: e.photo, alt: '', loading: 'lazy' }), text] : [text];
    return make('li', e.href ? { className: 'soon' } : {}, make('a', { href: e.href || `events.html#e${e.id}` }, ...inner));
  }), make('li', { className: 'page' }, make('a', page ? { href: `business/${page[1]}/` } : { href: `gate.html#${g}` }, make('span', {}, make('small', { textContent: '业务介绍' }), make('b', { textContent: page ? page[0] : WHEEL[g].work[0].name })))));
  $('.all').hidden = !c.events.some(e => !e.href); $('.all').href = `events.html#${c.online ? 'past' : c.id}`; $('.all').textContent = list.length > 4 ? `还有 ${list.length - 4} 场，看全部活动` : '看全部活动'; $('.found').scrollTop = 0;
}
function sift(g) { filter = filter === g ? null : g; globe.filter(filter); chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === filter)); const n = CITIES.filter(c => !c.online && c.gates.includes(filter)).length; $('.hint').textContent = filter ? `${WHEEL[filter].title}：${n} 个城市亮起，点一个看详情` : '拖动旋转，点击城市看详情'; }
for (const g of GATE_KEYS) { const b = make('button', { type: 'button', onclick: () => sift(g) }, gateSign(g)); b.dataset.g = g; b.setAttribute('aria-pressed', 'false'); b.style.setProperty('--c', GATES[g][1]); chips.append(b); }
$('.close').onclick = () => pick(null); addEventListener('keydown', e => { if (e.key === 'Escape') pick(null); });
// links shared before this home page: the sections now have pages of their own
const MOVED = { business: '#now', explore: '#now', platform: '#now', events: 'events.html', eva: 'events.html', hackathon: 'events.html', archive: 'events.html#past', past: 'events.html#past', talks: 'interviews.html', voices: 'interviews.html', notes: 'interviews.html#notes', about: 'about.html', faq: 'about.html', roadmap: 'about.html', future: 'about.html', partners: 'partners.html' };
['manage', 'find', 'use', 'learn', 'invest', 'talk', 'find'].forEach((g, i) => { MOVED[`business-${i}`] = `gate.html#${g}`; });
const old = () => { const to = MOVED[location.hash.slice(1)]; if (to) location.replace(to); }; addEventListener('hashchange', old); old();
const fromHash = () => pick(CITIES.find(c => c.id === location.hash.slice(1)) || null, false); addEventListener('popstate', fromHash); if (location.hash) fromHash();
if (location.search.includes('still')) window.test = { globe, pick: id => pick(CITIES.find(c => c.id === id) || null, false), sift, show };

makeWheel($('.wheel'), $('.gate-info'), { enter: key => `gate.html#${key}` });
