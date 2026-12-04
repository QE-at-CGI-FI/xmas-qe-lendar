# corrupt-storage-never-breaks-board

## Todistepolku
- `zn`: `try { new Set(JSON.parse(raw ?? '[]')) } catch { new Set }`.
  - `"5"` → `new Set(5)` → TypeError → catch → tyhjä. OK.
  - `"{}"` → TypeError (ei iteroituva) → tyhjä. OK.
  - `"null"` → `new Set(null)` → tyhjä. OK.
  - `"\"abc\""` → `Set{'a','b','c'}`. Ei kaadu, ei vaikutusta.
  - `["3"]` → merkkijono `"3"` ≠ numero 3 → luukku 3 ei näy avattuna. Hiljainen tiedon "katoaminen", jos jokin aiempi versio tallensi merkkijonoja.
- `Qn`/`Jn` kieli: `qn(t)` validoi tallennetun kielen. Virheellinen arvo ohitetaan.
- `setItem` try/catch → quota-virhe niellään.

## Vikaskenaario
Selain, jossa `localStorage`-getteri heittää (Safari private, tiukka evästeasetus) → `localStorage.getItem` heittää try:n sisällä → OK. Pääsy itse `localStorage`-globaaliin tapahtuu try-lohkon sisällä molemmissa paikoissa.

## Havainnot
- Todennäköisesti pitää. Arvo on regressioissa ja ei-numeeristen merkintöjen tulkinnassa.

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
