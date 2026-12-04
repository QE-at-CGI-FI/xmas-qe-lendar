# opened-marks-not-lost-across-tabs

## Todistepolku
- `zn` (@436547):
  - Alkuarvo: `new Set(JSON.parse(localStorage.getItem('xmas-qe-lendar:opened') ?? '[]'))`, luetaan **vain mountissa**.
  - Lisäys: `t(t => { if (t.has(e)) return t; let n = new Set(t).add(e); localStorage.setItem(Rn, JSON.stringify([...n])); return n })`, eli kirjoitetaan **koko muistin joukko**.
- `storage`-tapahtumakuuntelijaa ei ole koko bundlessa (grep: `storage` esiintyy vain `localStorage`-nimissä).

## Vikaskenaario
1. Välilehti A ja B ladataan, molemmilla `opened = {1}`.
2. A avaa luukun 2 → tallennus `[1,2]`.
3. B avaa luukun 3 → tallennus `[1,3]`, ja luukku 2 katoaa.
4. Reload → luukku 2 näkyy avaamattomana.

## Havainnot
- Todennäköinen käyttöpolku: jaettu linkki avautuu uuteen välilehteen, vaikka vanha olisi auki (oletus käyttötavasta, ei havaittu sivustolta).
- Myös automaattinen reload A:ssa ennen B:n kirjoitusta palauttaa A:n tilaksi B:n version.

## SUT-instrumentointi
- `Always(stored ⊇ inMemory)` ennen `setItem`iä (luettu tuoreeltaan) havaitsisi ylikirjoituksen. **Puuttuu.** Workload-tarkistus riittää.

### Investigation Log

#### Ilmeneekö kilpatilanne oikeassa selaimessa?
- Examined: `zn`, koko bundle `addEventListener`-kutsujen osalta (vain `keydown` ja `visibilitychange` sovelluskoodissa).
- Found: mekanismi on yksiselitteinen. Ei uudelleenlukua eikä mergeä.
- Not found: selainajoa.
- Conclusion: `(partial: …)`. Toisto vaatii kaksi Playwright-sivua samassa kontekstissa.

**2026-12-04, uudelleentutkinta Bombadililla (hostattu versio, Chrome headless):**
- Examined: `bombadil/calendar.spec.ts`, ominaisuus `openedMarksNotLostAcrossTabs`. "Toinen välilehti" on saman originin iframe (`openDoorInOtherTab`), joka jakaa `localStorage`n.
- Found: rike toistui 90 s:n ajossa (1 kpl) ja 5 min:n ajossa (2 kpl). Polku: pääsivu avaa luukun 4 → `[4]`, toinen välilehti avaa luukun 1 → `[4,1]`, pääsivu avaa luukun 3 → `[4,3]`. Luukku 1 katoaa.
- Conclusion: **vahvistettu vika**, kysymys suljettu. Toisto: `npm run bombadil`.
