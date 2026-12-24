/* Farba: jeden kolor na ekran. Każda paleta to jeden odcień w kilku tonach:
   base (blat i rzeczy), deep (zagłębienia i cienie), light (najjaśniejsze miejsca, okładki, przyciski), ink (tekst), main (tytuły i przyciski).
   „goly” to blat przed malowaniem: rzeczy mają wtedy własne kolory. */
const PAINTS = {
  goly: { base: '#F4F3F0', deep: '#3A3B45', light: '#FFFFFF', ink: '#25262E', soft: '#4D4E58', main: '#25262E', raw: true },
  koral: { base: '#FFDACE', deep: '#DB6F50', light: '#FFF7F3', ink: '#5C1D0E', soft: '#743322', main: '#AF3B23' },
  zolty: { base: '#FFEDB2', deep: '#E8A02C', light: '#FFFCF0', ink: '#4F2C00', soft: '#69440F', main: '#A94F08' },
  zielony: { base: '#CDEBD6', deep: '#559F74', light: '#F3FBF5', ink: '#103D28', soft: '#285440', main: '#1B7147' },
  niebieski: { base: '#D2E0FF', deep: '#6486DC', light: '#F4F8FF', ink: '#15275F', soft: '#2F4279', main: '#2C55D4' },
  rozowy: { base: '#FFDAE5', deep: '#DA6A90', light: '#FFF6F9', ink: '#5B152F', soft: '#743047', main: '#B52F5D' },
  lila: { base: '#E2D8FC', deep: '#8B6FD4', light: '#F8F5FF', ink: '#2E1A66', soft: '#48357F', main: '#6B43CB' },
};

const Paint = (() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  for (const k in PAINTS) { const p = PAINTS[k]; p.id = k; p.b = rgb(p.base); p.d = rgb(p.deep); p.l = rgb(p.light); { const m = rgb(p.main); p.t = p.d.map((v, i) => v * .5 + m[i] * .5); } // t: tusz rzeczy, mocniejszy niż cień na blacie, żeby odcinały się od jasnego tła
    p.k = p.raw ? 0 : 1; }
  const table = document.getElementById('table'), flood = document.getElementById('flood'), meta = document.querySelector('meta[name=theme-color]');
  const s = { a: PAINTS.goly, b: PAINTS.goly, x: 0, y: 0, r: 0, w: 0, max: 1, e: 1 }; // a: kolor pod spodem, b: kolor, który się rozlewa, r: promień plamy, w: jej obrót
  // plama ma stały kształt i tylko rośnie, więc przeglądarka skaluje gotową warstwę, a nie wycina ją co klatkę; wzór brzegu jak front() w swiatlo.js
  const U = 360;
  flood.style.clipPath = `polygon(${Array.from({ length: 200 }, (_, i) => { const t = i * Math.PI / 100, f = U * (1 + .045 * Math.sin(3 * t + .7) + .03 * Math.sin(5 * t + 2.1) + .018 * Math.sin(8 * t + 4.2)); return `${(400 + Math.cos(t) * f).toFixed(1)}px ${(400 + Math.sin(t) * f).toFixed(1)}px`; }).join()})`;
  const spread = () => { flood.style.transform = `translate(${s.x - 400}px,${s.y - 400}px) rotate(${s.w}rad) scale(${(s.r / U).toFixed(4)})`; };
  let run = null, at = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener('pointerdown', e => { at = { x: e.clientX, y: e.clientY }; }, { passive: true, capture: true });

  let dressed = true;
  function dress(p) {
    dressed = true; // tekst i przyciski: ciemny tusz tego samego odcienia
    const r = document.documentElement.style;
    r.setProperty('--bg', p.base); r.setProperty('--ink', p.ink); r.setProperty('--soft', p.soft); r.setProperty('--white', p.light); r.setProperty('--blue', p.main);
    document.documentElement.style.backgroundColor = document.body.style.backgroundColor = meta.content = p.base; // stąd biorą kolor paski Safari na iPhonie (tylko gdy body nie jest fixed)
  }
  const settle = () => { s.a = s.b; s.e = 1; run = null; table.style.background = s.a.base; flood.style.visibility = 'hidden'; };
  function flow(id, { from = null, dur = 1250, wait = 0, still = false } = {}) {
    const p = PAINTS[id];
    if (s.b === p) return;
    // nowa farba, zanim poprzednia doszła do brzegu: zostaje ta, która zajmuje więcej blatu
    if (run && s.e > .5) { if (!dressed) dress(s.b); settle(); }
    s.b = p; dressed = false;
    if (still) { dress(p); return settle(); }
    const o = from || at; s.x = o.x; s.y = o.y; s.r = 0; s.e = 0;
    s.max = Math.hypot(Math.max(o.x, innerWidth - o.x), Math.max(o.y, innerHeight - o.y)) / .9 + 20; s.w = Math.random() * 6.28;
    flood.style.background = p.base; flood.style.visibility = 'visible'; spread();
    run = { t0: performance.now() + wait, dur };
  }
  function tick(now) {
    if (!run) return false;
    const q = Math.min(1, Math.max(0, (now - run.t0) / run.dur)), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
    if (!dressed && q > .06) dress(s.b); // tekst przechodzi na nowy tusz dopiero, gdy farba ruszy
    s.e = e; s.r = s.max * e;
    if (q >= 1) settle(); else spread();
    return true;
  }
  return { state: s, flow, tick, center: () => ({ x: innerWidth / 2, y: innerHeight * .46 }) };
})();
