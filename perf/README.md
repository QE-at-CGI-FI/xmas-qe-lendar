# Suorituskykytestit (k6)

Kuormitustestit kalenterille [k6](https://grafana.com/docs/k6/latest/):lla.
Yksi kävijä (`lib/visit.js`) hakee sivun, skriptin, tyylit ja kuvat kuten
selain, ja avaa sitten päivän luukun (sen kuvat). Yhteensä 9 pyyntöä.

```sh
npm run build && npx vite preview --host 127.0.0.1 --port 4173   # paikallinen kohde

k6 run perf/smoke.js                       # 1 kävijä, 30 s
PEAK=300 k6 run perf/midnight.js           # keskiyön piikki, avoin malli
k6 run perf/breakpoint.js                  # murtumispiste, vain paikallisesti

# Julkaistua kalenteria vastaan vain kohteliaasti:
BASE_URL=https://qe-at-cgi-fi.github.io/xmas-qe-lendar/ k6 run perf/smoke.js
BASE_URL=https://qe-at-cgi-fi.github.io/xmas-qe-lendar/ PEAK=20 k6 run perf/midnight.js

# Kuvat luukkuun 8 (tulokset --out csv=perf/results/...):
python3 perf/chart.py
```

## Kohtelias raja

Julkaistu kalenteri on GitHub Pagesissa, jaetussa palvelussa. `lib/target.js`
pysäyttää testin ennen alkua, jos se pyytää julkaistua sivua vastaan yli 20 uutta
kävijää sekunnissa, ja `breakpoint.js` ei suostu ajamaan muuta kuin
paikallisesti.

## Huomioita

- Julkaistua sivua vastaan etäkonttorin verkkoyhteys (n. 175 Mbit/s) täyttyy jo 20
  kävijällä sekunnissa. Silloin mitataan omaa linjaa, ei GitHubia.
- Paikallisesti k6 ja `vite preview` jakavat saman koneen. Murtumispiste on
  koneen raja, ei minkään oikean palvelimen.
- `vite preview` kuuntelee oletuksena vain `::1`:ssä; k6 yhdistää `127.0.0.1`:een,
  siksi `--host 127.0.0.1`.
- `perf/results/` on gitignoressa: CSV:t ovat kymmeniä megatavuja.

## Tulokset 7.12.2026 (luukku 8)

| Testi | Kävijöitä | Pyyntöjä | Virheitä | Sivu p95 | Kaikki p95 |
|---|---|---|---|---|---|
| Savu, paikallinen | 30 | 270 | 0 | 2,3 ms | 7,7 ms |
| Savu, julkaistu | 25 | 225 | 0 | 128 ms | 187 ms |
| Keskiyö 20/s, julkaistu | 446 | 4 014 | 0 | 1,1 s | 6,9 s (hitain 42 s) |
| Keskiyö 20/s, julkaistu, kevyet kuvat | 546 | 4 914 | 0 | 340 ms | 451 ms (hitain 16 s) |
| Keskiyö 300/s, paikallinen | 8 414 | 75 726 | 0 | 1,4 ms | 2,3 ms |
| Murtumispiste, paikallinen | 31 719 | 268 369 | 2 715 | 140 ms | 476 ms |

Murtumispisteen katto noin 575 kävijää (5 300 pyyntöä) sekunnissa.

Luukkujen 6 ja 7 draw.io-kuvista poistettiin PNG-tekstivarakuvat
(`scripts/svg/strip-text-fallbacks.mjs`): käynti luukulla 7 kevenee 868 kt → 321 kt
(pakattuna). Uusintamittaus samalta etäkonttorilta samalla 20/s piikillä: kaikkien
pyyntöjen p95 6,9 s → 0,45 s, jonossa enimmillään 130 → 34 kävijää.
