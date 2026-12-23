import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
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

/* wspólna konstrukcja: trzy jednakowe półki i cztery słupki w tych samych narożnikach.
   Początek każdej części (y = 0) to wierzch jej półki. */
const SIDE = 3.6, THICK = .1, POST = 1.58;
const shelfGeo = (() => {
  const a = SIDE / 2, q = .26, b = .018, sh = new THREE.Shape();
  sh.moveTo(-a + q, -a); sh.lineTo(a - q, -a); sh.absarc(a - q, -a + q, q, -Math.PI / 2, 0); sh.lineTo(a, a - q); sh.absarc(a - q, a - q, q, 0, Math.PI / 2);
  sh.lineTo(-a + q, a); sh.absarc(-a + q, a - q, q, Math.PI / 2, Math.PI); sh.lineTo(-a, -a + q); sh.absarc(-a + q, -a + q, q, Math.PI, Math.PI * 1.5);
  return new THREE.ExtrudeGeometry(sh, { depth: THICK - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 14 }).rotateX(-Math.PI / 2).translate(0, -THICK + b, 0);
})();
function shelf(parent) {
  mesh(shelfGeo, M.white, 0, 0, 0, parent);
}
function posts(parent, h) {
  const g = new THREE.Group();
  for (const x of [-POST, POST]) for (const z of [-POST, POST]) mesh(cyl(.05, h, 24), M.black, x, h / 2, z, g);
  parent.add(g);
  return g;
}

/* 1. zamek w Ratnie Dolnym: wycinek modelu z drona (WebODM), odchudzony w Blenderze */
const terrain = new THREE.Group();
async function loadCastle() {
  const draco = new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/');
  const [gltf, map] = await Promise.all([
    new GLTFLoader().setDRACOLoader(draco).loadAsync('zamek.glb'),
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
  gltf.scene.position.z = -.3;
  terrain.add(gltf.scene);
  draco.dispose();
}
const castle = loadCastle().catch(e => { // bez pliku zostaje sam cokół
  console.warn('Nie wczytano modelu zamku', e);
  mesh(new THREE.BoxGeometry(2.84, .4, 2.84), M.plaster, 0, .2, -.3, terrain);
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
  const card = mesh(rbox(.86, .02, .56, .008), M.black, 1.02, .012, .85, term);
  card.rotation.y = .32;
  mesh(rbox(.15, .008, .12, .003), M.brass, -.24, .012, -.02, card);
}

/* 4. poziomnica */
const level = new THREE.Group();
let bubble;
{
  mesh(rbox(2.5, .32, .34, .03), M.white, 0, .16, 0, level);
  [-1.24, 1.24].forEach(x => mesh(rbox(.1, .35, .37, .03), M.rubber, x, .16, 0, level));
  mesh(rbox(.92, .02, .25, .008), M.rubber, 0, .318, 0, level);
  const vial = mesh(new THREE.CapsuleGeometry(.095, .62, 12, 32), mat(0xc6ea2c, .08, 0, { transparent: true, opacity: .82, clearcoat: 1, emissive: 0x9fc214, emissiveIntensity: .35 }), 0, .345, 0, level);
  vial.rotation.z = Math.PI / 2;
  bubble = mesh(new THREE.CapsuleGeometry(.055, .12, 10, 24), mat(0xffffff, .1, 0, { emissive: 0xffffff, emissiveIntensity: .35 }), 0, .4, 0, level);
  bubble.rotation.z = Math.PI / 2; bubble.castShadow = false;
  [-.15, .15].forEach(x => { const r = mesh(new THREE.TorusGeometry(.098, .008, 8, 40), M.rubber, x, .345, 0, level); r.rotation.y = Math.PI / 2; });
}

const FLOOR = [1.36, .84]; // wysokość w świetle: piętro z terminalem, piętro z kamerą
[term, board, terrain].forEach(shelf);
const postsT = posts(term, FLOOR[0]);
const postsB = posts(board, FLOOR[1]);

const root = new THREE.Group();
const P = { term, board, terrain, level };
level.position.z = 1.42;
root.add(terrain, board, term, level);
scene.add(root);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: 0x000000, opacity: .3 }));
ground.receiveShadow = true;
scene.add(ground);

/* ujęcia, po jednym na panel. y: wysokości części, at: na co patrzy kamera,
   w/h: ile świata musi się zmieścić, sx/sy: przesunięcie na szerokim ekranie, my: na telefonie (ułamek ekranu) */
const REST = { term: 0, board: FLOOR[0] + THICK, terrain: FLOOR[0] + FLOOR[1] + 2 * THICK, level: FLOOR[0] + FLOOR[1] + 2 * THICK };
const SHOTS = [
  { y: REST, at: 1.95, w: 5.3, h: 8, yaw: -.5, el: .3, sx: -.07, sy: .004, my: -.078, sh: .8 },
  { y: { term: -2.1, board: .15, terrain: 1.8, level: 4.45 }, at: 1.35, w: 5.7, h: 9.4, yaw: -.6, el: .34, sx: .1, my: -.165, sh: .45 },
  { y: { term: 0, board: 7, terrain: 10, level: 13 }, at: .4, w: 4.9, h: 4.3, yaw: -.5, el: .5, sx: .225, my: -.2, sh: .8 },
  { y: { term: -8, board: 0, terrain: 7, level: 10 }, at: .15, w: 5, h: 4.3, yaw: -.42, el: .55, sx: .225, my: -.2, sh: 0 },
  { y: { term: -10, board: -7, terrain: 0, level: 8 }, at: .55, w: 5.3, h: 4.9, yaw: -.75, el: .48, sx: .22, my: -.2, sh: .8 },
  { y: REST, at: 1.95, w: 6.4, h: 11.8, yaw: -.5, el: .3, sx: .26, sy: -.2, my: -.23, sh: .8 }, // kontakt
];
const panels = [...document.querySelectorAll('.panel')];
const stage = canvas.parentElement, kontakt = document.querySelector('.kontakt'), stageK = document.querySelector('.stage-k');
let ready = false, inK = false, drop = 0, orbit = 0;
const tags = [...document.querySelectorAll('.tag')].map(el => ({ el, g: P[el.dataset.k], a: { level: [1.3, .2, 0], term: [1.82, 0, -1.7], board: [1.82, 0, -1.7], terrain: [1.82, .1, -1.7] }[el.dataset.k] }));

let W = 0, H = 0, tops = [], pTarget = 0, p = 0, tilt = { x: 0, z: 0 }, want = { x: 0, z: 0 }, bub = 0;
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
    p = k ? 5 : 4;
  }
  visible = k || s < tops[tops.length - 1] + H * 1.6;
  drop = k ? 1 - THREE.MathUtils.smoothstep(1 - kTop / H, .25, .9) : 0;
  orbit = k ? 0 : Math.max(-.3, (s - tops[tops.length - 1]) / H) * 1.1;
  if (k) { pTarget = 5; wake(); return; }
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
  root.rotation.y = m('yaw') + (1 - e) * .5 + orbit * THREE.MathUtils.clamp(p - 3, 0, 1);
  ground.material.opacity = .3 * m('sh');
  bubble.position.x = bub;

  const k = 2 * Math.tan(THREE.MathUtils.degToRad(13)), room = wide ? 1 : .62;
  const dist = Math.max(m('h') / k / room, m('w') / (k * camera.aspect * (wide ? .56 : .94)));
  const el = m('el'), at = m('at'), view = k * dist;
  // odsunięte części muszą wyjść poza kadr także na wysokim ekranie telefonu
  const far = (s, n) => n < 2 || n > 4 ? s : { ...s, y: Object.fromEntries(Object.entries(s.y).map(([q, y]) => [q, s.at + (y - s.at) * (Math.abs(y - s.at) < 1 ? 1 : Math.max(1, view / 5))])) };
  const a = far(A, i).y, b = far(B, i + 1).y;
  Object.entries(P).forEach(([q, g], n) => {
    g.position.y = lerp(a[q], b[q], t) + (1 - e + drop) * n * 1.5;
    g.visible = intro < 1 || inK || Math.abs(g.position.y - at) < view * .75 + 2;
  });
  postsT.scale.y = Math.max(.001, inK ? 1 : THREE.MathUtils.clamp(2 - p, 0, 1));
  postsB.scale.y = Math.max(.001, inK ? 1 : THREE.MathUtils.clamp(3 - p, 0, 1));
  postsT.visible = inK || p < 1.98; postsB.visible = inK || p < 2.98;
  ground.position.y = (inK || p < 3 ? term : terrain).position.y - THICK - .002; // cień pod tym, co stoi najniżej w kadrze
  camera.position.set(0, at + Math.sin(el) * dist, Math.cos(el) * dist);
  camera.lookAt(0, at, 0);
  camera.setViewOffset(W, H, wide ? -m('sx') * W : 0, wide ? -lerp(A.sy || 0, B.sy || 0, t) * H : -m('my') * H, W, H);
  sun.target.position.y = at; sun.position.y = at + 9;

  const show = THREE.MathUtils.clamp(1 - Math.abs(p - 1) * 3.2, 0, 1);
  root.updateMatrixWorld(); camera.updateMatrixWorld();
  tags.forEach(({ el, g, a }) => {
    el.style.opacity = show; el.style.visibility = show ? 'visible' : 'hidden';
    if (!show) return;
    g.localToWorld(v.set(...a)).project(camera);
    el.style.transform = `translate(${((v.x + 1) / 2 * W + 10).toFixed(1)}px, ${((1 - v.y) / 2 * H - 22).toFixed(1)}px)`;
  });
}
function frame(now) {
  raf = 0;
  const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60;
  last = now;
  if (intro < 1) intro = Math.min(1, intro + dt / 1.5);
  const q = calm ? 1 : 1 - Math.exp(-dt * 9), s = calm ? 1 : 1 - Math.exp(-dt * 4);
  p += (pTarget - p) * q;
  tilt.x += (want.x - tilt.x) * s; tilt.z += (want.z - tilt.z) * s;
  bub += (tilt.z * -2.6 - bub) * s; // pęcherzyk ucieka w stronę wyższego końca
  pose();
  renderer.render(scene, camera);
  const busy = intro < 1 || Math.abs(pTarget - p) > .0005 || Math.abs(want.x - tilt.x) + Math.abs(want.z - tilt.z) > .0004 || Math.abs(tilt.z * -2.6 - bub) > .0008;
  if (busy && visible) raf = requestAnimationFrame(frame);
}

if (!calm && matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', e => { want.z = -(e.clientX / innerWidth - .5) * .11; want.x = (e.clientY / innerHeight - .5) * .07; wake(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { want.x = want.z = 0; wake(); });
}
addEventListener('scroll', onScroll, { passive: true });
new ResizeObserver(measure).observe(stage);
addEventListener('load', measure);
addEventListener('langchange3d', () => { drawScreen(); measure(); wake(); });
document.fonts.ready.then(() => { drawScreen(); measure(); });
window.__stos = () => ({ p, pTarget, intro, W, H });
castle.then(() => { if (intro >= 1) wake(); });
await Promise.race([castle, new Promise(r => setTimeout(r, 5000))]); // stos składa się dopiero z zamkiem
ready = true;
measure();
