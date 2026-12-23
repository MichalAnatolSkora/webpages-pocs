/* Scena: około trzydziestu rzeczy sfotografowanych z góry. Każdy dział układa je po swojemu.
   Rzecz ma stan (środek x, y, obrót r, wysokość h, uniesienie l, krycie o) i płynnie przechodzi do następnego. */
const THINGS = [
  // [id, nazwa, gdzie mieszka po porządkach, wielkość względna]
  ['sweter', 'sweter', 'szafa, półka 1', 1.05], ['koszula', 'koszula w żyrafy', 'szafa, półka 2', 1], ['skarpetki', 'skarpetki do pary', 'szuflada, lewa strona', .86],
  ['recznik', 'ręcznik', 'łazienka, kosz', .9], ['czapka', 'czapka', 'przedpokój, haczyk', .8], ['jeansy', 'jeansy', 'szafa, półka 3', 1],
  ['kubek', 'kubek', 'kuchnia, przy czajniku', .74], ['lyzki', 'łyżka i łopatka', 'kuchnia, słoik przy kuchence', 1.1], ['makaron', 'makaron', 'spiżarnia, na wysokości oczu', 1.05],
  ['rekawica', 'rękawica', 'kuchnia, haczyk', .95], ['kolba', 'kolba do ekspresu', 'bar, pierwsza szuflada', 1.05], ['durszlak', 'durszlak', 'kuchnia, dolna szafka', .98],
  ['laptop', 'laptop', 'biurko', 1.25], ['sluchawki', 'słuchawki', 'biurko, hak pod blatem', .95], ['notes', 'notes', 'biurko, pierwsza szuflada', .95],
  ['kabel', 'kabel', 'pudełko na kable, tylko jedno', .7], ['zszywacz', 'zszywacz', 'biuro, wspólna półka', .85], ['okulary', 'okulary', 'zawsze na nosie', .48],
  ['prezent', 'prezent', 'dla kogoś bliskiego', .95], ['koperta', 'list', 'pudełko na pamiątki', .68], ['aparat', 'aparat', 'półka w salonie', .78],
  ['roslina', 'roślina', 'parapet', 1], ['wloczka', 'włóczka', 'kosz przy fotelu', .74], ['klucze', 'klucze', 'miseczka przy drzwiach', .74],
  ['mis', 'miś', 'pokój dziecka, łóżko', 1.1], ['auto', 'autko', 'pokój dziecka, niska półka', .74], ['buty', 'buty w góry', 'przedpokój, dolna półka', 1.05],
  ['nozyczki', 'nożyczki', 'przy maszynie do szycia', .95], ['ksiazka', 'książka', 'regał w salonie', .95], ['koszyk', 'koszyk', 'na to, co jeszcze bez miejsca', 1.05],
].map(([id, name, home, k], i) => ({ id, name, home, k, i }));
const TH = Object.fromEntries(THINGS.map(t => [t.id, t]));

const Stage = (() => {
  const PAD = 44; // zapas na rozmyty cień
  const box = document.getElementById('stage'), tag = document.getElementById('tag');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = innerWidth, H = innerHeight, raf = 0, last = 0, drag = null, onMess = null, playable = false;

  // losowość z ziarnem: bałagan wygląda za każdym razem tak samo dobrze
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  THINGS.forEach(t => {
    const [w, h] = SIZES[t.id] || [400, 400];
    t.w = w; t.h = h; t.ratio = w / h;
    const mk = (cls, src, pad = 0) => { const im = new Image(); im.src = src; im.className = cls; im.alt = ''; im.draggable = false; im.style.width = `${w + pad * 2}px`; im.style.height = `${h + pad * 2}px`; box.append(im); return im; };
    t.sh = mk('sh', `media/rzeczy/cien/${t.id}.webp`, PAD);
    t.el = mk('th', `media/rzeczy/${t.id}.webp`);
    t.el.dataset.id = t.id;
    t.c = { x: W / 2, y: -300, r: 0, h: 200, l: 0, o: 0 };
    t.a = null;
  });

  function draw(t) {
    const { x, y, r, h, l, o } = t.c, s = h / t.h, vis = o > .01 ? 'visible' : 'hidden';
    // cień pada w prawo w dół, niezależnie od obrotu rzeczy; im wyżej rzecz, tym dalej i bledszy
    const k = h / 200;
    t.el.style.transform = `translate(${(x - t.w / 2).toFixed(2)}px,${(y - t.h / 2 - l * 26).toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${(s * (1 + l * .07)).toFixed(4)})`;
    t.sh.style.transform = `translate(${(x - t.w / 2 - PAD + (5 + l * 26) * k).toFixed(2)}px,${(y - t.h / 2 - PAD + (9 + l * 42) * k).toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${(s * (1 + l * .1)).toFixed(4)})`;
    t.el.style.opacity = o; t.sh.style.opacity = o * (1 - l * .45);
    t.el.style.visibility = t.sh.style.visibility = vis;
  }
  const ease = p => 1 - Math.pow(1 - p, 4);
  const inout = p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  function tick(now) {
    let busy = false;
    for (const t of THINGS) {
      const a = t.a;
      if (!a) continue;
      const p = (now - a.t0) / a.dur;
      if (p < 0) { busy = true; continue; }
      const q = Math.min(1, p), e = (a.fall ? ease : inout)(q);
      for (const k of ['x', 'y', 'r', 'h', 'o']) t.c[k] = a.from[k] + (a.to[k] - a.from[k]) * e;
      t.c.l = a.from.l + ((a.end || 0) - a.from.l) * e + Math.sin(Math.PI * q) * a.lift;
      if (q >= 1) { t.c.l = a.end || 0; t.a = null; if (a.to.o === 0) t.c.o = 0; } else busy = true;
      draw(t);
    }
    raf = busy ? requestAnimationFrame(tick) : 0;
  }
  const run = () => { if (!raf) raf = requestAnimationFrame(tick); };

  // target: Map id → {x, y, r, h, z}; pozostałe rzeczy odjeżdżają równo za najbliższą krawędź
  function go(target, { dur = 1050, spread = 380, lift = 1, fall = false } = {}) {
    const now = performance.now();
    let n = 0;
    up = null;
    THINGS.forEach(t => {
      const g = target.get(t.id);
      let to;
      if (g) to = { r: 0, o: 1, ...g };
      else {
        if (t.c.o < .01 && !t.a) return;
        const left = t.c.x < W / 2;
        to = { x: left ? -t.c.h * t.ratio - 60 : W + t.c.h * t.ratio + 60, y: t.c.y, r: 0, h: t.c.h, o: 1, away: true };
      }
      if (g && (t.c.o < .01 || t.gone)) {
        // rzecz wraca na scenę zza krawędzi, bliżej której ma leżeć
        const left = to.x < W / 2;
        if (!fall) t.c = { x: left ? -to.h * t.ratio - 60 : W + to.h * t.ratio + 60, y: to.y, r: 0, h: to.h, l: 0, o: 1 };
      }
      t.gone = !g; t.rest = to.r;
      if (g && g.z != null) { t.el.style.zIndex = g.z * 2 + 1; t.sh.style.zIndex = g.z * 2; }
      // obrót najkrótszą drogą
      while (t.c.r - to.r > 180) t.c.r -= 360;
      while (t.c.r - to.r < -180) t.c.r += 360;
      if (still) { t.c = { ...t.c, ...to, l: 0 }; t.a = null; draw(t); return; }
      t.a = { from: { ...t.c }, to, t0: now + (n++ / THINGS.length) * spread, dur, lift: g ? lift : lift * .4, fall };
    });
    run();
  }

  // równe układanie: rzeczy w rzędach, wszystko pod kątem prostym, równe odstępy
  function knoll(ids, R, { gap = 22, rows, justify = true, z = 0, max = Infinity } = {}) {
    const items = ids.map(id => TH[id]);
    let best = null;
    for (const n of rows ? [rows] : [1, 2, 3, 4, 5, 6]) {
      if (n > items.length) break;
      // podział na rzędy, w którym najszerszy rząd jest możliwie wąski
      const ws = items.map(t => t.k * t.ratio);
      const cut = max => { const rs = [[]]; let w = 0; items.forEach((t, i) => { if (w + ws[i] > max && rs[rs.length - 1].length) { rs.push([]); w = 0; } rs[rs.length - 1].push(t); w += ws[i]; }); return rs; };
      let lo = Math.max(...ws), hi = ws.reduce((a, b) => a + b, 0);
      for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (cut(mid).length <= n) hi = mid; else lo = mid; }
      const rs = cut(hi + 1e-6), full = rs.reduce((m, r) => Math.min(m, r.reduce((s, t) => s + t.k * t.ratio, 0) / hi), 1);
      const hs = rs.map(r => Math.max(...r.map(t => t.k)));
      const sH = (R.h - gap * (rs.length - 1)) / hs.reduce((a, b) => a + b, 0);
      const sW = Math.min(...rs.map(r => (R.w - gap * (r.length - 1)) / r.reduce((s, t) => s + t.k * t.ratio, 0)));
      const s = Math.min(sH, sW, max);
      const score = s * Math.pow(full, .35);
      if (!best || score > best.score) best = { s, score, rs, hs };
    }
    const out = new Map(), { s, rs, hs } = best;
    const th = hs.reduce((a, b) => a + b, 0) * s, vg = rs.length > 1 ? Math.min((R.h - th) / (rs.length - 1), gap * 2.2) : 0;
    let y = R.y + (R.h - th - vg * (rs.length - 1)) / 2, zi = z;
    rs.forEach((r, i) => {
      const w = r.reduce((a, t) => a + t.k * t.ratio * s, 0), g = r.length > 1 ? (justify ? (R.w - w) / (r.length - 1) : gap) : 0;
      let x = R.x + (R.w - w - g * (r.length - 1)) / 2;
      r.forEach(t => { const tw = t.k * t.ratio * s; out.set(t.id, { x: x + tw / 2, y: y + hs[i] * s / 2, r: 0, h: t.k * s, z: zi++ }); x += tw + g; });
      y += hs[i] * s + vg;
    });
    return out;
  }

  // bałagan: ta sama gromada, tylko rzucona na środek prostokąta
  function mess(ids, R, size, seed = 7) {
    const rnd = rng(seed), out = new Map(), order = ids.map((id, i) => [rnd(), id, i]).sort((a, b) => a[0] - b[0]);
    const n = ids.length, cols = Math.max(2, Math.round(Math.sqrt(n * R.w / R.h))), rowsN = Math.ceil(n / cols);
    order.forEach(([, id], i) => {
      const cx = (i % cols + .5) / cols, cy = (Math.floor(i / cols) + .5) / rowsN;
      out.set(id, { x: R.x + R.w * (cx + (rnd() - .5) * 1.1 / cols), y: R.y + R.h * (cy + (rnd() - .5) * 1.2 / rowsN), r: (rnd() - .5) * 210, h: TH[id].k * size, z: Math.floor(rnd() * 60) });
    });
    return out;
  }

  // na starcie wszystko można chwycić i przesunąć; rzecz rozpycha sąsiadów
  box.addEventListener('pointerdown', e => {
    const t = playable && e.target.dataset.id && TH[e.target.dataset.id];
    if (!t) return;
    e.preventDefault();
    drag = { t, dx: t.c.x - e.clientX, dy: t.c.y - e.clientY, moved: false };
    t.a = null; t.c.l = .7; up = null; t.el.style.zIndex = 400; t.sh.style.zIndex = 399;
    box.setPointerCapture(e.pointerId); box.classList.add('is-drag'); tag.hidden = true; draw(t);
  });
  box.addEventListener('pointermove', e => {
    if (!drag) return hover(e);
    const { t } = drag, vx = e.clientX + drag.dx - t.c.x;
    if (Math.abs(vx) + Math.abs(e.clientY + drag.dy - t.c.y) > 3) drag.moved = true;
    t.c.x = e.clientX + drag.dx; t.c.y = e.clientY + drag.dy; t.c.r += (Math.max(-14, Math.min(14, vx)) * .5); draw(t);
    THINGS.forEach(o => {
      if (o === t || o.c.o < .01 || o.a) return;
      const dx = o.c.x - t.c.x, dy = o.c.y - t.c.y, d = Math.hypot(dx, dy) || 1, min = (Math.min(o.c.h, o.c.h * o.ratio) + Math.min(t.c.h, t.c.h * t.ratio)) * .42;
      if (d < min) { const p = (min - d) * .5; o.c.x += dx / d * p; o.c.y += dy / d * p; o.c.r += (dx > 0 ? 1 : -1) * p * .25; o.rest = o.c.r; draw(o); drag.moved = true; }
    });
  });
  const drop = () => {
    if (!drag) return;
    const { t, moved } = drag; drag = null; t.rest = t.c.r; box.classList.remove('is-drag');
    t.a = { from: { ...t.c }, to: { ...t.c }, t0: performance.now(), dur: 260, lift: 0, fall: true }; run();
    if (moved && onMess) onMess();
  };
  box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop);
  box.addEventListener('pointerleave', () => { tag.hidden = true; lift(null); });
  function hover(e) {
    const t = e.pointerType === 'mouse' && playable && e.target.dataset.id && TH[e.target.dataset.id];
    if (!t) { tag.hidden = true; lift(null); return; }
    if (t.a && t.id !== up) { tag.hidden = true; return; }
    if (up !== t.id) lift(t.id, 0);
    if (!tag.hidden && tag.dataset.id === t.id) return;
    tag.dataset.id = t.id;
    tag.hidden = false; tag.innerHTML = `<b>${t.name}</b> ${t.home}`;
    const w = tag.offsetWidth, below = t.c.y + t.c.h / 2 + 46 < H;
    tag.style.transform = `translate(${Math.max(10, Math.min(W - w - 10, t.c.x - w / 2))}px,${below ? t.c.y + t.c.h / 2 + 10 : t.c.y - t.c.h / 2 - 44}px)`;
  }

  // wskazana rzecz unosi się nad blat, reszta leży
  let up = null;
  function lift(id, tilt = -4) {
    if (still || up === id) return;
    const move = (t, l, turn) => { if (t.gone || (t.a && t.a.lift)) return; t.a = { from: { ...t.c }, to: { ...t.c, r: t.rest + turn }, t0: performance.now(), dur: 320, lift: 0, end: l, fall: true }; };
    if (up) move(TH[up], 0, 0);
    up = id;
    if (id) move(TH[id], .8, tilt);
    run();
  }

  return {
    go, knoll, mess, still, lift,
    size: () => { W = innerWidth; H = innerHeight; },
    place(target) { target.forEach((g, id) => { const t = TH[id]; t.c = { r: 0, o: 1, l: 0, ...g }; t.a = null; t.gone = false; t.rest = t.c.r; draw(t); }); },
    play(on, cb) { playable = on; onMess = cb; box.classList.toggle('is-play', on); if (!on) tag.hidden = true; },
  };
})();
/* wnętrze szuflady: ile obrazka zajmują ścianki */
const DRAWER = { l: .055, r: .055, t: .1, b: .15 };
