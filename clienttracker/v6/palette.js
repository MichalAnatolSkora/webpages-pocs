// ClientTracker v6 — command palette (Ctrl+K / ⌘K): one search box for commands, actions on the open ticket,
// clients and tickets (by number or words of the title). Arrows pick, Enter runs, Esc closes.
// Loaded before app.js; the helpers it calls are looked up when the palette opens.

const MOD_KEY = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';
const pal = { items: [], sel: 0 };

function palCommands() {
  const r = parseHash(), out = [], me = actor();
  const cmd = (group, label, run, { kw = '', key = '', icon = '', st = '' } = {}) => out.push({ group, label, run, kw: norm(label + ' ' + kw), key, icon, st });
  // the open ticket first: what you most likely want to do with it
  const t = r.page === 'inbox' && r.z ? ticketByNo(r.z) : null;
  if (t) {
    const g = `Zgłoszenie #${t.no}`;
    if (mayWork(t)) for (const s of STATUSES) if (s !== 'Nowe' && s !== t.status) cmd(g, `Zmień status na „${s}”`, () => doStatus(t.no, s), { kw: 'status ' + t.no, icon: stIcon(ST_CODE[s]), st: ST_CODE[s] });
    if (t.assignee !== me.id && (can('tickets.assign.any') || t.assignee == null)) cmd(g, 'Przypisz do mnie', () => doAssign(t.no, me.id), { kw: 'biore przypisz prowadzi ' + t.no });
    if (can('tickets.edit')) {
      for (const p of PRIORITIES) if (p !== t.priority) cmd(g, `Priorytet: ${p}`, () => { const el = $('[data-inline="priority"]'); if (el) { el.value = p; saveInline(el); } }, { kw: 'priorytet ' + t.no });
      cmd(g, 'Edytuj tytuł', () => { const i = $('#inTitle'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, { key: 'E' });
    }
    cmd(g, 'Dodaj czas do tego zgłoszenia', () => entryDialog(null, { client: t.clientId, ticket: t.no }), { kw: 'czas godziny' });
  }
  const G = 'Polecenia';
  if (undoSlot) cmd(G, `Cofnij ostatnią zmianę (#${undoSlot.snap.no})`, () => undoLast(), { key: MOD_KEY + ' Z', kw: 'undo' });
  cmd(G, 'Nowe zgłoszenie', () => ticketDialog(null, r.klient), { key: 'N', kw: 'dodaj' });
  cmd(G, 'Dodaj czas pracy', () => entryDialog(null, { client: r.klient, ticket: r.z || '' }), { key: 'T', kw: 'godziny wpis' });
  cmd(G, 'Tablica', () => { location.hash = '#/tablica'; }, { key: 'B', kw: 'kanban board kolumny' });
  for (const [k, v] of Object.entries(VIEWS)) cmd(G, `Widok: ${v.name}`, () => { location.hash = `#/v/${k}`; }, { kw: 'lista' });
  cmd(G, 'Klienci', () => { location.hash = '#/klienci'; }, { kw: 'firmy' });
  cmd(G, 'Czas pracy', () => { location.hash = '#/czas'; }, { kw: 'godziny' });
  if (can('settings')) cmd(G, 'Ustawienia', () => { location.hash = '#/ustawienia'; });
  if (filterActive()) cmd(G, 'Wyczyść filtry listy', () => toggleFilter('clear', ''));
  if (innerWidth > 900) {
    cmd(G, panels.side ? 'Zwiń panel boczny' : 'Rozwiń panel boczny', () => togglePanel('side'), { key: '[', kw: 'sidebar' });
    cmd(G, panels.list ? 'Ukryj listę zgłoszeń' : 'Pokaż listę zgłoszeń', () => togglePanel('list'), { key: ']' });
  }
  cmd(G, 'Przełącz motyw (auto, jasny, ciemny)', () => cycleTheme(), { kw: 'ciemny jasny dark' });
  return out;
}

function palMatches(q) {
  const words = norm(q).replace(/^#/, '').split(/\s+/).filter(Boolean);
  const hit = s => words.every(w => s.includes(w));
  const cmds = palCommands().filter(c => !words.length || hit(c.kw));
  // clients: with an empty query only the starred and recent ones
  const clients = DB.clients.slice().sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  const shortlist = [...favs, ...recent.filter(id => !isFav(id))].map(id => clientById(id)).filter(Boolean);
  const cl = (words.length ? clients.filter(c => hit(norm(c.name + ' ' + clientInitials(c)))) : shortlist).slice(0, 8)
    .map(c => ({ group: words.length ? 'Klienci' : 'Ulubieni i ostatni klienci', label: c.name, html: `${clientAv(c)}${esc(c.name)}`, run: () => { location.hash = `#/v/wszystkie?klient=${c.id}`; }, key: isFav(c.id) ? '★' : '' }));
  let tk = [];
  if (words.length) {
    const num = /^#?\d+$/.test(q.trim()) ? q.trim().replace('#', '') : '';
    tk = DB.tickets.filter(t => num ? String(t.no).startsWith(num) : hit(norm(t.title + ' ' + clientById(t.clientId).name)))
      .sort((a, b) => (String(b.no) === num) - (String(a.no) === num) || (isOpenStatus(b.status) - isOpenStatus(a.status)) || b.receivedAt - a.receivedAt).slice(0, 8)
      .map(t => ({ group: 'Zgłoszenia', label: `#${t.no} ${t.title}`, html: `<span class="mono dim">#${t.no}</span>${esc(t.title)}<span class="pal__sub">${statusChip(t.status)}${esc(clientById(t.clientId).name)}</span>`, run: () => { location.hash = `#/v/${isOpenStatus(t.status) ? 'otwarte' : 'wszystkie'}?z=${t.no}`; } }));
  }
  return num0(words) ? [...tk, ...cmds, ...cl] : [...cmds, ...cl, ...tk];
}
const num0 = words => words.length === 1 && /^\d+$/.test(words[0]);

function palRender() {
  const input = $('#palIn'), list = $('#palList');
  pal.items = palMatches(input.value);
  pal.sel = Math.min(pal.sel, Math.max(0, pal.items.length - 1));
  let last = '', html = '';
  pal.items.forEach((it, i) => {
    if (it.group !== last) { html += `<li class="pal__grp" role="presentation">${esc(it.group)}</li>`; last = it.group; }
    html += `<li class="pal__it${i === pal.sel ? ' is-sel' : ''}" role="option" id="pal-${i}" data-i="${i}" aria-selected="${i === pal.sel}">${it.icon ? `<span class="pal__ic${it.st ? ' st-' + it.st : ''}">${it.icon}</span>` : ''}<span class="pal__lab">${it.html || esc(it.label)}</span>${it.key ? `<kbd>${esc(it.key)}</kbd>` : ''}</li>`;
  });
  list.innerHTML = html || '<li class="pal__none dim" role="presentation">Nic nie pasuje. Spróbuj numeru zgłoszenia, np. 120, albo nazwy klienta.</li>';
  input.setAttribute('aria-activedescendant', pal.items.length ? 'pal-' + pal.sel : '');
  const s = $('#pal-' + pal.sel);
  if (s) s.scrollIntoView({ block: 'nearest' });
}
function palRun(i) {
  const it = pal.items[i];
  if (!it) return;
  $('#pal').close();
  safely(it.run);
}
function openPalette() {
  if (!sessionValid() || portalId() || dlg.open) return;
  let d = $('#pal');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'pal'; d.className = 'pal'; d.setAttribute('aria-label', 'Polecenia i wyszukiwanie');
    d.innerHTML = `<div class="pal__box">
      <div class="pal__bar"><svg class="pal__glass" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.4 10.4 14 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      <input id="palIn" class="pal__in" type="text" autocomplete="off" spellcheck="false" placeholder="Polecenie, klient albo zgłoszenie (np. 120)" role="combobox" aria-expanded="true" aria-controls="palList" aria-autocomplete="list" aria-label="Szukaj polecenia, klienta albo zgłoszenia"><kbd>Esc</kbd></div>
      <ul id="palList" class="pal__list" role="listbox" aria-label="Wyniki"></ul>
      <p class="pal__foot dim small"><kbd>↑</kbd> <kbd>↓</kbd> wybór · <kbd>Enter</kbd> wykonaj · <kbd>Esc</kbd> zamknij</p>
    </div>`;
    document.body.append(d);
    const input = $('#palIn', d);
    input.addEventListener('input', () => { pal.sel = 0; palRender(); });
    input.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); const n = pal.items.length; if (n) { pal.sel = (pal.sel + (ev.key === 'ArrowDown' ? 1 : -1) + n) % n; palRender(); } }
      else if (ev.key === 'Enter') { ev.preventDefault(); palRun(pal.sel); }
    });
    $('#palList', d).addEventListener('click', ev => { const li = ev.target.closest('.pal__it'); if (li) palRun(+li.dataset.i); });
    $('#palList', d).addEventListener('mousemove', ev => { const li = ev.target.closest('.pal__it'); if (li && +li.dataset.i !== pal.sel) { pal.sel = +li.dataset.i; $$('.pal__it', d).forEach(x => { const on = x === li; x.classList.toggle('is-sel', on); x.setAttribute('aria-selected', on); }); input.setAttribute('aria-activedescendant', li.id); } });
    d.addEventListener('click', ev => { if (ev.target === d) d.close(); }); // click on the backdrop
  }
  const input = $('#palIn');
  input.value = ''; pal.sel = 0;
  palRender();
  d.showModal();
  input.focus();
}
document.addEventListener('keydown', ev => {
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && ev.key.toLowerCase() === 'k') {
    const d = $('#pal');
    if (d && d.open) { ev.preventDefault(); d.close(); return; }
    if (!sessionValid() || portalId() || dlg.open) return;
    ev.preventDefault();
    openPalette();
  }
}, true);
