---
sut_path: /Users/maaretp/Documents/cgi-code/xmas-qe-lendar
commit: 83820f59d3a59d5eaf969f131c08f3b831671521
updated: 2026-12-04
analysis_mode: black-box
sut_url: https://qe-at-cgi-fi.github.io/xmas-qe-lendar/
external_references: []
---

# Property Relationships

## Aikafunktio (`b`/`v`/`ee`) ja kellohypyt
Properties: unlock-at-helsinki-midnight-any-timezone, unlocked-doors-form-date-prefix, today-marker-matches-helsinki-date, countdown-targets-next-locked-door, campaign-window-edges, locked-door-never-shows-content
Notes: Kaikki riippuvat samasta Helsinki-aikamoduulista (app.js @218615–219700) ja samasta `now`-lähteestä. `unlock-at-helsinki-midnight-any-timezone` todennäköisesti dominoi ominaisuutta `unlocked-doors-form-date-prefix` (oikeat instantit → prefiksi seuraa) ja osittain ominaisuutta `campaign-window-edges`. `today-marker…` ja `countdown…` käyttävät eri funktioita (`ne`, `re`) samalle pohjalle, joten ne voivat hajota erikseen.

## Keskiyön siirtymä elävässä välilehdessä
Properties: door-unlocks-live-at-midnight, countdown-targets-next-locked-door, door-accessible-name-matches-state
Notes: 1 s tick (`Ln`) ohjaa kaikkia kolmea. Liveness (avautuu) ja safety (laskuri tai label ei valehtele siirtymän aikana) ovat saman siirtymän kaksi puolta.

## Julkaisu ↔ päivitystarkistus ↔ reload
Properties: wrapping-door-eventually-gets-content, auto-reload-never-interrupts-reader, at-most-one-auto-reload-per-release, update-check-ignores-failed-fetches, stale-tab-content-assets-resolve
Notes: Kaikki kulkevat `Gn`/`Wn`/`Bn`-polun kautta (app.js @436866–437900). Liveness (`wrapping…`) ja safety (`auto-reload…`, `at-most-one…`) ovat jännitteessä: aggressiivisempi reload parantaa livenessiä, mutta heikentää turvallisuutta. `stale-tab…` on seuraus busy-lykkäyksestä: mitä pidempään vanha välilehti elää, sitä todennäköisempi rike.

## Kahden kellon ongelma (asiakas vs. julkaisu)
Properties: no-door-content-published-before-unlock, wrapping-door-eventually-gets-content, locked-door-never-shows-content
Notes: Sama juurisyy: lukitus on asiakkaan kellossa ja sisällön saatavuus julkaisuaikataulussa. Etuajassa julkaisu → vuoto (`no-door…`). Myöhässä julkaisu → wrapping (`wrapping…`). `locked-door…` suojaa vain UI-tasolla.

## localStorage-tila
Properties: opened-marks-not-lost-across-tabs, opened-mark-only-after-content-shown, corrupt-storage-never-breaks-board, language-resolution-precedence
Notes: Sama `zn`-hook kolmelle ensimmäiselle. `opened-marks-not-lost-across-tabs` ja `corrupt-storage…` jakavat luku- ja kirjoitusmallin (luku mountissa, kokonaisylikirjoitus). Kielitila (`$n`) on erillinen avain, mutta sillä on sama last-writer-wins-malli.

## Sisältö ja kieli
Properties: content-language-fallback-is-announced, released-content-assets-resolve, draft-banner-unreachable-in-production, door-accessible-name-matches-state, dialog-always-closable
Notes: Riippuvat siitä, mitä julkaisu tuo bundleen (`Fn`). Custom fault -julkaisu, jossa kieliä puuttuu, kuvia puuttuu tai `draft: true` on asetettu, harjoittaa kaikkia.

## Easter egg
Properties: jingle-plays-at-most-once-concurrently, auto-reload-never-interrupts-reader
Notes: Jingle on yksi busy-ehdoista. Egg-polun saavuttaminen (`Reachable`) on edellytys sille, että reload-lykkäys jinglen aikana tulee testatuksi.

## Saavutettavuus ja modaalit (evaluoinnin täydennys)
Properties: dialog-always-closable, reduced-motion-disables-animations, door-accessible-name-matches-state, jingle-plays-at-most-once-concurrently
Notes: Saavutettavuus on tuotteen ydinarvo. `dialog-always-closable` jakaa `showModal`-inert-mekanismin ja busy-ehdon ominaisuuden `auto-reload-never-interrupts-reader` kanssa. Jumiutunut dialogi pitäisi myös reloadin lykättynä ikuisesti, mikä on suspected dependency. `reduced-motion…` ja `jingle…` koskevat samaa lumisadetta (`.snow`).
