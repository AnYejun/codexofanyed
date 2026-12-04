// Interactive illustrations. Each one is a function (element, lang) => void.
// Put <figure class="illus" data-illus="NAME"><figcaption>…</figcaption></figure> in a post,
// and add NAME → function to the `illustrations` export at the bottom.

const NS = 'http://www.w3.org/2000/svg';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tr = (lang, ko, en) => (lang === 'ko' ? ko : en);
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const MARK = `<svg class="mark" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27.5" fill="none" stroke="currentColor" stroke-width="5"/><path d="M14 24.5c6-2.6 12-2.3 16.4 1.2v19.6c-4.4-3.2-10.4-3.5-16.4-1.1z" fill="currentColor"/><path d="M50 24.5c-6-2.6-12-2.3-16.4 1.2v19.6c4.4-3.2 10.4-3.5 16.4-1.1z" fill="currentColor"/><rect x="29.6" y="15" width="4.8" height="6.5" rx="2.4" fill="currentColor"/></svg>`;

export function svgEl(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
export function stage(fig, badge) {
  const s = document.createElement('div');
  s.className = 'stage';
  if (badge) s.dataset.badge = badge;
  fig.insertBefore(s, fig.querySelector('figcaption'));
  return s;
}
export function onVisible(el, cb) {
  new IntersectionObserver(([e]) => cb(e.isIntersecting), { threshold: 0.05 }).observe(el);
}
function toSvgPoint(svg, e) {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

/* ------------------------------------------------------------------ */
/* field — hero dot field that leans away from the cursor              */
/* ------------------------------------------------------------------ */
function field(el) {
  const c = document.createElement('canvas');
  el.appendChild(c);
  const ctx = c.getContext('2d');
  let W = 0, H = 0, pts = [], fg, ac, running = false, raf;
  const m = { x: -9999, y: -9999 };
  const colors = () => { fg = css('--fg'); ac = css('--accent'); };
  colors();
  document.addEventListener('themechange', () => { colors(); if (!running) draw(); });

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = el.clientWidth; H = el.clientHeight;
    c.width = W * dpr; c.height = H * dpr;
    c.style.width = W + 'px'; c.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pts = [];
    const s = W < 700 ? 22 : 28;
    for (let y = s; y < H; y += s) for (let x = s / 2; x < W; x += s) pts.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 });
    draw();
  }
  new ResizeObserver(resize).observe(el);
  const host = el.parentElement;
  host.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; });
  host.addEventListener('pointerleave', () => { m.x = m.y = -9999; });

  function step() {
    const R = 150;
    for (const p of pts) {
      const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1;
      if (d < R) { const f = (1 - d / R) ** 2 * 3.2; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
      p.vx += (p.ox - p.x) * 0.05; p.vy += (p.oy - p.y) * 0.05;
      p.vx *= 0.84; p.vy *= 0.84; p.x += p.vx; p.y += p.vy;
    }
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      const d = Math.hypot(p.x - m.x, p.y - m.y);
      const k = Math.max(0, 1 - d / 220);
      const fade = Math.min(1, (p.oy / H) * 1.3);
      ctx.globalAlpha = 0.07 + fade * 0.13 + k * 0.6;
      ctx.fillStyle = k > 0.15 ? ac : fg;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.1 + k * 1.6, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function loop() { step(); draw(); raf = requestAnimationFrame(loop); }
  if (!reduced) onVisible(el, (v) => {
    if (v && !running) { running = true; loop(); }
    else if (!v && running) { running = false; cancelAnimationFrame(raf); }
  });
}

/* ------------------------------------------------------------------ */
/* codex — a book whose pages you flip by dragging                     */
/* ------------------------------------------------------------------ */
function codex(fig, lang) {
  const st = stage(fig, tr(lang, '드래그 · 탭', 'drag · tap'));
  const words = tr(lang, ['생각', '선', '블록', '빛', '리듬', '시선'], ['idea', 'line', 'block', 'light', 'rhythm', 'gaze']);
  const backs = tr(lang, ['접어두기', '이어서', '다음 장', '천천히', '다시', '마지막'], ['fold', 'and then', 'next', 'slowly', 'again', 'last']);
  const N = words.length;
  const svg = svgEl('svg', { viewBox: '0 0 640 400', role: 'img', 'aria-label': tr(lang, '넘겨볼 수 있는 책', 'A book you can flip') }, st);
  svgEl('ellipse', { cx: 320, cy: 364, rx: 272, ry: 14, fill: '#000', opacity: 0.28 }, svg);
  const R = 'M320 62 Q445 44 572 54 L572 338 Q445 328 320 346 Z';
  const Lp = 'M320 62 Q195 44 68 54 L68 338 Q195 328 320 346 Z';
  const lines = (g, x0, x1, y0, n, seed = 1) => {
    for (let k = 0; k < n; k++) {
      const w = (x1 - x0) * (0.55 + (((k + 1) * 37 * seed) % 45) / 100);
      svgEl('rect', { x: x0, y: y0 + k * 16, width: Math.min(w, x1 - x0), height: 6, rx: 3, class: 'bk-line' }, g);
    }
  };
  // base pages
  const baseL = svgEl('g', {}, svg);
  svgEl('path', { d: Lp, class: 'bk-face' }, baseL);
  svgEl('text', { x: 104, y: 112, class: 'bk-word' }, baseL).textContent = 'codex';
  svgEl('text', { x: 104, y: 136, class: 'bk-no' }, baseL).textContent = 'of anyed';
  lines(baseL, 104, 284, 180, 7, 3);
  const baseR = svgEl('g', {}, svg);
  svgEl('path', { d: R, class: 'bk-face' }, baseR);
  svgEl('circle', { cx: 446, cy: 180, r: 34, class: 'bk-glyph-s' }, baseR);
  svgEl('text', { x: 446, y: 268, class: 'bk-no', 'text-anchor': 'middle' }, baseR).textContent = tr(lang, '끝 — 다음 글에서', 'fin — see you next post');

  const glyph = (g, i) => {
    const cx = 446, cy = 170;
    if (i === 0) svgEl('circle', { cx, cy, r: 40, class: 'bk-glyph' }, g);
    if (i === 1) svgEl('path', { d: `M${cx - 62} ${cy} q15.5 -34 31 0 t31 0 t31 0 t31 0`, class: 'bk-glyph-s' }, g);
    if (i === 2) [[-58, 34], [-18, 22], [10, 48]].forEach(([dx, w], k) => svgEl('rect', { x: cx + dx, y: cy - 22 + (k % 2) * 8, width: w, height: 40, rx: 7, class: 'bk-glyph' }, g));
    if (i === 3) {
      svgEl('circle', { cx, cy, r: 22, class: 'bk-glyph' }, g);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        svgEl('line', { x1: cx + Math.cos(a) * 34, y1: cy + Math.sin(a) * 34, x2: cx + Math.cos(a) * 46, y2: cy + Math.sin(a) * 46, class: 'bk-glyph-s' }, g);
      }
    }
    if (i === 4) [18, 44, 28, 60, 36, 22].forEach((h, k) => svgEl('rect', { x: cx - 55 + k * 19, y: cy - h / 2, width: 10, height: h, rx: 5, class: 'bk-glyph' }, g));
    if (i === 5) {
      svgEl('path', { d: `M${cx - 56} ${cy} Q${cx} ${cy - 44} ${cx + 56} ${cy} Q${cx} ${cy + 44} ${cx - 56} ${cy} Z`, class: 'bk-glyph-s' }, g);
      svgEl('circle', { cx, cy, r: 13, class: 'bk-glyph' }, g);
    }
  };

  const pages = [];
  for (let i = 0; i < N; i++) {
    const g = svgEl('g', { class: 'bk-page' }, svg);
    const front = svgEl('g', {}, g);
    svgEl('path', { d: R, class: 'bk-face' }, front);
    svgEl('text', { x: 548, y: 92, class: 'bk-no', 'text-anchor': 'end' }, front).textContent = String(i + 1).padStart(2, '0');
    glyph(front, i);
    svgEl('text', { x: 446, y: 262, class: 'bk-word', 'text-anchor': 'middle' }, front).textContent = words[i];
    lines(front, 360, 534, 284, 2, i + 2);
    const back = svgEl('g', { transform: 'translate(640 0) scale(-1 1)' }, g);
    svgEl('path', { d: Lp, class: 'bk-face' }, back);
    svgEl('text', { x: 104, y: 92, class: 'bk-no' }, back).textContent = backs[i];
    lines(back, 104, 284, 120, 11, i + 5);
    const shade = svgEl('path', { d: R, fill: '#000', opacity: 0, 'pointer-events': 'none' }, g);
    pages.push({ g, front, back, shade });
  }
  svgEl('line', { x1: 320, y1: 62, x2: 320, y2: 346, class: 'bk-spine' }, svg);

  // controls
  const ctr = document.createElement('div');
  ctr.className = 'controls';
  ctr.innerHTML = `<label>${tr(lang, '페이지', 'Page')}<input type="range" min="0" max="${N}" step="0.01" value="0"><output>0 / ${N}</output></label>`;
  st.appendChild(ctr);
  const range = ctr.querySelector('input'), out = ctr.querySelector('output');

  let cur = 0, target = 0, drag = null;
  function render() {
    const right = [], left = [];
    pages.forEach((p, i) => {
      const a = clamp(cur - i, 0, 1) * Math.PI;
      const s = Math.cos(a), lift = Math.sin(a);
      p.g.setAttribute('transform', `translate(320 ${-lift * 10}) scale(${s.toFixed(4)} 1) translate(-320 0)`);
      p.front.style.display = s >= 0 ? '' : 'none';
      p.back.style.display = s < 0 ? '' : 'none';
      p.shade.setAttribute('opacity', (lift * 0.32).toFixed(3));
      (a <= Math.PI / 2 ? right : left).push(i);
    });
    right.sort((a, b) => b - a).forEach((i) => svg.insertBefore(pages[i].g, svg.lastChild));
    left.sort((a, b) => a - b).forEach((i) => svg.insertBefore(pages[i].g, svg.lastChild));
    range.value = cur;
    out.textContent = `${Math.round(cur)} / ${N}`;
  }
  function tick() {
    if (!drag) cur += (target - cur) * (reduced ? 1 : 0.12);
    if (Math.abs(target - cur) < 0.001) cur = target;
    render();
    if (drag || cur !== target) requestAnimationFrame(tick); else ticking = false;
  }
  let ticking = false;
  const kick = () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } };

  svg.addEventListener('pointerdown', (e) => {
    svg.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, p: cur, moved: false };
    kick();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const w = svg.getBoundingClientRect().width;
    const dx = drag.x - e.clientX;
    if (Math.abs(dx) > 5) drag.moved = true;
    cur = target = clamp(drag.p + dx / (w * 0.32), 0, N);
  });
  const end = (e) => {
    if (!drag) return;
    if (!drag.moved) {
      const r = svg.getBoundingClientRect();
      target = clamp(Math.round(cur) + (e.clientX - r.left > r.width / 2 ? 1 : -1), 0, N);
    } else target = clamp(Math.round(cur), 0, N);
    drag = null;
    kick();
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  range.addEventListener('input', () => { target = cur = +range.value; render(); });
  range.addEventListener('change', () => { target = Math.round(+range.value); kick(); });
  render();
  let opened = false;
  onVisible(st, (v) => { if (v && !opened) { opened = true; setTimeout(() => { target = 1; kick(); }, 500); } });
}

/* ------------------------------------------------------------------ */
/* tokens — a sentence becomes blocks; blocks look at each other       */
/* ------------------------------------------------------------------ */
function tokens(fig, lang) {
  const st = stage(fig, tr(lang, '입력 · 호버', 'type · hover'));
  st.innerHTML = `<div class="tk-wrap">
    <label class="tk-input"><input type="text" spellcheck="false" aria-label="${tr(lang, '문장 입력', 'Type a sentence')}">${MARK}</label>
    <div class="tk-stage"><svg class="tk-arcs"></svg><div class="tk-row"></div></div>
    <p class="tk-read mono" aria-live="polite"></p></div>`;
  const input = st.querySelector('input'), row = st.querySelector('.tk-row'), arcs = st.querySelector('.tk-arcs'),
    read = st.querySelector('.tk-read'), stg = st.querySelector('.tk-stage');
  input.value = tr(lang, '아침 산책을 영화처럼 만들어줘', 'make my morning walk feel like a film');

  const tokenize = (s) => {
    const out = [];
    s.trim().split(/\s+/).filter(Boolean).forEach((w) => {
      const ko = /[가-힣]/.test(w), chars = [...w], size = ko ? 2 : 4;
      if (chars.length <= (ko ? 2 : 5)) out.push(w);
      else for (let k = 0; k < chars.length; k += size) out.push(chars.slice(k, k + size).join(''));
    });
    return out.slice(0, 24);
  };
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0) % 50257; };
  const score = (a, b, i, j) => {
    const A = new Set([...a.toLowerCase()]), B = new Set([...b.toLowerCase()]);
    const shared = [...B].filter((c) => A.has(c)).length;
    return 0.6 * (shared / Math.max(A.size, B.size, 1)) + 0.4 * Math.exp(-Math.abs(i - j) / 2.2);
  };

  let toks = [], cur = 0, lastUser = 0;
  function build() {
    toks = tokenize(input.value);
    row.innerHTML = '';
    toks.forEach((t, i) => {
      const b = document.createElement('button');
      b.className = 'tk'; b.type = 'button';
      b.innerHTML = `${t.replace(/[<&]/g, '')}<small>${hash(t)}</small>`;
      const pick = () => { lastUser = Date.now(); focus(i); };
      b.addEventListener('pointerenter', pick);
      b.addEventListener('focus', pick);
      b.addEventListener('click', pick);
      row.appendChild(b);
    });
    focus(0);
  }
  function focus(i) {
    if (!toks.length) { arcs.innerHTML = ''; read.textContent = ''; return; }
    cur = i = clamp(i, 0, toks.length - 1);
    const sc = toks.map((t, j) => (j === i ? 0 : score(toks[i], t, i, j)));
    const max = Math.max(...sc, 0.001);
    const btns = [...row.children];
    const base = stg.getBoundingClientRect();
    arcs.setAttribute('viewBox', `0 0 ${base.width} ${base.height}`);
    arcs.innerHTML = '';
    const pos = btns.map((b) => { const r = b.getBoundingClientRect(); return { x: r.left - base.left + r.width / 2, y: r.top - base.top }; });
    let best = -1;
    btns.forEach((b, j) => {
      const s = j === i ? 1 : sc[j] / max;
      b.style.setProperty('--a', s.toFixed(3));
      b.classList.toggle('on', j === i);
      if (j === i || s < 0.12) return;
      if (best < 0 || sc[j] > sc[best]) best = j;
      const a = pos[i], c = pos[j];
      const h = 26 + Math.abs(c.x - a.x) * 0.3;
      const cy = Math.max(Math.min(a.y, c.y) - 2 * h, -40);
      svgEl('path', {
        d: `M${a.x} ${a.y - 4} Q${(a.x + c.x) / 2} ${cy} ${c.x} ${c.y - 4}`,
        'stroke-width': (1 + 4 * s).toFixed(2), opacity: (0.12 + 0.88 * s * s).toFixed(3),
      }, arcs);
    });
    read.innerHTML = best < 0 ? '' :
      `<b>“${toks[i]}”</b> ${tr(lang, '이(가) 가장 많이 보는 블록', 'attends most to')} → <b>“${toks[best]}”</b> · ${(sc[best]).toFixed(2)}`;
  }
  input.addEventListener('input', () => { lastUser = Date.now(); build(); });
  new ResizeObserver(() => focus(cur)).observe(stg);
  let vis = false;
  onVisible(st, (v) => (vis = v));
  if (!reduced) setInterval(() => { if (vis && Date.now() - lastUser > 5000 && toks.length) focus((cur + 1) % toks.length); }, 1700);
  build();
}

/* ------------------------------------------------------------------ */
/* line — a cubic Bézier, with de Casteljau's construction             */
/* ------------------------------------------------------------------ */
function line(fig, lang) {
  const st = stage(fig, tr(lang, '점을 끌어보세요', 'drag the points'));
  const svg = svgEl('svg', { viewBox: '0 0 640 380' }, st);
  for (let x = 40; x < 640; x += 40) svgEl('line', { x1: x, y1: 0, x2: x, y2: 380, class: 'bz-grid' }, svg);
  for (let y = 40; y < 380; y += 40) svgEl('line', { x1: 0, y1: y, x2: 640, y2: y, class: 'bz-grid' }, svg);
  const P = [[90, 300], [170, 80], [470, 80], [550, 300]];
  const h1 = svgEl('line', { class: 'bz-handle' }, svg), h2 = svgEl('line', { class: 'bz-handle' }, svg);
  const curve = svgEl('path', { class: 'bz-curve' }, svg);
  const trace = svgEl('path', { class: 'bz-trace' }, svg);
  const l1 = [0, 1].map(() => svgEl('line', { class: 'bz-l1' }, svg));
  const l2 = [0, 1].map(() => svgEl('line', { class: 'bz-l2' }, svg));
  const m1 = [0, 1, 2].map(() => svgEl('circle', { r: 4, class: 'bz-m' }, svg));
  const m2 = [0, 1].map(() => svgEl('circle', { r: 5, class: 'bz-m2' }, svg));
  const dot = svgEl('circle', { r: 9, class: 'bz-dot' }, svg);
  const handles = P.map((_, k) => {
    const g = svgEl('g', {}, svg);
    const label = svgEl('text', { class: 'bz-label' }, g); label.textContent = 'P' + k;
    const c = svgEl('circle', { r: 10, class: 'bz-pt' + (k === 1 || k === 2 ? ' ctl' : '') }, g);
    const hit = svgEl('circle', { r: 26, class: 'bz-hit' }, g);
    hit.addEventListener('pointerdown', (e) => {
      hit.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const p = toSvgPoint(svg, ev);
        P[k] = [Math.round(clamp(p.x, 12, 628)), Math.round(clamp(p.y, 12, 368))];
        update();
      };
      const up = () => { hit.removeEventListener('pointermove', move); hit.removeEventListener('pointerup', up); };
      hit.addEventListener('pointermove', move);
      hit.addEventListener('pointerup', up);
    });
    return { c, hit, label };
  });
  const ctr = document.createElement('div');
  ctr.className = 'controls';
  ctr.innerHTML = `<label>t<input type="range" min="0" max="1" step="0.001" value="0.5"><output>0.50</output></label><button class="btn-ghost" type="button"></button>`;
  st.appendChild(ctr);
  const code = document.createElement('pre');
  code.className = 'bz-code';
  st.appendChild(code);
  const spacer = document.createElement('div'); spacer.style.height = '24px'; st.appendChild(spacer);
  const range = ctr.querySelector('input'), out = ctr.querySelector('output'), btn = ctr.querySelector('button');
  let t = 0.5, playing = !reduced, dir = 1;
  const setBtn = () => (btn.textContent = playing ? tr(lang, '❚❚ 멈춤', '❚❚ Pause') : tr(lang, '▶ 재생', '▶ Play'));
  setBtn();

  const L = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const set = (el, a, b) => { el.setAttribute('x1', a[0]); el.setAttribute('y1', a[1]); el.setAttribute('x2', b[0]); el.setAttribute('y2', b[1]); };
  const at = (el, p) => { el.setAttribute('cx', p[0]); el.setAttribute('cy', p[1]); };
  const bez = (t) => { const a = L(P[0], P[1], t), b = L(P[1], P[2], t), c = L(P[2], P[3], t), d = L(a, b, t), e = L(b, c, t); return [L(d, e, t), [a, b, c], [d, e]]; };
  function update() {
    set(h1, P[0], P[1]); set(h2, P[3], P[2]);
    curve.setAttribute('d', `M${P[0]} C${P[1]} ${P[2]} ${P[3]}`);
    let d = '';
    for (let k = 0; k <= 60; k++) { const [p] = bez((k / 60) * t); d += (k ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    trace.setAttribute('d', d);
    const [p, [a, b, c], [dd, e]] = bez(t);
    set(l1[0], a, b); set(l1[1], b, c); set(l2[0], dd, e);
    at(m1[0], a); at(m1[1], b); at(m1[2], c); at(m2[0], dd); at(m2[1], e); at(dot, p);
    handles.forEach((h, k) => {
      at(h.c, P[k]); at(h.hit, P[k]);
      h.label.setAttribute('x', P[k][0] + 16); h.label.setAttribute('y', P[k][1] - 14);
    });
    range.value = t; out.textContent = t.toFixed(2);
    const n = (q) => `<b>${q[0]} ${q[1]}</b>`;
    code.innerHTML = `&lt;path d="M ${n(P[0])} C ${n(P[1])}, ${n(P[2])}, ${n(P[3])}" /&gt;\nB(${t.toFixed(2)}) = (${p[0].toFixed(1)}, ${p[1].toFixed(1)})`;
  }
  range.addEventListener('input', () => { t = +range.value; playing = false; setBtn(); update(); });
  btn.addEventListener('click', () => { playing = !playing; setBtn(); });
  let vis = false;
  onVisible(st, (v) => (vis = v));
  (function loop() {
    if (playing && vis) { t += 0.004 * dir; if (t >= 1 || t <= 0) { dir *= -1; t = clamp(t, 0, 1); } update(); }
    requestAnimationFrame(loop);
  })();
  update();
}

/* ------------------------------------------------------------------ */
/* topology — 1:1, 1:N, N:1, N:1+AI                                    */
/* ------------------------------------------------------------------ */
function topology(fig, lang) {
  const st = stage(fig, tr(lang, '모드를 바꿔보세요', 'switch the mode'));
  const svg = svgEl('svg', { viewBox: '0 0 640 400', role: 'img', 'aria-label': tr(lang, '관계의 위상 구조', 'Topology of relationships') }, st);
  const gE = svgEl('g', {}, svg), gN = svgEl('g', {}, svg);
  const NP = 15;
  const mk = (cls, r) => ({ x: 320, y: 200, tx: 320, ty: 200, r, tr: r, o: 1, to: 1, el: svgEl('circle', { class: cls, r }, gN) });
  const people = Array.from({ length: NP }, () => mk('tp-node', 6));
  const hub = mk('tp-hub', 7);
  const aiG = svgEl('g', {}, gN);
  const aiRect = svgEl('rect', { width: 34, height: 34, rx: 9, class: 'tp-ai' }, aiG);
  const aiT = svgEl('text', { class: 'tp-ai-t', dy: 4 }, aiG); aiT.textContent = 'AI';
  const hubT = svgEl('text', { class: 'tp-hub-t', dy: 4 }, gN); hubT.textContent = tr(lang, '나', 'me');
  const ai = { x: 320, y: 200, tx: 320, ty: 200, o: 0, to: 0 };
  const humans = [hub, ...people];
  let edges = [];

  const ring = (k, n, rx = 240, ry = 150, cx = 320, cy = 200) => {
    const a = (k / n) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  };
  const MODES = {
    '1:1': {
      b: tr(lang, '1:1 — 개별적 노동', '1:1 — labour, one at a time'),
      s: tr(lang, '한 사람의 시간이 한 사람에게. 시간을 더 쓰는 것 말고는 늘릴 방법이 없다.', 'One person’s time, to one person. The only way to grow is to spend more hours.'),
      layout() {
        humans.forEach((h, k) => {
          const pair = k >> 1, side = k & 1, col = pair % 4, row = pair >> 2;
          h.tx = 110 + col * 140 + (side ? 30 : -30); h.ty = 130 + row * 150; h.tr = 6;
        });
        hub.tr = 8; ai.to = 0; ai.tx = 320; ai.ty = 200;
        edges = [];
        for (let k = 0; k < humans.length; k += 2) edges.push([humans[k], humans[k + 1], 'both']);
      },
    },
    '1:N': {
      b: tr(lang, '1:N — AI의 생산 구조', '1:N — how AI produces'),
      s: tr(lang, '하나의 시스템이 모두에게 개인화된 결과물을 공급한다. 공급은 사실상 무한해진다.', 'One system supplies a personalised result to everyone. Supply becomes nearly unlimited.'),
      layout() {
        humans.forEach((h, k) => { const [x, y] = ring(k, humans.length); h.tx = x; h.ty = y; h.tr = 6; });
        hub.tr = 8; ai.to = 1; ai.tx = 320; ai.ty = 200;
        edges = humans.map((h) => [ai, h, 'ai']);
      },
    },
    'N:1': {
      b: tr(lang, 'N:1 — 무대 위의 사람', 'N:1 — the person on stage'),
      s: tr(lang, '다수의 관심과 신뢰가 한 사람에게 모인다. 사람의 시간과 애착은 늘어나지 않는다.', 'Many people’s attention and trust flow to one person. Human time and affection do not scale.'),
      layout() {
        people.forEach((h, k) => { const [x, y] = ring(k, NP); h.tx = x; h.ty = y; h.tr = 6; });
        hub.tx = 320; hub.ty = 200; hub.tr = 20; ai.to = 0; ai.tx = 320; ai.ty = 200;
        edges = people.map((h) => [h, hub, '']);
      },
    },
    'N:1+AI': {
      b: tr(lang, 'N:1 + AI — 증폭된 인간', 'N:1 + AI — the amplified human'),
      s: tr(lang, '관계는 사람이 소유하고, 생산은 AI가 확장한다.', 'The human owns the relationships; AI extends what they can make.'),
      layout() {
        people.forEach((h, k) => { const [x, y] = ring(k, NP); h.tx = x; h.ty = y; h.tr = 6; });
        hub.tx = 280; hub.ty = 200; hub.tr = 22; ai.to = 1; ai.tx = 372; ai.ty = 200;
        edges = [...people.map((h) => [h, hub, '']), [hub, ai, 'ai'], ...people.map((h) => [ai, h, 'ai'])];
      },
    },
  };

  const cap = document.createElement('div'); cap.className = 'tp-caption';
  const ctr = document.createElement('div'); ctr.className = 'controls';
  ctr.innerHTML = `<div class="seg" role="group">${Object.keys(MODES).map((k) => `<button type="button" data-m="${k}">${k}</button>`).join('')}</div>`;
  st.append(cap, ctr);
  let mode = '1:1', auto = !reduced, lines = [];
  function setMode(m) {
    mode = m;
    MODES[m].layout();
    cap.innerHTML = `<b>${MODES[m].b}</b><span>${MODES[m].s}</span>`;
    ctr.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
    gE.innerHTML = '';
    lines = edges.map(([a, b, cls]) => [a, b, svgEl('line', { class: 'tp-edge ' + cls }, gE)]);
  }
  ctr.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { auto = false; setMode(b.dataset.m); } });

  function frame() {
    const k = reduced ? 1 : 0.09;
    for (const h of humans) {
      h.x = lerp(h.x, h.tx, k); h.y = lerp(h.y, h.ty, k); h.r = lerp(h.r, h.tr, k);
      h.el.setAttribute('cx', h.x.toFixed(1)); h.el.setAttribute('cy', h.y.toFixed(1)); h.el.setAttribute('r', h.r.toFixed(1));
    }
    ai.x = lerp(ai.x, ai.tx, k); ai.y = lerp(ai.y, ai.ty, k); ai.o = lerp(ai.o, ai.to, k);
    aiG.setAttribute('transform', `translate(${ai.x.toFixed(1)} ${ai.y.toFixed(1)})`);
    aiG.setAttribute('opacity', ai.o.toFixed(2));
    aiRect.setAttribute('x', -17); aiRect.setAttribute('y', -17);
    hubT.setAttribute('x', hub.x.toFixed(1)); hubT.setAttribute('y', hub.y.toFixed(1));
    hubT.setAttribute('opacity', clamp((hub.r - 10) / 8, 0, 1).toFixed(2));
    for (const [a, b, el] of lines) {
      // trim the line so it starts/ends at the node's edge
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const ra = (a.r ?? 20) + 3, rb = (b.r ?? 20) + 3;
      el.setAttribute('x1', (a.x + (dx / d) * ra).toFixed(1)); el.setAttribute('y1', (a.y + (dy / d) * ra).toFixed(1));
      el.setAttribute('x2', (b.x - (dx / d) * rb).toFixed(1)); el.setAttribute('y2', (b.y - (dy / d) * rb).toFixed(1));
    }
  }
  let vis = false;
  onVisible(st, (v) => (vis = v));
  (function loop() { if (vis) frame(); requestAnimationFrame(loop); })();
  const order = Object.keys(MODES);
  setInterval(() => { if (auto && vis) setMode(order[(order.indexOf(mode) + 1) % order.length]); }, 4200);
  setMode('1:1');
  frame();
}

/* ------------------------------------------------------------------ */
/* leverage — V = C · L · Q                                            */
/* ------------------------------------------------------------------ */
function leverage(fig, lang) {
  const st = stage(fig, tr(lang, '가설적 모형', 'toy model'));
  const nf = new Intl.NumberFormat(lang === 'ko' ? 'ko-KR' : 'en-US', { maximumFractionDigits: 0 });
  const cf = new Intl.NumberFormat(lang === 'ko' ? 'ko-KR' : 'en-US', { notation: 'compact', maximumFractionDigits: 1 });
  st.innerHTML = `<div class="lv">
    <div class="lv-big"><small>${tr(lang, '가상 가치 창출 지수 V', 'Hypothetical value index V')}</small><strong>0</strong></div>
    <div class="lv-row"><span>${tr(lang, 'AI 이전', 'Before AI')}</span><div class="lv-bar"><i></i></div><output></output></div>
    <div class="lv-row"><span>${tr(lang, 'AI 이후', 'With AI')}</span><div class="lv-bar after"><i></i></div><output></output></div>
    <p class="lv-formula">V = <b>C</b> × <b>L</b> × <b>Q</b></p></div>
    <div class="controls">
      <label>${tr(lang, '관계 자본', 'Relational capital')} C<input type="range" data-k="c" min="2" max="6" step="0.01" value="4"><output></output></label>
      <label>${tr(lang, 'AI 레버리지', 'AI leverage')} L<input type="range" data-k="l" min="0" max="2" step="0.01" value="1"><output></output></label>
      <label>${tr(lang, '전환 계수', 'Conversion')} Q<input type="range" data-k="q" min="0.05" max="1" step="0.01" value="0.5"><output></output></label>
    </div>`;
  const big = st.querySelector('.lv-big strong');
  const [bBefore, bAfter] = st.querySelectorAll('.lv-bar i');
  const [oBefore, oAfter] = st.querySelectorAll('.lv-row output');
  const ins = [...st.querySelectorAll('.controls input')];
  function update() {
    const v = Object.fromEntries(ins.map((i) => [i.dataset.k, +i.value]));
    const C = Math.round(10 ** v.c), L = 10 ** v.l, Q = v.q;
    const before = C * Q, after = C * L * Q;
    ins[0].nextElementSibling.textContent = cf.format(C);
    ins[1].nextElementSibling.textContent = L.toFixed(L < 10 ? 1 : 0) + '×';
    ins[2].nextElementSibling.textContent = Q.toFixed(2);
    big.textContent = nf.format(after);
    const w = (x) => (Math.log10(x + 1) / 8) * 100 + '%';
    bBefore.style.width = w(before); bAfter.style.width = w(after);
    oBefore.textContent = cf.format(before); oAfter.textContent = cf.format(after);
  }
  ins.forEach((i) => i.addEventListener('input', update));
  update();
}

export const illustrations = { field, codex, tokens, line, topology, leverage };
