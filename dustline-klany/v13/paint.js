'use strict';
// Malarz podziemnych krain: relief z szumu, warstwy skał, chodniki z lampami, woda, kryształy, magma, las, beton.
// Wszystko liczone na canvasie, bez cudzych grafik. biome(spec, W, H, k) zwraca canvas W*k × H*k.
window.Paint = (() => {
  const rgb = s => { const n = parseInt(s.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const css = (c, al = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${al})`;
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function noise(seed) {
    let a = (seed * 2654435761) >>> 0 || 1;
    const rnd = () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; };
    const P = new Uint16Array(512), V = new Float32Array(256);
    for (let i = 0; i < 256; i++) { V[i] = rnd(); P[i] = i; }
    for (let i = 255; i > 0; i--) { const j = rnd() * (i + 1) | 0, t = P[i]; P[i] = P[j]; P[j] = t; }
    for (let i = 0; i < 256; i++) P[i + 256] = P[i];
    const n2 = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const p = V[P[P[X] + Y]], q = V[P[P[X + 1] + Y]], r = V[P[P[X] + Y + 1]], s = V[P[P[X + 1] + Y + 1]];
      return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
    };
    const fbm = (x, y, o = 5) => { let s = 0, amp = .5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += amp * n2(x * f + i * 17.3, y * f - i * 9.1); n += amp; amp *= .5; f *= 2.03; } return s / n; };
    return { n2, fbm, rnd };
  }

  // spec: { seed, base:'#hex', kinds:[...], glow, hot, crys:[light, dark, glows], tint, under, lamps, tunnels }
  function biome(spec, W, H, k = 2) {
    const w = Math.max(2, Math.round(W * k)), h = Math.max(2, Math.round(H * k));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    const N = noise(spec.seed), has = x => spec.kinds.includes(x);
    const U = 1 / (52 * k); // wielkość brył ~52 jednostek
    const fl = spec.kinds.includes('concrete') ? .78 : 1, E = rgb(spec.base), dark = mul(E, .6 * fl), midc = mul(E, 1.1 * fl), light = mul(E, 1.55 * fl);
    const tint = spec.tint ? rgb(spec.tint) : null;
    const hm = new Float32Array(w * h), wm = has('water') ? new Float32Array(w * h) : null;
    const flat = has('concrete') ? .35 : 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x * U, Y = y * U * (spec.under ? 1.5 : 1); // pod ziemią bryły rozciągnięte w poziomie jak pokłady
      const wx = N.fbm(X * .7 + 3, Y * .7, 2) - .5, wy = N.fbm(X * .7, Y * .7 + 8, 2) - .5;
      hm[y * w + x] = N.fbm(X + wx * 1.6, Y + wy * 1.6, 5) * .93 + N.n2(X * 6, Y * 6) * .07;
      if (wm) wm[y * w + x] = N.fbm(X * .45 + 40, Y * .45 + 11, 3);
    }
    const img = ctx.createImageData(w, h), D = img.data, LIGHT = 11 * k * flat;
    const WT = .56, wcol1 = rgb(spec.water1 || '#2f7480'), wcol2 = rgb(spec.water2 || '#0c262c');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, v = hm[i];
      const dx = hm[y * w + Math.min(w - 1, x + 1)] - hm[y * w + Math.max(0, x - 1)];
      const dy = hm[Math.min(h - 1, y + 1) * w + x] - hm[Math.max(0, y - 1) * w + x];
      const sh = Math.max(.3, Math.min(1.7, 1 - (dx * .8 + dy * .9) * LIGHT));
      const t = sstep(.25, .75, v);
      let c = t < .5 ? mix(dark, midc, t * 2) : mix(midc, light, (t - .5) * 2);
      if (tint) c = mix(c, tint, .22 + (1 - t) * .12);
      c = mul(c, sh * (.72 + .5 * v));
      if (spec.under) { // cienkie warstwy skał, wygięte przez relief
        const s = Math.abs(Math.sin((y / k + v * 70 + x / k * .06) * .32));
        c = mul(c, 1 - .2 * sstep(.93, 1, s));
      }
      if (wm) { // woda: spokojna tafla w zagłębieniach
        const m = wm[i];
        if (m > WT) {
          const d = sstep(WT, WT + .1, m);
          c = mix(wcol1, wcol2, d);
          c = mul(c, 1 + (N.n2(x * U * 3, y * U * 5) - .5) * .12);
          const gl = N.n2(x * U * 1.5 + 5, y * U * 4);
          if (gl > .72) c = mix(c, [190, 230, 235], (gl - .72) * .9);
        } else if (m > WT - .025) c = mul(c, .55 + 8 * (WT - m)); // mokry brzeg
      }
      D[i * 4] = c[0]; D[i * 4 + 1] = c[1]; D[i * 4 + 2] = c[2]; D[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    ctx.save(); ctx.scale(k, k);
    const R = N.rnd, area = W * H;

    // beton: płyty, zacieki, rysy
    if (has('concrete')) {
      ctx.strokeStyle = 'rgba(0,0,0,.32)'; ctx.lineWidth = 1.1;
      for (let x = (R() * 40) % 40; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = (R() * 34) % 34; y < H; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      for (let i = 0; i < area / 2500; i++) { const x = R() * W, y = R() * H, g = ctx.createRadialGradient(x, y, 0, x, y, 8 + R() * 18); g.addColorStop(0, 'rgba(30,26,20,.35)'); g.addColorStop(1, 'rgba(30,26,20,0)'); ctx.fillStyle = g; ctx.fillRect(x - 30, y - 30, 60, 60); }
    }
    // chodniki: wygryzione korytarze z obudową i lampami
    const lampsAt = [];
    if (spec.tunnels) {
      const n = W > 520 ? 2 : 1;
      for (let j = 0; j < n; j++) {
        const y0 = H * (.3 + .45 * R()), amp = H * .18, ph = R() * 6, pts = [];
        for (let x = -10; x <= W + 10; x += 6) pts.push([x, y0 + Math.sin(x / W * 4 + ph) * amp * .5 + (N.n2(x * .02, j * 7) - .5) * amp * .6]);
        const line = () => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); };
        ctx.lineCap = ctx.lineJoin = 'round';
        line(); ctx.strokeStyle = 'rgba(6,4,2,.75)'; ctx.lineWidth = 13; ctx.stroke();
        line(); ctx.strokeStyle = css(mul(E, .55), 1); ctx.lineWidth = 8; ctx.stroke();
        line(); ctx.strokeStyle = css(mul(E, 1.25), .55); ctx.lineWidth = 3; ctx.stroke();
        // obudowa: belki w poprzek co kilkanaście jednostek
        ctx.strokeStyle = 'rgba(70,45,22,.95)'; ctx.lineWidth = 1.6;
        for (let i = 2; i < pts.length - 2; i += 3) {
          const [x, y] = pts[i], [x2, y2] = pts[i + 1], a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2;
          ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 7, y - Math.sin(a) * 7); ctx.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); ctx.stroke();
          if (i % 12 === 5) lampsAt.push([x, y]);
        }
      }
    }
    // gruz i kamienie
    if (has('rubble') || has('pit')) {
      for (let i = 0; i < area / (has('rubble') ? 260 : 900); i++) {
        const x = R() * W, y = R() * H, z = 1.2 + R() * R() * 5.5;
        ctx.beginPath();
        for (let q = 0; q < 6; q++) { const a = q / 6 * Math.PI * 2 + R() * .5, m = z * (.65 + R() * .5); q ? ctx.lineTo(x + Math.cos(a) * m, y + Math.sin(a) * m * .8) : ctx.moveTo(x + Math.cos(a) * m, y + Math.sin(a) * m * .8); }
        ctx.closePath();
        ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.save(); ctx.translate(1, 1.2); ctx.fill(); ctx.restore();
        const g = ctx.createLinearGradient(x - z, y - z, x + z, y + z); g.addColorStop(0, css(mul(E, 2.2 + R() * .5))); g.addColorStop(1, css(mul(E, .8)));
        ctx.fillStyle = g; ctx.fill();
      }
    }
    // zapadlisko: czarna jama z gruzem na brzegu
    if (has('pit')) {
      const x = W * (.35 + R() * .3), y = H * (.4 + R() * .25), r = Math.min(W, H) * .22;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(4,3,2,.95)'); g.addColorStop(1, 'rgba(10,8,6,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r, 0, 0, Math.PI * 2); ctx.fill();
    }
    // las: korony z cieniem
    if (has('forest')) {
      const cols = [[38, 64, 30], [52, 84, 38], [30, 52, 26], [66, 96, 44]];
      for (let i = 0; i < area / 95; i++) {
        const x = R() * W, y = R() * H;
        if (N.fbm(x / 90 + 7, y / 90, 3) < .44) continue;
        const z = 3.5 + R() * 5, c = cols[i % 4];
        ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.arc(x + 2, y + 2.5, z, 0, 7); ctx.fill();
        const g = ctx.createRadialGradient(x - z * .4, y - z * .4, 0, x, y, z); g.addColorStop(0, css(mul(c, 1.9))); g.addColorStop(.6, css(c)); g.addColorStop(1, css(mul(c, .55)));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, z, 0, 7); ctx.fill();
      }
    }
    // pole minowe: rozrzucone talerze
    if (has('mines')) for (let i = 0; i < area / 3000; i++) {
      const x = R() * W, y = R() * H; ctx.fillStyle = '#26251f'; ctx.strokeStyle = 'rgba(200,195,170,.6)'; ctx.lineWidth = .8;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill(); ctx.stroke();
    }
    // świecące pęknięcia: magma, reaktor
    if (has('glow')) {
      const cr = document.createElement('canvas'); cr.width = w; cr.height = h;
      const cx = cr.getContext('2d'), id = cx.createImageData(w, h), cd = id.data, G = rgb(spec.glow || '#ff5a1f'), Ht = rgb(spec.hot || '#ffd98a');
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const n = N.fbm(x * U * .8 + 9, y * U * .8 + 3, 4), d = Math.abs(n - .5);
        const a = sstep(.016, .004, d) * (spec.faint ? .55 : 1);
        if (a > 0) { const c = mix(G, Ht, sstep(.007, .001, d)), j = (y * w + x) * 4; cd[j] = c[0]; cd[j + 1] = c[1]; cd[j + 2] = c[2]; cd[j + 3] = a * 255; }
      }
      cx.putImageData(id, 0, 0);
      ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(150,95,80,1)'; if (!spec.faint) ctx.fillRect(0, 0, w, h); ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = `blur(${6 * k}px)`; ctx.drawImage(cr, 0, 0); ctx.filter = `blur(${2 * k}px)`; ctx.drawImage(cr, 0, 0); ctx.filter = 'none'; ctx.drawImage(cr, 0, 0); ctx.restore();
      ctx.save(); ctx.scale(k, k);
    }
    // kryształy: kępy grotów z poświatą
    if (has('crystal')) {
      const [c1, c2, glows] = spec.crys || ['#e9e3ff', '#6f5bd6', true];
      for (let i = 0; i < area / 2600; i++) {
        const bx = R() * W, by = R() * H, n = 4 + (R() * 4 | 0);
        if (glows) { const g = ctx.createRadialGradient(bx, by, 0, bx, by, 26); g.addColorStop(0, css(rgb(c2), .45)); g.addColorStop(1, css(rgb(c2), 0)); ctx.fillStyle = g; ctx.fillRect(bx - 30, by - 30, 60, 60); }
        for (let j = 0; j < n; j++) {
          const a = -Math.PI / 2 + (R() - .5) * 1.8, len = 7 + R() * 11, wd = 1.6 + R() * 1.8, ux = Math.cos(a), uy = Math.sin(a), px = -uy * wd, py = ux * wd;
          const x = bx + (R() - .5) * 8, y = by + (R() - .5) * 4;
          ctx.beginPath(); ctx.moveTo(x + px, y + py); ctx.lineTo(x + ux * len * .8 + px * .8, y + uy * len * .8 + py * .8); ctx.lineTo(x + ux * len, y + uy * len); ctx.lineTo(x + ux * len * .8 - px * .8, y + uy * len * .8 - py * .8); ctx.lineTo(x - px, y - py); ctx.closePath();
          const g = ctx.createLinearGradient(x - px, y - py, x + px, y + py); g.addColorStop(0, c1); g.addColorStop(.5, c2); g.addColorStop(1, css(mul(rgb(c2), .5)));
          ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(10,8,14,.8)'; ctx.lineWidth = .6; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ux * len, y + uy * len); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = .5; ctx.stroke();
        }
      }
    }
    // lampy: ciepłe plamy światła na skale
    if (spec.lamps) {
      const n = Math.round(W / 85);
      for (let i = 0; i < n; i++) lampsAt.push([W * (i + .3 + R() * .4) / n, H * (.2 + R() * .6)]);
      ctx.globalCompositeOperation = 'lighter';
      lampsAt.forEach(([x, y]) => {
        const r = 34 + R() * 18, g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(255,214,150,.42)'); g.addColorStop(.35, 'rgba(255,170,90,.14)'); g.addColorStop(1, 'rgba(255,150,70,0)');
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      });
      ctx.globalCompositeOperation = 'source-over';
      lampsAt.forEach(([x, y]) => { ctx.fillStyle = '#fff3d6'; ctx.fillRect(x - 1.6, y - 1.1, 3.2, 2.2); ctx.fillStyle = 'rgba(20,14,8,.9)'; ctx.fillRect(x - .4, y - 5, .8, 3.9); });
    }
    ctx.restore();
    if (spec.nv) nightVision(ctx, w, h, spec.seed);
    if (spec.cam) camGrade(ctx, w, h, spec.seed);
    return cv;
  }

  // noktowizor: jasność → zielony fosfor, ziarno; jasne miejsca (magma, lampy, kryształy) prawie białe
  const NV = (() => {
    const st = [[0, [1, 5, 2]], [.32, [7, 30, 14]], [.62, [30, 112, 56]], [.86, [110, 215, 128]], [1, [215, 255, 218]]], L = new Uint8ClampedArray(256 * 3);
    for (let i = 0; i < 256; i++) {
      const t = i / 255; let k = 1; while (k < st.length - 1 && st[k][0] < t) k++;
      const [t0, c0] = st[k - 1], [t1, c1] = st[k], f = (t - t0) / (t1 - t0);
      for (let j = 0; j < 3; j++) L[i * 3 + j] = c0[j] + (c1[j] - c0[j]) * f;
    }
    return L;
  })();
  // kamera nasobna w kolorze: przygaszone barwy, twardszy kontrast, ziarno matrycy
  function camGrade(ctx, w, h, seed) {
    const id = ctx.getImageData(0, 0, w, h), D = id.data; let a = (seed * 9301 + 49297) >>> 0;
    for (let i = 0; i < D.length; i += 4) {
      a = (a * 1664525 + 1013904223) >>> 0;
      const r = D[i], g = D[i + 1], b = D[i + 2], l = .3 * r + .59 * g + .11 * b, n = ((a >>> 24) - 128) * .12;
      for (let j = 0; j < 3; j++) { const c = l + (D[i + j] - l) * .55; D[i + j] = c * (j === 0 ? .8 : j === 1 ? .7 : .56) + 3 + n * .6; } // ciepły, przygaszony jak tło menu gry
    }
    ctx.putImageData(id, 0, 0);
  }
  function nightVision(ctx, w, h, seed) {
    const id = ctx.getImageData(0, 0, w, h), D = id.data; let a = (seed * 9301 + 49297) >>> 0;
    for (let i = 0; i < D.length; i += 4) {
      a = (a * 1664525 + 1013904223) >>> 0;
      const l = (.3 * D[i] + .59 * D[i + 1] + .11 * D[i + 2]) / 255;
      const v = Math.max(0, Math.min(255, Math.pow(l, .95) * 255 + ((a >>> 24) - 128) * .2 - 16)) | 0;
      D[i] = NV[v * 3]; D[i + 1] = NV[v * 3 + 1]; D[i + 2] = NV[v * 3 + 2];
    }
    ctx.putImageData(id, 0, 0);
  }

  return { biome };
})();
