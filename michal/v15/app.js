(() => {
  /* strona jest statyczna: skrypt wybiera urzadzenie w "Jak pracuje" i zaznacza w menu, gdzie jestes */
  const root = document.documentElement, lang = document.querySelector('.lang');

  /* ktore urzadzenie widac od srodka: przyciski obok rysunku i urzadzenia w murze */
  const views = [...document.querySelectorAll('.modul img')], bricks = [...document.querySelectorAll('.wybor button')];
  let want = '';
  async function pick(k) {
    want = k; bricks.forEach(b => b.setAttribute('aria-pressed', b.dataset.modul === k));
    const next = views.find(i => i.dataset.modul === k); next.loading = 'eager';
    try { await next.decode(); } catch {}
    if (want === k) views.forEach(i => { i.hidden = i !== next; });   /* poprzedni rysunek zostaje, dopoki nowy nie jest gotowy */
  }
  new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); views.forEach(i => { i.loading = 'eager'; }); } }, { rootMargin: '600px' }).observe(document.getElementById('proces'));
  document.querySelectorAll('.wybor button, .u').forEach(b => b.addEventListener('click', () => pick(b.dataset.modul)));

  /* aktywna jest sekcja, ktora przecina linie 40% wysokosci okna (najwyzej 330 px); na samym dole zawsze Kontakt */
  const nav = document.querySelector('.nav'), links = [...nav.querySelectorAll('a[href^="#"]:not(.logo)')];
  const spots = ['start', 'proces', 'o-mnie', 'kontakt'].map(id => document.getElementById(id));
  let wait = false;
  function mark() {
    wait = false;
    const line = Math.min(innerHeight * .4, 330), end = scrollY + innerHeight >= root.scrollHeight - 14;
    const now = end ? 'kontakt' : spots.filter(s => s.getBoundingClientRect().top <= line).pop()?.id;
    links.forEach(a => a.hash === '#' + now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    nav.classList.toggle('jedzie', scrollY > 8);
    lang.hash = now && now !== 'start' ? now : '';   /* druga wersja jezykowa otwiera sie w tym samym miejscu */
  }
  const ask = () => { if (!wait) { wait = true; requestAnimationFrame(mark); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); mark();
})();
