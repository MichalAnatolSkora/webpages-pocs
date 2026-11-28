/* Zrób Miejsce v4 — v3, ale start to plan mieszkania: pokoje i przedmioty prowadzą do podstron,
   Agnieszka oprowadza jako pinezka w salonie, a na podstronach mały plan pokazuje „Jesteś tu”.
   Podstrony, test, sklep, koszyk, płatność i konto jak w v3.
   Makieta: nic nie jest wysyłane, koszyk, konto, zamówienia i wynik testu zapisują się w tej przeglądarce. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = document.body.dataset.page;
  const esc = s => String(s == null ? '' : s).replace(/[<>"]/g, c => ({ '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- produkty (przykładowe) ----------
  const TYPES = { ebook: 'E-book', checklista: 'Checklista', poradnik: 'Poradnik', spotkanie: 'Spotkanie', bon: 'Bon podarunkowy' };
  const PRODUCTS = [
    { slug: 'jedna-szuflada', type: 'ebook', color: 'greige', price: 39, title: 'Zacznij od jednej szuflady', sub: 'Plan na pierwszy tydzień porządków', file: '48 stron, PDF',
      desc: 'Krok po kroku przez pierwszą szufladę, szafkę i półkę. Bez wielkiego sprzątania na raz.',
      inside: ['7 dni, po 15 minut dziennie', 'Jak zdecydować, co zostaje, a co znajdzie nowy dom', 'Proste systemy, które da się utrzymać', 'Checklista do wydruku'] },
    { slug: 'kuchnia', type: 'ebook', color: 'light', price: 49, title: 'Kuchnia, która pracuje dla Ciebie', sub: 'Organizacja kuchni i spiżarni', file: '64 strony, PDF',
      desc: 'Strefy, zapasy i szafki ułożone tak, żeby gotowanie szło szybciej, a zakupy się nie dublowały.',
      inside: ['Podział kuchni na strefy', 'Spiżarnia i zapasy bez marnowania', 'Co warto kupić, a czego nie trzeba', 'Plan na jeden weekend'] },
    { slug: 'szafa', type: 'ebook', color: 'greige', price: 49, title: 'Szafa bez „nie mam co włożyć”', sub: 'Garderoba krok po kroku', file: '56 stron, PDF',
      desc: 'Jak przejrzeć ubrania bez wyrzutów sumienia i ułożyć szafę, w której wszystko widać.',
      inside: ['Selekcja w czterech krokach', 'Składanie i wieszanie, które ma sens', 'Pudełka na rzeczy sezonowe', 'Co zrobić z ubraniami, które odchodzą'] },
    { slug: '15-minut', type: 'checklista', color: 'light', price: 19, title: '15 minut dziennie', sub: 'Checklista na 30 dni', file: '30 kart do druku, PDF',
      desc: 'Codziennie jedno małe zadanie. Po trochę, systematycznie, bez zrywów.',
      inside: ['30 zadań po 15 minut', 'Karta postępów na lodówkę', 'Wersja do druku i na telefon'] },
    { slug: 'przeprowadzka', type: 'checklista', color: 'greige', price: 19, title: 'Przeprowadzka bez chaosu', sub: 'Checklista na 6 tygodni', file: '12 stron, PDF',
      desc: 'Co zrobić tydzień po tygodniu, żeby w nowym mieszkaniu od pierwszego dnia wszystko miało swoje miejsce.',
      inside: ['Plan na sześć tygodni', 'Opisy kartonów do wydruku', 'Lista rzeczy na pierwszą noc'] },
    { slug: 'swieta', type: 'checklista', color: 'light', price: 15, title: 'Odgracanie przed świętami', sub: 'Checklista na grudzień', file: '8 stron, PDF',
      desc: 'Zanim przyjadą goście: kuchnia, przedpokój i jedna szafa na prezenty. Bez maratonu w Wigilię.',
      inside: ['Plan na trzy tygodnie', 'Lista „co wynieść przed świętami”', 'Miejsce na prezenty i ozdoby'] },
    { slug: 'body-doubling', type: 'poradnik', color: 'greige', price: 29, title: 'Body doubling w domu', sub: 'Jak sprzątać we dwoje, także online', file: '24 strony, PDF',
      desc: 'Czym jest body doubling, dlaczego działa i jak umówić się na wspólne porządki z kimś bliskim albo przez internet.',
      inside: ['Jak to działa i dla kogo jest', 'Przebieg pierwszej sesji', 'Zasady, które pomagają nie przerywać'] },
    { slug: 'adhd', type: 'poradnik', color: 'light', price: 29, title: 'Porządek przy ADHD', sub: 'Małe kroki zamiast wielkich planów', file: '32 strony, PDF',
      desc: 'Systemy, które wybaczają gorsze dni: rzeczy na widoku, krótkie zadania i mniej decyzji.',
      inside: ['Dlaczego wielkie plany nie działają', 'Rzeczy na widoku zamiast szuflad bez dna', 'Jak wrócić po przerwie'] },
    { slug: 'miejsce-na-rozmowe', type: 'spotkanie', color: 'blush', price: 60, title: 'Miejsce na rozmowę', sub: 'Bałagan bez tabu', file: '',
      time: '18:00–20:00', place: 'Wrocław, Nadodrze (dokładny adres w bilecie)',
      dates: [{ d: '2026-12-11', left: 5, of: 12 }, { d: '2027-01-15', left: 12, of: 12 }, { d: '2027-02-12', left: 12, of: 12 }],
      desc: 'Cykliczne spotkanie w małej grupie. Rozmawiamy o bałaganie bez wstydu, wymieniamy się sposobami i każda osoba wychodzi z jednym małym zadaniem na tydzień.',
      inside: ['Prowadzi Agnieszka Stojanowska', 'Do 12 osób', 'Herbata i coś słodkiego', 'Jedno małe zadanie na tydzień', 'Bez oceniania'] },
    { slug: 'bon', type: 'bon', color: 'light', price: 220, title: 'Bon podarunkowy', sub: 'Na wspólne robienie miejsca', file: 'PDF do wydruku, ważny 12 miesięcy',
      amounts: [[220, 'jedna szuflada, szafka albo półka'], [450, 'pół dnia wspólnej pracy'], [650, 'jedno pomieszczenie od A do Z']],
      desc: 'Prezent dla kogoś, kto od dawna mówi „muszę wreszcie ogarnąć szafę”. Bon dostaniesz na maila od razu po płatności. Możesz go wydrukować albo wysłać dalej.',
      inside: ['Ważny 12 miesięcy', 'Termin osoba obdarowana ustala ze mną', 'Działa też na body doubling i konsultację online'] },
  ];
  const bySlug = Object.fromEntries(PRODUCTS.map(p => [p.slug, p]));
  const PAY = { blik: 'BLIK', p24: 'Przelewy24', card: 'Karta', wallet: 'Apple Pay / Google Pay' };

  // ---------- pamięć w przeglądarce ----------
  const KEY = 'zrob-miejsce-v2';
  const fresh = () => ({ cart: [], user: null, orders: [] });
  let S;
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* tryb prywatny: działa do odświeżenia */ } };

  // ---------- formaty ----------
  const zl = n => `${n} zł`;
  const day = iso => new Date(iso + 'T12:00:00');
  const fmtDay = iso => day(iso).toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
  const fmtDate = iso => day(iso).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
  const pad = n => String(n).padStart(2, '0');
  const today = () => { const t = new Date(); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };
  const isMeet = p => p.type === 'spotkanie';
  const isBon = p => p.type === 'bon';
  const unit = l => (isBon(bySlug[l.slug]) ? l.amt : bySlug[l.slug].price);
  const cartCount = () => S.cart.reduce((n, l) => n + l.qty, 0);
  const cartTotal = () => S.cart.reduce((n, l) => n + unit(l) * l.qty, 0);
  const emailOk = v => /^\S+@\S+\.\S+$/.test(v);

  // ---------- logo i ikony ----------
  const PETALS = Array.from({ length: 10 }, (_, k) => `<ellipse cy="-33" rx="13.5" ry="20.5" transform="rotate(${k * 36})"/>`).join('');
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    <symbol id="daisy" viewBox="-66 -66 132 132">
      <g fill="#1b1b2f" stroke="#1b1b2f" stroke-width="3.5"><g transform="translate(-2 2)" id="petals-x">${PETALS}</g><use href="#petals-x" transform="translate(-2 2)"/><use href="#petals-x" transform="translate(-4 4)"/><use href="#petals-x" transform="translate(-6 6)"/></g>
      <g fill="#fff" stroke="#1b1b2f" stroke-width="3.5">${PETALS}</g>
      <circle r="23" fill="#FFDE59" stroke="#1b1b2f" stroke-width="3.5"/>
      <g fill="none" stroke="#1b1b2f" stroke-width="2.8" stroke-linecap="round"><path d="M-13.5 -6.5q4.5 5.5 9 0M4.5 -6.5q4.5 5.5 9 0"/><path d="M-12 5q12 13 24 0M-14 3.6l2.6 2.4M14 3.6l-2.6 2.4"/></g>
    </symbol>
    <symbol id="daisy-line" viewBox="-60 -60 120 120"><g fill="none" stroke="currentColor" stroke-width="5"><ellipse cy="-34" rx="11" ry="19" transform="rotate(0)"/><ellipse cy="-34" rx="11" ry="19" transform="rotate(45)"/><ellipse cy="-34" rx="11" ry="19" transform="rotate(90)"/><ellipse cy="-34" rx="11" ry="19" transform="rotate(135)"/><ellipse cy="-34" rx="11" ry="19" transform="rotate(180)"/><ellipse cy="-34" rx="11" ry="19" transform="rotate(225)"/><ellipse cy="-34" rx="11" ry="19" transform="rotate(270)"/><ellipse cy="-34" rx="11" ry="19" transform="rotate(315)"/><circle r="15"/></g></symbol>
    <symbol id="spark" viewBox="-10 -10 20 20"><path d="M0-10C1 -3 3 -1 10 0C3 1 1 3 0 10C-1 3 -3 1 -10 0C-3 -1 -1 -3 0-10Z"/></symbol>
    <symbol id="badge" viewBox="0 0 240 240">
      <circle cx="120" cy="120" r="116" fill="#f4f2ee" stroke="#1b1b2f" stroke-width="3"/>
      <circle cx="120" cy="120" r="109" fill="none" stroke="#d9c9b8" stroke-width="1.5"/>
      <path id="badge-top" d="M42 122A78 78 0 0 1 198 122" fill="none"/>
      <path id="badge-bot" d="M33 118A87 87 0 0 0 207 118" fill="none"/>
      <text class="badge__t"><textPath href="#badge-top" startOffset="50%" text-anchor="middle">ZRÓB</textPath></text>
      <text class="badge__t"><textPath href="#badge-bot" startOffset="50%" text-anchor="middle">MIEJSCE</textPath></text>
      <use href="#daisy" x="58" y="58" width="124" height="124"/>
      <use href="#spark" x="30" y="108" width="20" height="26" fill="#E787B2"/>
      <use href="#spark" x="190" y="108" width="20" height="26" fill="#E787B2"/>
    </symbol>
    <symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></symbol>
    <symbol id="i-user" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/></g></symbol>
    <symbol id="i-bag" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 8h14l-1.2 12.5H6.2z"/><path d="M9 10V7a3 3 0 0 1 6 0v3" stroke-linecap="round"/></g></symbol>
  </defs></svg>`);

  // ikony rysowane ręcznie: Streamline Freehand (CC BY 4.0), w pliku ikony.svg
  const ico = (id, cls = '') => `<svg class="ico${cls ? ` ${cls}` : ''}" aria-hidden="true" focusable="false"><use href="ikony.svg#${id}"/></svg>`;

  // ---------- pasek, nagłówek, zaproszenie i stopka (wspólne dla wszystkich stron) ----------
  const NAV = [['o-mnie.html', 'O mnie', ['about']], ['oferta.html', 'Oferta', ['offer']], ['realizacje.html', 'Realizacje', ['work']], ['sklep.html', 'Sklep', ['shop', 'product']], ['kontakt.html', 'Kontakt', ['contact']]];

  // pasek z najbliższym spotkaniem, jak pasek z ogłoszeniem na clutterbug.me
  function renderBar() {
    if (page === 'checkout' || page === 'order') return;
    const p = bySlug['miejsce-na-rozmowe'], d = nextDate(p);
    const when = day(d.d).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' });
    const n = d.left;
    const seats = n >= d.of ? '' : n === 1 ? ' · zostało ostatnie miejsce' : n < 5 ? ` · zostały ${n} miejsca` : ` · zostało ${n} miejsc`;
    $('#top').insertAdjacentHTML('beforebegin', `<a class="bar" href="produkt.html?p=miejsce-na-rozmowe"><span>Miejsce na rozmowę<span class="bar__long"> — bałagan bez tabu</span> · ${when}<span class="bar__long">, Wrocław${seats}</span></span><b>Bilety</b></a>`);
  }

  function renderHeader() {
    const n = cartCount();
    const who = S.user ? S.user.name.split(' ')[0] : 'Konto';
    $('#top').innerHTML = `<div class="wrap top__row">
      <a class="brand" href="index.html" aria-label="Zrób Miejsce — strona główna"><svg class="brand__daisy" aria-hidden="true"><use href="#daisy"/></svg><span class="brand__name">Zrób Miejsce</span></a>
      <nav class="nav" aria-label="Główne">
        ${NAV.map(([href, label, pages]) => `<a href="${href}"${pages.includes(page) ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
      </nav>
      <div class="top__tools">
        <a class="tool" href="konto.html"${page === 'account' ? ' aria-current="page"' : ''}><svg aria-hidden="true"><use href="#i-user"/></svg><span class="tool__l">${esc(who)}</span></a>
        <a class="tool" href="koszyk.html" aria-label="Koszyk, produktów: ${n}"${page === 'cart' ? ' aria-current="page"' : ''}><svg aria-hidden="true"><use href="#i-bag"/></svg><span class="tool__l">Koszyk</span><b class="tool__n" data-n="${n}">${n}</b></a>
      </div>
    </div>`;
  }
  function renderFooter() {
    $('#foot').innerHTML = `<div class="wrap foot__grid">
      <div class="foot__brand">
        <svg class="foot__badge" aria-hidden="true"><use href="#badge"/></svg>
        <div class="foot__who"><p class="foot__name">Zrób Miejsce</p><p>Agnieszka Stojanowska<br>organizatorka przestrzeni, Wrocław</p></div>
      </div>
      <nav class="foot__nav" aria-label="Stopka">
        <a href="o-mnie.html">O mnie</a>
        <a href="oferta.html">Oferta</a>
        <a href="realizacje.html">Realizacje</a>
        <a href="test.html">Test: jaki masz bałagan?</a>
        <a href="sklep.html">Sklep</a>
        <a href="konto.html">Konto</a>
      </nav>
      <ul class="foot__reach">
        <li><a href="tel:+48600000000">600 000 000</a></li>
        <li><a href="mailto:hej@przyklad.pl">hej@przyklad.pl</a></li>
        <li><a href="https://www.instagram.com/zrob_miejsce/" target="_blank" rel="noopener">@zrob_miejsce</a></li>
      </ul>
      <p class="foot__c">© 2026 Zrób Miejsce · <a href="#regulamin" id="regulamin">Regulamin</a> · <a href="#polityka" id="polityka">Polityka prywatności</a> · płatności: Przelewy24, BLIK, karty · ikony: <a href="https://www.streamlinehq.com/" target="_blank" rel="noopener">Streamline</a>, licencja <a href="https://creativecommons.org/licenses/by/4.0/deed.pl" target="_blank" rel="noopener">CC BY 4.0</a></p>
    </div>
    <p class="foot__orn" aria-hidden="true"><svg><use href="#daisy-line"/></svg></p>
    <p class="foot__mega" aria-hidden="true">Zrób Miejsce</p>`;
  }

  // zaproszenie do rozmowy na końcu podstron, z jej twarzą
  function renderCta() {
    const slot = $('#cta');
    if (!slot) return;
    slot.outerHTML = `<section class="cta" aria-labelledby="cta-h"><div class="wrap"><div class="cta__in">
      <img class="cta__img" src="media/agnieszka-twarz.jpg" width="255" height="255" alt="Agnieszka Stojanowska">
      <div class="cta__text"><h2 id="cta-h">Umów rozmowę</h2><p>15 minut, bez zobowiązań. Opowiesz mi, co Cię przytłacza, a ja podpowiem, od czego zacząć.</p></div>
      <div class="cta__go"><a class="btn" href="kontakt.html">Napisz do mnie</a><p>albo zadzwoń: <a href="tel:+48600000000">600 000 000</a></p></div>
    </div></div></section>`;
  }

  // ---------- klocki ----------
  function cover(p) {
    return `<span class="cover cover--${p.color}" aria-hidden="true"><span class="cover__in">
      <span class="cover__top"><span>${TYPES[p.type]}</span><span>Zrób Miejsce</span></span>
      <span class="cover__t">${esc(p.title)}</span>
      <span class="cover__s">${esc(p.sub)}</span>
      ${p.type === 'bon' ? '' : `<span class="cover__by">${isMeet(p) ? 'prowadzi ' : ''}Agnieszka Stojanowska</span>`}
      <svg class="cover__logo"><use href="#badge"/></svg>
      ${p.slug === 'bon' ? '<span class="cover__stamp">Prezent</span>' : ''}
    </span></span>`;
  }
  const nextDate = p => p.dates.find(x => x.d >= today()) || p.dates[0];
  function card(p) {
    const inCart = S.cart.some(l => l.slug === p.slug);
    return `<li class="pc">
      <a class="pc__link" href="produkt.html?p=${p.slug}">${cover(p)}
        <span class="pc__type">${TYPES[p.type]}</span>
        <span class="pc__t">${esc(p.title)}</span>
        ${isMeet(p) ? `<span class="pc__when">Najbliżej: ${fmtDay(nextDate(p).d)}</span>` : ''}
      </a>
      <p class="pc__row"><span class="pc__price">${isBon(p) ? 'od ' : ''}${zl(p.price)}</span>${isMeet(p) || isBon(p)
        ? `<a class="pc__btn" href="produkt.html?p=${p.slug}">${isBon(p) ? 'Wybierz kwotę' : 'Wybierz termin'}</a>`
        : `<button class="pc__btn${inCart ? ' is-in' : ''}" type="button" data-add="${p.slug}">${inCart ? 'W koszyku' : 'Do koszyka'}</button>`}</p>
    </li>`;
  }
  const fileRow = (slug, amt) => {
    const p = bySlug[slug];
    return `<li class="dl__row"><span class="dl__img">${cover(p)}</span><span class="dl__t"><b>${esc(p.title)}${amt ? ` · ${zl(amt)}` : ''}</b><small>${TYPES[p.type]} · ${esc(p.file)}</small></span><a class="pc__btn" href="#pobierz" data-dl="${p.slug}">${isBon(p) ? 'Pobierz bon' : 'Pobierz PDF'}</a></li>`;
  };

  // kod biletu narysowany jak kod QR (makieta, nie da się go zeskanować)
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
    return `<svg class="qr" viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="Kod biletu"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#1d1f45"/></svg>`;
  }
  function ticket(item, order) {
    const p = bySlug[item.slug];
    const code = `${order.id}-${item.date.slice(5).replace('-', '')}`;
    return `<article class="ticket">
      <div class="ticket__main">
        <p class="ticket__k">${item.qty > 1 ? `Bilety · ${item.qty} osoby` : 'Bilet · 1 osoba'}</p>
        <h3 class="ticket__t">Miejsce na rozmowę</h3>
        <p class="ticket__s">Bałagan bez tabu</p>
        <p class="ticket__when"><b>${fmtDay(item.date)}</b>, ${p.time}<br>${esc(p.place)}</p>
      </div>
      <div class="ticket__stub">${qr(code)}<small>${code}</small></div>
    </article>`;
  }

  let toastTimer;
  function toast(msg, href, label) {
    let t = $('#toast');
    if (!t) {
      document.body.insertAdjacentHTML('beforeend', '<div class="toast" id="toast" role="status" aria-live="polite"></div>');
      t = $('#toast');
    }
    t.innerHTML = `<span>${esc(msg)}</span>${href ? `<a href="${href}">${label}</a>` : ''}`;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 3400);
  }

  function addToCart(slug, qty = 1, date = null, amt = null) {
    const p = bySlug[slug];
    const many = isMeet(p) || isBon(p);
    const line = S.cart.find(l => l.slug === slug && (l.date || null) === date && (l.amt || null) === amt);
    if (line) { if (many) line.qty = Math.min(line.qty + qty, 6); }
    else S.cart.push({ slug, qty: many ? qty : 1, date, amt });
    save();
    renderHeader();
    toast(`W koszyku: ${p.title}`, 'koszyk.html', 'Zobacz koszyk');
  }

  // kliknięcia działające na każdej stronie
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) {
      addToCart(add.dataset.add);
      add.classList.add('is-in');
      add.textContent = 'W koszyku';
      return;
    }
    const dl = e.target.closest('[data-dl]');
    if (dl) {
      e.preventDefault();
      toast(`Makieta: tu pobierze się PDF „${bySlug[dl.dataset.dl].title}”.`);
    }
  });

  // ---------- test: jaki jest Twój bałagan? ----------
  // Pomysł z clutterbug.me (test na start strony), ale rodzaje bałaganu, pytania i porady są własne.
  const KINDS = {
    zapas: {
      name: 'Na wszelki wypadek',
      short: 'Trzymasz rzeczy, bo kiedyś mogą się przydać. Zapasy rosną po cichu.',
      desc: 'Zatrzymujesz rzeczy, bo kiedyś mogą się przydać. To rozsądny odruch, tylko zapasy zajmują miejsce, w którym mogłoby toczyć się Twoje życie.',
      tips: ['Daj każdej kategorii limit: jedno pudełko na kable, jedna torba na torby.', 'Trzymaj zapasy w jednym miejscu, żeby widzieć, ile już masz.', 'Jeśli coś łatwo pożyczyć albo tanio kupić, możesz to spokojnie oddać.'],
      svc: { icon: 'p-dom', name: 'Jedno pomieszczenie', text: 'Razem przejrzymy zapasy i ustalimy, ile czego naprawdę potrzebujesz.', price: 'od 650 zł', href: 'oferta.html#dom' },
      product: 'jedna-szuflada',
    },
    sentyment: {
      name: 'Z sentymentem',
      short: 'Rzeczy niosą wspomnienia, więc każda decyzja waży.',
      desc: 'Rzeczy niosą dla Ciebie historie, więc każda decyzja waży więcej niż sam przedmiot. To nic złego. Wspomnienia potrzebują po prostu jednego, dobrego miejsca.',
      tips: ['Wybierz jedno pudło na pamiątki i trzymaj w nim to, co najważniejsze.', 'Zrób zdjęcie rzeczy, którą chcesz pamiętać, ale nie musisz mieć.', 'Zacznij od miejsc bez historii: łazienki, kuchni, szuflady z kablami.'],
      svc: { icon: 'p-dom', name: 'Jedna szuflada', text: 'Spokojny start razem ze mną, bez pośpiechu i bez wyrzucania na siłę.', price: '220 zł', href: 'oferta.html#dom' },
      product: 'miejsce-na-rozmowe',
    },
    pozniej: {
      name: 'Na później',
      short: 'Wiesz, co zrobić, tylko start zawsze wypada jutro.',
      desc: 'Wiesz, co zrobić, tylko start zawsze wypada jutro. Kupki „do decyzji” rosną po cichu, a każda kolejna przytłacza bardziej niż poprzednia.',
      tips: ['Nastaw minutnik na 15 minut i zrób tylko jedną półkę.', 'Przeglądaj kupkę „do decyzji” raz w tygodniu, o stałej porze.', 'Umów się z kimś na wspólne porządki. Przy drugiej osobie łatwiej zacząć.'],
      svc: { icon: 'p-online', name: 'Body doubling', text: 'Działasz Ty, a ja jestem obok, przez wideo albo u Ciebie. Łatwiej zacząć i nie przerwać.', price: 'od 90 zł', href: 'oferta.html#online' },
      product: '15-minut',
    },
    bieg: {
      name: 'W biegu',
      short: 'Rzeczy lądują tam, gdzie akurat stoisz, bo nie mają swojego miejsca.',
      desc: 'Masz dużo na głowie, a dom ledwo nadąża. Rzeczy lądują tam, gdzie akurat stoisz, bo nie mają swojego, oczywistego miejsca.',
      tips: ['Zrób przy drzwiach stałe miejsce na klucze, torbę i pocztę.', 'Wieczorem daj sobie 10 minut: wszystko wraca na swoje miejsce.', 'Zacznij od blatów. Mniej rzeczy na wierzchu to mniej odkładania.'],
      svc: { icon: 'p-online', name: 'Konsultacja online', text: 'W 45 minut ułożymy plan dla Twojego domu, który zrobisz w swoim tempie.', price: 'od 120 zł', href: 'oferta.html#online' },
      product: 'kuchnia',
    },
  };
  const QUESTIONS = [
    ['Masz wolne popołudnie i bałagan w szafie. Co robisz?', [
      ['bieg', 'Jakie wolne popołudnie?'],
      ['pozniej', 'Zabieram się za to… zaraz po kawie, praniu i jednym telefonie'],
      ['sentyment', 'Wyciągam wszystko i utykam przy pierwszym pudle ze zdjęciami'],
      ['zapas', 'Przekładam rzeczy z kąta w kąt, ale nic nie oddaję, bo się przyda'],
    ]],
    ['Co najtrudniej Ci oddać?', [
      ['sentyment', 'Prezenty i pamiątki, nawet te nietrafione'],
      ['zapas', 'Kable, słoiki i pudełka. Przecież się przydadzą'],
      ['pozniej', 'Wszystko, o czym mam zdecydować „kiedyś”'],
      ['bieg', 'Nic, tylko nigdy nie mam kiedy tego wywieźć'],
    ]],
    ['Gdzie u Ciebie rośnie największa kupka?', [
      ['zapas', 'W piwnicy i na pawlaczu, na zapas'],
      ['bieg', 'Przy drzwiach: torby, klucze i poczta'],
      ['sentyment', 'W szufladzie z kartkami, biletami i pamiątkami'],
      ['pozniej', 'Na krześle w sypialni'],
    ]],
    ['Ktoś bliski mówi: „oddaj to, nie używasz tego od lat”. A Ty?', [
      ['pozniej', 'Masz rację, oddam w przyszłym tygodniu'],
      ['sentyment', 'Ale to jeszcze po babci…'],
      ['bieg', 'Zgoda, tylko kiedy mam to zawieźć?'],
      ['zapas', 'A jak będę tego potrzebować?'],
    ]],
    ['Co mówią o Twoim domu bliscy?', [
      ['bieg', 'Że rzadko Cię w nim zastają'],
      ['zapas', 'Że w razie apokalipsy przetrwamy u Ciebie'],
      ['pozniej', 'Że wszystko jest tu „w trakcie”'],
      ['sentyment', 'Że to muzeum rodzinnych historii'],
    ]],
    ['Co by Ci teraz najbardziej pomogło?', [
      ['sentyment', 'Ktoś, kto pomoże wybrać, co zatrzymać'],
      ['bieg', 'System, który działa, nawet kiedy nie mam czasu'],
      ['zapas', 'Jasna zasada, ile czego trzymać'],
      ['pozniej', 'Ktoś obok, kiedy wreszcie się za to zabieram'],
    ]],
  ];
  const myKind = () => (S.quiz && KINDS[S.quiz.k] ? S.quiz : null);

  function quiz() {
    const box = $('#quiz'), keys = Object.keys(KINDS), N = QUESTIONS.length;
    let step = 0, picks = [], busy = false;
    $('#types').innerHTML = keys.map(k => `<li class="type">${ico(`t-${k}`)}<h3>${KINDS[k].name}</h3><p>${KINDS[k].short}</p></li>`).join('');

    const bar = n => `<div class="quiz__bar" role="progressbar" aria-label="Postęp testu" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${n}"><span style="width:${(n / N) * 100}%"></span></div>`;
    const settle = sel => {
      if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' });
      $(sel, box).focus({ preventScroll: true });
    };

    function ask() {
      const [q, answers] = QUESTIONS[step];
      box.innerHTML = `<div class="quiz__step">
        <p class="quiz__count">Pytanie ${step + 1} z ${N}</p>
        ${bar(step)}
        <h2 class="quiz__q" tabindex="-1">${q}</h2>
        <div class="quiz__answers">${answers.map(([k, t], i) => `<button class="ans${picks[step] === k ? ' is-on' : ''}" type="button" data-k="${k}" data-l="${'ABCD'[i]}">${t}</button>`).join('')}</div>
        ${step ? '<p class="quiz__foot"><button class="link link--btn" type="button" data-go="back">Wstecz</button></p>' : ''}
      </div>`;
      settle('.quiz__q');
    }

    function finish() {
      const count = Object.fromEntries(keys.map(k => [k, 0]));
      picks.forEach(k => { count[k] += 1; });
      const top = Math.max(...Object.values(count));
      const tied = keys.filter(k => count[k] === top);
      const k = tied.includes(picks[N - 1]) ? picks[N - 1] : tied[0];
      // tyle samo odpowiedzi = ten sam procent, nawet jeśli suma wyjdzie 101
      const mix = keys.map(x => [x, Math.round((count[x] * 100) / N)]);
      S.quiz = { k, mix: mix.sort((a, b) => b[1] - a[1] || keys.indexOf(a[0]) - keys.indexOf(b[0])) };
      save();
      history.replaceState(null, '', '#wynik');
      result(S.quiz);
    }

    function result(r) {
      const K = KINDS[r.k], p = bySlug[K.product];
      box.innerHTML = `<div class="res">
        <div class="res__head">${ico(`t-${r.k}`, 'res__i')}<div><p class="res__k">Twój bałagan jest</p><h2 class="res__t" tabindex="-1">„${K.name}”</h2></div></div>
        <p class="res__desc">${K.desc}</p>
        <div class="res__cols">
          <div><h3 class="res__h">Twój mix</h3><ul class="mix">${r.mix.map(([x, v]) => `<li><span>${KINDS[x].name}</span><span class="mix__bar"><i style="width:${v}%"></i></span><b>${v}%</b></li>`).join('')}</ul></div>
          <div><h3 class="res__h">${ico('i-pomysl')}Od czego zacząć już dziś</h3><ol class="tips">${K.tips.map(t => `<li>${t}</li>`).join('')}</ol></div>
        </div>
        <h3 class="res__h res__h--help">Z czym mogę Ci pomóc</h3>
        <div class="res__help">
          <a class="svc" href="${K.svc.href}">${ico(K.svc.icon)}<span class="svc__k">Usługa</span><b>${K.svc.name}</b><span class="svc__t">${K.svc.text}</span><em>${K.svc.price}</em></a>
          <ul class="products res__prod">${card(p)}</ul>
        </div>
        <div class="btns res__end"><a class="btn" href="kontakt.html">Umów rozmowę ze mną</a><button class="link link--btn" type="button" data-go="start">Zrób test jeszcze raz</button></div>
        <p class="res__note">Wynik zapisał się tylko w tej przeglądarce. Jeśli napiszesz do mnie, możesz go dołączyć do zgłoszenia.</p>
      </div>`;
      settle('.res__t');
    }

    box.addEventListener('click', e => {
      const a = e.target.closest('.ans'), go = e.target.closest('[data-go]');
      if (a && !busy) {
        busy = true;
        picks[step] = a.dataset.k;
        $$('.ans', box).forEach(b => b.classList.toggle('is-on', b === a));
        setTimeout(() => { busy = false; step += 1; if (step < N) ask(); else finish(); }, 180);
      } else if (go && go.dataset.go === 'start') {
        step = 0;
        picks = [];
        history.replaceState(null, '', location.pathname);
        ask();
      } else if (go && go.dataset.go === 'back' && step > 0) {
        step -= 1;
        ask();
      }
    });
    if (location.hash === '#wynik' && myKind()) result(myKind());
  }

  // ---------- v4: mieszkanie jako mapa strony ----------
  // Kolejność jak w legendzie: od salonu, gdzie wita Agnieszka, do drzwi, czyli kontaktu.
  const ROOMS = [
    { k: 'salon', room: 'Salon', to: 'O mnie', text: 'Kim jestem i jak pracuję: bez oceniania, w Twoim tempie.', meta: 'poznajmy się', href: 'o-mnie.html' },
    { k: 'kuchnia', room: 'Kuchnia', to: 'Oferta dla domu', text: 'Szuflada, kuchnia, szafa, cały dom albo przeprowadzka.', meta: 'od 220 zł', href: 'oferta.html#dom' },
    { k: 'biuro', room: 'Biuro', to: 'Dla firm', text: 'Biuro, zaplecze gastronomii, magazyn i przeprowadzka firmy.', meta: 'wycena', href: 'oferta.html#firmy' },
    { k: 'laptop', room: 'Laptop', to: 'Online', text: 'Body doubling i konsultacja przez wideo, skądkolwiek jesteś.', meta: 'od 90 zł', href: 'oferta.html#online' },
    { k: 'sypialnia', room: 'Sypialnia', to: 'Realizacje', text: 'Szafy, garderoby i kuchnie przed i po, prosto z Instagrama.', meta: 'przed i po', href: 'realizacje.html' },
    { k: 'regal', room: 'Regał', to: 'Sklep', text: 'E-booki, checklisty i bilety na „Miejsce na rozmowę”.', meta: 'od 15 zł', href: 'sklep.html' },
    { k: 'lazienka', room: 'Łazienka', to: 'Test', text: 'Spójrz w lustro: jaki jest Twój bałagan? 6 pytań i porady.', meta: '2 min', href: 'test.html' },
    { k: 'przedpokoj', room: 'Przedpokój', to: 'Kontakt', text: 'Zapukaj. Pierwsza rozmowa trwa 15 minut i do niczego nie zobowiązuje.', meta: '15 min', href: 'kontakt.html' },
  ];
  const byRoom = Object.fromEntries(ROOMS.map(r => [r.k, r]));

  // plan w viewBox 720×540: pola pokoi i dwóch przedmiotów, ściany, drzwi, okna, meble, podpisy
  const HOT = {
    salon: '<rect x="20" y="20" width="276" height="276"/>',
    kuchnia: '<rect x="304" y="20" width="192" height="176"/>',
    lazienka: '<rect x="504" y="20" width="196" height="176"/>',
    przedpokoj: '<rect x="304" y="204" width="396" height="92"/>',
    sypialnia: '<rect x="20" y="304" width="276" height="216"/>',
    biuro: '<rect x="304" y="304" width="396" height="216"/>',
    regal: '<rect x="18" y="56" width="46" height="192" rx="3"/>',
    laptop: '<rect x="504" y="468" width="76" height="48" rx="4"/>',
  };
  const OBJECTS = ['regal', 'laptop'];
  const WALLS = 'M704 214V16H16V524H704V286M300 16V210M300 262V524M300 200H330M378 200H540M584 200H704M500 16V200M16 300H196M244 300H340M388 300H704';
  const PLAN_ART = `
    <g class="p-win"><rect x="80" y="11" width="150" height="10"/><rect x="330" y="11" width="120" height="10"/><rect x="610" y="11" width="70" height="10"/><rect x="80" y="519" width="140" height="10"/><rect x="460" y="519" width="170" height="10"/></g>
    <rect class="p-drawer" x="308" y="24" width="32" height="32"/>
    <g class="p-f">
      <rect x="24" y="62" width="32" height="180" rx="2"/><path d="M24 107H56M24 152H56M24 197H56"/>
      <path d="M30 68v14M35 68v16M40 68v12M45 68v15M50 68v13M30 113v15M35 113v12M41 113v16M47 113v13M30 158v13M36 158v16M42 158v12M48 158v14M30 203v16M35 203v13M40 203v15M46 203v12"/>
      <rect x="86" y="236" width="150" height="54" rx="9"/><path d="M86 278H236M100 236V290M222 236V290"/>
      <rect x="110" y="122" width="92" height="40" rx="4"/>
      <rect x="232" y="112" width="52" height="54" rx="10"/><rect x="240" y="120" width="36" height="34" rx="6"/>
      <circle cx="266" cy="48" r="15"/><path d="M266 33V63M251 48H281M255 37L277 59M277 37L255 59"/>
      <rect x="306" y="22" width="190" height="36"/><path d="M342 22V58M378 22V58M414 22V58M450 22V58M316 48H332"/>
      <circle cx="389" cy="33" r="5"/><circle cx="403" cy="33" r="5"/><circle cx="389" cy="47" r="4"/><circle cx="403" cy="47" r="4"/>
      <rect x="458" y="58" width="38" height="92"/><rect x="463" y="74" width="28" height="34" rx="5"/>
      <rect x="590" y="22" width="108" height="52" rx="18"/><rect x="598" y="30" width="92" height="36" rx="14"/>
      <ellipse cx="672" cy="162" rx="12" ry="15"/><rect x="686" y="150" width="12" height="24" rx="2"/>
      <rect x="508" y="104" width="44" height="32" rx="9"/><circle cx="530" cy="120" r="4"/>
      <rect x="420" y="268" width="112" height="26"/><path d="M448 268V294M476 268V294M504 268V294"/>
      <circle cx="590" cy="289" r="4"/><circle cx="610" cy="289" r="4"/><circle cx="630" cy="289" r="4"/>
      <rect x="662" y="226" width="32" height="54" rx="3" stroke-dasharray="3 3"/>
      <rect x="22" y="352" width="126" height="138" rx="4"/><rect x="27" y="358" width="30" height="58" rx="7"/><rect x="27" y="426" width="30" height="58" rx="7"/><path d="M76 352V490"/>
      <rect x="22" y="318" width="34" height="28" rx="3"/><rect x="22" y="494" width="34" height="24" rx="3"/>
      <rect x="252" y="326" width="42" height="190"/><path d="M252 389H294M252 452H294M262 352V364M262 415V427M262 478V490"/>
      <rect x="440" y="474" width="210" height="44"/>
      <rect x="516" y="480" width="52" height="26" rx="3"/><path d="M516 510H568M522 487H562M522 493H562M522 499H562"/>
      <circle cx="542" cy="446" r="18"/><path d="M526 432Q542 422 558 432"/>
      <rect x="664" y="318" width="34" height="140"/><path d="M664 346H698M664 374H698M664 402H698M664 430H698"/>
      <circle cx="334" cy="486" r="15"/><path d="M334 471V501M319 486H349"/>
    </g>
    <g class="p-dr">
      <path d="M704 286H632A72 72 0 0 1 704 214"/><path d="M300 210H248A52 52 0 0 0 300 262"/><path d="M330 200V152A48 48 0 0 1 378 200"/>
      <path d="M540 200V156A44 44 0 0 1 584 200"/><path d="M244 300V348A48 48 0 0 1 196 300"/><path d="M340 300V348A48 48 0 0 0 388 300"/>
    </g>
    <path class="p-w" d="${WALLS}"/>
    <g class="p-lb"><text x="150" y="84">SALON</text><text x="400" y="110">KUCHNIA</text><text x="612" y="112">ŁAZIENKA</text><text x="480" y="238">PRZEDPOKÓJ</text><text x="200" y="420">SYPIALNIA</text><text x="500" y="384">BIURO</text></g>
    <g class="p-nt"><text x="150" y="105">o mnie</text><text x="400" y="132">oferta dla domu</text><text x="612" y="134">test</text><text x="480" y="259">kontakt</text><text x="200" y="442">przed i po</text><text x="500" y="406">dla firm</text><text x="611" y="462">online</text><text x="44" y="268">sklep</text></g>
    <use class="p-spark" href="#spark" x="556" y="86" width="14" height="18"/>`;
  const PIN = `
    <g class="p-pin">
      <defs><clipPath id="pin-clip"><circle cx="161" cy="258" r="28"/></clipPath></defs>
      <path class="p-bubble" d="M88 168H234A13 13 0 0 1 247 181V193A13 13 0 0 1 234 206H173L161 218L149 206H88A13 13 0 0 1 75 193V181A13 13 0 0 1 88 168Z"/>
      <text class="p-bubble-t" x="161" y="194">Cześć, oprowadzę Cię!</text>
      <circle cx="161" cy="258" r="35" fill="#fff"/><circle cx="161" cy="258" r="32" fill="none" stroke="#E787B2" stroke-width="2"/>
      <image href="media/agnieszka-twarz.jpg" x="133" y="230" width="56" height="56" clip-path="url(#pin-clip)" preserveAspectRatio="xMidYMid slice"/>
    </g>`;
  function planSVG() {
    const hot = [...ROOMS].sort((a, b) => OBJECTS.includes(a.k) - OBJECTS.includes(b.k))
      .map(r => `<a class="hot hot--${r.k}${OBJECTS.includes(r.k) ? ' hot--obj' : ''}" href="${r.href}" data-k="${r.k}" tabindex="-1">${HOT[r.k]}</a>`).join('');
    return `<svg class="plan2__svg" viewBox="0 0 720 540">${hot}<g class="p-art">${PLAN_ART}${PIN}</g></svg>`;
  }
  // mały plan do paska „Jesteś tu” na podstronach
  // przedmiot (regał) jest na małym planie za mały, więc podświetla się też pokój, w którym stoi
  const ROOM_OF = { regal: 'salon', laptop: 'biuro' };
  const miniPlan = k => `<svg class="here__plan" viewBox="0 0 720 540" aria-hidden="true">${ROOM_OF[k] ? HOT[ROOM_OF[k]].replace('<rect', '<rect class="here__room"') : ''}${HOT[k].replace('<rect', '<rect class="here__on"')}<path class="here__w" d="${WALLS}"/></svg>`;
  const HERE = { about: 'salon', offer: 'kuchnia', work: 'sypialnia', quiz: 'lazienka', contact: 'przedpokoj', shop: 'regal', product: 'regal' };
  function renderHere() {
    const k = HERE[page], meta = $('.meta');
    if (!k || !meta || !meta.lastElementChild) return;
    meta.lastElementChild.outerHTML = `<a class="here" href="index.html" title="Wróć na plan mieszkania">${miniPlan(k)}<span>Jesteś tu: ${byRoom[k].room.toLowerCase()}</span></a>`;
  }

  // ---------- strona główna: plan, legenda i podpis pod planem ----------
  function home() {
    const map = $('#mapa'), plan = $('#plan'), legend = $('#legend'), cap = $('#plan-cap');
    const touch = matchMedia('(hover: none)').matches;
    plan.innerHTML = planSVG();
    legend.innerHTML = ROOMS.map(r => `<li><a href="${r.href}" data-k="${r.k}"><span class="lg__room">${r.room}</span><span class="lg__to">${r.to}</span><span class="lg__meta">${r.meta}</span></a></li>`).join('');
    const hint = touch ? 'Dotknij pokoju, a powiem, co w nim robię.' : 'Najedź na pokój, a powiem, co w nim robię.';
    let on = null;
    const set = k => {
      on = k;
      $$('[data-k]', map).forEach(el => el.classList.toggle('is-on', el.dataset.k === k));
      const r = byRoom[k];
      cap.innerHTML = r
        ? `<b>${r.room}</b><span class="map__cap-t">${r.text}</span><a class="map__go" href="${r.href}">${r.to}</a>`
        : `<span class="map__cap-t">${hint}</span>`;
    };
    set(null);
    map.addEventListener('mouseover', e => { const t = e.target.closest('[data-k]'); if (t) set(t.dataset.k); });
    map.addEventListener('focusin', e => { const t = e.target.closest('[data-k]'); if (t) set(t.dataset.k); });
    $('.map__grid', map).addEventListener('mouseleave', () => set(null));
    // na telefonie pierwsze dotknięcie pokazuje pokój, drugie otwiera podstronę
    plan.addEventListener('click', e => {
      const t = e.target.closest('[data-k]');
      if (t && touch && on !== t.dataset.k) { e.preventDefault(); set(t.dataset.k); }
    });
  }

  // ---------- oferta: plan mieszkania podświetla to, czego dotyczy usługa ----------
  function offer() {
    const plan = $('#plan'), list = $('#dom-list'), rows = $$('[data-zone]', list);
    const set = z => {
      plan.dataset.on = z;
      rows.forEach(r => r.classList.toggle('is-on', r.dataset.zone === z));
    };
    rows.forEach(r => {
      r.addEventListener('mouseenter', () => set(r.dataset.zone));
      r.addEventListener('click', () => set(r.dataset.zone));
    });
    list.addEventListener('mouseleave', () => set('szuflada'));
    set('szuflada');
  }

  // ---------- kontakt ----------
  function contact() {
    const r = myKind();
    if (r) {
      $('#quizhint-t').textContent = `Dołącz wynik testu: „${KINDS[r.k].name}”. Od razu będę wiedziała, od czego zacząć.`;
      $('#quizhint').hidden = false;
    }
    contactForm();
  }

  function contactForm() {
    const form = $('#form'), done = $('#done'), company = $('#company-fld');
    form.addEventListener('change', e => {
      const t = e.target;
      if (t.name === 'who') {
        company.hidden = t.value !== 'firma';
        if (!company.hidden) company.querySelector('input').focus();
      }
      if (t.name === 'space') $('#err-space').hidden = true;
    });
    form.addEventListener('input', e => e.target.classList.remove('is-bad'));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = [];
      const spaces = $$('input[name="space"]:checked', form);
      $('#err-space').hidden = spaces.length > 0;
      if (!spaces.length) bad.push($('#spaces input'));
      ['name', 'reach'].forEach(n => {
        const el = form.elements[n];
        const ok = el.value.trim().length > 1;
        el.classList.toggle('is-bad', !ok);
        if (!ok) bad.push(el);
      });
      const consent = form.elements.ok;
      if (!consent.checked) bad.push(consent);
      const err = $('#err-main');
      err.hidden = bad.length === 0;
      err.textContent = bad.length === 1 && !consent.checked ? 'Zaznacz zgodę na kontakt, żebym mogła odpisać.' : 'Uzupełnij zaznaczone pola.';
      if (bad.length) { bad[0].focus(); return; }
      const name = form.elements.name.value.trim().split(/\s+/)[0];
      $('#done-name').textContent = name ? `, ${name}` : '';
      form.hidden = true;
      done.hidden = false;
      done.focus();
    });
    $('#again').addEventListener('click', () => {
      form.reset();
      company.hidden = true;
      done.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });
  }

  // ---------- sklep ----------
  function shop() {
    const list = $('#products'), chips = $$('#filter .chip');
    const draw = k => {
      list.innerHTML = PRODUCTS.filter(p => !k || p.type === k).map(card).join('');
      chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.k === k)));
    };
    const start = new URLSearchParams(location.search).get('k') || '';
    draw(TYPES[start] ? start : '');
    chips.forEach(c => c.addEventListener('click', () => {
      draw(c.dataset.k);
      history.replaceState(null, '', c.dataset.k ? `?k=${c.dataset.k}` : location.pathname);
    }));
  }

  // ---------- produkt ----------
  function product() {
    const p = bySlug[new URLSearchParams(location.search).get('p')] || PRODUCTS[0];
    const meet = isMeet(p), bon = isBon(p), many = meet || bon;
    document.title = `${p.title} — Sklep Zrób Miejsce`;
    const box = $('#pd');
    box.innerHTML = `
      <div class="pd__cover">${cover(p)}</div>
      <div class="pd__info">
        <p class="pd__type">${TYPES[p.type]}</p>
        <h1 class="pd__t">${esc(p.title)}</h1>
        <p class="pd__s">${esc(p.sub)}</p>
        <p class="pd__price" id="pd-price">${zl(p.price)}${meet ? ' <small>za osobę</small>' : ''}</p>
        <p class="pd__desc">${esc(p.desc)}</p>
        ${meet ? `<fieldset class="dates"><legend>Termin</legend>${p.dates.map((x, i) => `
          <label class="date${x.left <= 5 ? ' is-few' : ''}"><input type="radio" name="date" value="${x.d}"${i === 0 ? ' checked' : ''}><span><b>${fmtDay(x.d)}, ${p.time}</b><small>${x.left < x.of ? `zostało ${x.left} z ${x.of} miejsc` : `${x.of} wolnych miejsc`}</small></span></label>`).join('')}
        </fieldset>` : ''}
        ${bon ? `<fieldset class="dates"><legend>Kwota</legend>${p.amounts.map(([a, what], i) => `
          <label class="date"><input type="radio" name="amt" value="${a}"${i === 0 ? ' checked' : ''}><span><b>${zl(a)}</b><small>${what}</small></span></label>`).join('')}
        </fieldset>` : ''}
        <div class="pd__buy">
          ${many ? `<div class="qty" role="group" aria-label="${meet ? 'Liczba biletów' : 'Liczba bonów'}"><button type="button" data-q="-1" aria-label="Mniej">−</button><output id="q" aria-live="polite">1</output><button type="button" data-q="1" aria-label="Więcej">+</button></div>` : ''}
          <button class="btn" type="button" id="buy">${meet ? 'Dodaj bilet do koszyka' : bon ? 'Dodaj bon do koszyka' : 'Do koszyka'}</button>
          ${meet ? '' : '<span class="pd__instant">Pobierzesz od razu po płatności.</span>'}
        </div>
        <h2 class="pd__h">${meet ? 'Na spotkaniu' : bon ? 'Warto wiedzieć' : 'W środku'}</h2>
        <ul class="pd__list">${p.inside.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <p class="pd__meta">${meet ? `${p.time} · ${esc(p.place)}` : `${esc(p.file)}. Plik dostaniesz od razu po płatności: na maila i na konto.`}</p>
      </div>`;
    let qty = 1;
    const chosen = () => meet ? $('input[name="date"]:checked', box).value : null;
    const seats = () => (meet ? (p.dates.find(x => x.d === chosen()) || { left: 6 }).left : 6);
    const amount = () => (bon ? Number($('input[name="amt"]:checked', box).value) : null);
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-q]');
      if (!b) return;
      qty = Math.max(1, Math.min(Math.min(6, seats()), qty + Number(b.dataset.q)));
      $('#q').textContent = qty;
    });
    box.addEventListener('change', () => {
      if (meet) { qty = Math.min(qty, seats()); $('#q').textContent = qty; }
      if (bon) $('#pd-price').textContent = zl(amount());
    });
    $('#buy').addEventListener('click', () => addToCart(p.slug, qty, chosen(), amount()));
  }

  // ---------- koszyk ----------
  function cart() {
    const box = $('#cart');
    const draw = () => {
      if (!S.cart.length) {
        box.innerHTML = '<div class="empty"><p>Koszyk jest pusty.</p><a class="btn" href="sklep.html">Przejdź do sklepu</a></div>';
        return;
      }
      const total = cartTotal();
      box.innerHTML = `<div class="cart">
        <ul class="lines">${S.cart.map((l, i) => {
          const p = bySlug[l.slug];
          return `<li class="line">
            <a class="line__img" href="produkt.html?p=${p.slug}" tabindex="-1">${cover(p)}</a>
            <div class="line__main"><a class="line__t" href="produkt.html?p=${p.slug}">${esc(p.title)}</a><p class="line__s">${isMeet(p) ? `Bilet · ${fmtDay(l.date)}, ${p.time}` : isBon(p) ? `${zl(l.amt)} · ${esc(p.file)}` : `${TYPES[p.type]} · ${esc(p.file)}`}</p></div>
            ${isMeet(p) || isBon(p) ? `<div class="qty qty--sm" role="group" aria-label="Liczba"><button type="button" data-i="${i}" data-q="-1" aria-label="Mniej">−</button><output>${l.qty}</output><button type="button" data-i="${i}" data-q="1" aria-label="Więcej">+</button></div>` : '<span></span>'}
            <span class="line__p">${zl(unit(l) * l.qty)}</span>
            <button class="line__x" type="button" data-rm="${i}" aria-label="Usuń: ${esc(p.title)}">×</button>
          </li>`;
        }).join('')}</ul>
        <aside class="sum" aria-label="Podsumowanie">
          <p class="sum__row"><span>Produkty (${cartCount()})</span><span>${zl(total)}</span></p>
          <p class="sum__row sum__row--total"><span>Razem</span><b class="sum__total">${zl(total)}</b></p>
          <a class="btn btn--wide" href="kasa.html">Przejdź do płatności</a>
          <p class="sum__note">Pliki i bilety dostaniesz od razu po płatności: na maila i na konto.</p>
        </aside>
      </div>`;
    };
    box.addEventListener('click', e => {
      const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
      if (q) {
        const l = S.cart[+q.dataset.i];
        const left = ((bySlug[l.slug].dates || []).find(x => x.d === l.date) || { left: 6 }).left;
        l.qty = Math.max(1, Math.min(Math.min(6, left), l.qty + Number(q.dataset.q)));
      } else if (rm) S.cart.splice(+rm.dataset.rm, 1);
      else return;
      save();
      renderHeader();
      draw();
    });
    draw();
  }

  // ---------- płatność ----------
  function checkout() {
    const box = $('#checkout');
    if (!S.cart.length) {
      box.innerHTML = '<div class="empty"><p>Koszyk jest pusty, więc nie ma za co płacić.</p><a class="btn" href="sklep.html">Przejdź do sklepu</a></div>';
      return;
    }
    const total = cartTotal();
    const digital = S.cart.some(l => !isMeet(bySlug[l.slug]));
    const methods = [['blik', 'BLIK', 'kod z aplikacji banku'], ['p24', 'Szybki przelew', 'Przelewy24, wszystkie banki'], ['card', 'Karta', 'Visa, Mastercard'], ['wallet', 'Apple Pay, Google Pay', 'portfel w telefonie']];
    box.innerHTML = `<div class="co">
      <form class="co__form" id="co" novalidate>
        <section class="co__step">
          <h2>1. Twoje dane</h2>
          ${S.user
            ? `<p class="co__who">Kupujesz jako <b>${esc(S.user.name)}</b> (${esc(S.user.email)}). Zakup trafi do historii na koncie.</p>`
            : `<p class="co__who">Masz konto? <a href="konto.html?next=kasa.html">Zaloguj się</a>, a zakup trafi do historii. Możesz też kupić bez konta.</p>
               <div class="row2">
                 <label class="fld"><span>Imię</span><input class="in" name="name" autocomplete="given-name"></label>
                 <label class="fld"><span>E-mail</span><input class="in" name="email" type="email" autocomplete="email"></label>
               </div>
               <label class="consent"><input type="checkbox" name="create"><span>Załóż mi konto na ten adres. Hasło ustawię z linku w mailu.</span></label>`}
        </section>
        <section class="co__step">
          <h2>2. Płatność</h2>
          <div class="pay">${methods.map(([v, t, s], i) => `<label class="pm"><input type="radio" name="pm" value="${v}"${i === 0 ? ' checked' : ''}><span class="pm__in"><b>${t}</b><small>${s}</small></span></label>`).join('')}</div>
          <label class="fld blik" id="blik"><span>Kod BLIK</span><input class="in in--code" name="blik" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000"></label>
          <p class="co__hint" id="pm-hint" hidden>Po kliknięciu „Zapłać” przejdziesz do bramki płatności i wrócisz tutaj.</p>
        </section>
        <section class="co__step">
          <h2>3. Zgody</h2>
          <label class="consent"><input type="checkbox" name="terms"><span>Akceptuję <a href="#regulamin">regulamin sklepu</a>.</span></label>
          ${digital ? '<label class="consent"><input type="checkbox" name="now"><span>Chcę dostać pliki od razu. Wiem, że wtedy nie mogę odstąpić od umowy.</span></label>' : ''}
        </section>
        <p class="err" id="co-err" hidden></p>
        <button class="btn btn--wide" type="submit">Zapłać ${zl(total)}</button>
      </form>
      <aside class="co__sum" aria-label="Twoje zamówienie">
        <h2>Twoje zamówienie</h2>
        <ul>${S.cart.map(l => {
          const p = bySlug[l.slug];
          return `<li><span>${esc(p.title)}${l.amt ? ` ${zl(l.amt)}` : ''}${l.qty > 1 ? ` × ${l.qty}` : ''}${l.date ? `<small>${fmtDay(l.date)}</small>` : ''}</span><b>${zl(unit(l) * l.qty)}</b></li>`;
        }).join('')}</ul>
        <p class="sum__row sum__row--total"><span>Razem</span><b class="sum__total">${zl(total)}</b></p>
      </aside>
    </div>`;

    const f = $('#co');
    f.addEventListener('change', e => {
      if (e.target.name !== 'pm') return;
      $('#blik').hidden = e.target.value !== 'blik';
      $('#pm-hint').hidden = e.target.value === 'blik';
    });
    f.addEventListener('input', e => e.target.classList.remove('is-bad'));
    f.addEventListener('submit', e => {
      e.preventDefault();
      const errs = [];
      let name, email;
      if (S.user) ({ name, email } = S.user);
      else {
        name = f.elements.name.value.trim();
        email = f.elements.email.value.trim();
        if (name.length < 2) errs.push([f.elements.name, 'Wpisz imię.']);
        if (!emailOk(email)) errs.push([f.elements.email, 'Wpisz poprawny e-mail.']);
      }
      const pm = f.elements.pm.value;
      if (pm === 'blik' && !/^\d{3}\s?\d{3}$/.test(f.elements.blik.value.trim())) errs.push([f.elements.blik, 'Wpisz 6 cyfr kodu BLIK.']);
      if (!f.elements.terms.checked) errs.push([f.elements.terms, 'Zaakceptuj regulamin.']);
      if (f.elements.now && !f.elements.now.checked) errs.push([f.elements.now, 'Potwierdź, że chcesz dostać pliki od razu.']);
      errs.forEach(([el]) => el.classList.contains('in') && el.classList.add('is-bad'));
      const err = $('#co-err');
      err.hidden = !errs.length;
      if (errs.length) { err.textContent = errs.map(x => x[1]).join(' '); errs[0][0].focus(); return; }
      pay({ name, email, pm, create: !S.user && f.elements.create.checked });
    });
  }

  function pay({ name, email, pm, create }) {
    $('#paying-t').textContent = pm === 'blik' ? 'Potwierdź płatność w aplikacji banku…' : 'Łączę z bramką płatności…';
    $('#paying').hidden = false;
    setTimeout(() => {
      const t = today();
      const id = `ZM-${t.slice(2, 4)}${t.slice(5, 7)}-${Math.floor(1000 + Math.random() * 9000)}`;
      if (create) S.user = { name, email };
      S.orders.unshift({
        id, date: t, name, email, pm,
        items: S.cart.map(l => ({ slug: l.slug, qty: l.qty, date: l.date || null, amt: l.amt || null, price: unit(l) })),
        total: cartTotal(),
      });
      S.cart = [];
      save();
      location.href = `zamowienie.html?id=${id}`;
    }, 1600);
  }

  // ---------- po zakupie ----------
  function order() {
    const box = $('#order');
    const id = new URLSearchParams(location.search).get('id');
    const o = S.orders.find(x => x.id === id);
    if (!o) {
      box.innerHTML = '<h1 class="h1--page">Nie ma takiego zamówienia</h1><p class="sub">W tej przeglądarce nie widzę tego zamówienia.</p><p class="ok__next"><a class="btn" href="sklep.html">Przejdź do sklepu</a></p>';
      return;
    }
    const files = o.items.filter(l => !isMeet(bySlug[l.slug]));
    const tickets = o.items.filter(l => isMeet(bySlug[l.slug]));
    const onAccount = S.user && S.user.email === o.email;
    box.innerHTML = `
      <h1 class="h1--page">Dziękuję za zakup!</h1>
      <p class="sub">Zamówienie <b>${o.id}</b> z ${fmtDate(o.date)} jest opłacone (${PAY[o.pm]}). Potwierdzenie wysłałam na <b>${esc(o.email)}</b>.</p>
      ${files.length ? `<h2 class="ok__h">Twoje pliki</h2><ul class="dl">${files.map(l => fileRow(l.slug, l.amt)).join('')}</ul>` : ''}
      ${tickets.length ? `<h2 class="ok__h">Twoje bilety</h2><div class="tickets">${tickets.map(l => ticket(l, o)).join('')}</div>` : ''}
      <p class="ok__next">${onAccount ? 'Wszystko masz też na <a href="konto.html">swoim koncie</a>.' : 'Chcesz mieć pliki i bilety w jednym miejscu? <a href="konto.html">Załóż konto</a> na ten sam adres.'}</p>
      <a class="link" href="sklep.html">Wróć do sklepu</a>`;
  }

  // ---------- konto ----------
  function seedDemo() {
    const email = 'ola@przyklad.pl';
    S.user = { name: 'Ola', email };
    if (!S.orders.some(o => o.email === email)) {
      S.orders.push(
        { id: 'ZM-2611-5307', date: '2026-11-21', name: 'Ola', email, pm: 'p24', total: 60, items: [{ slug: 'miejsce-na-rozmowe', qty: 1, date: '2026-12-11', price: 60 }] },
        { id: 'ZM-2611-4821', date: '2026-11-12', name: 'Ola', email, pm: 'blik', total: 58, items: [{ slug: '15-minut', qty: 1, date: null, price: 19 }, { slug: 'jedna-szuflada', qty: 1, date: null, price: 39 }] },
      );
    }
    save();
  }

  function account() {
    const box = $('#account');
    const next = new URLSearchParams(location.search).get('next');
    const go = () => { location.href = next === 'kasa.html' ? 'kasa.html' : 'konto.html'; };
    const fail = (f, msg) => { const e = $('.err', f); e.textContent = msg; e.hidden = false; };

    if (!S.user) {
      box.innerHTML = `
        <h1 class="h1--page">Konto</h1>
        <p class="sub">Na koncie masz historię zakupów, pliki do pobrania i bilety na spotkania.</p>
        <div class="auth">
          <form id="login" novalidate>
            <h2>Zaloguj się</h2>
            <label class="fld"><span>E-mail</span><input class="in" name="email" type="email" autocomplete="email"></label>
            <label class="fld"><span>Hasło</span><input class="in" name="pass" type="password" autocomplete="current-password"></label>
            <p class="err" hidden></p>
            <button class="btn btn--wide" type="submit">Zaloguj się</button>
            <button class="link link--btn auth__demo" type="button" id="demo">Wejdź na konto demo</button>
          </form>
          <form id="register" novalidate>
            <h2>Załóż konto</h2>
            <label class="fld"><span>Imię</span><input class="in" name="name" autocomplete="given-name"></label>
            <label class="fld"><span>E-mail</span><input class="in" name="email" type="email" autocomplete="email"></label>
            <label class="fld"><span>Hasło</span><input class="in" name="pass" type="password" autocomplete="new-password"></label>
            <p class="err" hidden></p>
            <button class="btn btn--wide btn--ghost" type="submit">Załóż konto</button>
          </form>
        </div>`;
      $('#login').addEventListener('submit', e => {
        e.preventDefault();
        const f = e.target, email = f.elements.email.value.trim();
        if (!emailOk(email) || f.elements.pass.value.length < 6) return fail(f, 'Wpisz e-mail i hasło (co najmniej 6 znaków).');
        const known = S.orders.find(o => o.email === email);
        S.user = { name: known ? known.name : email.split('@')[0], email };
        save();
        go();
      });
      $('#register').addEventListener('submit', e => {
        e.preventDefault();
        const f = e.target, name = f.elements.name.value.trim(), email = f.elements.email.value.trim();
        if (name.length < 2 || !emailOk(email) || f.elements.pass.value.length < 6) return fail(f, 'Wpisz imię, e-mail i hasło (co najmniej 6 znaków).');
        S.user = { name, email };
        save();
        go();
      });
      $('#demo').addEventListener('click', () => { seedDemo(); go(); });
      return;
    }

    const mine = S.orders.filter(o => o.email === S.user.email).sort((a, b) => b.date.localeCompare(a.date));
    const files = [...new Map(mine.flatMap(o => o.items.filter(l => !isMeet(bySlug[l.slug])).map(l => [l.slug + (l.amt || ''), l]))).values()];
    const tickets = mine.flatMap(o => o.items.filter(l => isMeet(bySlug[l.slug])).map(l => [l, o]));
    const first = S.user.name.split(' ')[0];
    const tabs = [['pliki', `Pliki (${files.length})`], ['bilety', `Bilety (${tickets.length})`], ['zamowienia', `Zamówienia (${mine.length})`], ['dane', 'Dane']];
    box.innerHTML = `
      <div class="acc__head">
        <div><h1 class="h1--page">Cześć, ${esc(first)}!</h1><p class="sub">${esc(S.user.email)}</p></div>
        <button class="link link--btn" type="button" id="logout">Wyloguj się</button>
      </div>
      <div class="tabs" role="tablist" aria-label="Konto">${tabs.map(([k, t], i) => `<button class="tab" role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${t}</button>`).join('')}</div>
      <div class="panel" role="tabpanel" id="panel-pliki" aria-labelledby="tab-pliki">${files.length
        ? `<ul class="dl">${files.map(l => fileRow(l.slug, l.amt)).join('')}</ul>`
        : '<p class="panel__empty">Nie masz jeszcze plików. <a href="sklep.html">Zajrzyj do sklepu</a>.</p>'}</div>
      <div class="panel" role="tabpanel" id="panel-bilety" aria-labelledby="tab-bilety" hidden>${tickets.length
        ? `<div class="tickets">${tickets.map(([l, o]) => ticket(l, o)).join('')}</div>`
        : '<p class="panel__empty">Nie masz biletów. <a href="produkt.html?p=miejsce-na-rozmowe">Zobacz najbliższe spotkania</a>.</p>'}</div>
      <div class="panel" role="tabpanel" id="panel-zamowienia" aria-labelledby="tab-zamowienia" hidden>${mine.length
        ? `<table class="orders"><thead><tr><th>Numer</th><th>Data</th><th>Produkty</th><th>Płatność</th><th class="num">Kwota</th><th>Status</th></tr></thead><tbody>${mine.map(o => `
            <tr><td><a href="zamowienie.html?id=${o.id}">${o.id}</a></td><td>${fmtDate(o.date)}</td>
            <td>${o.items.map(l => `${esc(bySlug[l.slug].title)}${l.amt ? ` ${zl(l.amt)}` : ''}${l.qty > 1 ? ` × ${l.qty}` : ''}${l.date ? ` <small>${fmtDay(l.date)}</small>` : ''}`).join('<br>')}</td>
            <td>${PAY[o.pm]}</td><td class="num">${zl(o.total)}</td><td class="status">opłacone</td></tr>`).join('')}</tbody></table>`
        : '<p class="panel__empty">Nie masz jeszcze zamówień.</p>'}</div>
      <div class="panel" role="tabpanel" id="panel-dane" aria-labelledby="tab-dane" hidden>
        <form class="me" id="me" novalidate>
          <label class="fld"><span>Imię</span><input class="in" name="name" value="${esc(S.user.name)}" autocomplete="given-name"></label>
          <label class="fld"><span>E-mail</span><input class="in" name="email" type="email" value="${esc(S.user.email)}" autocomplete="email"></label>
          <button class="btn" type="submit">Zapisz</button>
        </form>
      </div>`;

    const tabBtns = $$('.tab', box);
    const show = i => {
      tabBtns.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      tabs.forEach(([k], j) => { $(`#panel-${k}`).hidden = j !== i; });
    };
    tabBtns.forEach((b, i) => {
      b.addEventListener('click', () => show(i));
      b.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const j = (i + d + tabBtns.length) % tabBtns.length;
        show(j);
        tabBtns[j].focus();
      });
    });
    const want = tabs.findIndex(([k]) => k === location.hash.slice(1));
    if (want > 0) show(want);
    $('#logout').addEventListener('click', () => { S.user = null; save(); location.href = 'konto.html'; });
    $('#me').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target, name = f.elements.name.value.trim(), email = f.elements.email.value.trim();
      if (name.length < 2 || !emailOk(email)) return toast('Wpisz imię i poprawny e-mail.');
      S.orders.forEach(o => { if (o.email === S.user.email) o.email = email; });
      S.user = { name, email };
      save();
      renderHeader();
      toast('Zapisano.');
    });
  }

  // ---------- start ----------
  renderBar();
  renderHeader();
  renderHere();
  renderCta();
  renderFooter();
  ({ home, offer, contact, quiz, shop, product, cart, checkout, order, account }[page] || (() => {}))();
  // nagłówek po powrocie przyciskiem Wstecz (koszyk mógł się zmienić w innej karcie)
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (err) { /* bez zmian */ }
    renderHeader();
  });
})();
