/* Zrób Miejsce v16: jeden kobaltowy sznurek. Każdy dział podaje jego kształt jako listę odcinków, a sznurek płynnie przechodzi z jednego w drugi.
   Litery są narysowane jedną kreską: zaczynają się w (0,0), kończą w (szerokość, 0 lub -100), mała litera ma 100 jednostek wysokości. */
const LITERY = {
  Z: [130, 'M0 -150 L106 -150 L8 0 L130 0'],
  r: [100, 'C26 0 36 -14 36 -44 L36 -60 C36 -86 48 -100 66 -100 C84 -100 82 -78 100 -78'],
  o: [126, 'C10 -78 17 -78 24.6 -85.4 C34 -94.8 46.7 -100 60 -100 C87.6 -100 110 -77.6 110 -50 C110 -22.4 87.6 0 60 0 C32.4 0 10 -22.4 10 -50 C10 -77.6 32.4 -100 60 -100 C86 -100 98 -86 126 -86'],
  b: [150, 'C20 -86 28 -98 28 -122 L28 -172 L28 -50 C28 -22.4 50.4 0 78 0 C105.6 0 128 -22.4 128 -50 C128 -77.6 105.6 -100 78 -100 C50.4 -100 28 -77.6 28 -50 C28 -22.4 50.4 0 78 0 L150 0'],
  m: [226, 'C26 0 36 -14 36 -44 L36 -61 C36 -84 52 -100 74.5 -100 C97 -100 113 -84 113 -61 L113 0 L113 -61 C113 -84 129 -100 151.5 -100 C174 -100 190 -84 190 -61 L190 -40 C190 -13 202 0 226 0'],
  i: [74, 'C26 0 36 -14 36 -44 L36 -100 L36 -40 C36 -13 48 0 74 0'],
  e: [120, 'C52 0 114 -28 114 -64 C114 -88 95 -100 72 -100 C41 -100 18 -78 18 -49 C18 -20 41 0 72 0 L120 0'],
  j: [90, 'C26 0 36 -14 36 -44 L36 -100 L36 54 C36 86 18 104 -6 104 C-30 104 -44 90 -44 72 C-44 36 20 0 90 0'],
  s: [128, 'C36 0 56 -44 66 -102 C74 -70 108 -62 108 -32 C108 -12 91 0 68 0 C52 0 40 -4 31 -13 C40 -4 52 0 68 0 L128 0'],
  c: [136, 'C14 0 22 -16 22 -50 C22 -78 44 -100 72 -100 C89 -100 103 -93 112 -81 C103 -93 89 -100 72 -100 C44 -100 22 -78 22 -50 C22 -22 44 0 72 0 L136 0'],
};
const Sznurek = (() => {
  const N = 2000, cv = document.getElementById('sznurek'), g = cv.getContext('2d'), KOLOR = '#2036D6';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mk = () => ({ p: new Float32Array(N * 2), c: new Float32Array(N), T: 20, b: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]] });
  let A = mk(), B = mk(), C = mk(), t0 = 0, dur = 0, raf = 0, W = 0, H = 0, ready = false;

  // słowo jako zapis ścieżki SVG; zwraca też kropki i kreskę nad literami
  function slowo(tekst, x, y, k) {
    let d = `M${x} ${y}`; const kropki = [];
    for (const zn of tekst) {
      const l = zn === 'ó' ? 'o' : zn, [w, s] = LITERY[l];
      d += s.replace(/([MCL])([^MCL]*)/g, (m, a, n) => a + n.trim().split(/\s+/).map((v, i) => (i % 2 ? y + v * k : x + v * k).toFixed(1)).join(' '));
      if (l === 'i' || l === 'j') kropki.push([x + 36 * k, y - 146 * k, x + 36 * k, y - 146 * k, 1.36]);
      if (zn === 'ó') kropki.push([x + 54 * k, y - 141 * k, x + 74 * k, y - 167 * k, 1]);
      x += w * k;
    }
    return { d, x, kropki };
  }
  const szer = tekst => [...tekst].reduce((n, z) => n + LITERY[z === 'ó' ? 'o' : z][0], 0);

  // odcinki pomocnicze: łamana z zaokrąglonymi rogami, pętla dookoła czegoś, zwój
  const przez = (P, r = 60) => {
    let d = `M${P[0][0]} ${P[0][1]}`;
    for (let i = 1; i < P.length - 1; i++) {
      const [a, b, c] = [P[i - 1], P[i], P[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, la / 2, lc / 2);
      d += `L${b[0] + (a[0] - b[0]) / la * q} ${b[1] + (a[1] - b[1]) / la * q}Q${b[0]} ${b[1]} ${b[0] + (c[0] - b[0]) / lc * q} ${b[1] + (c[1] - b[1]) / lc * q}`;
    }
    const e = P[P.length - 1]; return `${d}L${e[0]} ${e[1]}`;
  };
  // zaczyna i kończy się na dole pośrodku, obiega raz przeciwnie do zegara; n to kwadratowość (2 = elipsa)
  const petla = (cx, cy, rx, ry, n = 2) => {
    const P = [];
    for (let i = 0; i <= 160; i++) { const a = Math.PI / 2 - i / 160 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); P.push([cx + rx * Math.sign(c) * Math.abs(c) ** (2 / n), cy + ry * Math.sign(s) * Math.abs(s) ** (2 / n)]); }
    return P;
  };
  // zwój: sznurek dochodzi stycznie do pierwszej pętli, robi ich n i wychodzi w prawo dołem ostatniej.
  // Gdy przychodzi z prawej, zaczyna od góry
  const zwoj = (a, b, R, n = 5, rozne = .22) => {
    const P = [], O = Math.PI * 2, r0 = Math.min(R.h / 2, R.w / 2.5), cy = R.y + R.h / 2, f0 = a[0] > R.x + R.w ? Math.PI : 0, q0 = .14, q1 = .86;
    const gladko = x => x * x * (3 - 2 * x);
    const w = v => {
      const ro = r0 * (1 - rozne * (.5 - .5 * Math.cos(O * 1.5 * v))), f = f0 + (O * n - f0) * v;
      return [R.x + r0 + (R.w - 2 * r0) * v + ro * Math.sin(f), cy + (f0 ? 0 : r0 - ro) + ro * Math.cos(f)];
    };
    const A = w(0), B = w(1);
    for (let i = 0; i <= 900; i++) {
      const u = i / 900;
      if (u < q0) { const v = u / q0; P.push([a[0] + (A[0] - a[0]) * v, a[1] + (A[1] - a[1]) * gladko(v)]); }
      else if (u > q1) { const v = (u - q1) / (1 - q1); P.push([B[0] + (b[0] - B[0]) * v, B[1] + (b[1] - B[1]) * gladko(v)]); }
      else P.push(w((u - q0) / (q1 - q0)));
    }
    return P;
  };

  // zapis ścieżki (M, L, C, Q) → gęsta łamana; wbudowane getPointAtLength liczy to na telefonie kilkadziesiąt razy dłużej
  function punkty(d) {
    const P = []; let x = 0, y = 0;
    for (const m of d.matchAll(/([MLCQ])([^MLCQ]*)/g)) {
      const v = m[2].trim().split(/[\s,]+/).map(Number), k = v.length, ex = v[k - 2], ey = v[k - 1];
      if (k > 2) for (let i = 1; i < 40; i++) {
        const t = i / 40, u = 1 - t;
        P.push(k === 6 ? [u * u * u * x + 3 * u * u * t * v[0] + 3 * u * t * t * v[2] + t * t * t * ex, u * u * u * y + 3 * u * u * t * v[1] + 3 * u * t * t * v[3] + t * t * t * ey]
          : [u * u * x + 2 * u * t * v[0] + t * t * ex, u * u * y + 2 * u * t * v[1] + t * t * ey]);
      }
      P.push([x = ex, y = ey]);
    }
    return P;
  }
  // odcinek [kształt, udział punktów, prześwit na skrzyżowaniach] → równo rozłożone punkty
  function sample(shape, n, out, k) {
    if (typeof shape === 'string') shape = punkty(shape);
    const l = [0]; for (let i = 1; i < shape.length; i++) l.push(l[i - 1] + Math.hypot(shape[i][0] - shape[i - 1][0], shape[i][1] - shape[i - 1][1]));
    let j = 1; const L = l[l.length - 1];
    for (let i = 0; i < n; i++) { const s = L * i / (n - 1); while (j < l.length - 1 && l[j] < s) j++; const f = (s - l[j - 1]) / (l[j] - l[j - 1] || 1); out[k + i * 2] = shape[j - 1][0] + (shape[j][0] - shape[j - 1][0]) * f; out[k + i * 2 + 1] = shape[j - 1][1] + (shape[j][1] - shape[j - 1][1]) * f; }
  }
  function fill(S, o) {
    const sum = o.czesci.reduce((n, c) => n + c[1], 0); let k = 0;
    o.czesci.forEach((c, i) => { const n = i === o.czesci.length - 1 ? N - k : Math.round(N * c[1] / sum); sample(c[0], n, S.p, k * 2); S.c.fill(c[2] || 0, k, k + n); k += n; });
    S.T = o.T;
    // kropki, których dział nie używa, chowają się w sznurku
    S.b = [0, 1, 2].map(i => { const q = o.kropki && o.kropki[i]; if (q) return [...q]; const m = 2 * Math.round(N * (.3 + i * .2)); return [S.p[m], S.p[m + 1], S.p[m], S.p[m + 1], 0]; });
  }
  function ink(from, to, w, col) { const p = C.p; g.beginPath(); g.moveTo(p[from * 2], p[from * 2 + 1]); for (let i = from + 1; i <= to; i++) g.lineTo(p[i * 2], p[i * 2 + 1]); g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
  function draw() {
    g.clearRect(0, 0, W, H); g.lineJoin = 'round';
    const S = 16;
    for (let a = 0; a < N - 1;) {
      let b = Math.min(N - 1, a + S); const c = C.c[b];
      if (c > .02) { g.lineCap = 'butt'; ink(Math.max(0, a - 1), b, C.T * (1 + .62 * c), '#fff'); } else while (b < N - 1 && C.c[b + 1] <= .02) b++;
      g.lineCap = 'round'; ink(Math.max(0, a - 7), b, C.T, KOLOR); a = b;
    }
    g.lineCap = 'round';
    C.b.forEach(q => { if (q[4] < .05) return; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2] + .01, q[3]); g.lineWidth = C.T * q[4]; g.strokeStyle = KOLOR; g.stroke(); });
  }
  const ease = x => (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  // w połowie drogi między dwoma kształtami sznurek jest wygładzony, żeby nie łamał się na rogach
  const tmp = new Float64Array(N + 1), org = new Float32Array(N * 2), R = 84;
  function miekko(p, s) {
    org.set(p);
    for (let r = 0; r < 3; r++) for (let o = 0; o < 2; o++) {
      for (let i = 0; i < N; i++) tmp[i + 1] = tmp[i] + p[i * 2 + o];
      for (let i = 0; i < N; i++) { const q = Math.min(R, i, N - 1 - i); p[i * 2 + o] = (tmp[i + q + 1] - tmp[i - q]) / (2 * q + 1); }
    }
    for (let i = 0; i < N * 2; i++) p[i] = org[i] + (p[i] - org[i]) * s;
  }
  function mix(f) {
    for (let i = 0; i < N * 2; i++) C.p[i] = A.p[i] + (B.p[i] - A.p[i]) * f;
    for (let i = 0; i < N; i++) C.c[i] = A.c[i] + (B.c[i] - A.c[i]) * f;
    if (f > 0 && f < 1) miekko(C.p, Math.min(1, 3 * Math.sin(Math.PI * f)));
    C.T = A.T + (B.T - A.T) * f; C.b = B.b.map((q, i) => q.map((v, j) => (j < 4 ? A.b[i][j] + (v - A.b[i][j]) * f : f < .5 ? A.b[i][4] * Math.max(0, 1 - f * 2.6) : v * Math.max(0, (f - .7) / .3))));
  }
  function tick(now) {
    raf = 0; if (!t0) t0 = now;
    const f = dur ? Math.min(1, (now - t0) / dur) : 1; mix(ease(f)); draw();
    if (f < 1) raf = requestAnimationFrame(tick);
  }
  function size() {
    const r = Math.min(2, devicePixelRatio || 1), b = document.body; W = b.clientWidth; H = b.clientHeight;
    cv.width = Math.round(W * r); cv.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0);
  }
  function go(o, ms = 1000) {
    if (!W) size();
    [A.p, C.p] = [C.p.slice(), C.p]; A.c = C.c.slice(); A.T = C.T; A.b = C.b.map(q => [...q]);
    fill(B, o); dur = still || !ready ? 0 : ms; ready = true; t0 = 0;
    cancelAnimationFrame(raf); if (dur) raf = requestAnimationFrame(tick); else tick(1);
  }
  return { go, size, slowo, szer, przez, petla, zwoj, still };
})();
