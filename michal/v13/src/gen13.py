# sklada v11, v12, v13 z tekstow v10
import re,os,shutil
V=11; s=open('../michal/v10/index.html').read(); css=open('../michal/v10/styles.css').read(); js=open('../michal/v10/app.js').read(); W='2'
glowa=s[:s.index('<main>')]; stopka='</main>\n\n<script src="app.js?%s"></script>\n</body>\n</html>\n'%W
blok=lambda a,b,t=s:(lambda i:t[i:t.index(b,i)])(t.index(a))
def tekst(id_): q=blok(f'id="{id_}"','</article>' if id_ not in('o-mnie',) else '</section>'); return re.search(r'<div class="b tekst">(.*?)</div>',q,re.S).group(1).strip()
T={k:tekst(k) for k in('kamery','platnosci','teren','glos','o-mnie')}
SZK=re.findall(r'<div class="b szkic">(<h3.*?)</div>',s); KROKI=re.findall(r'<li>(.*?)</li>',s); PRZYG=re.search(r'<h2 data-en="Coming next">.*?</h2>',s).group(0); PROC=re.search(r'<h2 data-en="From idea to deployment">.*?</h2>',s).group(0)
H1=blok('<h1','</h1>')+'</h1>'; PILL=re.search(r'<a class="pill".*?</a>',s).group(0); FAKT=re.search(r'<p class="fakt".*?</p>',s).group(0)
KON=blok('<h2 data-en="Got a system','</div>\n      </div>')+'</div>'; LEGAL=re.search(r'<p class="legal">.*?</p>',s).group(0); MIEJ='<p data-en="Room for your system">Miejsce na Twój system</p>'
FOTO='<img src="img/photo.jpg" width="1800" height="1350" loading="lazy" alt="Michał Skóra przy biurku">'
ALT={'kamera':'Smart kamera','sklep':'Okno sklepu internetowego z zamówieniem i płatnością','teren':'Model 3D zamku w Ratnie Dolnym w gablocie','glos':'Głośnik asystenta głosowego'}
ID=[('kamery','kamera'),('platnosci','sklep'),('teren','teren'),('glos','glos')]
baza=css[:css.index('/* start:')]; baza=re.sub(r'\?\d+',f'?{W}',baza)
def img(n,w,h,alt='',kl='',lazy=True): return f'<img{f" class={chr(34)}{kl}{chr(34)}" if kl else ""} src="img/{n}.webp?{W}" width="{w}" height="{h}"{" loading="+chr(34)+"lazy"+chr(34) if lazy else " fetchpriority="+chr(34)+"high"+chr(34)} alt="{alt}">'
def zapisz(v,body,styl):
    if v==12 and W=='2': return      # v12 ma teraz wlasny generator: gen12.py
    d=f'../michal/v{v}'; os.makedirs(d+'/img',exist_ok=True); shutil.copy('../michal/v10/img/photo.jpg',d+'/img/'); shutil.copy('../michal/v10/img/glina.webp',d+'/img/')
    g=re.sub(r'styles\.css\?\d+',f'styles.css?{W}',glowa).replace('href="#uslugi"','href="#kamery"'); open(d+'/index.html','w').write(g+'<main>\n'+body.strip()+'\n'+stopka); open(d+'/styles.css','w').write(baza+styl.replace('?W','?'+W).strip()+'\n'); open(d+'/app.js','w').write(js)
kroki='\n'.join(f'      <li>{k}</li>' for k in KROKI)
OMNIE=f'''<section class="omnie" id="o-mnie">
  {FOTO}
  <div>
      {T['o-mnie']}
  </div>
</section>'''
OMNIE_CSS='''
.omnie{display:grid;grid-template-columns:52fr 48fr;align-items:end}
.omnie img{width:100%;height:auto}
.omnie>div{padding:clamp(26px,3.6vw,64px) var(--pad) 0 clamp(26px,3.6vw,64px)}.omnie p{margin-top:16px;color:#30302e;max-width:52ch}
.linki{display:flex;flex-wrap:wrap;gap:14px 38px}
.tel{display:inline-block;font-weight:600;line-height:1.05;letter-spacing:-.04em;white-space:nowrap;transition:color .2s}
.legal{font-size:15px;color:var(--dim)}
'''
OMNIE_M='''.omnie{grid-template-columns:1fr}.omnie>div{padding:26px 20px 0}.omnie p{margin-top:10px;line-height:1.5}
  .linki{flex-direction:column;align-items:flex-start}'''
NAV_M=':root{--sp:8px}\n  html{scroll-padding-top:62px}body{font-size:16px}h2{font-size:29px}\n  .links{display:none}.logo{margin-right:auto}.nav{height:56px;gap:20px}'

# ------------------------------------------------------------------ v11 WIEZA
pie=''.join(f'''
  <article class="pietro p{i+1}" id="{a}">
    {img('m-'+k,1000,1498 if i==0 else (1010 if i==3 else 778),ALT[k],'tel-img')}
    {re.sub(r'(<h2.*?</h2>)',r'<div class="tyt">'+chr(92)+'1<i></i></div>',T[a])}
  </article>''' for i,(a,k) in enumerate(ID))
pie=pie.replace('1<i></i>','1<i></i>')
zapisz(11,f'''<section class="wieza" id="start">
  {img('wieza',1500,5679,'Wysoka ceglana wieża, w której piętrami są kamera, okno sklepu, gablota z zamkiem i głośnik','slup',False)}
  <div class="start-tekst">
    {H1}
    {PILL}
    {FAKT}
  </div>{pie}
</section>

<section class="przyg" id="wkrotce">
  {PRZYG}
  <div class="szkic">{SZK[0]}</div>
  <div class="szkic">{SZK[1]}</div>
</section>

<section class="proces" id="proces">
  {PROC}
  <ol>
{kroki}
  </ol>
</section>

{OMNIE}

<footer class="kontakt" id="kontakt">
  <div>
        {KON}
  </div>
  <div class="szczyt">{img('szczyt',1200,645)}{MIEJ}</div>
  {LEGAL}
</footer>''',OMNIE_CSS+'''
/* jedna wieza przez cala czesc z uslugami; --s to jej szerokosc, wysokosc obrazu = 3.786 szerokosci */
.wieza{--s:min(52vw,960px);--gora:clamp(70px,10vw,170px);position:relative;height:calc(var(--gora) + var(--s)*3.786)}
.slup{position:absolute;right:0;top:var(--gora);width:var(--s);height:auto}
.start-tekst{position:absolute;left:clamp(20px,7.4vw,128px);top:clamp(44px,5.6vw,96px)}
h1{width:fit-content;max-width:min(40vw,640px)}
.pill{margin-top:32px}.fakt{margin-top:30px;max-width:26ch;color:#30302e}
.pietro{position:absolute;left:clamp(20px,7.4vw,128px);width:calc(100vw - var(--s)*.865 - clamp(20px,7.4vw,128px) - 10px);top:calc(var(--gora) + var(--s)*3.786*var(--y) - .6em);scroll-margin-top:24vh}
.p1{--y:.1986}.p2{--y:.404}.p3{--y:.6094}.p4{--y:.8148}
.tyt{display:flex;align-items:center;gap:22px}.tyt h2{flex:none;max-width:78%}.tyt i{flex:1;border-top:1px solid rgba(20,20,19,.4)}
.pietro>p{margin-top:14px;max-width:36ch;color:#30302e}.pietro .line{margin-top:22px}
.tel-img{display:none}
.przyg{display:grid;grid-template-columns:28fr 36fr 36fr;gap:var(--sp);padding:0 var(--pad);align-items:stretch}
.przyg h2{align-self:end;padding-bottom:clamp(24px,2.4vw,40px)}
.szkic{border:1.5px solid var(--acc);border-radius:4px;min-height:clamp(190px,16vw,260px);display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(24px,2.4vw,40px)}.szkic p{color:var(--dim);margin-top:6px;max-width:44ch}
.proces{padding:clamp(80px,9vw,150px) var(--pad)}
.proces ol{list-style:none;padding:0;counter-reset:k;display:grid;grid-template-columns:repeat(5,1fr);gap:var(--sp);margin-top:clamp(28px,3.4vw,54px)}
.proces li{counter-increment:k;border-top:10px solid var(--acc);padding:20px 18px 0 0}.proces li p{color:var(--dim);margin-top:6px;line-height:1.5}
.proces h3::before{content:counter(k);display:block;color:var(--acc);font-variant-numeric:tabular-nums}
.kontakt{position:relative;display:grid;grid-template-columns:56fr 44fr;align-items:end;padding:clamp(80px,9vw,150px) 0 0 var(--pad);overflow:hidden}
.kontakt>div:first-child{padding-bottom:clamp(70px,8vw,130px)}
.tel{font-size:clamp(50px,7.6vw,132px);margin:18px 0 30px -.04em}.tel:hover{color:var(--acc)}
.szczyt{position:relative}.szczyt img{width:100%;height:auto}.szczyt p{position:absolute;left:50%;top:5%;white-space:nowrap;transform:translateY(-100%);line-height:1.4}
.legal{grid-column:1/-1;margin:0 0 0 calc(-1*var(--pad));padding:20px var(--pad) 24px;background:var(--bg);border-top:1px solid rgba(20,20,19,.12)}

@media (max-width:1080px){h2{font-size:26px}.links a:nth-child(n+5){display:none}.wieza{--s:56vw}h1{font-size:32px;max-width:38vw}}
@media (max-width:860px){
  '''+NAV_M+'''
  .wieza{height:auto;display:block}.slup{display:none}
  .start-tekst{position:static;padding:30px 20px 0}h1{max-width:none;font-size:33px}.pill{margin-top:20px;padding:12px 22px 13px}.fakt{margin-top:22px;max-width:none}
  .pietro{position:static;width:auto;scroll-margin-top:0;padding-bottom:44px}.tel-img{display:block;width:100%;height:auto}
  .pietro>:not(img){margin-left:20px;margin-right:20px}.tyt{margin-top:22px}.tyt i{display:none}.tyt h2{max-width:none}.pietro>p{margin-top:10px;line-height:1.5}
  .przyg{grid-template-columns:1fr;padding-top:20px}.przyg h2{padding:0 0 8px}.szkic{min-height:0;padding:24px}
  .proces{padding:72px 20px}.proces ol{grid-template-columns:1fr;gap:26px}.proces li{padding-top:14px}.proces h3::before{display:inline;margin-right:12px}
  '''+OMNIE_M+'''
  .kontakt{grid-template-columns:1fr;padding:72px 0 0 20px}.legal{margin-left:-20px;padding:20px 20px 24px}.kontakt>div:first-child{padding-bottom:64px}.tel{font-size:min(14.6vw,74px);margin:12px 0 20px -.03em}
}''')

# ------------------------------------------------------------------ v12 OD SZKICU DO MURU
usl=''.join(f'''
  <article class="para" id="{a}">
    <div class="tekst">
      {T[a]}
    </div>
    <img src="img/{k}.webp?{W}" srcset="img/{k}-s.webp?{W} 900w, img/{k}.webp?{W} 1960w" sizes="(max-width:860px) 100vw, 70vw" width="1960" height="{h}" loading="lazy" alt="{ALT[k]}: z lewej szkic, z prawej gotowe urządzenie">
  </article>''' for (a,k),h in zip(ID,(1185,1173,1187,1246)))
zapisz(12,f'''<section class="start" id="start">
  <div class="start-tekst">
    {H1}
    <div>{FAKT}
    {PILL}</div>
  </div>
  <picture><source media="(max-width:860px)" srcset="img/mur-m.webp?{W}" width="1100" height="1344"><img src="img/mur.webp?{W}" width="2880" height="1440" fetchpriority="high" alt="Ceglany mur: z lewej same obrysy cegieł, z prawej gotowa ściana z urządzeniami"></picture>
</section>

<section class="proces" id="proces">
  {PROC}
  <ol>
{kroki}
  </ol>
</section>

<section class="uslugi" aria-label="Usługi">{usl}
</section>

<section class="przyg" id="wkrotce">
  {PRZYG}
  <div class="szkic">{SZK[0]}</div>
  <div class="szkic">{SZK[1]}</div>
</section>

{OMNIE}

<footer class="kontakt" id="kontakt">
  <div class="glina">
        {KON}
  </div>
  {LEGAL}
</footer>''',OMNIE_CSS+'''
.start{overflow:hidden}
h1{max-width:min(36vw,640px)}
.start-tekst{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;padding:clamp(34px,4.4vw,76px) var(--pad) clamp(18px,1.6vw,30px)}
.start-tekst>div{flex:none;display:flex;align-items:center;gap:34px;padding-bottom:8px}.fakt{max-width:24ch;color:#30302e;line-height:1.45}
.start img{width:100%;height:auto}
/* piec krokow stoi pod murem: od szkicu do gotowej sciany */
.proces{padding:0 var(--pad);margin-top:-5vw;position:relative}
.proces ol{list-style:none;padding:0;counter-reset:k;display:grid;grid-template-columns:repeat(5,1fr);gap:28px;margin-top:clamp(18px,2vw,32px);border-top:1px solid rgba(20,20,19,.25)}
.proces li{counter-increment:k;padding:18px 0 0;position:relative}.proces li::before{content:"";position:absolute;left:0;top:-6px;width:20px;height:11px;border:1.5px solid var(--acc);border-radius:2px;background:linear-gradient(var(--acc),var(--acc)) 0 0/var(--f) 100% no-repeat var(--bg)}
.proces li:nth-child(1){--f:0%}.proces li:nth-child(2){--f:25%}.proces li:nth-child(3){--f:50%}.proces li:nth-child(4),.proces li:nth-child(5){--f:100%}
.proces li p{color:var(--dim);margin-top:6px;line-height:1.5}
.proces h3::before{content:counter(k);color:var(--acc);margin-right:12px;font-variant-numeric:tabular-nums}
/* uslugi: lewa polowa to rysunek na tle strony, prawa to gotowe urzadzenie */
.uslugi{display:grid;gap:var(--sp);margin-top:clamp(80px,9vw,150px)}
.para{position:relative;scroll-margin-top:0}
.para img{display:block;margin-left:auto;width:70vw;height:auto}
.para .tekst{position:absolute;z-index:1;left:var(--pad);bottom:clamp(26px,3vw,56px);width:min(29vw,440px)}
.para .tekst p{margin-top:14px;color:#30302e;max-width:34ch}.para .line{margin-top:22px}
.przyg{display:grid;grid-template-columns:28fr 36fr 36fr;gap:var(--sp);padding:var(--sp) 0 clamp(80px,9vw,150px)}
.przyg h2{align-self:end;padding:0 20px clamp(24px,2.4vw,40px) var(--pad)}
.szkic{border:1.5px solid var(--acc);border-radius:4px;min-height:clamp(190px,17vw,270px);display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(24px,2.4vw,40px)}.szkic:last-child{border-right:0;border-radius:4px 0 0 4px}.szkic p{color:var(--dim);margin-top:6px;max-width:44ch}
.kontakt{margin-top:clamp(80px,9vw,150px)}
.glina{background:var(--acc) url(img/glina.webp?W) center/cover;color:#fff;padding:clamp(60px,7vw,120px) var(--pad)}
.glina a:focus-visible{outline-color:#fff}
.tel{font-size:clamp(50px,12.4vw,230px);margin:10px 0 34px -.045em}.glina .line{border-color:rgba(255,255,255,.75)}.glina .line:hover{color:#fff;border-color:#fff}
.legal{padding:22px var(--pad) 26px}

@media (max-width:1080px){h2{font-size:26px}.links a:nth-child(n+5){display:none}.start-tekst>div{flex-direction:column;align-items:flex-start;gap:18px}.para .tekst{width:32vw}.para img{width:66vw}.para .tekst p{font-size:16px;line-height:1.5}}
@media (max-width:860px){
  '''+NAV_M+'''
  .start-tekst{display:block;padding:30px 20px 0}h1{max-width:none}.start-tekst>div{gap:20px;padding:20px 0 0;flex-direction:column-reverse}.fakt{max-width:none}.pill{padding:12px 22px 13px}
  .start picture{display:block;margin-top:18px}
  .proces{margin-top:-12px}.proces ol{grid-template-columns:1fr;gap:0;border-top:0;margin-top:14px}.proces li{padding:16px 0 18px 34px;border-top:1px solid rgba(20,20,19,.2)}.proces li::before{top:25px}
  .uslugi{gap:40px;margin-top:72px}.para{display:flex;flex-direction:column}.para img{order:-1;width:112vw;margin-left:-6vw;max-width:none}.para .tekst{position:static;width:auto;padding:20px 20px 0}.para .tekst p{margin-top:10px;max-width:none}.para .line{margin-top:16px}
  .para{overflow:hidden}
  .przyg{grid-template-columns:1fr;padding:72px 0}.przyg h2{padding:0 20px 8px}.szkic{min-height:0;padding:24px 20px}.szkic:nth-child(2){margin-right:9%;border-left:0;border-radius:0 4px 4px 0}.szkic:nth-child(3){margin-left:9%}
  '''+OMNIE_M+'''
  .kontakt{margin-top:72px}.glina{padding:44px 20px 48px}.tel{font-size:min(16.6vw,90px);margin:12px 0 22px -.03em}
}''')

# ------------------------------------------------------------------ v13 FASADA
R=25.0                             # rzedow na obrazie fasady (24..0 i -1)
def box(q,x,u): t=(24-(q+3))/R*100; return f'left:{max(0,(x-1.5)/36*100):.2f}%;width:{((min(37.5,x+u)-max(1.5,x))/36*100):.2f}%;top:{t:.2f}%;height:{3/R*100:.2f}%'
WN={'kamery':(16,26,14),'platnosci':(11,0,13),'teren':(6,26,14),'glos':(1,0,13)}
okn=''.join(f'''
  <article class="wneka" id="{a}">
    {img('m-'+k,1000,791,ALT[k],'tel-img')}
    {T[a]}
  </article>''' for a,k in ID)
zapisz(13,f'''<section class="fasada" id="start">
  <picture><source media="(max-width:860px)" srcset="img/m-szczyt.webp?{W}" width="1000" height="1007"><img class="mur" src="img/fasada.webp?{W}" width="2600" height="7866" fetchpriority="high" alt="Ceglana fasada, w której oknami są kamera, sklep internetowy, gablota z zamkiem i głośnik"></picture>
  <div class="start-tekst">
    {H1}
    {PILL}
    {FAKT}
  </div>{okn}
</section>

<section class="przyg" id="wkrotce">
  {PRZYG}
  <div class="szkic">{SZK[0]}</div>
  <div class="szkic">{SZK[1]}</div>
</section>

<section class="proces" id="proces">
  {PROC}
  <ol>
{kroki}
  </ol>
</section>

{OMNIE}

<footer class="kontakt" id="kontakt">
  <div class="dol">
    <img class="mur" src="img/dol.webp?{W}" width="2600" height="1573" loading="lazy" alt="">
    <div class="wneka">
        {KON}
    </div>
  </div>
  {LEGAL}
</footer>''',OMNIE_CSS+'''
/* fasada to jeden obraz, teksty siedza we wnekach muru: pozycje sa w procentach obrazu */
.fasada{position:relative;--ciach:4vw;overflow:hidden}
.fasada .mur{width:100%;height:auto;margin-top:calc(-1*var(--ciach))}
.start-tekst{position:absolute;left:clamp(20px,7.4vw,128px);top:clamp(40px,5.2vw,100px)}
h1{width:fit-content;max-width:min(46vw,760px)}
.pill{margin-top:28px}.fakt{position:absolute;left:0;top:calc(100% + 26px);white-space:nowrap;color:#30302e}
.wneka{position:absolute;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:0 2.6vw 0 var(--pad)}
.wneka>p{margin-top:14px;color:#30302e;max-width:34ch}.wneka .line{margin-top:22px}
@media (min-width:861px){
'''+'\n'.join(f'  #{a}{{{box(*WN[a])}}}' for a in WN)+'''
  #kamery,#teren{padding:0 var(--pad) 0 4vw}
}
.fasada .wneka{transform:translateY(calc(-1*var(--ciach)));scroll-margin-top:16vh}
.tel-img{display:none}
.przyg{display:grid;grid-template-columns:28fr 36fr 36fr;gap:var(--sp);padding:var(--sp) 0 0}
.przyg h2{align-self:end;padding:0 20px clamp(24px,2.4vw,40px) var(--pad)}
.szkic{border:1.5px solid var(--acc);border-radius:4px;min-height:clamp(190px,17vw,270px);display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(24px,2.4vw,40px)}.szkic:last-child{border-right:0;border-radius:4px 0 0 4px}.szkic p{color:var(--dim);margin-top:6px;max-width:44ch}
/* kazdy krok to stos cegiel wyzszy o jedna */
.proces{padding:clamp(80px,9vw,150px) var(--pad)}
.proces ol{list-style:none;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:clamp(12px,1.6vw,26px);align-items:end;margin-top:clamp(10px,1vw,20px)}
.proces li{--c:clamp(34px,3.9vw,62px);display:grid;grid-template-rows:auto 1fr;align-content:end}
.proces li::before{content:"";height:calc(var(--n)*var(--c) + (var(--n) - 1)*8px);background:url(img/glina.webp?W) 30% 40%/460px auto;-webkit-mask:linear-gradient(#000 0 0) 0 100%/100% var(--c) repeat-y;border-radius:4px;-webkit-mask:repeating-linear-gradient(0deg,#000 0 var(--c),transparent var(--c) calc(var(--c) + 8px));mask:repeating-linear-gradient(0deg,#000 0 var(--c),transparent var(--c) calc(var(--c) + 8px))}
.proces li:nth-child(1){--n:1}.proces li:nth-child(2){--n:2}.proces li:nth-child(3){--n:3}.proces li:nth-child(4){--n:4}.proces li:nth-child(5){--n:5}
.proces h3{margin-top:18px}.proces li p{color:var(--dim);margin-top:6px;line-height:1.5;min-height:4.5em}
.kontakt{margin-top:clamp(80px,9vw,150px)}.dol{position:relative}.dol .mur{width:100%;height:auto}
.dol .wneka{left:13.9%;width:72.2%;top:20%;height:60%;padding:0 4vw}
.tel{font-size:clamp(50px,9.4vw,180px);margin:8px 0 22px -.04em}.tel:hover{color:var(--acc)}.wneka .linki .line{margin-top:0}
.legal{padding:22px var(--pad) 26px}

@media (max-width:1180px){.wneka h2{font-size:24px}.wneka>p{font-size:15px;line-height:1.45;margin-top:8px}.wneka .line{margin-top:12px;font-size:15px}}
@media (max-width:1080px){h2{font-size:26px}h1{font-size:32px}.links a:nth-child(n+5){display:none}}
@media (max-width:860px){
  '''+NAV_M+'''
  .fasada{--ciach:0px;display:flex;flex-direction:column}.start-tekst{order:-1;position:static;padding:30px 20px 0}h1{max-width:none;font-size:33px}.pill{margin-top:20px;padding:12px 22px 13px}.fakt{position:static;white-space:normal;margin-top:22px}
  .fasada .mur{margin-top:-14vw}.fasada picture{position:relative;z-index:-1}
  .fasada .wneka{position:static;width:auto;height:auto;transform:none;scroll-margin-top:0;display:block;padding:0 0 44px}.tel-img{display:block;width:100%;height:auto}
  .fasada .wneka>:not(img){margin-left:20px;margin-right:20px}.wneka h2{font-size:29px;margin-top:24px}.wneka>p{font-size:16px;margin-top:10px;line-height:1.5}.wneka .line{font-size:16px;margin-top:18px}
  .przyg{grid-template-columns:1fr;padding-top:20px}.przyg h2{padding:0 20px 8px}.szkic{min-height:0;padding:24px 20px}.szkic:nth-child(2){margin-right:9%;border-left:0;border-radius:0 4px 4px 0}.szkic:nth-child(3){margin-left:9%}
  .proces{padding:72px 20px}.proces ol{grid-template-columns:1fr;gap:24px;margin-top:24px}.proces li{--c:15px;grid-template:auto 1fr/64px 1fr;column-gap:18px;align-content:start}.proces li::before{grid-row:1/3;align-self:start;height:calc(var(--n)*var(--c) + (var(--n) - 1)*4px);-webkit-mask:repeating-linear-gradient(0deg,#000 0 var(--c),transparent var(--c) calc(var(--c) + 4px));mask:repeating-linear-gradient(0deg,#000 0 var(--c),transparent var(--c) calc(var(--c) + 4px))}.proces h3{margin-top:0}.proces li p{min-height:0;margin-top:2px}
  '''+OMNIE_M+'''
  .kontakt{margin-top:64px}.dol{background:url(img/m-pas.webp?W) center 0/100% auto no-repeat,url(img/m-pas.webp?W) center 100%/100% auto no-repeat;padding:40vw 0}.dol .mur{display:none}.dol .wneka{position:static;width:auto;padding:36px 20px}.tel{font-size:min(16.4vw,88px);margin:12px 0 20px -.03em}
}''')
