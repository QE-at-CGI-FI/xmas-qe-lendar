# Bombadil-testit

Property-pohjaiset selaintestit hostatulle kalenterille
(https://qe-at-cgi-fi.github.io/xmas-qe-lendar/). Ominaisuudet tulevat
black-box-katalogista `scratchbook/property-catalog.md`. Exportin nimi on
katalogin slug camelCase-muodossa.

```sh
npm run bombadil           # calendar.spec.ts, 5 min
npm run bombadil:storage   # storage.spec.ts, 2 min
npx bombadil browser inspect bombadil/traces/calendar.bin   # tulosten tarkastelu
```

Exit code `2` tarkoittaa, että ainakin yksi ominaisuus rikkoutui.

## Tiedostot

- `helpers.ts`: selaimesta poimittu tila (`snapshot`) ja kalenterin aikamalli (Suomen keskiyö, UTC+2 marraskuusta maaliskuuhun).
- `calendar.spec.ts`: aikaportitus, avausmerkinnät, kieli, dialogit, saavutettavuus ja easter egg. Mukautetut toiminnot:
  - `timeTravel`: korvaa sivun `Date.now`:n, jolloin päästään luukkujen rajoille ja kampanjan ulkopuolelle.
  - `openDoorInOtherTab`: saman originin iframe toimii toisena välilehtenä, joka jakaa `localStorage`n.
  - `hammerLockedDoor` ja `konamiCode`: easter eggin laukaisijat.
- `storage.spec.ts`: korruptoidut `localStorage`-arvot ja uudelleenlataus.

## Katalogin kattavuus

Katettu (kokonaan tai havaittavalta osaltaan): `locked-door-never-shows-content`,
`unlock-at-helsinki-midnight-any-timezone` (selaimen oma aikavyöhyke),
`unlocked-doors-form-date-prefix`, `today-marker-matches-helsinki-date`,
`countdown-targets-next-locked-door`, `campaign-window-edges` (aikamatkoilla),
`opened-marks-not-lost-across-tabs`, `opened-mark-only-after-content-shown`,
`corrupt-storage-never-breaks-board`, `content-language-fallback-is-announced`,
`language-resolution-precedence` (painike vastaa `<html lang>`:ia),
`door-accessible-name-matches-state`, `dialog-always-closable` (yksi dialogi, Esc sulkee),
`released-content-assets-resolve`, `jingle-plays-at-most-once-concurrently`,
`draft-banner-unreachable-in-production`. Lisäksi Bombadilin oletusominaisuudet:
ei konsolivirheitä, ei 4xx/5xx-vastauksia, ei käsittelemättömiä poikkeuksia.

Ei katettu hostattua versiota vastaan:
- Julkaisuun sidotut ominaisuudet: `no-door-content-published-before-unlock`, `wrapping-door-eventually-gets-content`, `auto-reload-never-interrupts-reader`, `at-most-one-auto-reload-per-release`, `update-check-ignores-failed-fetches`, `stale-tab-content-assets-resolve`. Ne vaativat julkaisun tai verkkovian simulointia, eikä tuotantosivustolle voi tehdä kumpaakaan.
- `door-unlocks-live-at-midnight`: Bombadilissa ei ole reachability-assertiota.
- `reduced-motion-disables-animations`: Bombadilissa ei ole `prefers-reduced-motion`-emulointia.
- Selaimen aikavyöhykkeen vaihtelu: Bombadilissa ei ole vyöhykeasetusta, joten testi ajetaan koneen vyöhykkeellä.

## Löydökset 2026-12-04

- **`openedMarksNotLostAcrossTabs` rikkoutuu.** Kun kaksi välilehteä avaa luukkuja vuorotellen, toisen avausmerkintä katoaa (ks. `scratchbook/properties/opened-marks-not-lost-across-tabs.md`).
- Muut ominaisuudet pitivät 5 min (`calendar`) ja 2 min (`storage`) ajoissa.
