/* Światło: rysuje blat, cienie i rzeczy w WebGL. Słońce wpada przez okno (maska media/okno.webp),
   więc na jednej rzeczy może leżeć i plama światła, i cień szprosu. Długość cienia zależy od grubości rzeczy.
   Bez WebGL ta sama scena rysuje się zwykłymi obrazkami, tylko bez słońca. */
const Light = (() => {
  const VS = `#version 300 es
in vec2 q; uniform vec2 uV,uC,uS,uR,uT,uD; uniform float uH; uniform vec4 uG,uK; out vec2 v; out vec2 p; out vec2 g; out vec2 k;
void main(){ vec2 l=q*uS; l=vec2(l.x*uR.x-l.y*uR.y,l.x*uR.y+l.y*uR.x); float z=1.+dot(l,uT); p=uC+l*z; v=q+.5;
 // miejsce na masce okna i na elipsie wokół twarzy liczy się raz na róg, a nie w każdym pikselu
 vec2 P=p+uD*uH, a=P-uV*.5; g=vec2(a.x*uG.z-a.y*uG.w,a.x*uG.w+a.y*uG.z)*vec2(.667,1.)+.5+uG.xy; k=(P-uK.xy)/max(uK.zw,vec2(1.));
 float w=1./z; gl_Position=vec4((p.x/uV.x*2.-1.)*w,(1.-p.y/uV.y*2.)*w,0.,w); }`;
  // wspólne: ile słońca dochodzi do punktu (0 cień, 1 pełne słońce); przy zachmurzeniu wszędzie tyle samo
  const SUN = `precision highp float; precision highp int; in vec2 g; in vec2 k; uniform sampler2D uW; uniform vec4 uK; uniform float uSun; uniform vec2 uD;
float sun(){ float w=texture(uW,g).r; if(uK.z>2.) w=mix(w,.86,1.-smoothstep(.55,1.25,length(k))); return mix(.55,w,uSun); }`;
  // brzeg rozlewającej się farby: ujemny w środku plamy, dodatni na zewnątrz; ten sam kształt ma #flood w farba.js
  const FRONT = `uniform vec4 uF; float front(vec2 p){ vec2 a=p-uF.xy; float t=atan(a.y,a.x)-uF.w; return length(a)-uF.z*(1.+.045*sin(3.*t+.7)+.03*sin(5.*t+2.1)+.018*sin(8.*t+4.2)); }`;
  const F_BASE = `#version 300 es
${SUN} ${FRONT} in vec2 v; in vec2 p; out vec4 o; uniform vec3 uTint; uniform float uDepth;
// tynk liczony, a nie ze zdjęcia: na jednolitym kolorze kompresja zdjęcia była widoczna jako kwadraty. Ziarno rozbija też stopnie przejść.
float h(vec2 q){ q=fract(q*vec2(.1031,.1030)); q+=dot(q,q.yx+33.33); return fract((q.x+q.y)*q.x); }
float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
void main(){ float s=sun(); mat2 R=mat2(.8,.6,-.6,.8); vec2 q=p/210.; float g=(n(q)*.5+n(R*q*2.3+7.)*.3+n(R*R*q*5.1+19.)*.2-.5)*.05+(h(floor(gl_FragCoord.xy)+.5)-.5)*.014+.008; float a=clamp((1.-s)*mix(.17,.235,uSun)*uDepth+g,0.,1.); vec3 warm=vec3(1.,.9,.7)*s*s*.075*uSun;
 // farba ma grubość: na brzegu łapie światło, a tuż za nim kładzie cień
 if(uF.z>0.&&uF.z<9e4){ float d=front(p), w=min(1.,uF.z/60.); a=min(1.,a+(d>0.?.3*exp(-d/7.):.1*exp(d/22.))*w); warm+=vec3(1.)*.2*w*smoothstep(-7.,-3.,d)*(1.-smoothstep(-2.5,0.,d)); }
 o=vec4(uTint*a+warm*(1.-a),a); }`;
  // cień: ciągnie się od podstawy rzeczy w stronę przeciwną do słońca, a im dalej, tym bardziej się rozmywa
  const F_SHADOW = `#version 300 es
${SUN} in vec2 v; in vec2 p; out vec4 o; uniform sampler2D uA; uniform vec4 uCell; uniform vec2 uAt,uR,uSize; uniform float uLen,uLift,uO,uSheet,uCl; uniform int uN; uniform vec3 uTint;
float box(vec2 l,float b){ vec2 d=abs(l)-uSize*.5; float e=length(max(d,0.))+min(max(d.x,d.y),0.); return 1.-smoothstep(-b,b,e); }
float shape(vec2 at,float b){ vec2 l=at-uAt; l=vec2(l.x*uR.x+l.y*uR.y,-l.x*uR.y+l.y*uR.x);
 if(uSheet>.5) return box(l,mix(1.5,34.,b));
 vec2 u=l/uCl+.5; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return 0.; vec3 t=texture(uA,uCell.xy+u*uCell.zw).rgb; return mix(t.g,t.b,clamp(b,0.,1.)); }
void main(){ float s=sun(),m=0.,n=float(uN);
 float soft=mix(.75,0.,uSun), j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int i=0;i<uN;i++){ float t=min(1.,(float(i)+j)/(n-.5)); if(m>=1.-t*.22) break; // ciemniej już nie będzie
  m=max(m,shape(p-uD*(uLift+uLen*t),clamp(soft+t*uLen*.006+uLift*.02,0.,1.))*(1.-t*.22)); }
 float touch=shape(p-uD*3.-uD*uLift,min(1.,uLift*.03))*.5;
 float a=max(m*mix(.3,.6,s*uSun+.35*(1.-uSun)),touch*.95)*uO*max(.16,1.-uLift*.009);
 o=vec4(uTint*a,a); }`;
  /* rzecz: zdjęcie × światło z okna × wypukłość; błyszczące rzeczy łapią jeszcze blik.
     Malowanie: z fotografii zostaje sam rysunek (jasność względem średniej tej rzeczy), a kolor daje farba.
     Farba przychodzi kołem: wewnątrz promienia uF.z rzecz ma już nowy odcień, na zewnątrz jeszcze stary. */
  const F_THING = `#version 300 es
${SUN} ${FRONT} in vec2 v; in vec2 p; out vec4 o; uniform sampler2D uX,uA; uniform vec4 uCell; uniform vec2 uR,uSize; uniform float uCl,uO,uSheet,uGloss,uRaw,uMean; uniform vec3 uAb,uAd,uAl,uBb,uBd,uBl; uniform vec2 uKk;
void main(){ vec4 c=texture(uX,v,-.45); vec2 n=vec2(0.); float k=0.; vec3 lo=vec3(0.);
 if(uSheet>.5){ vec2 l=(v-.5)*uSize,d=abs(l)-uSize*.5+3.; float e=length(max(d,0.))+min(max(d.x,d.y),0.)-3.; c*=1.-smoothstep(-.9,.1,e);
  k=.8; lo=mix(uAd,uBd,uF.z>9e4?1.:0.); n=vec2(smoothstep(-2.2,0.,abs(l.x)-uSize.x*.5)*sign(l.x),smoothstep(-2.2,0.,abs(l.y)-uSize.y*.5)*sign(l.y))*.5; }
 else { if(c.a<.004) discard;
  float f=uF.z>9e4?1.:1.-smoothstep(-2.,2.,front(p)); k=mix(uKk.x,uKk.y,f)*(1.-uRaw);
  if(k>.002){ vec3 W=vec3(.3,.59,.11); float L=dot(c.rgb,W)/c.a, M=uMean;
   // ciemne rzeczy mają mniej światła w zdjęciu, więc ich rysunek trzeba mocniej wydobyć niż jasnych
   float d=(L-M)/(.2+.62*M); vec3 b=mix(uAb,uBb,f),hi=mix(uAl,uBl,f); lo=mix(uAd,uBd,f);
   // rzecz zachowuje swoją jasność: granatowy sweter jest głębszym tonem farby, koperta prawie białym
   // na jasnym blacie nawet średnia rzecz jest wyraźnie ciemniejsza od tła, a tylko najjaśniejsze zostają białe
   float w=(.72-M)*1.18; b=w>0.?mix(b,lo,min(w,.64)):mix(b,hi,min(1.,.35-w*4.));
   vec3 q=d<0.?mix(b,lo*.8,1.-exp(d*1.7)):mix(b,mix(hi,vec3(1.),.25),(1.-exp(-d*1.25))*.85); c.rgb=mix(c.rgb,q*c.a,k); } vec2 u=uCell.xy+((v-.5)*uSize/uCl+.5)*uCell.zw, e=uCell.zw/150.;
  n=vec2(texture(uA,u-vec2(e.x,0.)).r-texture(uA,u+vec2(e.x,0.)).r,texture(uA,u-vec2(0.,e.y)).r-texture(uA,u+vec2(0.,e.y)).r)*2.6; }
 n=vec2(n.x*uR.x-n.y*uR.y,n.x*uR.y+n.y*uR.x);
 float s=sun(), h=clamp(dot(n,-uD),-1.,1.);
 vec3 lit=mix(vec3(.82,.84,.905),vec3(1.09,1.06,1.),s); lit=mix(vec3(.96,.97,1.),lit,uSun);
 // pomalowana rzecz ciemnieje w cieniu tą samą farbą co blat, więc nie szarzeje
 vec3 pc=mix(c.rgb,lo*c.a,(1.-s)*mix(.08,.2,uSun))*(1.+.05*s*uSun);
 // kontur: tam, gdzie rzecz opada ku krawędzi, farba jest gęstsza, więc i białe rzeczy odcinają się od tła
 if(uSheet<.5) pc=mix(pc,lo*c.a,smoothstep(.12,.85,length(n))*.42);
 vec3 r=mix(c.rgb*lit,pc,k)*(1.+h*mix(.1,.34,s*uSun));
 r+=c.a*uGloss*vec3(1.,.96,.88)*smoothstep(.28,.72,h)*(.1+.5*s*uSun)*.42;
 o=vec4(min(r,vec3(c.a)),c.a)*uO; }`;

  let gl = null, cv = null, W = 1, H = 1, dpr = 1, P = {}, tex = new Map(), atlas = null, win = null, cap = 2;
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
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !(window.ImageBitmap && img instanceof ImageBitmap)); // bitmapa jest już pomnożona przez alfę
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mip ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, mip ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  function setup() {
    P = { base: prog(F_BASE), shadow: prog(F_SHADOW), thing: prog(F_THING) };
    Object.values(P).forEach(({ p, u }) => { gl.useProgram(p); gl.uniform1i(u.uW, 0); if (u.uA) gl.uniform1i(u.uA, 1); if (u.uX) gl.uniform1i(u.uX, 2); });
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
    try { gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, failIfMajorPerformanceCaveat: true, powerPreference: 'high-performance' }); if (gl) setup(); } catch (e) { console.warn(e); gl = null; }
    if (gl) {
      cv.addEventListener('webglcontextlost', e => e.preventDefault());
      cv.addEventListener('webglcontextrestored', () => { setup(); again(); });
    }
    return !!gl;
  }
  function size(w, h) {
    W = w; H = h; if (!gl) return;
    dpr = Math.min(cap, window.devicePixelRatio || 1, Math.max(1, Math.sqrt(8e6 / (w * h)))); // na wielkim monitorze najwyżej 8 mln pikseli
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  }
  // wolny komputer: zamiast gubić klatki rysujemy w mniejszej rozdzielczości
  function ease() { if (cap <= 1) return false; cap = Math.max(1, Math.min(cap, dpr) - .4); size(W, H); return true; }
  const use = o => { gl.useProgram(o.p); return o.u; };
  // światło jest wspólne dla całej klatki, więc ustawiamy je raz, a nie przy każdej rzeczy
  function shared({ p, u }) {
    const e = env, z = e.gz / Math.max(H, W * .62);
    gl.useProgram(p); gl.uniform2f(u.uV, W, H); gl.uniform1f(u.uSun, e.sun); gl.uniform2f(u.uD, e.dx, e.dy); gl.uniform1f(u.uH, 0);
    gl.uniform4f(u.uG, e.gx, e.gy, Math.cos(e.gr) * z, Math.sin(e.gr) * z); gl.uniform4f(u.uK, e.kx, e.ky, e.krx, e.kry);
  }
  function frame(list) {
    if (!gl || gl.isContextLost() || !win || !atlas) return;
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, win); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.activeTexture(gl.TEXTURE2);
    // cień ma odcień farby, a nie szarości: na żółtym blacie jest miodowy, na zielonym leśny
    const s = Paint.state, mix = (i, k, n) => (s.a.d[i] * k + (1 - k) * n) * (1 - s.e) + (s.b.d[i] * k + (1 - k) * n) * s.e, kk = s.a.k * (1 - s.e) + s.b.k * s.e;
    const tone = [0, 1, 2].map(i => (s.a.t[i] * (1 - s.e) + s.b.t[i] * s.e) * (.62 + .24 * kk));
    shared(P.shadow); gl.uniform3f(P.shadow.u.uTint, ...tone);
    shared(P.thing); { const u = P.thing.u; gl.uniform3f(u.uAb, ...s.a.b); gl.uniform3f(u.uAd, ...s.a.t); gl.uniform3f(u.uAl, ...s.a.l); gl.uniform3f(u.uBb, ...s.b.b); gl.uniform3f(u.uBd, ...s.b.t); gl.uniform3f(u.uBl, ...s.b.l); gl.uniform2f(u.uKk, s.a.k, s.b.k); gl.uniform4f(u.uF, s.x, s.y, s.e < 1 ? s.r : 1e5, s.w); }
    shared(P.base); gl.uniform3f(P.base.u.uTint, ...[0, 1, 2].map(i => mix(i, 1, 0))); gl.uniform1f(P.base.u.uDepth, 1 - .22 * kk); gl.uniform4f(P.base.u.uF, s.x, s.y, s.e < 1 ? s.r : 1e5, s.w);
    let u = P.base.u;
    gl.uniform2f(u.uC, W / 2, H / 2); gl.uniform2f(u.uS, W, H); gl.uniform2f(u.uR, 1, 0); gl.uniform2f(u.uT, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    for (const t of list) {
      const x = tex.get(t.id); if (!x) continue;
      const c = t.c, k = 1 + c.l * .07, h = c.h * k, w = h * t.ratio, a = c.r * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), cy = c.y - c.l * 26, m = Math.max(w, h);
      if (c.x + m < -60 || c.x - m > W + 60 || cy - m > H + 60 || cy + m < -200) continue;
      const cell = R.cells[t.id], cl = cell ? Math.max(w, h) * R.cell / R.fit : 0, len = t.thick * Math.min(w, h) * .42 * (.45 + .55 * env.sun) + 2, lift = c.l * 46 * Math.max(.5, c.h / 200);
      u = use(P.shadow);
      // prostokąt ciasno wokół cienia: rzecz, zapas na rozmycie i droga, na którą cień się ciągnie
      const L = Math.max(3, len), mid = lift + L / 2, pad = cell ? cl - Math.max(w, h) : 76;
      gl.uniform2f(u.uC, c.x + env.dx * mid, c.y + env.dy * mid); gl.uniform1i(u.uN, Math.max(5, Math.min(14, Math.ceil(len / 2.4) + 2)));
      gl.uniform2f(u.uS, w + pad + Math.abs(env.dx * cs + env.dy * sn) * L, h + pad + Math.abs(env.dy * cs - env.dx * sn) * L); gl.uniform2f(u.uR, cs, sn); gl.uniform2f(u.uT, 0, 0);
      gl.uniform2f(u.uSize, w, h); gl.uniform1f(u.uLen, len); gl.uniform1f(u.uLift, lift); gl.uniform1f(u.uO, c.o); gl.uniform1f(u.uSheet, cell ? 0 : 1); gl.uniform1f(u.uCl, cl || 1);
      gl.uniform2f(u.uAt, c.x, c.y); if (cell) gl.uniform4f(u.uCell, cell[0], cell[1], R.w, R.h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      u = use(P.thing); gl.bindTexture(gl.TEXTURE_2D, x);
      gl.uniform2f(u.uC, c.x, cy); gl.uniform2f(u.uS, w, h); gl.uniform2f(u.uR, cs, sn); gl.uniform2f(u.uT, (t.tx || 0) * c.l / m, (t.ty || 0) * c.l / m);
      gl.uniform2f(u.uSize, w, h); gl.uniform1f(u.uO, c.o); gl.uniform1f(u.uSheet, cell ? 0 : 1); gl.uniform1f(u.uCl, cl || 1); gl.uniform1f(u.uGloss, t.gloss); gl.uniform1f(u.uRaw, t.sheet ? 1 : Math.min(1, t.raw)); gl.uniform1f(u.uMean, MEAN[t.id] || .5); gl.uniform1f(u.uH, -(len * .5 + lift));
      if (cell) gl.uniform4f(u.uCell, cell[0], cell[1], R.w, R.h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  return { init, put, size, frame, ease, env, get on() { return !!gl; } };
})();
