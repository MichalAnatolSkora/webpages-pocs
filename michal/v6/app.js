(() => {
  document.querySelectorAll('.lata').forEach(el => { el.textContent = new Date().getFullYear() - 2012; });

  const btn = document.querySelector('.lang');
  const els = [...document.querySelectorAll('[data-en]')];
  els.forEach(el => { el.dataset.pl = el.textContent; });
  function setLang(l) {
    document.documentElement.lang = l;
    els.forEach(el => { el.textContent = el.dataset[l]; });
    btn.textContent = l === 'pl' ? 'EN' : 'PL';
    btn.setAttribute('aria-label', l === 'pl' ? 'Switch to English' : 'Przełącz na polski');
    try { localStorage.setItem('st-lang', l); } catch {}
    dispatchEvent(new Event('langchange3d'));
  }
  btn.addEventListener('click', () => setLang(document.documentElement.lang === 'pl' ? 'en' : 'pl'));
  let saved; try { saved = localStorage.getItem('st-lang'); } catch {}
  if (saved === 'en') setLang('en');

  const nav = document.querySelector('.nav'), scena = document.querySelector('.scena'), kontakt = document.querySelector('.kontakt');
  const onScroll = () => nav.classList.toggle('solid', scena.getBoundingClientRect().bottom < 40 && kontakt.getBoundingClientRect().top > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
