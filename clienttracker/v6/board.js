// ClientTracker v6 — the board: open tickets, plus the last few closed ones as cards in five status columns.
// Drag a card to another column to change its status; Shift+← / Shift+→ on a focused card does the same from the keyboard.
// Every move goes through doStatus() in app.js, so it is validated, auto-assigns like the status buttons and can be undone.
// Loaded before app.js: nothing here runs at load time except event listeners, the helpers are looked up when called.

const BOARD_COLS = ['Nowe', 'W toku', 'Czeka na klienta', 'Zrobione', 'Odrzucone'];
const BOARD_NOTE = { 'Nowe': 'czeka na reakcję', 'W toku': 'pracujemy', 'Czeka na klienta': 'piłka po stronie klienta', 'Zrobione': 'ostatnio zamknięte', 'Odrzucone': 'ostatnio zamknięte' };
const BOARD_CLOSED_MAX = 8; // closed columns show only the most recent ones; the full history is in the list views

function boardCard(t, now, klient) {
  const c = clientById(t.clientId), movable = mayWork(t) && !portalId();
  const href = `#/v/${isOpenStatus(t.status) ? 'otwarte' : 'zamkniete'}?${klient ? `klient=${klient}&` : ''}z=${t.no}`;
  const due = isOpenStatus(t.status) && t.reactedAt == null ? slaTag(t, now) : t.closedAt != null ? `<span class="dim small" title="zamknięte ${fmtDT(t.closedAt)}">${shortDT(t.closedAt).slice(0, 5)}</span>` : '';
  return `<a class="card${movable ? '' : ' card--locked'}" href="${href}" draggable="${movable}" data-no="${t.no}" data-status="${esc(t.status)}" aria-describedby="boardHelp"${movable ? '' : ` title="Prowadzi: ${esc(staffName(t.assignee))}. Status zmienia osoba prowadząca."`}>
    <span class="card__prio prio-bar--${PRIO_CODE[t.priority]}" aria-hidden="true"></span>
    <span class="card__top">${clientAv(c)}<span class="card__client">${esc(c.name)}</span><span class="card__no mono">#${t.no}</span></span>
    <span class="card__title">${esc(t.title)}</span>
    <span class="card__meta">${prioTag(t.priority)}${due}<span class="grow"></span>${whoTag(t.assignee)}</span>
  </a>`;
}

function viewBoard(q = {}) {
  const now = clock.now(), klient = q.klient && clientById(q.klient) ? q.klient : '';
  const base = DB.tickets.filter(t => !klient || t.clientId === klient);
  const list = applyFilters(base, now);
  const byDl = (a, b) => a.deadline - b.deadline || a.no - b.no;
  const sorters = {
    'Nowe': byDl,
    'W toku': (a, b) => a.receivedAt - b.receivedAt || a.no - b.no,
    'Czeka na klienta': (a, b) => a.receivedAt - b.receivedAt || a.no - b.no,
    'Zrobione': (a, b) => b.closedAt - a.closedAt,
    'Odrzucone': (a, b) => b.closedAt - a.closedAt,
  };
  const col = s => {
    const all = list.filter(t => t.status === s).sort(sorters[s]), code = ST_CODE[s], closed = isClosed(s);
    const ts = closed ? all.slice(0, BOARD_CLOSED_MAX) : all;
    return `<section class="bcol st-${code}" data-status="${esc(s)}" aria-labelledby="bh-${code}">
      <h2 class="bcol__head" id="bh-${code}"><span class="bcol__ic">${stIcon(code)}</span>${s}<span class="bcol__n" title="${closed && all.length > ts.length ? `${ts.length} ostatnich z ${all.length}` : ''}">${ts.length}${closed && all.length > ts.length ? `<span class="dim"> / ${all.length}</span>` : ''}</span></h2>
      <p class="bcol__note dim small">${BOARD_NOTE[s]}</p>
      <div class="bcol__cards" role="list">${ts.map(t => boardCard(t, now, klient)).join('')}${ts.length ? '' : `<p class="bcol__empty dim small">${s === 'Nowe' ? 'Nic nie czeka na reakcję.' : 'Pusto. Upuść tu kartę.'}</p>`}${closed && all.length > ts.length ? `<a class="bcol__more small" href="#/v/wszystkie${klient ? `?klient=${klient}` : ''}">Starsze na liście „Wszystkie” →</a>` : ''}</div>
    </section>`;
  };
  const c = klient ? clientById(klient) : null;
  return {
    title: c ? `Tablica · ${c.name}` : 'Tablica',
    html: `
<div class="board">
  <header class="board__head">
    <div class="board__title"><h1>Tablica</h1><span class="count" title="otwarte">${list.filter(t => isOpenStatus(t.status)).length}</span>
      <label class="pick board__client"><span class="dim">klient:</span><select data-board-client aria-label="Pokaż zgłoszenia klienta"><option value="">wszyscy</option>${DB.clients.slice().sort((a, b) => a.name.localeCompare(b.name, 'pl')).map(x => `<option value="${x.id}"${x.id === klient ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      <span class="grow"></span><a class="btn btn--sm" href="#/v/otwarte${klient ? `?klient=${klient}` : ''}">Lista</a></div>
    <p class="dim small" id="boardHelp"><span class="board__help--mouse">Przeciągnij kartę do innej kolumny, żeby zmienić status. Z klawiatury: <kbd>Shift</kbd>+<kbd>←</kbd> <kbd>→</kbd> na wybranej karcie. Do „Nowe” nie da się wrócić.</span><span class="board__help--touch">Przesuń palcem w bok, żeby zobaczyć kolumny. Status zmienisz po otwarciu karty.</span></p>
    ${filterBar(list.filter(t => isOpenStatus(t.status)).length, base.filter(t => isOpenStatus(t.status)).length)}
  </header>
  <div class="board__cols">${BOARD_COLS.map(col).join('')}</div>
</div>`,
  };
}

// ---------- drag and drop ----------
let boardDrag = 0;
const boardCanDrop = (no, to) => { const t = ticketByNo(no); return !!t && to !== 'Nowe' && to !== t.status && mayWork(t); };
function boardCleanup() {
  boardDrag = 0;
  document.body.classList.remove('board-dragging');
  $$('.bcol').forEach(c => c.classList.remove('is-target', 'is-blocked', 'is-over'));
  $$('.card.is-dragging').forEach(c => c.classList.remove('is-dragging'));
}
document.addEventListener('dragstart', ev => {
  const card = ev.target.closest && ev.target.closest('.card[data-no]');
  if (!card) return;
  if (card.getAttribute('draggable') !== 'true') { ev.preventDefault(); return; }
  boardDrag = +card.dataset.no;
  ev.dataTransfer.effectAllowed = 'move';
  ev.dataTransfer.setData('text/plain', '#' + boardDrag);
  card.classList.add('is-dragging');
  document.body.classList.add('board-dragging');
  $$('.bcol').forEach(c => c.classList.add(boardCanDrop(boardDrag, c.dataset.status) ? 'is-target' : 'is-blocked'));
});
document.addEventListener('dragover', ev => {
  if (!boardDrag) return;
  const col = ev.target.closest && ev.target.closest('.bcol');
  if (!col || !col.classList.contains('is-target')) return;
  ev.preventDefault();
  ev.dataTransfer.dropEffect = 'move';
  $$('.bcol.is-over').forEach(c => c !== col && c.classList.remove('is-over'));
  col.classList.add('is-over');
});
document.addEventListener('dragleave', ev => {
  const col = ev.target.closest && ev.target.closest('.bcol');
  if (col && !col.contains(ev.relatedTarget)) col.classList.remove('is-over');
});
document.addEventListener('drop', ev => {
  if (!boardDrag) return;
  const col = ev.target.closest && ev.target.closest('.bcol');
  ev.preventDefault();
  const no = boardDrag;
  boardCleanup();
  if (col && boardCanDrop(no, col.dataset.status)) safely(() => doStatus(no, col.dataset.status));
});
document.addEventListener('dragend', boardCleanup);

// keyboard: Shift+←/→ moves the focused card to the nearest column it may go to
document.addEventListener('keydown', ev => {
  if (!ev.shiftKey || ev.ctrlKey || ev.metaKey || ev.altKey || (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight')) return;
  const card = ev.target.closest && ev.target.closest('.card[data-no]');
  if (!card) return;
  ev.preventDefault();
  const no = +card.dataset.no, from = BOARD_COLS.indexOf(card.dataset.status), step = ev.key === 'ArrowLeft' ? -1 : 1;
  let i = from + step;
  while (i >= 0 && i < BOARD_COLS.length && !boardCanDrop(no, BOARD_COLS[i])) i += step;
  if (i < 0 || i >= BOARD_COLS.length) { toast(mayWork(ticketByNo(no)) ? 'Dalej w tę stronę nie da się przesunąć.' : `#${no}: status zmienia osoba prowadząca.`, mayWork(ticketByNo(no)) ? '' : 'danger'); return; }
  safely(() => doStatus(no, BOARD_COLS[i]));
  const again = $(`.card[data-no="${no}"]`);
  if (again) again.focus();
});
document.addEventListener('change', ev => {
  if (!ev.target.matches || !ev.target.matches('[data-board-client]')) return;
  location.hash = '#/tablica' + (ev.target.value ? '?klient=' + ev.target.value : '');
});
