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
        skala: { name: 'Lita skała', what: 'lita skała; przejścia nie ma, ale da się wykuć nową komorę', kind: 'rock', base: '#62594f' },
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
        wapien: { name: 'Wapień', what: 'lita ściana wapienia; przejścia nie ma, ale da się wykuć nową półkę', kind: 'rock', base: '#8d8473' },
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
    { tag: 'JAS', name: 'Jaskiniowcy', acc: 'jaskiniowców', what: 'ludzie jaskiniowi z karabinami', color: '#b38d58', power: 2, icon: 'caveman' },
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
  const botAcc = b => b.acc || b.name.toLowerCase(); // biernik: wybili / idą na …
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
  const chip = (o, cls = '') => `<span class="ore ${cls}" style="background:${ORES[o].color};color:${ORES[o].ink}" title="${ORES[o].name}">${ORES[o].sym}</span>`;
  // ziemia: im głębiej, tym ciemniej
  const NEUTRAL = M.neutral, STRATA = M.strata, SURF = M.surf, UNDER = M.under;
  const FOG = '#161514';
  const DIRL = { bok: 'z boku', gora: 'z góry', dol: 'z dołu' };
  const GAME = {
    bok: 'obrońcy startują w komnacie, atakujący wkopują się przez ścianę.',
    gora: 'atakujący przebijają strop komnaty i spadają na obrońców.',
    dol: 'atakujący podkopują się od spodu i wychodzą z podłogi.',
  };
  const BOTGAME = 'mecz z botami w ich komnacie: wygrywacie, gdy wyczyścicie ją do ostatniego.';
  const FMTS = ['5 na 5', '10 na 10'];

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
  const S = { zoom: true, tab: 'mapa', me: 0, sel: null, dig: null, digs: [], focus: null, form: { src: 0, slot: 0, fmt: 0 }, battles: [], log: [], flash: new Map(), path: null,
    // v12: zegar sezonu (minuty od początku sezonu), rozkazy klanów, rola gracza, powtórka
    now: 11 * 1440 + 21 * 60 + 6, speed: 60, run: true, role: 'lider', orders: [], done: [], snaps: [], replay: null, season: [], toast: null };
  const battleOn = t => S.battles.find(b => b.t === t);

  // ---------- v12: czas sezonu ----------
  // dzień 12 to środa; okno walk 18:00–23:00; walka trwa 20 minut gry
  const SEASON_DAYS = 28, WIN0 = 18 * 60, WIN1 = 23 * 60, DUR = 20;
  const DOW = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sob', 'Nd'];
  const dayOf = m => Math.floor(m / 1440) + 1;
  const p2 = n => String(n).padStart(2, '0');
  const hm = m => { const x = ((m % 1440) + 1440) % 1440; return p2(Math.floor(x / 60)) + ':' + p2(x % 60); };
  const dayName = d => { const t = dayOf(S.now); return d === t ? 'Dziś' : d === t + 1 ? 'Jutro' : d === t - 1 ? 'Wczoraj' : DOW[(d + 4) % 7]; };
  const fmtWhen = m => dayName(dayOf(m)) + ' ' + hm(m);
  function fmtIn(m) {
    let d = Math.round(m - S.now);
    if (d <= 0) return d > -DUR ? 'trwa' : 'po walce';
    if (d < 60) return 'za ' + d + ' min';
    if (d < 24 * 60) { const h = Math.floor(d / 60), r = d % 60; return 'za ' + h + ' h' + (r ? ' ' + r + ' min' : ''); }
    const n = Math.round(d / 1440); return 'za ' + n + ' ' + plural(n, 'dzień', 'dni', 'dni');
  }
  const atOf = (dd, h, mi = 0) => (dayOf(S.now) - 1 + dd) * 1440 + h * 60 + mi;
  // terminy do wyboru: najbliższe wolne pory w oknie walk, każda innego dnia albo co najmniej 90 min później
  function slotList() {
    const out = [], cand = [];
    for (let dd = 0; dd < 5; dd++) [18 * 60, 19 * 60 + 30, 21 * 60, 22 * 60 + 30].forEach(x => cand.push((dayOf(S.now) - 1 + dd) * 1440 + x));
    for (const c of cand) { if (c < S.now + 60) continue; if (out.length && dayOf(c) === dayOf(out[out.length - 1]) && out.length > 1) continue; out.push(c); if (out.length === 4) break; }
    return out;
  }

  function findAttack(att, def, dirs, list = all) {
    for (const dir of dirs) for (const t of list) {
      if ((def === 'any' ? (t.owner === null || t.owner === att) : t.owner !== def) || battleOn(t)) continue;
      const s = sources(t, att).find(s => s.dir === dir);
      if (s) return { t, s };
    }
    return null;
  }
  const SLOT0 = [[0, 21], [1, 20], [2, 19, 30], [3, 18]]; // dziś 21:00, jutro 20:00, pt 19:30, sob 18:00
  function addBattle(att, f, slot, fmt, st) {
    if (!f) return;
    att = f.s.from.owner;
    const at = atOf(...SLOT0[slot]);
    return newBattle({ att, def: f.t.owner, bot: f.t.bot, t: f.t, from: f.s.from, dir: f.s.dir, at, fmt, st });
  }
  function newBattle(b) {
    b.id = ++BID; b.live = (b.st === 'ok' || b.st === 'exp') && S.now >= b.at;
    // obrońca z AI potwierdza termin po chwili; Twój klan musi potwierdzić sam (rozkaz obrony)
    if (b.st === 'wait') b.cfAt = Math.min(b.at - 30, S.now + 25 + Math.floor(Math.random() * 70));
    S.battles.push(b);
    return b;
  }
  let BID = 0;
  const anyDir = ['gora', 'dol', 'bok'];
  addBattle(0, findAttack(0, 1, anyDir) || findAttack(0, 'any', anyDir), 0, 0, 'ok');
  addBattle(3, findAttack(3, 0, ['dol', 'bok', 'gora']) || [1, 2, 4, 5].map(c => findAttack(c, 0, anyDir)).find(Boolean), 1, 1, 'ok');
  addBattle(4, findAttack(4, 2, anyDir) || findAttack(4, 'any', anyDir), 2, 0, 'wait');
  addBattle(0, findAttack(0, null, ['gora', 'bok'], [...all].filter(t => t.bot !== null).sort((a, b) => b.L - a.L)), 3, 0, 'exp');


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
  // v12: poziom w izometrii: plansza widziana z ukosa (heksy rozciągnięte w poziomie), tereny to bryły ziemi z bokami
  const AX = 1.42, WALL = 11;
  const hexA = (x, y, s) => { let p = ''; for (let i = 0; i < 6; i++) { const a = (60 * i - 30) * Math.PI / 180; p += (x + s * AX * Math.cos(a)).toFixed(1) + ',' + (y + s * Math.sin(a)).toFixed(1) + ' '; } return p; };

  // ---------- akcje ----------
  function select(t) {
    S.sel = t; S.dig = null; S.form = { src: 0, slot: 0, fmt: 0 };
    S.focus = t.L;
    renderAll();
    openSheet();
  }
  // symulacja: najpierw szarża i uderzenie na mapie, potem wynik
  function fight(b, win) {
    if (!b || S.fx) return;
    b.done = true;
    S.fx = { b, win, t0: performance.now() };
    document.querySelectorAll('#card [data-act="win"],#card [data-act="hold"]').forEach(x => { x.disabled = true; });
    render2D();
    setTimeout(() => resolve(b, win), RM ? 0 : 650);
    setTimeout(() => { S.fx = null; render2D(); }, RM ? 0 : 1500);
  }
  function resolve(b, win) {
    const a = CLANS[b.att], d = b.def !== null ? CLANS[b.def] : null, t = b.t;
    let html;
    b.done = true;
    if (win) {
      t.owner = b.att; t.bot = null; t.held = 0; t.def = 0;
      if (t.crate) { say(`<b>${a.tag}</b> otworzyli skrzynię zrzutu na ${code(t)}: +${t.crate} pkt.`, t, 'quiet'); S.season[b.att] += t.crate; t.crate = 0; }
      html = d
        ? `<b>${a.tag}</b> przejęli ${code(t)} ${t.name} od ${d.tag}, atak ${DIRL[b.dir]}.`
        : b.bot !== null ? `<b>${a.tag}</b> wybili ${botAcc(BOTS[b.bot])} i zajęli ${code(t)} ${t.name}.`
        : `<b>${a.tag}</b> dokopali się pierwsi i zajęli ${code(t)} ${t.name}.`;
    } else {
      if (d) t.def++;
      html = d
        ? `<b>${d.tag}</b> obronili ${code(t)} ${t.name} przed ${a.tag}.`
        : b.bot !== null ? `${BOTS[b.bot].name} odparli wyprawę <b>${a.tag}</b> na ${code(t)}.`
        : `Wyprawa <b>${a.tag}</b> na ${code(t)} nie dotarła do komnaty.`;
    }
    closeOrders(b, win);
    S.battles = S.battles.filter(x => x !== b);
    const mine = b.att === S.me || b.def === S.me;
    say(html, t, mine ? (win === (b.att === S.me) ? 'good' : 'alarm') : 'quiet').snap = snap(html, t);
    S.flash.set(t.key, performance.now());
    renderAll();
  }
  function sendChallenge() {
    const t = S.sel, src = sources(t, S.me)[S.form.src];
    if (!src) return;
    const st = t.owner === null ? 'exp' : 'wait', at = slotList()[S.form.slot] ?? slotList()[0];
    const b = newBattle({ att: S.me, def: t.owner, bot: t.bot, t, from: src.from, dir: src.dir, at, fmt: S.form.fmt, st });
    const a = CLANS[S.me];
    say(t.owner === null
      ? `<b>${a.tag}</b> ruszają na ${t.bot !== null ? botAcc(BOTS[t.bot]) : 'wyprawę'} na ${code(t)} ${t.name} (${fmtWhen(at)}).`
      : `<b>${a.tag}</b> wyzwali ${CLANS[t.owner].tag} o ${code(t)} ${t.name} na ${fmtWhen(at)}.`, t);
    syncOrders(b);
    renderAll();
  }

  // ---------- karta terenu ----------
  function nbSVG(t) {
    const s = 19, cx = 160, cy = 104;
    let g = '';
    const u = up(t), d = down(t);
    const box = (x, y, n) => {
      if (!n) return `<rect x="${x}" y="${y}" width="76" height="24" fill="none" stroke="#4a4d55" stroke-dasharray="3 3"/><text x="${x + 38}" y="${y + 16}" text-anchor="middle" fill="#9a968e">${y < 50 ? (t.L === 0 ? 'niebo' : T(t.L - 1, t.q, t.r) ? 'brak przejścia' : 'lita skała') : t.L === NL - 1 ? 'dno mapy' : T(t.L + 1, t.q, t.r) ? 'brak przejścia' : 'lita skała'}</text>`;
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
    if (S.dig) return renderDigCard();
    const t = S.sel, lv = LEVELS[t.L], ex = explored(t), me = S.me, mc = CLANS[me];
    const o = t.owner !== null ? CLANS[t.owner] : null;
    S.path = null;
    const bt = t.bot !== null ? BOTS[t.bot] : null;
    let h = `<div class="c-code">${code(t)} · ${t.L === 0 ? 'powierzchnia' : 'poziom −' + t.L} · ${lv.name.toLowerCase()}</div>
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
    if (t.dug) h += buildHTML(t);
    if (ex && t.crate) h += `<div class="crate">${icoSVG('wooden-crate')}<div><b>Zrzut zaopatrzenia</b> · ${CRATE}. +${t.crate} pkt jednorazowo dla klanu, który pierwszy zajmie teren.</div></div>`;
    h += nbSVG(t);

    const b = battleOn(t);
    if (b) {
      const a = CLANS[b.att], d = b.def !== null ? CLANS[b.def] : null, bb = b.bot !== null ? BOTS[b.bot] : null;
      h += `<div class="battle-box${b.live ? ' live' : ''}"><h4>${b.live ? '<i class="dot"></i>Walka trwa' : d ? 'Walka umówiona' : bb ? 'Wyprawa na boty' : 'Wyprawa'} <span>${b.live ? `${hm(b.at)}–${hm(b.at + DUR)} · koniec <i data-cd="${b.at + DUR}">${fmtIn(b.at + DUR)}</i>` : `${fmtWhen(b.at)} · <i data-cd="${b.at}">${fmtIn(b.at)}</i>`}</span></h4>
        <p><b>${a.tag}</b> ${d ? 'atakuje' : bb ? 'idzie na ' + botAcc(bb) : 'idzie'} ${DIRL[b.dir]} (z ${code(b.from)} ${b.from.name}) · ${FMTS[b.fmt]}${b.st === 'wait' ? ' · czeka na potwierdzenie ' + d.tag : ''}</p>
        <p class="note">W grze: ${d ? GAME[b.dir] : bb ? BOTGAME : 'kto pierwszy dokopie się do pustej komnaty i utrzyma ją 2 minuty.'}</p>
        <div class="row2"><button class="go" data-act="win">Symuluj: wygrywa ${a.tag}</button><button class="go ghost" data-act="hold">${d ? 'Symuluj: obrona ' + d.tag : bb ? 'Symuluj: ' + bb.name.toLowerCase() + ' wygrywają' : 'Symuluj: nie dotarli'}</button></div></div>`;
    }
    // v12: rozkaz Twojego klanu na tym terenie (skład, zapisy, szansa)
    const myO = S.replay === null ? S.orders.filter(o => o.c === me && o.t === t) : [];
    if (myO.length) h += `<div class="blk ord-blk"><h4>Rozkaz klanu ${mc.tag}</h4><ol class="ord-list">${myO.map(o => orderLI(o, true)).join('')}</ol></div>`;

    if (t.owner === me) {
      const thr = [];
      CLANS.forEach((c, i) => {
        if (i === me) return;
        const dirs = [...new Set(sources(t, i).map(s => DIRL[s.dir]))];
        if (dirs.length) thr.push(`<li>${sw(i)} ${c.name}: ${dirs.join(', ')}</li>`);
      });
      h += `<div class="blk"><h4>Wasz teren</h4>${thr.length
        ? `<p class="note">Kto może Was tu zaatakować:</p><ul class="threats">${thr.join('')}</ul>`
        : '<p class="note">Nikt nie ma tu dojścia. Teren jest bezpieczny, dopóki trzymacie sąsiadów.</p>'}${S.role === 'lider' && S.replay === null && !myO.some(o => o.kind === 'warta') && (thr.length || passOf(t) || up(t))
          ? `<p class="note">Warta: trzech graczy pilnuje komory do końca okna walk. Obrona ma wtedy większą szansę.</p><button class="go ghost" data-oact="warta" data-t="${t.key}">Wystaw wartę</button>` : ''}</div>`;
    } else {
      const src = sources(t, me);
      if (src.length && !b) {
        const f = S.form; const s = src[Math.min(f.src, src.length - 1)];
        h += `<div class="blk"><h4>${t.owner !== null ? 'Wyzwanie' : bt ? 'Wyprawa na boty' : 'Wyprawa'} · ${mc.tag}</h4>
          <p class="note">Skąd uderzacie</p>
          <div class="opts">${src.map((x, i) => `<button class="opt ${x === s ? 'on' : ''}" data-act="src" data-i="${i}">${DIRL[x.dir]}<small>z ${code(x.from)} ${x.from.name}</small></button>`).join('')}</div>
          <p class="note" style="margin-top:-4px">W grze: ${bt ? BOTGAME : GAME[s.dir]}</p>
          <p class="note">Termin</p>
          <div class="opts">${slotList().map((x, i) => `<button class="opt ${i === f.slot ? 'on' : ''}" data-act="slot" data-i="${i}">${fmtWhen(x)}</button>`).join('')}</div>
          <p class="note">Skład</p>
          <div class="opts">${FMTS.map((x, i) => `<button class="opt ${i === f.fmt ? 'on' : ''}" data-act="fmt" data-i="${i}">${x}</button>`).join('')}</div>
          <button class="go" data-act="send">${t.owner !== null ? 'Wyślij wyzwanie do ' + o.tag : bt ? 'Ruszamy na ' + botAcc(bt) : 'Ruszamy na wyprawę'}</button></div>`;
      } else if (!src.length) {
        const p = pathTo(t, me);
        S.path = p;
        if (p) {
          const n = p.length - 1;
          const arrow = (a, z) => z.L > a.L ? '↓' : z.L < a.L ? '↑' : '→';
          h += `<div class="blk"><h4>Droga ${mc.tag}</h4>
            <p>Nie macie tu dojścia. Najbliżej: <b>${n} ${plural(n, 'walka', 'walki', 'walk')}</b>.</p>
            <div class="path">${p.map((x, i) => (i ? `<em>${arrow(p[i - 1], x)}</em>` : '') + `<span style="border-color:${fill2d(x)}">${code(x)}</span>`).join('')}</div>
            <p class="note">Droga jest zaznaczona na mapie poziomu. ↓ zejście niżej, ↑ wyjście wyżej, → w bok.</p>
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
    else if (act === 'dig') return startDig();
    else if (act === 'digdone') return finishDig(digAt(S.dig.L, S.dig.q, S.dig.r));
    else if (act === 'digstop') return stopDig(digAt(S.dig.L, S.dig.q, S.dig.r));
    else if (act === 'build') return startBuild(S.sel, i);
    else if (act === 'builddone') return finishBuild(S.sel);
    else if (act === 'win' || act === 'hold') return fight(battleOn(S.sel), act === 'win');
    else if (act === 'goto') return select(tiles.get(el.dataset.k));
    renderCard();
  });

  // ---------- krainy: każdy poziom ma własny malowany teren (paint.js), liczony raz i trzymany jako blob ----------
  const hexK = (hex, k) => '#' + [16, 8, 0].map(sh => Math.min(255, Math.round(((parseInt(hex.slice(1), 16) >> sh) & 255) * k)).toString(16).padStart(2, '0')).join('');
  function bioSpec(L, plain = false) {
    const baseTy = M.base[L ? 1 : 0], B = OBST[baseTy];
    const sp = Object.entries(SPECIAL[L] || {}).filter(([ty]) => ty !== baseTy).sort((a, b) => b[1].length - a[1].length)[0];
    const O = sp && !plain ? OBST[sp[0]] : null, kinds = [B.kind];
    if (O) kinds.push(O.kind);
    const glow = O && O.kind === 'glow';
    return {
      seed: MAPID * 37 + L * 11 + (plain ? 500 : 0), kinds, under: L > 0, cam: true,
      base: !L || B.kind === 'concrete' ? B.base || NEUTRAL[L] : M.earth[L],
      tint: glow ? (O.faint ? null : hexK(O.glow, .32)) : O && O.kind === 'crystal' && !O.grad ? '#4d3f86' : null,
      water1: O && O.c1, water2: O && O.c2, glow: O && O.glow, hot: O && O.hot, faint: O && O.faint,
      crys: O && O.grad === 'stoneG' ? ['#f1eadc', '#9a8f7a', false] : null,
      tunnels: !plain && L > 0 && B.kind === 'rock' && !glow,
      lamps: L > 0 && !(glow && !O.faint),
    };
  }
  const BIO = new Map();
  function bioURL(L, W, H, k, plain = false) {
    const id = [L, W, H, k, plain].join('|');
    if (!BIO.has(id)) {
      const du = window.Paint.biome(bioSpec(L, plain), W, H, k).toDataURL('image/jpeg', .86), bin = atob(du.slice(du.indexOf(',') + 1)), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      BIO.set(id, URL.createObjectURL(new Blob([u8], { type: 'image/jpeg' })));
    }
    return BIO.get(id);
  }
  const BAND_W = 300, BAND_H = 180;

  // ---------- tablica poziomów: malowane krainy, ukośne granice jak na mapie aren ----------
  const CHEV = '<path d="M4.5 4.5l3.5 3.5-3.5 3.5M8.5 4.5l3.5 3.5-3.5 3.5" fill="none" stroke="#111" stroke-width="1.6"/>';
  const yAt = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0 || 1); } return pts[pts.length - 1][1]; };
  function bandBoard({ W, H, top0, pre, seed, board = false }) {
    const bh = (H - top0) / (NL - 1), rr = rng(seed);
    // granica: ukośna, z jednym załamaniem; kolejne granice pochylone na przemian, więc pasy są klinami
    const edge = L => {
      const base = top0 + (L - 1) * bh, t = (L % 2 ? 1 : -1) * bh * (.34 + rr() * .1), kink = (rr() - .5) * bh * .34;
      return Array.from({ length: 11 }, (_, i) => [i * W / 10, base + t * (i / 10 - .5) + kink * Math.sin(Math.PI * i / 10) + (i % 10 ? (rr() - .5) * 7 : 0)]);
    };
    const B = [[[0, -2], [W, -2]]]; for (let L = 1; L < NL; L++) B.push(edge(L)); B.push([[0, H + 2], [W, H + 2]]);
    const pd = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
    const kk = Math.min(2, Math.max(1.25, (window.devicePixelRatio || 1) * 1.1));
    let g = `<defs>`, body = '';
    for (let L = 0; L < NL; L++) {
      const top = B[L], bot = B[L + 1], d = pd(top) + pd([...bot].reverse()).replace('M', 'L') + 'Z';
      const yT = Math.min(...top.map(p => p[1])), yB = Math.max(...bot.map(p => p[1]));
      const mid = x => (yAt(top, x) + yAt(bot, x)) / 2;
      g += `<clipPath id="${pre}C${L}"><path d="${d}"/></clipPath>`;
      let b = `<g class="ul-band${board && S.focus === L ? ' sel' : ''}" data-l="${L}"><path d="${d}" fill="${L ? EARTH[L] : M.neutral[0]}"/>`;
      b += `<g clip-path="url(#${pre}C${L})"><image href="${bioURL(L, BAND_W, BAND_H, kk)}" x="0" y="${(yT - 4).toFixed(1)}" width="${W}" height="${(yB - yT + 8).toFixed(1)}" preserveAspectRatio="xMidYMid slice"/>`;
      // cień przy granicach: pasy wyglądają jak osobne płyty terenu
      b += `<path d="${pd(top)}" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="14" transform="translate(0 5)"/><path d="${pd(top)}" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="6" transform="translate(0 3)"/></g>`;
      // podpis poziomu
      const ly = Math.max(L ? yAt(top, 60) + 9 : 8, 6), lab = `${lvName(L)} ${LEVELS[L].name.toUpperCase()}`, lw = lab.length * 6.3 + 24;
      b += `<g class="ul-lab" transform="translate(10 ${ly.toFixed(1)})"><path d="M4 0H${(lw - 4).toFixed(0)}V12L${(lw - 8).toFixed(0)} 16H0V4Z" fill="rgba(14,16,20,.9)" stroke="rgba(255,255,255,.22)" stroke-width=".7"/><path d="M7.5 3.5H10.5L8 12.5H5Z" fill="#FFA51F"/><text x="15" y="11.5">${lab}</text></g>`;
      const ts = all.filter(t => t.L === L);
      let labR = 16 + lw, oreBox = null, oreSvg = null, ptsW = 128;
      const ptsY = Math.min(yAt(bot, 20), yAt(bot, 125), H) - 9;
      if (board) {
        const nb = S.battles.filter(x => x.t.L === L), live = nb.some(x => x.live);
        b += `<text class="bd-m" x="${W - 10}" y="${(Math.max(yAt(top, W - 20), 0) + 18).toFixed(1)}">${LEVELS[L].depth} M</text>`;
        if (nb.length) labR += (live ? 60 : 34) + 6;
        const nd = S.digs.filter(x => x.L === L).length;
        if (nd) { b += `<g class="bd-dig" transform="translate(${labR.toFixed(0)} ${ly.toFixed(1)})"><rect width="36" height="16" rx="8"/><svg x="5" y="2" width="12" height="12" viewBox="0 0 512 512"><path fill="#f1e7d6" d="${ICON['war-pick']}"/></svg><text x="25" y="12">${nd}</text></g>`; labR += 42; }
        if (nb.length) b += `<g class="bd-war${live ? ' live' : ''}" transform="translate(${(lw + 22).toFixed(0)} ${ly.toFixed(1)})"><rect width="${live ? 60 : 34}" height="16" rx="8"/><text x="${live ? 30 : 17}" y="12">${live ? '⚔ WALKA' : '⚔ ' + nb.length}</text></g>`;
        const ores = [...new Set(ts.filter(t => t.ore !== null && explored(t)).map(t => t.ore))].sort((a, b) => a - b);
        const oy = Math.min(yAt(bot, W - 20), yAt(bot, W - 12 - ores.length * 22), H) - 20;
        if (ores.length) oreBox = { x0: W - 8 - ores.length * 22 - 2, y0: oy - 4 };
        // złoża rysowane po ustawieniu tabliczek: w ciasnym pasie przechodzą do wiersza z nazwą poziomu
        const one = (o, x, y) => `<g class="bd-ore"><rect x="${x}" y="${(y - 2).toFixed(1)}" width="20" height="15" fill="${ORES[o].color}" stroke="#0b0b0d"/><text x="${x + 10}" y="${(y + 9.3).toFixed(1)}" fill="${ORES[o].ink}">${ORES[o].sym}</text></g>`;
        if (ores.length) { oreSvg = (x0, y) => ores.map((o, i) => one(o, x0 + i * 22, y)).join(''); oreSvg.one = one; }
        if (ores.length) oreBox.n = ores.length, oreBox.y = oy;
        const pts = ts.map(t => t.pts), cap = `${Math.min(...pts)}–${Math.max(...pts)} PKT · ${ts.length} TER.`;
        ptsW = 16 + cap.length * 4.9 + 6;
        b += `<text class="bd-pt" x="16" y="${ptsY.toFixed(1)}">${cap}</text>`;
      }
      // trzy najlepsze klany na tabliczkach albo kłódka
      const topc = podiumOf(L), gap = Math.min(W * .25, 74), cx0 = W * (L % 2 ? .5 : .6);
      // tabliczki nie mogą wejść na podpis: najpierw w dół (jeśli pas pozwala), inaczej w prawo i ciaśniej
      const pw = 26, ph = 30;
      let P = topc.map((r, i) => { const x = cx0 + (i - (topc.length - 1) / 2) * gap; return { r, i, x, py: mid(x) + (i === 1 ? 7 : -3) - 25 }; });
      const hit = p => p.x - pw / 2 < labR + 4 && p.py < ly + 19;
      if (P.some(hit)) {
        const down = P.map(p => hit(p) ? { ...p, py: ly + 19 } : p);
        if (down.every(p => p.py + ph + 29 <= yAt(bot, p.x))) P = down;
        else {
          const x0 = labR + 6 + pw / 2, g2 = topc.length > 1 ? Math.min(gap, (W - 6 - pw / 2 - x0) / (topc.length - 1)) : 0;
          P = P.map((p, i) => { const x = x0 + i * g2; return { ...p, x, py: Math.max(ly - 4, mid(x) + (i === 1 ? 7 : -3) - 25) }; });
        }
      }
      P = P.map(p => ({ ...p, py: Math.max(Math.min(p.py, Math.min(yAt(bot, p.x - 14), yAt(bot, p.x + 14)) - ph - 30), Math.max(yAt(top, p.x - 13), yAt(top, p.x + 13)) + 3) }));
      // ostateczne miejsce tabliczki: nie zasłania nazwy poziomu, podpisu punktów, złóż ani innej tabliczki;
      // gdy w swoim miejscu nie ma dość wysokości, szuka najbliższego miejsca w bok
      let ptsR = ptsW;
      const need = ph + 29, span = x => {
        let lo = Math.max(yAt(top, x - 13), yAt(top, x + 13)) + 3, hi = Math.min(yAt(bot, x - 14), yAt(bot, x + 14)) - ph - 30;
        if (x - pw / 2 < labR + 4) lo = Math.max(lo, ly + 19);
        if (board && x + pw / 2 > W - 40) lo = Math.max(lo, Math.max(yAt(top, W - 20), 0) + 23);
        if (board && x - 19 < ptsR) hi = Math.min(hi, ptsY - 12 - need);
        if (oreBox && x + 20 > oreBox.x0) hi = Math.min(hi, oreBox.y0 - need);
        return [lo, hi];
      };
      const P0 = P, place = () => {
        const placed = []; let ok = true;
        const out = P0.map(p => {
          let best = null;
          scan: for (let d = 0; d <= W; d += 4) for (const x of d ? [p.x - d, p.x + d] : [p.x]) {
            if (x < pw / 2 + 6 || x > W - pw / 2 - 6 || placed.some(q => Math.abs(q.x - x) < 38)) continue;
            const [lo, hi] = span(x);
            if (lo <= hi) { best = { ...p, x, py: Math.min(Math.max(p.py, lo), hi) }; break scan; }
          }
          if (!best) ok = false;
          best = best || p; placed.push(best); return best;
        });
        if (ok) return { out, ok };
        // nie zmieściły się w swoich miejscach: ułożone ciasno od lewej, w kolejności od lewej
        const pk = [], Q = [...P0].sort((a, b) => a.x - b.x); let ok2 = true;
        Q.forEach(p => {
          let best = null;
          for (let x = Math.max(pw / 2 + 6, pk.length ? pk[pk.length - 1].x + 35 : 0); x <= W - pw / 2 - 6; x += 2) {
            const [lo, hi] = span(x);
            if (lo <= hi) { best = { ...p, x, py: Math.min(Math.max(p.py, lo), hi) }; break; }
          }
          if (!best) ok2 = false;
          pk.push(best || p);
        });
        return ok2 ? { out: pk, ok: true } : { out, ok: false };
      };
      let pl = place();
      if (oreBox) {
        const ox = labR + 6, n = oreBox.n, oy0 = oreBox.y;
        const saved = { oreBox, labR };
        if (!pl.ok && ox + n * 22 <= W - 40) { oreBox = null; labR = ox + n * 22; pl = place(); b += oreSvg(ox, ly + 2); }
        else if (!pl.ok) {
          oreBox = null; ptsR = ptsW + 6 + n * 22; const p2 = place();
          if (p2.ok) { pl = p2; b += oreSvg(ptsW + 6, ptsY - 11); }
          else {
            // ostatnia możliwość: złoża jedno pod drugim przy prawej krawędzi, pod głębokością
            ptsR = ptsW; const colTop = oy0 - (n - 1) * 17 - 2, depthB = Math.max(yAt(top, W - 20), 0) + 22;
            oreBox = { x0: W - 50, y0: -1e9 }; const p3 = colTop >= depthB ? place() : { ok: false };
            if (p3.ok) { pl = p3; b += ores.map((o, i) => { const x = W - 28, y = oy0 - (n - 1 - i) * 17; return oreSvg.one(o, x, y); }).join(''); }
            else { ({ oreBox, labR } = saved); b += oreSvg(W - 8 - n * 22, oy0); }
          }
        }
        else b += oreSvg(W - 8 - n * 22, oy0);
      }
      P = pl.out;
      P.forEach(({ r, i, x, py }) => {
        const col = CLANS[r.c].color, x0 = x - pw / 2, x1 = x + pw / 2, y1 = py + ph, k = 6;
        const c5 = 5;
        b += `<g class="ul-club${i ? '' : ' first'}"><path d="M${x0 + c5} ${py}H${x1}V${y1 - c5}L${x1 - c5} ${y1}H${x0}V${py + c5}Z" fill="${i ? 'rgba(23,26,32,.92)' : 'rgba(58,36,8,.95)'}" stroke="${i ? 'rgba(255,255,255,.3)' : '#FFA51F'}" stroke-width="${i ? 1 : 1.4}"/>`
          + `<rect x="${(x0 + 3).toFixed(1)}" y="${(y1 - 3).toFixed(1)}" width="${pw - 9}" height="1.6" fill="${col}"/>`
          + embNest(r.c, x - 10.5, py + 3, 21)
          + `<path d="M${(x - 8).toFixed(1)} ${(y1 - 4).toFixed(1)}H${(x + 9).toFixed(1)}L${(x + 7).toFixed(1)} ${(y1 + 5).toFixed(1)}H${(x - 10).toFixed(1)}Z" fill="${i ? '#171A20' : '#FFA51F'}" stroke="${i ? 'rgba(255,255,255,.35)' : 'none'}" stroke-width=".7"/><text class="ul-rk${i ? '' : ' r1'}" x="${x.toFixed(1)}" y="${(y1 + 3).toFixed(1)}">#${i + 1}</text>`
          + `<text class="ul-tag" x="${x.toFixed(1)}" y="${(py + ph + 16).toFixed(1)}">${CLANS[r.c].tag}</text><text class="ul-pt" x="${x.toFixed(1)}" y="${(py + ph + 26).toFixed(1)}">${r.pts} PKT</text></g>`;
      });
      if (!topc.length) {
        // kłódka nie może wejść na nazwę poziomu ani na podpis punktów: w wąskim pasie idzie w prawo
        let lx = W / 2 - 75 + (L % 2 ? W * .06 : -W * .02), lyk = mid(lx + 75) - 10;
        if ((lx < labR + 4 && lyk < ly + 19) || (lx < 128 && lyk + 28 > ptsY - 12)) { lx = Math.min(Math.max(labR + 6, 130), W - 156); lyk = Math.max(Math.min(mid(lx + 75) - 10, yAt(bot, lx + 150) - 32), Math.max(yAt(top, lx), yAt(top, lx + 150)) + 4); }
        b += `<g class="ul-lock" transform="translate(${lx.toFixed(0)} ${lyk.toFixed(1)})"><path d="M6 0H150V22L144 28H0V6Z" fill="rgba(14,16,20,.9)" stroke="rgba(255,255,255,.25)" stroke-width=".8"/><path d="M11 13.2v-2a3 3 0 0 1 6 0v2" fill="none" stroke="#A9A6A0" stroke-width="1.5"/><rect x="9.6" y="13" width="8.8" height="6.4" fill="#A9A6A0"/><text class="ul-lk1" x="30" y="12">Teren niczyj</text><text class="ul-lk2" x="30" y="22">NIKT TU JESZCZE NIE DOTARŁ</text></g>`; }
      b += `<path class="ul-dim" d="${d}" fill="#050506"/></g>`;
      body += b;
    }
    // granice jak na mapie aren: jasne linie między pasami
    for (let L = 1; L < NL; L++) body += `<path class="ul-edge" d="${pd(B[L])}" fill="none" stroke="#f4f1ea" stroke-width="1.5" stroke-linejoin="round"/>`;
    const hiL = board ? S.focus : null;
    body += `<path class="ul-hi" id="${pre}Hi" d="${hiL !== null ? pd(B[hiL]) + pd([...B[hiL + 1]].reverse()).replace('M', 'L') + 'Z' : ''}" fill="none" stroke="#FFA51F" stroke-width="2.6" stroke-linejoin="round"/>`;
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
  }
  boardEl.addEventListener('click', e => { const b = e.target.closest('.ul-band'); if (b) openLevel(+b.dataset.l); });
  let railW = 0;
  new ResizeObserver(() => { const w = boardEl.clientHeight + 'x' + boardEl.clientWidth; if (w !== railW) { railW = w; if (typeof S !== 'undefined' && S.sel) renderRail(); } }).observe(boardEl);


  // ---------- pomocnicze (z dawnego stosu 3D) ----------
  const EARTH = ['#5e4937', '#51423a', '#483c34', '#3f352e', '#372e28', '#2e2622'];
  const EDGE_DIR = [];
  DIRS.forEach(([dq, dr]) => { const a = Math.atan2(1.5 * dr, SQ3 * (dq + dr / 2)); EDGE_DIR[((Math.round(a / (Math.PI / 3)) % 6) + 6) % 6] = [dq, dr]; });
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
    return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`;
  }
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hsh = (a, b) => { let x = Math.imul(a * 374761393 + b * 668265263, 1274126177); x ^= x >>> 13; return ((x >>> 0) % 10000) / 10000; };
  const tip = $('#tip'), mapWrap = $('#mapWrap');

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
    const el = $('#podium'), L = level2d();
    const top = podiumOf(L), key = L + JSON.stringify(top);
    if (key === podKey) return; podKey = key;
    el.innerHTML = top.length
      ? `<ol>${top.map((r, i) => `<li><span class="pd-e">${embSVG(r.c)}<b style="background:${RANKC[i]}">${i + 1}</b></span><span class="pd-t">${CLANS[r.c].tag}</span><span class="pd-p">${r.pts} pkt · ${r.n} ter.</span></li>`).join('')}</ol>`
      : `<div class="pd-lock"><svg viewBox="0 0 20 22" aria-hidden="true"><path d="M5 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="#e9e4dc" stroke-width="2.4"/><rect x="2" y="10" width="16" height="11" fill="#e9e4dc"/><rect x="9" y="13.5" width="2" height="4" fill="#15161a"/></svg><div><b>Teren niczyj</b><small>żaden klan tu jeszcze nie dotarł</small></div></div>`;
  }

  // przybliżenie mapy poziomu na telefonie: ZK px na jednostkę rysunku (heks ma promień 46 jednostek, więc ok. 40 px)
  const ZK = 1; let zoomL = null;
  function edges() {
    const w = $('#mapWrap'), b = $('#mapBox'), on = w.classList.contains('zoom');
    b.classList.toggle('more-l', on && w.scrollLeft > 4);
    b.classList.toggle('more-r', on && w.scrollLeft + w.clientWidth < w.scrollWidth - 4);
    b.classList.toggle('more-t', on && w.scrollTop > 4);
    b.classList.toggle('more-b', on && w.scrollTop + w.clientHeight < w.scrollHeight - 4);
  }
  // nazwa terenu mieści się w heksie: najpierw trochę mniejsze pismo, a dwa słowa, które się nie mieszczą, idą w dwie linijki;
  // wtedy heks nie ma ikony (kolor i tak mówi, czyj jest), żeby dwie linijki i punkty zmieściły się w heksie
  // (v11: wcześniej nazwa szła od krawędzi do krawędzi heksu albo była ściskana)
  function fitNames() {
    if (!map2d.getBoundingClientRect().width) return;
    const s = 46, MAX = s * 1.4 * AX * .92, NS = 'http://www.w3.org/2000/svg';
    const squeeze = (el, lim) => { if (el.getComputedTextLength() > lim) { el.setAttribute('textLength', lim.toFixed(1)); el.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } };
    map2d.querySelectorAll('.t2-name').forEach(el => {
      const full = el.dataset.full, g = el.parentNode, x = el.getAttribute('x'), y0 = +el.dataset.y;
      el.textContent = full; el.removeAttribute('textLength'); el.removeAttribute('lengthAdjust'); el.style.fontSize = ''; el.setAttribute('y', y0);
      g.classList.remove('two');
      let w = el.getComputedTextLength();
      if (w <= MAX) return;
      const fs = parseFloat(getComputedStyle(el).fontSize), words = full.split(' ');
      // dwie linijki tylko w heksie bez znaczników po bokach (pierwsza linijka wchodzi na ich wysokość)
      if (words.length > 1 && w * .86 > MAX && g.dataset.sl === '0') {
        let best = null;
        for (let i = 1; i < words.length; i++) {
          el.textContent = words.slice(0, i).join(' '); const a = el.getComputedTextLength();
          el.textContent = words.slice(i).join(' '); const b = el.getComputedTextLength();
          const k = Math.max(a, b) / MAX; if (!best || k < best.k) best = { i, k };
        }
        const f = fs * Math.max(.8, Math.min(.94, .94 / best.k));
        el.style.fontSize = f.toFixed(2) + 'px'; el.textContent = ''; el.setAttribute('y', (y0 - s * .32).toFixed(1));
        [words.slice(0, best.i).join(' '), words.slice(best.i).join(' ')].forEach((tx, j) => {
          const sp = document.createElementNS(NS, 'tspan'); sp.setAttribute('x', x); if (j) sp.setAttribute('dy', (f * 1.04).toFixed(1));
          sp.textContent = tx; el.appendChild(sp); squeeze(sp, MAX);
        });
        g.classList.add('two');
        return;
      }
      el.style.fontSize = (fs * Math.max(.84, MAX / w)).toFixed(2) + 'px';
      squeeze(el, MAX);
    });
  }
  if (document.fonts) document.fonts.ready.then(fitNames);
  function render2D() {
    const hexPts = hexA;
    const L = level2d(), s = 46, lv = LEVELS[L], me = S.me;
    const rr = rng(100 + L * 17);
    const cells = [];
    for (let r = -R2; r <= R2; r++)
      for (let q = Math.max(-R2, -r - R2); q <= Math.min(R2, -r + R2); q++)
        cells.push({ q, r, x: SQ3 * s * (q + r / 2) * AX, y: 1.5 * s * r, t: T(L, q, r), ob: obstAt(L, q, r) });
    const at = (q, r) => cells.find(c => c.q === q && c.r === r);
    const xw = SQ3 * s * (R2 + 0.5) * AX + 6, yh = 1.5 * s * R2 + s + 6 + WALL;
    const byType = {};
    cells.filter(c => c.ob).forEach(c => (byType[c.ob] = byType[c.ob] || []).push(c));
    const digsL = S.digs.filter(d => d.L === L), digCells = digsL.map(d => cells.find(c => c.q === d.q && c.r === d.r)).filter(Boolean);
    const cand = cells.filter(c => c.ob && digOk(L, c.q, c.r) && digFrom(L, c.q, c.r, me).length);
    const cen = list => [list.reduce((a, c) => a + c.x, 0) / list.length, list.reduce((a, c) => a + c.y, 0) / list.length];
    const hp = (c, k = 1.02) => hexPts(c.x, c.y, s * k);
    const f1 = v => v.toFixed(1);
    let defs = '', g = '';

    // bryły: skała, gruz, beton, kryształy, magma, las, miny (z reliefem)
    // malowany teren poziomu pod całą mapą; przeszkody to przyciemniona skała, tereny to płyty z tego samego terenu
    // v11: teren namalowany z zapasem, bo mapa wypełnia ekran o innym kształcie niż sama plansza
    const XW = xw * 1.3, YH = yh * 1.7;
    const bio = bioURL(L, Math.round(2 * XW), Math.round(2 * YH), 1.25, true), bioImg = `<image href="${bio}" x="${f1(-XW)}" y="${f1(-YH)}" width="${f1(2 * XW)}" height="${f1(2 * YH)}" preserveAspectRatio="none"/>`;
    g += bioImg + `<rect x="${f1(-XW)}" y="${f1(-YH)}" width="${f1(2 * XW)}" height="${f1(2 * YH)}" fill="#050403" opacity=".55"/>`;
    g += `<g filter="url(#nvF)">` + cells.filter(c => c.ob && SOLID.includes(kindOf(c.ob)))
      .map(c => `<polygon data-ob="${c.ob}" points="${hp(c, 1.035)}" fill="#010402" fill-opacity=".3"/>`).join('');
    // pęknięcia, kamyki, płyty betonu, pasy na grodziach
    cells.filter(c => c.ob).forEach(c => {
      const k = kindOf(c.ob);
      if (k === 'rubble') for (let i = 0; i < 7; i++) g += `<ellipse cx="${f1(c.x + (rr() - .5) * AX * s * 1.3)}" cy="${f1(c.y + (rr() - .5) * s * 1.2)}" rx="${f1(2 + rr() * 4)}" ry="${f1(1.5 + rr() * 3)}" fill="${['#9a8c7b', '#5b5148', '#b3a491'][i % 3]}" opacity=".7"/>`;
      if (k === 'concrete' || k === 'door') g += `<path d="M${f1(c.x - s * .87 * AX)} ${f1(c.y)}H${f1(c.x + s * .87 * AX)}M${f1(c.x)} ${f1(c.y - s)}V${f1(c.y + s)}" stroke="rgba(0,0,0,.28)" stroke-width="1.2"/>`;
      if (k === 'door') g += `<polygon points="${hp(c, .62)}" fill="url(#hazard)" stroke="#111" stroke-width="2"/>`;
      if (k === 'mines') for (let i = 0; i < 4; i++) { const x = c.x + (rr() - .5) * AX * s * 1.1, y = c.y + (rr() - .5) * s * 1.1; g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="4.2" fill="#2a2a24" stroke="#8b8a7c" stroke-width="1.2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="1.3" fill="#c9c3a6"/>`; }
      if (k !== 'rock' && k !== 'rubble' || rr() > 0.5) return;
      let x = c.x + (rr() - .5) * AX * s, y = c.y + (rr() - .5) * s, a = rr() * Math.PI * 2, d = `M${f1(x)} ${f1(y)}`;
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
        const bx = c.x + (rr() - .5) * AX * s * .95, by = c.y + (rr() - .15) * s * .55;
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
        const x = c.x + (rr() - .5) * AX * s * 1.2, y = c.y + (rr() - .5) * s * 1.1, z = s * (0.22 + rr() * 0.14);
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
        for (let k = 0; k < (O.faint ? 1 : 2); k++) { const a = rr() * Math.PI * 2; lines += jag(c.x, c.y, c.x + Math.cos(a) * s * .8 * AX, c.y + Math.sin(a) * s * .8) + ' '; }
      });
      g += `<g data-ob="${ty}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${O.faint ? .6 : 1}"><path d="${lines}" stroke="${O.glow}" stroke-width="3.4" filter="url(#glowF)"/><path d="${lines}" stroke="${O.hot}" stroke-width="1.1"/></g>`;
      if (list.length === 1 && !O.faint) { const c = list[0]; g += `<circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="${s * .42}" fill="${O.glow}" opacity=".55" filter="url(#glowF)"/><circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="${s * .2}" fill="${O.hot}"/>`; }
    });
    g += `</g>`; // koniec warstwy noktowizora
    // podpisy przeszkód
    // v11: podpis szuka miejsca, w którym nie wchodzi na tereny, pola do kopania ani inne podpisy
    // (kandydaci: heksy przeszkody i ich sąsiedzi bez terenu, na środku, wyżej i niżej); bliżej środka przeszkody lepiej
    const labels = [];
    const baseTy = M.base[L === 0 ? 0 : 1];
    const block = cells.filter(c => c.t || cand.includes(c) || digCells.includes(c)), taken = [];
    // kadr mapy (jak niżej przy viewBox): podpis poza nim byłby ucięty albo niewidoczny
    const bx0 = Math.min(...block.map(c => c.x)) - s * 1.1, bx1 = Math.max(...block.map(c => c.x)) + s * 1.1;
    const by0 = Math.min(...block.map(c => c.y)) - s * 1.1, by1 = Math.max(...block.map(c => c.y)) + s * 1.1;
    const hits = (x, y, txt, two) => {
      const hw = (two ? Math.max(...txt.split(' ').map(w => w.length)) * 4.4 : txt.length * 5.6) + 6;
      const x0 = x - hw, x1 = x + hw, y0 = y - (two ? 17 : 13), y1 = y + (two ? 21 : 5), rr2 = (s * .8) ** 2;
      let n = 0;
      block.forEach(c => { const dx = Math.max(x0 - c.x, 0, c.x - x1) / AX, dy = Math.max(y0 - c.y, 0, c.y - y1); if (dx * dx + dy * dy < rr2) n++; });
      taken.forEach(r => { if (!(x1 < r[0] || x0 > r[1] || y1 < r[2] || y0 > r[3])) n += 2; });
      if (x0 < bx0 || x1 > bx1 || y0 < by0 || y1 > by1) n += 3;
      return { n, r: [x0, x1, y0, y1] };
    };
    const place = (pts, cx, cy, txt, one) => {
      let best = null;
      const tryAt = (x, y, two) => { const h = hits(x, y, txt, two), cost = h.n * 100 + Math.hypot(x - cx, y - cy) / s + (two ? .6 : 0); if (!best || cost < best.cost) best = { x, y, cost, r: h.r, two }; };
      pts.forEach(([x, y]) => tryAt(x, y, false));
      // nigdzie czysto w jednej linijce: dwa słowa w dwóch linijkach, ciaśniej (np. przeszkoda z jednego heksu otoczona terenami)
      if (best.cost >= 100 && txt.includes(' ')) { if (one) tryAt(one[0], one[1] - 4, true); pts.forEach(([x, y]) => tryAt(x, y - 4, true)); }
      taken.push(best.r);
      if (best.two) { const [a, ...b] = txt.split(' '); labels.push([best.x, best.y, a, 1], [best.x, best.y + 16, b.join(' '), 1]); }
      else labels.push([best.x, best.y, txt]);
    };
    Object.entries(byType).forEach(([ty, list]) => {
      if (ty === baseTy) return;
      const [x, y] = cen(list), k = kindOf(ty), flat = ['water', 'pit'].includes(k);
      const dy0 = k === 'crystal' ? s * .62 : k === 'mines' ? s * .45 : 4;
      const near = new Set(list);
      for (let i = 0; i < 2; i++) [...near].forEach(c => DIRS.forEach(([dq, dr]) => { const n = at(c.q + dq, c.r + dr); if (n && !n.t && !block.includes(n)) near.add(n); }));
      const pts = [];
      if (flat) pts.push([x, y + 4]);
      near.forEach(c => [dy0, -s * .5, s * .55].forEach(d => pts.push([c.x, c.y + d])));
      place(pts, x, y + dy0, OBST[ty].name.toUpperCase(), list.length === 1 ? [list[0].x, list[0].y] : null);
    });
    const rocky = cells.filter(c => c.ob === baseTy && hd(c.q, c.r) <= R && !cand.includes(c) && !digCells.includes(c));
    if (rocky.length) {
      const sc = c => DIRS.filter(([dq, dr]) => { const n = at(c.q + dq, c.r + dr); return n && n.ob === baseTy; }).length;
      const top = Math.max(...rocky.map(sc)), best = rocky.filter(c => sc(c) >= top - 1);
      place(best.map(c => [c.x, c.y + 4]), best[0].x, best[0].y, OBST[baseTy].name.toUpperCase());
    }

    // tereny: płyty z cieniem
    const tc = cells.filter(c => c.t);
    defs += `<clipPath id="tilesC">${tc.map(c => `<polygon points="${hexPts(c.x, c.y, s * .94)}"/>`).join('')}</clipPath>`;
    // v12: bryły: cień, boki z ziemi (jaśniejszy lewy, ciemniejszy prawy) i opaska w kolorze właściciela pod krawędzią
    g += `<g fill="rgba(0,0,0,.55)">${tc.map(c => `<polygon points="${hexPts(c.x + 5, c.y + WALL + 5, s * .93)}"/>`).join('')}</g>`;
    {
      const V = (c, i) => { const a = (60 * i - 30) * Math.PI / 180; return [c.x + s * .92 * AX * Math.cos(a), c.y + s * .92 * Math.sin(a)]; };
      const quad = (p, q, d0, d1) => [[p[0], p[1] + d0], [q[0], q[1] + d0], [q[0], q[1] + d1], [p[0], p[1] + d1]].map(v => f1(v[0]) + ',' + f1(v[1])).join(' ');
      let w = '';
      tc.forEach(c => {
        const t = c.t, ex = explored(t), col = !ex ? null : t.owner !== null ? CLANS[t.owner].color : t.bot !== null ? BOTS[t.bot].color : null;
        const v1 = V(c, 1), v2 = V(c, 2), v3 = V(c, 3), e = EARTH[Math.min(t.L, EARTH.length - 1)];
        w += `<polygon points="${quad(v2, v3, 0, WALL)}" fill="${shade(e, 1.05)}"/><polygon points="${quad(v1, v2, 0, WALL)}" fill="${shade(e, .62)}"/>`;
        if (col) w += `<polygon points="${quad(v2, v3, 0, 3.2)}" fill="${shade(col, .9)}"/><polygon points="${quad(v1, v2, 0, 3.2)}" fill="${shade(col, .62)}"/>`;
        w += `<path d="M${f1(v1[0])} ${f1(v1[1] + WALL)}L${f1(v2[0])} ${f1(v2[1] + WALL)}L${f1(v3[0])} ${f1(v3[1] + WALL)}" fill="none" stroke="rgba(0,0,0,.6)" stroke-width="1.2"/>`;
        for (let k = 0; k < 3; k++) { const f = .2 + k * .3, y = 5 + hsh(c.q * 7 + k, c.r) * (WALL - 7); w += `<path d="M${f1(v3[0] + (v2[0] - v3[0]) * f)} ${f1(v3[1] + (v2[1] - v3[1]) * f + y)}h${f1(3 + hsh(k, c.q) * 4)}" stroke="rgba(0,0,0,.35)" stroke-width="1.4"/>`; }
      });
      g += `<g class="walls">${w}</g>`;
    }
    g += `<g clip-path="url(#tilesC)">${bioImg}</g>`;
    let ordL = '';
    tc.forEach(c => {
      const t = c.t, ex = explored(t), o = t.owner !== null ? CLANS[t.owner] : null, bt = ex && t.bot !== null ? BOTS[t.bot] : null;
      const ink = !ex ? '#8f897f' : o || bt ? '#111' : '#f4f1ea';
      const pts = hexPts(c.x, c.y, s * .92), sel = t === S.sel;
      const tcol = o ? o.color : bt ? bt.color : null;
      // v11: znaczniki w dwóch gniazdach po bokach ikony (nie na kodzie terenu): z lewej przejście w dół, z prawej w górę,
      // walka i budynek trafiają do wolnego gniazda
      const slot = { l: passOf(t) ? 'dn' : null, r: up(t) ? 'up' : null }, SX = { l: c.x - s * .57 * AX, r: c.x + s * .57 * AX }, SY = c.y - s * .26;
      const take = k => { for (const p of ['r', 'l']) if (!slot[p]) { slot[p] = k; return p; } return null; };
      // (bez ⚔ na celu walki: cel i tak ma pulsującą obwódkę i strzałkę ataku)
      const bldS = t.build ? take('bld') : null;
      // v12: rozkaz Twojego klanu na tym terenie
      const od = S.replay === null ? S.orders.find(o => o.c === me && o.t === t) : null, odS = od ? take('ord') : null;
      const free = !slot.l ? 'l' : !slot.r ? 'r' : '';
      let h = `<g class="t2${!o && !bt && ex ? ' nt' : ''}" data-k="${t.key}" data-x="${f1(c.x)}" data-y="${f1(c.y)}" data-free="${free}" data-sl="${(slot.l ? 1 : 0) + (slot.r ? 1 : 0)}"><polygon points="${pts}" fill="${!ex ? FOG : tcol || '#14120f'}" fill-opacity="${!ex ? .9 : o ? .93 : bt ? .88 : .84}"/>`;
      if (bt) h += `<polygon points="${pts}" fill="url(#hatch)"/>`;
      if (!o) h += `<polygon points="${hexPts(c.x, c.y, s * .84)}" fill="none" stroke="rgba(${bt ? '0,0,0,.35' : '255,255,255,' + (ex ? .3 : .12)})"${bt ? '' : ' stroke-dasharray="4 3"'}/>`;
      if (!ex) h += `<text class="t2-q" x="${c.x}" y="${c.y + 9}">?</text><text class="t2-code" x="${c.x}" y="${f1(c.y - s * .5)}" fill="${ink}">${code(t)}</text>`;
      else {
        h += `<text class="t2-code" x="${c.x}" y="${f1(c.y - s * .5)}" fill="${ink}">${code(t)}</text>`;
        h += '<g class="t2-ico">';
        if (o) h += embNest(t.owner, c.x - 13, c.y - s * .48, 26);
        else if (bt) h += `<circle cx="${c.x}" cy="${f1(c.y - s * .13)}" r="12" fill="#eee8df" stroke="${bt.color}" stroke-width="2.5"/><svg x="${c.x - 9}" y="${f1(c.y - s * .13 - 9)}" width="18" height="18" viewBox="0 0 512 512"><path fill="#151515" d="${ICON[bt.icon] || ''}"/></svg>`;
        else if (t.crate) h += `<svg x="${c.x - 12}" y="${f1(c.y - s * .42)}" width="24" height="24" viewBox="0 0 512 512"><path fill="#e0a43a" stroke="#0b0b0d" stroke-width="36" paint-order="stroke" d="${ICON['wooden-crate']}"/></svg>`;
        else h += `<circle cx="${c.x}" cy="${f1(c.y - s * .12)}" r="4" fill="none" stroke="${ink}" stroke-opacity=".5"/>`;
        h += '</g>';
        h += `<text class="t2-name" x="${c.x}" y="${f1(c.y + s * .34)}" data-y="${f1(c.y + s * .34)}" fill="${ink}" data-full="${t.name}">${t.name}</text>`;
        const hasOre = t.ore !== null;
        h += `<g class="t2-ft"><text class="t2-pts" x="${f1(c.x + (hasOre ? 1 : 0))}" y="${f1(c.y + s * .62)}" fill="${ink}"${hasOre ? ' style="text-anchor:end"' : ''}>${t.pts} pkt</text>`;
        if (hasOre) { const O = ORES[t.ore]; h += `<g class="t2-oreb"><rect x="${f1(c.x + 4)}" y="${f1(c.y + s * .62 - 10)}" width="20" height="13" fill="${O.color}" stroke="rgba(0,0,0,.6)"/><text class="t2-ore" x="${f1(c.x + 14)}" y="${f1(c.y + s * .62)}" fill="${O.ink}">${O.sym}</text></g>`; }
        h += '</g>';
      }
      // przejścia: ikona szybu / schodów / drabiny z kierunkiem
      // przejścia: otwór szybu z drabiną w górnym rogu płyty, strzałka mówi w którą stronę
      const yb = SY;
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
        const v = i => { const a = (60 * i - 30) * Math.PI / 180; return [c.x + s * .84 * AX * Math.cos(a), c.y + s * .84 * Math.sin(a)]; };
        let d = '';
        for (let i = 0; i < 6; i++) { const [dq, dr] = EDGE_DIR[i], n = T(L, t.q + dq, t.r + dr); if (n && n.owner === t.owner) continue; const [x1, y1] = v(i), [x2, y2] = v((i + 1) % 6); d += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`; }
        if (d) h += `<path d="${d}" stroke="rgba(0,0,0,.35)" stroke-width="5" stroke-linecap="round"/><path d="${d}" stroke="${shade(o.color, 1.5)}" stroke-width="2.4" stroke-linecap="round"/>`;
      }
      if (t.build) h += bldBadge(t.build, bldS ? SX[bldS] : c.x + s * .5, bldS ? SY : c.y + s * .14);
      if (sel) h += `<polygon points="${hexPts(c.x, c.y, s * .97)}" fill="none" stroke="#FFA51F" stroke-width="4"/>`;
      if (passOf(t)) h += badge(passOf(t), SX.l, true);
      if (up(t)) h += badge(passOf(up(t)), SX.r, false);
      if (od) ordL += ordBadge(od, t, c.x, odS ? SY : c.y + s * .14, odS);
      g += h + '</g>';
    });
    g += digSVG(L, cells, cand, digsL, s);
    g += labels.map(([x, y, t, two]) => `<text class="ob-l${two ? ' ob-l2' : ''}" x="${f1(x)}" y="${f1(y)}">${t}</text>`).join('');
    // walki: strzałka ataku, pulsujący cel, ostrzał w trwającej walce
    const P2 = t => [SQ3 * s * (t.q + t.r / 2) * AX, 1.5 * s * t.r];
    const STAR = 'M0 -7L1.6 -1.6L7 0L1.6 1.6L0 7L-1.6 1.6L-7 0L-1.6 -1.6Z';
    const bPath = b => {
      const [x1, y1] = P2(b.from), [x2, y2] = P2(b.t);
      if (b.dir === 'bok') {
        // v11: krótka łukowata strzałka przez wspólną krawędź, od brzegu źródła do brzegu celu; nie przekreśla nazw
        const L0 = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L0, uy = (y2 - y1) / L0;
        const ax = x1 + ux * L0 * .3, ay = y1 + uy * L0 * .3, zx = x2 - ux * L0 * .29, zy = y2 - uy * L0 * .29, k = L0 * .12;
        return { d: `M${f1(ax)} ${f1(ay)}Q${f1((ax + zx) / 2 - uy * k)} ${f1((ay + zy) / 2 + ux * k)} ${f1(zx)} ${f1(zy)}` };
      }
      // w pionie: z góry do ikony przejścia na celu albo od ikony przejścia na źródle w górę
      const yb = s * .26, onT = b.t.L === L;
      if (onT) { const bx = x2 + (b.dir === 'gora' ? s * .57 * AX : -s * .57 * AX); return { d: `M${f1(bx)} ${f1(y2 - yb - s * .78)}L${f1(bx)} ${f1(y2 - yb - 15)}`, lab: [bx, y2 - yb - s * .86, 'z ' + lvName(b.from.L)] }; }
      const bx = x1 + (b.dir === 'gora' ? -s * .57 * AX : s * .57 * AX);
      return { d: `M${f1(bx)} ${f1(y1 - yb - 13)}L${f1(bx)} ${f1(y1 - yb - s * .78)}`, lab: [bx, y1 - yb - s * .86, 'na ' + lvName(b.t.L)] };
    };
    let bt2 = '';
    S.battles.forEach((b, idx) => {
      if (S.replay !== null || (b.t.L !== L && b.from.L !== L) || (S.fx && S.fx.b === b)) return;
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
    g += ordL; // znaczniki rozkazów nad płytami i strzałkami, żeby nic ich nie przykryło
    // droga do celu (odcinki na tym poziomie)
    if (S.path && S.path.length > 1) {
      const pos = t => [SQ3 * s * (t.q + t.r / 2) * AX, 1.5 * s * t.r];
      let d = '';
      for (let i = 1; i < S.path.length; i++) {
        const a = S.path[i - 1], b = S.path[i];
        if (a.L === L && b.L === L) { const [x1, y1] = pos(a), [x2, y2] = pos(b); d += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`; }
      }
      const col = CLANS[me].color;
      g += `<path d="${d}" fill="none" stroke="rgba(0,0,0,.6)" stroke-width="8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
      S.path.filter(p => p.L === L).forEach(p => { const [x, y] = pos(p); g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="#0e0f12" stroke="${col}" stroke-width="2.5"/>`; });
    }
    // kadr tylko na tereny tego poziomu, żeby heksy były jak największe (v11: na każdym ekranie, potem kadr rośnie do kształtu ekranu)
    let vb = [-xw, -yh, 2 * xw, 2 * yh];
    {
      const tc = cells.filter(c => c.t || cand.includes(c) || digCells.includes(c)), pad = s * 1.2;
      let x0 = Math.min(...tc.map(c => c.x)) - pad, x1 = Math.max(...tc.map(c => c.x)) + pad;
      let y0 = Math.min(...tc.map(c => c.y)) - pad, y1 = Math.max(...tc.map(c => c.y)) + pad;
      const w = x1 - x0, h = y1 - y0;
      if (h < w * .8) { const d = (w * .8 - h) / 2; y0 -= d; y1 += d; }
      vb = [x0, y0, w, y1 - y0];
    }
    // v11: mapa wypełnia cały środek ekranu; kadr rośnie do kształtu ekranu (w granicach terenu), żeby nie było czarnych pasów
    {
      const wr = $('#mapWrap'), cw = wr.clientWidth, ch = wr.clientHeight;
      if (cw && ch) {
        const zk = touchMap() && S.zoom ? ZK : 0;
        let tw = zk ? cw / zk : vb[2], th = zk ? ch / zk : vb[3];
        if (!zk) { if (vb[2] / vb[3] > cw / ch) th = vb[2] * ch / cw; else tw = vb[3] * cw / ch; }
        const grow = (a, len, t, lo, hi) => { if (len >= t) return [a, len]; t = Math.min(t, hi - lo); let n = a - (t - len) / 2; n = Math.max(lo, Math.min(n, hi - t)); return [n, t]; };
        [vb[0], vb[2]] = grow(vb[0], vb[2], tw, -XW, XW);
        [vb[1], vb[3]] = grow(vb[1], vb[3], th, -YH, YH);
      }
    }
    map2d.setAttribute('viewBox', vb.map(f1).join(' '));
    map2d.innerHTML = `<defs>${defs}</defs>${g}`;
    // telefon: heksy w czytelnej wielkości (mapa szersza niż ekran, przesuwa się palcem w bok), albo cała mapa na szerokość
    requestAnimationFrame(fitNames);
    const zoom = touchMap() && S.zoom, wrap = $('#mapWrap');
    wrap.classList.toggle('zoom', zoom);
    $('#zoomBtn').innerHTML = zoom ? '<i class="zi-out"></i>Cała mapa' : '<i class="zi-in"></i>Przybliż';
    $('#zoomBtn').setAttribute('aria-pressed', String(!zoom));
    if (zoom) {
      map2d.style.width = Math.round(vb[2] * ZK) + 'px'; map2d.style.height = Math.round(vb[3] * ZK) + 'px';
      if (zoomL !== L) {
        const sc = cells.find(c => c.t && c.t === S.sel), cx = sc ? sc.x : vb[0] + vb[2] / 2, cy = sc ? sc.y : vb[1] + vb[3] / 2;
        requestAnimationFrame(() => { if (!wrap.clientWidth) return; wrap.scrollLeft = (cx - vb[0]) * ZK - wrap.clientWidth / 2; wrap.scrollTop = (cy - vb[1]) * ZK - wrap.clientHeight / 2; zoomL = L; edges(); });
      } else requestAnimationFrame(edges);
    } else { map2d.style.width = map2d.style.height = ''; zoomL = null; edges(); }
    renderPodium();
  }
  $('#mapWrap').addEventListener('scroll', edges, { passive: true });
  $('#zoomBtn').addEventListener('click', () => { S.zoom = !S.zoom; zoomL = null; render2D(); });
  map2d.addEventListener('click', e => {
    const dg = e.target.closest('[data-dig]');
    if (dg) { const [q, r] = dg.dataset.dig.split(',').map(Number); return selectDig(level2d(), q, r); }
    const el = e.target.closest('[data-k]'); if (el) select(tiles.get(el.dataset.k));
  });
  map2d.addEventListener('mousemove', e => {
    if (matchMedia('(hover: none)').matches) return;
    const r = mapWrap.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    const k = e.target.closest('[data-k]'), ob = e.target.closest('[data-ob]'), dg = e.target.closest('[data-dig]');
    if (dg) {
      const [q, r] = dg.dataset.dig.split(',').map(Number), d = digAt(level2d(), q, r);
      tip.innerHTML = d ? `<b>${CLANS[d.c].tag} kopią nową komorę</b> · jeszcze ${d.left} ${plural(d.left, 'dzień', 'dni', 'dni')}` : `<b>Kop tutaj</b> · nic tu nie ma, komora będzie Wasza bez walki`;
    } else if (k) {
      const t = tiles.get(k.dataset.k), ex = explored(t);
      tip.innerHTML = `<span class="mono">${code(t)}</span>${ex ? t.name : 'nieodkryty'} · ${!ex ? '?' : t.owner !== null ? CLANS[t.owner].name : t.bot !== null ? BOTS[t.bot].name + ' (boty)' : 'wolny'}${passOf(t) ? ' · ▼ ' + passOf(t).name.toLowerCase() : ''}${up(t) ? ' · ▲ ' + passOf(up(t)).name.toLowerCase() : ''}`;
    } else if (ob) {
      const O = OBST[ob.dataset.ob];
      tip.innerHTML = `<b>${O.name}</b> · ${O.what}`;
    } else { tip.hidden = true; return; }
    tip.style.left = mx + 'px'; tip.style.top = my + 'px'; tip.hidden = false;
  });
  map2d.addEventListener('mouseleave', () => { tip.hidden = true; });


  // ---------- kopanie nowych komór i budowa w nich ----------
  // Lita skała, gruz i las przy Waszym terenie: tam nic nie ma i nikt tego nie zajmował, więc kto wykopie komorę, ten ją ma.
  const DIGK = ['rock', 'rubble', 'forest'];
  const DIGV = { rock: 'Wykucie komory w skale', rubble: 'Rozkopanie gruzu i postawienie obudowy', forest: 'Wykarczowanie lasu i okopanie się' };
  const digAt = (L, q, r) => S.digs.find(d => d.L === L && d.q === q && d.r === r) || null;
  const digOk = (L, q, r) => { if (hd(q, r) > R2 || T(L, q, r) || digAt(L, q, r)) return false; const o = obstAt(L, q, r); return !!o && DIGK.includes(OBST[o].kind); };
  const digFrom = (L, q, r, c) => DIRS.map(([a, b]) => T(L, q + a, r + b)).filter(n => n && n.owner === c);
  const digDays = L => 1 + Math.floor(L / 2); // im głębiej, tym twardsza skała
  const BUILDS = [
    { name: 'Umocnienia', icon: 'stone-wall', days: 1, eff: '+2 obrony: obrońcy startują za murem z belek i worków', apply: t => { t.def += 2; } },
    { name: 'Magazyn urobku', icon: 'locked-chest', days: 2, eff: '+3 pkt dziennie za składowany urobek', apply: t => { t.pts += 3; } },
    { name: 'Nasłuch', icon: 'radar-sweep', days: 1, eff: 'geofony w ścianach: wiecie dzień wcześniej, kto kopie w Waszą stronę' },
    { name: 'Kwatera', icon: 'bunk-beds', days: 2, eff: 'w walkach obok odradzacie się tutaj, a nie na powierzchni' },
  ];
  const icoAt = (n, x, y, w, fill = '#f1e7d6') => `<svg x="${(x - w / 2).toFixed(1)}" y="${(y - w / 2).toFixed(1)}" width="${w}" height="${w}" viewBox="0 0 512 512"><path fill="${fill}" stroke="#0b0b0d" stroke-width="34" paint-order="stroke" d="${ICON[n] || ''}"/></svg>`;
  const bldBadge = (b, x, y) => `<g class="bld2${b.done ? '' : ' wip'}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="#17130e" stroke="${b.done ? '#d9b061' : '#8a8f99'}" stroke-width="2"${b.done ? '' : ' stroke-dasharray="3 2"'}/>${icoAt(BUILDS[b.id].icon, x, y, 14, b.done ? '#f3d58e' : '#b8b2a8')}</g>`;
  // v12: znacznik rozkazu na płycie: rodzaj (ikona w kolorze) i skład
  const ORDC = { atak: '#FFA51F', wyprawa: '#FFA51F', obrona: '#5cb8ff', warta: '#b5e05a' };
  const ORDI = {
    atak: '<path d="M3 3.5l4 3.5-4 3.5M7.5 3.5l4 3.5-4 3.5" fill="none" stroke="#111" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    obrona: '<path d="M7 1.8l4.8 1.9v3.4c0 2.9-2.1 4.8-4.8 6.1-2.7-1.3-4.8-3.2-4.8-6.1V3.7z" fill="#111"/>',
    warta: '<path d="M1.4 7c1.6-2.9 3.4-4.2 5.6-4.2s4 1.3 5.6 4.2c-1.6 2.9-3.4 4.2-5.6 4.2S3 9.9 1.4 7z" fill="#111"/><circle cx="7" cy="7" r="2" fill="' + '#b5e05a' + '"/>' };
  ORDI.wyprawa = ORDI.atak;
  // obok ikony terenu (z prawej albo z lewej, w wolnym gnieździe); bez gniazda pod ikoną
  function ordBadge(o, t, cx, y, side) {
    const col = ORDC[o.kind], full = o.squad.length >= o.need, w = 19 + (String(o.squad.length).length + String(o.need).length + 1) * 6.4;
    const x0 = side === 'r' ? cx + 15 : side === 'l' ? cx - 15 - w : cx - w / 2, y0 = y - 8.5, f = v => v.toFixed(1);
    return `<g class="ord2${full ? '' : ' part'}" data-k="${t.key}"><rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="17" fill="#0d0f13" stroke="${col}" stroke-width="1.6"/>`
      + `<rect x="${f(x0 + 1.4)}" y="${f(y0 + 1.4)}" width="14.2" height="14.2" fill="${col}"/><g transform="translate(${f(x0 + 1.6)} ${f(y0 + 1.6)}) scale(.97)">${ORDI[o.kind]}</g>`
      + `<text class="ord-n" x="${f(x0 + 16 + (w - 16) / 2)}" y="${f(y + 4.4)}" fill="${full ? '#fff' : col}">${o.squad.length}/${o.need}</text></g>`;
  }
  function makeChamber(L, q, r, c) {
    const i = Math.max(0, ...levelTiles(L).map(t => t.i)) + 1;
    const t = { L, q, r, i, key: K(L, q, r), owner: c, bot: null, ore: null, pts: LEVELS[L].tok, held: 0, def: 0, name: 'Nowa komora', dug: true, build: null };
    // przy kopaniu czasem trafia się na żyłę rudy
    const ok = ORES.map((_, k) => k).filter(k => ORES[k].levels.includes(L));
    if (ok.length && hsh(q * 7 + L + 3, r * 13 + c) < .45) { t.ore = ok[Math.floor(hsh(q + 11, r + L) * ok.length)]; t.pts += ORES[t.ore].pts; }
    tiles.set(t.key, t); all.push(t);
    return t;
  }
  function digSVG(L, cells, cand, digsL, s) {
    const hexPts = hexA;
    const f1 = v => v.toFixed(1), me = S.me, on = c => S.dig && S.dig.L === L && S.dig.q === c.q && S.dig.r === c.r;
    let g = '';
    cand.forEach(c => {
      const sel = on(c), col = CLANS[me].color;
      g += `<g class="dg" data-dig="${c.q},${c.r}"><polygon points="${hexPts(c.x, c.y, s * .9)}" fill="rgba(12,9,6,.5)" stroke="${sel ? '#FFA51F' : col}" stroke-width="${sel ? 3.5 : 2.2}"${sel ? '' : ' stroke-dasharray="7 5"'}/>`
        + icoAt('war-pick', c.x, c.y - s * .14, 24) + `<text class="dg-t" x="${f1(c.x)}" y="${f1(c.y + s * .45)}">KOP</text></g>`;
    });
    digsL.forEach(d => {
      const c = cells.find(x => x.q === d.q && x.r === d.r); if (!c) return;
      const col = CLANS[d.c].color, p = 1 - d.left / d.days, sel = on(c), w = s * 1.0;
      g += `<g class="dg busy" data-dig="${d.q},${d.r}"><polygon points="${hexPts(c.x, c.y, s * .9)}" fill="${col}" fill-opacity=".3"/><polygon points="${hexPts(c.x, c.y, s * .9)}" fill="url(#hatch)" opacity=".55"/>`
        + `<polygon points="${hexPts(c.x, c.y, s * .9)}" fill="none" stroke="${sel ? '#FFA51F' : col}" stroke-width="${sel ? 3.5 : 2.6}"/>`
        + embNest(d.c, c.x - 11, c.y - s * .62, 22) + icoAt('war-pick', c.x, c.y + s * .02, 20)
        + `<text class="dg-t" x="${f1(c.x)}" y="${f1(c.y + s * .4)}">KOPIĄ</text>`
        + `<rect x="${f1(c.x - w / 2)}" y="${f1(c.y + s * .52)}" width="${f1(w)}" height="6" rx="3" fill="rgba(0,0,0,.7)"/><rect x="${f1(c.x - w / 2)}" y="${f1(c.y + s * .52)}" width="${f1(Math.max(6, w * p))}" height="6" rx="3" fill="${col}"/></g>`;
    });
    return g;
  }
  function selectDig(L, q, r) { S.dig = { L, q, r }; S.focus = L; renderAll(); openSheet(); }
  function renderDigCard() {
    const { L, q, r } = S.dig, d = digAt(L, q, r), ob = obstAt(L, q, r), O = ob ? OBST[ob] : null, lv = LEVELS[L], me = S.me, mc = CLANS[me];
    S.path = null;
    const days = digDays(L), from = digFrom(L, q, r, me), dl = n => `${n} ${plural(n, 'dzień', 'dni', 'dni')}`;
    let h = `<div class="c-code">${L === 0 ? 'powierzchnia' : 'poziom −' + L} · ${lv.name.toLowerCase()} · poza mapą terenów</div>
      <div class="c-name">${d ? 'Nowa komora' : O ? O.name : 'Lita skała'}</div>
      <div class="c-meta">${L === 0 ? 'Na powierzchni' : `<b>${lv.depth} m</b> pod ziemią`} · po wykopaniu <b>${lv.tok} pkt</b> dziennie, ze złożem więcej</div>
      <div class="dig-hero">${icoSVG('war-pick')}<div><b>Tu nic nie ma.</b> Nikt tego nie zajmował, bo nie było czego: ${O ? O.what.split(';')[0] : 'lita skała'}. Kto wykopie tu komorę, ten ją ma, bez walki.</div></div>`;
    if (d) {
      const dc = CLANS[d.c], p = Math.round((1 - d.left / d.days) * 100), mine = d.c === me, nearMe = digFrom(L, q, r, me).length > 0;
      h += `<div class="blk"><h4>${mine ? 'Kopiecie' : dc.tag + ' kopią'} <span class="pct">${p}%</span></h4><div class="prog"><i style="width:${p}%;background:${dc.color}"></i></div>
        <p>${mine ? `Zostało ${dl(d.left)}. Kopie się zmianami po kilku graczy, w oknie walk.` : `${dc.tag} skończą za ${dl(d.left)}. Wtedy komora będzie ich${nearMe ? ', a Wy będziecie mieli ich za ścianą' : ''}.`}</p>
        ${mine ? '<button class="go" data-act="digdone">Symuluj: komora wykopana</button>'
          : nearMe ? `<p class="note">Wasz teren jest obok. Możecie wpaść im w wyrobisko, zanim skończą, i zasypać chodnik.</p><button class="go ghost" data-act="digstop">Symuluj: zasypujecie im wyrobisko</button>` : ''}</div>`;
    } else if (from.length) {
      const near = [...new Set(DIRS.map(([a, b]) => T(L, q + a, r + b)).filter(n => n && n.owner !== null && n.owner !== me).map(n => n.owner))];
      h += `<div class="blk"><h4>Kopanie · ${mc.tag}</h4>
        <p>Wejście z ${from.map(n => `<a class="lnk2" data-k="${n.key}">${code(n)} ${n.name}</a>`).join(', ')}. ${DIGV[O ? O.kind : 'rock']}: <b>${dl(days)}</b>${L >= 2 ? ', głębiej skała jest twardsza' : ''}.</p>
        <p class="note">W grze: mecz kopania bez przeciwnika. Drużyna ma 15 minut na wydrążenie komnaty; czego nie wykopie, kopie następnego dnia.</p>
        ${near.length ? `<p class="note warn">Nowa komora będzie graniczyć z ${near.map(c => sw(c)).join(' ')}: będą mogli Was z niej zaatakować z boku.</p>` : ''}
        <button class="go" data-act="dig">Zacznij kopać</button></div>`;
    } else h += `<div class="blk"><p class="note">Żeby tu kopać, trzeba trzymać teren obok.</p></div>`;
    $('#card').innerHTML = h;
  }
  function buildHTML(t) {
    const mine = t.owner === S.me, b = t.build, B = b ? BUILDS[b.id] : null, dl = n => `${n} ${plural(n, 'dzień', 'dni', 'dni')}`;
    if (!mine) return b && b.done ? `<div class="built">${icoSVG(B.icon)}<div><b>${B.name}</b> · komorę wykopali ${CLANS[t.owner].tag}. ${B.eff}.</div></div>`
      : `<div class="built dim">${icoSVG('war-pick')}<div>Komorę wykopali ${CLANS[t.owner].tag}${b ? `; budują: ${B.name.toLowerCase()}` : ''}.</div></div>`;
    if (!b) return `<div class="blk"><h4>Budowa · pusta komora</h4><p class="note">Komora jest wykopana i pusta. Postawcie w niej jedną rzecz:</p>
      <div class="builds">${BUILDS.map((x, i) => `<button class="bld" data-act="build" data-i="${i}">${icoSVG(x.icon)}<span><b>${x.name}</b><small>${x.eff}</small></span><em>${dl(x.days)}</em></button>`).join('')}</div></div>`;
    if (!b.done) { const p = Math.round((1 - b.left / B.days) * 100); return `<div class="blk"><h4>Budowa · ${B.name} <span class="pct">${p}%</span></h4><div class="prog"><i style="width:${p}%"></i></div><p>Zostało ${dl(b.left)}. ${B.eff}.</p><button class="go" data-act="builddone">Symuluj: gotowe</button></div>`; }
    return `<div class="built">${icoSVG(B.icon)}<div><b>${B.name}</b> · ${B.eff}.</div></div>`;
  }
  // wpis w kronice (z godziną gry); ważne dla Twojego klanu wyskakują też jako powiadomienie
  function say(html, t, kind) {
    const l = { at: S.now, isNew: true, html, k: t ? t.key : null };
    S.log.unshift(l);
    if (kind !== 'quiet') showToast(l, kind);
    return l;
  }
  function startDig() {
    const { L, q, r } = S.dig, days = digDays(L);
    S.digs.push({ c: S.me, L, q, r, days, left: days });
    say(`<b>${CLANS[S.me].tag}</b> zaczęli kopać nową komorę na ${lvName(L)} · ${LEVELS[L].name}, ${days} ${plural(days, 'dzień', 'dni', 'dni')}.`);
    renderAll();
  }
  function finishDig(d) {
    if (!d) return;
    S.digs = S.digs.filter(x => x !== d);
    const t = makeChamber(d.L, d.q, d.r, d.c);
    say(`<b>${CLANS[d.c].tag}</b> wykopali nową komorę ${code(t)} na ${lvName(d.L)}. Nikt jej nie zajmował, bo wcześniej nic tu nie było.${t.ore !== null ? ` Przy kopaniu trafili na złoże: ${ORES[t.ore].name.toLowerCase()}.` : ''}`);
    S.flash.set(t.key, performance.now());
    if (S.dig && S.dig.L === d.L && S.dig.q === d.q && S.dig.r === d.r) { S.dig = null; S.sel = t; }
    renderAll();
  }
  function stopDig(d) {
    if (!d) return;
    S.digs = S.digs.filter(x => x !== d);
    say(`<b>${CLANS[S.me].tag}</b> wpadli w wyrobisko ${CLANS[d.c].tag} na ${lvName(d.L)} i zasypali chodnik.`);
    renderAll();
  }
  function startBuild(t, i) {
    if (!t || !t.dug || t.build) return;
    t.build = { id: i, done: false, left: BUILDS[i].days };
    say(`<b>${CLANS[t.owner].tag}</b> budują w ${code(t)}: ${BUILDS[i].name.toLowerCase()}.`);
    renderAll();
  }
  function finishBuild(t) {
    if (!t || !t.build || t.build.done) return;
    const B = BUILDS[t.build.id]; t.build.done = true; t.build.left = 0; if (B.apply) B.apply(t);
    say(`<b>${CLANS[t.owner].tag}</b> skończyli budowę w ${code(t)}: ${B.name.toLowerCase()}.`);
    S.flash.set(t.key, performance.now());
    renderAll();
  }
  // przykład na start: jeden klan ma już wykopaną komorę z magazynem, inny właśnie kopie
  {
    const spots = c => { const out = []; for (let L = 0; L < NL; L++) for (let r = -R2; r <= R2; r++) for (let q = -R2; q <= R2; q++) if (hd(q, r) <= R2 && digOk(L, q, r) && digFrom(L, q, r, c).length) out.push([L, q, r]); return out.sort((a, b) => (b[0] > 0) - (a[0] > 0) || a[0] - b[0]); };
    const g0 = spots(3)[0];
    if (g0) { const t = makeChamber(...g0, 3); t.held = 3; t.build = { id: 1, done: true, left: 0 }; BUILDS[1].apply(t); S.log.unshift({ at: atOf(0, 9, 20), k: t.key, html: `<b>${CLANS[3].tag}</b> wykopali nową komorę ${code(t)} i postawili w niej magazyn urobku.` }); }
    const z = spots(1).find(([L, q, r]) => !(g0 && L === g0[0] && q === g0[1] && r === g0[2]));
    if (z) { S.digs.push({ c: 1, L: z[0], q: z[1], r: z[2], days: 2, left: 1 }); S.log.unshift({ at: atOf(0, 10, 5), html: `<b>${CLANS[1].tag}</b> kopią nową komorę na ${lvName(z[0])}, skończą jutro.` }); }
  }

  // =====================================================================
  // v12: rozkazy klanu (składy na walki, warty), sezon na żywo (zegar, terminy, wyniki), powtórka sezonu
  // =====================================================================
  const CLS = [
    { name: 'szturmowiec', col: '#ff7a45' },
    { name: 'wsparcie', col: '#58b4ff' },
    { name: 'zwiadowca', col: '#a6d94a' },
    { name: 'saper', col: '#e8c24a' },
  ];
  const NICKS = ['Kilof', 'Szpadel', 'Węgielek', 'Bury', 'Hałda', 'Kaganek', 'Stempel', 'Zgrzyt', 'Lont', 'Rdzawy', 'Mrok', 'Ćwiek', 'Grot', 'Pyłek', 'Sztygar',
    'Wiertło', 'Bryła', 'Ruda', 'Iskra', 'Szyber', 'Łom', 'Żużel', 'Krater', 'Kopacz', 'Nitka', 'Borsuk', 'Tur', 'Ryś', 'Mors', 'Wydra', 'Puchacz', 'Gruz', 'Smar',
    'Klucz', 'Hak', 'Bosak', 'Kurz', 'Sadza', 'Grafit', 'Kwarc', 'Pirat', 'Sowa', 'Dzik', 'Jeż'];
  const ROST = new Map();
  function roster(c) {
    if (ROST.has(c)) return ROST.get(c);
    const r = rng(500 + c * 13 + MAPID * 7), pool = [...NICKS], out = [];
    for (let i = 0; i < CLANS[c].members; i++) {
      const nick = pool.splice(Math.floor(r() * pool.length), 1)[0] + (r() < .25 ? '_' + p2(1 + Math.floor(r() * 98)) : '');
      out.push({ i, nick, role: i === 0 ? 'lider' : i < 3 ? 'oficer' : 'gracz', cls: (i + Math.floor(r() * 4)) % 4, on: i === 0 || r() < .55, seen: 1 + Math.floor(r() * 30) });
    }
    ROST.set(c, out);
    return out;
  }
  // kim jesteś w swoim klanie: liderem (ustawia rozkazy) albo zwykłym graczem (zapisuje się)
  const YOU = () => S.role === 'lider' ? 0 : 5;
  const ini = n => n.replace(/[^A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]/g, '').slice(0, 2).toUpperCase();
  const OKIND = { atak: 'Atak', wyprawa: 'Wyprawa', obrona: 'Obrona', warta: 'Warta' };
  let OID = 0, ordOpen = null;
  const needOf = b => b.fmt ? 10 : 5;
  const overlap = (a, b) => !a.b || !b.b || Math.abs(a.b.at - b.b.at) < 60;
  const busy = (c, i, not) => S.orders.some(o => o !== not && o.c === c && o.squad.includes(i) && overlap(o, not));
  function mkOrder(c, kind, t, b, fill) {
    const o = { id: ++OID, c, kind, t, b, need: b ? needOf(b) : 3, squad: [], res: [], no: [], until: b ? null : (dayOf(S.now) - (S.now % 1440 < WIN1 ? 1 : 0)) * 1440 + WIN1 };
    S.orders.push(o);
    const ros = roster(c), you = c === S.me ? YOU() : -1, want = Math.round(o.need * fill);
    const cand = ros.filter(m => m.i !== you).sort((a, z) => (z.on - a.on) || hsh(a.i, o.id) - hsh(z.i, o.id));
    for (const m of cand) { if (o.squad.length >= want) break; if (!busy(c, m.i, o)) o.squad.push(m.i); }
    return o;
  }
  // każda walka ma rozkaz po obu stronach (klany); boty i wolne tereny nie
  function syncOrders(b, init) {
    const has = c => S.orders.some(o => o.b === b && o.c === c);
    const fillFor = c => c === S.me && !init ? 0 : init && c === S.me ? .4 + Math.random() * .35 : .45 + Math.random() * .45;
    if (!has(b.att)) mkOrder(b.att, b.def !== null ? 'atak' : 'wyprawa', b.t, b, fillFor(b.att));
    if (b.def !== null && !has(b.def)) mkOrder(b.def, 'obrona', b.t, b, fillFor(b.def));
  }
  const ordOf = (b, c) => S.orders.find(o => o.b === b && o.c === c) || null;
  const fillOf = o => o ? Math.min(1, o.squad.length / o.need) : .8;
  // szansa atakujących: składy obu stron, obrony terenu, warta na przejściu, siła botów
  function winP(b) {
    if (b.def === null) return b.bot !== null ? Math.max(.1, Math.min(.92, .86 - BOTS[b.bot].power * .13 + (fillOf(ordOf(b, b.att)) - .8) * .45)) : .9;
    const guard = S.orders.some(o => o.kind === 'warta' && o.t === b.t && o.c === b.def && o.squad.length) ? .08 : 0;
    return Math.max(.06, Math.min(.94, .5 + (fillOf(ordOf(b, b.att)) - fillOf(ordOf(b, b.def))) * .5 - b.t.def * .03 - guard));
  }
  function closeOrders(b, win) {
    S.orders.filter(o => o.b === b).forEach(o => {
      const ok = o.kind === 'obrona' ? !win : win;
      S.done.unshift({ c: o.c, kind: o.kind, t: o.t, ok, n: o.squad.length, need: o.need, at: S.now });
    });
    S.orders = S.orders.filter(o => o.b !== b);
  }

  // ---------- silnik sezonu ----------
  const shuffled = list => list.map(x => ({ x, k: Math.random() })).sort((a, b) => a.k - b.k).map(o => o.x);
  // koniec walki: pusty skład oddaje walkę, poza tym losowanie z szansą
  function finish(b, force) {
    if (b.done) return;
    b.done = true;
    const oa = ordOf(b, b.att), od = b.def !== null ? ordOf(b, b.def) : null;
    let win = force !== undefined ? force : Math.random() < winP(b);
    if (force === undefined && oa && !oa.squad.length) win = false;
    else if (force === undefined && od && !od.squad.length) win = true;
    const vis = S.tab === 'mapa' && (b.t.L === level2d() || b.from.L === level2d()) && !S.fx && !RM && document.visibilityState === 'visible';
    if (vis) fight(b, win); else resolve(b, win);
  }
  function aiChallenge() {
    const cs = CLANS.map((_, i) => i).filter(i => i !== S.me && all.some(t => t.owner === i) && S.battles.filter(b => b.att === i).length < 2);
    if (!cs.length) return false;
    const c = cs[Math.floor(Math.random() * cs.length)], pool = shuffled(all), roll = Math.random();
    const f = (roll < .4 && findAttack(c, S.me, anyDir, pool)) || (roll < .8 && findAttack(c, 'any', anyDir, pool)) || findAttack(c, null, anyDir, pool);
    if (!f || f.t.owner === c) return false;
    const sl = slotList(), at = sl[Math.random() < .6 ? 0 : 1] ?? sl[0];
    const b = newBattle({ att: c, def: f.t.owner, bot: f.t.bot, t: f.t, from: f.s.from, dir: f.s.dir, at, fmt: Math.random() < .25 ? 1 : 0, st: f.t.owner === null ? 'exp' : 'wait' });
    syncOrders(b);
    const A = CLANS[c].tag, t = f.t;
    if (b.def === S.me) say(`<b>${A}</b> wyzwali Was o ${code(t)} ${t.name} na ${fmtWhen(at)}. Potwierdźcie termin i ustawcie obronę.`, t, 'alarm');
    else say(b.def !== null ? `<b>${A}</b> wyzwali ${CLANS[b.def].tag} o ${code(t)} ${t.name} na ${fmtWhen(at)}.` : `<b>${A}</b> szykują wyprawę na ${code(t)} ${t.name} (${fmtWhen(at)}).`, t, 'quiet');
    return true;
  }
  // gracze klanów zapisują się na rozkazy, gdy są w grze; Ty decydujesz sam
  function aiSign() {
    let ch = false;
    S.orders.forEach(o => {
      const you = o.c === S.me ? YOU() : -1;
      roster(o.c).forEach(m => {
        if (!m.on || m.i === you || o.squad.includes(m.i) || o.res.includes(m.i) || o.no.includes(m.i) || busy(o.c, m.i, o)) return;
        const r = Math.random();
        if (r < .1) { (o.squad.length < o.need ? o.squad : o.res).push(m.i); if (o.c === S.me) ch = true; }
        else if (r < .13) { o.no.push(m.i); if (o.c === S.me) ch = true; }
      });
    });
    return ch;
  }
  function newDay() {
    const d = dayOf(S.now);
    CLANS.forEach((c, i) => { S.season[i] += all.filter(t => t.owner === i).reduce((a, t) => a + t.pts, 0); });
    all.forEach(t => { if (t.owner !== null) t.held++; });
    S.digs.filter(dg => --dg.left <= 0).forEach(finishDig);
    all.filter(t => t.build && !t.build.done && --t.build.left <= 0).forEach(finishBuild);
    const top = S.season.indexOf(Math.max(...S.season));
    say(`Dzień ${d} z ${SEASON_DAYS}. Klany dostały punkty za tereny; prowadzą <b>${CLANS[top].tag}</b> (${S.season[top]} pkt).`, null, 'quiet');
  }
  // jedna minuta gry; zwraca, czy trzeba przerysować
  function step() {
    S.now++;
    let ch = false;
    const m = S.now % 1440;
    if (m === 0) { newDay(); ch = true; }
    for (const b of [...S.battles]) {
      if (b.done) continue;
      if (b.st === 'wait' && b.cfAt && S.now >= b.cfAt && b.def !== S.me) {
        b.st = 'ok'; ch = true;
        say(`<b>${CLANS[b.def].tag}</b> przyjęli wyzwanie <b>${CLANS[b.att].tag}</b> o ${code(b.t)} ${b.t.name}: ${fmtWhen(b.at)}.`, b.t, b.att === S.me ? '' : 'quiet');
      }
      if (b.st === 'wait' && S.now >= b.at) { say(`<b>${CLANS[b.def].tag}</b> nie potwierdzili terminu walki o ${code(b.t)}: walkower.`, b.t, 'quiet'); finish(b, true); ch = true; continue; }
      if (!b.live && (b.st === 'ok' || b.st === 'exp') && S.now >= b.at) {
        b.live = true; ch = true;
        say(`Walka trwa: <b>${CLANS[b.att].tag}</b> ${b.def !== null ? 'na ' + CLANS[b.def].tag : b.bot !== null ? 'na ' + botAcc(BOTS[b.bot]) : 'na wyprawie'} o ${code(b.t)} ${b.t.name}.`, b.t, b.att === S.me || b.def === S.me ? '' : 'quiet');
      }
      if (b.live && S.now >= b.at + DUR) { finish(b); ch = true; }
    }
    if (m >= WIN0 - 180 && m < WIN1 - 40 && Math.random() < 1 / 50) ch = aiChallenge() || ch;
    if (S.now % 10 === 0) ch = aiSign() || ch;
    if (S.now % 30 === 0) CLANS.forEach((_, c) => roster(c).forEach(x => { if (x.i && x.i !== YOU() && Math.random() < .06) x.on = !x.on; }));
    const old = S.orders.filter(o => o.kind === 'warta' && o.until <= S.now);
    if (old.length) { S.orders = S.orders.filter(o => !old.includes(o)); ch = true; }
    return ch;
  }
  let acc = 0, lastT = performance.now();
  function loop() {
    const t = performance.now(), dt = Math.min(1000, t - lastT); lastT = t;
    if (!S.run || S.replay !== null) return;
    acc += dt / 1000 * S.speed / 60;
    let ch = false, n = 0;
    while (acc >= 1 && n < 3000) { acc--; n++; if (step()) ch = true; }
    if (ch) renderAll(); else if (n) tickTexts();
  }
  setInterval(loop, 250);
  // przewiń do najbliższego zdarzenia: początku albo końca walki, albo do okna walk
  function jumpNext() {
    const ts = S.battles.filter(b => !b.done).map(b => b.live ? b.at + DUR : b.at).filter(x => x > S.now);
    let target = ts.length ? Math.min(...ts) : null;
    if (target === null) { const m = S.now % 1440; target = S.now - m + (m < WIN0 ? WIN0 : 1440 + WIN0); }
    target = Math.min(target, S.now + 3 * 1440);
    let n = 0; while (S.now < target && n++ < 5000) step();
    acc = 0; renderAll();
  }
  function tickTexts() {
    const d = dayOf(S.now);
    $('#clkT').textContent = DOW[(d + 4) % 7] + ' ' + hm(S.now);
    $('#clkDay').textContent = `Dzień ${d}/${SEASON_DAYS}`;
    const m = S.now % 1440, inWin = m >= WIN0 && m < WIN1;
    $('#clk').classList.toggle('win', inWin);
    $('#clkS').textContent = S.run ? '×' + S.speed : 'pauza';
    $('#clk').classList.toggle('paused', !S.run);
    document.querySelectorAll('[data-cd]').forEach(el => { el.textContent = fmtIn(+el.dataset.cd); });
  }
  // ---------- zegar w pasku: pauza, tempo, następna walka ----------
  {
    const btn = $('#clk'), pop = $('#clkPop');
    const draw = () => {
      pop.innerHTML = `<p class="cp-h">Czas sezonu</p>
        <div class="cp-row"><button type="button" data-ck="run" class="${S.run ? '' : 'on'}">${S.run ? 'Pauza' : 'Wznów'}</button></div>
        <p class="cp-l">Tempo</p>
        <div class="cp-row">${[[1, 'jak w grze'], [60, 'minuta na sekundę'], [600, '10 min na sekundę']].map(([v, l]) => `<button type="button" data-ck="sp" data-v="${v}" class="${S.speed === v && S.run ? 'on' : ''}">×${v}<small>${l}</small></button>`).join('')}</div>
        <div class="cp-row"><button type="button" data-ck="next" class="wide">Do następnej walki ⏭</button></div>
        <p class="cp-n">Okno walk ${hm(WIN0)}–${hm(WIN1)}. O północy klany dostają punkty za tereny.</p>`;
    };
    const close = () => { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', () => { if (pop.hidden) { draw(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); } else close(); });
    pop.addEventListener('click', e => {
      const b = e.target.closest('[data-ck]'); if (!b) return;
      if (b.dataset.ck === 'run') S.run = !S.run;
      else if (b.dataset.ck === 'sp') { S.speed = +b.dataset.v; S.run = true; }
      else if (b.dataset.ck === 'next') { if (S.replay !== null) exitReplay(); jumpNext(); close(); }
      lastT = performance.now(); acc = 0; tickTexts(); draw();
    });
    document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { close(); btn.focus(); } });
  }
  // ---------- powiadomienie o zdarzeniu ----------
  let toastT = 0;
  function showToast(l, kind) {
    const el = $('#toast');
    el.className = 'toast' + (kind === 'alarm' ? ' alarm' : kind === 'good' ? ' good' : '');
    el.innerHTML = `<span class="mono">${hm(l.at)}</span><span>${l.html}</span>`;
    el.dataset.k = l.k || '';
    el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, kind === 'alarm' ? 9000 : 5000);
  }
  $('#toast').addEventListener('click', () => {
    const el = $('#toast'), t = el.dataset.k && tiles.get(el.dataset.k); el.hidden = true;
    if (t) { if (S.replay !== null) exitReplay(); setTab('mapa'); openLevel(t.L, t); openSheet(); }
  });

  // ---------- powtórka sezonu: stan mapy po każdym zdarzeniu ----------
  function snap(html, t) { S.snaps.push({ at: S.now, own: all.map(x => x.owner), bot: all.map(x => x.bot), k: t ? t.key : null, html }); return S.snaps.length - 1; }
  function applySnap(sn) { all.forEach((t, j) => { if (j < sn.own.length) { t.owner = sn.own[j]; t.bot = sn.bot[j]; } }); }
  function enterReplay(i) {
    if (!S.snaps.length) return;
    if (S.replay === null) S.real = { own: all.map(x => x.owner), bot: all.map(x => x.bot) };
    S.replay = Math.max(0, Math.min(S.snaps.length - 1, i));
    const sn = S.snaps[S.replay];
    applySnap(sn);
    closeSheet();
    const t = sn.k ? tiles.get(sn.k) : null;
    if (S.tab !== 'mapa') setTab('mapa');
    if (t) { S.flash.set(t.key, performance.now()); openLevel(t.L, t); } else renderAll();
  }
  function exitReplay() {
    if (S.replay === null) return;
    all.forEach((t, j) => { if (j < S.real.own.length) { t.owner = S.real.own[j]; t.bot = S.real.bot[j]; } });
    S.replay = null; S.real = null; lastT = performance.now(); acc = 0;
    renderAll();
  }
  function renderReplay() {
    const el = $('#replay'), on = S.replay !== null;
    document.body.classList.toggle('in-replay', on);
    el.hidden = !on;
    if (!on) return;
    const sn = S.snaps[S.replay], n = S.snaps.length;
    el.innerHTML = `<button type="button" data-rp="-1" aria-label="Wcześniej"${S.replay ? '' : ' disabled'}>◀</button>
      <div class="rp-m"><span class="rp-h">Powtórka · ${S.replay + 1}/${n} · ${DOW[(dayOf(sn.at) + 4) % 7]} ${hm(sn.at)}, dzień ${dayOf(sn.at)}</span><span class="rp-t">${sn.html}</span></div>
      <button type="button" data-rp="1" aria-label="Później"${S.replay < n - 1 ? '' : ' disabled'}>▶</button>
      <button type="button" data-rp="x" class="rp-x">Na żywo</button>`;
  }
  $('#replay').addEventListener('click', e => {
    const b = e.target.closest('[data-rp]'); if (!b) return;
    if (b.dataset.rp === 'x') exitReplay(); else enterReplay(S.replay + +b.dataset.rp);
  });
  // historia przed startem: cofamy kilka przejęć od dzisiejszego stanu, żeby powtórka miała co pokazać
  function buildHistory() {
    const own = all.map(t => t.owner), bot = all.map(t => t.bot), idx = new Map(all.map((t, j) => [t, j])), r = rng(900 + MAPID), ev = [], used = new Set();
    for (let k = 0; k < 10; k++) {
      const cand = all.filter((t, j) => own[j] !== null && !t.dug && !used.has(t) && !S.battles.some(b => b.t === t) && t.L > 0 === (k % 3 !== 0) );
      if (!cand.length) continue;
      const t = cand[Math.floor(r() * cand.length)], j = idx.get(t), a = own[j];
      used.add(t);
      const nb = [...new Set(links(t).map(n => own[idx.get(n)]).filter(c => c !== null && c !== a))];
      let prev = null, pb = null, how = 'free';
      if (nb.length && r() < .65) { prev = nb[Math.floor(r() * nb.length)]; how = 'clan'; }
      else if ((BOT_FILL[t.L] || []).length && r() < .7) { pb = BOT_FILL[t.L][0][0]; how = 'bot'; }
      ev.push({ t, j, a, prev, pb, how });
      own[j] = prev; bot[j] = pb;
    }
    ev.reverse();
    const d0 = dayOf(S.now), N = ev.length;
    const ats = ev.map((_, k) => { const d = d0 - 8 + Math.floor((k + 1) * 8 / (N + 1)); return (d - 1) * 1440 + WIN0 + 10 + Math.floor(r() * 280); }).sort((a, b) => a - b);
    S.snaps.push({ at: ats[0] - 600, own: [...own], bot: [...bot], k: null, html: 'Stan mapy przed tymi walkami.' });
    ev.forEach((e, k) => {
      own[e.j] = e.a; bot[e.j] = null;
      const A = `<b>${CLANS[e.a].tag}</b>`, t = e.t;
      const html = e.how === 'clan' ? `${A} przejęli ${code(t)} ${t.name} od ${CLANS[e.prev].tag}.` : e.how === 'bot' ? `${A} wybili ${botAcc(BOTS[e.pb])} i zajęli ${code(t)} ${t.name}.` : `${A} dokopali się pierwsi do ${code(t)} ${t.name}.`;
      S.snaps.push({ at: ats[k], own: [...own], bot: [...bot], k: t.key, html });
      S.log.push({ at: ats[k], html, k: t.key, snap: S.snaps.length - 1 });
    });
    S.log.sort((a, b) => b.at - a.at);
  }

  // ---------- zakładka Klan ----------
  function orderLI(o, inCard) {
    const b = o.b, t = o.t, you = YOU(), mine = o.c === S.me, lead = mine && S.role === 'lider', ros = roster(o.c);
    const vs = !b ? 'pilnować przejścia i komory' : o.kind === 'obrona' ? `${CLANS[b.att].tag} atakuje ${DIRL[b.dir]}` : b.def !== null ? `na ${CLANS[b.def].tag}, ${DIRL[b.dir]} z ${code(b.from)}` : b.bot !== null ? `na ${botAcc(BOTS[b.bot])}, z ${code(b.from)}` : `wolny teren, z ${code(b.from)}`;
    const when = b && b.live ? `${hm(b.at)}–${hm(b.at + DUR)} · koniec <i data-cd="${b.at + DUR}">${fmtIn(b.at + DUR)}</i>` : b ? `${fmtWhen(b.at)} · <i data-cd="${b.at}">${fmtIn(b.at)}</i>` : `do ${fmtWhen(o.until)}`;
    const wait = b && b.st === 'wait', confirm = wait && o.kind === 'obrona';
    const st = b && b.live ? ['live', 'trwa'] : confirm ? ['alarm', 'potwierdź termin'] : wait ? ['wait', 'czeka na ' + CLANS[b.def].tag] : b && b.st === 'ok' ? ['ok', 'potwierdzona'] : null;
    const p = b ? winP(b) : null, myP = p === null ? null : o.kind === 'obrona' ? 1 - p : p;
    let sq = '';
    for (let k = 0; k < o.need; k++) {
      const m = ros[o.squad[k]];
      sq += m ? `<i class="m${m.i === you && mine ? ' you' : ''}" style="--mc:${CLS[m.cls].col}" title="${m.nick} · ${CLS[m.cls].name}">${ini(m.nick)}</i>` : '<i class="m e"></i>';
    }
    const resp = o.squad.includes(you) ? 'go' : o.res.includes(you) ? 'res' : o.no.includes(you) ? 'no' : '';
    let h = `<li class="ord k-${o.kind}${b && b.live ? ' live' : ''}" data-o="${o.id}">
      <div class="o-top"><span class="o-kind">${OKIND[o.kind]}</span><span class="o-when">${when}</span>${st ? `<span class="st ${st[0]}">${st[1]}</span>` : ''}</div>
      <div class="o-where">${inCard ? '' : `<span class="mono">${code(t)}</span> <b>${t.name}</b> `}<span>${vs}</span></div>
      <div class="o-sq">${sq}</div>
      <div class="o-meta"><b>Skład ${o.squad.length}/${o.need}</b>${o.res.length ? ` · rezerwa ${o.res.length}` : ''}${o.no.length ? ` · nie mogą ${o.no.length}` : ''}${myP !== null ? ` · szansa <b class="pc">~${Math.round(myP * 100)}%</b>` : ''}</div>`;
    if (b && !o.squad.length) h += `<p class="o-warn">Nikt się nie zapisał. Pusty skład oddaje walkę walkowerem.</p>`;
    if (mine && S.replay === null) {
      h += `<div class="o-me"><span>Ty, ${ros[you].nick}:</span>${[['go', 'Idę'], ['res', 'Rezerwa'], ['no', 'Nie mogę']].map(([k, l]) => `<button type="button" class="${resp === k ? 'on' : ''}" data-oact="${k}" data-o="${o.id}">${l}</button>`).join('')}</div>`;
      if (lead) {
        h += `<div class="o-lead">${confirm ? `<button type="button" class="pri" data-oact="confirm" data-o="${o.id}">Potwierdź termin</button>` : ''}
          <button type="button" data-oact="fill" data-o="${o.id}"${o.squad.length >= o.need ? ' disabled' : ''}>Uzupełnij skład</button>
          <button type="button" data-oact="pick" data-o="${o.id}" aria-expanded="${ordOpen === o.id}">${ordOpen === o.id ? 'Zwiń' : 'Ustaw skład'}</button>
          ${(o.kind === 'warta' || (o.kind !== 'obrona' && !b.live)) ? `<button type="button" class="neg" data-oact="cancel" data-o="${o.id}">Odwołaj</button>` : ''}
          ${inCard ? '' : `<button type="button" data-oact="map" data-o="${o.id}">Na mapie</button>`}</div>`;
        if (ordOpen === o.id) h += `<div class="o-pick">${ros.map(m => {
          const s = o.squad.includes(m.i) ? 'in' : o.res.includes(m.i) ? 'res' : o.no.includes(m.i) ? 'no' : busy(o.c, m.i, o) ? 'busy' : m.on ? 'on' : 'off';
          return `<button type="button" class="pk ${s}" data-oact="tog" data-o="${o.id}" data-m="${m.i}"${s === 'no' || s === 'busy' ? ' disabled' : ''}><i class="m" style="--mc:${CLS[m.cls].col}">${ini(m.nick)}</i>${m.nick}<small>${s === 'in' ? 'w składzie' : s === 'res' ? 'rezerwa' : s === 'no' ? 'nie może' : s === 'busy' ? 'inna walka' : m.on ? 'w grze' : 'offline'}</small></button>`;
        }).join('')}</div>`;
      } else if (!inCard) h += `<div class="o-lead"><button type="button" data-oact="map" data-o="${o.id}">Na mapie</button></div>`;
    }
    return h + '</li>';
  }
  const myOrders = () => S.orders.filter(o => o.c === S.me).sort((a, z) => ((z.b && z.b.st === 'wait' && z.kind === 'obrona') - (a.b && a.b.st === 'wait' && a.kind === 'obrona')) || (a.b ? a.b.at : a.until) - (z.b ? z.b.at : z.until));
  function renderKlan() {
    const c = S.me, C = CLANS[c], ros = roster(c), you = YOU(), lead = S.role === 'lider', list = myOrders();
    const on = ros.filter(m => m.on).length;
    $('#klanHead').innerHTML = `<div class="kh">${embSVG(c, 'big')}<div><b>${C.name}</b><span>${ros.length} graczy · ${on} w grze · lider ${ros[0].nick}</span></div></div>
      <div class="role" role="group" aria-label="Twoja rola w klanie">${[['lider', 'Lider'], ['gracz', 'Gracz']].map(([r, l]) => `<button type="button" data-oact="role" data-v="${r}" class="${S.role === r ? 'on' : ''}" aria-pressed="${S.role === r}">${l}</button>`).join('')}</div>
      <p class="kh-n">${lead ? 'Jako lider wybierasz cele, potwierdzasz terminy obrony i układasz składy. Nowy atak wysyłasz z karty terenu na mapie, wartę stawiasz na swoim terenie.' : `Grasz jako <b>${ros[you].nick}</b> (${CLS[ros[you].cls].name}). Zapisz się na walki, w których zagrasz; skład ustawia lider ${ros[0].nick}.`}</p>`;
    $('#orders').innerHTML = list.map(o => orderLI(o)).join('') || `<li class="o-none">Brak rozkazów. ${lead ? 'Wyślij wyzwanie z karty terenu na mapie albo postaw wartę na swoim przejściu.' : 'Lider jeszcze nic nie wyznaczył.'}</li>`;
    const done = S.done.filter(d => d.c === c).slice(0, 4);
    $('#ordDone').innerHTML = done.map(d => `<li class="${d.ok ? 'ok' : 'ko'}"><b>${d.ok ? 'Wygrana' : 'Przegrana'}</b><span>${OKIND[d.kind]} · <span class="mono">${code(d.t)}</span> ${d.t.name}</span><small>skład ${d.n}/${d.need} · ${fmtWhen(d.at)}</small></li>`).join('');
    $('#ordDoneBox').hidden = !done.length;
    const where = i => { const o = S.orders.find(o => o.c === c && o.squad.includes(i)); return o ? `${OKIND[o.kind]} ${code(o.t)}` : ''; };
    $('#roster').innerHTML = [...ros].sort((a, z) => (z.on - a.on) || a.i - z.i).map(m => `<li class="${m.on ? 'on' : ''}${m.i === you ? ' you' : ''}">
      <i class="m" style="--mc:${CLS[m.cls].col}">${ini(m.nick)}</i>
      <div><b>${m.nick}${m.i === you ? ' <em>Ty</em>' : ''}</b><span>${m.role !== 'gracz' ? m.role + ' · ' : ''}${CLS[m.cls].name}</span></div>
      <span class="r-st">${m.on ? '<i></i>w grze' : 'offline'}</span><span class="r-o">${where(m.i)}</span></li>`).join('');
    $('#clsLeg').innerHTML = CLS.map(x => `<span><i class="m" style="--mc:${x.col}"></i>${x.name}</span>`).join('');
    // znaczek na zakładce: co czeka na Ciebie
    const todo = lead ? list.filter(o => (o.b && o.b.st === 'wait' && o.kind === 'obrona') || o.squad.length < o.need).length : list.filter(o => o.b && ![o.squad, o.res, o.no].some(a => a.includes(you))).length;
    $('#nKlan').textContent = todo || '';
    $('#nKlan').classList.toggle('alarm', list.some(o => o.b && o.b.st === 'wait' && o.kind === 'obrona'));
  }
  function orderAct(el) {
    const act = el.dataset.oact, o = S.orders.find(x => x.id === +el.dataset.o), you = YOU();
    if (act === 'role') { S.role = el.dataset.v; ordOpen = null; return renderAll(); }
    if (act === 'warta') { const t = tiles.get(el.dataset.t); if (t && !S.orders.some(x => x.c === S.me && x.t === t && x.kind === 'warta')) { const w = mkOrder(S.me, 'warta', t, null, 0); w.squad.push(you); say(`<b>${CLANS[S.me].tag}</b> wystawili wartę na ${code(t)} ${t.name}.`, t, 'quiet'); } return renderAll(); }
    if (!o) return;
    const out = i => ['squad', 'res', 'no'].forEach(k => { o[k] = o[k].filter(x => x !== i); });
    if (act === 'go' || act === 'res' || act === 'no') {
      const was = o.squad.includes(you) ? 'go' : o.res.includes(you) ? 'res' : o.no.includes(you) ? 'no' : '';
      out(you);
      if (was !== act) (act === 'go' ? (o.squad.length < o.need ? o.squad : o.res) : act === 'res' ? o.res : o.no).push(you);
      if (act === 'go' && was !== 'go' && o.squad.length >= o.need && !o.squad.includes(you)) say(`Skład na ${code(o.t)} jest pełny: jesteś w rezerwie.`, o.t, 'quiet');
    } else if (act === 'fill') {
      roster(o.c).filter(m => m.on && ![o.squad, o.no].some(a => a.includes(m.i)) && !busy(o.c, m.i, o)).sort((a, z) => o.res.includes(z.i) - o.res.includes(a.i))
        .forEach(m => { if (o.squad.length < o.need) { o.res = o.res.filter(x => x !== m.i); o.squad.push(m.i); } });
    } else if (act === 'pick') ordOpen = ordOpen === o.id ? null : o.id;
    else if (act === 'tog') { const i = +el.dataset.m; if (o.squad.includes(i)) out(i); else if (o.squad.length < o.need) { out(i); o.squad.push(i); } }
    else if (act === 'confirm' && o.b && o.b.st === 'wait') { o.b.st = 'ok'; say(`<b>${CLANS[S.me].tag}</b> przyjęli wyzwanie <b>${CLANS[o.b.att].tag}</b> o ${code(o.t)} ${o.t.name}: ${fmtWhen(o.b.at)}.`, o.t, 'quiet'); }
    else if (act === 'cancel') {
      if (o.b) { S.battles = S.battles.filter(x => x !== o.b); S.orders = S.orders.filter(x => x.b !== o.b); say(`<b>${CLANS[S.me].tag}</b> odwołali ${o.kind === 'atak' ? 'atak' : 'wyprawę'} na ${code(o.t)} ${o.t.name}.`, o.t, 'quiet'); }
      else S.orders = S.orders.filter(x => x !== o);
    } else if (act === 'map') { setTab('mapa'); openLevel(o.t.L, o.t); openSheet(); return; }
    renderAll();
  }
  document.addEventListener('click', e => { const el = e.target.closest('[data-oact]'); if (el && !el.disabled) orderAct(el); });
  // kronika: zdarzenie z zapisem stanu otwiera powtórkę w tym miejscu
  $('#log').addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    if (li.dataset.s) enterReplay(+li.dataset.s);
    else if (li.dataset.k) { const t = tiles.get(li.dataset.k); setTab('mapa'); openLevel(t.L, t); openSheet(); }
  });
  $('#rpStart').addEventListener('click', () => enterReplay(0));

  // ---------- v6: zakładki, przekrój → poziom → karta ----------
  const narrow = () => matchMedia('(max-width: 759px)').matches;
  // v12: telefon trzymany poziomo: mapa jak na telefonie (czytelne heksy, przesuwana palcem), przekrój jako pasek poziomów z boku
  const LAND = '(orientation: landscape) and (max-height: 520px)';
  const landPhone = () => matchMedia(LAND).matches;
  const touchMap = () => narrow() || landPhone();
  const sideCard = () => matchMedia('(min-width: 1100px)').matches && !landPhone();
  const pickOn = L => all.find(t => t.L === L && t.owner === S.me) || all.find(t => t.L === L && explored(t)) || levelTiles(L)[0];

  function setTab(tab) {
    S.tab = tab;
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    document.querySelectorAll('.pane').forEach(p => { p.hidden = p.dataset.pane !== tab; });
    if (tab !== 'mapa') closeSheet();
    renderAll();
    toTabs();
  }
  // przewijanie: po zmianie widoku zaczynamy od zakładek, nie od środka poprzedniego ekranu
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // v11: strona się nie przewija, tylko środek ekranu (main) między górnym paskiem a zakładkami
  const scroller = $('main');
  function toTabs() { scroller.scrollTop = 0; }
  let overY = 0;
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

  // poziom: na telefonie osobny ekran (wstecz wraca do przekroju), szerzej obok przekroju
  function openLevel(L, sel) {
    const was = S.focus;
    S.focus = L;
    if (S.dig && S.dig.L !== L) S.dig = null;
    if (sel) S.sel = sel;
    else if (S.sel.L !== L) S.sel = pickOn(L);
    S.form = { src: 0, slot: 0, fmt: 0 };
    if (narrow() && was === null) { overY = scroller.scrollTop; history.pushState({ lv: L }, ''); }
    renderAll();
    if (narrow() && was === null) toTabs();
  }
  function closeLevel() {
    closeSheet();
    if (history.state && history.state.lv !== undefined) history.back();
    else { S.focus = null; renderAll(); }
  }
  addEventListener('popstate', () => {
    const L = history.state && history.state.lv !== undefined ? history.state.lv : null;
    S.focus = L === null && !narrow() ? S.sel.L : L;
    closeSheet(); renderAll();
    if (narrow()) { if (L === null) requestAnimationFrame(() => { scroller.scrollTop = overY; }); else toTabs(); }
  });
  $('#lvBack').addEventListener('click', closeLevel);
  document.querySelector('.lv-nav').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const L = Math.max(0, Math.min(NL - 1, level2d() + +b.dataset.d));
    if (L !== level2d()) { S.focus = L; S.sel = pickOn(L); S.dig = null; S.form = { src: 0, slot: 0, fmt: 0 }; closeSheet(); renderAll(); if (narrow()) toTabs(); }
  });

  // karta terenu: kolumna na dużym ekranie, wysuwany arkusz niżej
  const sheet = $('#sheet'), sheetBg = $('#sheetBg');
  function openSheet() {
    if (sideCard()) return;
    sheet.classList.add('open'); sheetBg.classList.add('open');
    sheet.scrollTop = 0;
  }
  function closeSheet() { sheet.classList.remove('open'); sheetBg.classList.remove('open'); }
  $('#sheetX').addEventListener('click', closeSheet);
  sheetBg.addEventListener('click', closeSheet);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet.classList.contains('open')) closeSheet(); });

  function renderLevelHead() {
    const L = level2d(), lv = LEVELS[L];
    $('#lvTitle').textContent = `${lvName(L)} · ${lv.name}`;
    $('#lvSub').textContent = `${lv.depth} m · ${lv.shape}`;
    const [u, d] = document.querySelectorAll('.lv-nav button');
    u.disabled = L === 0; d.disabled = L === NL - 1;
    document.body.classList.toggle('in-level', S.focus !== null);
  }

  // ---------- walki, klany, kronika ----------
  function renderBattles() {
    const list = [...S.battles].sort((a, b) => a.at - b.at);
    $('#nBat').textContent = list.length || '';
    $('#nBat').classList.toggle('live', list.some(b => b.live));
    $('#battles').innerHTML = list.map(b => {
      const st = b.live ? ['live', 'trwa teraz'] : b.st === 'ok' ? ['ok', 'potwierdzona'] : b.st === 'exp' ? ['exp', b.bot !== null ? 'na boty' : 'wyprawa'] : ['wait', 'czeka na ' + CLANS[b.def].tag];
      const mine = b.att === S.me || b.def === S.me;
      const def = b.def !== null ? `${embSVG(b.def, 'btE')}<b>${CLANS[b.def].tag}</b>` : b.bot !== null ? `<span class="emb bot btE" style="background-color:${BOTS[b.bot].color}">${icoSVG(BOTS[b.bot].icon)}</span><b>${BOTS[b.bot].tag}</b>` : `<span class="bt-free"></span><b>wolny</b>`;
      return `<li class="bt${mine ? ' me' : ''}${b.t === S.sel ? ' sel' : ''}" data-k="${b.t.key}" tabindex="0">
        <div class="bt-top"><span class="mono">${b.live ? `${hm(b.at)}–${hm(b.at + DUR)} · koniec <i data-cd="${b.at + DUR}">${fmtIn(b.at + DUR)}</i>` : `${fmtWhen(b.at)} · <i data-cd="${b.at}">${fmtIn(b.at)}</i>`}</span><span class="st ${st[0]}">${st[1]}</span></div>
        <div class="bt-vs"><span class="bt-side">${embSVG(b.att, 'btE')}<b>${CLANS[b.att].tag}</b></span><em>vs</em><span class="bt-side">${def}</span></div>
        <div class="bt-where"><span class="mono">${code(b.t)}</span> <b>${b.t.name}</b><span>atak ${DIRL[b.dir]} · ${FMTS[b.fmt]}</span></div>
      </li>`;
    }).join('') || '<li class="bt-none">Brak umówionych walk.</li>';
  }
  const goBattle = el => { const t = tiles.get(el.dataset.k); setTab('mapa'); openLevel(t.L, t); openSheet(); };
  $('#battles').addEventListener('click', e => { const li = e.target.closest('li[data-k]'); if (li) goBattle(li); });
  $('#battles').addEventListener('keydown', e => { const li = e.target.closest('li[data-k]'); if (li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); goBattle(li); } });

  function renderClans() {
    const rows = CLANS.map((c, i) => {
      const per = LEVELS.map((_, L) => all.filter(t => t.L === L && t.owner === i).length);
      const mine = all.filter(t => t.owner === i);
      return { c, i, per, tok: mine.reduce((s, t) => s + t.pts, 0), ores: ORES.map((_, o) => mine.filter(t => t.ore === o).length) };
    }).sort((a, b) => b.tok - a.tok);
    $('#clans').innerHTML = `<thead><tr><th>Klan</th>${LEVELS.map((_, L) => `<th class="lvc">${lvName(L)}</th>`).join('')}<th class="orc">Złoża</th><th class="tok">Pkt</th></tr></thead><tbody>` +
      rows.map(({ c, i, per, tok, ores }, k) => `<tr class="${i === S.me ? 'me' : ''}">
        <td><div class="vs"><b class="rk"${k < 3 ? ` style="background:${RANKC[k]}"` : ''}>${k + 1}</b>${embSVG(i, 'sm')}<span class="cn">${c.name}</span></div></td>
        ${per.map(n => `<td class="lvc${n ? '' : ' z'}">${n || '·'}</td>`).join('')}
        <td class="ores orc">${ores.map((n, o) => n ? chip(o) + (n > 1 ? `<small>×${n}</small>` : '') : '').join('')}</td>
        <td class="tok">${tok}</td></tr>`).join('') + '</tbody>'
      + `<tbody class="bots"><tr><th colspan="${LEVELS.length + 3}">Boty (PvE) · siła</th></tr>` + BOTS.map((b, i) => `<tr>
        <td><div class="vs"><span class="emb sm bot" style="background-color:${b.color}">${icoSVG(b.icon)}</span><span class="cn">${b.name}</span></div></td>
        ${LEVELS.map((_, L) => { const n = all.filter(t => t.L === L && t.bot === i).length; return `<td class="lvc${n ? '' : ' z'}">${n || '·'}</td>`; }).join('')}
        <td class="orc"></td><td class="tok pw">${'●'.repeat(b.power)}${'○'.repeat(3 - b.power)}</td></tr>`).join('') + '</tbody>';
  }
  function renderLog() {
    $('#log').innerHTML = S.log.slice(0, 14).map(l => `<li class="${l.isNew ? 'new' : ''}${l.snap !== undefined ? ' rp' : ''}"${l.snap !== undefined ? ` data-s="${l.snap}"` : l.k ? ` data-k="${l.k}"` : ''}><span class="mono">${fmtWhen(l.at)}</span><span>${l.html}</span></li>`).join('');
  }

  // ---------- grasz jako, mapa ----------
  const asSel = $('#asClan');
  asSel.innerHTML = CLANS.map((c, i) => `<option value="${i}">${c.tag} · ${c.name}</option>`).join('');
  asSel.addEventListener('change', () => { S.me = +asSel.value; S.form = { src: 0, slot: 0, fmt: 0 }; renderAll(); });
  const mapSel = $('#mapSel');
  mapSel.value = String(MAPID);
  mapSel.addEventListener('change', () => { location.href = '?mapa=' + mapSel.value; });
  // własna lista zamiast systemowej (iOS rysuje systemową jasną): przycisk + lista opcji; <select> zostaje jako stan i źródło opcji
  // v11: wybrana wartość mieści się w polu: pismo zmniejsza się do min px zamiast ucinania wielokropkiem
  function fitLine(el, min) {
    if (!el || !el.clientWidth) return;
    el.style.fontSize = ''; let fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 1 && fs > min) { fs -= .5; el.style.fontSize = fs + 'px'; }
  }
  addEventListener('resize', () => document.querySelectorAll('.dd-v').forEach(el => fitLine(el, 12)));
  function ddMake(sel, render) {
    const box = sel.closest('.dd'), btn = document.createElement('button'), list = document.createElement('ul');
    btn.type = 'button'; btn.className = 'dd-btn'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', box.querySelector('.dd-l').textContent);
    list.className = 'dd-list'; list.setAttribute('role', 'listbox'); list.hidden = true;
    sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    box.append(btn, list);
    const sync = () => { const o = sel.options[sel.selectedIndex]; btn.innerHTML = `<span class="dd-v">${o ? o.text : ''}</span>`; requestAnimationFrame(() => fitLine(btn.querySelector('.dd-v'), 12)); };
    const close = focus => { if (list.hidden) return; list.hidden = true; btn.setAttribute('aria-expanded', 'false'); box.classList.remove('open'); if (focus) btn.focus(); };
    const open = () => {
      list.innerHTML = [...sel.options].map(o => `<li role="option" tabindex="-1" data-v="${o.value}" aria-selected="${o.selected}">${render(o)}</li>`).join('');
      list.hidden = false; btn.setAttribute('aria-expanded', 'true'); box.classList.add('open');
      (list.querySelector('[aria-selected="true"]') || list.firstElementChild).focus({ preventScroll: true });
    };
    const pick = v => { const ch = sel.value !== v; sel.value = v; sync(); close(true); if (ch) sel.dispatchEvent(new Event('change')); };
    btn.addEventListener('click', () => list.hidden ? open() : close());
    btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
    list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) pick(li.dataset.v); });
    list.addEventListener('keydown', e => {
      const items = [...list.children], i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus(); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); items[e.key === 'Home' ? 0 : items.length - 1].focus(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i >= 0) pick(items[i].dataset.v); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Tab') close();
    });
    document.addEventListener('pointerdown', e => { if (!box.contains(e.target)) close(); });
    sync(); return sync;
  }
  const MAPD = { 1: 'szyby i chodniki pod hałdą', 2: 'wojna na tarasach', 3: 'wojna w betonie' };
  ddMake(mapSel, o => `<span class="dd-n">Mapa ${o.text}</span><small>${MAPD[o.value] || ''}</small>`);
  const asSync = ddMake(asSel, o => `${embSVG(+o.value, 'dd')}<span class="dd-n">${CLANS[o.value].tag}<small>${CLANS[o.value].name}</small></span>`);
  asSel.addEventListener('change', asSync);

  function renderHeroClans() {
    const rows = CLANS.map((c, i) => { const m = all.filter(t => t.owner === i); return { c, i, n: m.length, pts: m.reduce((a, t) => a + t.pts, 0), tot: S.season[i], deep: Math.max(...m.map(t => t.L), 0) }; }).sort((a, b) => b.tot - a.tot);
    $('#heroClans').innerHTML = rows.map((r, k) => `<li class="${r.i === S.me ? 'me' : ''}${k < 3 ? ' top' : ''}"><span class="hc-e">${embSVG(r.i, 'hc')}<b class="rk" style="${k < 3 ? `background:${RANKC[k]}` : ''}">${k + 1}</b></span><div><b>${r.c.name}</b><span class="mono">${r.n} ${plural(r.n, 'teren', 'tereny', 'terenów')} · do ${lvName(r.deep)} · +${r.pts} pkt na dzień</span></div><span class="hc-pts">${r.tot}<small>pkt</small></span></li>`).join('');
    $('#asEmb').innerHTML = embSVG(S.me, 'as');
  }
  function renderAll() {
    if (S.focus === null && !narrow()) S.focus = S.sel.L;
    renderHeroClans();
    renderCard();
    renderLevelHead();
    render2D();
    renderRail();
    renderBattles();
    renderClans();
    renderLog();
    renderKlan();
    renderReplay();
    renderStrip();
    tickTexts();
  }
  // pasek poziomów (telefon poziomo): nazwa poziomu, godło lidera, znak walki
  function renderStrip() {
    const cur = level2d();
    $('#lvStrip').innerHTML = LEVELS.map((lv, L) => {
      const top = podiumOf(L)[0], bs = S.battles.filter(b => b.t.L === L), live = bs.some(b => b.live), mine = S.orders.some(o => o.c === S.me && o.t.L === L);
      return `<button type="button" data-l="${L}" class="${L === cur ? 'on' : ''}" aria-label="Poziom ${lvName(L)} ${lv.name}"${L === cur ? ' aria-current="true"' : ''}><b>${lvName(L)}</b>${top ? embSVG(top.c, 'lvs') : '<i class="st-none"></i>'}${bs.length ? `<em class="${live ? 'live' : ''}">${bs.length}</em>` : ''}${mine ? '<u></u>' : ''}</button>`;
    }).join('');
  }
  $('#lvStrip').addEventListener('click', e => {
    const b = e.target.closest('[data-l]'); if (!b) return;
    const L = +b.dataset.l;
    if (L !== level2d()) { S.focus = L; S.sel = pickOn(L); S.dig = null; S.form = { src: 0, slot: 0, fmt: 0 }; closeSheet(); renderAll(); }
  });
  matchMedia(LAND).addEventListener('change', () => { zoomL = null; if (S.focus === null) S.focus = S.sel.L; closeSheet(); renderAll(); });
  // z telefonu na szeroki ekran i z powrotem: szeroko zawsze widać poziom
  let wasNarrow = narrow();
  addEventListener('resize', () => { const n = narrow(); if (n !== wasNarrow) { wasNarrow = n; if (!n && S.focus === null) S.focus = S.sel.L; if (sideCard()) closeSheet(); renderAll(); } });

  // nagłówek tej mapy
  $('#seasonN').textContent = M.season;
  $('#helpLead').textContent = M.lead;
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
  // zegar kamery: data i godzina jak w rogu nagrania
  { const el = $('#osdTime'), p2 = n => String(n).padStart(2, '0'), tick = () => { const d = new Date(); el.textContent = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
    if (el) { tick(); setInterval(tick, 1000); } }
  // v12: rozkazy do walk ze startu, punkty sezonu do dziś, historia do powtórki
  S.battles.forEach(b => syncOrders(b, true));
  {
    const own = all.find(t => t.owner === S.me && (passOf(t) || up(t)) && !battleOn(t));
    if (own) { const w = mkOrder(S.me, 'warta', own, null, .67); }
  }
  S.season = CLANS.map((_, i) => Math.round(all.filter(t => t.owner === i).reduce((a, t) => a + t.pts, 0) * (dayOf(S.now) - 1) * (.78 + hsh(i, 7) * .3)));
  buildHistory();
  S.sel = S.battles[0] ? S.battles[0].t : all[0];
  S.focus = narrow() ? null : S.sel.L;
  history.replaceState(null, '');
  renderAll();
})();
