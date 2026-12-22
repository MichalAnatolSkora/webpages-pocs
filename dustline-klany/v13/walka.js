// v13: przebieg walki i plan komory z góry (rzut jak w pomiarach jaskiń: ściana z kreskami, podłoga jaśniejsza)
// WALKA.make(...) liczy całą walkę z góry (20 minut), WALKA.plan / WALKA.frame rysują ją w dowolnej minucie.
(() => {
  'use strict';
  const DUR = 20, W = 360, H = 300, CX = 180, CY = 150, RAD = 122;
  const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hs = (a, b, c = 0) => { let x = Math.imul(a * 374761393 + b * 668265263 + c * 1442695041, 1274126177); x ^= x >>> 13; x = Math.imul(x, 1103515245); x ^= x >>> 16; return ((x >>> 0) % 10000) / 10000; };
  const f1 = v => (+v).toFixed(1), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;

  // o: { seed, dir, edge (0..5: krawędź heksa, przez którą się wkopują), mode: 'klan' | 'bot' | 'wolny', win, A:[{nick,cls,c}], D:[...], tagA, tagD }
  function make(o) {
    const r = rng(o.seed * 7919 + 13), s = { ...o, dur: DUR, ev: [], hits: [o.A.map(() => 0), o.D.map(() => 0)], loss: [o.A.map(() => 0), o.D.map(() => 0)] };
    const dead = [o.A.map(() => []), o.D.map(() => [])]; // minuty śmierci
    const alive = (sd, i, m) => !dead[sd][i].some(x => m >= x && (sd === 1 && o.mode === 'bot' ? true : m < x + 2));
    s.dead = dead; s.alive = alive;
    s.ctrl = [];
    const ev = (m, k, x = {}) => s.ev.push({ m, k, ...x });
    ev(0, 'start');
    if (o.mode === 'wolny') {
      s.dig = o.win ? 11 + Math.floor(r() * 5) : 99;
      const top = o.win ? 100 : 50 + r() * 34, stop = o.win ? s.dig : 8 + Math.floor(r() * 5);
      for (let m = 0; m <= DUR; m++) s.ctrl.push(m >= stop ? top : top * Math.pow(m / stop, .9));
      ev(Math.round(stop / 2), 'half');
      if (o.win) { ev(s.dig, 'breach'); ev(s.dig + 2, 'hold'); } else ev(stop, 'cavein');
    } else {
      s.dig = 2 + Math.floor(r() * 3);
      ev(s.dig, 'breach');
      const hit = (m, sd) => {
        const vs = 1 - sd, L = [o.A, o.D];
        const ks = L[sd].map((_, i) => i).filter(i => alive(sd, i, m)), vi = L[vs].map((_, i) => i).filter(i => alive(vs, i, m));
        if (!ks.length || !vi.length) return false;
        // szturmowiec trafia częściej
        const wk = ks.map(i => ({ i, k: Math.pow(r(), L[sd][i].cls === 0 ? .55 : 1) })).sort((a, b) => b.k - a.k)[0].i, v = vi[Math.floor(r() * vi.length)];
        dead[vs][v].push(m); s.hits[sd][wk]++; s.loss[vs][v]++;
        ev(m, 'hit', { sd, i: wk, v });
        return true;
      };
      if (o.mode === 'bot') {
        // boty nie wracają: wygrana, gdy padnie ostatni
        const n = o.D.length, kill = o.win ? n : Math.min(n - 1, Math.max(1, Math.round(n * (.35 + r() * .4)))), end = o.win ? 13 + Math.floor(r() * 5) : DUR - 1;
        const at = Array.from({ length: kill }, (_, i) => i === kill - 1 && o.win ? end : s.dig + 1 + Math.floor(r() * (end - s.dig - 1))).sort((a, b) => a - b);
        const own = Array.from({ length: o.win ? 2 + Math.floor(r() * 4) : 7 + Math.floor(r() * 5) }, () => s.dig + 1 + Math.floor(r() * (end - s.dig - 1)));
        for (let m = 0; m <= DUR; m++) {
          own.filter(x => x === m).forEach(() => hit(m, 1));
          at.filter(x => x === m).forEach(() => { if (!hit(m, 0)) { const v = o.D.findIndex((_, i) => alive(1, i, m)); if (v >= 0) { dead[1][v].push(m); s.hits[0][0]++; s.loss[1][v]++; ev(m, 'hit', { sd: 0, i: 0, v }); } } });
          s.ctrl.push(100 * dead[1].filter(x => x.length).length / n);
        }
        if (o.win) ev(end, 'clear');
      } else {
        const end = o.win ? 60 + r() * 34 : 10 + r() * 30, w1 = r() * 6, w2 = r() * 6, amp = 10 + r() * 14;
        for (let m = 0; m <= DUR; m++) {
          const k = m <= s.dig ? 0 : (m - s.dig) / (DUR - s.dig), wob = Math.sin(k * 7 + w1) * amp + Math.sin(k * 13 + w2) * amp * .5;
          s.ctrl.push(m <= s.dig ? 0 : clamp(lerp(12, end, Math.pow(k, .75)) + wob * (1 - k) * Math.min(1, k * 4), 4, 97));
        }
        const pace = clamp((o.A.length + o.D.length) / 9, .5, 1.9);
        for (let m = s.dig + 1; m < DUR; m++) {
          const n = Math.floor(pace + r());
          const d = s.ctrl[m + 1] - s.ctrl[m - 1];
          for (let j = 0; j < n; j++) hit(m, r() < clamp(.5 + d / 40 + (o.win ? .06 : -.06), .15, .85) ? 0 : 1);
        }
        let side = 0;
        for (let m = s.dig + 1; m <= DUR; m++) { const sd = s.ctrl[m] >= 50 ? 1 : 0; if (sd !== side) { ev(m, sd ? 'over' : 'back'); side = sd; } }
        const sap = o.A.findIndex(x => x.cls === 3);
        if (sap >= 0 && s.ctrl[9] !== undefined) ev(7 + Math.floor(r() * 4), 'sap', { i: sap });
      }
    }
    ev(DUR, 'end');
    const ORD = { start: 0, breach: 1, half: 1, sap: 2, hit: 3, over: 4, back: 4, clear: 5, hold: 5, cavein: 5, end: 9 };
    s.ev.sort((a, b) => a.m - b.m || ORD[a.k] - ORD[b.k]);
    return s;
  }
  const score = (s, mf) => { const m = Math.floor(mf); return [0, 1].map(sd => s.ev.filter(e => e.k === 'hit' && e.sd === sd && e.m <= m).length); };
  const ctrlAt = (s, mf) => { const m = clamp(mf, 0, DUR), a = Math.floor(m), b = Math.min(DUR, a + 1); return lerp(s.ctrl[a], s.ctrl[b], m - a); };

  // ---------- geometria komory: heks ustawiony tak samo jak na mapie, więc wkop jest od strony terenu, z którego się idzie ----------
  const dirOf = e => { const a = e * Math.PI / 3; return [Math.cos(a), Math.sin(a)]; };
  function geo(s) {
    if (s.geo) return s.geo;
    const pts = [], V = i => { const a = (60 * i - 30) * Math.PI / 180; return [CX + RAD * Math.cos(a), CY + RAD * Math.sin(a)]; };
    const rough = s.level === 0 ? 1.2 : 5.5;
    for (let i = 0; i < 6; i++) { const [x1, y1] = V(i), [x2, y2] = V(i + 1); for (let k = 0; k < 7; k++) { const f = k / 7, j = (hs(s.seed, i * 9 + k) - .5) * 2 * rough; const mx = lerp(x1, x2, f), my = lerp(y1, y2, f), L = Math.hypot(mx - CX, my - CY); pts.push([mx + (mx - CX) / L * j, my + (my - CY) / L * j]); } }
    const e = s.edge, [ux, uy] = dirOf(e), ap = RAD * Math.cos(Math.PI / 6);
    // wejście atakujących i strona obrońców
    let inn, foe;
    if (s.dir === 'bok') { inn = [CX + ux * ap, CY + uy * ap]; foe = [CX - ux * ap * .82, CY - uy * ap * .82]; }
    else { inn = [CX - 42 + hs(s.seed, 71) * 30, CY + 26 - hs(s.seed, 72) * 40]; const fx = CX + 78, fy = CY - 30 + hs(s.seed, 73) * 50; foe = [fx, fy]; }
    const ax = [foe[0] - inn[0], foe[1] - inn[1]], len = Math.hypot(ax[0], ax[1]) || 1, u = [ax[0] / len, ax[1] / len], n = [-u[1], u[0]];
    // osłony: filary i skrzynie, nie na wejściu
    const cov = [];
    for (let k = 0; k < 40 && cov.length < 6; k++) {
      const a = hs(s.seed, 100 + k) * 6.283, d = 22 + hs(s.seed, 160 + k) * (RAD * .62), x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d;
      if (Math.hypot(x - inn[0], y - inn[1]) < 40 || Math.hypot(x - foe[0], y - foe[1]) < 30 || cov.some(c => Math.hypot(c.x - x, c.y - y) < 46)) continue;
      cov.push({ x, y, r: 9 + hs(s.seed, 220 + k) * 6, box: hs(s.seed, 260 + k) < .4 });
    }
    return s.geo = { pts, inn, foe, len, u, n, cov, ap, ux, uy };
  }
  const inside = (x, y, pad) => { for (let i = 0; i < 6; i++) { const [ux, uy] = dirOf(i), d = (x - CX) * ux + (y - CY) * uy, lim = RAD * Math.cos(Math.PI / 6) - pad; if (d > lim) { x -= ux * (d - lim); y -= uy * (d - lim); } } return [x, y]; };
  function spot(s, sd, i, m) {
    const G = geo(s), n = (sd ? s.D : s.A).length, c = s.ctrl[clamp(m, 0, DUR)] / 100, a = i - (n - 1) / 2;
    if (!sd && (s.mode === 'wolny' ? m < s.dig : m < s.dig)) {
      // jeszcze w chodniku (albo nad stropem / pod podłogą): przy wejściu, gęsiego
      if (s.dir === 'bok') { const k = 1 - m / Math.max(1, Math.min(s.dig, DUR)), back = 12 + Math.floor(i / 2) * 14 + (s.mode === 'wolny' ? (100 - s.ctrl[clamp(m, 0, DUR)]) * .45 : k * 26); return [G.inn[0] + G.ux * back + G.n[0] * (i % 2 ? 7 : -7), G.inn[1] + G.uy * back + G.n[1] * (i % 2 ? 7 : -7)]; }
      return [G.inn[0] + Math.cos(i * 2.4) * (n > 6 ? 13 : 9), G.inn[1] + Math.sin(i * 2.4) * (n > 6 ? 13 : 9)];
    }
    const front = G.len * (.14 + c * .72), depth = hs(s.seed, 300 + i * 7 + sd * 91, m) * 34, along = sd ? front + 15 + depth * .8 : front - 13 - depth;
    const wide = n > 6 ? 19 : 32, jx = (hs(s.seed, 500 + i * 5 + sd * 37, m) - .5) * 26;
    const across = a * wide * (s.dir === 'bok' ? 1 : .9) + jx;
    let p = [G.inn[0] + G.u[0] * clamp(along, 8, G.len + 12) + G.n[0] * across, G.inn[1] + G.u[1] * clamp(along, 8, G.len + 12) + G.n[1] * across];
    // nie stoją na filarach: odsunięci na ich brzeg
    G.cov.forEach(cv => { const dx = p[0] - cv.x, dy = p[1] - cv.y, d = Math.hypot(dx, dy) || 1, lim = cv.r + 11; if (d < lim) p = [cv.x + dx / d * lim, cv.y + dy / d * lim]; });
    return inside(p[0], p[1], 14);
  }
  // pozycje w minucie mf: płynne przejście, potem rozepchnięcie, żeby żetony się nie zasłaniały
  function poses(s, mf) {
    const m = clamp(Math.floor(mf), 0, DUR), k = mf >= DUR ? 0 : mf - m, e = k * k * (3 - 2 * k), out = [];
    [s.A, s.D].forEach((L, sd) => L.forEach((p, i) => {
      const on = s.alive(sd, i, m), was = m > 0 && s.alive(sd, i, m - 1), G = geo(s);
      let a = on && !was && m > 0 ? (sd ? G.foe : G.inn) : spot(s, sd, i, on ? m : Math.max(0, m - (was ? 0 : 1)));
      const b = spot(s, sd, i, Math.min(DUR, m + 1));
      out.push({ sd, i, on, fresh: !on && was, x: on ? lerp(a[0], b[0], e) : a[0], y: on ? lerp(a[1], b[1], e) : a[1] });
    }));
    const live = out.filter(p => p.on);
    for (let it = 0; it < 5; it++) for (let a = 0; a < live.length; a++) for (let b = a + 1; b < live.length; b++) {
      const p = live[a], q = live[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || .1, lim = 19.5;
      if (d < lim) { const w = (lim - d) / 2 / d; p.x -= dx * w; p.y -= dy * w; q.x += dx * w; q.y += dy * w; }
    }
    return out;
  }

  // ---------- rysunek ----------
  const poly = p => p.map(v => f1(v[0]) + ',' + f1(v[1])).join(' ');
  function plan(s, o) { // o: { earth, floor, from, tag, colA, colD, crate, cls:[kolory], ini(p) }
    const G = geo(s), P = G.pts, N = P.length;
    let g = `<defs><clipPath id="fvC"><polygon points="${poly(P)}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${o.earth}"/>`;
    // skała: drobne odłupki
    for (let k = 0; k < 110; k++) { const x = hs(k, 3, s.seed) * W, y = hs(k, 5, s.seed) * H, l = 2 + hs(k, 7) * 5, a = hs(k, 9) * 3.14; g += `<path d="M${f1(x)} ${f1(y)}l${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l)}" stroke="${hs(k, 11) < .5 ? 'rgba(0,0,0,.35)' : 'rgba(255,240,215,.13)'}" stroke-width="1.6"/>`; }
    const tun = (w, col) => `<path d="M${f1(G.inn[0] - G.ux * 8)} ${f1(G.inn[1] - G.uy * 8)}L${f1(G.inn[0] + G.ux * 170)} ${f1(G.inn[1] + G.uy * 170)}" stroke="${col}" stroke-width="${w}" fill="none"/>`;
    if (s.dir === 'bok') g += tun(38, 'rgba(0,0,0,.6)') + `<g id="fvTun">${tun(31, o.floor)}</g>`;
    // kreski ściany jak na planie jaskini
    let hx = '';
    for (let i = 0; i < N; i++) { const p = P[i], q = P[(i + 1) % N]; for (let k = 0; k < 2; k++) { const x = lerp(p[0], q[0], k / 2 + .2), y = lerp(p[1], q[1], k / 2 + .2), L = Math.hypot(x - CX, y - CY), l = 6 + hs(i, k, s.seed) * 5; if (s.dir === 'bok' && Math.hypot(x - G.inn[0], y - G.inn[1]) < 21) continue; hx += `M${f1(x)} ${f1(y)}l${f1((x - CX) / L * l)} ${f1((y - CY) / L * l)}`; } }
    g += `<polygon points="${poly(P)}" fill="${o.floor}"/>`;
    g += `<g clip-path="url(#fvC)">`;
    for (let k = 0; k < 46; k++) { const x = CX + (hs(k, 21, s.seed) - .5) * 230, y = CY + (hs(k, 23, s.seed) - .5) * 230; g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.8 + hs(k, 25) * 1.6)}" fill="rgba(0,0,0,.28)"/>`; }
    g += `<polygon id="fvZa" fill="${o.colA}" fill-opacity=".3"/><polygon id="fvZd" fill="${o.colD}" fill-opacity=".26"/><path id="fvFr" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-dasharray="5 4"/></g>`;
    g += `<path d="${hx}" stroke="rgba(244,241,234,.5)" stroke-width="1.3"/><polygon points="${poly(P)}" fill="none" stroke="#0a0806" stroke-width="5"/><polygon points="${poly(P)}" fill="none" stroke="#d9d2c4" stroke-width="2"/>`;
    // wkop
    if (s.dir === 'bok') { const w = 16, a = [G.inn[0] - G.uy * w, G.inn[1] + G.ux * w], b = [G.inn[0] + G.uy * w, G.inn[1] - G.ux * w]; g += `<g id="fvGap" visibility="hidden"><path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${o.floor}" stroke-width="10"/>${[0, 1, 2, 3, 4, 5].map(k => { const t = (k - 2.5) * 6, x = G.inn[0] - G.uy * t - G.ux * (5 + hs(k, 31) * 9), y = G.inn[1] + G.ux * t - G.uy * (5 + hs(k, 31) * 9); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2 + hs(k, 33) * 2.4)}" fill="${o.earth}" stroke="#0a0806"/>`; }).join('')}</g>`; }
    else g += `<g id="fvGap" visibility="hidden"><circle cx="${f1(G.inn[0])}" cy="${f1(G.inn[1])}" r="23" fill="${s.dir === 'dol' ? '#0b0907' : 'rgba(255,240,205,.2)'}" stroke="#d9d2c4" stroke-width="2" ${s.dir === 'gora' ? 'stroke-dasharray="6 4"' : ''}/>${s.dir === 'dol' ? `<path d="M${f1(G.inn[0] - 6)} ${f1(G.inn[1] - 18)}v36m12 -36v36${[-12, -5, 2, 9, 16].map(k => `M${f1(G.inn[0] - 6)} ${f1(G.inn[1] + k)}h12`).join('')}" stroke="#a08660" stroke-width="2"/>` : ''}</g>`;
    G.cov.forEach((c, k) => {
      if (c.box) g += `<g transform="translate(${f1(c.x)} ${f1(c.y)}) rotate(${f1(hs(k, 41) * 40 - 20)})"><rect x="-10" y="-8" width="24" height="20" fill="rgba(0,0,0,.4)"/><rect x="-12" y="-10" width="24" height="20" fill="#8a6a3c" stroke="#0a0806" stroke-width="1.5"/><path d="M-12 -3h24M-12 4h24M-6 -10v20M6 -10v20" stroke="rgba(0,0,0,.4)" stroke-width="1.2"/></g>`;
      else { const pl = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.283, q = c.r * (.85 + hs(k, i, 43) * .35); return [c.x + Math.cos(a) * q, c.y + Math.sin(a) * q]; }); g += `<polygon points="${poly(pl.map(p => [p[0] + 3, p[1] + 4]))}" fill="rgba(0,0,0,.45)"/><polygon points="${poly(pl)}" fill="${o.earth}" stroke="#d9d2c4" stroke-width="1.4"/>`; }
    });
    // podpisy: skąd idą
    const lab = (x, y, t, an = 'middle') => `<text class="fv-l" x="${f1(x)}" y="${f1(y)}" text-anchor="${an}">${t}</text>`;
    if (s.dir === 'bok') { const x = clamp(G.inn[0] + G.ux * 60, 30, W - 30), y = clamp(G.inn[1] + G.uy * 60, 16, H - 8), side = Math.abs(G.ux) > .9; g += lab(side ? (G.ux > 0 ? W - 6 : 6) : x + (G.ux > 0 ? 36 : -36), side ? y - 24 : clamp(y, 16, H - 10), o.from, side ? (G.ux > 0 ? 'end' : 'start') : 'middle'); }
    else g += lab(8, 18, (s.dir === 'gora' ? 'przez strop: ' : 'spod podłogi: ') + o.from, 'start');
    g += '<g id="fvS"></g>';
    [s.A, s.D].forEach((L, sd) => L.forEach((p, i) => {
      const col = sd ? o.colD : p.col || o.colA;
      g += `<g class="fv-p" data-p="${sd}-${i}"><g class="on">${sd ? '<rect x="-8.5" y="-8.5" width="17" height="17" transform="rotate(45) scale(.93)"' : '<circle r="10"'} fill="${col}" stroke="${p.you ? '#fff' : '#0a0806'}" stroke-width="${p.you ? 2.6 : 1.8}"/><text y="3.6">${o.ini(p)}</text></g><path class="off" d="M-5 -5L5 5M5 -5L-5 5" stroke="${col}" stroke-width="3" stroke-linecap="round"/></g>`;
    }));
    return `<svg class="fv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Plan komory z góry">${g}</svg>`;
  }
  function frame(s, root, mf) {
    const G = geo(s), c = ctrlAt(s, mf) / 100, q = x => root.querySelector(x), open = mf >= s.dig;
    q('#fvGap').setAttribute('visibility', open ? 'visible' : 'hidden');
    const fr = s.mode === 'wolny' ? (open ? 1 : 0) : open ? .14 + c * .72 : 0, B = 260;
    const at = (a, b) => [G.inn[0] + G.u[0] * a + G.n[0] * b, G.inn[1] + G.u[1] * a + G.n[1] * b], L = G.len * fr;
    q('#fvZa').setAttribute('points', open ? poly([at(-B, -B), at(L + (fr === 1 ? B : 0), -B), at(L + (fr === 1 ? B : 0), B), at(-B, B)]) : '');
    q('#fvZd').setAttribute('points', s.mode === 'wolny' ? '' : poly([at(open ? L : -B, -B), at(B + G.len, -B), at(B + G.len, B), at(open ? L : -B, B)]));
    const p1 = at(L, -B), p2 = at(L, B); q('#fvFr').setAttribute('d', open && fr < 1 ? `M${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}` : '');
    const ps = poses(s, mf), at2 = new Map(ps.map(p => [p.sd + '-' + p.i, p]));
    ps.forEach(p => {
      const el = q(`[data-p="${p.sd}-${p.i}"]`); if (!el) return;
      const hide = !p.on && !p.fresh && (p.sd === 0 || s.mode !== 'bot');
      el.setAttribute('transform', `translate(${f1(p.x)} ${f1(p.y)})`);
      el.setAttribute('class', 'fv-p' + (p.on ? '' : hide ? ' gone' : ' dead'));
    });
    // strzały tej minuty
    const m = Math.floor(mf), k = mf - m;
    q('#fvS').innerHTML = k < .55 ? s.ev.filter(e => e.k === 'hit' && e.m === m).map((e, j) => { if (k < j * .1 || k > j * .1 + .3) return ''; const a = at2.get(e.sd + '-' + e.i), b = at2.get((1 - e.sd) + '-' + e.v); return a && b ? `<path d="M${f1(a.x)} ${f1(a.y)}L${f1(b.x)} ${f1(b.y)}" stroke="#ffe9b0" stroke-width="2.2" stroke-dasharray="9 5"/>` : ''; }).join('') : '';
  }
  window.WALKA = { DUR, make, plan, frame, score, ctrlAt };
})();
