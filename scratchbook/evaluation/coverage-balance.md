---
sut_path: /Users/maaretp/Documents/cgi-code/xmas-qe-lendar
commit: 83820f59d3a59d5eaf969f131c08f3b831671521
updated: 2026-12-04
analysis_mode: black-box
sut_url: https://qe-at-cgi-fi.github.io/xmas-qe-lendar/
external_references: []
---

# Linssi 2: Coverage Balance

## Löydökset

1. **Assertiotyyppien epätasapaino** (catalog-wide): 19 × Always, 2 × Sometimes, 1 × AlwaysOrUnreachable, 1 × Unreachable ja vain 1 Reachable (jingle). Hakuankkureita puuttuu harvinaisille poluille, jotka SUT-analyysi nimeää: "reload lykätty busy-tilan takia", "wrapping-tila saavutettu", "päivitystarkistus epäonnistui". Ehdotus: lisää `Reachable`-markkerit kyseisiin ominaisuuksiin (workload-havainnoin).
2. **Aukko: dialogin sulkeutuvuus ja vuorovaikutus** (gap). SUT-analyysi (kohta 1, `<dialog showModal>`) ja tuotekonteksti nostavat dialogin keskeiseksi. Mikään ominaisuus ei kuitenkaan tarkista, että dialogi sulkeutuu aina (Esc, ×, taustan klikkaus), myös kun upotukset (YouTube-iframe, kuvat) eivät lataudu verkkovian takia, ja että ruudukko on taas klikattava.
3. **Aukko: liikkeen vähentäminen** (gap). Saavutettavuus on tuotteen ydinarvo (SUT-analyysi kohta 12). CSS:ssä on 2 `prefers-reduced-motion`-lohkoa ja 7 animaatiota (wiggle, unwrap, pop, glow, sheen, twinkle, snowfall), mutta yksikään ominaisuus ei tarkista niiden kunnioittamista. Lumisade (60 hiutaletta) on erityisesti ongelmallinen vestibulaarisille käyttäjille.
4. **Ylipainotus**: ryhmä E sisältää kolme todennäköisesti pitävää deterministä ominaisuutta (`unlocked-doors-form-date-prefix`, `campaign-window-edges`, `today-marker…`). Ne ovat halpoja, joten ylipaino on hyväksyttävä.
5. **Komponenttijakauma**: kaikki ominaisuudet ovat selainpuolella. Se on oikein, koska palvelinlogiikkaa ei ole.

## Passes
- Riskialueet "kahden kellon ongelma", "itsensä päivittävä sivu" ja "localStorage ilman synkronointia" ovat kaikki katettuja.
- Safety, liveness ja reachability ovat kaikki edustettuina.

## Uncertainties
- Sisällön XSS-riski (markdown ilman sanitointia) jätetään pois: luottamusraja on repo, ei ajonaikainen syöte, eikä se ole vikainjektion alaa.
