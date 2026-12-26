#!/usr/bin/env python3
"""
GPS watch -- where planes report a poor GPS position, one small daily file for all regions.

WHAT IT DOES
  Each plane that sends ADS-B also says how good its own GPS position is (NIC and NACp).
  When many planes in one place report a poor one, someone is probably jamming or faking GPS.
  This reads adsb.lol's daily archive (every plane it heard that day) and counts, for each
  region box in gps_regions.json, the planes seen and the planes with a poor position.

WHY THE ARCHIVE AND NOT THE LIVE FEED
  The live feed refuses many reads from our servers (HTTP 429). The archive is published for
  anyone to download, once a day at about 03:30 UTC for the day before. It also holds every
  plane, so big regions such as Iran and Saudi Arabia can be judged. The price: it is a day old.

RULE (tested on Dec 22 and Dec 24 2026)
  Only airborne planes with their own ADS-B position and transponder version 1 or later count.
  A reading is poor when NIC is under 7 AND NACp is under 8. A plane is poor when it has 3 or
  more poor readings over at least a minute, so one glitch does not count.
    some signs: 5% of planes or more, and 4 planes     strong signs: 15% or more, and 6 planes
    under 40 planes in the day: too few planes to tell
  Quiet places (Spain, Japan, Mexico, US Midwest) read under 1%; the UK 0.6% and 2.7%.
  It is a sign, not proof. It sets no L0-L6 level.

LICENCE
  adsb.lol data is under the Open Database License (ODbL 1.0). The file made here is offered
  under the same licence, and the pages credit adsb.lol. The idea follows GPSJam's public FAQ;
  none of GPSJam's data is used.

  python3 scripts/gps_watch.py OUT.json [--previous OLD.json] [--days 1]
  Exit 0 = file written, 3 = nothing new, 1 = could not build it.
"""
import argparse
import gzip
import json
import os
import sys
import tarfile
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from multiprocessing import Pool

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = 'https://github.com/adsblol/globe_history_{year}/releases/download/{tag}/{tag}.tar.{part}'
AGENT = 'AsifahAnalytics-GPSWatch/1.0 (+https://asifahanalytics.com)'
MIN_FILES = 15000                      # a normal day has 40,000 to 65,000 planes; fewer = a broken archive
MIN_PLANES = 40
SOME_PCT, SOME_PLANES = 5.0, 4
STRONG_PCT, STRONG_PLANES = 15.0, 6
POOR_READINGS, POOR_SECONDS = 3, 60
DAYS_KEEP = 30
CREDIT = ('Contains information from adsb.lol, which is made available under the '
          'Open Database License (ODbL).')

with open(os.path.join(HERE, 'gps_regions.json'), encoding='utf-8') as _f:
    REGIONS = json.load(_f)            # "backend:region": [lat_min, lat_max, lon_min, lon_max]


class Parts:
    """The archive is one tar file cut into .aa, .ab ... Read the pieces as one stream."""
    def __init__(self, urls):
        self.urls, self.now = list(urls), None

    def read(self, n=-1):
        while True:
            if self.now is None:
                if not self.urls:
                    return b''
                self.now = open_url(self.urls.pop(0))
            data = self.now.read(n)
            if data:
                return data
            left = getattr(self.now, 'length', None)
            if left:                   # the connection closed early: never pass off half a day as a day
                raise OSError(f'download cut short, {left} bytes missing')
            self.now.close()
            self.now = None


def open_url(url, method='GET'):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': AGENT}, method=method), timeout=120)


def exists(url):
    try:
        open_url(url, 'HEAD').close()
        return True
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return False
        raise


def find(day):
    """Addresses of one day's pieces: the main server, or its stand-in. [] when not published yet."""
    for pod in ('prod-0', 'staging-0'):
        tag = f'v{day:%Y.%m.%d}-planes-readsb-{pod}'
        urls = []
        for part in ('aa', 'ab', 'ac', 'ad'):
            url = BASE.format(year=day.year, tag=tag, part=part)
            if not exists(url):
                break
            urls.append(url)
        if urls:
            yield urls


def read_plane(raw):
    """One plane's day -> {region: poor?} for each region it flew over; None if unreadable."""
    try:
        d = json.loads(gzip.decompress(raw))
    except (OSError, EOFError, ValueError):
        return None
    seen = {}
    for p in d.get('trace') or []:
        o = p[8] if len(p) > 8 else None
        if not isinstance(o, dict) or o.get('type') != 'adsb_icao' or not o.get('version') or p[3] == 'ground':
            continue
        nic, nacp = o.get('nic'), o.get('nac_p')
        if nic is None or nacp is None:
            continue
        poor = nic < 7 and nacp < 8
        for key, (a, b, c, e) in REGIONS.items():
            if a <= p[1] <= b and c <= p[2] <= e:
                s = seen.setdefault(key, [0, 0, 0])
                if poor:
                    s[1] = s[1] if s[0] else p[0]
                    s[0] += 1
                    s[2] = p[0]
    return {k: s[0] >= POOR_READINGS and s[2] - s[1] >= POOR_SECONDS for k, s in seen.items()}


def traces(stream):
    with tarfile.open(fileobj=stream, mode='r|', bufsize=1 << 20) as t:
        for m in t:
            if m.isfile() and 'trace_full' in m.name:
                yield t.extractfile(m).read()


def count_day(stream, workers=None):
    """Returns (files read, {region: [planes, poor planes]})."""
    files, out = 0, {k: [0, 0] for k in REGIONS}
    with Pool(workers) as pool:
        for r in pool.imap_unordered(read_plane, traces(stream), 64):
            if r is None:
                continue
            files += 1
            for k, poor in r.items():
                out[k][0] += 1
                out[k][1] += poor
    return files, out


def judge(planes, poor):
    if planes < MIN_PLANES:
        return {'planes': planes, 'poor': poor, 'pct': None, 'state': 'thin'}
    pct = round(100 * poor / planes, 1)
    state = ('strong' if pct >= STRONG_PCT and poor >= STRONG_PLANES else
             'some' if pct >= SOME_PCT and poor >= SOME_PLANES else 'none')
    return {'planes': planes, 'poor': poor, 'pct': pct, 'state': state}


def pattern(rows, day):
    """'new' = no sign on at least 3 earlier days of the last 14; 'usual' = signs on most of them."""
    first = (day - timedelta(days=14)).isoformat()
    past = [r for r in rows if first <= r[0] < day.isoformat() and r[1] != 'thin']
    if len(past) < 3:
        return None
    hits = sum(r[1] in ('some', 'strong') for r in past)
    return 'new' if not hits else 'usual' if hits * 2 > len(past) else None


def build(counts, old_days, day):
    regions, days = {}, {}
    for k, (planes, poor) in counts.items():
        j = judge(planes, poor)
        rows = [r for r in old_days.get(k, []) if r[0] != day.isoformat()]
        rows = sorted(rows + [[day.isoformat(), j['state'], j['pct']]])[-DAYS_KEEP:]
        j['pattern'] = pattern(rows, day) if j['state'] in ('some', 'strong') else None
        regions[k], days[k] = j, rows
    return {'date': day.isoformat(), 'regions': regions, 'days': days}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('--previous')
    ap.add_argument('--days', type=int, default=1, help='with no earlier file, also read this many days back')
    a = ap.parse_args()
    old = {}
    if a.previous:
        try:
            with open(a.previous, encoding='utf-8') as f:
                old = json.load(f)
        except (OSError, ValueError):
            pass
    today = datetime.now(timezone.utc).date()
    span = 3 if old.get('date') else max(1, a.days)
    todo = [today - timedelta(days=n) for n in range(span, 0, -1)]
    todo = [d for d in todo if d.isoformat() > old.get('date', '')]
    result = None
    history = old.get('days') or {}
    for day in todo:
        for urls in find(day):
            files, counts = count_day(Parts(urls))
            if files >= MIN_FILES:
                result = build(counts, history, day)
                history = result['days']
                print(f"{day}: {files} planes read; " + ', '.join(
                    f"{k} {r['pct']}%" for k, r in sorted(result['regions'].items(), key=lambda x: -(x[1]['pct'] or 0))
                    if r['state'] in ('some', 'strong')), flush=True)
                break
            print(f'{day}: only {files} planes in {urls[0]}; trying the stand-in', flush=True)
        else:
            print(f'{day}: no usable archive yet', flush=True)
    if not result:
        print(f"Nothing newer than {old.get('date')}.")
        return 3 if old.get('date') else 1
    result.update(built_at=datetime.now(timezone.utc).isoformat(timespec='seconds'), source='adsb.lol daily archive',
                  source_url='https://adsb.lol/', credit=CREDIT, licence='ODbL 1.0',
                  licence_url='https://opendatacommons.org/licenses/odbl/1-0/')
    with open(a.out, 'w', encoding='utf-8') as f:
        json.dump(result, f, separators=(',', ':'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
