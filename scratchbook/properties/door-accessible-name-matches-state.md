# door-accessible-name-matches-state

## Todistepolku
- `or` (@442112):
  - `h = unlocked ? (opened ? 'opened' : 'ready') : 'locked'` → luokka `door--${h}`.
  - `aria-label`: unlocked → `door(e) [+ ', Today'] + ', ' + date + (opened? openedSuffix) + (!hasContent? comingSoonSuffix)`. Locked → `doorLocked(e, date)`.
  - Luukku 25: `aria-label` puuttuu (`v = p ? void 0 : …`). Nimi muodostuu sisällöstä (kicker-päivä, "bar-b-QE", hint) + `sr-only`-suffiksi.
  - `aria-disabled = !unlocked`, `title` = lockedTooltip vain lukitulle.
- `lang`: luukku 25:n "bar-b-QE" on merkitty `lang="en"`.

## Vikaskenaario
Keskiyöllä tila vaihtuu, kun fokus on luukussa: label päivittyy, mutta ruudunlukija ei ilmoita (ei live-regionia). Tämä on hyväksyttävää. Rike olisi, jos `aria-disabled` ja visuaalinen luokka eroaisivat toisistaan, mitä ei voi tapahtua samassa renderissä.

## Havainnot
- Ominaisuus todennäköisesti pitää. Toimii regressioankkurina saavutettavuudelle, joka on tiimin oma teema (luukku 3).
- Huom.: luukku 25:n nimi ei sisällä sanaa "locked" lukittuna, vaan hint "The last door, after the wait". Kannattaa arvioida erikseen ihmisen kanssa (ei kirjattu rikkeeksi).

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
