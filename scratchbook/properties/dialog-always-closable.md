# dialog-always-closable

Lähde: evaluoinnin aukko (Coverage Balance #2).

## Todistepolku
- `sr` (@443401) ja `dr` (tekijät): natiivi `<dialog>` + `showModal()`. Sulku: `onClose` (Esc → natiivi `close`-tapahtuma), ×-painike `onClick: n`, taustaklikkaus `e.target === e.currentTarget && n()`.
- Effect synkronoi: `door !== null && !t.open && t.showModal()`, `door === null && t.open && t.close()`.
- Luukun 1 sisällössä on YouTube-nocookie-iframe (`loading="lazy"`). Luukuissa 2–4 on kuvia `days/NN/`-polussa.

## Vikaskenaario
- Verkkovika YouTubeen tai kuviin → iframe tai kuva ei lataudu. Dialogin pitää silti sulkeutua, ja ruudukon pitää olla klikattava (`showModal` tekee muusta sivusta inertin).
- Nopea avaa → sulje → avaa -sarja, kellohyppy tai lykätty reload välissä: effect-synkronointi voi jäädä tilaan, jossa `door !== null` mutta dialogi ei ole auki, tai päinvastoin.
- Kaksi dialogia (luukku + tekijät) ei pitäisi voida olla auki yhtä aikaa, koska `showModal` estää taustan klikkaukset.

## Invariantti-idea
`Always(after close action: no dialog[open] && door buttons receive clicks)` ja `Always(count(dialog[open]) <= 1)`.

## SUT-instrumentointi
Ei tarvita. Workload havaitsee DOM-tilan. **Puuttuu**, jos haluttaisiin SUT-puolelle.

## Avoimet kysymykset
- Ei avoimia kysymyksiä.
