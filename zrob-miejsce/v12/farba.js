/* Farba: jeden kolor na ekran. Każda paleta to jeden odcień w kilku tonach:
   base (blat i rzeczy), deep (zagłębienia i cienie), light (najjaśniejsze miejsca, okładki, przyciski), ink (tekst).
   „goly” to blat przed malowaniem: rzeczy mają wtedy własne kolory. */
const PAINTS = {
  goly: { base: '#E9E8E4', deep: '#2A2B33', light: '#FBFAF7', ink: '#22232B', soft: '#45464E', raw: true },
  koral: { base: '#FF7F61', deep: '#A5230E', light: '#FFD9CC', ink: '#480C04', soft: '#4F0F06' },
  zolty: { base: '#FFC93C', deep: '#B96700', light: '#FFF0BF', ink: '#452300', soft: '#633A05' },
  zielony: { base: '#7FCB9C', deep: '#1B6C45', light: '#DCF4E3', ink: '#07331E', soft: '#0F4028' },
  niebieski: { base: '#92B0FF', deep: '#2740B4', light: '#E1E9FF', ink: '#0B1A5C', soft: '#17276C' },
  rozowy: { base: '#FFA1BE', deep: '#B32358', light: '#FFE2EB', ink: '#550726', soft: '#6A1436' },
  lila: { base: '#BFA8F8', deep: '#5A36B4', light: '#ECE5FF', ink: '#280F63', soft: '#381E73' },
};

const Paint = (() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  for (const k in PAINTS) { const p = PAINTS[k]; p.id = k; p.b = rgb(p.base); p.d = rgb(p.deep); p.l = rgb(p.light); p.k = p.raw ? 0 : 1; }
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
    r.setProperty('--bg', p.base); r.setProperty('--ink', p.ink); r.setProperty('--soft', p.soft); r.setProperty('--white', p.light);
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
