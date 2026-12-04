---
sut_path: /Users/maaretp/Documents/cgi-code/xmas-qe-lendar
commit: 83820f59d3a59d5eaf969f131c08f3b831671521
updated: 2026-12-04
analysis_mode: black-box
sut_url: https://qe-at-cgi-fi.github.io/xmas-qe-lendar/
external_references: []
---

# Deployment-topologia

## Yhteenveto

SUT on staattinen SPA, eikä siinä ole palvelinlogiikkaa. Kaikki kiinnostava tapahtuu
**selaimessa** (kello, lukitus, localStorage, päivityspolli). Siksi minimitopologia
on: staattinen palvelin, joka peilaa julkaistun artefaktin, ja selainasiakas, joka
ajaa workloadia. Kolmas kontti (välimuistiproxy) on perusteltu vain CDN-käytöstä
testaaville ominaisuuksille. Se on valinnainen.

Black-box-rajauksen takia artefakti otetaan **julkaistulta sivulta** (`wget
--mirror` tai vastaava: `index.html`, `assets/*`, `days/NN/*`, ikonit), ei
buildaamalla repoa. "Julkaisu" simuloidaan vaihtamalla palvelimen palvelema
hakemisto (versio A → versio B).

```text
+-------------------------+        HTTP        +-------------------------+
| browser-client          | -----------------> | static-site             |
| Playwright + Chromium   | <----------------- | nginx, palvelee         |
| workload + assertiot    |                    | /srv/current -> vA|vB   |
+-------------------------+                    +-------------------------+
            |  (valinnainen)                              ^
            +--------> +-------------------------+ -------+
                       | cache-proxy (valinn.)   |
                       | nginx proxy_cache 600 s |
                       +-------------------------+
```

## Komponentit

### static-site (service)
- **Image**: virallinen `nginx:alpine` + mirroroidut artefaktit. Uusi Dockerfile: `COPY versions/ /srv/versions/`, symlinkki `/srv/current`.
- **Rooli**: SUT:n "palvelin" (GitHub Pagesin korvike).
- **Ajaa**: nginx, `root /srv/current`, polku `/xmas-qe-lendar/` (polun on vastattava `origin+pathname`-pollia), `Cache-Control: max-age=600` kuten tuotannossa, 404 tuntemattomille poluille.
- **Yhteydet**: browser-client → static-site:80.
- **Replikat**: 1. Kahden version heiluntaskenaario (`at-most-one-auto-reload-per-release`) vaatii joko cache-proxyn tai **toisen** static-site-instanssin, joka palvelee vanhaa versiota, ja DNS-/proxy-kierron niiden välillä. Tämä lisätään vain sitä ominaisuutta varten.

### browser-client (client)
- **Image**: `mcr.microsoft.com/playwright` (Node) + testitemplate `<test-root>/xmas/`.
- **Rooli**: workload. Emittoi `setup_complete`, kun static-site vastaa 200, ja jää odottamaan.
- **Ajaa**: test commandit, jotka avaavat 1–2 sivua samassa selainkontekstissa (sama `localStorage`), asettavat `TZ`:n (kontin ympäristö tai Playwrightin `timezoneId`), lukevat DOM:ia ja kirjaavat navigaatiot.
- **SDK**: testialustan JS/TS-SDK workloadiin. SUT-puolen instrumentointi ei ole mahdollista black-boxina ilman buildia. Ks. avoimet kysymykset.

### cache-proxy (dependency, valinnainen)
- **Image**: `nginx:alpine` + `proxy_cache` 600 s.
- **Rooli**: simuloi Fastly-välimuistia. Tarvitaan ominaisuuksille `wrapping-door-eventually-gets-content` (viive) ja `at-most-one-auto-reload-per-release` (epäjohdonmukainen versio).
- **Perustelu**: ilman tätä CDN:n 600 s:n viive ja reunojen epäjohdonmukaisuus eivät näy testissä.

## Test commandit (luonnos)

| Komento | Tarkoitus |
|---|---|
| `parallel_driver_browse.ts` | Avaa sivun, klikkaa satunnaisia luukkuja, sulkee dialogeja, vaihtaa kieltä, tarkistaa Always-invariantit joka askeleella |
| `parallel_driver_two_tabs.ts` | Kaksi sivua, lomitetut luukkujen avaukset → `opened-marks-not-lost-across-tabs` |
| `singleton_driver_release.sh` | Custom-julkaisu: vaihtaa `/srv/current`in A→B satunnaisella hetkellä |
| `anytime_check_board.ts` | 25 luukkua, prefiksi, today-merkintä, laskuri |
| `eventually_wrapping_resolves.ts` | Faults pois → odottaa, että wrapping-luukku saa sisällön |
| `finally_reload_count.ts` | Reloadit julkaisua kohden ≤ 1 |

## Vikojen kattavuus

| Vika | Tarvitaanko | Mihin ominaisuuksiin |
|---|---|---|
| Clock jitter | **Kyllä (keskeinen)** | Kaikki ryhmän A ominaisuudet, egg-ajastus |
| Verkko browser↔static-site | Kyllä | päivitystarkistus, stale tab, kuvat |
| Node hang / throttling (browser) | Kyllä | live-avaus, laskuri |
| Node termination | Ei välttämätön | (selaimen kaatuminen ≈ reload, ei tuo uutta) |
| Custom: julkaisu | **Kyllä (keskeinen)** | ryhmä B, kieli, draft |
| Custom: localStorage-korruptio | Hyödyllinen | `corrupt-storage-never-breaks-board` |

Clock jitter vaikuttaa kaikkiin kontteihin yhtä aikaa. Se on tässä hyvä asia, koska
palvelimen ajalla ei ole merkitystä (paitsi Last-Modified). `no-door-content-published-before-unlock`
vaatii, että julkaisu-custom-fault käyttää testialustan aikaa julkaisuhetken
valintaan.

## Assumptions

- Testialusta tukee selainkonttia (Chromium vaatii jaettua muistia ja fontteja).
- Mirroroitu artefakti vastaa tuotantoa tavu tavulta (bundlen sha256 tarkistettavissa).
- Versio B (julkaisun simulointi) tarvitsee **toisen** artefaktin. Black-boxina sellainen saadaan vain mirroroimalla sivusto eri päivinä (esim. luukku 4 vs. luukku 5) tai muokkaamalla mirroria käsin (esim. poistamalla luukun sisältö bundlesta, jolloin syntyy wrapping-tila). Käsin muokattu bundle ei ole enää puhdas black-box.

## Open Questions

- Saako testiä varten tehdä buildin repon lähdekoodista (SUT-instrumentointi, `In()`-aikakoukku, eri versiot)? Se rikkoisi puhtaan black-box-rajauksen, mutta parantaisi hakua merkittävästi. `(needs human input)`
- Kerätäänkö sivustosta päivittäinen mirror joulukuun ajan versioparien saamiseksi? `(needs human input)`
