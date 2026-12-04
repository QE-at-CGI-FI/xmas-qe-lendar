# countdown-targets-next-locked-door

## Todistepolku
- `re(now)` (@219661): ensimmäinen `p`:n luukku, jolla `b(t) > now` → `{door, at}`. Muuten `null` → `allOpen`.
- `nr(ms, unit)` (@439363): `Math.max(0, floor(ms/1000))` → `d unit hh:mm:ss`. Negatiivinen arvo ei ole mahdollinen.
- `rr` (@439546): nimi "The first door" / "The bar-b-QE door" / "Door N". `aria-live="off"`.

## Vikaskenaario
CPU throttling → tick myöhästyy → näytetty arvo on jäljessä enintään viiveen verran. Eheysvika olisi, jos nimetty luukku ≠ pienin lukittu.

## Havainnot
- `floor` → laskuri näyttää 00:00:00 viimeisen sekunnin ajan ennen avausta. ±1 s -toleranssi tarvitaan.

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
