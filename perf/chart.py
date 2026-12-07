"""Luukun 8 kuvat k6:n tuloksista.

    python3 perf/chart.py            # kirjoittaa upcoming/08/*.svg

Lukee perf/results/midnight-hosted.csv, midnight-hosted-after.csv ja breakpoint-local.csv.gz
(k6 run --out csv=...). Tekstit ovat LABELS-sanakirjassa kielittäin.
"""

import collections
import csv
import gzip
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RESULTS = os.path.join(ROOT, 'perf', 'results')
OUT = os.path.join(ROOT, 'upcoming', '08')

INK, PURPLE, LAVENDER, RED, GRID, BG, MUTED = '#1e0a4c', '#5236ab', '#c0c3e6', '#c4122f', '#ddd6ee', '#f7f5fc', '#5c5470'
FONT = "system-ui, -apple-system, 'Segoe UI', sans-serif"

LABELS = {
    'en': {
        'm_title': 'Midnight from our remote office: 20 new visitors a second',
        'm_arrive': 'New visitors a second',
        'm_loading': 'Visitors still waiting for the page',
        'm_note': 'Our line is full at 22 MB/s',
        'm_slowest': 'slowest picture: {s} s',
        'm_x': '{s} s',
        'b_title': 'How many visitors a second one laptop can serve',
        'b_demand': 'if everyone got in',
        'b_served': 'visitors served',
        'b_fail': 'connections time out',
        'b_ceiling': 'ceiling: about {n} a second',
        'b_x': 'new visitors arriving a second',
        'c_title': 'The same midnight, before and after the lighter pictures',
        'c_before': 'Before: 868 kB a visit',
        'c_after': 'After: 321 kB a visit',
        'c_y': 'visitors still waiting for the page',
    },
    'fi': {
        'm_title': 'Keskiyö etäkonttorilta: 20 uutta kävijää sekunnissa',
        'm_arrive': 'Uusia kävijöitä sekunnissa',
        'm_loading': 'Sivua yhä odottavia kävijöitä',
        'm_note': 'Linjamme on täynnä: 22 Mt/s',
        'm_slowest': 'hitain kuva: {s} s',
        'm_x': '{s} s',
        'b_title': 'Montako kävijää sekunnissa yksi läppäri palvelee',
        'b_demand': 'jos kaikki pääsisivät sisään',
        'b_served': 'palveltuja kävijöitä',
        'b_fail': 'yhteydet aikakatkaistaan',
        'b_ceiling': 'katto: noin {n} sekunnissa',
        'b_x': 'uusia kävijöitä sekunnissa',
        'c_title': 'Sama keskiyö ennen kevyempiä kuvia ja niiden jälkeen',
        'c_before': 'Ennen: 868 kt käynti',
        'c_after': 'Jälkeen: 321 kt käynti',
        'c_y': 'sivua yhä odottavia kävijöitä',
    },
    'savo': {
        'm_title': 'Keskiyö etäkonttorilta: 20 uutta kävijee sekunnissa',
        'm_arrive': 'Uusia kävijöetä sekunnissa',
        'm_loading': 'Sivuva yhä oottavia kävijöetä',
        'm_note': 'Linja on täännä: 22 Mt/s',
        'm_slowest': 'hitain kuva: {s} s',
        'm_x': '{s} s',
        'b_title': 'Montako kävijee sekunnissa yks läppäri jaksaa palvella',
        'b_demand': 'jos kaekki pääsis sisään',
        'b_served': 'palveltuja kävijöetä',
        'b_fail': 'yhteyvet aekakatkastaan',
        'b_ceiling': 'katto: suunnilleen {n} sekunnissa',
        'b_x': 'uusia kävijöetä sekunnissa',
        'c_title': 'Sama keskiyö ennen keviämpiä kuvia ja niitten jäläkeen',
        'c_before': 'Ennen: 868 kt käönti',
        'c_after': 'Jäläkeen: 321 kt käönti',
        'c_y': 'sivuva yhä oottavia kävijöetä',
    },
    'sv': {
        'm_title': 'Midnatt från vårt distanskontor: 20 nya besökare i sekunden',
        'm_arrive': 'Nya besökare i sekunden',
        'm_loading': 'Besökare som ännu väntar på sidan',
        'm_note': 'Vår linje är full vid 22 MB/s',
        'm_slowest': 'långsammaste bilden: {s} s',
        'm_x': '{s} s',
        'b_title': 'Hur många besökare i sekunden en bärbar dator klarar',
        'b_demand': 'om alla kom in',
        'b_served': 'betjänade besökare',
        'b_fail': 'anslutningar får timeout',
        'b_ceiling': 'tak: cirka {n} i sekunden',
        'b_x': 'nya besökare i sekunden',
        'c_title': 'Samma midnatt, före och efter de lättare bilderna',
        'c_before': 'Före: 868 kB per besök',
        'c_after': 'Efter: 321 kB per besök',
        'c_y': 'besökare som ännu väntar på sidan',
    },
    'fr': {
        'm_title': 'Minuit en télétravail : 20 nouveaux visiteurs par seconde',
        'm_arrive': 'Nouveaux visiteurs par seconde',
        'm_loading': 'Visiteurs qui attendent encore la page',
        'm_note': 'Notre ligne est pleine à 22 Mo/s',
        'm_slowest': 'image la plus lente : {s} s',
        'm_x': '{s} s',
        'b_title': 'Combien de visiteurs par seconde un portable peut servir',
        'b_demand': 'si tout le monde entrait',
        'b_served': 'visiteurs servis',
        'b_fail': 'les connexions expirent',
        'b_ceiling': 'plafond : environ {n} par seconde',
        'b_x': 'nouveaux visiteurs par seconde',
        'c_title': 'Le même minuit, avant et après des images plus légères',
        'c_before': 'Avant : 868 ko par visite',
        'c_after': 'Après : 321 ko par visite',
        'c_y': 'visiteurs qui attendent encore la page',
    },
}

LANG = 'en'


def fmt(n):
    """Tuhaterotin kielen tapaan: 1,250 / 1 250."""
    return f'{n:,}' if LANG == 'en' else f'{n:,}'.replace(',', '\u202f' if LANG == 'fr' else '\u00a0')


def svg_open(title, w=640, h=360):
    return [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" font-family="{FONT}">',
        f'<title>{title}</title>',
        f'<rect width="{w}" height="{h}" rx="16" fill="{BG}"/>',
        f'<text x="24" y="34" font-size="17" font-weight="700" fill="{INK}">{title}</text>',
    ]


def per_second(rows, t0):
    sec = collections.defaultdict(lambda: collections.defaultdict(list))
    for r in rows:
        s = int(r['timestamp']) - t0
        sec[s][r['metric_name']].append(r)
    return sec


def load_midnight(name):
    rows = list(csv.DictReader(open(os.path.join(RESULTS, name))))
    t0 = min(int(r['timestamp']) for r in rows)
    sec = per_second(rows, t0)
    end = max(sec)
    loading = [max([float(r['metric_value']) for r in sec[s]['vus']] or [0]) for s in range(end + 1)]
    slowest = max(float(r['metric_value']) for r in rows if r['metric_name'] == 'http_req_duration') / 1000
    return end, loading, slowest


def midnight(lang):
    t = LABELS[lang]
    end, loading, slowest = load_midnight('midnight-hosted.csv')
    # Suunniteltu tulijoiden määrä midnight.js:n vaiheista (PEAK=20, QUIET=1).
    stages = [(0, 1), (20, 1), (22, 20), (37, 20), (57, 1), (67, 1)]

    def planned(s):
        for (a, va), (b, vb) in zip(stages, stages[1:]):
            if a <= s <= b:
                return va + (vb - va) * (s - a) / (b - a)
        return 0

    arrive = [planned(s + 0.5) for s in range(end + 1)]

    x0, x1, y0, y1 = 64, 616, 316, 70
    ymax = 140
    X = lambda s: x0 + (x1 - x0) * s / end
    Y = lambda v: y0 - (y0 - y1) * v / ymax
    out = svg_open(t['m_title'])
    for v in range(0, ymax + 1, 20):
        out.append(f'<line x1="{x0}" y1="{Y(v):.1f}" x2="{x1}" y2="{Y(v):.1f}" stroke="{GRID}" stroke-width="1"/>')
        out.append(f'<text x="{x0 - 8}" y="{Y(v) + 4:.1f}" font-size="12" fill="{MUTED}" text-anchor="end">{v}</text>')
    for s in range(0, end + 1, 10):
        out.append(f'<text x="{X(s):.1f}" y="{y0 + 20}" font-size="12" fill="{MUTED}" text-anchor="middle">{t["m_x"].format(s=s)}</text>')
    bw = (x1 - x0) / (end + 1) * 0.8
    for s, v in enumerate(arrive):
        if v:
            out.append(f'<rect x="{X(s) - bw / 2:.1f}" y="{Y(v):.1f}" width="{bw:.1f}" height="{y0 - Y(v):.1f}" fill="{LAVENDER}"/>')
    pts = ' '.join(f'{X(s):.1f},{Y(v):.1f}' for s, v in enumerate(loading))
    out.append(f'<polyline points="{pts}" fill="none" stroke="{RED}" stroke-width="3" stroke-linejoin="round"/>')
    peak = max(range(end + 1), key=lambda s: loading[s])
    out.append(f'<text x="{X(peak) + 10:.1f}" y="{Y(loading[peak]) + 4:.1f}" font-size="13" font-weight="700" fill="{RED}">{int(loading[peak])}</text>')
    out.append(f'<text x="{X(peak) - 22:.1f}" y="{Y(loading[peak]) + 4:.1f}" font-size="12" fill="{INK}" text-anchor="end">{t["m_note"]}</text>')
    out.append(f'<text x="{x1}" y="{Y(70):.1f}" font-size="12" fill="{INK}" text-anchor="end">{t["m_slowest"].format(s=round(slowest))}</text>')
    # selite
    out.append(f'<rect x="{x0}" y="50" width="14" height="10" fill="{LAVENDER}"/>')
    out.append(f'<text x="{x0 + 20}" y="59" font-size="12" fill="{INK}">{t["m_arrive"]}</text>')
    out.append(f'<line x1="{x0 + 220}" y1="55" x2="{x0 + 240}" y2="55" stroke="{RED}" stroke-width="3"/>')
    out.append(f'<text x="{x0 + 246}" y="59" font-size="12" fill="{INK}">{t["m_loading"]}</text>')
    out.append('</svg>')
    return '\n'.join(out) + '\n'


def breakpoint(lang):
    t = LABELS[lang]
    rows = csv.DictReader(gzip.open(os.path.join(RESULTS, 'breakpoint-local.csv.gz'), 'rt'))
    win = collections.defaultdict(lambda: [0, 0])  # 5 s: [käyntejä, virheitä]
    t0 = None
    for r in rows:
        ts = int(r['timestamp'])
        t0 = ts if t0 is None else min(t0, ts)
        if r['metric_name'] == 'iterations':
            win[ts // 5 * 5][0] += 1
        elif r['metric_name'] == 'http_req_failed' and r['metric_value'].startswith('1'):
            win[ts // 5 * 5][1] += 1
    base = t0 // 5 * 5
    points = []
    for s in sorted(win):
        elapsed = s - base + 2.5
        demand = 10 + (3000 - 10) * elapsed / 180  # breakpoint.js: 10 -> 3000 / 3 min
        points.append((demand, win[s][0] / 5, win[s][1]))
    points = points[:-1]  # viimeinen ikkuna katkesi kesken (abortOnFail)
    ceiling = round(max(p[1] for p in points) / 25) * 25

    x0, x1, y0, y1 = 64, 616, 300, 70
    xmax = 1300
    ymax = 1300
    X = lambda v: x0 + (x1 - x0) * v / xmax
    Y = lambda v: y0 - (y0 - y1) * v / ymax
    out = svg_open(t['b_title'])
    for v in range(0, ymax + 1, 250):
        out.append(f'<line x1="{x0}" y1="{Y(v):.1f}" x2="{x1}" y2="{Y(v):.1f}" stroke="{GRID}" stroke-width="1"/>')
        out.append(f'<text x="{x0 - 8}" y="{Y(v) + 4:.1f}" font-size="12" fill="{MUTED}" text-anchor="end">{fmt(v)}</text>')
    for v in range(0, xmax + 1, 250):
        out.append(f'<text x="{X(v):.1f}" y="{y0 + 20}" font-size="12" fill="{MUTED}" text-anchor="middle">{fmt(v)}</text>')
    out.append(f'<text x="{(x0 + x1) / 2}" y="{y0 + 42}" font-size="12" fill="{INK}" text-anchor="middle">{t["b_x"]}</text>')
    out.append(f'<line x1="{X(0):.1f}" y1="{Y(0):.1f}" x2="{X(1250):.1f}" y2="{Y(1250):.1f}" stroke="{MUTED}" stroke-width="1.5" stroke-dasharray="5 5"/>')
    out.append(f'<text x="{X(1000) - 8:.1f}" y="{Y(1000) - 8:.1f}" font-size="12" fill="{MUTED}" text-anchor="end">{t["b_demand"]}</text>')
    fails = [p for p in points if p[2]]
    if fails:
        fx = X(fails[0][0]) - 10
        out.append(f'<rect x="{fx:.1f}" y="{y1}" width="{x1 - fx:.1f}" height="{y0 - y1}" fill="{RED}" opacity="0.08"/>')
        out.append(f'<text x="{x1 - 8}" y="{y0 - 10}" font-size="12" font-weight="700" fill="{RED}" text-anchor="end">{t["b_fail"]}</text>')
    pts = ' '.join(f'{X(d):.1f},{Y(s):.1f}' for d, s, _ in points)
    out.append(f'<polyline points="{pts}" fill="none" stroke="{PURPLE}" stroke-width="3" stroke-linejoin="round"/>')
    for d, s, f in points:
        out.append(f'<circle cx="{X(d):.1f}" cy="{Y(s):.1f}" r="4" fill="{RED if f else PURPLE}" stroke="#fff" stroke-width="1.5"/>')
    out.append(f'<line x1="{x0}" y1="{Y(ceiling):.1f}" x2="{x1}" y2="{Y(ceiling):.1f}" stroke="{PURPLE}" stroke-width="1" stroke-dasharray="2 4"/>')
    out.append(f'<text x="{x1 - 8}" y="{Y(ceiling) - 8:.1f}" font-size="13" font-weight="700" fill="{PURPLE}" text-anchor="end">{t["b_ceiling"].format(n=ceiling)}</text>')
    out.append(f'<text x="{X(points[3][0]) + 10:.1f}" y="{Y(points[3][1]) + 20:.1f}" font-size="12" fill="{PURPLE}">{t["b_served"]}</text>')
    out.append('</svg>')
    return '\n'.join(out) + '\n'


def compare(lang):
    """Sama keskiyö ennen ja jälkeen PNG-varakuvien poiston: sivua odottavat kävijät."""
    t = LABELS[lang]
    runs = [load_midnight('midnight-hosted.csv'), load_midnight('midnight-hosted-after.csv')]
    end = max(r[0] for r in runs)
    x0, x1, y0, y1 = 64, 616, 316, 78
    ymax = 140
    X = lambda s: x0 + (x1 - x0) * s / end
    Y = lambda v: y0 - (y0 - y1) * v / ymax
    out = svg_open(t['c_title'])
    for v in range(0, ymax + 1, 20):
        out.append(f'<line x1="{x0}" y1="{Y(v):.1f}" x2="{x1}" y2="{Y(v):.1f}" stroke="{GRID}" stroke-width="1"/>')
        out.append(f'<text x="{x0 - 8}" y="{Y(v) + 4:.1f}" font-size="12" fill="{MUTED}" text-anchor="end">{v}</text>')
    for s in range(0, end + 1, 10):
        out.append(f'<text x="{X(s):.1f}" y="{y0 + 20}" font-size="12" fill="{MUTED}" text-anchor="middle">{t["m_x"].format(s=s)}</text>')
    out.append(f'<text x="{x0}" y="{y1 - 10}" font-size="12" fill="{INK}">{t["c_y"]}</text>')
    for (e, loading, _), colour, key in zip(runs, (RED, PURPLE), ('c_before', 'c_after')):
        pts = ' '.join(f'{X(s):.1f},{Y(v):.1f}' for s, v in enumerate(loading))
        out.append(f'<polyline points="{pts}" fill="none" stroke="{colour}" stroke-width="3" stroke-linejoin="round"/>')
        peak = max(range(len(loading)), key=lambda s: loading[s])
        out.append(f'<circle cx="{X(peak):.1f}" cy="{Y(loading[peak]):.1f}" r="4" fill="{colour}" stroke="#fff" stroke-width="1.5"/>')
        out.append(f'<text x="{X(peak) + 10:.1f}" y="{Y(loading[peak]) + 5:.1f}" font-size="13" font-weight="700" fill="{colour}">{int(loading[peak])}</text>')
        out.append(f'<text x="{X(peak) + 10:.1f}" y="{Y(loading[peak]) - 12:.1f}" font-size="12" fill="{colour}">{t[key]}</text>')
    out.append('</svg>')
    return '\n'.join(out) + '\n'


if __name__ == '__main__':
    for lang in LABELS:
        LANG = lang
        suffix = '' if lang == 'en' else f'.{lang}'
        for name, draw in (('midnight-hosted', midnight), ('breakpoint-local', breakpoint), ('midnight-compare', compare)):
            path = os.path.join(OUT, f'{name}{suffix}.svg')
            open(path, 'w').write(draw(lang))
            print(path)
