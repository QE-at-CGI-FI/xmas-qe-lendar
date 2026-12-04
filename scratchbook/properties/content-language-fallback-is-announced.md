# content-language-fallback-is-announced

## Todistepolku
- `Nn` (@435396): `e[t] ?? (On[t] && e[On[t]]) ?? e.en ?? Object.values(e)[0]`, kun `On = {savo:'fi'}`.
- `sr` (@443401): `o = t && t.lang !== i ? t.lang : null` → ilmoitus `onlyAvailable(inLanguage[o])`. Sisältösäiliö `<div lang={kn[t.lang].htmlLang}>`. Savon `htmlLang` = `fi-x-savo`.
- Kaikilla neljällä nykyisellä luukulla on kaikki viisi kieltä, joten fallback ei nyt aktivoidu. Polku on piilevä ja vaatii julkaisun, jossa kieliä puuttuu.

## Vikaskenaario
Savo-UI, luukulla vain fi → fallback fi, ilmoitus "Tämä luukku löötyy vuan suomeksi". Oikein. Savo-UI, luukulla vain en → fallback en (koska fi puuttuu). Oikein. Jos `On`-fallback antaa `fi`:n, mutta sisältö on merkitty `fi`:ksi ja UI on `savo`, ilmoitus näkyy. Onko se toivottua? Avoin kysymys: savo ja fi ovat sama kieli, mutta eri murre.

## Avoimet kysymykset
- Onko fallback-ilmoitus toivottu savo→fi-tapauksessa? Jos ei, ilmoitusehdon pitää huomioida `On`-fallback, ja invariantti muuttuu muotoon `noticeShown == (contentLang != uiLang && contentLang != On[uiLang])`.

## Havainnot
- Testialustan arvo: custom fault -julkaisu, jossa kieliversioita puuttuu, ja kielen vaihto dialogin ollessa auki.

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
