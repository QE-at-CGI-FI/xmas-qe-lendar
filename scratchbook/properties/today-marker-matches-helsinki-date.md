# today-marker-matches-helsinki-date

## Todistepolku
- `ne(now)` (@219551): Helsingin osat `g(now)` → `2026-12-1..24` → päivä, `2027-01-01` → 25, muuten `null`.
- `ae`: `isToday: e === S`. `or`: badge "Today" vain, jos `r && t` (today ja unlocked).

## Vikaskenaario
Selaimen TZ = America/New_York, ja paikallisesti on 3.12. klo 18:00 (Helsingissä 4.12. klo 01:00) → today = 4. Oikein Suomen ajan mukaan, mutta voi hämmentää käyttäjää. Ei vika.

## Havainnot
- 25.–31.12. ei "today"-merkintää. Badge näkyy vain avatulla luukulla, joten today-lukittu-yhdistelmää ei näytetä.

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
