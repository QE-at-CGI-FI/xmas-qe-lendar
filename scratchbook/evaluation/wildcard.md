---
sut_path: /Users/maaretp/Documents/cgi-code/xmas-qe-lendar
commit: 83820f59d3a59d5eaf969f131c08f3b831671521
updated: 2026-12-04
analysis_mode: black-box
sut_url: https://qe-at-cgi-fi.github.io/xmas-qe-lendar/
external_references: []
---

# Linssi 4: Wildcard

(Muut linssit: Platform Fit = sopiiko testialustalle, Coverage Balance = kattaako joukko riskit, Implementability = voiko tarkistaa topologiassa.)

## Löydökset

1. **Kehyksen kyseenalaistus: suurin riski on SUT:n ulkopuolella** (catalog-wide, bias). Black-box-havaintojen perusteella todennäköisimmät käyttäjälle näkyvät viat syntyvät julkaisun ajoituksesta (etuajassa → vuoto, myöhässä → wrapping) eivätkä selainkoodin lomituksista. Katalogi on painottunut selainlogiikkaan, koska se on se, mitä testialusta osaa ajaa. Ihmisen on päätettävä, halutaanko painopiste julkaisuputkeen (synteettinen monitori) vai selainkäytökseen.
2. **Puuttuva näkökulma: reload palatessa välilehdelle**. `visibilitychange → visible` laukaisee tarkistuksen, ja jos versio on muuttunut eikä dialogia ole auki, sivu latautuu **juuri kun käyttäjä palaa katsomaan sitä**. Tämä on erillinen polku busy-lykkäyksestä. Se on katettu ominaisuuden `auto-reload-never-interrupts-reader` avoimena kysymyksenä, mutta ansaitsisi oman havaintonsa. Kirjataan refinementiksi (lisää exploration-kulma).
3. **Outoa: savo on löydettävissä vain URL:n kautta**. Kielivalitsin näyttää savon vain, jos se on valittuna. `?lang=savo` ei tallennu ennen kuin käyttäjä vaihtaa kieltä, joten seuraava käynti ilman parametria palaa selaimen kieleen. Tämä ei ole ominaisuusrike vaan tuotehavainto. Kirjattu `language-resolution-precedence`-todisteeseen.
4. **Outoa: kampanjan jälkeen**. Sivu jää verkkoon, ja `f=2026` on kovakoodattu. 2.1.2027 jälkeen sivulla ei ole "today"-merkintää, ja laskurin paikalla on kiitosteksti. Katettu (`campaign-window-edges`).
5. **Ristiinlinssi**: `no-door-content-published-before-unlock` on Platform Fitin mukaan huono, mutta liiketoiminnalle tärkeä. Vaihtoehtoinen muotoilu, joka on testialustalla toteutettavissa: "selain ei koskaan näytä luukkua, jonka sisältö on bundlessa mutta jonka avaus on tulevaisuudessa", mikä on sama kuin `locked-door-never-shows-content`. Varsinainen vuoto on siis monitorikysymys.

## Passes
- Kahden kellon ongelma on tunnistettu ja klusteroitu.
