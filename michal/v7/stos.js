import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { loadPerson } from './postac.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// napisy na układzie i klawiszach rysuje canvas, więc krój musi być gotowy
await Promise.race([document.fonts.load('700 60px Archivo', 'Zapłacono'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});

const canvas = document.getElementById('c');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
catch (e) { document.documentElement.classList.add('no3d'); throw e; }

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .03).texture;
scene.environmentIntensity = .5;
const camera = new THREE.PerspectiveCamera(26, 1, .1, 80);

const sun = new THREE.DirectionalLight(0xfff1e2, 3.1);
sun.position.set(-3.6, 9, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 5;
sun.shadow.bias = -.0004;
sun.shadow.normalBias = .02;
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -5, near: 1, far: 28 });
scene.add(sun, sun.target);

/* pomocnicze */
const mat = (color, roughness = .5, metalness = 0, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...extra });
const M = {
  black: mat(0x1c1a19, .42), rubber: mat(0x100f0f, .75), white: mat(0xf3efe8, .45), plaster: mat(0xf2eee6, .85),
  brass: mat(0xffd27a, .24, 1, { envMapIntensity: 2.2 }), steel: mat(0xc9ccd0, .25, 1), pcb: mat(0x0e4634, .45, 0, { clearcoat: .5 }),
  glass: mat(0x0a0d14, .05, 0, { clearcoat: 1 }),
};
function mesh(geo, m, x = 0, y = 0, z = 0, parent) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  parent?.add(o);
  return o;
}
const rbox = (w, h, d, r = .04, s = 4) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cyl = (r, h, n = 40, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n);
function tex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function decal(w, d, map, x, y, z, parent, extra = {}) {
  const o = mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshPhysicalMaterial({ map, roughness: .4, ...extra }), x, y, z, parent);
  o.rotation.x = -Math.PI / 2;
  o.castShadow = false;
  return o;
}
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* zaokrąglona płyta, wierzch na y = 0 */
function slab(w, d, h, q, b = .018) {
  const x = w / 2, z = d / 2, sh = new THREE.Shape();
  sh.moveTo(-x + q, -z); sh.lineTo(x - q, -z); sh.absarc(x - q, -z + q, q, -Math.PI / 2, 0); sh.lineTo(x, z - q); sh.absarc(x - q, z - q, q, 0, Math.PI / 2);
  sh.lineTo(-x + q, z); sh.absarc(-x + q, z - q, q, Math.PI / 2, Math.PI); sh.lineTo(-x, -z + q); sh.absarc(-x + q, -z + q, q, Math.PI, Math.PI * 1.5);
  return new THREE.ExtrudeGeometry(sh, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 14 }).rotateX(-Math.PI / 2).translate(0, -h + b, 0);
}
const loadGlb = url => { // jeden dekoder na oba modele
  loadGlb.l ??= new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/'));
  return loadGlb.l.loadAsync(url);
};

/* 1. zamek w Ratnie Dolnym: wycinek modelu z drona (WebODM), odchudzony w Blenderze */
const terrain = new THREE.Group();
async function loadCastle() {
  const [gltf, map] = await Promise.all([
    loadGlb('zamek.glb'),
    new THREE.TextureLoader().loadAsync('zamek.webp'),
  ]);
  map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 8;
  // zdjęcia mają już własne słońce, więc część koloru świeci sama, a światło sceny tylko dokłada cień
  const photo = new THREE.MeshStandardMaterial({ map, roughness: 1, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .42, color: 0xc4c4c4, side: THREE.DoubleSide });
  const base = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false });
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    const side = o.name.startsWith('cokol');
    o.material = side ? base : photo;
    if (side) { // front cokołu jaśniejszy, boki ciemniejsze
      const q = o.geometry.attributes.position, front = new THREE.Color(0xe9e4db), flank = new THREE.Color(0xbdb7ad), col = [];
      for (let i = 0; i < q.count; i++) (Math.abs(q.getZ(i)) > Math.abs(q.getX(i)) ? front : flank).toArray(col, i * 3);
      o.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    }
    o.castShadow = o.receiveShadow = true;
  });
  gltf.scene.scale.setScalar(2.84 / 3.5);
  terrain.add(gltf.scene);
}
const castle = loadCastle().catch(e => { // bez pliku zostaje sam cokół
  console.warn('Nie wczytano modelu zamku', e);
  mesh(new THREE.BoxGeometry(2.84, .4, 2.84), M.plaster, 0, .2, 0, terrain);
});

/* 2. Raspberry Pi 5 + Hailo + kamera */
const board = new THREE.Group();
{
  const pcb = new THREE.Group();
  pcb.scale.setScalar(.82);
  pcb.position.set(.12, .13, -.42);
  board.add(pcb);
  mesh(rbox(3.1, .08, 2.4, .035), M.pcb, 0, 0, 0, pcb);
  const chip = (t, s2) => tex(512, 512, (c, w) => {
    c.fillStyle = '#1b1c1f'; c.fillRect(0, 0, w, w);
    c.fillStyle = '#e8e6e1'; c.font = '700 74px Archivo, sans-serif'; c.textAlign = 'center';
    c.fillText(t, w / 2, 250); c.font = '500 40px Archivo, sans-serif'; c.fillText(s2, w / 2, 320);
  });
  mesh(rbox(.62, .1, .62, .02), M.steel, .35, .09, -.1, pcb);
  mesh(rbox(.34, .07, .46, .01), M.rubber, .87, .07, -.15, pcb);
  mesh(rbox(.78, .1, .78, .02), M.black, -.5, .09, -.2, pcb);
  decal(.74, .74, chip('HAILO', '10H'), -.5, .142, -.2, pcb);
  [[1.34, .78, .46], [1.34, .24, .46], [1.34, -.36, .5]].forEach(([x, z, d]) => {
    mesh(rbox(.56, .34, d, .02), M.steel, x, .2, z, pcb);
    mesh(new THREE.BoxGeometry(.02, .22, d - .1), M.rubber, x + .275, .2, z, pcb);
  });
  mesh(rbox(2.1, .09, .2, .01), M.rubber, .1, .085, -1.03, pcb);
  const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(.026, .2, .026), M.brass, 40), m4 = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) pins.setMatrixAt(i, m4.makeTranslation(-.86 + (i % 20) * .101, .19, i < 20 ? -1.075 : -.985));
  pins.castShadow = true;
  pcb.add(pins);
  for (let i = 0; i < 46; i++) {
    const x = (rnd() - .5) * 2, z = -.75 + rnd() * 1.6;
    if ((Math.abs(x - .35) < .4 && Math.abs(z + .1) < .4) || (Math.abs(x + .5) < .48 && Math.abs(z + .2) < .48) || (x > .62 && Math.abs(z + .15) < .3)) continue;
    mesh(new THREE.BoxGeometry(.07, .035, .04), i % 3 ? M.rubber : M.brass, x, .055, z, pcb).rotation.y = i % 2 ? 0 : Math.PI / 2;
  }
  for (const x of [-1.4, 1.4]) for (const z of [-1.05, 1.05]) mesh(cyl(.05, .12, 16), M.black, x, -.1, z, pcb);
  // kamera
  const cam = new THREE.Group();
  cam.position.set(-.98, 0, 1.08);
  board.add(cam);
  mesh(cyl(.4, .1, 56, .36), M.black, 0, .05, 0, cam);
  // taśma łączy kamerę z płytką
  const cable = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.98, .06, .8], [-.95, .05, .66], [-.86, .13, .56], [-.76, .21, .42], [-.7, .18, .3]].map(q => new THREE.Vector3(...q))), 24, .032, 10), M.black, 0, 0, 0, board);
  cable.castShadow = false;
  const head = new THREE.Group();
  head.position.y = .36;
  head.rotation.set(-.12, .38, 0);
  cam.add(head);
  mesh(new THREE.SphereGeometry(.34, 56, 40), M.black, 0, 0, 0, head);
  const face = mesh(cyl(.25, .1, 56), M.black, 0, 0, .27, head); face.rotation.x = Math.PI / 2;
  const ring = mesh(new THREE.TorusGeometry(.15, .022, 16, 56), M.steel, 0, 0, .325, head); ring.castShadow = false;
  const lens = mesh(new THREE.SphereGeometry(.14, 40, 20, 0, 7, 0, Math.PI / 2), M.glass, 0, 0, .3, head); lens.rotation.x = Math.PI / 2; lens.scale.y = .55;
  mesh(new THREE.SphereGeometry(.014, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3a1e }), .2, 0, .322, head);
}

/* 3. terminal płatniczy */
const term = new THREE.Group();
let drawScreen;
{
  const pos = new THREE.Group();
  pos.scale.setScalar(.78);
  pos.rotation.x = .46;
  pos.position.set(-.3, .5, .62);
  // podstawka: klin pod terminalem
  const wedge = new THREE.Shape([[-1, 0], [.95, 0], [.95, .06], [-1, .94]].map(q => new THREE.Vector2(...q)));
  mesh(new THREE.ExtrudeGeometry(wedge, { depth: .8, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(.4, 0, 0), M.rubber, -.3, 0, .62, term);
  term.add(pos);
  mesh(rbox(1.36, .3, 2.7, .12, 6), M.black, 0, .15, 0, pos);
  mesh(rbox(1.36, .56, .72, .14, 6), M.black, 0, .28, -.99, pos);
  mesh(new THREE.BoxGeometry(.9, .012, .05), M.rubber, 0, .556, -.86, pos);
  const c = document.createElement('canvas');
  c.width = 640; c.height = 660;
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  drawScreen = () => {
    const g = c.getContext('2d'), en = document.documentElement.lang === 'en';
    g.fillStyle = '#f7f5f1'; g.fillRect(0, 0, 640, 660);
    g.strokeStyle = '#17110d'; g.lineWidth = 34; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(222, 262); g.lineTo(296, 336); g.lineTo(430, 180); g.stroke();
    g.fillStyle = '#17110d'; g.textAlign = 'center'; g.font = '700 82px Archivo, sans-serif';
    g.fillText(en ? 'Approved' : 'Zapłacono', 320, 508);
    map.needsUpdate = true;
  };
  drawScreen();
  mesh(rbox(1.14, .03, 1.16, .012), M.glass, 0, .302, -.02, pos);
  const scr = decal(1.02, 1.04, map, 0, .32, -.02, pos, { emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .35 });
  scr.receiveShadow = true;
  const keyMap = t => tex(128, 80, (g, w, h) => { g.fillStyle = '#34312f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 50px Archivo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 3); });
  const key = mat(0x34312f, .5), func = [mat(0xc9342a, .45), mat(0xe0b02c, .45), mat(0x2f9a56, .45)];
  '123456789'.split('').concat('x', 'c', 'o').forEach((t, i) => {
    const x = (i % 3 - 1) * .36, z = .7 + Math.floor(i / 3) * .165, last = i > 8;
    mesh(rbox(.31, .05, .125, .02), last ? func[i - 9] : key, x, .315, z, pos);
    if (!last) decal(.17, .106, keyMap(t), x, .3415, z, pos);
  });
  const card = mesh(rbox(.86, .02, .56, .008), M.black, .86, .012, 1.02, term);
  card.rotation.y = .32;
  mesh(rbox(.15, .008, .12, .003), M.brass, -.24, .012, -.02, card);
}

/* 4. głosowy asystent: głośnik z falą dźwięku */
const voice = new THREE.Group(), bars = [];
{
  mesh(cyl(.62, 1.3, 72), M.black, 0, .69, 0, voice);
  const edge = y => { const t = mesh(new THREE.TorusGeometry(.57, .05, 16, 72), M.black, 0, y, 0, voice); t.rotation.x = Math.PI / 2; };
  edge(.05); edge(1.34);
  mesh(cyl(.57, .06, 72), M.rubber, 0, 1.36, 0, voice);
  const ring = mesh(new THREE.TorusGeometry(.43, .028, 12, 72), new THREE.MeshBasicMaterial({ color: 0xff7a3d, toneMapped: false }), 0, 1.39, 0, voice);
  ring.rotation.x = Math.PI / 2; ring.castShadow = false;
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  for (let i = 0; i < 11; i++) {
    const a = (i - 5) * .155, b = mesh(new THREE.CapsuleGeometry(.024, .56, 6, 12), white, Math.sin(a) * .625, .7, Math.cos(a) * .625, voice);
    b.castShadow = false; bars.push(b);
  }
}

/* postać z tacą. Wierzch tacy to y = 0, przód to +z */
const man = new THREE.Group();
let gaze = () => {};
{
  mesh(slab(4.3, 2.35, .1, .3), M.white, 0, 0, 0, man);
  const rim = new THREE.CatmullRomCurve3(slabRim(2.11, 1.135, .27), true);
  mesh(new THREE.TubeGeometry(rim, 160, .035, 10, true), M.white, 0, .01, 0, man);
}
function slabRim(x, z, q) {
  const pts = [];
  [[x - q, z - q, 0], [-x + q, z - q, 1], [-x + q, -z + q, 2], [x - q, -z + q, 3]].forEach(([cx, cz, k]) => {
    for (let i = 0; i <= 6; i++) { const a = (k + i / 6) * Math.PI / 2; pts.push(new THREE.Vector3(cx + Math.cos(a) * q, 0, cz + Math.sin(a) * q)); }
  });
  return pts;
}
const person = loadPerson(loadGlb, innerWidth < 860).then(p => { man.add(p.man); gaze = p.look; }).catch(e => console.warn('Nie wczytano postaci', e));

const root = new THREE.Group();
const P = { term, board, terrain, voice };
root.add(man, term, board, terrain, voice);
scene.add(root);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: 0x000000, opacity: .3 }));
ground.receiveShadow = true;
scene.add(ground);

/* miejsca na tacy: x, z, skala, obrót */
const SPOT = {
  term: [-1.36, .22, .62, .16],
  board: [1.34, .58, .43, -.12],
  terrain: [0, -.14, .6, 0],
  voice: [1.42, -.7, .56, 0],
};
/* ujęcia, po jednym na panel. pick: część zdjęta z tacy, lift: uniesienie nad tacę, at: na co patrzy kamera,
   w/h: ile świata musi się zmieścić, sx/sy: przesunięcie na szerokim ekranie, my: na telefonie (ułamek ekranu) */
const SHOTS = [
  { at: 2, w: 5.2, h: 8.5, yaw: -.12, el: .18, sx: -.117, my: -.075, sh: 0 },
  { lift: 1, at: 1.6, w: 5.6, h: 8.5, yaw: -.1, el: .26, sx: .2, my: -.13, sh: 0 },
  { pick: 'term', at: .5, w: 3.5, h: 3.2, yaw: -.5, el: .42, sx: .225, my: -.2, sh: .8 },
  { pick: 'board', at: .2, w: 3.9, h: 3.3, yaw: -.42, el: .5, sx: .225, my: -.2, sh: .8 },
  { pick: 'terrain', at: .6, w: 4.6, h: 4.1, yaw: -.75, el: .46, sx: .22, my: -.2, sh: .8 },
  { pick: 'voice', at: .66, w: 3.4, h: 3.4, yaw: .06, el: .3, sx: .225, my: -.2, sh: .8 },
  { at: 1.5, w: 6, h: 13.1, yaw: -.16, el: .18, sx: .24, sy: -.13, my: -.175, sh: 0 }, // kontakt
];
const LIFT = { term: .55, board: .3, terrain: .28, voice: .75 };
const END = SHOTS.length - 1, SPIN = 4; // SPIN: panel z zamkiem, który obraca się przy przewijaniu
const panels = [...document.querySelectorAll('.panel')];
const stage = canvas.parentElement, kontakt = document.querySelector('.kontakt'), stageK = document.querySelector('.stage-k');
let ready = false, inK = false, drop = 0, orbit = 0;
const tags = [...document.querySelectorAll('.tag')].map(el => ({ el, g: P[el.dataset.k], a: { term: [0, 1.75, 0], board: [.2, -.75, 1.4], terrain: [0, 2.05, 0], voice: [.1, 1.85, 0] }[el.dataset.k] }));

let W = 0, H = 0, tops = [], pTarget = 0, p = 0, tilt = { x: 0, z: 0 }, want = { x: 0, z: 0 };
const look = { x: 0, y: 0 }, wantLook = { x: 0, y: 0 };
let intro = calm ? 1 : 0, last = 0, raf = 0, visible = true;
const lerp = THREE.MathUtils.lerp, v = new THREE.Vector3();

function measure() {
  W = stage.clientWidth; H = stage.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  // telefon: ujęcie gotowe, gdy tekst stoi na dole ekranu; szeroki ekran: gdy jest pośrodku
  tops = panels.map(el => { const r = el.getBoundingClientRect(); return r.top + scrollY + (r.height - H) * (W > 860 ? .5 : 1); });
  onScroll(); 
}
function onScroll() {
  const s = scrollY;
  const kTop = kontakt.getBoundingClientRect().top, k = kTop < H;
  if (k !== inK) { // jedno płótno na dwa miejsca: scenę i kontakt
    inK = k;
    (k ? stageK : stage).prepend(canvas);
    p = k ? END : END - 1;
  }
  visible = k || s < tops[tops.length - 1] + H * 1.6;
  drop = k ? 1 - THREE.MathUtils.smoothstep(1 - kTop / H, .25, .9) : 0;
  orbit = k ? 0 : THREE.MathUtils.clamp((s - tops[SPIN]) / H, -.6, 1) * 1.1;
  if (k) { pTarget = END; wake(); return; }
  let i = 0;
  while (i < tops.length - 2 && s > tops[i + 1]) i++;
  const t = THREE.MathUtils.clamp((s - tops[i]) / (tops[i + 1] - tops[i]), 0, 1);
  pTarget = i + THREE.MathUtils.smoothstep(t, .12, .88);
  wake();
}
function wake() { if (ready && !raf && visible) { last = 0; raf = requestAnimationFrame(frame); } }

function pose() {
  const i = Math.min(Math.floor(p), SHOTS.length - 2), t = p - i, A = SHOTS[i], B = SHOTS[i + 1], m = k => lerp(A[k], B[k], t);
  const wide = W > 860;
  const e = 1 - Math.pow(1 - intro, 4);
  root.rotation.set(tilt.x, 0, tilt.z);
  root.rotation.y = m('yaw') + (1 - e) * .5 + orbit * Math.max(0, 1 - Math.abs(p - SPIN));
  ground.material.opacity = .3 * m('sh');

  const k = 2 * Math.tan(THREE.MathUtils.degToRad(13)), room = wide ? 1 : .62;
  const low = wide ? 0 : THREE.MathUtils.clamp((780 - H) / 140, 0, 1) * Math.max(0, 1 - p); // niski telefon: taca mieści się nad „Tech”
  const dist = Math.max(m('h') * (1 + .27 * low) / k / room, m('w') / (k * camera.aspect * (wide ? .56 : .94)));
  const el = m('el'), at = m('at'), view = k * dist;
  // zdjęta część stoi w środku kadru, a postać z resztą na tacy zjeżdża poniżej
  const down = s => s.pick ? -(6 + view) : 0, falling = 1 - e + drop;
  man.position.y = lerp(down(A), down(B), t);
  man.visible = man.position.y > -(5 + view);
  Object.entries(P).forEach(([q, g], n) => {
    const [x, z, sc, ry] = SPOT[q], at = s => s.pick === q ? [0, 0, 0, 1, 0] : [x * (1 + .12 * (s.lift || 0)), down(s) + (s.lift ? LIFT[q] : 0), z, sc, ry];
    const a = at(A), b = at(B), u = a.map((c, i) => lerp(c, b[i], t));
    g.position.set(u[0], u[1] + falling * (.35 + n * .22), u[2]);
    g.scale.setScalar(u[3]); g.rotation.y = u[4];
    g.visible = g.position.y > -(4 + view);
  });
  ground.position.y = -.002;
  gaze(look.x, look.y);
  bars.forEach((b, i) => { b.scale.y = .35 + .65 * Math.abs(Math.sin(i * 1.35 + p * 5.2) * Math.cos(i * .52 + p * 2.1)); });
  camera.position.set(0, at + Math.sin(el) * dist, Math.cos(el) * dist);
  camera.lookAt(0, at, 0);
  camera.setViewOffset(W, H, wide ? -m('sx') * W : 0, wide ? -lerp(A.sy || 0, B.sy || 0, t) * H : -(m('my') - .062 * low) * H, W, H);
  sun.target.position.y = at; sun.position.y = at + 9;

  const show = THREE.MathUtils.clamp(1 - Math.abs(p - 1) * 3.2, 0, 1);
  root.updateMatrixWorld(); camera.updateMatrixWorld();
  tags.forEach(({ el, g, a }) => {
    el.style.opacity = show; el.style.visibility = show ? 'visible' : 'hidden';
    if (!show) return;
    g.localToWorld(v.set(...a)).project(camera);
    el.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px, ${((1 - v.y) / 2 * H - 22).toFixed(1)}px) translateX(-50%)`;
  });
}
function frame(now) {
  raf = 0;
  const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60;
  last = now;
  if (intro < 1) intro = Math.min(1, intro + dt / 1.5);
  const q = calm ? 1 : 1 - Math.exp(-dt * 9), s = calm ? 1 : 1 - Math.exp(-dt * 4);
  p += (pTarget - p) * q;
  look.x += (wantLook.x - look.x) * s; look.y += (wantLook.y - look.y) * s;
  tilt.x += (want.x - tilt.x) * s; tilt.z += (want.z - tilt.z) * s;
  pose();
  renderer.render(scene, camera);
  const busy = intro < 1 || Math.abs(pTarget - p) > .0005 || Math.abs(want.x - tilt.x) + Math.abs(want.z - tilt.z) > .0004 || Math.abs(wantLook.x - look.x) + Math.abs(wantLook.y - look.y) > .002;
  if (busy && visible) raf = requestAnimationFrame(frame);
}

if (!calm && matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', e => { const x = e.clientX / innerWidth, y = e.clientY / innerHeight; want.z = -(x - .5) * .03; want.x = (y - .5) * .03; wantLook.x = (x - .4) * .9; wantLook.y = (y - .4) * .4; wake(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { want.x = want.z = wantLook.x = wantLook.y = 0; wake(); });
}
addEventListener('scroll', onScroll, { passive: true });
new ResizeObserver(measure).observe(stage);
addEventListener('load', measure);
addEventListener('langchange3d', () => { drawScreen(); measure(); wake(); });
document.fonts.ready.then(() => { drawScreen(); measure(); });
window.__stos = () => ({ p, pTarget, intro, W, H });
const loaded = Promise.all([castle, person]);
loaded.then(() => { if (intro >= 1) wake(); });
await Promise.race([loaded, new Promise(r => setTimeout(r, 6000))]); // rzeczy lądują na tacy dopiero, gdy jest kto ją trzymać
ready = true;
measure();
