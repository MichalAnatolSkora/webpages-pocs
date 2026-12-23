(() => {
  const D = document, root = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  $$('.lata').forEach(el => { el.textContent = new Date().getFullYear() - 2012; });

  /* ---------- sceny: klatki rozkladania sterowane przewijaniem ---------- */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm) root.classList.add('calm');
  const EN = { 'Obudowa': 'Case', 'Obiektyw': 'Lens', 'Matryca': 'Image sensor', 'Chłodzenie': 'Cooling', 'Okno przeglądarki': 'Browser window', 'Płatność': 'Payment', 'Zamówienie': 'Order', 'Kod integracji': 'Integration code', 'Operator': 'Payment provider', 'Lista zamówień': 'Order list', 'Tekstura': 'Texture', 'Siatka 3D': '3D mesh', 'Chmura punktów': 'Point cloud', 'Pierścień LED': 'LED ring', 'Mikrofony': 'Microphones', 'Osłona': 'Grille', 'Głośnik': 'Speaker', 'Układ AI': 'AI chip' };
  const OPIS = {                              // drugie zdanie podpisu: [pl, en]
    'Obiektyw': ['trzy soczewki', 'three lenses'], 'Matryca': ['zamienia światło w obraz', 'turns light into an image'], 'Hailo-10H': ['uruchamia YOLO na miejscu', 'runs YOLO on site'], 'Chłodzenie': ['radiator z wentylatorem', 'heatsink with a fan'], 'Raspberry Pi 5': ['steruje całością', 'runs the whole thing'],
    'Okno przeglądarki': ['Twoja strona lub aplikacja', 'your website or app'], 'Płatność': ['karta, BLIK albo przelew', 'card, BLIK or bank transfer'], 'Zamówienie': ['co i za ile', 'items and total'], 'Kod integracji': ['łączy stronę z operatorem', 'links the site to the provider'], 'Operator': ['Stripe, PayU, Przelewy24', 'Stripe, PayU, Przelewy24'], 'Lista zamówień': ['widać, co opłacone', 'shows what has been paid'],
    'Tekstura': ['kolory ze zdjęć', 'colours from the photos'], 'Siatka 3D': ['kształt terenu i murów', 'shape of the ground and walls'], 'Chmura punktów': ['od niej zaczyna się model', 'where the model begins'],
    'Mikrofony': ['zbierają głos', 'pick up the voice'], 'Głośnik': ['odpowiada na głos', 'answers out loud'], 'Układ AI': ['rozumie pytanie', 'understands the question']
  };
  const A = .04, B = .74;                       // odcinek przewijania, na ktorym urzadzenie sie rozklada
  const small = () => innerWidth <= 860;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const kits = $$('.kit').map(el => {
    const key = el.dataset.kit, K = KLATKI[key], n = K.n, cv = $('canvas', el);
    const k = { el, key, n, L: K.podpisy, cv, cx: cv.getContext('2d'), st: $('.stage', el), svg: $('.lead', el), ul: $('.parts', el), btn: $('.toggle', el), imgs: [], cur: calm && key !== 'kamera' ? n : 0, goal: calm && key !== 'kamera' ? n : 0, last: '', on: false };
    for (const name in k.L) {
      const li = D.createElement('li'); if (key === 'zamek') li.className = 'solo'; const sp = (c, pl, en) => { const s = D.createElement('span'); s.className = c; s.textContent = pl; s.dataset.en = en; li.append(s); }; sp('n', name, EN[name] || name); if (OPIS[name]) sp('o', ...OPIS[name]); k.ul.append(li);
      const g = D.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = '<polyline pathLength="1"/><circle r="4"/>'; k.svg.append(g); k.L[name].li = li; k.L[name].g = g;
    }
    k.btn.addEventListener('click', () => {
      const open = k.st.classList.contains('exploded');
      if (calm) { k.cur = k.goal = open ? 0 : n; k.last = ''; draw(k); return; }
      const r = el.getBoundingClientRect(), y = r.top + scrollY, h = r.height - innerHeight; scrollTo({ top: y + (open ? 0 : h * (B + .08)), behavior: 'smooth' });
    });
    return k;
  });
  if (calm) $$('a[href="#kamery"]').forEach(a => a.addEventListener('click', () => { kits[0].cur = kits[0].goal = kits[0].n; kits[0].last = ''; kick(); }));
  const dir = () => (small() ? 'm/' : '');
  function load(k) {                          // najpierw skrajne klatki, potem coraz gesciej
    if (k.on) return; k.on = true;
    const seen = new Set(), q = []; const add = i => { if (!seen.has(i)) { seen.add(i); q.push(i); } };
    if (calm) { add(k.n); add(0); } else { add(0); add(k.n); for (let s = 16; s >= 1; s >>= 1) for (let i = 0; i <= k.n; i += s) add(i); }
    const d = dir(); let live = 0;
    const next = () => { while (live < 6 && q.length) { const i = q.shift(), im = new Image(); live++; im.src = `f/${d}${k.key}/${String(i).padStart(2, '0')}.webp?5`; im.decode().then(() => { k.imgs[i] = im; k.last = ''; kick(); }, () => {}).finally(() => { live--; next(); }); } if (!live && !q.length) ostre(k); };
    next();
  }
  function ostre(k) {                         // na duzych i gestych ekranach dwa kadry spoczynkowe w wyzszej rozdzielczosci
    if (k.hi || small() || innerHeight * Math.min(devicePixelRatio || 1, 2) < 1250) return; k.hi = {};
    for (const i of [0, k.n]) { const im = new Image(); im.src = `f/hi/${k.key}-${i ? 1 : 0}.webp?5`; im.decode().then(() => { k.hi[i] = im; k.last = ''; kick(); }, () => {}); }
  }
  function nearest(k, f) { for (let d = 0; d <= k.n; d++) { if (k.imgs[f - d]) return f - d; if (k.imgs[f + d]) return f + d; } return -1; }
  function size(k) { const W = k.st.clientWidth, H = k.st.clientHeight, r = Math.min(devicePixelRatio || 1, 2); k.W = W; k.H = H; k.r = r; k.cv.width = W * r; k.cv.height = H * r; k.cv.style.width = W + 'px'; k.cv.style.height = H + 'px'; k.last = ''; box(k); }
  function box(k) {                           // wolne miejsce miedzy tekstem a dolnymi linkami (telefon)
    const c = $$('.copy', k.el), f = $$('.fact', k.el), end = e => e.offsetTop + e.offsetHeight + 10, top = e => Math.min(e.offsetTop, k.btn.offsetTop) - 10;
    k.box = [end(c[0]), top(f[0]), end(c[c.length - 1]), top(f[f.length - 1])];
  }
  function cien(c, x, y, h, u, moc = 1) {              // miekki cien na podlodze studia
    const X = x + h * mix(.4, .31, u), Y = y + h * mix(.875, .985, u), R = h * mix(.27, .22, u); c.save(); c.translate(X, Y); c.scale(1, .17);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, R), a = mix(.34, .2, u) * moc; for (const [s, q] of [[0, 1], [.35, .72], [.65, .28], [.85, .07], [1, 0]]) g.addColorStop(s, `rgba(74,55,38,${(a * q).toFixed(3)})`);
    c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R); c.restore();
  }
  function draw(k) {
    const f = Math.round(clamp(k.cur, 0, k.n)), i = nearest(k, f); if (i < 0) return;
    const hi = k.hi && k.cur === k.goal && (i === 0 || i === k.n) && k.hi[i], u = i / k.n, tag = (hi ? 'H' : '') + i + '|' + k.W + '|' + k.H + '|' + root.lang; if (tag === k.last) return; k.last = tag;
    const { W, H, cx, r } = k, m = small(); let h, x, y;
    if (m) { const [a0, b0, a1, b1] = k.box, h0 = Math.min(W * 1.25, (b0 - a0) / .68), h1 = Math.min(W * (k.key === 'sklep' ? 1.33 : 1.5), (b1 - a1) / .97); h = mix(h0, h1, u); x = W * mix(.5, .4, u) - h * .4; y = mix((a0 + b0) / 2 - h0 * .54, (a1 + b1) / 2 - h1 * .51, u); }
    else { h = Math.min(H * mix(.98, .9, u), W * .8); x = W * mix(.672, .6, u) - h * .4; y = H * mix(.52, .535, u) - h / 2; }
    cx.setTransform(r, 0, 0, r, 0, 0); cx.clearRect(0, 0, W, H); cx.imageSmoothingQuality = 'high'; cien(cx, x, y, h, u, k.key === 'zamek' ? 1 - Math.min(1, u * 1.6) : 1); cx.drawImage(hi || k.imgs[i], x, y, h * .8, h); k.el.classList.add('live');
    k.st.classList.toggle('open', u > .4); k.st.classList.toggle('exploded', u > .9);
    k.btn.textContent = root.lang === 'pl' ? (u > .9 ? 'Złóż z powrotem' : 'Rozłóż na części') : (u > .9 ? 'Put it back together' : 'Take it apart');
    if (u > .85) {                            // podpisy: linia od czesci do wspolnej kolumny
      const rows = Object.values(k.L).filter(o => { const on = o.li.offsetWidth > 0; o.g.style.display = on ? '' : 'none'; return on; }).map(o => { const p = o.p[i] || o.p[k.n]; return { o, ax: x + p[0] * h * .8, ay: y + p[1] * h }; }).sort((a, b) => a.ay - b.ay);
      const colX = m ? W - 16 : Math.min(W - 40, x + h * .8 + 6), gap = m ? 34 : 50; let prev = -1e9;
      rows.forEach(q => { q.ty = Math.max(q.ay, prev + gap); prev = q.ty; });
      rows.forEach((q, j) => { q.o.li.style.setProperty('--d', j * .06 + 's'); q.o.g.style.setProperty('--d', j * .06 + 's'); });
      for (const q of rows) {
        const li = q.o.li, w = li.offsetWidth, tx = m ? colX - w : Math.min(colX, W - w - 28), end = m ? colX : tx - 10, el = m ? Math.max(q.ax + 8, colX - w) : Math.max(q.ax + 14, end - 60);
        li.style.transform = m ? `translate(${tx}px,${q.ty - 20}px)` : `translate(${tx}px,${q.ty - 10}px)`;
        q.o.g.firstChild.setAttribute('points', `${q.ax},${q.ay} ${Math.min(el, end)},${q.ty} ${end},${q.ty}`); q.o.g.lastChild.setAttribute('cx', q.ax); q.o.g.lastChild.setAttribute('cy', q.ay);
      }
    }
  }
  /* ---------- proces: ta sama kamera sklada sie krok po kroku ---------- */
  const mont = $('.mont canvas'), lista = $('#proces ol'), kroki = $$('#proces li'), K0 = kits[0]; let mc = K0.n, ml = '';
  function proces(vh) {
    const r = lista.getBoundingClientRect(); if (r.top > vh * 1.6 || r.bottom < -vh * .6) return false;
    load(K0);
    const prog = calm ? 1 : clamp((vh * (small() ? .8 : .6) - r.top) / (r.height * .92)), goal = K0.n * (1 - prog); mc += (goal - mc) * .2; if (Math.abs(goal - mc) < .05) mc = goal;
    const byl = kroki.filter(li => li.getBoundingClientRect().top < vh * (small() ? .8 : .6)).length - 1; kroki.forEach((li, j) => li.classList.toggle('jest', j === byl));
    const i = nearest(K0, Math.round(mc)), W = mont.clientWidth, H = mont.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), tag = i + '|' + W + '|' + H; if (i < 0) return true;
    if (tag !== ml) {
      ml = tag; if (mont.width !== Math.round(W * dpr) || mont.height !== Math.round(H * dpr)) { mont.width = Math.round(W * dpr); mont.height = Math.round(H * dpr); }
      const u = i / K0.n, e = Math.min(1, u * 2.4), h = Math.min(H * mix(1.3, .97, e), W * 1.2), x = W * mix(.46, .46, u) - h * .4, y = H * .5 - h * mix(.54, .5, e), c = mont.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingQuality = 'high'; cien(c, x, y, h, u); c.drawImage(K0.imgs[i], x, y, h * .8, h);
    }
    return mc !== goal;
  }
  let raf = 0; const kick = () => { raf ||= requestAnimationFrame(tick); };
  function tick() {
    raf = 0; let more = false; const vh = innerHeight;
    for (const k of kits) {
      const b = k.el.getBoundingClientRect();
      if (b.top < vh * 2.5 && b.bottom > -vh * 1.5) load(k);
      if (!calm) {
        k.goal = clamp((clamp(-b.top / (b.height - vh)) - A) / (B - A)) * k.n; if (k === K0 && zacheta && !k.goal) k.goal = zacheta;
        const vis = b.top < vh && b.bottom > 0; k.cur = vis ? k.cur + (k.goal - k.cur) * .22 : k.goal;
        if (Math.abs(k.goal - k.cur) < .05) k.cur = k.goal; else more = true;
        if (!vis) continue;
      }
      draw(k);
    }
    if (proces(vh)) more = true;
    solid();
    if (more) kick();
  }
  /* zacheta: po wejsciu kamera raz sie lekko uchyla */
  let zacheta = 0; if (!calm) { let proby = 0; const t = setInterval(() => { if (scrollY > 4 || ++proby > 40) { clearInterval(t); return; } if (K0.imgs.filter(Boolean).length < K0.n * .6) return; clearInterval(t); zacheta = Math.round(K0.n * .36); kick(); setTimeout(() => { zacheta = 0; kick(); }, 620); }, 200); }
  const resize = () => { kits.forEach(size); kick(); };
  addEventListener('resize', resize); addEventListener('scroll', kick, { passive: true }); D.fonts?.ready.then(() => { kits.forEach(k => { box(k); k.last = ''; }); kick(); });
  const css = D.createElement('style'); css.textContent = '.live .poster{display:none}'; D.head.append(css);

  /* ---------- jezyk ---------- */
  const btn = $('.lang'), els = $$('[data-en]'); els.forEach(el => { el.dataset.pl ||= el.textContent; });
  function setLang(l) {
    root.lang = l; els.forEach(el => { el.textContent = el.dataset[l]; });
    btn.textContent = l === 'pl' ? 'EN' : 'PL'; btn.setAttribute('aria-label', l === 'pl' ? 'Switch to English' : 'Przełącz na polski');
    try { localStorage.setItem('st-lang', l); } catch {}
    kits.forEach(k => { box(k); k.last = ''; }); kick();
  }
  btn.addEventListener('click', () => setLang(root.lang === 'pl' ? 'en' : 'pl'));
  let saved; try { saved = localStorage.getItem('st-lang'); } catch {}
  if (saved === 'en') setLang('en');

  /* ---------- menu ---------- */
  const nav = $('.nav'), opis = $('.opis'), cele = $$('.links a').map(a => { const el = $(a.getAttribute('href')); return [a, el.className === 'cel' ? el.parentElement : el]; });
  const solid = () => { const r = opis.getBoundingClientRect(); nav.classList.toggle('solid', r.top < 60 && r.bottom > 60);
    for (const [a, el] of cele) { const b = el.getBoundingClientRect(), on = b.top <= innerHeight * .45 && b.bottom > innerHeight * .45 && (el.id !== 'start' || K0.st.classList.contains('open')); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); } };
  addEventListener('scroll', solid, { passive: true }); solid(); resize();
  window.__v8 = () => kits.map(k => ({ key: k.key, cur: +k.cur.toFixed(2), goal: +k.goal.toFixed(2), have: k.imgs.filter(Boolean).length, n: k.n }));
})();
