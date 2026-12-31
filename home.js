// Two mountains out of light: 296 x 217 real heights (Terrain Tiles, SRTM) with Aragats and Myler. The pointer is a lamp, a click sends a wave.
// The camera swings between the two by itself, on a spring: it starts softly, runs a little past and settles.
const NX = 296, NY = 217, cv = document.getElementById('sky'), gl = cv.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'low-power' }), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const start = async () => {
  const r = await fetch('/f/aragats.bin?v=2'); if (!r.ok) return; const h = new Uint16Array(await r.arrayBuffer()), v = new Float32Array(NX * NY * 4), UP = .50, DEEP = 1.463;
  const at = (i, j) => h[Math.min(NY - 1, Math.max(0, j)) * NX + Math.min(NX - 1, Math.max(0, i))] / 65535, spot3 = (i, j) => [(i / (NX - 1) - .5) * 2, at(i, j) * UP, (j / (NY - 1) - .5) * DEEP];
  // x: west to east, z: north to south, y: height; the 4th number is how much a slope turns to the evening sun
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = (j * NX + i) * 4, p = spot3(i, j); v[k] = p[0]; v[k + 1] = at(i, j); v[k + 2] = p[2]; v[k + 3] = Math.max(0, Math.min(1, .42 + (at(i + 1, j) - at(i - 1, j)) * 7 - (at(i, j + 1) - at(i, j - 1)) * 4)); }
  const idx = new Uint16Array((NX - 1) * (NY - 1) * 6); let n = 0; for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; idx.set([a, a + NX, a + 1, a + 1, a + NX, a + NX + 1], n); n += 6; }
  const V = `attribute vec4 p;uniform mat4 m;uniform vec2 ptr;uniform mediump float asp,t,px,dots;uniform vec3 wave;varying float lit,sun,far,hi,crest;
  void main(){vec3 q=vec3(p.x,p.y*${UP.toFixed(3)},p.z);vec4 c=m*vec4(q,1.);vec2 s=c.xy/c.w;vec2 d=(s-ptr)*vec2(asp,1.);lit=exp(-dot(d,d)*5.5);
  vec2 e=(s-wave.xy)*vec2(asp,1.);float R=length(e)-wave.z*1.1;crest=exp(-R*R*90.)*max(0.,1.-wave.z/1.9);
  q.y+=lit*.009*sin(t*1.7+p.x*42.+p.z*31.)+crest*.042;c=m*vec4(q,1.);far=smoothstep(1.,3.3,c.w);sun=p.w;hi=p.y;gl_Position=c;if(dots>.5)gl_Position.z-=.0012*c.w;gl_PointSize=px*mix(2.7,1.15,far)*(1.+lit*.55+crest);}`;
  const F = `precision mediump float;uniform vec3 glow;uniform float dots;varying float lit,sun,far,hi,crest;const vec3 bg=vec3(.035,.043,.063);
  void main(){float edge=1.;if(dots>.5){vec2 u=gl_PointCoord-.5;edge=smoothstep(.5,.28,length(u));}
  vec3 cold=mix(vec3(.20,.27,.40),vec3(.80,.87,1.),smoothstep(.30,.86,hi));float a=(.22+.98*sun)*(.42+.80*smoothstep(.12,.80,hi));vec3 c=cold*a;c+=glow*(lit*(.42+sun*1.35)+crest*1.3);
  if(dots<.5)c=c*.13;c=mix(bg+c,bg,far*far);gl_FragColor=vec4(c,1.)*edge;}`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, V)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
  const buf = (k, d) => { gl.bindBuffer(k, gl.createBuffer()); gl.bufferData(k, d, gl.STATIC_DRAW); }; buf(gl.ARRAY_BUFFER, v); buf(gl.ELEMENT_ARRAY_BUFFER, idx); const l = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['m', 'ptr', 'asp', 't', 'px', 'dots', 'wave', 'glow'].map(k => [k, gl.getUniformLocation(P, k)])); gl.clearColor(.035, .043, .063, 1); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const GLOW = getComputedStyle(document.documentElement).getPropertyValue('--glow').split(',').map(x => x / 255), SHIFT = { 1: [1, .616, .733], 2: [.84, .36, 1], 3: [.84, 1, .29] }, top = (i, j) => { let b = [i, j]; for (let y = j - 5; y <= j + 5; y++) for (let x = i - 5; x <= i + 5; x++) if (at(x, y) > at(...b)) b = [x, y]; return spot3(...b); }, PEAKS = [['ara', top(99, 97)], ['myl', top(260, 103)]].map(([id, p]) => [document.getElementById(id), p]);
  // two views: what the camera looks at, from which side, how far, how high
  const A = { c: [-.20, .19, -.03], a: .30, r: 1.12, y: .62 }, B = { c: [.40, .215, -.02], a: .95, r: 1.6, y: .65 }, BP = { ...B, a: 1.15, r: 1.7, y: .40 }, HOLD = 26, TURN = 17; let W = 0, H = 0, d = 1, aim = [.42, .28], ptr = [...aim], own = false, wave = [0, 0, 9], seen = true, last = 0, s = 0, goal = 0, go = 1, next = 12, yaw = 0, busy = false;
  const size = () => { d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); };
  const mat = (eye, to, fov, asp, shift) => { const f = 1 / Math.tan(fov / 2), N = .05, Z = 6, s = (a, b) => a.map((x, i) => x - b[i]), u = a => { const q = Math.hypot(...a); return a.map(x => x / q); }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const z = u(s(eye, to)), x = u(X([0, 1, 0], z)), y = X(z, x), a = (Z + N) / (N - Z), b = 2 * Z * N / (N - Z), k = f / asp, T = [-D(x, eye), -D(y, eye), -D(z, eye)], o = [];
    const col = (X_, Y_, Z_, w) => o.push(k * X_ - shift[0] * Z_, f * Y_ - shift[1] * Z_, a * Z_ + b * w, -Z_); col(x[0], y[0], z[0], 0); col(x[1], y[1], z[1], 0); col(x[2], y[2], z[2], 0); col(T[0], T[1], T[2], 1); return new Float32Array(o); };
  // the lamp changes from the pink of the cap to violet with the place on the screen
  const mix = () => { const c = +(document.documentElement.dataset.c ?? 3), k = Math.min(1, Math.max(0, ptr[0] * .5 + .5)), a = SHIFT[1], b = SHIFT[c]; return a.map((x, i) => x + (b[i] - x) * k); };
  const draw = now => {
    const t = now / 1000, dt = Math.min(.05, t - last || .016); last = t; const phone = W < H, e = calm ? 1 : 1 - Math.exp(-dt * 2.6);
    if (!own && !calm) aim = [(phone ? .1 : .42) + Math.sin(t * .31) * .42, .22 + Math.sin(t * .47) * .2];
    ptr = ptr.map((x, i) => x + (aim[i] - x) * e); wave[2] += dt; yaw += ((calm ? 0 : ptr[0] * .03) - yaw) * e * .3;
    // one slow turn, then a long rest: a cosine has no jerk at either end
    if (!calm) { next -= busy ? 0 : dt; if (next < 0) { goal = 1 - goal; next = HOLD + TURN; go = 0; } go = Math.min(1, go + dt / TURN); const g = .5 - .5 * Math.cos(Math.PI * go); s = goal ? g : 1 - g; }
    const m = k => A[k] + ((phone ? BP : B)[k] - A[k]) * s, C = A.c.map((x, i) => x + (B.c[i] - x) * s), a = m('a') + yaw, R = m('r') * (phone ? 1.15 : 1), M = mat([C[0] + Math.sin(a) * R, m('y'), C[2] + Math.cos(a) * R], C, .72, W / H, phone ? [.02 - .15 * s, -.10 + .45 * s] : [.34 - .074 * s, -.12 + .253 * s]);
    gl.uniformMatrix4fv(U.m, false, M); gl.uniform2f(U.ptr, ...ptr); gl.uniform1f(U.asp, W / H); gl.uniform1f(U.t, t % 1000); gl.uniform1f(U.px, d * Math.max(.8, H / 900)); gl.uniform3f(U.wave, ...wave); gl.uniform3f(U.glow, ...mix());
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(U.dots, 0); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); gl.uniform1f(U.dots, 1); gl.drawArrays(gl.POINTS, 0, NX * NY);
    // a label stands on its summit and hides when it would touch the header, the edge or the text
    PEAKS.forEach(([el, p], i) => { const q = [0, 1, 3].map(k => M[k] * p[0] + M[k + 4] * p[1] + M[k + 8] * p[2] + M[k + 12]), x = (q[0] / q[2] * .5 + .5) * W, y = (.5 - q[1] / q[2] * .5) * H, w = el.offsetWidth, hd = el.offsetHeight, b = document.getElementById('say').getBoundingClientRect(), k = document.getElementById('git').getBoundingClientRect();
      const off = z => z.width && x < z.right + 14 && x + w > z.left - 14 && y > z.top - 10 && y - hd < z.bottom + 10, show = q[2] > 0 && x > 12 && x + w < W - 12 && y - hd > 66 && !off(b) && !off(k) && (i ? s > .55 : true); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateY(-100%)`; el.style.opacity = show ? 1 : 0; el.style.visibility = show ? 'visible' : 'hidden'; });
  };
  let queued = false; const once = () => { if (calm && !queued) { queued = true; requestAnimationFrame(n => { queued = false; draw(n); }); } }, odd = false, loop = n => { if (!seen) return; odd = !odd; if (scrollY < H * 1.1 && (W > H || odd)) draw(n); requestAnimationFrame(loop); };
  const spot = e => [e.clientX / W * 2 - 1, 1 - e.clientY / H * 2]; let idle;
  addEventListener('pointermove', e => { if (e.target.closest?.('.say,.git')) { own = false; return; } own = true; aim = spot(e); clearTimeout(idle); idle = setTimeout(() => { own = false; }, e.pointerType === 'mouse' ? 6000 : 1500); once(); }, { passive: true });
  document.getElementById('top').addEventListener('click', e => { if (!calm && !e.target.closest('a')) wave = [...spot(e), 0]; }); for (const [el] of PEAKS) { el.addEventListener('pointerenter', () => { busy = true; }); el.addEventListener('pointerleave', () => { busy = false; }); el.hidden = false; }
  addEventListener('scroll', () => { cv.style.setProperty('--sky', Math.max(.22, 1 - scrollY / H * .9)); once(); }, { passive: true });
  addEventListener('resize', () => { size(); once(); }); document.addEventListener('visibilitychange', () => { const was = seen; seen = !document.hidden; if (seen && !was && !calm) requestAnimationFrame(loop); });
  if (/[?&]myler/.test(location.search)) { s = goal = 1; next = 1e9; } size(); draw(performance.now()); cv.classList.add('on'); if (!calm) requestAnimationFrame(loop);
};
if (gl) start().catch(e => console.log('background', e.message));

for (const x of document.querySelectorAll('.best li')) x.addEventListener('pointermove', e => { const b = x.getBoundingClientRect(); x.style.setProperty('--gx', e.clientX - b.left + 'px'); x.style.setProperty('--gy', e.clientY - b.top + 'px'); }, { passive: true });

// commits since October: who gets it, gets it
const git = document.getElementById('git'), days = await fetch('/commits.json?v=2').then(r => r.json()).catch(() => []);
if (days.length) {
  const off = (new Date(days[0][0] + 'T00:00Z').getUTCDay() + 6) % 7, P = 23, LV = [[1, '#4a3350'], [4, '#a0587f'], [9, '#ff9dbb'], [18, '#e9d27a'], [30, '#d6ff4a']], col = n => LV.reduce((c, [m, v]) => n >= m ? v : c, '#2a3040'), W = Math.ceil((days.length + off) / 7) * P - 4, names = git.dataset.m.split(','); let b = '', m = -1;
  days.forEach(([d, n], i) => { const j = i + off, x = (j / 7 | 0) * P; b += `<rect x="${x}" y="${j % 7 * P}" width="19" height="19" rx="5" fill="${col(n)}"/>`; const k = +d.slice(5, 7); if (k !== m) { m = k; const t = names[k - 10]; if (t) b += `<text x="${x + (d.slice(8) === '01' && j % 7 ? P : 0)}" y="${7 * P + 14}">${t}</text>`; } });
  git.insertAdjacentHTML('beforeend', `<svg width="${W}" height="${7 * P + 18}" viewBox="0 0 ${W} ${7 * P + 18}" aria-hidden="true">${b}</svg>`); document.getElementById('gitn').textContent = days.reduce((a, d) => a + d[1], 0).toLocaleString(document.documentElement.lang === 'ru' ? 'ru' : 'en'); git.hidden = false;
}
const Q = new URLSearchParams(location.search), h1 = document.getElementById('slogan'), S = JSON.parse(h1.dataset.v), at = Math.min(S.length, Math.max(1, +Q.get('t') || 1)); if (at > 1) h1.textContent = S[at - 1];
if (Q.has('pick')) {   // the stand for Yury: yury.digital/?pick
  const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.append(m); document.body.classList.add('picking'); const box = document.createElement('div'), out = document.createElement('output'); box.className = 'pick'; box.append('Слоган');
  const show = n => { h1.textContent = S[n - 1]; out.textContent = `Мой выбор: ${n}`; for (const b of box.querySelectorAll('button')) b.setAttribute('aria-pressed', b.textContent === String(n)); history.replaceState(null, '', `?pick&t=${n}`); };
  S.forEach((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.onclick = () => show(i + 1); box.append(b); }); box.append(out); document.body.append(box); show(at);
}
