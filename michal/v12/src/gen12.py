# sklada v12 (teksty z v10); wspolne czesci bierze z gen13.py
g=open('gen13.py').read(); exec(g[:g.index('# ------------------------------------------------------------------ v11 WIEZA')]); 
import json
# krój: Schibsted Grotesk w calej stronie (v11 i v13 zostaja przy Source Serif 4 + DM Sans)
glowa=re.sub(r'<link href="https://fonts.googleapis.com/css2[^>]*>','<link href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400..700&display=swap" rel="stylesheet">',glowa)
W='23'; stopka=re.sub(r'app\.js\?\d+',f'app.js?{W}',stopka); baza=re.sub(r'webp\?\d+',f'webp?{W}',baza)
for a,b in(("'DM Sans',system-ui,sans-serif","'Schibsted Grotesk',system-ui,sans-serif"),("h1,h2,.tel{font-family:'Source Serif 4',Georgia,serif}","h1,h2,.tel{font-weight:500}")): assert a in baza,a; baza=baza.replace(a,b)
IM=json.load(open('w12.json'))      # c: miejsce ciecia, s: szerokosc wzgledem calej sceny, h: wysokosc
usl=''.join(f'''
  <article class="para" id="{a}" style="--c:{IM[k]['c']};--s:{IM[k]['s']}">
    <div class="rys"><img src="img/{k}.webp?{W}" srcset="img/{k}-s.webp?{W} 1100w, img/{k}.webp?{W} 2200w" sizes="(max-width:860px) {round(168*IM[k]['s'])}vw, {round(102*IM[k]['s'])}vw" width="2200" height="{IM[k]['h']}" loading="lazy" alt="{ALT[k]}: z lewej szkic, z prawej gotowe urządzenie"></div>
    <div class="tekst">
      {T[a]}
    </div>
  </article>''' for a,k in ID)
# obrys cegly jak w murze u gory strony: przod, tyl i cztery krawedzie w glab
DRUT='<svg class="drut" aria-hidden="true"><g class="tyl"><rect x="28" y="1"/><path d="M4 23 32 4"/><svg x="100%" overflow="visible"><path d="M-32 23-4 4"/></svg><svg y="100%" overflow="visible"><path d="M4-4 32-23"/></svg><svg x="100%" y="100%" overflow="visible"><path d="M-32-4-4-23"/></svg></g><rect x="1" y="20"/></svg>'
MUR=''.join(f'<a class="u u-{k}" href="#{a}"><span data-en="{e}">{p}</span></a>' for k,a,p,e in(('glos','glos','Głosowy asystent AI','Voice AI assistant'),('kamera','kamery','Smart kamery','Smart cameras'),('sklep','platnosci','Integracje płatności','Payment integrations'),('teren','teren','Model 3D terenu z drona','3D terrain from a drone')))
MIEJ=re.sub(r'<p (.*?)>(.*?)</p>',r'<a href="mailto:michal.anatol.skora@gmail.com"><span \1>\2</span></a>',MIEJ)
LEGAL=LEGAL.replace('NIP ','NIP\u00a0').replace('REGON ','REGON\u00a0'); KON2=KON; tel=re.search(r'<a class="tel".*?</a>',KON,re.S).group(0); h2k=re.search(r'<h2.*?</h2>',KON,re.S).group(0); link=re.search(r'<div class="linki">.*?</div>',KON,re.S).group(0)
zapisz(12,f'''<section class="start" id="start">
  <div class="start-tekst">
    {H1}
    <div>{FAKT}
    {PILL}</div>
  </div>
  <div class="mur"><picture><source media="(max-width:860px)" srcset="img/mur-m.webp?{W}" width="1100" height="1344"><img src="img/mur.webp?{W}" width="2880" height="1440" fetchpriority="high" alt="Ceglany mur: z lewej same obrysy cegieł, z prawej gotowa ściana z urządzeniami"></picture>{MUR}</div>
</section>

<section class="proces" id="proces">
  {PROC}
  <ol>
{kroki}
  </ol>
</section>

<section class="uslugi" aria-label="Usługi">
  <p class="granica"><span data-en="Idea">Pomysł</span><span data-en="Production">Produkcja</span></p>{usl}
</section>

<section class="przyg" id="wkrotce">
  {PRZYG}
  <div class="szkic">{DRUT}{SZK[0]}</div>
  <div class="szkic">{DRUT}{SZK[1]}</div>
</section>

{OMNIE}

<footer class="kontakt" id="kontakt">
  <div class="dane">
    {h2k}
    {tel}
    <div class="prawa">{link}{LEGAL}</div>
  </div>
  <div class="koniec"><div>
    <picture><source media="(max-width:860px)" srcset="img/koniec-m.webp?{W}" width="1100" height="1320"><img src="img/koniec.webp?{W}" width="2880" height="1270" loading="lazy" alt="Gotowy ceglany mur z jednym pustym miejscem"></picture>
    {MIEJ}
  </div></div>
</footer>''',OMNIE_CSS+'''
.links a,.lang,.nav .line{display:block;font-size:16px;line-height:24px;padding:6px 0 5px;border-bottom:1px solid transparent}.nav .line{border-color:var(--acc)}
.nav{gap:36px}.logo{margin-right:clamp(4px,4.6vw,84px)}
.omnie{align-items:center}.omnie>div{padding-top:0}body{font-size:clamp(17px,1.2vw,20px)}.start{overflow:hidden}
h1{font-size:clamp(32px,3.3vw,60px);letter-spacing:-.035em}h2{font-size:clamp(28px,2.75vw,46px);letter-spacing:-.03em}
.start-tekst{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;padding:clamp(34px,4.2vw,76px) var(--pad) clamp(10px,1vw,20px)}
.start-tekst>div{flex:none;display:flex;align-items:center;gap:34px;padding-bottom:8px}::selection{background:var(--acc);color:#fff}
.nav a[aria-current]{color:var(--acc);border-color:var(--acc)}
.nav::after{content:"";position:absolute;inset:auto 0 0;height:1px;background:rgba(20,20,19,.14);opacity:0}.nav.jedzie::after{opacity:1}
.fakt{max-width:27ch;color:#30302e;line-height:1.45}
.start img{width:100%;height:auto}
/* caly mur z urzadzeniami miesci sie na pierwszym ekranie: w niskim oknie jest wezszy, a szkic z lewej i tak zanika */
@media (min-width:861px){.start-tekst{padding-top:clamp(24px,min(4.2vw,5.4svh),76px)}.mur{width:clamp(70vw,(100svh - 64px - max(7.6vw,var(--fh,70px)) - min(4.2vw,5.4svh) - 1vw)*2.2,100%);margin-left:auto}.mur img{-webkit-mask:linear-gradient(90deg,transparent,#000 24%);mask:linear-gradient(90deg,transparent,#000 24%)}}
/* urzadzenia w murze prowadza do uslug; ramka i podpis leza w plaszczyznie muru */
.mur{position:relative;container-type:inline-size}.u{position:absolute;width:var(--uw,16.2%);height:var(--uh,15.6%);border-radius:.8vw;transform:matrix(1,.042,0,1,0,0);outline:2px solid transparent;outline-offset:4px}
.u:hover,.u:focus-visible{outline-color:var(--bg);border-radius:.8vw}.u span{position:absolute;left:.3cqw;top:calc(100% + max(9px,.7cqw));color:var(--bg);font-weight:600;font-size:clamp(14px,1.35cqw,21px);line-height:1.3;white-space:nowrap;border-bottom:1px solid transparent}.u:hover span,.u:focus-visible span{border-color:var(--bg)}
.u-glos{left:58%;top:26.6%}.u-kamera{left:78.8%;top:42.8%}.u-sklep{left:47.6%;top:54.5%}.u-teren{left:68.4%;top:70.8%}.u-teren span,.u-kamera span{top:auto;bottom:calc(100% + max(4px,.5cqw))}
/* piec krokow stoi pod murem: od szkicu do gotowej sciany */
.proces{padding:0 var(--pad);margin-top:-3.8vw;position:relative}
.proces ol{list-style:none;padding:0;counter-reset:k;display:grid;grid-template-columns:repeat(5,1fr);gap:28px;margin-top:clamp(20px,2.2vw,36px);border-top:1px solid rgba(20,20,19,.25)}
.proces li{counter-increment:k;padding:20px 0 0;position:relative}.proces li::before{content:"";position:absolute;left:0;top:-7px;width:24px;height:13px;border:1.5px solid var(--acc);border-radius:2px;background:linear-gradient(var(--acc),var(--acc)) 0 0/var(--f) 100% no-repeat var(--bg)}
.proces li:nth-child(1){--f:0%}.proces li:nth-child(2){--f:25%}.proces li:nth-child(3){--f:55%}.proces li:nth-child(4),.proces li:nth-child(5){--f:100%}
.proces li:nth-child(5)::after{content:"";position:absolute;left:28px;top:-7px;width:24px;height:13px;border:1.5px solid var(--acc);border-radius:2px;background:var(--bg)}
.proces li p{color:var(--dim);margin-top:6px;line-height:1.5}
.proces h3::before{content:counter(k);color:var(--acc);margin-right:12px;font-variant-numeric:tabular-nums}
/* uslugi: jedna granica --x przez cala sekcje, z lewej rysunek, z prawej gotowe; --c to miejsce ciecia w obrazie */
.uslugi{--x:64vw;--u:102vw;margin-top:clamp(56px,5.4vw,100px);background:linear-gradient(90deg,transparent var(--x),var(--alt) var(--x));overflow:hidden;padding-bottom:1vw}
.granica{display:flex;padding-top:22px;font-weight:600}.granica span:first-child{width:var(--x);text-align:right;padding-right:18px;color:var(--acc)}.granica span:last-child{padding-left:18px}
.para{--w:calc(var(--s)*var(--u));position:relative;margin-bottom:3.4vw;scroll-margin-top:max(-10px,calc((100px - 6vw)*-1))}.para:last-child{margin-bottom:0}
#kamery{scroll-margin-top:52px}      /* zeby bylo widac podpisy granicy */
.rys img{width:var(--w);height:auto;max-width:none;margin-left:calc(var(--x) - var(--c)*var(--w))}
.para .tekst{position:absolute;left:var(--pad);top:44%;transform:translateY(-50%);width:min(30vw,440px)}
.para .tekst p{margin-top:14px;color:#30302e;max-width:34ch}.para .line{margin-top:22px}
.przyg{display:grid;grid-template-columns:26fr 37fr 37fr;gap:clamp(16px,1.6vw,28px);padding:clamp(64px,6.4vw,120px) var(--pad) clamp(72px,7vw,130px);align-items:center}
.przyg h2{padding-top:20px}
.szkic{position:relative;height:100%;display:flex;flex-direction:column;justify-content:center;padding:52px 60px 34px 40px}.szkic p{color:var(--dim);margin-top:6px;max-width:40ch}.szkic h3,.szkic p{position:relative}
.drut{position:absolute;inset:0;width:100%;height:100%;overflow:visible;fill:none;stroke:var(--acc);stroke-width:1.75}.drut rect{width:calc(100% - 29px);height:calc(100% - 21px);rx:11px}.tyl{stroke:#D9B09D;stroke-width:1.4}
/* koniec: mur gotowy, zostalo jedno miejsce; napis lezy w plaszczyznie muru.
   Calosc miesci sie pod menu w jednym ekranie (mur jest przycinany od dolu), wiec na samym dole strony zawsze widac numer */
.kontakt{overflow:hidden;display:flex;flex-direction:column;max-height:max(calc(100svh - 64px),300px);scroll-margin-top:-12px;margin-top:clamp(60px,6vw,110px);padding-top:clamp(16px,3.4svh,44px)}.dane{flex:none}
.dane{padding:0 var(--pad);display:grid;grid-template-columns:1fr auto;align-items:end;column-gap:40px}.dane h2{grid-column:1/-1}
.tel{font-size:clamp(50px,min(10.4vw,21svh),200px);margin:8px 0 0 -.045em;justify-self:start}.tel{font-weight:500;letter-spacing:-.055em}.tel:hover{color:var(--acc)}.prawa{padding-bottom:1.1vw}
.koniec{flex:0 1 auto;min-height:0;overflow:hidden;margin-top:clamp(10px,1.6vw,30px)}.koniec>div{position:relative}.koniec img{width:100%;height:auto}
.koniec a{position:absolute;left:66.6%;width:17%;top:36.4%;height:21%;display:flex;align-items:center;font-weight:500;font-size:clamp(15px,1.75vw,33px);line-height:1.2;letter-spacing:-.025em;transform:matrix(.98,.044,0,1,0,0);text-wrap:balance}.koniec a:hover{color:var(--acc)}.koniec a:focus-visible{outline-offset:-4px}
.legal{margin-top:16px}

@media (max-width:1320px){.start{--fh:128px}.start-tekst>div{flex-direction:column;align-items:flex-start;gap:18px}}
@media (max-width:1240px){.dane{grid-template-columns:1fr}.prawa{padding:18px 0 0}}
@media (max-width:1080px){h2{font-size:26px}.links .waskie{display:none}.para .tekst{width:31vw}.para .tekst p{font-size:16px;line-height:1.5}}
@media (max-width:860px){
  '''+NAV_M+'''
  .start-tekst{display:block;padding:30px 20px 0}.start-tekst>div{gap:18px;padding:20px 0 0;flex-direction:row-reverse;justify-content:flex-end;align-items:center}.fakt{max-width:none;font-size:15px;line-height:1.35}.start .pill{flex:none;padding-inline:clamp(14px,5.6vw,22px)}.pill{padding:12px 22px 13px}
  .start picture{display:block;margin-top:14px}
  .proces{padding:0 20px;margin-top:-10px}.proces ol{grid-template-columns:1fr;gap:0;border-top:0;margin-top:14px}.proces li{padding:16px 0 18px 38px;border-top:1px solid rgba(20,20,19,.2)}.proces li::before,.proces li:nth-child(5)::after{top:23px}.proces li:nth-child(5)::after{left:0;top:39px}
  .uslugi{--x:46vw;--u:168vw;margin-top:64px;background:none;padding:0}
  .granica,.rys{background:linear-gradient(90deg,transparent var(--x),var(--alt) var(--x))}.granica{padding-top:16px;font-size:15px}.granica span:first-child{padding-right:12px}.granica span:last-child{padding-left:12px}
  
  .u{border-radius:2vw}.u:hover,.u:focus-visible{border-radius:2vw}.u-kamera{left:61%;top:35.2%;--uw:36%;--uh:13.6%}.u-sklep{left:51%;top:61%;--uw:35.5%;--uh:13.4%}.u-glos,.u-teren{display:none}
  .para,.para:last-child{margin-bottom:52px;scroll-margin-top:0}.rys{overflow:hidden}.para .tekst{position:static;transform:none;width:auto;padding:22px 20px 0}.para .tekst p{margin-top:10px;max-width:none}.para .line{margin-top:16px}
  .przyg{grid-template-columns:1fr;padding:28px 20px 72px;gap:18px}.przyg h2{padding:0}.szkic{padding:46px 46px 28px 46px}.szkic p{text-wrap:wrap}
  '''+OMNIE_M+'''
  .dane h2{font-size:min(28px,6.9vw)}.kontakt{scroll-margin-top:-6px;max-height:max(calc(100svh - 56px),300px);margin-top:48px;padding-top:20px}.dane{padding:0 20px}.tel{font-size:min(16.6vw,21svh,90px);margin:10px 0 0 -.03em}.prawa{padding-top:14px}.dane .linki{display:flex;flex-flow:row wrap;gap:10px 24px}.dane .linki a:first-child{margin-right:calc(100% - 270px)}
  .koniec{margin-top:18px}.koniec a{left:47.4%;width:37%;top:29.6%;height:16.5%;font-size:min(4.7vw,30px);transform:matrix(.97,.049,0,1,0,0)}.legal{margin-top:14px}
}''')

os.remove('../michal/v12/img/glina.webp')

# ---------------------------------------------------------------- szczegoly na koniec: menu w kolejnosci strony, opisy po angielsku, spojniki
f='../michal/v12/index.html'; h=open(f).read()
m=re.search(r'<div class="links">\n(.*?)\n  </div>',h,re.S); L=m.group(1).split('\n'); by={re.search('#([a-z-]+)',l).group(1):l for l in L}
for i in('proces','o-mnie'): by[i]=by[i].replace('<a ','<a class="waskie" ')
h=h.replace(m.group(1),'\n'.join(by[i] for i in('proces','kamery','platnosci','teren','glos','o-mnie')))
ALT_EN={'Ceglany mur: z lewej':'A brick wall: outlines of bricks on the left, a finished wall with devices on the right','Smart kamera':'Smart camera: sketch on the left, finished device on the right','Okno sklepu':'Online shop window with an order and payment: sketch on the left, finished device on the right','Model 3D zamku':'3D model of the castle in Ratno Dolne in a display case: sketch on the left, finished device on the right','Głośnik':'Voice assistant speaker: sketch on the left, finished device on the right','Michał Skóra przy':'Michał Skóra at his desk','Gotowy ceglany':'A finished brick wall with one empty spot'}
for p,e in ALT_EN.items(): h,n=re.subn(r'(alt="'+p+r'[^"]*")',r'\1 data-en-alt="'+e+'"',h); assert n==1,(p,n)
N='\u00a0'
def klej(t,dlugie):       # krotkie slowa nie zostaja na koncu wiersza
    w='a|i|o|u|w|z|A|I|O|U|W|Z'+('|na|do|od|ze|po|np.|m.in.|Pi|to|of|at|on|To|This' if dlugie else '')
    for _ in 1,2: t=re.sub(r'(?<![\w\u00a0])('+w.replace('.','\\.')+r') (?=\S)',lambda k:k.group(1)+N,t)
    return re.sub(r'(\d+) (godzin|hours|kg|lat|years)',r'\1'+N+r'\2',t).replace('złożony ze'+N,'złożony'+N+'ze'+N)
h=re.sub(r'<(p|h3)( [^>]*?data-en=")([^"]*)("[^>]*>)([^<]*)<',lambda k:f'<{k[1]}{k[2]}{klej(k[3],k[1]=="p")}{k[4]}{klej(k[5],k[1]=="p")}<',h)
for a,b in(('data-en="From idea to deployment">Od pomysłu do wdrożenia','data-en="How I work">Jak pracuję'),('Działający, żebyś zobaczył kierunek.','Działający, żeby było widać kierunek.')): assert h.count(a)==1,a; h=h.replace(a,b)
open(f,'w').write(h); shutil.copy('app12.js','../michal/v12/app.js')
open('../michal/v12/styles.css','a').write('''@media (max-width:375px){.start .fakt{font-size:14px}.start-tekst>div{gap:14px}}
''')
