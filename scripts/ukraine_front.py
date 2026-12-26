#!/usr/bin/env python3
"""
Ukraine front line -- one small daily file for the map on ukraine.html.

WHAT IT DOES
  Reads VIINA 2.0 (Zhukov and Ayers, Georgetown University), which lists who controls each
  of about 33,000 towns and villages in Ukraine, day by day. VIINA takes a majority vote of
  five maps: its own event reports, DeepStateMap, ISW, UAControlMap and Wikipedia.
  Writes ukraine-front.json: the area under Russian control, the front line, contested
  places, and places that changed hands in the last 30 days.

WHY IT RUNS ON GITHUB
  The source file is about 37 MB zipped. The five backends have little memory, and a page
  must not download that. GitHub runs this once a day (.github/workflows/ukraine-front.yml)
  and stops early when the source has not changed.

LICENCE
  VIINA is under the Open Database License (ODbL 1.0). The file made here is offered under
  the same licence, and the page credits VIINA.

  python3 scripts/ukraine_front.py OUT.json [--previous OLD.json]
  Exit 0 = file written, 3 = source unchanged (nothing to do), 1 = could not build it.
"""
import argparse
import csv
import io
import json
import math
import re
import sys
import urllib.error
import urllib.request
import zipfile
from datetime import date, datetime, timedelta, timezone

RAW = 'https://raw.githubusercontent.com/zhukovyuri/VIINA/HEAD/Data/'          # small files + LFS pointers
BIG = 'https://media.githubusercontent.com/media/zhukovyuri/VIINA/HEAD/Data/'  # the large files themselves
AGENT = 'AsifahAnalytics-UkraineFront/1.0 (+https://asifahanalytics.com)'
CHANGE_DAYS = 30
MIN_PLACES = 25000            # fewer rows than this for a day = a broken or half-written file
SIMPLIFY_DEG = 0.004          # about 300-400 m: invisible at the zoom the page uses
MAX_NAMES = 40
SETTLED_DAYS = 5              # a change counts when both ends held for this many days in the file
CREDIT = ('Zhukov, Yuri and Natalie Ayers (2023). "VIINA 2.0: Violent Incident Information from News '
          'Articles on the 2022 Russian Invasion of Ukraine." Georgetown University.')


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': AGENT})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read()


def pointer_oid(year):
    """The LFS pointer holds the checksum of the big file, so a change costs 130 bytes to see."""
    try:
        m = re.search(rb'oid sha256:([0-9a-f]{64})', fetch(f'{RAW}control_latest_{year}.zip'))
        return m.group(1).decode() if m else None
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None                                   # no file for this year yet
        raise


def rows(blob):
    """Yield (place id, YYYYMMDD, status) from a control_latest zip without unpacking it whole."""
    with zipfile.ZipFile(io.BytesIO(blob)) as z:
        name = next(n for n in z.namelist() if n.lower().endswith('.csv') and not n.startswith('__MACOSX'))
        with z.open(name) as f:
            r = csv.reader(io.TextIOWrapper(f, encoding='utf-8', newline=''))
            head = [h.strip().strip('"') for h in next(r)]
            i, d, s = head.index('geonameid'), head.index('date'), head.index('status')
            for row in r:
                if len(row) > max(i, d, s):
                    yield row[i], row[d], row[s]


def as_day(text):
    digits = re.sub(r'\D', '', str(text).split('.')[0])
    return digits[:8] if len(digits) >= 8 else None


def as_id(text):
    try:
        return int(float(text))
    except (TypeError, ValueError):
        return None


def day_counts(blob):
    n = {}
    for _i, d, _s in rows(blob):
        n[d] = n.get(d, 0) + 1
    return {as_day(k): (k, v) for k, v in n.items() if as_day(k)}


def status_on(blob, raw_days):
    """{raw day: {place id: status}} for the days asked for, in one pass over the file."""
    out = {d: {} for d in raw_days}
    for i, d, s in rows(blob):
        if d in out and as_id(i) is not None:
            out[d][as_id(i)] = s.strip().upper()
    return out


def settled(maps):
    """Places with the same status on every one of these days. The five source maps update at
    different times, so the majority can flip back and forth; a flip is not a battle."""
    first, rest = maps[0], maps[1:]
    return {i: s for i, s in first.items() if all(m.get(i) == s for m in rest)}


# ---------- shapes ----------
def rings_of(feature):
    g = feature['geometry']
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    for p in polys:
        for ring in p:
            yield [(round(c[0], 5), round(c[1], 5)) for c in ring]


def edges_of(feature):
    for ring in rings_of(feature):
        for a, b in zip(ring, ring[1:]):
            if a != b:
                yield (a, b) if a < b else (b, a)


def chain(edges):
    """Join loose edges into the longest lines possible. Returns lists of points."""
    near = {}
    for a, b in edges:
        near.setdefault(a, []).append(b)
        near.setdefault(b, []).append(a)
    left = set(edges)
    lines = []

    def walk(p):
        line = [p]
        while True:
            for q in near[line[-1]]:
                e = (line[-1], q) if line[-1] < q else (q, line[-1])
                if e in left:
                    left.discard(e)
                    line.append(q)
                    break
            else:
                return line
    for p in [p for p, qs in near.items() if len(qs) != 2]:       # ends and junctions first
        while any(((p, q) if p < q else (q, p)) in left for q in near[p]):
            lines.append(walk(p))
    while left:                                                   # what remains is closed loops
        lines.append(walk(next(iter(left))[0]))
    return lines


def simplify(pts, tol):
    """Douglas-Peucker, without recursion."""
    if len(pts) < 3:
        return pts
    if pts[0] == pts[-1]:                                         # a loop: split at its far point
        far = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2)
        return simplify(pts[:far + 1], tol)[:-1] + simplify(pts[far:], tol) if 0 < far < len(pts) - 1 else pts
    keep, stack = {0, len(pts) - 1}, [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        (x1, y1), (x2, y2) = pts[i], pts[j]
        dx, dy = x2 - x1, y2 - y1
        length = math.hypot(dx, dy) or 1e-12
        best, at = 0, None
        for k in range(i + 1, j):
            d = abs(dy * (pts[k][0] - x1) - dx * (pts[k][1] - y1)) / length
            if d > best:
                best, at = d, k
        if best > tol:
            keep.add(at)
            stack += [(i, at), (at, j)]
    return [pts[k] for k in sorted(keep)]


def latlon(line):
    return [[round(y, 3), round(x, 3)] for x, y in line]          # Leaflet wants [lat, lon]


def area(ring):
    """Area of a ring in square km on a sphere."""
    t = 0.0
    for (x1, y1), (x2, y2) in zip(ring, ring[1:]):
        t += math.radians(x2 - x1) * (2 + math.sin(math.radians(y1)) + math.sin(math.radians(y2)))
    return t * 6371.0 ** 2 / 2


def build(features, now, before, day, day_before, now_settled=None):
    cells = {as_id(f['properties'].get('geonameid')): f for f in features}
    known = {i: s for i, s in now.items() if i in cells and s in ('UA', 'RU', 'CONTESTED')}
    if len(known) < MIN_PLACES:
        raise ValueError(f'only {len(known)} places have a status and a shape')
    ru = {i for i, s in known.items() if s == 'RU'}
    if not 0.02 < len(ru) / len(known) < 0.6:
        raise ValueError(f'{len(ru)} of {len(known)} places under Russian control: not believable')

    sides = {}                                                    # edge -> places on each side
    for i, f in cells.items():
        for e in edges_of(f):
            sides.setdefault(e, []).append(i)
    outline = [e for e, who in sides.items() if sum(w in ru for w in who) == 1]
    front = [e for e, who in sides.items() if len(who) == 2 and sum(w in ru for w in who) == 1]

    def size(i):
        return abs(sum(area(r) for r in rings_of(cells[i])))
    total = sum(size(i) for i in cells)
    occupied = sum(size(i) for i in ru)

    def place(i):
        p = cells[i]['properties']
        return {'name': p.get('asciiname') or p.get('name'), 'region': p.get('ADM1_NAME') or '',
                'lat': round(p['latitude'], 3), 'lon': round(p['longitude'], 3), 'pop': int(p.get('population') or 0)}

    def listed(ids):
        out = sorted((place(i) for i in ids), key=lambda p: (-p['pop'], p['name'] or ''))
        return {'count': len(out), 'places': out[:MAX_NAMES]}
    changes = None
    if before:
        sure = now if now_settled is None else now_settled
        both = [i for i in known if i in sure and before.get(i) in ('UA', 'RU', 'CONTESTED')]
        changes = {'since': day_before,
                   'to_russia': listed(i for i in both if known[i] == 'RU' and before[i] != 'RU'),
                   'to_ukraine': listed(i for i in both if known[i] == 'UA' and before[i] == 'RU')}
    areas = [simplify(l, SIMPLIFY_DEG) for l in chain(outline)]
    areas = [a for a in areas if len(a) >= 4 and a[0] == a[-1]]
    lines = [simplify(l, SIMPLIFY_DEG) for l in chain(front)]
    if not areas or not lines:
        raise ValueError('no area or no line came out')
    return {
        'as_of': f'{day[:4]}-{day[4:6]}-{day[6:]}',
        'occupied_pct': round(100 * occupied / total, 1),
        'areas': [latlon(a) for a in areas], 'front': [latlon(l) for l in lines],
        'contested': listed(i for i, s in known.items() if s == 'CONTESTED'),
        'changes': changes, 'places_read': len(known),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('--previous')
    a = ap.parse_args()
    old = {}
    if a.previous:
        try:
            old = json.load(open(a.previous, encoding='utf-8'))
        except (OSError, ValueError):
            pass
    this_year = datetime.now(timezone.utc).year
    blob = None
    for year in (this_year, this_year - 1):                       # early January: last year's file
        oid = pointer_oid(year)
        if not oid:
            continue
        if old.get('source_id') == oid:
            print(f"Source unchanged since the last run (map date {old.get('as_of')}). Nothing to do.")
            return 3
        blob = fetch(f'{BIG}control_latest_{year}.zip')
        days = day_counts(blob)
        good = sorted(d for d, (_k, n) in days.items() if n >= MIN_PLACES)
        if good:
            break
        print(f'No full day in the {year} file. Days: {sorted(days)[-3:]}')
        blob = None
    if blob is None:
        print('No usable VIINA control file: its layout may have changed')
        return 1
    day = good[-1]
    last = [days[d][0] for d in good[-SETTLED_DAYS:]]
    maps = status_on(blob, last)
    now, now_settled = maps[last[-1]], settled([maps[d] for d in last])
    want = (date(int(day[:4]), int(day[4:6]), int(day[6:])) - timedelta(days=CHANGE_DAYS)).strftime('%Y%m%d')
    if want[:4] != day[:4]:                                       # January: look in last year's file
        try:
            blob = fetch(f'{BIG}control_latest_{want[:4]}.zip')
            days = day_counts(blob)
            good = sorted(d for d, (_k, n) in days.items() if n >= MIN_PLACES)
        except urllib.error.HTTPError as e:
            print(f'Last year\'s file not read ({e.code}); no list of changes this time')
            good = []
    earlier = [d for d in good if d <= want]
    before, day_before = {}, None
    if earlier:
        day_before = earlier[-1]
        then = [days[d][0] for d in earlier[-SETTLED_DAYS:]]
        before = settled(list(status_on(blob, then).values()))
        day_before = f'{day_before[:4]}-{day_before[4:6]}-{day_before[6:]}'
    del blob
    shapes = json.loads(fetch(f'{RAW}gn_UA_tess.geojson'))['features']
    out = build(shapes, now, before, day, day_before, now_settled)
    out.update(source_id=oid, built_at=datetime.now(timezone.utc).isoformat(timespec='seconds'),
               source='VIINA 2.0', source_url='https://github.com/zhukovyuri/VIINA', credit=CREDIT,
               licence='ODbL 1.0', licence_url='https://opendatacommons.org/licenses/odbl/1-0/')
    text = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
    with open(a.out, 'w', encoding='utf-8') as f:
        f.write(text)
    ch = out['changes'] or {}
    print(f"Map date {out['as_of']}: {out['occupied_pct']}% under Russian control, {len(out['front'])} line parts, "
          f"{len(out['areas'])} areas, {out['contested']['count']} contested, {len(text) // 1024} KB, "
          f"since {ch.get('since')}: {(ch.get('to_russia') or {}).get('count')} places to Russia, "
          f"{(ch.get('to_ukraine') or {}).get('count')} back to Ukraine")
    for key in ('to_russia', 'to_ukraine'):
        print(f"  {key}: " + '; '.join(f"{p['name']} ({p['region']}, {p['lat']}, {p['lon']})" for p in (ch.get(key) or {}).get('places', [])))
    return 0


if __name__ == '__main__':
    sys.exit(main())
