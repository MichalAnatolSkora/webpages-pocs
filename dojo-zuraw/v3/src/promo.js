// Silnik animacji (jak dojo-zuraw/v2), dopasowany do sekcji na stronie.
// Dostaje z build.mjs: host (element na stronie), root (jego shadow root), A (zrzuty i film jako data: URI).
const $ = s => root.querySelector(s);
const BRAND = '#0cb4a5', DARK = '#222';

/* ---------- ekrany apki: zrzut + miejsca do stuknięcia [x, y, szer, wys, zaokrąglenie] (px CSS ekranu 390×844) ---------- */
const SCREENS = {
  title:        { bar: DARK, hot: { pl: [20, 486, 350, 56, 28] } },
  menu:         { bar: DARK, hot: { techniki: [20, 257, 350, 56, 28], kata: [20, 329, 350, 56, 28], slownik: [20, 401, 350, 56, 28],
                                    stopnie: [20, 473, 350, 76, 28], przysiega: [20, 565, 350, 56, 28] } },
  techniques:   { hot: { kopniecia: [20, 101, 350, 68, 12], bloki: [20, 350, 350, 68, 12] } },
  kicks:        { hot: { maegeri: [20, 101, 350, 84, 12] } },
  'mae-geri':   { hot: { foto: [20, 101, 350, 200, 12] } },
  'mae-geri-zoom': { bar: '#0b0b0b', hot: { zamknij: [334, 12, 44, 44, 22] } },
  blocks:       { hot: { uchiuke: [20, 398, 350, 84, 12] } },
  'uchi-uke':   { hot: { film: [20, 321, 350, 116, 12] } },
  'uchi-uke-video': { video: { src: 'uchi-uke-1.mp4', frame: [57, 119, 275, 490], track: [14, 628, 362, 10], time: [14, 677] },
                      hot: { wolno: [226, 77, 55, 32, 16] } },
  'uchi-uke-video-slow': {},
  kata:         { hot: { taikyoku: [20, 184, 350, 68, 12] } },
  'kata-detail': { long: true, head: 98 },
  requirements: { hot: { dzieci: [20, 101, 350, 76, 28] } },
  belts:        { hot: { pomaranczowy: [20, 134, 350, 68, 12] } },
  'belt-orange': { long: true, head: 65, hot: { fudo: [56, 366, 110, 29, 6] } },
  'belt-link':  {},
  dictionary:   { hot: { szukaj: [20, 101, 350, 47, 6] } },
  'dictionary-hajime': {},
  oath:         {},
};
const img = name => A[name + '.jpg'];
const AD = host.dataset.variant === 'popup';             // pop-up jako reklama: scena otwarcia, przechylony telefon

/* ---------- teksty ---------- */
const CHAPTERS = ['Język', 'Techniki', 'Filmy', 'Kata', 'Wymagania', 'Słownik', 'Dojo'];
const KANJI = ['一', '二', '三', '四', '五', '六', '七'];
const COPY = {
  intro: { step: 'Nowa aplikacja klubu', title: 'Techniki, kata i filmy <em>z naszej sali</em>',
           text: 'Wszystko, czego uczymy na treningach – zawsze pod ręką, po polsku, angielsku, hiszpańsku i niemiecku.' },
  lang:  { title: 'Wybierz język i <em>wejdź do dojo</em>',
           text: 'Polski, angielski, hiszpański albo niemiecki – apka mówi językiem całej rodziny.' },
  tech:  { title: '67 technik <em>rozłożonych na ruchy</em>',
           text: 'Kopnięcia, ciosy, uderzenia, bloki i postawy. Każda faza ruchu na zdjęciu z naszej sali – powiększysz je palcem.' },
  video: { title: 'Filmy w zwolnieniu, <em>klatka po klatce</em>',
           text: 'Technika nagrana w naszym dojo. Zwolnij do 0,25×, przewiń palcem klatka po klatce albo włącz pełny ekran.' },
  kata:  { title: '33 kata, <em>ruch po ruchu</em>',
           text: 'Od Taikyoku Sono Ichi po Kanku Dai i Sushiho. Sprawdzisz kolejność kroków, zanim wyjdziesz na matę.' },
  belts: { title: 'Wiesz, czego potrzebujesz <em>na egzamin</em>',
           text: 'Wymagania na każdy pas – osobno dla dzieci i dorosłych. Stuknij technikę z listy, a apka pokaże, jak ją wykonać.' },
  dict:  { title: 'Hajime, yame, osu – <em>bez zgadywania</em>',
           text: 'Japońskie komendy i liczby z wyszukiwarką. Wpisz słowo po polsku albo po japońsku.' },
  dojo:  { title: 'Przysięga, etykieta <em>i historia klubu</em>',
           text: 'Wszystko, co nowy zawodnik – i rodzic – powinien wiedzieć przed pierwszym treningiem.' },
  outro: { step: 'Osu!', title: 'Zabierz dojo <em>ze sobą</em>',
           text: 'Aplikacja Żuraw Dojo Kyokushin Guide – wkrótce w App Store i Google Play.' },
};
const STATS = {
  lang:  ['4 języki', 'PL · EN · ES · DE'],
  tech:  ['67 technik', 'w 5 kategoriach'],
  video: ['0,25×', 'filmy w zwolnieniu'],
  kata:  ['33 kata', 'krok po kroku'],
  belts: ['10 kyu <em>→</em> 5 dan', 'dzieci i dorośli'],
  dict:  ['70+ słów', 'komendy i liczby'],
  dojo:  ['7 + 15', 'przysięga i etykieta'],
};

/* ---------- sceny ---------- */
const SCENES = [
  { key: 'intro', step: -1, async run(c) {           // tylko w pop-upie (niżej usuwana w sekcji)
      c.tilt(true);
      c.show('title');
      await c.wait(500);
      c.stickers(true);
      await c.wait(3800);
      c.stickers(false);
      await c.wait(300);
    } },

  { key: 'lang', step: 0, async run(c) {
      c.tilt(false);
      c.show('title');
      await c.wait(700);
      c.stat('lang');
      await c.wait(1300);
      await c.tap('pl', 'Wejdź do Dojo');
      c.go('menu');
      await c.wait(1600);
    } },

  { key: 'tech', step: 1, async run(c) {
      c.stat('tech');
      await c.wait(500);
      await c.tap('techniki', 'Techniki');
      c.go('techniques');
      await c.wait(700);
      await c.tap('kopniecia', 'Kopnięcia');
      c.go('kicks');
      await c.wait(700);
      await c.tap('maegeri', 'Mae Geri');
      c.go('mae-geri');
      await c.wait(1500);
      await c.tap('foto', 'Powiększ zdjęcie');
      c.go('mae-geri-zoom', 'fade');
      await c.wait(1900);
      await c.tap('zamknij', '');
      c.go('mae-geri', 'fade');
      await c.wait(900);
    } },

  { key: 'video', step: 2, async run(c) {
      c.finger(false);
      c.back('techniques');
      c.stat('video');
      await c.wait(900);
      await c.tap('bloki', 'Bloki');
      c.go('blocks');
      await c.wait(700);
      await c.tap('uchiuke', 'Uchi Uke');
      c.go('uchi-uke');
      await c.wait(1300);
      await c.tap('film', 'Obejrzyj film');
      c.go('uchi-uke-video');
      c.finger(false);
      await c.wait(3600);
      await c.tap('wolno', 'Zwolnij do 0,25×');
      c.swap('uchi-uke-video-slow', .25);
      await c.wait(400);
      c.finger(false);
      await c.wait(3400);
    } },

  { key: 'kata', step: 3, async run(c) {
      c.finger(false);
      c.back('menu');
      c.stat('kata');
      await c.wait(900);
      await c.tap('kata', 'Kata');
      c.go('kata');
      await c.wait(700);
      await c.tap('taikyoku', 'Taikyoku Sono Ichi');
      c.go('kata-detail');
      c.finger(false);
      await c.wait(1000);
      await c.scroll(620, 2400);
      await c.wait(900);
    } },

  { key: 'belts', step: 4, async run(c) {
      c.back('menu');
      c.stat('belts');
      await c.wait(900);
      await c.tap('stopnie', 'Gradacja stopni');
      c.go('requirements');
      await c.wait(700);
      await c.tap('dzieci', 'Dla dzieci');
      c.go('belts');
      await c.wait(900);
      await c.tap('pomaranczowy', 'Pomarańczowy pas');
      c.go('belt-orange');
      c.finger(false);
      await c.wait(900);
      await c.scroll(560, 1600);
      await c.wait(500);
      await c.scroll(0, 1100);
      await c.tap('fudo', 'Fudo dachi');
      c.go('belt-link');
      await c.wait(1700);
    } },

  { key: 'dict', step: 5, async run(c) {
      c.finger(false);
      c.back('menu');
      c.stat('dict');
      await c.wait(900);
      await c.tap('slownik', 'Słownik');
      c.go('dictionary');
      await c.wait(700);
      await c.type('szukaj', 'hajime');
      c.go('dictionary-hajime', 'fade');
      await c.wait(2000);
    } },

  { key: 'dojo', step: 6, async run(c) {
      c.finger(false);
      c.back('menu');
      c.stat('dojo');
      await c.wait(900);
      await c.tap('przysiega', 'Przysięga dojo');
      c.go('oath');
      c.finger(false);
      await c.wait(2800);
    } },

  { key: 'outro', step: 7, async run(c) {
      c.stat(null);
      c.tilt(true);
      c.back('menu');
      await c.wait(5000);
    } },
];
if (!AD) SCENES.shift();

/* ---------- telefon: widoki ze zrzutów ---------- */
let curView = null, curName = '';
function hotHTML(s) {
  return Object.entries(s.hot || {}).map(([k, [x, y, w, h, r]]) =>
    `<i class="hot" data-hot="${k}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px"></i>`).join('');
}
const box = ([x, y, w, h]) => `left:${x}px;top:${y}px` + (w ? `;width:${w}px;height:${h}px` : '');
function clipHTML(v) {
  return `<video class="clip" style="${box(v.frame)}" src="${A[v.src]}" muted playsinline loop preload="auto" disablepictureinpicture></video>
    <div class="clip-track" style="${box(v.track)}"><span></span></div>
    <span class="clip-time" style="${box(v.time)}">0,00 s</span>`;
}
function viewEl(name) {
  const s = SCREENS[name], el = document.createElement('div');
  el.className = 'view';
  const src = img(name);
  el.innerHTML = s.long
    ? `<div class="view__content"><img src="${img(name + '-content')}" alt="">${hotHTML(s)}</div>
       <div class="view__head" style="height:${s.head}px;background-image:url(${src})"></div>
       <div class="view__foot" style="background-image:url(${src})"></div>`
    : `<img src="${src}" alt="">${hotHTML(s)}${s.video ? clipHTML(s.video) : ''}`;
  const v = el.querySelector('.clip');
  if (v) {
    v.muted = true;                                         // iOS odtwarza sam tylko wyciszony film
    v.playbackRate = v.defaultPlaybackRate = .5;            // apka otwiera film w 0,5×
    if (!P.paused) v.play().catch(() => {});
  }
  return el;
}
// how: 'push' (z prawej, jak wejście głębiej), 'pop' (powrót), 'fade', 'cut'
function show(name, how = 'cut') {
  const views = $('#views'), next = viewEl(name), prev = curView;
  $('#sb').style.setProperty('--sb', SCREENS[name].bar || BRAND);
  curView = next; curName = name;
  if (!prev || how === 'cut' || P.ff) { views.replaceChildren(next); return; }
  const inCls = how === 'push' ? 'is-off-r' : how === 'pop' ? 'is-off-l' : 'is-fade';
  const outCls = how === 'push' ? 'is-off-l' : how === 'pop' ? 'is-off-r' : 'is-fade';
  next.classList.add(inCls);
  if (how === 'pop') views.prepend(next); else views.append(next);
  void next.offsetWidth;
  next.classList.remove(inCls);
  prev.classList.add(outCls);
  setTimeout(() => prev.remove(), 600);
}
// podmiana samego zrzutu (np. inna prędkość zaznaczona) – film gra dalej bez przerwy
function swap(name, rate) {
  curView.querySelector(':scope > img').src = img(name);
  curName = name;
  const v = curView.querySelector('.clip');
  if (v && rate) v.playbackRate = rate;
}
// pasek i czas idą za filmem (setInterval, bo rAF bywa dławiony)
setInterval(() => {
  if (P.paused) return;
  root.querySelectorAll('.view').forEach(view => {
    const v = view.querySelector('.clip');
    if (!v || !v.duration) return;
    view.querySelector('.clip-track span').style.width = (v.currentTime / v.duration * 100) + '%';
    view.querySelector('.clip-time').textContent = v.currentTime.toFixed(2).replace('.', ',') + ' s';
  });
}, 40);

/* ---------- odtwarzacz ---------- */
const zp = $('.zp'), phone = $('#phone'), finger = $('#finger');
const P = { token: 0, scene: 0, paused: true, ff: false, pausedAt: performance.now(), pausedMs: 0 };
const clock = () => performance.now() - P.pausedMs - (P.paused ? performance.now() - P.pausedAt : 0);
class Cancel extends Error {}

function setStat(key) {
  const el = $('#stat');
  if (!key) { el.classList.remove('is-on'); return; }
  const fill = () => {
    const i = SCENES.find(s => s.key === key).step;
    $('#statKanji').textContent = KANJI[i];
    $('#statNum').innerHTML = STATS[key][0];
    $('#statSub').textContent = STATS[key][1];
    el.classList.add('is-on');
  };
  if (P.ff || !el.classList.contains('is-on')) return fill();
  el.classList.remove('is-on');
  const tok = P.token;
  setTimeout(() => { if (tok === P.token) fill(); }, 350);
}

function makeCtx(tok) {
  const alive = () => { if (tok !== P.token) throw new Cancel(); };
  const wait = ms => {
    alive();
    if (P.ff) return Promise.resolve();
    const end = clock() + ms;
    return new Promise((res, rej) => {
      const tick = () => {
        if (tok !== P.token) return rej(new Cancel());
        const left = end - clock();
        if (left <= 0 && !P.paused) res();
        else setTimeout(tick, P.paused ? 120 : left);
      };
      setTimeout(tick, ms);
    });
  };
  // środek elementu w układzie telefonu (telefon jest skalowany transformacją)
  const point = el => {
    const r = el.getBoundingClientRect(), p = phone.getBoundingClientRect(), s = p.width / 414;
    return [(r.left + r.width / 2 - p.left) / s, (r.top + r.height / 2 - p.top) / s];
  };
  const moving = () => root.getAnimations().filter(a => a instanceof CSSTransition && a.playState === 'running' && a.effect?.target?.closest?.('.zp__phone'));
  const settle = async () => {
    for (let i = 0; i < 24 && !P.ff && moving().length; i++) await wait(50);
    moving().forEach(a => a.finish());
  };
  let fx = null;
  const hot = k => curView.querySelector(`[data-hot="${k}"]`);
  const c = {
    wait,
    show: name => show(name, 'cut'),
    go: (name, how = 'push') => show(name, how),
    back: name => show(name, 'pop'),
    swap,
    stat: setStat,
    tilt(on) { if (AD) zp.classList.toggle('m-tilt', on); },
    stickers(on) {
      root.querySelectorAll('.sticker').forEach((el, i) => {
        if (P.ff) el.classList.toggle('is-on', on);
        else setTimeout(() => { if (tok === P.token) el.classList.toggle('is-on', on); }, i * 140);
      });
    },
    finger(on) { finger.classList.toggle('is-on', on && !P.ff); if (!on) fx = null; },
    async moveTo(key, label = '') {
      alive();
      if (P.ff) return;
      await settle();
      const [x, y] = point(hot(key));
      const first = !finger.classList.contains('is-on');
      const dist = fx ? Math.hypot(x - fx[0], y - fx[1]) : 0;
      finger.style.transitionDuration = first ? '0s' : `.25s, ${Math.min(.8, .3 + dist / 900)}s`;
      finger.style.transform = `translate(${x}px, ${y}px)`;
      $('#fingerLabel').textContent = label;
      fx = [x, y];
      if (first) { void finger.offsetWidth; finger.classList.add('is-on'); await wait(450); }
      else await wait(Math.min(800, 300 + dist / 900 * 1000) + 150);
    },
    async tap(key, label) {
      await c.moveTo(key, label);
      if (P.ff) return;
      const el = hot(key);
      finger.classList.remove('is-press'); void finger.offsetWidth;
      finger.classList.add('is-press');
      el.classList.add('is-hit');
      await wait(260);
      el.classList.remove('is-hit');
      finger.classList.remove('is-press');
      await wait(140);
    },
    async type(key, text) {
      await c.tap(key, '');
      const [x, y, w, h] = SCREENS[curName].hot[key];
      const el = document.createElement('div');
      el.className = 'typing';
      el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
      curView.append(el);
      c.finger(false);
      await wait(300);
      for (let i = 1; i <= text.length; i++) {
        el.textContent = text.slice(0, i);
        await wait(130);
      }
      await wait(350);
    },
    async scroll(y, ms = 1200) {
      alive();
      const content = curView.querySelector('.view__content');
      content.style.transitionDuration = P.ff ? '0s' : ms + 'ms';
      content.style.transform = `translateY(${-y}px)`;
      await wait(ms);
    },
  };
  return c;
}

function setCopy(scene) {
  const card = $('#card'), copy = COPY[scene.key];
  const fill = () => {
    $('#cardStep').textContent = copy.step || `${scene.step + 1} / ${CHAPTERS.length} · ${CHAPTERS[scene.step]}`;
    $('#cardTitle').innerHTML = copy.title;
    $('#cardText').innerHTML = copy.text;
    card.classList.remove('is-out');
  };
  root.querySelectorAll('#chips button').forEach((b, i) => {
    b.className = i < scene.step ? 'is-done' : i === scene.step ? 'is-now' : '';
    if (i === scene.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });
  if (P.ff || !$('#cardTitle').innerHTML) return fill();
  const tok = P.token;
  card.classList.add('is-out');
  setTimeout(() => { if (tok === P.token) fill(); }, 300);
}

async function play(from = 0) {
  const tok = ++P.token;
  const c = makeCtx(tok);
  try {
    finger.classList.remove('is-on');
    setStat(null);
    root.querySelectorAll('.sticker').forEach(el => el.classList.remove('is-on'));
    if (from > 0) {                               // wcześniejsze sceny odtwórz natychmiast
      P.ff = true;
      zp.classList.add('ff');
      for (let i = 0; i < from; i++) { setCopy(SCENES[i]); await SCENES[i].run(c); }
      void zp.offsetWidth;
      zp.classList.remove('ff');
      P.ff = false;
    }
    for (let i = from; i < SCENES.length; i++) {
      P.scene = i;
      setCopy(SCENES[i]);
      await SCENES[i].run(c);
    }
    await c.wait(400);
    play(0);
  } catch (e) {
    if (!(e instanceof Cancel)) throw e;
  }
}

function setPaused(on) {
  if (on === P.paused) return;
  if (on) P.pausedAt = performance.now(); else P.pausedMs += performance.now() - P.pausedAt;
  P.paused = on;
  zp.classList.toggle('is-paused', on);
  root.querySelectorAll('.clip').forEach(v => on ? v.pause() : v.play().catch(() => {}));
}

/* ---------- strona: rozmiar, widoczność, rozdziały ---------- */
if (host.dataset.phone === 'right') zp.classList.add('is-right');
root.querySelectorAll('[data-a]').forEach(el => { el.src = A[el.dataset.a]; });

// skala telefonu wg miejsca w kolumnie
const media = $('.zp__media');
const fit = () => {
  // na telefonie mniejszy, żeby opis był widać pod nim; w pop-upie całość ma się zmieścić w oknie
  const w = media.clientWidth, narrow = zp.clientWidth < 520, popup = host.dataset.variant === 'popup';
  const max = narrow ? (popup ? .46 : .6) : .74, h = popup ? (narrow ? .42 : .64) : .82;
  const s = Math.max(.4, Math.min(max, (w - 24) / 414, (window.innerHeight * h) / 915));
  zp.style.setProperty('--s', s.toFixed(3));
};
new ResizeObserver(fit).observe(media);
addEventListener('resize', fit);
fit();

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let started = false, inView = false, userStarted = false;
const sync = () => {
  const go = inView && !document.hidden && (!reduced || userStarted);
  if (go && !started) { started = true; setPaused(false); play(0); return; }
  setPaused(!go);
};
new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: .35 }).observe(media);
document.addEventListener('visibilitychange', sync);

$('#chips').innerHTML = CHAPTERS.map((name, i) =>
  `<li><button type="button"><span lang="ja">${KANJI[i]}</span>${name}</button></li>`).join('');
root.querySelectorAll('#chips button').forEach((b, i) => b.addEventListener('click', () => {
  userStarted = true; started = true;
  setPaused(false);
  play(SCENES.findIndex(s => s.step === i));
}));

// stan początkowy, zanim sekcja pojawi się na ekranie
show('title');
setCopy(SCENES[0]);
if (AD) zp.classList.add('m-tilt');
