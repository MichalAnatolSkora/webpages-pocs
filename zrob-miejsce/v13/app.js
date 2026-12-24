/* Zrób Miejsce v13: działy, sklep, konto i formularz. Makieta: dane zostają w przeglądarce. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const phone = matchMedia('(max-width: 600px), (max-width: 860px) and (orientation: portrait)');

  // ---------- pamięć ----------
  const KEY = 'zrob-miejsce-v13';
  let S;
  try { S = Object.assign({ cart: [], user: null, orders: [], quiz: null }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = { cart: [], user: null, orders: [], quiz: null }; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* tryb prywatny */ } count(); };
  const bySlug = Object.fromEntries(PRODUCTS.map(p => [p.slug, p]));
  S.cart = S.cart.filter(l => bySlug[l.slug]);

  // ---------- formaty ----------
  const zl = n => `${n} zł`, pad = n => String(n).padStart(2, '0');
  const day = iso => new Date(iso + 'T12:00:00');
  const fmtDay = iso => day(iso).toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
  const fmtShort = iso => day(iso).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' });
  const fmtDate = iso => day(iso).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
  const today = () => { const t = new Date(); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };
  const isMeet = p => p.type === 'spotkanie', isBon = p => p.type === 'bon';
  const openDates = p => (p.dates || []).filter(d => d.d >= today() && d.left > 0);
  const unit = l => (isBon(bySlug[l.slug]) ? l.amt : bySlug[l.slug].price);
  const total = () => S.cart.reduce((n, l) => n + unit(l) * l.qty, 0);
  const emailOk = v => /^\S+@\S+\.\S{2,}$/.test(v);
  const PAY = { blik: 'BLIK', p24: 'Przelewy24', card: 'Karta', wallet: 'Apple Pay / Google Pay' };
  // każdy produkt ma na blacie swoją rzecz
  const OBJ = { 'jedna-szuflada': 'klucze', kuchnia: 'durszlak', szafa: 'sweter', '15-minut': 'kubek', przeprowadzka: 'buty', swieta: 'prezent', 'body-doubling': 'sluchawki', adhd: 'notes', 'miejsce-na-rozmowe': 'roslina', bon: 'koperta' };

  function count() { const n = S.cart.reduce((a, l) => a + l.qty, 0), b = $('#count'); b.hidden = !n; b.textContent = n; }
  let toastT;
  function toast(msg, href, label) {
    const t = $('#toast');
    t.innerHTML = `<span>${esc(msg)}</span>${href ? `<a href="${href}">${label}</a>` : ''}`;
    t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 3400);
  }
  function qr(text, n = 21) {
    let h = 2166136261;
    for (const ch of text) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
    const corner = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].find(([cx, cy]) => x >= cx - 1 && x <= cx + 7 && y >= cy - 1 && y <= cy + 7);
    let d = '';
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const c = corner(x, y);
        let on;
        if (c) {
          const fx = x - c[0], fy = y - c[1];
          const inside = fx >= 0 && fx <= 6 && fy >= 0 && fy <= 6;
          on = inside && (fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4));
        } else on = rnd() < .46;
        if (on) d += `M${x} ${y}h1v1h-1z`;
      }
    }
    return `<svg class="qr" viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="Kod biletu"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="currentColor"/></svg>`;
  }

  // ---------- scena ----------
  const rect = name => { const r = $(`[data-slot="${name}"]`).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const ALL = THINGS.map(t => t.id);
  // po porządkach zostaje szesnaście rzeczy, reszta zjeżdża ze stołu: znajduje nowy dom
  const UP = ['sweter', 'aparat', 'lyzki', 'mis', 'kubek', 'jeansy', 'roslina', 'koszula'];
  const DOWN = ['prezent', 'makaron', 'buty', 'durszlak', 'sluchawki', 'okulary', 'czapka', 'nozyczki'];
  const mega = $('#mega'), drawer = $('#drawer');
  let tidy = false, autoT = 0;
  // każde sprzątanie kończy się innym kolorem; działy mają swoje
  const START = ['koral', 'zolty', 'zielony', 'rozowy', 'niebieski', 'lila'], VIEW = { 'o-mnie': 'zolty', realizacje: 'niebieski', kontakt: 'koral', test: 'lila', koszyk: 'niebieski', kasa: 'niebieski', zamowienie: 'zielony', konto: 'niebieski' };
  const WAY = { dom: 'koral', online: 'niebieski', firmy: 'zielony', prezent: 'rozowy' }, KIND = { zapas: 'zolty', sentyment: 'rozowy', pozniej: 'niebieski', bieg: 'koral' }, SHOP = { '': 'zielony', ebook: 'rozowy', checklista: 'zolty', poradnik: 'niebieski', inne: 'koral' }, COVER = { yellow: 'zolty', navy: 'niebieski', pink: 'rozowy', cream: 'zielony' };
  let tint = -1;
  const paint = (id, opt) => { Paint.flow(id, { still: Stage.still, ...opt }); Stage.run(); };

  // każda litera hasła ma swoją grubość: ściśnięta przez bałagan jest cienka, a kiedy robi się miejsce, rośnie
  $$('span', mega).reduce((n, w) => { w.innerHTML = [...w.textContent].map(c => `<i style="--n:${n++}">${c}</i>`).join(''); return n; }, 0);
  if (!Stage.still) mega.classList.add('is-thin');
  // hasło wypełnia szerokość; na wąskim ekranie łamie się na dwa wiersze
  function fitMega() {
    const W = innerWidth, H = innerHeight, m = parseFloat(getComputedStyle($('.top')).paddingLeft);
    const two = W / H < 1.05;
    mega.classList.toggle('is-two', two); mega.classList.add('is-measured'); mega.style.width = 'auto'; mega.style.fontSize = '100px';
    const w = mega.offsetWidth, fs = Math.min((W - 2 * m) / w * 100, H * (two ? .2 : .36));
    mega.style.width = `${w * fs / 100 + 2}px`; mega.style.fontSize = `${fs}px`; mega.style.lineHeight = two ? .94 : 1;
    const h = fs * (two ? 2.02 : .98), gap = $('.v-start__gap');
    gap.style.height = `${h}px`;
    const g = gap.getBoundingClientRect();
    mega.style.transform = `translate(${(W - w * fs / 100) / 2}px,${g.top + (h - fs * (two ? 1.88 : 1)) / 2 - fs * .02}px)`;
    mega.classList.add('is-still'); mega.classList.remove('is-measured'); mega.offsetWidth; mega.classList.remove('is-still');
  }
  /* jedna kolejność na wszystko: najpierw to, co zjeżdża ze stołu, potem rzędy od lewej, góra i dół na zmianę.
     W stosie leży to odwrotnie (pierwsze na wierzchu), więc sprzątanie zdejmuje rzeczy od góry, a spadanie je dokłada. */
  function neat() {
    const a = rect('gora'), b = rect('dol'), small = phone.matches, gap = small ? 12 : 30;
    const rows = (n, r) => [Stage.knoll(UP.slice(0, n), a, { gap, rows: r }), Stage.knoll(DOWN.slice(0, n), b, { gap, rows: r })];
    let set = rows(8, small ? 2 : 0), n = 8;
    // na wąskim ekranie jeden rząd po pięć, jeśli dzięki temu rzeczy są wyraźnie większe
    if (small) { const five = rows(5, 1); if (five[1].get('buty').h > set[1].get('buty').h * 1.02) { set = five; n = 5; } }
    const map = new Map([...set[0], ...set[1]]), away = ALL.filter(id => !map.has(id));
    return { map, away, order: [...away, ...UP.slice(0, n).flatMap((id, i) => [id, DOWN[i]])], a, b };
  }
  function home(opt) {
    const { map, away, order, a, b } = neat(), nth = new Map(order.map((id, i) => [id, i])), last = order.length - 1;
    if (tidy) Stage.go(map, { dur: 980, lift: 1.5, at: id => { const i = nth.get(id); return i < away.length ? i * 26 : away.length * 26 + (i - away.length) * 62; }, ...opt });
    else {
      const h = b.y + b.h - a.y, size = Math.sqrt(a.w * h / ALL.length) * 1.3;
      const heap = Stage.mess([...order].reverse(), { x: a.x, y: a.y + size * .54, w: a.w, h: h - size * .84 }, size);
      Stage.go(heap, { dur: 760, lift: 1.7, arc: .16, pile: true, at: id => (last - nth.get(id)) * 32, ...opt });
    }
    mega.classList.toggle('is-thin', !tidy);
    // w bałaganie jest pochmurno; słońce wychodzi, kiedy robi się miejsce
    if (cur === 'start') { if (tidy && !opt) tint = (tint + 1) % START.length; paint(tidy ? START[tint] : 'goly', tidy && !opt ? { from: Paint.center(), wait: 420, dur: 1700 } : {}); }
    if (cur === 'start') Stage.sun({ sun: tidy ? 1 : 0 }, tidy ? 1900 : 700, tidy && !opt ? 650 : 0);
    label();
  }
  /* okno dla każdego działu: przesunięcie, obrót i wielkość plamy światła; blat przesuwa się razem z nim, jakby wzrok szedł po stole */
  const LIGHT = {
    start: [.0, .02, 0, .92, 0, 0], 'o-mnie': [.05, .0, -.12, .86, -2.2, -.6], oferta: [-.1, .02, .06, .84, -1.2, 1], realizacje: [.02, -.04, -.05, .8, -.6, -1.4], sklep: [.03, .0, .1, .78, .8, .8],
    produkt: [.1, .02, -.02, .8, 1.6, -.4], kontakt: [-.12, .04, .1, .9, 2.2, .8], test: [-.1, .0, .02, .9, 1.4, 1.4],
  };
  function light(v, first) {
    const [gx, gy, gr, gz] = LIGHT[v] || LIGHT.kontakt;
    Stage.sun({ gx, gy, gr, gz, ...(v === 'start' ? {} : { sun: 1 }) }, first ? 0 : 1300);
    if (v !== 'o-mnie') Object.assign(Light.env, { krx: 0, kry: 0 });
  }
  // o mnie: portret przy krawędzi ekranu, a po lewej to, co Agnieszka robi po godzinach
  let portrait = null;
  const loadMe = () => portrait || (portrait = Stage.load('media/portret.webp').then(im => { if (im) Stage.sheet('portret', im); }));
  // odbitka z jej zdjęciem, a obok sześć rzeczy: każda to jeden kawałek historii
  function me() {
    loadMe();
    const r = rect('moje'), P = TH.portret, h = Math.min(r.h, r.w / P.ratio), w = h * P.ratio, x = r.x + r.w - w / 2, y = r.y + r.h / 2, map = new Map([['portret', { x, y, h, z: 0 }]]);
    // na twarz pada równe światło, bez cienia ramy okna
    Object.assign(Light.env, { kx: x, ky: y - h * .3, krx: w * .62, kry: h * .3 });
    const li = $$('#story li'), side = phone.matches, max = Math.min(...li.map(l => { const q = rect(`m-${l.dataset.o}`); return Math.min(q.h, q.w); }));
    li.forEach((l, i) => { const t = TH[l.dataset.o], q = rect(`m-${t.id}`), k = Math.min(max * t.k * (side ? .98 : .84), q.h, q.w / t.ratio); map.set(t.id, { x: side ? q.x + q.w / 2 : q.x + k * t.ratio / 2, y: side ? q.y + q.h / 2 : q.y + q.h - k / 2, h: k, z: i + 1 }); });
    Stage.go(map, { dur: 1050, at: id => (id === 'portret' ? 0 : 160 + li.findIndex(l => l.dataset.o === id) * 80) });
  }
  const tale = e => { const l = e.target.closest && e.target.closest('#story li'); Stage.lift(l ? l.dataset.o : null); };
  $('#story').addEventListener('pointerover', tale); $('#story').addEventListener('pointerdown', tale); $('#story').addEventListener('pointerleave', () => Stage.lift(null));
  // obrazy, których na starcie nie widać, wczytują się, gdy ktoś wejdzie do działu albo gdy strona już stoi
  const wake = sel => $$(sel).forEach(i => { if (i.dataset.src) { i.src = phone.matches && i.dataset.small || i.dataset.src; i.removeAttribute('data-src'); } });
  const label = () => { $('#toggle').textContent = tidy ? 'Rozrzuć' : 'Zrób miejsce'; };
  $('#toggle').addEventListener('click', () => { clearTimeout(autoT); tidy = !tidy; home(); });
  const inset = (r, x, y = x) => ({ x: r.x + r.w * x, y: r.y + r.h * y, w: r.w * (1 - 2 * x), h: r.h * (1 - 2 * y) });
  const fitIn = (r, ratio) => { const w = Math.min(r.w, r.h * ratio), h = w / ratio; return { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h }; };

  // ---------- oferta ----------
  let way = WAYS[0].id;
  $('#ways').innerHTML = WAYS.map(w => `<button type="button" role="tab" id="w-${w.id}" aria-controls="way" data-way="${w.id}">${w.name}</button>`).join('');
  $('#ways').addEventListener('click', e => { const b = e.target.closest('[data-way]'); if (b) { history.replaceState(null, '', `#oferta/${b.dataset.way}`); offer(b.dataset.way); } });
  $('#ways').addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const i = WAYS.findIndex(w => w.id === way), n = WAYS[(i + d + WAYS.length) % WAYS.length].id;
    history.replaceState(null, '', `#oferta/${n}`); offer(n); $(`#w-${n}`).focus();
  });
  function offer(id) {
    if (WAYS.some(w => w.id === id)) way = id;
    const w = WAYS.find(x => x.id === way);
    paint(WAY[way]);
    $$('#ways button').forEach(b => { const on = b.dataset.way === way; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    $('#way').setAttribute('aria-labelledby', `w-${way}`);
    const cta = { dom: ['#kontakt', 'Umów rozmowę'], online: ['#kontakt/Body doubling', 'Umów sesję online'], firmy: ['#kontakt/Biuro', 'Poproś o wycenę'], prezent: ['#sklep/bon', 'Kup bon'] }[way];
    $('#way').innerHTML = `<p>${w.lead}</p><ul class="price">${w.rows.map(r => `<li><span>${r[0]}</span><span>${r[1]}</span><b>${r[2]}</b></li>`).join('')}</ul><div class="acts"><a class="pill" href="${cta[0]}">${cta[1]}</a></div>`;
    Stage.go(Stage.knoll(w.things, rect('oferta'), { gap: phone.matches ? 14 : 30 }));
  }

  // ---------- realizacje ----------
  // odbitki leżą na blacie jak wszystko inne; odnośnik jest przezroczysty i leży dokładnie nad nimi
  $('#reels').innerHTML = REELS.map(([k, t, u, alt], i) => `<li style="--i:${i}"><a href="${u}" target="_blank" rel="noopener" data-f="f${i}"><span class="slot" data-slot="f${i}" role="img" aria-label="${esc(alt)}"></span><span class="cap">${t}</span></a></li>`).join('');
  let prints = null;
  const loadPrints = () => prints || (prints = Promise.all(REELS.map(([k], i) => Stage.load(`media/ig-rolka-${k}.webp`).then(im => { if (im) { TH[`f${i}`].ratio = im.width / im.height; Stage.sheet(`f${i}`, im); } }))));
  function work() {
    const map = new Map();
    REELS.forEach((_, i) => { const r = rect(`f${i}`), t = TH[`f${i}`]; if (r.w < 2) return; const h = Math.min(r.h, r.w / t.ratio); map.set(t.id, { x: r.x + r.w / 2, y: r.y + r.h / 2, h, z: i }); $$('#reels li')[i].style.setProperty('--pw', `${h * t.ratio}px`); });
    Stage.go(map, { dur: 1050, at: id => 60 + (+id[1] || 0) * 70 });
  }
  const printOf = e => { const l = e.target.closest && e.target.closest('#reels a'); return l ? l.dataset.f : null; };
  $('#reels').addEventListener('pointerover', e => { if (e.pointerType === 'mouse') Stage.lift(printOf(e), -1.2); });
  $('#reels').addEventListener('pointerleave', () => Stage.lift(null));
  $('#reels').addEventListener('focusin', e => Stage.lift(printOf(e), -1.2)); $('#reels').addEventListener('focusout', () => Stage.lift(null));
  $('#quotes').innerHTML = QUOTES.map(([q, a]) => `<li>„${q}”<small>${a}</small></li>`).join('');

  // ---------- sklep ----------
  const SEG = [['', 'Wszystko'], ['ebook', 'E-booki'], ['checklista', 'Checklisty'], ['poradnik', 'Poradniki'], ['inne', 'Spotkania i bony']];
  let seg = '';
  $('#seg').innerHTML = SEG.map(([k, t]) => `<button type="button" data-k="${k}">${k === 'inne' ? '<span class="long">Spotkania i bony</span><span class="short">Spotkania</span>' : t}</button>`).join('');
  $('#seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { seg = b.dataset.k; shop(); } });
  function shop() {
    // na telefonie dziesięć produktów naraz byłoby za drobne, więc zaczynamy od e-booków
    const narrow = phone.matches && innerWidth <= 600;
    if (narrow && !seg) seg = 'ebook';
    paint(SHOP[seg]);
    $('[data-k=""]').hidden = narrow;
    const list = PRODUCTS.filter(p => !seg || p.type === seg || (seg === 'inne' && (isMeet(p) || isBon(p))));
    $$('#seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === seg));
    mark($('#seg'), $('#seg [aria-pressed=true]'));
    const el = $('#shelf');
    el.style.setProperty('--c', list.length > 5 ? 5 : list.length); el.style.setProperty('--cm', list.length > 5 ? 2 : 1);
    el.innerHTML = list.map((p, i) => `<li style="--i:${i}"><a href="#sklep/${p.slug}"><span class="slot" data-slot="p-${p.slug}"></span><span class="t"><span>${esc(p.title)}<small>${TYPES[p.type]}</small></span><b>${isBon(p) ? 'od ' : ''}${zl(p.price)}</b></span></a></li>`).join('');
    const map = new Map(), max = Math.min(...list.map(p => { const r = rect(`p-${p.slug}`); return Math.min(r.h, r.w); })) ;
    list.forEach((p, i) => { const r = rect(`p-${p.slug}`), t = TH[OBJ[p.slug]]; const h = Math.min(max * t.k * .98, r.h, r.w / t.ratio); map.set(t.id, { x: r.x + r.w / 2, y: r.y + r.h / 2, h, z: i }); });
    Stage.go(map);
  }
  const liftOf = e => { const l = e.target.closest && e.target.closest('#shelf a'); return l ? OBJ[l.hash.split('/')[1]] : null; };
  $('#shelf').addEventListener('pointerover', e => { if (e.pointerType === 'mouse') Stage.lift(liftOf(e)); });
  $('#shelf').addEventListener('pointerleave', () => Stage.lift(null));
  $('#shelf').addEventListener('focusin', e => Stage.lift(liftOf(e)));
  $('#shelf').addEventListener('focusout', () => Stage.lift(null));
  function product(slug) {
    const p = bySlug[slug], box = $('#prod');
    const dates = openDates(p);
    const opts = isMeet(p)
      ? `<fieldset><legend>Termin, ${p.time}</legend><div class="opts">${dates.map((d, i) => `<label class="opt"><input type="radio" name="opt" value="${d.d}"${i ? '' : ' checked'}><span>${fmtShort(d.d)} <small>wolne: ${d.left}</small></span></label>`).join('')}</div></fieldset>`
      : isBon(p) ? `<fieldset><legend>Kwota</legend><div class="opts">${p.amounts.map(([a, t], i) => `<label class="opt"><input type="radio" name="opt" value="${a}"${i ? '' : ' checked'}><span>${zl(a)} <small>${t}</small></span></label>`).join('')}</div></fieldset>` : '';
    box.innerHTML = `<p class="kind"><a class="lnk" href="#sklep">Sklep</a> / ${TYPES[p.type]}</p><h2 class="h">${esc(p.title)}</h2><p>${esc(p.desc)}</p>
      <ul class="inside">${p.inside.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <form id="buy">${opts}<div class="acts"><button class="pill" type="submit"><span>Do koszyka za <span id="cost">${zl(p.price)}</span></span></button><span class="mut">${esc(p.file || p.place)}</span></div></form>`;
    const f = $('#buy');
    if (isBon(p)) f.addEventListener('change', () => { $('#cost').textContent = zl(f.elements.opt.value); });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const v = f.elements.opt && f.elements.opt.value, date = isMeet(p) ? v : null, amt = isBon(p) ? +v : null;
      const same = S.cart.find(l => l.slug === slug && l.date === date && l.amt === amt);
      const digital = !isMeet(p) && !isBon(p);
      if (same && digital) return toast('Ten plik jest już w koszyku.', '#koszyk', 'Zobacz koszyk');
      if (same) same.qty = Math.min(9, same.qty + 1); else S.cart.push({ slug, qty: 1, date, amt });
      const n = $('#count').textContent, hid = $('#count').hidden;
      save(); $('#count').textContent = n; $('#count').hidden = hid;
      Stage.fly(OBJ[slug], $('.tools a[href="#koszyk"]'), () => { count(); if (!Stage.still) $('#count').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.55)' }, { transform: 'scale(.92)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' }); });
      toast('Dodane do koszyka.', '#koszyk', 'Zobacz koszyk');
    });
    // okładka z tytułem, a na jej rogu rzecz, o której jest ten produkt
    paint(COVER[p.color]); Stage.sheet('okladka', cover(p));
    const r = rect('produkt'), t = TH[OBJ[slug]], h = Math.min(r.h, r.w * .8 / .75, 760), w = h * .75, th = Math.min(h * .4 * t.k, w * .62 / t.ratio), tw = th * t.ratio;
    const x = r.x + r.w / 2 - tw * .2;
    Stage.go(new Map([['okladka', { x, y: r.y + r.h / 2, h, z: 0 }], [t.id, { x: x + w * .5 - tw * .22, y: r.y + r.h / 2 + h * .5 - th * .62, h: th, z: 1 }]]), { dur: 1000, pile: true, own: [t.id], at: id => (id === 'okladka' ? 180 : id === t.id ? 400 : 0) });
  }
  // okładka: najjaśniejszy ton farby tego produktu, tytuł jej tuszem
  function cover(p) {
    const c = document.createElement('canvas'), W = c.width = 900, H = c.height = 1200, g = c.getContext('2d'), { light: bg, main: fg } = PAINTS[COVER[p.color]], M = 72;
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // grzbiet: delikatne zagięcie przy lewej krawędzi
    const s = g.createLinearGradient(0, 0, 54, 0); s.addColorStop(0, 'rgba(255,255,255,.16)'); s.addColorStop(.55, 'rgba(20,24,52,.02)'); s.addColorStop(.72, 'rgba(20,24,52,.16)'); s.addColorStop(1, 'rgba(20,24,52,0)'); g.fillStyle = s; g.fillRect(0, 0, 54, H);
    g.fillStyle = fg; g.textBaseline = 'alphabetic';
    if ('letterSpacing' in g) g.letterSpacing = '-3px';
    let fs = 128, lines;
    const wrap = () => { g.font = `800 ${fs}px Text`; g.wordSpacing = `${fs * .09}px`; const out = ['']; p.title.replace(/ (\S{1,2}) /g, ' $1\u00a0').split(' ').forEach(w => { const n = (out[out.length - 1] + ' ' + w).trim(); if (g.measureText(n).width > W - 2 * M && out[out.length - 1]) out.push(w); else out[out.length - 1] = n; }); return out; };
    do { lines = wrap(); fs -= 4; } while ((lines.length > 4 || lines.some(l => g.measureText(l).width > W - 2 * M)) && fs > 60); fs += 4;
    lines.forEach((l, i) => g.fillText(l, M, M + fs * .86 + i * fs * 1.06));
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.wordSpacing = '0px'; g.font = '400 40px Text'; const y = M + fs * .86 + (lines.length - 1) * fs * 1.06 + 84; g.globalAlpha = .86; g.fillText(p.sub, M, y);
    g.globalAlpha = 1; g.font = '600 32px Text'; g.fillText('Zrób Miejsce', M, H - M);
    return c;
  }

  // ---------- kontakt: szuflada ----------
  let picked = new Set();
  function contact(where) {
    if (where && SPACES.some(s => s[0] === where)) picked.add(where);
    const kind = S.quiz && KINDS[S.quiz];
    $('#formbox').innerHTML = `<form id="form" data-step="1" novalidate>
      <h2 class="h">Umów rozmowę</h2>
      <p class="s1">15 minut przez telefon, bez zobowiązań. Odpisuję w ciągu dwóch dni roboczych.</p>
      <fieldset id="spaces" class="s1"><legend>Gdzie robimy miejsce?</legend><div class="opts">${SPACES.map(([v, t]) => `<label class="opt"><input type="checkbox" name="space" value="${v}"${picked.has(v) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
      <div class="acts only"><button class="pill" type="button" id="next">Dalej</button><a class="lnk" href="tel:+48600000000">600 000 000</a></div>
      <div class="two s2"><label class="f">Imię<input name="name" autocomplete="given-name"></label><label class="f">Telefon lub e-mail<input name="reach" autocomplete="email"></label></div>
      <label class="f s2"><span>Co się dzieje? <span class="mut" style="font-weight:400">(jeśli chcesz)</span></span><textarea name="msg" rows="2"></textarea></label>
      ${kind ? `<label class="ok s2"><input type="checkbox" name="quiz" checked><span>Dołącz wynik testu: „${kind.name}”</span></label>` : ''}
      <label class="ok s2"><input type="checkbox" name="ok"><span>Zgadzam się na kontakt w sprawie tego zgłoszenia.</span></label>
      <p class="err" id="err" role="alert" hidden></p>
      <div class="acts s2"><button class="pill" type="submit">Wyślij zgłoszenie</button><p class="contact"><a class="lnk" href="tel:+48600000000">600 000 000</a><a class="lnk" href="mailto:hej@przyklad.pl">hej@przyklad.pl</a></p></div></form>`;
    const f = $('#form');
    // na telefonie najpierw miejsca i szuflada, potem dane
    $('#next').addEventListener('click', () => {
      $('#err').hidden = !!picked.size; $('#err').textContent = 'Wybierz przynajmniej jedno miejsce.';
      if (picked.size) { f.dataset.step = 2; fill(); f.elements.name.focus(); }
    });
    f.addEventListener('change', e => { if (e.target.name === 'space') { picked[e.target.checked ? 'add' : 'delete'](e.target.value); fill(); } });
    f.addEventListener('input', e => { e.target.classList.remove('bad'); $('#err').hidden = true; });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const bad = [], msg = [];
      if (!picked.size) { bad.push($('#spaces input')); msg.push('Wybierz przynajmniej jedno miejsce.'); }
      let empty = false;
      ['name', 'reach'].forEach(n => { const el = f.elements[n], ok = el.value.trim().length > 1; el.classList.toggle('bad', !ok); if (!ok) { bad.push(el); empty = true; } });
      if (empty) msg.push('Uzupełnij imię i kontakt.');
      if (!f.elements.ok.checked) { bad.push(f.elements.ok); msg.push('Zaznacz zgodę, żebym mogła odpisać.'); }
      $('#err').hidden = !bad.length; $('#err').textContent = msg.join(' ');
      if (bad.length) return bad[0].focus();
      const name = f.elements.name.value.trim().split(/\s+/)[0];
      $('#formbox').innerHTML = `<div class="stack" tabindex="-1" id="sent"><h2 class="h">Dziękuję, ${esc(name)}!</h2><p>Mam Twoje zgłoszenie (${[...picked].map(v => v.toLowerCase()).join(', ')}). Odezwę się w ciągu dwóch dni roboczych i ustalimy termin rozmowy.</p><div class="acts"><a class="pill" href="#sklep">Zajrzyj do sklepu</a><button class="lnk" type="button" id="again">Wyślij kolejne zgłoszenie</button></div></div>`;
      $('#sent').focus();
      $('#again').addEventListener('click', () => { picked = new Set(); contact(); });
    });
    fill();
  }
  function fill(opt) {
    const [sw, sh] = SIZES.szuflada, D = fitIn(rect('szuflada'), sw / sh);
    drawer.style.width = `${D.w}px`; drawer.style.height = `${D.h}px`; drawer.style.transform = `translate(${D.x}px,${D.y}px)`;
    const inner = { x: D.x + D.w * DRAWER.l, y: D.y + D.h * DRAWER.t, w: D.w * (1 - DRAWER.l - DRAWER.r), h: D.h * (1 - DRAWER.t - DRAWER.b) };
    // w szufladzie zostaje najwyżej dwanaście rzeczy, po równo z każdego wybranego miejsca
    const sets = SPACES.filter(s => picked.has(s[0])).map(s => s[2]), per = sets.length > 6 ? 1 : sets.length > 4 ? 2 : sets.length > 3 ? 3 : 4;
    const ids = sets.flatMap(s => s.slice(0, per));
    Stage.go(ids.length ? Stage.knoll(ids, inset(inner, .04, .06), { gap: phone.matches ? 12 : 26, max: inner.h * .6, justify: false }) : new Map(), { dur: 780, spread: 240, enter: 'drop', ...opt });
  }

  // ---------- test ----------
  // każda odpowiedź układa kolejne pięć rzeczy
  let step = 0, votes = [];
  const QT = ALL.filter(i => i !== 'laptop').slice(0, 24);
  function quizStage() {
    const r = rect('test'), k = Math.round(QT.length * step / QUESTIONS.length), gap = phone.matches ? 10 : 22;
    const neat = Stage.knoll(QT, r, { gap }), out = new Map(QT.slice(0, k).map((id, i) => [id, { ...neat.get(id), z: QT.length + k - i }]));
    if (k < QT.length) {
      // bałagan zajmuje tylko to, co jeszcze nieułożone
      const done = k ? Math.max(...[...out.values()].map(g => g.y + g.h / 2)) + gap : r.y, size = Math.sqrt(r.w * r.h / QT.length) * 1.12;
      const top = Math.min(done + size * .35, r.y + r.h - size * .7);
      Stage.mess(QT.slice(k).reverse(), { x: r.x + size * .3, y: top, w: r.w - size * .6, h: Math.max(size * .3, r.y + r.h - size * .35 - top) }, size, 21).forEach((g, id) => out.set(id, g));
    }
    // nieułożone rzeczy mają jeszcze własne kolory; ułożone są już pomalowane
    Stage.go(out, { dur: 820, pile: true, own: QT.slice(k), at: id => { const i = QT.indexOf(id); return i < k ? i * 45 : 140 + out.get(id).z * 18; } });
    if (k === QT.length) Stage.wave(1500);
  }
  function quiz() {
    const box = $('#quiz');
    if (step < QUESTIONS.length) {
      const [q, a] = QUESTIONS[step]; paint(VIEW.test);
      box.innerHTML = `<div class="stack"><p class="mut">Jaki masz bałagan? Pytanie ${step + 1} z ${QUESTIONS.length}</p><h2 class="h">${esc(q)}</h2><div class="answers">${a.map(([k, t]) => `<button type="button" data-a="${k}">${esc(t)}</button>`).join('')}</div>${step ? '<div><button class="lnk" type="button" data-back>Wróć do poprzedniego</button></div>' : ''}</div>`;
    } else {
      const n = {}; votes.forEach(v => { n[v] = (n[v] || 0) + 1; });
      const k = Object.keys(KINDS).sort((a, b) => (n[b] || 0) - (n[a] || 0))[0], r = KINDS[k], p = bySlug[r.product];
      S.quiz = k; save(); paint(KIND[k], { from: Paint.center() });
      box.innerHTML = `<div class="stack"><p class="mut">Twój bałagan</p><h2 class="h">${r.name}</h2><p>${r.desc}</p><ul class="inside">${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        <ul class="rows"><li><span>${r.svc.name}<small>${r.svc.price}</small></span><a class="lnk" href="${r.svc.href}">Zobacz w ofercie</a></li><li><span>${esc(p.title)}<small>${TYPES[p.type]}, ${zl(p.price)}</small></span><a class="lnk" href="#sklep/${p.slug}">Zobacz w sklepie</a></li></ul>
        <div class="acts"><a class="pill" href="#kontakt">Umów rozmowę z tym wynikiem</a><button class="lnk" type="button" data-again>Jeszcze raz</button></div></div>`;
    }
    quizStage();
  }
  $('#quiz').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a) { votes[step++] = b.dataset.a; } else if ('back' in b.dataset) step--; else { step = 0; votes = []; }
    quiz(); const n = $('#quiz .h'); n.tabIndex = -1; n.focus({ preventScroll: true });
  });

  // ---------- koszyk, płatność, zamówienie ----------
  const lineNote = l => (l.date ? fmtDay(l.date) : l.amt ? 'bon na maila' : TYPES[bySlug[l.slug].type]);
  const cartThings = items => [...new Set(items.map(l => OBJ[l.slug]))];
  const lay = (slot, ids) => { const r = rect(slot); Stage.go(Stage.knoll(ids, r, { gap: phone.matches ? 16 : 34, justify: false, max: Math.min(r.h, r.w) * (ids.length > 2 ? .42 : .62) })); };
  function cart() {
    const box = $('#cart');
    if (!S.cart.length) {
      box.innerHTML = '<div class="stack"><h2 class="h">Koszyk jest pusty</h2><p>Masz w nim jeszcze dużo miejsca.</p><div class="acts"><a class="pill" href="#sklep">Przejdź do sklepu</a></div></div>';
      return lay('koszyk', ['koszyk']);
    }
    box.innerHTML = `<div class="stack"><h2 class="h">Koszyk</h2><ul class="rows">${S.cart.map((l, i) => {
      const p = bySlug[l.slug], many = isMeet(p) || isBon(p);
      return `<li><span>${esc(p.title)}<small>${lineNote(l)}</small></span><span class="end">${many ? `<span class="qty"><button type="button" data-q="-1" data-i="${i}" aria-label="Mniej">−</button><span>${l.qty}</span><button type="button" data-q="1" data-i="${i}" aria-label="Więcej">+</button></span>` : `<button class="lnk" type="button" data-del="${i}">Usuń</button>`}<b>${zl(unit(l) * l.qty)}</b></span></li>`;
    }).join('')}</ul><p class="sum"><span>Razem</span><strong>${zl(total())}</strong></p><div class="acts"><a class="pill" href="#kasa">Przejdź do płatności</a><a class="lnk" href="#sklep">Wróć do sklepu</a></div></div>`;
    lay('koszyk', cartThings(S.cart));
  }
  $('#cart').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.del) S.cart.splice(+b.dataset.del, 1);
    else { const l = S.cart[+b.dataset.i]; l.qty = Math.min(9, l.qty + +b.dataset.q); if (l.qty < 1) S.cart.splice(+b.dataset.i, 1); }
    save(); cart();
  });
  let co = 1, buyer = {};
  function checkout() {
    const box = $('#kasa');
    if (!S.cart.length) return cartEmptyTo();
    const digital = S.cart.some(l => !isMeet(bySlug[l.slug]));
    if (S.user) buyer = { ...S.user };
    if (S.user && co === 1) co = 2;
    box.innerHTML = co === 1
      ? `<form id="co" novalidate><p class="mut">Krok 1 z 2</p><h2 class="h">Twoje dane</h2><p>Masz konto? <a class="lnk" href="#konto/kasa">Zaloguj się</a>. Możesz też kupić bez konta.</p>
          <div class="two"><label class="f">Imię<input name="name" autocomplete="given-name" value="${esc(buyer.name || '')}"></label><label class="f">E-mail<input name="email" type="email" autocomplete="email" value="${esc(buyer.email || '')}"></label></div>
          <label class="ok"><input type="checkbox" name="create"${buyer.create ? ' checked' : ''}><span>Załóż mi konto na ten adres. Hasło ustawię z linku w mailu.</span></label>
          <p class="err" role="alert" hidden></p><div class="acts"><button class="pill" type="submit">Dalej</button><a class="lnk" href="#koszyk">Wróć do koszyka</a></div></form>`
      : `<form id="co" novalidate><p class="mut">${S.user ? `Kupujesz jako ${esc(S.user.name)}` : 'Krok 2 z 2'}</p><h2 class="h">Płatność</h2>
          <div class="opts">${Object.entries(PAY).map(([v, t], i) => `<label class="opt"><input type="radio" name="pm" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div>
          <label class="f" id="blik" style="max-width:12em">Kod BLIK<input name="blik" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000"></label>
          <p id="gate" class="mut" hidden>Po kliknięciu „Zapłać” przejdziesz do bramki płatności i wrócisz tutaj.</p>
          <label class="ok"><input type="checkbox" name="terms"><span>Akceptuję regulamin sklepu.</span></label>
          ${digital ? '<label class="ok"><input type="checkbox" name="now"><span>Chcę dostać pliki od razu. Wiem, że wtedy nie mogę odstąpić od umowy.</span></label>' : ''}
          <p class="err" role="alert" hidden></p><div class="acts"><button class="pill" type="submit">Zapłać ${zl(total())}</button>${S.user ? '<a class="lnk" href="#koszyk">Wróć do koszyka</a>' : '<button class="lnk" type="button" id="co-back">Wróć do danych</button>'}</div></form>`;
    const f = $('#co'), err = $('.err', f);
    const show = list => { err.hidden = !list.length; err.textContent = list.map(x => x[1]).join(' '); list.forEach(([el]) => el.type !== 'checkbox' && el.classList.add('bad')); if (list.length) list[0][0].focus(); return list.length; };
    f.addEventListener('input', e => e.target.classList.remove('bad'));
    f.addEventListener('change', e => { if (e.target.name === 'pm') { $('#blik').hidden = e.target.value !== 'blik'; $('#gate').hidden = e.target.value === 'blik'; } });
    if ($('#co-back')) $('#co-back').addEventListener('click', () => { co = 1; checkout(); });
    f.addEventListener('submit', e => {
      e.preventDefault(); const bad = [], x = f.elements;
      if (co === 1) {
        if (x.name.value.trim().length < 2) bad.push([x.name, 'Wpisz imię.']);
        if (!emailOk(x.email.value.trim())) bad.push([x.email, 'Wpisz poprawny e-mail.']);
        if (show(bad)) return;
        buyer = { name: x.name.value.trim(), email: x.email.value.trim(), create: x.create.checked }; co = 2; return checkout();
      }
      const pm = x.pm.value;
      if (pm === 'blik' && !/^\d{3}\s?\d{3}$/.test(x.blik.value.trim())) bad.push([x.blik, 'Wpisz 6 cyfr kodu BLIK.']);
      if (!x.terms.checked) bad.push([x.terms, 'Zaakceptuj regulamin.']);
      if (x.now && !x.now.checked) bad.push([x.now, 'Potwierdź, że chcesz dostać pliki od razu.']);
      if (show(bad)) return;
      const btn = $('button[type=submit]', f); btn.disabled = true; btn.textContent = pm === 'blik' ? 'Potwierdź w aplikacji banku…' : 'Łączę z bramką płatności…';
      setTimeout(() => {
        const t = today(), id = `ZM-${t.slice(2, 4)}${t.slice(5, 7)}-${Math.floor(1000 + Math.random() * 9000)}`;
        if (buyer.create && !S.user) S.user = { name: buyer.name, email: buyer.email };
        S.orders.unshift({ id, date: t, name: buyer.name, email: buyer.email, pm, items: S.cart.map(l => ({ ...l, price: unit(l) })), total: total() });
        S.cart = []; co = 1; save(); location.hash = `zamowienie/${id}`;
      }, 1500);
    });
    lay('kasa', cartThings(S.cart));
  }
  function cartEmptyTo() { location.replace('#koszyk'); }
  const ticket = (l, o) => { const p = bySlug[l.slug], code = `${o.id}-${l.date.slice(5).replace('-', '')}`; return `<article class="ticket"><div><h3>Miejsce na rozmowę</h3><p>${fmtDay(l.date)}, ${p.time}</p><p class="mut">${l.qty > 1 ? `Bilety dla ${l.qty} osób` : 'Bilet dla 1 osoby'}. ${esc(p.place)}</p></div>${qr(code)}</article>`; };
  const fileRow = l => { const p = bySlug[l.slug]; return `<li><span>${esc(p.title)}${l.amt ? ` ${zl(l.amt)}` : ''}<small>${TYPES[p.type]}</small></span><button class="lnk" type="button" data-dl>${isBon(p) ? 'Pobierz bon' : 'Pobierz PDF'}</button></li>`; };
  document.addEventListener('click', e => { if (e.target.closest('[data-dl]')) toast('To makieta: tu pobierze się prawdziwy plik.'); });
  function order(id) {
    const o = S.orders.find(x => x.id === id), box = $('#zam');
    if (!o) { box.innerHTML = '<div class="stack"><h2 class="h">Nie ma takiego zamówienia</h2><p>W tej przeglądarce nie widzę tego zamówienia.</p><div class="acts"><a class="pill" href="#sklep">Przejdź do sklepu</a></div></div>'; return lay('zam', ['koszyk']); }
    const files = o.items.filter(l => !isMeet(bySlug[l.slug])), tix = o.items.filter(l => isMeet(bySlug[l.slug]));
    box.innerHTML = `<div class="stack"><h2 class="h">Dziękuję za zakup!</h2><p>Zamówienie <b>${o.id}</b> jest opłacone (${PAY[o.pm]}, ${zl(o.total)}). Potwierdzenie wysłałam na ${esc(o.email)}.</p>${files.length ? `<ul class="rows">${files.map(fileRow).join('')}</ul>` : ''}${tix.map(l => ticket(l, o)).join('')}<div class="acts"><a class="pill" href="#konto">${S.user ? 'Zobacz na koncie' : 'Załóż konto'}</a><a class="lnk" href="#sklep">Wróć do sklepu</a></div></div>`;
    lay('zam', cartThings(o.items));
  }

  // ---------- konto ----------
  let mode = 'in', tab = 'pliki';
  function demo() {
    const email = 'ola@przyklad.pl'; S.user = { name: 'Ola', email };
    if (!S.orders.some(o => o.email === email)) S.orders.push(
      { id: 'ZM-2612-5307', date: '2026-12-02', name: 'Ola', email, pm: 'p24', total: 60, items: [{ slug: 'miejsce-na-rozmowe', qty: 1, date: '2027-01-15', price: 60 }] },
      { id: 'ZM-2611-4821', date: '2026-11-12', name: 'Ola', email, pm: 'blik', total: 58, items: [{ slug: '15-minut', qty: 1, price: 19 }, { slug: 'jedna-szuflada', qty: 1, price: 39 }] });
    save();
  }
  function account(next) {
    const box = $('#konto'), done = () => { if (next === 'kasa') location.hash = 'kasa'; else account(); };
    if (!S.user) {
      const reg = mode === 'new';
      box.innerHTML = `<form id="auth" novalidate><h2 class="h">${reg ? 'Załóż konto' : 'Zaloguj się'}</h2><p>Na koncie masz historię zakupów, pliki do pobrania i bilety na spotkania.</p>
        ${reg ? '<label class="f">Imię<input name="name" autocomplete="given-name"></label>' : ''}
        <div class="two"><label class="f">E-mail<input name="email" type="email" autocomplete="email"></label><label class="f">Hasło<input name="pass" type="password" autocomplete="${reg ? 'new' : 'current'}-password"></label></div>
        <p class="err" role="alert" hidden></p><div class="acts"><button class="pill" type="submit">${reg ? 'Załóż konto' : 'Zaloguj się'}</button><button class="lnk" type="button" id="swap">${reg ? 'Mam już konto' : 'Załóż konto'}</button><button class="lnk" type="button" id="demo">Wejdź na konto demo</button></div></form>`;
      $('#swap').addEventListener('click', () => { mode = reg ? 'in' : 'new'; account(next); });
      $('#demo').addEventListener('click', () => { demo(); done(); });
      $('#auth').addEventListener('submit', e => {
        e.preventDefault(); const x = e.target.elements, email = x.email.value.trim(), err = $('.err', e.target);
        if (!emailOk(email) || x.pass.value.length < 6 || (reg && x.name.value.trim().length < 2)) { err.hidden = false; err.textContent = reg ? 'Wpisz imię, e-mail i hasło (co najmniej 6 znaków).' : 'Wpisz e-mail i hasło (co najmniej 6 znaków).'; return; }
        const known = S.orders.find(o => o.email === email);
        S.user = { name: reg ? x.name.value.trim() : known ? known.name : email.split('@')[0], email }; save(); done();
      });
      return lay('konto', ['klucze']);
    }
    const mine = S.orders.filter(o => o.email === S.user.email).sort((a, b) => b.date.localeCompare(a.date));
    const files = mine.flatMap(o => o.items.filter(l => !isMeet(bySlug[l.slug]))), tix = mine.flatMap(o => o.items.filter(l => isMeet(bySlug[l.slug])).map(l => [l, o]));
    const T = { pliki: `Pliki (${files.length})`, bilety: `Bilety (${tix.length})`, zakupy: `Zakupy (${mine.length})` };
    const none = '<p>Nic tu jeszcze nie ma. <a class="lnk" href="#sklep">Zajrzyj do sklepu</a></p>';
    const body = { pliki: files.length ? `<ul class="rows">${files.slice(0, 5).map(fileRow).join('')}</ul>` : none, bilety: tix.length ? tix.slice(0, 2).map(([l, o]) => ticket(l, o)).join('') : none,
      zakupy: mine.length ? `<ul class="rows">${mine.slice(0, 5).map(o => `<li><span><a class="lnk" href="#zamowienie/${o.id}">${o.id}</a><small>${fmtDate(o.date)}, ${PAY[o.pm]}</small></span><b>${zl(o.total)}</b></li>`).join('')}</ul>` : none }[tab];
    box.innerHTML = `<div class="stack"><h2 class="h">Cześć, ${esc(S.user.name.split(' ')[0])}!</h2><div class="tabs" role="tablist" aria-label="Konto">${Object.entries(T).map(([k, t]) => `<button type="button" role="tab" aria-selected="${k === tab}" data-t="${k}">${t}</button>`).join('')}</div>${body}<div class="acts"><button class="lnk" type="button" id="out">Wyloguj się</button></div></div>`;
    $$('[data-t]', box).forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; account(); $(`[data-t="${tab}"]`).focus(); }));
    $('#out').addEventListener('click', () => { S.user = null; save(); account(); });
    const src = tab === 'bilety' ? tix.map(x => x[0]) : tab === 'pliki' ? files : mine.flatMap(o => o.items);
    lay('konto', src.length ? cartThings(src) : ['koszyk']);
  }

  // ---------- nawigacja ----------
  // ciemna pigułka przesuwa się pod wybraną pozycję
  function mark(box, el) {
    let m = $('.mark', box);
    if (!m) { m = document.createElement('i'); m.className = 'mark'; m.setAttribute('aria-hidden', 'true'); box.prepend(m); }
    if (!el || !el.offsetWidth) { m.classList.remove('is-on'); return; }
    const fresh = !m.classList.contains('is-on');
    if (fresh) m.style.transition = 'none';
    m.style.width = `${el.offsetWidth}px`; m.style.height = `${el.offsetHeight}px`; m.style.transform = `translate(${el.offsetLeft}px,${el.offsetTop}px)`;
    if (fresh) { m.offsetWidth; m.style.transition = ''; }
    m.classList.add('is-on');
  }
  const marks = () => { $$('.nav,.dock').forEach(n => mark(n, $('[aria-current]', n))); if (cur === 'sklep') mark($('#seg'), $('#seg [aria-pressed=true]')); };
  const NAMES = { start: 'Start', 'o-mnie': 'O mnie', oferta: 'Oferta', realizacje: 'Realizacje', sklep: 'Sklep', produkt: 'Sklep', kontakt: 'Kontakt', test: 'Jaki masz bałagan?', koszyk: 'Koszyk', kasa: 'Płatność', zamowienie: 'Zamówienie', konto: 'Konto' };
  let cur = null;
  function show(first) {
    let [v, arg] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (v === 'sklep' && bySlug[arg]) v = 'produkt';
    if (!NAMES[v] || (v === 'produkt' && !bySlug[arg])) v = 'start';
    const same = cur === v; cur = v;
    $$('.view').forEach(s => { const on = s.dataset.view === v; s.classList.toggle('is-on', on); s.inert = !on; });
    $$('.nav a,.dock a').forEach(a => { if (a.hash === `#${v === 'produkt' ? 'sklep' : v}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('.nav,.dock').forEach(n => mark(n, $('[aria-current]', n)));
    document.title = v === 'start' ? 'Zrób Miejsce · Agnieszka Stojanowska, organizatorka przestrzeni, Wrocław' : `${v === 'produkt' ? bySlug[arg].title : NAMES[v]} · Zrób Miejsce`;
    mega.classList.toggle('is-on', v === 'start'); drawer.classList.toggle('is-on', v === 'kontakt');
    clearTimeout(autoT); light(v, first === true);
    if (VIEW[v]) paint(VIEW[v], first === true ? { from: Paint.center() } : {});
    if (v === 'kontakt') wake('#drawer');
    Stage.play(v === 'start', v === 'start' ? () => { tidy = false; label(); } : null);
    if (v === 'start') {
      if (first === true && !Stage.still) {
        // wejście: rzeczy spadają na hasło, po chwili same robią mu miejsce
        tidy = false;
        home({ enter: 'drop' });
        autoT = setTimeout(() => { tidy = true; home(); }, 2150);
      } else { tidy = true; home(); }
    } else if (v === 'o-mnie') me();
    else if (v === 'realizacje') loadPrints().then(() => { if (cur === 'realizacje') work(); });
    else ({ oferta: offer, sklep: shop, produkt: product, kontakt: contact, test: quiz, koszyk: cart, kasa: checkout, zamowienie: order, konto: account })[v](arg);
    if (!first && !same) { const h = $('.view.is-on h1,.view.is-on h2'); if (h) { h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); } }
  }
  addEventListener('hashchange', () => { $('#toast').classList.remove('is-on'); show(); });
  // Escape wraca na start
  addEventListener('keydown', e => { if (e.key === 'Escape' && cur !== 'start') location.hash = 'start'; });
  let rs, lastW = innerWidth;
  addEventListener('resize', () => {
    clearTimeout(rs);
    // klawiatura na telefonie zmienia tylko wysokość: wtedy nic nie przerysowujemy, żeby nie zgubić wpisanego tekstu
    if (innerWidth === lastW && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    rs = setTimeout(() => { lastW = innerWidth; Stage.size(); fitMega(); marks(); if (cur === 'start') home({ dur: 400, at: () => 0, lift: 0, arc: 0 }); else if (cur === 'kontakt') fill({ dur: 400, spread: 0 }); else if (cur === 'test') quizStage(); else show(true); }, 160);
  });
  count();
  // tekst pokazuje się, gdy tylko jest krój; rzeczy wchodzą, kiedy zdjęcia są już wczytane
  const limit = ms => new Promise(r => setTimeout(r, ms));
  const [v0] = decodeURIComponent(location.hash.slice(1)).split('/');
  Promise.race([document.fonts.load('800 100px Text', 'Zrób miejsce ąę'), limit(900)]).then(() => {
    fitMega();
    if (!v0 || v0 === 'start') { $('[data-view="start"]').classList.add('is-on'); mega.classList.add('is-on'); }
    return Promise.race([Promise.all([document.fonts.ready, Stage.ready]), limit(6000)]);
  }).then(() => {
    fitMega(); show(true);
    // reszta działów dociąga się po powitaniu, chyba że ktoś oszczędza dane
    if (!(navigator.connection || {}).saveData) setTimeout(() => Stage.idle(() => { wake('#drawer'); loadMe(); loadPrints(); }), 4800);
  });
})();
