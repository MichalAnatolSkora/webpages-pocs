(() => {
  const D = document, root = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  $$('.lata').forEach(el => { el.textContent = new Date().getFullYear() - 2012; });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm) root.classList.add('calm');
  const small = () => innerWidth <= 860, dir = () => (small() ? 'm/' : ''), VER = '?5';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };

  const EN = { 'Obudowa': 'Case', 'Obiektyw': 'Lens', 'Matryca': 'Image sensor', 'Chłodzenie': 'Cooling', 'Okno przeglądarki': 'Browser window', 'Płatność': 'Payment', 'Zamówienie': 'Order', 'Kod integracji': 'Integration code', 'Operator': 'Payment provider', 'Lista zamówień': 'Order list', 'Tekstura': 'Texture', 'Siatka 3D': '3D mesh', 'Chmura punktów': 'Point cloud', 'Mikrofony': 'Microphones', 'Osłona': 'Grille', 'Głośniki': 'Speakers', 'Układ AI': 'AI chip' };
  const OPIS = {                                // drugie zdanie podpisu: [pl, en]
    'Obiektyw': ['trzy soczewki', 'three lenses'], 'Matryca': ['zamienia światło w obraz', 'turns light into an image'], 'Hailo-10H': ['uruchamia YOLO na miejscu', 'runs YOLO on site'], 'Chłodzenie': ['radiator z wentylatorem', 'heatsink with a fan'], 'Raspberry Pi 5': ['steruje całością', 'runs the whole thing'],
    'Okno przeglądarki': ['Twoja strona lub aplikacja', 'your website or app'], 'Płatność': ['karta, BLIK albo przelew', 'card, BLIK or bank transfer'], 'Zamówienie': ['co i za ile', 'items and total'], 'Kod integracji': ['łączy stronę z operatorem', 'links the site to the provider'], 'Operator': ['Stripe, PayU, Przelewy24', 'Stripe, PayU, Przelewy24'], 'Lista zamówień': ['widać, co opłacone', 'shows what has been paid'],
    'Tekstura': ['kolory ze zdjęć', 'colours from the photos'], 'Siatka 3D': ['kształt terenu i murów', 'shape of the ground and walls'], 'Chmura punktów': ['od niej zaczyna się model', 'where the model begins'],
    'Mikrofony': ['zbierają głos', 'pick up the voice'], 'Głośniki': ['odpowiadają na głos', 'answer out loud'], 'Układ AI': ['rozumie pytanie', 'understands the question']
  };

  /* ---------- scena: sciana, z ktorej kolejno wychodza cztery urzadzenia ---------- */
  const N = 32, KF = 9;                         // do klatki KF sciana jest czescia obrazka, dalej odjezdza osobno
  const KL = KLATKI.klatki, OST = KL.length - 1; // numery klatek; w szybkim srodku ruchu co pol
  const klatka = p => {                         // postep 0..1 -> klatka: rowne tempo ruchu na ekranie, miekki start i koniec
    p = clamp(p); const z = .14, v = 1 / (1 - z), q = p < z ? v * p * p / (2 * z) : p > 1 - z ? 1 - v * (1 - p) * (1 - p) / (2 * z) : v * (p - z / 2);
    const d = KLATKI.droga[small() ? 'm' : 'd']; let i = 1; while (i < N && d[i] < q) i++; return i - 1 + clamp((q - d[i - 1]) / ((d[i] - d[i - 1]) || 1));
  };
  const numer = f => { let i = 0, b = 99; KL.forEach((k, j) => { const e = Math.abs(k - f); if (e < b) { b = e; i = j; } }); return i; };
  const S = 12, OUT = 50, STOP = 38, IN = 32, L = OUT + STOP + IN, CALA = S + 4 * L - IN;   // os przewijania
  // obrys tresci w kadrze [x0, y0, x1, y1]: sciana, rozlozone urzadzenia, polozenie urzadzen w scianie
  const RAMY = {
    d: { sciana: [.5, .1, .957, .858], kamera: [.055, .3, .945, .9], sklep: [.148, .305, .93, .92], teren: [.14, .33, .925, .9], glos: [.145, .32, .91, .91], okna: { glos: [.504, .245, .678, .396], sklep: [.508, .512, .678, .667], kamera: [.735, .393, .955, .573], teren: [.62, .665, .797, .826] } },
    m: { sciana: [.165, .18, .925, .765], kamera: [.095, .1, .605, .785], sklep: [.1, .14, .66, .8], teren: [.08, .18, .61, .78], glos: [.1, .14, .66, .8], okna: { glos: [.172, .296, .47, .412], sklep: [.178, .505, .47, .622], kamera: [.563, .408, .922, .54], teren: [.368, .618, .672, .743] } }
  };
  const scena = $('.scena'), st = $('.stage'), cv = $('canvas', st), cx = cv.getContext('2d'), svg = $('.lead', st), ul = $('.parts', st), poster = $('.poster', st), copies = $$('.copy', st), okna = $$('.okna a', st), cele = $$('.cel', st.parentElement);
  const kits = copies.slice(1).map((el, m) => {
    const key = el.dataset.kit, k = { m, key, el, imgs: [], hole: null, hi: null, on: false, P: [] };
    for (const name in KLATKI[key].d) {
      const li = D.createElement('li'), sp = (c, pl, en) => { const s = D.createElement('span'); s.className = c; s.textContent = pl; s.dataset.en = en; li.append(s); };
      sp('n', name, EN[name] || name); if (OPIS[name]) sp('o', ...OPIS[name]); ul.append(li);
      const g = D.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = '<polyline pathLength="1"/><circle r="4"/>'; svg.append(g); k.P.push({ name, li, g });
    }
    return k;
  });
  let sciana = null, scianaHi = null, W = 0, H = 0, R = 1, pos = 0, goal = 0, last = '', zaj = null, zajF = 0, skok = null, tryb = small();

  // obraz rozpakowany z wyprzedzeniem i poza glownym watkiem, wiec rysowanie niczego nie wstrzymuje
  const img = async src => {
    const o = await fetch('f/' + src + VER); if (!o.ok) throw 0; const b = await o.blob();
    try { return await createImageBitmap(b); } catch { const im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); URL.revokeObjectURL(im.src); return im; }
  };
  const ready = () => { last = ''; kick(); };
  img(dir() + 'sciana.webp').then(im => { sciana = im; ready(); }, () => {});
  const gesty = () => !small() && W * R >= 2000;
  function load(k) {                            // najpierw co ktoras klatka, potem coraz gesciej
    if (k.on) return; k.on = true; const gen = k.gen = {}, d = dir(), q = [], seen = new Set([0]), add = i => { if (!seen.has(i) && KLATKI[k.key][small() ? 'rm' : 'rd'][i]) { seen.add(i); q.push(i); } };
    const ok = f => im => { if (k.gen === gen) { f(im); ready(); } else im.close?.(); };
    img(`${d}hole-${k.key}.webp`).then(ok(im => { k.hole = im; }), () => {});
    add(OST); if (!calm) for (let s = 16; s >= 1; s >>= 1) for (let i = s; i <= OST; i += s) add(i);
    let live = 0; const next = () => { while (live < 4 && q.length && k.gen === gen) { const i = q.shift(); live++; img(`${d}${k.key}/${String(i).padStart(2, '0')}.webp`).then(ok(im => { k.imgs[i] = im; }), () => {}).finally(() => { live--; next(); }); } };
    next(); if (gesty() && KLATKI[k.key].rh) img(`hi/${k.key}.webp`).then(ok(im => { k.hi = im; }), () => {});
  }
  function zwolnij(k) { if (!k.on) return; k.on = false; k.gen = null; for (const b of [...k.imgs, k.hole, k.hi]) b?.close?.(); k.imgs = []; k.hole = k.hi = null; }
  function nearest(k, f) { for (let d = 0; d <= OST; d++) for (const i of [f - d, f + d]) { if (i === 0 && sciana) return 0; if (k.imgs[i]) return i; } return -1; }

  /* miejsce na osi -> urzadzenie, klatka, faza */
  function stan(p) {
    const q = clamp(p - S, 0, 4 * L - IN - .001), m = Math.min(3, Math.floor(q / L)), r = q - m * L;
    return r < OUT ? { m, f: klatka(r / OUT), faza: 0 } : r < OUT + STOP ? { m, f: N, faza: 1 } : { m, f: klatka(1 - (r - OUT - STOP) / IN), faza: 2 };
  }
  const start = m => S + m * L, srodek = m => start(m) + OUT + STOP * .35;

  /* kadr: sciana obok tekstu, a rozlozone urzadzenie na cala szerokosc */
  function pasuj(b, x0, y0, x1, y1, asp, max) {
    const w = Math.min((x1 - x0) / (b[2] - b[0]), (y1 - y0) / (b[3] - b[1]) * asp, max), h = w / asp;
    return { w, h, x: (x0 + x1) / 2 - (b[0] + b[2]) / 2 * w, y: (y0 + y1) / 2 - (b[1] + b[3]) / 2 * h };
  }
  let kadry = null;
  function dol(el) { const q = $$('h1,h2,p:not(.fact),.pill', el).pop(); return q.offsetTop + q.offsetHeight; }
  function uloz() {
    const m = small(), F = RAMY[m ? 'm' : 'd'], a = m ? .75 : 1.6, pad = Math.max(20, Math.min(56, W * .034)); kadry = {};
    if (m) {
      kadry.sciana = pasuj(F.sciana, 14, dol(copies[0]) + 14, W - 14, H - $('.fact', copies[0]).offsetHeight - 40, a, W * 1.5);
      for (const k of kits) { kadry[k.key] = pasuj(F[k.key], 12, dol(k.el) + 10, W * .72, H - 62, a, W * 1.5); }
    } else {
      kadry.sciana = pasuj(F.sciana, W * .485, 86, W - pad, H - 26, a, W * 1.35);
      for (const k of kits) kadry[k.key] = pasuj(F[k.key], pad + 6, Math.min(150, H * .16), W - pad - 6, H - Math.max(84, H * .1), a, W * 1.2);
    }
    const s = kadry.sciana; poster.style.cssText = `width:${s.w}px;left:${s.x}px;top:${s.y}px`;
    for (const o of okna) { const b = F.okna[o.dataset.m]; o.style.cssText = `left:${s.x + b[0] * s.w}px;top:${s.y + b[1] * s.h}px;width:${(b[2] - b[0]) * s.w}px;height:${(b[3] - b[1]) * s.h}px`; }
  }
  function rozmiar() {
    W = st.clientWidth; H = st.clientHeight; R = Math.min(devicePixelRatio || 1, 2, Math.max(1, 2560 / W));
    if (tryb !== small()) { tryb = small(); kits.forEach(zwolnij); scianaHi = null; img(dir() + 'sciana.webp').then(im => { sciana = im; ready(); }, () => {}); }
    cv.width = W * R; cv.height = H * R; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const jazda = scena.offsetHeight - H; cele.forEach((c, i) => { c.style.top = srodek(i) / CALA * jazda + 'px'; });
    uloz(); if (gesty() && !scianaHi) img('hi/sciana.webp').then(im => { scianaHi = im; ready(); }, () => {});
    ready();
  }
  function draw() {
    let { m, f, faza } = stan(pos); const wolne = pos <= S + 1; let k = kits[m];
    if (wolne && zajF > .01 && zaj != null) { k = kits[zaj]; f = zajF; }
    const i = nearest(k, numer(f)); if (i < 0) return;
    const tag = [k.key, i, f.toFixed(2), !!k.hole, !!k.hi, W, H, R, root.lang, faza, wolne, m].join('|'); if (tag === last) return; last = tag;
    const u = small() ? smooth((f - 3) / 12) : smooth((f - 5) / 21), A = kadry.sciana, B = kadry[k.key], K = { w: mix(A.w, B.w, u), h: mix(A.h, B.h, u) };
    // srodek kadru jedzie razem ze skala, wiec ruch jest jeden, a nie dwa
    for (const [o, s] of [['x', 'w'], ['y', 'h']]) K[o] = mix(A[o] + A[s] / 2, B[o] + B[s] / 2, u) - K[s] / 2;
    cx.setTransform(R, 0, 0, R, 0, 0); cx.clearRect(0, 0, W, H); cx.imageSmoothingQuality = 'high';
    if (KL[i] > KF && k.hole) {                 // reszta sciany odsuwa sie w prawo i robi miejsce
      const o = clamp((f - KF) / 11), zn = 1 - smooth((o - .15) / .85);
      if (zn > .004) { cx.globalAlpha = zn; cx.drawImage(k.hole, K.x + W * (small() ? .5 : .3) * o * o * (3 - 2 * o), K.y, K.w, K.h); cx.globalAlpha = 1; }
    }
    if (KL[i] <= KF && sciana) cx.drawImage(scianaHi && (i === 0 || W * R > 1700) ? scianaHi : sciana, K.x, K.y, K.w, K.h);
    if (i > 0) { const hi = i === OST && k.hi, q = hi ? KLATKI[k.key].rh : KLATKI[k.key][small() ? 'rm' : 'rd'][i]; cx.drawImage(hi || k.imgs[i], K.x + q[0] * K.w, K.y + q[1] * K.h, q[2] * K.w, q[3] * K.h); } st.classList.add('live');
    st.classList.toggle('wolne', wolne);
    const kto = wolne || (m === 0 && faza === 0 && f < 6) ? 0 : faza === 2 ? (f > 5 ? m + 1 : -1) : f > 8 ? m + 1 : -1;
    copies.forEach((c, j) => c.classList.toggle('jest', j === kto)); jest = kto;
    const rozl = f > N - 3; st.classList.toggle('exploded', rozl); if (rozl) podpisy(k, B);
  }
  let jest = 0;
  function podpisy(k, K) {
    for (const q of kits) for (const o of q.P) { o.li.classList.toggle('moj', q === k); o.g.style.display = q === k ? '' : 'none'; }
    const m = small(), poz = KLATKI[k.key][m ? 'm' : 'd'], P = k.P.map(o => ({ o, x: K.x + poz[o.name][0] * K.w, y: K.y + poz[o.name][1] * K.h, wol: K.y + (poz[o.name][2] || 0) * K.h, lewo: poz[o.name][3], w: o.li.offsetWidth, h: o.li.offsetHeight }));
    if (m) {                                    // telefon: wspolna kolumna po prawej
      P.sort((a, b) => a.y - b.y); let prev = -1e9;
      P.forEach(q => { q.ty = Math.max(q.y, prev + 32); prev = q.ty; const tx = W - 16 - q.w; q.o.li.style.transform = `translate(${tx}px,${q.ty - 20}px)`; linia(q, `${q.x},${q.y} ${Math.max(q.x + 8, tx)},${q.ty} ${W - 16},${q.ty}`); });
    } else {                                    // komputer: linia w dol, tekst przy niej; ciasne podpisy schodza nizej
      P.sort((a, b) => b.x - a.x); const wol = [];
      for (const q of P) {
        let y = Math.max(q.y + 26, q.wol + 8); if (!q.lewo) for (const p of wol) if (p.x < q.x + q.w + 26) y = Math.max(y, p.dol + 16);
        q.dol = y + q.h; q.x = Math.min(q.x, W - q.w - 24); if (!q.lewo) wol.push(q); q.o.li.style.textAlign = q.lewo ? 'right' : ''; q.o.li.style.transform = `translate(${q.lewo ? q.x - 11 - q.w : q.x + 11}px,${y}px)`; linia(q, `${q.x},${q.y} ${q.x},${q.dol - 3}`);
      }
    }
    P.sort((a, b) => a.x - b.x).forEach((q, j) => { for (const e of [q.o.li, q.o.g]) e.style.setProperty('--d', j * .05 + 's'); });
  }
  function linia(q, pts) { q.o.g.firstChild.setAttribute('points', pts); q.o.g.lastChild.setAttribute('cx', q.x); q.o.g.lastChild.setAttribute('cy', q.y); }

  /* ---------- proces: ta sama sciana powstaje rzad po rzedzie ---------- */
  const mont = $('.mont canvas'), mx = mont.getContext('2d'), kroki = $$('#proces li'), PN = KLATKI.proces.n, pim = []; let mc = 0, ml = '', pon = false;
  function ladujProces() {
    if (pon) return; pon = true; const q = [PN]; if (!calm) for (let s = 8; s >= 1; s >>= 1) for (let i = 0; i <= PN; i += s) if (!q.includes(i)) q.push(i);
    let live = 0; const next = () => { while (live < 4 && q.length) { const i = q.shift(); if (!KLATKI.proces.r[i]) continue; live++; img(`proces/${String(i).padStart(2, '0')}.webp`).then(im => { pim[i] = im; ml = ''; kick(); }, () => {}).finally(() => { live--; next(); }); } }; next();
  }
  function proces(vh) {
    const r = mont.closest('section').getBoundingClientRect(); if (r.top > vh * 1.8 || r.bottom < -vh * .4) return false;
    ladujProces(); const linia = vh * (small() ? .8 : .6), T = kroki.map(li => li.getBoundingClientRect()); let p = -1;
    T.forEach((t, j) => { if (t.top < linia) p = j + clamp((linia - t.top) / t.height); });
    kroki.forEach((li, j) => li.classList.toggle('jest', j === (p < 0 ? -1 : Math.min(4, Math.floor(p)))));
    const cel = PN * (calm ? 1 : clamp((p + .5) * .185)); mc += (cel - mc) * .14; if (Math.abs(cel - mc) < .05 || calm) mc = cel;
    let i = -1; const f = Math.round(mc); for (let d = 0; d <= PN && i < 0; d++) i = pim[f - d] ? f - d : pim[f + d] ? f + d : -1; if (i < 0) return true;
    const w = mont.clientWidth, h = mont.clientHeight, d = Math.min(devicePixelRatio || 1, 2), tag = [i, w, h].join('|');
    if (tag !== ml) {
      ml = tag; if (mont.width !== Math.round(w * d) || mont.height !== Math.round(h * d)) { mont.width = Math.round(w * d); mont.height = Math.round(h * d); }
      const K = pasuj(KLATKI.proces.b, 0, 0, w, h, KLATKI.proces.a, 1e9), g = KLATKI.proces.r[i]; mx.setTransform(d, 0, 0, d, 0, 0); mx.clearRect(0, 0, w, h); mx.imageSmoothingQuality = 'high'; mx.drawImage(pim[i], K.x + g[0] * K.w, K.y + g[1] * K.h, g[2] * K.w, g[3] * K.h);
    }
    return mc !== cel;
  }

  let raf = 0; const kick = () => { raf ||= requestAnimationFrame(tick); };
  function tick() {
    raf = 0; let more = false; const vh = innerHeight, b = scena.getBoundingClientRect(), vis = b.bottom > 0;
    goal = clamp(-b.top / (b.height - H)) * CALA;
    if (calm) { const s = stan(goal); pos = goal <= S + 6 ? 0 : s.f > N * .3 ? start(s.m) + OUT + 1 : start(s.m) + OUT * .3 * 0 + (s.m ? 1.2 : 0); }
    else if (!vis) { pos = goal; skok = null; }
    else {
      const cel = skok ? skok.przez : goal; pos += (cel - pos) * .2; if (Math.abs(cel - pos) < .12) pos = cel;
      if (skok && Math.abs(cel - pos) < 1.2) { pos = start(skok.m); skok = null; }
      if (pos !== goal) more = true;
    }
    const zg = zaj != null && zaj === zajCel ? 5 : 0; if (zajF !== zg) { zajF += (zg - zajF) * .2; if (Math.abs(zg - zajF) < .06) zajF = zg; more = true; } if (!zajF && zajCel != null) { zaj = zajCel; if (zg === 0) more = true; }
    const m = stan(goal).m, blisko = b.bottom > -vh * 1.5; kits.forEach(k => { if (blisko && (Math.abs(k.m - m) <= 1 || k.m === zajCel)) load(k); else if (!skok && Math.abs(k.m - m) > 1 && k.m !== zaj) zwolnij(k); });
    if (vis) draw(); if (proces(vh)) more = true; menu(); if (more) kick();
  }

  /* najechanie na urzadzenie wysuwa je lekko ze sciany, klikniecie rozklada */
  let zajCel = null; const wskaz = m => { zajCel = m; if (m != null && zaj == null) zaj = m; kick(); };
  if (!calm) okna.forEach((a, m) => { a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') wskaz(m); }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) wskaz(m); }); for (const t of ['pointerleave', 'blur']) a.addEventListener(t, () => { if (zajCel === m) wskaz(null); }); });
  function idz(m) {                             // skok bez przewijania przez pozostale urzadzenia
    const b = scena.getBoundingClientRect(), y = b.top + scrollY + srodek(m) / CALA * (b.height - H), s = stan(pos), widac = b.bottom > innerHeight * .4 && b.top < innerHeight * .6;
    if (calm) { scrollTo({ top: y, behavior: 'instant' }); return; }
    if (!widac) { pos = goal = start(m); last = ''; }
    else if (pos > S + 1 && s.m !== m) skok = { m, przez: s.faza === 2 ? start(s.m + 1) - .5 : start(s.m) }; else if (pos <= S + 1) pos = start(m);
    load(kits[m]); zajCel = null; scrollTo({ top: y, behavior: 'instant' }); kick();
  }
  ['kamery', 'platnosci', 'teren', 'glos'].forEach((id, m) => $$(`a[href="#${id}"]`).forEach(a => a.addEventListener('click', e => { e.preventDefault(); history.replaceState(null, '', '#' + id); idz(m); })));
  if (!calm) { let n = 0; const t = setInterval(() => { if (scrollY > 4 || zajCel != null || ++n > 40) return clearInterval(t); if (kits[0].imgs.filter(Boolean).length < 30) return; clearInterval(t); wskaz(0); setTimeout(() => { if (zajCel === 0 && !okna[0].matches(':hover,:focus')) wskaz(null); }, 700); }, 200); }

  /* ---------- jezyk ---------- */
  const btn = $('.lang'), els = $$('[data-en]'); els.forEach(el => { el.dataset.pl ||= el.textContent; });
  function setLang(l) {
    root.lang = l; els.forEach(el => { el.textContent = el.dataset[l]; });
    btn.textContent = l === 'pl' ? 'EN' : 'PL'; btn.setAttribute('aria-label', l === 'pl' ? 'Switch to English' : 'Przełącz na polski');
    try { localStorage.setItem('st-lang', l); } catch {} if (W) { uloz(); ready(); }
  }
  btn.addEventListener('click', () => setLang(root.lang === 'pl' ? 'en' : 'pl'));

  /* ---------- menu ---------- */
  const nav = $('.nav'), opis = $('.opis'), links = $$('.links a').map(a => [a, $(a.getAttribute('href'))]);
  function menu() {
    const r = opis.getBoundingClientRect(), h = innerHeight; nav.classList.toggle('solid', r.top < 60 && r.bottom > 60);
    links.forEach(([a, el], j) => { let on; if (j < 4) on = jest === j + 1 && r.top > h * .45; else { const b = el.getBoundingClientRect(); on = b.top <= h * .45 && b.bottom > h * .45; } on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  }
  let saved; try { saved = localStorage.getItem('st-lang'); } catch {} if (saved === 'en') setLang('en');
  addEventListener('resize', rozmiar); addEventListener('scroll', kick, { passive: true }); D.fonts?.ready.then(rozmiar); rozmiar();
  const h0 = { '#kamery': 0, '#platnosci': 1, '#teren': 2, '#glos': 3 }[location.hash]; if (h0 != null) requestAnimationFrame(() => idz(h0));
  window.__v9 = () => ({ pos: +pos.toFixed(1), goal: +goal.toFixed(1), jest, m: stan(pos).m, f: +stan(pos).f.toFixed(1), zaj, zajF, mam: kits.map(k => k.imgs.filter(Boolean).length), start, srodek, CALA });
})();
