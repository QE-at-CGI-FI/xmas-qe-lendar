# language-resolution-precedence

## Todistepolku
- `Jn(search, stored, navLangs)` (@437980): `?lang` (jos `Dn` sisältää) → stored (jos validi) → `navLangs`-pääkieli, jos `Tn = [fi,en,sv,fr]` sisältää → `en`.
- `$n` (@438525): `setLang` tallentaa ja poistaa `?lang`:n `replaceState`illa. Effect asettaa `<html lang>`.
- Savo (`En`) ei koskaan valikoidu selaimen kielestä. Kielivalitsin näyttää savon vain, jos se on valittuna (`cr`: `Tn.includes(e) ? Tn : [...Tn, e]`).

## Havainnot
- Deterministinen, eli yksikkötestialuetta. P3. Kahden välilehden kielivaihto on last-writer-wins, mikä on hyväksyttävää.
- `?lang=savo` -linkki ei tallennu ennen kuin käyttäjä vaihtaa kieltä. Seuraava käynti ilman parametria palaa selaimen kieleen. Tämä on mahdollinen yllätys, joka kannattaa kirjata.

## Avoimet kysymykset
- Pitäisikö `?lang`-valinnan tallentua? Jos pitää, invariantti muuttuu: `?lang` → tallennettu arvo päivittyy heti.

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
