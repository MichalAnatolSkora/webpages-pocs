# sklada v12 (teksty z v10); wspolne czesci bierze z gen13.py
g=open('gen13.py').read(); exec(g[:g.index('# ------------------------------------------------------------------ v11 WIEZA')]); 
import json
W='6'; stopka=re.sub(r'app\.js\?\d+',f'app.js?{W}',stopka); baza=re.sub(r'webp\?\d+',f'webp?{W}',baza)
IM={'kamera':(1185,.545),'sklep':(1172,.47),'teren':(1187,.365),'glos':(1246,.5)}
usl=''.join(f'''
  <article class="para" id="{a}" style="--c:{IM[k][1]}">
    <div class="rys"><img src="img/{k}.webp?{W}" srcset="img/{k}-s.webp?{W} 960w, img/{k}.webp?{W} 1960w" sizes="(max-width:860px) 112vw, 66vw" width="1960" height="{IM[k][0]}" loading="lazy" alt="{ALT[k]}: z lewej szkic, z prawej gotowe urządzenie"></div>
    <div class="tekst">
      {T[a]}
    </div>
  </article>''' for a,k in ID)
# obrys cegly jak w murze u gory strony: przod, tyl i cztery krawedzie w glab
DRUT='<svg class="drut" aria-hidden="true"><g class="tyl"><rect x="28" y="1"/><path d="M4 23 32 4"/><svg x="100%" overflow="visible"><path d="M-32 23-4 4"/></svg><svg y="100%" overflow="visible"><path d="M4-4 32-23"/></svg><svg x="100%" y="100%" overflow="visible"><path d="M-32-4-4-23"/></svg></g><rect x="1" y="20"/></svg>'
KON2=KON; tel=re.search(r'<a class="tel".*?</a>',KON,re.S).group(0); h2k=re.search(r'<h2.*?</h2>',KON,re.S).group(0); link=re.search(r'<div class="linki">.*?</div>',KON,re.S).group(0)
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
    {link}
  </div>
  <div class="koniec">
    <picture><source media="(max-width:860px)" srcset="img/koniec-m.webp?{W}" width="1100" height="1320"><img src="img/koniec.webp?{W}" width="2880" height="1270" loading="lazy" alt="Gotowy ceglany mur z jednym pustym miejscem"></picture>
    {MIEJ}
  </div>
  {LEGAL}
</footer>''',OMNIE_CSS+'''
.start{overflow:hidden}
h1{font-size:clamp(33px,3.55vw,64px)}
.start-tekst{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;padding:clamp(34px,4.2vw,76px) var(--pad) clamp(10px,1vw,20px)}
.start-tekst>div{flex:none;display:flex;align-items:center;gap:34px;padding-bottom:8px}.fakt{max-width:24ch;color:#30302e;line-height:1.45}
.start img{width:100%;height:auto}
/* piec krokow stoi pod murem: od szkicu do gotowej sciany */
.proces{padding:0 var(--pad);margin-top:-5vw;position:relative}
.proces ol{list-style:none;padding:0;counter-reset:k;display:grid;grid-template-columns:repeat(5,1fr);gap:28px;margin-top:clamp(20px,2.2vw,36px);border-top:1px solid rgba(20,20,19,.25)}
.proces li{counter-increment:k;padding:20px 0 0;position:relative}.proces li::before{content:"";position:absolute;left:0;top:-7px;width:24px;height:13px;border:1.5px solid var(--acc);border-radius:2px;background:linear-gradient(var(--acc),var(--acc)) 0 0/var(--f) 100% no-repeat var(--bg)}
.proces li:nth-child(1){--f:0%}.proces li:nth-child(2){--f:25%}.proces li:nth-child(3){--f:55%}.proces li:nth-child(4),.proces li:nth-child(5){--f:100%}
.proces li p{color:var(--dim);margin-top:6px;line-height:1.5}
.proces h3::before{content:counter(k);color:var(--acc);margin-right:12px;font-variant-numeric:tabular-nums}
/* uslugi: jedna granica --x przez cala sekcje, z lewej rysunek, z prawej gotowe; --c to miejsce ciecia w obrazie */
.uslugi{--x:64vw;--w:66vw;margin-top:clamp(64px,6.4vw,120px);background:linear-gradient(90deg,transparent var(--x),var(--alt) var(--x));overflow:hidden;padding-bottom:2vw}
.granica{display:flex;padding-top:22px;font-weight:600}.granica span:first-child{width:var(--x);text-align:right;padding-right:18px;color:var(--acc)}.granica span:last-child{padding-left:18px}
.para{position:relative;margin-bottom:-4.5vw;scroll-margin-top:-2vw}.para:last-child{margin-bottom:0}
.rys img{width:var(--w);height:auto;max-width:none;margin-left:calc(var(--x) - var(--c)*var(--w))}
.para .tekst{position:absolute;left:var(--pad);top:52%;transform:translateY(-50%);width:min(30vw,440px)}
.para .tekst p{margin-top:14px;color:#30302e;max-width:34ch}.para .line{margin-top:22px}
.przyg{display:grid;grid-template-columns:26fr 37fr 37fr;gap:clamp(16px,1.6vw,28px);padding:clamp(80px,8vw,140px) var(--pad)}
.przyg h2{align-self:end;padding-bottom:clamp(24px,2.4vw,40px)}
.szkic{position:relative;min-height:clamp(200px,17vw,280px);display:flex;flex-direction:column;justify-content:flex-end;padding:44px 56px 46px 52px}.szkic p{color:var(--dim);margin-top:6px;max-width:40ch}.szkic h3,.szkic p{position:relative}
.drut{position:absolute;inset:0;width:100%;height:100%;overflow:visible;fill:none;stroke:var(--acc);stroke-width:1.75}.drut rect{width:calc(100% - 29px);height:calc(100% - 21px);rx:11px}.tyl{stroke:#D9B09D;stroke-width:1.4}
/* koniec: mur gotowy, zostalo jedno miejsce; napis lezy w plaszczyznie muru */
.kontakt{overflow:hidden;scroll-margin-top:-5vw;padding-top:clamp(90px,9vw,160px)}
.dane{padding:0 var(--pad);display:grid;grid-template-columns:1fr auto;align-items:end;column-gap:40px}.dane h2{grid-column:1/-1}
.tel{font-size:clamp(50px,10.4vw,200px);margin:8px 0 0 -.045em;justify-self:start}.tel:hover{color:var(--acc)}.dane .linki{padding-bottom:1.3vw}
.koniec{position:relative;margin-top:clamp(10px,1.6vw,30px)}.koniec img{width:100%;height:auto}
.koniec p{position:absolute;left:66.6%;width:17%;top:36.4%;height:21%;display:flex;align-items:center;font:600 clamp(15px,1.75vw,33px)/1.2 'Source Serif 4',Georgia,serif;letter-spacing:-.01em;transform:matrix(.98,.044,0,1,0,0);text-wrap:balance}
.legal{padding:0 var(--pad) 28px;margin-top:-3vw;position:relative}

@media (max-width:1320px){.start-tekst>div{flex-direction:column;align-items:flex-start;gap:18px}}
@media (max-width:1080px){h2{font-size:26px}.links a:nth-child(n+5){display:none}.para .tekst{width:31vw}.para .tekst p{font-size:16px;line-height:1.5}.dane{grid-template-columns:1fr}.dane .linki{padding:22px 0 0}}
@media (max-width:860px){
  '''+NAV_M+'''
  .start-tekst{display:block;padding:30px 20px 0}.start-tekst>div{gap:20px;padding:20px 0 0;flex-direction:column-reverse}.fakt{max-width:none}.pill{padding:12px 22px 13px}
  .start picture{display:block;margin-top:14px}
  .proces{padding:0 20px;margin-top:-10px}.proces ol{grid-template-columns:1fr;gap:0;border-top:0;margin-top:14px}.proces li{padding:16px 0 18px 38px;border-top:1px solid rgba(20,20,19,.2)}.proces li::before{top:23px}
  .uslugi{--x:46vw;--w:112vw;margin-top:64px;background:none;padding:0}#teren{--w:104vw}
  .granica,.rys{background:linear-gradient(90deg,transparent var(--x),var(--alt) var(--x))}.granica{padding-top:16px;font-size:15px}.granica span:first-child{padding-right:12px}.granica span:last-child{padding-left:12px}
  .para,.para:last-child{margin-bottom:44px;scroll-margin-top:0}.rys{overflow:hidden}.para .tekst{position:static;transform:none;width:auto;padding:22px 20px 0}.para .tekst p{margin-top:10px;max-width:none}.para .line{margin-top:16px}
  .przyg{grid-template-columns:1fr;padding:28px 20px 72px;gap:18px}.przyg h2{padding:0}.szkic{min-height:0;padding:48px 48px 42px 46px}
  '''+OMNIE_M+'''
  .kontakt{padding-top:72px;scroll-margin-top:-20px}.dane{padding:0 20px}.tel{font-size:min(16.6vw,90px);margin:10px 0 0 -.03em}.dane .linki{padding-top:20px}
  .koniec{margin-top:26px}.koniec p{left:47.4%;width:37%;top:29.6%;height:16.5%;font-size:min(4.7vw,30px);transform:matrix(.97,.049,0,1,0,0)}.legal{padding:0 20px 26px;margin-top:-4vw}
}''')

os.remove('../michal/v12/img/glina.webp')
