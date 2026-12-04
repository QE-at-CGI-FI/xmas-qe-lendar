# draft-banner-unreachable-in-production

## Todistepolku
- `Ar` (@450965): `[c, u] = useState(false)`, effect `useEffect(() => {}, [])` tyhjä, joten `c` on tuotannossa aina false. Banneri `c && <div class="draft-banner">Local preview: showing unreleased drafts from upcoming/</div>` (@451883).
- Draft-chip: `t?.draft && <span class="chip chip--draft">`. `draft` tulee sisällön front matterista (`draft === 'true'`). Nykyisessä bundlessa kaikilla 20 sisällöllä `draft=false`.

## Vikaskenaario
Julkaisu, jossa sisällöllä on `draft: true` → chip "Draft" näkyy tuotannossa. Banneri on tuotannossa tavoittamaton, mutta chip ei.

## Havainnot
- Kaksi eri polkua: banneri (rakenteellisesti tavoittamaton) ja chip (riippuu sisällöstä). Assertioviestit on pidettävä erillisinä: `Unreachable("draft banner rendered in production")` ja `Unreachable("draft chip rendered in production")`.

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
