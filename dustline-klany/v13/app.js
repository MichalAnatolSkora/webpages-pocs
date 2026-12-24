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
      surf: ['Zsyp', 'Wieża ciśnień', 'Rampa', 'Sortownia', 'Plac wagowy', 'Torowisko', 'Komin', 'Nastawnia', 'Skład drewna', 'Brama północna', 'Suszarnia', 'Hangar', 'Warsztat', 'Bocznica', 'Łaźnia', 'Lampiarnia', 'Cechownia', 'Zwał', 'Kotłownia', 'Wagonownia', 'Szyb Anna', 'Magazyn', 'Rozdzielnia', 'Kantyna', 'Estakada', 'Silos', 'Dźwig', 'Parking'],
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
      surf: ['Urwisko', 'Rampa', 'Kruszarka', 'Przesiewacz', 'Waga', 'Biuro', 'Taśmociąg', 'Zwał', 'Garaż', 'Magazyn', 'Strzelnica', 'Punkt widokowy', 'Brama', 'Warsztat', 'Silos', 'Łamacz', 'Barak', 'Stacja paliw', 'Kantorek', 'Kotłownia', 'Hałda grysu', 'Plac', 'Dźwig', 'Estakada', 'Wieża', 'Wiaty', 'Sortownia', 'Parking'],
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
      under: ['Korytarz', 'Śluza', 'Dyżurka', 'Łączność', 'Zbrojownia', 'Kantyna', 'Sypialnia', 'Archiwum', 'Ambulatorium', 'Filtrownia', 'Rozdzielnia', 'Pompownia', 'Hala', 'Zaplecze', 'Laboratorium', 'Sterownia', 'Kotłownia', 'Generator', 'Wentylatornia'],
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
  // v13: kolejny sezon (?sezon=2) zaczyna się na czystej mapie: każdy klan ma dwa tereny na powierzchni
  const SEZ = Math.max(1, Math.min(99, parseInt(new URLSearchParams(location.search).get('sezon'), 10) || 1));
  const SNO = parseInt(M.season.replace(/\D/g, ''), 10) + SEZ - 1;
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
  const CLEAN = SEZ > 1;
  const SEEDS = !CLEAN ? M.seeds : M.seeds.map((_, L) => L ? [] : CLANS.map((_, c) => {
    // miejsca startowe przesuwają się co sezon o jeden klan
    const f = M.seeds[0].find(x => x[0] === (c + SEZ - 1) % CLANS.length && x.length === 4);
    return f ? [c, f[1], f[2], 2] : [c, 2];
  })), BOT_FILL = M.bots;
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
  all.forEach(t => { if (t.owner !== null) { t.held = CLEAN ? 0 : 1 + Math.floor(rand() * 14); t.def = CLEAN ? 0 : Math.floor(rand() * 4); } });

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
    if (t.owner === c || (t.owner !== null && pactOf(t.owner, c))) return []; // v13: z kim macie umowę, tego nie atakujecie
    const out = [], al = alliesOf(c), add = (n, dir) => { if (!n) return; if (n.owner === c) out.push({ from: n, dir }); else if (al.includes(n.owner)) out.push({ from: n, dir, via: n.owner }); };
    hN(t).forEach(n => add(n, 'bok')); add(up(t), 'gora'); add(down(t), 'dol');
    return out.sort((a, b) => (a.via !== undefined) - (b.via !== undefined)); // najpierw własne tereny
  }
  function pathTo(t, c) {
    const prev = new Map(); const q = [];
    const al = alliesOf(c);
    all.forEach(x => { if (x.owner === c || al.includes(x.owner)) { prev.set(x.key, null); q.push(x); } });
    for (let h = 0; h < q.length; h++) {
      const x = q[h];
      if (x === t) break;
      for (const n of links(x)) { if (n !== t && n.owner !== null && pactOf(n.owner, c)) continue; if (!prev.has(n.key)) { prev.set(n.key, x); q.push(n); } }
    }
    if (!prev.has(t.key)) return null;
    const p = []; let x = t;
    while (x) { p.unshift(x); x = prev.get(x.key); }
    return p;
  }

  // ---------- stan ----------
  const S = { zoom: false, mode: 'kto', tab: 'teraz', me: 0, sel: null, dig: null, digs: [], focus: null, form: { src: 0, slot: 0, fmt: 0 }, battles: [], log: [], flash: new Map(), path: null,
    // v12: zegar sezonu (minuty od początku sezonu), rozkazy klanów, rola gracza, powtórka
    now: SEZ > 1 ? 17 * 60 : 11 * 1440 + 21 * 60 + 6, speed: 60, run: true, role: 'lider', orders: [], done: [], snaps: [], replay: null, season: [], toast: null,
    // v13: umowy między klanami, propozycje, zakaz podpisywania po zerwaniu, plan ataku, raporty, finał, udział gracza
    pacts: [], offers: [], block: CLANS.map(() => 0), plan: null, reps: [], hist: [], ended: false, skip: false, planned: false,
    mine: { n: SEZ > 1 ? 0 : 4, w: SEZ > 1 ? 0 : 3, fin: 0, hits: SEZ > 1 ? 0 : 17 }, tally: { won: SEZ > 1 ? 0 : 6, lost: SEZ > 1 ? 0 : 3, got: SEZ > 1 ? 0 : 5, gone: SEZ > 1 ? 0 : 2 } };
  const pactOf = (a, b) => a === b ? null : S.pacts.find(p => (p.a === a && p.b === b) || (p.a === b && p.b === a)) || null;
  const other = (p, c) => p.a === c ? p.b : p.a;
  const alliesOf = c => S.pacts.filter(p => p.kind === 'sojusz' && (p.a === c || p.b === c)).map(p => other(p, c));
  const battleOn = t => S.battles.find(b => b.t === t);

  // ---------- v12: czas sezonu ----------
  // dzień 12 to środa; okno walk 18:00–23:00; walka trwa 20 minut gry
  const FIN0 = 26, FINX = 3; // finał: dni 26–28, najgłębszy poziom liczy się potrójnie
  const isFinal = () => dayOf(S.now) >= FIN0;
  const ptsOf = t => t.pts * (t.L === NL - 1 && isFinal() ? FINX : 1);
  const SEASON_DAYS = 28, WIN0 = 18 * 60, WIN1 = 23 * 60, DUR = 20;
  const DOW = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sob', 'Nd'];
  const dayOf = m => Math.floor(m / 1440) + 1;
  const p2 = n => String(n).padStart(2, '0');
  const hm = m => { const x = ((m % 1440) + 1440) % 1440; return p2(Math.floor(x / 60)) + ':' + p2(x % 60); };
  const dayName = d => { const t = dayOf(S.now); return d === t ? 'Dziś' : d === t + 1 ? 'Jutro' : d === t - 1 ? 'Wczoraj' : DOW[(d + 4) % 7]; };
  const fmtWhen = m => dayName(dayOf(m)) + ' ' + hm(m);
  const whenIn = m => { const t = fmtWhen(m); return t[0].toLowerCase() + t.slice(1); }; // w środku zdania małą literą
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
    for (const c of cand) { if (c < S.now + 60 || c + DUR > SEASON_DAYS * 1440) continue; if (out.length && dayOf(c) === dayOf(out[out.length - 1]) && out.length > 1) continue; out.push(c); if (out.length === 4) break; }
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
  if (!CLEAN) {
  addBattle(0, findAttack(0, 1, anyDir) || findAttack(0, 'any', anyDir), 0, 0, 'ok');
  addBattle(3, findAttack(3, 0, ['dol', 'bok', 'gora']) || [1, 2, 4, 5].map(c => findAttack(c, 0, anyDir)).find(Boolean), 1, 1, 'ok');
  addBattle(4, findAttack(4, 2, anyDir) || findAttack(4, 'any', anyDir), 2, 0, 'wait');
  addBattle(0, findAttack(0, null, ['gora', 'bok'], [...all].filter(t => t.bot !== null).sort((a, b) => b.L - a.L)), 3, 0, 'exp');
  }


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
  const AXI = 1.42, WALL = 11; let AX = AXI;
  const hexA = (x, y, s, ax = AX) => { let p = ''; for (let i = 0; i < 6; i++) { const a = (60 * i - 30) * Math.PI / 180; p += (x + s * ax * Math.cos(a)).toFixed(1) + ',' + (y + s * Math.sin(a)).toFixed(1) + ' '; } return p; };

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
    render2D();
    setTimeout(() => resolve(b, win), RM ? 0 : 650);
    setTimeout(() => { S.fx = null; render2D(); }, RM ? 0 : 1500);
  }
  function resolve(b, win) {
    const a = CLANS[b.att], d = b.def !== null ? CLANS[b.def] : null, t = b.t;
    let html;
    b.done = true;
    const was = t.owner;
    if (win) {
      t.owner = b.att; t.bot = null; t.held = 0; t.def = 0;
      if (t.crate) { say(`<b>${a.tag}</b> otworzyli skrzynię zrzutu na terenie ${t.name}: +${t.crate} pkt.`, t, 'quiet'); S.season[b.att] += t.crate; t.crate = 0; }
      html = d
        ? `<b>${a.tag}</b> przejęli teren ${t.name} od ${d.tag}, atak ${DIRL[b.dir]}.`
        : b.bot !== null ? `<b>${a.tag}</b> wybili ${botAcc(BOTS[b.bot])} i zajęli teren ${t.name}.`
        : `<b>${a.tag}</b> dokopali się pierwsi i zajęli teren ${t.name}.`;
    } else {
      if (d) t.def++;
      html = d
        ? `<b>${d.tag}</b> obronili teren ${t.name} przed ${a.tag}.`
        : b.bot !== null ? `${BOTS[b.bot].name} odparli wyprawę <b>${a.tag}</b> na teren ${t.name}.`
        : `Wyprawa <b>${a.tag}</b> na teren ${t.name} nie dotarła do komnaty.`;
    }
    if (b.wo) html += ` ${b.wo}`;
    const rep = report(b, win, html);
    closeOrders(b, win, rep);
    S.battles = S.battles.filter(x => x !== b);
    const mine = b.att === S.me || b.def === S.me;
    if (mine) { S.tally[win === (b.att === S.me) ? 'won' : 'lost']++; if (win) S.tally[was === S.me ? 'gone' : 'got']++; }
    const l = say(html, t, mine ? (win === (b.att === S.me) ? 'good' : 'alarm') : 'quiet', rep); l.snap = snap(html, t);
    S.flash.set(t.key, performance.now());
    renderAll();
  }
  // wyzwanie z planu ataku; zwraca walkę
  function sendChallenge(f) {
    const t = f.t, src = sources(t, S.me)[f.src], sl = slotList();
    if (!src || !sl.length || battleOn(t)) return null;
    const st = t.owner === null ? 'exp' : 'wait', at = sl[f.slot] ?? sl[0];
    const b = newBattle({ att: S.me, def: t.owner, bot: t.bot, t, from: src.from, dir: src.dir, via: src.via, at, fmt: f.fmt, st });
    const a = CLANS[S.me];
    say(t.owner === null
      ? `<b>${a.tag}</b> ruszają na ${t.bot !== null ? botAcc(BOTS[t.bot]) : 'wyprawę'} na teren ${t.name} (${fmtWhen(at)}).`
      : `<b>${a.tag}</b> wyzwali ${CLANS[t.owner].tag} o teren ${t.name} na ${whenIn(at)}.`, t, 'quiet');
    syncOrders(b);
    return b;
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
      return `<g class="nbk" data-k="${n.key}" style="cursor:pointer"><rect x="${x}" y="${y}" width="76" height="24" fill="${fill2d(n)}"/>${n.bot !== null && explored(n) ? `<rect x="${x}" y="${y}" width="76" height="24" fill="url(#hatch)"/>` : ''}<text x="${x + 38}" y="${y + 16}" text-anchor="middle" fill="${ink}">${lvTxt(n.L).replace('poziom ', '')}${tg}</text></g>`;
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
    g += `<text x="${cx}" y="${cy + 3.5}" text-anchor="middle" fill="${explored(t) && (t.owner !== null || t.bot !== null) ? '#111' : '#eee'}" font-size="9" font-weight="600">tu</text>`;
    g += `<text class="lab" x="0" y="25">w górę</text><text class="lab" x="0" y="${cy + 4}">w bok</text><text class="lab" x="0" y="189">w dół</text>`;
    return `<svg class="nb" viewBox="0 0 250 204">${g}</svg>`;
  }

  function renderCard() {
    if (S.dig) return renderDigCard();
    const t = S.sel, lv = LEVELS[t.L], ex = explored(t), me = S.me, mc = CLANS[me];
    const o = t.owner !== null ? CLANS[t.owner] : null;
    S.path = null;
    const bt = t.bot !== null ? BOTS[t.bot] : null;
    let h = `<div class="c-code">${t.L === 0 ? 'powierzchnia' : 'poziom −' + t.L} · ${lv.name.toLowerCase()}</div>
      <div class="c-name">${ex ? t.name : 'Nieodkryty'}</div>
      <div class="c-meta">${t.L === 0 ? 'Na powierzchni' : `<b>${lv.depth} m</b> pod ziemią`} · teren daje <b>${ex ? ptsOf(t) : '?'} pkt</b> dziennie${ex && ptsOf(t) !== t.pts ? ' <em class="fx3">finał ×' + FINX + '</em>' : ''}</div>
      <div class="val">${ex ? `${t.ore !== null ? `<span class="v-lv">za poziom +${lv.tok}</span><span class="v-plus">+</span>${chip(t.ore, 'big')}<span class="v-ore"><b>${ORES[t.ore].name}</b> +${ORES[t.ore].pts}</span>` : '<span class="v-none">bez złoża</span>'}` : '<span class="v-none">złoże nieznane, trzeba zejść i sprawdzić</span>'}</div>`;
    if (o) h += `<div class="own">${embSVG(t.owner, 'big')}<div><div class="who">${o.name}</div><div class="sub">trzymają od ${t.held} ${plural(t.held, 'dnia', 'dni', 'dni')} · ${t.def} ${plural(t.def, 'obrona', 'obrony', 'obron')} · ${o.members} graczy${alliesOf(t.owner).length ? ` · sojusz z ${alliesOf(t.owner).map(c => CLANS[c].tag).join(', ')}` : ''}</div></div></div>`;
    else if (bt && ex) h += `<div class="own"><span class="emb bot" style="background-color:${bt.color}">${icoSVG(bt.icon)}</span><div><div class="who">${bt.name} <span class="bot-l">bot</span></div><div class="sub">${bt.what} · siła ${'●'.repeat(bt.power)}${'○'.repeat(3 - bt.power)} · same nie atakują</div></div></div>`;
    else if (ex) h += `<div class="own">${sw(null)}<div><div class="who">Wolny teren</div><div class="sub">nikt jeszcze nie dokopał się do komnaty</div></div></div>`;
    else h += `<div class="own"><span class="sw" style="background:${FOG};color:#6a625a">?</span><div><div class="who">Nieodkryty</div><div class="sub">żaden klan nie stoi obok, nad ani pod nim</div></div></div>`;
    const b = battleOn(t);
    if (b) {
      const a = CLANS[b.att], d = b.def !== null ? CLANS[b.def] : null, bb = b.bot !== null ? BOTS[b.bot] : null;
      h += `<div class="battle-box${b.live ? ' live' : ''}"><h4>${b.live ? '<i class="dot"></i>Walka trwa' : d ? 'Walka umówiona' : bb ? 'Wyprawa na boty' : 'Wyprawa'} <span>${b.live ? `${hm(b.at)}–${hm(b.at + DUR)} · koniec <i data-cd="${b.at + DUR}">${fmtIn(b.at + DUR)}</i>` : `${fmtWhen(b.at)} · <i data-cd="${b.at}">${fmtIn(b.at)}</i>`}</span></h4>
        <p><b>${a.tag}</b> ${d ? 'atakują' : bb ? 'idą na ' + botAcc(bb) : 'idą'} ${DIRL[b.dir]}, z terenu ${b.from.name} · ${FMTS[b.fmt]}${b.st === 'wait' ? ' · czeka na potwierdzenie ' + d.tag : ''}</p>
        <p class="note">W grze: ${d ? GAME[b.dir] : bb ? BOTGAME : 'kto pierwszy dokopie się do pustej komnaty i utrzyma ją 2 minuty.'}</p>
        ${b.via !== undefined && b.via !== null ? `<p class="note">Idą przez teren sojusznika: ${CLANS[b.via].tag}.</p>` : ''}
        ${b.live ? `<button class="go" data-oact="watch" data-b="${b.id}">Oglądaj walkę</button>` : `<button class="go ghost" data-oact="skipto" data-b="${b.id}">Przewiń do tej walki</button>`}</div>`;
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
      const src = sources(t, me), pk = t.owner !== null ? pactOf(t.owner, me) : null;
      if (pk) h += pactCard(pk);
      else if (src.length && !b) {
        const dirs = [...new Set(src.map(x => DIRL[x.dir]))].join(', '), own = src.some(x => x.via === undefined), sl = slotList();
        h += `<div class="blk"><h4>Możecie ${t.owner !== null ? 'ich zaatakować' : 'to zająć'}</h4>
          <p class="note">Dojście: ${dirs}${own ? '' : `, przez teren sojusznika ${CLANS[src[0].via].tag}`}. Szansa przy pełnym składzie ok. <b class="pc">${Math.round(chance(t, 1, .75) * 100)}%</b>.</p>
          ${S.role !== 'lider' ? '<p class="note">Cele ataku wybiera lider klanu.</p>' : sl.length ? `<button class="go" data-oact="plan" data-t="${t.key}">Zaplanuj ${t.owner !== null ? 'atak' : 'wyprawę'}</button>` : '<p class="note">Sezon się kończy, nowych walk już nie umówicie.</p>'}</div>`;
      } else if (!src.length) {
        const p = pathTo(t, me);
        S.path = p;
        if (p) {
          const n = p.length - 1;
          const arrow = (a, z) => z.L > a.L ? '↓' : z.L < a.L ? '↑' : '→';
          h += `<div class="blk"><h4>Droga ${mc.tag}</h4>
            <p>Nie macie tu dojścia. Najbliżej: <b>${n} ${plural(n, 'walka', 'walki', 'walk')}</b>.</p>
            <div class="path">${p.map((x, i) => (i ? `<em>${arrow(p[i - 1], x)}</em>` : '') + `<span style="border-color:${fill2d(x)}">${x.name}</span>`).join('')}</div>
            <p class="note">Droga jest zaznaczona na mapie poziomu. ↓ zejście niżej, ↑ wyjście wyżej, → w bok.</p>
            <button class="go ghost" data-act="goto" data-k="${p[1].key}">Pokaż pierwszy krok</button></div>`;
        } else {
          h += `<div class="blk"><h4>Droga ${mc.tag}</h4><p class="note">Twój klan nie trzyma żadnego terenu na tej mapie.</p></div>`;
        }
      }
    }
    const passHTML = (P0, dirTxt, n) => `<div class="pass" style="--pc:${P0.col}">${icoSVG(P0.icon)}<div><b>${P0.name}</b> ${dirTxt} <a data-k="${n.key}">${explored(n) ? n.name : 'nieodkryty'}</a><span>${P0.what}</span></div></div>`;
    if (passOf(t)) h += passHTML(passOf(t), '▼ w dół do', down(t));
    if (up(t)) h += passHTML(passOf(up(t)), '▲ w górę do', up(t));
    if (t.dug) h += buildHTML(t);
    if (ex && t.crate) h += `<div class="crate">${icoSVG('wooden-crate')}<div><b>Zrzut zaopatrzenia</b> · ${CRATE}. +${t.crate} pkt jednorazowo dla klanu, który pierwszy zajmie teren.</div></div>`;
    h += nbSVG(t);

    $('#card').innerHTML = h;
  }

  $('#card').addEventListener('click', e => {
    const el = e.target.closest('[data-act],[data-k]');
    if (!el) return;
    const act = el.dataset.act, i = +el.dataset.i;
    if (!act && el.dataset.k) return select(tiles.get(el.dataset.k));
    if (act === 'dig') return startDig();
    else if (act === 'digdone') return finishDig(digAt(S.dig.L, S.dig.q, S.dig.r));
    else if (act === 'digstop') return stopDig(digAt(S.dig.L, S.dig.q, S.dig.r));
    else if (act === 'build') return startBuild(S.sel, i);
    else if (act === 'builddone') return finishBuild(S.sel);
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
  // v13: przekrój jako stos pięter: numer i głębokość po lewej, mapki ułożone dokładnie nad sobą, pionowe linie to przejścia
  function floors(W, H) {
    const gap = 5, fh = (H - gap * (NL - 1)) / NL, LC = 46, ky = .6, f1 = v => v.toFixed(1), Q = t => [SQ3 * (t.q + t.r / 2) * AXI, 1.5 * t.r * ky];
    const P = all.map(Q), x0 = Math.min(...P.map(v => v[0])), x1 = Math.max(...P.map(v => v[0])), hs = Array.from({ length: NL }, (_, L) => { const y = levelTiles(L).map(t => Q(t)[1]); return [Math.min(...y), Math.max(...y)]; });
    const s = Math.min((W - 8 - 136) / (x1 - x0 + 2.5), ...hs.map(h => (fh - 13) / (h[1] - h[0] + 1.5))), cx = W - 7 - s * (x1 + 1.25);
    const hx = (x, y, k) => [0, 1, 2, 3, 4, 5].map(i => { const a = (60 * i - 30) * Math.PI / 180; return f1(x + k * AXI * Math.cos(a)) + ',' + f1(y + k * ky * Math.sin(a)); }).join(' ');
    const Y = L => L * (fh + gap), cyL = hs.map((h, L) => Y(L) + 1 + (fh - 5) / 2 - s * (h[0] + h[1]) / 2), at = t => { const p = Q(t); return [cx + p[0] * s, cyL[t.L] + p[1] * s]; };
    let g = '<defs>', b = '';
    for (let L = 0; L < NL; L++) {
      const y = Y(L), ts = levelTiles(L), my = ts.filter(t => t.owner === S.me).length, bs = S.battles.filter(x => x.t.L === L), live = bs.some(x => x.live), sel = S.focus === L;
      g += `<clipPath id="flC${L}"><rect x="0" y="${f1(y)}" width="${W}" height="${f1(fh)}"/></clipPath>`;
      b += `<g class="ul-band${sel ? ' sel' : ''}" data-l="${L}"><rect x="0" y="${f1(y)}" width="${W}" height="${f1(fh)}" fill="${shade(EARTH[L], .62)}"/>`
        + `<g clip-path="url(#flC${L})"><image href="${bioURL(L, BAND_W, BAND_H, 1.6)}" x="0" y="${f1(y)}" width="${W}" height="${f1(Math.max(fh, W * .6))}" preserveAspectRatio="xMidYMid slice" opacity=".34"/></g>`
        + `<rect x="0" y="${f1(y)}" width="${W}" height="1.6" fill="rgba(255,255,255,.3)"/><rect class="fl-c" x="0" y="${f1(y)}" width="${LC}" height="${f1(fh)}"/>`
        + `<text class="fl-n" x="${LC / 2}" y="${f1(y + fh / 2 + 5)}">${lvName(L)}</text><text class="fl-d" x="${LC / 2}" y="${f1(y + fh / 2 + 21)}">${LEVELS[L].depth} m</text>`;
      ts.forEach(t => { const [x, yy] = at(t); b += `<polygon points="${hx(x, yy + 3.4, s)}" fill="rgba(0,0,0,.75)"/>`; });
      ts.forEach(t => {
        const [x, yy] = at(t), ex = explored(t), own = ex && t.owner !== null, mine = own && t.owner === S.me;
        b += `<polygon points="${hx(x, yy, s * (own ? 1 : .9))}" fill="${!ex ? '#1b1917' : own ? (mine ? CLANS[t.owner].color : mixH(CLANS[t.owner].color, '#2b2824', .28)) : t.bot !== null ? '#77736c' : '#453e36'}"${own ? '' : ' stroke="rgba(0,0,0,.5)" stroke-width=".7"'}/>${mine ? `<polygon points="${hx(x, yy, s * .84)}" fill="none" stroke="#fff" stroke-width="1.1"/>` : ''}`;
      });
      b += `<text class="fl-t" x="${LC + 9}" y="${f1(y + 21)}">${LEVELS[L].name}</text><text class="bm-1" x="${LC + 9}" y="${f1(y + 40)}">${my || ts.some(t => t.owner !== null) ? `Wasze: ${my} z ${ts.length}` : 'Same boty'}</text>`
        + (live || bs.length ? `<text class="bm-2${live ? ' on' : ''}" x="${LC + 9}" y="${f1(y + 56)}">${live ? 'Trwa walka' : `${bs.length} ${plural(bs.length, 'umówiona walka', 'umówione walki', 'umówionych walk')}`}</text>` : '')
        + `<rect class="ul-dim" x="0" y="${f1(y)}" width="${W}" height="${f1(fh)}" fill="#050506"/></g>`;
    }
    // przejścia: linia od terenu do terenu pod nim
    let c = '';
    all.forEach(t => { if (!passOf(t)) return; const d = T(t.L + 1, t.q, t.r); if (!d) return; const [x, y] = at(t), [, y2] = at(d); c += `<path d="M${f1(x)} ${f1(y)}V${f1(y2)}" stroke="#0a0806" stroke-width="3.6"/><path d="M${f1(x)} ${f1(y)}V${f1(y2)}" stroke="#fff" stroke-width="1.5"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2.3" fill="#fff" stroke="#0a0806"/><circle cx="${f1(x)}" cy="${f1(y2)}" r="2.3" fill="#fff" stroke="#0a0806"/>`; });
    S.battles.forEach(x => { const [a, y] = at(x.t), k = x.live; c += `<circle cx="${f1(a)}" cy="${f1(y)}" r="6.4" fill="${k ? '#FFA51F' : '#0d0f13'}" stroke="${k ? '#1a1206' : '#fff'}" stroke-width="1.1"/><path d="M${f1(a - 2.8)} ${f1(y - 2.8)}l5.6 5.6m0 -5.6l-5.6 5.6" stroke="${k ? '#1a1206' : '#fff'}" stroke-width="1.7"/>`; });
    b += `<g fill="none" pointer-events="none">${c}</g>`;
    if (S.focus !== null) b += `<rect class="ul-hi" id="bdHi" x="1.3" y="${f1(Y(S.focus) + 1.3)}" width="${W - 2.6}" height="${f1(fh - 2.6)}" fill="none" stroke="#FFA51F" stroke-width="2.6"/>`;
    return g + '</defs>' + b;
  }
  const mixH = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const lum = h => (parseInt(h.slice(1, 3), 16) * .299 + parseInt(h.slice(3, 5), 16) * .587 + parseInt(h.slice(5, 7), 16) * .114) / 255;

  // ---------- lewa szyna: ta sama tablica poziomów ----------
  const boardEl = $('#board');
  function renderRail() {
    const r = boardEl.getBoundingClientRect(), W = r.width > 0 && r.height > 0 ? Math.max(300, Math.round(430 * r.width / r.height)) : 300;
    // pas poziomu nie niższy niż ~100 jednostek, żeby godła, podpisy i punkty się nie nakładały
    const H = r.width > 0 && r.height > 0 ? Math.max(430, Math.round(W * r.height / r.width)) : 640;
    boardEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
    boardEl.classList.toggle('focus', S.focus !== null);
    boardEl.innerHTML = floors(W, H);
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
    all.forEach(t => { if (t.L === L && t.owner !== null) sum.set(t.owner, (sum.get(t.owner) || 0) + ptsOf(t)); });
    return [...sum].map(([c, pts]) => ({ c, pts, n: all.filter(t => t.L === L && t.owner === c).length })).sort((a, b) => b.pts - a.pts || b.n - a.n).slice(0, 3);
  }
  const RANKC = ['#e2b84f', '#c3c7cd', '#c08457'];
  let podKey = '';

  // przybliżenie mapy poziomu na telefonie: ZK px na jednostkę rysunku (heks ma promień 46 jednostek, więc ok. 40 px)
  const ZK = 1; let zoomL = null, UIK = 1, padT = 0, padB = 0;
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
    const rr = rng(100 + L * 17); let fitW = 0, fitH = 0;
    {
      // kształt heksów dobrany tak, żeby mapa z miejscami do kopania wypełniła wolne pole między przyciskiem a kluczem
      const pts = levelTiles(L).map(t => [t.q, t.r]), wr = $('#mapWrap'), cw = wr.clientWidth, ch = wr.clientHeight, whole = !(touchMap() && S.zoom);
      for (let r = -R2; r <= R2; r++) for (let q = -R2; q <= R2; q++) if (digAt(L, q, r) || (digOk(L, q, r) && digFrom(L, q, r, me).length)) pts.push([q, r]);
      const span = a => Math.max(...a) - Math.min(...a), sx = span(pts.map(([q, r]) => SQ3 * (q + r / 2))), sy = span(pts.map(p => 1.5 * p[1])) + 2.4;
      padB = !whole ? 0 : Math.max(landPhone() && cw < 700 ? 48 : 30, $('#lvKey').offsetHeight - 16);
      const phone = touchMap(), land = matchMedia(LAND).matches, zb = $('#zoomBtn').offsetWidth + 14, uy = pts.map(p => 1.5 * p[1]), ux = pts.map(([q, r]) => SQ3 * (q + r / 2)), my = Math.min(...uy), mx = (Math.min(...ux) + Math.max(...ux)) / 2;
      let sc = 1;
      // przycisk stoi w prawym górnym rogu: mapa wchodzi obok niego, a schodzi niżej tylko wtedy, gdy by na nią zachodził
      for (padT of !whole ? [0] : phone && !land ? [10, 24, 38, 54] : [10]) {
        const free = ch - padT - padB, ok = cw > 0 && free > 0;
        AX = whole && ok ? Math.max(phone ? 1 : 1.18, Math.min(phone ? 1.72 : AXI, cw / free * sy / (sx + 1.9))) : AXI;
        sc = ok ? Math.min(cw / ((sx + 1.9) * AX * s), free / (sy * s)) : 1;
        const k = sc * s, y0 = padT + (free - sy * k) / 2 + 1.2 * k;
        if (!ok || !pts.some((_, n) => cw / 2 + ((ux[n] - mx) * AX + .866 * AX) * k > cw - zb && y0 + (uy[n] - my - .8) * k < 52)) break;
      }
      UIK = whole && touchMap() ? Math.max(1, Math.min(2.7, 1 / sc)) : 1;
      fitW = whole ? cw / sc / 2 + Math.abs(mx * s * AX) + s : 0; fitH = whole ? ch / sc / 2 + (Math.max(...uy.map(Math.abs)) + 1) * s * .5 : 0;
    }
    const cells = [];
    for (let r = -R2; r <= R2; r++)
      for (let q = Math.max(-R2, -r - R2); q <= Math.min(R2, -r + R2); q++)
        cells.push({ q, r, x: SQ3 * s * (q + r / 2) * AX, y: 1.5 * s * r, t: T(L, q, r), ob: obstAt(L, q, r) });
    const at = (q, r) => cells.find(c => c.q === q && c.r === r);
    const xw = SQ3 * s * (R2 + 0.5) * AX + 6, yh = 1.5 * s * R2 + s + 6 + WALL;
    const byType = {};
    cells.filter(c => c.ob).forEach(c => (byType[c.ob] = byType[c.ob] || []).push(c));
    const digsL = S.digs.filter(d => d.L === L), digCells = digsL.map(d => cells.find(c => c.q === d.q && c.r === d.r)).filter(Boolean);
    const mode = S.replay !== null ? 'kto' : S.mode;
    const candAll = cells.filter(c => c.ob && digOk(L, c.q, c.r) && digFrom(L, c.q, c.r, me).length), cand = candAll.filter(c => mode === 'co' || (S.dig && S.dig.q === c.q && S.dig.r === c.r));
    const cen = list => [list.reduce((a, c) => a + c.x, 0) / list.length, list.reduce((a, c) => a + c.y, 0) / list.length];
    const hp = (c, k = 1.02) => hexPts(c.x, c.y, s * k);
    const f1 = v => v.toFixed(1);
    let defs = '', g = '';

    // bryły: skała, gruz, beton, kryształy, magma, las, miny (z reliefem)
    // malowany teren poziomu pod całą mapą; przeszkody to przyciemniona skała, tereny to płyty z tego samego terenu
    // v11: teren namalowany z zapasem, bo mapa wypełnia ekran o innym kształcie niż sama plansza
    const XW = Math.max(xw * 1.3, fitW), YH = Math.max(yh * 1.7, fitH);
    const bio = bioURL(L, Math.round(2 * XW), Math.round(2 * YH), 1.25, true), bioImg = `<image href="${bio}" x="${f1(-XW)}" y="${f1(-YH)}" width="${f1(2 * XW)}" height="${f1(2 * YH)}" preserveAspectRatio="none"/>`;
    g += bioImg + `<rect x="${f1(-XW)}" y="${f1(-YH)}" width="${f1(2 * XW)}" height="${f1(2 * YH)}" fill="#050403" opacity=".55"/>`;
    g += `<g opacity=".8">` + cells.filter(c => c.ob && SOLID.includes(kindOf(c.ob)))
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
    const tc = cells.filter(c => c.t);
    // v13: jeden widok = jedno pytanie. „kto”: obszary klanów i walki, „co”: gdzie możecie uderzyć albo kopać, „pkt”: ile daje teren
    const full = touchMap() && !S.zoom, U = UIK, u = full ? U * .85 : 1; // u: powiększenie napisów, gdy na telefonie widać całą mapę
    const own = t => explored(t) && t.owner !== null, same = (t, i) => { const [dq, dr] = EDGE_DIR[i], n = T(L, t.q + dq, t.r + dr); return n && own(n) && n.owner === t.owner; };
    const kR = t => own(t) ? 1.004 : .92, raised = t => own(t) || (explored(t) && t.bot !== null);
    const V = (c, i, k) => { const a = (60 * i - 30) * Math.PI / 180; return [c.x + s * k * AX * Math.cos(a), c.y + s * k * Math.sin(a)]; };
    defs += `<clipPath id="tilesC">${tc.filter(c => !raised(c.t)).map(c => `<polygon points="${hexPts(c.x, c.y, s * .92)}"/>`).join('')}</clipPath>`;
    g += `<g clip-path="url(#tilesC)">${bioImg}</g>`;
    const reach = new Map(); if (mode === 'co') tc.forEach(c => { const t = c.t; if (t.owner !== me && explored(t) && sources(t, me).length) reach.set(t, battleOn(t) ? -1 : chance(t, 1, .75)); });
    const colOf = t => {
      const base = own(t) ? CLANS[t.owner].color : t.bot !== null ? '#7d7a73' : '#4a443b';
      if (mode === 'co') return reach.has(t) || t.owner === me ? base : mixH(base, '#25221e', t.owner !== null ? .8 : .62);
      if (mode === 'pkt') return own(t) ? mixH(base, '#25221e', t.owner === me ? .12 : .45) : base;
      return own(t) && t.owner !== me ? mixH(base, '#2b2824', .24) : base;
    };
    // obszary: spójne grupy terenów jednego klanu albo botów; godło raz na obszar, na jego środku
    const head = new Set(), pactT = new Map(), seen = new Set(), byT = new Map(tc.map(c => [c.t, c]));
    tc.forEach(({ t }) => {
      if (seen.has(t) || !explored(t) || isFree(t)) return;
      const grp = [], q = [t]; seen.add(t);
      while (q.length) { const x = q.pop(); grp.push(x); hN(x).forEach(n => { if (!seen.has(n) && explored(n) && !isFree(n) && n.owner === t.owner && n.bot === t.bot) { seen.add(n); q.push(n); } }); }
      const mx = grp.reduce((a, x) => a + byT.get(x).x, 0) / grp.length, my = grp.reduce((a, x) => a + byT.get(x).y, 0) / grp.length;
      grp.sort((a, b) => Math.hypot(byT.get(a).x - mx, byT.get(a).y - my) - Math.hypot(byT.get(b).x - mx, byT.get(b).y - my)); head.add(grp[0]);
      const pk = mode === 'kto' && grp[0].owner !== null && pactOf(grp[0].owner, me), at2 = pk && (grp.slice(1).find(x => !passOf(x) && !up(x) && !battleOn(x)) || (!passOf(grp[0]) && !up(grp[0]) && grp[0]));
      if (at2) pactT.set(at2, pk.kind);
    });
    // bryły ziemi pod terenami klanów i botów; wolne komory są zagłębione
    {
      const quad = (p, q, d0, d1) => [[p[0], p[1] + d0], [q[0], q[1] + d0], [q[0], q[1] + d1], [p[0], p[1] + d1]].map(v => f1(v[0]) + ',' + f1(v[1])).join(' '), e = EARTH[Math.min(L, EARTH.length - 1)];
      let sh = '', w = '';
      tc.filter(c => raised(c.t)).forEach(c => {
        const k = kR(c.t), v1 = V(c, 1, k), v2 = V(c, 2, k), v3 = V(c, 3, k), col = colOf(c.t);
        sh += `<polygon points="${hexPts(c.x + 5, c.y + WALL + 5, s * k)}"/>`;
        w += `<polygon points="${quad(v2, v3, 0, WALL)}" fill="${shade(e, 1.05)}"/><polygon points="${quad(v1, v2, 0, WALL)}" fill="${shade(e, .62)}"/><polygon points="${quad(v2, v3, 0, 3.4)}" fill="${shade(col, .85)}"/><polygon points="${quad(v1, v2, 0, 3.4)}" fill="${shade(col, .6)}"/>`;
      });
      g += `<g fill="rgba(0,0,0,.55)">${sh}</g><g class="walls">${w}</g>`;
    }
    let ordL = '', bt2 = '', arr = '';
    const ico = (n, x, y, w, col, st = '') => `<svg x="${f1(x - w / 2)}" y="${f1(y - w / 2)}" width="${f1(w)}" height="${f1(w)}" viewBox="0 0 512 512"><path fill="${col}" ${st} d="${ICON[n] || ''}"/></svg>`;
    tc.forEach(c => {
      const t = c.t, ex = explored(t), o = own(t), bot = ex && t.bot !== null, mine = t.owner === me, sel = t === S.sel && !full || t === S.sel && document.querySelector('#sheet.open'), k = kR(t), pts = hexPts(c.x, c.y, s * k);
      const col = colOf(t), ink = !ex ? '#77716a' : o || bot ? (lum(col) > .36 ? '#111' : '#f4f1ea') : '#d9d2c4', hd2 = head.has(t), dim = mode === 'co' && !mine && !reach.has(t);
      let h = `<g class="t2${o || bot ? '' : ' nt'}${mine ? ' me' : ''}${dim ? ' dim' : ''}" data-k="${t.key}"><polygon points="${pts}" fill="${!ex ? FOG : col}"${o || bot ? '' : ` fill-opacity="${ex ? .5 : .9}" stroke="rgba(255,255,255,${ex ? .28 : .12})" stroke-width="1.2"`}/>`;
      if (bot) h += `<polygon points="${pts}" fill="url(#hatch)" opacity=".7"/>`;
      if (o) { // cienkie linie w środku obszaru, wyraźny brzeg na zewnątrz
        let inn = '', out = '';
        for (let i = 0; i < 6; i++) { const e = same(t, i), a = V(c, i, e ? .99 : .95), b = V(c, i + 1, e ? .99 : .95), d = `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; if (e) { if (i < 3) inn += d; } else out += d; }
        h += `<path d="${inn}" stroke="rgba(0,0,0,.28)" stroke-width="1.3"/>` + (out ? `<path d="${out}" stroke="${mine && mode !== 'pkt' ? '#fff' : shade(col, 1.35)}" stroke-width="${mine && mode !== 'pkt' ? 3.4 : 1.8}" stroke-linecap="round"/>` : '');
      }
      let emb = 0;
      const name = y => full ? '' : `<text class="t2-name" x="${f1(c.x)}" y="${f1(y)}" data-y="${f1(y)}" fill="${ink}" data-full="${t.name}">${t.name}</text>`;
      if (!ex) h += `<text class="t2-q" x="${f1(c.x)}" y="${f1(c.y + 9)}">?</text>`;
      else if (mode === 'pkt') {
        const hasOre = t.ore !== null, O = hasOre && ORES[t.ore], ny = c.y + (full ? 5 * U : -2);
        const n1 = full ? 15.5 * U : 25, ow = full ? 16 * U : 25, oh = full ? 13 * U : 18, dx = full ? 9 * U : 13;
        h += `<text class="t2-num" x="${f1(c.x - (hasOre ? dx : 0))}" y="${f1(ny)}" fill="${ink}" style="font-size:${f1(n1)}px">${ptsOf(t)}</text>`;
        if (hasOre) h += `<rect x="${f1(c.x + (full ? 1 * U : 5))}" y="${f1(ny - oh * (full ? .92 : .94))}" width="${f1(ow)}" height="${f1(oh)}" fill="${O.color}" stroke="rgba(0,0,0,.7)"/><text class="t2-ore" x="${f1(c.x + (full ? 9 * U : 17.5))}" y="${f1(ny - (full ? 1.6 * U : 3))}" fill="${O.ink}" style="font-size:${full ? f1(10.5 * U) : 13}px">${O.sym}</text>`;
        h += name(c.y + s * .42); emb = 1;
      } else {
        const top = c.y - s * .3, lowP = mode === 'kto' && (passOf(t) || up(t)), w = full ? 17 * U : 27, ey = full ? c.y - (lowP ? s * .4 : 0) : top;
        if (o && hd2 && !(mode === 'co' && !mine)) { h += embNest(t.owner, c.x - w / 2, ey - w * .54, w); emb = 1; }
        else if (bot && hd2 && !reach.has(t)) { h += ico(BOTS[t.bot].icon, c.x, ey, full ? 16 * U : 22, dim ? '#5d5a54' : '#23211e'); emb = 1; }
        else if (t.crate && mode === 'kto') { h += ico('wooden-crate', c.x, ey, full ? 14 * U : 24, '#e0a43a', 'stroke="#0b0b0d" stroke-width="36" paint-order="stroke"'); emb = 1; }
        const P = mode === 'co' ? reach.get(t) : undefined, pd = mode === 'kto' && passOf(t), pu = mode === 'kto' && up(t), low = P >= 0 || pd || pu;
        h += name(c.y + (emb ? s * .3 : low ? s * .02 : 5));
        const by = full ? c.y + (P !== undefined ? 0 : emb ? s * .42 : battleOn(t) ? s * .3 : s * .1) : c.y + (emb ? s * .58 : s * .42);
        if (P >= 0) { const w2 = full ? 33 * U : 46, h2 = full ? 16 * U : 20; h += `<g class="hitp"><path d="M${f1(c.x - w2 / 2 + 4)} ${f1(by - h2 / 2)}H${f1(c.x + w2 / 2)}L${f1(c.x + w2 / 2 - 4)} ${f1(by + h2 / 2)}H${f1(c.x - w2 / 2)}Z" fill="#FFA51F" stroke="#1a1206" stroke-width="1"/><text x="${f1(c.x)}" y="${f1(by + (full ? 4.3 * U : 5.2))}" fill="#1a1206" style="font-size:${full ? f1(12 * U) : 15}px">${Math.round(P * 100)}%</text></g>`; }
        // przejście na inny poziom: strzałka i numer poziomu, dotknięcie tam prowadzi
        const pill = (x, dn) => {
          const to = lvName(L + (dn ? 1 : -1)), z = full ? U * .82 : 1, w2 = (pd && pu && full ? 27 : 34) * z, h2 = 17 * z, a = x - w2 / 2 + (pd && pu && full ? 3 : 5) * z;
          return `<g class="pps" data-lv="${L + (dn ? 1 : -1)}"><rect x="${f1(x - w2 / 2)}" y="${f1(by - h2 / 2)}" width="${f1(w2)}" height="${f1(h2)}" fill="#0d0f13" stroke="rgba(255,255,255,.55)" stroke-width="${f1(z)}"/><path d="M${f1(a)} ${f1(by + (dn ? -3 : 3.4) * z)}h${f1(8 * z)}l${f1(-4 * z)} ${f1((dn ? 6.5 : -6.5) * z)}z" fill="#fff"/><text x="${f1(x + 5.5 * z)}" y="${f1(by + 4.6 * z)}" style="font-size:${f1(13 * z)}px">${to}</text></g>`;
        };
        const px = pd && pu ? (full ? 14 * U * .82 : 18.5) : 0;
        if (pd) h += pill(c.x - px, true); if (pu) h += pill(c.x + px, false);
      }
      h = h.replace('<g class="t2', `<g data-sl="${emb}" class="t2`);
      if (reach.has(t) && !sel) h += `<polygon points="${hexPts(c.x, c.y, s * .93)}" fill="none" stroke="#fff" stroke-width="2.6"/>`;
      g += h + '</g>';
      if (sel) ordL += `<polygon points="${hexPts(c.x, c.y, s * .97)}" fill="none" stroke="#0a0806" stroke-width="7"/><polygon points="${hexPts(c.x, c.y, s * .97)}" fill="none" stroke="#FFA51F" stroke-width="4"/>`;
      // umowa z Wami: słowo przy godle klanu
      if (pactT.has(t)) { const w2 = 46 * u, h2 = 16 * u, y = full && !hd2 ? c.y : c.y + s * .56; bt2 += `<g class="pbdg" data-k="${t.key}"><rect x="${f1(c.x - w2 / 2)}" y="${f1(y - h2 / 2)}" width="${f1(w2)}" height="${f1(h2)}" fill="#f4f1ea" stroke="#0a0806"/><text x="${f1(c.x)}" y="${f1(y + 4.4 * u)}" style="font-size:${f1(12.5 * u)}px">${pactT.get(t)}</text></g>`; }
    });
    g += digSVG(L, cells, cand, digsL, s);
    // walki: jedna wyraźna plakietka na celu i strzałka od strony, z której idzie atak
    const P2 = t => [SQ3 * s * (t.q + t.r / 2) * AX, 1.5 * s * t.r];
    const bPath = b => {
      const [x1, y1] = P2(b.from), [x2, y2] = P2(b.t);
      if (b.dir !== 'bok') { const on = b.t.L === L, [x, y] = on ? [x2, y2] : [x1, y1]; return { d: `M${f1(x)} ${f1(y - s * .9)}L${f1(x)} ${f1(y - s * .2)}` }; }
      const up2 = Math.abs(y2 - y1) < 1 ? s * .4 : 0; // strzałka w poziomie idzie nad nazwą terenu, nie po niej
      return { d: `M${f1(x1 + (x2 - x1) * .36)} ${f1(y1 + (y2 - y1) * .36 - up2)}L${f1(x1 + (x2 - x1) * .54)} ${f1(y1 + (y2 - y1) * .54 - up2)}` };
    };
    if (mode !== 'pkt') S.battles.forEach((b, idx) => {
      if (S.replay !== null || (b.t.L !== L && b.from.L !== L) || (S.fx && S.fx.b === b)) return;
      const mine = b.att === me || b.def === me, col = CLANS[b.att].color, here = b.t.L === L, [x, y] = P2(here ? b.t : b.from);
      if (!here && (!mine || mode === 'co' || battleOn(b.from))) return;
      if (mode === 'co' && b.att !== me && !(here && reach.has(b.t))) return;
      if (here && b.dir === 'bok' && (b.live || mine)) {
        defs += `<marker id="a2m${idx}" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="2.6" markerHeight="2.6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fff" stroke="#0b0b0d" stroke-width="1"/></marker>`;
        arr += `<path d="${bPath(b).d}" stroke="#0a0806" stroke-width="12" stroke-linecap="round"/><path d="${bPath(b).d}" stroke="#fff" stroke-width="7" stroke-linecap="round" marker-end="url(#a2m${idx})"/>`;
      }
      if (here && b.live) arr += `<polygon points="${hexPts(x, y, s * .96)}" fill="none" stroke="#FFA51F" stroke-width="3.6"/>`;
      const low = here && !passOf(b.t) && !up(b.t) && S.battles.some(z => z !== b && z.from === b.t && z.dir === 'bok' && z.t.r < b.t.r && (z.att === me || z.live)); // z tego terenu wychodzi strzałka w górę
      const txt = !here ? 'atak ' + (b.t.L > L ? '▼ ' : '▲ ') + lvName(b.t.L) : b.live ? null : mine ? fmtWhen(b.at) : '', cw2 = full ? 0 : b.live && here ? 40 : txt ? txt.length * 6.1 + 6 : 0, bw = 22 * u + cw2, bh = 20 * u, by = y + s * (low ? (full ? .26 : .56) : full ? -.62 : -.84), bx = x - bw / 2, on = b.live;
      bt2 += `<g class="wbdg" data-k="${(here ? b.t : b.from).key}"><rect x="${f1(bx)}" y="${f1(by - bh / 2)}" width="${f1(bw)}" height="${f1(bh)}" fill="${on ? '#FFA51F' : '#0d0f13'}" stroke="${on ? '#1a1206' : mine ? '#FFA51F' : 'rgba(255,255,255,.7)'}" stroke-width="1.6"/><path d="M${f1(bx + 5.5 * u)} ${f1(by - 5.5 * u)}l${f1(11 * u)} ${f1(11 * u)}m0 ${f1(-11 * u)}l${f1(-11 * u)} ${f1(11 * u)}" stroke="${on ? '#1a1206' : '#fff'}" stroke-width="${f1(2.6 * u)}"/>${cw2 ? `<text x="${f1(bx + 21 * u + cw2 / 2 - 2)}" y="${f1(by + 4.8)}" fill="${on ? '#1a1206' : '#fff'}"${on && here ? ` data-cm="${b.at + DUR}"` : ''}>${txt === null ? minLeft(b) : txt}</text>` : ''}</g>`;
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
    g += ordL + arr + bt2; // obrys wyboru, strzałki, na wierzchu plakietki
    // droga do celu (odcinki na tym poziomie)
    if (S.path && S.path.length > 1 && (!full || $('#sheet').classList.contains('open'))) {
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
      const tc = cells.filter(c => c.t || candAll.includes(c) || digCells.includes(c)), pad = s * 1.2, padX = s * AX * .95;
      let x0 = Math.min(...tc.map(c => c.x)) - padX, x1 = Math.max(...tc.map(c => c.x)) + padX;
      let y0 = Math.min(...tc.map(c => c.y)) - pad, y1 = Math.max(...tc.map(c => c.y)) + pad;
      const w = x1 - x0, h = y1 - y0;
      if (touchMap() && S.zoom && h < w * .8) { const d = (w * .8 - h) / 2; y0 -= d; y1 += d; }
      vb = [x0, y0, w, y1 - y0];
    }
    // v11: mapa wypełnia cały środek ekranu; kadr rośnie do kształtu ekranu (w granicach terenu), żeby nie było czarnych pasów
    {
      const wr = $('#mapWrap'), cw = wr.clientWidth, ch = wr.clientHeight;
      if (cw && ch) {
        const zk = touchMap() && S.zoom ? ZK : 0;
        let tw = zk ? cw / zk : vb[2], th = zk ? ch / zk : vb[3];
        if (!zk) {
          const k = Math.min(cw / vb[2], (ch - padT - padB) / vb[3]), w0 = cw / k, h0 = ch / k; // skala, przy której mapa mieści się między przyciskiem a kluczem
          vb = [vb[0] - (w0 - vb[2]) / 2, vb[1] - padT / k - ((ch - padT - padB) / k - vb[3]) / 2, w0, h0]; tw = w0; th = h0;
        }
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
    $('#zoomBtn').innerHTML = zoom ? '<i class="zi-out"></i>Cała mapa' : '<i class="zi-in"></i>Nazwy terenów';
    $('#zoomBtn').setAttribute('aria-pressed', String(!zoom));
    if (zoom) {
      map2d.style.width = Math.round(vb[2] * ZK) + 'px'; map2d.style.height = Math.round(vb[3] * ZK) + 'px';
      if (zoomL !== L) {
        const sc = cells.find(c => c.t && c.t === S.sel), cx = sc ? sc.x : vb[0] + vb[2] / 2, cy = sc ? sc.y : vb[1] + vb[3] / 2;
        requestAnimationFrame(() => { if (!wrap.clientWidth) return; wrap.scrollLeft = (cx - vb[0]) * ZK - wrap.clientWidth / 2; wrap.scrollTop = (cy - vb[1]) * ZK - wrap.clientHeight / 2; zoomL = L; edges(); });
      } else requestAnimationFrame(edges);
    } else { map2d.style.width = map2d.style.height = ''; zoomL = null; edges(); }
  }
  $('#mapWrap').addEventListener('scroll', edges, { passive: true });
  $('#zoomBtn').addEventListener('click', () => { S.zoom = !S.zoom; zoomL = null; render2D(); });
  map2d.addEventListener('click', e => {
    const pp = e.target.closest('[data-lv]');
    if (pp && !(touchMap() && !S.zoom)) { const L = +pp.dataset.lv, t = tiles.get(pp.closest('[data-k]').dataset.k), n = T(L, t.q, t.r); return openLevel(L, n || undefined); }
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
      tip.innerHTML = `${ex ? t.name : 'nieodkryty'} · ${!ex ? '?' : t.owner !== null ? CLANS[t.owner].name : t.bot !== null ? BOTS[t.bot].name + ' (boty)' : 'wolny'}${passOf(t) ? ' · ▼ ' + passOf(t).name.toLowerCase() : ''}${up(t) ? ' · ▲ ' + passOf(up(t)).name.toLowerCase() : ''}`;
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
  const minLeft = b => Math.max(0, Math.ceil(b.at + DUR - S.now)) + ' min';
  function digSVG(L, cells, cand, digsL, s) {
    const hexPts = hexA;
    const f1 = v => v.toFixed(1), me = S.me, on = c => S.dig && S.dig.L === L && S.dig.q === c.q && S.dig.r === c.r;
    let g = '';
    cand.forEach(c => {
      const sel = on(c), col = CLANS[me].color;
      g += `<g class="dg" data-dig="${c.q},${c.r}"><polygon points="${hexPts(c.x, c.y, s * .9)}" fill="rgba(12,9,6,.5)" stroke="${sel ? '#FFA51F' : col}" stroke-width="${sel ? 3.5 : 2.2}"${sel ? '' : ' stroke-dasharray="7 5"'}/>`
        + (touchMap() && !S.zoom ? icoAt('war-pick', c.x, c.y, 17 * UIK) : icoAt('war-pick', c.x, c.y - s * .14, 24) + `<text class="dg-t" x="${f1(c.x)}" y="${f1(c.y + s * .45)}">Kop</text>`) + '</g>';
    });
    digsL.forEach(d => {
      const c = cells.find(x => x.q === d.q && x.r === d.r); if (!c) return;
      const col = CLANS[d.c].color, p = 1 - d.left / d.days, sel = on(c), w = s * 1.0;
      g += `<g class="dg busy" data-dig="${d.q},${d.r}"><polygon points="${hexPts(c.x, c.y, s * .9)}" fill="${col}" fill-opacity=".3"/><polygon points="${hexPts(c.x, c.y, s * .9)}" fill="url(#hatch)" opacity=".55"/>`
        + `<polygon points="${hexPts(c.x, c.y, s * .9)}" fill="none" stroke="${sel ? '#FFA51F' : col}" stroke-width="${sel ? 3.5 : 2.6}"/>`
        + embNest(d.c, c.x - 11, c.y - s * .62, 22) + icoAt('war-pick', c.x, c.y + s * .02, 20)
        + `<text class="dg-t" x="${f1(c.x)}" y="${f1(c.y + s * .4)}">${CLANS[d.c].tag} kopie</text>`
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
        <p>Wejście z ${from.map(n => `<a class="lnk2" data-k="${n.key}">${n.name}</a>`).join(', ')}. ${DIGV[O ? O.kind : 'rock']}: <b>${dl(days)}</b>${L >= 2 ? ', głębiej skała jest twardsza' : ''}.</p>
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
  function say(html, t, kind, rep) {
    const l = { at: S.now, isNew: true, html, k: t ? t.key : null, rep };
    S.log.unshift(l);
    if (S.log.length > 400) S.log.length = 400;
    if (kind !== 'quiet' && !S.skip) showToast(l, kind);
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
    say(`<b>${CLANS[d.c].tag}</b> wykopali nową komorę na ${lvName(d.L)}. Nikt jej nie zajmował, bo wcześniej nic tu nie było.${t.ore !== null ? ` Przy kopaniu trafili na złoże: ${ORES[t.ore].name.toLowerCase()}.` : ''}`);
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
    say(`<b>${CLANS[t.owner].tag}</b> budują na terenie ${t.name}: ${BUILDS[i].name.toLowerCase()}.`);
    renderAll();
  }
  function finishBuild(t) {
    if (!t || !t.build || t.build.done) return;
    const B = BUILDS[t.build.id]; t.build.done = true; t.build.left = 0; if (B.apply) B.apply(t);
    say(`<b>${CLANS[t.owner].tag}</b> skończyli budowę na terenie ${t.name}: ${B.name.toLowerCase()}.`);
    S.flash.set(t.key, performance.now());
    renderAll();
  }
  // przykład na start: jeden klan ma już wykopaną komorę z magazynem, inny właśnie kopie
  if (!CLEAN) {
    const spots = c => { const out = []; for (let L = 0; L < NL; L++) for (let r = -R2; r <= R2; r++) for (let q = -R2; q <= R2; q++) if (hd(q, r) <= R2 && digOk(L, q, r) && digFrom(L, q, r, c).length) out.push([L, q, r]); return out.sort((a, b) => (b[0] > 0) - (a[0] > 0) || a[0] - b[0]); };
    const g0 = spots(3)[0];
    if (g0) { const t = makeChamber(...g0, 3); t.held = 3; t.build = { id: 1, done: true, left: 0 }; BUILDS[1].apply(t); S.log.unshift({ at: atOf(0, 9, 20), k: t.key, html: `<b>${CLANS[3].tag}</b> wykopali nową komorę na ${lvName(t.L)} i postawili w niej magazyn urobku.` }); }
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
  const NICKS = ['Kilof', 'Szpadel', 'Węgielek', 'Bury', 'Młot', 'Kaganek', 'Stempel', 'Zgrzyt', 'Lont', 'Rdzawy', 'Mrok', 'Ćwiek', 'Grot', 'Pyłek', 'Sztygar',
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
    const o = { id: ++OID, c, kind, t, b, need: b ? needOf(b) : 3, squad: [], help: [], ally: null, res: [], no: [], until: b ? null : (dayOf(S.now) - (S.now % 1440 < WIN1 ? 1 : 0)) * 1440 + WIN1 };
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
  const crew = o => o.squad.length + o.help.length;
  const fillOf = o => o ? Math.min(1, crew(o) / o.need) : .8;
  // szansa atakujących: składy obu stron, obrony terenu, warta na przejściu, siła botów
  function chance(t, fA, fD, guard = 0) {
    if (t.owner === null) return t.bot !== null ? Math.max(.1, Math.min(.92, .86 - BOTS[t.bot].power * .13 + (fA - .8) * .45)) : .9;
    return Math.max(.06, Math.min(.94, .5 + (fA - fD) * .5 - t.def * .03 - guard));
  }
  function winP(b) {
    const guard = S.orders.some(o => o.kind === 'warta' && o.t === b.t && o.c === b.def && o.squad.length) ? .08 : 0;
    return chance(b.t, fillOf(ordOf(b, b.att)), b.def !== null ? fillOf(ordOf(b, b.def)) : 0, guard);
  }
  function closeOrders(b, win, rep) {
    S.orders.filter(o => o.b === b).forEach(o => {
      const ok = o.kind === 'obrona' ? !win : win;
      S.done.unshift({ c: o.c, kind: o.kind, t: o.t, ok, n: crew(o), need: o.need, at: S.now, rep });
      if (o.c === S.me && o.squad.includes(YOU())) { S.mine.n++; if (ok) S.mine.w++; if (isFinal()) S.mine.fin++; if (rep) { const R = rep, sd = o.kind === 'obrona' ? 1 : 0, i = (sd ? R.sim.D : R.sim.A).findIndex(p => p.you); if (i >= 0) S.mine.hits += R.sim.hits[sd][i]; } else S.mine.hits += 3; }
    });
    S.orders = S.orders.filter(o => o.b !== b);
  }

  // ---------- silnik sezonu ----------
  const shuffled = list => list.map(x => ({ x, k: Math.random() })).sort((a, b) => a.k - b.k).map(o => o.x);
  // początek walki: składy zamknięte, sojusznik dosyła ludzi, przebieg i wynik policzone od razu; zwraca false przy walkowerze
  function goLive(b) {
    b.live = true;
    joinAlly(b);
    const oa = ordOf(b, b.att), od = b.def !== null ? ordOf(b, b.def) : null;
    if (oa && !crew(oa)) { b.wo = 'Atakujący nie wystawili składu.'; resolve(b, false); return false; }
    if (od && !crew(od)) { b.wo = 'Obrońcy nie wystawili składu.'; resolve(b, true); return false; }
    b.p = winP(b); b.win = Math.random() < b.p;
    if (!S.skip) b.sim = simOf(b);
    return true;
  }
  function finish(b, force) {
    if (b.done) return;
    b.done = true;
    const win = force !== undefined ? force : b.win !== undefined ? b.win : Math.random() < winP(b);
    const vis = !S.skip && S.tab === 'mapa' && !OV && (b.t.L === level2d() || b.from.L === level2d()) && !S.fx && !RM && document.visibilityState === 'visible';
    if (vis) fight(b, win); else resolve(b, win);
  }
  function aiChallenge() {
    const cs = CLANS.map((_, i) => i).filter(i => (i !== S.me || S.skip) && all.some(t => t.owner === i) && S.battles.filter(b => b.att === i).length < 2);
    if (!cs.length) return false;
    const c = cs[Math.floor(Math.random() * cs.length)], roll = Math.random();
    let pool = shuffled(all);
    // w finale wszyscy schodzą na dno
    if (isFinal() && Math.random() < .75) pool = pool.sort((a, b) => b.L - a.L);
    const f = (roll < .4 && c !== S.me && findAttack(c, S.me, anyDir, pool)) || (roll < .8 && findAttack(c, 'any', anyDir, pool)) || findAttack(c, null, anyDir, pool) || (roll >= .8 && findAttack(c, 'any', anyDir, pool)) || shuffled(CLANS.map((_, i) => i)).map(d => d !== c && findAttack(c, d, anyDir, pool)).find(Boolean);
    if (!f || f.t.owner === c) return false;
    const sl = slotList(), at = sl[Math.random() < .6 ? 0 : 1] ?? sl[0];
    if (at === undefined) return false;
    const b = newBattle({ att: c, def: f.t.owner, bot: f.t.bot, t: f.t, from: f.s.from, dir: f.s.dir, via: f.s.via, at, fmt: Math.random() < .25 ? 1 : 0, st: f.t.owner === null ? 'exp' : 'wait' });
    syncOrders(b);
    const A = CLANS[c].tag, t = f.t;
    if (b.def === S.me) say(`<b>${A}</b> wyzwali Was o teren ${t.name} na ${whenIn(at)}. Potwierdźcie termin i ustawcie obronę.`, t, 'alarm');
    else say(b.def !== null ? `<b>${A}</b> wyzwali ${CLANS[b.def].tag} o teren ${t.name} na ${whenIn(at)}.` : `<b>${A}</b> szykują wyprawę na teren ${t.name} (${fmtWhen(at)}).`, t, 'quiet');
    return true;
  }
  // gracze klanów zapisują się na rozkazy, gdy są w grze; Ty decydujesz sam
  function aiSign() {
    let ch = false;
    S.orders.forEach(o => {
      if (o.b && o.b.live) return; // skład zamknięty
      const you = o.c === S.me && !S.skip ? YOU() : -1;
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
    CLANS.forEach((c, i) => { S.season[i] += all.filter(t => t.owner === i).reduce((a, t) => a + t.pts * (t.L === NL - 1 && d - 1 >= FIN0 ? FINX : 1), 0); });
    S.hist.push({ d: d - 1, pts: [...S.season] });
    if (d > SEASON_DAYS) return endSeason();
    all.forEach(t => { if (t.owner !== null) t.held++; });
    S.digs.filter(dg => --dg.left <= 0).forEach(finishDig);
    all.filter(t => t.build && !t.build.done && --t.build.left <= 0).forEach(finishBuild);
    const top = S.season.indexOf(Math.max(...S.season));
    say(`Dzień ${d} z ${SEASON_DAYS}. Klany dostały punkty za tereny; prowadzą <b>${CLANS[top].tag}</b> (${S.season[top]} pkt).`, null, 'quiet');
    if (d === FIN0) say(`Finał sezonu. Przez trzy dni poziom ${lvName(NL - 1)} · ${LEVELS[NL - 1].name} daje potrójne punkty.`, levelTiles(NL - 1)[0], 'good');
    dayPacts();
  }
  // jedna minuta gry; zwraca, czy trzeba przerysować
  function step() {
    S.now++;
    let ch = false;
    const m = S.now % 1440;
    if (m === 0) { newDay(); ch = true; }
    for (const b of [...S.battles]) {
      if (b.done) continue;
      if (b.st === 'wait' && b.cfAt && S.now >= b.cfAt && (b.def !== S.me || S.skip)) {
        b.st = 'ok'; ch = true;
        say(`<b>${CLANS[b.def].tag}</b> przyjęli wyzwanie <b>${CLANS[b.att].tag}</b> o teren ${b.t.name}: ${fmtWhen(b.at)}.`, b.t, b.att === S.me ? '' : 'quiet');
      }
      if (b.st === 'wait' && S.now >= b.at) { b.wo = CLANS[b.def].tag + ' nie potwierdzili terminu.'; resolve(b, true); ch = true; continue; }
      if (!b.live && (b.st === 'ok' || b.st === 'exp') && S.now >= b.at) {
        ch = true;
        if (S.skip) officers(b);
        if (!goLive(b)) continue;
        say(`Walka trwa: <b>${CLANS[b.att].tag}</b> ${b.def !== null ? 'na ' + CLANS[b.def].tag : b.bot !== null ? 'na ' + botAcc(BOTS[b.bot]) : 'na wyprawie'} o teren ${b.t.name}.`, b.t, b.att === S.me || b.def === S.me ? '' : 'quiet');
      }
      if (b.live && S.now >= b.at + DUR) { finish(b); ch = true; }
    }
    if (tickPacts()) ch = true;
    if (m >= WIN0 - 180 && m < WIN1 - 40 && Math.random() < (isFinal() ? 1 / 30 : 1 / 50)) ch = aiChallenge() || ch;
    if (S.now % 10 === 0) ch = aiSign() || ch;
    if (S.now % 30 === 0) CLANS.forEach((_, c) => roster(c).forEach(x => { if (x.i && x.i !== YOU() && Math.random() < .06) x.on = !x.on; }));
    const old = S.orders.filter(o => o.kind === 'warta' && o.until <= S.now);
    if (old.length) { S.orders = S.orders.filter(o => !old.includes(o)); ch = true; }
    return ch;
  }
  let acc = 0, lastT = performance.now();
  function loop() {
    const t = performance.now(), dt = Math.min(1000, t - lastT); lastT = t;
    if (!S.run || S.replay !== null || S.ended) return;
    acc += dt / 1000 * S.speed / 60;
    let ch = false, n = 0;
    while (acc >= 1 && n < 3000 && !S.ended) { acc--; n++; if (step()) ch = true; }
    if (ch) renderAll(); else if (n) tickTexts();
  }
  setInterval(loop, 250);
  // przewiń do najbliższego zdarzenia: początku albo końca walki, albo do okna walk
  function jumpNext() {
    if (S.ended) return;
    const ts = S.battles.filter(b => !b.done).map(b => b.live ? b.at + DUR : b.at).filter(x => x > S.now);
    let target = ts.length ? Math.min(...ts) : null;
    if (target === null) { const m = S.now % 1440; target = S.now - m + (m < WIN0 ? WIN0 : 1440 + WIN0); }
    target = Math.min(target, S.now + 3 * 1440);
    jumpTo(target);
  }
  // przewijanie; przy długim skoku (do finału) klan prowadzą oficerowie, a ekran rysuje się raz na końcu
  function jumpTo(target, long) {
    S.skip = !!long;
    let n = 0; while (S.now < target && !S.ended && n++ < 45000) step();
    S.skip = false; acc = 0; lastT = performance.now();
    S.battles.forEach(b => { if (b.live && !b.done && !b.sim) b.sim = simOf(b); });
    renderAll();
  }
  function tickTexts() {
    const d = dayOf(S.now);
    $('#clkT').textContent = S.ended ? 'Koniec' : DOW[(d + 4) % 7] + ' ' + hm(S.now);
    $('#clkDay').textContent = S.ended ? 'Koniec sezonu' : (d >= FIN0 ? 'Finał · dzień ' : 'Dzień ') + `${d}/${SEASON_DAYS}`;
    const m = S.now % 1440, inWin = m >= WIN0 && m < WIN1;
    $('#clk').classList.toggle('win', inWin);
    $('#clkS').textContent = S.ended ? '' : S.run ? '×' + S.speed : 'pauza';
    $('#clk').classList.toggle('paused', !S.run);
    document.querySelectorAll('[data-cd]').forEach(el => { el.textContent = fmtIn(+el.dataset.cd); });
    document.querySelectorAll('[data-cm]').forEach(el => { el.textContent = Math.max(0, Math.ceil(+el.dataset.cm - S.now)) + ' min'; });
  }
  // ---------- zegar w pasku: pauza, tempo, następna walka ----------
  {
    const btn = $('#clk'), pop = $('#clkPop');
    const draw = () => {
      if (S.ended) { pop.innerHTML = `<p class="cp-h">Sezon ${SNO} zakończony</p><div class="cp-row"><button type="button" data-ck="podium" class="on">Podium</button><button type="button" data-ck="new">Sezon ${SNO + 1}</button></div>`; return; }
      pop.innerHTML = `<p class="cp-h">Czas sezonu</p>
        <div class="cp-row"><button type="button" data-ck="run" class="${S.run ? '' : 'on'}">${S.run ? 'Pauza' : 'Wznów'}</button></div>
        <p class="cp-l">Tempo</p>
        <div class="cp-row">${[[1, 'jak w grze'], [60, 'minuta na sekundę'], [600, '10 min na sekundę']].map(([v, l]) => `<button type="button" data-ck="sp" data-v="${v}" class="${S.speed === v && S.run ? 'on' : ''}">×${v}<small>${l}</small></button>`).join('')}</div>
        <div class="cp-row"><button type="button" data-ck="next" class="wide">Do następnej walki ⏭</button></div>
        <div class="cp-row"><button type="button" data-ck="final" class="wide">${isFinal() ? 'Do końca sezonu' : `Do finału (dzień ${FIN0})`} ⏭<small>w tym czasie klan prowadzą oficerowie</small></button></div>
        <p class="cp-n">Okno walk ${hm(WIN0)}–${hm(WIN1)}. O północy klany dostają punkty za tereny.</p>`;
    };
    const close = () => { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', () => { if (pop.hidden) { draw(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); } else close(); });
    pop.addEventListener('click', e => {
      const b = e.target.closest('[data-ck]'); if (!b) return;
      if (b.dataset.ck === 'run') S.run = !S.run;
      else if (b.dataset.ck === 'sp') { S.speed = +b.dataset.v; S.run = true; }
      else if (b.dataset.ck === 'next') { if (S.replay !== null) exitReplay(); jumpNext(); close(); }
      else if (b.dataset.ck === 'final') { if (S.replay !== null) exitReplay(); jumpTo(isFinal() ? SEASON_DAYS * 1440 : (FIN0 - 1) * 1440 + 17 * 60 + 30, true); close(); }
      else if (b.dataset.ck === 'podium') { close(); openOv({ k: 'final' }); }
      else if (b.dataset.ck === 'new') newSeason();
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
    el.dataset.k = l.k || ''; el._rep = l.rep || null;
    el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, kind === 'alarm' ? 9000 : 5000);
  }
  $('#toast').addEventListener('click', () => {
    const el = $('#toast'), t = el.dataset.k && tiles.get(el.dataset.k); el.hidden = true;
    if (el._rep) return openOv({ k: 'fight', rep: el._rep, view: 'raport' });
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
    if (CLEAN) { S.snaps.push({ at: S.now, own: all.map(t => t.owner), bot: all.map(t => t.bot), k: null, html: `Początek sezonu ${SNO}.` }); S.log.push({ at: S.now, html: `Sezon ${SNO} zaczyna się na czystej mapie. Każdy klan ma dwa tereny na powierzchni.`, snap: 0 }); return; }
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
      const html = e.how === 'clan' ? `${A} przejęli teren ${t.name} od ${CLANS[e.prev].tag}.` : e.how === 'bot' ? `${A} wybili ${botAcc(BOTS[e.pb])} i zajęli teren ${t.name}.` : `${A} dokopali się pierwsi do terenu ${t.name}.`;
      S.snaps.push({ at: ats[k], own: [...own], bot: [...bot], k: t.key, html });
      S.log.push({ at: ats[k], html, k: t.key, snap: S.snaps.length - 1 });
    });
    S.log.sort((a, b) => b.at - a.at);
  }

  // =====================================================================
  // v13: umowy między klanami
  // =====================================================================
  const PACT = {
    rozejm: { name: 'Rozejm', days: 3, fee: 30, what: 'nie atakujecie się nawzajem' },
    sojusz: { name: 'Sojusz', days: 7, fee: 60, what: 'nie atakujecie się, przechodzicie przez swoje tereny i dosyłacie sobie do 2 ludzi na walkę' },
  };
  const lvTxt = L => L ? 'poziom ' + lvName(L) : 'powierzchnia';
  const TAG = c => `<b>${CLANS[c].tag}</b>`;
  // ile wspólnych granic i przejść mają dwa klany
  const borders = (a, b) => all.reduce((n, t) => n + (t.owner === a ? links(t).filter(x => x.owner === b).length : 0), 0);
  const fighting = (a, b) => S.battles.some(x => (x.att === a && x.def === b) || (x.att === b && x.def === a));
  // czy klan c podpisze umowę z klanem f: 0..1 i powód
  function mood(c, f, kind) {
    if (S.block[f] > S.now) return { v: 0, why: `po zerwanej umowie nikt ${f === S.me ? 'Wam' : 'im'} nie ufa, do ${whenIn(S.block[f])}` };
    if (kind === 'sojusz' && alliesOf(c).length) return { v: 0, why: 'mają już sojusz z ' + CLANS[alliesOf(c)[0]].tag };
    if (S.battles.some(x => x.live && ((x.att === c && x.def === f) || (x.att === f && x.def === c)))) return { v: 0, why: 'właśnie ze sobą walczycie' };
    const nb = borders(c, f), foe = CLANS.map((_, i) => i).filter(i => i !== c && i !== f && !pactOf(i, c) && !pactOf(i, f) && borders(c, i) > 1 && borders(f, i) > 1).sort((a, b) => borders(c, b) - borders(c, a))[0];
    const top = S.season.indexOf(Math.max(...S.season));
    let v = kind === 'sojusz' ? .3 : .42, why = nb ? `macie ${nb} ${plural(nb, 'wspólną granicę', 'wspólne granice', 'wspólnych granic')}` : 'nie graniczycie ze sobą';
    if (nb) v += Math.min(.15, nb * .03); else v -= .1;
    if (foe !== undefined) { v += .25; why = 'macie wspólnego wroga: ' + CLANS[foe].tag; }
    if (top === f) { v -= .15; if (foe === undefined) why = 'prowadzicie w sezonie, wolą Was osłabić'; }
    if (fighting(c, f)) { v -= .1; why = 'macie umówioną walkę'; }
    return { v: Math.max(0, Math.min(1, v + (hsh(c * 31 + f, dayOf(S.now) + (kind === 'sojusz' ? 9 : 0)) - .5) * .16)), why };
  }
  const MOODW = v => v >= .5 ? ['yes', 'chętni'] : v >= .3 ? ['may', 'wahają się'] : ['no', 'niechętni'];
  // walki, które straciły sens po zmianie umów: między stronami umowy albo z terenu byłego sojusznika
  function dropBattles(test, why) {
    S.battles.filter(b => !b.live && !b.done && test(b)).forEach(b => {
      S.battles = S.battles.filter(x => x !== b); S.orders = S.orders.filter(o => o.b !== b);
      say(`Walka o teren ${b.t.name} odwołana: ${why}.`, b.t, 'quiet');
    });
  }
  function sign(a, b, kind) {
    if (kind === 'sojusz' && (alliesOf(a).length || alliesOf(b).length)) return false;
    S.pacts = S.pacts.filter(p => p !== pactOf(a, b));
    S.pacts.push({ a, b, kind, until: S.now + PACT[kind].days * 1440 });
    S.offers = S.offers.filter(o => !((o.from === a && o.to === b) || (o.from === b && o.to === a)));
    dropBattles(x => (x.att === a && x.def === b) || (x.att === b && x.def === a), `${CLANS[a].tag} i ${CLANS[b].tag} podpisali ${kind}`);
    const mine = a === S.me || b === S.me;
    say(`${TAG(a)} i ${TAG(b)} podpisali ${kind} na ${PACT[kind].days} ${plural(PACT[kind].days, 'dzień', 'dni', 'dni')}.`, null, mine ? 'good' : 'quiet');
    return true;
  }
  const viaGone = () => dropBattles(b => b.via !== undefined && b.via !== null && !alliesOf(b.att).includes(b.via), 'nie ma już przejścia przez teren sojusznika');
  function breakPact(p, by) {
    const o = other(p, by), P = PACT[p.kind];
    S.pacts = S.pacts.filter(x => x !== p);
    S.season[by] = Math.max(0, S.season[by] - P.fee); S.block[by] = S.now + 3 * 1440;
    say(`${TAG(by)} zerwali ${p.kind} z ${TAG(o)}: −${P.fee} pkt i przez 3 dni nikt z nimi nic nie podpisze.`, null, o === S.me ? 'alarm' : 'quiet');
    viaGone();
  }
  function propose(c, kind) {
    S.offers = S.offers.filter(o => !(o.from === S.me && o.to === c));
    S.offers.push({ id: ++OID, from: S.me, to: c, kind, ans: S.now + 15 + Math.floor(Math.random() * 40) });
    say(`${TAG(S.me)} proponują ${TAG(c)} ${kind}.`, null, 'quiet');
  }
  function tickPacts() {
    let ch = false;
    S.pacts.filter(p => p.until <= S.now).forEach(p => { S.pacts = S.pacts.filter(x => x !== p); ch = true; say(`Skończył się ${p.kind} ${TAG(p.a)} i ${TAG(p.b)}.`, null, p.a === S.me || p.b === S.me ? '' : 'quiet'); viaGone(); });
    S.offers.filter(o => o.from !== S.me && o.exp <= S.now).forEach(o => { S.offers = S.offers.filter(x => x !== o); ch = true; });
    S.offers.filter(o => o.from === S.me && o.ans <= S.now).forEach(o => {
      S.offers = S.offers.filter(x => x !== o); ch = true;
      const m = mood(o.to, S.me, o.kind), p = m.v >= .5 ? .92 : m.v >= .3 ? .5 : m.v > 0 ? .08 : 0;
      if (!(Math.random() < p && sign(S.me, o.to, o.kind))) say(`${TAG(o.to)} odmówili: ${m.why}.`, null, '');
    });
    return ch;
  }
  // raz na dobę klany układają się między sobą, czasem coś proponują Wam, rzadko zrywają umowy
  function dayPacts() {
    const ai = CLANS.map((_, i) => i).filter(i => i !== S.me && all.some(t => t.owner === i));
    S.pacts.filter(p => p.a !== S.me || p.b !== S.me).forEach(p => { const by = [p.a, p.b].filter(c => c !== S.me)[Math.random() < .5 ? 0 : 1] ?? null; if (by !== null && Math.random() < .05) breakPact(p, by); });
    if (Math.random() < .5) { const [a, b] = shuffled(ai); if (b !== undefined && !pactOf(a, b)) { const k = Math.random() < .4 ? 'sojusz' : 'rozejm'; if (mood(a, b, k).v > .35 && mood(b, a, k).v > .35) sign(a, b, k); } }
    if (Math.random() < .3 && !S.offers.some(o => o.to === S.me)) offerMe();
  }
  function offerMe(force) {
    const c = shuffled(CLANS.map((_, i) => i).filter(i => i !== S.me && !pactOf(i, S.me) && !S.battles.some(b => b.live && (b.att === i || b.def === i)))).map(i => ({ i, v: borders(i, S.me) - (fighting(i, S.me) ? 20 : 0) })).sort((a, b) => b.v - a.v)[0];
    if (!c || S.block[S.me] > S.now) return;
    const kind = !alliesOf(S.me).length && !alliesOf(c.i).length && (force || Math.random() < .5) ? 'sojusz' : 'rozejm';
    S.offers.push({ id: ++OID, from: c.i, to: S.me, kind, exp: S.now + 14 * 60 });
    if (!force) say(`${TAG(c.i)} proponują Wam ${kind}.`, null, '');
  }
  function pactCard(p) {
    const o = other(p, S.me), P = PACT[p.kind];
    return `<div class="blk pact-blk"><h4>${P.name} z ${CLANS[o].tag}</h4><p>Do ${whenIn(p.until)}: ${P.what}. Tego terenu teraz nie zaatakujecie.</p>${S.role === 'lider' ? breakBtn(p) : ''}</div>`;
  }
  const breakBtn = p => S.brk === p ? `<p class="o-warn">Stracicie ${PACT[p.kind].fee} pkt i przez 3 dni nikt nic z Wami nie podpisze.</p><div class="o-lead"><button type="button" class="neg" data-oact="break2" data-c="${other(p, S.me)}">Zerwij mimo to</button><button type="button" data-oact="break0">Zostaw</button></div>` : `<div class="o-lead"><button type="button" class="neg" data-oact="break" data-c="${other(p, S.me)}">Zerwij umowę</button></div>`;
  // znacznik na mapie: heks w kolorze sojusznika z ogniwami, biała flaga przy Waszym rozejmie
  function pactBadge(t, x, y) {
    const al = alliesOf(t.owner)[0], tr = al === undefined && t.owner !== S.me && pactOf(t.owner, S.me);
    if (al === undefined && !tr) return '';
    const h = `<polygon points="${hexPts(x, y, 9.5)}" fill="${tr ? '#f4f1ea' : CLANS[al].color}" stroke="#0a0806" stroke-width="1.8"/>`;
    return `<g class="pbdg" data-k="${t.key}">${h}${tr ? `<path d="M${x - 3} ${y + 5}V${y - 5}h7l-2 2.4 2 2.4h-7" fill="none" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/>` : `<circle cx="${x - 2.4}" cy="${y}" r="3.1" fill="none" stroke="#111" stroke-width="1.7"/><circle cx="${x + 2.4}" cy="${y}" r="3.1" fill="none" stroke="#111" stroke-width="1.7"/>`}</g>`;
  }
  // kto z kim trzyma: klany w kole, kreski między nimi
  function pactRing() {
    const n = CLANS.length, P = CLANS.map((_, i) => { const a = ((i - S.me + n) % n) / n * Math.PI * 2 - Math.PI / 2; return [170 + Math.cos(a) * 122, 104 + Math.sin(a) * 74]; });
    let g = '';
    const seg = (a, b, st) => { const [x1, y1] = P[a], [x2, y2] = P[b], L = Math.hypot(x2 - x1, y2 - y1), k = 25 / L; return `<path d="M${(x1 + (x2 - x1) * k).toFixed(1)} ${(y1 + (y2 - y1) * k).toFixed(1)}L${(x2 - (x2 - x1) * k).toFixed(1)} ${(y2 - (y2 - y1) * k).toFixed(1)}" ${st}/>`; };
    const vs = new Map(); S.battles.forEach(b => { if (b.def !== null) vs.set([b.att, b.def].sort().join(), [b.att, b.def]); });
    vs.forEach(([a, b]) => { const x = (P[a][0] + P[b][0]) / 2, y = (P[a][1] + P[b][1]) / 2; g += seg(a, b, 'stroke="#ff6a55" stroke-width="2.4"') + `<path d="M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10" stroke="#0e1014" stroke-width="7"/><path d="M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10" stroke="#ff6a55" stroke-width="2.6"/>`; });
    S.pacts.forEach(p => { g += p.kind === 'sojusz' ? seg(p.a, p.b, 'stroke="#f4f1ea" stroke-width="6"') + seg(p.a, p.b, 'stroke="#171a20" stroke-width="2"') : seg(p.a, p.b, 'stroke="#f4f1ea" stroke-width="2.4" stroke-dasharray="3 6" stroke-linecap="round"'); });
    CLANS.forEach((c, i) => { const [x, y] = P[i]; g += (i === S.me ? `<polygon points="${hexPts(x, y, 25)}" fill="rgba(255,165,31,.16)" stroke="#FFA51F" stroke-width="2"/>` : '') + embNest(i, x - 14, y - 15, 28) + `<text x="${x}" y="${y + (y > 150 ? 32 : i === S.me ? -30 : 31)}">${c.tag}</text>`; });
    return `<svg class="p-ring" viewBox="0 -10 340 236" role="img" aria-label="Umowy między klanami">${g}</svg><p class="p-leg"><span><i class="l1"></i>sojusz</span><span><i class="l2"></i>rozejm</span><span><i class="l3"></i>umówiona walka</span></p>`;
  }
  let pactOpen = null;
  function renderPacts() {
    const lead = S.role === 'lider';
    $('#pactRing').innerHTML = pactRing();
    $('#pacts').innerHTML = CLANS.map((c, i) => i).filter(i => i !== S.me).map(i => {
      const p = pactOf(i, S.me), out = S.offers.find(o => o.from === S.me && o.to === i), inc = S.offers.find(o => o.from === i && o.to === S.me), al = alliesOf(i).filter(x => x !== S.me);
      const m = mood(i, S.me, 'rozejm'), st = p ? `<b>${PACT[p.kind].name}</b> do ${whenIn(p.until)}` : inc ? `Proponują <b>${inc.kind}</b>` : out ? `Czekacie na odpowiedź: ${out.kind}` : al.length ? `Sojusz z ${al.map(x => CLANS[x].tag).join(', ')}` : fighting(i, S.me) ? 'Macie umówioną walkę' : m.why[0].toUpperCase() + m.why.slice(1);
      let ex = '';
      if (lead && pactOpen === i && !inc && !out) ex = `<div class="p-ex">${(p ? (p.kind === 'rozejm' ? ['sojusz'] : []) : ['rozejm', 'sojusz']).map(k => { const mo = mood(i, S.me, k), blocked = k === 'sojusz' && alliesOf(S.me).length; const w = MOODW(mo.v); return `<button type="button" class="p-opt" data-oact="propose" data-c="${i}" data-kind="${k}"${blocked || mo.v === 0 ? ' disabled' : ''}><b>${PACT[k].name} na ${PACT[k].days} dni</b><small>${PACT[k].what}</small><em class="${blocked ? 'no' : w[0]}">${blocked ? 'macie już sojusznika' : mo.v === 0 ? mo.why : w[1]}</em></button>`; }).join('')}${p ? breakBtn(p) : ''}</div>`;
      const btn = !lead || out ? '' : inc ? `<button type="button" class="p-b pri" data-oact="accept" data-o="${inc.id}">Przyjmij</button>` : `<button type="button" class="p-b" data-oact="pact" data-c="${i}" aria-expanded="${pactOpen === i}">${pactOpen === i ? 'Zwiń' : p ? 'Zmień' : 'Umowa'}</button>`;
      return `<li class="${p ? 'on' : ''}">${embSVG(i, 'pe')}<div><b>${CLANS[i].name}</b><span>${st}</span></div>${btn}${inc && lead ? `<button type="button" class="p-no" data-oact="reject" data-o="${inc.id}">Odrzuć</button>` : ''}${ex}</li>`;
    }).join('');
    $('#pactN').textContent = lead ? '' : 'Umowy podpisuje lider klanu.';
  }

  // =====================================================================
  // v13: przebieg walki i raport
  // =====================================================================
  const spare = (o, n = 99) => roster(o.c).filter(m => m.on && ![o.squad, o.no].some(a => a.includes(m.i)) && !busy(o.c, m.i, o)).sort((a, z) => o.res.includes(z.i) - o.res.includes(a.i)).slice(0, n);
  function fillSquad(o) { spare(o).forEach(m => { if (o.squad.length < o.need) { o.res = o.res.filter(x => x !== m.i); o.squad.push(m.i); } }); }
  const officers = b => S.orders.filter(o => o.b === b && o.c === S.me).forEach(o => { if (!o.squad.includes(YOU()) && o.squad.length < o.need && Math.random() < .5) o.squad.push(YOU()); fillSquad(o); });
  const helperOf = o => o.b ? alliesOf(o.c).find(c => c !== o.b.att && c !== o.b.def && !(o.b.def !== null && pactOf(c, o.kind === 'obrona' ? o.b.att : o.b.def))) : undefined;
  function joinAlly(b) {
    S.orders.filter(o => o.b === b).forEach(o => {
      const c = helperOf(o); if (c === undefined || crew(o) >= o.need) return;
      o.ally = c; o.help = roster(c).filter(m => m.on && !busy(c, m.i, { b })).slice(0, Math.min(2, o.need - crew(o))).map(m => m.i);
    });
  }
  function simOf(b) {
    const oa = ordOf(b, b.att), od = b.def !== null ? ordOf(b, b.def) : null;
    const men = o => !o ? [] : [...o.squad.map(i => ({ ...roster(o.c)[i], c: o.c, you: o.c === S.me && i === YOU() })), ...o.help.map(i => ({ ...roster(o.ally)[i], c: o.ally, help: true }))];
    const A = men(oa), D = b.def !== null ? men(od) : b.bot !== null ? Array.from({ length: (b.fmt ? 4 : 2) + BOTS[b.bot].power * 2 }, (_, i) => ({ nick: 'bot ' + (i + 1), cls: 0, bot: true, n: i + 1 })) : [];
    A.forEach(p => { p.col = CLANS[p.c].color; });
    const e = EDGE_DIR.findIndex(([q, r]) => q === b.from.q - b.t.q && r === b.from.r - b.t.r);
    return WALKA.make({ seed: b.id * 131 + MAPID * 17 + b.t.L * 7 + b.t.i, dir: b.dir, edge: e < 0 ? 0 : e, level: b.t.L, mode: b.def !== null ? 'klan' : b.bot !== null ? 'bot' : 'wolny', win: b.win, A, D });
  }
  function report(b, win, html) {
    if (!b.sim || b.sim.win !== win) return null;
    const oa = ordOf(b, b.att), od = b.def !== null ? ordOf(b, b.def) : null;
    const R = { b, sim: b.sim, win, html, p: b.p, nA: crew(oa), needA: oa.need, nD: od ? crew(od) : b.sim.D.length, needD: od ? od.need : 0, ally: [oa, od].map(o => o && o.help.length ? [o.ally, o.help.length] : null), defs: b.t.def };
    S.reps.push(R); if (S.reps.length > 60) S.reps.shift();
    return R;
  }
  const defTag = b => b.def !== null ? CLANS[b.def].tag : b.bot !== null ? BOTS[b.bot].name : '';
  const defCol = b => b.def !== null ? CLANS[b.def].color : b.bot !== null ? BOTS[b.bot].color : '#5d554b';
  const sideEmb = (b, sd, cls) => !sd ? embSVG(b.att, cls) : b.def !== null ? embSVG(b.def, cls) : b.bot !== null ? `<span class="emb bot ${cls}" style="background-color:${BOTS[b.bot].color}">${icoSVG(BOTS[b.bot].icon)}</span>` : '<span class="bt-free"></span>';
  function evText(b, s, e) {
    const A = CLANS[b.att].tag, D = defTag(b), nm = (sd, i) => { const p = (sd ? s.D : s.A)[i]; return `<i class="pm" style="--mc:${sd ? defCol(b) : p.col}"></i>${p.you ? '<b>Ty</b>' : p.nick}`; };
    switch (e.k) {
      case 'start': return s.mode === 'wolny' ? `<b>${A}</b> zaczynają kopać chodnik.` : `<b>${A}</b> kopią się do komory.`;
      case 'breach': return s.mode === 'wolny' ? `<b>${A}</b> przebili się do pustej komory.` : `<b>${A}</b> ${b.dir === 'bok' ? 'przebili ścianę' : b.dir === 'gora' ? 'przebili strop' : 'wyszli z podłogi'}.`;
      case 'half': return 'Połowa chodnika za nimi.';
      case 'cavein': return 'Chodnik się zawalił. Dalej nie przejdą.';
      case 'hold': return 'Komora utrzymana przez 2 minuty.';
      case 'hit': return `${nm(e.sd, e.i)} <span class="hit" aria-label="trafia">▸</span> ${nm(1 - e.sd, e.v)}`;
      case 'sap': return `${nm(0, e.i)} wysadza osłonę obrońców.`;
      case 'over': return `<b>${A}</b> trzymają ponad połowę komory.`;
      case 'back': return `<b>${D}</b> odbili większość komory.`;
      case 'clear': return `<b>${A}</b> wyczyścili komorę do ostatniego bota.`;
      case 'end': return s.win ? `Koniec. Komora należy do <b>${A}</b>.` : s.mode === 'klan' ? `Koniec. <b>${D}</b> obronili komorę.` : s.mode === 'bot' ? 'Koniec czasu. Boty zostały w komorze.' : 'Koniec czasu.';
    }
    return '';
  }

  // ---------- wspólne okno na cały ekran: plan ataku, walka, raport, finał ----------
  let OV = null, ovBack = null, ovRaf = 0;
  const ovEl = $('#ov');
  function openOv(o) {
    if (!OV) ovBack = document.activeElement;
    OV = o; closeSheet();
    ['header.top', 'main', '#tabs'].forEach(x => { $(x).inert = true; });
    ovEl.hidden = false; renderOv(); ovEl.querySelector('.ov-body').scrollTop = 0;
    ovEl.querySelector('.ov-box').focus({ preventScroll: true });
  }
  function closeOv() {
    if (!OV) return;
    OV = null; ovEl.hidden = true; ovEl.innerHTML = ''; cancelAnimationFrame(ovRaf);
    ['header.top', 'main', '#tabs'].forEach(x => { $(x).inert = false; });
    if (ovBack && ovBack.isConnected) ovBack.focus({ preventScroll: true });
    renderAll();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && OV) { e.stopImmediatePropagation(); closeOv(); } }, true);
  function shell(title, sub, body, foot, cls) {
    ovEl.className = 'ov ' + cls;
    const old = ovEl.querySelector('.ov-body'), y = old ? old.scrollTop : 0;
    ovEl.innerHTML = `<div class="ov-box" role="dialog" aria-modal="true" aria-label="${title.replace(/<[^>]+>/g, '')}" tabindex="-1"><div class="ov-h"><div><h2 class="pill">${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="ul-x" type="button" data-oact="ovx" aria-label="Zamknij">✕</button></div><div class="ov-body">${body}</div>${foot ? `<div class="ov-f">${foot}</div>` : ''}</div>`;
    ovEl.querySelector('.ov-body').scrollTop = y;
  }
  function renderOv() {
    if (!OV) return;
    cancelAnimationFrame(ovRaf);
    if (OV.k === 'plan') renderPlan();
    else if (OV.k === 'fight') { if (OV.view === 'raport') renderReport(); else renderFight(); }
    else if (OV.k === 'final') renderFinal();
  }

  // ---------- podgląd walki ----------
  function renderFight() {
    const b = OV.b || OV.rep.b, s = b.sim || OV.rep.sim, live = !OV.rep, L = b.t.L;
    const e0 = EARTH[Math.min(L, EARTH.length - 1)];
    const hd2 = s.mode === 'klan' ? 'Kontrola komory' : s.mode === 'bot' ? 'Komora wyczyszczona' : 'Chodnik wykopany';
    const body = `<div class="fv"><div class="fv-main">
        <div class="fv-sc"><span class="s a">${sideEmb(b, 0, 'fe')}<b>${CLANS[b.att].tag}</b><em id="fvA">0</em></span><span class="fv-min"><b id="fvM">0</b><small>z 20 min</small></span><span class="s d"><em id="fvD">0</em><b>${s.mode === 'wolny' ? 'pusta' : b.bot !== null ? BOTS[b.bot].tag : defTag(b)}</b>${sideEmb(b, 1, 'fe')}</span></div>
        <div class="fv-ct"><p><span>${hd2}</span><b id="fvP">0%</b></p><div style="--a:${CLANS[b.att].color};--d:${defCol(b)}"><i id="fvBar"></i></div></div>
        <div class="fv-plan">${WALKA.plan(s, { earth: shadeH(e0, .8), floor: shadeH(e0, 1.75), from: b.from.name, colA: CLANS[b.att].color, colD: defCol(b), ini: p => p.bot ? p.n : ini(p.nick) })}</div>
        <p class="fv-leg"><span><i class="c" style="--c:${CLANS[b.att].color}"></i>${CLANS[b.att].tag} atakują</span>${s.A.some(p => p.help) ? `<span><i class="c" style="--c:${CLANS[s.A.find(p => p.help).c].color}"></i>${CLANS[s.A.find(p => p.help).c].tag} pomagają</span>` : ''}${s.D.length ? `<span><i class="q" style="--c:${defCol(b)}"></i>${b.def !== null ? defTag(b) + ' bronią' : 'boty'}</span>` : ''}${s.A.some(p => p.you) || s.D.some(p => p.you) ? '<span><i class="c y"></i>Ty</span>' : ''}</p>
      </div><div class="fv-side"><h3>Przebieg</h3><ol class="fv-feed" id="fvFeed"></ol></div></div>`;
    const foot = live ? `<button type="button" class="go ghost" data-oact="fvrun" id="fvRun">${S.run ? 'Pauza' : 'Wznów'}</button><button type="button" class="go" data-oact="fvend">Do końca walki</button>`
      : `<button type="button" class="go ghost" data-oact="fvagain" id="fvRun">${OV.run ? 'Pauza' : OV.t >= 20 ? 'Od początku' : 'Odtwarzaj'}</button><button type="button" class="go" data-oact="fvrep">Raport</button>`;
    shell(b.t.name, `${live ? '<i class="dot"></i>Walka trwa' : 'Powtórka walki'} · ${b.def !== null ? 'atak' : 'wyprawa'} ${DIRL[b.dir]}, z terenu ${b.from.name}`, body, foot, 'ov-fight');
    let feedN = -1, last = performance.now(), prev = 0;
    const root = ovEl;
    const tick = now => {
      if (!OV || OV.k !== 'fight' || OV.view === 'raport') return;
      if (now - prev > 30) {
        prev = now;
        let mf;
        if (live) {
          if (b.done) { const R = S.reps.find(r => r.b === b); if (R) { OV = { k: 'fight', rep: R, view: 'raport' }; renderOv(); } else closeOv(); return; }
          mf = Math.min(20, Math.max(0, S.now + Math.min(.999, acc) - b.at));
        } else {
          if (OV.run) { OV.t = Math.min(20, OV.t + Math.min(.3, (now - last) / 1000)); if (OV.t >= 20) { OV.run = false; const r = $('#fvRun'); if (r) r.textContent = 'Od początku'; } }
          mf = OV.t;
        }
        last = now;
        const m = Math.floor(mf), sc = WALKA.score(s, mf), c = WALKA.ctrlAt(s, mf);
        WALKA.frame(s, root, mf);
        $('#fvA').textContent = s.mode === 'wolny' ? '' : sc[0]; $('#fvD').textContent = s.mode === 'wolny' ? '' : sc[1]; $('#fvM').textContent = m;
        $('#fvP').textContent = (s.mode === 'wolny' ? '' : CLANS[b.att].tag + ' ') + Math.round(c) + '%'; $('#fvBar').style.width = c.toFixed(1) + '%';
        const evs = s.ev.filter(e => e.m <= m && (e.k !== 'end' || mf >= 20));
        if (evs.length !== feedN) { feedN = evs.length; $('#fvFeed').innerHTML = evs.slice().reverse().map(e => `<li class="e-${e.k}"><span class="mono">${e.m}.</span><span>${evText(b, s, e)}</span></li>`).join(''); }
      }
      ovRaf = requestAnimationFrame(tick);
    };
    ovRaf = requestAnimationFrame(tick);
  }
  const shadeH = (hex, k) => { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map(x => Math.max(0, Math.min(255, Math.round((n >> x & 255) * k))).toString(16).padStart(2, '0')).join(''); };

  // ---------- raport po walce ----------
  // wykres liniowy z odczytem pod palcem: serie [{pts:[[x,y]], col, w}], osie z podpisami
  function chart(id, o) {
    const W = o.w || 340, H = o.h || 150, l = o.l ?? 34, r = o.r ?? 12, t = 10, bt = 24;
    const X = v => l + (v - o.x0) / (o.x1 - o.x0) * (W - l - r), Y = v => H - bt - (v - o.y0) / (o.y1 - o.y0) * (H - bt - t);
    let g = '';
    o.yt.forEach(v => { g += `<path d="M${l} ${Y(v).toFixed(1)}H${W - r}" class="ch-g${v === o.mark ? ' mk' : ''}"/><text x="${l - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${o.yf(v)}</text>`; });
    o.xt.forEach(v => { g += `<text x="${X(v).toFixed(1)}" y="${H - 6}" text-anchor="${v === o.x1 && r < 30 ? 'end' : 'middle'}">${o.xf(v)}</text>`; });
    o.s.forEach(s => { const d = s.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(''); if (s.fill) g += `<path d="${d}L${X(s.pts[s.pts.length - 1][0]).toFixed(1)} ${Y(o.y0)}L${X(s.pts[0][0]).toFixed(1)} ${Y(o.y0)}Z" fill="${s.col}" fill-opacity=".18"/>`; g += `<path d="${d}" fill="none" stroke="${s.col}" stroke-width="${s.w || 2}" stroke-linejoin="round" stroke-opacity="${s.op || 1}"/>`; });
    if (o.ends) g += o.ends(X, Y);
    return `<svg class="ch" data-ch="${id}" data-l="${l}" data-r="${r}" data-w="${W}" data-x0="${o.x0}" data-x1="${o.x1}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria}">${g}<path class="ch-c" d="M0 ${t}V${H - bt}" visibility="hidden"/></svg><p class="ch-tip" data-tip="${id}">${o.tip(o.x1)}</p>`;
  }
  let chTip = {};
  function chMove(e) {
    const el = e.target.closest && e.target.closest('.ch'); if (!el || !chTip[el.dataset.ch]) return;
    const b = el.getBoundingClientRect(), d = el.dataset, w = +d.w, x = (e.clientX - b.left) / b.width * w, k = Math.max(0, Math.min(1, (x - +d.l) / (w - +d.l - +d.r))), v = Math.round(+d.x0 + k * (d.x1 - d.x0));
    const c = el.querySelector('.ch-c'); c.setAttribute('visibility', 'visible'); c.setAttribute('transform', `translate(${(+d.l + (v - d.x0) / (d.x1 - d.x0) * (w - +d.l - +d.r)).toFixed(1)} 0)`);
    ovEl.querySelector(`[data-tip="${d.ch}"]`).innerHTML = chTip[d.ch](v);
  }
  ovEl.addEventListener('pointermove', chMove); ovEl.addEventListener('pointerdown', chMove);
  function renderReport() {
    const R = OV.rep, b = R.b, s = R.sim, A = CLANS[b.att].tag, D = defTag(b), mine = b.att === S.me || b.def === S.me, good = R.win === (b.att === S.me);
    const all2 = [s.A, s.D].flatMap((L, sd) => L.map((p, i) => ({ p, sd, h: s.hits[sd][i], l: s.loss[sd][i] }))), men = all2.filter(x => !x.p.bot).sort((a, z) => z.h - a.h || a.l - z.l);
    const best = s.mode !== 'wolny' ? men.filter(x => x.sd === (R.win ? 0 : 1))[0] || men[0] : null, sc = WALKA.score(s, 20);
    const over = s.ev.filter(e => e.k === (R.win ? 'over' : 'back')).pop();
    const why = [];
    if (s.mode === 'klan') why.push(`Składy: ${A} ${R.nA}/${R.needA}, ${D} ${R.nD}/${R.needD}.`); else why.push(`Skład ${A}: ${R.nA}/${R.needA}.`);
    why.push(`Przed walką ${A} mieli ok. ${Math.round(R.p * 100)}% szans.`);
    R.ally.forEach(x => { if (x) why.push(`${CLANS[x[0]].tag} przysłali ${x[1]} ${plural(x[1], 'człowieka', 'ludzi', 'ludzi')} na pomoc.`); });
    if (over) why.push(`Od ${over.m}. minuty ${R.win ? A : D} trzymali większość komory.`);
    if (s.mode === 'bot') why.push(R.win ? 'Komora wyczyszczona do ostatniego bota.' : `Zostało botów: ${s.D.length - s.dead[1].filter(x => x.length).length} z ${s.D.length}.`);
    chTip.ctl = v => `<b>${v}. minuta:</b> ${s.mode === 'klan' ? `${A} trzymają ${Math.round(s.ctrl[v])}% komory` : s.mode === 'bot' ? `wyczyszczone ${Math.round(s.ctrl[v])}%` : `wykopane ${Math.round(s.ctrl[v])}% chodnika`}`;
    const tbl = sd => { const L = men.filter(x => x.sd === sd); return L.length ? `<table class="rp-tb"><caption><i class="pm" style="--mc:${sd ? defCol(b) : CLANS[b.att].color}"></i>${sd ? D : A}</caption><thead><tr><th>Gracz</th><th>Trafienia</th><th>Straty</th></tr></thead><tbody>${L.map(x => `<tr class="${x.p.you ? 'you' : ''}"><td>${x.p.nick}${x.p.you ? ' <em>Ty</em>' : ''}${x.p.help ? ` <small>${CLANS[x.p.c].tag}</small>` : ''}</td><td>${x.h}</td><td>${x.l}</td></tr>`).join('')}</tbody></table>` : ''; };
    shell(mine ? (good ? 'Wygrana' : 'Przegrana') : 'Raport z walki', `${b.t.name} · ${fmtWhen(b.at)}`, `<div class="rp2">
      <div class="rp-hd ${mine ? (good ? 'ok' : 'ko') : ''}"><span>${sideEmb(b, 0, 'fe')}</span><p>${R.html}</p><span>${sideEmb(b, 1, 'fe')}</span></div>
      ${s.mode !== 'wolny' ? `<p class="rp-sc"><b>${sc[0]}</b><small>trafienia ${A}</small><b>${sc[1]}</b><small>trafienia ${b.def !== null ? D : 'botów'}</small></p>` : ''}
      <div class="rp-col"><section><h3>${s.mode === 'klan' ? `Ile komory trzymali ${A}` : s.mode === 'bot' ? 'Ile komory było czyste' : 'Ile chodnika było gotowe'}</h3>
        ${chart('ctl', { x0: 0, x1: 20, y0: 0, y1: 100, yt: [0, 50, 100], mark: s.mode === 'klan' ? 50 : null, yf: v => v + '%', xt: [0, 5, 10, 15, 20], xf: v => v === 20 ? '20 min' : v, s: [{ pts: s.ctrl.map((v, i) => [i, v]), col: CLANS[b.att].color, w: 2.4, fill: true }], aria: 'Przebieg walki minuta po minucie', tip: chTip.ctl })}
        <h3>Co zdecydowało</h3><ul class="rp-why">${why.map(x => `<li>${x}</li>`).join('')}</ul>
        ${best && best.h ? `<p class="rp-mvp"><i class="m" style="--mc:${CLS[best.p.cls].col}">${ini(best.p.nick)}</i><span>Najlepszy na placu: <b>${best.p.nick}</b><small>${CLS[best.p.cls].name} ${CLANS[best.p.c].tag}, ${best.h} ${plural(best.h, 'trafienie', 'trafienia', 'trafień')}</small></span></p>` : ''}</section>
      ${s.mode !== 'wolny' ? `<section>${tbl(0)}${tbl(1)}</section>` : ''}</div></div>`,
      `<button type="button" class="go ghost" data-oact="fvreplay">Obejrzyj walkę</button><button type="button" class="go" data-oact="fvmap">Pokaż na mapie</button>`, 'ov-rep');
  }

  // =====================================================================
  // v13: plan ataku w trzech krokach
  // =====================================================================
  const oddsW = p => p >= .7 ? ['yes', 'łatwy'] : p >= .5 ? ['may', 'średni'] : ['no', 'trudny'];
  function targets() {
    const L = all.filter(t => t.owner !== S.me && explored(t) && !battleOn(t) && sources(t, S.me).length).map(t => ({ t, p: chance(t, 1, .75), kind: t.owner !== null ? 'klan' : t.bot !== null ? 'bot' : 'wolny' }));
    const best = k => L.filter(x => x.kind === k).sort((a, b) => b.p * ptsOf(b.t) - a.p * ptsOf(a.t))[0];
    const out = ['wolny', 'bot', 'klan'].map(best).filter(Boolean);
    L.sort((a, b) => b.p * ptsOf(b.t) - a.p * ptsOf(a.t)).forEach(x => { if (out.length < 3 && !out.includes(x)) out.push(x); });
    return out.sort((a, b) => b.p - a.p);
  }
  // teren z sąsiadami, mały rzut z ukosa
  function mini(t, w = 104) {
    const s = 17; let g = '', wl = '';
    const at = (q, r) => [SQ3 * s * (q + r / 2) * AXI, 1.5 * s * r];
    [[0, 0], ...DIRS].map(([q, r]) => ({ n: T(t.L, t.q + q, t.r + r), p: at(q, r), me: !q && !r })).filter(x => x.n).sort((a, b) => a.p[1] - b.p[1]).forEach(({ n, p: [x, y], me }) => {
      wl += `<polygon points="${hexA(x, y + 5, s * .93, AXI)}" fill="${shade(EARTH[Math.min(t.L, 5)], .7)}"/>`;
      const free = n.owner === null && n.bot === null, ex = explored(n);
      g += `<polygon points="${hexA(x, y, s * .93, AXI)}" fill="${!ex ? '#2a2724' : free ? '#6d6252' : fill2d(n)}"${me ? '' : ' fill-opacity=".62"'}/>${n.bot !== null && explored(n) ? `<polygon points="${hexA(x, y, s * .93, AXI)}" fill="url(#hatch)"/>` : ''}`;
      if (n.owner !== null) g += embNest(n.owner, x - 8, y - 9, 16);
      else if (!ex) g += `<text x="${x}" y="${y + 5}" class="mi-q">?</text>`;
      else if (me && n.ore !== null) g += `<rect x="${x - 10}" y="${y - 7.5}" width="20" height="15" fill="${ORES[n.ore].color}" stroke="#0b0b0d"/><text x="${x}" y="${y + 4.3}" class="mi-o" fill="${ORES[n.ore].ink}">${ORES[n.ore].sym}</text>`;
    });
    g += `<polygon points="${hexA(0, 0, s * .93, AXI)}" fill="none" stroke="#fff" stroke-width="2.4"/>`;
    return `<svg class="mini" width="${w}" viewBox="-66 -44 132 94" aria-hidden="true">${wl}${g}</svg>`;
  }
  const whose = t => t.owner !== null ? CLANS[t.owner].name : t.bot !== null ? BOTS[t.bot].name + ' (boty)' : 'wolny teren';
  function startPlan(t) { openOv({ k: 'plan', step: t ? 2 : 1, own: !!t, f: { t: t || null, src: 0, slot: 0, fmt: 0 } }); }
  function planSquad(f, at) {
    const need = f.fmt ? 10 : 5, fake = { b: { at } }, you = YOU(), ros = roster(S.me), free = m => !busy(S.me, m.i, fake);
    const L = ros.filter(m => m.i === you && free(m)).concat(ros.filter(m => m.i !== you && m.on && free(m)));
    return { need, sq: L.slice(0, need), more: Math.max(0, L.length - need) };
  }
  function renderPlan() {
    const f = OV.f, st = OV.step, t = f.t, sl = slotList();
    const dots = `<ol class="pl-st">${['Cel', 'Termin', 'Skład'].map((x, i) => `<li class="${st === i + 1 ? 'on' : st > i + 1 ? 'ok' : ''}"${st === i + 1 ? ' aria-current="step"' : ''}><b>${i + 1}</b>${x}</li>`).join('')}</ol>`;
    if (st === 4) {
      const b = OV.b;
      return shell(b.def !== null ? 'Wyzwanie wysłane' : 'Wyprawa ustalona', '', `<div class="pl-ok">${mini(t, 170)}<p><b>${t.name}</b><br>${fmtWhen(b.at)} · ${FMTS[b.fmt]} · skład ${crew(ordOf(b, S.me))}/${needOf(b)}</p>
        <ul class="rp-why">${b.def !== null ? `<li>${CLANS[b.def].tag} muszą potwierdzić termin, zwykle zajmuje to do półtorej godziny.</li>` : ''}<li>Na mapie teren ma bursztynowy znacznik ze składem.</li><li>Gdy zacznie się walka, w „Teraz” pojawi się przycisk „Oglądaj walkę”.</li></ul></div>`,
        `<button type="button" class="go ghost" data-oact="planmap">Pokaż na mapie</button><button type="button" class="go" data-oact="ovx">Gotowe</button>`, 'ov-plan');
    }
    if (st === 1) {
      const T3 = targets();
      return shell('Zaplanuj atak', '', dots + `<p class="pl-q">Co chcecie zdobyć?</p>${T3.length ? `<ul class="pl-t">${T3.map(x => { const w = oddsW(x.p); return `<li><button type="button" data-oact="plant" data-t="${x.t.key}">${mini(x.t)}<span><b>${x.t.name}</b><small>${whose(x.t)} · ${lvTxt(x.t.L)}</small><small>+${ptsOf(x.t)} pkt na dzień${x.t.ore !== null ? ' · ' + ORES[x.t.ore].name.toLowerCase() : ''}</small><em class="${w[0]}">${w[1]}, ok. ${Math.round(x.p * 100)}%</em></span></button></li>`; }).join('')}</ul>` : '<p class="note">Nie macie teraz dojścia do żadnego wolnego celu.</p>'}`,
        `<button type="button" class="go ghost" data-oact="planpick">Wybiorę sam na mapie</button>`, 'ov-plan');
    }
    const src = sources(t, S.me), s = src[Math.min(f.src, src.length - 1)];
    if (!s || !sl.length) { shell('Zaplanuj atak', '', `<p class="pl-q">${sl.length ? 'Nie macie już dojścia do tego terenu.' : 'Sezon się kończy, nowych walk już nie umówicie.'}</p>`, `<button type="button" class="go" data-oact="ovx">Zamknij</button>`, 'ov-plan'); return; }
    const head = `<div class="pl-h">${mini(t, 92)}<div><b>${t.name}</b><span>${whose(t)} · ${lvTxt(t.L)} · +${ptsOf(t)} pkt na dzień</span></div></div>`;
    f.slot = Math.min(f.slot, sl.length - 1);
    if (st === 2) return shell('Zaplanuj atak', '', dots + head + `<p class="pl-q">Kiedy walczycie?</p><div class="opts">${sl.map((x, i) => `<button type="button" class="opt ${i === f.slot ? 'on' : ''}" data-oact="planset" data-f="slot" data-i="${i}" aria-pressed="${i === f.slot}">${fmtWhen(x)}<small>${fmtIn(x)}</small></button>`).join('')}</div>
      ${src.length > 1 ? `<p class="pl-q">Którędy?</p><div class="opts">${src.map((x, i) => `<button type="button" class="opt ${x === s ? 'on' : ''}" data-oact="planset" data-f="src" data-i="${i}" aria-pressed="${x === s}">${DIRL[x.dir]}<small>z terenu ${x.from.name}${x.via !== undefined ? ' · sojusznik ' + CLANS[x.via].tag : ''}</small></button>`).join('')}</div>` : ''}
      <p class="note">W grze: ${t.bot !== null ? BOTGAME : t.owner === null ? 'kto pierwszy dokopie się do pustej komory i utrzyma ją 2 minuty.' : GAME[s.dir]}</p>`,
      `<button type="button" class="go ghost" data-oact="planback">Wstecz</button><button type="button" class="go" data-oact="plannext">Dalej</button>`, 'ov-plan');
    const q = planSquad(f, sl[f.slot]), p = chance(t, q.sq.length / q.need, .75);
    shell('Zaplanuj atak', '', dots + head + `<p class="pl-q">Ilu graczy wystawiacie?</p><div class="opts">${FMTS.map((x, i) => `<button type="button" class="opt ${i === f.fmt ? 'on' : ''}" data-oact="planset" data-f="fmt" data-i="${i}" aria-pressed="${i === f.fmt}">${x}</button>`).join('')}</div>
      <p class="pl-q">Skład z graczy, którzy są w grze</p><div class="o-sq">${Array.from({ length: q.need }, (_, i) => { const m = q.sq[i]; return m ? `<i class="m${m.i === YOU() ? ' you' : ''}" style="--mc:${CLS[m.cls].col}" title="${m.nick}">${ini(m.nick)}</i>` : '<i class="m e"></i>'; }).join('')}</div>
      <p class="pl-sum">Skład <b>${q.sq.length}/${q.need}</b> · szansa ok. <b class="pc">${Math.round(p * 100)}%</b></p>
      <p class="note">${q.sq.length < q.need ? 'Pozostałe miejsca zajmą gracze, którzy zapiszą się przed walką.' : 'Skład możecie zmienić do początku walki.'}</p>`,
      `<button type="button" class="go ghost" data-oact="planback">Wstecz</button><button type="button" class="go" data-oact="plansend">${t.owner !== null ? 'Wyślij wyzwanie' : 'Ruszamy'}</button>`, 'ov-plan');
  }

  // =====================================================================
  // v13: ekran „Teraz”: najwyżej trzy sprawy
  // =====================================================================
  function todos() {
    const me = S.me, you = YOU(), lead = S.role === 'lider', out = [], mine = S.orders.filter(o => o.c === me && o.b).sort((a, z) => a.b.at - z.b.at);
    const add = x => out.push(x), nm = t => t.name;
    if (S.ended) return [{ kind: 'obrona', title: `Sezon ${SNO} zakończony`, sub: 'Zobaczcie podium, nagrody i podsumowanie.', b: [['Podium', 'podium']] }];
    if (lead) mine.filter(o => o.kind === 'obrona' && o.b.st === 'wait').forEach(o => add({ al: 1, kind: 'obrona', t: o.t, lab: 'Obrona · ' + lvTxt(o.t.L), title: nm(o.t), sub: `${CLANS[o.b.att].tag} wyzwali Was na ${whenIn(o.b.at)}. Bez potwierdzenia oddacie teren.`, b: [['Potwierdź i zbierz skład', 'conffill', `data-o="${o.id}"`]] }));
    mine.filter(o => o.b.live).forEach(o => add({ kind: o.kind, t: o.t, live: 1, lab: 'Walka trwa · ' + lvTxt(o.t.L), title: nm(o.t), sub: `${o.kind === 'obrona' ? `Bronicie się przed ${CLANS[o.b.att].tag}` : o.b.def !== null ? `Atakujecie ${CLANS[o.b.def].tag}` : o.b.bot !== null ? 'Czyścicie komorę z botów' : 'Kopiecie się do komory'}, koniec <i data-cd="${o.b.at + DUR}">${fmtIn(o.b.at + DUR)}</i>.`, b: [['Oglądaj walkę', 'watch', `data-b="${o.b.id}"`]] }));
    if (lead) S.offers.filter(o => o.to === me).forEach(o => add({ kind: 'warta', c: o.from, lab: 'Propozycja', title: `${CLANS[o.from].name}: ${o.kind} na ${PACT[o.kind].days}&nbsp;dni`, sub: `${PACT[o.kind].what[0].toUpperCase() + PACT[o.kind].what.slice(1)}.`, b: [['Przyjmij', 'accept', `data-o="${o.id}"`], ['Odrzuć', 'reject', `data-o="${o.id}"`]] }));
    if (lead) {
      const short = mine.filter(o => !o.b.live && o.b.st !== 'wait' && crew(o) < o.need && o.b.at - S.now < 4 * 1440 && spare(o, 1).length).map(o => ({ kind: o.kind, t: o.t, lab: OKIND[o.kind] + ' · ' + lvTxt(o.t.L), title: nm(o.t), sub: `${fmtWhen(o.b.at)}. Skład ${crew(o)}/${o.need}, szansa ok. ${Math.round((o.kind === 'obrona' ? 1 - winP(o.b) : winP(o.b)) * 100)}%.`, b: [['Uzupełnij skład', 'fill', `data-o="${o.id}"`]] }));
      const plan = slotList().length && (!S.planned || !mine.some(o => o.kind !== 'obrona' && !o.b.live)) && targets().length ? { kind: 'atak', lab: S.planned ? 'Atak' : 'Na początek', t: targets()[0].t, title: S.planned ? 'Wybierzcie następny cel' : 'Zaplanujcie pierwszy atak', sub: S.planned ? 'Nie macie umówionego żadnego ataku.' : 'Trzy kroki: cel, termin, skład.', b: [['Zaplanuj atak', 'plan']] } : null;
      // pierwszy atak zawsze mieści się w trójce
      if (plan && !S.planned) { short.slice(0, Math.max(0, 2 - out.length)).forEach(add); out.splice(2, 0, plan); short.slice(Math.max(0, 2 - (out.length - 1))).forEach(x => { if (!out.includes(x)) add(x); }); }
      else { short.forEach(add); if (plan) add(plan); }
    } else mine.filter(o => !o.b.live && ![o.squad, o.res, o.no].some(a => a.includes(you))).forEach(o => add({ kind: o.kind, t: o.t, lab: OKIND[o.kind] + ' · ' + lvTxt(o.t.L), title: nm(o.t), sub: `${fmtWhen(o.b.at)}. Skład ${crew(o)}/${o.need}. Zagrasz?`, b: [['Idę', 'go', `data-o="${o.id}"`], ['Nie mogę', 'no', `data-o="${o.id}"`]] }));
    return out;
  }
  function renderNow() {
    const list = todos(), top = list.slice(0, 3), rows = CLANS.map((_, i) => i).sort((a, b) => S.season[b] - S.season[a]), pl = rows.indexOf(S.me) + 1, d = Math.min(SEASON_DAYS, dayOf(S.now));
    const left = FIN0 - d;
    $('#nowHead').innerHTML = `${embSVG(S.me, 'ne')}<div><b>${pl}. miejsce</b><span>${CLANS[S.me].name} · ${S.season[S.me]} pkt</span></div>`;
    $('#nowDays').innerHTML = `<div class="nd" role="img" aria-label="Dzień ${d} z ${SEASON_DAYS}">${Array.from({ length: SEASON_DAYS }, (_, i) => `<i class="${i + 1 < d ? 'p' : i + 1 === d ? 'n' : ''}${i + 1 >= FIN0 ? ' f' : ''}"></i>`).join('')}</div><p>${S.ended ? 'Koniec sezonu' : left > 0 ? `Finał za ${left} ${plural(left, 'dzień', 'dni', 'dni')}: poziom ${lvName(NL - 1)} da potrójne punkty` : `Finał: poziom ${lvName(NL - 1)} · ${LEVELS[NL - 1].name} daje potrójne punkty`}</p>`;
    const nx = S.battles.filter(b => !b.live && (b.att === S.me || b.def === S.me)).sort((a, b) => a.at - b.at)[0];
    $('#nowList').innerHTML = top.map((x, xi) => `<li class="nw k-${x.kind}${x.al ? ' al' : ''}${x.live ? ' lv' : ''}">
        <div class="nw-p">${x.t ? mini(x.t) : x.c !== undefined ? embSVG(x.c, 'ne') : embSVG(rows[0], 'ne')}</div>
        <div class="nw-b">${x.lab ? `<span class="nw-l">${x.lab}</span>` : ''}<b>${x.title}</b><p>${x.sub}</p></div>
        <div class="nw-a">${x.b.map(([l, a, at], i) => `<button type="button" class="go${i || xi ? ' ghost' : ''}" data-oact="${a}" ${at || ''}>${l}</button>`).join('')}</div></li>`).join('')
      || `<li class="nw none"><div class="nw-b"><b>Wszystko załatwione</b><p>${nx ? `Następna walka klanu: ${nx.t.name}, ${whenIn(nx.at)}.` : 'Klan nie ma umówionych walk.'}</p></div>${nx ? `<div class="nw-a"><button type="button" class="go ghost" data-oact="skipto" data-b="${nx.id}">Przewiń do tej walki</button></div>` : ''}</li>`;
    $('#nowMore').textContent = list.length > 3 ? `Potem jeszcze ${list.length - 3} ${plural(list.length - 3, 'sprawa', 'sprawy', 'spraw')}.` : '';
    $('#nNow').textContent = S.ended ? '' : list.length ? Math.min(3, list.length) : '';
    $('#nNow').classList.toggle('alarm', list.some(x => x.al));
  }

  // =====================================================================
  // v13: finał, podium, nowy sezon
  // =====================================================================
  const GOALS = () => { const pl = CLANS.map((_, i) => i).sort((a, b) => S.season[b] - S.season[a]).indexOf(S.me) + 1; return [
    { who: 'Klan', name: ['Złota', 'Srebrna', 'Brązowa'][Math.min(2, pl - 1)] + ' ramka godła', how: 'miejsce na podium', ok: pl <= 3, now: `teraz ${pl}. miejsce`, col: RANKC[Math.min(2, pl - 1)], ic: 'clan' },
    { who: 'Ty', name: 'Kilof sezonu', how: '5 walk', ok: S.mine.n >= 5, now: `${Math.min(5, S.mine.n)}/5`, ic: 'war-pick' },
    { who: 'Ty', name: 'Hełm z lampą', how: '10 wygranych', ok: S.mine.w >= 10, now: `${Math.min(10, S.mine.w)}/10`, ic: 'mining-helmet' },
    { who: 'Ty', name: 'Odznaka dna', how: 'walka w finale', ok: S.mine.fin > 0, now: S.mine.fin ? 'zdobyta' : 'od dnia ' + FIN0, ic: 'drill' }]; };
  const goalLI = g => `<li class="${g.ok ? 'ok' : ''}"><span class="gl-i"${g.col ? ` style="--gc:${g.col}"` : ''}>${g.ic === 'clan' ? embSVG(S.me, 'gl') : icoSVG(g.ic)}</span><div><b>${g.name}</b><small>${g.who} · ${g.how}</small></div><em>${S.ended ? (g.ok ? 'zdobyte' : 'nie tym razem') : g.now}</em></li>`;
  function renderGoals() { $('#goals').innerHTML = GOALS().map(goalLI).join(''); }
  function endSeason() {
    S.ended = true; S.run = false;
    S.battles = []; S.orders = []; S.offers = [];
    const top = S.season.indexOf(Math.max(...S.season));
    say(`Koniec sezonu ${SNO}. Wygrali ${TAG(top)}, ${S.season[top]} pkt.`, null, 'quiet').snap = snap(`Koniec sezonu ${SNO}.`, null);
    setTimeout(() => { if (S.replay !== null) exitReplay(); renderAll(); openOv({ k: 'final' }); }, 60);
  }
  // podium z brył ziemi, wyższa bryła = wyższe miejsce
  function podSVG(rows) {
    const X = [170, 68, 272], HH = [96, 66, 46]; let g = '';
    [1, 2, 0].forEach(k => {
      const r = rows[k]; if (!r) return;
      const x = X[k], h = HH[k], y = 212 - h, s = 34, col = CLANS[r.c].color, V = i => { const a = (60 * i - 30) * Math.PI / 180; return [x + s * AXI * Math.cos(a), y + s * Math.sin(a) * .8]; }, q = (a, b, d0, d1) => [[a[0], a[1] + d0], [b[0], b[1] + d0], [b[0], b[1] + d1], [a[0], a[1] + d1]].map(p => p.map(v => v.toFixed(1)).join()).join(' ');
      const top = [0, 1, 2, 3, 4, 5].map(i => V(i).map(v => v.toFixed(1)).join()).join(' ');
      g += `<polygon points="${q(V(2), V(3), 0, h)}" fill="${EARTH[1]}"/><polygon points="${q(V(1), V(2), 0, h)}" fill="${shade(EARTH[1], .6)}"/>`;
      for (let j = 0; j < 4; j++) { const a = V(3), b = V(2), f = .15 + hsh(k, j) * .5, yy = 14 + j * h / 4.6; if (yy < h - 4) g += `<path d="M${(a[0] + (b[0] - a[0]) * f).toFixed(1)} ${(a[1] + (b[1] - a[1]) * f + yy).toFixed(1)}l9 5" stroke="rgba(0,0,0,.35)" stroke-width="2"/>`; }
      g += `<polygon points="${q(V(2), V(3), 0, 6)}" fill="${shade(col, .9)}"/><polygon points="${q(V(1), V(2), 0, 6)}" fill="${shade(col, .6)}"/><polygon points="${top}" fill="${col}" stroke="${shade(col, 1.4)}" stroke-width="1.5"/>`;
      g += embNest(r.c, x - 23, y - 46, 46) + `<text class="pd-n" x="${x}" y="${y + 53}">${k + 1}</text>`;
    });
    return `<svg class="podm" viewBox="0 56 340 190" role="img" aria-label="Podium: ${rows.map((r, i) => `${i + 1}. ${CLANS[r.c].name}`).join(', ')}">${g}</svg>`;
  }
  function renderFinal() {
    const rows = CLANS.map((_, c) => ({ c, p: S.season[c], n: all.filter(t => t.owner === c).length })).sort((a, b) => b.p - a.p), pl = rows.findIndex(r => r.c === S.me) + 1;
    const max = Math.max(...S.season), step2 = max > 2400 ? 1000 : max > 1000 ? 500 : 250, yt = []; for (let v = 0; v <= max; v += step2) yt.push(v);
    const H = S.hist, x1 = H.length ? H[H.length - 1].d : 28, x0 = H.length ? H[0].d : 1;
    chTip.sea = v => { const h = H.find(x => x.d === v) || H[H.length - 1]; return `<b>Dzień ${h.d}:</b> ` + h.pts.map((p, c) => ({ p, c })).sort((a, b) => b.p - a.p).map(x => `${CLANS[x.c].tag} ${x.p}`).join(', '); };
    const deep = all.filter(t => t.owner === S.me).sort((a, b) => b.L - a.L || b.pts - a.pts)[0], T2 = S.tally;
    // podpisy na końcach linii, rozsunięte, gdy klany są blisko siebie
    const ends = (X, Y) => { const L = rows.map(r => ({ c: r.c, y: Y(r.p) })).sort((a, b) => a.y - b.y); for (let k = 0; k < 30; k++) L.forEach((a, i) => { const b = L[i + 1]; if (b && b.y - a.y < 13) { const d = (13 - (b.y - a.y)) / 2; a.y -= d; b.y += d; } }); const lo = L[L.length - 1].y - (H2 - 26); if (lo > 0) L.forEach(l => { l.y -= lo; }); return L.map(l => `<path d="M${X(x1) + 5} ${l.y.toFixed(1)}h8" stroke="${CLANS[l.c].color}" stroke-width="3"/><text x="${X(x1) + 17}" y="${(l.y + 4).toFixed(1)}" class="${l.c === S.me ? 'me' : ''}">${CLANS[l.c].tag}</text>`).join(''); }, H2 = 190;
    shell(`Koniec sezonu ${SNO}`, `${M.name} · ${SEASON_DAYS} dni`, `<div class="fin"><div class="fin-t">${podSVG(rows.slice(0, 3))}
        <ol class="fin-r">${rows.map((r, i) => `<li class="${r.c === S.me ? 'me' : ''}"><span>${i + 1}.</span>${embSVG(r.c, 'fr')}<b>${CLANS[r.c].name}</b><em>${r.p} pkt</em></li>`).join('')}</ol></div>
      <div class="fin-b"><p class="fin-me">${pl <= 3 ? `Kończycie na podium, na ${pl}. miejscu.` : `Kończycie na ${pl}. miejscu, do podium zabrakło ${rows[2].p - S.season[S.me]} pkt.`}</p>
        <h3>Nagrody</h3><ul class="goals">${GOALS().map(goalLI).join('')}</ul>
        <h3>Wasz sezon</h3><dl class="fin-s"><div><dt>wygrane walki</dt><dd>${T2.won}</dd></div><div><dt>przegrane</dt><dd>${T2.lost}</dd></div><div><dt>zdobyte tereny</dt><dd>${T2.got}</dd></div><div><dt>stracone</dt><dd>${T2.gone}</dd></div></dl>
        <p class="note">${deep ? `Najgłębiej doszliście do terenu ${deep.name}.` : 'Na koniec nie trzymacie żadnego terenu.'} Ty: ${S.mine.n} ${plural(S.mine.n, 'walka', 'walki', 'walk')}, ${S.mine.hits} ${plural(S.mine.hits, 'trafienie', 'trafienia', 'trafień')}.</p>
        <h3>Punkty dzień po dniu</h3>${H.length > 1 ? chart('sea', { x0, x1, y0: 0, y1: max * 1.04, yt, yf: v => v, xt: [x0, 7, 14, 21, x1].filter((v, i, a) => v >= x0 && a.indexOf(v) === i), xf: v => v === x0 ? 'dzień ' + v : v, h: H2, l: 40, r: 54, s: CLANS.map((_, c) => c).sort((a, b) => (a === S.me) - (b === S.me)).map(c => ({ pts: H.map(h => [h.d, h.pts[c]]), col: CLANS[c].color, w: c === S.me ? 3.4 : 2, op: c === S.me ? 1 : .75 })), ends, aria: 'Punkty klanów w kolejnych dniach sezonu', tip: chTip.sea }) : ''}</div></div>`,
      `<button type="button" class="go ghost" data-oact="finreplay">Powtórka sezonu</button><button type="button" class="go" data-oact="newseason">Zacznij sezon ${SNO + 1}</button>`, 'ov-fin');
  }
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  function newSeason() {
    const pl = CLANS.map((_, i) => i).sort((a, b) => S.season[b] - S.season[a]);
    store('dustline', { me: S.me, role: S.role, past: [...((store('dustline') || {}).past || []).filter(x => x.s !== SNO), { s: SNO, map: MAPID, rank: pl }] });
    location.href = `?mapa=${MAPID}&sezon=${SEZ + 1}`;
  }

  // ---------- zakładka Klan ----------
  function orderLI(o, inCard) {
    const b = o.b, t = o.t, you = YOU(), mine = o.c === S.me, lead = mine && S.role === 'lider', ros = roster(o.c);
    const vs = !b ? 'pilnować przejścia i komory' : o.kind === 'obrona' ? `${CLANS[b.att].tag} atakują ${DIRL[b.dir]}` : b.def !== null ? `na ${CLANS[b.def].tag}, ${DIRL[b.dir]}, z terenu ${b.from.name}` : b.bot !== null ? `na ${botAcc(BOTS[b.bot])}, z terenu ${b.from.name}` : `wolny teren, z terenu ${b.from.name}`;
    const when = b && b.live ? `${hm(b.at)}–${hm(b.at + DUR)} · koniec <i data-cd="${b.at + DUR}">${fmtIn(b.at + DUR)}</i>` : b ? `${fmtWhen(b.at)} · <i data-cd="${b.at}">${fmtIn(b.at)}</i>` : `${dayName(dayOf(o.until))} do ${hm(o.until)}`;
    const wait = b && b.st === 'wait', confirm = wait && o.kind === 'obrona';
    const st = b && b.live ? null : confirm ? ['alarm', 'potwierdź termin'] : wait ? ['wait', 'czeka na ' + CLANS[b.def].tag] : b && b.st === 'ok' ? ['ok', 'potwierdzona'] : null;
    const p = b ? winP(b) : null, myP = p === null ? null : o.kind === 'obrona' ? 1 - p : p;
    let sq = '';
    for (let k = 0; k < o.need; k++) {
      const m = ros[o.squad[k]];
      const hp = o.help[k - o.squad.length];
      sq += !m && k >= o.squad.length && hp !== undefined ? `<i class="m hlp" style="--mc:${CLANS[o.ally].color}" title="${roster(o.ally)[hp].nick} · pomoc ${CLANS[o.ally].tag}">${ini(roster(o.ally)[hp].nick)}</i>` : m ? `<i class="m${m.i === you && mine ? ' you' : ''}" style="--mc:${CLS[m.cls].col}" title="${m.nick} · ${CLS[m.cls].name}">${ini(m.nick)}</i>` : '<i class="m e"></i>';
    }
    const resp = o.squad.includes(you) ? 'go' : o.res.includes(you) ? 'res' : o.no.includes(you) ? 'no' : '';
    let h = `<li class="ord k-${o.kind}${b && b.live ? ' live' : ''}" data-o="${o.id}">
      <div class="o-top"><span class="o-kind">${OKIND[o.kind]}</span><span class="o-when">${when}</span>${st ? `<span class="st ${st[0]}">${st[1]}</span>` : ''}</div>
      <div class="o-where">${inCard ? '' : `<b>${t.name}</b> <span class="mono">${lvTxt(t.L)}</span> `}<span>${vs}</span></div>
      <div class="o-sq">${sq}</div>
      <div class="o-meta"><b>Skład ${crew(o)}/${o.need}</b>${o.help.length ? ` · ${o.help.length} z ${CLANS[o.ally].tag}` : ''}${o.res.length ? ` · rezerwa ${o.res.length}` : ''}${o.no.length ? ` · nie mogą ${o.no.length}` : ''}${myP !== null ? ` · szansa <b class="pc">~${Math.round(myP * 100)}%</b>` : ''}</div>`;
    if (mine && b && !b.live && helperOf(o) !== undefined && crew(o) < o.need) h += `<p class="o-hlp">${CLANS[helperOf(o)].tag} dośle do 2 ludzi, jeśli zabraknie.</p>`;
    if (b && !b.live && !o.squad.length) h += `<p class="o-warn">Nikt się nie zapisał. Pusty skład oddaje walkę bez gry.</p>`;
    if (mine && S.replay === null) {
      const open = ordOpen === o.id, RL = { go: 'Idziesz', res: 'Jesteś w rezerwie', no: 'Nie idziesz' };
      const mapB = inCard ? '' : `<button type="button" data-oact="map" data-o="${o.id}">Na mapie</button>`;
      if (b && b.live) h += inCard ? '' : `<div class="o-lead"><button type="button" class="pri" data-oact="watch" data-b="${b.id}">Oglądaj walkę</button>${mapB}</div>`;
      else if (lead) {
        const can = o.squad.length < o.need && spare(o, 1).length;
        h += `<div class="o-lead">${confirm ? `<button type="button" class="pri" data-oact="conffill" data-o="${o.id}">Potwierdź i zbierz skład</button>` : can ? `<button type="button" class="pri" data-oact="fill" data-o="${o.id}">Uzupełnij skład</button>` : ''}
          <button type="button" data-oact="pick" data-o="${o.id}" aria-expanded="${open}">${open ? 'Zwiń' : 'Zmień'}</button>${open ? '' : mapB}</div>`;
        if (open) h += `<div class="o-pick">${ros.map(m => {
          const s = o.squad.includes(m.i) ? 'in' : o.res.includes(m.i) ? 'res' : o.no.includes(m.i) && m.i !== you ? 'no' : busy(o.c, m.i, o) ? 'busy' : m.on ? 'on' : 'off';
          return `<button type="button" class="pk ${s}" data-oact="tog" data-o="${o.id}" data-m="${m.i}"${s === 'no' || s === 'busy' ? ' disabled' : ''}><i class="m" style="--mc:${CLS[m.cls].col}">${ini(m.nick)}</i>${m.nick}${m.i === you ? ' (Ty)' : ''}<small>${s === 'in' ? 'w składzie' : s === 'res' ? 'rezerwa' : s === 'no' ? 'nie może' : s === 'busy' ? 'inna walka' : m.on ? 'w grze' : 'offline'}</small></button>`;
        }).join('')}</div>${o.kind !== 'obrona' ? `<div class="o-lead"><button type="button" class="neg" data-oact="cancel" data-o="${o.id}">${o.kind === 'warta' ? 'Zdejmij wartę' : o.kind === 'atak' ? 'Odwołaj atak' : 'Odwołaj wyprawę'}</button></div>` : ''}`;
      } else if (resp && !open) h += `<div class="o-lead"><span class="o-ans ${resp}">${RL[resp]}</span><button type="button" data-oact="pick" data-o="${o.id}">Zmień</button>${mapB}</div>`;
      else h += `<div class="o-me">${[['go', 'Idę'], ['res', 'Rezerwa'], ['no', 'Nie mogę']].map(([k, l]) => `<button type="button" class="${resp === k ? 'on' : ''}" data-oact="${k}" data-o="${o.id}">${l}</button>`).join('')}</div>`;
    }
    return h + '</li>';
  }
  const myOrders = () => S.orders.filter(o => o.c === S.me).sort((a, z) => ((z.b && z.b.st === 'wait' && z.kind === 'obrona') - (a.b && a.b.st === 'wait' && a.kind === 'obrona')) || (a.b ? a.b.at : a.until) - (z.b ? z.b.at : z.until));
  const PAST = SEZ > 1 ? ((store('dustline') || {}).past || []).filter(x => x.map === MAPID) : [];
  function renderKlan() {
    const c = S.me, C = CLANS[c], ros = roster(c), you = YOU(), lead = S.role === 'lider', list = myOrders();
    const on = ros.filter(m => m.on).length;
    $('#klanHead').innerHTML = `<div class="kh">${embSVG(c, 'big')}<div><b>${C.name}</b><span>${ros.length} graczy · ${on} w grze · lider ${ros[0].nick}</span>${PAST.length ? `<span class="kh-p">${PAST.map(x => `sezon ${x.s}: ${x.rank.indexOf(c) + 1}. miejsce`).join(' · ')}</span>` : ''}</div></div>
      <div class="role" role="group" aria-label="Twoja rola w klanie">${[['lider', 'Lider'], ['gracz', 'Gracz']].map(([r, l]) => `<button type="button" data-oact="role" data-v="${r}" class="${S.role === r ? 'on' : ''}" aria-pressed="${S.role === r}">${l}</button>`).join('')}</div>
      <p class="kh-n">${lead ? 'Jako lider wybierasz cele, potwierdzasz obronę, układasz składy i podpisujesz umowy z klanami.' : `Grasz jako <b>${ros[you].nick}</b> (${CLS[ros[you].cls].name}). Zapisz się na walki, w których zagrasz; skład ustawia lider ${ros[0].nick}.`}</p>`;
    $('#orders').innerHTML = list.map(o => orderLI(o)).join('') || `<li class="o-none">Brak rozkazów. ${lead ? 'Zaplanuj atak w zakładce Teraz albo z karty terenu na mapie.' : 'Lider jeszcze nic nie wyznaczył.'}</li>`;
    const done = S.done.filter(d => d.c === c).slice(0, 4);
    $('#ordDone').innerHTML = done.map(d => `<li class="${d.ok ? 'ok' : 'ko'}${d.rep ? ' has' : ''}"><b>${d.ok ? 'Wygrana' : 'Przegrana'}</b><span>${OKIND[d.kind]} · ${d.t.name}</span><small>skład ${d.n}/${d.need} · ${fmtWhen(d.at)}</small>${d.rep ? `<button type="button" data-oact="rep" data-r="${S.reps.indexOf(d.rep)}">Raport</button>` : ''}</li>`).join('');
    $('#ordDoneBox').hidden = !done.length;
    const where = i => { const o = S.orders.find(o => o.c === c && o.squad.includes(i)); return o ? `${OKIND[o.kind]}: ${o.t.name}` : ''; };
    $('#roster').innerHTML = [...ros].sort((a, z) => (z.on - a.on) || a.i - z.i).map(m => `<li class="${m.on ? 'on' : ''}${m.i === you ? ' you' : ''}">
      <i class="m" style="--mc:${CLS[m.cls].col}">${ini(m.nick)}</i>
      <div><b>${m.nick}${m.i === you ? ' <em>Ty</em>' : ''}</b><span>${m.role !== 'gracz' ? m.role + ' · ' : ''}${CLS[m.cls].name}</span></div>
      <span class="r-st">${m.on ? '<i></i>w grze' : 'offline'}</span><span class="r-o">${where(m.i)}</span></li>`).join('');
    $('#clsLeg').innerHTML = CLS.map(x => `<span><i class="m" style="--mc:${x.col}"></i>${x.name}</span>`).join('');
    renderPacts();
  }
  function orderAct(el) {
    const act = el.dataset.oact, o = S.orders.find(x => x.id === +el.dataset.o), you = YOU();
    const btl = el.dataset.b ? S.battles.find(x => x.id === +el.dataset.b) : null, off = S.offers.find(x => x.id === +el.dataset.o), c2 = +el.dataset.c;
    if (act === 'ovx') return closeOv();
    if (act === 'watch') { if (btl && btl.sim) openOv({ k: 'fight', b: btl, view: 'walka' }); return; }
    if (act === 'skipto') { if (btl && !btl.live) { if (S.replay !== null) exitReplay(); if (btl.st === 'wait') btl.cfAt = Math.min(btl.cfAt || btl.at, btl.at - 1); jumpTo(btl.at); if (btl.sim && !btl.done) openOv({ k: 'fight', b: btl, view: 'walka' }); } return; }
    if (act === 'fvrun') { S.run = !S.run; lastT = performance.now(); el.textContent = S.run ? 'Pauza' : 'Wznów'; tickTexts(); return; }
    if (act === 'fvend') { const b = OV && OV.b; if (b) jumpTo(b.at + DUR); return; }
    if (act === 'fvagain') { if (OV.t >= 20) OV.t = 0; OV.run = !OV.run; el.textContent = OV.run ? 'Pauza' : 'Odtwarzaj'; return; }
    if (act === 'fvreplay') { OV = { k: 'fight', rep: OV.rep, view: 'walka', t: 0, run: true }; return renderOv(); }
    if (act === 'fvrep') { OV = { k: 'fight', rep: OV.rep, view: 'raport' }; return renderOv(); }
    if (act === 'fvmap') { const t = OV.rep.b.t; closeOv(); setTab('mapa'); openLevel(t.L, t); openSheet(); return; }
    if (act === 'rep') { const R = S.reps[+el.dataset.r]; if (R) openOv({ k: 'fight', rep: R, view: 'raport' }); return; }
    if (act === 'podium') return openOv({ k: 'final' });
    if (act === 'finreplay') { closeOv(); return enterReplay(0); }
    if (act === 'newseason') return newSeason();
    if (act === 'plan') return startPlan(el.dataset.t ? tiles.get(el.dataset.t) : null);
    if (act === 'plant') { OV.f = { t: tiles.get(el.dataset.t), src: 0, slot: 0, fmt: 0 }; OV.step = 2; ovEl.querySelector('.ov-body').scrollTop = 0; return renderOv(); }
    if (act === 'planset') { OV.f[el.dataset.f] = +el.dataset.i; return renderOv(); }
    if (act === 'plannext') { OV.step = 3; return renderOv(); }
    if (act === 'planback') { if (OV.step === 2 && OV.own) return closeOv(); OV.step--; return renderOv(); }
    if (act === 'planpick') { closeOv(); S.mode = 'co'; setTab('mapa'); const t = (targets()[0] || {}).t; if (t) openLevel(t.L, t); showToast({ at: S.now, html: 'Dotknij terenu z białym obrysem i wybierz „Zaplanuj”.' }, ''); return; }
    if (act === 'plansend') {
      const sl = slotList(), q = planSquad(OV.f, sl[OV.f.slot]), b = sendChallenge(OV.f);
      if (!b) return renderOv();
      ordOf(b, S.me).squad = q.sq.map(m => m.i); S.planned = true; S.sel = b.t; OV.step = 4; OV.b = b; renderAll(); return renderOv();
    }
    if (act === 'planmap') { const t = OV.b.t; closeOv(); setTab('mapa'); openLevel(t.L, t); return; }
    if (act === 'allbat') { S.allBat = !S.allBat; return renderBattles(); }
    if (act === 'pact') { pactOpen = pactOpen === c2 ? null : c2; S.brk = null; return renderPacts(); }
    if (act === 'propose') { propose(c2, el.dataset.kind); pactOpen = null; return renderAll(); }
    if (act === 'accept' && off) { if (!sign(off.from, off.to, off.kind)) { S.offers = S.offers.filter(x => x !== off); say('Jeden z klanów ma już sojusz, umowa przepadła.', null, ''); } return renderAll(); }
    if (act === 'reject' && off) { S.offers = S.offers.filter(x => x !== off); say(`${TAG(S.me)} odrzucili propozycję ${TAG(off.from)}: ${off.kind}.`, null, 'quiet'); return renderAll(); }
    if (act === 'break') { S.brk = pactOf(S.me, c2); return renderAll(); }
    if (act === 'break0') { S.brk = null; return renderAll(); }
    if (act === 'break2') { const p = pactOf(S.me, c2); if (p) breakPact(p, S.me); S.brk = null; pactOpen = null; return renderAll(); }
    if (act === 'role') { S.role = el.dataset.v; ordOpen = null; return renderAll(); }
    if (act === 'warta') { const t = tiles.get(el.dataset.t); if (t && !S.orders.some(x => x.c === S.me && x.t === t && x.kind === 'warta')) { const w = mkOrder(S.me, 'warta', t, null, 0); w.squad.push(you); say(`<b>${CLANS[S.me].tag}</b> wystawili wartę na teren ${t.name}.`, t, 'quiet'); } return renderAll(); }
    if (!o || (o.b && o.b.live && act !== 'map')) return;
    const out = i => ['squad', 'res', 'no'].forEach(k => { o[k] = o[k].filter(x => x !== i); });
    if (act === 'go' || act === 'res' || act === 'no') {
      const was = o.squad.includes(you) ? 'go' : o.res.includes(you) ? 'res' : o.no.includes(you) ? 'no' : '';
      out(you); ordOpen = null;
      if (was !== act) (act === 'go' ? (o.squad.length < o.need ? o.squad : o.res) : act === 'res' ? o.res : o.no).push(you);
      if (act === 'go' && was !== 'go' && o.squad.length >= o.need && !o.squad.includes(you)) say(`Skład na teren ${o.t.name} jest pełny: jesteś w rezerwie.`, o.t, 'quiet');
    } else if (act === 'fill') fillSquad(o);
    else if (act === 'pick') ordOpen = ordOpen === o.id ? null : o.id;
    else if (act === 'tog') { const i = +el.dataset.m; if (o.squad.includes(i)) out(i); else if (o.squad.length < o.need) { out(i); o.squad.push(i); } }
    else if (act === 'conffill' && o.b && o.b.st === 'wait') { o.b.st = 'ok'; fillSquad(o); say(`<b>${CLANS[S.me].tag}</b> przyjęli wyzwanie <b>${CLANS[o.b.att].tag}</b> o teren ${o.t.name}: ${fmtWhen(o.b.at)}.`, o.t, 'quiet'); }
    else if (act === 'cancel') {
      if (o.b) { S.battles = S.battles.filter(x => x !== o.b); S.orders = S.orders.filter(x => x.b !== o.b); say(`<b>${CLANS[S.me].tag}</b> odwołali ${o.kind === 'atak' ? 'atak' : 'wyprawę'} na teren ${o.t.name}.`, o.t, 'quiet'); }
      else S.orders = S.orders.filter(x => x !== o);
      ordOpen = null;
    } else if (act === 'map') { setTab('mapa'); openLevel(o.t.L, o.t); openSheet(); return; }
    renderAll();
  }
  document.addEventListener('click', e => { const el = e.target.closest('[data-oact]'); if (el && !el.disabled) orderAct(el); });
  // kronika: zdarzenie z zapisem stanu otwiera powtórkę w tym miejscu
  $('#log').addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    if (e.target.closest('[data-oact]')) return;
    if (li.dataset.s) enterReplay(+li.dataset.s);
    else if (li.dataset.k) { const t = tiles.get(li.dataset.k); setTab('mapa'); openLevel(t.L, t); openSheet(); }
  });
  $('#rpStart').addEventListener('click', () => enterReplay(0));

  // ---------- v6: zakładki, przekrój → poziom → karta ----------
  const narrow = () => matchMedia('(max-width: 759px) and (orientation: portrait), (max-width: 759px) and (min-height: 521px)').matches;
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

  $('#lvMode').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; if (S.replay !== null) return; S.mode = b.dataset.m; renderLevelHead(); render2D(); });
  function renderLevelHead() {
    const L = level2d(), lv = LEVELS[L];
    $('#lvTitle').textContent = `${lvName(L)} · ${lv.name}`;
    const ts = levelTiles(L), my = ts.filter(t => t.owner === S.me), top = podiumOf(L), live = S.battles.filter(b => b.live && b.t.L === L), C = `<i class="kq" style="background:${CLANS[S.me].color}"></i>`;
    $('#lvStack').innerHTML = LEVELS.map((_, i) => `<b class="${i === L ? 'on' : ''}"></b>`).join('');
    const md = S.replay !== null ? 'kto' : S.mode;
    document.querySelectorAll('#lvMode button').forEach(b => { const on = b.dataset.m === md; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const most = top[0] ? [...new Set(ts.map(t => t.owner).filter(c => c !== null))].map(c => ({ c, n: ts.filter(t => t.owner === c).length })).sort((a, b) => b.n - a.n)[0] : null;
    const soon = S.battles.filter(b => !b.live && b.t.L === L).sort((a, b) => a.at - b.at), has = f => ts.some(t => explored(t) && f(t));
    let tx = '';
    if (md === 'kto') tx = (my.length ? `${C}Macie tu ${my.length} ${plural(my.length, 'teren', 'tereny', 'terenów')} z ${ts.length}.` : `Nie macie tu żadnego terenu.`) + (live.length ? ' ' + live.map(b => `<b>Trwa walka: ${b.t.name}</b>, ${CLANS[b.att].tag} ${b.def !== null ? `atakują ${CLANS[b.def].tag}` : b.bot !== null ? 'czyszczą ją z botów' : 'kopią chodnik'}.`).join(' ') : soon.length ? ` ${soon.length} ${plural(soon.length, 'umówiona walka', 'umówione walki', 'umówionych walk')}, najbliższa ${whenIn(soon[0].at).replace(/^(Dziś|Jutro)/, m => m.toLowerCase()).replace(' ', '\u00a0')}.` : most && most.n > my.length && most.n > 1 ? ` Najwięcej mają ${CLANS[most.c].name}: ${most.n}.` : '');
    else if (md === 'co') { const n = ts.filter(t => t.owner !== S.me && explored(t) && sources(t, S.me).length && !battleOn(t)).length; tx = n ? `Z białym obrysem: ${n} ${plural(n, 'teren', 'tereny', 'terenów')}, na które możecie ruszyć. Procent to szansa przy pełnym składzie.` : 'Z tego poziomu nie macie teraz dokąd ruszyć.'; }
    else tx = `Liczba to punkty na dzień dla klanu, który trzyma teren. Obok złoże, jeśli jest${isFinal() && L === NL - 1 ? `. Finał: punkty ×${FINX}` : ''}.`;
    $('#lvSub').innerHTML = tx;
    document.body.classList.toggle('map-near', touchMap() && S.zoom);
    let candN = 0; for (let r = -R2; r <= R2; r++) for (let q = -R2; q <= R2; q++) if (digOk(L, q, r) && digFrom(L, q, r, S.me).length) candN++;
    // klucz objaśnia tylko to, co jest teraz na tym poziomie
    const xOn = b => b.att === S.me || (b.t.owner !== S.me && explored(b.t) && sources(b.t, S.me).length > 0);
    const K = (c, h) => c ? `<span>${h}</span>` : '';
    $('#lvKey').innerHTML = md === 'kto' ? K(my.length, C + 'Wy') + K(has(t => t.owner !== null && t.owner !== S.me), '<i class="kq kc"></i>inne klany') + K(has(t => t.owner === null && t.bot !== null), '<i class="kq kb"></i>boty') + K(has(t => isFree(t)), '<i class="kq kf"></i>wolne')
        + K(live.length, '<i class="kw">✕</i>walka trwa') + K(soon.length, '<i class="kw um">✕</i>walka umówiona') + K(has(t => passOf(t) || up(t)), `<i class="kp">${L < NL - 1 ? '▼ ' + lvName(L + 1) : '▲ ' + lvName(L - 1)}</i>przejście`) + K(ts.some(t => !explored(t)), '<i class="kw nz">?</i>nieodkryte')
      : md === 'co' ? `<span>${C}Wy</span><span><i class="kq kt"></i>możecie ruszyć</span>${candN ? `<span><i class="kq kd" style="border-color:${CLANS[S.me].color}"></i>możecie kopać</span>` : ''}${K(live.some(xOn), '<i class="kw">✕</i>walka trwa')}${K(soon.some(xOn), '<i class="kw um">✕</i>walka umówiona')}` : ORES.map((o, i) => ts.some(t => t.ore === i && explored(t)) ? `<span><i class="ko" style="background:${o.color};color:${o.ink}">${o.sym}</i>${o.name.toLowerCase()}</span>` : '').join('');
    const [u, d] = document.querySelectorAll('.lv-nav button');
    u.disabled = L === 0; d.disabled = L === NL - 1;
    document.body.classList.toggle('in-level', S.focus !== null);
  }

  // ---------- walki, klany, kronika ----------
  function renderBattles() {
    const allB = [...S.battles].sort((a, b) => a.at - b.at), list = S.allBat ? allB : allB.slice(0, 4);
    $('#batMore').hidden = allB.length <= 4; $('#batMore').textContent = S.allBat ? 'Pokaż mniej' : `Wszystkie walki (${allB.length})`;
    $('#battles').innerHTML = list.map(b => {
      const st = b.live ? ['live', 'trwa teraz'] : b.st === 'ok' ? ['ok', 'potwierdzona'] : b.st === 'exp' ? ['exp', b.bot !== null ? 'na boty' : 'wyprawa'] : ['wait', 'czeka na ' + CLANS[b.def].tag];
      const mine = b.att === S.me || b.def === S.me;
      const def = b.def !== null ? `${embSVG(b.def, 'btE')}<b>${CLANS[b.def].tag}</b>` : b.bot !== null ? `<span class="emb bot btE" style="background-color:${BOTS[b.bot].color}">${icoSVG(BOTS[b.bot].icon)}</span><b>${BOTS[b.bot].tag}</b>` : `<span class="bt-free"></span><b>wolny</b>`;
      return `<li class="bt${mine ? ' me' : ''}${b.t === S.sel ? ' sel' : ''}" data-k="${b.t.key}" tabindex="0">
        <div class="bt-top"><span class="mono">${b.live ? `${hm(b.at)}–${hm(b.at + DUR)} · koniec <i data-cd="${b.at + DUR}">${fmtIn(b.at + DUR)}</i>` : `${fmtWhen(b.at)} · <i data-cd="${b.at}">${fmtIn(b.at)}</i>`}</span><span class="st ${st[0]}">${st[1]}</span></div>
        <div class="bt-vs"><span class="bt-side">${embSVG(b.att, 'btE')}<b>${CLANS[b.att].tag}</b></span><em>vs</em><span class="bt-side">${def}</span></div>
        <div class="bt-where"><b>${b.t.name}</b> <span class="mono">${lvTxt(b.t.L)}</span><span>atak ${DIRL[b.dir]} · ${FMTS[b.fmt]}</span></div>
        ${b.live && b.sim ? `<button type="button" class="bt-w" data-oact="watch" data-b="${b.id}">Oglądaj</button>` : ''}
      </li>`;
    }).join('') || '<li class="bt-none">Brak umówionych walk.</li>';
  }
  const goBattle = el => { const t = tiles.get(el.dataset.k); setTab('mapa'); openLevel(t.L, t); openSheet(); };
  $('#battles').addEventListener('click', e => { if (e.target.closest('[data-oact]')) return; const li = e.target.closest('li[data-k]'); if (li) goBattle(li); });
  $('#battles').addEventListener('keydown', e => { if (e.target.closest('[data-oact]')) return; const li = e.target.closest('li[data-k]'); if (li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); goBattle(li); } });

  function renderClans() {
    const rows = CLANS.map((c, i) => {
      const per = LEVELS.map((_, L) => all.filter(t => t.L === L && t.owner === i).length);
      const mine = all.filter(t => t.owner === i);
      return { c, i, per, tok: mine.reduce((s, t) => s + ptsOf(t), 0), ores: ORES.map((_, o) => mine.filter(t => t.ore === o).length) };
    }).sort((a, b) => b.tok - a.tok);
    $('#clans').innerHTML = `<thead><tr><th>Klan</th>${LEVELS.map((_, L) => `<th class="lvc">${lvName(L)}</th>`).join('')}<th class="orc">Złoża</th><th class="tok">Pkt/dzień</th></tr></thead><tbody>` +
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
    $('#log').innerHTML = S.log.slice(0, 12).map(l => `<li class="${l.isNew ? 'new' : ''}${l.snap !== undefined ? ' rp' : ''}"${l.snap !== undefined ? ` data-s="${l.snap}"` : l.k ? ` data-k="${l.k}"` : ''}><span class="mono">${fmtWhen(l.at)}</span><span>${l.html}${l.rep ? ` <button type="button" class="l-rep" data-oact="rep" data-r="${S.reps.indexOf(l.rep)}">Raport</button>` : ''}</span></li>`).join('');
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
    const rows = CLANS.map((c, i) => { const m = all.filter(t => t.owner === i); return { c, i, n: m.length, pts: m.reduce((a, t) => a + ptsOf(t), 0), tot: S.season[i], deep: Math.max(...m.map(t => t.L), 0) }; }).sort((a, b) => b.tot - a.tot);
    $('#heroClans').innerHTML = rows.map((r, k) => `<li class="${r.i === S.me ? 'me' : ''}${k < 3 ? ' top' : ''}"><span class="hc-e">${embSVG(r.i, 'hc')}<b class="rk" style="${k < 3 ? `background:${RANKC[k]}` : ''}">${k + 1}</b></span><div><b>${r.c.name}</b><span class="mono"><i>${r.n} ${plural(r.n, 'teren', 'tereny', 'terenów')} · </i>+${r.pts} dziennie</span></div><span class="hc-pts">${r.tot}<small>pkt</small></span></li>`).join('');
    $('#asEmb').innerHTML = embSVG(S.me, 'as');
  }
  function renderAll() {
    if (S.skip) return;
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
    renderNow();
    renderGoals();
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
  $('#seasonN').textContent = 'SEZON ' + SNO;
  $('#helpLead').textContent = M.lead;
  document.title = `Dustline · Wojna klanów · Mapa ${MAPID}: ${M.name}`;

  // zegar kamery: data i godzina jak w rogu nagrania
  { const el = $('#osdTime'), p2 = n => String(n).padStart(2, '0'), tick = () => { const d = new Date(); el.textContent = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
    if (el) { tick(); setInterval(tick, 1000); } }
  // v12: rozkazy do walk ze startu, punkty sezonu do dziś, historia do powtórki
  if (CLEAN) { const o = store('dustline') || {}; if (CLANS[o.me]) { S.me = o.me; asSel.value = String(o.me); asSync(); } if (o.role === 'gracz') S.role = 'gracz'; }
  S.battles.forEach(b => { syncOrders(b, true); if (b.live) { b.live = false; goLive(b); } });
  {
    const own = all.find(t => t.owner === S.me && (passOf(t) || up(t)) && !battleOn(t));
    if (own && !CLEAN) { const w = mkOrder(S.me, 'warta', own, null, .67); }
  }
  S.season = CLEAN ? CLANS.map(() => 0) : CLANS.map((_, i) => Math.round(all.filter(t => t.owner === i).reduce((a, t) => a + t.pts, 0) * (dayOf(S.now) - 1) * (.78 + hsh(i, 7) * .3)));
  buildHistory();
  // przebieg punktów do dziś, umowy na start i jedna propozycja dla Was
  if (!CLEAN) for (let d = 1; d < dayOf(S.now); d++) S.hist.push({ d, pts: S.season.map((p, c) => Math.round(p * Math.pow(d / (dayOf(S.now) - 1), .85 + hsh(c, 77) * .5))) });
  if (!CLEAN) {
    const pr = []; CLANS.forEach((_, a) => CLANS.forEach((_, b) => { if (a < b && a !== S.me && b !== S.me && !fighting(a, b)) pr.push({ a, b, k: borders(a, b) + hsh(a, b) }); }));
    pr.sort((x, y) => y.k - x.k);
    if (pr[0]) S.pacts.push({ a: pr[0].a, b: pr[0].b, kind: 'sojusz', until: S.now + 4 * 1440 + 95 });
    const tr = CLANS.map((_, c) => c).filter(c => c !== S.me && !fighting(c, S.me)).sort((x, y) => borders(y, S.me) - borders(x, S.me))[0];
    if (tr !== undefined) S.pacts.push({ a: S.me, b: tr, kind: 'rozejm', until: S.now + 2 * 1440 - 130 });
    offerMe(true);
  }
  S.sel = S.battles[0] ? S.battles[0].t : all.find(t => t.owner === S.me) || all[0];
  S.focus = narrow() ? null : S.sel.L;
  history.replaceState(null, '');
  renderAll();
})();
