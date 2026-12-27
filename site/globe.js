// The AI SPACEHUB globe: land as points of light, routes out of Singapore, six gateways that open around a city.
const GATES = {
  learn: ['学', '#ffd23f'], use: ['用', '#ff8a3d'], find: ['找', '#ff4f81'],
  manage: ['管', '#b86bff'], invest: ['投', '#4d8dff'], talk: ['聊', '#25e0c8'],
};
const GATE_KEYS = Object.keys(GATES);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// what: { cities, arcs, horizon, frame(size, picked) -> { x, y, r }, onPick(city), onGate(gate) }
function makeGlobe(stage, what) {
  const canvas = stage.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // colours below are final screen colours
  THREE.ColorManagement.enabled = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(20, 1, 0.1, 100), world = new THREE.Group();
  scene.add(world);
  const rad = Math.PI / 180;
  const spot = (lat, lon, h = 1) => new THREE.Vector3(Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)).multiplyScalar(h);

  // one sunrise runs around the edge of the planet; every shader below borrows its colours
  const DAWN = `vec3 dawn(vec2 p){float a=atan(p.y,p.x)/6.28318+.5;
    vec3 c0=vec3(.12,.86,.92),c1=vec3(.25,.45,1.),c2=vec3(.62,.32,1.),c3=vec3(1.,.27,.58),c4=vec3(1.,.55,.24),c5=vec3(1.,.83,.30);
    float t=fract(${what.horizon ? '.68+(a-.75)*2.' : 'a+.1'})*6.;
    return t<1.?mix(c0,c1,t):t<2.?mix(c1,c2,t-1.):t<3.?mix(c2,c3,t-2.):t<4.?mix(c3,c4,t-3.):t<5.?mix(c4,c5,t-4.):mix(c5,c0,t-5.);}`;
  const born = { value: 0 }, time = { value: 0 }, ratio = { value: 1 }, scale = { value: 1 };

  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { born },
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `${DAWN}varying vec2 p;uniform float born;
      void main(){float r=length(p);float d=max(r-1.,0.);float side=.42+.58*smoothstep(-.9,.95,dot(normalize(p),normalize(vec2(${what.horizon ? '0.,1.' : '-.72,.7'}))));
      float g=exp(-d*26.)*.95+exp(-d*6.)*.42;g*=side*smoothstep(1.95,1.3,r)*born;vec3 c=mix(dawn(p),vec3(1.),exp(-d*60.)*.45*side);gl_FragColor=vec4(c,g);}`,
  }));
  glow.renderOrder = -2; scene.add(glow);

  world.add(new THREE.Mesh(new THREE.SphereGeometry(0.997, 96, 64), new THREE.ShaderMaterial({
    uniforms: { born },
    vertexShader: 'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: `${DAWN}varying vec3 n,v;uniform float born;
      void main(){float f=1.-max(dot(n,v),0.);float side=.35+.65*smoothstep(-.8,.95,dot(normalize(n.xy+1e-4),normalize(vec2(${what.horizon ? '0.,1.' : '-.72,.7'}))));
      vec3 c=mix(vec3(.028,.045,.16),vec3(.05,.045,.20),f);c+=dawn(n.xy)*(pow(f,3.2)*.85+pow(f,1.4)*.10)*side*born;gl_FragColor=vec4(c,1.);}`,
  })));

  // land: points fly in from space and settle into continents
  {
    const D = window.WORLD.dots, n = D.length / 3, pos = new Float32Array(n * 3), from = new Float32Array(n * 3), hot = new Float32Array(n), wait = new Float32Array(n);
    let seed = 7; const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const p = spot(D[i * 3 + 1] / 10, D[i * 3] / 10, 1.001); p.toArray(pos, i * 3); hot[i] = D[i * 3 + 2]; wait[i] = rand();
      p.multiplyScalar(1.5 + rand() * 1.6).add(new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(1.6)).toArray(from, i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('from', new THREE.BufferAttribute(from, 3)); geo.setAttribute('hot', new THREE.BufferAttribute(hot, 1)); geo.setAttribute('wait', new THREE.BufferAttribute(wait, 1));
    const land = new THREE.Points(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { born, time, ratio, scale },
      vertexShader: `${DAWN}attribute vec3 from;attribute float hot,wait;uniform float born,time,ratio,scale;varying vec4 c;
        void main(){float k=smoothstep(wait*.55,wait*.55+.45,born);vec3 q=mix(from,position,k);vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;
        vec3 n=normalize(normalMatrix*position);float f=max(n.z,0.);float tw=.82+.18*sin(time*1.6+wait*40.);
        vec3 col=mix(vec3(.50,.62,1.),dawn(n.xy),smoothstep(.75,.15,f)*.85);col=mix(col,vec3(1.,.95,.80),hot);
        c=vec4(col,mix(.55*(1.-k)+k*smoothstep(-.02,.28,n.z)*(.42+.4*f),k*smoothstep(-.02,.2,n.z)*tw,hot)*smoothstep(0.,.12,born));
        gl_PointSize=ratio*scale*(hot>.5?2.5:1.9)*(1.+(1.-k)*.8);}`,
      fragmentShader: 'varying vec4 c;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.28,r));}',
    }));
    land.frustumCulled = false; world.add(land);
    // a soft tint under every country that has one of our cities
    const tint = new THREE.Points(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { born, ratio, scale },
      vertexShader: `${DAWN}attribute float hot;uniform float born,ratio,scale;varying vec4 c;
        void main(){vec3 n=normalize(normalMatrix*position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);if(hot<.5)gl_Position=vec4(2.,2.,2.,1.);
        c=vec4(mix(vec3(1.,.62,.30),dawn(n.xy),.35),.17*smoothstep(0.,.5,n.z)*smoothstep(.7,1.,born));gl_PointSize=ratio*scale*13.;}`,
      fragmentShader: 'varying vec4 c;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.1,r));}',
    }));
    tint.frustumCulled = false; tint.renderOrder = -1; world.add(tint);
  }
  const outline = (list, colour, alpha, h) => {
    const v = []; for (const l of list) for (let i = 0; i + 3 < l.length; i += 2) v.push(...spot(l[i + 1] / 10, l[i] / 10, h).toArray(), ...spot(l[i + 3] / 10, l[i + 2] / 10, h).toArray());
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const m = new THREE.LineBasicMaterial({ color: colour, transparent: true, opacity: 0, depthWrite: false }); m.userData.alpha = alpha;
    world.add(new THREE.LineSegments(g, m)); return m;
  };
  const coast = outline(window.WORLD.coast, '#6d86ff', 0.3, 1.001), focus = outline(window.WORLD.focus, '#ffcf8a', 0.7, 1.002);

  // routes: a thin tube with a light running along it
  const cities = what.cities || [], home = cities[0];
  cities.forEach(c => { c.p = spot(c.lat, c.lon); });
  const RAINBOW = ['#ffd23f', '#ff8a3d', '#ff4f81', '#b86bff', '#4d8dff', '#25e0c8'];
  const routes = cities.filter(c => c.route && c !== home).map((c, i) => {
    const w = home.p.angleTo(c.p), pts = [];
    for (let k = 0; k <= 48; k++) { const t = k / 48; pts.push(home.p.clone().multiplyScalar(Math.sin((1 - t) * w) / Math.sin(w)).addScaledVector(c.p, Math.sin(t * w) / Math.sin(w)).multiplyScalar(1 + Math.sin(Math.PI * t) * Math.min(0.34, 0.035 + w * 0.2))); }
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { time, grow: { value: 0 }, dim: { value: 1 }, tint: { value: new THREE.Color(RAINBOW[i % 6]) }, off: { value: i * 0.37 % 1 }, pace: { value: 0.16 + (i % 4) * 0.03 } },
      vertexShader: 'varying float t;void main(){t=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying float t;uniform float time,grow,dim,off,pace;uniform vec3 tint;
        void main(){if(t>grow)discard;float a=fract(t-time*pace+off),b=fract(-t-time*pace*.8+off*2.);float p=pow(a,14.)+pow(b,14.);
        vec3 c=mix(vec3(1.,.93,.78),tint,smoothstep(0.,.45,t));gl_FragColor=vec4(mix(c,vec3(1.),min(p,1.)*.8),(.62+.38*p)*dim);}`,
    });
    const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.0042, 6), mat); world.add(line);
    return { city: c, mat, i };
  });

  // city marks: a dot and a slow ring lying on the surface
  const ringGeo = new THREE.RingGeometry(0.86, 1, 40), dotGeo = new THREE.CircleGeometry(1, 24);
  cities.forEach((c, i) => {
    c.mark = new THREE.Group(); c.mark.position.copy(c.p).multiplyScalar(1.004); c.mark.lookAt(c.p.clone().multiplyScalar(3)); world.add(c.mark);
    const paint = () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false });
    c.dot = new THREE.Mesh(dotGeo, paint()); c.ring = new THREE.Mesh(ringGeo, paint()); c.mark.add(c.dot, c.ring); c.phase = i * 0.29;
  });

  // the six gateways, unfolding around the chosen city
  const petals = GATE_KEYS.map((key, i) => {
    const mat = new THREE.MeshBasicMaterial({ color: GATES[key][1], transparent: true, depthWrite: false }), mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.visible = false; world.add(mesh);
    const el = document.createElement('button'); el.type = 'button'; el.className = 'petal'; el.style.setProperty('--c', GATES[key][1]); el.textContent = GATES[key][0]; el.setAttribute('aria-label', GATES[key][0]); el.hidden = true;
    el.onclick = () => what.onGate(key); stage.append(el);
    return { key, i, mesh, mat, el, tip: new THREE.Vector3() };
  });
  function unfold(c) {
    const up = new THREE.Vector3(0, 1, 0), east = up.clone().cross(c.p).normalize(), north = c.p.clone().cross(east);
    for (const q of petals) {
      const a = (90 - q.i * 60) * rad, out = east.clone().multiplyScalar(Math.cos(a)).addScaledVector(north, Math.sin(a));
      q.tip.copy(c.p).multiplyScalar(1.09).addScaledVector(out, 0.3); const bend = c.p.clone().multiplyScalar(1.13).addScaledVector(out, 0.08);
      q.mesh.geometry.dispose(); q.mesh.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(c.p.clone(), bend, q.tip), 32, 0.0036, 6);
    }
  }

  const labels = cities.map(c => {
    const el = document.createElement('button'); el.type = 'button'; el.className = `city${c.main ? ' main' : ''}${c === home ? ' home' : ''}`; el.textContent = c.zh;
    el.onclick = () => what.onPick(c); el.onpointerenter = el.onfocus = () => { hover = c; }; el.onpointerleave = el.onblur = () => { hover = null; };
    stage.append(el); return { c, el, w: 0, h: 0, side: 0, a: 0 };
  });

  // --- state
  let picked = null, gate = null, filter = null, hover = null, open = 0, W = 0, H = 0, t = 0, age = 0, tick = 0, idle = 0, drag = null;
  const HOME = what.horizon ? { lon: 100, lat: 38 } : { lon: 110, lat: 13 };
  const now = { lon: HOME.lon - 70, lat: HOME.lat + 6, x: 0, y: 0, r: 0 }, turn = { x: 0, y: 0 }, aim = { ...HOME };
  function size() {
    W = stage.clientWidth; H = stage.clientHeight; const d = Math.min(devicePixelRatio, 2); renderer.setPixelRatio(d); renderer.setSize(W, H, false); ratio.value = d;
    if (!now.r) Object.assign(now, what.frame(W, H, false)); labels.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; });
  }
  new ResizeObserver(size).observe(stage); size(); document.fonts.ready.then(size);

  const v = new THREE.Vector3(), n = new THREE.Vector3();
  const screen = p => { v.copy(p).applyMatrix4(world.matrixWorld); n.copy(v).normalize(); const front = n.dot(camera.position.clone().sub(v).normalize()); v.project(camera); return { x: (v.x * 0.5 + 0.5) * W, y: (0.5 - v.y * 0.5) * H, front }; };

  function step(dt) {
    t += dt; age += dt; tick++; time.value = t; born.value = calm ? 1 : smooth(age / 2.6);
    const goal = what.frame(W, H, !!picked), k = calm ? 1 : 1 - Math.exp(-dt * 3.4);
    for (const q of ['x', 'y', 'r']) now[q] += (goal[q] - now[q]) * k;
    if (!drag) {
      idle += dt; now.lon += turn.x * dt; now.lat = clamp(now.lat + turn.y * dt, -70, 70); turn.x *= Math.exp(-dt * 2.2); turn.y *= Math.exp(-dt * 2.2);
      if (what.horizon) now.lon += dt * (calm ? 0 : 2.2);
      else if (picked || idle > 4 || age < 6) {
        if (picked) { aim.lon = picked.lon; aim.lat = picked.lat; } else { aim.lon = HOME.lon + (calm ? 0 : 11 * Math.sin(t * 0.16)); aim.lat = HOME.lat; }
        const s = calm ? 1 : 1 - Math.exp(-dt * (picked ? 3 : 1.5)); let d = (aim.lon - now.lon) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; now.lon += d * s; now.lat += (aim.lat - now.lat) * s;
      }
    }
    world.rotation.set(now.lat * rad, -now.lon * rad, 0); world.updateMatrixWorld();
    const f = H / 2 / Math.tan(10 * rad); camera.position.z = Math.sqrt(1 + (f / now.r) ** 2); camera.aspect = W / H; camera.setViewOffset(W, H, W / 2 - now.x, H / 2 - now.y, W, H); camera.updateMatrixWorld(); scale.value = clamp(now.r / 380, 0.72, 2);

    coast.opacity = coast.userData.alpha * born.value ** 4; focus.opacity = (calm ? 0.8 : 0.72 + 0.2 * Math.sin(t * 1.5)) * born.value ** 6;
    const lit = c => !filter || c.gates.includes(filter);
    for (const r of routes) {
      const u = r.mat.uniforms; u.grow.value = calm ? 1 : smooth((age - 1.9 - r.i * 0.12) / 1.1); const on = picked ? (r.city === picked || picked === home) : hover ? r.city === hover || hover === home : lit(r.city);
      u.dim.value += ((on ? 1 : 0.13) - u.dim.value) * k; u.tint.value.set(filter && lit(r.city) ? GATES[filter][1] : RAINBOW[r.i % 6]);
    }
    const px = 1 / now.r;
    for (const c of cities) {
      const on = c === picked || c === hover, s = (c === home ? 5 : c.main ? 4 : 2.6) * px * (on ? 1.5 : 1), show = smooth((age - 1.7) / 0.8); c.dot.scale.setScalar(s * show);
      const wave = calm ? 0.4 : (t * 0.45 + c.phase) % 1; c.ring.visible = c.main || on; c.ring.scale.setScalar((s * 1.6 + wave * 20 * px) * show + 1e-5); c.ring.material.opacity = (1 - wave) * 0.9;
      const tone = filter && lit(c) ? GATES[filter][1] : c === home ? '#ffd9a0' : '#ffffff'; c.dot.material.color.set(tone); c.ring.material.color.set(tone); c.dot.material.opacity = lit(c) || on ? 1 : 0.25; if (!lit(c) && !on) c.ring.visible = false;
    }
    open += ((picked && age > 0.6 ? 1 : 0) - open) * (calm ? 1 : 1 - Math.exp(-dt * 4)); if (picked && Math.hypot((picked.lon - now.lon + 540) % 360 - 180, picked.lat - now.lat) > 26 && !calm) open = Math.min(open, 0.05);
    for (const q of petals) {
      const g = smooth(open * 1.5 - q.i * 0.09); q.mesh.visible = !!picked && g > 0.01; q.el.hidden = !q.mesh.visible; if (!q.mesh.visible) continue;
      const has = picked.gates.includes(q.key); q.mesh.geometry.setDrawRange(0, Math.floor(g * 32) * 36); q.mat.opacity = q.key === gate ? 1 : has ? 0.75 : 0.35;
      const s = screen(q.tip); q.el.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-50%) scale(${smooth(g * 2 - 1)})`; q.el.classList.toggle('on', q.key === gate); q.el.classList.toggle('has', has);
    }
    if (labels.length) name(k);
    glow.scale.setScalar(1); renderer.render(scene, camera);
  }
  const SIDES = [[1, 0], [-1, 0], [1, -0.9], [-1, -0.9], [1, 0.9], [-1, 0.9], [0, -1.35], [0, 1.35]];
  function name(k) {
    const taken = [], order = [...labels].sort((a, b) => (b.c === picked) - (a.c === picked) || (b.c === hover) - (a.c === hover) || (b.c === home) - (a.c === home) || (b.c.main || 0) - (a.c.main || 0));
    const hit = b => taken.some(o => b[0] < o[2] && o[0] < b[2] && b[1] < o[3] && o[1] < b[3]);
    const box = (l, s, i) => { const [a, b] = SIDES[i], gap = 11, x = s.x + (a > 0 ? gap : a < 0 ? -gap - l.w : -l.w / 2), y = s.y - l.h / 2 + b * l.h * 0.8; return [x, y, x + l.w, y + l.h]; };
    for (const l of order) { const s = l.s = screen(l.c.p); if (s.front > 0.1 && l.c.main) taken.push([s.x - 5, s.y - 5, s.x + 5, s.y + 5]); }
    for (const l of order) {
      const s = l.s; let on = s.front > 0.14 && age > 2.2 && (!filter || l.c.gates.includes(filter) || l.c === hover || l.c === picked), b = null;
      if (picked && l.c !== picked) on = on && l.c.main && Math.hypot(s.x - picked.sx, s.y - picked.sy) > now.r * 0.42;
      if (on) { b = box(l, s, l.side); if (hit(b)) { const free = SIDES.findIndex((_, i) => !hit(box(l, s, i))); if (free < 0) on = false; else { l.side = free; b = box(l, s, free); } } }
      if (on && what.clear && what.clear(b, W, H)) on = false;
      if (on) { taken.push(b); if (!l.x || l.a < 0.05) { l.x = b[0] - s.x; l.y = b[1] - s.y; } l.x += (b[0] - s.x - l.x) * k * 2; l.y += (b[1] - s.y - l.y) * k * 2; }
      if (l.c === picked) { picked.sx = s.x; picked.sy = s.y; }
      l.a += ((on ? 1 : 0) - l.a) * Math.min(1, k * 2.5); l.el.style.opacity = l.a.toFixed(3); l.el.style.visibility = l.a < 0.04 ? 'hidden' : 'visible'; l.el.style.transform = `translate(${(s.x + (l.x || 0)).toFixed(1)}px,${(s.y + (l.y || 0)).toFixed(1)}px)`; l.el.classList.toggle('on', l.c === picked);
    }
  }

  if (!what.horizon) {
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, far: 0, at: e.timeStamp }; turn.x = turn.y = 0; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return; const g = 57 / now.r, dx = e.clientX - drag.x, dy = e.clientY - drag.y, s = Math.max(8, e.timeStamp - drag.at) / 1000; now.lon -= dx * g; now.lat = clamp(now.lat + dy * g, -70, 70); turn.x = turn.x * 0.6 - dx * g / s * 0.4; turn.y = turn.y * 0.6 + dy * g / s * 0.4; drag.far += Math.hypot(dx, dy); drag.x = e.clientX; drag.y = e.clientY; drag.at = e.timeStamp;
    });
    const drop = e => {
      if (!drag) return; const tap = drag.far < 6; drag = null; idle = 0; if (!tap || e.type !== 'pointerup') return; turn.x = turn.y = 0; const b = canvas.getBoundingClientRect(); let best = null, d = 26;
      for (const c of cities) { const s = screen(c.p); const r = Math.hypot(s.x - e.clientX + b.left, s.y - e.clientY + b.top); if (s.front > 0.1 && r < d) d = r, best = c; }
      what.onPick(best);
    };
    canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  }
  let before = 0, seen = true;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(stage);
  if (!new URLSearchParams(location.search).has('still')) renderer.setAnimationLoop(at => { const dt = Math.min(0.05, (at - before) / 1000); before = at; if (seen) step(dt); });
  return {
    step, pick(c, g) { picked = c; gate = g; idle = 9; open = 0; if (c) unfold(c); }, gate(g) { gate = g; }, filter(g) { filter = g; }, get picked() { return picked; },
  };
}
