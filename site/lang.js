// Two languages. English opens first; the button at the top right switches, stays on this page and remembers.
const lang = (() => { const ok = v => (v === 'en' || v === 'zh' ? v : ''); let kept = ''; try { kept = localStorage.getItem('lang'); } catch { /* storage can be closed */ } return ok(new URLSearchParams(location.search).get('lang')) || ok(kept) || ok((window.name.match(/^lang:(\w+)/) || [])[1]) || 'en'; })();
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], HAN = /[\u3400-\u9fff]/;
const RULES = [
  [/^(?:(\d+) 年 )?(\d+) 月(?: (\d+) 日)?$/, (_, y, m, d) => [d && +d, MONTH[m - 1], y].filter(Boolean).join(' ')],
  [/^还有 (\d+) 天$/, (_, n) => n === '1' ? 'Tomorrow' : `In ${n} days`], [/^(\d+) 场活动$/, (_, n) => n === '1' ? '1 event' : `${n} events`], [/^还有 (\d+) 场，看全部活动$/, (_, n) => `${n} more. See all events`],
  [/^(.+)：(\d+) 个城市亮起，点一个看详情$/, (_, g, n) => `${say(g)}: ${n} ${n === '1' ? 'city' : 'cities'} lit. Tap one for details`], [/^照片 (\d+)$/, (_, n) => `Photo ${n}`], [/^进入“(.+)”$/, (_, g) => `Go to ${say(g)}`],
];
function say(s) {
  if (WORDS[s]) return WORDS[s]; if (!HAN.test(s)) return s;
  for (const [re, f] of RULES) { const m = s.match(re); if (m) return f(...m); }
  for (const [cut, join] of [['　', ' · '], ['：', ': '], [' · ', ' · '], ['，', ', '], ['、', ', ']]) if (s.includes(cut)) { const parts = s.split(cut).map(p => say(p.trim())); if (!parts.some(p => HAN.test(p))) return parts.join(join); }
  return s;
}
function english(node) {
  if ((node.nodeType === 3 ? node.parentElement : node)?.closest('font')) return; // written by the browser's own translation
  if (node.nodeType === 3) { const s = node.data.replace(/\u200b/g, '').trim(); if (HAN.test(s) || WORDS[s]) { const to = say(s); if (to !== s) node.data = node.data.replace(/\u200b/g, '').replace(s, () => to); } return; }
  if (node.nodeType !== 1 || node.tagName === 'SCRIPT' || node.closest('[lang]:not(html)')) return;
  for (const a of ['aria-label', 'alt', 'title', 'placeholder']) { const v = node.getAttribute(a); if (v && HAN.test(v)) node.setAttribute(a, say(v)); }
  const h = node.tagName === 'A' && node.getAttribute('href');
  if (h && /^(business|go-summit|events)\//.test(h)) node.setAttribute('href', `en/${h}`); else if (h && h.startsWith('tokyo/')) node.setAttribute('href', h.replace('#zh', '#en'));
  else if (h && h.startsWith('mailto:') && h.includes('?subject=')) { const [to, subject] = h.split('?subject='); node.setAttribute('href', `${to}?subject=${encodeURIComponent(say(decodeURIComponent(subject)))}`); }
  node.childNodes.forEach(english);
}
document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
{
  const bar = document.querySelector('.bar'), nav = bar.querySelector('nav'), el = (tag, p) => Object.assign(document.createElement(tag), p), tools = el('div', { className: 'tools' });
  const swap = el('button', { type: 'button', className: 'lang', translate: false, ariaLabel: lang === 'en' ? '切换到中文' : 'Switch to English' }), menu = el('button', { type: 'button', className: 'menu', textContent: '菜单', ariaExpanded: 'false' });
  for (const [code, name] of [['en', 'EN'], ['zh', '中']]) { const side = el('span', { textContent: name }); if (code === lang) side.setAttribute('aria-current', 'true'); swap.append(side); }
  swap.onclick = () => { const to = lang === 'en' ? 'zh' : 'en'; try { localStorage.setItem('lang', to); } catch { /* window.name carries it instead */ } window.name = `lang:${to}`; const u = new URL(location.href); if (u.searchParams.has('lang')) { u.searchParams.set('lang', to); location.replace(u); } else location.reload(); };
  const fold = on => { bar.classList.toggle('unfold', on); menu.ariaExpanded = on; }; menu.onclick = () => fold(!bar.classList.contains('unfold')); nav.addEventListener('click', () => fold(false)); addEventListener('keydown', e => { if (e.key === 'Escape') fold(false); });
  tools.append(nav.querySelector('.talk'), swap, menu); bar.append(tools);
}
if (lang === 'en') {
  english(document.body);
  new MutationObserver(list => { for (const m of list) if (m.type === 'childList') m.addedNodes.forEach(english); else english(m.target); }).observe(document.body, { childList: true, characterData: true, subtree: true });
}
if (lang === 'zh') document.title = document.querySelector('title').dataset.zh;
document.documentElement.classList.remove('wait');
