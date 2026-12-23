/* Zrób Miejsce v10: treść. Produkty, ceny, terminy i opinie są przykładowe. */
const TYPES = { ebook: 'E-book', checklista: 'Checklista', poradnik: 'Poradnik', spotkanie: 'Spotkanie', bon: 'Bon podarunkowy' };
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
    svc: { name: 'Jedno pomieszczenie', text: 'Razem przejrzymy zapasy i ustalimy, ile czego naprawdę potrzebujesz.', price: 'od 650 zł', href: '#oferta/dom' },
    product: 'jedna-szuflada',
  },
  sentyment: {
    name: 'Z sentymentem',
    short: 'Rzeczy niosą wspomnienia, więc każda decyzja waży.',
    desc: 'Rzeczy niosą dla Ciebie historie, więc każda decyzja waży więcej niż sam przedmiot. To nic złego. Wspomnienia potrzebują po prostu jednego, dobrego miejsca.',
    tips: ['Wybierz jedno pudło na pamiątki i trzymaj w nim to, co najważniejsze.', 'Zrób zdjęcie rzeczy, którą chcesz pamiętać, ale nie musisz mieć.', 'Zacznij od miejsc bez historii: łazienki, kuchni, szuflady z kablami.'],
    svc: { name: 'Jedna szuflada', text: 'Spokojny start razem ze mną, bez pośpiechu i bez wyrzucania na siłę.', price: '220 zł', href: '#oferta/dom' },
    product: 'miejsce-na-rozmowe',
  },
  pozniej: {
    name: 'Na później',
    short: 'Wiesz, co zrobić, tylko start zawsze wypada jutro.',
    desc: 'Wiesz, co zrobić, tylko start zawsze wypada jutro. Kupki „do decyzji” rosną po cichu, a każda kolejna przytłacza bardziej niż poprzednia.',
    tips: ['Nastaw minutnik na 15 minut i zrób tylko jedną półkę.', 'Przeglądaj kupkę „do decyzji” raz w tygodniu, o stałej porze.', 'Umów się z kimś na wspólne porządki. Przy drugiej osobie łatwiej zacząć.'],
    svc: { name: 'Body doubling', text: 'Działasz Ty, a ja jestem obok, przez wideo albo u Ciebie. Łatwiej zacząć i nie przerwać.', price: 'od 90 zł', href: '#oferta/online' },
    product: '15-minut',
  },
  bieg: {
    name: 'W biegu',
    short: 'Rzeczy lądują tam, gdzie akurat stoisz, bo nie mają swojego miejsca.',
    desc: 'Masz dużo na głowie, a dom ledwo nadąża. Rzeczy lądują tam, gdzie akurat stoisz, bo nie mają swojego, oczywistego miejsca.',
    tips: ['Zrób przy drzwiach stałe miejsce na klucze, torbę i pocztę.', 'Wieczorem daj sobie 10 minut: wszystko wraca na swoje miejsce.', 'Zacznij od blatów. Mniej rzeczy na wierzchu to mniej odkładania.'],
    svc: { name: 'Konsultacja online', text: 'W 45 minut ułożymy plan dla Twojego domu, który zrobisz w swoim tempie.', price: 'od 120 zł', href: '#oferta/online' },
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

// oferta: cztery drogi, przy każdej rzeczy, które leżą na scenie
const WAYS = [
  { id: 'dom', name: 'W domu', lead: 'Szuflada, kuchnia, szafa albo cały dom. Razem decydujemy, co zostaje, a co znajdzie nowy dom.',
    rows: [['Jedna szuflada', '2 h', '220 zł'], ['Kuchnia, szafa, spiżarnia', 'ok. 6 h', 'od 650 zł'], ['Cały dom, przeprowadzka', 'kilka dni', 'wycena']],
    things: ['sweter', 'koszula', 'skarpetki', 'recznik', 'jeansy', 'kubek', 'lyzki', 'makaron', 'rekawica', 'mis'] },
  { id: 'online', name: 'Online', lead: 'Body doubling: działasz Ty, a ja jestem obok przez wideo. To często wystarcza, żeby zacząć i skończyć.',
    rows: [['Body doubling', '60 min', 'od 90 zł'], ['Konsultacja z planem', '45 min', 'od 120 zł']],
    things: ['laptop', 'sluchawki', 'notes', 'kabel', 'okulary', 'kubek', 'roslina'] },
  { id: 'firmy', name: 'W firmie', lead: 'Stanowiska pracy, dokumenty, magazyn i zaplecze kuchni. Wycenę robię po krótkiej rozmowie i obejrzeniu miejsca.',
    rows: [['Biuro', '', 'wycena'], ['Gastronomia', '', 'wycena'], ['Przeprowadzka firmy', '', 'wycena']],
    things: ['kolba', 'durszlak', 'zszywacz', 'notes', 'klucze', 'koperta', 'laptop', 'kubek'] },
  { id: 'prezent', name: 'Na prezent', lead: 'Bon dla kogoś, kto od dawna mówi „muszę wreszcie ogarnąć szafę”. Ważny 12 miesięcy.',
    rows: [['Jedna szuflada', '', '220 zł'], ['Pół dnia wspólnej pracy', '', '450 zł'], ['Jedno pomieszczenie', '', '650 zł']],
    things: ['prezent', 'koperta', 'roslina', 'wloczka', 'czapka', 'ksiazka'] },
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
  ['Szuflada lub szafka', 'Szuflada', ['klucze', 'nozyczki', 'kabel']],
  ['Kuchnia i spiżarnia', 'Kuchnia', ['kubek', 'lyzki', 'makaron', 'rekawica']],
  ['Szafa i garderoba', 'Szafa', ['sweter', 'koszula', 'skarpetki', 'czapka']],
  ['Cały dom', 'Cały dom', ['mis', 'roslina', 'ksiazka', 'recznik']],
  ['Przeprowadzka', 'Przeprowadzka', ['buty', 'koszyk', 'auto']],
  ['Body doubling', 'Body doubling', ['sluchawki', 'okulary']],
  ['Biuro', 'Biuro', ['laptop', 'zszywacz', 'notes']],
  ['Gastronomia', 'Gastronomia', ['kolba', 'durszlak']],
];
