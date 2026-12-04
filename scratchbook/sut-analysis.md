---
sut_path: /Users/maaretp/Documents/cgi-code/xmas-qe-lendar
commit: 83820f59d3a59d5eaf969f131c08f3b831671521
updated: 2026-12-04
analysis_mode: black-box
sut_url: https://qe-at-cgi-fi.github.io/xmas-qe-lendar/
deployed_bundle: assets/index-sO2DZt3o.js (sha256 96fc2749cd9716ccec107d48d84b70563b745a0ddcde25f5614d9b7afa60a59e, Last-Modified 2026-12-03T21:48:13Z)
external_references: []
---

# SUT-analyysi: Xmas QE-lendar 2026 (black-box)

## Yhteenveto

Analyysin kohde on julkaistu joulukalenteri osoitteessa
https://qe-at-cgi-fi.github.io/xmas-qe-lendar/. Analyysi on **puhdas black-box**:
käyttäjän rajauksen mukaisesti repon lähdekoodia (`src/`, `scripts/`, `upcoming/`,
`docs/`, readme, testit) **ei luettu**. Lähteinä ovat vain julkaistun sivuston
julkinen tuotos: HTTP-vastaukset ja -otsakkeet, `index.html`, minifioitu JS-bundle
(`assets/index-sO2DZt3o.js`, 453 876 tavua), CSS-bundle (`assets/index-BfKbejsW.css`)
ja sisältökuvat. Kaikki tavuoffsetit (`app.js @N`) viittaavat ladattuun bundleen.

`commit` on repon HEAD analyysihetkellä (commit-viesti "Release door 4"). Repoa ei
tutkittu, joten sitä, että HEAD vastaa julkaistua bundlea, **ei ole varmistettu**.
Bundlen sisältö (luukut 1–4) sopii kyllä commit-viestiin.

Toimintaperiaate lyhyesti: staattinen React 19.3.1 -SPA GitHub Pagesissa (Fastly-CDN).
Kaikki luukkujen sisältö on käännetty bundleen markdownina, ja lukitus tehdään
**kokonaan selaimessa** selaimen kellon perusteella. Taustapalvelua ei ole. Tila
säilyy selaimen `localStorage`-avaimissa. Sivu kyselee itse omaa `index.html`:ään ja
lataa itsensä uudelleen, kun julkaistaan uusi versio.

## 1. Arkkitehtuuri ja datavirta

| Osa | Havainto | Todiste |
|---|---|---|
| Hosting | GitHub Pages + Fastly (`server: GitHub.com`, `via: 1.1 varnish`, `x-served-by: cache-bma-…`), HSTS | `index.html`-otsakkeet |
| Välimuisti | `cache-control: max-age=600` kaikille resursseille, myös hashatulle bundlelle; ETag + Last-Modified | otsakkeet: index, bundle, logo |
| Entrypoint | `index.html` → yksi `<script type="module" src="./assets/index-<hash>.js">` + yksi CSS | index.html |
| Reititys | Ei ole. `/door/4` → 404 (GitHub Pagesin 404-sivu, 9379 t). Polku ilman loppukauttaviivaa → 301 | curl-probe |
| Sisältö | 20 markdown-tiedostoa upotettuna merkkijonoina: luukut 01–04 × {en, fi, sv, fr, savo}. Front matter `title`, `draft`. Renderöinti `marked`-kirjastolla → `dangerouslySetInnerHTML`. Sanitoijaa ei ole (ei DOMPurifyta tms.) | `Pn`/`jn`/`An` @435488; `Fn`-objekti |
| Sisältöresurssit | Markdownin suhteelliset `./x.png` kirjoitetaan muotoon `./days/NN/x.png` (ei hashattu). Kaikki 18 viitattua kuvaa → 200 | `jn` regex-replace; curl-probe |
| Ulkoiset | YouTube-nocookie-iframe (luukku 1), linkit (unsplash, infiniteundo, stryker, pitest, un.org, saavutettavuusvaatimukset.fi, visitgavle) | bundle-grep |
| Hashattu kuva | `CGI_logo-Dt_SX38-.png`, ladataan `new URL(…, import.meta.url)` | `Or` @~450900 |

Pyynnön polku: selain → CDN → `index.html` → bundle → React renderöi 24 luukun
ruudukon kiinteässä sekoitetussa järjestyksessä `[7,15,1,20,11,4,18,23,9,2,13,24,5,16,10,21,3,12,19,8,22,14,6,17]`
ja erikseen luukun 25 ("bar-b-QE", uusivuosi). Luukun klikkaus avaa natiivin `<dialog>`-elementin (`showModal`).

## 2. Tila ja pysyvyys

| Tila | Missä | Käyttäytyminen |
|---|---|---|
| Avatut luukut | `localStorage["xmas-qe-lendar:opened"]`, JSON-taulukko | Luetaan **kerran mountissa** (`zn` @436547). Kirjoitettaessa käytetään muistissa olevaa Settiä: `new Set(t).add(e)` → koko taulukko kirjoitetaan yli. `storage`-tapahtumaa ei kuunnella. Parse- ja kirjoitusvirheet niellään (`try/catch`) |
| Kieli | `localStorage["xmas-qe-lendar:lang"]` | Järjestys: `?lang=` → tallennettu → `navigator.languages` (vain fi/en/sv/fr) → `en`. `savo` vain `?lang`- tai tallennusreitin kautta. Kielen vaihto tallentaa ja poistaa `?lang`:n (`history.replaceState`) (`Jn`/`$n` @437980) |
| Kello | `Date.now() + In()`, ja `In()` palauttaa tuotannossa `0`. Päivitys `setInterval` 1 s | `Ln` @436349 |
| Sisältö | Bundleen käännetty `Fn` (useState-alkuarvo, ei muutu ajossa) | `Ar` @450965 |
| Draft-tila | `c` = `useState(false)`, effect tyhjä → tuotannossa aina false | `Ar`; banneri "Local preview…" @451883 |

`Nn` @435396 valitsee luukun sisällön kielen: UI-kieli → `On`-fallback (`savo→fi`)
→ `en` → ensimmäinen saatavilla oleva. Jos sisällön kieli ≠ UI-kieli, dialogi
näyttää ilmoituksen "only available in X".

## 3. Samanaikaisuusmalli

Yksi JS-säie per välilehti, ja React-tilapäivitykset kulkevat tapahtumasilmukan kautta. Rinnakkaisuuslähteet:

- **1 s tick** (`Ln`): `now` päivittyy, `te(now)` laskee avatut luukut, ja kun määrä kasvaa, käynnistyy 6 s "just-unlocked"-animaatio (`kr=6e3`).
- **Päivitystarkistus** (`Gn` @437294): `setInterval` 120 s, jos jokin avattu luukku on ilman sisältöä ("eager"), muuten 1 800 s. Lisäksi tarkistus `visibilitychange→visible`-tapahtumassa ja eager-tilaan siirryttäessä. `Wn` hakee `origin+pathname` asetuksella `cache:'no-store'`, poimii HTML:stä ensimmäisen `<script type=module src>`-polun ja vertaa sitä nykyiseen. Erotessa: jos ei "busy" → `location.reload()`, muuten liputetaan ja reload tehdään, kun busy päättyy. Busy = luukkudialogi auki, tekijät-dialogi auki tai jingle soi.
- **Easter egg** (`Er` @449766, `Cr` @448846): Konami-koodi (`keydown`) tai 7 klikkausta samaan lukittuun luukkuun niin, että peräkkäisten väli on ≤ 2,5 s (`mr(7,2500)`). Web Audio -syntetisoitu Jingle Bells ja 60 lumihiutaletta. Ref-vahti estää päällekkäiset soitot. Stop pysäyttää.
- **Usea välilehti**: jaettu `localStorage`, mutta ei synkronointia → lost update -riski (ks. ominaisuus `opened-marks-not-lost-across-tabs`).
- **React StrictMode** on päällä (tuotannossa vain kehitystarkistukset pois).

## 4. Väitetyt turvallisuustakuut (testattavia väitteitä, ei todettuja faktoja)

Sivu väittää käyttäjälle (UI-tekstit `kn`-objektissa):

- "A new door opens every midnight, Finnish time." (intro, kaikki kielet)
- Lukitun luukun saavutettava nimi: "Door N, opens <päivä> at midnight Finnish time" ja tooltip "Opens <päivä> at 00:00 Finnish time".
- Uudenvuoden luukku 1. tammikuuta ("New Year door, 1 January").
- Joulukuun luukut 1–24.

Implisiittiset takuut:

- Lukitun luukun sisältöä ei näytetä. **Huom.:** sisältö on bundlessa, joten takuu koskee vain UI:ta, ei tiedon saatavuutta (ks. `no-door-content-published-before-unlock`).
- Luukku merkitään avatuksi vain, kun sen sisältö on oikeasti näytetty.

## 5. Väitetyt liveness-takuut

- Uusi luukku avautuu keskiyöllä ilman, että käyttäjän tarvitsee tehdä mitään (1 s tick + animaatio).
- "Wrapping"-tilan teksti: "This door is open, but its contents aren't here yet. Check back in a moment!" Tämä on lupaus siitä, että sisältö ilmestyy. Eager-polling (2 min) toteuttaa sen.
- Uusi julkaisu päätyy auki olevaan välilehteen automaattisesti (reload), mutta ei keskeytä lukijaa.

## 6. Bugihistoria ja tiheys

Issue-trackeria ei käytetty (rajaus: vain repo + sivu, black-box). Repon
git-historiaa ei luettu sisällöltään. Käyttöön tuli vain session alussa automaattisesti
näkynyt commit-lista, jonka viestit ("Door 1: say the goat's results in words for
screen readers", "Add the accessibility report on the door 1 results table")
viittaavat siihen, että saavutettavuus on ollut korjauskohde. Tätä käsitellään vain
vihjeenä, ei todisteena. Black-box-havainto: julkaistussa sisällössä on luukun 3
"before/after"-kuvapareja (goat-table, door3-number, barbqe), eli tiimi dokumentoi
omia korjauksiaan sisältönä.

## 7. Olemassa oleva testistrategia

Black-box-rajauksen takia testejä ei luettu. Julkisesta sisällöstä näkyy, että
tiimi käyttää mutaatiotestausta (luukku 4: Stryker/PIT, mutant-tree-kuvat) ja
"aikamatkustusta" testauksessa (luukku 2: "Time travel is part of testing").
Bundlessa `In()` palauttaa 0, mikä viittaa siihen, että kellon siirto (offset) on
tuotantobuildissa poistettu tai nollattu. Tuotannossa aikamatkustukseen ei siis ole
koukkua, vaan aikaa voi siirtää vain selaimen/OS:n kellolla.

## 8. Vika- ja heikentymätilat

- **Verkkovirhe päivitystarkistuksessa**: `catch → false`, `!ok → false`. Ei reloadia eikä virheilmoitusta.
- **HTML ilman module-scriptiä** (katkennut vastaus, captive portal): `Bn → null` → ei reloadia.
- **HTML, jossa *eri* module-script** (CDN-reunojen epäjohdonmukaisuus, vanha/uusi välimuisti, captive portal SPA): reload. Silmukkasuojaa tai reloadien laskuria ei ole → mahdollinen reload-heilunta.
- **localStorage pois käytöstä tai täynnä**: luku → tyhjä Set, kirjoitus niellään. Avausmerkinnät katoavat reloadissa hiljaisesti.
- **Korruptoitunut localStorage**: `JSON.parse` + `new Set(x)`. Ei-iteroituva arvo heittää poikkeuksen, joka siepataan → tyhjä. Merkkijono `"abc"` → Set merkeistä (ei kaadu).
- **Luukku avattu, sisältö puuttuu**: "wrapping"-dialogi, ei avausmerkintää.
- **Web Audio puuttuu**: egg kutsuu `onEnd` heti.
- **Vanha välilehti uuden julkaisun jälkeen**: sisältökuvat ladataan vasta dialogia avattaessa polusta `./days/NN/…`. Jos julkaisu poistaa tai nimeää kuvan uudelleen, vanha välilehti näyttää rikkinäisen kuvan.

## 9. Ulkoiset riippuvuudet

- **Selaimen kello ja aikavyöhyketietokanta (Intl/ICU)**: koko lukitus riippuu `Intl.DateTimeFormat(timeZone:'Europe/Helsinki')`:sta. Selain ilman täyttä ICU:ta (tai virheellinen tzdata) → väärä avausaika.
- **GitHub Pages / Fastly**: välimuisti 600 s, joten julkaisun näkyvyys viivästyy enintään noin 10 min reunaa kohden. Last-Modified paljastaa julkaisuhetken.
- **YouTube-nocookie** (iframe luukussa 1), ulkoiset linkit.
- **Web Audio API** (egg), `<dialog>`-tuki, `navigator.languages`.

## 10. Tuotekonteksti

Markkinointi- ja yhteisökalenteri (CGI Quality Engineering Finland). Kriittiset
käyttäjäpolut: (1) avaa päivän luukku keskiyön jälkeen, (2) lue sisältö omalla
kielellä, (3) palaa myöhemmin ja näe, mitkä luukut on jo avattu. Näkyviä
epäonnistumisia: luukku avautuu väärään aikaan (etenkin ennen aikaa → spoileri,
"kalenterin rikkominen"), sisältö väärällä kielellä, "wrapping"-tila jää pysyväksi,
sivu lataa itsensä kesken lukemisen, avausmerkinnät katoavat. Liikennepiikki osunee keskiyön
tienoille (oletus, ei havaittu sivustolta).

## 11. Todistamattomat oletukset

- **Selaimen kello on oikeassa.** Lukitus luottaa täysin `Date.now()`:iin. Kellon siirto eteenpäin avaa julkaistut luukut. Tämä on hyväksyttävää vain, jos sisällön paljastumista ei pidetä ongelmana.
- **Julkaisu tapahtuu ennen keskiyötä, mutta ei liian aikaisin.** Bundle, jossa on luukku 4, on Last-Modified 2026-12-03 21:48:13 UTC = 23:48:13 Suomen aikaa, eli 11 min 47 s ennen avausta (22:00:00 UTC). Sisältö oli siis haettavissa JS:stä ennen avausta.
- **CDN palvelee johdonmukaista versiota.** Päivitystarkistus olettaa, että `index.html` ja sen viittaama bundle ovat samasta julkaisusta.
- **Yksi välilehti.** `opened`-tila olettaa yhden kirjoittajan.
- **Joulukuussa ei ole kesäaikasiirtymää.** EET on vakio (UTC+2) koko kampanjan ajan, joten `v()`:n kaksoiskorjaus ei joudu kovaan testiin. Clock jitter voi kuitenkin simuloida mitä tahansa.
- **Vuosi 2026 on kovakoodattu** (`f=2026`, luukku 25 = 2027-01-01). Kampanjan jälkeen "today"-merkintää ei ole ja kaikki luukut ovat auki.
- **Sisältö on luotettua.** Markdown renderöidään raakana HTML:nä ilman sanitointia.

## 12. Wildcard

- **Lukitus on esitys, ei suojaus.** Koko "luukku aukeaa keskiyöllä" -lupaus on vain UI-tason. Sisältö on julkisesti luettavissa bundlesta heti julkaisun jälkeen. Kysymys on tuotepäätös (ks. avoimet kysymykset), ei pelkkä bugi.
- **Kaksi kelloa, kaksi totuutta.** Lukitus käyttää *asiakkaan* kelloa, julkaisu tapahtuu *palvelimen* (GitHub Actions / ihminen) aikataululla. Näiden välinen ero tuottaa tilat "avattu mutta wrapping" (kello edellä tai julkaisu myöhässä) ja "sisältö bundlessa mutta lukittu" (julkaisu etuajassa). Kumpikin on oikeaa käytöstä vain, jos julkaisu ja kello osuvat yhteen.
- **Itseään päivittävä staattinen sivu.** Polling + reload on käytännössä hajautettu versionvaihtoprotokolla ilman versionumeroa: vertailuavain on scriptin polku. CDN-välimuisti (600 s, myös `no-store`-pyynnöille selaimen ohi, mutta ei CDN:n ohi) tekee siitä aikaherkän.
- **Busy-lykkäys** koskee vain dialogeja ja jingleä. Lukija, joka vain selaa tai lukee etusivua, voi saada reloadin kesken.
- **Saavutettavuus on tuotteen ydinarvo** (luukku 3 on saavutettavuudesta), joten saavutettavuusregressio on brändiriski, ei kosmeettinen vika.

## Assumptions

- Julkaistu bundle on ainoa tuotantokoodi. Palvelinpuolen logiikkaa ei ole (GitHub Pages on staattinen).
- `In()` = 0 tarkoittaa, että tuotannossa ei ole aikasiirtymäkoukkua.
- Last-Modified kuvaa julkaisuhetkeä (GitHub Pages asettaa sen deployn mukaan).
- Testialusta ajaa sivua oikeassa selaimessa (headless Chromium/Firefox) ja voi peilata julkaistun artefaktin omaan staattiseen palvelimeen.

## Open Questions

- Onko sisällön saatavuus bundlessa ennen keskiyötä hyväksytty kompromissi vai tahaton? Muuttaa ominaisuuden `no-door-content-published-before-unlock` statusta. `(needs human input)`
- Mikä on julkaisuprosessin aikataulu (manuaalinen, cron)? Bundlen Last-Modified 23:48 Suomen aikaa viittaa manuaaliseen julkaisuun juuri ennen keskiyötä. `(needs human input)`
- Hyväksytäänkö, että käyttäjä avaa julkaistut luukut siirtämällä kelloa? (Black-box-havainto: on mahdollista.) `(needs human input)`
