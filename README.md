# VT Statyba (vtstatyba.lt): naujo tinklapio dizaino demo

Statinė HTML/CSS/JS demonstracinė versija naujai **UAB „VT statyba“** svetainei. Galutinė platforma: **WordPress + XStore** (Elementor). Demo skirtas parodyti dizainą ir judesį, turinio valdymo nėra: formos niekur nesiunčia, kalbų jungiklis ir teisiniai puslapiai rodo pranešimą.

Turinys paimtas iš dabartinės <https://www.vtstatyba.lt/> (WordPress, „Codelab“ tema): visi puslapiai, 9 paslaugos, 28 projektai su užsakovais ir vietomis, 5 naujienos, rekvizitai ir kontaktai. Visų 28 objektų nuotraukos tikros, iš vtstatyba.lt (`assets/img/objektai`). Fono video ir nuotaikos nuotraukos: **Pexels** (sąrašas `docs/pexels-credits.md`).

## Peržiūra

- **Gyva versija:** <https://arvydastry.github.io/vtstatyba/> („GitHub Pages“ iš saugyklos <https://github.com/arvydastry/vtstatyba> `main` šakos šaknies; failas `.nojekyll` išjungia „Jekyll“). Tiesioginės nuorodos: [paslaugos](https://arvydastry.github.io/vtstatyba/paslaugos.html), [slėptuvės](https://arvydastry.github.io/vtstatyba/slepetuves.html), [projektai](https://arvydastry.github.io/vtstatyba/projektai.html), [apie mus](https://arvydastry.github.io/vtstatyba/apie-mus.html), [naujienos](https://arvydastry.github.io/vtstatyba/naujienos.html), [kontaktai](https://arvydastry.github.io/vtstatyba/kontaktai.html).
- Atnaujinimas: `python3 build.py`, tada `git add -A`, `git commit` ir `git push`. „Pages“ persigeneruoja maždaug per minutę.
- Vietoje: `python3 serve.py` ir atverti <http://localhost:8191/> (`.claude/launch.json` konfigūracija `vtstatyba`). Veikia ir tiesiog atidarius `index.html` iš disko (be video kai kuriose naršyklėse).
- Po šablonų ar duomenų pakeitimų: `python3 build.py` (tik standartinė Python biblioteka). Šaknyje esantys `*.html` sugeneruoti, jų tiesiogiai neredaguoti.
- `?static=1` prie adreso išjungia judesį ir video (patogu ekrano nuotraukoms). Esant `prefers-reduced-motion` judesys išsijungia automatiškai.
- Puslapiai turi `noindex, nofollow`. Prieš tikrą paleidimą žymą išimti.

| Puslapis | Ką rodo |
|---|---|
| `index.html` | Pradžia: hero video slaideris (3 skaidrės), skaičiai, apie įmonę, kinetinė juosta, 9 paslaugų kortelės su video, slėptuvių blokas su modulio brėžiniu, horizontali projektų juosta, užsakovai, „Kodėl VT Statyba?“, procesas, sertifikatai, naujienos, užklausa |
| `paslaugos.html` | Visos 9 paslaugos su originaliais sąrašais, lipni video kolona, inkarai (`#projektavimas`, `#bendrieji-statybos-darbai` ir t. t.), lipni paslaugų juosta |
| `slepetuves.html` | Bunkeriai, priedangos, slėptuvės: kam statome, techniniai privalumai su brėžiniu, kodėl „VT statyba“, kontaktinis asmuo |
| `projektai.html` | 28 projektai, filtrai pagal sritį ir būseną (`?b=igyvendinami`, `?b=igyvendinti` kaip originalūs „tipai“), peržiūra modale su rodyklėmis |
| `apie-mus.html` | Įmonė, vizija ir vertybės (`#poziuris`), istorija, „Kodėl VT Statyba?“ (`#kodel-mes`), atestatai ir sertifikatai (`#atestatai`) |
| `naujienos.html` | 5 originalios naujienos, visas tekstas išskleidžiamas vietoje |
| `kontaktai.html` | Kontaktų kortelės, žmonės, rekvizitai su kopijavimo mygtukais, nuoroda į žemėlapį, užklausos forma (`#forma`) |

## Ką pavyko sužinoti apie įmonę

| Faktas | Šaltinis |
|---|---|
| UAB „VT statyba“, įm. kodas 301053724, PVM LT100003441719, Dzūkų g. 6-3, Vilnius LT-02163 | vtstatyba.lt/kontaktai |
| Įregistruota 2007-08-23 (2017 m. naujiena apie 10 metų jubiliejų tai patvirtina) | imoniurekvizitai.lt, vtstatyba.lt/naujienos |
| Direktorius Vasilijus Malko, +370 673 65489, v.malko@vtstatyba.lt; buhalterija +370 616 06575; tel. ir faks. (8 5) 215 1993, info@vtstatyba.lt | vtstatyba.lt/kontaktai |
| Statybų direktorius Martynas Urbelionis, +370 660 07070 (slėptuvės) | vtstatyba.lt/paslaugos/bunkeriai-priedangos-sleptuves |
| ISO 9001:2015, ISO 14001:2015 ir ISO 45001 sertifikatai (Sertika), įmonės atestatas, atestatas eksploatuoti elektros įrenginius | vtstatyba.lt/apie-mus (sertifikatų vaizdai) |
| 28 projektai (2 „įgyvendinami“, 26 „įgyvendinti“) su užsakovais ir adresais | vtstatyba.lt/projektai, vtstatyba.lt/tipai/... |

## Kryptis

**Dizaino perskaitymas:** generalinis rangovas, kurio užsakovai daugiausia valstybės įstaigos (ministerijos, savivaldybės, ligoninės, geležinkeliai), o nauja kryptis – slėptuvės. Todėl tonas rimtas ir inžinerinis: „brėžinio“ motyvai (matmenų linijos, kampų žymės, tinklelis), daug tamsių video sekcijų, aiškūs skaičiai ir užsakovų sąrašas vietoj šūkių.

| | Demo |
|---|---|
| Spalvos | originalios vtstatyba.lt mėlynos: `#1B9AD6` akcentams ir `#0B76AC` mygtukams bei nuorodoms šviesiame fone (baltas tekstas atitinka WCAG AA). Grafitas `#0D1217`, betono pilka `#EEEFEC`, signalinė geltona `#F2B705` tik slėptuvių „pavojaus juostai“ ir žymai „Nauja“ |
| Šriftas | **Archivo** (kintamas plotis ir storis, lietuviški rašmenys): antraštės siauros (`font-stretch` 78 %) ir didžiosiomis raidėmis, kaip statybų ženklinimas; tekstas įprasto pločio |
| Logotipas | tikrasis įmonės ženklas (pilka T, mėlyna V) iš vtstatyba.lt favicono (`safari-pinned-tab.svg`). Spalvos `#C3C4C6` ir `#1B9AD6`. Užrašas „VT Statyba“ šalia ženklo surinktas svetainės šriftu |
| Forma | maži kampai (3–10 px), stačiakampiai mygtukai su užpildymu iš kairės, besisukančiu tekstu ir „išskrendančia“ rodykle |
| Hero | trijų video skaidrių slaideris (statybvietė iš drono, fasado modernizacija, gelžbetonis), eigos juostos, stabdymo mygtukas |

### Judesys ir gylis (GSAP 3.13 + ScrollTrigger + SplitText, Lenis sklandus slinkimas)

- **Įžanga ir perėjimai:** santvaros ženklas nusipiešia su eigos juosta (tik pirmą kartą per sesiją), tarp puslapių pakyla grafito užuolaida su ženklu.
- **Hero:** trys video skaidrės keičiasi kas 8,5 s (perliejimas, lėtas priartėjimas), antraštės eilutės iškyla, sluoksniai juda pagal pelę, slenkant video priartėja ir slenka lėčiau, o turinio lapas užslenka ant prilipusio hero. Video telefone kraunamas 960 px pločio.
- **Skaičiai:** prasisuka, virš jų nusipiešia matmenų linijos.
- **Apie:** žodžiai ryškėja slenkant (perjungiama tik klasė, spalvą keičia CSS), trys nuotraukos ir video juda skirtingu greičiu, besisukantis ženklas „Statome nuo 2007“.
- **Kinetinė juosta ir užsakovai:** pastovus lėtas bėgimas, užvedus pelę sulėtėja.
- **Paslaugos:** 9 kortelės, užvedus paleidžiamas video, šviesos dėmė seka pelę, kampų žymės prasiplečia, išsiskleidžia darbų sąrašas.
- **Slėptuvės:** video fonas su paralaksu, izometrinis modulio brėžinys (240 × 300 × 215 cm) nusipiešia: briaunos, durys, matmenų linijos.
- **Projektai:** sekcija prisegama ir slenka į šoną, nuotraukos kortelėse juda priešinga kryptimi; telefone braukiama. Spustelėjus – peržiūra modale (rodyklės ir klaviatūra).
- **Prieš darbus ir po jų:** slankiklis su trimis objektais (Trakų gimnazija, Pagirių darželis, vagonų cechas). Nuotraukos tikros, iš vtstatyba.lt, darytos iš tos pačios vietos ir apkarpytos, kad sutaptų (`tools/objektai.py`).
- **Mozaika:** septynios tikrų objektų nuotraukos, centrinė slenkant priartėja iki viso ekrano.
- **Kodėl VT Statyba:** kortelės užsikloja viena ant kitos (`position: sticky`), apatinė patamsėja.
- **Procesas:** linija pildosi slenkant, žingsniai užsidega.
- **Sertifikatai:** 3D pakreipimas su blizgesiu. **Naujienos:** priartėjimas ir pabraukimas.
- **Užklausa:** video juosta priartėja slenkant, forma su plaukiojančiais laukų pavadinimais.
- **Poraštė:** atsidengia iš po turinio, didelis užrašas „VT STATYBA“ užsipildo mėlyna.
- **Bendri:** permatoma antraštė virsta balta stiklo juosta ir slepiasi slenkant žemyn, mega meniu su miniatiūromis ir slėptuvių reklama, paieška (paslaugos, projektai, naujienos), užklausos skydelis iš dešinės, magnetiniai mygtukai, žymeklis su užrašu, slinkimo eigos juosta, mygtukas „į viršų“ su eigos žiedu.
- Video pradedami krauti maždaug per ekraną iki jų ir groja tik matomi; plakatas yra tikslus pirmasis kadras. Paslaugų kortelių video kraunamas tik užvedus pelę.

### Taisyklės, kad slenkant niekas netrūkčiotų (perimtos iš „Kelukio“ demo)

- Užvedimo efektai, kuriuos valdo JS, reaguoja tik į tikrą pelės judesį (`VT.realMove()`), ne į `:hover` įvykius, kuriuos naršyklė siunčia slenkant po nejudančia pele.
- Tekstas slenkant kas kadrą nejudinamas ir neblukinamas: hero tekstas stovi (prilipęs hero), juda tik fonas; žodžių ryškėjimas – klasių perjungimas.
- Elementai, kurių `transform` rašo GSAP, neturi CSS `transition` ant `transform`.
- Kas turi stovėti ekrane, laikoma per `position: sticky` (hero, paslaugų video kolona, kortelių kaladė, poraštė).
- Antraščių eilučių kaukės be `padding`, kirpimo riba praplėsta per `overflow-clip-margin`, kad nenukirstų Č, Š, Ž ir Ą, Ę, Į, Ų.

## Failai

```
build.py                 src/pages + src/partials -> *.html (į puslapį įdedamos tik panaudotos ikonos, tikrinama, ar yra visi medijos failai)
serve.py                 peržiūros serveris (8191)
src/pages/*.html         puslapių turinys (meta antraštėje)
src/partials/*.html      layout, header (mega meniu), footer, perdangos, užklausos juosta, logotipas, modulio brėžinys
src/data/site.json       kontaktai, paslaugos, projektai, naujienos, vertybės, sertifikatai
src/data/media.json      Pexels nuotraukų ir video sąrašas su autoriais, alt tekstais ir apkarpymu
tools/media.py           medijos paruošimas: photos | videos | credits
tools/icons.py           Phosphor ikonų (MIT) papildymas
assets/css/style.css     dizaino sistema
assets/js/main.js        bendri komponentai; home.js pradžios puslapiui, pages.js vidiniams puslapiams
assets/js/vendor/        gsap, ScrollTrigger, SplitText, lenis (vietinės kopijos)
docs/pexels-credits.md   Pexels autoriai
```

## Perkėlimas į WordPress XStore

Kiekviena sekcija šablonuose turi komentarą su XStore arba Elementor atitikmeniu. Konkrečių valdiklių pavadinimus reikia sutikrinti su įdiegta XStore Core versija.

| Demo blokas | XStore / Elementor | Pastabos |
|---|---|---|
| Antraštė (viršutinė juosta, permatoma, lipni, slepiasi) | Header Builder: Top bar + Main header, transparent + sticky (smart) | Stiklo efektas: child temos CSS |
| Mega meniu su miniatiūromis | XStore Mega Menu (Static Block) | Paslaugų sąrašas + reklaminis blokas |
| Paieška | XStore Ajax Search | Ieško paslaugų, projektų ir naujienų |
| Hero video slaideris | Slider Revolution arba Elementor sekcijos su fono video | Gylis pagal pelę, lėtesnis slinkimas: child temos GSAP |
| Skaičiai | Elementor Counter / XStore Animated Counter | Matmenų linijos: CSS |
| Apie įmonę | Text Editor, Image, Video su Motion Effects | Žodžių ryškėjimas: child temos JS |
| Kinetinė juosta, užsakovai | XStore Marquee (Scrolling Text) / Brands | Savaime |
| Paslaugų kortelės | XStore Banner (Image + Content) | Video užvedus: child temos JS |
| Slėptuvių blokas ir brėžinys | Sekcija su fono video + HTML/SVG | Brėžinio animacija: CSS |
| Horizontali projektų juosta | XStore Posts/Portfolio Carousel | Prisegimas ir slinkimas į šoną: child temos GSAP ScrollTrigger |
| Projektų puslapis su filtrais | XStore Portfolio (kategorijos) arba projektų įrašų tipas | Kad klientas galėtų pats pridėti projektą |
| Prieš darbus ir po jų | Image Comparison (Before / After) | Pradinis parodymas: child temos GSAP |
| Mozaika | Elementor konteineris su nuotraukomis | Priartėjimas: child temos GSAP |
| „Kodėl VT Statyba?“ | Elementor konteineriai su sticky | Patamsėjimas: child temos GSAP |
| Procesas, istorija | XStore Vertical Timeline / Icon List | Linijos pildymas: child temos GSAP |
| Sertifikatai | Image Box | Pakreipimas: child temos JS. Galima pridėti PDF peržiūrą |
| Naujienos | Blog / Posts Grid | Įrašai iš esamo WordPress |
| Užklausos juosta, skydelis, forma | Sekcija su fono video, XStore Off-Canvas, Contact Form 7 | Paslauga perduodama į formą |
| Poraštė | Footer Builder / Static Block | Atsidengimas: `position: sticky` child temoje |
| Perėjimai, įžanga, žymeklis | nėra standartinio | Child temos JS, galima išjungti |

## Ką reikia patvirtinti su klientu

- **Logotipas:** ženklas tikras, bet paimtas iš favicono. Paprašyti originalaus vektorinio failo ir patvirtinti, ar užrašas šalia ženklo turi savo šriftą.
- **Projektai:** sąrašas paimtas iš svetainės (be datų). Ar „įgyvendinami“ (Trakų gimnazija, sporto centras Kauno g. 43) vis dar vykdomi? Ar yra naujesnių objektų? Kortelėse rodoma po vieną tikrą nuotrauką, iš viso jų yra 1–5 kiekvienam objektui. Silpniausios: stoties laiptai (tik 698 px pločio) ir Naujosios Vilnios kultūros centras (tik vėdinimo įranga), paprašyti geresnių.
- **Techninė priežiūra:** originale „Informacija ruošiama“; demo sąrašą parašiau pats pagal įprastą techninės priežiūros turinį, puslapyje tai pažymėta geltona pastaba.
- **Pasenę teisiniai terminai originale:** „priduodant pastatus valstybinei statybų komisijai“ (komisijos nebėra nuo 2017 m.) pakeista į „užbaigiant statybą (statybos užbaigimo procedūrai)“; projektavimo sąraše „400 kV“ patikslinta į „iki 400 kV“, kaip specialiųjų darbų sąraše.
- **Nakvynės namai:** originalo laukelyje „Vieta“ nurodytas užsakovo adresas (Vilkpėdės g. 12), demo rodo darbų vietą iš pavadinimo (A. Kojelavičiaus g. 50).
- **10 metų jubiliejaus naujiena** originale neturi teksto (tik pavadinimas ir nuotrauka); demo rodo tik įregistravimo datą.
- **Sertifikatai:** ISO pavadinimai paimti iš sertifikatų vaizdų (Sertika); atestatų tikslūs pavadinimai, išdavėjai ir galiojimas – patikslinti.
- **Tekstai, kuriuos parašiau pats:** antraštės ir šūkiai („Visas statybos ciklas vienose rankose“, „Objektai, kuriais pasitiki valstybė“, „Pasiruoškime jūsų objektui“ ir pan.), paslaugų santraukos, proceso žingsniai, istorijos skyrius (pagal naujienų datas), formų tekstai. Paslaugų sąrašai, vertybės, „Kodėl VT Statyba?“ ir slėptuvių tekstas – originalūs, tik suredaguota kalba.
- **Skaičiai:** „19 m. patirtis“ (nuo 2007 m.), „28 objektai“ (svetainės sąrašas), „9 paslaugų kryptys“, „iki 10 kV“, „iki 10 MW“.
- **Užsakovų juosta** sudaryta tik iš projektų sąraše nurodytų užsakovų (pvz., „Turto valdymo ir ūkio departamentas prie VRM“, ne pati ministerija).
- **Kalbos:** originali svetainė tik lietuviška. Demo meniu rodo EN ir PL kaip pavyzdį – ar jų reikia?
- **Koordinatės hero apačioje** apytikslės (Dzūkų g., Vilnius), tik dekoratyvios.

## Medija ir patikra

- Video: 16 klipų (pradžios skaidrės turi ir 960 px versiją telefonui), iš viso apie 30 MB su plakatais; nuotraukos (38 vnt., WebP) apie 8,7 MB. Paslaugų kortelėms naudojamas reprezentatyvus kadras (`*-card.webp`), o fono video plakatas – tikslus pirmasis kadras.
- Paslaugų kortelių video kompiuteryje paleidžiamas užvedus pelę, telefone – kai kortelė matoma ekrane.
- Peržiūra: visi puslapiai nufotografuoti 1440 ir 390 px pločiu, konsolėje klaidų nėra, horizontalaus perpildymo nėra. Penkių krypčių peržiūros (dizainas, telefonas, tekstų tikslumas, kodas) pastabos sutvarkytos: antraščių eilučių aukštis (Ė, Ą, Ų nebeliečia viršutinės eilutės), langų slinkimas su Lenis (`data-lenis-prevent`), lipnių juostų ribos, klaviatūros fokusas ir `inert` fonui, projektų juosta be judesio, paieška tame pačiame puslapyje, nelaužomi tarpai skaičiuose ir adresuose.

## Prieš tikrą paleidimą

- Išimti `noindex`, pridėti privatumo politiką ir slapukų pranešimą.
- Prijungti formas (Contact Form 7 arba WPForms) ir SMTP.
- Išlaikyti senus adresus (`/apie-mus`, `/paslaugos/...`, `/projektai/...`, `/naujienos/...`, `/kontaktai`) arba nukreipimus, kad nenukentėtų paieška.
- Pakeisti likusią Pexels mediją (fono video, paslaugos, „Apie mus“) tikra, kur įmanoma.
