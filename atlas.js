// The globe in the opening: land from world.js (Natural Earth), cities from the events on this page,
// and a lead line from every city to its name at the side.
(() => {
  const box = document.querySelector('.atlas');
  const canvas = box && box.querySelector('canvas');
  if (!canvas || !window.WORLD) return;
  const pen = canvas.getContext('2d');
  const list = box.querySelector('.atlas-cities');
  const card = box.querySelector('.atlas-card');
  const zh = document.documentElement.lang.startsWith('zh');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOME = { lon: 112, lat: 14 };

  const cities = [
    { zh: '北京', en: 'Beijing', lat: 39.9, lon: 116.4 },
    { zh: '东京', en: 'Tokyo', lat: 35.7, lon: 139.7, region: 'japan' },
    { zh: '上海', en: 'Shanghai', lat: 31.2, lon: 121.5 },
    { zh: '杭州', en: 'Hangzhou', lat: 30.3, lon: 120.2 },
    { zh: '深圳', en: 'Shenzhen', lat: 22.5, lon: 114.1, region: 'china-gba' },
    { zh: '曼谷', en: 'Bangkok', lat: 13.8, lon: 100.5, region: 'thailand' },
    { zh: '吉隆坡', en: 'Kuala Lumpur', lat: 3.1, lon: 101.7, region: 'malaysia', also: 'TRX' },
    { zh: '新加坡', en: 'Singapore', lat: 1.3, lon: 103.9, region: 'singapore' },
    { zh: '雅加达', en: 'Jakarta', lat: -6.2, lon: 106.8, region: 'indonesia' },
  ];
  const at = (sel, city) => Array.from(document.querySelectorAll(sel)).filter(el =>
    [city.zh, city.en, city.also].some(word => word && el.textContent.includes(word)));
  for (const city of cities) {
    city.past = at('.past-place', city).map(el => el.closest('.past'));
    city.next = at('.plan[data-state="upcoming"] .plan-where', city).map(el => el.closest('.plan'));
  }
  const shown = cities.filter(city => city.past.length || city.next.length);

  // --- projection: orthographic, centred on view.lon / view.lat
  const rad = Math.PI / 180;
  const view = { ...HOME };
  let size = { w: 0, h: 0, r: 0, x: 0, y: 0 };
  let wide = true;
  let chosen = null;
  function project(lon, lat) {
    const turn = (lon - view.lon) * rad;
    const up = lat * rad;
    const tilt = view.lat * rad;
    const c = Math.cos(up) * Math.cos(turn);
    return {
      x: size.x + size.r * Math.cos(up) * Math.sin(turn),
      y: size.y - size.r * (Math.sin(up) * Math.cos(tilt) - c * Math.sin(tilt)),
      front: Math.sin(up) * Math.sin(tilt) + c * Math.cos(tilt),
    };
  }

  function measure() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const ratio = Math.min(2, devicePixelRatio || 1);
    wide = getComputedStyle(list).position === 'absolute';
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    const room = list.offsetLeft - canvas.offsetLeft - 36;
    const r = wide ? Math.min(h * 0.47, room * 0.5) : w * 0.49;
    size = { w, h, r, x: wide ? room - r : w / 2, y: h / 2 };
    draw();
  }

  function outline(line) {
    let down = false;
    for (let i = 0; i < line.length; i += 2) {
      const p = project(line[i] / 10, line[i + 1] / 10);
      if (p.front <= 0) { down = false; continue; }
      if (down) pen.lineTo(p.x, p.y); else pen.moveTo(p.x, p.y);
      down = true;
    }
  }

  function draw() {
    if (!size.w) return;
    pen.clearRect(0, 0, size.w, size.h);
    pen.fillStyle = '#16244f';
    pen.beginPath();
    pen.arc(size.x, size.y, size.r, 0, Math.PI * 2);
    pen.fill();

    const dot = Math.max(1.3, size.r / 210);
    const { dots, coast, focus } = window.WORLD;
    pen.fillStyle = '#6f86c4';
    for (let i = 0; i < dots.length; i += 3) {
      const p = project(dots[i] / 10, dots[i + 1] / 10);
      if (p.front < 0.04) continue;
      pen.globalAlpha = 0.3 + p.front * 0.7;
      pen.fillRect(p.x - dot / 2, p.y - dot / 2, dot, dot);
    }
    pen.globalAlpha = 1;
    pen.lineWidth = 1;
    pen.strokeStyle = '#4a61a3';
    pen.beginPath();
    coast.forEach(outline);
    pen.stroke();
    pen.strokeStyle = '#9edcf0';
    pen.beginPath();
    focus.forEach(outline);
    pen.stroke();

    const names = Array.from(list.querySelectorAll('button'));
    shown.forEach((city, i) => {
      const p = project(city.lon, city.lat);
      if (p.front < 0.05) return;
      const on = city === chosen;
      if (wide) {
        const y = list.offsetTop - list.offsetHeight / 2 + names[i].offsetTop + names[i].offsetHeight / 2;
        const x = list.offsetLeft - canvas.offsetLeft;
        pen.strokeStyle = on ? '#9edcf0' : 'rgb(205 215 238 / 0.55)';
        pen.lineWidth = on ? 2 : 1;
        pen.beginPath();
        pen.moveTo(p.x, p.y);
        pen.lineTo(x - 34, y);
        pen.lineTo(x, y);
        pen.stroke();
      }
      pen.fillStyle = on ? '#9edcf0' : '#fff';
      pen.beginPath();
      pen.arc(p.x, p.y, on ? 7 : 4.5, 0, Math.PI * 2);
      pen.fill();
    });
  }

  // --- movement: one eased turn at a time, no idle spinning
  let turning = 0;
  function turnTo(lon, lat) {
    cancelAnimationFrame(turning);
    const from = { ...view };
    const begun = performance.now();
    const move = now => {
      const part = still ? 1 : Math.min(1, (now - begun) / 700);
      const ease = 1 - (1 - part) ** 3;
      view.lon = from.lon + (lon - from.lon) * ease;
      view.lat = from.lat + (lat - from.lat) * ease;
      draw();
      if (part < 1) turning = requestAnimationFrame(move);
    };
    turning = requestAnimationFrame(move);
  }

  function make(tag, text, press) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (press) { el.type = 'button'; el.addEventListener('click', press); }
    return el;
  }
  function choose(city) {
    chosen = city === chosen ? null : city;
    shown.forEach((each, i) => list.children[i].firstChild.setAttribute('aria-pressed', String(each === chosen)));
    card.textContent = '';
    if (!chosen) return turnTo(HOME.lon, HOME.lat);
    const name = zh ? city.zh : city.en;
    const title = el => el.querySelector('h3, h4').textContent;
    if (city.next.length) card.append(make('p', (zh ? '即将举办：' : 'Coming up: ') + title(city.next[0])));
    else card.append(make('p', (zh ? '最近一场：' : 'Latest: ') + title(city.past[0])));
    if (city.past.length) card.append(make('button', zh ? `看${name}的活动` : `Events in ${name}`, () => window.showPast(city.past, name)));
    const region = city.region && document.querySelector(`.region[data-region="${city.region}"]`);
    if (region) card.append(make('button', zh ? '看这个地区的合作' : 'Work in this region', () => {
      document.querySelectorAll('.region.found').forEach(el => el.classList.remove('found'));
      region.classList.add('found');
      region.scrollIntoView({ block: 'center' });
    }));
    turnTo(HOME.lon + (city.lon - HOME.lon) * 0.5, HOME.lat + (city.lat - HOME.lat) * 0.5);
  }
  function count(n) {
    const el = make('span', '');
    el.append(make('b', n), zh ? ' 场' : n === 1 ? ' event' : ' events');
    return el;
  }
  for (const city of shown) {
    const row = document.createElement('li');
    const button = make('button', '', () => choose(city));
    button.setAttribute('aria-pressed', 'false');
    button.append(make('span', zh ? city.zh : city.en), count(city.past.length + city.next.length));
    row.append(button);
    list.append(row);
  }

  let hold = null;
  canvas.addEventListener('pointerdown', event => {
    cancelAnimationFrame(turning);
    hold = { x: event.clientX, y: event.clientY, lon: view.lon, lat: view.lat };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!hold) return;
    const scale = 57 / size.r;
    view.lon = hold.lon - (event.clientX - hold.x) * scale;
    view.lat = Math.max(-60, Math.min(70, hold.lat + (event.clientY - hold.y) * scale));
    draw();
  });
  canvas.addEventListener('pointerup', event => {
    if (hold && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) < 5) {
      const frame = canvas.getBoundingClientRect();
      const near = shown.map(city => {
        const p = project(city.lon, city.lat);
        return { city, far: p.front < 0.05 ? Infinity : Math.hypot(p.x - event.clientX + frame.left, p.y - event.clientY + frame.top) };
      }).sort((a, b) => a.far - b.far)[0];
      if (near && near.far < 24) choose(near.city);
    }
    hold = null;
  });
  canvas.addEventListener('pointercancel', () => { hold = null; });
  canvas.addEventListener('keydown', event => {
    const step = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[event.key];
    if (!step) return;
    event.preventDefault();
    turnTo(view.lon + step[0], Math.max(-60, Math.min(70, view.lat + step[1])));
  });
  new ResizeObserver(measure).observe(box);
})();
