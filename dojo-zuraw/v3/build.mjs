// Składa sekcję „Aplikacja” dla zurawdojo.com w JEDEN tag do wklejenia w widżet HTML Elementora:
//   <div id="aplikacja" class="zuraw-app-promo"><script>…</script></div>
// Skrypt robi w tym divie shadow DOM (style strony i sekcji się nie mieszają), a zrzuty apki i film
// są w środku jako data: URI – nic nie trzeba wgrywać do biblioteki mediów.
// Użycie: node dojo-zuraw/v3/build.mjs   → zuraw-app-promo.html (sekcja), zuraw-app-popup.html (pop-up)
//                                          + podglądy index.html i popup.html
// Zrzuty: assets/*.jpg (600 px szer., z v2/img/app), film: assets/uchi-uke-1.mp4 (432 px, bez dźwięku).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const dir = dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(join(dir, f), 'utf8');
const MIME = { jpg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4' };
const A = {};
for (const f of readdirSync(join(dir, 'assets')).sort()) {
  const ext = f.split('.').pop();
  if (MIME[ext]) A[f] = `data:${MIME[ext]};base64,${readFileSync(join(dir, 'assets', f)).toString('base64')}`;
}
// "</" w napisach JS zamieniamy na "<\/", żeby nic nie zamknęło <script> przed czasem
const str = (v) => JSON.stringify(v).replace(/<\//g, '<\\/');
const markup = `<style>${read('src/promo.css')}</style>${read('src/promo.html')}`;
const js = read('src/promo.js');
if (/<\/script/i.test(js)) throw new Error('promo.js nie może zawierać </script');

const script = `(function () {
// Żuraw Dojo – sekcja „Aplikacja” (animacja apki). Źródło: webpages-pocs/dojo-zuraw/v3/src
var host = document.currentScript && document.currentScript.parentElement;
if (!host || !host.classList.contains('zuraw-app-promo')) host = Array.prototype.find.call(document.querySelectorAll('.zuraw-app-promo'), function (e) { return !e.shadowRoot; });
if (!host || host.shadowRoot || !host.attachShadow) return;
var root = host.attachShadow({ mode: 'open' });
root.innerHTML = ${str(markup)};
var A = ${str(A)};
${js}
})();`;

const tag = `<div id="aplikacja" class="zuraw-app-promo" data-phone="left"><script>\n${script}\n</script></div>\n`;
writeFileSync(join(dir, 'zuraw-app-promo.html'), tag);
// ten sam kod w wersji do pop-upu Elementora (zwarty układ, mieści się w oknie)
const popupTag = `<div class="zuraw-app-promo" data-variant="popup" data-phone="left"><script>\n${script}\n</script></div>\n`;
writeFileSync(join(dir, 'zuraw-app-popup.html'), popupTag);
writeFileSync(join(dir, 'popup.html'), read('src/preview-popup.html').replace('@@TAG@@', () => popupTag));
// podgląd: udawane otoczenie strony z wklejonym tagiem (dokładnie tak, jak w widżecie HTML)
writeFileSync(join(dir, 'index.html'), read('src/preview.html').replace('@@TAG@@', () => tag));
const kb = (n) => (n / 1024).toFixed(0) + ' KB';
console.log('zuraw-app-promo.html:', kb(Buffer.byteLength(tag)), '(gzip', kb(gzipSync(tag).length) + ')');
