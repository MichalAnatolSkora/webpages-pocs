/* Zrób Miejsce — formularz zgłoszenia (makieta: niczego nie wysyła) */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const form = $('#form');
  const done = $('#done');
  const company = $('#company-fld');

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
    err.textContent = bad.length === 1 && !consent.checked
      ? 'Zaznacz zgodę na kontakt, żebym mogła odpisać.'
      : 'Uzupełnij zaznaczone pola.';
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
})();
