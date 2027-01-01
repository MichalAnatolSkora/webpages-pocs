/* Scena: około trzydziestu rzeczy sfotografowanych z góry. Każdy dział układa je po swojemu.
   Rzecz ma stan (środek x, y, obrót r, wysokość h, uniesienie l, krycie o) i płynnie przechodzi do następnego. */
const THINGS = [
  // [id, nazwa, gdzie mieszka po porządkach, wielkość względna]
  ['sweter', 'sweter', 'szafa, półka 1', 1.05], ['koszula', 'koszula w żyrafy', 'szafa, półka 2', 1], ['skarpetki', 'skarpetki w kwiatki', 'szuflada, lewa strona', .86],
  ['recznik', 'ręcznik', 'łazienka, kosz', .9], ['czapka', 'czapka', 'przedpokój, haczyk', .8], ['jeansy', 'jeansy', 'szafa, półka 3', 1],
  ['kubek', 'kubek', 'kuchnia, przy czajniku', .74], ['lyzki', 'łyżka i łopatka', 'kuchnia, słoik przy kuchence', 1.1], ['makaron', 'makaron', 'spiżarnia, na wysokości oczu', 1.05],
  ['rekawica', 'rękawica', 'kuchnia, haczyk', .95], ['kolba', 'kolba do ekspresu', 'bar, pierwsza szuflada', 1.05], ['durszlak', 'durszlak', 'kuchnia, dolna szafka', .98],
  ['laptop', 'laptop', 'biurko', 1.02], ['sluchawki', 'słuchawki', 'biurko, hak pod blatem', .95], ['notes', 'notes', 'biurko, pierwsza szuflada', .95],
  ['kabel', 'kabel', 'pudełko na kable, tylko jedno', .7], ['zszywacz', 'zszywacz', 'biuro, wspólna półka', .5], ['okulary', 'okulary', 'zawsze na nosie', .48],
  ['prezent', 'prezent', 'dla kogoś bliskiego', .95], ['koperta', 'list', 'pudełko na pamiątki', .68], ['aparat', 'aparat', 'półka w salonie', .66],
  ['roslina', 'roślina', 'parapet', 1], ['wloczka', 'włóczka', 'kosz przy fotelu', .74], ['klucze', 'klucze z koniczyną', 'miseczka przy drzwiach', .74],
  ['mis', 'pingwin', 'pokój dziecka, łóżko', 1.05], ['auto', 'autko', 'pokój dziecka, niska półka', .74], ['buty', 'buty w góry', 'przedpokój, dolna półka', 1.05],
  ['nozyczki', 'nożyczki', 'przy maszynie do szycia', .95], ['ksiazka', 'książki', 'regał w salonie', .95], ['koszyk', 'koszyk', 'na to, co jeszcze bez miejsca', 1.05],
  ['lampa', 'lampa', 'stolik przy łóżku', 1.12], ['koszulki', 'koszulki', 'szafa, półka 2', .95], ['swieca', 'świeca', 'stół w jadalni', .8], ['szczotka', 'szczotka do włosów', 'łazienka, szuflada', 1], ['kask', 'kask', 'przedpokój, haczyk', .8],
  ['podkladka', 'podkładka z listą', 'biurko, przegródka', 1.05], ['dlugopisy', 'długopisy', 'biurko, jeden kubek', .95], ['czapkakucharska', 'czapka kucharska', 'zaplecze, wieszak', .9], ['noze', 'noże', 'listwa nad blatem', 1.05], ['deska', 'deska', 'kuchnia, obok zlewu', 1.02],
  ['karton1', 'karton: kuchnia', 'prosto do kuchni', .95], ['folia', 'folia bąbelkowa', 'na szkło', .85], ['karton2', 'karton: sypialnia', 'prosto do sypialni', .95], ['tasma', 'taśma', 'pudełko z narzędziami', .68], ['karton3', 'karton: salon', 'prosto do salonu', .85], ['nozyczki2', 'nożyczki', 'przy kartonach', .62],
  ['dlugopis', 'długopis', 'przy notesie', .95], ['telefon', 'telefon', 'ładowarka przy drzwiach', 1], ['kubek2', 'kubek w kropki', 'biurko, na podkładce', .8], ['worki', 'worki', 'na to, co wychodzi z domu', .72],
].map(([id, name, home, k], i) => ({ id, name, home, k, i }));
// grubość (ile wystaje nad blat, od tego zależy długość cienia) i połysk
const BODY = { sweter: [.3], koszula: [.16], skarpetki: [.12], recznik: [.22], czapka: [.24], jeansy: [.22], kubek: [.72, .5], lyzki: [.2], makaron: [.6, .7], rekawica: [.2], kolba: [.42, .5], durszlak: [.66, .8], laptop: [.1, .15], sluchawki: [.4, .15], notes: [.14], kabel: [.18], zszywacz: [.55, .9], okulary: [.45, .7], prezent: [.66, .1], koperta: [.05], aparat: [.6, .4], roslina: [.8], wloczka: [.6], klucze: [.1, .6], mis: [.55], auto: [.5, .3], buty: [.8], nozyczki: [.14, .6], ksiazka: [.2], koszyk: [.5],
  lampa: [.6, .3], koszulki: [.2], swieca: [.6], szczotka: [.3, .1], kask: [.7, .2], podkladka: [.08], dlugopisy: [.6], czapkakucharska: [.4], noze: [.08, .3], deska: [.12],
  karton1: [.7], folia: [.6, .2], karton2: [.7], tasma: [.5], karton3: [.7], nozyczki2: [.12, .3], dlugopis: [.14, .3], telefon: [.08, .3], kubek2: [.6, .3], worki: [.5, .2] };
THINGS.forEach(t => { [t.thick, t.gloss = 0] = BODY[t.id]; });
// papier na blacie: okładka produktu i odbitki rolek; tekstury wstawia app.js
const SHEETS = ['okladka', 'f0', 'f1', 'f2', 'f3', 'f4', 'f5'].map((id, i) => ({ id, i: 100 + i, k: 1, sheet: true, thick: id === 'okladka' ? .05 : .014, gloss: 0, ratio: id === 'okladka' ? 3 / 4 : 9 / 16 }));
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
  const pick = px => SETS.findIndex(s => px * dens <= s[1]), first = pick(1.43 * Math.sqrt(W * H * .72 / 30));
  const photo = (t, lv) => { t.lv = lv; return load(`media/rzeczy/${SETS[lv][0]}${t.id}.webp`).then(im => { if (im && (t.lv === lv || !pics[t.id])) sheet(t.id, im); }); };
  function sharpen(t, h) { if (t.sheet) return; const lv = pick(h * Math.max(1, t.ratio)); if (lv > t.lv) photo(t, lv); }
  const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 300)))(f, { timeout: 1500 });
  const outline = im => { const c = document.createElement('canvas'); c.width = im.width / 2; c.height = im.height / 2; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height); alpha = { d: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height, k: c.width / im.width }; };
  // na start potrzeba szesnastu zdjęć; pozostałe wczytują się zaraz po nich
  const soon = /^(#start)?$/.test(location.hash) ? ['lampa', 'koszulki', 'aparat', 'lyzki', 'roslina', 'okulary', 'jeansy', 'mis', 'ksiazka', 'klucze', 'kask', 'makaron', 'skarpetki', 'swieca', 'szczotka', 'nozyczki'] : THINGS.map(t => t.id);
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
  // światło: słońce wychodzi, chowa się i przesuwa przy zmianie działu
  let env = null, look = { x: 0, y: 0, tx: 0, ty: 0 };
  function sun(to, dur = 1500, wait = 0) {
    const from = {}; for (const k in to) from[k] = Light.env[k];
    if (still || !dur) { Object.assign(Light.env, to); env = null; return run(); }
    env = { from, to, t0: performance.now() + wait, dur }; run();
  }
  function shine(now, dt) {
    let busy = false;
    if (env) { const p = Math.min(1, (now - env.t0) / env.dur); busy = true; if (p >= 0) { const e = p * p * (3 - 2 * p); for (const k in env.to) Light.env[k] = env.from[k] + (env.to[k] - env.from[k]) * e; } if (p >= 1) env = null; }
    // kursor delikatnie przesuwa słońce: cienie wszystkich rzeczy odchylają się razem
    const k = 1 - Math.exp(-dt / 160); look.x += (look.tx - look.x) * k; look.y += (look.ty - look.y) * k;
    if (Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > .004) busy = true;
    const a = .877 - look.x * .3; Light.env.dx = Math.cos(a); Light.env.dy = Math.sin(a);
    return busy;
  }
  if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; look.tx = e.clientX / W * 2 - 1; look.ty = e.clientY / H * 2 - 1; run(); }, { passive: true });

  // ruch: rzecz rusza zdecydowanie i miękko dojeżdża; obrót lekko przeskakuje i wraca, jak przy dosuwaniu ręką
  const out4 = p => 1 - Math.pow(1 - p, 4);
  const glide = p => { const s = p * p * (3 - 2 * p); return 1 - Math.pow(1 - s, 2.4); };
  const back = p => { const s = glide(p) - 1; return 1 + 2.1 * s * s * s + 1.1 * s * s; };
  const FALL = .5; // część czasu, w której rzecz spada; reszta to odbicie
  function step(t, a, q) {
    const c = t.c, f = a.from, g = a.to, mix = (k, e) => { c[k] = f[k] + (g[k] - f[k]) * e; };
    if (a.mode === 'drop') {
      const d = Math.min(1, q / FALL), u = Math.max(0, (q - FALL) / (1 - FALL));
      mix('x', d); mix('y', d); mix('h', d); mix('o', Math.min(1, d * 2.4));
      // po uderzeniu o blat rzecz podskakuje raz, niziutko, i dokręca się na miejsce
      c.l = d < 1 ? f.l * (1 - d * d) : f.l * .1 * 4 * u * (1 - u) * (1 - u * .5);
      mix('r', d < 1 ? d * .82 : .82 + .18 * out4(u));
      return;
    }
    const e = a.mode === 'in' || a.mode === 'lift' ? out4(q) : a.mode === 'out' ? Math.pow(q, 2.2) : glide(q);
    mix('x', e); mix('y', e); mix('h', e); mix('o', e);
    mix('r', a.mode === 'move' ? back(q) : e);
    if (a.arc) { const s = Math.sin(Math.PI * e); c.x += a.arc.x * s; c.y += a.arc.y * s; }
    c.l = f.l + (a.end - f.l) * e + Math.sin(Math.PI * q) * a.lift;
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
      if (!a) continue;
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

  /* target: Map id → {x, y, r, h, z}; pozostałe rzeczy odjeżdżają za najbliższą krawędź.
     from: skąd idzie fala, 'x' (od lewej do prawej) albo punkt {x, y}; enter: 'drop' (z góry) albo z boku;
     at: kiedy rusza dana rzecz (ms), wtedy wszystkie jadą równie długo; pile: cel jest stosem i sam mówi, co leży na czym */
  function go(target, { dur = 950, spread = 420, lift = 1, from = 'x', enter = 'side', arc = .1, at = null, pile = false } = {}) {
    const now = performance.now(), far = Math.hypot(W, H);
    up = null;
    [...T].sort((a, b) => a.z - b.z).forEach((t, i) => layer(t, i)); top = T.length;
    const was = T.filter(seen);
    T.forEach(t => {
      const g = target.get(t.id), shown = t.c.o > .01 && !t.gone;
      let to, mode = 'move';
      if (g) { to = { r: 0, o: 1, ...g }; sharpen(t, g.h); }
      else {
        if (t.gone && !t.a) return;
        if (t.c.o < .01 && !t.a) { t.gone = true; return; }
        const side = t.c.x < W / 2 ? -1 : 1, w = Math.max(t.c.h, t.c.h * t.ratio);
        to = { x: side < 0 ? -w - 40 : W + w + 40, y: t.c.y, r: t.c.r + side * 24, h: t.c.h, o: 1 }; mode = 'out';
      }
      if (g && !shown) {
        if (enter === 'drop') { t.c = { ...to, r: to.r + (t.i % 2 ? 26 : -26), l: 3.4, o: 0 }; mode = 'drop'; }
        else { const side = to.x < W / 2 ? -1 : 1; t.c = { x: side < 0 ? -to.h * t.ratio - 40 : W + to.h * t.ratio + 40, y: to.y, r: side * 38, h: to.h, l: 0, o: 1 }; mode = 'in'; }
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
      const spot = mode === 'out' ? t.c : to, wave = from === 'x' ? spot.x / W : Math.hypot(t.c.x - from.x, t.c.y - from.y) / far;
      // im dalej, tym dłużej; droga lekko wygięta, jak ruch ręki
      const time = dur * (at && mode !== 'out' ? 1 : mode === 'move' ? .72 + .5 * Math.min(1, d / (W * .7)) : mode === 'out' ? .62 : 1);
      t.a = { mode, from: { ...t.c }, to: end, end: 0, t0: now + (at ? at(t.id) : Math.max(0, Math.min(1, wave)) * spread * (mode === 'out' ? .4 : 1)), dur: time,
        lift: mode === 'move' ? lift * Math.min(1, .25 + d / 420) : 0, arc: mode === 'move' && d > 60 ? { x: -dy * arc, y: dx * arc * (t.i % 2 ? 1 : -1) } : null };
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
  function mess(ids, R, size, seed = 7) {
    const rnd = rng(seed), out = new Map(), n = ids.length, cols = Math.max(2, Math.round(Math.sqrt(n * R.w / R.h))), rowsN = Math.ceil(n / cols);
    const spots = ids.map((_, i) => ({ x: R.x + R.w * ((i % cols + .5) / cols + (rnd() - .5) * 1.1 / cols), y: R.y + R.h * ((Math.floor(i / cols) + .5) / rowsN + (rnd() - .5) * 1.2 / rowsN), r: (rnd() - .5) * 210 }));
    const far = p => Math.hypot(p.x - R.x - R.w / 2, p.y - R.y - R.h / 2);
    spots.sort((a, b) => far(a) - far(b)).forEach((p, z) => out.set(ids[z], { ...p, y: Math.min(p.y, R.y + R.h - size * .24), h: TH[ids[z]].k * size, z }));
    return out;
  }

  // rozrzucone na starcie: każda rzecz szuka miejsca najdalej od pozostałych i omija tekst z przyciskami; wielkość jak po ułożeniu
  function scatter(size, R, hole, seed = 11) {
    const rnd = rng(seed), out = new Map(), put = [];
    [...size].forEach(([id, h], z) => {
      const t = TH[id], q = Math.max(h, h * t.ratio) * .5, e = q * .86; let best = null;
      for (let i = 0; i < 60; i++) {
        const x = R.x + e + rnd() * (R.w - 2 * e), y = R.y + e + rnd() * (R.h - 2 * e);
        if (x > hole.x - q && x < hole.x + hole.w + q && y > hole.y - q && y < hole.y + hole.h + q) continue;
        const d = Math.min(1e4, ...put.map(p => Math.hypot(p.x - x, p.y - y) / (p.q + q)));
        if (!best || d > best.d) best = { x, y, d };
      }
      if (!best) best = { x: R.x + rnd() * R.w, y: R.y + e };
      put.push({ ...best, q }); out.set(id, { x: best.x, y: best.y, r: (rnd() - .5) * 170, h, z });
    });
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
  /* na starcie wszystko można chwycić i przestawić. Rzecz zostaje dokładnie tam, gdzie ją położysz: nie potrąca sąsiadów,
     nie odjeżdża po puszczeniu, a w ręce prostuje się, więc da się ułożyć równy rząd. */
  box.addEventListener('pointerdown', e => {
    const t = playable && (hit(e.clientX, e.clientY) || hit(e.clientX, e.clientY, e.pointerType === 'mouse' ? 4 : 10));
    if (!t) return;
    e.preventDefault();
    drag = { t, dx: t.c.x - e.clientX, dy: t.c.y - e.clientY, moved: false, x: e.clientX, y: e.clientY };
    up = null; t.rise = false; layer(t, ++top);
    t.c.r = ((t.c.r + 180) % 360 + 360) % 360 - 180;
    t.a = { mode: 'lift', from: { ...t.c }, to: { ...t.c, r: 0 }, end: .9, t0: performance.now(), dur: 260, lift: 0 };
    if (still) { t.c.r = 0; t.a = null; draw(t); } else run();
    box.setPointerCapture(e.pointerId); box.classList.add('is-drag'); tag.hidden = true;
  });
  box.addEventListener('pointermove', e => {
    if (!drag) return hover(e);
    const { t } = drag, x = e.clientX + drag.dx, y = e.clientY + drag.dy;
    if (!drag.moved) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return; drag.moved = true; if (onMess) onMess(); }
    // podnoszenie i prostowanie trwa dalej, zmienia się tylko miejsce
    if (t.a) { t.a.from.x = t.a.to.x = x; t.a.from.y = t.a.to.y = y; }
    t.tx = Math.max(-.2, Math.min(.2, (t.c.x - x) * .012)); t.ty = Math.max(-.2, Math.min(.2, (t.c.y - y) * .012));
    t.c.x = x; t.c.y = y; draw(t);
  });
  const drop = () => {
    if (!drag) return;
    const { t } = drag; drag = null; t.tx = t.ty = 0; box.classList.remove('is-drag'); t.rest = 0;
    if (still) { t.c.l = 0; t.a = null; draw(t); }
    else t.a = { mode: 'lift', from: { ...t.c }, to: { ...t.c, r: 0 }, end: 0, t0: performance.now(), dur: 240, lift: 0 };
    run();
  };
  box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop);
  box.addEventListener('pointerleave', () => { tag.hidden = true; lift(null); });
  function hover(e) {
    const t = e.pointerType === 'mouse' && playable && hit(e.clientX, e.clientY);
    box.style.cursor = t ? 'grab' : '';
    if (t && t.id === up) { const m = t.c.h; t.tx = (e.clientX - t.c.x) / m * .16; t.ty = (e.clientY - t.c.y) / m * .16; run(); }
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
    const move = (t, l, turn) => { if (t.gone || (t.a && t.a.mode !== 'lift')) return; t.a = { mode: 'lift', from: { ...t.c }, to: { ...t.c, r: t.rest + turn }, end: l, t0: performance.now(), dur: 340, lift: 0 }; };
    if (up) move(TH[up], 0, 0);
    up = id;
    if (id) move(TH[id], .8, tilt);
    run();
  }

  // fala: wszystko, co leży, unosi się raz, od lewej do prawej
  function wave(wait = 0) {
    if (still) return;
    const now = performance.now() + wait;
    setTimeout(() => {
      THINGS.forEach(t => { if (t.gone || t.a || t.c.o < .01) return; t.a = { mode: 'lift', from: { ...t.c }, to: { ...t.c }, end: 0, t0: now + t.c.x / W * 380 + t.c.y / H * 160, dur: 520, lift: .8 }; });
      run();
    }, wait);
  }
  // kopia rzeczy wpada łukiem do koszyka w nagłówku
  function fly(id, el, done) {
    const t = TH[id], r = el.getBoundingClientRect(), s = t.c.h / t.h, x = t.c.x - t.w / 2, y = t.c.y - t.h / 2, ex = r.left + r.width / 2 - t.w / 2, ey = r.top + r.height / 2 - t.h / 2;
    if (still || t.gone) return done();
    const im = new Image(); im.src = `media/rzeczy/${SETS[Math.min(1, t.lv)][0]}${id}.webp`; im.alt = ''; im.className = 'fly'; im.style.cssText = `width:${t.w}px;height:${t.h}px`; document.body.append(im);
    const at = (px, py, k, rot) => `translate(${px}px,${py}px) rotate(${rot}deg) scale(${k})`, end = 22 / t.h, N = 16, frames = [];
    for (let i = 0; i <= N; i++) {
      const p = i / N, e = p * p * (3 - 2 * p), up = Math.sin(Math.PI * p) * Math.min(150, H * .16);
      frames.push({ transform: at(x + (ex - x) * e, y + (ey - y) * e - up * (1 - p * .7), s * (1 + .08 * Math.sin(Math.PI * Math.min(1, p * 2))) + (end - s) * Math.pow(e, .8), t.c.r + 26 * e), opacity: p > .92 ? .2 : 1 });
    }
    const a = im.animate(frames, { duration: 720, easing: 'linear' });
    a.onfinish = a.oncancel = () => { im.remove(); done(); };
  }

  return {
    go, knoll, mess, scatter, still, lift, wave, fly, sun, sheet, ready, load, idle,
    size: () => { W = innerWidth; H = innerHeight; Light.size(W, H); run(); },
    play(on, cb) { if (drag && !on) { drag = null; box.classList.remove('is-drag'); } playable = on; onMess = cb; box.classList.toggle('is-play', on); if (!on) tag.hidden = true; },
  };
})();
/* wnętrze szuflady: ile obrazka zajmują ścianki */
const DRAWER = { l: .052, r: .055, t: .11, b: .14 };
