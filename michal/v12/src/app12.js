(() => {
  /* strona jest statyczna: skrypt przelacza jezyk i zaznacza w menu, gdzie jestes */
  const root = document.documentElement, btn = document.querySelector('.lang'), els = [...document.querySelectorAll('[data-en]')];
  const imgs = [...document.querySelectorAll('[data-en-alt]')], title = { pl: document.title, en: 'StableTech — IT system deployments | Michał Skóra' };
  els.forEach(el => { el.dataset.pl = el.textContent; }); imgs.forEach(el => { el.dataset.plAlt = el.alt; });
  function setLang(l) {
    root.lang = l; els.forEach(el => { el.textContent = el.dataset[l]; }); imgs.forEach(el => { el.alt = el.dataset[l + 'Alt']; });
    document.title = title[l];
    btn.textContent = l === 'pl' ? 'EN' : 'PL'; btn.setAttribute('aria-label', l === 'pl' ? 'Switch to English' : 'Przełącz na polski');
    try { localStorage.setItem('st-lang', l); } catch {}
  }
  btn.addEventListener('click', () => setLang(root.lang === 'pl' ? 'en' : 'pl'));
  let saved; try { saved = localStorage.getItem('st-lang'); } catch {} if (saved === 'en') setLang('en');

  /* aktywna jest sekcja, ktora przecina linie 40% wysokosci okna (najwyzej 330 px); na samym dole zawsze Kontakt */
  const nav = document.querySelector('.nav'), links = [...nav.querySelectorAll('a[href^="#"]:not(.logo)')];
  const spots = ['start', 'proces', 'kamery', 'platnosci', 'teren', 'glos', 'wkrotce', 'o-mnie', 'kontakt'].map(id => document.getElementById(id));
  let wait = false;
  function mark() {
    wait = false;
    const line = Math.min(innerHeight * .4, 330), end = scrollY + innerHeight >= root.scrollHeight - 14;
    const now = end ? 'kontakt' : spots.filter(s => s.getBoundingClientRect().top <= line).pop()?.id;
    links.forEach(a => a.hash === '#' + now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    nav.classList.toggle('jedzie', scrollY > 8);
  }
  const ask = () => { if (!wait) { wait = true; requestAnimationFrame(mark); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); mark();
})();
