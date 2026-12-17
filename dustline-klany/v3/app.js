'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const SQ3 = Math.sqrt(3);
  const R = 3; // siatka heksów o promieniu 3; każdy poziom wycina z niej własny kształt
  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];

  const LEVELS = [
    { depth: 0, tok: 2, name: 'Hałda', shape: 'powierzchnia: hałda i zabudowania kopalni' },
    { depth: 50, tok: 4, name: 'Pierścień', shape: 'chodniki wokół zapadliska; środek się zawalił' },
    { depth: 100, tok: 6, name: 'Bliźniacze krypty', shape: 'dwie krypty połączone jednym przejściem' },
    { depth: 150, tok: 9, name: 'Żyła', shape: 'kręta żyła wygryziona przez glisty' },
    { depth: 200, tok: 13, name: 'Gwiazda', shape: 'sześć chodników z jednego rdzenia' },
    { depth: 250, tok: 18, name: 'Gniazdo', shape: 'jama na samym dnie, gniazdo glist' },
  ];
  const CLANS = [
    { tag: 'KRT', name: 'Krety', color: '#ff7a1a', members: 14, icon: 'mole' },
    { tag: 'SZY', name: 'Szychta', color: '#4f8cff', members: 18, icon: 'mining-helmet' },
    { tag: 'RDZ', name: 'Rdza', color: '#f0445a', members: 12, icon: 'gears' },
    { tag: 'GLB', name: 'Głębinowcy', color: '#2dd4bf', members: 16, icon: 'drill' },
    { tag: 'KIL', name: 'Bractwo Kilofa', color: '#a3e635', members: 20, icon: 'war-pick' },
    { tag: 'CHD', name: 'Czarny Chodnik', color: '#c084fc', members: 11, icon: 'mine-wagon' },
  ];
  // boty (PvE): przygaszone, kreskowane, żeby nie myliły się z klanami
  const BOTS = [
    { tag: 'ROB', name: 'Roboty', what: 'stare roboty górnicze', color: '#8a939d', power: 1, icon: 'robot-golem' },
    { tag: 'JAS', name: 'Jaskiniowcy', what: 'ludzie jaskiniowi z karabinami', color: '#b38d58', power: 2, icon: 'caveman' },
    { tag: 'JSZ', name: 'Jaszczury', what: 'jaszczury z głębi', color: '#7c8a4b', power: 2, icon: 'lizardman' },
    { tag: 'GLI', name: 'Glisty', what: 'wielkie glisty, ryją przez ziemię', color: '#b4767c', power: 3, icon: 'worm-mouth' },
  ];
  // złoża: jak kafelki z tablicy pierwiastków; głębiej rzadsze i cenniejsze
  const ORES = [
    { sym: 'C', name: 'Węgiel', color: '#34312e', ink: '#e8e2da', pts: 2, levels: [0, 1] },
    { sym: 'Fe', name: 'Żelazo', color: '#a85b35', ink: '#fff', pts: 3, levels: [0, 1, 2] },
    { sym: 'Al', name: 'Aluminium', color: '#c5ced8', ink: '#111', pts: 4, levels: [1, 2, 3] },
    { sym: 'Cu', name: 'Miedź', color: '#d2844c', ink: '#111', pts: 5, levels: [2, 3, 4] },
    { sym: 'Ti', name: 'Tytan', color: '#7e8ba3', ink: '#fff', pts: 7, levels: [3, 4, 5] },
    { sym: 'Au', name: 'Złoto', color: '#e5bb44', ink: '#111', pts: 10, levels: [4, 5] },
  ];
  const ICON = window.ICONS || {};
  const P2D = {};
  const icoPath = n => P2D[n] || (P2D[n] = new Path2D(ICON[n] || ''));
  const icoSVG = (n, cls = '', fill = 'currentColor') => `<svg class="ico ${cls}" viewBox="0 0 512 512" aria-hidden="true"><path fill="${fill}" d="${ICON[n] || ''}"/></svg>`;
  // ---------- godła klanów: kształt tarczy, podział pola, metalowa obwódka, ikona ----------
  const cog = (cx, cy, ro, ri, n) => {
    let d = '';
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 - Math.PI / 2, st = Math.PI * 2 / n, P = (r, f) => `${(cx + r * Math.cos(a + st * f)).toFixed(1)} ${(cy + r * Math.sin(a + st * f)).toFixed(1)}`;
      d += `${k ? 'L' : 'M'}${P(ri, 0)}L${P(ro, .12)}L${P(ro, .42)}L${P(ri, .54)}`;
    }
    return d + 'Z';
  };
  const SHP = {
    shield: 'M8 7H92V48C92 76 73 93 50 105C27 93 8 76 8 48Z',
    hex: 'M50 4L94 29V81L50 106L6 81V29Z',
    cog: cog(50, 55, 49, 41, 11),
    kite: 'M50 3L95 42L50 107L5 42Z',
    banner: 'M9 5H91V97L50 81L9 97Z',
    round: 'M50 7A48 48 0 1 1 49.99 7Z',
  };
  const EMB = [
    { shape: 'shield', ic: [50, 47], c2: '#9a3d00', div: '<path d="M-5 112L50 62L105 112Z"/>' },
    { shape: 'hex', ic: [50, 55], c2: '#20469e', div: '<path d="M50 0H110V115H50Z"/>' },
    { shape: 'cog', ic: [50, 55], c2: '#7c1424', div: '<circle cx="50" cy="55" r="30"/>' },
    { shape: 'kite', ic: [50, 47], c2: '#0c6b62', div: '<path d="M0 62Q12.5 53 25 62T50 62T75 62T100 62V115H0Z"/>' },
    { shape: 'banner', ic: [50, 42], c2: '#4a7012', div: '<path d="M0 112L104 8V112Z"/>' },
    { shape: 'round', ic: [50, 55], c2: '#151217', field: '#151217', ink: '#c084fc', div: '<circle cx="50" cy="55" r="37" fill="none" stroke="#c084fc" stroke-width="4"/>' },
  ];
  const embDefs = i => `<linearGradient id="embm${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf4e8"/><stop offset=".5" stop-color="#a79d90"/><stop offset="1" stop-color="#4d463e"/></linearGradient><clipPath id="embc${i}"><path d="${SHP[EMB[i].shape]}"/></clipPath>`;
  const embBody = i => {
    const c = CLANS[i], e = EMB[i], sh = SHP[e.shape], [ix, iy] = e.ic;
    return `<path d="${sh}" fill="#0b0b0d" stroke="#0b0b0d" stroke-width="9" stroke-linejoin="round"/><path d="${sh}" fill="${e.field || c.color}"/>`
      + `<g clip-path="url(#embc${i})" fill="${e.c2}">${e.div}<ellipse cx="50" cy="12" rx="62" ry="30" fill="#fff" opacity=".17"/></g>`
      + `<path d="${sh}" fill="none" stroke="url(#embm${i})" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<g transform="translate(${ix - 26} ${iy - 26}) scale(${(52 / 512).toFixed(4)})"><path d="${ICON[c.icon] || ''}" fill="${e.ink || '#fff'}" stroke="#0b0b0d" stroke-width="44" stroke-linejoin="round" paint-order="stroke"/></g>`;
  };
  const EVB = 'viewBox="-6 -6 112 122"';
  const embSVG = (i, cls = '') => `<svg class="emb2 ${cls}" ${EVB} role="img" aria-label="${CLANS[i].name}">${embBody(i)}</svg>`;
  const embNest = (i, x, y, w) => `<svg x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${w}" height="${(w * 122 / 112).toFixed(1)}" ${EVB}>${embBody(i)}</svg>`;
  { const d = document.querySelector('svg defs'); if (d) d.insertAdjacentHTML('beforeend', CLANS.map((_, i) => embDefs(i)).join('')); }
  const EMBIMG = CLANS.map((_, i) => {
    const im = new Image();
    im.onload = () => { if (typeof S !== 'undefined' && S.view !== '2d') draw(); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="224" height="244" ${EVB}><defs>${embDefs(i)}</defs>${embBody(i)}</svg>`);
    return im;
  });
  const chip = (o, cls = '') => `<span class="ore ${cls}" style="background:${ORES[o].color};color:${ORES[o].ink}" title="${ORES[o].name}">${ORES[o].sym}</span>`;
  // ziemia: im głębiej, tym ciemniej
  const NEUTRAL = ['#6f665b', '#5f564c', '#51483f', '#453c34', '#3a322b', '#302923'];
  const STRATA = ['#2a2723', '#24201c', '#1f1b18', '#1b1714', '#171311', '#130f0d'];
  const FOG = '#1f1c1a';
  const SURF = ['Hałda', 'Wieża ciśnień', 'Rampa', 'Sortownia', 'Plac wagowy', 'Torowisko', 'Komin', 'Nastawnia', 'Skład drewna', 'Brama północna', 'Osadnik', 'Hangar', 'Warsztat', 'Bocznica', 'Łaźnia', 'Lampiarnia', 'Cechownia', 'Zwał', 'Kotłownia', 'Wagonownia', 'Szyb Anna', 'Magazyn', 'Rozdzielnia', 'Kantyna', 'Estakada', 'Silos', 'Dźwig', 'Parking'];
  const UNDER = ['Komora', 'Chodnik', 'Przekop', 'Upadowa', 'Pochylnia', 'Ślepy szyb', 'Wyrobisko', 'Krypta', 'Przecinka', 'Podszybie', 'Rząpie', 'Dowierzchnia', 'Ocios', 'Filar', 'Zawał', 'Wnęka', 'Kaplica', 'Strzałowa', 'Sztolnia'];
  const DIRL = { bok: 'z boku', gora: 'z góry', dol: 'z dołu' };
  const GAME = {
    bok: 'obrońcy startują w komnacie, atakujący wkopują się przez ścianę.',
    gora: 'atakujący przebijają strop komnaty i spadają na obrońców.',
    dol: 'atakujący podkopują się od spodu i wychodzą z podłogi.',
  };
  const BOTGAME = 'mecz z botami w ich komnacie: wygrywacie, gdy wyczyścicie ją do ostatniego.';
  const SLOTS = ['Dziś 21:00', 'Jutro 20:00', 'Pt 19:30', 'Sob 18:00'];
  const FMTS = ['5 na 5', '10 na 10'];
  const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G']; // rząd r = -3..3

  // ---------- kształty poziomów ----------
  const hd = (q, r, cq = 0, cr = 0) => (Math.abs(q - cq) + Math.abs(r - cr) + Math.abs(q - cq + r - cr)) / 2;
  const HALDA = ['.##.', '####.', '######', '######.', '.#####', '###..', '##..'];
  const VEIN = new Set(['-3,3', '-3,2', '-2,2', '-2,1', '-1,1', '-1,0', '0,0', '0,-1', '1,-1', '1,-2', '2,-2', '2,-1', '3,-3']);
  const MASKS = [
    (q, r) => HALDA[r + R][q - Math.max(-R, -r - R)] === '#',
    (q, r) => hd(q, r) === 2 || (q === 0 && Math.abs(r) === 3),
    (q, r) => hd(q, r, -2, 1) <= 1 || hd(q, r, 2, -1) <= 1 || (q === 0 && r === 0),
    (q, r) => VEIN.has(q + ',' + r),
    (q, r) => (q === 0 && r === 0) || DIRS.some(([a, b]) => (q === a && r === b) || (q === 2 * a && r === 2 * b)),
    (q, r) => hd(q, r, 0, 1) <= 1 || (q === -1 && r === 3) || (q === 1 && r === 2),
  ];

  // ---------- siatka i tereny ----------
  const HEXES = [];
  for (let r = -R; r <= R; r++)
    for (let q = Math.max(-R, -r - R); q <= Math.min(R, -r + R); q++) HEXES.push([q, r]);

  const tiles = new Map();
  const all = [];
  const K = (L, q, r) => L + '|' + q + '|' + r;
  const T = (L, q, r) => tiles.get(K(L, q, r));
  LEVELS.forEach((lv, L) => HEXES.filter(([q, r]) => MASKS[L](q, r)).forEach(([q, r], i) => {
    const t = { L, q, r, i: i + 1, key: K(L, q, r), owner: null, bot: null, ore: null, pts: 0, held: 0, def: 0,
      name: L === 0 ? SURF[i % SURF.length] : UNDER[(i * 3 + L * 5) % 19] };
    tiles.set(t.key, t);
    all.push(t);
  }));
  const levelTiles = L => all.filter(t => t.L === L);
  const code = t => (t.L === 0 ? 'P' : '−' + t.L) + '·' + String(t.i).padStart(2, '0');
  const lvName = L => L === 0 ? 'P' : '−' + L;
  const hN = t => DIRS.map(([dq, dr]) => T(t.L, t.q + dq, t.r + dr)).filter(Boolean);
  const up = t => T(t.L - 1, t.q, t.r);
  const down = t => T(t.L + 1, t.q, t.r);
  const links = t => [...hN(t), up(t), down(t)].filter(Boolean);

  function rng(seed) {
    return () => {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let x = Math.imul(seed ^ seed >>> 15, 1 | seed);
      x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
      return ((x ^ x >>> 14) >>> 0) / 4294967296;
    };
  }
  const rand = rng(11);

  const isFree = t => t.owner === null && t.bot === null;
  function grow(fronts, take, reseed) {
    let grew = true;
    while (grew) {
      grew = false;
      for (const f of fronts) {
        if (f.cells.length >= f.n) continue;
        const cand = [];
        f.cells.forEach(t => hN(t).forEach(n => { if (isFree(n)) cand.push(n); }));
        if (!cand.length && reseed) { const r = reseed(); if (r) cand.push(r); } // boty mogą mieć kilka gniazd
        if (!cand.length) continue;
        const t = cand[Math.floor(rand() * cand.length)];
        take(t, f.id); f.cells.push(t); grew = true;
      }
    }
  }
  // klany: [klan, q, r, ile terenów]
  const SEEDS = [
    [[0, -3, 2, 4], [1, 2, -2, 4], [2, 0, 1, 3], [3, 3, -1, 3], [4, 0, -2, 4], [5, -3, 0, 2]],
    [[0, -2, 2, 3], [1, 1, -2, 2], [3, 2, 0, 2], [4, 0, 3, 1]],
    [[0, -2, 2, 2], [3, 3, -1, 2], [1, 2, -2, 1]],
    [[3, 2, -2, 2], [0, -2, 2, 1]],
    [[3, 2, -2, 1]],
    [],
  ];
  // boty: [bot, ile terenów]; zaczynają w losowym wolnym miejscu
  const BOT_FILL = [[[0, 4]], [[0, 2], [1, 3]], [[1, 3], [2, 3]], [[2, 3], [3, 2]], [[3, 4]], [[3, 5]]];
  SEEDS.forEach((specs, L) => {
    const fronts = specs.map(([c, q, r, n]) => {
      const t = T(L, q, r);
      if (!t) { console.warn('seed poza kształtem', L, q, r); return { id: c, n: 0, cells: [] }; }
      t.owner = c; return { id: c, n, cells: [t] };
    });
    grow(fronts, (t, c) => { t.owner = c; });
    const pick = () => { const free = levelTiles(L).filter(isFree); return free.length ? free[Math.floor(rand() * free.length)] : null; };
    const bf = BOT_FILL[L].map(([b, n]) => { const t = pick(); if (t) t.bot = b; return { id: b, n, cells: t ? [t] : [] }; });
    grow(bf, (t, b) => { t.bot = b; }, pick);
  });
  all.forEach(t => { if (t.owner !== null) { t.held = 1 + Math.floor(rand() * 14); t.def = Math.floor(rand() * 4); } });

  // złoża: ok. 30% terenów, nigdy dwa obok siebie, to samo złoże nie leży piętro nad drugim
  const orand = rng(29);
  LEVELS.forEach((lv, L) => {
    const ts = levelTiles(L).map(t => ({ t, k: orand() })).sort((a, b) => a.k - b.k).map(x => x.t);
    const want = Math.round(ts.length * 0.3);
    const elig = ORES.map((_, i) => i).filter(i => ORES[i].levels.includes(L));
    const used = {}; let n = 0;
    for (const t of ts) {
      if (n >= want) break;
      if (hN(t).some(x => x.ore !== null)) continue;
      const ok = elig.filter(i => !(up(t) && up(t).ore === i) && !(down(t) && down(t).ore === i));
      if (!ok.length) continue;
      ok.sort((a, b) => (used[a] || 0) - (used[b] || 0) || ORES[b].pts - ORES[a].pts);
      t.ore = ok[0]; used[ok[0]] = (used[ok[0]] || 0) + 1; n++;
    }
  });
  all.forEach(t => { t.pts = LEVELS[t.L].tok + (t.ore !== null ? ORES[t.ore].pts : 0); });
  const FEEDS = ['k2', 'k5', 'k7', 'k3', 'k1'];

  const explored = t => t.L <= 2 || t.owner !== null || links(t).some(n => n.owner !== null);
  // zrzuty: skrzynie zaopatrzenia na kilku wolnych terenach
  { const rc = rng(53), free = all.filter(t => isFree(t) && explored(t)); for (let k = 0; k < 3 && free.length; k++) free.splice(Math.floor(rc() * free.length), 1)[0].crate = 5; }
  const CRATE = 'skrzynia z amunicją i paliwem do wierteł';

  function sources(t, c) {
    if (t.owner === c) return [];
    const out = [];
    hN(t).forEach(n => { if (n.owner === c) out.push({ from: n, dir: 'bok' }); });
    const u = up(t); if (u && u.owner === c) out.push({ from: u, dir: 'gora' });
    const d = down(t); if (d && d.owner === c) out.push({ from: d, dir: 'dol' });
    return out;
  }
  function pathTo(t, c) {
    const prev = new Map(); const q = [];
    all.forEach(x => { if (x.owner === c) { prev.set(x.key, null); q.push(x); } });
    for (let h = 0; h < q.length; h++) {
      const x = q[h];
      if (x === t) break;
      for (const n of links(x)) { if (!prev.has(n.key)) { prev.set(n.key, x); q.push(n); } }
    }
    if (!prev.has(t.key)) return null;
    const p = []; let x = t;
    while (x) { p.unshift(x); x = prev.get(x.key); }
    return p;
  }

  // ---------- stan ----------
  const S = { view: '3d', me: 0, sel: null, focus: null, row: 0, form: { src: 0, slot: 0, fmt: 0 }, battles: [], log: [], flash: new Map(), path: null };
  const battleOn = t => S.battles.find(b => b.t === t);

  function findAttack(att, def, dirs, list = all) {
    for (const dir of dirs) for (const t of list) {
      if ((def === 'any' ? (t.owner === null || t.owner === att) : t.owner !== def) || battleOn(t)) continue;
      const s = sources(t, att).find(s => s.dir === dir);
      if (s) return { t, s };
    }
    return null;
  }
  function addBattle(att, f, slot, fmt, st) {
    if (!f) return;
    att = f.s.from.owner;
    S.battles.push({ att, def: f.t.owner, bot: f.t.bot, t: f.t, from: f.s.from, dir: f.s.dir, slot, fmt, st });
  }
  const anyDir = ['gora', 'dol', 'bok'];
  addBattle(0, findAttack(0, 1, anyDir) || findAttack(0, 'any', anyDir), 0, 0, 'ok');
  addBattle(3, findAttack(3, 0, ['dol', 'bok', 'gora']) || [1, 2, 4, 5].map(c => findAttack(c, 0, anyDir)).find(Boolean), 1, 1, 'ok');
  addBattle(4, findAttack(4, 2, anyDir) || findAttack(4, 'any', anyDir), 2, 0, 'wait');
  addBattle(0, findAttack(0, null, ['gora', 'bok'], [...all].filter(t => t.bot !== null).sort((a, b) => b.L - a.L)), 3, 0, 'exp');

  (() => {
    const g4 = all.find(t => t.L === 4 && t.owner === 3);
    const k0 = all.find(t => t.L === 0 && t.owner === 0);
    const s1 = all.find(t => t.L === 1 && t.owner === 1);
    const k2 = all.find(t => t.L === 2 && t.owner === 0);
    if (g4) S.log.push({ when: 'wczoraj 22:14', html: `<b>GLB</b> wybili glisty na ${code(g4)} ${g4.name}. Pierwsi na poziomie −4.` });
    if (k0) S.log.push({ when: 'wczoraj 20:40', html: `<b>KRT</b> obronili ${code(k0)} ${k0.name} przed RDZ, 5 na 5.` });
    if (s1) S.log.push({ when: 'pon 21:05', html: `<b>SZY</b> przejęli ${code(s1)} ${s1.name} od CHD, atak z boku.` });
    if (k2) S.log.push({ when: 'nd 19:30', html: `<b>KRT</b> zeszli na −2: ${code(k2)} ${k2.name}, atak z góry.` });
  })();

  const plural = (n, one, few, many) => n === 1 ? one : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? few : many;
  const fill2d = t => !explored(t) ? FOG : t.owner !== null ? CLANS[t.owner].color : t.bot !== null ? BOTS[t.bot].color : NEUTRAL[t.L];
  const tagOf = t => !explored(t) ? '?' : t.owner !== null ? CLANS[t.owner].tag : t.bot !== null ? BOTS[t.bot].tag : String(t.i).padStart(2, '0');
  const swBot = b => `<span class="sw bot" style="background-color:${BOTS[b].color}">${BOTS[b].tag}</span>`;
  const swDef = (def, bot) => def !== null ? sw(def) : bot !== null && bot !== undefined ? swBot(bot) : sw(null);
  const hatch = '<polygon class="h" points="PTS" fill="url(#hatch)"/>';
  const sw = (c, extra = '') => c === null
    ? `<span class="sw" style="background:#5d554b;color:#e6dfd6${extra}">—</span>`
    : `<span class="sw" style="background:${CLANS[c].color}${extra}">${CLANS[c].tag}</span>`;
  const hexPts = (x, y, s) => { let p = ''; for (let i = 0; i < 6; i++) { const a = (60 * i - 30) * Math.PI / 180; p += (x + s * Math.cos(a)).toFixed(1) + ',' + (y + s * Math.sin(a)).toFixed(1) + ' '; } return p; };

  // ---------- akcje ----------
  function select(t) {
    S.sel = t; S.row = t.r; S.form = { src: 0, slot: 0, fmt: 0 };
    if (S.focus !== null) S.focus = t.L;
    renderAll();
  }
  function resolve(b, win) {
    const a = CLANS[b.att], d = b.def !== null ? CLANS[b.def] : null, t = b.t;
    if (win) {
      t.owner = b.att; t.bot = null; t.held = 0; t.def = 0;
      if (t.crate) { S.log.unshift({ when: 'teraz', isNew: true, html: `<b>${a.tag}</b> otworzyli skrzynię zrzutu na ${code(t)}: +${t.crate} pkt.` }); t.crate = 0; }
      S.log.unshift({ when: 'teraz', isNew: true, html: d
        ? `<b>${a.tag}</b> przejęli ${code(t)} ${t.name} od ${d.tag}, atak ${DIRL[b.dir]}.`
        : b.bot !== null ? `<b>${a.tag}</b> wybili ${BOTS[b.bot].name.toLowerCase()} i zajęli ${code(t)} ${t.name}.`
        : `<b>${a.tag}</b> dokopali się pierwsi i zajęli ${code(t)} ${t.name}.` });
    } else {
      if (d) t.def++;
      S.log.unshift({ when: 'teraz', isNew: true, html: d
        ? `<b>${d.tag}</b> obronili ${code(t)} ${t.name} przed ${a.tag}.`
        : b.bot !== null ? `${BOTS[b.bot].name} odparli wyprawę <b>${a.tag}</b> na ${code(t)}.`
        : `Wyprawa <b>${a.tag}</b> na ${code(t)} nie dotarła do komnaty.` });
    }
    S.battles = S.battles.filter(x => x !== b);
    S.flash.set(t.key, performance.now());
    kick();
    renderAll();
  }
  function sendChallenge() {
    const t = S.sel, src = sources(t, S.me)[S.form.src];
    if (!src) return;
    const st = t.owner === null ? 'exp' : 'wait';
    S.battles.push({ att: S.me, def: t.owner, bot: t.bot, t, from: src.from, dir: src.dir, slot: S.form.slot, fmt: S.form.fmt, st });
    const a = CLANS[S.me];
    S.log.unshift({ when: 'teraz', isNew: true, html: t.owner === null
      ? `<b>${a.tag}</b> ruszają na ${t.bot !== null ? BOTS[t.bot].name.toLowerCase() : 'wyprawę'} na ${code(t)} ${t.name} (${SLOTS[S.form.slot]}).`
      : `<b>${a.tag}</b> wyzwali ${CLANS[t.owner].tag} o ${code(t)} ${t.name} na ${SLOTS[S.form.slot]}.` });
    renderAll();
  }

  // ---------- karta terenu ----------
  function nbSVG(t) {
    const s = 19, cx = 160, cy = 104;
    let g = '';
    const u = up(t), d = down(t);
    const box = (x, y, n) => {
      if (!n) return `<rect x="${x}" y="${y}" width="76" height="24" fill="none" stroke="#2c2e35" stroke-dasharray="3 3"/><text x="${x + 38}" y="${y + 16}" text-anchor="middle" fill="#555a63">${y < 50 ? (t.L === 0 ? 'niebo' : 'lita skała') : t.L === 5 ? 'dno mapy' : 'lita skała'}</text>`;
      const ink = explored(n) && (n.owner !== null || n.bot !== null) ? '#111' : '#e0d8ce';
      const tg = explored(n) && (n.owner !== null || n.bot !== null) ? ' ' + tagOf(n) : '';
      return `<g class="nbk" data-k="${n.key}" style="cursor:pointer"><rect x="${x}" y="${y}" width="76" height="24" fill="${fill2d(n)}"/>${n.bot !== null && explored(n) ? `<rect x="${x}" y="${y}" width="76" height="24" fill="url(#hatch)"/>` : ''}<text x="${x + 38}" y="${y + 16}" text-anchor="middle" fill="${ink}">${code(n)}${tg}</text></g>`;
    };
    g += `<path d="M${cx} ${cy - s - 2}V34M${cx} ${cy + s + 2}V172" stroke="#8a8f99" stroke-dasharray="2 3"/>`;
    g += box(cx - 38, 8, u) + box(cx - 38, 172, d);
    DIRS.forEach(([dq, dr]) => {
      const n = T(t.L, t.q + dq, t.r + dr);
      const x = cx + SQ3 * s * (dq + dr / 2), y = cy + 1.5 * s * dr;
      if (!n) { g += `<polygon points="${hexPts(x, y, s - 1.5)}" fill="none" stroke="#2c2e35" stroke-dasharray="2 2"/>`; return; }
      const ink = explored(n) && (n.owner !== null || n.bot !== null) ? '#111' : '#d8d0c6';
      const pts = hexPts(x, y, s - 1.5);
      g += `<g class="nbk" data-k="${n.key}" style="cursor:pointer"><polygon points="${pts}" fill="${fill2d(n)}"/>${n.bot !== null && explored(n) ? hatch.replace('PTS', pts) : ''}<text x="${x}" y="${y + 3.5}" text-anchor="middle" fill="${ink}" font-size="9">${tagOf(n)}</text></g>`;
    });
    g += `<polygon points="${hexPts(cx, cy, s - 1.5)}" fill="${fill2d(t)}" stroke="#fff" stroke-width="2.5"/>`;
    if (t.bot !== null && explored(t)) g += hatch.replace('PTS', hexPts(cx, cy, s - 1.5));
    g += `<text x="${cx}" y="${cy + 3.5}" text-anchor="middle" fill="${explored(t) && (t.owner !== null || t.bot !== null) ? '#111' : '#eee'}" font-size="9" font-weight="600">${code(t)}</text>`;
    g += `<text class="lab" x="0" y="25">w górę</text><text class="lab" x="0" y="${cy + 4}">w bok</text><text class="lab" x="0" y="189">w dół</text>`;
    return `<svg class="nb" viewBox="0 0 250 204">${g}</svg>`;
  }

  function renderCard() {
    const t = S.sel, lv = LEVELS[t.L], ex = explored(t), me = S.me, mc = CLANS[me];
    const o = t.owner !== null ? CLANS[t.owner] : null;
    S.path = null;
    const bt = t.bot !== null ? BOTS[t.bot] : null;
    const feed = !ex ? `<div class="feed fog"><div class="nosig">BRAK SYGNAŁU</div>`
      : bt ? `<div class="feed botf" style="--img:url(media/k6.jpg);--bc:${bt.color}">${icoSVG(bt.icon, 'feed-bot')}`
      : `<div class="feed" style="--img:url(media/${FEEDS[(t.i + t.L * 2) % FEEDS.length]}.jpg)">`;
    let h = feed + `<div class="feed-hud"><span><i class="dot"></i>REC</span><span>KOMNATA ${code(t)}</span><span>${!ex ? '--:--:--' : '21:4' + (t.i % 10) + ':' + String(10 + t.i * 7 % 50)}</span></div>
      <div class="feed-foot"><span>${bt && ex ? 'KONTAKT: ' + bt.name.toUpperCase() : t.owner !== null ? 'KAMERA STAŁA · ' + CLANS[t.owner].tag : ex ? 'KAMERA STAŁA · PUSTO' : 'POZA ZASIĘGIEM'}</span><span>${lv.depth} M</span></div></div>
      <div class="c-code">${code(t)} · ${t.L === 0 ? 'powierzchnia' : 'poziom −' + t.L} · ${lv.name.toLowerCase()}</div>
      <div class="c-name">${ex ? t.name : 'Nieodkryty'}</div>
      <div class="c-meta">${t.L === 0 ? 'Na powierzchni' : `<b>${lv.depth} m</b> pod ziemią`} · teren daje <b>${ex ? t.pts : '?'} pkt</b> dziennie</div>
      <div class="val">${ex ? `<span class="v-lv">poziom +${lv.tok}</span>${t.ore !== null ? `<span class="v-plus">+</span>${chip(t.ore, 'big')}<span class="v-ore"><b>${ORES[t.ore].name}</b> +${ORES[t.ore].pts}</span>` : '<span class="v-none">bez złoża</span>'}` : '<span class="v-none">złoże nieznane, trzeba zejść i sprawdzić</span>'}</div>`;
    if (o) h += `<div class="own">${embSVG(t.owner, 'big')}<div><div class="who">${o.name}</div><div class="sub">trzymają od ${t.held} ${plural(t.held, 'dnia', 'dni', 'dni')} · ${t.def} ${plural(t.def, 'obrona', 'obrony', 'obron')} · ${o.members} graczy</div></div></div>`;
    else if (bt && ex) h += `<div class="own"><span class="emb bot" style="background-color:${bt.color}">${icoSVG(bt.icon)}</span><div><div class="who">${bt.name} <span class="bot-l">bot</span></div><div class="sub">${bt.what} · siła ${'●'.repeat(bt.power)}${'○'.repeat(3 - bt.power)} · same nie atakują</div></div></div>`;
    else if (ex) h += `<div class="own">${sw(null)}<div><div class="who">Wolny teren</div><div class="sub">nikt jeszcze nie dokopał się do komnaty</div></div></div>`;
    else h += `<div class="own"><span class="sw" style="background:${FOG};color:#6a625a">?</span><div><div class="who">Nieodkryty</div><div class="sub">żaden klan nie stoi obok, nad ani pod nim</div></div></div>`;
    if (ex && t.crate) h += `<div class="crate">${icoSVG('wooden-crate')}<div><b>Zrzut zaopatrzenia</b> · ${CRATE}. +${t.crate} pkt jednorazowo dla klanu, który pierwszy zajmie teren.</div></div>`;
    h += nbSVG(t);

    const b = battleOn(t);
    if (b) {
      const a = CLANS[b.att], d = b.def !== null ? CLANS[b.def] : null, bb = b.bot !== null ? BOTS[b.bot] : null;
      h += `<div class="battle-box"><h4>${d ? 'Walka umówiona' : bb ? 'Wyprawa na boty' : 'Wyprawa'} <span>${SLOTS[b.slot]}</span></h4>
        <p><b>${a.tag}</b> ${d ? 'atakuje' : bb ? 'idzie na ' + bb.name.toLowerCase() : 'idzie'} ${DIRL[b.dir]} (z ${code(b.from)} ${b.from.name}) · ${FMTS[b.fmt]}${b.st === 'wait' ? ' · czeka na potwierdzenie ' + d.tag : ''}</p>
        <p class="note">W grze: ${d ? GAME[b.dir] : bb ? BOTGAME : 'kto pierwszy dokopie się do pustej komnaty i utrzyma ją 2 minuty.'}</p>
        <div class="row2"><button class="go" data-act="win">Symuluj: wygrywa ${a.tag}</button><button class="go ghost" data-act="hold">${d ? 'Symuluj: obrona ' + d.tag : bb ? 'Symuluj: ' + bb.name.toLowerCase() + ' wygrywają' : 'Symuluj: nie dotarli'}</button></div></div>`;
    }

    if (t.owner === me) {
      const thr = [];
      CLANS.forEach((c, i) => {
        if (i === me) return;
        const dirs = [...new Set(sources(t, i).map(s => DIRL[s.dir]))];
        if (dirs.length) thr.push(`<li>${sw(i)} ${c.name}: ${dirs.join(', ')}</li>`);
      });
      h += `<div class="blk"><h4>Wasz teren</h4>${thr.length
        ? `<p class="note">Kto może Was tu zaatakować:</p><ul class="threats">${thr.join('')}</ul>`
        : '<p class="note">Nikt nie ma tu dojścia. Teren jest bezpieczny, dopóki trzymacie sąsiadów.</p>'}</div>`;
    } else {
      const src = sources(t, me);
      if (src.length && !b) {
        const f = S.form; const s = src[Math.min(f.src, src.length - 1)];
        h += `<div class="blk"><h4>${t.owner !== null ? 'Wyzwanie' : bt ? 'Wyprawa na boty' : 'Wyprawa'} · ${mc.tag}</h4>
          <p class="note">Skąd uderzacie</p>
          <div class="opts">${src.map((x, i) => `<button class="opt ${x === s ? 'on' : ''}" data-act="src" data-i="${i}">${DIRL[x.dir]}<small>z ${code(x.from)} ${x.from.name}</small></button>`).join('')}</div>
          <p class="note" style="margin-top:-4px">W grze: ${bt ? BOTGAME : GAME[s.dir]}</p>
          <p class="note">Termin</p>
          <div class="opts">${SLOTS.map((x, i) => `<button class="opt ${i === f.slot ? 'on' : ''}" data-act="slot" data-i="${i}">${x}</button>`).join('')}</div>
          <p class="note">Skład</p>
          <div class="opts">${FMTS.map((x, i) => `<button class="opt ${i === f.fmt ? 'on' : ''}" data-act="fmt" data-i="${i}">${x}</button>`).join('')}</div>
          <button class="go" data-act="send">${t.owner !== null ? 'Wyślij wyzwanie do ' + o.tag : bt ? 'Ruszamy na ' + bt.name.toLowerCase() : 'Ruszamy na wyprawę'}</button></div>`;
      } else if (!src.length) {
        const p = pathTo(t, me);
        S.path = p;
        if (p) {
          const n = p.length - 1;
          const arrow = (a, z) => z.L > a.L ? '↓' : z.L < a.L ? '↑' : '→';
          h += `<div class="blk"><h4>Droga ${mc.tag}</h4>
            <p>Nie macie tu dojścia. Najbliżej: <b>${n} ${plural(n, 'walka', 'walki', 'walk')}</b>.</p>
            <div class="path">${p.map((x, i) => (i ? `<em>${arrow(p[i - 1], x)}</em>` : '') + `<span style="border-color:${fill2d(x)}">${code(x)}</span>`).join('')}</div>
            <p class="note">Droga jest zaznaczona na stosie. ↓ zejście niżej, ↑ wyjście wyżej, → w bok.</p>
            <button class="go ghost" data-act="goto" data-k="${p[1].key}">Pokaż pierwszy krok</button></div>`;
        } else {
          h += `<div class="blk"><h4>Droga ${mc.tag}</h4><p class="note">Twój klan nie trzyma żadnego terenu na tej mapie.</p></div>`;
        }
      }
    }
    $('#card').innerHTML = h;
  }

  $('#card').addEventListener('click', e => {
    const el = e.target.closest('[data-act],[data-k]');
    if (!el) return;
    const act = el.dataset.act, i = +el.dataset.i;
    if (!act && el.dataset.k) return select(tiles.get(el.dataset.k));
    if (act === 'src') S.form.src = i;
    else if (act === 'slot') S.form.slot = i;
    else if (act === 'fmt') S.form.fmt = i;
    else if (act === 'send') return sendChallenge();
    else if (act === 'win' || act === 'hold') return resolve(battleOn(S.sel), act === 'win');
    else if (act === 'goto') return select(tiles.get(el.dataset.k));
    renderCard();
  });

  // ---------- lewa szyna ----------
  function miniSVG(L) {
    const s = 6; let g = '';
    all.filter(t => t.L === L).forEach(t => {
      const x = SQ3 * s * (t.q + t.r / 2), y = 1.5 * s * t.r, pts = hexPts(x, y, s - 0.5);
      g += `<polygon points="${pts}" fill="${fill2d(t)}"${t === S.sel ? ' stroke="#fff" stroke-width="1.4"' : ''}/>`;
      if (t.bot !== null && explored(t)) g += hatch.replace('PTS', pts);
      if (t.ore !== null && explored(t)) g += `<circle cx="${x}" cy="${y}" r="2.1" fill="${ORES[t.ore].color}" stroke="#0b0b0d" stroke-width=".8"/>`;
      if (battleOn(t)) g += `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`;
    });
    return `<svg class="lv-map" width="78" height="72" viewBox="-39 -36 78 72">${g}</svg>`;
  }
  function renderRail() {
    $('#levels').innerHTML = LEVELS.map((lv, L) => {
      const ts = all.filter(t => t.L === L);
      const cnt = CLANS.map((c, i) => ({ i, n: ts.filter(t => t.owner === i).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
      const free = ts.filter(t => isFree(t) && explored(t)).length;
      const bots = BOTS.map((b, i) => ({ i, n: ts.filter(t => t.bot === i && explored(t)).length })).filter(x => x.n);
      const fog = ts.filter(t => !explored(t)).length;
      const nCl = cnt.reduce((x, y) => x + y.n, 0), nBot = bots.reduce((x, y) => x + y.n, 0);
      const lines = (nCl ? `<div><i style="background:linear-gradient(90deg,${cnt.slice(0, 4).map(x => CLANS[x.i].color).join(',')})"></i>klany ${nCl}</div>` : '')
        + (nBot ? `<div><i class="bot" style="background-color:${BOTS[bots[0].i].color}"></i>boty ${nBot}</div>` : '')
        + (free ? `<div><i style="background:${NEUTRAL[L]}"></i>wolne ${free}</div>` : '')
        + (fog ? `<div><i style="background:${FOG};outline:1px solid #2b2826"></i>? ${fog}</div>` : '')
        + `<div class="lv-ores">${[...new Set(ts.filter(t => t.ore !== null && explored(t)).map(t => t.ore))].sort((a, b) => a - b).map(o => chip(o)).join('')}</div>`;
      const bar = cnt.map(x => `<i style="width:${x.n / ts.length * 100}%;background:${CLANS[x.i].color}"></i>`).join('')
        + bots.map(x => `<i class="bot" style="width:${x.n / ts.length * 100}%;background-color:${BOTS[x.i].color}"></i>`).join('')
        + (free ? `<i style="width:${free / ts.length * 100}%;background:${NEUTRAL[L]}"></i>` : '');
      return `<li class="${S.focus === L ? 'on' : ''}" data-l="${L}" style="--strat:${NEUTRAL[L]}">
        <div><div class="lv-n">${lvName(L)}</div><div class="lv-m">${lv.depth} m</div></div>
        <div class="lv-body"><div class="lv-title"><b>${lv.name}</b><span>${Math.min(...ts.map(t => t.pts))}–${Math.max(...ts.map(t => t.pts))} pkt</span></div><div class="lv-shape">${lv.shape}</div>
        <div class="lv-row">${miniSVG(L)}<div class="lv-own">${lines}</div></div>
        <div class="lv-bar">${bar}</div></div></li>`;
    }).join('');
  }
  $('#levels').addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    const L = +li.dataset.l;
    S.focus = S.focus === L ? null : L;
    if (S.focus !== null && S.sel.L !== L) {
      S.sel = all.find(t => t.L === L && t.owner === S.me) || all.find(t => t.L === L && explored(t)) || levelTiles(L)[0];
      S.row = S.sel.r; S.form = { src: 0, slot: 0, fmt: 0 };
    }
    renderAll();
  });
  $('#allLevels').addEventListener('click', () => { S.focus = null; renderAll(); });

  // ---------- stos 3D (canvas, rzut równoległy) ----------
  const cv = $('#stack'), ctx = cv.getContext('2d'), wrap = $('#wrap'), tip = $('#tip');
  const V = { yaw: 0.5, pitch: 0.55, yawT: 0.5, pitchT: 0.55, g: [4, 4, 4, 4, 4], folded: false, W: 0, H: 0, dpr: 1 };
  const TH = 0.42, HS = 0.93, RR = 3 * SQ3 + 1;
  const P = { sc: 1, ox: 0, oy: 0, lw: 80 };
  // ziarno skały: kropki, plamy i rysy; ten sam wzór dla koloru klanu i dla ziemi pod nim
  function grain(seed, cracks) {
    const N = 192, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), r = rng(seed);
    const wrapDo = (x, y, m, f) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) if (Math.abs(x + dx - N / 2) < N / 2 + m && Math.abs(y + dy - N / 2) < N / 2 + m) f(x + dx, y + dy); };
    for (let i = 0; i < 16; i++) { const x = r() * N, y = r() * N, z = 14 + r() * 26, dark = r() < .6; wrapDo(x, y, z, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, z); gr.addColorStop(0, dark ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(X - z, Y - z, 2 * z, 2 * z); }); }
    for (let i = 0; i < 1100; i++) {
      const x = r() * N, y = r() * N, z = r() < .9 ? .5 + r() * 1.2 : 1.6 + r() * 2.6;
      g.fillStyle = r() < .55 ? `rgba(0,0,0,${(.12 + r() * .25).toFixed(2)})` : `rgba(255,255,255,${(.05 + r() * .13).toFixed(2)})`;
      wrapDo(x, y, z, (X, Y) => { g.beginPath(); g.ellipse(X, Y, z, z * (.55 + r() * .45), r() * 3, 0, 7); g.fill(); });
    }
    g.lineCap = 'round';
    for (let k = 0; k < cracks; k++) {
      let x = r() * N, y = r() * N, a = r() * 6.3; const pts = [[x, y]];
      for (let j = 0; j < 7; j++) { a += (r() - .5) * 1.3; x += Math.cos(a) * 9; y += Math.sin(a) * 9; pts.push([x, y]); }
      wrapDo(pts[0][0], pts[0][1], 70, (X, Y) => { const dx = X - pts[0][0], dy = Y - pts[0][1]; g.beginPath(); pts.forEach(([px, py], j) => j ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy)); g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = 1.2; g.stroke(); });
    }
    return ctx.createPattern(c, 'repeat');
  }
  const TEX = LEVELS.map((_, L) => grain(70 + L * 13, L ? 4 + L : 2));
  const SIDE = grain(5, 3);
  const EARTH = ['#5e4937', '#51423a', '#483c34', '#3f352e', '#372e28', '#2e2622'];
  // wzór przyklejony do płaszczyzny poziomu, żeby nie pływał przy obracaniu
  function onPlane(pat, y) {
    const o = pr(0, y, 0), a = pr(1, y, 0), b = pr(0, y, 1), k = 1 / 64;
    pat.setTransform(new DOMMatrix([(a[0] - o[0]) * k, (a[1] - o[1]) * k, (b[0] - o[0]) * k, (b[1] - o[1]) * k, o[0], o[1]]));
    return pat;
  }
  // krawędź i heksu (między wierzchołkami i oraz i+1) -> sąsiad w tym kierunku
  const EDGE_DIR = [];
  DIRS.forEach(([dq, dr]) => { const a = Math.atan2(1.5 * dr, SQ3 * (dq + dr / 2)); EDGE_DIR[((Math.round(a / (Math.PI / 3)) % 6) + 6) % 6] = [dq, dr]; });
  let FORTS = new Set();
  function fortresses() {
    FORTS = new Set();
    for (let L = 0; L < 6; L++) CLANS.forEach((_, c) => {
      const mine = all.filter(t => t.L === L && t.owner === c);
      if (mine.length < 3) return;
      const best = mine.map(t => ({ t, n: hN(t).filter(n => n.owner === c).length })).sort((a, b) => b.n - a.n || a.t.i - b.t.i)[0];
      FORTS.add(best.t.key);
    });
  }
  // odstępy między poziomami: rozsunięte, złożone w kupkę albo kupka zdjęta nad wybranym poziomem
  function gapTargets() {
    const sp = Math.sin(V.pitch), cp = Math.max(0.2, Math.cos(V.pitch));
    const foot = 2 * RR * sp / cp;
    const small = TH + 0.26;
    const spread = Math.min(9, 0.72 * foot + TH);
    const lift = Math.min(12, foot + TH + 0.5);
    return [0, 1, 2, 3, 4].map(i => S.focus === null
      ? (V.folded ? small : spread)
      : i === S.focus - 1 ? lift : small);
  }
  const levelY = L => { let y = 0; for (let i = 0; i < L; i++) y -= V.g[i]; return y; };
  let hits = [];

  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
    return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`;
  }
  function fit() {
    const sp = Math.sin(V.pitch), cp = Math.cos(V.pitch);
    P.lw = V.W < 600 ? 50 : 84;
    const top = 16, bottom = V.W < 820 ? 70 : 42;
    const aw = V.W - P.lw - 14, ah = V.H - top - bottom;
    const D = -levelY(5) + TH;
    const need = 2 * RR * sp + D * cp;
    // im głębiej, tym bardziej w prawo (schody w dół), żeby stos wypełnił szerokość
    P.k = Math.max(0, Math.min(0.9, (aw / ah * need - 2 * RR) / Math.max(D, 0.01)));
    const wide = 2 * RR + D * P.k;
    P.sc = Math.min(aw / wide, ah / need);
    P.ox = P.lw + (aw - wide * P.sc) / 2 + RR * P.sc;
    P.oy = top + (ah - need * P.sc) / 2 + RR * sp * P.sc;
  }
  function pr(x, y, z) {
    const c = Math.cos(V.yaw), s = Math.sin(V.yaw);
    const xr = x * c - z * s, zr = x * s + z * c;
    return [P.ox + (xr - y * P.k) * P.sc, P.oy + (-y * Math.cos(V.pitch) + zr * Math.sin(V.pitch)) * P.sc, zr];
  }
  const ctr = t => [SQ3 * (t.q + t.r / 2), 1.5 * t.r];
  function tileY(t, now) {
    let y = levelY(t.L);
    if (t === S.sel) y += 0.22;
    const f = S.flash.get(t.key);
    if (f !== undefined) {
      const a = (now - f) / 1400;
      if (a < 1) y += 0.7 * Math.sin(a * Math.PI); else S.flash.delete(t.key);
    }
    return y;
  }
  function path(pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }

  function prism(t, dim, now, fs) {
    const ex = explored(t), o = t.owner !== null ? CLANS[t.owner] : null;
    const bt = ex && t.bot !== null ? BOTS[t.bot] : null;
    const top = !ex ? FOG : o ? o.color : bt ? bt.color : NEUTRAL[t.L];
    const earth = !ex ? FOG : EARTH[t.L];
    const [cx, cz] = ctr(t), y = tileY(t, now), CAP = o || bt ? 0.13 : 0;
    const T3 = [], B3 = [], C3 = [];
    for (let i = 0; i < 6; i++) {
      const a = (60 * i - 30) * Math.PI / 180;
      const x = cx + HS * Math.cos(a), z = cz + HS * Math.sin(a);
      T3.push(pr(x, y, z)); B3.push(pr(x, y - TH, z)); C3.push(pr(x, y - CAP, z));
    }
    const polys = [T3];
    const sy = Math.sin(V.yaw), cy = Math.cos(V.yaw), ga = ctx.globalAlpha;
    ctx.lineWidth = 1; ctx.strokeStyle = '#0b0b0d';
    for (let i = 0; i < 6; i++) {
      const na = 60 * i * Math.PI / 180;
      const nz = Math.cos(na) * sy + Math.sin(na) * cy;
      if (nz <= 0) continue;
      const nx = Math.cos(na) * cy - Math.sin(na) * sy, lit = 0.36 + 0.24 * (1 - nx) / 2;
      const j = (i + 1) % 6, face = [T3[i], T3[j], B3[j], B3[i]];
      // ziemia pod spodem, z ziarnem
      ctx.fillStyle = shade(earth, lit * 1.25); path(face); ctx.fill();
      if (ex) { ctx.globalAlpha = ga * 0.8; ctx.fillStyle = SIDE; ctx.fill(); ctx.globalAlpha = ga; }
      // opaska w kolorze właściciela
      if (CAP) { ctx.fillStyle = shade(top, lit + 0.12); path([T3[i], T3[j], C3[j], C3[i]]); ctx.fill(); }
      path(face); ctx.stroke();
      polys.push(face);
    }
    ctx.fillStyle = top; path(T3); ctx.fill();
    if (ex) { ctx.globalAlpha = ga * (o ? 0.55 : 0.9); ctx.fillStyle = onPlane(TEX[t.L], y); ctx.fill(); ctx.globalAlpha = ga; }
    ctx.stroke();
    if (bt) { // kreski = boty
      ctx.save(); path(T3); ctx.clip();
      const xs = T3.map(p => p[0]), ys = T3.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = x0 - (y1 - y0); x < x1; x += 6) { ctx.moveTo(x, y1); ctx.lineTo(x + (y1 - y0), y0); }
      ctx.stroke(); ctx.restore();
      ctx.strokeStyle = '#0b0b0d'; ctx.lineWidth = 1; path(T3); ctx.stroke();
    }
    hits.push({ t, polys });
    if (dim) return;

    const mx = T3.reduce((s, p) => s + p[0], 0) / 6, my = T3.reduce((s, p) => s + p[1], 0) / 6;
    // granica terytorium: jasna linia tam, gdzie sąsiad należy do kogoś innego
    if (o) {
      const inset = p => [mx + (p[0] - mx) * 0.86, my + (p[1] - my) * 0.86];
      ctx.save(); ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const [dq, dr] = EDGE_DIR[i], n = T(t.L, t.q + dq, t.r + dr);
        if (n && n.owner === t.owner) continue;
        const a = inset(T3[i]), b = inset(T3[(i + 1) % 6]);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
        ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = shade(o.color, 1.5); ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
    }
    if (t !== S.sel && t.owner !== S.me && sources(t, S.me).length) {
      ctx.save(); path(T3); ctx.clip();
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.stroke();
      ctx.setLineDash([5, 4]); ctx.lineWidth = 2.2; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.restore();
    }
    if (t === S.sel) { ctx.lineWidth = 2.6; ctx.strokeStyle = '#fff'; path(T3); ctx.stroke(); }
    const f = S.flash.get(t.key);
    if (f !== undefined) { ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 1 - (now - f) / 1400)})`; path(T3); ctx.stroke(); }

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const ore = t.ore !== null && ex;
    const u = Math.max(fs * 1.9, Math.min(P.sc * 0.78, 58)); // rozmiar znaczników rośnie z przybliżeniem
    let chipAt = null;
    if (o) {
      const im = EMBIMG[t.owner], fort = FORTS.has(t.key);
      const w = u * (fort ? 1.12 : 1), h = w * 122 / 112;
      let ey = my;
      if (fort) { // twierdza: godło na maszcie
        const pole = u * .7;
        ctx.beginPath(); ctx.ellipse(mx, my, u * .22, u * .11, 0, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, my - pole); ctx.strokeStyle = '#0b0b0d'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = '#d8d0c4'; ctx.lineWidth = 1.6; ctx.stroke();
        ey = my - pole - h * 0.38;
      }
      if (im.complete && im.naturalWidth) {
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
        ctx.drawImage(im, mx - w / 2, ey - h / 2, w, h); ctx.restore();
      } else { ctx.font = `600 ${fs}px "Barlow Condensed"`; ctx.fillStyle = '#111'; ctx.fillText(o.tag, mx, my); }
      if (ore) chipAt = fort ? [mx + u * .32, my + u * .05] : [mx + w * .42, ey + h * .24];
    } else if (bt) { // znacznik bota: biały krążek z sylwetką
      const r = u * 0.46;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
      ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.fillStyle = '#eee8df'; ctx.fill(); ctx.restore();
      ctx.lineWidth = 2.5; ctx.strokeStyle = bt.color; ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = '#0b0b0d'; ctx.beginPath(); ctx.arc(mx, my, r + 1.6, 0, 7); ctx.stroke();
      const z = r * 1.45;
      ctx.save(); ctx.translate(mx - z / 2, my - z / 2); ctx.scale(z / 512, z / 512); ctx.fillStyle = '#151515'; ctx.fill(icoPath(bt.icon)); ctx.restore();
      if (ore) chipAt = [mx + r * 1.05, my + r * .55];
    } else if (!ex) { // pinezka: tu nikt nie zaglądał
      const r = u * 0.3, py = my - u * 0.2;
      ctx.beginPath(); ctx.moveTo(mx - r * .55, py + r * .7); ctx.lineTo(mx, my + u * .18); ctx.lineTo(mx + r * .55, py + r * .7); ctx.closePath();
      ctx.fillStyle = '#bdb4a8'; ctx.fill();
      ctx.beginPath(); ctx.arc(mx, py, r, 0, 7); ctx.fillStyle = '#2a2623'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#bdb4a8'; ctx.stroke();
      ctx.fillStyle = '#ece5db'; ctx.font = `700 ${Math.round(r * 1.45)}px "Barlow Condensed"`; ctx.fillText('?', mx, py + 1);
    } else if (t.crate) { // zrzut
      const z = u * 0.8;
      ctx.save(); ctx.translate(mx - z / 2, my - z * .55); ctx.scale(z / 512, z / 512);
      ctx.lineJoin = 'round'; ctx.lineWidth = 46; ctx.strokeStyle = '#0b0b0d'; ctx.stroke(icoPath('wooden-crate'));
      ctx.fillStyle = '#e0a43a'; ctx.fill(icoPath('wooden-crate')); ctx.restore();
      if (ore) chipAt = [mx + z * .62, my + z * .2];
    } else {
      ctx.font = `600 ${fs}px "Barlow Condensed"`; ctx.fillStyle = 'rgba(230,222,210,.75)';
      ctx.fillText(String(t.i).padStart(2, '0'), mx, my + (ore ? -fs * 0.45 : 0));
      if (ore) chipAt = [mx, my + fs * 0.55];
    }
    if (chipAt) { // kafelek pierwiastka
      const O = ORES[t.ore], k = Math.max(fs, u * .42), w = k * 1.3, hh = k * 1.0, x0 = chipAt[0] - w / 2, y0 = chipAt[1] - hh / 2;
      ctx.fillStyle = O.color; ctx.fillRect(x0, y0, w, hh);
      ctx.lineWidth = 1.2; ctx.strokeStyle = '#0b0b0d'; ctx.strokeRect(x0, y0, w, hh);
      ctx.fillStyle = O.ink; ctx.font = `600 ${Math.round(k * 0.74)}px "IBM Plex Mono"`;
      ctx.fillText(O.sym, chipAt[0], chipAt[1] + 0.5);
    }
    if (battleOn(t)) {
      const bx = mx + u * .62, by = my - u * .38, r = Math.max(fs * .62, u * .24);
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = '#0b0b0d'; ctx.stroke();
      ctx.fillStyle = '#000'; ctx.font = `${Math.round(r * 1.25)}px system-ui`; ctx.fillText('⚔', bx, by + 0.5);
    }
  }

  function draw() {
    if (!V.W) return;
    fit();
    const now = performance.now();
    ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    ctx.clearRect(0, 0, V.W, V.H);
    hits = [];
    fortresses();
    const fs = Math.max(10, Math.min(16, P.sc * 0.34));
    const sy = Math.sin(V.yaw), cy = Math.cos(V.yaw);
    for (let L = 5; L >= 0; L--) {
      const dim = S.focus !== null && S.focus !== L;
      ctx.globalAlpha = dim ? 0.14 : 1;
      // etykieta poziomu (w trybie jednego poziomu tylko jego)
      if (!dim) {
      const ly = pr(0, levelY(L) - TH / 2, 0)[1];
      const lx = Math.max(P.lw - 14, P.ox + (-RR - levelY(L) * P.k) * P.sc - 6);
      ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = S.focus === L ? '#fff' : '#c9c4bd';
      ctx.font = `700 ${V.W < 600 ? 20 : 26}px "Barlow Condensed"`;
      ctx.fillText(lvName(L), lx, ly + 2);
      ctx.font = `500 ${V.W < 600 ? 9 : 11}px "IBM Plex Mono"`; ctx.fillStyle = '#7b8089';
      ctx.fillText(LEVELS[L].depth + ' m', lx, ly + 16);
      }

      all.filter(t => t.L === L)
        .map(t => { const [x, z] = ctr(t); return { t, zr: x * sy + z * cy }; })
        .sort((a, b) => a.zr - b.zr)
        .forEach(({ t }) => prism(t, dim, now, fs));

      // linia przekroju
      if (!dim) {
        const row = all.filter(t => t.L === L && t.r === S.row).sort((a, b) => a.q - b.q);
        if (row.length) {
        const y = levelY(L) + 0.005;
        const a = ctr(row[0]), b = ctr(row[row.length - 1]);
        const p1 = pr(a[0] - 0.95, y, a[1]), p2 = pr(b[0] + 0.95, y, b[1]);
        ctx.save(); ctx.setLineDash([2, 4]); ctx.strokeStyle = 'rgba(255,255,255,.38)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); ctx.restore();
        if (L === (S.focus ?? 0)) {
          ctx.font = '500 11px "IBM Plex Mono"'; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.textAlign = 'center';
          ctx.fillText(ROWS[S.row + R], p1[0] + (p1[0] - p2[0]) * 0.06, p1[1] + (p1[1] - p2[1]) * 0.06);
          ctx.fillText(ROWS[S.row + R], p2[0] + (p2[0] - p1[0]) * 0.06, p2[1] + (p2[1] - p1[1]) * 0.06);
        }
        }
      }
    }
    ctx.globalAlpha = 1;

    // pion zaznaczonego: co nad nim, co pod nim
    const t = S.sel;
    if (t) {
      const [x, z] = ctr(t), y = tileY(t, now);
      ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.2;
      const u = up(t), d = down(t);
      if (u) { const a = pr(x, y, z), b = pr(x, tileY(u, now) - TH, z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      if (d) { const a = pr(x, y - TH, z), b = pr(x, tileY(d, now), z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      ctx.restore();
    }
    // droga do terenu
    if (S.path && S.path.length > 1) {
      const pts = S.path.map(p => { const [x, z] = ctr(p); return pr(x, tileY(p, now) + 0.02, z); });
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.6)';
      ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = CLANS[S.me].color; ctx.stroke();
      pts.forEach((p, i) => {
        ctx.beginPath(); ctx.arc(p[0], p[1], i === 0 ? 4 : 5.5, 0, Math.PI * 2);
        ctx.fillStyle = i === 0 ? CLANS[S.me].color : '#0e0f12'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = CLANS[S.me].color; ctx.stroke();
      });
      ctx.restore();
    }
  }

  function inPoly(x, y, pts) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function hit(x, y) {
    for (let i = hits.length - 1; i >= 0; i--) if (hits[i].polys.some(p => inPoly(x, y, p))) return hits[i];
    return null;
  }

  let animOn = false;
  function anim() {
    let moving = false;
    for (const k of ['yaw', 'pitch']) {
      const d = V[k + 'T'] - V[k];
      if (Math.abs(d) > 0.002) { V[k] += d * 0.2; moving = true; } else V[k] = V[k + 'T'];
    }
    gapTargets().forEach((gt, i) => {
      const d = gt - V.g[i];
      if (Math.abs(d) > 0.004) { V.g[i] += d * 0.2; moving = true; } else V.g[i] = gt;
    });
    draw();
    if (moving || S.flash.size) requestAnimationFrame(anim); else animOn = false;
  }
  function kick() { if (!animOn) { animOn = true; requestAnimationFrame(anim); } }

  let drag = null;
  cv.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, yaw: V.yaw, pitch: V.pitch, moved: false };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 4) { drag.moved = true; cv.classList.add('drag'); tip.hidden = true; }
      if (drag.moved) {
        V.yaw = V.yawT = drag.yaw + dx * 0.008;
        V.pitch = V.pitchT = Math.max(0.3, Math.min(1.3, drag.pitch - dy * 0.005));
        $('#lowBtn').classList.toggle('on', V.pitch > 0.9);
        V.g = gapTargets();
        draw();
      }
      return;
    }
    const h = hit(mx, my);
    cv.classList.toggle('hand', !!h);
    if (h) {
      const t = h.t, ex = explored(t);
      tip.innerHTML = `<span class="mono">${code(t)}</span>${ex ? t.name : 'nieodkryty'} · ${!ex ? '?' : t.owner !== null ? CLANS[t.owner].name : t.bot !== null ? BOTS[t.bot].name + ' (boty)' : 'wolny'}${ex ? ` · <b>${t.pts} pkt</b>${t.ore !== null ? ' · ' + ORES[t.ore].name.toLowerCase() : ''}` : ''}`;
      tip.style.left = mx + 'px'; tip.style.top = my + 'px'; tip.hidden = false;
    } else tip.hidden = true;
  });
  cv.addEventListener('pointerup', e => {
    if (drag && !drag.moved) {
      const r = cv.getBoundingClientRect();
      const h = hit(e.clientX - r.left, e.clientY - r.top);
      if (h) select(h.t);
    }
    drag = null; cv.classList.remove('drag');
  });
  cv.addEventListener('pointerleave', () => { tip.hidden = true; });

  $('#tools3d').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const v = b.dataset.v;
    if (v === 'left') V.yawT -= Math.PI / 4;
    if (v === 'right') V.yawT += Math.PI / 4;
    if (v === 'fold') {
      if (S.focus !== null) { S.focus = null; V.folded = false; renderAll(); }
      else V.folded = !V.folded;
      syncTools();
    }
    if (v === 'low') { const top = V.pitchT > 0.9; V.pitchT = top ? 0.55 : 1.12; b.classList.toggle('on', !top); }
    kick();
  });

  function resize() {
    const r = wrap.getBoundingClientRect();
    V.W = r.width; V.H = r.height; V.dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(V.W * V.dpr); cv.height = Math.round(V.H * V.dpr);
    draw();
  }
  new ResizeObserver(resize).observe(wrap);

  // ---------- mapa 2D: jeden poziom z góry; tam, gdzie nie ma terenu, jest przeszkoda ----------
  const OBST = {
    skala: { name: 'Twarda skała', what: 'granit; kilof się odbija, tędy nie przejdziesz', base: '#62594f' },
    gruz: { name: 'Zwałowisko', what: 'luźny gruz i stare hałdy poza kopalnią', base: '#7d7062' },
    woda: { name: 'Osadnik', what: 'zalany staw osadowy; trzeba go obejść', base: '#16323a' },
    zapad: { name: 'Zapadlisko', what: 'zawalony środek pierścienia: gruz i pustka', base: '#0d0b0a' },
    jezioro: { name: 'Podziemne jezioro', what: 'czarna woda; nikt nie wie, jak jest głęboka', base: '#10262d' },
    krysztal: { name: 'Grota kryształów', what: 'kryształy twardsze od stali', base: '#3a3550' },
    magma: { name: 'Żyła magmy', what: 'rozgrzana skała; przy niej nie da się walczyć', base: '#2c1813' },
  };
  const R2 = R + 1; // pierścień skały dookoła mapy
  const SPECIAL = [
    { woda: ['0,2', '1,2', '0,3', '-1,3', '1,3', '0,4', '-1,4'] },
    { zapad: ['0,0', '1,0', '1,-1', '0,-1', '-1,0', '-1,1', '0,1'] },
    { jezioro: ['0,1', '1,1', '0,2', '1,2'] },
    { krysztal: ['2,1', '3,0', '1,2', '3,-1'] },
    { krysztal: ['1,1', '-1,-1', '2,-1', '-2,1'] },
    { magma: ['2,0', '2,1', '-2,2', '-2,3', '1,-1', '3,-1', '3,0'] },
  ];
  function obstAt(L, q, r) {
    if (T(L, q, r)) return null;
    for (const [type, list] of Object.entries(SPECIAL[L])) if (list.includes(q + ',' + r)) return type;
    return L === 0 ? 'gruz' : 'skala';
  }
  const map2d = $('#map2d');
  const level2d = () => S.focus ?? S.sel.L;
  const RELIEF = ['skala', 'gruz', 'krysztal', 'magma'];

  function render2D() {
    if (S.view !== '2d') return;
    const L = level2d(), s = 46, lv = LEVELS[L], me = S.me;
    const rr = rng(100 + L * 17);
    const cells = [];
    for (let r = -R2; r <= R2; r++)
      for (let q = Math.max(-R2, -r - R2); q <= Math.min(R2, -r + R2); q++)
        cells.push({ q, r, x: SQ3 * s * (q + r / 2), y: 1.5 * s * r, t: T(L, q, r), ob: obstAt(L, q, r) });
    const at = (q, r) => cells.find(c => c.q === q && c.r === r);
    const xw = SQ3 * s * (R2 + 0.5) + 6, yh = 1.5 * s * R2 + s + 6;
    const byType = {};
    cells.filter(c => c.ob).forEach(c => (byType[c.ob] = byType[c.ob] || []).push(c));
    const cen = list => [list.reduce((a, c) => a + c.x, 0) / list.length, list.reduce((a, c) => a + c.y, 0) / list.length];
    const hp = (c, k = 1.02) => hexPts(c.x, c.y, s * k);
    const f1 = v => v.toFixed(1);
    let defs = '', g = '';

    // skała z reliefem (też pod kryształami i magmą)
    g += `<g filter="url(#rockF)">` + cells.filter(c => RELIEF.includes(c.ob))
      .map(c => `<polygon data-ob="${c.ob}" points="${hp(c, 1.035)}" fill="${OBST[c.ob].base}"/>`).join('') + `</g>`;
    // pęknięcia i kamyki
    cells.filter(c => c.ob === 'skala' || c.ob === 'gruz').forEach(c => {
      if (c.ob === 'gruz') {
        for (let i = 0; i < 7; i++) g += `<ellipse cx="${f1(c.x + (rr() - .5) * s * 1.3)}" cy="${f1(c.y + (rr() - .5) * s * 1.2)}" rx="${f1(2 + rr() * 4)}" ry="${f1(1.5 + rr() * 3)}" fill="${['#9a8c7b', '#5b5148', '#b3a491'][i % 3]}" opacity=".7"/>`;
      }
      if (rr() > 0.5) return;
      let x = c.x + (rr() - .5) * s, y = c.y + (rr() - .5) * s, a = rr() * Math.PI * 2, d = `M${f1(x)} ${f1(y)}`;
      for (let i = 0; i < 5; i++) { a += (rr() - .5) * 1.3; x += Math.cos(a) * s * .26; y += Math.sin(a) * s * .26; d += ` L${f1(x)} ${f1(y)}`; }
      g += `<path d="${d}" fill="none" stroke="rgba(8,6,5,.75)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" transform="translate(.9 1)" fill="none" stroke="rgba(255,240,220,.13)" stroke-width="1"/>`;
    });
    // woda i jezioro
    ['woda', 'jezioro'].forEach(ty => {
      const list = byType[ty]; if (!list) return;
      const [cx, cy] = cen(list);
      defs += `<radialGradient id="${ty}G" gradientUnits="userSpaceOnUse" cx="${f1(cx)}" cy="${f1(cy)}" r="${s * 2.6}"><stop offset="0" stop-color="${ty === 'woda' ? '#2e6069' : '#1a4550'}"/><stop offset=".65" stop-color="${ty === 'woda' ? '#173b42' : '#0e262d'}"/><stop offset="1" stop-color="#071215"/></radialGradient>
        <clipPath id="${ty}C">${list.map(c => `<polygon points="${hp(c)}"/>`).join('')}</clipPath>`;
      g += `<g data-ob="${ty}">${list.map(c => `<polygon points="${hp(c)}" fill="url(#${ty}G)"/>`).join('')}
        <g clip-path="url(#${ty}C)" fill="none">${[0.45, 0.9, 1.45, 2.05, 2.7, 3.4].map((k, i) => `<ellipse cx="${f1(cx + 8)}" cy="${f1(cy - 6)}" rx="${f1(s * k)}" ry="${f1(s * k * .6)}" stroke="rgba(175,230,240,${(0.2 - i * 0.025).toFixed(3)})" stroke-width="1.2"/>`).join('')}
        <ellipse cx="${f1(cx - s * .5)}" cy="${f1(cy - s * .45)}" rx="${s * .7}" ry="${s * .12}" fill="rgba(220,245,250,.12)"/></g></g>`;
    });
    // zapadlisko: czarna dziura i gruz na brzegach
    if (byType.zapad) {
      const list = byType.zapad, [cx, cy] = cen(list), Rz = s * 2.25;
      defs += `<radialGradient id="zapG" gradientUnits="userSpaceOnUse" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(Rz)}"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#050403"/><stop offset=".8" stop-color="#1d1713"/><stop offset="1" stop-color="#3a3029"/></radialGradient>
        <clipPath id="zapC">${list.map(c => `<polygon points="${hp(c)}"/>`).join('')}</clipPath>`;
      let rub = '';
      for (let i = 0; i < 90; i++) {
        const a = rr() * Math.PI * 2, d = Rz * (0.62 + rr() * 0.5), z = 2.5 + rr() * 6.5;
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.96;
        let p = ''; for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2 + rr() * .6; const m = z * (0.6 + rr() * 0.5); p += f1(x + Math.cos(b) * m) + ',' + f1(y + Math.sin(b) * m) + ' '; }
        rub += `<polygon points="${p}" fill="${['#776b5f', '#4f463e', '#958878', '#3a332d'][i % 4]}" stroke="rgba(0,0,0,.55)" stroke-width=".8"/>`;
      }
      g += `<g data-ob="zapad">${list.map(c => `<polygon points="${hp(c)}" fill="url(#zapG)"/>`).join('')}<g clip-path="url(#zapC)">${rub}</g></g>`;
    }
    // kryształy
    (byType.krysztal || []).forEach(c => {
      let sh = '';
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (rr() - .5) * 1.9, len = s * (0.32 + rr() * 0.42), w = s * (0.07 + rr() * 0.06);
        const bx = c.x + (rr() - .5) * s * .95, by = c.y + (rr() - .15) * s * .55;
        const ux = Math.cos(a), uy = Math.sin(a), px = -uy * w, py = ux * w;
        const pts = [[bx + px, by + py], [bx + ux * len * .78 + px * .8, by + uy * len * .78 + py * .8], [bx + ux * len, by + uy * len], [bx + ux * len * .78 - px * .8, by + uy * len * .78 - py * .8], [bx - px, by - py]];
        sh += `<polygon points="${pts.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="url(#crystG)" stroke="rgba(255,255,255,.75)" stroke-width=".7"/><path d="M${f1(bx)} ${f1(by)}L${f1(bx + ux * len)} ${f1(by + uy * len)}" stroke="rgba(255,255,255,.55)" stroke-width=".6"/>`;
      }
      g += `<g data-ob="krysztal" filter="url(#glowF)">${sh}</g>`;
    });
    // magma: świecące pęknięcia łączą sąsiednie komórki magmy
    if (byType.magma) {
      defs += `<radialGradient id="magG"><stop offset="0" stop-color="rgba(255,110,30,.5)"/><stop offset="1" stop-color="rgba(255,60,10,0)"/></radialGradient>`;
      let lines = '';
      const jag = (x1, y1, x2, y2) => { let d = `M${f1(x1)} ${f1(y1)}`; for (let k = 1; k < 5; k++) { const t = k / 5; d += ` L${f1(x1 + (x2 - x1) * t + (rr() - .5) * 12)} ${f1(y1 + (y2 - y1) * t + (rr() - .5) * 12)}`; } return d + ` L${f1(x2)} ${f1(y2)}`; };
      byType.magma.forEach(c => {
        g += `<circle data-ob="magma" cx="${f1(c.x)}" cy="${f1(c.y)}" r="${s * 1.05}" fill="url(#magG)"/>`;
        DIRS.forEach(([dq, dr], i) => {
          const n = at(c.q + dq, c.r + dr);
          if (n && n.ob === 'magma' && i < 3) lines += jag(c.x, c.y, n.x, n.y) + ' ';
        });
        for (let k = 0; k < 2; k++) { const a = rr() * Math.PI * 2; lines += jag(c.x, c.y, c.x + Math.cos(a) * s * .8, c.y + Math.sin(a) * s * .8) + ' '; }
      });
      g += `<g data-ob="magma" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${lines}" stroke="#ff5a1f" stroke-width="3.4" filter="url(#glowF)"/><path d="${lines}" stroke="#ffd98a" stroke-width="1.1"/></g>`;
    }
    // podpisy przeszkód
    const labels = [];
    Object.entries(byType).forEach(([ty, list]) => {
      if (ty === 'skala' || ty === 'gruz') return;
      const [x, y] = cen(list);
      const near = list.reduce((b, c) => Math.hypot(c.x - x, c.y - y) < Math.hypot(b.x - x, b.y - y) ? c : b);
      const lx = ty === 'woda' || ty === 'jezioro' || ty === 'zapad' ? x : near.x, ly = ty === 'woda' || ty === 'jezioro' || ty === 'zapad' ? y : near.y;
      labels.push([lx, ly + (ty === 'krysztal' ? s * .62 : 4), OBST[ty].name]);
    });
    const baseTy = L === 0 ? 'gruz' : 'skala';
    const rocky = cells.filter(c => c.ob === baseTy && hd(c.q, c.r) <= R)
      .map(c => ({ c, n: DIRS.filter(([dq, dr]) => { const n = at(c.q + dq, c.r + dr); return n && n.ob === baseTy; }).length }))
      .sort((a, b) => b.n - a.n);
    if (rocky.length) labels.push([rocky[0].c.x, rocky[0].c.y + 4, OBST[baseTy].name]);

    // tereny: płyty z cieniem
    const tc = cells.filter(c => c.t);
    g += `<g filter="url(#shadowF)">${tc.map(c => `<polygon points="${hexPts(c.x, c.y, s * .94)}" fill="#0b0a09"/>`).join('')}</g>`;
    tc.forEach(c => {
      const t = c.t, ex = explored(t), o = t.owner !== null ? CLANS[t.owner] : null, bt = ex && t.bot !== null ? BOTS[t.bot] : null;
      const ink = !ex ? '#7a7168' : o || bt ? '#111' : '#efe8de';
      const pts = hexPts(c.x, c.y, s * .92), sel = t === S.sel;
      let h = `<g class="t2" data-k="${t.key}"><polygon points="${pts}" fill="${fill2d(t)}"/>`;
      if (bt) h += `<polygon points="${pts}" fill="url(#hatch)"/>`;
      if (!o) h += `<polygon points="${hexPts(c.x, c.y, s * .84)}" fill="none" stroke="rgba(255,255,255,${bt ? .32 : .1})"/>`;
      if (!ex) h += `<text class="t2-q" x="${c.x}" y="${c.y + 9}">?</text><text class="t2-code" x="${c.x}" y="${f1(c.y - s * .5)}" fill="${ink}">${code(t)}</text>`;
      else {
        h += `<text class="t2-code" x="${c.x}" y="${f1(c.y - s * .5)}" fill="${ink}">${code(t)}</text>`;
        if (o) h += embNest(t.owner, c.x - 15, c.y - s * .46, 30);
        else if (bt) h += `<circle cx="${c.x}" cy="${f1(c.y - s * .13)}" r="12" fill="#eee8df" stroke="${bt.color}" stroke-width="2.5"/><svg x="${c.x - 9}" y="${f1(c.y - s * .13 - 9)}" width="18" height="18" viewBox="0 0 512 512"><path fill="#151515" d="${ICON[bt.icon] || ''}"/></svg>`;
        else if (t.crate) h += `<svg x="${c.x - 12}" y="${f1(c.y - s * .42)}" width="24" height="24" viewBox="0 0 512 512"><path fill="#e0a43a" stroke="#0b0b0d" stroke-width="36" paint-order="stroke" d="${ICON['wooden-crate']}"/></svg>`;
        else h += `<circle cx="${c.x}" cy="${f1(c.y - s * .12)}" r="4" fill="none" stroke="${ink}" stroke-opacity=".5"/>`;
        const nm = t.name.length > 11 ? t.name.slice(0, 10) + '…' : t.name;
        h += `<text class="t2-name" x="${c.x}" y="${f1(c.y + s * .3)}" fill="${ink}">${nm}</text>`;
        const hasOre = t.ore !== null;
        h += `<text class="t2-pts" x="${f1(c.x + (hasOre ? 1 : 0))}" y="${f1(c.y + s * .6)}" fill="${ink}"${hasOre ? ' style="text-anchor:end"' : ''}>${t.pts} pkt</text>`;
        if (hasOre) { const O = ORES[t.ore]; h += `<rect x="${f1(c.x + 4)}" y="${f1(c.y + s * .6 - 10)}" width="20" height="13" fill="${O.color}" stroke="rgba(0,0,0,.6)"/><text class="t2-ore" x="${f1(c.x + 14)}" y="${f1(c.y + s * .6)}" fill="${O.ink}">${O.sym}</text>`; }
      }
      const my = f1(c.y - s * .2);
      if (down(t)) h += `<g class="sh"><circle cx="${f1(c.x + s * .55)}" cy="${my}" r="7.5"/><text x="${f1(c.x + s * .55)}" y="${f1(c.y - s * .2 + 3.2)}">▼</text></g>`;
      if (up(t)) h += `<g class="sh"><circle cx="${f1(c.x - s * .55)}" cy="${my}" r="7.5"/><text x="${f1(c.x - s * .55)}" y="${f1(c.y - s * .2 + 3.2)}">▲</text></g>`;
      if (!sel && t.owner !== me && sources(t, me).length) h += `<polygon points="${hexPts(c.x, c.y, s * .9)}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="4"/><polygon points="${hexPts(c.x, c.y, s * .9)}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 4"/>`;
      if (o) { // granica terytorium
        const v = i => { const a = (60 * i - 30) * Math.PI / 180; return [c.x + s * .84 * Math.cos(a), c.y + s * .84 * Math.sin(a)]; };
        let d = '';
        for (let i = 0; i < 6; i++) { const [dq, dr] = EDGE_DIR[i], n = T(L, t.q + dq, t.r + dr); if (n && n.owner === t.owner) continue; const [x1, y1] = v(i), [x2, y2] = v((i + 1) % 6); d += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`; }
        if (d) h += `<path d="${d}" stroke="rgba(0,0,0,.35)" stroke-width="5" stroke-linecap="round"/><path d="${d}" stroke="${shade(o.color, 1.5)}" stroke-width="2.4" stroke-linecap="round"/>`;
      }
      if (sel) h += `<polygon points="${hexPts(c.x, c.y, s * .97)}" fill="none" stroke="#fff" stroke-width="3.5"/>`;
      if (battleOn(t)) h += `<circle cx="${f1(c.x + s * .45)}" cy="${f1(c.y - s * .6)}" r="9" fill="#fff" stroke="#0b0b0d" stroke-width="1.5"/><text x="${f1(c.x + s * .45)}" y="${f1(c.y - s * .6 + 4)}" text-anchor="middle" font-size="11" font-family="system-ui">⚔</text>`;
      g += h + '</g>';
    });
    g += labels.map(([x, y, t]) => `<text class="ob-l" x="${f1(x)}" y="${f1(y)}">${t.toUpperCase()}</text>`).join('');
    // droga do celu (odcinki na tym poziomie)
    if (S.path && S.path.length > 1) {
      const pos = t => [SQ3 * s * (t.q + t.r / 2), 1.5 * s * t.r];
      let d = '';
      for (let i = 1; i < S.path.length; i++) {
        const a = S.path[i - 1], b = S.path[i];
        if (a.L === L && b.L === L) { const [x1, y1] = pos(a), [x2, y2] = pos(b); d += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`; }
      }
      const col = CLANS[me].color;
      g += `<path d="${d}" fill="none" stroke="rgba(0,0,0,.6)" stroke-width="8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
      S.path.filter(p => p.L === L).forEach(p => { const [x, y] = pos(p); g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="#0e0f12" stroke="${col}" stroke-width="2.5"/>`; });
    }
    // tytuł poziomu
    g += `<text class="m-title" x="${f1(-xw + 8)}" y="${f1(-yh + 26)}">${lvName(L)} · ${lv.name.toUpperCase()}</text><text class="m-sub" x="${f1(-xw + 8)}" y="${f1(-yh + 44)}">${lv.depth} m · ${lv.shape}</text>`;

    map2d.setAttribute('viewBox', `${f1(-xw)} ${f1(-yh)} ${f1(2 * xw)} ${f1(2 * yh)}`);
    map2d.innerHTML = `<defs>${defs}</defs>${g}`;
    $('#tools2d').innerHTML = LEVELS.map((_, i) => `<button class="${i === L ? 'on' : ''}" data-l="${i}" title="${LEVELS[i].name}">${lvName(i)}</button>`).join('');
  }
  map2d.addEventListener('click', e => { const el = e.target.closest('[data-k]'); if (el) select(tiles.get(el.dataset.k)); });
  map2d.addEventListener('mousemove', e => {
    const r = wrap.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    const k = e.target.closest('[data-k]'), ob = e.target.closest('[data-ob]');
    if (k) {
      const t = tiles.get(k.dataset.k), ex = explored(t);
      tip.innerHTML = `<span class="mono">${code(t)}</span>${ex ? t.name : 'nieodkryty'} · ${!ex ? '?' : t.owner !== null ? CLANS[t.owner].name : t.bot !== null ? BOTS[t.bot].name + ' (boty)' : 'wolny'}${down(t) ? ' · ▼ zejście' : ''}${up(t) ? ' · ▲ wyjście' : ''}`;
    } else if (ob) {
      const O = OBST[ob.dataset.ob];
      tip.innerHTML = `<b>${O.name}</b> · ${O.what}`;
    } else { tip.hidden = true; return; }
    tip.style.left = mx + 'px'; tip.style.top = my + 'px'; tip.hidden = false;
  });
  map2d.addEventListener('mouseleave', () => { tip.hidden = true; });
  $('#tools2d').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const L = +b.dataset.l;
    S.focus = L;
    if (S.sel.L !== L) { S.sel = all.find(t => t.L === L && t.owner === S.me) || all.find(t => t.L === L && explored(t)) || levelTiles(L)[0]; S.row = S.sel.r; S.form = { src: 0, slot: 0, fmt: 0 }; }
    renderAll();
  });
  const CAPS = {
    '3d': 'Cała mapa: powierzchnia na górze, pod nią poziomy w głąb. Przeciągnij, żeby obrócić. Kliknij teren.',
    '2d': 'Jeden poziom z góry. Tam, gdzie nie ma terenu, jest przeszkoda: skała, woda, zapadlisko, kryształy albo magma. ▼ i ▲ pokazują, gdzie da się zejść niżej albo wyjść wyżej.',
  };
  function setView(v) {
    S.view = v;
    $('#views').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
    cv.hidden = v !== '3d'; map2d.toggleAttribute('hidden', v !== '2d'); // SVG nie ma właściwości hidden
    $('#tools3d').hidden = v !== '3d'; $('#tools2d').hidden = v !== '2d';
    $('#legend3d').hidden = v !== '3d'; $('#legend2d').hidden = v !== '2d';
    $('#viewCap').textContent = CAPS[v];
    tip.hidden = true;
    renderAll();
  }
  $('#views').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setView(b.dataset.view); });

  // ---------- przekrój ----------
  function renderXS() {
    const W = 1000, LW = 96, sky = 30, rh = 84, colW = 128, cw = 114, ch = 46;
    const H = sky + 6 * rh + 6;
    const mid = LW + (W - LW) / 2;
    const me = S.me;
    let g = `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs>`;
    g += `<text x="${LW}" y="18" fill="#7b8089" font-size="11">powierzchnia · przekrój ${ROWS[S.row + R]}–${ROWS[S.row + R]}</text>`;
    for (let L = 0; L < 6; L++) {
      const y0 = sky + L * rh;
      const foc = S.focus === L;
      g += `<rect x="${LW - 8}" y="${y0}" width="${W - LW + 8}" height="${rh}" fill="${STRATA[L]}"/>`;
      g += `<image href="media/ziemia.jpg" x="${LW - 8}" y="${y0}" width="${W - LW + 8}" height="${rh}" preserveAspectRatio="xMidYMid slice" opacity="${0.34 - L * 0.04}" style="mix-blend-mode:luminosity"/>`;
      if (foc) g += `<rect x="${LW - 8}" y="${y0}" width="${W - LW + 8}" height="${rh}" fill="none" stroke="#55585f"/>`;
      g += `<text x="${LW - 20}" y="${y0 + rh / 2 + 2}" text-anchor="end" fill="${foc ? '#fff' : '#c9c4bd'}" font-family="Barlow Condensed" font-weight="700" font-size="26">${lvName(L)}</text>`;
      g += `<text x="${LW - 20}" y="${y0 + rh / 2 + 18}" text-anchor="end" fill="#7b8089" font-size="10">${LEVELS[L].depth} m</text>`;
    }
    g += `<path d="M${LW - 8} ${sky}H${W}" stroke="#8d8579" stroke-width="2"/>`;
    const row = r => all.filter(t => t.r === S.row && t.L === r).sort((a, b) => a.q - b.q);
    const cx = t => mid + (t.q + t.r / 2) * colW;
    const cyTop = t => sky + t.L * rh + (rh - ch) / 2;
    // szyby: ten sam klan nad sobą
    for (let L = 0; L < 5; L++) row(L).forEach(t => {
      const d = down(t);
      if (d && t.owner !== null && t.owner === d.owner) {
        g += `<rect x="${cx(t) - 5}" y="${cyTop(t) + ch}" width="10" height="${rh - ch}" fill="${shade(CLANS[t.owner].color, 0.75)}"/>`;
      }
    });
    // przeszkody tam, gdzie w rzędzie nie ma terenu
    for (let L = 0; L < 6; L++) {
      const r = S.row;
      for (let q = Math.max(-R, -r - R); q <= Math.min(R, -r + R); q++) {
        const ob = obstAt(L, q, r); if (!ob) continue;
        const x = mid + (q + r / 2) * colW - colW / 2 + 2, y = sky + L * rh + 8, w = colW - 4, hh = rh - 16, O = OBST[ob];
        if (RELIEF.includes(ob)) g += `<g filter="url(#rockF)"><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${O.base}"/></g>`;
        else if (ob === 'zapad') g += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="#050404"/><path d="M${x + 10} ${y + hh - 6}l12 -8 10 6 14 -10 12 7 16 -6 14 9 20 -7" fill="none" stroke="#5b5148" stroke-width="3"/>`;
        else g += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="#10262d"/><path d="M${x + 12} ${y + 22}h${w - 24}M${x + 24} ${y + 34}h${w - 48}" stroke="rgba(175,230,240,.22)"/>`;
        if (ob === 'krysztal') g += `<g filter="url(#glowF)"><polygon points="${x + w * .3},${y + hh - 8} ${x + w * .36},${y + 12} ${x + w * .42},${y + hh - 8}" fill="url(#crystG)"/><polygon points="${x + w * .5},${y + hh - 8} ${x + w * .6},${y + 18} ${x + w * .64},${y + hh - 8}" fill="url(#crystG)"/></g>`;
        if (ob === 'magma') g += `<path d="M${x + 6} ${y + hh * .6}l18 -8 14 10 22 -12 16 9 24 -6 20 8" fill="none" stroke="#ff5a1f" stroke-width="3" filter="url(#glowF)"/>`;
        g += `<text x="${x + w / 2}" y="${y + hh / 2 + 4}" text-anchor="middle" fill="rgba(240,232,220,.7)" font-size="10.5" font-family="Barlow Condensed" font-weight="600" letter-spacing="1.5" style="paint-order:stroke;stroke:rgba(0,0,0,.6);stroke-width:3px">${O.name.toUpperCase()}</text>`;
      }
    }
    // komnaty
    for (let L = 0; L < 6; L++) row(L).forEach(t => {
      const x = cx(t) - cw / 2, y = cyTop(t), ex = explored(t), o = t.owner !== null ? CLANS[t.owner] : null;
      const sel = t === S.sel;
      const bt = ex && t.bot !== null;
      const fill = fill2d(t);
      const ink = !ex ? '#6a625a' : o || bt ? '#111' : '#e6dfd6';
      g += `<g class="cell" data-k="${t.key}">`;
      g += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${fill}"${!ex ? ' stroke="#2b2826" stroke-dasharray="3 3"' : ''}/>`;
      if (bt) g += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="url(#hatch)"/><rect x="${x + 4}" y="${y + 24}" width="${cw - 8}" height="18" fill="${fill}"/>`;
      if (sel) g += `<rect x="${x - 3}" y="${y - 3}" width="${cw + 6}" height="${ch + 6}" fill="none" stroke="#fff" stroke-width="2.5"/>`;
      g += `<text x="${x + 8}" y="${y + 17}" fill="${ink}" font-size="11">${code(t)}</text>`;
      if (bt) g += `<svg x="${x + cw - 30}" y="${y + 3}" width="26" height="26" viewBox="0 0 512 512"><path fill="#111" d="${ICON[BOTS[t.bot].icon] || ''}"/></svg>`;
      else if (o) g += embNest(t.owner, x + cw - 27, y + 3, 23);
      else if (ex && t.crate) g += `<svg x="${x + cw - 28}" y="${y + 4}" width="22" height="22" viewBox="0 0 512 512"><path fill="#e0a43a" stroke="#111" stroke-width="30" paint-order="stroke" d="${ICON['wooden-crate']}"/></svg>`;
      else g += `<text x="${x + cw - 8}" y="${y + 17}" text-anchor="end" fill="${ink}" font-family="Barlow Condensed" font-weight="700" font-size="15">${!ex ? '?' : ''}</text>`;
      if (ex && t.ore !== null) g += `<rect x="${x + cw - 26}" y="${y + ch - 19}" width="22" height="15" fill="${ORES[t.ore].color}" stroke="rgba(0,0,0,.6)"/><text x="${x + cw - 15}" y="${y + ch - 8}" text-anchor="middle" fill="${ORES[t.ore].ink}" font-size="10" font-weight="600">${ORES[t.ore].sym}</text>`;
      g += `<text x="${x + 8}" y="${y + 37}" fill="${ink}" font-family="Barlow" font-size="12.5" opacity=".85">${ex ? t.name : 'nieodkryty'}</text>`;
      if (battleOn(t)) g += `<circle cx="${x + cw}" cy="${y}" r="9" fill="#fff" stroke="#0b0b0d" stroke-width="1.5"/><text x="${x + cw}" y="${y + 4}" text-anchor="middle" font-size="11" font-family="system-ui">⚔</text>`;
      g += `</g>`;
    });
    // strzałki: dokąd mój klan może uderzyć
    for (let L = 0; L < 6; L++) {
      const rw = row(L);
      rw.forEach((t, i) => {
        const n = rw[i + 1];
        if (n && n.q === t.q + 1) {
          const yA = cyTop(t) + ch / 2;
          if (t.owner === me && n.owner !== me) g += `<path d="M${cx(t) + cw / 2 + 4} ${yA}H${cx(n) - cw / 2 - 6}" stroke="#fff" stroke-width="2" marker-end="url(#ah)"/>`;
          if (n.owner === me && t.owner !== me) g += `<path d="M${cx(n) - cw / 2 - 4} ${yA}H${cx(t) + cw / 2 + 6}" stroke="#fff" stroke-width="2" marker-end="url(#ah)"/>`;
        }
        const d = down(t);
        if (d) {
          const y1 = cyTop(t) + ch + 3, y2 = cyTop(d) - 5;
          if (t.owner === me && d.owner !== me) g += `<path d="M${cx(t) + 26} ${y1}V${y2}" stroke="#fff" stroke-width="2" marker-end="url(#ah)"/>`;
          if (d.owner === me && t.owner !== me) g += `<path d="M${cx(t) - 26} ${y2 + 2}V${y1 + 2}" stroke="#fff" stroke-width="2" marker-end="url(#ah)"/>`;
        }
      });
    }
    const svg = $('#xs');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = g;
    $('#xsName').textContent = `${ROWS[S.row + R]}–${ROWS[S.row + R]}`;
    $('#rows').innerHTML = ROWS.map((n, i) => `<button class="${i - R === S.row ? 'on' : ''}" data-r="${i - R}" title="Rząd ${n}">${n}</button>`).join('');
  }
  $('#xs').addEventListener('click', e => { const c = e.target.closest('.cell'); if (c) select(tiles.get(c.dataset.k)); });
  $('#rows').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.row = +b.dataset.r; renderXS(); draw(); });

  // ---------- walki, klany, kronika ----------
  function renderBattles() {
    const rows = [...S.battles].sort((a, b) => a.slot - b.slot).map(b => {
      const st = b.st === 'ok' ? ['ok', 'potwierdzona'] : b.st === 'exp' ? ['exp', b.bot !== null ? 'na boty' : 'wyprawa'] : ['wait', 'czeka na ' + CLANS[b.def].tag];
      const mine = b.att === S.me || b.def === S.me;
      return `<tr class="click${b.t === S.sel ? ' sel' : ''}${mine ? ' me' : ''}" data-k="${b.t.key}">
        <td class="mono">${SLOTS[b.slot]}</td>
        <td><span class="mono">${code(b.t)}</span> ${b.t.name}</td>
        <td><div class="vs">${embSVG(b.att, 'xs')}${sw(b.att)}<em>vs</em>${b.def !== null ? embSVG(b.def, 'xs') : ''}${swDef(b.def, b.bot)}</div></td>
        <td>${DIRL[b.dir]}<br><span class="mono" style="color:var(--muted);font-size:12px">${FMTS[b.fmt]}</span></td>
        <td><span class="st ${st[0]}">${st[1]}</span></td></tr>`;
    }).join('');
    $('#battles').innerHTML = `<thead><tr><th>Termin</th><th>Teren</th><th>Kto</th><th>Jak</th><th>Status</th></tr></thead><tbody>${rows || '<tr><td colspan="5" style="color:var(--muted)">Brak umówionych walk.</td></tr>'}</tbody>`;
  }
  $('#battles').addEventListener('click', e => { const tr = e.target.closest('tr[data-k]'); if (tr) select(tiles.get(tr.dataset.k)); });

  function renderClans() {
    const rows = CLANS.map((c, i) => {
      const per = LEVELS.map((_, L) => all.filter(t => t.L === L && t.owner === i).length);
      const mine = all.filter(t => t.owner === i);
      const tok = mine.reduce((s, t) => s + t.pts, 0);
      const ores = ORES.map((_, o) => mine.filter(t => t.ore === o).length);
      return { c, i, per, tok, ores };
    }).sort((a, b) => b.tok - a.tok);
    $('#clans').innerHTML = `<thead><tr><th>Klan</th><th>Gracze</th>${LEVELS.map((_, L) => `<th class="lvc">${lvName(L)}</th>`).join('')}<th>Złoża</th><th class="tok">Pkt/dzień</th></tr></thead><tbody>` +
      rows.map(({ c, i, per, tok, ores }) => `<tr class="${i === S.me ? 'me' : ''}">
        <td><div class="vs">${embSVG(i, 'sm')}${sw(i)} ${c.name}</div></td>
        <td><div class="members" title="${c.members} graczy">${'<i></i>'.repeat(c.members)}</div></td>
        ${per.map(n => `<td class="lvc${n ? '' : ' z'}">${n || '·'}</td>`).join('')}
        <td class="ores">${ores.map((n, o) => n ? chip(o) + (n > 1 ? `<small>×${n}</small>` : '') : '').join('')}</td>
        <td class="tok">${tok}</td></tr>`).join('') + '</tbody>'
      + `<tbody class="bots"><tr><th colspan="${LEVELS.length + 4}">Boty (PvE)</th></tr>` + BOTS.map((b, i) => `<tr>
        <td><div class="vs"><span class="emb sm bot" style="background-color:${b.color}">${icoSVG(b.icon)}</span>${swBot(i)} ${b.name}</div></td>
        <td class="bw">${b.what}</td>
        ${LEVELS.map((_, L) => { const n = all.filter(t => t.L === L && t.bot === i).length; return `<td class="lvc${n ? '' : ' z'}">${n || '·'}</td>`; }).join('')}
        <td></td><td class="tok">${'●'.repeat(b.power)}${'○'.repeat(3 - b.power)}</td></tr>`).join('') + '</tbody>';
  }
  function renderLog() {
    $('#log').innerHTML = S.log.slice(0, 8).map(l => `<li class="${l.isNew ? 'new' : ''}"><span class="mono">${l.when}</span>${l.html}</li>`).join('');
  }

  // ---------- grasz jako ----------
  const asSel = $('#asClan');
  asSel.innerHTML = CLANS.map((c, i) => `<option value="${i}">${c.tag} · ${c.name}</option>`).join('');
  asSel.addEventListener('change', () => { S.me = +asSel.value; S.form = { src: 0, slot: 0, fmt: 0 }; renderAll(); });

  function syncTools() {
    $('#foldBtn').textContent = S.focus !== null ? 'Wszystkie' : V.folded ? 'Rozsuń' : 'Złóż';
  }
  function renderHeroClans() {
    const el = $('#heroClans'); if (!el) return;
    const rows = CLANS.map((c, i) => { const m = all.filter(t => t.owner === i); return { c, i, n: m.length, pts: m.reduce((a, t) => a + t.pts, 0), deep: Math.max(...m.map(t => t.L), 0) }; }).sort((a, b) => b.pts - a.pts);
    el.innerHTML = rows.map((r, k) => `<li class="${r.i === S.me ? 'me' : ''}"><span class="hc-rank">${k + 1}</span>${embSVG(r.i, 'hc')}<div><b>${r.c.name}</b><span class="mono">${r.n} ${plural(r.n, 'teren', 'tereny', 'terenów')} · do ${lvName(r.deep)}</span></div><span class="hc-pts">${r.pts}<small>pkt/dzień</small></span></li>`).join('');
    const ae = $('#asEmb'); if (ae) ae.innerHTML = embSVG(S.me, 'as');
  }
  function renderAll() {
    renderHeroClans();
    renderCard();
    syncTools();
    if (S.view === '2d') render2D(); else { draw(); kick(); }
    renderRail();
    renderXS();
    renderBattles();
    renderClans();
    renderLog();
  }

  const hs = document.getElementById('heroStats');
  if (hs) hs.innerHTML = [
    [LEVELS.length, 'poziomów'], [all.length, 'terenów'], [CLANS.length, 'klanów'],
    [CLANS.reduce((s, c) => s + c.members, 0), 'graczy'], [all.filter(t => t.bot !== null).length, 'terenów z botami'],
    [all.filter(t => t.ore !== null).length, 'złóż'],
  ].map(([n, l]) => `<div><dt>${n}</dt><dd>${l}</dd></div>`).join('');
  S.sel = S.battles[0] ? S.battles[0].t : all[0];
  S.row = S.sel.r;
  V.g = gapTargets();
  if (window.innerWidth < 820) setView('2d'); else renderAll();
  if (document.fonts) document.fonts.ready.then(draw);
})();
