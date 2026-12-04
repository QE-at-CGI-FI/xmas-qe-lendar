# jingle-plays-at-most-once-concurrently

## Todistepolku
- `Er` (@449766): `i = () => { n.current ||= (t(true), Cr(() => { n.current = null; t(false) })) }`. `n.current` estää päällekkäisyyden.
- Laukaisijat: `pr(fr)` Konami (`keydown`, viimeiset 10 näppäintä) ja `mr(7, 2500)`: sama kohde, ja peräkkäisten klikkausten väli ≤ 2,5 s (`Date.now()`), 7. klikkaus laukaisee.
- `Cr` (@448846): Web Audio. Lopetus `setTimeout((br+1.2)*1000)` tai stop → gain → 0, `ctx.close()` 300 ms myöhemmin.
- Unmount-cleanup kutsuu `n.current?.()`.

## Vikaskenaario
Kellohyppy taaksepäin klikkaussarjan aikana → `i - n.at` on negatiivinen ≤ 2500 → laskuri jatkuu. Harmitonta. Eteenpäin-hyppy nollaa sarjan.

## Havainnot
- `mr`:n vertailu käyttää `Date.now()`:ia ilman offsetia, eli kellohypyt vaikuttavat siihen suoraan.
- `Reachable("jingle started")` auttaa hakua löytämään egg-polun (7 nopeaa klikkausta on harvinainen satunnaisessa workloadissa).

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
