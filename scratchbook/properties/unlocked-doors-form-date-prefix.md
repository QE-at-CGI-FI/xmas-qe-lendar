# unlocked-doors-form-date-prefix

## Todistepolku
- `te(now) = p.filter(t => ee(t, now))`, kun `p = [1..25]` ja `ee = now >= b(t)`. `b` on monotonisesti kasvava luukkunumeron funktio (v(2026,12,1..24), v(2027,1,1)).
- Ruudukon järjestys on sekoitettu (`m`), joten visuaalinen tarkistus on vaikea.

## Vikaskenaario
Jos `v()`:n kaksoiskorjaus antaisi jollekin päivälle väärän offsetin (Intl-bugi), monotonisuus voisi rikkoutua. Teoreettinen riski joulukuussa.

## Havainnot
- Todennäköisesti pitää. Toimii halpana ristiintarkistuksena ominaisuudelle `unlock-at-helsinki-midnight-any-timezone` (jonka se implikoi).

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
