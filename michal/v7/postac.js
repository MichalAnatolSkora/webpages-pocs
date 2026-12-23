import * as THREE from 'three';

/* Postać: głowa i ciało z plików GLB (rzeźbione), reszta składana tutaj: oczy, okulary, włoski brody, boków i brwi.
   Maski z rzeźby siedzą w UV: głowa m0 = (broda, włosy), m1 = (usta, cień w zagłębieniach); sweter m0 = (ściągacz, kąt), m1 = (mankiet, cień). */
const mat = (color, roughness = .5, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...extra });
const glc = hex => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function patch(m, { pars = '', color = '', normal = '' }) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 m0; attribute vec2 m1; varying vec4 vM; varying vec3 vP; varying vec3 vO;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = vec4(m0, m1); vP = position; vO = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vM; varying vec3 vP; varying vec3 vO;\n' + pars)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + color)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normal);
  };
  m.customProgramCacheKey = () => pars + color + normal;
  return m;
}
function masks(o, m) {
  const g = o.geometry;
  g.setAttribute('m0', g.attributes.uv); g.setAttribute('m1', g.attributes.uv1 ?? g.attributes.uv);
  o.material = m; o.castShadow = o.receiveShadow = true;
  return o;
}
function add(parent, geo, m, shadow = true) {
  const o = new THREE.Mesh(geo, m);
  o.castShadow = shadow; o.receiveShadow = true; parent.add(o);
  return o;
}

const SKIN = 0xdd9a74, DEEP = `mix(${glc(0xa8431f)}, vec3(1.), clamp(ao, 0., 1.))`; // w zagłębieniach skóra robi się cieplejsza
const skinColor = extra => `
  float ao = vM.w; vec3 col = ${glc(SKIN)};
  ${extra}
  diffuseColor.rgb = col * mix(${DEEP}, vec3(1.), .25);`;

function strap(pts, h, t) { // zausznik: płaska listwa stojąca pionowo
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), N = 28, pos = [], idx = [], up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = c.getPoint(u), tg = c.getTangent(u), side = new THREE.Vector3().crossVectors(tg, up).normalize(), v = new THREE.Vector3().crossVectors(side, tg).normalize();
    const hh = h(u) / 2, tt = t / 2;
    for (const [a, b] of [[1, .6], [.6, 1], [-.6, 1], [-1, .6], [-1, -.6], [-.6, -1], [.6, -1], [1, -.6]]) pos.push(p.x + side.x * a * tt + v.x * b * hh, p.y + side.y * a * tt + v.y * b * hh, p.z + side.z * a * tt + v.z * b * hh);
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < 8; k++) { const a = i * 8 + k, b = i * 8 + (k + 1) % 8; idx.push(a, b, b + 8, a, b + 8, a + 8); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function glasses(parent) {
  const f = new THREE.Group(); parent.add(f);
  const black = mat(0x121110, .38, { side: THREE.DoubleSide, clearcoat: .25, clearcoatRoughness: .4 });
  const rim = (S, w, h, dy, n = 3.7) => { // zaokrąglony prostokąt, na dole trochę węższy
    const pts = [];
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), y = Math.sign(d) * Math.abs(d) ** (2 / n);
      pts.push(new THREE.Vector2(Math.sign(c) * Math.abs(c) ** (2 / n) * w * (.955 + .045 * y), y * h + dy));
    }
    return S.setFromPoints(pts);
  };
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * .312, .005, .865); g.rotation.set(-.05, s * .17, 0); f.add(g);
    const S = rim(new THREE.Shape(), .256, .186, .004);
    S.holes.push(rim(new THREE.Path(), .227, .155, -.004));
    add(g, new THREE.ExtrudeGeometry(S, { depth: .03, bevelEnabled: true, bevelSize: .009, bevelThickness: .009, bevelOffset: -.009, bevelSegments: 3, curveSegments: 14 }), black);
    const lens = add(g, new THREE.ShapeGeometry(rim(new THREE.Shape(), .23, .158, -.004)), mat(0xffffff, .02, { transparent: true, opacity: .07, clearcoat: 1, specularIntensity: 1 }), false); lens.position.z = .015;
    add(f, strap([[s * .555, .125, .815], [s * .625, .125, .77], [s * .69, .115, .56], [s * .755, .095, .25], [s * .795, .085, -.06], [s * .80, .02, -.2]], u => .078 - .036 * u, .034), black);
  }
  add(f, strap([[-.075, .075, .885], [-.035, .105, .905], [0, .112, .91], [.035, .105, .905], [.075, .075, .885]], () => .05, .036), black);
}

function eyes(parent) {
  const m = patch(mat(0xffffff, .22, { clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .8 }), { color: `
    float r = length(vP.xy) / .2, a = atan(vP.y, vP.x);
    vec3 white = mix(${glc(0xe9e1da)}, ${glc(0xd9a08c)}, smoothstep(.62, .98, r) * .55);
    float ray = .5 + .5 * sin(a * 23. + sin(a * 7.) * 2.);
    vec3 iris = mix(${glc(0x43535c)}, ${glc(0x8496a0)}, smoothstep(.42, .20, r) * .55 + ray * .18);
    iris = mix(iris, ${glc(0x1b252c)}, smoothstep(.34, .43, r));
    vec3 c = mix(iris, white, smoothstep(.43, .46, r));
    c = mix(${glc(0x060607)}, c, smoothstep(.16, .18, r));
    diffuseColor.rgb = vP.z > 0. ? c : white;` });
  const spark = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), list = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * .3, .03, .485); parent.add(e);
    const g = new THREE.SphereGeometry(.2, 40, 30), z = new Float32Array(g.attributes.position.count * 2);
    g.setAttribute('m0', new THREE.BufferAttribute(z, 2)); g.setAttribute('m1', new THREE.BufferAttribute(z, 2));
    const ball = add(e, g, m, false); list.push(ball);
    const k = add(e, new THREE.SphereGeometry(.0135, 10, 8), spark, false); k.position.set(-.030, .036, .199); k.receiveShadow = false;
  }
  return list;
}

/* krótkie włoski: jedna geometria, tysiące kopii, gęstość z maski */
function strands(head, parent, few) {
  const g = head.geometry, P = g.attributes.position, Nn = g.attributes.normal, M = g.attributes.m0, I = g.index;
  const hair = new THREE.ConeGeometry(1, 1, 3, 3, true).translate(0, .5, 0), hp = hair.attributes.position;
  for (let i = 0; i < hp.count; i++) hp.setZ(i, hp.getZ(i) * .6);
  const hn = hair.attributes.normal; for (let i = 0; i < hn.count; i++) hn.setXYZ(i, 0, 0, 1); // włoski łapią światło jak skóra pod nimi, więc z daleka nie migoczą
  const A = new THREE.Vector3(), B = A.clone(), C = A.clone(), n = A.clone(), d = A.clone(), x = A.clone(), y = A.clone(), z = A.clone(), q = A.clone(), mm = new THREE.Matrix4(), c = new THREE.Color(), c2 = new THREE.Color();
  const tri = I.count / 3, cum = [new Float32Array(tri), new Float32Array(tri)], sum = [0, 0];
  for (let t = 0; t < tri; t++) {
    const [i, j, k] = [I.getX(t * 3), I.getX(t * 3 + 1), I.getX(t * 3 + 2)];
    A.fromBufferAttribute(P, i); B.fromBufferAttribute(P, j).sub(A); C.fromBufferAttribute(P, k).sub(A);
    const ar = B.cross(C).length();
    for (const ch of [0, 1]) { const v = ch ? M.getY(i) + M.getY(j) + M.getY(k) : M.getX(i) + M.getX(j) + M.getX(k), brow = ch && A.z > .35 && A.y < .42; cum[ch][t] = sum[ch] += ar * v * v * (brow ? 2.2 : !ch && A.z > .6 && A.y > -.56 ? 1.9 : 1); }
  }
  const count = few ? [8000, 6500] : [14000, 10000], out = new THREE.InstancedMesh(hair, mat(0xffffff, .85, { specularIntensity: .4 }), count[0] + count[1]);
  let id = 0;
  for (const ch of [0, 1]) for (let s = 0; s < count[ch]; s++) {
    const r = rnd() * sum[ch]; let lo = 0, hi = tri - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; cum[ch][m] < r ? lo = m + 1 : hi = m; }
    let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const ix = [0, 1, 2].map(k => I.getX(lo * 3 + k)), w = [1 - u - v, u, v];
    q.set(0, 0, 0); n.set(0, 0, 0); ix.forEach((k, i) => { q.addScaledVector(A.fromBufferAttribute(P, k), w[i]); n.addScaledVector(A.fromBufferAttribute(Nn, k), w[i]); }); n.normalize();
    const sx = Math.sign(q.x) || 1, ax = Math.abs(q.x); let len, wid, lift;
    if (!ch) {
      const mo = q.y > -.5 && ax < .33 && q.z > .5;
      mo ? d.set(sx * 1.1, -.75, 0) : d.set(q.x * .5, -1, .25 * (q.y < -.75 ? 1 : 0));
      len = (mo ? .055 : .036 + .045 * THREE.MathUtils.smoothstep(-q.y, .55, .95)) * (.7 + rnd() * .6); wid = .0062; lift = .42;
      c.set(0x5f3f2a).lerp(c2.set(0x8d6345), rnd());
    } else if (q.z > .35 && q.y < .42) { // brwi
      d.set(sx, .34 - (ax - .1) * 1.9, 0); len = .075 * (.7 + rnd() * .5); wid = .0068; lift = .3;
      c.set(0x2a1c15).lerp(c2.set(0x4c3527), rnd());
    } else {
      const up = THREE.MathUtils.smoothstep(q.y, .25, .85);
      d.set(sx * .1, -.6 + 1.5 * up, -.75 + .5 * up); len = (.045 + .13 * up) * (.7 + rnd() * .6); wid = .0068; lift = .38 + .5 * up;
      c.set(0x1e1512).lerp(c2.set(0x46322a), rnd() * .8);
    }
    d.x += (rnd() - .5) * .5; d.y += (rnd() - .5) * .4; d.z += (rnd() - .5) * .4;
    d.addScaledVector(n, -d.dot(n)).normalize().addScaledVector(n, lift).normalize();
    y.copy(d); x.crossVectors(y, n).normalize(); z.crossVectors(x, y);
    mm.makeBasis(x.multiplyScalar(wid), y.multiplyScalar(len), z.multiplyScalar(wid)).setPosition(q.addScaledVector(n, -.006));
    out.setMatrixAt(id, mm); out.setColorAt(id++, c);
  }
  out.receiveShadow = true; out.frustumCulled = false; parent.add(out);
}

const KNIT = `
  float cell(vec2 u) { u *= vec2(22., 30.); u.x += .5 * mod(floor(u.y), 2.); vec2 f = fract(u); f = f * 2. - 1.; return sqrt(max(0., 1. - .92 * dot(f, f))); }
  float knit(vec3 p, vec3 n, vec4 m) {
    vec3 w = pow(abs(n), vec3(5.)); w /= w.x + w.y + w.z;
    float k = cell(p.zy) * w.x + cell(p.xz) * w.y + cell(p.xy) * w.z;
    float N = m.z > .5 ? 34. : p.y > 1. ? 78. : 104.;
    return mix(k, .5 + .5 * sin(m.y * 6.28318 * N), smoothstep(.4, .6, m.x));
  }`;

export async function loadPerson(loadGlb, few = false) {
  const [a, h, b] = (await Promise.all(['glowa.glb', 'wlosy.glb', 'cialo.glb'].map(loadGlb))).map(g => g.scene);
  const man = new THREE.Group(), head = new THREE.Group(), inner = new THREE.Group();
  // głowa: obrót wokół karku
  const S = 1.2, NECK = new THREE.Vector3(0, -.95, -.2);
  head.scale.setScalar(S); head.position.set(0, 3.13, -1.56).addScaledVector(NECK, S); inner.position.copy(NECK).negate();
  man.add(head); head.add(inner);
  const skin = patch(mat(SKIN, .56, { sheen: .35, sheenRoughness: .5, sheenColor: 0xff9a70 }), { color: skinColor(`
    vec3 q = vec3(abs(vP.x), vP.yz);
    float red = .55 * (1. - smoothstep(.2, 1., length((q - vec3(.40, -.20, .62)) / vec3(.24, .19, .3))))
      + .45 * (1. - smoothstep(.3, 1., length((q - vec3(0., -.24, .92)) / vec3(.17, .15, .2)))) + .5 * smoothstep(.77, .84, q.x) * step(q.y, .3);
    col = mix(col, ${glc(0xcf6243)}, red * .55);
    col = mix(col, ${glc(0x7a4c33)}, vM.x * (vP.y > -.56 && vP.z > .6 ? .88 : .76));
    col = mix(col, ${glc(0x35241d)}, smoothstep(.0, 1., vM.y) * .82);
    col = mix(col, ${glc(0xb9685a)}, vM.z * .7);
    float ex = q.x - .3, ey = q.y - .03 - .05 * ex, al = max(length(vec2(ex, ey + .1885)) - .2505, length(vec2(ex, ey - .303)) - .345);
    col = mix(col, ${glc(0x2a1712)}, smoothstep(.016, .004, al) * step(.4, q.z) * smoothstep(-.03, .02, ey) * .85);
    col = mix(col, ${glc(0x9c5638)}, (1. - smoothstep(.004, .014, abs(al - .046 + .1 * abs(ex)))) * step(.4, q.z) * smoothstep(.02, .05, ey) * .45);`) });
  const skull = masks(a.getObjectByName('glowa'), skin), locks = h.getObjectByName('wlosy');
  masks(locks, patch(mat(0xffffff, .5, { side: THREE.DoubleSide, sheen: .5, sheenRoughness: .35, sheenColor: 0x8a6a55 }), { color: `
    float st = .5 + .5 * sin(vM.z * 6.28318 * 4. + vM.y * 40.);
    vec3 c = mix(${glc(0x1c1310)}, ${glc(0x4b3529)}, vM.x * .75 + .25 * vM.y);
    diffuseColor.rgb = mix(c, ${glc(0x6e5140)}, st * .22 * vM.x) * (.55 + .45 * vM.w);` }));
  locks.castShadow = false; // cienie pojedynczych kosmyków wyglądały na czole jak rysy
  inner.add(skull, locks);
  const balls = eyes(inner); glasses(inner); strands(skull, inner, few);

  const wool = patch(mat(0xe8c99b, .95, { sheen: .6, sheenRoughness: .7, sheenColor: 0xfff0d6 }), { pars: KNIT,
    color: `vec3 kn = normalize(vO); float kf = 1. - smoothstep(.25, .7, length(fwidth(vP)) * 27.), kh = mix(.62, knit(vP, kn, vM), kf);
      diffuseColor.rgb *= mix(.76, 1.05, kh) * mix(${glc(0x9c6f48)}, vec3(1.), clamp(vM.w, 0., 1.));`,
    normal: `{ vec3 sx = dFdx(vP), sy = dFdy(vP); float h0 = knit(vP, kn, vM);
      vec4 mx = vM + dFdx(vM), my = vM + dFdy(vM);
      vec2 dH = vec2(knit(vP + sx, kn, mx) - h0, knit(vP + sy, kn, my) - h0) * .011 * kf;
      vec3 vx = dFdx(-vViewPosition), vy = dFdy(-vViewPosition), R1 = cross(vy, normal), R2 = cross(normal, vx); float det = dot(vx, R1) * faceDirection;
      normal = normalize(abs(det) * normal - sign(det) * (dH.x * R1 + dH.y * R2)); }` });
  const hand = patch(mat(SKIN, .56, { sheen: .35, sheenRoughness: .5, sheenColor: 0xff9a70 }), { color: skinColor(`col = mix(col, ${glc(0xf0bca4)}, vM.x * .8);`) });
  const cloth = hex => patch(mat(hex, .9, { sheen: .3 }), { color: 'diffuseColor.rgb *= mix(.45, 1., vM.w);' });
  masks(b.getObjectByName('sweter'), wool); masks(b.getObjectByName('dlonie'), hand);
  masks(b.getObjectByName('spodnie'), cloth(0x2b3345)); masks(b.getObjectByName('buty'), cloth(0xf1ede6));
  man.add(...['sweter', 'dlonie', 'spodnie', 'buty'].map(n => b.getObjectByName(n)));

  const watch = new THREE.Group(); watch.position.set(2.032, -.133, -.71); watch.rotation.y = .46; man.add(watch);
  const band = mat(0x141312, .7);
  const loop = add(watch, new THREE.CylinderGeometry(.150, .150, .08, 40, 1, true), Object.assign(band.clone(), { side: THREE.DoubleSide })); loop.rotation.x = Math.PI / 2;
  const dial = add(watch, new THREE.CylinderGeometry(.092, .1, .05, 36), band); dial.position.y = .158;
  const glass = add(watch, new THREE.CylinderGeometry(.078, .078, .01, 36), mat(0x0a0d14, .05, { clearcoat: 1 }), false); glass.position.y = .185;

  return { man, look(x, y) { head.rotation.set(y, x, -.055 - x * .1); balls.forEach(e => e.rotation.set(y * .9, x * .55, 0)); } };
}
