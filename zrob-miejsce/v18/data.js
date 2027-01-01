/* Zrób Miejsce v18: treść. Produkty, ceny, terminy i opinie są przykładowe. */
const TYPES = { ebook: 'E-book', checklista: 'Checklista', poradnik: 'Poradnik', spotkanie: 'Spotkanie', bon: 'Prezent' };
const PRODUCTS = [
  { slug: 'jedna-szuflada', type: 'ebook', color: 'yellow', price: 39, title: 'Zacznij od jednej szuflady', sub: 'Plan na pierwszy tydzień porządków', file: '48 stron, PDF',
    desc: 'Krok po kroku przez pierwszą szufladę, szafkę i półkę. Bez wielkiego sprzątania na raz.',
    inside: ['7 dni, po 15 minut dziennie', 'Jak zdecydować, co zostaje, a co znajdzie nowy dom', 'Proste systemy, które da się utrzymać', 'Checklista do wydruku'] },
  { slug: 'kuchnia', type: 'ebook', color: 'navy', price: 49, title: 'Kuchnia, która pracuje dla Ciebie', sub: 'Organizacja kuchni i spiżarni', file: '64 strony, PDF',
    desc: 'Strefy, zapasy i szafki ułożone tak, żeby gotowanie szło szybciej, a zakupy się nie dublowały.',
    inside: ['Podział kuchni na strefy', 'Spiżarnia i zapasy bez marnowania', 'Co warto kupić, a czego nie trzeba', 'Plan na jeden weekend'] },
  { slug: 'szafa', type: 'ebook', color: 'pink', price: 49, title: 'Szafa bez „nie mam co włożyć”', sub: 'Garderoba krok po kroku', file: '56 stron, PDF',
    desc: 'Jak przejrzeć ubrania bez wyrzutów sumienia i ułożyć szafę, w której wszystko widać.',
    inside: ['Selekcja w czterech krokach', 'Składanie i wieszanie, które ma sens', 'Pudełka na rzeczy sezonowe', 'Co zrobić z ubraniami, które odchodzą'] },
  { slug: '15-minut', type: 'checklista', color: 'cream', price: 19, title: '15 minut dziennie', sub: 'Checklista na 30 dni', file: '30 kart do druku, PDF',
    desc: 'Codziennie jedno małe zadanie. Po trochę, systematycznie, bez zrywów.',
    inside: ['30 zadań po 15 minut', 'Karta postępów na lodówkę', 'Wersja do druku i na telefon'] },
  { slug: 'przeprowadzka', type: 'checklista', color: 'navy', price: 19, title: 'Przeprowadzka bez chaosu', sub: 'Checklista na 6 tygodni', file: '12 stron, PDF',
    desc: 'Co zrobić tydzień po tygodniu, żeby w nowym mieszkaniu od pierwszego dnia wszystko miało swoje miejsce.',
    inside: ['Plan na sześć tygodni', 'Opisy kartonów do wydruku', 'Lista rzeczy na pierwszą noc'] },
  { slug: 'swieta', type: 'checklista', color: 'pink', price: 15, title: 'Odgracanie przed świętami', sub: 'Checklista na grudzień', file: '8 stron, PDF',
    desc: 'Zanim przyjadą goście: kuchnia, przedpokój i jedna szafa na prezenty. Bez maratonu w Wigilię.',
    inside: ['Plan na trzy tygodnie', 'Lista „co wynieść przed świętami”', 'Miejsce na prezenty i ozdoby'] },
  { slug: 'body-doubling', type: 'poradnik', color: 'cream', price: 29, title: 'Body doubling w domu', sub: 'Jak sprzątać we dwoje, także online', file: '24 strony, PDF',
    desc: 'Czym jest body doubling, dlaczego działa i jak umówić się na wspólne porządki z kimś bliskim albo przez internet.',
    inside: ['Jak to działa i dla kogo jest', 'Przebieg pierwszej sesji', 'Zasady, które pomagają nie przerywać'] },
  { slug: 'adhd', type: 'poradnik', color: 'yellow', price: 29, title: 'Porządek przy ADHD', sub: 'Małe kroki zamiast wielkich planów', file: '32 strony, PDF',
    desc: 'Systemy, które wybaczają gorsze dni: rzeczy na widoku, krótkie zadania i mniej decyzji.',
    inside: ['Dlaczego wielkie plany nie działają', 'Rzeczy na widoku zamiast szuflad bez dna', 'Jak wrócić po przerwie'] },
  { slug: 'miejsce-na-rozmowe', type: 'spotkanie', color: 'navy', price: 60, title: 'Miejsce na rozmowę', sub: 'Bałagan bez tabu', file: '',
    time: '18:00–20:00', place: 'Wrocław, Nadodrze (dokładny adres w bilecie)',
    dates: [{ d: '2026-12-11', left: 5, of: 12 }, { d: '2027-01-15', left: 12, of: 12 }, { d: '2027-02-12', left: 12, of: 12 }],
    desc: 'Cykliczne spotkanie w małej grupie. Rozmawiamy o bałaganie bez wstydu, wymieniamy się sposobami i każda osoba wychodzi z jednym małym zadaniem na tydzień.',
    inside: ['Prowadzi Agnieszka Stojanowska', 'Do 12 osób', 'Herbata i coś słodkiego', 'Jedno małe zadanie na tydzień', 'Bez oceniania'] },
  { slug: 'bon', type: 'bon', color: 'pink', price: 220, title: 'Bon podarunkowy', sub: 'Na wspólne robienie miejsca', file: 'PDF do wydruku, ważny 12 miesięcy',
    amounts: [[220, 'jedna szuflada, szafka albo półka'], [450, 'pół dnia wspólnej pracy'], [650, 'jedno pomieszczenie od A do Z']],
    desc: 'Prezent dla kogoś, kto od dawna mówi „muszę wreszcie ogarnąć szafę”. Bon dostaniesz na maila od razu po płatności. Możesz go wydrukować albo wysłać dalej.',
    inside: ['Ważny 12 miesięcy', 'Termin osoba obdarowana ustala ze mną', 'Działa też na body doubling i konsultację online'] },
];

// test
const KINDS = {
  zapas: {
    name: 'Na wszelki wypadek',
    short: 'Trzymasz rzeczy, bo kiedyś mogą się przydać. Zapasy rosną po cichu.',
    desc: 'Zatrzymujesz rzeczy, bo kiedyś mogą się przydać. To rozsądny odruch, tylko zapasy zajmują miejsce, w którym mogłoby toczyć się Twoje życie.',
    tips: ['Daj każdej kategorii limit: jedno pudełko na kable, jedna torba na torby.', 'Trzymaj zapasy w jednym miejscu, żeby widzieć, ile już masz.', 'Jeśli coś łatwo pożyczyć albo tanio kupić, możesz to spokojnie oddać.'],
    svc: { name: 'Jedno pomieszczenie', text: 'Razem przejrzymy zapasy i ustalimy, ile czego naprawdę potrzebujesz.', price: 'od 120 zł/h', href: '#oferta/dom' },
    product: 'jedna-szuflada',
  },
  sentyment: {
    name: 'Z sentymentem',
    short: 'Rzeczy niosą wspomnienia, więc każda decyzja waży.',
    desc: 'Rzeczy niosą dla Ciebie historie, więc każda decyzja waży więcej niż sam przedmiot. To nic złego. Wspomnienia potrzebują po prostu jednego, dobrego miejsca.',
    tips: ['Wybierz jedno pudło na pamiątki i trzymaj w nim to, co najważniejsze.', 'Zrób zdjęcie rzeczy, którą chcesz pamiętać, ale nie musisz mieć.', 'Zacznij od miejsc bez historii: łazienki, kuchni, szuflady z kablami.'],
    svc: { name: 'Jedna szuflada', text: 'Spokojny start razem ze mną, bez pośpiechu i bez wyrzucania na siłę.', price: 'od 120 zł/h', href: '#oferta/dom' },
    product: 'miejsce-na-rozmowe',
  },
  pozniej: {
    name: 'Na później',
    short: 'Wiesz, co zrobić, tylko start zawsze wypada jutro.',
    desc: 'Wiesz, co zrobić, tylko start zawsze wypada jutro. Kupki „do decyzji” rosną po cichu, a każda kolejna przytłacza bardziej niż poprzednia.',
    tips: ['Nastaw minutnik na 15 minut i zrób tylko jedną półkę.', 'Przeglądaj kupkę „do decyzji” raz w tygodniu, o stałej porze.', 'Umów się z kimś na wspólne porządki. Przy drugiej osobie łatwiej zacząć.'],
    svc: { name: 'Body doubling', text: 'Działasz Ty, a ja jestem obok, przez wideo albo u Ciebie. Łatwiej zacząć i nie przerwać.', price: 'od 120 zł/h', href: '#oferta/online' },
    product: '15-minut',
  },
  bieg: {
    name: 'W biegu',
    short: 'Rzeczy lądują tam, gdzie akurat stoisz, bo nie mają swojego miejsca.',
    desc: 'Masz dużo na głowie, a dom ledwo nadąża. Rzeczy lądują tam, gdzie akurat stoisz, bo nie mają swojego, oczywistego miejsca.',
    tips: ['Zrób przy drzwiach stałe miejsce na klucze, torbę i pocztę.', 'Wieczorem daj sobie 10 minut: wszystko wraca na swoje miejsce.', 'Zacznij od blatów. Mniej rzeczy na wierzchu to mniej odkładania.'],
    svc: { name: 'Konsultacja online', text: 'W 45 minut ułożymy plan dla Twojego domu, który zrobisz w swoim tempie.', price: 'od 120 zł/h', href: '#oferta/online' },
    product: 'kuchnia',
  },
};
const QUESTIONS = [
  ['Masz wolne popołudnie i bałagan w szafie. Co robisz?', [
    ['bieg', 'Jakie wolne popołudnie?'],
    ['pozniej', 'Zabieram się za to… zaraz po kawie, praniu i jednym telefonie'],
    ['sentyment', 'Wyciągam wszystko i utykam przy pierwszym pudle ze zdjęciami'],
    ['zapas', 'Przekładam rzeczy z kąta w kąt, ale nic nie oddaję, bo się przyda'],
  ]],
  ['Co najtrudniej Ci oddać?', [
    ['sentyment', 'Prezenty i pamiątki, nawet te nietrafione'],
    ['zapas', 'Kable, słoiki i pudełka. Przecież się przydadzą'],
    ['pozniej', 'Wszystko, o czym mam zdecydować „kiedyś”'],
    ['bieg', 'Nic, tylko nigdy nie mam kiedy tego wywieźć'],
  ]],
  ['Gdzie u Ciebie rośnie największa kupka?', [
    ['zapas', 'W piwnicy i na pawlaczu, na zapas'],
    ['bieg', 'Przy drzwiach: torby, klucze i poczta'],
    ['sentyment', 'W szufladzie z kartkami, biletami i pamiątkami'],
    ['pozniej', 'Na krześle w sypialni'],
  ]],
  ['Ktoś bliski mówi: „oddaj to, nie używasz tego od lat”. A Ty?', [
    ['pozniej', 'Masz rację, oddam w przyszłym tygodniu'],
    ['sentyment', 'Ale to jeszcze po babci…'],
    ['bieg', 'Zgoda, tylko kiedy mam to zawieźć?'],
    ['zapas', 'A jak będę tego potrzebować?'],
  ]],
  ['Co mówią o Twoim domu bliscy?', [
    ['bieg', 'Że rzadko Cię w nim zastają'],
    ['zapas', 'Że w razie apokalipsy przetrwamy u Ciebie'],
    ['pozniej', 'Że wszystko jest tu „w trakcie”'],
    ['sentyment', 'Że to muzeum rodzinnych historii'],
  ]],
  ['Co by Ci teraz najbardziej pomogło?', [
    ['sentyment', 'Ktoś, kto pomoże wybrać, co zatrzymać'],
    ['bieg', 'System, który działa, nawet kiedy nie mam czasu'],
    ['zapas', 'Jasna zasada, ile czego trzymać'],
    ['pozniej', 'Ktoś obok, kiedy wreszcie się za to zabieram'],
  ]],
];

// oferta: cztery drogi, teksty i ceny z notatki Agnieszki
const WAYS = [
  { id: 'dom', name: 'W domu', short: 'Porządek, który ułatwia codzienność.', title: 'Nie wiesz, <br>od czego zacząć?', note: 'Zacznijmy razem!',
    lead: 'Pomogę Ci uporządkować przestrzeń, pozbyć się nadmiaru i stworzyć prosty system, który ułatwi codzienność.',
    ask: '', price: 'Usługi od <b>120 zł/h</b>', cta: ['#kontakt', 'Umów bezpłatną konsultację'],
    tiles: [['plan', 'Zamieniamy chaos w plan'], ['pudlo', 'Porządkujemy i ograniczamy nadmiar'], ['ok', 'Pomagam w decyzjach', 'Co zostaje, a co nie.'], ['szuflada', 'Tworzymy proste rozwiązania'], ['ludzie', 'Działamy razem', 'Bez presji.']],
    things: ['sweter', 'koszulki', 'skarpetki', 'recznik', 'jeansy', 'kubek'] },
  { id: 'biznes', name: 'W biznesie', short: 'Organizacja przestrzeni, która wspiera Twoją pracę.', title: 'Porządek, który <br>wspiera Twoją pracę.',
    lead: 'Organizuję przestrzenie w biurach, lokalach gastronomicznych i innych miejscach pracy, żeby działało się sprawniej, wygodniej i bez chaosu.',
    ask: 'W czym mogę Ci pomóc?', price: '<b>Wycena indywidualna</b>', cta: ['#kontakt/Biuro', 'Umów bezpłatną konsultację'],
    tiles: [['teczka', 'Biuro', 'Dokumenty, zaplecze i organizacja pracy.'], ['kucharz', 'Gastronomia', 'Kuchnia, magazyn, zaplecze i produkty.'], ['regal', 'Magazyn i zaplecze', 'Przestrzeń, stany, porządek i dostępność.'], ['suwaki', 'Systemy i organizacja', 'Dopasowane do Twojego zespołu i codziennej pracy.']],
    things: ['podkladka', 'zszywacz', 'dlugopisy', 'czapkakucharska', 'noze', 'deska'] },
  { id: 'przeprowadzka', name: 'Przeprowadzka', short: 'Spokojna i dobrze zaplanowana zmiana miejsca.', title: 'Przeprowadzka <br>bez chaosu.',
    lead: 'Pomogę Ci przejść przez cały proces – od selekcji rzeczy, przez pakowanie, aż po organizację nowego miejsca.',
    ask: 'W czym mogę Ci pomóc?', price: '<b>Wycena indywidualna</b>', cta: ['#kontakt/Przeprowadzka', 'Umów bezpłatną konsultację'],
    tiles: [['lista', 'Selekcja i porządki', 'Decydujemy, co zabierasz dalej.'], ['pudlo', 'Pakowanie i oznaczanie', 'Rzeczy trafiają do odpowiednich pudeł.'], ['dom', 'Organizacja nowego miejsca', 'Ustawienie, rozpakowanie i stworzenie funkcjonalnej przestrzeni.'], ['obieg', 'Odpowiedzialne pozbycie się rzeczy', 'Oddanie, sprzedaż lub recykling.']],
    things: ['karton1', 'folia', 'karton2', 'tasma', 'karton3', 'nozyczki2'] },
  { id: 'online', name: 'Online', short: 'Konsultacje i body doubling – wspólne działanie na odległość.', title: 'Wsparcie i ogarnięcie <br>na odległość.',
    lead: 'Konsultacje i wspólne działanie, które pomogą Ci zacząć, utrzymać tempo i wprowadzić porządek w Twojej przestrzeni – bez wychodzenia z domu.',
    ask: 'Dwie formy wsparcia online', price: 'od <b>120 zł/h</b>', cta: ['#kontakt/Body doubling', 'Umów bezpłatną rozmowę online'],
    tiles: [['laptop', 'Konsultacja online', 'Rozmawiamy o Twojej sytuacji, ustalamy plan działania i dobieramy rozwiązania.'], ['ludzie', 'Body doubling', 'Wspólne działanie na żywo – jestem z Tobą online, aby łatwiej zacząć, utrzymać skupienie i działać dalej.']],
    things: ['notes', 'laptop', 'dlugopis', 'telefon', 'kubek2', 'worki'] },
];

// rolki z Instagrama i opinie (opinie przykładowe, do podmiany na prawdziwe)
const REELS = [
  ['garderoba', 'Twoje ubrania dalej nie mają miejsca?', 'https://www.instagram.com/reel/DfRzl7uhCB9/', 'Okładka rolki: metamorfoza garderoby'],
  ['biblioteczka', 'Jaką funkcję ma Twój regał na książki?', 'https://www.instagram.com/reel/DgH86yPIU2R/', 'Okładka rolki: metamorfoza biblioteczki'],
  ['balagan', 'Bałagan czy BAŁAAAGAN?', 'https://www.instagram.com/reel/DgNLSapoZ2i/', 'Okładka rolki „Koleżanko, słuchaj”: kuchnia przed porządkami'],
  ['sypialnia', '5 minut dla sypialni', 'https://www.instagram.com/reel/DfxpKDEIc96/', 'Okładka rolki „Koleżanko, słuchaj”: zawalone półki w szafie'],
  ['kurtka', 'Skarby ze śmieci', 'https://www.instagram.com/reel/DfPohvko9B5/', 'Okładka rolki „Skarby ze śmieci”: Agnieszka w odnowionej kurtce'],
  ['szycie', 'Sobota przy maszynie', 'https://www.instagram.com/reel/DfJdFX-Bs2U/', 'Okładka rolki „Sobota”: Agnieszka szyje w domu'],
];
const QUOTES = [
  ['Po dwóch dniach kuchnia wreszcie działa, a ja wiem, gdzie co leży.', 'Magda, kuchnia i spiżarnia'],
  ['Godzina body doublingu i ruszyłam z szafą, którą odkładałam od roku.', 'Karolina, online'],
  ['Zespół przestał szukać syropów i kubków, a zapasy liczymy w minutę.', 'Tomek, kawiarnia'],
];

// kontakt: wybrane miejsce wkłada do szuflady swoje rzeczy
const SPACES = [
  ['Szuflada lub szafka', 'Szuflada', ['klucze', 'nozyczki', 'swieca']],
  ['Kuchnia i spiżarnia', 'Kuchnia', ['makaron', 'lyzki', 'kubek2', 'deska']],
  ['Szafa i garderoba', 'Szafa', ['sweter', 'koszulki', 'skarpetki', 'jeansy']],
  ['Cały dom', 'Cały dom', ['mis', 'roslina', 'ksiazka', 'recznik']],
  ['Przeprowadzka', 'Przeprowadzka', ['karton1', 'tasma', 'karton3']],
  ['Body doubling', 'Body doubling', ['telefon', 'okulary']],
  ['Biuro', 'Biuro', ['laptop', 'zszywacz', 'notes']],
  ['Gastronomia', 'Gastronomia', ['noze', 'czapkakucharska']],
];

// ikony: Phosphor (MIT)
const ICONS = {"plan": "<path fill=\"currentColor\" d=\"M253.93 154.63c-1.32-1.46-24.09-26.22-61-40.56c-1.72-18.42-8.46-35.17-19.41-47.92C158.87 49 137.58 40 112 40c-51.52 0-85.11 46.18-86.51 48.15a8 8 0 0 0 13 9.31C38.8 97.05 68.81 56 112 56c20.77 0 37.86 7.11 49.41 20.57c7.42 8.64 12.44 19.69 14.67 32A141 141 0 0 0 140.6 104c-26.06 0-47.93 6.81-63.26 19.69C63.78 135.09 56 151 56 167.25a47.6 47.6 0 0 0 13.87 34.05c9.66 9.62 23.06 14.7 38.73 14.7c51.81 0 81.18-42.13 84.49-84.42a161.4 161.4 0 0 1 49 33.79a8 8 0 1 0 11.86-10.74Zm-94.46 21.64C150.64 187.09 134.66 200 108.6 200C83.32 200 72 183.55 72 167.25C72 144.49 93.47 120 140.6 120a124.3 124.3 0 0 1 36.78 5.68c-.45 18.76-6.92 37.1-17.91 50.59\"/>", "pudlo": "<path fill=\"currentColor\" d=\"m223.68 66.15l-88-48.15a15.88 15.88 0 0 0-15.36 0l-88 48.17a16 16 0 0 0-8.32 14v95.64a16 16 0 0 0 8.32 14l88 48.17a15.88 15.88 0 0 0 15.36 0l88-48.17a16 16 0 0 0 8.32-14V80.18a16 16 0 0 0-8.32-14.03M128 32l80.34 44l-29.77 16.3l-80.35-44Zm0 88L47.66 76l33.9-18.56l80.34 44ZM40 90l80 43.78v85.79l-80-43.75Zm176 85.78l-80 43.79v-85.75l32-17.51V152a8 8 0 0 0 16 0v-44.45L216 90v85.77Z\"/>", "ok": "<path fill=\"currentColor\" d=\"M173.66 98.34a8 8 0 0 1 0 11.32l-56 56a8 8 0 0 1-11.32 0l-24-24a8 8 0 0 1 11.32-11.32L112 148.69l50.34-50.35a8 8 0 0 1 11.32 0M232 128A104 104 0 1 1 128 24a104.11 104.11 0 0 1 104 104m-16 0a88 88 0 1 0-88 88a88.1 88.1 0 0 0 88-88\"/>", "szuflada": "<path fill=\"currentColor\" d=\"M224 48H32a16 16 0 0 0-16 16v24a16 16 0 0 0 16 16v88a16 16 0 0 0 16 16h160a16 16 0 0 0 16-16v-88a16 16 0 0 0 16-16V64a16 16 0 0 0-16-16m-16 144H48v-88h160Zm16-104H32V64h192zM96 136a8 8 0 0 1 8-8h48a8 8 0 0 1 0 16h-48a8 8 0 0 1-8-8\"/>", "ludzie": "<path fill=\"currentColor\" d=\"M244.8 150.4a8 8 0 0 1-11.2-1.6A51.6 51.6 0 0 0 192 128a8 8 0 0 1-7.37-4.89a8 8 0 0 1 0-6.22A8 8 0 0 1 192 112a24 24 0 1 0-23.24-30a8 8 0 1 1-15.5-4A40 40 0 1 1 219 117.51a67.94 67.94 0 0 1 27.43 21.68a8 8 0 0 1-1.63 11.21M190.92 212a8 8 0 1 1-13.84 8a57 57 0 0 0-98.16 0a8 8 0 1 1-13.84-8a72.06 72.06 0 0 1 33.74-29.92a48 48 0 1 1 58.36 0A72.06 72.06 0 0 1 190.92 212M128 176a32 32 0 1 0-32-32a32 32 0 0 0 32 32m-56-56a8 8 0 0 0-8-8a24 24 0 1 1 23.24-30a8 8 0 1 0 15.5-4A40 40 0 1 0 37 117.51a67.94 67.94 0 0 0-27.4 21.68a8 8 0 1 0 12.8 9.61A51.6 51.6 0 0 1 64 128a8 8 0 0 0 8-8\"/>", "teczka": "<path fill=\"currentColor\" d=\"M216 56h-40v-8a24 24 0 0 0-24-24h-48a24 24 0 0 0-24 24v8H40a16 16 0 0 0-16 16v128a16 16 0 0 0 16 16h176a16 16 0 0 0 16-16V72a16 16 0 0 0-16-16M96 48a8 8 0 0 1 8-8h48a8 8 0 0 1 8 8v8H96Zm120 24v41.61A184 184 0 0 1 128 136a184.1 184.1 0 0 1-88-22.38V72Zm0 128H40v-68.36A200.2 200.2 0 0 0 128 152a200.25 200.25 0 0 0 88-20.37zm-112-88a8 8 0 0 1 8-8h32a8 8 0 0 1 0 16h-32a8 8 0 0 1-8-8\"/>", "kucharz": "<path fill=\"currentColor\" d=\"M240 112a56.06 56.06 0 0 0-56-56c-1.77 0-3.54.1-5.29.26a56 56 0 0 0-101.42 0C75.54 56.1 73.77 56 72 56a56 56 0 0 0-24 106.59V208a16 16 0 0 0 16 16h128a16 16 0 0 0 16-16v-45.41A56.09 56.09 0 0 0 240 112m-48 96H64v-40.58a55.5 55.5 0 0 0 8 .58h112a55.5 55.5 0 0 0 8-.58Zm-8-56h-13.75l5.51-22.06a8 8 0 0 0-15.52-3.88L153.75 152H136v-24a8 8 0 0 0-16 0v24h-17.75l-6.49-25.94a8 8 0 1 0-15.52 3.88L85.75 152H72a40 40 0 0 1 0-80h.58a55 55 0 0 0-.58 8a8 8 0 0 0 16 0a40 40 0 0 1 80 0a8 8 0 0 0 16 0a55 55 0 0 0-.58-8h.58a40 40 0 0 1 0 80\"/>", "regal": "<path fill=\"currentColor\" d=\"M240 184h-8V57.9l9.67-2.08a8 8 0 1 0-3.35-15.64l-224 48A8 8 0 0 0 16 104a8 8 0 0 0 1.69-.18l6.31-1.35V184h-8a8 8 0 0 0 0 16h224a8 8 0 0 0 0-16M40 99l176-37.67V184h-24v-56a8 8 0 0 0-8-8H72a8 8 0 0 0-8 8v56H40Zm136 53H80v-16h96Zm-96 16h96v16H80Z\"/>", "suwaki": "<path fill=\"currentColor\" d=\"M40 88h33a32 32 0 0 0 62 0h81a8 8 0 0 0 0-16h-81a32 32 0 0 0-62 0H40a8 8 0 0 0 0 16m64-24a16 16 0 1 1-16 16a16 16 0 0 1 16-16m112 104h-17a32 32 0 0 0-62 0H40a8 8 0 0 0 0 16h97a32 32 0 0 0 62 0h17a8 8 0 0 0 0-16m-48 24a16 16 0 1 1 16-16a16 16 0 0 1-16 16\"/>", "lista": "<path fill=\"currentColor\" d=\"M224 128a8 8 0 0 1-8 8h-88a8 8 0 0 1 0-16h88a8 8 0 0 1 8 8m-96-56h88a8 8 0 0 0 0-16h-88a8 8 0 0 0 0 16m88 112h-88a8 8 0 0 0 0 16h88a8 8 0 0 0 0-16M82.34 42.34L56 68.69L45.66 58.34a8 8 0 0 0-11.32 11.32l16 16a8 8 0 0 0 11.32 0l32-32a8 8 0 0 0-11.32-11.32m0 64L56 132.69l-10.34-10.35a8 8 0 0 0-11.32 11.32l16 16a8 8 0 0 0 11.32 0l32-32a8 8 0 0 0-11.32-11.32m0 64L56 196.69l-10.34-10.35a8 8 0 0 0-11.32 11.32l16 16a8 8 0 0 0 11.32 0l32-32a8 8 0 0 0-11.32-11.32\"/>", "dom": "<path fill=\"currentColor\" d=\"M240 208h-16v-72l2.34 2.34A8 8 0 0 0 237.66 127l-98.35-98.32a16 16 0 0 0-22.62 0L18.34 127a8 8 0 0 0 11.32 11.31L32 136v72H16a8 8 0 0 0 0 16h224a8 8 0 0 0 0-16M48 120l80-80l80 80v88h-48v-56a8 8 0 0 0-8-8h-48a8 8 0 0 0-8 8v56H48Zm96 88h-32v-48h32Z\"/>", "obieg": "<path fill=\"currentColor\" d=\"M96 208a8 8 0 0 1-8 8H40a24 24 0 0 1-20.77-36l34.29-59.25l-14.05 3.75a8 8 0 1 1-4.14-15.5l32.77-8.77a8 8 0 0 1 9.8 5.66l8.79 32.77A8 8 0 0 1 81 148.5a8.4 8.4 0 0 1-2.08.27a8 8 0 0 1-7.72-5.93l-3.8-14.15L33.11 188A8 8 0 0 0 40 200h48a8 8 0 0 1 8 8m140.73-28l-23.14-40a8 8 0 0 0-13.84 8l23.14 40a8 8 0 0 1-6.89 12h-68.69l10.34-10.34a8 8 0 0 0-11.31-11.32l-24 24a8 8 0 0 0 0 11.32l24 24a8 8 0 0 0 11.31-11.32L147.31 216H216a24 24 0 0 0 20.77-36ZM128 32a7.85 7.85 0 0 1 6.92 4l34.29 59.25l-14.08-3.78a8 8 0 0 0-4.13 15.45l32.78 8.79a8.2 8.2 0 0 0 2.07.27a8 8 0 0 0 7.72-5.93l8.79-32.79a8 8 0 1 0-15.45-4.14l-3.8 14.17L148.77 28a24 24 0 0 0-41.54 0L84.07 68a8 8 0 0 0 13.85 8l23.16-40a7.85 7.85 0 0 1 6.92-4\"/>", "laptop": "<path fill=\"currentColor\" d=\"M232 168h-8V72a24 24 0 0 0-24-24H56a24 24 0 0 0-24 24v96h-8a8 8 0 0 0-8 8v16a24 24 0 0 0 24 24h176a24 24 0 0 0 24-24v-16a8 8 0 0 0-8-8M48 72a8 8 0 0 1 8-8h144a8 8 0 0 1 8 8v96H48Zm176 120a8 8 0 0 1-8 8H40a8 8 0 0 1-8-8v-8h192ZM152 88a8 8 0 0 1-8 8h-32a8 8 0 0 1 0-16h32a8 8 0 0 1 8 8\"/>"};
