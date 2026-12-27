// The planet rises over the edge of the first screen, then the page moves from night into day.
const planet = makeGlobe(document.querySelector('.rise'), { horizon: true, frame: (w, h) => { const r = Math.max(w * 0.78, h * 0.62); return { x: w / 2, y: h * (w < 860 ? 0.56 : 0.58) + r, r }; } });

// two ends, joined by streams of light
{
  const c = document.querySelector('.flow'), g = c.getContext('2d'), HUES = ['#ffd23f', '#ff8a3d', '#ff4f81', '#b86bff', '#4d8dff', '#25e0c8']; let on = false;
  const y = (i, x, h, t) => h / 2 + (i - 2.5) * h * 0.15 * Math.abs(Math.cos(Math.PI * x)) ** 0.8 + Math.sin(x * 5 + i + t * 0.7) * h * 0.025;
  const draw = t => {
    const d = Math.min(devicePixelRatio, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = 'round';
    HUES.forEach((hue, i) => {
      g.strokeStyle = hue; g.lineWidth = 2; g.globalAlpha = 0.75; g.beginPath(); for (let k = 0; k <= 60; k++) g.lineTo(6 + k / 60 * (w - 12), y(i, k / 60, h, t)); g.stroke(); g.globalAlpha = 1;
      for (let n = 0; n < 3; n++) { const p = ((t * (0.09 + i * 0.008) + n / 3 + i * 0.13) % 1), q = i % 2 ? 1 - p : p; g.fillStyle = '#fff'; g.beginPath(); g.arc(6 + q * (w - 12), y(i, q, h, t), 4, 0, 7); g.fill(); }
    });
  };
  new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe(c); draw(0);
  if (!calm) (function loop(at) { if (on) draw(at / 1000); requestAnimationFrame(loop); })(0);
}
// the plates fan out as they arrive, and lean a little toward the pointer
document.querySelectorAll('.stack').forEach(el => {
  new IntersectionObserver(e => { if (e[0].isIntersecting) el.classList.add('seen'); }, { threshold: 0.35 }).observe(el);
  if (calm || !matchMedia('(hover:hover)').matches) return;
  el.onpointermove = e => { const r = el.getBoundingClientRect(); el.style.setProperty('--px', (e.clientX - r.left) / r.width - 0.5); el.style.setProperty('--py', (e.clientY - r.top) / r.height - 0.5); };
  el.onpointerleave = () => { el.style.removeProperty('--px'); el.style.removeProperty('--py'); };
});
makeWheel(document.querySelector('.wheel'), document.querySelector('.gate-info'), { first: 'learn' });
if (location.search.includes('still')) window.test = { globe: planet };
