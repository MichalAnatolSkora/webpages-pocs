(() => {
  /* strona jest statyczna: skrypt tylko przelacza jezyk */
  const root = document.documentElement, btn = document.querySelector('.lang'), els = [...document.querySelectorAll('[data-en]')];
  els.forEach(el => { el.dataset.pl = el.textContent; });
  function setLang(l) {
    root.lang = l; els.forEach(el => { el.textContent = el.dataset[l]; });
    btn.textContent = l === 'pl' ? 'EN' : 'PL'; btn.setAttribute('aria-label', l === 'pl' ? 'Switch to English' : 'Przełącz na polski');
    try { localStorage.setItem('st-lang', l); } catch {}
  }
  btn.addEventListener('click', () => setLang(root.lang === 'pl' ? 'en' : 'pl'));
  let saved; try { saved = localStorage.getItem('st-lang'); } catch {} if (saved === 'en') setLang('en');
})();
