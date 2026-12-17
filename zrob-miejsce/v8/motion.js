/* Zrób Miejsce v8 — ruch jak na stronach z motionsites.ai, ale wyłącznie w odpowiedzi na przewijanie.
   [data-scene]: rozdział przypięty do ekranu. Postęp przewijania przez rozdział to --p (0–1), a kroki z data-steps
   („nazwa:od-do”) dają --nazwa z łagodnym startem i końcem. Wartości dochodzą do celu miękko (lerp), więc ruch nie szarpie.
   [data-view]: element poza przypięciem, --v rośnie od chwili, gdy jego dolna krawędź wchodzi na ekran (0),
     do chwili, gdy podjedzie o jedną trzecią ekranu albo strona się skończy (1).
   [data-split] i [data-rv]: wjeżdżają raz, przy pierwszym pokazaniu. Nic nie kręci się w kółko.
   Przy „ogranicz ruch” w systemie wszystko stoi od razu w końcowym ułożeniu. */
(() => {
  'use strict';
  const html = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // „mo”: ten plik działa, więc wolno chować to, co ma dopiero wjechać (bez niego treść stoi widoczna)
  html.classList.add('js', 'mo');
  if (still) html.classList.add('still');

  // podstrony: tytuł wjeżdża słowami, a przegródki po kolei przy przewijaniu.
  // Elementy z display: contents (listy produktów, koszyk) nie mają własnego pudełka, więc oznaczamy ich dzieci.
  $$('.h1--page, .drawer__title h2').forEach(el => el.setAttribute('data-split', ''));
  const tag = el => {
    if (el.id === 'toast') return;
    if (getComputedStyle(el).display === 'contents') [...el.children].forEach(tag);
    else el.setAttribute('data-rv', '');
  };
  $$('.drawer__in').forEach(d => [...d.children].forEach(tag));

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // ---------- słowa w osobnych spanach ----------
  // dzielimy tylko po zwykłych spacjach: twarda spacja (i&nbsp;stworzyć) trzyma słowa razem
  function words(el, wrap) {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 1) return walk(n);
        if (n.nodeType !== 3) return;
        const frag = document.createDocumentFragment();
        n.textContent.split(/([ \t\n\r]+)/).forEach(part => {
          if (!part) return;
          if (/^[ \t\n\r]+$/.test(part)) frag.appendChild(document.createTextNode(' '));
          else frag.appendChild(wrap(part, i++));
        });
        n.replaceWith(frag);
      });
    };
    walk(el);
    return i;
  }
  $$('[data-split]').forEach(el => {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    words(el, (t, i) => {
      const o = document.createElement('span');
      o.className = 'wd';
      o.setAttribute('aria-hidden', 'true');
      o.innerHTML = `<span style="--i:${i}"></span>`;
      o.firstChild.textContent = t;
      return o;
    });
  });
  $$('[data-words]').forEach(el => {
    const n = words(el, (t, i) => {
      const s = document.createElement('span');
      s.className = 'sw';
      s.style.setProperty('--i', i);
      s.textContent = t;
      return s;
    });
    el.style.setProperty('--n', n);
  });
  // kolejność wjazdu w grupach (wiersze oferty, karty)
  $$('[data-rv]').forEach(el => {
    const sib = [...el.parentElement.children].filter(c => c.hasAttribute('data-rv'));
    el.style.setProperty('--rv', sib.indexOf(el));
  });

  // ---------- rozdziały przypięte do ekranu ----------
  const scenes = $$('[data-scene]').map(el => ({
    el,
    pin: $('.scene__pin', el),
    steps: (el.dataset.steps || '').split(/\s+/).filter(Boolean).map(s => {
      const [name, r] = s.split(':');
      const [a, b] = r.split('-').map(Number);
      return { name, a, b };
    }),
    target: 0,
    cur: -1,
  }));
  const views = $$('[data-view]').map(el => ({ el, target: 0, cur: -1 }));

  function measureScene(s) {
    const r = s.el.getBoundingClientRect();
    const len = s.el.offsetHeight - s.pin.offsetHeight;
    s.target = still ? 1 : len > 1 ? clamp(-r.top / len) : 1;
  }
  function paintScene(s) {
    const p = s.cur;
    s.el.style.setProperty('--p', p.toFixed(4));
    s.steps.forEach(({ name, a, b }) => {
      const v = ease(clamp((p - a) / (b - a)));
      s.el.style.setProperty(`--${name}`, v.toFixed(4));
      // klasa is-<krok> od połowy kroku: np. przyciski na starcie dają się kliknąć dopiero, gdy są widoczne
      s.el.classList.toggle(`is-${name}`, v > .5);
    });
  }
  function measureView(v) {
    const r = v.el.getBoundingClientRect(), h = innerHeight;
    const left = document.documentElement.scrollHeight - h - scrollY; // ile jeszcze da się przewinąć
    const room = Math.max(1, Math.min(h * .35, h - (r.bottom - left)));
    v.target = still ? 1 : clamp((h - r.bottom) / room);
  }

  // ---------- wjazd przy pierwszym pokazaniu ----------
  const rvs = $$('[data-rv], [data-split]');
  function reveal() {
    const h = innerHeight;
    rvs.forEach(el => {
      if (el.classList.contains('is-shown')) return;
      if (still || el.getBoundingClientRect().top < h * .88) el.classList.add('is-shown');
    });
  }

  // ---------- nagłówek: chowa się przy przewijaniu w dół, wraca w górę ----------
  const top = $('#top');
  let lastY = scrollY;
  function header() {
    if (!top) return;
    const y = scrollY;
    top.classList.toggle('is-scrolled', y > 16);
    if (Math.abs(y - lastY) > 8) {
      const down = y > lastY && y > 260 && !top.contains(document.activeElement);
      top.classList.toggle('is-hidden', down);
      lastY = y;
    }
  }

  // ---------- granatowy rozdział: cała strona płynnie przechodzi w granat ----------
  const toned = $$('[data-tone]');
  function tone() {
    const mid = innerHeight / 2;
    const hit = toned.find(el => {
      const r = el.getBoundingClientRect();
      return r.top < mid && r.bottom > mid;
    });
    const v = hit ? hit.dataset.tone : '';
    if ((html.dataset.tone || '') !== v) {
      if (v) html.dataset.tone = v;
      else delete html.dataset.tone;
    }
  }

  // ---------- spis rozdziałów z boku: 01–06 ----------
  const chaps = $$('[data-chapter]');
  let railLinks = [];
  if (chaps.length > 2) {
    const nav = document.createElement('nav');
    nav.className = 'rail';
    nav.setAttribute('aria-label', 'Rozdziały strony');
    nav.innerHTML = chaps.map((c, i) => `<a href="#${c.id}"><b>${String(i + 1).padStart(2, '0')}</b><span>${c.dataset.chapter}</span></a>`).join('');
    document.body.appendChild(nav);
    railLinks = $$('a', nav);
  }
  function rail() {
    if (!railLinks.length) return;
    const h = innerHeight * .5;
    let at = 0;
    chaps.forEach((c, i) => { if (c.getBoundingClientRect().top <= h) at = i; });
    railLinks.forEach((a, i) => (i === at ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
  }

  // ---------- start: portret i hasło lekko idą za kursorem, jak „żywe portrety” z motionsites (tylko mysz) ----------
  const hero = $('.hero');
  const cur = { x: 0, y: 0, tx: 0, ty: 0 };
  if (hero && !still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', e => { cur.tx = e.clientX / innerWidth * 2 - 1; cur.ty = e.clientY / innerHeight * 2 - 1; kick(); });
    hero.addEventListener('pointerleave', () => { cur.tx = cur.ty = 0; kick(); });
  }

  // ---------- rolki: kupka liczona od ich miejsc w równym rzędzie ----------
  const pile = $('#pile');
  const JIT = [[-.34, .1, -12], [.26, -.08, 9], [-.06, .14, -4], [.34, .16, 14], [-.24, -.12, 6], [.08, .04, -8]];
  function pileLayout() {
    if (!pile) return;
    const items = $$('li', pile);
    items.forEach(li => (li.style.transform = 'none'));
    const box = pile.getBoundingClientRect();
    const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    items.forEach((li, i) => {
      const r = li.getBoundingClientRect(), [jx, jy, rot] = JIT[i % JIT.length];
      li.style.setProperty('--px', `${(cx - (r.left + r.width / 2) + jx * r.width).toFixed(1)}px`);
      li.style.setProperty('--py', `${(cy - (r.top + r.height / 2) + jy * r.height).toFixed(1)}px`);
      li.style.setProperty('--pr', `${rot}deg`);
    });
    items.forEach(li => (li.style.transform = ''));
  }

  // ---------- oferta: zdjęcie w łuku idzie za kursorem ----------
  const ol = $('#ol'), peek = $('#peek');
  if (ol && peek && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const imgs = $$('img', peek);
    ol.addEventListener('pointermove', e => {
      peek.style.setProperty('--mx', `${e.clientX}px`);
      peek.style.setProperty('--my', `${e.clientY}px`);
    });
    ol.addEventListener('pointerover', e => {
      const row = e.target.closest('[data-peek]');
      if (!row) return;
      imgs.forEach((im, i) => im.classList.toggle('is-on', i === +row.dataset.peek));
      peek.classList.add('is-on');
    });
    ol.addEventListener('pointerleave', () => peek.classList.remove('is-on'));
  } else if (peek) peek.remove();

  // ---------- pętla tylko wtedy, gdy coś jeszcze dojeżdża ----------
  let raf = 0, last = 0;
  function frame(t) {
    raf = 0;
    const dt = last ? Math.min(64, t - last) : 16.7;
    last = t;
    const k = 1 - Math.pow(1 - .16, dt / 16.7);
    let moving = false;
    const step = (s, paint) => {
      if (s.cur < 0) s.cur = s.target;
      const d = s.target - s.cur;
      if (Math.abs(d) > .0004) { s.cur += d * k; moving = true; } else s.cur = s.target;
      paint(s);
    };
    scenes.forEach(s => { measureScene(s); step(s, paintScene); });
    views.forEach(v => { measureView(v); step(v, x => x.el.style.setProperty('--v', x.cur.toFixed(4))); });
    if (hero) {
      const dx = cur.tx - cur.x, dy = cur.ty - cur.y;
      if (Math.abs(dx) > .001 || Math.abs(dy) > .001) { cur.x += dx * k * .5; cur.y += dy * k * .5; moving = true; } else { cur.x = cur.tx; cur.y = cur.ty; }
      hero.style.setProperty('--cx', cur.x.toFixed(3));
      hero.style.setProperty('--cy', cur.y.toFixed(3));
    }
    reveal();
    header();
    tone();
    rail();
    if (moving) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  // pierwszy obraz od razu w dobrym miejscu, bez czekania na klatkę (ważne po odświeżeniu w połowie strony)
  let firstDone = false;
  function now() {
    scenes.forEach(s => { measureScene(s); s.cur = s.target; paintScene(s); });
    views.forEach(v => { measureView(v); v.cur = v.target; v.el.style.setProperty('--v', v.cur.toFixed(4)); });
    if (firstDone) reveal();
    header();
    tone();
    rail();
  }
  function layout() {
    pileLayout();
  }
  // pierwszy wjazd dopiero w następnej klatce: elementy muszą najpierw stanąć w pozycji startowej, żeby było widać ruch
  const first = () => {
    if (firstDone) return;
    firstDone = true;
    reveal();
  };

  layout();
  now();
  requestAnimationFrame(() => requestAnimationFrame(first));
  setTimeout(first, 500);
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { layout(); now(); });
  addEventListener('load', () => { layout(); now(); });
  if (document.fonts) document.fonts.ready.then(() => { layout(); now(); });
})();
