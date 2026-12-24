/* Zrób Miejsce v16: działy, sklep, konto i formularz. Makieta: dane zostają w przeglądarce. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const phone = matchMedia('(max-width: 600px), (max-width: 860px) and (orientation: portrait)');

  // ---------- pamięć ----------
  const KEY = 'zrob-miejsce-v16';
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
  // każdy produkt ma swoją rzecz
  const OBJ = { 'jedna-szuflada': 'klucze', kuchnia: 'lyzki', szafa: 'sweter', '15-minut': 'kubek', przeprowadzka: 'buty', swieta: 'prezent', 'body-doubling': 'sluchawki', adhd: 'notes', 'miejsce-na-rozmowe': 'roslina', bon: 'koperta' };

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

  // ---------- rzeczy ----------
  const K = { sweter: 1.05, koszula: 1, skarpetki: .86, recznik: .9, jeansy: 1, kubek: .72, lyzki: 1.1, makaron: 1.05, kolba: 1.05, laptop: 1.2, sluchawki: .95, notes: .95, okulary: .4, prezent: .92, koperta: .66, aparat: .78, roslina: 1, wloczka: .74, klucze: .74, mis: 1.05, buty: 1, nozyczki: .95, koszyk: 1 };
  // trzy rozmiary zdjęcia; „sizes” to przybliżona szerokość rzeczy na ekranie
  const pic = (id, sizes = '(max-width:600px) 24vw, 11vw') => {
    const [w, h] = SIZES[id], at = m => Math.round(w * Math.min(1, m / Math.max(w, h)));
    return `<img class="pic" style="--k:${K[id]}" src="media/rzeczy/m/${id}.webp" srcset="media/rzeczy/s/${id}.webp ${at(300)}w,media/rzeczy/m/${id}.webp ${at(460)}w,media/rzeczy/${id}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="" decoding="async">`;
  };
  const things = ids => `<div class="things" aria-hidden="true">${ids.map(id => pic(id)).join('')}</div>`;

  // ---------- sznurek ----------
  const view = v => $(`[data-view="${v}"]`);
  let cur = null;
  // miejsca liczone względem strony, nie ekranu: przy otwartej klawiaturze Safari przewija całą stronę
  const box = el => { const q = el.getBoundingClientRect(), o = document.body.getBoundingClientRect(); return { x: q.left - o.left, y: q.top - o.top, w: q.width, h: q.height, r: q.right - o.left, b: q.bottom - o.top }; };
  const { przez, petla, zwoj, slowo, szer } = Sznurek;
  // sznurek wychodzi za ekran z prawej i wraca z lewej, niżej
  const obok = (y1, y2) => { const W = innerWidth; H = innerHeight; return przez([[W + 60, y1], [W + 460, y1], [W + 460, H + 520], [-460, H + 520], [-460, y2], [-60, y2]], 400); };
  const KSZTALT = {
    start(W, H, T, mess) {
      const R = box($('[data-slot=pismo]')), m = R.x, tall = phone.matches, wz = szer('Zrób'), wm = szer('miejsce'), out = [];
      if (mess) return { T: T * 1.1, czesci: [[zwoj([-60, H * .5], [W + 60, H * .58], tall ? { x: W * .04, y: H * .24, w: W * .92, h: H * .42 } : { x: W * .2, y: H * .15, w: W * .6, h: H * .68 }, 6), 1, 1]] };
      if (tall) {
        const k = Math.min(R.w / (wm - 20), R.h * .7 / 560), y1 = R.b - 372 * k, y2 = R.b - 122 * k, z = slowo('Zrób', m, y1, k), w = slowo('miejsce', m - 14 * k, y2, k), P = box($('[data-slot=polka]')), yp = P.b + 11 * k;
        const top = { x: R.x + R.w * .1, y: R.y, w: R.w * .8, h: Math.max(40, y1 - 218 * k - R.y) }, ys = top.y + top.h, yz = y1 - 150 * k;
        return { T: 25 * k, kropki: [...z.kropki, ...w.kropki], czesci: [[zwoj([-60, ys], [W + 60, ys], top, 4), 240, 1], [obok(ys, yz), 50], [`M-60 ${yz} ${z.d.replace(/^M[^M]+M/, 'L')}`, 210], [przez([[z.x, y1], [W + 60, y1]]), 20], [obok(y1, y2), 50], [`M-60 ${y2} ${w.d.replace('M', 'L')}`, 290], [przez([[w.x, y2], [W + 60, y2]]), 14], [obok(y2, yp), 50], [przez([[-60, yp], [W + 60, yp]]), 60]] };
      }
      const k = Math.min(R.w / (wm + 330), R.h / 545), y1 = R.y + 190 * k, y2 = y1 + 240 * k, z = slowo('Zrób', m, y1, k), w = slowo('miejsce', m - 12 * k, y2, k), yz = y1 - 150 * k;
      const S = { x: z.x + 70 * k, y: y1 - 172 * k, w: Math.min(320 * k, W - m - z.x - 90 * k), h: 172 * k };
      const P = $('[data-slot=polka]'); P.style.left = `${w.x + 40 * k}px`; P.style.top = `${y2 - 13 * k}px`; P.style.setProperty('--th', `${Math.min(150 * k, (W - m - w.x - 40 * k) * .37)}px`); P.style.width = `${W - m - w.x - 40 * k}px`;
      return { T: 25 * k, kropki: [...z.kropki, ...w.kropki], czesci: [[`M-60 ${yz} L${m} ${yz} ${z.d.replace(/^M[^M]+M/, 'L')}`, 230], [zwoj([z.x, y1], [W + 60, y1], S, 3, 0), 260, 1], [obok(y1, y2), 50], [`M-60 ${y2} ${w.d.replace('M', 'L')}`, 330], [przez([[w.x, y2], [W + 60, y2]]), 50]] };
    },
    'o-mnie'(W, H, T) {
      const s = box($('#story')), li = $$('#story li span').map(box).filter(q => q.h), F = box($('.face')), g = T * 1.5, cx = F.x + F.w / 2, rows = [...new Set(li.map(q => Math.round(q.b)))];
      $('#face').style.clipPath = `polygon(${petla(F.w / 2, F.h / 2, F.w / 2, F.h / 2, 3.2).map(q => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(',')})`;
      const L = petla(cx, F.y + F.h / 2, F.w / 2 + g, F.h / 2 + g, 3.2), yb = F.b + g, c = [], xs = (s.r + F.x - T * 2) / 2;
      if (phone.matches) { rows.forEach((y, i) => { const yy = y + T / 2 - 2; if (i) c.push([obok(rows[i - 1] + T / 2 - 2, yy), 20]); c.push([przez([[-60, yy], [W + 60, yy]]), 120]); }); return { T, czesci: [[przez([[-60, yb], [cx, yb]]), 40], [L, 300], [przez([[cx, yb], [W + 60, yb]]), 40], [obok(yb, rows[0]), 20], ...c] }; }
      const y = rows[0] + T / 2 - 2;
      return { T, czesci: [[przez([[-60, y], [xs, y], [xs, yb], [cx, yb]], T * 1.6), 330], [L, 420], [przez([[cx, yb], [W + 60, yb]]), 90]] };
    },
    oferta(W, H, T) {
      const a = box($('#ways [aria-selected=true] span')), P = box($('#way .things')), px = T * 1.7, py = T * .95, cx = a.x + a.w / 2, y = a.b + py, yp = P.b + T / 2 - 2;
      const L = petla(cx, a.y + a.h / 2, a.w / 2 + px, a.h / 2 + py, 2.7);
      if (phone.matches) return { T, czesci: [[przez([[-60, y], [cx, y]]), 90], [L, 380], [przez([[cx, y], [W + 60, y]]), 110], [obok(y, yp), 20], [przez([[-60, yp], [W + 60, yp]]), 200]] };
      const xr = Math.max(a.r + px * 2, P.x - T * 6);
      return { T, czesci: [[przez([[-60, y], [cx, y]]), 90], [L, 380], [przez([[cx, y], [xr, y], [xr + T * 2, yp], [W + 60, yp]], 90), 360]] };
    },
    realizacje(W, H, T) {
      const li = $$('#reels li'), sag = W * (phone.matches ? .05 : .03), rows = [];
      li.forEach(l => { const y = l.offsetTop; let q = rows.find(x => x.y === y); if (!q) rows.push(q = { y, li: [] }); q.li.push(l); });
      const top = box($('#reels')).y, c = [], at = x => sag * 4 * (x / W) * (1 - x / W);
      rows.forEach((q, i) => {
        q.li.forEach(l => { const b = box(l), p = at(b.x), k = at(b.r), g = Math.min(p, k); l.firstChild.style.transform = `translateY(${g}px)`; $('.ph', l).style.clipPath = `polygon(0 ${p - g + T * .3}px, 100% ${k - g + T * .3}px, 100% 100%, 0 100%)`; });
        const y = top + q.y + T * .35, pts = []; for (let j = 0; j <= 40; j++) { const x = -60 + (W + 120) * j / 40; pts.push([x, y + at(Math.max(0, Math.min(W, x))) + (x < 0 ? x * .1 : x > W ? (W - x) * .1 : 0)]); }
        if (i) c.push([obok(rows[i - 1].y + top, y), 20]); c.push([pts, 200]);
      });
      return { T, czesci: c };
    },
    sklep(W, H, T) {
      const ys = [...new Set($$('#shelf .o').map(o => Math.round(box(o).b)))].map(y => y + T / 2 - 2), c = [];
      ys.forEach((y, i) => { if (i) c.push([obok(ys[i - 1], y), 20]); c.push([przez([[-60, y], [W + 60, y]]), 200]); });
      return { T, czesci: c };
    },
    produkt(W, H, T) {
      const o = box($('.v-prod .ring')), q = Math.min(o.w, o.h) / 2 - T / 2, cx = o.x + o.w / 2, cy = o.y + o.h / 2, y = cy + q;
      return { T, czesci: [[przez([[-60, y], [cx, y]]), 160], [petla(cx, cy, q, q), 500], [phone.matches ? przez([[cx, y], [W + 60, y]]) : przez([[cx, y], [Math.min(cx + q * 1.25, o.r + T), y], [Math.min(cx + q * 1.25, o.r + T), H + 80]], q * .5), 120]] };
    },
    // zwój w pudełku el: n pętli, każdy krok zdejmuje jedną
    zwoj(el, n, W, H, T) {
      const R = box(el), right = R.x > W / 2, tall = phone.matches, h = R.h - 2 * T, r0 = Math.min(h / 2, (R.w - 2 * T) / 2.7), w = 2 * r0 + Math.min((R.w - 2 * T - 2 * r0) / 5, T * 2.4) * (n - 1);
      const S = { x: right ? R.r - T - w : R.x + (R.w - w) / 2, y: R.y + R.h / 2 - r0, w, h: 2 * r0 }, y = S.y + S.h;
      if (tall) return { T, czesci: [[zwoj([-60, y], [W + 60, y], S, n), 1, 1]] };
      return { T, czesci: [[zwoj(right ? [W + 60, S.y + r0 * .3] : [-60, y], right ? [W + 60, y] : [Math.max(S.x + w, R.r) + 6, H + 60], S, right ? n + 1 : n), 1, 1]] };
    },
    kontakt(W, H, T) { return wyslane ? KSZTALT.polka(W, H, T) : KSZTALT.zwoj($('.v-form .knot'), 5 - postep(), W, H, T); },
    test(W, H, T) { return step >= QUESTIONS.length ? KSZTALT.polka(W, H, T, true) : KSZTALT.zwoj($('.v-quiz .knot'), QUESTIONS.length - step, W, H, T); },
    polka(W, H, T, prosto) {
      const P = box($('.things', view(cur))), y = P.b + T / 2 - 2;
      if (phone.matches || prosto === true) return { T, czesci: [[przez([[-60, y], [W + 60, y]]), 1]] };
      const x = P.r + T * 2; return { T, czesci: [[przez([[-60, y], [x, y], [x, H + 80]], T * 5), 1]] };
    },
  };
  function sznur(ms, mess) {
    if (!cur) return;
    const W = document.body.clientWidth, H = document.body.clientHeight, T = phone.matches ? Math.max(9, Math.min(16, W * .028)) : Math.max(11, Math.min(34, Math.min(W * .0145, H * .027)));
    Sznurek.go((KSZTALT[cur] || KSZTALT.polka)(W, H, T, mess), ms);
  }
  // krótkie słowa (w, i, na) przechodzą do następnego wiersza razem z tym, co po nich
  function glue(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const t = n.data.replace(/(^|[\s„(])([\p{L}]{1,2}) (?=\S)/gu, '$1$2\u00a0').replace(/(^|[\s„(])([\p{L}]{1,2}) (?=\S)/gu, '$1$2\u00a0'); if (t !== n.data) n.data = t; }
  }
  // nagłówek i rzeczy po lewej, treść obok
  function put(v, h, ids, html, extra = '') {
    const el = view(v);
    $('.k', el).innerHTML = `<h2 class="h">${h}</h2>${extra}${ids ? things(ids) : ''}`; $('.b', el).innerHTML = html; $('.b', el).scrollTop = 0; glue(el);
    return $('.b', el);
  }
  const refocus = v => { const h = $('h1,h2', view(v)); if (h) { h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); } };

  // ---------- obrazy działów wczytują się przy wejściu albo gdy strona już stoi ----------
  const pics = root => $$('[data-pic]', root).forEach(s => { if (!s.firstChild) s.innerHTML = pic(s.dataset.pic, '(max-width:600px) 20vw, 11vw'); });
  const wake = () => { pics(view('o-mnie')); $$('img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); };
  pics(view('start'));

  // ---------- oferta ----------
  let way = WAYS[0].id;
  $('#ways').innerHTML = WAYS.map(w => `<button type="button" role="tab" id="w-${w.id}" aria-controls="way" data-way="${w.id}"><span>${w.name}</span></button>`).join('');
  $('#ways').addEventListener('click', e => { const b = e.target.closest('[data-way]'); if (b) { history.replaceState(null, '', `#oferta/${b.dataset.way}`); offer(b.dataset.way); glue($('#way')); sznur(700); } });
  $('#ways').addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const i = WAYS.findIndex(w => w.id === way), n = WAYS[(i + d + WAYS.length) % WAYS.length].id;
    history.replaceState(null, '', `#oferta/${n}`); offer(n); glue($('#way')); sznur(700); $(`#w-${n}`).focus();
  });
  function offer(id) {
    if (WAYS.some(w => w.id === id)) way = id;
    const w = WAYS.find(x => x.id === way);
    $$('#ways button').forEach(b => { const on = b.dataset.way === way; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    $('#way').setAttribute('aria-labelledby', `w-${way}`);
    const cta = { dom: ['#kontakt', 'Umów rozmowę'], online: ['#kontakt/Body doubling', 'Umów sesję online'], firmy: ['#kontakt/Biuro', 'Poproś o wycenę'], prezent: ['#sklep/bon', 'Kup bon'] }[way];
    $('#way').innerHTML = `${things(w.things.slice(0, 4))}<p class="lead">${w.lead}</p><ul class="price">${w.rows.map(r => `<li><span>${r[0]}</span><span>${r[1]}</span><b>${r[2]}</b></li>`).join('')}</ul><div class="acts"><a class="pill" href="${cta[0]}">${cta[1]}</a></div>`;
  }

  // ---------- realizacje ----------
  $('#reels').innerHTML = REELS.map(([k, t, u, alt]) => `<li><a href="${u}" target="_blank" rel="noopener"><b class="ph"><img data-src="media/ig-rolka-${k}.webp" width="720" height="1280" alt="${esc(alt)}"></b><span>${t}</span></a></li>`).join('');
  let qi = -1;
  function work() { qi = (qi + 1) % QUOTES.length; $('#quote').innerHTML = `„${QUOTES[qi][0]}”<small>${QUOTES[qi][1]}</small>`; }

  // ---------- sklep ----------
  const SEG = [['', 'Wszystko'], ['ebook', 'E-booki'], ['checklista', 'Checklisty'], ['poradnik', 'Poradniki'], ['inne', 'Spotkania i bony']];
  let seg = '';
  $('#seg').innerHTML = SEG.map(([k, t]) => `<button type="button" data-k="${k}">${k === 'inne' ? '<span class="long">Spotkania i bony</span><span class="short">Spotkania</span>' : t}</button>`).join('');
  $('#seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { seg = b.dataset.k; shop(); glue($('#shelf')); sznur(700); } });
  function shop() {
    // na telefonie dziesięć produktów naraz byłoby za drobne, więc zaczynamy od e-booków
    const narrow = phone.matches && innerWidth <= 600;
    if (narrow && !seg) seg = 'ebook';
    $('[data-k=""]').hidden = narrow;
    const list = PRODUCTS.filter(p => !seg || p.type === seg || (seg === 'inne' && (isMeet(p) || isBon(p))));
    $$('#seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === seg));
    const el = $('#shelf');
    el.style.setProperty('--c', list.length > 5 ? 5 : list.length); el.style.setProperty('--cm', list.length > 5 ? 2 : 1);
    el.innerHTML = list.map(p => `<li><a href="#sklep/${p.slug}"><span class="o">${pic(OBJ[p.slug], '(max-width:600px) 34vw, 16vw')}</span><span class="t"><span>${esc(p.title)}<small>${TYPES[p.type]}</small></span><b>${isBon(p) ? 'od ' : ''}${zl(p.price)}</b></span></a></li>`).join('');
  }
  function product(slug) {
    const p = bySlug[slug], el = view('produkt'), box = $('.b', el), dates = openDates(p);
    const opts = isMeet(p)
      ? `<fieldset><legend>Termin, ${p.time}</legend><div class="opts">${dates.map((d, i) => `<label class="opt"><input type="radio" name="opt" value="${d.d}"${i ? '' : ' checked'}><span>${fmtShort(d.d)} <small>wolne: ${d.left}</small></span></label>`).join('')}</div></fieldset>`
      : isBon(p) ? `<fieldset><legend>Kwota</legend><div class="opts">${p.amounts.map(([a, t], i) => `<label class="opt"><input type="radio" name="opt" value="${a}"${i ? '' : ' checked'}><span>${zl(a)} <small>${t}</small></span></label>`).join('')}</div></fieldset>` : '';
    $('.k', el).innerHTML = `<div class="ring">${pic(OBJ[slug], '(max-width:600px) 34vw, 26vw')}</div>`;
    box.innerHTML = `<div class="stack"><p><a class="lnk" href="#sklep">Sklep</a> / ${TYPES[p.type]}</p><h2 class="h">${esc(p.title)}</h2><p class="lead">${esc(p.desc)}</p>
      <ul class="inside">${p.inside.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <form id="buy">${opts}<div class="acts"><button class="pill" type="submit"><span>Do koszyka za <span id="cost">${zl(p.price)}</span></span></button><span class="mut">${esc(p.file || p.place)}</span></div></form></div>`;
    box.scrollTop = 0;
    const f = $('#buy');
    if (isBon(p)) f.addEventListener('change', () => { $('#cost').textContent = zl(f.elements.opt.value); });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const v = f.elements.opt && f.elements.opt.value, date = isMeet(p) ? v : null, amt = isBon(p) ? +v : null;
      const same = S.cart.find(l => l.slug === slug && l.date === date && l.amt === amt);
      const digital = !isMeet(p) && !isBon(p);
      if (same && digital) return toast('Ten plik jest już w koszyku.', '#koszyk', 'Zobacz koszyk');
      if (same) same.qty = Math.min(9, same.qty + 1); else S.cart.push({ slug, qty: 1, date, amt });
      save();
      toast('Dodane do koszyka.', '#koszyk', 'Zobacz koszyk');
    });
  }

  // ---------- kontakt ----------
  // z każdym wypełnionym polem ze zwoju obok formularza schodzi jedna pętla
  let picked = new Set(), wyslane = false;
  const postep = () => { const f = $('#form'); if (wyslane || !f) return 4; const x = f.elements; return [picked.size > 0, x.name.value.trim().length > 1, x.reach.value.trim().length > 1, x.ok.checked].filter(Boolean).length; };
  function contact(where) {
    wyslane = false;
    if (where && SPACES.some(s => s[0] === where)) picked.add(where);
    const kind = S.quiz && KINDS[S.quiz];
    put('kontakt', 'Umów rozmowę', null, `<form id="form" data-step="1" novalidate>
      <p class="s1">15 minut przez telefon, bez zobowiązań. Odpisuję w ciągu dwóch dni roboczych.</p>
      <fieldset id="spaces" class="s1"><legend>Gdzie robimy miejsce?</legend><div class="opts">${SPACES.map(([v, t]) => `<label class="opt"><input type="checkbox" name="space" value="${v}"${picked.has(v) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
      <div class="acts only"><button class="pill" type="button" id="next">Dalej</button><a class="lnk" href="tel:+48600000000">600 000 000</a></div>
      <div class="two s2"><label class="f">Imię<input name="name" autocomplete="given-name"></label><label class="f">Telefon lub e-mail<input name="reach" autocomplete="email"></label></div>
      <label class="f s2"><span>Co się dzieje? <span class="mut" style="font-weight:400">(jeśli chcesz)</span></span><textarea name="msg" rows="2"></textarea></label>
      ${kind ? `<label class="ok s2"><input type="checkbox" name="quiz" checked><span>Dołącz wynik testu: „${kind.name}”</span></label>` : ''}
      <label class="ok s2"><input type="checkbox" name="ok"><span>Zgadzam się na kontakt w sprawie tego zgłoszenia.</span></label>
      <p class="err" id="err" role="alert" hidden></p>
      <div class="acts s2"><button class="pill" type="submit">Wyślij zgłoszenie</button></div></form>`, '<p class="tel"><a href="tel:+48600000000">600 000 000</a><a href="mailto:hej@przyklad.pl">hej@przyklad.pl</a></p><div class="knot" aria-hidden="true"></div>');
    const f = $('#form');
    // na telefonie najpierw miejsca i szuflada, potem dane
    $('#next').addEventListener('click', () => {
      $('#err').hidden = !!picked.size; $('#err').textContent = 'Wybierz przynajmniej jedno miejsce.';
      if (picked.size) { f.dataset.step = 2; bylo = -1; fill(); f.elements.name.focus(); }
    });
    f.addEventListener('focusout', fill);
    f.addEventListener('change', e => { if (e.target.name === 'ok') fill(); if (e.target.name === 'space') { picked[e.target.checked ? 'add' : 'delete'](e.target.value); fill(); } });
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
      wyslane = true; put('kontakt', `Dziękuję, ${esc(name)}!`, ['koperta'], `<div class="stack" tabindex="-1" id="sent"><p>Mam Twoje zgłoszenie (${[...picked].map(v => v.toLowerCase()).join(', ')}). Odezwę się w ciągu dwóch dni roboczych i ustalimy termin rozmowy.</p><div class="acts"><a class="pill" href="#sklep">Zajrzyj do sklepu</a><button class="lnk" type="button" id="again">Wyślij kolejne zgłoszenie</button></div></div>`); sznur();
      refocus('kontakt');
      $('#again').addEventListener('click', () => { picked = new Set(); contact(); refocus('kontakt'); });
    });
    fill();
  }
  let bylo = -1;
  function fill() { const p = postep(); if (p !== bylo && cur === 'kontakt') { bylo = p; sznur(800); } }

  // ---------- test ----------
  // w zwoju jest tyle pętli, ile pytań zostało
  let step = 0, votes = [];
  function quiz() {
    const el = view('test'), k = $('.k', el), box = $('.b', el), row = '<div class="knot" aria-hidden="true"></div>';
    if (step < QUESTIONS.length) {
      const [q, a] = QUESTIONS[step];
      k.innerHTML = `<div class="ask"><p>Jaki masz bałagan? Pytanie ${step + 1} z ${QUESTIONS.length}${step ? ' <button class="lnk" type="button" data-back style="margin-left:.8em">Wróć</button>' : ''}</p><h2 class="h">${esc(q)}</h2></div>${row}`;
      box.innerHTML = `<div class="answers">${a.map(([v, t]) => `<button type="button" data-a="${v}">${esc(t)}</button>`).join('')}</div>`;
    } else {
      const n = {}; votes.forEach(v => { n[v] = (n[v] || 0) + 1; });
      const w = Object.keys(KINDS).sort((a, b) => (n[b] || 0) - (n[a] || 0))[0], r = KINDS[w], p = bySlug[r.product];
      S.quiz = w; save();
      k.innerHTML = `<div class="ask"><p>Twój bałagan</p><h2 class="h">${r.name}</h2></div>${things([OBJ[r.product]])}`;
      box.innerHTML = `<div class="res"><div><p class="lead">${r.desc}</p><div class="acts"><a class="pill" href="#kontakt">Umów rozmowę z tym wynikiem</a><button class="lnk" type="button" data-again>Jeszcze raz</button></div></div>
        <div><ul class="inside">${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul><ul class="rows"><li><span>${r.svc.name}<small>${r.svc.price}</small></span><a class="lnk" href="${r.svc.href}">Zobacz w ofercie</a></li><li><span>${esc(p.title)}<small>${TYPES[p.type]}, ${zl(p.price)}</small></span><a class="lnk" href="#sklep/${p.slug}">Zobacz w sklepie</a></li></ul></div></div>`;
    }
    box.scrollTop = 0;
  }
  view('test').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a) { votes[step++] = b.dataset.a; } else if ('back' in b.dataset) step--; else { step = 0; votes = []; }
    quiz(); glue(view('test')); sznur(900); refocus('test');
  });

  // ---------- koszyk, płatność, zamówienie ----------
  const lineNote = l => (l.date ? fmtDay(l.date) : l.amt ? 'bon na maila' : TYPES[bySlug[l.slug].type]);
  const cartThings = items => [...new Set(items.map(l => OBJ[l.slug]))].slice(0, 6);
  function cart() {
    if (!S.cart.length) return put('koszyk', 'Koszyk jest pusty', ['koszyk'], '<div class="stack"><p class="lead">Masz w nim jeszcze dużo miejsca.</p><div class="acts"><a class="pill" href="#sklep">Przejdź do sklepu</a></div></div>');
    put('koszyk', 'Koszyk', cartThings(S.cart), `<div class="stack"><ul class="rows">${S.cart.map((l, i) => {
      const p = bySlug[l.slug], many = isMeet(p) || isBon(p);
      return `<li><span>${esc(p.title)}<small>${lineNote(l)}</small></span><span class="end">${many ? `<span class="qty"><button type="button" data-q="-1" data-i="${i}" aria-label="Mniej">−</button><span>${l.qty}</span><button type="button" data-q="1" data-i="${i}" aria-label="Więcej">+</button></span>` : `<button class="lnk" type="button" data-del="${i}">Usuń</button>`}<b>${zl(unit(l) * l.qty)}</b></span></li>`;
    }).join('')}</ul><p class="sum"><span>Razem</span><strong>${zl(total())}</strong></p><div class="acts"><a class="pill" href="#kasa">Przejdź do płatności</a><a class="lnk" href="#sklep">Wróć do sklepu</a></div></div>`);
  }
  view('koszyk').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.del) S.cart.splice(+b.dataset.del, 1);
    else { const l = S.cart[+b.dataset.i]; l.qty = Math.min(9, l.qty + +b.dataset.q); if (l.qty < 1) S.cart.splice(+b.dataset.i, 1); }
    save(); cart(); sznur(500);
    const again = b.dataset.q && $(`[data-i="${b.dataset.i}"][data-q="${b.dataset.q}"]`); if (again) again.focus(); else refocus('koszyk');
  });
  let co = 1, buyer = {};
  function checkout() {
    if (!S.cart.length) return location.replace('#koszyk');
    const digital = S.cart.some(l => !isMeet(bySlug[l.slug]));
    if (S.user) buyer = { ...S.user };
    if (S.user && co === 1) co = 2;
    put('kasa', co === 1 ? 'Twoje dane' : 'Płatność', cartThings(S.cart), co === 1
      ? `<form id="co" novalidate><p>Masz konto? <a class="lnk" href="#konto/kasa">Zaloguj się</a>. Możesz też kupić bez konta.</p>
          <div class="two"><label class="f">Imię<input name="name" autocomplete="given-name" value="${esc(buyer.name || '')}"></label><label class="f">E-mail<input name="email" type="email" autocomplete="email" value="${esc(buyer.email || '')}"></label></div>
          <label class="ok"><input type="checkbox" name="create"${buyer.create ? ' checked' : ''}><span>Załóż mi konto na ten adres. Hasło ustawię z linku w mailu.</span></label>
          <p class="err" role="alert" hidden></p><div class="acts"><button class="pill" type="submit">Dalej</button><a class="lnk" href="#koszyk">Wróć do koszyka</a></div></form>`
      : `<form id="co" novalidate>${S.user ? `<p>Kupujesz jako ${esc(S.user.name)}.</p>` : ''}
          <div class="opts">${Object.entries(PAY).map(([v, t], i) => `<label class="opt"><input type="radio" name="pm" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div>
          <label class="f" id="blik" style="max-width:12em">Kod BLIK<input name="blik" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000"></label>
          <p id="gate" class="mut" hidden>Po kliknięciu „Zapłać” przejdziesz do bramki płatności i wrócisz tutaj.</p>
          <label class="ok"><input type="checkbox" name="terms"><span>Akceptuję regulamin sklepu.</span></label>
          ${digital ? '<label class="ok"><input type="checkbox" name="now"><span>Chcę dostać pliki od razu. Wiem, że wtedy nie mogę odstąpić od umowy.</span></label>' : ''}
          <p class="err" role="alert" hidden></p><div class="acts"><button class="pill" type="submit">Zapłać ${zl(total())}</button>${S.user ? '<a class="lnk" href="#koszyk">Wróć do koszyka</a>' : '<button class="lnk" type="button" id="co-back">Wróć do danych</button>'}</div></form>`);
    const f = $('#co'), err = $('.err', f);
    const show = list => { err.hidden = !list.length; err.textContent = list.map(x => x[1]).join(' '); list.forEach(([el]) => el.type !== 'checkbox' && el.classList.add('bad')); if (list.length) list[0][0].focus(); return list.length; };
    f.addEventListener('input', e => e.target.classList.remove('bad'));
    f.addEventListener('change', e => { if (e.target.name === 'pm') { $('#blik').hidden = e.target.value !== 'blik'; $('#gate').hidden = e.target.value === 'blik'; } });
    if ($('#co-back')) $('#co-back').addEventListener('click', () => { co = 1; checkout(); sznur(500); refocus('kasa'); });
    f.addEventListener('submit', e => {
      e.preventDefault(); const bad = [], x = f.elements;
      if (co === 1) {
        if (x.name.value.trim().length < 2) bad.push([x.name, 'Wpisz imię.']);
        if (!emailOk(x.email.value.trim())) bad.push([x.email, 'Wpisz poprawny e-mail.']);
        if (show(bad)) return;
        buyer = { name: x.name.value.trim(), email: x.email.value.trim(), create: x.create.checked }; co = 2; checkout(); sznur(500); return refocus('kasa');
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
  }
  const ticket = (l, o) => { const p = bySlug[l.slug], code = `${o.id}-${l.date.slice(5).replace('-', '')}`; return `<article class="ticket"><div><h3>Miejsce na rozmowę</h3><p>${fmtDay(l.date)}, ${p.time}</p><p class="mut">${l.qty > 1 ? `Bilety dla ${l.qty} osób` : 'Bilet dla 1 osoby'}. ${esc(p.place)}</p></div>${qr(code)}</article>`; };
  const fileRow = l => { const p = bySlug[l.slug]; return `<li><span>${esc(p.title)}${l.amt ? ` ${zl(l.amt)}` : ''}<small>${TYPES[p.type]}</small></span><button class="lnk" type="button" data-dl>${isBon(p) ? 'Pobierz bon' : 'Pobierz PDF'}</button></li>`; };
  document.addEventListener('click', e => { if (e.target.closest('[data-dl]')) toast('To makieta: tu pobierze się prawdziwy plik.'); });
  function order(id) {
    const o = S.orders.find(x => x.id === id);
    if (!o) return put('zamowienie', 'Nie ma takiego zamówienia', ['koszyk'], '<div class="stack"><p class="lead">W tej przeglądarce nie widzę tego zamówienia.</p><div class="acts"><a class="pill" href="#sklep">Przejdź do sklepu</a></div></div>');
    const files = o.items.filter(l => !isMeet(bySlug[l.slug])), tix = o.items.filter(l => isMeet(bySlug[l.slug]));
    put('zamowienie', 'Dziękuję za zakup!', cartThings(o.items), `<div class="stack"><p>Zamówienie <b>${o.id}</b> jest opłacone (${PAY[o.pm]}, ${zl(o.total)}). Potwierdzenie wysłałam na ${esc(o.email)}.</p>${files.length ? `<ul class="rows">${files.map(fileRow).join('')}</ul>` : ''}${tix.map(l => ticket(l, o)).join('')}<div class="acts"><a class="pill" href="#konto">${S.user ? 'Zobacz na koncie' : 'Załóż konto'}</a><a class="lnk" href="#sklep">Wróć do sklepu</a></div></div>`);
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
    const done = () => { if (next === 'kasa') location.hash = 'kasa'; else account(); };
    if (!S.user) {
      const reg = mode === 'new';
      put('konto', reg ? 'Załóż konto' : 'Zaloguj się', ['klucze'], `<form id="auth" novalidate><p>Na koncie masz historię zakupów, pliki do pobrania i bilety na spotkania.</p>
        ${reg ? '<label class="f">Imię<input name="name" autocomplete="given-name"></label>' : ''}
        <div class="two"><label class="f">E-mail<input name="email" type="email" autocomplete="email"></label><label class="f">Hasło<input name="pass" type="password" autocomplete="${reg ? 'new' : 'current'}-password"></label></div>
        <p class="err" role="alert" hidden></p><div class="acts"><button class="pill" type="submit">${reg ? 'Załóż konto' : 'Zaloguj się'}</button><button class="lnk" type="button" id="swap">${reg ? 'Mam już konto' : 'Załóż konto'}</button><button class="lnk" type="button" id="demo">Wejdź na konto demo</button></div></form>`);
      $('#swap').addEventListener('click', () => { mode = reg ? 'in' : 'new'; account(next); });
      $('#demo').addEventListener('click', () => { demo(); done(); });
      $('#auth').addEventListener('submit', e => {
        e.preventDefault(); const x = e.target.elements, email = x.email.value.trim(), err = $('.err', e.target);
        if (!emailOk(email) || x.pass.value.length < 6 || (reg && x.name.value.trim().length < 2)) { err.hidden = false; err.textContent = reg ? 'Wpisz imię, e-mail i hasło (co najmniej 6 znaków).' : 'Wpisz e-mail i hasło (co najmniej 6 znaków).'; return; }
        const known = S.orders.find(o => o.email === email);
        S.user = { name: reg ? x.name.value.trim() : known ? known.name : email.split('@')[0], email }; save(); done();
      });
      return;
    }
    const mine = S.orders.filter(o => o.email === S.user.email).sort((a, b) => b.date.localeCompare(a.date));
    const files = mine.flatMap(o => o.items.filter(l => !isMeet(bySlug[l.slug]))), tix = mine.flatMap(o => o.items.filter(l => isMeet(bySlug[l.slug])).map(l => [l, o]));
    const T = { pliki: `Pliki (${files.length})`, bilety: `Bilety (${tix.length})`, zakupy: `Zakupy (${mine.length})` };
    const none = '<p>Nic tu jeszcze nie ma. <a class="lnk" href="#sklep">Zajrzyj do sklepu</a></p>';
    const body = { pliki: files.length ? `<ul class="rows">${files.slice(0, 5).map(fileRow).join('')}</ul>` : none, bilety: tix.length ? tix.slice(0, 2).map(([l, o]) => ticket(l, o)).join('') : none,
      zakupy: mine.length ? `<ul class="rows">${mine.slice(0, 5).map(o => `<li><span><a class="lnk" href="#zamowienie/${o.id}">${o.id}</a><small>${fmtDate(o.date)}, ${PAY[o.pm]}</small></span><b>${zl(o.total)}</b></li>`).join('')}</ul>` : none }[tab];
    const src = tab === 'bilety' ? tix.map(x => x[0]) : tab === 'pliki' ? files : mine.flatMap(o => o.items);
    const box = put('konto', `Cześć, ${esc(S.user.name.split(' ')[0])}!`, src.length ? cartThings(src) : ['koszyk'], `<div class="stack"><div class="tabs" role="tablist" aria-label="Konto">${Object.entries(T).map(([k, t]) => `<button type="button" role="tab" aria-selected="${k === tab}" data-t="${k}">${t}</button>`).join('')}</div>${body}<div class="acts"><button class="lnk" type="button" id="out">Wyloguj się</button></div></div>`);
    $$('[data-t]', box).forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; account(); sznur(500); $(`[data-t="${tab}"]`).focus(); }));
    $('#out').addEventListener('click', () => { S.user = null; save(); account(); });
  }

  // ---------- nawigacja ----------
  const NAMES = { start: 'Start', 'o-mnie': 'O mnie', oferta: 'Oferta', realizacje: 'Realizacje', sklep: 'Sklep', produkt: 'Sklep', kontakt: 'Kontakt', test: 'Jaki masz bałagan?', koszyk: 'Koszyk', kasa: 'Płatność', zamowienie: 'Zamówienie', konto: 'Konto' };
  function show(first) {
    let [v, arg] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (v === 'sklep' && bySlug[arg]) v = 'produkt';
    if (!NAMES[v] || (v === 'produkt' && !bySlug[arg])) v = 'start';
    const same = cur === v; cur = v;
    if (v === 'o-mnie' || v === 'realizacje') wake();
    const draw = { oferta: offer, realizacje: work, sklep: shop, produkt: product, kontakt: contact, test: quiz, koszyk: cart, kasa: checkout, zamowienie: order, konto: account }[v];
    if (draw) draw(arg);
    $$('.view').forEach(s => { const on = s.dataset.view === v; s.classList.toggle('is-on', on); s.inert = !on; });
    $$('.nav a,.dock a,.tools a').forEach(a => { if (a.hash === `#${v === 'produkt' ? 'sklep' : v}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = v === 'start' ? 'Zrób Miejsce · Agnieszka Stojanowska, organizatorka przestrzeni, Wrocław' : `${v === 'produkt' ? bySlug[arg].title : NAMES[v]} · Zrób Miejsce`;
    glue(view(v)); clearTimeout(startT); bylo = v === 'kontakt' ? postep() : -1;
    if (first === true && v === 'start' && !Sznurek.still) {
      // powitanie: najpierw zwój, potem sznurek raz się rozwija i pisze nazwę
      const el = view('start'); el.classList.add('is-knot'); KSZTALT.start(document.body.clientWidth, document.body.clientHeight, 20); sznur(0, true);
      startT = setTimeout(() => { sznur(1700); el.classList.remove('is-knot'); }, 550);
    } else { view('start').classList.remove('is-knot'); sznur(); }
    if (first !== true && !same) refocus(v);
  }
  addEventListener('hashchange', () => { $('#toast').classList.remove('is-on'); show(); });
  // Escape wraca na start
  addEventListener('keydown', e => { if (e.key === 'Escape' && cur !== 'start') location.hash = 'start'; });
  let was = phone.matches, rs = 0, startT = 0;
  addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(() => { if (was !== phone.matches) { was = phone.matches; if (cur === 'sklep') { shop(); glue($('#shelf')); } } Sznurek.size(); sznur(0); }); });
  count();
  if (!location.hash || location.hash === '#start') show(true);
  const limit = ms => new Promise(r => setTimeout(r, ms));
  Promise.race([Promise.all([document.fonts.load('800 100px Text', 'Zrób miejsce'), document.fonts.load('400 16px Text', 'ąę')]), limit(1200)]).then(() => {
    if (!cur) show(true);
    document.fonts.ready.then(() => { if (cur !== 'start') sznur(0); });
    // reszta zdjęć dociąga się po powitaniu, chyba że ktoś oszczędza dane
    if (!(navigator.connection || {}).saveData) setTimeout(wake, 2500);
  });
})();
