'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const SQ3 = Math.sqrt(3);
  const R = 3; // siatka heksów o promieniu 3; każdy poziom wycina z niej własny kształt
  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];

  // ---------- mapy: każda ma własne poziomy, kształty, przeszkody i przejścia ----------
  const hd = (q, r, cq = 0, cr = 0) => (Math.abs(q - cq) + Math.abs(r - cr) + Math.abs(q - cq + r - cr)) / 2;
  const fromRows = rows => (q, r) => rows[r + R][q - Math.max(-R, -r - R)] === '#';
  const inSet = list => { const s = new Set(list); return (q, r) => s.has(q + ',' + r); };
  const cells = f => { const out = []; for (let r = -R - 1; r <= R + 1; r++) for (let q = -R - 1; q <= R + 1; q++) if (hd(q, r) <= R + 1 && f(q, r)) out.push(q + ',' + r); return out; };
  // przejścia między poziomami
  const PT = {
    szyb: { name: 'Szyb z klatką', icon: 'elevator', col: '#8d96a3', what: 'klatka wyciągowa; wjedzie cała drużyna naraz' },
    upadowa: { name: 'Upadowa', icon: 'stairs', col: '#9a7a52', what: 'pochyły chodnik ze schodami' },
    komin: { name: 'Komin z drabiną', icon: 'ladder', col: '#a08660', what: 'wąski komin; wchodzi się po jednym' },
    nora: { name: 'Nora glist', icon: 'hole', col: '#a8676f', what: 'tunel wygryziony przez glisty' },
    schody: { name: 'Schody wykute', icon: 'stairs', col: '#b2a58c', what: 'schody wykute w wapieniu' },
    studnia: { name: 'Studnia krasowa', icon: 'hole', col: '#6f8f96', what: 'naturalny komin wypłukany przez wodę' },
    drabina: { name: 'Drabina', icon: 'ladder', col: '#a08660', what: 'stalowa drabina przykręcona do ściany' },
    winda: { name: 'Winda towarowa', icon: 'elevator', col: '#8d96a3', what: 'winda na amunicję; skrzypi, słychać ją piętro wyżej' },
    klatka: { name: 'Klatka schodowa', icon: 'stairs', col: '#9aa0a6', what: 'betonowe schody za pancernymi drzwiami' },
    went: { name: 'Szyb wentylacyjny', icon: 'ladder', col: '#7f8a80', what: 'ciasny szyb z drabinką; dojście od tyłu' },
  };
  const VEIN = new Set(['-3,3', '-3,2', '-2,2', '-2,1', '-1,1', '-1,0', '0,0', '0,-1', '1,-1', '1,-2', '2,-2', '2,-1', '3,-3']);
  const MAPS = {
    1: {
      name: 'Kopalnia', rec: 'KAMERA 07', season: 'SEZON 1',
      title: 'Wojna klanów pod ziemią',
      lead: 'Klany po 10–20 graczy trzymają komnaty na powierzchni i na pięciu poziomach w głąb. Walki umawia się na termin: w bok, w dół albo w górę. Między poziomami przechodzi się tylko przez szyby, upadowe i kominy. Część komnat zajmują boty, a w ziemi leżą złoża, za które są punkty.',
      levels: [
        { depth: 0, tok: 2, name: 'Hałda', shape: 'powierzchnia: hałda i zabudowania kopalni' },
        { depth: 50, tok: 4, name: 'Pierścień', shape: 'chodniki wokół zapadliska; środek się zawalił' },
        { depth: 100, tok: 6, name: 'Bliźniacze krypty', shape: 'dwie krypty połączone jednym przejściem' },
        { depth: 150, tok: 9, name: 'Żyła', shape: 'kręta żyła wygryziona przez glisty' },
        { depth: 200, tok: 13, name: 'Gwiazda', shape: 'sześć chodników z jednego rdzenia' },
        { depth: 250, tok: 18, name: 'Gniazdo', shape: 'jama na samym dnie, gniazdo glist' },
      ],
      masks: [
        fromRows(['.##.', '####.', '######', '######.', '.#####', '###..', '##..']),
        (q, r) => hd(q, r) === 2 || (q === 0 && Math.abs(r) === 3),
        (q, r) => hd(q, r, -2, 1) <= 1 || hd(q, r, 2, -1) <= 1 || (q === 0 && r === 0),
        (q, r) => VEIN.has(q + ',' + r),
        (q, r) => (q === 0 && r === 0) || DIRS.some(([a, b]) => (q === a && r === b) || (q === 2 * a && r === 2 * b)),
        (q, r) => hd(q, r, 0, 1) <= 1 || (q === -1 && r === 3) || (q === 1 && r === 2),
      ],
      seeds: [
        [[0, -3, 2, 4], [1, 2, -2, 4], [2, 0, 1, 3], [3, 3, -1, 3], [4, 0, -2, 4], [5, -3, 0, 2]],
        [[0, -2, 2, 3], [1, 1, -2, 2], [3, 2, 0, 2], [4, 0, 3, 1]],
        [[0, -2, 2, 2], [3, 3, -1, 2], [1, 2, -2, 1]],
        [[3, 2, -2, 2], [0, -2, 2, 1]],
        [[3, 2, -2, 1]],
        [],
      ],
      bots: [[[0, 4]], [[0, 2], [1, 3]], [[1, 3], [2, 3]], [[2, 3], [3, 2]], [[3, 4]], [[3, 5]]],
      neutral: ['#6f665b', '#5f564c', '#51483f', '#453c34', '#3a322b', '#302923'],
      earth: ['#5e4937', '#51423a', '#483c34', '#3f352e', '#372e28', '#2e2622'],
      strata: ['#2a2723', '#24201c', '#1f1b18', '#1b1714', '#171311', '#130f0d'],
      surf: ['Hałda', 'Wieża ciśnień', 'Rampa', 'Sortownia', 'Plac wagowy', 'Torowisko', 'Komin', 'Nastawnia', 'Skład drewna', 'Brama północna', 'Osadnik', 'Hangar', 'Warsztat', 'Bocznica', 'Łaźnia', 'Lampiarnia', 'Cechownia', 'Zwał', 'Kotłownia', 'Wagonownia', 'Szyb Anna', 'Magazyn', 'Rozdzielnia', 'Kantyna', 'Estakada', 'Silos', 'Dźwig', 'Parking'],
      under: ['Komora', 'Chodnik', 'Przekop', 'Upadowa', 'Pochylnia', 'Ślepy szyb', 'Wyrobisko', 'Krypta', 'Przecinka', 'Podszybie', 'Rząpie', 'Dowierzchnia', 'Ocios', 'Filar', 'Zawał', 'Wnęka', 'Kaplica', 'Strzałowa', 'Sztolnia'],
      obst: {
        skala: { name: 'Twarda skała', what: 'granit; kilof się odbija, tędy nie przejdziesz', kind: 'rock', base: '#62594f' },
        gruz: { name: 'Zwałowisko', what: 'luźny gruz i stare hałdy poza kopalnią', kind: 'rubble', base: '#7d7062' },
        woda: { name: 'Osadnik', what: 'zalany staw osadowy; trzeba go obejść', kind: 'water', c1: '#2e6069', c2: '#173b42' },
        zapad: { name: 'Zapadlisko', what: 'zawalony środek pierścienia: gruz i pustka', kind: 'pit' },
        jezioro: { name: 'Podziemne jezioro', what: 'czarna woda; nikt nie wie, jak jest głęboka', kind: 'water', c1: '#1a4550', c2: '#0e262d' },
        krysztal: { name: 'Grota kryształów', what: 'kryształy twardsze od stali', kind: 'crystal', base: '#3a3550' },
        magma: { name: 'Żyła magmy', what: 'rozgrzana skała; przy niej nie da się walczyć', kind: 'glow', base: '#2c1813', glow: '#ff5a1f', hot: '#ffd98a' },
      },
      base: ['gruz', 'skala'],
      special: [
        { woda: ['0,2', '1,2', '0,3', '-1,3', '1,3', '0,4', '-1,4'] },
        { zapad: ['0,0', '1,0', '1,-1', '0,-1', '-1,0', '-1,1', '0,1'] },
        { jezioro: ['0,1', '1,1', '0,2', '1,2'] },
        { krysztal: ['2,1', '3,0', '1,2', '3,-1'] },
        { krysztal: ['1,1', '-1,-1', '2,-1', '-2,1'] },
        { magma: ['2,0', '2,1', '-2,2', '-2,3', '1,-1', '3,-1', '3,0'] },
      ],
      pass: L => L >= 3 ? ['nora', 'komin', 'nora'] : ['szyb', 'upadowa', 'komin'],
    },
    2: {
      name: 'Kamieniołom', rec: 'KAMERA 03', season: 'SEZON 2',
      title: 'Kamieniołom: wojna na tarasach',
      lead: 'Otwarte wyrobisko wapienia. Na górze klany trzymają krawędź, niżej tarasy i wyspy na zalanym dnie, a pod nimi jaskinie krasowe i podziemna rzeka. Wysp nie łączy nic poza przejściami w pionie, więc kto trzyma schody, ten trzyma wyspę.',
      levels: [
        { depth: 0, tok: 2, name: 'Krawędź', shape: 'powierzchnia: krawędź wyrobiska, w środku 30 m w dół' },
        { depth: 30, tok: 4, name: 'Tarasy', shape: 'półki wykute schodami w ścianie wyrobiska' },
        { depth: 60, tok: 6, name: 'Zalane dno', shape: 'dno zalane wodą; suche są tylko wyspy' },
        { depth: 90, tok: 9, name: 'Kras', shape: 'jaskinie krasowe rozgałęzione jak drzewo' },
        { depth: 120, tok: 13, name: 'Rzeka', shape: 'dwa brzegi podziemnej rzeki, jeden bród' },
        { depth: 150, tok: 18, name: 'Studnia', shape: 'komory wokół leja krasowego na dnie' },
      ],
      masks: [
        (q, r) => hd(q, r) >= 2 && !(q === -1 && r === 2),
        (q, r) => hd(q, r) === 2 || (hd(q, r) === 3 && r >= 1),
        (q, r) => hd(q, r, -2, 0) <= 1 || hd(q, r, 2, -1) <= 1 || (q === 0 && r === 2) || (q === 1 && r === 2),
        inSet(['-3,0', '-2,0', '-1,0', '0,0', '1,0', '2,0', '3,0', '0,-1', '0,-2', '1,-3', '-1,1', '-1,2', '-2,3', '2,1', '3,-1']),
        (q, r) => Math.abs(q + r) === 1 || (q === 0 && r === 0),
        (q, r) => hd(q, r) === 1 || (q === -1 && r === 2) || (q === 1 && r === -2),
      ],
      seeds: [
        [[0, 4], [1, 3], [2, 4], [3, 3], [4, 3], [5, 3]],
        [[3, 3], [1, 2], [4, 2]],
        [[3, 2], [0, 2]],
        [[3, 2]],
        [], [],
      ],
      bots: [[[1, 3]], [[1, 3], [2, 2]], [[2, 3], [0, 2]], [[2, 2], [3, 2]], [[3, 3], [2, 2]], [[3, 4]]],
      neutral: ['#7a7262', '#6c6556', '#5e584b', '#524c41', '#464138', '#3b362f'],
      earth: ['#80776a', '#6e665a', '#5f584d', '#524c43', '#46413a', '#3a3631'],
      strata: ['#2d2b27', '#282622', '#23211e', '#1e1c1a', '#1a1816', '#151312'],
      surf: ['Krawędź', 'Rampa', 'Kruszarka', 'Przesiewacz', 'Waga', 'Biuro', 'Taśmociąg', 'Zwał', 'Wiata', 'Magazyn', 'Strzelnica', 'Punkt widokowy', 'Brama', 'Warsztat', 'Silos', 'Łamacz', 'Barak', 'Stacja paliw', 'Kantorek', 'Kotłownia', 'Hałda grysu', 'Plac', 'Dźwig', 'Estakada', 'Wieża', 'Wiaty', 'Sortownia', 'Parking'],
      under: ['Półka', 'Taras', 'Wnęka', 'Grota', 'Komora', 'Kaskada', 'Syfon', 'Galeria', 'Kanion', 'Próg', 'Nisza', 'Studzienka', 'Przewężenie', 'Kotlina', 'Sala', 'Komin', 'Szczelina', 'Zakole', 'Bród'],
      obst: {
        wapien: { name: 'Wapień', what: 'lita ściana wapienia; tędy się nie przekopiesz', kind: 'rock', base: '#8d8473' },
        haldy: { name: 'Hałdy kamienia', what: 'usypiska grysu i bloków', kind: 'rubble', base: '#958b79' },
        urwisko: { name: 'Wyrobisko', what: 'urwisko na 30 m; spaść łatwo, wyjść trudno', kind: 'pit' },
        osuwisko: { name: 'Osuwisko', what: 'zjechała ściana; luźne bloki', kind: 'rubble', base: '#7d7062' },
        zalane: { name: 'Zalane dno', what: 'zielona, zimna woda; wyspy łączą tylko przejścia', kind: 'water', c1: '#2f6a66', c2: '#16403e' },
        nacieki: { name: 'Nacieki', what: 'stalaktyty i stalagmity jak zęby', kind: 'crystal', base: '#5d574c', grad: 'stoneG' },
        rzeka: { name: 'Podziemna rzeka', what: 'silny nurt; przejdziesz tylko brodem', kind: 'water', c1: '#24555f', c2: '#0f2e35' },
        lej: { name: 'Lej krasowy', what: 'czarna dziura, z dołu słychać wodę', kind: 'pit' },
      },
      base: ['haldy', 'wapien'],
      special: [
        { urwisko: cells((q, r) => hd(q, r) <= 1), osuwisko: ['-1,2'] },
        { urwisko: cells((q, r) => hd(q, r) <= 1) },
        { zalane: cells((q, r) => hd(q, r) <= 2) },
        { nacieki: ['-2,1', '1,-1', '-1,-1', '2,-1', '1,1'] },
        { rzeka: cells((q, r) => q + r === 0 && !(q === 0 && r === 0)) },
        { lej: ['0,0'] },
      ],
      pass: L => L >= 2 ? ['studnia', 'drabina', 'schody'] : ['schody', 'drabina', 'schody'],
    },
    3: {
      name: 'Bunkier', rec: 'KAMERA 12', season: 'SEZON 3',
      title: 'Bunkier: wojna w betonie',
      lead: 'Las nad zapomnianym bunkrem z czasów zimnej wojny. Pod nim korytarze, hala rakiet, śluzy, zalany skład amunicji i reaktor na dnie. Betonu nie da się przekopać: piętra łączą tylko windy, klatki schodowe i szyby wentylacyjne, a większość pięter trzymają stare roboty.',
      levels: [
        { depth: 0, tok: 2, name: 'Las', shape: 'powierzchnia: las nad bunkrem, wejścia w pagórkach' },
        { depth: 20, tok: 4, name: 'Korytarze', shape: 'dwa korytarze i łącznik, jak litera H' },
        { depth: 40, tok: 6, name: 'Hala rakiet', shape: 'wielka hala z trzema filarami' },
        { depth: 60, tok: 9, name: 'Śluzy', shape: 'trzy sekcje połączone śluzą w środku' },
        { depth: 80, tok: 13, name: 'Skład', shape: 'skład amunicji, środek zalany' },
        { depth: 100, tok: 18, name: 'Reaktor', shape: 'komory wokół rdzenia reaktora' },
      ],
      masks: [
        (q, r) => !['0,-3', '-1,-2', '-2,-1', '-3,0', '3,-3', '3,-2', '1,1', '2,1', '1,2', '-2,3', '-3,3'].includes(q + ',' + r),
        inSet(['0,-3', '-1,-2', '-1,-1', '-2,0', '-2,1', '-3,2', '-3,3', '3,-3', '3,-2', '2,-1', '2,0', '1,1', '1,2', '0,3', '-1,0', '0,0', '1,0']),
        (q, r) => hd(q, r) <= 2 && !['1,0', '-1,1', '0,-1'].includes(q + ',' + r),
        (q, r) => hd(q, r, 2, -2) <= 1 || hd(q, r, -2, 0) <= 1 || hd(q, r, 0, 2) <= 1 || (q === 0 && r === 0),
        (q, r) => hd(q, r) <= 2 && !['0,0', '1,-1', '0,1', '-1,1', '-1,2', '0,2'].includes(q + ',' + r),
        (q, r) => hd(q, r) === 1 || ['2,-1', '-1,2', '-1,-1'].includes(q + ',' + r),
      ],
      seeds: [
        [[2, 4], [5, 4], [0, 3], [1, 3], [4, 3], [3, 2]],
        [[2, 3], [5, 2], [0, 2]],
        [[2, 2], [1, 2]],
        [[2, 2]],
        [], [],
      ],
      bots: [[[1, 2]], [[0, 4]], [[0, 4], [1, 2]], [[0, 4], [2, 2]], [[0, 5]], [[0, 3], [3, 2]]],
      neutral: ['#5d6350', '#4f5862', '#47505a', '#404852', '#39404a', '#323842'],
      earth: ['#4f4a3a', '#6a6863', '#5e5c57', '#53514d', '#484743', '#3d3c39'],
      strata: ['#262722', '#232321', '#1f1f1d', '#1b1b1a', '#171716', '#131312'],
      surf: ['Polana', 'Wartownia', 'Brama', 'Wieża obserwacyjna', 'Rampa', 'Garaż', 'Kanciapa', 'Ambona', 'Pagórek', 'Wjazd', 'Szlaban', 'Radar', 'Antena', 'Śmietnik', 'Bunkier wejściowy', 'Zbiornik', 'Agregat', 'Wiata', 'Leśniczówka', 'Ognisko', 'Kapliczka', 'Dukt', 'Przesieka', 'Okop', 'Stanowisko', 'Magazyn', 'Parking', 'Rów'],
      under: ['Korytarz', 'Śluza', 'Dyżurka', 'Łączność', 'Zbrojownia', 'Kantyna', 'Sypialnia', 'Archiwum', 'Ambulatorium', 'Filtrownia', 'Rozdzielnia', 'Pompownia', 'Hala', 'Skład', 'Laboratorium', 'Sterownia', 'Kotłownia', 'Generator', 'Wentylatornia'],
      obst: {
        beton: { name: 'Beton', what: 'zbrojony beton; wiertło się tępi po metrze', kind: 'concrete', base: '#6f6d68' },
        las: { name: 'Gęsty las', what: 'świerki i jeżyny; tędy nie przejdzie drużyna', kind: 'forest', base: '#2c3622' },
        miny: { name: 'Pole minowe', what: 'stare miny przeciwpiechotne; nikt ich nie rozbroił', kind: 'mines', base: '#4c4434' },
        staw: { name: 'Staw', what: 'zarośnięty staw przeciwpożarowy', kind: 'water', c1: '#2d4f45', c2: '#142a24' },
        grodz: { name: 'Gródź', what: 'zamknięte pancerne drzwi; otwiera je tylko sterownia', kind: 'door', base: '#6f6d68' },
        zalane: { name: 'Zalany skład', what: 'woda po pas, a pod nią skrzynie z amunicją', kind: 'water', c1: '#2b4a52', c2: '#132a30' },
        reaktor: { name: 'Rdzeń reaktora', what: 'świeci na zielono; dłużej niż minuta to pewna śmierć', kind: 'glow', base: '#17221a', glow: '#5cff7a', hot: '#e6ffd0' },
        skazenie: { name: 'Skażenie', what: 'promieniowanie; licznik trzeszczy bez przerwy', kind: 'glow', base: '#2a332b', glow: '#9be36a', hot: '#d9ffc0', faint: true },
      },
      base: ['las', 'beton'],
      special: [
        { miny: ['1,1', '2,1', '1,2'], staw: ['-2,3', '-3,3', '-2,4', '-3,4'] },
        {},
        {},
        { grodz: ['1,0', '0,-1', '-1,1'] },
        { zalane: ['0,0', '1,-1', '0,1', '-1,1', '-1,2', '0,2'] },
        { reaktor: ['0,0'], skazenie: ['1,1', '-2,1', '1,-2', '2,0', '0,2', '-2,2', '-1,-1'].filter(k => k !== '-1,-1') },
      ],
      pass: L => ['winda', 'klatka', 'went'],
    },
  };
  const MAPID = MAPS[new URLSearchParams(location.search).get('mapa')] ? +new URLSearchParams(location.search).get('mapa') : 1;
  const M = MAPS[MAPID];
  const LEVELS = M.levels;
  const NL = LEVELS.length;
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
  const NEUTRAL = M.neutral, STRATA = M.strata, SURF = M.surf, UNDER = M.under;
  const FOG = '#1f1c1a';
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

  const MASKS = M.masks;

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
      name: L === 0 ? SURF[i % SURF.length] : UNDER[(i * 3 + L * 5) % UNDER.length] };
    tiles.set(t.key, t);
    all.push(t);
  }));
  const levelTiles = L => all.filter(t => t.L === L);
  const code = t => (t.L === 0 ? 'P' : '−' + t.L) + '·' + String(t.i).padStart(2, '0');
  const lvName = L => L === 0 ? 'P' : '−' + L;
  const hN = t => DIRS.map(([dq, dr]) => T(t.L, t.q + dq, t.r + dr)).filter(Boolean);
  // w pionie przechodzi się tylko przez przejścia (szyb, upadowa, komin...); klucz = teren na górze
  const PASS = new Map();
  const passOf = t => PASS.get(t.key) || null;
  const up = t => { const u = T(t.L - 1, t.q, t.r); return u && PASS.has(u.key) ? u : null; };
  const down = t => PASS.has(t.key) ? T(t.L + 1, t.q, t.r) : null;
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
  // klany: [klan, q, r, ile] albo [klan, ile] (wtedy start jak najdalej od innych)
  const SEEDS = M.seeds, BOT_FILL = M.bots;
  SEEDS.forEach((specs, L) => {
    const placed = [];
    const fronts = specs.map(spec => {
      let c, q, r, n, t;
      if (spec.length === 4) { [c, q, r, n] = spec; t = T(L, q, r); }
      else {
        [c, n] = spec;
        t = levelTiles(L).filter(isFree).map(x => ({ x, d: placed.length ? Math.min(...placed.map(p => hd(x.q, x.r, p.q, p.r))) : 9, k: rand() })).sort((a, b) => b.d - a.d || a.k - b.k)[0]?.x;
      }
      if (t) placed.push(t);
      if (!t) { console.warn('seed poza kształtem', L, q, r); return { id: c, n: 0, cells: [] }; }
      t.owner = c; return { id: c, n, cells: [t] };
    });
    grow(fronts, (t, c) => { t.owner = c; });
    const pick = () => { const free = levelTiles(L).filter(isFree); return free.length ? free[Math.floor(rand() * free.length)] : null; };
    const bf = BOT_FILL[L].map(([b, n]) => { const t = pick(); if (t) t.bot = b; return { id: b, n, cells: t ? [t] : [] }; });
    grow(bf, (t, b) => { t.bot = b; }, pick);
  });
  all.forEach(t => { if (t.owner !== null) { t.held = 1 + Math.floor(rand() * 14); t.def = Math.floor(rand() * 4); } });

  // przejścia: 3 na każdą parę poziomów, nie obok siebie; częściej tam, gdzie siedzą klany
  for (let L = 0; L < NL - 1; L++) {
    const pr2 = rng(200 + L * 7 + MAPID * 31), types = M.pass(L);
    const cand = levelTiles(L).filter(t => T(L + 1, t.q, t.r)).map(t => {
      const d = T(L + 1, t.q, t.r);
      return { t, k: pr2() + ((t.owner !== null) + (d.owner !== null)) * 0.45 + (t.owner !== null && t.owner === d.owner ? 0.5 : 0) };
    }).sort((a, b) => b.k - a.k);
    const chosen = [];
    for (const c of cand) { if (chosen.length >= 3) break; if (chosen.some(x => hd(x.q, x.r, c.t.q, c.t.r) < 2)) continue; chosen.push(c.t); }
    chosen.forEach((t, i) => PASS.set(t.key, { ...PT[types[i % types.length]], key: types[i % types.length] }));
  }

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
    S.battles.push({ att, def: f.t.owner, bot: f.t.bot, t: f.t, from: f.s.from, dir: f.s.dir, slot, fmt, st, live: slot === 0 && st === 'ok' });
  }
  const anyDir = ['gora', 'dol', 'bok'];
  addBattle(0, findAttack(0, 1, anyDir) || findAttack(0, 'any', anyDir), 0, 0, 'ok');
  addBattle(3, findAttack(3, 0, ['dol', 'bok', 'gora']) || [1, 2, 4, 5].map(c => findAttack(c, 0, anyDir)).find(Boolean), 1, 1, 'ok');
  addBattle(4, findAttack(4, 2, anyDir) || findAttack(4, 'any', anyDir), 2, 0, 'wait');
  addBattle(0, findAttack(0, null, ['gora', 'bok'], [...all].filter(t => t.bot !== null).sort((a, b) => b.L - a.L)), 3, 0, 'exp');

  (() => {
    const own = all.filter(t => t.owner !== null);
    const deep = [...own].sort((a, b) => b.L - a.L)[0];
    const surf = own.find(t => t.L === 0 && t.owner !== deep?.owner);
    const mid = own.find(t => t.L === 1 && t !== deep);
    const low = own.find(t => t.L === 2 && t !== deep);
    const tg = t => CLANS[t.owner].tag, other = t => CLANS[(t.owner + 2) % CLANS.length].tag;
    if (deep) S.log.push({ when: 'wczoraj 22:14', html: `<b>${tg(deep)}</b> wybili boty na ${code(deep)} ${deep.name}. Pierwsi na poziomie ${lvName(deep.L)}.` });
    if (surf) S.log.push({ when: 'wczoraj 20:40', html: `<b>${tg(surf)}</b> obronili ${code(surf)} ${surf.name} przed ${other(surf)}, 5 na 5.` });
    if (mid) S.log.push({ when: 'pon 21:05', html: `<b>${tg(mid)}</b> przejęli ${code(mid)} ${mid.name} od ${other(mid)}, atak z boku.` });
    if (low) S.log.push({ when: 'nd 19:30', html: `<b>${tg(low)}</b> zeszli na ${lvName(low.L)}: ${code(low)} ${low.name}, atak z góry.` });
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
  // symulacja: najpierw szarża i uderzenie na mapie, potem wynik
  function fight(b, win) {
    if (!b || S.fx) return;
    S.fx = { b, win, t0: performance.now() };
    document.querySelectorAll('#card [data-act="win"],#card [data-act="hold"]').forEach(x => { x.disabled = true; });
    if (S.view === '2d') render2D(); else kick();
    setTimeout(() => resolve(b, win), RM ? 0 : 650);
    setTimeout(() => { S.fx = null; if (S.view === '2d') render2D(); }, RM ? 0 : 1500);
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
      if (!n) return `<rect x="${x}" y="${y}" width="76" height="24" fill="none" stroke="#2c2e35" stroke-dasharray="3 3"/><text x="${x + 38}" y="${y + 16}" text-anchor="middle" fill="#555a63">${y < 50 ? (t.L === 0 ? 'niebo' : T(t.L - 1, t.q, t.r) ? 'brak przejścia' : 'lita skała') : t.L === NL - 1 ? 'dno mapy' : T(t.L + 1, t.q, t.r) ? 'brak przejścia' : 'lita skała'}</text>`;
      const ink = explored(n) && (n.owner !== null || n.bot !== null) ? '#111' : '#e0d8ce';
      const tg = explored(n) && (n.owner !== null || n.bot !== null) ? ' ' + tagOf(n) : '';
      return `<g class="nbk" data-k="${n.key}" style="cursor:pointer"><rect x="${x}" y="${y}" width="76" height="24" fill="${fill2d(n)}"/>${n.bot !== null && explored(n) ? `<rect x="${x}" y="${y}" width="76" height="24" fill="url(#hatch)"/>` : ''}<text x="${x + 38}" y="${y + 16}" text-anchor="middle" fill="${ink}">${code(n)}${tg}</text></g>`;
    };
    g += `<path d="M${cx} ${cy - s - 2}V34M${cx} ${cy + s + 2}V172" stroke="#8a8f99" stroke-dasharray="2 3"/>`;
    g += box(cx - 38, 8, u) + box(cx - 38, 172, d);
    if (u) g += `<text x="${cx + 8}" y="50" fill="#c9c4bd" font-size="9">${passOf(u).name.toLowerCase()}</text>`;
    if (d) g += `<text x="${cx + 8}" y="160" fill="#c9c4bd" font-size="9">${passOf(t).name.toLowerCase()}</text>`;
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
    const passHTML = (P0, dirTxt, n) => `<div class="pass" style="--pc:${P0.col}">${icoSVG(P0.icon)}<div><b>${P0.name}</b> ${dirTxt} <a data-k="${n.key}">${code(n)} ${explored(n) ? n.name : 'nieodkryty'}</a><span>${P0.what}</span></div></div>`;
    if (passOf(t)) h += passHTML(passOf(t), '▼ w dół do', down(t));
    if (up(t)) h += passHTML(passOf(up(t)), '▲ w górę do', up(t));
    if (ex && t.crate) h += `<div class="crate">${icoSVG('wooden-crate')}<div><b>Zrzut zaopatrzenia</b> · ${CRATE}. +${t.crate} pkt jednorazowo dla klanu, który pierwszy zajmie teren.</div></div>`;
    h += nbSVG(t);

    const b = battleOn(t);
    if (b) {
      const a = CLANS[b.att], d = b.def !== null ? CLANS[b.def] : null, bb = b.bot !== null ? BOTS[b.bot] : null;
      h += `<div class="battle-box${b.live ? ' live' : ''}"><h4>${b.live ? '<i class="dot"></i>Walka trwa' : d ? 'Walka umówiona' : bb ? 'Wyprawa na boty' : 'Wyprawa'} <span>${SLOTS[b.slot]}</span></h4>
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
    else if (act === 'win' || act === 'hold') return fight(battleOn(S.sel), act === 'win');
    else if (act === 'goto') return select(tiles.get(el.dataset.k));
    renderCard();
  });

  // ---------- tablica poziomów: pasy ziemi z poszarpanymi granicami (lewa szyna i ekran odblokowania) ----------
  const BTINT = { water: '#2e7280', crystal: '#8a74e8', glow: null, forest: '#3f6a2c', concrete: '#8a8780', pit: '#0a0807', rubble: '#9a8a74', rock: '#6a6058', mines: '#6b6040', door: '#b08d2a' };
  const CHEV = '<path d="M4.5 4.5l3.5 3.5-3.5 3.5M8.5 4.5l3.5 3.5-3.5 3.5" fill="none" stroke="#111" stroke-width="1.6"/>';
  function bandBoard({ W, H, top0, pre, seed, board = false }) {
    const bh = (H - top0) / (NL - 1), rr = rng(seed);
    const edge = y => Array.from({ length: 11 }, (_, i) => [i * W / 10, i === 0 || i === 10 ? y + (rr() - .5) * 6 : y + (rr() - .5) * 16]);
    const B = [[[0, -2], [W, -2]]]; for (let L = 1; L < NL; L++) B.push(edge(top0 + (L - 1) * bh)); B.push([[0, H + 2], [W, H + 2]]);
    const pd = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
    let g = `<defs>`, body = '';
    for (let L = 0; L < NL; L++) {
      const d = pd(B[L]) + pd([...B[L + 1]].reverse()).replace('M', 'L') + 'Z';
      const sp = Object.entries(SPECIAL[L] || {}).filter(([ty]) => ty !== M.base[L ? 1 : 0]).sort((a, b) => b[1].length - a[1].length)[0];
      const O = sp ? OBST[sp[0]] : null, tint = O ? (O.kind === 'glow' ? O.glow : BTINT[O.kind]) : null, side = L % 2;
      g += `<clipPath id="${pre}C${L}"><path d="${d}"/></clipPath>`;
      if (tint) g += `<linearGradient id="${pre}T${L}" x1="${side}" y1="0" x2="${1 - side}" y2=".4"><stop offset="0" stop-color="${tint}" stop-opacity=".75"/><stop offset=".65" stop-color="${tint}" stop-opacity="0"/></linearGradient>`;
      const y0 = L ? top0 + (L - 1) * bh : 0, h = L ? bh : top0, cy = y0 + h * .56;
      let b = `<g class="ul-band${board && S.focus === L ? ' sel' : ''}" data-l="${L}"><path d="${d}" fill="${L ? EARTH[L] : M.neutral[0]}"/>`;
      b += `<g clip-path="url(#${pre}C${L})"><image href="media/ziemia.jpg" x="${-L * 37 % 120}" y="${y0 - 30}" width="${W + 120}" height="${h + 60}" preserveAspectRatio="xMidYMid slice" opacity=".5" style="mix-blend-mode:overlay"/>`;
      if (tint) b += `<rect x="0" y="${y0 - 10}" width="${W}" height="${h + 20}" fill="url(#${pre}T${L})"/>`;
      // ślady terenu z mapy: woda, kryształy, magma, las, kamienie
      const k = O ? O.kind : 'rock', rx = () => side ? 20 + rr() * (W * .37) : W * .57 + rr() * (W * .37), ry = () => y0 + 14 + rr() * (h - 28);
      for (let i = 0; i < 4; i++) {
        const x = rx(), y = ry();
        if (k === 'water') b += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${14 + rr() * 16}" ry="${5 + rr() * 4}" fill="rgba(18,59,68,.55)" stroke="rgba(150,220,235,.25)"/>`;
        else if (k === 'crystal') b += `<polygon points="${x},${y - 11} ${x + 5},${y} ${x},${y + 4} ${x - 5},${y}" fill="url(#crystG)" stroke="#0b0b0d" stroke-width=".8"/>`;
        else if (k === 'glow') b += `<path d="M${x - 16} ${y}l8 -5l7 6l9 -4l8 5" fill="none" stroke="${O.glow}" stroke-width="2.2" filter="url(#glowF)"/>`;
        else if (k === 'forest') b += `<circle cx="${x}" cy="${y}" r="${6 + rr() * 4}" fill="url(#treeG)" stroke="#0b0b0d" stroke-width=".6"/>`;
        else b += `<polygon points="${x - 5},${y + 3} ${x - 2},${y - 3} ${x + 5},${y - 2} ${x + 6},${y + 3}" fill="rgba(200,185,165,.35)"/>`;
      }
      b += `</g>`;
      // podpis poziomu
      const ly = y0 + (L ? 12 : 10), lab = `${lvName(L)} · ${LEVELS[L].name.toUpperCase()}`, lw = lab.length * 5.6 + 22;
      b += `<g class="ul-lab" transform="translate(10 ${ly.toFixed(1)})"><rect x="6" y="0" width="${lw.toFixed(0)}" height="16" rx="8" fill="rgba(10,10,12,.72)"/><circle cx="8" cy="8" r="8.5" fill="#e2a13a" stroke="#0b0b0d"/>${CHEV}<text x="21" y="11.5">${lab}</text></g>`;
      const ts = all.filter(t => t.L === L);
      if (board) {
        const nb = S.battles.filter(x => x.t.L === L), live = nb.some(x => x.live);
        b += `<text class="bd-m" x="${W - 10}" y="${(ly + 11.5).toFixed(1)}">${LEVELS[L].depth} M</text>`;
        if (nb.length) b += `<g class="bd-war${live ? ' live' : ''}" transform="translate(${(lw + 22).toFixed(0)} ${ly.toFixed(1)})"><rect width="${live ? 52 : 30}" height="16" rx="8"/><text x="${live ? 26 : 15}" y="11.5">${live ? '⚔ WALKA' : '⚔ ' + nb.length}</text></g>`;
        // złoża poziomu: małe płytki jak w tablicy pierwiastków
        const ores = [...new Set(ts.filter(t => t.ore !== null && explored(t)).map(t => t.ore))].sort((a, b) => a - b);
        ores.forEach((o, i) => { const x = W - 10 - (ores.length - i) * 19, y = y0 + h - 21; b += `<g class="bd-ore"><rect x="${x}" y="${y.toFixed(1)}" width="17" height="13" fill="${ORES[o].color}" stroke="#0b0b0d"/><text x="${x + 8.5}" y="${(y + 9.8).toFixed(1)}" fill="${ORES[o].ink}">${ORES[o].sym}</text></g>`; });
        const pts = ts.map(t => t.pts);
        b += `<text class="bd-pt" x="16" y="${(y0 + h - 11).toFixed(1)}">${Math.min(...pts)}–${Math.max(...pts)} PKT · ${ts.length} TER.</text>`;
      }
      // trzy najlepsze klany albo kłódka
      const topc = podiumOf(L), gap = W * .24, ex = W / 2 - (topc.length - 1) * gap / 2 + (side ? -W * .05 : W * .05);
      if (topc.length) topc.forEach((r, i) => {
        const x = ex + i * gap, ey = y0 + h * .5 + (L ? 0 : 4) - (board ? 3 : 0);
        b += `<g class="ul-club">${embNest(r.c, x - 12, ey - 13, 24)}<circle cx="${x + 10}" cy="${ey + 10}" r="5.5" fill="${RANKC[i]}" stroke="#0b0b0d"/><text class="ul-rk" x="${x + 10}" y="${ey + 12.6}">${i + 1}</text><text class="ul-tag" x="${x}" y="${ey + 23}">${CLANS[r.c].tag} <tspan class="ul-pt">${r.pts} PKT</tspan></text></g>`;
      });
      else b += `<g class="ul-lock" transform="translate(${(W / 2 - 75 + (side ? -W * .05 : W * .05)).toFixed(0)} ${(cy - (board ? 12 : 6)).toFixed(1)})"><rect width="150" height="28" rx="14" fill="rgba(10,10,12,.75)" stroke="rgba(255,255,255,.18)"/><circle cx="14" cy="14" r="10" fill="#2a2a2e" stroke="#9aa0a8"/><path d="M10.5 13v-2.2a3.5 3.5 0 0 1 7 0V13" fill="none" stroke="#e9e4dc" stroke-width="1.6"/><rect x="9" y="13" width="10" height="7" fill="#e9e4dc"/><text class="ul-lk1" x="30" y="12">Teren niczyj</text><text class="ul-lk2" x="30" y="22">nikt tu jeszcze nie dotarł</text></g>`;
      b += `<path class="ul-dim" d="${d}" fill="#050506"/></g>`;
      body += b;
    }
    // granice jak na mapie aren: jasne linie między pasami
    for (let L = 1; L < NL; L++) body += `<path class="ul-edge" d="${pd(B[L])}" fill="none" stroke="#f4efe6" stroke-width="2.2" stroke-linejoin="round"/>`;
    const hiL = board ? S.focus : null;
    body += `<path class="ul-hi" id="${pre}Hi" d="${hiL !== null ? pd(B[hiL]) + pd([...B[hiL + 1]].reverse()).replace('M', 'L') + 'Z' : ''}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" filter="url(#glowF)"/>`;
    return g + '</defs>' + body;
  }

  // ---------- lewa szyna: ta sama tablica poziomów ----------
  const boardEl = $('#board');
  function renderRail() {
    const r = boardEl.getBoundingClientRect(), W = 300;
    // pas poziomu nie niższy niż ~100 jednostek, żeby godła, podpisy i punkty się nie nakładały
    const H = r.width > 0 && r.height > 0 ? Math.max(600, Math.round(W * r.height / r.width)) : 640;
    boardEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const top0 = Math.round(Math.max(96, (H - 20) / NL * 1.02));
    boardEl.classList.toggle('focus', S.focus !== null);
    boardEl.innerHTML = bandBoard({ W, H, top0, pre: 'bd', seed: 7070 + MAPID, board: true });
    $('#allLevels').classList.toggle('on', S.focus === null);
  }
  function focusLevel(L, keep) {
    S.focus = keep ? L : S.focus === L ? null : L;
    if (S.focus !== null && S.sel.L !== L) {
      S.sel = all.find(t => t.L === L && t.owner === S.me) || all.find(t => t.L === L && explored(t)) || levelTiles(L)[0];
      S.row = S.sel.r; S.form = { src: 0, slot: 0, fmt: 0 };
    }
    renderAll();
  }
  boardEl.addEventListener('click', e => { const b = e.target.closest('.ul-band'); if (b) focusLevel(+b.dataset.l); });
  $('#allLevels').addEventListener('click', () => { S.focus = null; renderAll(); });
  let railW = 0;
  new ResizeObserver(() => { const w = boardEl.clientHeight + 'x' + boardEl.clientWidth; if (w !== railW) { railW = w; if (typeof S !== 'undefined' && S.sel) renderRail(); } }).observe(boardEl);

  // ---------- stos 3D (canvas, rzut równoległy) ----------
  const cv = $('#stack'), wrap = $('#wrap'), tip = $('#tip');
  // dwie warstwy: scena (rysowana tylko po zmianie) i animacje walk nad nią (co klatkę)
  const bctx = cv.getContext('2d'), fcv = $('#fx3d'), fctx = fcv.getContext('2d');
  let ctx = bctx;
  // trzy stałe widoki zamiast swobodnego obracania (obracanie lagowało na słabszych sprzętach)
  const VIEWS3 = [{ yaw: 0.5, pitch: 0.55 }, { yaw: -0.62, pitch: 0.5 }, { yaw: 0.5, pitch: 1.12 }];
  const V = { yaw: 0.5, pitch: 0.55, yawT: 0.5, pitchT: 0.55, vi: 0, g: Array(NL - 1).fill(4), folded: false, W: 0, H: 0, dpr: 1 };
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
    for (let L = 0; L < NL; L++) CLANS.forEach((_, c) => {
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
    return [...Array(NL - 1).keys()].map(i => S.focus === null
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
  // kamera: cały stos albo przybliżony jeden poziom; przejście płynne
  const CAM = { sc: 0, ox: 0, oy: 0, k: 0 };
  function camTarget() {
    const sp = Math.sin(V.pitch), cp = Math.cos(V.pitch);
    const lw = V.W < 600 ? 50 : 84, top = 16, bottom = V.W < 820 ? 70 : 42;
    if (S.focus !== null) { // jeden poziom na całą scenę, jak mapa 2D
      const top = 70; // nad poziomem: tabliczka z nazwą i pas wyżej
      const aw = V.W - 28, ah = V.H - top - bottom - 10;
      const need = 2 * RR * sp + (TH + 1.1) * cp;
      const sc = Math.min(aw / (2 * RR), ah / need);
      return { lw, sc, k: 0, ox: 14 + aw / 2, oy: top + 10 + ah / 2 + (levelY(S.focus) + 0.55) * cp * sc };
    }
    const aw = V.W - lw - 14, ah = V.H - top - bottom;
    const D = -levelY(NL - 1) + TH;
    const need = 2 * RR * sp + D * cp;
    // im głębiej, tym bardziej w prawo (schody w dół), żeby stos wypełnił szerokość
    const k = Math.max(0, Math.min(0.9, (aw / ah * need - 2 * RR) / Math.max(D, 0.01)));
    const wide = 2 * RR + D * k;
    const sc = Math.min(aw / wide, ah / need);
    return { lw, sc, k, ox: lw + (aw - wide * sc) / 2 + RR * sc, oy: top + (ah - need * sc) / 2 + RR * sp * sc };
  }
  function fit() {
    const t = camTarget(); P.lw = t.lw;
    let moving = false;
    Object.assign(CAM, t); // bez najazdu kamery: jedna klatka na zmianę
    P.sc = CAM.sc; P.ox = CAM.ox; P.oy = CAM.oy; P.k = CAM.k;
    return moving;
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
    return y;
  }
  function path(pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }

  // ---------- małe modele na komnatach: dźwig, silosy, wieże, szyby, hałdy, budynki… ----------
  const PK = '#0b0b0d';
  let MS = 1, MA = [0, 0, 0]; // skala modelu wokół punktu zaczepienia
  const prm = (x, y, z) => pr(MA[0] + (x - MA[0]) * MS, MA[1] + (y - MA[1]) * MS, MA[2] + (z - MA[2]) * MS);
  const C = { steel: '#8e949b', dsteel: '#5b6068', rust: '#9a5a36', yel: '#e2b13c', conc: '#a59d92', brick: '#8f4f3c', roof: '#4c4f55', rroof: '#7d3b2e',
    wood: '#8a6440', tarp: '#5f6b46', white: '#d9d4cb', red: '#c2412f', coal: '#3b3530', stone: '#8a8178', lime: '#c9c0b0', green: '#4d6b3c', dgreen: '#2f4a2c', glow: '#9fe8ff', lamp: '#ffd27a' };
  let PO = []; // kolejka części modelu, rysowana od tyłu
  const zq = (x, y, z) => prm(x, y, z)[2] + y * 0.02;
  function hull(pts) {
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
    for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    lo.pop(); hi.pop(); return lo.concat(hi);
  }
  const rect = (x, z, w, d, a = 0) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x + (u * Math.cos(a) - v * Math.sin(a)) / 2, z + (u * Math.sin(a) + v * Math.cos(a)) / 2]);
  const circ = (x, z, r, n = 10) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 6.283), z + r * Math.sin(i / n * 6.283)]);
  const lit = (ux, uz) => { const nx = ux * Math.cos(V.yaw) - uz * Math.sin(V.yaw); return 0.62 + 0.36 * (1 - nx) / 2; };
  // pionowa bryła o podstawie z punktów; smooth = walec (bez kresek na bokach)
  function solidNow(base, y0, y1, col, top, smooth) {
    const sy = Math.sin(V.yaw), cy = Math.cos(V.yaw), n = base.length;
    const mx = base.reduce((s, p) => s + p[0], 0) / n, mz = base.reduce((s, p) => s + p[1], 0) / n;
    ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const a = base[i], b = base[(i + 1) % n];
      let ux = b[1] - a[1], uz = a[0] - b[0];
      if (ux * ((a[0] + b[0]) / 2 - mx) + uz * ((a[1] + b[1]) / 2 - mz) < 0) { ux = -ux; uz = -uz; }
      const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
      if (ux * sy + uz * cy <= 0) continue;
      path([prm(a[0], y0, a[1]), prm(b[0], y0, b[1]), prm(b[0], y1, b[1]), prm(a[0], y1, a[1])]);
      ctx.fillStyle = shade(col, lit(ux, uz)); ctx.fill();
      ctx.lineWidth = smooth ? .7 : .8; ctx.strokeStyle = smooth ? ctx.fillStyle : PK; ctx.stroke();
    }
    if (smooth) { path(hull(base.flatMap(p => [prm(p[0], y0, p[1]), prm(p[0], y1, p[1])]))); ctx.lineWidth = .9; ctx.strokeStyle = PK; ctx.stroke(); }
    if (top !== false) { path(base.map(p => prm(p[0], y1, p[1]))); ctx.fillStyle = top || shade(col, 1.12); ctx.fill(); ctx.lineWidth = .8; ctx.strokeStyle = PK; ctx.stroke(); }
  }
  function coneNow(base, y0, apex, col) {
    const sy = Math.sin(V.yaw), cy = Math.cos(V.yaw), n = base.length, A = prm(apex[0], apex[1], apex[2]);
    const fs = [];
    for (let i = 0; i < n; i++) {
      const a = base[i], b = base[(i + 1) % n];
      let ux = b[1] - a[1], uz = a[0] - b[0];
      if (ux * ((a[0] + b[0]) / 2 - apex[0]) + uz * ((a[1] + b[1]) / 2 - apex[2]) < 0) { ux = -ux; uz = -uz; }
      const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
      fs.push([ux * sy + uz * cy, a, b, ux, uz]);
    }
    fs.sort((p, q) => p[0] - q[0]);
    for (const [, a, b, ux, uz] of fs) {
      path([prm(a[0], y0, a[1]), prm(b[0], y0, b[1]), A]); ctx.fillStyle = shade(col, lit(ux, uz) * 1.05); ctx.fill();
      ctx.lineWidth = .7; ctx.strokeStyle = ctx.fillStyle; ctx.stroke();
    }
    path(hull([A, ...base.map(p => prm(p[0], y0, p[1]))])); ctx.lineWidth = .9; ctx.strokeStyle = PK; ctx.stroke();
  }
  const solid = (base, y0, y1, col, top, smooth) => { const mx = base.reduce((s, p) => s + p[0], 0) / base.length, mz = base.reduce((s, p) => s + p[1], 0) / base.length; PO.push([zq(mx, y0, mz), () => solidNow(base, y0, y1, col, top, smooth)]); };
  const box = (x, z, w, d, y0, h, col, a = 0, top) => solid(rect(x, z, w, d, a), y0, y0 + h, col, top);
  const cyl = (x, z, r, y0, h, col, top) => solid(circ(x, z, r, 10), y0, y0 + h, col, top, true);
  const cone = (x, z, r, y0, h, col, n = 9, k = 0) => PO.push([zq(x, y0, z) + k, () => coneNow(circ(x, z, r, n), y0, [x, y0 + h, z], col)]);
  const pyr = (x, z, w, d, y0, h, col, a = 0) => PO.push([zq(x, y0, z) + .001, () => coneNow(rect(x, z, w, d, a), y0, [x, y0 + h, z], col)]);
  function line(a, b, col, w = 1.4, k = 0) {
    PO.push([zq((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2) + k, () => {
      const p = prm(...a), q = prm(...b); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
      ctx.lineWidth = w + 1.6; ctx.strokeStyle = PK; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke();
    }]);
  }
  function dot(p, r, col, glow, k = .05) {
    PO.push([zq(...p) + k, () => {
      const q = prm(...p), rr = Math.max(1.2, r * P.sc * MS);
      if (glow && !V.fast) { const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], rr * 4); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(q[0] - rr * 4, q[1] - rr * 4, rr * 8, rr * 8); }
      ctx.beginPath(); ctx.arc(q[0], q[1], rr, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = .8; ctx.strokeStyle = PK; ctx.stroke();
    }]);
  }
  // dach dwuspadowy nad prostokątem w×d (kalenica wzdłuż w)
  function gable(x, z, w, d, y0, h, col, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), P2 = (u, v, yy) => [x + u * ca - v * sa, yy, z + u * sa + v * ca];
    const A = P2(-w / 2, -d / 2, y0), B = P2(w / 2, -d / 2, y0), Cc = P2(w / 2, d / 2, y0), D = P2(-w / 2, d / 2, y0), R1 = P2(-w / 2, 0, y0 + h), R2 = P2(w / 2, 0, y0 + h);
    const faces = [[A, B, R2, R1, sa, -ca], [D, Cc, R2, R1, -sa, ca], [A, D, R1, null, -ca, -sa], [B, Cc, R2, null, ca, sa]];
    PO.push([zq(x, y0, z) + .002, () => {
      const sy = Math.sin(V.yaw), cy = Math.cos(V.yaw);
      faces.map(f => [f[4] * sy + f[5] * cy, f]).sort((p, q) => p[0] - q[0]).forEach(([, f]) => {
        path(f.slice(0, 4).filter(Boolean).map(p => prm(...p)));
        ctx.fillStyle = shade(col, f[3] ? lit(f[4], f[5]) * 1.1 : lit(f[4], f[5]) * .9); ctx.fill(); ctx.lineWidth = .8; ctx.strokeStyle = PK; ctx.stroke();
      });
    }]);
  }
  // budynek: ściany + dach; wariant z rng
  let PL = 0; // poziom modelu: pod ziemią dachy płaskie
  function house(x, z, w, d, y, h, wall, roof, a, flat) {
    flat = flat || PL > 0;
    box(x, z, w, d, y, h, wall, a);
    if (flat) box(x, z, w + .04, d + .04, y + h, .03, roof, a); else gable(x, z, w + .03, d + .05, y + h, h * .55, roof, a);
  }
  const rails = (x, z, len, y, a, n = 6) => {
    const ca = Math.cos(a), sa = Math.sin(a), Q = (u, v) => [x + u * ca - v * sa, y + .012, z + u * sa + v * ca];
    for (let i = 0; i <= n; i++) { const u = -len / 2 + len * i / n; line(Q(u, -.1), Q(u, .1), '#5a4632', 1.6, -.3); }
    line(Q(-len / 2, -.065), Q(len / 2, -.065), '#b9b2a6', .9, -.2); line(Q(-len / 2, .065), Q(len / 2, .065), '#b9b2a6', .9, -.2);
  };
  const cart = (x, z, y, a, load) => {
    box(x, z, .26, .16, y + .04, .11, C.rust, a);
    if (load) cone(x, z, .09, y + .15, .07, load, 7);
  };
  const crates = (x, z, y, a, rn) => {
    box(x - .07, z, .16, .16, y, .14, C.wood, a); box(x + .11, z + .05, .14, .14, y, .12, '#7a5535', a + .3);
    box(x - .04, z - .01, .13, .13, y + .14, .11, '#9b7450', a + .1);
  };
  const tree = (x, z, y, s) => { line([x, y, z], [x, y + .1 * s, z], '#5a4030', 1.8, -.01); cone(x, z, .15 * s, y + .07 * s, .22 * s, C.dgreen, 8); cone(x, z, .11 * s, y + .19 * s, .2 * s, C.green, 8, .01); };
  const stalag = (x, z, y, h, col = '#b0a593') => cone(x, z, .045 + h * .14, y, h, col, 6);
  const frame = (x, z, y, a) => { // obudowa chodnika: dwa stojaki i stropnica
    const ca = Math.cos(a), sa = Math.sin(a), Q = (u, v, yy) => [x + u * ca - v * sa, yy, z + u * sa + v * ca];
    line(Q(-.17, 0, y), Q(-.15, 0, y + .3), C.wood, 2.6); line(Q(.17, 0, y), Q(.15, 0, y + .3), C.wood, 2.6);
    line(Q(-.22, 0, y + .3), Q(.22, 0, y + .3), '#7a5535', 3, .01);
  };
  const MODELS = [
    [/dźwig/, (x, z, y, a) => { // żuraw wieżowy
      box(x, z, .26, .26, y, .05, C.conc, a);
      const H = y + 1.05, ca = Math.cos(a), sa = Math.sin(a), J = (u, yy) => [x + u * ca, yy, z + u * sa];
      box(x, z, .09, .09, y + .05, 1.0, C.yel, a, false);
      for (let i = 0; i < 6; i++) line([x - .045 * ca, y + .08 + i * .16, z - .045 * sa], [x + .045 * ca, y + .16 + i * .16, z + .045 * sa], '#8a6a1c', .8, .02);
      box(x + .07 * ca, z + .07 * sa, .1, .1, H - .14, .11, C.white, a);
      line(J(-.32, H), J(.9, H), C.yel, 2.4, .1); line(J(0, H + .22), J(.9, H), C.yel, .9, .1); line(J(0, H + .22), J(-.32, H), C.yel, .9, .1);
      line(J(0, H - .02), J(0, H + .22), C.yel, 2, .1);
      box(x - .3 * ca, z - .3 * sa, .1, .12, H - .1, .1, C.conc, a);
      line(J(.66, H), J(.66, y + .42), '#2a2a2a', .7, .1);
      box(x + .66 * ca, z + .66 * sa, .13, .13, y + .32, .1, C.wood, a);
    }],
    [/silos/, (x, z, y, a) => { [-.17, .17].forEach((v, i) => { const px = x - v * Math.sin(a), pz = z + v * Math.cos(a); cyl(px, pz, .14, y, .52 + i * .06, i ? C.lime : C.white); cone(px, pz, .14, y + .52 + i * .06, .1, C.steel, 10); }); }],
    [/wieża ciśnień/, (x, z, y) => { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v]) => line([x + u * .13, y, z + v * .13], [x + u * .07, y + .6, z + v * .07], C.dsteel, 1.6)); cyl(x, z, .2, y + .6, .22, C.brick); cone(x, z, .21, y + .82, .1, C.roof, 10); }],
    [/wieża|ambona|punkt widokowy/, (x, z, y, a) => { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v]) => line([x + u * .14, y, z + v * .14], [x + u * .09, y + .55, z + v * .09], C.wood, 1.8)); box(x, z, .24, .24, y + .55, .15, C.wood, a); pyr(x, z, .3, .3, y + .7, .12, C.roof, a); }],
    [/szyb anna|^szyb/, (x, z, y, a) => { // wieża szybowa z kołem
      const ca = Math.cos(a), sa = Math.sin(a), Q = (u, v, yy) => [x + u * ca - v * sa, yy, z + u * sa + v * ca];
      house(x - .26 * ca, z - .26 * sa, .26, .22, y, .18, C.brick, C.rroof, a);
      line(Q(.02, -.13, y), Q(.06, 0, y + .9), '#a3402e', 2.2); line(Q(.02, .13, y), Q(.06, 0, y + .9), '#a3402e', 2.2);
      line(Q(.32, 0, y), Q(.07, 0, y + .86), '#a3402e', 2);
      PO.push([zq(x, y + .9, z) + .2, () => { const c = prm(...Q(.06, 0, y + .92)), r = .13 * P.sc * MS; ctx.beginPath(); ctx.ellipse(c[0], c[1], r * Math.abs(Math.cos(V.yaw + a)) + 1, r, 0, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = PK; ctx.stroke(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#d9b46a'; ctx.stroke(); }]);
    }],
    [/hałda|zwał|pagórek/, (x, z, y, a, rn, nm) => { const col = /grys/.test(nm) ? '#9a9389' : /pagórek/.test(nm) ? '#5c6a45' : C.coal; cone(x, z, .36, y, .34, col, 11); cone(x + .3, z + .12, .14, y, .12, col, 8); }],
    [/komin$/, 's', (x, z, y) => { cyl(x, z, .11, y, .7, C.brick); cyl(x, z, .1, y + .7, .1, C.white); cyl(x, z, .095, y + .8, .1, C.red); dot([x + .05, y + 1.0, z], .07, 'rgba(160,155,150,.55)'); dot([x + .13, y + 1.1, z - .05], .09, 'rgba(160,155,150,.4)'); }],
    [/kotłownia/, (x, z, y, a) => { house(x, z, .44, .3, y, .2, C.brick, C.roof, a); cyl(x + .2 * Math.cos(a), z + .2 * Math.sin(a), .06, y, .62, C.brick); cyl(x + .2 * Math.cos(a), z + .2 * Math.sin(a), .055, y + .62, .06, C.red); }],
    [/torowisko|bocznica|wagonownia|plac wagowy|^waga/, (x, z, y, a, rn, nm) => { rails(x, z, 1.0, y, a); if (/wagonownia/.test(nm)) house(x - .22 * Math.cos(a), z - .22 * Math.sin(a), .4, .34, y, .22, C.brick, C.rroof, a); cart(x + .22 * Math.cos(a), z + .22 * Math.sin(a), y, a, C.coal); if (/plac/.test(nm)) box(x, z, .5, .3, y, .02, C.dsteel, a); }],
    [/estakada/, (x, z, y, a) => { const ca = Math.cos(a), sa = Math.sin(a); [-.4, 0, .4].forEach(u => box(x + u * ca, z + u * sa, .07, .07, y, .3, C.conc, a)); box(x, z, 1.0, .16, y + .3, .04, C.dsteel, a); cart(x + .15 * ca, z + .15 * sa, y + .3, a, C.coal); }],
    [/nastawnia/, (x, z, y, a) => { rails(x + .12 * Math.sin(a), z - .12 * Math.cos(a), 1, y, a); box(x - .12 * Math.sin(a), z + .12 * Math.cos(a), .2, .2, y, .3, C.brick, a); box(x - .12 * Math.sin(a), z + .12 * Math.cos(a), .26, .26, y + .3, .12, '#c9d4d8', a); pyr(x - .12 * Math.sin(a), z + .12 * Math.cos(a), .3, .3, y + .42, .1, C.roof, a); }],
    [/parking|garaż|wjazd/, (x, z, y, a, rn, nm) => { [-.15, .17].forEach((v, i) => { const px = x - v * Math.sin(a), pz = z + v * Math.cos(a), ca = Math.cos(a), sa = Math.sin(a); box(px + .1 * ca, pz + .1 * sa, .13, .16, y + .03, .14, i ? C.white : C.yel, a); box(px - .07 * ca, pz - .07 * sa, .22, .17, y + .03, .09, i ? C.tarp : C.yel, a); }); if (/garaż/.test(nm)) house(x + .3 * Math.cos(a + 1.6), z + .3 * Math.sin(a + 1.6), .3, .26, y, .2, C.conc, C.roof, a, true); }],
    [/stacja paliw/, (x, z, y, a) => { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v]) => line([x + u * .2, y, z + v * .14], [x + u * .2, y + .3, z + v * .14], C.white, 1.4)); box(x, z, .5, .38, y + .3, .04, C.red, a); box(x, z, .08, .06, y, .14, C.white, a); }],
    [/sortownia|taśmociąg|przesiewacz|kruszarka|łamacz/, (x, z, y, a) => { const ca = Math.cos(a), sa = Math.sin(a); box(x - .25 * ca, z - .25 * sa, .24, .24, y, .34, C.rust, a); line([x - .2 * ca, y + .32, z - .2 * sa], [x + .45 * ca, y + .06, z + .45 * sa], '#2b2a28', 3.4, .1); line([x + .15 * ca, y, z + .15 * sa], [x + .15 * ca, y + .18, z + .15 * sa], C.dsteel, 1.2); cone(x + .5 * ca, z + .5 * sa, .15, y, .12, '#9a9389', 8); }],
    [/skład drewna/, (x, z, y, a) => { for (let i = 0; i < 3; i++) box(x, z, .5, .1, y + i * .06, .06, i % 2 ? '#a07a50' : C.wood, a + (i % 2 ? .0 : .05)); box(x + .1, z + .25, .5, .1, y, .06, '#a07a50', a); }],
    [/rampa|magazyn|skład|plac$|hala/, (x, z, y, a, rn) => crates(x, z, y, a, rn)],
    [/brama|szlaban/, (x, z, y, a) => { const ca = Math.cos(a), sa = Math.sin(a); box(x - .3 * ca, z - .3 * sa, .08, .08, y, .32, C.conc, a); box(x + .3 * ca, z + .3 * sa, .08, .08, y, .32, C.conc, a); for (let i = 0; i < 4; i++) line([x + (-.28 + i * .14) * ca, y + .22, z + (-.28 + i * .14) * sa], [x + (-.14 + i * .14) * ca, y + .22, z + (-.14 + i * .14) * sa], i % 2 ? C.white : C.red, 2.2, .05); box(x - .15 * sa, z + .15 * ca, .16, .16, y, .2, C.white, a); }],
    [/radar/, (x, z, y, a) => { box(x, z, .2, .2, y, .14, C.conc, a); line([x, y + .14, z], [x, y + .4, z], C.steel, 2); PO.push([zq(x, y + .5, z) + .1, () => { const c = prm(x, y + .48, z), r = .2 * P.sc * MS; ctx.beginPath(); ctx.ellipse(c[0], c[1], r, r * .55, -.4, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = .9; ctx.strokeStyle = PK; ctx.stroke(); ctx.beginPath(); ctx.ellipse(c[0], c[1], r * .55, r * .3, -.4, 0, 7); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke(); }]); }],
    [/antena/, (x, z, y) => { for (let i = 0; i < 3; i++) { const a = i * 2.094; line([x + .16 * Math.cos(a), y, z + .16 * Math.sin(a)], [x, y + .95, z], C.steel, 1.1); } line([x, y, z], [x, y + 1.05, z], '#c9ccd0', 1.4, .01); dot([x, y + 1.06, z], .035, C.red, 'rgba(255,60,40,.55)'); }],
    [/zbiornik|agregat/, (x, z, y, a, rn, nm) => { if (/agregat/.test(nm)) { box(x, z, .36, .22, y, .2, C.tarp, a); cyl(x + .12 * Math.cos(a), z + .12 * Math.sin(a), .04, y + .2, .14, C.dsteel); } else { cyl(x, z, .22, y, .3, '#7f8a6c'); cone(x, z, .22, y + .3, .06, '#7f8a6c', 10); } }],
    [/bunkier|stanowisko|okop|rów|strzelnica/, (x, z, y, a, rn, nm) => { if (/bunkier/.test(nm)) { box(x, z, .5, .4, y, .16, C.conc, a); box(x, z, .36, .28, y + .16, .05, '#8f887e', a); } for (let i = 0; i < 7; i++) { const b = a + i / 7 * 4.4 + 1; box(x + .3 * Math.cos(b), z + .3 * Math.sin(b), .12, .07, y, .06, '#a89870', b + 1.57); } }],
    [/polana|przesieka|dukt|leśniczówka|ognisko/, (x, z, y, a, rn, nm) => {
      if (/leśniczówka/.test(nm)) house(x, z, .36, .28, y, .18, C.wood, C.rroof, a);
      else if (/ognisko/.test(nm)) { box(x, z, .26, .05, y, .05, C.wood, a); box(x, z, .26, .05, y, .05, C.wood, a + 1.6); cone(x, z, .07, y + .04, .16, '#f08a24', 6); dot([x, y + .1, z], .02, '#ffd27a', 'rgba(255,150,40,.5)'); }
      for (let i = 0; i < 3; i++) tree(x + Math.cos(a + i * 2.1) * .3, z + Math.sin(a + i * 2.1) * .3, y, .9 + rn() * .5);
    }],
    [/kapliczka|kaplica/, (x, z, y, a) => { box(x, z, .16, .16, y, .26, C.white, a); pyr(x, z, .22, .22, y + .26, .12, C.rroof, a); line([x, y + .38, z], [x, y + .5, z], '#d9b46a', 1.4, .1); line([x - .035, y + .46, z], [x + .035, y + .46, z], '#d9b46a', 1.4, .1); dot([x + .06, y + .03, z + .08], .02, C.lamp, 'rgba(255,190,80,.5)'); }],
    [/śmietnik/, (x, z, y, a) => { box(x, z, .2, .14, y, .14, C.green, a); box(x + .24 * Math.cos(a), z + .24 * Math.sin(a), .2, .14, y, .14, '#3f5d74', a); }],
    [/hangar|warsztat|wiata|wiaty|barak|biuro|kantorek|kanciapa|wartownia|cechownia|łaźnia|lampiarnia|kantyna|rozdzielnia|wartownia/, (x, z, y, a, rn, nm) => {
      if (/wiat/.test(nm)) { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v]) => line([x + u * .24, y, z + v * .15], [x + u * .24, y + .24, z + v * .15], C.dsteel, 1.4)); box(x, z, .56, .38, y + .24, .03, C.tarp, a); crates(x, z, y, a, rn); return; }
      const big = /hangar/.test(nm), wall = /hangar|rozdzielnia/.test(nm) ? C.steel : /barak|biuro|kantor|kanciap|wartown/.test(nm) ? C.conc : C.brick;
      house(x, z, big ? .6 : .42, big ? .42 : .28, y, big ? .26 : .19, wall, big ? C.dsteel : /barak/.test(nm) ? C.tarp : C.rroof, a, /rozdzielnia|biuro|wartownia/.test(nm));
      if (/lampiarnia/.test(nm)) dot([x + .25, y + .12, z + .1], .025, C.lamp, 'rgba(255,190,80,.5)');
      if (/rozdzielnia/.test(nm)) { line([x + .26 * Math.cos(a), y, z + .26 * Math.sin(a)], [x + .26 * Math.cos(a), y + .5, z + .26 * Math.sin(a)], C.dsteel, 1.2); }
    }],
    [/krawędź|taras/, (x, z, y, a) => { stalag(x, z, y, .2, '#b8ad99'); box(x + .2, z, .2, .16, y, .1, '#b8ad99', a); }],
    // pod ziemią
    [/ślepy szyb|podszybie/, (x, z, y, a) => { const ca = Math.cos(a), sa = Math.sin(a); line([x - .14 * ca, y, z - .14 * sa], [x, y + .34, z], C.wood, 2.4); line([x + .14 * ca, y, z + .14 * sa], [x, y + .34, z], C.wood, 2.4); box(x - .2 * sa, z + .2 * ca, .16, .12, y, .1, C.rust, a); cart(x + .25 * sa, z - .25 * ca, y, a, C.coal); }],
    [/chodnik|przekop|przecinka|sztolnia|dowierzchnia|upadowa|pochylnia|korytarz|przewężenie/, (x, z, y, a, rn, nm) => { const ca = Math.cos(a + 1.57), sa = Math.sin(a + 1.57); frame(x - .18 * ca, z - .18 * sa, y, a); frame(x + .18 * ca, z + .18 * sa, y, a); dot([x, y + .26, z], .022, C.lamp, 'rgba(255,190,80,.6)'); if (!/korytarz/.test(nm)) rails(x, z, .7, y, a + 1.57, 4); }],
    [/filar|ocios/, (x, z, y) => { cyl(x, z, .16, y, .4, C.stone); stalag(x + .25, z + .1, y, .1); }],
    [/wyrobisko|komora|rząpie/, (x, z, y, a, rn, nm) => { rails(x, z, .8, y, a, 5); cart(x, z, y, a, /rząpie/.test(nm) ? null : C.coal); cone(x + .3 * Math.sin(a), z - .3 * Math.cos(a), .14, y, .12, C.coal, 8); }],
    [/zawał|próg/, (x, z, y, a, rn) => { for (let i = 0; i < 5; i++) { const b = rn() * 6.28, d = rn() * .25; box(x + Math.cos(b) * d, z + Math.sin(b) * d, .1 + rn() * .1, .08 + rn() * .08, y, .06 + rn() * .08, ['#8c7f70', '#6a5f54', '#a89a88'][i % 3], rn() * 3); } line([x - .2, y + .12, z], [x + .15, y + .02, z + .12], C.wood, 2.4, .1); }],
    [/krypta/, (x, z, y, a) => { box(x, z, .34, .16, y, .1, C.stone, a); box(x, z, .36, .18, y + .1, .03, '#a49a8e', a); dot([x + .22, y + .05, z + .1], .02, C.lamp, 'rgba(255,190,80,.6)'); }],
    [/strzałowa/, (x, z, y, a) => { box(x, z, .16, .16, y, .12, C.red, a); box(x + .17 * Math.cos(a), z + .17 * Math.sin(a), .14, .14, y, .1, C.red, a + .2); cyl(x - .14 * Math.sin(a), z + .14 * Math.cos(a), .06, y, .14, C.yel); }],
    [/generator/, (x, z, y, a) => { box(x, z, .36, .22, y, .2, '#5f7d52', a); cyl(x + .22 * Math.cos(a), z + .22 * Math.sin(a), .09, y, .22, C.dsteel); dot([x, y + .24, z], .025, '#9cff7a', 'rgba(140,255,110,.55)'); }],
    [/pompownia|filtrownia|wentylatornia/, (x, z, y, a, rn, nm) => { if (/went|filtr/.test(nm)) { cyl(x, z, .22, y, .14, C.dsteel); PO.push([zq(x, y + .15, z) + .1, () => { const c = prm(x, y + .145, z), r = .16 * P.sc * MS; ctx.strokeStyle = '#c9ccd0'; ctx.lineWidth = 1.4; for (let i = 0; i < 3; i++) { const b = i * 2.09 + .4; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] + Math.cos(b) * r, c[1] + Math.sin(b) * r * .55); ctx.stroke(); } }]); } else { cyl(x - .12, z, .1, y, .24, '#3f5d74'); cyl(x + .12, z + .05, .1, y, .24, '#3f5d74'); line([x - .12, y + .2, z], [x + .12, y + .2, z + .05], C.steel, 3, .1); } }],
    [/laboratorium|ambulatorium/, (x, z, y, a, rn, nm) => { box(x, z, .4, .18, y, .12, C.white, a); if (/ambul/.test(nm)) { line([x - .04, y + .2, z], [x + .04, y + .2, z], C.red, 2.2, .1); line([x, y + .16, z], [x, y + .24, z], C.red, 2.2, .1); } else [-.12, 0, .12].forEach(u => { cyl(x + u * Math.cos(a), z + u * Math.sin(a), .03, y + .12, .12, '#5fd3c8'); }); }],
    [/sterownia|łączność|dyżurka/, (x, z, y, a) => { box(x, z, .44, .14, y, .16, C.dsteel, a); box(x + .06 * Math.sin(a), z - .06 * Math.cos(a), .38, .02, y + .08, .08, '#7fe3ff', a); dot([x + .18 * Math.cos(a), y + .2, z + .18 * Math.sin(a)], .015, '#ff5a3a', 'rgba(255,90,60,.5)'); }],
    [/zbrojownia|archiwum|sypialnia/, (x, z, y, a, rn, nm) => { const col = /zbroj/.test(nm) ? '#59604f' : /archiw/.test(nm) ? '#7c7468' : '#6d6a63'; const ca = Math.cos(a), sa = Math.sin(a); box(x - .1 * sa, z + .1 * ca, .42, .1, y, .26, col, a); box(x + .12 * sa, z - .12 * ca, .42, .1, y, .26, col, a); }],
    [/śluza/, (x, z, y, a) => { const ca = Math.cos(a), sa = Math.sin(a); box(x - .2 * ca, z - .2 * sa, .08, .1, y, .32, '#c9a22c', a); box(x + .2 * ca, z + .2 * sa, .08, .1, y, .32, '#c9a22c', a); box(x, z, .48, .1, y + .32, .07, '#c9a22c', a); dot([x, y + .36, z], .018, '#ff3a2a', 'rgba(255,60,40,.6)', .2); }],
    [/grota|galeria|sala|nisza|kanion|szczelina|kaskada|zakole|półka|wnęka|syfon|bród|studzienka|kotlina|komin/, (x, z, y, a, rn) => { for (let i = 0; i < 4; i++) { const b = a + i * 1.7, d = .08 + rn() * .22; stalag(x + Math.cos(b) * d, z + Math.sin(b) * d, y, .12 + rn() * .26); } }],
  ];
  const FALLBACK = L => L === 0 ? (x, z, y, a, rn) => crates(x, z, y, a, rn) : MAPID === 3 ? (x, z, y, a, rn) => crates(x, z, y, a, rn) : MAPID === 2 ? MODELS[MODELS.length - 1][1] : MODELS.find(e => e[0].test('chodnik'))[1];
  const MODEL_OF = new Map();
  function modelOf(t) {
    if (!MODEL_OF.has(t.key)) { const nm = t.name.toLowerCase(), m = MODELS.find(e => e[0].test(nm) && (e.length < 3 || t.L === 0)); MODEL_OF.set(t.key, m ? m[m.length - 1] : FALLBACK(t.L)); }
    return MODEL_OF.get(t.key);
  }
  function model(t, y, marked) {
    if (P.sc < 14) return;
    const [cx, cz] = ctr(t), p0 = prm(cx, y, cz), px = prm(cx + 1, y, cz), pz = prm(cx, y, cz + 1);
    let fx = -(px[1] - p0[1]), fz = -(pz[1] - p0[1]); const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; // w głąb ekranu
    let sx = px[0] - p0[0], sz = pz[0] - p0[0]; const l2 = Math.hypot(sx, sz) || 1; sx /= l2; sz /= l2; // w prawo na ekranie
    const k = marked ? .34 : .1, kr = marked ? .16 : 0;
    const x = cx + fx * k + sx * kr, z = cz + fz * k + sz * kr;
    PL = t.L;
    const rn = rng(t.L * 997 + (t.q + 9) * 31 + (t.r + 9) * 7 + MAPID * 5), a = [0, 1.047, 2.094][Math.floor(rn() * 3)] + .26;
    PO = []; MS = S.focus === t.L ? 1.2 : 1.05; MA = [x, y, z];
    modelOf(t)(x, z, y, a, rn, t.name.toLowerCase());
    PO.sort((p, q) => p[0] - q[0]).forEach(p => p[1]());
    PO = [];
  }
  let MARKS = [], LABELS = [];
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
      
      // opaska w kolorze właściciela
      if (CAP) { ctx.fillStyle = shade(top, lit + 0.12); path([T3[i], T3[j], C3[j], C3[i]]); ctx.fill(); }
      path(face); ctx.stroke();
      polys.push(face);
    }
    ctx.fillStyle = top; path(T3); ctx.fill();
    if (ex && !V.fast) { ctx.globalAlpha = ga * (o ? 0.55 : 0.9); ctx.fillStyle = onPlane(TEX[t.L], y); ctx.fill(); ctx.globalAlpha = ga; }
    ctx.stroke();
    if (passOf(t)) hole(t, y, true);
    if (up(t)) hole(t, y, false);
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
    if (t === S.sel) { ctx.save(); if (!V.fast) { ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; } ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; path(T3); ctx.stroke(); ctx.restore(); }
    if (ex) model(t, y, !!(o || bt || t.crate));

    // znaczniki i podpisy rysujemy po wszystkich kaflach poziomu, żeby modele sąsiadów ich nie zasłaniały
    const det = S.focus === t.L && P.sc > 40;
    MARKS.push(() => {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const ore = t.ore !== null && ex;
    const u = det ? Math.max(fs * 1.9, Math.min(P.sc * 0.56, 42)) : Math.max(fs * 1.9, Math.min(P.sc * 0.78, 58)); // w przybliżeniu mniejsze godła, żeby było widać modele
    let chipAt = null;
    const mk = det && ex ? my - u * .1 : my;
    if (o) {
      const im = EMBIMG[t.owner], fort = FORTS.has(t.key);
      const w = u * (fort ? 1.12 : 1), h = w * 122 / 112;
      let ey = mk;
      if (fort) { // twierdza: godło na maszcie
        const pole = u * .7;
        ctx.beginPath(); ctx.ellipse(mx, mk, u * .22, u * .11, 0, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(mx, mk); ctx.lineTo(mx, mk - pole); ctx.strokeStyle = '#0b0b0d'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = '#d8d0c4'; ctx.lineWidth = 1.6; ctx.stroke();
        ey = mk - pole - h * 0.38;
      }
      if (im.complete && im.naturalWidth) {
        ctx.save(); if (!V.fast) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2; }
        ctx.drawImage(im, mx - w / 2, ey - h / 2, w, h); ctx.restore();
      } else { ctx.font = `600 ${fs}px "Barlow Condensed"`; ctx.fillStyle = '#111'; ctx.fillText(o.tag, mx, mk); }
      if (ore) chipAt = fort ? [mx + u * .32, mk + u * .05] : [mx + w * .42, ey + h * .24];
    } else if (bt) { // znacznik bota: biały krążek z sylwetką
      const r = u * 0.46;
      ctx.save(); if (!V.fast) { ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2; }
      ctx.beginPath(); ctx.arc(mx, mk, r, 0, 7); ctx.fillStyle = '#eee8df'; ctx.fill(); ctx.restore();
      ctx.lineWidth = 2.5; ctx.strokeStyle = bt.color; ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = '#0b0b0d'; ctx.beginPath(); ctx.arc(mx, mk, r + 1.6, 0, 7); ctx.stroke();
      const z = r * 1.45;
      ctx.save(); ctx.translate(mx - z / 2, mk - z / 2); ctx.scale(z / 512, z / 512); ctx.fillStyle = '#151515'; ctx.fill(icoPath(bt.icon)); ctx.restore();
      if (ore) chipAt = [mx + r * 1.05, mk + r * .55];
    } else if (!ex) { // pinezka: tu nikt nie zaglądał
      const r = u * 0.3, py = mk - u * 0.2;
      ctx.beginPath(); ctx.moveTo(mx - r * .55, py + r * .7); ctx.lineTo(mx, mk + u * .18); ctx.lineTo(mx + r * .55, py + r * .7); ctx.closePath();
      ctx.fillStyle = '#bdb4a8'; ctx.fill();
      ctx.beginPath(); ctx.arc(mx, py, r, 0, 7); ctx.fillStyle = '#2a2623'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#bdb4a8'; ctx.stroke();
      ctx.fillStyle = '#ece5db'; ctx.font = `700 ${Math.round(r * 1.45)}px "Barlow Condensed"`; ctx.fillText('?', mx, py + 1);
    } else if (t.crate) { // zrzut
      const z = u * 0.8;
      ctx.save(); ctx.translate(mx - z / 2, mk - z * .55); ctx.scale(z / 512, z / 512);
      ctx.lineJoin = 'round'; ctx.lineWidth = 46; ctx.strokeStyle = '#0b0b0d'; ctx.stroke(icoPath('wooden-crate'));
      ctx.fillStyle = '#e0a43a'; ctx.fill(icoPath('wooden-crate')); ctx.restore();
      if (ore) chipAt = [mx + z * .62, mk + z * .2];
    } else {
      if (!det) { ctx.font = `600 ${fs}px "Barlow Condensed"`; ctx.fillStyle = 'rgba(230,222,210,.75)'; ctx.fillText(String(t.i).padStart(2, '0'), mx, mk + (ore ? -fs * 0.45 : 0)); }
      if (ore) chipAt = det ? [mx, mk] : [mx, mk + fs * 0.55];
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
    });
    if (det && ex) LABELS.push(() => { // przybliżenie: nazwa i punkty na ciemnej tabliczce, jak na mapie 2D
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const nm = (t.name.length > 13 ? t.name.slice(0, 12) + '…' : t.name).toUpperCase(), pt = `${t.pts} pkt`;
      const f1 = Math.round(Math.max(11, Math.min(15, P.sc * .2))), f2 = Math.round(Math.max(9, Math.min(11, P.sc * .14)));
      ctx.font = `700 ${f1}px "Barlow Condensed"`; const w1 = ctx.measureText(nm).width;
      ctx.font = `500 ${f2}px "IBM Plex Mono"`; const w2 = ctx.measureText(pt).width;
      const w = Math.max(w1, w2) + 10, h = f1 + f2 + 7, ly = my + P.sc * .2, y0 = ly - f1 / 2 - 3;
      ctx.fillStyle = 'rgba(10,10,12,.78)'; ctx.fillRect(mx - w / 2, y0, w, h);
      ctx.fillStyle = o ? o.color : bt ? bt.color : 'rgba(255,255,255,.25)'; ctx.fillRect(mx - w / 2, y0, 2.5, h);
      ctx.fillStyle = '#fff'; ctx.font = `700 ${f1}px "Barlow Condensed"`; ctx.fillText(nm, mx + 1, ly);
      ctx.fillStyle = '#d6cfc5'; ctx.font = `500 ${f2}px "IBM Plex Mono"`; ctx.fillText(pt, mx + 1, ly + f1 / 2 + f2 / 2 + 2);
    });
  }

  // ---------- przeszkody w 3D: te same co na mapie 2D, jako bryły ----------
  const OB_H = { rock: .2, rubble: .12, concrete: .24, door: .24, crystal: .2, glow: .04, forest: .06, mines: 0, water: -.2, pit: -.5 };
  const inGrid = (q, r) => hd(q, r) <= R;
  const OBS = []; // komórki przeszkód w siatce, na każdym poziomie
  const obsReady = () => {
    if (OBS.length) return;
    for (let L = 0; L < NL; L++) OBS[L] = HEXES.map(([q, r]) => ({ L, q, r, ob: obstAt(L, q, r) })).filter(c => c.ob)
      .map(c => { const rr = rng(1000 + L * 97 + (c.q + 5) * 13 + (c.r + 5) * 7); return { ...c, rnd: Array.from({ length: 24 }, rr) }; });
  };
  const HZ = (() => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.fillStyle = '#f2c230'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#1a1a18'; g.beginPath(); g.moveTo(0, 0); g.lineTo(8, 0); g.lineTo(0, 8); g.fill(); g.beginPath(); g.moveTo(16, 0); g.lineTo(16, 8); g.lineTo(8, 16); g.lineTo(0, 16); g.fill(); return ctx.createPattern(c, 'repeat'); })();
  function obPrism(c, dim) {
    const O = OBST[c.ob], k = O.kind, L = c.L, rn = c.rnd;
    const cx = SQ3 * (c.q + c.r / 2), cz = 1.5 * c.r;
    const y = levelY(L) + OB_H[k], yb = levelY(L) - TH;
    const T3 = [], B3 = [], W3 = [];
    for (let i = 0; i < 6; i++) {
      const a = (60 * i - 30) * Math.PI / 180, x = cx + 1.01 * Math.cos(a), z = cz + 1.01 * Math.sin(a);
      T3.push(pr(x, y, z)); B3.push(pr(x, yb, z)); W3.push([x, z]);
    }
    const sy = Math.sin(V.yaw), cy = Math.cos(V.yaw), ga = ctx.globalAlpha;
    const nb = i => { const [dq, dr] = EDGE_DIR[i], q = c.q + dq, r = c.r + dr; return inGrid(q, r) ? obstAt(L, q, r) : null; };
    const side = ['water', 'pit'].includes(k) ? EARTH[L] : O.base;
    for (let i = 0; i < 6; i++) {
      const na = 60 * i * Math.PI / 180, nz = Math.cos(na) * sy + Math.sin(na) * cy;
      if (nz <= 0) continue;
      const n = nb(i); if (n && OB_H[kindOf(n)] >= OB_H[k]) continue;
      const nx = Math.cos(na) * cy - Math.sin(na) * sy, lit = 0.42 + 0.26 * (1 - nx) / 2;
      const j = (i + 1) % 6;
      ctx.fillStyle = shade(side, lit * 1.2); path([T3[i], T3[j], B3[j], B3[i]]); ctx.fill();
      
    }
    // wierzch
    path(T3);
    if (k === 'water') {
      ctx.fillStyle = O.c2; ctx.fill();
      ctx.globalAlpha = ga * 0.55; ctx.fillStyle = O.c1; path(T3.map(p => p)); ctx.fill(); ctx.globalAlpha = ga;
    } else if (k === 'pit') {
      ctx.fillStyle = '#050403'; ctx.fill();
    } else {
      ctx.fillStyle = O.base; ctx.fill();
      ctx.globalAlpha = ga * (k === 'concrete' || k === 'door' ? 0.4 : 0.85); if (!V.fast) { ctx.fillStyle = onPlane(TEX[L], y); ctx.fill(); } ctx.globalAlpha = ga;
    }
    // krawędź bryły tam, gdzie obok jest komnata
    if (!['water', 'pit'].includes(k)) {
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        if (nb(i)) continue;
        const a = T3[i], b = T3[(i + 1) % 6];
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
        ctx.strokeStyle = 'rgba(255,244,228,.16)'; ctx.lineWidth = 1.4; ctx.stroke();
      }
    }
    if (dim) return;
    const at = (dx, dz, dy = 0) => pr(cx + dx, y + dy, cz + dz);
    const big = P.sc;
    if (k === 'water') { // fale
      ctx.strokeStyle = 'rgba(175,230,240,.22)'; ctx.lineWidth = 1;
      for (let i = 0; i < 2; i++) { const dz = (rn[i] - .5) * 1.1, dx = (rn[i + 2] - .5) * .6; const a = at(dx - .35, dz), b = at(dx + .35, dz); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2, b[0], b[1]); ctx.stroke(); }
    }
    if (k === 'pit' || k === 'rubble') { // gruz
      for (let i = 0; i < (k === 'pit' ? 7 : 6); i++) {
        const a = rn[i] * Math.PI * 2, d = k === 'pit' ? .7 + rn[i + 7] * .25 : rn[i + 7] * .8;
        const p = at(Math.cos(a) * d, Math.sin(a) * d), z = big * (0.035 + rn[i + 14] * 0.05);
        ctx.beginPath(); ctx.ellipse(p[0], p[1], z, z * 0.7, rn[i] * 3, 0, 7);
        ctx.fillStyle = ['#8c7f70', '#544a41', '#a89a88', '#3a332d'][i % 4]; ctx.fill(); ctx.lineWidth = .7; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.stroke();
      }
    }
    if (k === 'concrete') { // płyty
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1;
      const a = at(-.87, 0), b = at(.87, 0), d1 = at(0, -.95), d2 = at(0, .95);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(d1[0], d1[1]); ctx.lineTo(d2[0], d2[1]); ctx.stroke();
    }
    if (k === 'door') {
      const D = []; for (let i = 0; i < 6; i++) { const a = (60 * i - 30) * Math.PI / 180; D.push(at(.6 * Math.cos(a), .6 * Math.sin(a))); }
      path(D); ctx.fillStyle = onPlane(HZ, y); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#111'; ctx.stroke();
    }
    if (k === 'mines') {
      for (let i = 0; i < 4; i++) {
        const p = at((rn[i] - .5) * 1.1, (rn[i + 4] - .5) * 1.1), z = big * .06;
        ctx.beginPath(); ctx.ellipse(p[0], p[1], z, z * Math.sin(V.pitch), 0, 0, 7); ctx.fillStyle = '#2a2a24'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#8b8a7c'; ctx.stroke();
      }
    }
    if (k === 'glow') {
      const pts = [[0, 0]];
      DIRS.forEach(([dq, dr]) => { if (inGrid(c.q + dq, c.r + dr) && obstAt(L, c.q + dq, c.r + dr) === c.ob) pts.push([SQ3 * (dq + dr / 2) * .5, 1.5 * dr * .5]); });
      if (pts.length < 3) pts.push([(rn[0] - .5) * 1.4, (rn[1] - .5) * 1.4], [(rn[2] - .5) * 1.4, (rn[3] - .5) * 1.4]);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.slice(1).forEach(([ex, ez], i) => { let p = at(0, 0); ctx.moveTo(p[0], p[1]); for (let s2 = 1; s2 <= 4; s2++) { const f = s2 / 4; p = at(ex * f + (s2 < 4 ? (rn[(i * 4 + s2) % 24] - .5) * .25 : 0), ez * f + (s2 < 4 ? (rn[(i * 4 + s2 + 5) % 24] - .5) * .25 : 0)); ctx.lineTo(p[0], p[1]); } });
      ctx.globalAlpha = ga * (O.faint ? .6 : 1);
      ctx.shadowColor = O.glow; ctx.shadowBlur = V.fast ? 0 : 10; ctx.strokeStyle = O.glow; ctx.lineWidth = 3.2; ctx.stroke();
      ctx.shadowBlur = 0; ctx.strokeStyle = O.hot; ctx.lineWidth = 1.1; ctx.stroke();
      if (!O.faint && pts.length <= 3 && SPECIAL[L][c.ob] && SPECIAL[L][c.ob].length === 1) { // rdzeń
        const p = at(0, 0, .3); ctx.shadowBlur = V.fast ? 0 : 24; ctx.beginPath(); ctx.arc(p[0], p[1], big * .3, 0, 7); ctx.fillStyle = O.glow; ctx.fill();
        ctx.shadowBlur = 0; ctx.beginPath(); ctx.arc(p[0], p[1], big * .14, 0, 7); ctx.fillStyle = O.hot; ctx.fill();
      }
      ctx.restore();
    }
    if (k === 'crystal') { // kryształy / nacieki stoją pionowo
      const stone = !!O.grad, rx = Math.cos(V.yaw), rz = -Math.sin(V.yaw);
      ctx.save();
      if (!stone && !V.fast) { ctx.shadowColor = '#9fe8ff'; ctx.shadowBlur = 9; }
      for (let i = 0; i < 4; i++) {
        const dx = (rn[i] - .5) * 1.0, dz = (rn[i + 4] - .5) * 0.9, len = .45 + rn[i + 8] * .55, w = .08 + rn[i + 12] * .06, lean = (rn[i + 16] - .5) * .3;
        const b1 = at(dx - rx * w, dz - rz * w), b2 = at(dx + rx * w, dz + rz * w), tip = at(dx + lean, dz, len), mid = at(dx, dz);
        ctx.beginPath(); ctx.moveTo(b1[0], b1[1]); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(mid[0], mid[1]); ctx.closePath(); ctx.fillStyle = stone ? '#efe6d4' : '#ece4ff'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(mid[0], mid[1]); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(b2[0], b2[1]); ctx.closePath(); ctx.fillStyle = stone ? '#9a8e78' : '#7f74d8'; ctx.fill();
      }
      ctx.restore();
    }
    if (k === 'forest') { // drzewa: pień i korona
      const trees = [0, 1, 2].map(i => ({ dx: (rn[i] - .5) * 1.1, dz: (rn[i + 3] - .5) * 1.0, h: .5 + rn[i + 6] * .3, r: .26 + rn[i + 9] * .1 }))
        .sort((a, b) => (a.dx * sy + a.dz * cy) - (b.dx * sy + b.dz * cy));
      trees.forEach(t => {
        const b = at(t.dx, t.dz), c2 = at(t.dx, t.dz, t.h), z = t.r * big;
        ctx.beginPath(); ctx.ellipse(b[0] + 3, b[1] + 2, z * .9, z * .45, 0, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(c2[0], c2[1]); ctx.strokeStyle = '#3b2c1e'; ctx.lineWidth = Math.max(1.5, big * .04); ctx.stroke();
        ctx.beginPath(); ctx.arc(c2[0], c2[1], z, 0, 7); ctx.fillStyle = '#26361a'; ctx.fill();
        ctx.beginPath(); ctx.arc(c2[0] - z * .25, c2[1] - z * .28, z * .62, 0, 7); ctx.fillStyle = '#3c5426'; ctx.fill();
        ctx.beginPath(); ctx.arc(c2[0] - z * .38, c2[1] - z * .42, z * .28, 0, 7); ctx.fillStyle = '#56733a'; ctx.fill();
      });
    }
  }
  function obLabels(L) { // podpisy przeszkód w przybliżeniu
    const byT = {};
    OBS[L].forEach(c => (byT[c.ob] = byT[c.ob] || []).push(c));
    const baseTy = M.base[L === 0 ? 0 : 1], y = levelY(L) + .3;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(Math.max(11, Math.min(15, P.sc * .2)))}px "Barlow Condensed"`; ctx.letterSpacing = '3px';
    Object.entries(byT).forEach(([ty, list]) => {
      let c;
      if (ty === baseTy) c = list.map(c => ({ c, n: DIRS.filter(([dq, dr]) => list.some(o => o.q === c.q + dq && o.r === c.r + dr)).length })).sort((a, b) => b.n - a.n)[0].c;
      else { const mx = list.reduce((a, c) => a + c.q, 0) / list.length, mr = list.reduce((a, c) => a + c.r, 0) / list.length; c = list.reduce((b, o) => hd(o.q, o.r, mx, mr) < hd(b.q, b.r, mx, mr) ? o : b); }
      const p = pr(SQ3 * (c.q + c.r / 2), y, 1.5 * c.r);
      ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(OBST[ty].name.toUpperCase(), p[0], p[1]);
      ctx.fillStyle = 'rgba(242,234,222,.9)'; ctx.fillText(OBST[ty].name.toUpperCase(), p[0], p[1]);
    });
    ctx.restore();
  }

  // ---------- przejścia między poziomami: szyb od dolnego terenu do górnego ----------
  const SHX = -0.44, SHZ = 0.2; // szyb stoi z boku komnaty, godło zostaje na środku
  function column(t, d, now, ga, stub) {
    const P0 = passOf(t), [cx, cz] = ctr(t), x = cx + SHX, z = cz + SHZ;
    const yBot = tileY(d, now), yTop = stub ? Math.min(tileY(t, now) - TH, yBot + 1.1) : tileY(t, now) - TH;
    if (yTop - yBot < 0.02) return;
    const rad = 0.24, sy = Math.sin(V.yaw), cy = Math.cos(V.yaw);
    const Tp = [], Bp = [];
    for (let i = 0; i < 6; i++) { const a = (60 * i - 30) * Math.PI / 180; Tp.push(pr(x + rad * Math.cos(a), yTop, z + rad * Math.sin(a))); Bp.push(pr(x + rad * Math.cos(a), yBot, z + rad * Math.sin(a))); }
    ctx.save(); ctx.globalAlpha = ga;
    const polys = [];
    let front = null, fz = -9;
    for (let i = 0; i < 6; i++) {
      const na = 60 * i * Math.PI / 180, nz = Math.cos(na) * sy + Math.sin(na) * cy;
      if (nz <= 0) continue;
      const nx = Math.cos(na) * cy - Math.sin(na) * sy, j = (i + 1) % 6, face = [Tp[i], Tp[j], Bp[j], Bp[i]];
      ctx.fillStyle = shade(P0.col, 0.5 + 0.35 * (1 - nx) / 2); path(face); ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = '#0b0b0d'; ctx.stroke();
      polys.push(face);
      if (nz > fz) { fz = nz; front = i; }
    }
    if (front !== null && P0.key !== 'nora' && P0.key !== 'studnia') { // szczeble drabiny / klatki
      const i = front, j = (i + 1) % 6, a0 = (60 * i - 30) * Math.PI / 180, a1 = (60 * j - 30) * Math.PI / 180;
      ctx.strokeStyle = 'rgba(255,240,220,.55)'; ctx.lineWidth = 1.2; ctx.beginPath();
      for (let yy = yBot + 0.16; yy < yTop - 0.05; yy += 0.24) {
        const p1 = pr(x + rad * Math.cos(a0) * .98, yy, z + rad * Math.sin(a0) * .98), p2 = pr(x + rad * Math.cos(a1) * .98, yy, z + rad * Math.sin(a1) * .98);
        ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
      }
      ctx.stroke();
    }
    if (stub) { path(Tp); ctx.fillStyle = shade(P0.col, .35); ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#0b0b0d'; ctx.stroke(); }
    ctx.restore();
    hits.push({ t, polys });
  }
  function hole(t, y, upper) { // otwór szybu na wierzchu komnaty
    const P0 = upper ? passOf(t) : passOf(up(t)), [cx, cz] = ctr(t), x = cx + SHX, z = cz + SHZ, H = [];
    for (let i = 0; i < 6; i++) { const a = (60 * i - 30) * Math.PI / 180; H.push(pr(x + .26 * Math.cos(a), y, z + .26 * Math.sin(a))); }
    path(H); ctx.fillStyle = upper ? '#060505' : 'rgba(0,0,0,.35)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = P0.col; ctx.stroke();
  }

  // ---------- walki na mapie: strzałka ataku, pulsujący cel, ostrzał w trwającej walce ----------
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hsh = (a, b) => { let x = Math.imul(a * 374761393 + b * 668265263, 1274126177); x ^= x >>> 13; return ((x >>> 0) % 10000) / 10000; };
  function attackPts(b, now) {
    const f = b.from, t = b.t, [fx, fz] = ctr(f), [tx, tz] = ctr(t);
    if (b.dir === 'bok') {
      const y0 = tileY(f, now) + .05, y1 = tileY(t, now) + .05, out = [];
      for (let i = 0; i <= 18; i++) { const u = i / 18; out.push(pr(fx + (tx - fx) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 1.1, fz + (tz - fz) * u)); }
      return out;
    }
    const out = [], y0 = tileY(f, now) + .05, y1 = tileY(t, now) + .05;
    out.push(pr(fx, y0, fz), pr(fx + SHX, y0, fz + SHZ));
    for (let i = 0; i <= 8; i++) { const u = i / 8; out.push(pr(fx + SHX, y0 + (y1 - y0) * u, fz + SHZ)); }
    out.push(pr(tx, y1, tz));
    return out;
  }
  const poly = pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
  const along = (pts, u) => { const n = pts.length - 1, f = Math.max(0, Math.min(n, u * n)), i = Math.min(n - 1, Math.floor(f)), k = f - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; };
  function targetHex(t, now, k) { const [cx, cz] = ctr(t), y = tileY(t, now), H = []; for (let i = 0; i < 6; i++) { const a = (60 * i - 30) * Math.PI / 180; H.push(pr(cx + HS * k * Math.cos(a), y, cz + HS * k * Math.sin(a))); } return H; }
  function arrowHead(pts, col, sz) {
    const a = pts[pts.length - 1], b = pts[pts.length - 3] || pts[0], ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] - Math.cos(ang - .45) * sz, a[1] - Math.sin(ang - .45) * sz); ctx.lineTo(a[0] - Math.cos(ang + .45) * sz, a[1] - Math.sin(ang + .45) * sz); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#0b0b0d'; ctx.stroke();
  }
  function battles3d(now) {
    const shown = b => S.focus === null || b.t.L === S.focus || b.from.L === S.focus;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    S.battles.forEach((b, idx) => {
      if (!shown(b) || (S.fx && S.fx.b === b)) return;
      const col = CLANS[b.att].color, pts = attackPts(b, now);
      poly(pts); ctx.setLineDash([]); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 5; ctx.stroke();
      ctx.setLineDash([9, 7]); ctx.lineDashOffset = RM ? 0 : -now / 32; ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.stroke(); ctx.setLineDash([]);
      arrowHead(pts, col, Math.max(9, P.sc * .2));
      const ph = RM ? .35 : (now / 1400 + idx * .27) % 1;
      path(targetHex(b.t, now, 1 + .45 * ph)); ctx.strokeStyle = col; ctx.globalAlpha = (1 - ph) * .9; ctx.lineWidth = 2.5; ctx.stroke(); ctx.globalAlpha = 1;
      if (b.live && !RM) { // ostrzał: smugi wzdłuż drogi i błyski przy celu
        for (let k = 0; k < 3; k++) {
          const u = (now / 650 + k / 3) % 1, p = along(pts, u), q = along(pts, Math.max(0, u - .06));
          ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2.2; ctx.stroke();
        }
        const [cx, cz] = ctr(b.t), y = tileY(b.t, now);
        for (let k = 0; k < 6; k++) {
          const per = 520 + k * 60, cyc = Math.floor((now + k * 137) / per), p = ((now + k * 137) % per) / per;
          if (p > .32) continue;
          const a = hsh(k, cyc) * Math.PI * 2, d = hsh(cyc, k + 9) * .7, s = pr(cx + Math.cos(a) * d, y + .15, cz + Math.sin(a) * d), z = (3 + 9 * p) * Math.max(.6, P.sc / 50);
          ctx.globalAlpha = 1 - p * 2.5; ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 1.6; ctx.beginPath();
          for (let r = 0; r < 4; r++) { const aa = r * Math.PI / 2 + .4; ctx.moveTo(s[0] + Math.cos(aa) * z * .25, s[1] + Math.sin(aa) * z * .25); ctx.lineTo(s[0] + Math.cos(aa) * z, s[1] + Math.sin(aa) * z); }
          ctx.stroke(); ctx.beginPath(); ctx.arc(s[0], s[1], z * .22, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.globalAlpha = 1;
        }
      }
    });
    // symulacja: szarża, uderzenie, odłamki
    if (S.fx) {
      const { b, win, t0 } = S.fx, e = now - t0, col = CLANS[b.att].color, pts = attackPts(b, now);
      const defCol = b.def !== null ? CLANS[b.def].color : b.bot !== null ? BOTS[b.bot].color : '#e9e4dc';
      const u = e < 600 ? Math.pow(e / 600, 1.6) : win ? 1 : Math.max(0, 1 - (e - 600) / 450) * .82 + (e < 1050 ? 0 : 0);
      const reach = e < 600 ? u : win ? 1 : Math.min(.82, u);
      if (reach > 0.01) {
        const cut = []; const n = Math.max(2, Math.ceil(reach * (pts.length - 1)) + 1);
        for (let i = 0; i < n - 1; i++) cut.push(pts[i]); cut.push(along(pts, reach));
        poly(cut); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 9; ctx.stroke();
        ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.strokeStyle = col; ctx.lineWidth = 5.5; ctx.stroke(); ctx.shadowBlur = 0;
        const h = cut[cut.length - 1]; ctx.beginPath(); ctx.arc(h[0], h[1], 6, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
      }
      if (e >= 600) {
        const k = Math.min(1, (e - 600) / 800);
        if (k < .5) { path(targetHex(b.t, now, 1)); ctx.fillStyle = `rgba(255,255,255,${(.5 - k) * 1.4})`; ctx.fill(); }
        path(targetHex(b.t, now, 1 + 1.3 * k)); ctx.strokeStyle = win ? col : defCol; ctx.globalAlpha = 1 - k; ctx.lineWidth = 4; ctx.stroke();
        if (!win) { path(targetHex(b.t, now, 1.05)); ctx.strokeStyle = defCol; ctx.lineWidth = 6; ctx.stroke(); }
        ctx.globalAlpha = 1;
        const [cx, cz] = ctr(b.t), y = tileY(b.t, now);
        for (let i = 0; i < 16; i++) {
          const a = hsh(i, 3) * Math.PI * 2, sp = .8 + hsh(i, 5) * 1.4, d = sp * k, up2 = (1.6 + hsh(i, 7)) * k - 2.4 * k * k;
          const p = pr(cx + Math.cos(a) * d, y + up2, cz + Math.sin(a) * d), z = 2.5 + hsh(i, 11) * 3.5;
          ctx.globalAlpha = 1 - k; ctx.fillStyle = [col, '#fff3c4', '#8c7f70', defCol][i % 4]; ctx.fillRect(p[0] - z / 2, p[1] - z / 2, z, z);
        }
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  function draw() { const m = drawStatic(); drawFx(); return m; }
  function drawFx() {
    if (!V.W) return;
    ctx = fctx; ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); ctx.clearRect(0, 0, V.W, V.H);
    if (S.view === '3d') {
      const now = performance.now();
      battles3d(now);
      // błysk terenu po walce: na warstwie animacji, bez przerysowania sceny
      S.flash.forEach((f, k) => {
        const a = (now - f) / 1400, h = hits.find(x => x.t.key === k);
        if (a >= 1) { S.flash.delete(k); return; }
        if (!h) return;
        ctx.save(); ctx.lineJoin = 'round'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 16 * (1 - a);
        ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,255,255,${(1 - a).toFixed(2)})`; path(h.polys[0]); ctx.stroke(); ctx.restore();
      });
    }
    ctx = bctx;
  }
  // podpis jak tabliczka z tablicy aren: ciemna pigułka i złote kółko z »
  function pillC(x, y, text, fs, align) {
    const h = Math.round(fs * 1.45), r = h / 2;
    ctx.font = `700 ${fs}px "Barlow Condensed"`;
    const tw = ctx.measureText(text).width, w = tw + h + r + 4, x0 = align === 'right' ? x - w : x;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x0 + r * .4, y, w - r * .4, h, r); ctx.fillStyle = 'rgba(10,10,12,.8)'; ctx.fill();
    ctx.beginPath(); ctx.arc(x0 + r, y + r, r + .5, 0, 7); ctx.fillStyle = '#e2a13a'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#0b0b0d'; ctx.stroke();
    const u = h / 16; ctx.lineWidth = 1.6 * u; ctx.strokeStyle = '#111'; ctx.beginPath();
    [[4.5, 8], [8.5, 12]].forEach(([a, b]) => { ctx.moveTo(x0 + a * u, y + 4.5 * u); ctx.lineTo(x0 + b * u, y + 8 * u); ctx.lineTo(x0 + a * u, y + 11.5 * u); });
    ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, x0 + h + 3, y + r + 1);
    ctx.restore();
  }
  // ---------- tło stosu: pasy ziemi jak na tablicy aren (ekran odblokowania) ----------
  const SOIL = new Image(); let SOILP = null;
  SOIL.onload = () => { SOILP = bctx.createPattern(SOIL, 'repeat'); setTimeout(() => { if (S.view !== '2d') kick(); }, 0); };
  SOIL.src = 'media/ziemia.jpg';
  const levelTint = L => {
    const sp = Object.entries(SPECIAL[L] || {}).filter(([ty]) => ty !== M.base[L ? 1 : 0]).sort((a, b) => b[1].length - a[1].length)[0];
    const O = sp ? OBST[sp[0]] : null;
    return O ? (O.kind === 'glow' ? O.glow : BTINT[O.kind]) : null;
  };
  let TINTS = null;
  const JAG = Array.from({ length: NL + 1 }, (_, L) => { const r = rng(9100 + L * 7 + MAPID * 31); return Array.from({ length: 13 }, (_, i) => i === 0 || i === 12 ? (r() - .5) * .4 : r() - .5); });
  let BOX = []; // obrys każdego poziomu na ekranie (do szukania wolnego miejsca na podpis)
  function levelBoxes() {
    BOX = LEVELS.map((_, L) => {
      const y = levelY(L), b = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
      const add = (x, z) => { const p = pr(x, y, z), q = pr(x, y - TH, z); b.x0 = Math.min(b.x0, p[0]); b.x1 = Math.max(b.x1, p[0]); b.y0 = Math.min(b.y0, p[1]); b.y1 = Math.max(b.y1, q[1]); };
      all.forEach(t => { if (t.L === L) { const [x, z] = ctr(t); add(x, z); } });
      OBS[L].forEach(c => add(SQ3 * (c.q + c.r / 2), 1.5 * c.r));
      const m = HS * P.sc; b.x0 -= m; b.x1 += m; b.y0 -= m * Math.sin(V.pitch); b.y1 += m * Math.sin(V.pitch);
      return b;
    });
  }
  let EDGES = [];
  // tło zmienia się tylko przy zmianie układu poziomów, więc trzymamy je w osobnym płótnie
  const BG = document.createElement('canvas'), bgx = BG.getContext('2d');
  let bgKey = '';
  function backdrop() {
    const cy = LEVELS.map((_, L) => Math.round(pr(0, levelY(L) - TH / 2, 0)[1]));
    const key = [V.W, V.H, V.dpr, S.focus, !!SOILP, cy.join(',')].join('|');
    if (key !== bgKey) {
      bgKey = key; BG.width = Math.round(V.W * V.dpr); BG.height = Math.round(V.H * V.dpr);
      const keep = ctx; ctx = bgx; ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
      paintBackdrop(cy);
      ctx = keep;
    } else if (S.focus === null) { // granice pasów potrzebne do podpisów
      EDGES = cy.slice(1).map((y, i) => (cy[i] + y) / 2);
    }
    ctx.drawImage(BG, 0, 0, V.W, V.H);
  }
  function paintBackdrop(cy) {
    const W = V.W, H = V.H, amp = Math.min(9, H * .012 + 3);
    let bands;
    let FE = [];
    if (S.focus !== null) { // przybliżony poziom: jego pas na środku, sąsiednie przyciemnione na brzegach
      const L = S.focus, e1 = L ? 78 : null, e2 = L < NL - 1 ? H - (V.W < 820 ? 92 : 66) : null;
      bands = [{ L, a: e1, b: e2 }];
      if (L) bands.unshift({ L: L - 1, a: null, b: e1, off: true });
      if (L < NL - 1) bands.push({ L: L + 1, a: e2, b: null, off: true });
      EDGES = []; FE = [[e1, L], [e2, L + 1]].filter(e => e[0] !== null);
    }
    else {
      EDGES = cy.slice(1).map((y, i) => (cy[i] + y) / 2);
      bands = LEVELS.map((_, L) => ({ L, a: L ? EDGES[L - 1] : null, b: L < NL - 1 ? EDGES[L] : null }));
    }
    const jag = (y, k) => JAG[k].map((v, i) => [i * W / 12, y + v * amp * 2]);
    bands.forEach(({ L, a, b, off }) => {
      const top = a === null ? [[0, -4], [W, -4]] : jag(a, L), bot = b === null ? [[W, H + 4], [0, H + 4]] : jag(b, L + 1).reverse();
      const pts = [...top, ...bot];
      const y0 = a === null ? 0 : a - amp, y1 = b === null ? H : b + amp;
      ctx.save(); path(pts); ctx.clip();
      ctx.fillStyle = L ? EARTH[L] : M.neutral[0]; ctx.fillRect(0, y0 - 2, W, y1 - y0 + 4);
      if (SOILP) { ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .55; SOILP.setTransform(new DOMMatrix([1, 0, 0, 1, (L * 137) % 410, 0])); ctx.fillStyle = SOILP; ctx.fillRect(0, y0 - 2, W, y1 - y0 + 4); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
      const tint = (TINTS = TINTS || LEVELS.map((_, k) => levelTint(k)))[L];
      if (tint) {
        const side = L % 2, g = ctx.createLinearGradient(side ? W : 0, y0, side ? W * .2 : W * .8, y1);
        g.addColorStop(0, tint + 'bf'); g.addColorStop(.7, tint + '00');
        ctx.fillStyle = g; ctx.fillRect(0, y0 - 2, W, y1 - y0 + 4);
      }
      // przyciemnienie, żeby kafle i godła były czytelne na ziemi
      const v = ctx.createRadialGradient(W / 2, (y0 + y1) / 2, 0, W / 2, (y0 + y1) / 2, Math.max(W, y1 - y0) * .75);
      const fo = S.focus !== null && !off;
      v.addColorStop(0, fo ? 'rgba(8,7,6,.05)' : 'rgba(8,7,6,.18)'); v.addColorStop(1, fo ? 'rgba(8,7,6,.38)' : 'rgba(8,7,6,.5)');
      ctx.fillStyle = v; ctx.fillRect(0, y0 - 2, W, y1 - y0 + 4);
      if (off) { ctx.fillStyle = 'rgba(5,5,6,.62)'; ctx.fillRect(0, y0 - 2, W, y1 - y0 + 4); }
      ctx.restore();
    });
    // jasne, poszarpane granice między pasami
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(244,239,230,.85)';
    ctx.shadowColor = 'rgba(255,255,255,.35)'; ctx.shadowBlur = 6;
    EDGES.forEach((y, i) => { const p = jag(y, i + 1); ctx.beginPath(); p.forEach(([x, yy], j) => j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy)); ctx.stroke(); });
    if (FE.length) { ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.shadowColor = 'rgba(255,255,255,.8)'; ctx.shadowBlur = 10; }
    FE.forEach(([y, k]) => { const p = jag(y, k); ctx.beginPath(); p.forEach(([x, yy], j) => j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy)); ctx.stroke(); });
    ctx.restore();
  }
  // podpis poziomu jak na tablicy aren: tabliczka z nazwą, trzy godła z miejscami albo kłódka
  function arenaPlace(L) {
    if (S.focus !== null || V.W < 600 || V.H < 420) return null;
    const top = L ? EDGES[L - 1] : 0, bot = L < NL - 1 ? EDGES[L] : V.H;
    const n = podiumOf(L).length, w = Math.max(n ? n * 62 : 160, 150) + 8, h = 78;
    if (bot - top < h + 6) return null;
    // najpierw u góry pasa, potem u dołu; tam, gdzie obok stosu jest więcej miejsca
    for (const y0 of [top + 10, bot - h - 4]) {
      const y1 = y0 + h;
      let lf = V.W, rf = 0;
      BOX.forEach(b => { if (b.y1 > y0 && b.y0 < y1) { lf = Math.min(lf, b.x0); rf = Math.max(rf, b.x1); } });
      const left = lf - 14, right = V.W - rf - 14;
      if (Math.max(left, right) >= w) return left >= right ? { x: 12, y: y0, w } : { x: V.W - 12 - w, y: y0, w };
    }
    return null;
  }
  function arenaLabel(L, pl) {
    const { x, y } = pl;
    pillC(x, y, `${lvName(L)} · ${LEVELS[L].name.toUpperCase()}`, 14, 'left');
    ctx.save();
    ctx.textBaseline = 'alphabetic';
    const tw = (ctx.font = '700 14px "Barlow Condensed"', ctx.measureText(`${lvName(L)} · ${LEVELS[L].name.toUpperCase()}`).width);
    ctx.font = '600 10px "IBM Plex Mono"'; ctx.fillStyle = 'rgba(241,236,227,.8)'; ctx.textAlign = 'left';
    ctx.fillText(`${LEVELS[L].depth} m`, x + tw + 42, y + 14);
    const top = podiumOf(L), cy = y + 42;
    if (top.length) top.forEach((r, i) => {
      const cx = x + 31 + i * 62, e = 28, im = EMBIMG[r.c];
      if (im.complete && im.naturalWidth) ctx.drawImage(im, cx - e / 2, cy - e / 2 - 2, e, e * 122 / 112);
      ctx.beginPath(); ctx.arc(cx + 11, cy + 11, 7, 0, 7); ctx.fillStyle = RANKC[i]; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#0b0b0d'; ctx.stroke();
      ctx.fillStyle = '#111'; ctx.font = '700 11px "Barlow Condensed"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(i + 1, cx + 11, cy + 11.5);
      ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
      const tag = CLANS[r.c].tag, pts = ` ${r.pts} PKT`;
      ctx.font = '700 12px "Barlow Condensed"'; const a = ctx.measureText(tag).width;
      ctx.font = '600 9px "IBM Plex Mono"'; const b = ctx.measureText(pts).width;
      const sx = cx - (a + b) / 2;
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.textAlign = 'left';
      ctx.font = '700 12px "Barlow Condensed"'; ctx.strokeText(tag, sx, cy + 29); ctx.fillStyle = '#fff'; ctx.fillText(tag, sx, cy + 29);
      ctx.font = '600 9px "IBM Plex Mono"'; ctx.strokeText(pts, sx + a, cy + 29); ctx.fillStyle = '#e6c07a'; ctx.fillText(pts, sx + a, cy + 29);
    });
    else {
      const lx = x + 2, ly = cy - 14;
      ctx.beginPath(); ctx.roundRect(lx, ly, 158, 30, 15); ctx.fillStyle = 'rgba(10,10,12,.8)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(lx + 15, ly + 15, 10.5, 0, 7); ctx.fillStyle = '#2a2a2e'; ctx.fill(); ctx.strokeStyle = '#9aa0a8'; ctx.stroke();
      ctx.beginPath(); ctx.arc(lx + 15, ly + 12.5, 3.4, Math.PI, 0); ctx.strokeStyle = '#e9e4dc'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#e9e4dc'; ctx.fillRect(lx + 10, ly + 13, 10, 7);
      ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '700 12px "Barlow Condensed"'; ctx.fillText('TEREN NICZYJ', lx + 32, ly + 13);
      ctx.fillStyle = '#b9b3aa'; ctx.font = '500 8.5px "IBM Plex Mono"'; ctx.fillText('nikt tu jeszcze nie dotarł', lx + 32, ly + 24);
    }
    ctx.restore();
  }
  function drawStatic() {
    if (!V.W) return false;
    obsReady();
    const camMoving = fit();
    const now = performance.now();
    ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    ctx.clearRect(0, 0, V.W, V.H);
    hits = [];
    fortresses();
    levelBoxes();
    backdrop();
    const ARENA = [];
    const fs = Math.max(10, Math.min(16, P.sc * 0.34));
    const sy = Math.sin(V.yaw), cy = Math.cos(V.yaw);
    for (let L = NL - 1; L >= 0; L--) {
      const dim = S.focus !== null && S.focus !== L;
      ctx.globalAlpha = dim ? 0.14 : 1;
      // etykieta poziomu (w przybliżeniu tytuł w rogu, jak na mapie 2D)
      if (!dim && S.focus !== null) {
        pillC(14, 14, `${lvName(L)} · ${LEVELS[L].name.toUpperCase()}`, V.W < 600 ? 17 : 20, 'left');
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.font = `500 11px "IBM Plex Mono"`; ctx.fillStyle = '#c9c1b4'; ctx.fillText(`${LEVELS[L].depth} m · ${LEVELS[L].shape}`, 18, 60);
      } else if (!dim && (() => { const pl = arenaPlace(L); if (pl) ARENA.push([L, pl]); return pl; })()) {
        // podpis jak na tablicy aren rysujemy na końcu, nad całym stosem
      } else if (!dim) {
      const ly = pr(0, levelY(L) - TH / 2, 0)[1];
      const lx = Math.max(P.lw - 14, P.ox + (-RR - levelY(L) * P.k) * P.sc - 6);
      pillC(lx, ly - (V.W < 600 ? 17 : 21), lvName(L), V.W < 600 ? 14 : 18, 'right');
      ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      ctx.font = `600 ${V.W < 600 ? 9 : 11}px "IBM Plex Mono"`; ctx.fillStyle = '#efe9df'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.6)';
      ctx.strokeText(LEVELS[L].depth + ' m', lx, ly + 16); ctx.fillText(LEVELS[L].depth + ' m', lx, ly + 16);
      const top = podiumOf(L), e = V.W < 600 ? 14 : 19;
      if (V.H > 420) {
        if (!top.length) { ctx.font = `700 ${V.W < 600 ? 10 : 12}px "Barlow Condensed"`; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.strokeText('NICZYJ', lx, ly + 31); ctx.fillStyle = '#e9e4dc'; ctx.fillText('NICZYJ', lx, ly + 31); }
        top.forEach((r, i) => {
          const x = lx - (top.length - i) * (e + 3) + 3, y = ly + 22, im = EMBIMG[r.c];
          if (im.complete && im.naturalWidth) ctx.drawImage(im, x, y, e, e * 122 / 112);
          ctx.beginPath(); ctx.arc(x + e - 2, y + e * 1.02, e * .26, 0, 7); ctx.fillStyle = RANKC[i]; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#0b0b0d'; ctx.stroke();
          ctx.fillStyle = '#111'; ctx.font = `700 ${Math.round(e * .38)}px "Barlow Condensed"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(i + 1, x + e - 2, y + e * 1.02 + .5);
          ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
        });
      }
      }

      [...all.filter(t => t.L === L).map(t => { const [x, z] = ctr(t); return { t, zr: x * sy + z * cy }; }),
       ...OBS[L].map(c => { const x = SQ3 * (c.q + c.r / 2), z = 1.5 * c.r; return { c, zr: x * sy + z * cy }; })]
        .sort((a, b) => a.zr - b.zr)
        .forEach(it => {
          if (it.c) return obPrism(it.c, dim);
          prism(it.t, dim, now, fs);
          const u = up(it.t); // szyb z tej komnaty w górę
          if (u) column(u, it.t, now, S.focus === null ? ctx.globalAlpha : S.focus === L ? 1 : S.focus === L - 1 ? .7 : .14, S.focus === L);
        });
      MARKS.forEach(f => f()); LABELS.forEach(f => f()); MARKS = []; LABELS = [];
      if (!dim && S.focus === L) obLabels(L);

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
    ARENA.forEach(([L, pl]) => arenaLabel(L, pl));
    return camMoving;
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

  let animOn = false, lastFx = 0, camWas = false, dirty = true;
  function anim() {
    let moving = false;
    const tnow = performance.now();
    V.yaw = V.yawT; V.pitch = V.pitchT; V.g = gapTargets();
    if (moving || camWas || dirty || V.fast) {
      // w ruchu bez tekstur, rozmyć i cieni; gdy wszystko stanie, jedna klatka w pełnej jakości
      V.fast = moving || camWas;
      camWas = drawStatic();
      dirty = false;
      drawFx(); lastFx = tnow;
    } else if (tnow - lastFx >= 32) { drawFx(); lastFx = tnow; }
    if (moving || camWas || dirty || V.fast || S.flash.size || S.fx || loopBattles()) requestAnimationFrame(anim); else { animOn = false; drawFx(); }
  }
  function kick() { dirty = true; renderPodium(); if (!animOn) { animOn = true; requestAnimationFrame(anim); } }

  // walki na stosie żyją cały czas, dopóki stos jest na ekranie
  let stackVisible = true;
  new IntersectionObserver(es => { stackVisible = es[0].isIntersecting; if (stackVisible && !animOn) { animOn = true; requestAnimationFrame(anim); } }).observe(cv);
  const loopBattles = () => !RM && S.view === '3d' && stackVisible && !document.hidden && S.battles.length > 0;
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !animOn) { animOn = true; requestAnimationFrame(anim); } });

  // bez przeciągania: klik wybiera teren, najechanie pokazuje podpowiedź, palcem przewija się stronę
  cv.addEventListener('click', e => {
    const r = cv.getBoundingClientRect(), h = hit(e.clientX - r.left, e.clientY - r.top);
    if (h) select(h.t);
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    const h = hit(mx, my);
    cv.classList.toggle('hand', !!h);
    if (h) {
      const t = h.t, ex = explored(t);
      tip.innerHTML = `<span class="mono">${code(t)}</span>${ex ? t.name : 'nieodkryty'} · ${!ex ? '?' : t.owner !== null ? CLANS[t.owner].name : t.bot !== null ? BOTS[t.bot].name + ' (boty)' : 'wolny'}${ex ? ` · <b>${t.pts} pkt</b>${t.ore !== null ? ' · ' + ORES[t.ore].name.toLowerCase() : ''}` : ''}${passOf(t) ? ' · ▼ ' + passOf(t).name.toLowerCase() : ''}${up(t) ? ' · ▲ ' + passOf(up(t)).name.toLowerCase() : ''}`;
      tip.style.left = mx + 'px'; tip.style.top = my + 'px'; tip.hidden = false;
    } else tip.hidden = true;
  });
  cv.addEventListener('pointerleave', () => { tip.hidden = true; });

  $('#tools3d').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.vi !== undefined) {
      V.vi = +b.dataset.vi; V.yawT = VIEWS3[V.vi].yaw; V.pitchT = VIEWS3[V.vi].pitch;
      $('#tools3d').querySelectorAll('[data-vi]').forEach(x => x.classList.toggle('on', x === b));
    }
    if (b.dataset.v === 'fold') {
      if (S.focus !== null) { S.focus = null; V.folded = false; renderAll(); }
      else V.folded = !V.folded;
      syncTools();
    }
    kick();
  });

  function resize() {
    const r = wrap.getBoundingClientRect();
    V.W = r.width; V.H = r.height; V.dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = fcv.width = Math.round(V.W * V.dpr); cv.height = fcv.height = Math.round(V.H * V.dpr);
    draw();
  }
  new ResizeObserver(resize).observe(wrap);

  // ---------- mapa 2D: jeden poziom z góry; tam, gdzie nie ma terenu, jest przeszkoda ----------
  const OBST = M.obst, SPECIAL = M.special;
  const R2 = R + 1; // pierścień przeszkód dookoła mapy
  function obstAt(L, q, r) {
    if (T(L, q, r)) return null;
    for (const [type, list] of Object.entries(SPECIAL[L])) if (list.includes(q + ',' + r)) return type;
    return M.base[L === 0 ? 0 : 1];
  }
  const kindOf = ty => OBST[ty].kind;
  const SOLID = ['rock', 'rubble', 'crystal', 'glow', 'concrete', 'door', 'mines', 'forest'];
  const map2d = $('#map2d');
  const level2d = () => S.focus ?? S.sel.L;

  // ranking poziomu: 3 najlepsze klany po punktach z terenów na tym poziomie
  function podiumOf(L) {
    const sum = new Map();
    all.forEach(t => { if (t.L === L && t.owner !== null) sum.set(t.owner, (sum.get(t.owner) || 0) + t.pts); });
    return [...sum].map(([c, pts]) => ({ c, pts, n: all.filter(t => t.L === L && t.owner === c).length })).sort((a, b) => b.pts - a.pts || b.n - a.n).slice(0, 3);
  }
  const RANKC = ['#e2b84f', '#c3c7cd', '#c08457'];
  let podKey = '';
  function renderPodium() {
    const el = $('#podium'), L = S.view === '2d' ? level2d() : S.focus;
    if (L === null || L === undefined) { el.hidden = true; podKey = ''; return; }
    const top = podiumOf(L), key = S.view + L + JSON.stringify(top);
    el.hidden = false;
    if (key === podKey) return; podKey = key;
    el.innerHTML = top.length
      ? `<div class="pd-h"><span>»</span>Ranking poziomu ${lvName(L)}</div><ol>${top.map((r, i) => `<li><span class="pd-e">${embSVG(r.c)}<b style="background:${RANKC[i]}">${i + 1}</b></span><span class="pd-t">${CLANS[r.c].tag}</span><span class="pd-p">${r.pts} pkt · ${r.n} ter.</span></li>`).join('')}</ol>`
      : `<div class="pd-lock"><svg viewBox="0 0 20 22" aria-hidden="true"><path d="M5 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="#e9e4dc" stroke-width="2.4"/><rect x="2" y="10" width="16" height="11" fill="#e9e4dc"/><rect x="9" y="13.5" width="2" height="4" fill="#15161a"/></svg><div><b>Teren niczyj</b><small>żaden klan tu jeszcze nie dotarł</small></div></div>`;
  }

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

    // bryły: skała, gruz, beton, kryształy, magma, las, miny (z reliefem)
    g += `<g filter="url(#rockF)">` + cells.filter(c => c.ob && SOLID.includes(kindOf(c.ob)))
      .map(c => `<polygon data-ob="${c.ob}" points="${hp(c, 1.035)}" fill="${OBST[c.ob].base}"/>`).join('') + `</g>`;
    // pęknięcia, kamyki, płyty betonu, pasy na grodziach
    cells.filter(c => c.ob).forEach(c => {
      const k = kindOf(c.ob);
      if (k === 'rubble') for (let i = 0; i < 7; i++) g += `<ellipse cx="${f1(c.x + (rr() - .5) * s * 1.3)}" cy="${f1(c.y + (rr() - .5) * s * 1.2)}" rx="${f1(2 + rr() * 4)}" ry="${f1(1.5 + rr() * 3)}" fill="${['#9a8c7b', '#5b5148', '#b3a491'][i % 3]}" opacity=".7"/>`;
      if (k === 'concrete' || k === 'door') g += `<path d="M${f1(c.x - s * .87)} ${f1(c.y)}H${f1(c.x + s * .87)}M${f1(c.x)} ${f1(c.y - s)}V${f1(c.y + s)}" stroke="rgba(0,0,0,.28)" stroke-width="1.2"/>`;
      if (k === 'door') g += `<polygon points="${hp(c, .62)}" fill="url(#hazard)" stroke="#111" stroke-width="2"/>`;
      if (k === 'mines') for (let i = 0; i < 4; i++) { const x = c.x + (rr() - .5) * s * 1.1, y = c.y + (rr() - .5) * s * 1.1; g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="4.2" fill="#2a2a24" stroke="#8b8a7c" stroke-width="1.2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="1.3" fill="#c9c3a6"/>`; }
      if (k !== 'rock' && k !== 'rubble' || rr() > 0.5) return;
      let x = c.x + (rr() - .5) * s, y = c.y + (rr() - .5) * s, a = rr() * Math.PI * 2, d = `M${f1(x)} ${f1(y)}`;
      for (let i = 0; i < 5; i++) { a += (rr() - .5) * 1.3; x += Math.cos(a) * s * .26; y += Math.sin(a) * s * .26; d += ` L${f1(x)} ${f1(y)}`; }
      g += `<path d="${d}" fill="none" stroke="rgba(8,6,5,.75)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" transform="translate(.9 1)" fill="none" stroke="rgba(255,240,220,.13)" stroke-width="1"/>`;
    });
    // znak ostrzegawczy przy polu minowym
    (Object.keys(byType).filter(ty => kindOf(ty) === 'mines')).forEach(ty => {
      const [x, y] = cen(byType[ty]);
      g += `<g transform="translate(${f1(x)} ${f1(y - s * .55)})"><polygon points="0,-13 12,9 -12,9" fill="#f2c230" stroke="#111" stroke-width="2" stroke-linejoin="round"/><text x="0" y="6" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="13" fill="#111">!</text></g>`;
    });
    // woda
    Object.keys(byType).filter(ty => kindOf(ty) === 'water').forEach(ty => {
      const list = byType[ty], O = OBST[ty], [cx, cy] = cen(list);
      defs += `<radialGradient id="${ty}G" gradientUnits="userSpaceOnUse" cx="${f1(cx)}" cy="${f1(cy)}" r="${s * 2.6}"><stop offset="0" stop-color="${O.c1}"/><stop offset=".65" stop-color="${O.c2}"/><stop offset="1" stop-color="#071215"/></radialGradient>
        <clipPath id="${ty}C">${list.map(c => `<polygon points="${hp(c)}"/>`).join('')}</clipPath>`;
      g += `<g data-ob="${ty}">${list.map(c => `<polygon points="${hp(c)}" fill="url(#${ty}G)"/>`).join('')}
        <g clip-path="url(#${ty}C)" fill="none">${[0.45, 0.9, 1.45, 2.05, 2.7, 3.4, 4.2].map((k, i) => `<ellipse cx="${f1(cx + 8)}" cy="${f1(cy - 6)}" rx="${f1(s * k)}" ry="${f1(s * k * .6)}" stroke="rgba(175,230,240,${Math.max(0.04, 0.2 - i * 0.025).toFixed(3)})" stroke-width="1.2"/>`).join('')}
        <ellipse cx="${f1(cx - s * .5)}" cy="${f1(cy - s * .45)}" rx="${s * .7}" ry="${s * .12}" fill="rgba(220,245,250,.12)"/></g></g>`;
    });
    // urwiska, zapadliska, leje: czarna dziura i gruz na brzegach
    Object.keys(byType).filter(ty => kindOf(ty) === 'pit').forEach(ty => {
      const list = byType[ty], [cx, cy] = cen(list), Rz = s * Math.max(0.9, Math.sqrt(list.length) * 0.85);
      defs += `<radialGradient id="${ty}G" gradientUnits="userSpaceOnUse" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(Rz)}"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#050403"/><stop offset=".8" stop-color="#1d1713"/><stop offset="1" stop-color="#3a3029"/></radialGradient>
        <clipPath id="${ty}C">${list.map(c => `<polygon points="${hp(c)}"/>`).join('')}</clipPath>`;
      let rub = '';
      for (let i = 0; i < 18 * list.length; i++) {
        const a = rr() * Math.PI * 2, d = Rz * (0.62 + rr() * 0.5), z = 2.5 + rr() * 6.5;
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.96;
        let p = ''; for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2 + rr() * .6; const m = z * (0.6 + rr() * 0.5); p += f1(x + Math.cos(b) * m) + ',' + f1(y + Math.sin(b) * m) + ' '; }
        rub += `<polygon points="${p}" fill="${['#776b5f', '#4f463e', '#958878', '#3a332d'][i % 4]}" stroke="rgba(0,0,0,.55)" stroke-width=".8"/>`;
      }
      g += `<g data-ob="${ty}">${list.map(c => `<polygon points="${hp(c)}" fill="url(#${ty}G)"/>`).join('')}<g clip-path="url(#${ty}C)">${rub}</g></g>`;
    });
    // kryształy i nacieki
    cells.filter(c => c.ob && kindOf(c.ob) === 'crystal').forEach(c => {
      let sh = '';
      const grad = OBST[c.ob].grad || 'crystG';
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (rr() - .5) * 1.9, len = s * (0.32 + rr() * 0.42), w = s * (0.07 + rr() * 0.06);
        const bx = c.x + (rr() - .5) * s * .95, by = c.y + (rr() - .15) * s * .55;
        const ux = Math.cos(a), uy = Math.sin(a), px = -uy * w, py = ux * w;
        const pts = [[bx + px, by + py], [bx + ux * len * .78 + px * .8, by + uy * len * .78 + py * .8], [bx + ux * len, by + uy * len], [bx + ux * len * .78 - px * .8, by + uy * len * .78 - py * .8], [bx - px, by - py]];
        sh += `<polygon points="${pts.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="url(#${grad})" stroke="rgba(255,255,255,.75)" stroke-width=".7"/><path d="M${f1(bx)} ${f1(by)}L${f1(bx + ux * len)} ${f1(by + uy * len)}" stroke="rgba(255,255,255,.55)" stroke-width=".6"/>`;
      }
      g += `<g data-ob="${c.ob}"${grad === 'crystG' ? ' filter="url(#glowF)"' : ''}>${sh}</g>`;
    });
    // las: korony drzew z cieniem
    cells.filter(c => c.ob && kindOf(c.ob) === 'forest').forEach(c => {
      let tr = '';
      for (let i = 0; i < 5; i++) {
        const x = c.x + (rr() - .5) * s * 1.2, y = c.y + (rr() - .5) * s * 1.1, z = s * (0.22 + rr() * 0.14);
        tr += `<circle cx="${f1(x + 3)}" cy="${f1(y + 4)}" r="${f1(z)}" fill="rgba(0,0,0,.35)"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(z)}" fill="url(#treeG)" stroke="rgba(0,0,0,.4)" stroke-width=".8"/>`;
      }
      g += `<g data-ob="${c.ob}">${tr}</g>`;
    });
    // świecące pęknięcia (magma, reaktor, skażenie)
    Object.keys(byType).filter(ty => kindOf(ty) === 'glow').forEach(ty => {
      const O = OBST[ty], list = byType[ty];
      defs += `<radialGradient id="${ty}H"><stop offset="0" stop-color="${O.glow}" stop-opacity="${O.faint ? .28 : .5}"/><stop offset="1" stop-color="${O.glow}" stop-opacity="0"/></radialGradient>`;
      let lines = '';
      const jag = (x1, y1, x2, y2) => { let d = `M${f1(x1)} ${f1(y1)}`; for (let k = 1; k < 5; k++) { const t = k / 5; d += ` L${f1(x1 + (x2 - x1) * t + (rr() - .5) * 12)} ${f1(y1 + (y2 - y1) * t + (rr() - .5) * 12)}`; } return d + ` L${f1(x2)} ${f1(y2)}`; };
      list.forEach(c => {
        g += `<circle data-ob="${ty}" cx="${f1(c.x)}" cy="${f1(c.y)}" r="${s * 1.05}" fill="url(#${ty}H)"/>`;
        DIRS.forEach(([dq, dr], i) => { const n = at(c.q + dq, c.r + dr); if (n && n.ob === ty && i < 3) lines += jag(c.x, c.y, n.x, n.y) + ' '; });
        for (let k = 0; k < (O.faint ? 1 : 2); k++) { const a = rr() * Math.PI * 2; lines += jag(c.x, c.y, c.x + Math.cos(a) * s * .8, c.y + Math.sin(a) * s * .8) + ' '; }
      });
      g += `<g data-ob="${ty}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${O.faint ? .6 : 1}"><path d="${lines}" stroke="${O.glow}" stroke-width="3.4" filter="url(#glowF)"/><path d="${lines}" stroke="${O.hot}" stroke-width="1.1"/></g>`;
      if (list.length === 1 && !O.faint) { const c = list[0]; g += `<circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="${s * .42}" fill="${O.glow}" opacity=".55" filter="url(#glowF)"/><circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="${s * .2}" fill="${O.hot}"/>`; }
    });
    // podpisy przeszkód
    const labels = [];
    const baseTy = M.base[L === 0 ? 0 : 1];
    Object.entries(byType).forEach(([ty, list]) => {
      if (ty === baseTy) return;
      const [x, y] = cen(list);
      const near = list.reduce((b, c) => Math.hypot(c.x - x, c.y - y) < Math.hypot(b.x - x, b.y - y) ? c : b);
      const flat = ['water', 'pit'].includes(kindOf(ty));
      labels.push([flat ? x : near.x, (flat ? y : near.y) + (kindOf(ty) === 'crystal' ? s * .62 : kindOf(ty) === 'mines' ? s * .45 : 4), OBST[ty].name]);
    });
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
      // przejścia: ikona szybu / schodów / drabiny z kierunkiem
      // przejścia: otwór szybu z drabiną w górnym rogu płyty, strzałka mówi w którą stronę
      const yb = c.y - s * .52;
      const badge = (P0, x, down) => {
        const w = 17, x0 = x - w / 2, y0 = yb - w / 2, round = P0.key === 'nora' || P0.key === 'studnia';
        let b = `<g class="sh2" data-pass="${P0.key}">`;
        b += round ? `<circle cx="${f1(x)}" cy="${f1(yb)}" r="${w / 2 + 2.5}" fill="${P0.col}" stroke="#0b0b0d" stroke-width="1.5"/><circle cx="${f1(x)}" cy="${f1(yb)}" r="${w / 2 - 1}" fill="url(#shaftG)"/>`
          : `<rect x="${f1(x0 - 2.5)}" y="${f1(y0 - 2.5)}" width="${w + 5}" height="${w + 5}" fill="${P0.col}" stroke="#0b0b0d" stroke-width="1.5"/><rect x="${f1(x0 + 1)}" y="${f1(y0 + 1)}" width="${w - 2}" height="${w - 2}" fill="url(#shaftG)"/>`
          + [0.28, 0.5, 0.72].map(k => `<path d="M${f1(x0 + 3.5)} ${f1(y0 + w * k)}h${w - 7}" stroke="rgba(255,240,220,${(0.6 - k * .45).toFixed(2)})" stroke-width="1.2"/>`).join('');
        const a = down ? `M${f1(x - 5.5)} ${f1(yb - 3)}h11l-5.5 7z` : `M${f1(x - 5.5)} ${f1(yb + 4)}h11l-5.5 -7z`;
        b += `<path d="${a}" fill="#fff" stroke="#0b0b0d" stroke-width="1" stroke-linejoin="round"/></g>`;
        return b;
      };
      if (!sel && t.owner !== me && sources(t, me).length) h += `<polygon points="${hexPts(c.x, c.y, s * .9)}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="4"/><polygon points="${hexPts(c.x, c.y, s * .9)}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 4"/>`;
      if (o) { // granica terytorium
        const v = i => { const a = (60 * i - 30) * Math.PI / 180; return [c.x + s * .84 * Math.cos(a), c.y + s * .84 * Math.sin(a)]; };
        let d = '';
        for (let i = 0; i < 6; i++) { const [dq, dr] = EDGE_DIR[i], n = T(L, t.q + dq, t.r + dr); if (n && n.owner === t.owner) continue; const [x1, y1] = v(i), [x2, y2] = v((i + 1) % 6); d += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`; }
        if (d) h += `<path d="${d}" stroke="rgba(0,0,0,.35)" stroke-width="5" stroke-linecap="round"/><path d="${d}" stroke="${shade(o.color, 1.5)}" stroke-width="2.4" stroke-linecap="round"/>`;
      }
      if (sel) h += `<polygon points="${hexPts(c.x, c.y, s * .97)}" fill="none" stroke="#fff" stroke-width="3.5"/>`;
      if (passOf(t)) h += badge(passOf(t), c.x - s * .46, true);
      if (up(t)) h += badge(passOf(up(t)), c.x + s * .46, false);
      if (battleOn(t)) h += `<circle cx="${f1(c.x + s * .45)}" cy="${f1(c.y - s * .6)}" r="9" fill="#fff" stroke="#0b0b0d" stroke-width="1.5"/><text x="${f1(c.x + s * .45)}" y="${f1(c.y - s * .6 + 4)}" text-anchor="middle" font-size="11" font-family="system-ui">⚔</text>`;
      g += h + '</g>';
    });
    g += labels.map(([x, y, t]) => `<text class="ob-l" x="${f1(x)}" y="${f1(y)}">${t.toUpperCase()}</text>`).join('');
    // walki: strzałka ataku, pulsujący cel, ostrzał w trwającej walce
    const P2 = t => [SQ3 * s * (t.q + t.r / 2), 1.5 * s * t.r];
    const STAR = 'M0 -7L1.6 -1.6L7 0L1.6 1.6L0 7L-1.6 1.6L-7 0L-1.6 -1.6Z';
    const bPath = b => {
      const [x1, y1] = P2(b.from), [x2, y2] = P2(b.t);
      if (b.dir === 'bok') { const nx = -(y2 - y1) * .22, ny = (x2 - x1) * .22; return { d: `M${f1(x1)} ${f1(y1)}Q${f1((x1 + x2) / 2 + nx)} ${f1((y1 + y2) / 2 + ny)} ${f1(x2)} ${f1(y2)}` }; }
      // w pionie: od ikony przejścia na celu do środka celu albo ze źródła do jego ikony
      const yb = s * .52, onT = b.t.L === L;
      if (onT) { const bx = x2 + (b.dir === 'gora' ? s * .46 : -s * .46); return { d: `M${f1(bx)} ${f1(y2 - yb - s * .6)}L${f1(bx)} ${f1(y2 - yb - 10)}L${f1(x2)} ${f1(y2)}`, lab: [bx, y2 - yb - s * .68, 'z ' + lvName(b.from.L)] }; }
      const bx = x1 + (b.dir === 'gora' ? -s * .46 : s * .46);
      return { d: `M${f1(x1)} ${f1(y1)}L${f1(bx)} ${f1(y1 - yb + 10)}L${f1(bx)} ${f1(y1 - yb - s * .6)}`, lab: [bx, y1 - yb - s * .68, 'na ' + lvName(b.t.L)] };
    };
    let bt2 = '';
    S.battles.forEach((b, idx) => {
      if ((b.t.L !== L && b.from.L !== L) || (S.fx && S.fx.b === b)) return;
      const col = CLANS[b.att].color, { d, lab } = bPath(b);
      defs += `<marker id="a2m${idx}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="${col}" stroke="#0b0b0d" stroke-width="1"/></marker>`;
      bt2 += `<path d="${d}" fill="none" stroke="rgba(0,0,0,.6)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path class="atk" d="${d}" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#a2m${idx})"/>`;
      if (lab) bt2 += `<text class="atk-l" x="${f1(lab[0])}" y="${f1(lab[1])}">${lab[2]}</text>`;
      if (b.t.L === L) {
        const [x, y] = P2(b.t);
        bt2 += `<polygon class="pulse" style="animation-delay:-${(idx * .37).toFixed(2)}s" points="${hexPts(x, y, s * .92)}" fill="none" stroke="${col}" stroke-width="3"/>`;
        if (b.live) {
          bt2 += `<path class="tracer" d="${d}" fill="none" stroke="#fff3c4" stroke-width="2.4" stroke-linecap="round"/>`;
          for (let k = 0; k < 6; k++) { const a = k * 1.9 + idx, r0 = s * (.25 + (k % 3) * .17); bt2 += `<path class="spark" transform="translate(${f1(x + Math.cos(a) * r0)} ${f1(y + Math.sin(a) * r0 * .8)})" d="${STAR}" fill="#ffe08a" style="animation-delay:${(k * .13).toFixed(2)}s;animation-duration:${(.55 + k * .07).toFixed(2)}s"/>`; }
        }
      }
    });
    // symulacja: szarża i uderzenie (opóźnienia ujemne, żeby animacja szła dalej po przerysowaniu)
    if (S.fx && (S.fx.b.t.L === L || S.fx.b.from.L === L)) {
      const { b, win, t0 } = S.fx, e = Math.round(performance.now() - t0), col = CLANS[b.att].color, { d } = bPath(b);
      const defCol = b.def !== null ? CLANS[b.def].color : b.bot !== null ? BOTS[b.bot].color : '#e9e4dc';
      bt2 += `<path class="fx-charge${win ? '' : ' hold'}" pathLength="1" d="${d}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" filter="url(#glowF)" style="animation-delay:-${e}ms"/>`;
      if (b.t.L === L) {
        const [x, y] = P2(b.t);
        bt2 += `<polygon class="fx-flash" points="${hexPts(x, y, s * .92)}" fill="#fff" style="animation-delay:${600 - e}ms"/>`;
        bt2 += `<polygon class="fx-burst" points="${hexPts(x, y, s * .92)}" fill="none" stroke="${win ? col : defCol}" stroke-width="5" style="animation-delay:${600 - e}ms"/>`;
        if (!win) bt2 += `<polygon class="fx-shield" points="${hexPts(x, y, s * .97)}" fill="none" stroke="${defCol}" stroke-width="7" style="animation-delay:${600 - e}ms"/>`;
        for (let i = 0; i < 14; i++) { const a = hsh(i, 3) * Math.PI * 2, r0 = s * (.8 + hsh(i, 5) * 1.1); bt2 += `<rect class="fx-deb" x="${f1(x - 3)}" y="${f1(y - 3)}" width="6" height="6" fill="${[col, '#fff3c4', '#8c7f70', defCol][i % 4]}" style="--dx:${f1(Math.cos(a) * r0)}px;--dy:${f1(Math.sin(a) * r0)}px;animation-delay:${600 - e}ms"/>`; }
      }
    }
    g += bt2;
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
    { const lab = `${lvName(L)} · ${lv.name.toUpperCase()}`, lw = lab.length * 11 + 44, x = -xw + 8, y = -yh + 6;
      g += `<g class="m-pill" transform="translate(${f1(x)} ${f1(y)}) scale(1.8)"><rect x="6" y="0" width="${f1(lw / 1.8)}" height="16" rx="8" fill="rgba(10,10,12,.8)"/><circle cx="8" cy="8" r="8.5" fill="#e2a13a" stroke="#0b0b0d"/>${CHEV}<text class="m-title" x="21" y="11.6">${lab}</text></g><text class="m-sub" x="${f1(x + 4)}" y="${f1(y + 46)}">${lv.depth} m · ${lv.shape}</text>`; }

    map2d.setAttribute('viewBox', `${f1(-xw)} ${f1(-yh)} ${f1(2 * xw)} ${f1(2 * yh)}`);
    map2d.innerHTML = `<defs>${defs}</defs>${g}`;
    renderPodium();
    $('#tools2d').innerHTML = LEVELS.map((_, i) => `<button class="${i === L ? 'on' : ''}" data-l="${i}" title="${LEVELS[i].name}">${lvName(i)}</button>`).join('');
  }
  map2d.addEventListener('click', e => { const el = e.target.closest('[data-k]'); if (el) select(tiles.get(el.dataset.k)); });
  map2d.addEventListener('mousemove', e => {
    const r = wrap.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    const k = e.target.closest('[data-k]'), ob = e.target.closest('[data-ob]');
    if (k) {
      const t = tiles.get(k.dataset.k), ex = explored(t);
      tip.innerHTML = `<span class="mono">${code(t)}</span>${ex ? t.name : 'nieodkryty'} · ${!ex ? '?' : t.owner !== null ? CLANS[t.owner].name : t.bot !== null ? BOTS[t.bot].name + ' (boty)' : 'wolny'}${passOf(t) ? ' · ▼ ' + passOf(t).name.toLowerCase() : ''}${up(t) ? ' · ▲ ' + passOf(up(t)).name.toLowerCase() : ''}`;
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
    '3d': 'Cała mapa: powierzchnia na górze, pod nią poziomy w głąb. Trzy stałe widoki: skos, z boku i z góry. Kliknij teren.',
    '2d': 'Jeden poziom z góry. Tam, gdzie nie ma terenu, jest przeszkoda: skała, woda, zapadlisko, kryształy albo magma. ▼ i ▲ pokazują, gdzie da się zejść niżej albo wyjść wyżej.',
  };
  function setView(v) {
    S.view = v;
    $('#views').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
    cv.hidden = fcv.hidden = v !== '3d'; map2d.toggleAttribute('hidden', v !== '2d'); // SVG nie ma właściwości hidden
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
    const H = sky + NL * rh + 6;
    const mid = LW + (W - LW) / 2;
    const me = S.me;
    let g = `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs>`;
    g += `<text x="${LW}" y="18" fill="#7b8089" font-size="11">powierzchnia · przekrój ${ROWS[S.row + R]}–${ROWS[S.row + R]}</text>`;
    for (let L = 0; L < NL; L++) {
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
    // przejścia między poziomami: szyb z drabiną od komnaty do komnaty
    for (let L = 0; L < NL - 1; L++) row(L).forEach(t => {
      const d = down(t); if (!d) return;
      const P0 = passOf(t), x = cx(t) - 46, y1 = cyTop(t) + ch, y2 = cyTop(d);
      g += `<rect x="${x - 7}" y="${y1}" width="14" height="${y2 - y1}" fill="${shade(P0.col, .55)}" stroke="#0b0b0d"/>`;
      if (P0.key !== 'nora' && P0.key !== 'studnia') for (let yy = y1 + 6; yy < y2 - 2; yy += 7) g += `<path d="M${x - 6} ${yy}h12" stroke="rgba(255,240,220,.55)" stroke-width="1.2"/>`;
      g += `<svg x="${x + 10}" y="${(y1 + y2) / 2 - 9}" width="18" height="18" viewBox="0 0 512 512"><path fill="${P0.col}" d="${ICON[P0.icon] || ''}"/></svg>`;
    });
    // przeszkody tam, gdzie w rzędzie nie ma terenu
    for (let L = 0; L < NL; L++) {
      const r = S.row;
      for (let q = Math.max(-R, -r - R); q <= Math.min(R, -r + R); q++) {
        const ob = obstAt(L, q, r); if (!ob) continue;
        const x = mid + (q + r / 2) * colW - colW / 2 + 2, y = sky + L * rh + 8, w = colW - 4, hh = rh - 16, O = OBST[ob];
        const k = O.kind;
        if (SOLID.includes(k)) g += `<g filter="url(#rockF)"><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${O.base}"/></g>`;
        else if (k === 'pit') g += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="#050404"/><path d="M${x + 10} ${y + hh - 6}l12 -8 10 6 14 -10 12 7 16 -6 14 9 20 -7" fill="none" stroke="#5b5148" stroke-width="3"/>`;
        else g += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${O.c2}"/><path d="M${x + 12} ${y + 22}h${w - 24}M${x + 24} ${y + 34}h${w - 48}" stroke="rgba(175,230,240,.22)"/>`;
        if (k === 'crystal') g += `<g${O.grad ? '' : ' filter="url(#glowF)"'}><polygon points="${x + w * .3},${y + hh - 8} ${x + w * .36},${y + 12} ${x + w * .42},${y + hh - 8}" fill="url(#${O.grad || 'crystG'})"/><polygon points="${x + w * .5},${y + hh - 8} ${x + w * .6},${y + 18} ${x + w * .64},${y + hh - 8}" fill="url(#${O.grad || 'crystG'})"/></g>`;
        if (k === 'glow') g += `<path d="M${x + 6} ${y + hh * .6}l18 -8 14 10 22 -12 16 9 24 -6 20 8" fill="none" stroke="${O.glow}" stroke-width="3" filter="url(#glowF)" opacity="${O.faint ? .6 : 1}"/>`;
        if (k === 'forest') g += [0.2, 0.45, 0.72].map((f, i) => `<circle cx="${x + w * f}" cy="${y + hh * (i % 2 ? .4 : .6)}" r="${hh * .28}" fill="url(#treeG)"/>`).join('');
        if (k === 'door') g += `<rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${hh - 16}" fill="url(#hazard)" stroke="#111"/>`;
        if (k === 'mines') g += `<circle cx="${x + w * .25}" cy="${y + hh * .7}" r="4" fill="#2a2a24" stroke="#8b8a7c"/><circle cx="${x + w * .75}" cy="${y + hh * .3}" r="4" fill="#2a2a24" stroke="#8b8a7c"/>`;
        g += `<text x="${x + w / 2}" y="${y + hh / 2 + 4}" text-anchor="middle" fill="rgba(240,232,220,.7)" font-size="10.5" font-family="Barlow Condensed" font-weight="600" letter-spacing="1.5" style="paint-order:stroke;stroke:rgba(0,0,0,.6);stroke-width:3px">${O.name.toUpperCase()}</text>`;
      }
    }
    // komnaty
    for (let L = 0; L < NL; L++) row(L).forEach(t => {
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
    for (let L = 0; L < NL; L++) {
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
      const st = b.live ? ['live', 'trwa teraz'] : b.st === 'ok' ? ['ok', 'potwierdzona'] : b.st === 'exp' ? ['exp', b.bot !== null ? 'na boty' : 'wyprawa'] : ['wait', 'czeka na ' + CLANS[b.def].tag];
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
      rows.map(({ c, i, per, tok, ores }, k) => `<tr class="${i === S.me ? 'me' : ''}">
        <td><div class="vs"><b class="rk"${k < 3 ? ` style="background:${RANKC[k]}"` : ''}>${k + 1}</b>${embSVG(i, 'sm')} ${c.name}</div></td>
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
    el.innerHTML = rows.map((r, k) => `<li class="${r.i === S.me ? 'me' : ''}${k < 3 ? ' top' : ''}"><span class="hc-e">${embSVG(r.i, 'hc')}<b class="rk" style="${k < 3 ? `background:${RANKC[k]}` : ''}">${k + 1}</b></span><div><b>${r.c.name}</b><span class="mono">${r.n} ${plural(r.n, 'teren', 'tereny', 'terenów')} · do ${lvName(r.deep)}</span></div><span class="hc-pts">${r.pts}<small>pkt</small></span></li>`).join('');
    const ae = $('#asEmb'); if (ae) ae.innerHTML = embSVG(S.me, 'as');
  }
  function renderAll() {
    renderHeroClans();
    renderCard();
    syncTools();
    if (S.view === '2d') render2D(); else kick();
    renderRail();
    renderXS();
    renderBattles();
    renderClans();
    renderLog();
  }

  // nagłówek tej mapy
  document.querySelectorAll('.maps a').forEach(a => a.classList.toggle('on', +a.dataset.m === MAPID));
  $('#seasonN').textContent = M.season;
  $('#heroRec').textContent = `Mapa ${MAPID}`;
  $('#heroTitle').textContent = M.title;
  $('#heroLead').textContent = M.lead;
  document.title = `Dustline · Wojna klanów · Mapa ${MAPID}: ${M.name}`;
  { // legenda mapy 2D: przeszkody tej mapy
    const SW = { rock: 'background:#5a5249', rubble: 'background:#8a7d6c', water: 'background:radial-gradient(circle,#2e6069,#0e262d)', pit: 'background:radial-gradient(circle,#000 40%,#4a3e34)',
      crystal: 'background:linear-gradient(135deg,#f3ecff,#b9a6ff 50%,#5fd4e6)', glow: 'background:linear-gradient(135deg,#2c1813 30%,GLOW 50%,#2c1813 70%)', concrete: 'background:#77746d',
      forest: 'background:radial-gradient(circle at 40% 35%,#5f7d3c,#1b2612)', mines: 'background:#4c4434;box-shadow:inset 0 0 0 3px #4c4434,inset 0 0 0 5px #8b8a7c', door: 'background:repeating-linear-gradient(45deg,#f2c230 0 3px,#1a1a18 3px 6px)' };
    const used = new Set();
    for (let L = 0; L < NL; L++) for (let r = -R - 1; r <= R + 1; r++) for (let q = -R - 1; q <= R + 1; q++) if (hd(q, r) <= R + 1) { const o = obstAt(L, q, r); if (o) used.add(o); }
    $('#legend2d').innerHTML = [...used].map(ty => { const O = OBST[ty]; return `<span><i class="lg2" style="${(SW[O.kind] || '').replace('GLOW', O.glow || '#ff5a1f')}"></i>${O.name.toLowerCase()}</span>`; }).join('')
      + `<span><i class="lg2 shaft">▼</i>przejście w dół</span><span><i class="lg2 shaft">▲</i>przejście w górę</span>`;
  }
  const hs = document.getElementById('heroStats');
  if (hs) hs.innerHTML = [
    [LEVELS.length, 'poziomów'], [all.length, 'terenów'], [CLANS.length, 'klanów'],
    [CLANS.reduce((s, c) => s + c.members, 0), 'graczy'], [all.filter(t => t.bot !== null).length, 'terenów z botami'],
    [all.filter(t => t.ore !== null).length, 'złóż'],
  ].map(([n, l]) => `<div><dt>${n}</dt><dd>${l}</dd></div>`).join('');

  // ---------- ekran „nowy tryb odblokowany”: powitanie i mapa poziomów jak tablica aren ----------
  {
    const ul = $('#unlock'), map = $('#ulMap'), cap = $('#ulCap'), slides = [...ul.querySelectorAll('.ul-slide')], dots = [...ul.querySelectorAll('#ulDots button')];
    const pk = ICON['war-pick'] || '', ink = 'fill="#d8d0c4" stroke="#0b0b0d" stroke-width="22" paint-order="stroke"';
    $('#ulPicks').innerHTML = `<g transform="translate(100 82) translate(-88 -88) scale(.344)"><path d="${pk}" ${ink}/></g><g transform="translate(100 82) scale(-1 1) translate(-88 -88) scale(.344)"><path d="${pk}" ${ink}/></g>`;
    $('#ulHexIn').innerHTML = `<g transform="translate(68 52) scale(.125)"><path d="${ICON['mining-helmet'] || ''}" fill="#ff9a3c" stroke="#0b0b0d" stroke-width="14" paint-order="stroke"/></g>`;
    const W = 300, H = 500, top0 = 100, bh = (H - top0) / (NL - 1);
    map.innerHTML = bandBoard({ W, H, top0, pre: 'ul', seed: 4242 + MAPID });
    const bands = [...map.querySelectorAll('.ul-band')];
    function spot(L) {
      bands.forEach(b => b.classList.toggle('off', L >= 0 && +b.dataset.l !== L));
      const hi = map.querySelector('#ulHi');
      if (L < 0) { hi.setAttribute('d', ''); cap.classList.remove('on'); return; }
      hi.setAttribute('d', map.querySelector(`#ulC${L} path`).getAttribute('d'));
      const mid = L ? top0 + (L - .5) * bh : top0 / 2;
      cap.style.top = mid < H * .55 ? '74%' : '9%';
      cap.classList.add('on');
    }
    let slide = 0, step = -1, timer = 0, paused = false, lastFocus = null;
    const RMU = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(i) { slide = i; slides.forEach((el, j) => el.classList.toggle('on', j === i)); dots.forEach((el, j) => el.classList.toggle('on', j === i)); if (i === 0) { step = -1; spot(-1); } }
    function tick() {
      clearTimeout(timer); if (ul.hidden || paused || RMU) return;
      if (slide === 0) { show(1); step = -1; spot(-1); timer = setTimeout(tick, 2000); return; }
      step++;
      if (step >= NL) { show(0); timer = setTimeout(tick, 2800); return; }
      spot(step); timer = setTimeout(tick, 1700);
    }
    function open() {
      lastFocus = document.activeElement; ul.hidden = false; document.documentElement.classList.add('ul-open');
      ul.classList.remove('in'); void ul.offsetWidth; ul.classList.add('in');
      show(0); paused = false; clearTimeout(timer); timer = setTimeout(tick, 2800);
      $('#ulX').focus();
    }
    function close() {
      ul.hidden = true; clearTimeout(timer); document.documentElement.classList.remove('ul-open');
      try { localStorage.setItem('dl-unlock-v5', '1'); } catch (e) {}
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    $('#ulX').addEventListener('click', close);
    ul.querySelector('.ul-bg').addEventListener('click', close);
    document.addEventListener('keydown', e => { if (!ul.hidden && e.key === 'Escape') close(); });
    dots.forEach(d => d.addEventListener('click', () => { show(+d.dataset.s); clearTimeout(timer); if (!RMU) timer = setTimeout(tick, 4000); }));
    $('#ulCard').addEventListener('click', e => {
      const b = e.target.closest('.ul-band');
      if (!b) { if (slide === 0) { show(1); clearTimeout(timer); if (!RMU) timer = setTimeout(tick, 2000); } return; }
      // klik w pas: zamknij i pokaż ten poziom na mapie
      const L = +b.dataset.l; close();
      focusLevel(L, true);
      $('.war').scrollIntoView({ behavior: RMU ? 'auto' : 'smooth' });
    });
    map.addEventListener('pointerover', e => { const b = e.target.closest('.ul-band'); if (b && slide === 1) { paused = true; clearTimeout(timer); spot(+b.dataset.l); } });
    map.addEventListener('pointerleave', () => { if (paused) { paused = false; spot(-1); if (!RMU) timer = setTimeout(tick, 1200); } });
    $('#newMode').addEventListener('click', open);
    let seen = false; try { seen = !!localStorage.getItem('dl-unlock-v5'); } catch (e) {}
    if (!seen || /[?&]intro\b/.test(location.search)) open();
  }
  S.sel = S.battles[0] ? S.battles[0].t : all[0];
  S.row = S.sel.r;
  V.g = gapTargets();
  if (window.innerWidth < 820) setView('2d'); else renderAll();
  if (document.fonts) document.fonts.ready.then(draw);
})();
