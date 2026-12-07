"""Luukun 8 kuvat k6:n tuloksista.

    python3 perf/chart.py            # kirjoittaa upcoming/08/*.svg

Lukee perf/results/midnight-hosted.csv ja perf/results/breakpoint-local.csv.gz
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
        'm_title': 'Midnight from our own office line: 20 new visitors a second',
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
    },
}


def fmt(n):
    return f'{n:,}'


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


def midnight(lang):
    t = LABELS[lang]
    rows = list(csv.DictReader(open(os.path.join(RESULTS, 'midnight-hosted.csv'))))
    t0 = min(int(r['timestamp']) for r in rows)
    sec = per_second(rows, t0)
    end = max(sec)
    # Suunniteltu tulijoiden määrä midnight.js:n vaiheista (PEAK=20, QUIET=1).
    stages = [(0, 1), (20, 1), (22, 20), (37, 20), (57, 1), (67, 1)]

    def planned(s):
        for (a, va), (b, vb) in zip(stages, stages[1:]):
            if a <= s <= b:
                return va + (vb - va) * (s - a) / (b - a)
        return 0

    arrive = [planned(s + 0.5) for s in range(end + 1)]
    loading = [max([float(r['metric_value']) for r in sec[s]['vus']] or [0]) for s in range(end + 1)]
    slowest = max(float(r['metric_value']) for r in rows if r['metric_name'] == 'http_req_duration') / 1000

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
    out.append(f'<text x="{X(peak) - 12:.1f}" y="{Y(loading[peak]) + 4:.1f}" font-size="12" fill="{INK}" text-anchor="end">{t["m_note"]}</text>')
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


if __name__ == '__main__':
    for lang in LABELS:
        suffix = '' if lang == 'en' else f'.{lang}'
        for name, draw in (('midnight-hosted', midnight), ('breakpoint-local', breakpoint)):
            path = os.path.join(OUT, f'{name}{suffix}.svg')
            open(path, 'w').write(draw(lang))
            print(path)
