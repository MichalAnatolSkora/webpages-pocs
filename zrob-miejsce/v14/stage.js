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
// grubość (ile wystaje nad blat, od tego zależy długość cienia) i połysk
const BODY = { sweter: [.3], koszula: [.16], skarpetki: [.12], recznik: [.22], czapka: [.24], jeansy: [.22], kubek: [.72, .5], lyzki: [.2], makaron: [.6, .7], rekawica: [.2], kolba: [.42, .5], durszlak: [.66, .8], laptop: [.1, .15], sluchawki: [.4, .15], notes: [.14], kabel: [.18], zszywacz: [.55, .9], okulary: [.45, .7], prezent: [.66, .1], koperta: [.05], aparat: [.6, .4], roslina: [.8], wloczka: [.6], klucze: [.1, .6], mis: [.55], auto: [.5, .3], buty: [.8], nozyczki: [.14, .6], ksiazka: [.2], koszyk: [.5] };
THINGS.forEach(t => { [t.thick, t.gloss = 0] = BODY[t.id]; });
// papier na blacie: okładka produktu i odbitki rolek; tekstury wstawia app.js
const SHEETS = ['okladka', 'f0', 'f1', 'f2', 'f3', 'f4', 'f5'].map((id, i) => ({ id, i: 30 + i, k: 1, sheet: true, thick: id === 'okladka' ? .05 : .014, gloss: 0, ratio: id === 'okladka' ? 3 / 4 : 9 / 16 }));
SHEETS.push({ id: 'portret', i: 37, k: 1, sheet: true, thick: .02, gloss: 0, ratio: 762 / 1588 });
const TH = Object.fromEntries([...THINGS, ...SHEETS].map(t => [t.id, t]));

const Stage = (() => {
  const T = [...THINGS, ...SHEETS];
  const box = document.getElementById('stage'), cv = document.getElementById('gl'), tag = document.getElementById('tag');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = innerWidth, H = innerHeight, raf = 0, last = 0, drag = null, onMess = null, playable = false;

  // losowość z ziarnem: bałagan wygląda za każdym razem tak samo dobrze
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  T.forEach((t, i) => {
    if (!t.sheet) { [t.w, t.h] = SIZES[t.id]; t.ratio = t.w / t.h; }
    t.c = { x: W / 2, y: -300, r: 0, h: 200, l: 0, o: 0 };
    t.a = null; t.z = i; t.rise = false; t.gone = true;
  });
  // zdjęcia: do WebGL idą jako tekstury, bez WebGL zostają zwykłymi obrazkami na scenie
  // dla WebGL obraz rozpakowuje się poza głównym wątkiem, więc wczytywanie nie zacina animacji
  const load = src => gl ? fetch(src).then(r => r.ok ? r.blob() : Promise.reject()).then(b => createImageBitmap(b, { premultiplyAlpha: 'premultiply' })).catch(() => image(src)) : image(src);
  const image = src => new Promise(ok => { const im = new Image(); im.onload = () => (im.decode ? im.decode().catch(() => 0) : Promise.resolve()).then(() => ok(im)); im.onerror = () => ok(null); im.src = src; });
  const gl = Light.init(cv, RELIEF, () => run()), pics = {};
  let alpha = null; // mały atlas w pamięci: żeby chwytać rzecz, a nie pusty róg jej zdjęcia
  function sheet(id, img) { pics[id] = img; if (gl) Light.put(id, img); else flat(TH[id], img); run(); }
  function flat(t, img) { if (t.el) t.el.remove(); t.el = img; img.className = 'th'; img.style.width = `${t.w || 300}px`; img.style.height = `${t.h || 300 / t.ratio}px`; img.style.filter = 'drop-shadow(3px 7px 8px rgba(22,28,60,.35))'; img.alt = ''; box.append(img); }
  // każde zdjęcie ma trzy wielkości; na start idzie ta, która wystarcza na tym ekranie, a większa dopiero, gdy rzecz urośnie
  const SETS = [['s/', 330], ['m/', 530], ['', Infinity]], dens = Math.min(2, window.devicePixelRatio || 1);
  const pick = px => SETS.findIndex(s => px * dens <= s[1]), first = pick(1.43 * Math.sqrt(W * H * .72 / THINGS.length));
  const photo = (t, lv) => { t.lv = lv; return load(`media/rzeczy/${SETS[lv][0]}${t.id}.webp`).then(im => { if (im && (t.lv === lv || !pics[t.id])) sheet(t.id, im); }); };
  function sharpen(t, h) { if (t.sheet) return; const lv = pick(h * Math.max(1, t.ratio)); if (lv > t.lv) photo(t, lv); }
  const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 300)))(f, { timeout: 1500 });
  const outline = im => { const c = document.createElement('canvas'); c.width = im.width / 2; c.height = im.height / 2; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height); alpha = { d: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height, k: c.width / im.width }; };
  // na start potrzeba dwunastu zdjęć; pozostałe wczytują się zaraz po nich
  const soon = /^(#start)?$/.test(location.hash) ? ['sweter', 'aparat', 'kubek', 'mis', 'jeansy', 'koszula', 'prezent', 'okulary', 'buty', 'notes', 'sluchawki', 'nozyczki'] : THINGS.map(t => t.id);
  const ready = Promise.all([
    ...THINGS.filter(t => soon.includes(t.id)).map(t => photo(t, first)),
    ...(gl ? ['okno', 'relief'].map(n => load(`media/${n}.webp`).then(im => { if (!im) return; Light.put(`#${n}`, im); if (n === 'relief') idle(() => outline(im)); run(); })) : []),
  ]);
  ready.then(() => THINGS.forEach(t => { if (!soon.includes(t.id)) photo(t, first); }));
  if (!gl) cv.remove(); Light.size(W, H);

  // rysowanie: ruch tylko zmienia stan, a klatka powstaje raz, na końcu
  const draw = () => run();
  function render() {
    if (gl) return Light.frame(T.filter(t => t.c.o > .01).sort((a, b) => a.z - b.z));
    T.forEach(t => {
      if (!t.el) return;
      const { x, y, r, h, l, o } = t.c, eh = t.h || 300 / t.ratio, ew = eh * t.ratio;
      t.el.style.transform = `translate(${x - ew / 2}px,${y - eh / 2 - l * 26}px) rotate(${r}deg) scale(${h / eh * (1 + l * .07)})`;
      t.el.style.opacity = o; t.el.style.visibility = o > .01 ? 'visible' : 'hidden'; t.el.style.zIndex = t.z;
    });
  }
  // światło stoi w miejscu; zmienia się tylko raz, gdy na starcie robi się porządek
  let env = null;
  function sun(to, dur = 1500, wait = 0) {
    const from = {}; for (const k in to) from[k] = Light.env[k];
    if (still || !dur) { Object.assign(Light.env, to); env = null; return run(); }
    env = { from, to, t0: performance.now() + wait, dur }; run();
  }
  function shine(now, dt) {
    let busy = false;
    if (env) { const p = Math.min(1, (now - env.t0) / env.dur); busy = true; if (p >= 0) { const e = p * p * (3 - 2 * p); for (const k in env.to) Light.env[k] = env.from[k] + (env.to[k] - env.from[k]) * e; } if (p >= 1) env = null; }
    return busy;
  }
  // ruch: rzecz miękko rusza i miękko dojeżdża
  const out4 = p => 1 - Math.pow(1 - p, 4);
  const glide = p => { const s = p * p * (3 - 2 * p); return 1 - Math.pow(1 - s, 2.4); };
  function step(t, a, q) {
    const c = t.c, f = a.from, g = a.to, mix = (k, e) => { c[k] = f[k] + (g[k] - f[k]) * e; };
    const e = a.mode === 'lift' ? out4(q) : a.mode === 'move' ? glide(q) : q * q * (3 - 2 * q);
    mix('x', e); mix('y', e); mix('h', e); mix('o', e);
    mix('r', e);
    c.l = f.l + (a.end - f.l) * e + Math.sin(Math.PI * q) * a.lift;
  }
  // rzucona rzecz jedzie po blacie, traci pęd i potrąca sąsiadów
  function slide(t, dt) {
    const v = t.v, c = t.c, f = Math.exp(-dt / 230), m = Math.min(c.h, c.h * t.ratio) * .4;
    c.x += v.x * dt; c.y += v.y * dt; c.r += v.r * dt; v.x *= f; v.y *= f; v.r *= f;
    if ((c.x < m && v.x < 0) || (c.x > W - m && v.x > 0)) { v.x *= -.45; v.r *= -.6; }
    if ((c.y < m && v.y < 0) || (c.y > H - m && v.y > 0)) { v.y *= -.45; v.r *= -.6; }
    bump(t, v);
    if (Math.hypot(v.x, v.y) < .02) t.v = null;
    t.rest = c.r;
  }
  function bump(t, v) {
    let hit = false;
    THINGS.forEach(o => {
      if (o === t || o.c.o < .01 || o.a || o.gone) return;
      const dx = o.c.x - t.c.x, dy = o.c.y - t.c.y, d = Math.hypot(dx, dy) || 1, min = (Math.min(o.c.h, o.c.h * o.ratio) + Math.min(t.c.h, t.c.h * t.ratio)) * .42;
      if (d >= min) return;
      const p = (min - d) * .4, nx = dx / d, ny = dy / d, k = Math.max(0, v.x * nx + v.y * ny) * .7;
      o.c.x += nx * p; o.c.y += ny * p; hit = true;
      if (!still && k > .02) { const w = o.v || { x: 0, y: 0, r: 0 }; o.v = { x: Math.max(-2, Math.min(2, w.x * .5 + nx * k)), y: Math.max(-2, Math.min(2, w.y * .5 + ny * k)), r: (dx * v.y - dy * v.x > 0 ? 1 : -1) * k * .12 }; }
      o.rest = o.c.r; draw(o);
    });
    return hit;
  }
  // warstwy: rzecz leżąca pod innymi nigdy przez nie nie przeskakuje; wchodzi na wierzch dopiero, gdy nic jej już nie przykrywa
  let top = T.length;
  const layer = (t, z) => { t.z = z; top = Math.max(top, z); };
  const seen = t => !t.gone && t.c.o > .01;
  const axis = c => { const a = c.r * Math.PI / 180; return { cx: Math.cos(a), sx: Math.sin(a) }; };
  function over(a, b) { // czy dwa obrócone prostokąty na siebie zachodzą
    const A = axis(a.c), B = axis(b.c), dx = b.c.x - a.c.x, dy = b.c.y - b.c.l * 26 - a.c.y + a.c.l * 26;
    const ah = a.c.h * (1 + a.c.l * .07) * .46, aw = ah * a.ratio, bh = b.c.h * (1 + b.c.l * .07) * .46, bw = bh * b.ratio;
    return [[A.cx, A.sx], [-A.sx, A.cx], [B.cx, B.sx], [-B.sx, B.cx]].every(([x, y]) => Math.abs(dx * x + dy * y)
      < aw * Math.abs(A.cx * x + A.sx * y) + ah * Math.abs(A.cx * y - A.sx * x) + bw * Math.abs(B.cx * x + B.sx * y) + bh * Math.abs(B.cx * y - B.sx * x));
  }
  function surface(t) {
    if (T.some(o => o !== t && o.z > t.z && o.c.o > .01 && over(t, o))) return;
    layer(t, ++top); t.rise = false;
  }
  let slow = 16, frames = 0;
  function tick(now) {
    const real = now - last || 16, dt = Math.min(34, real); last = now;
    let busy = false;
    for (const t of T) {
      const a = t.a;
      if (!a) { if (t.v) { slide(t, dt); draw(t); busy = true; } continue; }
      const p = (now - a.t0) / a.dur;
      busy = true;
      if (p < 0) continue;
      if (t.rise) surface(t);
      step(t, a, Math.min(1, p));
      if (p >= 1) { t.c = { ...a.to, l: a.end }; t.a = null; }
      draw(t);
    }
    if (shine(now, dt)) busy = true;
    raf = 0; render();
    if (busy) { slow = slow * .94 + Math.min(70, real) * .06; if (slow > 24 && ++frames > 20) { frames = 0; slow = 16; Light.ease(); } if (!raf) raf = requestAnimationFrame(tick); }
  }
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  /* target: Map id → {x, y, r, h, z}; pozostałe rzeczy znikają tam, gdzie leżą.
     at: kiedy rusza dana rzecz (ms), wtedy wszystkie jadą równie długo; pile: cel jest stosem i sam mówi, co leży na czym */
  function go(target, { dur = 950, spread = 140, lift = .25, at = null, pile = false } = {}) {
    const now = performance.now();
    up = null;
    [...T].sort((a, b) => a.z - b.z).forEach((t, i) => layer(t, i)); top = T.length;
    const was = T.filter(seen);
    T.forEach(t => {
      const g = target.get(t.id), shown = t.c.o > .01 && !t.gone;
      let to, mode = 'move';
      t.v = null;
      if (g) { to = { r: 0, o: 1, ...g }; sharpen(t, g.h); }
      else {
        if (t.gone && !t.a) return;
        if (t.c.o < .01 && !t.a) { t.gone = true; return; }
        to = { ...t.c, o: 0 }; delete to.l; mode = 'out';
      }
      if (g && !shown) {
        t.c = { ...to, l: 0, o: 0 }; mode = 'in';
      }
      t.gone = !g;
      t.rise = false;
      if (g && pile) layer(t, g.z);
      else if (g && (!shown || still)) layer(t, ++top);
      else if (mode === 'move') t.rise = true;
      // obrót najkrótszą drogą
      if (g) { while (t.c.r - to.r > 180) t.c.r -= 360; while (t.c.r - to.r < -180) t.c.r += 360; }
      t.rest = to.r;
      const { z, ...end } = to;
      if (still) { t.c = { ...end, l: 0 }; t.a = null; draw(t); return; }
      const dx = to.x - t.c.x, dy = to.y - t.c.y, d = Math.hypot(dx, dy);
      if (d < 1 && Math.abs(t.c.h - to.h) < 1 && Math.abs(t.c.r - to.r) < .5 && mode === 'move') { t.c = { ...end, l: 0 }; t.a = null; draw(t); return; }
      const time = dur * (mode === 'out' ? .3 : mode === 'in' ? .7 : 1), wait = mode === 'out' ? 0 : at ? at(t.id) : to.x / W * spread + (mode === 'in' ? dur * .28 : 0);
      t.a = { mode, from: { ...t.c }, to: end, end: 0, t0: now + wait, dur: time, lift: mode === 'move' ? lift * Math.min(1, .25 + d / 420) : 0 };
      draw(t);
    });
    // ze stosu zdejmuje się od góry: rzecz czeka, aż ruszy wszystko, co na niej leży
    if (!pile) was.sort((a, b) => b.z - a.z).forEach((t, i) => { if (t.a) for (let j = 0; j < i; j++) { const o = was[j]; if (o.a && o.z > t.z && over(t, o)) t.a.t0 = Math.max(t.a.t0, o.a.t0 + 24); } });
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

  // bałagan: ids od spodu stosu do wierzchu; pierwsze lądują na środku, następne coraz dalej, każda na poprzednich
  function mess(ids, R, size, { seed = 7, turn = 210 } = {}) {
    const rnd = rng(seed), out = new Map(), n = ids.length, cols = Math.max(2, Math.round(Math.sqrt(n * R.w / R.h))), rowsN = Math.ceil(n / cols);
    const spots = ids.map((_, i) => ({ x: R.x + R.w * ((i % cols + .5) / cols + (rnd() - .5) * 1.1 / cols), y: R.y + R.h * ((Math.floor(i / cols) + .5) / rowsN + (rnd() - .5) * 1.2 / rowsN), r: (rnd() - .5) * turn }));
    const far = p => Math.hypot(p.x - R.x - R.w / 2, p.y - R.y - R.h / 2);
    spots.sort((a, b) => far(a) - far(b)).forEach((p, z) => out.set(ids[z], { ...p, y: Math.min(p.y, R.y + R.h - size * .24), h: TH[ids[z]].k * size, z }));
    return out;
  }

  // co leży pod kursorem: najwyższa rzecz, której kształt (nie prostokąt) jest w tym miejscu; na dotyk z zapasem
  function hit(px, py, slack = 0) {
    let best = null;
    for (const t of T) {
      if (t.sheet || !seen(t) || t.c.o < .5 || (best && best.z > t.z)) continue;
      const a = t.c.r * Math.PI / 180, dx = px - t.c.x, dy = py - t.c.y + t.c.l * 26, x = dx * Math.cos(a) + dy * Math.sin(a), y = -dx * Math.sin(a) + dy * Math.cos(a), h = t.c.h, w = h * t.ratio;
      if (Math.abs(x) > w / 2 + slack || Math.abs(y) > h / 2 + slack) continue;
      if (alpha && !slack) { const R = RELIEF, s = R.fit / Math.max(w, h), c = R.cells[t.id], ix = Math.round(c[0] * alpha.w + (R.cell / 2 + x * s) * alpha.k), iy = Math.round(c[1] * alpha.h + (R.cell / 2 + y * s) * alpha.k); if (alpha.d[(iy * alpha.w + ix) * 4 + 1] < 60) continue; }
      best = t;
    }
    return best;
  }
  // na starcie wszystko można chwycić, przesunąć i rzucić; rzecz rozpycha sąsiadów
  box.addEventListener('pointerdown', e => {
    const t = playable && (hit(e.clientX, e.clientY) || hit(e.clientX, e.clientY, e.pointerType === 'mouse' ? 4 : 10));
    if (!t) return;
    e.preventDefault();
    drag = { t, dx: t.c.x - e.clientX, dy: t.c.y - e.clientY, moved: false, at: performance.now(), v: { x: 0, y: 0, r: 0 } };
    t.v = null; up = null; t.rise = false; layer(t, ++top);
    t.a = { mode: 'lift', from: { ...t.c }, to: { ...t.c }, end: .9, t0: drag.at, dur: 180, lift: 0 };
    if (still) { t.a = null; draw(t); } else run();
    box.setPointerCapture(e.pointerId); box.classList.add('is-drag'); tag.hidden = true;
  });
  box.addEventListener('pointermove', e => {
    if (!drag) return hover(e);
    const { t, v } = drag, now = performance.now(), dt = Math.max(4, now - drag.at), x = e.clientX + drag.dx, y = e.clientY + drag.dy, mx = x - t.c.x, my = y - t.c.y;
    if (Math.abs(mx) + Math.abs(my) > 3) drag.moved = true;
    drag.at = now; v.x += (mx / dt - v.x) * .4; v.y += (my / dt - v.y) * .4;
    const turn = Math.max(-5, Math.min(5, mx * .35)); v.r += (turn / dt - v.r) * .4;
    if (t.a) { t.c.l = Math.max(t.c.l, .5); t.a = null; }
    t.c.l += (.9 - t.c.l) * .3; t.c.x = x; t.c.y = y; t.c.r += turn; t.tx = Math.max(-.22, Math.min(.22, -v.x * .12)); t.ty = Math.max(-.22, Math.min(.22, -v.y * .12)); draw(t);
    if (bump(t, v)) { drag.moved = true; run(); }
  });
  const drop = () => {
    if (!drag) return;
    const { t, moved, v, at } = drag; drag = null; t.tx = t.ty = 0; box.classList.remove('is-drag');
    const cap = k => Math.max(-2.4, Math.min(2.4, k)), fast = !still && performance.now() - at < 60 && Math.hypot(v.x, v.y) > .25;
    t.rest = t.c.r;
    if (fast) { t.c.l = 0; t.a = null; t.v = { x: cap(v.x), y: cap(v.y), r: Math.max(-.4, Math.min(.4, v.r)) }; draw(t); }
    else t.a = { mode: 'lift', from: { ...t.c }, to: { ...t.c }, end: 0, t0: performance.now(), dur: 260, lift: 0 };
    run();
    if (moved && onMess) onMess();
  };
  box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop);
  box.addEventListener('pointerleave', () => { tag.hidden = true; lift(null); });
  function hover(e) {
    const t = e.pointerType === 'mouse' && playable && hit(e.clientX, e.clientY);
    box.style.cursor = t ? 'grab' : '';
    if (t && t.id === up) { const m = t.c.h; t.tx = (e.clientX - t.c.x) / m * .16; t.ty = (e.clientY - t.c.y) / m * .16; run(); }
    if (!t) { tag.hidden = true; lift(null); return; }
    if ((t.a && t.id !== up) || t.v) { tag.hidden = true; return; }
    if (up !== t.id) lift(t.id, 0);
    if (!tag.hidden && tag.dataset.id === t.id) return;
    tag.dataset.id = t.id;
    tag.hidden = false; tag.innerHTML = `<b>${t.name}</b> ${t.home}`;
    const w = tag.offsetWidth, below = t.c.y + t.c.h / 2 + 46 < H;
    tag.style.transform = `translate(${Math.max(10, Math.min(W - w - 10, t.c.x - w / 2))}px,${below ? t.c.y + t.c.h / 2 + 10 : t.c.y - t.c.h / 2 - 44}px)`;
  }

  // wskazana rzecz unosi się nad blat, reszta leży
  let up = null;
  function lift(id, tilt = 0) {
    if (still || up === id) return;
    const move = (t, l, turn) => { if (t.gone || t.v || (t.a && t.a.mode !== 'lift')) return; t.a = { mode: 'lift', from: { ...t.c }, to: { ...t.c, r: t.rest + turn }, end: l, t0: performance.now(), dur: 340, lift: 0 }; };
    if (up) move(TH[up], 0, 0);
    up = id;
    if (id) move(TH[id], .5, tilt);
    run();
  }

  return {
    go, knoll, mess, still, lift, sun, sheet, ready, load, idle, run,
    size: () => { W = innerWidth; H = innerHeight; Light.size(W, H); run(); },
    play(on, cb) { if (drag && !on) { drag = null; box.classList.remove('is-drag'); } playable = on; onMess = cb; box.classList.toggle('is-play', on); if (!on) tag.hidden = true; },
  };
})();
/* wnętrze szuflady: ile obrazka zajmują ścianki */
const DRAWER = { l: .052, r: .055, t: .11, b: .14 };
