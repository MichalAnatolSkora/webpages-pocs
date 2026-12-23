/* Światło: rysuje blat, cienie i rzeczy w WebGL. Słońce wpada przez okno (maska media/okno.webp),
   więc na jednej rzeczy może leżeć i plama światła, i cień szprosu. Długość cienia zależy od grubości rzeczy.
   Bez WebGL ta sama scena rysuje się zwykłymi obrazkami, tylko bez słońca. */
const Light = (() => {
  const VS = `#version 300 es
in vec2 q; uniform vec2 uV,uC,uS,uR,uT; out vec2 v; out vec2 p;
void main(){ vec2 l=q*uS; l=vec2(l.x*uR.x-l.y*uR.y,l.x*uR.y+l.y*uR.x); float z=1.+dot(l,uT); p=uC+l*z; v=q+.5;
 float w=1./z; gl_Position=vec4((p.x/uV.x*2.-1.)*w,(1.-p.y/uV.y*2.)*w,0.,w); }`;
  // wspólne: ile słońca dochodzi do punktu p (0 cień, 1 pełne słońce); przy zachmurzeniu wszędzie tyle samo
  const SUN = `precision highp float; precision highp int; uniform vec2 uV; uniform sampler2D uW; uniform vec4 uG,uK; uniform float uSun; uniform vec2 uD;
float sun(vec2 p){ vec2 a=(p-uV*.5)/max(uV.y,uV.x*.62); float c=cos(uG.z),s=sin(uG.z); a=vec2(a.x*c-a.y*s,a.x*s+a.y*c)*uG.w;
 float g=texture(uW,a*vec2(.667,1.)+.5+uG.xy).r; vec2 k=(p-uK.xy)/max(uK.zw,vec2(1.)); g=mix(g,.86,(1.-smoothstep(.55,1.25,length(k)))*step(2.,uK.z));
 return mix(.55,g,uSun); }`;
  const F_BASE = `#version 300 es
${SUN} in vec2 v; in vec2 p; out vec4 o;
void main(){ float s=sun(p); float a=(1.-s)*mix(.17,.235,uSun); vec3 warm=vec3(1.,.86,.56)*s*s*.075*uSun; o=vec4(vec3(.17,.19,.32)*a+warm*(1.-a),a); }`;
  // cień: ciągnie się od podstawy rzeczy w stronę przeciwną do słońca, a im dalej, tym bardziej się rozmywa
  const F_SHADOW = `#version 300 es
${SUN} in vec2 v; in vec2 p; out vec4 o; uniform sampler2D uA; uniform vec4 uCell; uniform vec2 uAt,uR,uSize; uniform float uLen,uLift,uO,uSheet,uCl;
const int N=7;
float box(vec2 l,float b){ vec2 d=abs(l)-uSize*.5; float e=length(max(d,0.))+min(max(d.x,d.y),0.); return 1.-smoothstep(-b,b,e); }
float shape(vec2 at,float b){ vec2 l=at-uAt; l=vec2(l.x*uR.x+l.y*uR.y,-l.x*uR.y+l.y*uR.x);
 if(uSheet>.5) return box(l,mix(1.5,34.,b));
 vec2 u=l/uCl+.5; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return 0.; vec3 t=texture(uA,uCell.xy+u*uCell.zw).rgb; return mix(t.g,t.b,clamp(b,0.,1.)); }
void main(){ float s=sun(p),far=uLen+uLift,m=0.;
 float soft=mix(.75,0.,uSun), j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int i=0;i<N;i++){ float t=min(1.,(float(i)+j)/(float(N)-.5)); m=max(m,shape(p-uD*(uLift+uLen*t),clamp(soft+t*uLen*.006+uLift*.02,0.,1.))*(1.-t*.22)); }
 float touch=shape(p-uD*3.-uD*uLift,min(1.,uLift*.03))*.5;
 float a=max(m*mix(.2,.5,s*uSun+.35*(1.-uSun)),touch*.55)*uO*max(.16,1.-uLift*.009);
 o=vec4(vec3(.07,.085,.2)*a,a); }`;
  // rzecz: zdjęcie × światło z okna × wypukłość; błyszczące rzeczy łapią jeszcze blik
  const F_THING = `#version 300 es
${SUN} in vec2 v; in vec2 p; out vec4 o; uniform sampler2D uX,uA; uniform vec4 uCell; uniform vec2 uR,uSize; uniform float uCl,uO,uSheet,uGloss,uH;
void main(){ vec4 c=texture(uX,v,-.45); vec2 n=vec2(0.);
 if(uSheet>.5){ vec2 l=(v-.5)*uSize,d=abs(l)-uSize*.5+3.; float e=length(max(d,0.))+min(max(d.x,d.y),0.)-3.; c*=1.-smoothstep(-.9,.1,e);
  n=vec2(smoothstep(-2.2,0.,abs(l.x)-uSize.x*.5)*sign(l.x),smoothstep(-2.2,0.,abs(l.y)-uSize.y*.5)*sign(l.y))*.5; }
 else { if(c.a<.004) discard; vec2 u=uCell.xy+((v-.5)*uSize/uCl+.5)*uCell.zw, e=uCell.zw/150.;
  n=vec2(texture(uA,u-vec2(e.x,0.)).r-texture(uA,u+vec2(e.x,0.)).r,texture(uA,u-vec2(0.,e.y)).r-texture(uA,u+vec2(0.,e.y)).r)*2.6; }
 n=vec2(n.x*uR.x-n.y*uR.y,n.x*uR.y+n.y*uR.x);
 float s=sun(p+uD*uH), k=clamp(dot(n,-uD),-1.,1.);
 vec3 lit=mix(vec3(.82,.84,.905),vec3(1.09,1.06,1.),s); lit=mix(vec3(.96,.97,1.),lit,uSun);
 vec3 r=c.rgb*lit*(1.+k*mix(.1,.34,s*uSun));
 r+=c.a*uGloss*vec3(1.,.96,.88)*smoothstep(.28,.72,k)*(.1+.5*s*uSun)*.42;
 o=vec4(min(r,vec3(c.a)),c.a)*uO; }`;

  let gl = null, cv = null, W = 1, H = 1, dpr = 1, P = {}, tex = new Map(), atlas = null, win = null, cap = 2, white = null;
  const src = new Map(); // id → obraz, żeby odtworzyć scenę po utracie kontekstu
  const env = { gx: 0, gy: 0, gr: 0, gz: 1, sun: 0, kx: 0, ky: 0, krx: 0, kry: 0, dx: .64, dy: .77 };
  let R = null; // opis atlasu wypukłości

  function prog(fs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p);
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  function upload(img, mip = true) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mip ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, mip ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  function setup() {
    P = { base: prog(F_BASE), shadow: prog(F_SHADOW), thing: prog(F_THING) };
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    tex = new Map(); atlas = win = null;
    src.forEach((img, id) => put(id, img));
  }
  function put(id, img) {
    src.set(id, img);
    if (!gl || gl.isContextLost()) return;
    if (id === '#okno') win = upload(img, false); else if (id === '#relief') atlas = upload(img, false);
    else { if (tex.has(id)) gl.deleteTexture(tex.get(id)); tex.set(id, upload(img)); }
  }
  function init(canvas, relief, again) {
    cv = canvas; R = relief;
    try { gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (gl) setup(); } catch (e) { console.warn(e); gl = null; }
    if (gl) {
      cv.addEventListener('webglcontextlost', e => e.preventDefault());
      cv.addEventListener('webglcontextrestored', () => { setup(); again(); });
    }
    return !!gl;
  }
  function size(w, h) {
    W = w; H = h; if (!gl) return;
    dpr = Math.min(cap, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  }
  // wolny komputer: zamiast gubić klatki rysujemy w mniejszej rozdzielczości
  function ease() { if (cap <= 1) return false; cap = Math.max(1, Math.min(cap, dpr) - .4); size(W, H); return true; }
  function use(o) {
    gl.useProgram(o.p); const u = o.u, e = env;
    gl.uniform2f(u.uV, W, H); gl.uniform1f(u.uSun, e.sun); gl.uniform2f(u.uD, e.dx, e.dy);
    gl.uniform4f(u.uG, e.gx, e.gy, e.gr, e.gz); gl.uniform4f(u.uK, e.kx, e.ky, e.krx, e.kry);
    gl.uniform1i(u.uW, 0); if (u.uA) gl.uniform1i(u.uA, 1); if (u.uX) gl.uniform1i(u.uX, 2);
    return u;
  }
  function frame(list) {
    if (!gl || gl.isContextLost() || !win || !atlas) return;
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, win); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.activeTexture(gl.TEXTURE2);
    let u = use(P.base);
    gl.uniform2f(u.uC, W / 2, H / 2); gl.uniform2f(u.uS, W, H); gl.uniform2f(u.uR, 1, 0); gl.uniform2f(u.uT, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    for (const t of list) {
      const x = tex.get(t.id); if (!x) continue;
      const c = t.c, k = 1 + c.l * .07, h = c.h * k, w = h * t.ratio, a = c.r * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), cy = c.y - c.l * 26, m = Math.max(w, h);
      if (c.x + m < -60 || c.x - m > W + 60 || cy - m > H + 60 || cy + m < -200) continue;
      const cell = R.cells[t.id], cl = cell ? Math.max(w, h) * R.cell / R.fit : 0, len = t.thick * Math.min(w, h) * .42 * (.45 + .55 * env.sun) + 2, lift = c.l * 46 * Math.max(.5, c.h / 200);
      u = use(P.shadow);
      const reach = len + lift, sw = (cell ? cl : w + 80) + reach * 1.5, sh = (cell ? cl : h + 80) + reach * 1.5;
      gl.uniform2f(u.uC, c.x + env.dx * reach * .5, c.y + env.dy * reach * .5); // środek prostokąta, w którym rysujemy
      gl.uniform2f(u.uS, sw, sh); gl.uniform2f(u.uR, cs, sn); gl.uniform2f(u.uT, 0, 0);
      gl.uniform2f(u.uSize, w, h); gl.uniform1f(u.uLen, len); gl.uniform1f(u.uLift, lift); gl.uniform1f(u.uO, c.o); gl.uniform1f(u.uSheet, cell ? 0 : 1); gl.uniform1f(u.uCl, cl || 1);
      gl.uniform2f(u.uAt, c.x, c.y); if (cell) gl.uniform4f(u.uCell, cell[0], cell[1], R.w, R.h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      u = use(P.thing); gl.bindTexture(gl.TEXTURE_2D, x);
      gl.uniform2f(u.uC, c.x, cy); gl.uniform2f(u.uS, w, h); gl.uniform2f(u.uR, cs, sn); gl.uniform2f(u.uT, (t.tx || 0) * c.l / m, (t.ty || 0) * c.l / m);
      gl.uniform2f(u.uSize, w, h); gl.uniform1f(u.uO, c.o); gl.uniform1f(u.uSheet, cell ? 0 : 1); gl.uniform1f(u.uCl, cl || 1); gl.uniform1f(u.uGloss, t.gloss); gl.uniform1f(u.uH, -(len * .5 + lift));
      if (cell) gl.uniform4f(u.uCell, cell[0], cell[1], R.w, R.h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  return { init, put, size, frame, ease, env, get on() { return !!gl; } };
})();
