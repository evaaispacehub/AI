// Pages with one address per language: English opens first, the button at the top right switches and is remembered.
(() => {
  const here = /^\/en\//.test(location.pathname) ? 'en' : 'zh';
  document.addEventListener('click', event => {
    const link = event.target.closest('a.lang');
    if (link) try { localStorage.setItem('lang', here === 'en' ? 'zh' : 'en'); } catch { /* the link still works */ }
  });
  let kept;
  try { kept = localStorage.getItem('lang'); } catch { return; }
  const want = kept === 'zh' ? 'zh' : 'en';
  if (want === here) return;
  location.replace((want === 'en' ? '/en' + location.pathname : location.pathname.slice(3)) + location.search + location.hash);
})();
