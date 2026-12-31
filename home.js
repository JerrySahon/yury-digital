// Mount Aragats out of light: 288 x 223 real heights (Terrain Tiles, SRTM). The pointer is a lamp, a click sends a wave, a drag turns it.
const NX = 288, NY = 223, cv = document.getElementById('sky'), gl = cv.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'low-power' }), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const start = async () => {
  const r = await fetch('f/aragats.bin'); if (!r.ok) return; const h = new Uint16Array(await r.arrayBuffer()), v = new Float32Array(NX * NY * 4);
  const at = (i, j) => h[Math.min(NY - 1, Math.max(0, j)) * NX + Math.min(NX - 1, Math.max(0, i))] / 65535;
  // x: west to east, z: north to south, y: height; the 4th number is how much a slope turns to the evening sun
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = (j * NX + i) * 4, dx = at(i + 1, j) - at(i - 1, j), dz = at(i, j + 1) - at(i, j - 1); v[k] = (i / (NX - 1) - .5) * 2; v[k + 1] = at(i, j); v[k + 2] = (j / (NY - 1) - .5) * 1.55; v[k + 3] = Math.max(0, Math.min(1, .42 + dx * 9 - dz * 5)); }
  const idx = new Uint16Array((NX - 1) * (NY - 1) * 6); let n = 0; for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; idx.set([a, a + NX, a + 1, a + 1, a + NX, a + NX + 1], n); n += 6; }
  const V = `attribute vec4 p;uniform mat4 m;uniform vec2 ptr;uniform float asp,t,px,dots;uniform vec3 wave;varying float lit,sun,far,hi,crest;
  void main(){vec3 q=vec3(p.x,p.y*.62,p.z);vec4 c=m*vec4(q,1.);vec2 s=c.xy/c.w;vec2 d=(s-ptr)*vec2(asp,1.);lit=exp(-dot(d,d)*5.5);
  vec2 e=(s-wave.xy)*vec2(asp,1.);float R=length(e)-wave.z*1.1;crest=exp(-R*R*90.)*max(0.,1.-wave.z/1.9);
  q.y+=lit*.012*sin(t*1.7+p.x*42.+p.z*31.)+crest*.055;c=m*vec4(q,1.);far=smoothstep(1.05,2.75,c.w);sun=p.w;hi=p.y;gl_Position=c;if(dots>.5)gl_Position.z-=.0012*c.w;gl_PointSize=px*mix(2.5,1.15,far)*(1.+lit*.55+crest);}`;
  const F = `precision mediump float;uniform vec3 glow;uniform float dots;varying float lit,sun,far,hi,crest;const vec3 bg=vec3(.035,.043,.063);
  void main(){float edge=1.;if(dots>.5){vec2 u=gl_PointCoord-.5;edge=smoothstep(.5,.28,length(u));}
  vec3 cold=mix(vec3(.20,.27,.40),vec3(.80,.87,1.),smoothstep(.35,.92,hi));float a=(.22+.98*sun)*(.42+.80*smoothstep(.12,.85,hi));vec3 c=cold*a;c+=glow*(lit*(.42+sun*1.35)+crest*1.3);
  if(dots<.5)c=c*.13;c=mix(bg+c,bg,far*far);gl_FragColor=vec4(mix(bg,c,1.),1.)*edge;}`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, V.replace(/uniform float asp,t,px,dots/, 'uniform mediump float asp,t,px,dots'))); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
  const buf = (k, d) => { gl.bindBuffer(k, gl.createBuffer()); gl.bufferData(k, d, gl.STATIC_DRAW); }; buf(gl.ARRAY_BUFFER, v); buf(gl.ELEMENT_ARRAY_BUFFER, idx); const l = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['m', 'ptr', 'asp', 't', 'px', 'dots', 'wave', 'glow'].map(k => [k, gl.getUniformLocation(P, k)])); gl.clearColor(.035, .043, .063, 1); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const HOME = [1, .616, .733], TOP = [(144 / (NX - 1) - .5) * 2, at(144, 116) * .62, (116 / (NY - 1) - .5) * 1.55], helm = document.getElementById('helm'), peak = document.getElementById('peak'), hint = document.getElementById('hint'); let W = 0, H = 0, d = 1, aim = [.42, .28], ptr = [...aim], own = false, wave = [0, 0, 9], glow = [...HOME], want = HOME, turn = 0, spin = 0, held = null, par = [0, 0], yaw = 0, seen = true, last = 0;
  const size = () => { d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); };
  const mat = (eye, to, fov, asp, shift) => { const f = 1 / Math.tan(fov / 2), N = .05, Z = 6, s = (a, b) => a.map((x, i) => x - b[i]), u = a => { const q = Math.hypot(...a); return a.map(x => x / q); }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const z = u(s(eye, to)), x = u(X([0, 1, 0], z)), y = X(z, x), a = (Z + N) / (N - Z), b = 2 * Z * N / (N - Z), k = f / asp, T = [-D(x, eye), -D(y, eye), -D(z, eye)], o = [];
    const col = (X_, Y_, Z_, w) => o.push(k * X_ - shift[0] * Z_, f * Y_ - shift[1] * Z_, a * Z_ + b * w, -Z_); col(x[0], y[0], z[0], 0); col(x[1], y[1], z[1], 0); col(x[2], y[2], z[2], 0); col(T[0], T[1], T[2], 1); return new Float32Array(o); };
  const draw = now => {
    const t = now / 1000, dt = Math.min(.05, t - last || .016); last = t; const phone = W < H, e = calm ? 1 : 1 - Math.exp(-dt * 6);
    if (!own && !calm) aim = [(phone ? 0 : .38) + Math.sin(t * .31) * (phone ? .6 : .42), (phone ? .34 : .22) + Math.sin(t * .47) * .2];
    ptr = ptr.map((x, i) => x + (aim[i] - x) * e); glow = glow.map((x, i) => x + (want[i] - x) * e * .8); wave[2] += dt; if (!held) { turn += spin * dt; spin *= Math.exp(-dt * 2.2); } yaw += (((calm ? 0 : Math.sin(t * .09) * .10) + ptr[0] * .07) - yaw) * e * .4;
    const R = phone ? 1.62 : 1.42, a = .30 + yaw + turn, C = [.17, .30, -.03], eye = [C[0] + Math.sin(a) * R, .80, C[2] + Math.cos(a) * R];
    const M = mat(eye, C, .72, W / H, phone ? [.12, -.05] : [.30, .25]); gl.uniformMatrix4fv(U.m, false, M); gl.uniform2f(U.ptr, ...ptr); gl.uniform1f(U.asp, W / H); gl.uniform1f(U.t, t % 1000); gl.uniform1f(U.px, d * Math.max(.8, H / 900)); gl.uniform3f(U.wave, ...wave); gl.uniform3f(U.glow, ...glow);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(U.dots, 0); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); gl.uniform1f(U.dots, 1); gl.drawArrays(gl.POINTS, 0, NX * NY);
    // the label stands on the summit, the photo moves a little against the mountain
    const q = [0, 1, 3].map(i => M[i] * TOP[0] + M[i + 4] * TOP[1] + M[i + 8] * TOP[2] + M[i + 12]); peak.style.transform = `translate(${((q[0] / q[2] * .5 + .5) * W).toFixed(1)}px,${((.5 - q[1] / q[2] * .5) * H).toFixed(1)}px) translateY(-100%)`; const lx = (q[0] / q[2] * .5 + .5) * W, ly = (.5 - q[1] / q[2] * .5) * H, clash = lx < 8 || lx > W - (phone ? 190 : 210) || (ly < 130 && lx > W - (phone ? W : 620)); peak.style.opacity = clash ? 0 : 1; peak.style.pointerEvents = clash ? 'none' : '';
    par = par.map((x, i) => x + (ptr[i] - x) * e * .5); if (!phone) helm.style.transform = `translate(${(-par[0] * 14).toFixed(1)}px,${(par[1] * 8).toFixed(1)}px)`;
  };
  let queued = false; const once = () => { if (calm && !queued) { queued = true; requestAnimationFrame(n => { queued = false; draw(n); }); } }, loop = n => { if (!seen) return; if (scrollY < H * 1.15) draw(n); requestAnimationFrame(loop); };
  const spot = e => [e.clientX / W * 2 - 1, 1 - e.clientY / H * 2]; let idle;
  addEventListener('pointermove', e => { own = true; aim = spot(e); clearTimeout(idle); idle = setTimeout(() => { own = false; }, e.pointerType === 'mouse' ? 6000 : 1500);
    if (held) { const dx = e.clientX - held[0], n = performance.now(); held[2] += Math.abs(dx); turn -= dx * .0045; spin = -dx * .0045 / Math.max(.008, (n - held[1]) / 1000); held[0] = e.clientX; held[1] = n; if (held[2] > 6) { document.body.classList.add('drag'); hint.classList.add('off'); } } once(); }, { passive: true });
  document.getElementById('top').addEventListener('pointerdown', e => { if (e.target.closest('a')) return; held = [e.clientX, performance.now(), 0]; spin = 0; aim = spot(e); once(); });
  const drop = e => { if (!held) return; if (held[2] < 6 && !calm && e.type === 'pointerup') wave = [...spot(e), 0]; else if (performance.now() - held[1] > 90) spin = 0; spin = Math.max(-2, Math.min(2, spin)); held = null; document.body.classList.remove('drag'); once(); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('scroll', () => { cv.style.setProperty('--sky', Math.max(.25, 1 - scrollY / H * .9)); once(); }, { passive: true });
  addEventListener('resize', () => { size(); once(); }); document.addEventListener('visibilitychange', () => { const was = seen; seen = !document.hidden; if (seen && !was && !calm) requestAnimationFrame(loop); });
  // real snow of the last 24 hours, from yury.digital/powder
  fetch('/powder/data/latest.json').then(r => r.json()).then(d => { const x = d.forecast?.past?.at(-1); if (!x || Date.now() - Date.parse(d.at) > 40 * 36e5) return; document.getElementById('snow').textContent = x.cm >= 1 ? `${Math.round(x.cm)} cm of new snow at Myler` : 'No new snow at Myler'; }).catch(() => {}); peak.hidden = false;
  size(); draw(performance.now()); cv.classList.add('on'); if (!calm) requestAnimationFrame(loop);
};
if (gl) start().catch(e => console.log('background', e.message));
