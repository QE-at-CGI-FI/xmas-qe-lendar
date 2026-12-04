# reduced-motion-disables-animations

Lähde: evaluoinnin aukko (Coverage Balance #3).

## Todistepolku
- CSS (`assets/index-BfKbejsW.css`): `@media (prefers-reduced-motion:reduce){*,:before,:after{transition:none!important;animation:none!important}}` ja `@media (prefers-reduced-motion:reduce){.snow{display:none}}`.
- Animaatiot: pop, wiggle, unwrap+glow (just-unlocked/ready), twinkle, sheen, snowfall (jingle).

## Vikaskenaario
Uusi animaatio JS:llä (esim. Web Animations API tai inline-tyyli) ohittaisi CSS-säännön. Nykyinen lumisade on CSS-animaatio inline-muuttujilla ja piilotetaan `display:none`lla.

## Havainnot
- Todennäköisesti pitää. Deterministinen, joten P3, regressioankkuri saavutettavuudelle.
- Jingle (ääni) soi myös reduced motion -tilassa. Se ei ole liikettä, eikä sitä kirjata rikkeeksi.

## Invariantti-idea
`Always(reducedMotion => forall el: getComputedStyle(el).animationName == 'none' && no visible .snow)`.

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
