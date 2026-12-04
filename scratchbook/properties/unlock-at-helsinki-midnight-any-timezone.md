# unlock-at-helsinki-midnight-any-timezone

## Todistepolku
- Väite UI:ssa: "A new door opens every midnight, Finnish time", lukittu-label "opens <date> at midnight Finnish time".
- Bundle @218615: `d='Europe/Helsinki'`, `f=2026`, `h=new Intl.DateTimeFormat('en-GB',{timeZone:d,…,hourCycle:'h23'})`.
- `_(e)` laskee Helsingin offsetin, `v(y,m,d,…)` (@219236) muuntaa Helsingin seinäkelloajan UTC:ksi kaksoiskorjauksella `o - _(o - _(o))`.
- `b(e)` (@219369): luukut 1–24 → `v(2026,12,e)`, 25 → `v(2027,1,1)`, muut → `RangeError`.
- Odotetut instantit: luukku N = `Date.UTC(2026,11,N-1,22)`, eli 30.11. klo 22:00Z luukulle 1, ja luukku 25 = `2026-12-31T22:00Z`.

## Vikaskenaario
Selaimen paikallinen vyöhyke vaikuttaa laskentaan (esim. Intl-toteutuksen bugi, puuttuva tzdata) → luukku aukeaa paikallisena keskiyönä tai tunnin väärään aikaan.

## Havainnot
- Joulukuussa Helsingissä ei ole siirtymää (EET, UTC+2), joten kaksoiskorjauksen kesäaika-haara ei aktivoidu luonnollisesti.
- `h` luodaan moduulin ylätasolla. Jos `timeZone` ei ole tuettu, `new Intl.DateTimeFormat` heittää RangeErrorin → koko moduuli kaatuu → `#root` jää tyhjäksi.

## SUT-instrumentointi
- Workload riittää (DOM vs. testialustan tiedossa oleva aika). SUT-puolen `Always(b(n) == expected[n])` moduulin alustuksessa olisi halpa. **Puuttuu.**

### Investigation Log

#### Miten sivu käyttäytyy ilman täyttä ICU:ta?
- Examined: bundle @218615–219700 (aikamoduuli), `Ar`-komponentti, React-root-mountin ympäristö.
- Found: `Intl.DateTimeFormat` muodostetaan ylätasolla ilman try/catchia, ja ErrorBoundarya ei löytynyt bundlesta (ei `componentDidCatch`-sovelluskoodia). Konstruktorin RangeError kaataa moduulin ennen `createRoot`-kutsua.
- Not found: ajoa oikeassa ICU-rajoitetussa selaimessa ei tehty.
- Conclusion: `(partial: …)`. Vahvistus vaatii ajon esim. Node `--with-intl=none` -ympäristössä tai vanhalla WebView:llä.
