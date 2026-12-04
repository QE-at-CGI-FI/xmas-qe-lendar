# campaign-window-edges

## Todistepolku
- `f = 2026` kovakoodattu. `b(25) = v(2027,1,1)`. `ne` palauttaa null kampanjan ulkopuolella.
- `rr`: kun `re` on null → "All doors are open. Thank you for counting down with us, and happy new year!".
- Ennen 1.12.: `re` → luukku 1 → "The first door opens in Nd hh:mm:ss".

## Vikaskenaario
Kello 1970 tai 2100: `g()` ja `Intl` toimivat, `v()` laskee. Ei ilmeistä vikaa. Pitkät aikavälit testaavat `nr`:n päivämuotoilua (esim. 20 000 päivää).

## Havainnot
- Deterministinen, eli yksikkötestialuetta. Arvo on siinä, että kellohypyt kattavat tämän ilmaiseksi.

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
