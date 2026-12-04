---
sut_path: /Users/maaretp/Documents/cgi-code/xmas-qe-lendar
commit: 83820f59d3a59d5eaf969f131c08f3b831671521
updated: 2026-12-04
analysis_mode: black-box
sut_url: https://qe-at-cgi-fi.github.io/xmas-qe-lendar/
deployed_bundle: assets/index-sO2DZt3o.js (sha256 96fc2749cd9716ccec107d48d84b70563b745a0ddcde25f5614d9b7afa60a59e)
external_references: []
---

# Ominaisuuskatalogi: Xmas QE-lendar 2026 (black-box)

## Yhteenveto

Katalogissa on 24 ominaisuutta viidessä kategoriassa (22 discoverystä ja 2 evaluoinnin aukoista). Kaikki on johdettu julkaistun
sivuston havaittavasta käytöksestä ja julkisesta bundlesta (ks. `sut-analysis.md`).
Jokaisen invariantin voi tarkistaa **selainworkloadista** (DOM, `localStorage`,
verkkoliikenne, `performance.getEntriesByType('navigation')`). Tuotantobundlessa ei
ole SUT-puolen assertioita (ks. `existing-assertions.md`). Kun SUT-puolen
instrumentointi auttaisi hakua merkittävästi, se mainitaan ominaisuuden kohdalla.

Testialustan vahvuudet tässä järjestelmässä ovat:
**kellohypyt** (koko lukitus on kellofunktio), **verkkoviat selaimen ja staattisen
palvelimen välillä** (päivitystarkistus), **julkaisun ajoitus** custom faultina
(uuden version vaihto kesken ajon) ja **usean välilehden lomitus** (`localStorage`).

Prioriteetit: **P1** = korkea vaikutus ja ajoitusherkkä, **P2** = merkittävä,
**P3** = matala tai lähinnä deterministinen.

| Slug | Tyyppi | Assertio | Prio |
|---|---|---|---|
| `locked-door-never-shows-content` | Safety | Always | P1 |
| `unlock-at-helsinki-midnight-any-timezone` | Safety | Always | P1 |
| `door-unlocks-live-at-midnight` | Liveness | Sometimes | P1 |
| `no-door-content-published-before-unlock` | Safety | Always | P1 |
| `wrapping-door-eventually-gets-content` | Liveness | Sometimes | P1 |
| `auto-reload-never-interrupts-reader` | Safety | Always | P1 |
| `at-most-one-auto-reload-per-release` | Safety | Always | P1 |
| `opened-marks-not-lost-across-tabs` | Safety | Always | P1 |
| `unlocked-doors-form-date-prefix` | Safety | Always | P2 |
| `today-marker-matches-helsinki-date` | Safety | Always | P2 |
| `countdown-targets-next-locked-door` | Safety | Always | P2 |
| `update-check-ignores-failed-fetches` | Safety | Always | P2 |
| `stale-tab-content-assets-resolve` | Safety | AlwaysOrUnreachable | P2 |
| `opened-mark-only-after-content-shown` | Safety | Always | P2 |
| `corrupt-storage-never-breaks-board` | Safety | Always | P2 |
| `content-language-fallback-is-announced` | Safety | Always | P2 |
| `door-accessible-name-matches-state` | Safety | Always | P2 |
| `campaign-window-edges` | Safety | Always | P3 |
| `released-content-assets-resolve` | Safety | Always | P3 |
| `language-resolution-precedence` | Safety | Always | P3 |
| `jingle-plays-at-most-once-concurrently` | Safety | Always | P3 |
| `draft-banner-unreachable-in-production` | Safety | Unreachable | P3 |
| `dialog-always-closable` *(evaluoinnin aukko G1)* | Safety | Always | P2 |
| `reduced-motion-disables-animations` *(evaluoinnin aukko G2)* | Safety | Always | P3 |

Unit/smoke-alue (R4): `campaign-window-edges`, `released-content-assets-resolve` ja
`language-resolution-precedence` voi tarkistaa kiinteillä syötteillä. Ne pidetään
P3:na regressioankkureina.

## Ajan ohjaus (evaluoinnin refinement R1)

Kalenterin rajat ovat tuntien tai päivien päässä toisistaan, joten testialustan
satunnainen clock jitter ei yksinään osu keskiyön ±1 s -ikkunaan. Ryhmän A
workloadit asettavat selaimen kellon itse rajan lähelle (Playwright
`page.clock.install({ time })` / `setSystemTime`, satunnaisesti valittu luukku N ja
siirtymä −5 s…+5 s rajasta) ja käyttävät selaimen `timezoneId`:tä
aikavyöhykevaihteluun. Testialustan clock jitter, CPU-kuristus ja lomitus tuovat
kohinan tämän päälle. `Intl.DateTimeFormat.formatToParts(ts)` saa aikaleiman
argumenttina, joten valekello toimii lukituslaskennan kanssa.

---

## A. Aikaportitus

Kalenterin ydinlupaus: luukku N aukeaa 2026-12-N klo 00:00 Suomen aikaa (luukku 25
2027-01-01). Lukitus lasketaan selaimessa selaimen kellosta, joten kellohypyt ja
selaimen aikavyöhyke ovat ensisijaiset vikakanavat.

### locked-door-never-shows-content — Lukittu luukku ei koskaan näytä sisältöään

| | |
|---|---|
| **Type** | Safety |
| **Property** | Kun selaimen kello on ennen luukun avausinstanttia, luukun sisältö ei näy dialogissa eikä muualla DOM:ssa. |
| **Invariant** | `Always(!(dialogOpen && dialogDoor == N && now < unlockUtc(N)))`. Workload tarkistaa jokaisen klikkauksen jälkeen, että lukitun luukun (`aria-disabled="true"`) klikkaus ei avaa `<dialog open>`-elementtiä ja että dialogin `h2#dialog-title` ei koskaan ole luukun N otsikko, kun `now < unlockUtc(N)`. Always, koska yksikin rike on spoileri. |
| **Exploration Angle** | Kellohyppy taaksepäin, kun luukku on jo auki dialogissa (dialogi jää auki, vaikka luukku lukittuu uudelleen: onko se rike?). Klikkaus samassa 1 s tickissä, jossa kello hyppää. Nopea klikkaussarja avausrajan yli. |
| **Why It Matters** | Kalenterin koko idea on odotus. Ennenaikainen paljastus rikkoo tuotelupauksen "opens every midnight". |

**Open Questions:**

- Jos dialogi on auki ja kello hyppää taaksepäin avausrajan yli, pitääkö dialogin sulkeutua? `(needs human input)`

### unlock-at-helsinki-midnight-any-timezone — Avaus Suomen keskiyöllä riippumatta selaimen aikavyöhykkeestä

| | |
|---|---|
| **Type** | Safety |
| **Property** | Luukku N on auki täsmälleen silloin, kun `now >= Date.UTC(2026,11,N-1,22,0,0)` (luukku 25: `Date.UTC(2026,11,31,22)`), selaimen `TZ`:stä ja localesta riippumatta. |
| **Invariant** | `Always(isUnlockedInDom(N) == (now >= expectedUtc(N)))` jokaisella tarkistuksella kaikille 25 luukulle. `isUnlockedInDom` = `aria-disabled != "true"`. Always, koska väärä luukku auki tai kiinni on aina vika. |
| **Exploration Angle** | Selainkontti eri `TZ`-arvoilla (UTC, America/Los_Angeles, Pacific/Kiritimati UTC+14, Asia/Kathmandu +5:45, Europe/Helsinki). Kellohypyt avausrajan molemmin puolin ±1 s. Clock jitter, joka simuloi kesäaikasiirtymää (vaikka Helsingissä ei ole siirtymää joulukuussa, selaimen paikallinen vyöhyke voi siirtyä). |
| **Why It Matters** | Kansainvälinen yleisö (5 kieltä). Paikallisen ajan käyttö avaisi luukut väärään aikaan esim. Yhdysvalloissa. |

**Open Questions:**

- Miten sivu käyttäytyy selaimessa, jossa ei ole täyttä ICU:ta tai `Europe/Helsinki`-vyöhyke puuttuu? `(partial: Intl.DateTimeFormat luodaan moduulin ylätasolla ilman try/catchia, joten RangeError todennäköisesti kaataa koko sivun, mutta tätä ei ole ajettu)`

### door-unlocks-live-at-midnight — Auki oleva sivu avaa luukun keskiyöllä ilman reloadia

| | |
|---|---|
| **Type** | Liveness |
| **Property** | Kun sivu on auki avausrajan yli, luukku N muuttuu lukitusta avatuksi ja saa "just-unlocked"-tilan ilman käyttäjän toimia tai sivun latausta. |
| **Invariant** | `Sometimes(doorTransitionedLockedToReadyWithoutNavigation)`. Workload seuraa luukun `class`-attribuuttia: `door--locked` → `door--ready door--just-unlocked` niin, että `performance.getEntriesByType('navigation')` ei muutu. Sometimes, koska kyse on merkityksellisestä tilasta, jonka pitää toteutua ainakin kerran, ei jokaisella tarkistuksella. |
| **Exploration Angle** | Workload asettaa selaimen kellon 1–5 s ennen satunnaisen luukun rajaa (ks. "Ajan ohjaus"). Ilman tätä tila on käytännössä tavoittamaton. Node hang tai CPU throttling selainkontissa (tick myöhästyy). Taustavälilehden ajastimen kuristus (`visibilityState=hidden`). Kellohyppy eteenpäin usean luukun yli kerralla (animaation pitäisi koskea kaikkia uusia). |
| **Why It Matters** | Moni odottaa keskiyöllä sivu auki. Jos luukku ei aukea, käyttäjä luulee kalenterin olevan rikki. |

**Open Questions:**

- None

---

## B. Julkaisu ja päivittyminen

Sisältö tulee bundlen mukana. Julkaisu on GitHub Pages -deploy, jonka CDN-välimuisti
on 600 s. Auki oleva sivu kyselee `index.html`:ää ja lataa itsensä uudelleen.

### no-door-content-published-before-unlock — Luukun sisältö ei ole julkisesti haettavissa ennen avausta

| | |
|---|---|
| **Type** | Safety |
| **Property** | Julkaistu artefakti (HTML, JS-bundle, `days/NN/`-resurssit) ei sisällä luukun N sisältöä ennen luukun N avausinstanttia (todellisen ajan mukaan). |
| **Invariant** | `Always(forall N: now < unlockUtc(N) => !servedBundleContains(N))`. Tarkistus hakee palvellun bundlen ja vertaa `../content/days/NN`-avaimia sekä `days/NN/`-resurssien saatavuutta todelliseen Suomen aikaan. Always, koska kyse on tietovuodosta. **Ensisijainen toteutus (R3): tuotannon synteettinen monitori** (esim. ajastettu tarkistus muutaman minuutin välein joulukuussa). Testialustassa sama tarkistus validoi vain julkaisu-faultin, koska julkaisun ajoitus on SUT:n ulkopuolella. |
| **Exploration Angle** | Tuotannossa: julkaisut keskiyön ympärillä. Testialustassa: julkaisu custom faultina eri aikoina (−15 min…+15 min) suhteessa valekelloon. Arvo on vähäinen ilman todellista julkaisuputkea (ks. evaluointi, Bias B1). |
| **Why It Matters** | Havaittu: luukun 4 sisältävä bundle on Last-Modified 2026-12-03T21:48:13Z, eli 11 min 47 s ennen avausta (22:00:00Z). Kuka tahansa voi lukea luukun sisällön JS:stä tai siirtää kelloa. |

**Open Questions:**

- Onko ennen keskiyötä tapahtuva julkaisu hyväksytty kompromissi (riittää, että UI lukitsee)? Jos on, ominaisuus muuttuu muotoon "ei yli X min etuajassa". `(needs human input)`
- Kuvaako Last-Modified deployn hetkeä? `(partial: index.html, bundle ja logo jakavat saman Last-Modified-ajan 21:48:13Z, mikä sopii yhteen yhden deployn kanssa. GitHub ei dokumentoi semantiikkaa)`

### wrapping-door-eventually-gets-content — Avattu "wrapping"-luukku saa lopulta sisältönsä

| | |
|---|---|
| **Type** | Liveness |
| **Property** | Jos luukku on auki mutta ilman sisältöä ("Elves are still wrapping this one") ja sisällön sisältävä versio julkaistaan, auki oleva sivu näyttää sisällön ilman käyttäjän toimia rajatussa ajassa. |
| **Invariant** | `Sometimes(doorWasWrapping && laterDoorHasContentInSameTab)`. Workload: avaa luukku → näkee wrapping-dialogin → sulkee → julkaisu (custom fault) → `STOP_FAULTS` → odottaa ≤ 2 min + CDN-TTL → luukun `aria-label` ei enää sisällä "coming soon" -suffiksia. Sometimes, koska tila on harvinainen ja vaatii julkaisun ajoituksen. Lisäksi `Reachable("wrapping dialog shown")` hakuankkuriksi (R2), kun dialogin otsikko on wrapping-teksti. |
| **Exploration Angle** | Julkaisu myöhässä keskiyön jälkeen. Verkko-osio selain↔palvelin pollausikkunan aikana. Välimuisti-proxy palvelee vanhaa `index.html`:ää (TTL 600 s). Välilehti piilossa (`visibilitychange` laukaisee tarkistuksen). |
| **Why It Matters** | Wrapping-teksti lupaa "check back in a moment". Jos sisältö ei tule, käyttäjä näkee rikkinäisen luukun. |

**Open Questions:**

- Mikä on hyväksyttävä yläraja ajalle julkaisusta sisällön näkymiseen? `(partial: bundlen mukaan pollausväli on eager-tilassa 120 s, ja CDN:n max-age=600 lisää enintään noin 10 min. Tavoitetta ei tiedetä)`

### auto-reload-never-interrupts-reader — Automaattinen reload ei keskeytä lukijaa

| | |
|---|---|
| **Type** | Safety |
| **Property** | Päivitystarkistuksen laukaisema `location.reload()` ei tapahdu, kun luukkudialogi tai tekijät-dialogi on auki tai Jingle Bells soi. |
| **Invariant** | `Always(!(navigationOccurred && (dialogWasOpen || jingleWasPlaying) at navigation time))`. Workload kirjaa `beforeunload`-hetkellä `document.querySelector('dialog[open]')`- ja `.jingle-toast`-tilan `sessionStorage`en ja tarkistaa ne seuraavassa latauksessa. Always, koska keskeytys on aina käyttäjälle näkyvä vika. Lisäksi `Reachable("reload deferred while busy")` (R2): reload tapahtuu dialogin sulkemisen jälkeen ilman uutta pollia. |
| **Exploration Angle** | Julkaisu juuri, kun käyttäjä avaa dialogin: fetch on lennossa, dialogi avataan, fetch palaa (lomitus await-kohdassa). Dialogin sulku ja uuden avaus samassa tickissä (lykätty reload laukeaa sulkemisesta). Verkkoviive pidentää fetch-ikkunaa. Välilehti piiloon → julkaisu → takaisin näkyviin: `visibilitychange` laukaisee tarkistuksen ja reloadin heti, kun käyttäjä palaa (R5). |
| **Why It Matters** | Lukija menettää paikkansa kesken artikkelin. Bundle tekee lykkäyksen nimenomaan tämän estämiseksi, joten väite kannattaa testata. |

**Open Questions:**

- Onko reload hyväksyttävä, kun käyttäjä lukee etusivua tai on vierittänyt sitä (ei dialogia)? `(needs human input)`
- Voiko fetchin palautuminen osua dialogin avauksen ja `busy`-refin päivityksen väliin? `(partial: ref päivittyy renderissä, ja React 19 renderöi diskreetit tapahtumat synkronisesti ennen seuraavaa makrotehtävää, joten ikkuna on teoriassa suljettu. Ei ajettu)`

### at-most-one-auto-reload-per-release — Enintään yksi automaattinen reload julkaisua kohden

| | |
|---|---|
| **Type** | Safety |
| **Property** | Yksi julkaisu aiheuttaa auki olevassa välilehdessä enintään yhden automaattisen reloadin. Reload-silmukkaa tai -heiluntaa ei synny. |
| **Invariant** | `Always(autoReloadCount(tab, releaseId) <= 1)`. Workload laskee navigaatiot, joiden `type == "reload"`, ja käyttäjän tekemät erotetaan pois. Always, koska silmukka tekee sivusta käyttökelvottoman. |
| **Exploration Angle** | Kaksi staattista palvelinta tai välimuistiproxyä, joista toinen palvelee vanhaa ja toinen uutta `index.html`:ää (CDN-reunojen epäjohdonmukaisuus). Verkko-osio, joka vaihtaa reittiä. Uusi `index.html` viittaa bundleen, jota ei vielä ole (404). |
| **Why It Matters** | Bundlessa ei ole reload-laskuria eikä silmukkasuojaa. Vertailuavain on pelkkä scriptin polku. |

**Open Questions:**

- Voiko GitHub Pages / Fastly palvella samalle asiakkaalle eri `index.html`-versioita peräkkäin? `(partial: havaittiin yksi POP (cache-bma), eri POPeja ei testattu)`

### update-check-ignores-failed-fetches — Epäonnistunut päivitystarkistus ei riko sivua

| | |
|---|---|
| **Type** | Safety |
| **Property** | Päivitystarkistuksen verkkovirhe, aikakatkaisu, ei-2xx-vastaus tai katkennut tai muu HTML ilman module-scriptiä ei aiheuta reloadia, virheilmoitusta eikä muutosta näkyvään tilaan. |
| **Invariant** | `Always(fetchFailedOrNoScript => !reloaded && boardRendered(25 doors))`. Workload tarkistaa jokaisen pollin jälkeen: 25 `.door`-painiketta ja ei uutta navigaatiota. Always, koska yksikin turha reload tai rikkoutunut näkymä on käyttäjälle näkyvä vika. Lisäksi `Reachable("update check failed")` (R2), kun workload näkee epäonnistuneen pollipyynnön verkkolokissa. |
| **Exploration Angle** | Pakettien pudotus, osio, katkaistu TCP-yhteys kesken HTML-vastauksen, palvelin palauttaa 503 tai 404. |
| **Why It Matters** | Mobiilikäyttäjät ja huonot yhteydet. Virhe ei saa näkyä käyttäjälle. |

**Open Questions:**

- None

### stale-tab-content-assets-resolve — Vanha välilehti näyttää kuvat uuden julkaisun jälkeenkin

| | |
|---|---|
| **Type** | Safety |
| **Property** | Kun välilehti on ladattu ennen uutta julkaisua eikä ole vielä reloadannut, sen avaaman luukun kuvat (`days/NN/*`) latautuvat onnistuneesti. |
| **Invariant** | `AlwaysOrUnreachable(dialogOpenedInStaleTab => all img in .prose have naturalWidth > 0)`. AlwaysOrUnreachable, koska polku (vanha välilehti + julkaisu + dialogin avaus) ei toteudu joka ajossa. |
| **Exploration Angle** | Custom fault, joka julkaisee version, jossa kuva on nimetty uudelleen tai poistettu. Julkaisu, kun dialogi on auki (reload lykätty, kuvat ladataan juuri nyt). |
| **Why It Matters** | Sisältökuvat ladataan laiskasti dialogia avattaessa. Hashaamattomat polut ovat vakaita vain, jos julkaisu ei muuta niitä. |

**Open Questions:**

- Säilyttääkö julkaisuprosessi aiempien luukkujen `days/NN/`-tiedostot muuttumattomina? `(needs human input)`

### released-content-assets-resolve — Julkaistun sisällön resurssit ovat saatavilla

| | |
|---|---|
| **Type** | Safety |
| **Property** | Jokainen julkaistun luukun sisällön viittaama kuva ja iframe-lähde vastaa onnistuneesti kaikilla viidellä kielellä. |
| **Invariant** | `Always(forall door in released, lang, ref in refs(door,lang): status(ref) == 200)`. Always, koska jokainen rikkinäinen viite on vika julkaistussa sisällössä. |
| **Exploration Angle** | Lähinnä deterministinen. Testialustan arvo on verkkovioissa (kuva ei lataudu → alt-teksti näkyy?). |
| **Why It Matters** | Rikkinäinen kuva kesken artikkelin. Tarkistettu 2026-12-04: 18/18 viitettä → 200. |

**Open Questions:**

- None

---

## C. Pysyvä tila (localStorage)

### opened-marks-not-lost-across-tabs — Avausmerkinnät eivät katoa usean välilehden käytössä

| | |
|---|---|
| **Type** | Safety |
| **Property** | Jokainen missä tahansa saman selaimen välilehdessä avattu (sisällöllinen) luukku näkyy avattuna seuraavassa latauksessa. |
| **Invariant** | `Always(openedEver ⊆ JSON.parse(localStorage['xmas-qe-lendar:opened']))` jokaisen avauksen jälkeen ja reloadin jälkeen `door--opened`-luokan kautta. Always, koska kadonnut merkintä on aina vika. |
| **Exploration Angle** | Kaksi välilehteä ladataan, välilehti A avaa luukun 2 ja välilehti B luukun 3 lomitettuna. Bundlen mukaan B kirjoittaa muistissa olevan joukon (ilman 2:ta) koko taulukkona yli. Lisäksi automaattinen reload välilehdessä A kesken B:n kirjoituksen. |
| **Why It Matters** | Paluukäyttäjän "mitkä olen jo lukenut" -näkymä valehtelee. Todennäköinen, ei vain teoreettinen: jaettu linkki avautuu usein uuteen välilehteen, vaikka vanha olisi auki. |

**Open Questions:**

- Ilmeneekö kilpatilanne oikeassa selaimessa? `(partial: mekanismi vahvistettu julkaistusta bundlesta: luku vain mountissa, kirjoitus muistin Setistä, ei storage-kuuntelijaa. Ei toistettu selaimessa)`

### opened-mark-only-after-content-shown — Merkintä vain, kun sisältö on näytetty

| | |
|---|---|
| **Type** | Safety |
| **Property** | Luukku merkitään avatuksi vain, kun sen sisältö on näytetty dialogissa: ei lukitusta klikkauksesta eikä wrapping-dialogista. |
| **Invariant** | `Always(newlyStoredOpened(N) => dialogShowedContent(N))`. Workload vertaa `localStorage`-joukon kasvua dialogin sisältöön (`.prose` ilman wrapping-tekstiä). Always, koska jokainen väärä merkintä on pysyvä virhe tallennetussa tilassa. |
| **Exploration Angle** | Kellohyppy kesken klikkauksen. Julkaisu, joka tuo sisällön kesken wrapping-dialogin. |
| **Why It Matters** | Väärä "avattu"-merkintä piilottaa lukemattoman luukun. |

**Open Questions:**

- None

### corrupt-storage-never-breaks-board — Korruptoitunut tai estetty tallennus ei riko kalenteria

| | |
|---|---|
| **Type** | Safety |
| **Property** | Mikä tahansa arvo `xmas-qe-lendar:opened`- tai `xmas-qe-lendar:lang`-avaimessa, tai `localStorage`n puuttuminen, täyttyminen tai poikkeukset, johtaa silti 25 luukun toimivaan kalenteriin. |
| **Invariant** | `Always(boardRendered(25) && noUncaughtError)`. Workload asettaa ennen latausta arvoja (`"{"`, `"5"`, `"null"`, `"\"abc\""`, `"[\"3\",3,99,-1]"`, iso taulukko, `"xx"`-kieli) ja kuuntelee `window.onerror`. Always, koska tyhjä sivu millä tahansa tallennetulla arvolla on vika. |
| **Exploration Angle** | Custom fault, joka korruptoi arvon ajon aikana kahden välilehden välissä. Quota-täyttö. |
| **Why It Matters** | Paluukäyttäjä, jolla on aiemman version arvo, ei saa nähdä tyhjää sivua. |

**Open Questions:**

- None

---

## D. Kieli

### content-language-fallback-is-announced — Kielifallback ilmoitetaan ja merkitään oikein

| | |
|---|---|
| **Type** | Safety |
| **Property** | Kun luukun sisältöä ei ole UI-kielellä, näytetään fallback-ketjun (savo→fi→en→mikä tahansa) mukainen kieli. Ilmoitus "only available in X" näkyy vain, kun sisällön kieli ≠ UI-kieli, ja sisältösäiliön `lang`-attribuutti vastaa sisällön kieltä. |
| **Invariant** | `Always(noticeShown == (contentLang != uiLang) && container.lang == htmlLang(contentLang))`. Always, koska jokainen dialogin avaus joko ilmoittaa fallbackin oikein tai ei, eikä välitilaa ole. |
| **Exploration Angle** | Kielen vaihto, kun dialogi on auki. Julkaisu, joka lisää vain osan kieliversioista (custom fault). |
| **Why It Matters** | Ruudunlukija lukee väärällä ääntämyksellä, jos `lang` on väärä. Saavutettavuus on tuotteen arvo. |

**Open Questions:**

- Onko fallback-ilmoitus toivottu, kun UI on savo ja sisältö fi (sama kieli, eri murre)?

### language-resolution-precedence — Kielen valintajärjestys

| | |
|---|---|
| **Type** | Safety |
| **Property** | UI-kieli määräytyy järjestyksessä `?lang` (validi) → tallennettu (validi) → ensimmäinen `navigator.languages`-pääkieli joukosta fi/en/sv/fr → `en`. Kielen vaihto tallentaa valinnan ja poistaa `?lang`:n URL:sta. `<html lang>` vastaa valintaa. |
| **Invariant** | `Always(document.documentElement.lang == htmlLang(expectedLang(query, stored, navLangs)))`. |
| **Exploration Angle** | Lähinnä deterministinen. Lomitus: kielen vaihto kahdessa välilehdessä (last-writer-wins). |
| **Why It Matters** | Väärä kieli ensikäynnillä jaetusta linkistä. Always, koska valinta on deterministinen funktio syötteistä, ja jokainen poikkeama on vika. |

**Open Questions:**

- Pitäisikö `?lang=savo`-linkin valinnan tallentua? Nyt se ei tallennu, ja seuraava käynti palaa selaimen kieleen.

---

## E. Vuorovaikutus, saavutettavuus ja reunatapaukset

### unlocked-doors-form-date-prefix — Avatut luukut muodostavat päivämääräprefiksin

| | |
|---|---|
| **Type** | Safety |
| **Property** | Avattujen luukkujen joukko on aina `{1..k}` jollain k:lla (ja luukku 25 vain, jos k = 24), ja se kasvaa monotonisesti, kun kello etenee. |
| **Invariant** | `Always(unlocked == range(1, max(unlocked)) && (25 in unlocked => 24 in unlocked))`. Always, koska rakenne on invariantti jokaisella kellonajalla. Aukko olisi aina vika. |
| **Exploration Angle** | Kellohypyt eteen- ja taaksepäin. Pitkä node hang (useiden luukkujen yli). |
| **Why It Matters** | Ruudukko on sekoitetussa järjestyksessä, joten "aukko" olisi vaikea huomata visuaalisesti. |

**Open Questions:**

- None

### today-marker-matches-helsinki-date — "Tänään"-merkintä vastaa Suomen päivämäärää

| | |
|---|---|
| **Type** | Safety |
| **Property** | Täsmälleen yksi luukku on merkitty "Today" (`door--today`), kun Suomen päivämäärä on 1.–24.12.2026 tai 1.1.2027. Muulloin merkintää ei ole. Merkitty luukku on Suomen päivän numero. |
| **Invariant** | `Always(todayDoors == expectedToday(helsinkiDate(now)))`. Always, koska merkintä on pelkkä funktio ajasta, ja sen täytyy olla oikein joka renderissä. |
| **Exploration Angle** | Selaimen `TZ` ≠ Helsinki keskiyön ympärillä (paikallisen ja Suomen päivän ero). Kellohyppy. |
| **Why It Matters** | Väärä "Today" ohjaa avaamaan väärän luukun. |

**Open Questions:**

- None

### countdown-targets-next-locked-door — Laskuri osoittaa seuraavaan lukittuun luukkuun

| | |
|---|---|
| **Type** | Safety |
| **Property** | Laskuri näyttää ajan seuraavan lukitun luukun avaukseen. Arvo ei ole negatiivinen eikä ylitä 1 vrk:ta (paitsi ennen 1.12. ja jaksolla 24.12.–1.1.), ja nimetty luukku on pienin lukittu. Kaikkien ollessa auki näytetään "All doors are open". |
| **Invariant** | `Always(parse(countdown) == ceilToSecond(unlockUtc(minLocked) - now) ± 1s && named == minLocked)`. Always, koska laskuri näkyy koko ajan, ja väärä arvo millä tahansa hetkellä on näkyvä vika. |
| **Exploration Angle** | Kellohyppy, CPU throttling (tick myöhästyy, ja näytetty arvo voi jäädä jälkeen). |
| **Why It Matters** | Näkyvin ajan esitys sivulla. |

**Open Questions:**

- None

### campaign-window-edges — Käytös kampanjan ulkopuolella

| | |
|---|---|
| **Type** | Safety |
| **Property** | Ennen 2026-12-01 00:00 (Suomen aikaa) kaikki luukut ovat lukossa ja laskuri nimeää "The first door". 24.12.–31.12. luukku 25 on lukossa ja "Today"-merkintää ei ole. 1.1.2027 alkaen kaikki on auki ja näytetään "allOpen". 2.1.2027 alkaen "Today"-merkintää ei ole. |
| **Invariant** | `Always(stateMatchesWindow(now))`. Always, koska tila on deterministinen funktio ajasta. |
| **Exploration Angle** | Suuret kellohypyt (vuosia eteen tai taakse), esim. selain, jonka kello on 1970. |
| **Why It Matters** | Vuosi on kovakoodattu (2026). Sivu jää verkkoon kampanjan jälkeen. |

**Open Questions:**

- None

### door-accessible-name-matches-state — Luukun saavutettava nimi vastaa tilaa

| | |
|---|---|
| **Type** | Safety |
| **Property** | Jokaisen luukkupainikkeen `aria-label` ja `aria-disabled` vastaavat sen visuaalista tilaa (lukittu/valmis/avattu/tänään/tulossa) valitulla kielellä. |
| **Invariant** | `Always(ariaDisabled == hasClass('door--locked') && (opened => label.endsWith(openedSuffix)…))`. Always, koska ruudunlukijan käyttäjä näkee tilan vain näiden attribuuttien kautta, joten jokainen ristiriita on vika. |
| **Exploration Angle** | Tila vaihtuu keskiyöllä, kun fokus on luukussa. Kielen vaihto. Julkaisu. |
| **Why It Matters** | Saavutettavuus on tiimin oma teema (luukku 3). |

**Open Questions:**

- None

### jingle-plays-at-most-once-concurrently — Jingle soi enintään kerran kerrallaan

| | |
|---|---|
| **Type** | Safety |
| **Property** | Easter egg (Konami-koodi tai 7 klikkausta samaan lukittuun luukkuun ≤ 2,5 s välein) käynnistää enintään yhden soiton kerrallaan, ja "Stop" lopettaa sen ja poistaa lumisateen. |
| **Invariant** | `Always(count('.jingle-toast') <= 1)` ja Stopin jälkeen `count('.snow') == 0` 1 s kuluessa. Always. Lisäksi `Reachable("jingle started")` hakuohjaukseksi. |
| **Exploration Angle** | Konami-koodi ja klikkaussarja yhtä aikaa. Kellohyppy klikkaussarjan aikana (`Date.now()`-vertailu 2,5 s). |
| **Why It Matters** | Hauska ominaisuus, mutta ääni, joka ei lopu, on saavutettavuusongelma. |

**Open Questions:**

- None

### draft-banner-unreachable-in-production — Luonnosnäkymä ei koskaan näy tuotannossa

| | |
|---|---|
| **Type** | Safety |
| **Property** | Tuotantosivulla ei koskaan näy "Local preview: showing unreleased drafts" -banneria eikä "Draft"-merkintää. |
| **Invariant** | kaksi erillistä assertiota: `Unreachable("draft banner rendered in production")` (rakenteellisesti tavoittamaton) ja `Unreachable("draft chip rendered in production")` (riippuu julkaistusta sisällöstä). Workload tarkistaa `.draft-banner`- ja `.chip--draft`-elementit. Unreachable, koska tila on mahdoton tuotannossa. |
| **Exploration Angle** | Julkaisu, jossa on `draft: true` -sisältöä (custom fault). |
| **Why It Matters** | Luonnoksen julkaisu = keskeneräisen sisällön vuoto. |

**Open Questions:**

- None

---

### dialog-always-closable — Dialogi sulkeutuu aina ja ruudukko palautuu käyttöön

| | |
|---|---|
| **Type** | Safety |
| **Property** | Luukku- tai tekijät-dialogi sulkeutuu aina Esc:llä, ×:llä ja taustan klikkauksella, myös kun sen upotukset (YouTube-iframe, kuvat) eivät lataudu. Sulun jälkeen ruudukon painikkeet ottavat klikkauksia vastaan, eikä auki ole koskaan useampaa kuin yksi dialogi. |
| **Invariant** | `Always(afterCloseAction => count(dialog[open]) == 0 && doorButtonClickable)` ja `Always(count(dialog[open]) <= 1)`. Always, koska jumiin jäänyt modaali estää koko sivun käytön. |
| **Exploration Angle** | Verkkovika YouTubeen ja `days/NN/`-kuviin. Nopeat avaa-sulje-sarjat lomitettuna kellohyppyjen ja lykätyn reloadin kanssa. Tekijät-dialogin avaus heti luukkudialogin sulun jälkeen. |
| **Why It Matters** | `showModal()` tekee muusta sivusta inertin. Jumiutunut dialogi on täydellinen käytettävyyskatko, etenkin näppäimistön ja ruudunlukijan käyttäjille. |

**Open Questions:**

- None

### reduced-motion-disables-animations — Liikkeen vähennys poistaa animaatiot

| | |
|---|---|
| **Type** | Safety |
| **Property** | Kun `prefers-reduced-motion: reduce` on päällä, millään elementillä ei ole aktiivista animaatiota tai transitiota, eikä lumisadetta näytetä (myöskään jinglen aikana). |
| **Invariant** | `Always(reducedMotion => all elements computed animationName == 'none' && .snow not displayed)`. Always, koska käyttäjän asetusta on kunnioitettava joka hetki, ei vain joskus. |
| **Exploration Angle** | Lähinnä deterministinen (Playwright `reducedMotion: 'reduce'`). Arvo on yhdistelmissä: keskiyön just-unlocked-animaatio, wiggle ja jingle samassa ajossa. |
| **Why It Matters** | Saavutettavuus on tuotteen ydinarvo. Lumisade ja välkkyvä glow voivat aiheuttaa oireita vestibulaarisesti herkille. CSS kattaa nyt globaalisti (`*{animation:none!important}`). Ominaisuus on regressioankkuri. |

**Open Questions:**

- None

---

## Assumptions

- Testialusta ajaa oikeaa selainta (Chromium/Firefox, Playwright) ja voi asettaa `TZ`:n, kellon ja `localStorage`n.
- Julkaisu voidaan simuloida custom faultilla, joka vaihtaa staattisen palvelimen palveleman artefaktin.
- Black-box: ehdotettu SUT-puolen instrumentointi vaatisi lähdekoodimuutoksia, joita ei ole arvioitu koodia vasten.

## Open Questions

- Katalogin laajuuden kysymykset: ks. `sut-analysis.md` → Open Questions (julkaisupolitiikka, kellon siirron hyväksyttävyys).
