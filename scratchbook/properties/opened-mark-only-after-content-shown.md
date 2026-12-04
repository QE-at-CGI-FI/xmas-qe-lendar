# opened-mark-only-after-content-shown

## Todistepolku
- `ae(e).onOpen` `Ar`:ssa (@450965): `() => { p(e); o[e] && a(e) }`, eli merkintä tehdään vain, jos sisältö `o[e]` on olemassa.
- Lukittu klikkaus ei kutsu `onOpen`ia (`or` @442112).
- Merkintä tehdään **ennen** kuin dialogi on renderöity. Jos renderöinti kaatuisi (esim. `marked`-poikkeus), merkintä olisi jo tehty. `marked`-parsinta tapahtuu kuitenkin moduulin latauksessa (`jn` → `M.parse`), joten kaatuminen tapahtuisi jo silloin.

## Vikaskenaario
Kielifallback: UI-kieli `sv`, sisältö vain `en` → merkintä tehdään (sisältö näytetään englanniksi). Tämä on hyväksyttävää. Avoin riski on vain wrapping- ja lukitustapauksissa, jotka bundle käsittelee oikein.

## Havainnot
- Ominaisuus todennäköisesti pitää. Arvo on regressiosuojassa ja kellohyppy-lomituksessa.

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
