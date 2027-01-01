#!/usr/bin/env python3
"""Add what a later round of the fitness research master holds to data/fitness.json.

    python3 -I scripts/add-branches.py --master <export.xlsx> --on YYYY-MM-DD [--out data/fitness.json]

The first build (scripts/build-data.py) reads production base info that is not part of this repository. A later round of
the register only adds rows and points, so this script reads the same export (.xlsx), leaves every row that stands as it
is, and appends what is new, by the same rules:

  rows      one row of 02_STORES by its outlet_id. A row already in the file is never changed, except that it is tied
            to the centre a later round accepted for it, and a later round's point is drawn for it when it had none and
            stands in no registered centre.
  brands    by brand_id from 01_BRANDS. A gym the register names without a brand is an independent one: it has no brand
            here either (`brand` -1) and stands under its own name.
  status    the sheet's operating_status, by the map of the first build (meta.statusMap).
  point     the row's own published point → its role. A point read from OpenStreetMap says so (`openstreetmap_point`); a
            point of the building or centre a branch stands in is that place's (`external_host_reference_point`).
  venue     common_retail_venue_ids with an accepted status → the venue of CityMETER · Shopping Center
            (../shoppingcenter/data/venues.json), its reference point, as in the first build.
  district  point → district outline (data/frames) · else venue → its reference point · else the words เขต/อำเภอ of the
            address inside the row's province, or the district it names right before that province · else the province · else none. A point and the sheet's province that
            disagree place the row nowhere and are listed (meta.conflicts).

What a published file may not carry (telephone numbers, e-mail addresses, LINE accounts, service addresses) is taken out
by scripts/publication_filter.py, as in the first build. The export never enters the repository.
"""
import argparse, collections, hashlib, json, math, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
from publication_filter import clean  # noqa: E402

SOURCE_OF = {'openstreetmap': 'openstreetmap', 'official_brand_page': 'official_operator_page', 'official_operator_page': 'official_operator_page',
             'secondary_page_naming_the_branch': 'secondary_page_naming_the_branch', 'government_register': 'government_register'}
OSM = 'https://www.openstreetmap.org/'


def sheet(wb, name):
    rows = list(wb[name].iter_rows(values_only=True))
    head = [str(h).strip() if h is not None else '' for h in rows[0]]
    return [dict(zip(head, r)) for r in rows[1:] if any(v not in (None, '') for v in r)]


def text(v):
    if v is None:
        return ''
    if hasattr(v, 'strftime'):
        return v.strftime('%Y-%m-%d')
    return re.sub(r'\s+', ' ', str(v)).strip()


def day(v):
    m = re.match(r'\d{4}-\d{2}-\d{2}', text(v))
    return m.group(0) if m else ''


def link(v):
    u = text(v)
    return u if re.match(r'https://[^\s]+$', u) and not re.search(r'(docs|drive|sheets)\.google\.com', u) else ''


class Districts:
    def __init__(self, index):
        self.index, self.items = index, []
        for p in index['provinces']:
            frame = json.loads((ROOT / 'data/frames' / f'{p["id"]}.json').read_text(encoding='utf-8'))
            for f in frame['areas']['features']:
                g = f['geometry']
                polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
                xs = [x for poly in polys for x, _ in poly[0]]
                ys = [y for poly in polys for _, y in poly[0]]
                self.items.append((str(f['id']), p['id'], polys, min(xs), min(ys), max(xs), max(ys)))
        a = index['areas']
        self.name = dict(zip(map(str, a['id']), a['name']))
        self.of = collections.defaultdict(list)
        for code, prov, *_ in self.items:
            self.of[prov].append(code)

    @staticmethod
    def inside(x, y, ring):
        c, j = False, len(ring) - 1
        for i in range(len(ring)):
            (xi, yi), (xj, yj) = ring[i], ring[j]
            if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
                c = not c
            j = i
        return c

    def at(self, lon, lat):
        for code, prov, polys, w, s, e, n in self.items:
            if w <= lon <= e and s <= lat <= n and any(self.inside(lon, lat, p[0]) and not any(self.inside(lon, lat, h) for h in p[1:]) for p in polys):
                return code, prov
        return '', ''

    def worded(self, address, prov):
        """The one district of `prov` the address names with the word เขต or อำเภอ: (code, words) or ('', '')."""
        found = {}
        for code in self.of.get(prov, []):
            name = self.name[code]
            bare = re.sub(r'^เมือง(?=.{3})', '', name)
            for form in {name, f'เมือง{bare}' if name.startswith('เมือง') else name}:
                m = re.search(r'(?:เขต|อำเภอ|อ\.)\s?' + re.escape(form) + r'(?![ก-๙])', address)
                if m:
                    found[code] = m.group(0)
        return next(iter(found.items())) if len(found) == 1 else ('', '')

    def trailing(self, address, prov, prov_name):
        """The district that stands right before the province at the end of the address, postcode or not: (code, words)."""
        m = re.search(r'(?:^|\s)(\S+)\s+' + re.escape(prov_name) + r'(?:\s+\d{5})?$', address)
        code = next((c for c in self.of.get(prov, []) if m and self.name[c] == m.group(1)), '')
        return (code, m.group(1)) if code else ('', '')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--master', required=True)
    ap.add_argument('--on', required=True, help='the day of this round')
    ap.add_argument('--shoppingcenter', default=str(ROOT.parent / 'shoppingcenter'))
    ap.add_argument('--shoppingcenter-commit', default='')
    ap.add_argument('--out', default=str(ROOT / 'data/fitness.json'))
    a = ap.parse_args()
    import openpyxl
    wb = openpyxl.load_workbook(a.master, read_only=True, data_only=True)
    digest = hashlib.sha256(Path(a.master).read_bytes()).hexdigest()
    stores, brand_tab = sheet(wb, '02_STORES'), {text(b.get('brand_id')): b for b in sheet(wb, '01_BRANDS')}
    d = json.loads((ROOT / 'data/fitness.json').read_text(encoding='utf-8'))
    c, V, meta = d['cols'], d['vocab'], d['meta']
    index = json.loads((ROOT / 'data/area-index.json').read_text(encoding='utf-8'))
    D = Districts(index)
    prov_by_name = {p['name']: p['id'] for p in index['provinces']}
    venues = json.loads((Path(a.shoppingcenter) / 'data/venues.json').read_text(encoding='utf-8'))
    registry = {v['id']: v for v in venues['rows']}
    at = {k: i for i, k in enumerate(c['key'])}
    brand_at = {b['id']: i for i, b in enumerate(d['brands'])}
    venue_at = {}
    for i, v in enumerate(d['venues']):
        venue_at[v['id']] = i
        venue_at[v.get('scId') or v['id']] = i
    seg_at = {s['id']: i for i, s in enumerate(d['segments'])}
    group_at = {g['id']: i for i, g in enumerate(d['groups'])}
    url_at = {u: i for i, u in enumerate(d['urls']) if isinstance(u, str)}
    point_at = {p[0] for p in d['points']}

    def word(kind, value):
        if value not in V[kind]:
            V[kind].append(value)
        return V[kind].index(value)

    def place(kind, value):
        if not value:
            return -1
        if value not in d[kind]:
            d[kind].append(value)
        return d[kind].index(value)

    def url(u):
        if not u:
            return -1
        if u not in url_at:
            url_at[u] = len(d['urls'])
            d['urls'].append(u)
        return url_at[u]

    def venue_of(r):
        ids = [x for x in re.split(r'[;,\s]+', text(r.get('common_retail_venue_ids'))) if x]
        if len(ids) != 1 or not text(r.get('common_retail_venue_link_status')).startswith('accepted'):
            return -1
        if ids[0] not in venue_at:
            v = registry.get(ids[0])
            if not v:
                sys.exit(f"{r['outlet_id']}: venue {ids[0]} is not in the registry")
            located = bool(v.get('located'))
            code = D.at(v['lon'], v['lat'])[0] if located else ''
            venue_at[ids[0]] = len(d['venues'])
            d['venues'].append({'id': v['id'], 'scId': v['id'], 'name': v.get('nameEn') or v['name'], 'nameTh': v['name'] if v.get('nameEn') and v['name'] != v.get('nameEn') else '',
                                'latitude': round(v['lat'], 6) if located else None, 'longitude': round(v['lon'], 6) if located else None, 'district': code,
                                'districtTh': D.name.get(code, ''), 'type': text(v.get('venueType')), 'format': '',
                                'role': 'host_registry_reference_point_not_shopfront_or_entrance' if located else 'registry_identity_without_reference_point', 'edgeM': None, 'from': 'registry'})
        return venue_at[ids[0]]

    def own_point(r):
        """(lat, lon, role) the row carries of its own, or None."""
        try:
            lat, lon = float(r['latitude']), float(r['longitude'])
        except (KeyError, TypeError, ValueError):
            return None
        if not (5 <= lat <= 21 and 97 <= lon <= 106):
            sys.exit(f"{r['outlet_id']}: a point outside the country")
        role = 'external_host_reference_point' if text(r.get('geometry_role')).startswith('host_property') else \
            'openstreetmap_point' if text(r.get('coordinate_source_url')).startswith(OSM) else 'store_source_point'
        return round(lat, 6), round(lon, 6), role

    def where(r, pt, venue):
        """(method, province, district, how, words, note)"""
        said = prov_by_name.get(text(r.get('province')), '')
        if text(r.get('province')) and not said:
            sys.exit(f"{r['outlet_id']}: province {r.get('province')!r} is not one of the country's")
        v = d['venues'][venue] if venue >= 0 else None
        if pt or (v and v['latitude'] is not None):
            lat, lon = (pt[0], pt[1]) if pt else (v['latitude'], v['longitude'])
            code, prov = D.at(lon, lat)
            if code:
                if said and said != prov:
                    return 'conflict', '', '', '', '', f'the point lies in {next(p["name"] for p in index["provinces"] if p["id"] == prov)}'
                return ('point' if pt else 'host'), prov, code, '', '', ''
        code, words = D.worded(text(r.get('address')), said) if said else ('', '')
        if code:
            return 'address', said, code, 'marker', words, ''
        code, words = D.trailing(text(r.get('address')), said, text(r.get('province'))) if said else ('', '')
        if code:
            return 'address', said, code, 'trailing', words, ''
        return ('province', said, '', '', '', '') if said else ('none', '', '', '', '', '')

    added, points_added, linked, conflicts = collections.Counter(), 0, 0, []
    published = sum(1 for r in stores if text(r.get('latitude')) and text(r.get('longitude')))
    for r in stores:
        key = text(r.get('outlet_id'))
        if not key:
            sys.exit('a row without an outlet_id')
        pt = own_point(r)
        if key in at:                                   # it stands; a later round may have found its point
            i = at[key]
            if c['venue'][i] < 0:                       # a centre the register has accepted for it since
                c['venue'][i] = venue_of(r)
                v = d['venues'][c['venue'][i]] if c['venue'][i] >= 0 else None
                if v:
                    linked += 1
                    if v['latitude'] is not None and i not in point_at:
                        method, prov, code, *_ = where(r, None, c['venue'][i])
                        if method == 'host':
                            c['province'][i], c['district'][i], c['admin'][i], c['how'][i], c['words'][i] = place('provinces', prov), place('districts', code), V['admin'].index('host'), 0, ''
            if pt and i not in point_at and c['venue'][i] < 0:
                method, prov, code, *_ = where(r, pt, -1)
                was = d['districts'][c['district'][i]] if c['district'][i] >= 0 else ''
                if method == 'conflict' or (was and was != code):
                    conflicts.append({'outlet': key, 'note': 'a later point lies in another district than the address: not drawn'})
                    continue
                d['points'].append([i, pt[0], pt[1], word('pointRoles', pt[2])])
                point_at.add(i)
                c['province'][i], c['district'][i], c['admin'][i] = place('provinces', prov), place('districts', code), V['admin'].index('point')
                c['how'][i], c['words'][i] = 0, ''
                points_added += 1
            continue
        seg, bid = text(r.get('segment')), text(r.get('brand_id'))
        group = next((g['id'] for g in d['groups'] if seg in g['segments']), '')
        if not group or seg not in seg_at:
            sys.exit(f'{key}: unknown segment {seg!r}')
        raw = text(r.get('operating_status'))
        if raw not in meta['statusMap']:
            sys.exit(f'{key}: unknown operating_status {raw!r}')
        source = SOURCE_OF.get(text(r.get('source_type')))
        if not source:
            sys.exit(f"{key}: unknown source_type {r.get('source_type')!r}")
        name = text(r.get('store_name'))
        if bid and bid not in brand_at:
            b = brand_tab.get(bid)
            if not b or text(b.get('brand_name')) != text(r.get('brand_name')):
                sys.exit(f'{key}: brand {bid} is not in 01_BRANDS under that name')
            brand_at[bid] = len(d['brands'])
            d['brands'].append({'id': bid, 'name': text(b.get('brand_name')), 'segment': seg, 'group': group, 'url': link(b.get('source_url')), 'scope': text(b.get('scope_status')),
                                'origin': text(b.get('record_origin')), 'coverage': text(b.get('branch_coverage')), 'checkedOn': day(b.get('checked_on')), 'operator': '', 'owner': '', 'parent': '',
                                'corporate': text(b.get('corporate_evidence_status')), 'corporateUrl': '', 'logo': text(b.get('logo_status')) or 'not_collected'})
            added['brands'] += 1
        added['independents'] += not bid
        venue = venue_of(r)
        if venue >= 0 and d['venues'][venue]['latitude'] is not None:
            pt = None                                   # a branch in a registered centre stands at the centre's own reference point
        method, prov, code, how, words, note = where(r, pt, venue)
        if method == 'conflict':
            conflicts.append({'outlet': key, 'brand': text(r.get('brand_name')), 'store': name, 'sheetProvince': text(r.get('province')), 'note': note})
            pt = None
        i = len(c['key'])
        src, proof = link(r.get('source_url')), link(r.get('status_source_url'))
        for k, v in {'key': key, 'name': name, 'brand': brand_at[bid] if bid else -1, 'group': group_at[group], 'segment': seg_at[seg], 'status': V['status'].index(meta['statusMap'][raw]),
                     'statusRaw': word('statusRaw', raw), 'source': word('sourceTypes', source), 'url': url(src), 'statusUrl': url(proof) if proof and proof != src else -1,
                     'checked': day(r.get('status_checked_on')) or day(r.get('checked_on')), 'province': place('provinces', prov), 'district': place('districts', code),
                     'admin': V['admin'].index(method), 'how': V['how'].index(how), 'words': words, 'venue': venue, 'scope': word('scope', text(r.get('scope_status'))),
                     'origin': word('origin', text(r.get('record_origin')))}.items():
            c[k].append(v)
        if pt:
            d['points'].append([i, pt[0], pt[1], word('pointRoles', pt[2])])
            point_at.add(i)
        at[key] = i
        added['rows'] += 1

    # ---- what the file says of itself ----
    n, status = len(c['key']), lambda i: V['status'][c['status'][i]]
    by = collections.Counter((c['brand'][i], status(i)) for i in range(n))
    for i, b in enumerate(d['brands']):
        b['rows'] = {s: by[(i, s)] for s in V['status']}
    counts = {k: v for k, v in meta['counts'].items() if not k.startswith(('admin.', 'status.', 'points.', 'links.', 'address.'))}
    for i in range(n):
        for k in (f"admin.{V['admin'][c['admin'][i]]}", f'status.{status(i)}', *([f"address.{V['how'][c['how'][i]]}"] if c['how'][i] else [])):
            counts[k] = counts.get(k, 0) + 1
    roles = collections.Counter(V['pointRoles'][p[3]] for p in d['points'])
    host = sum(1 for i in range(n) if i not in point_at and c['venue'][i] >= 0 and d['venues'][c['venue'][i]]['latitude'] is not None)
    counts.update({'points.source': published, 'points.drawn': len(d['points']), 'points.host': host, 'points.ownerConfirmedHost': meta['counts'].get('points.ownerConfirmedHost', 0),
                   'links.venue': sum(1 for v in c['venue'] if v >= 0), **{f'points.{k}': v for k, v in sorted(roles.items())}})
    meta['counts'] = dict(sorted(counts.items()))
    independents = sum(1 for b in c['brand'] if b < 0)
    meta['readmeCheck'].update({'brands': len(d['brands']), 'rows': n, 'listed': counts['status.listed'], 'points': published})
    meta.update({'rows': n, 'independents': independents, 'exportSha256': digest, 'builtOn': a.on,
                 'asOf': max(x for x in c['checked'] if x), 'latestBranchCheck': max(x for x in c['checked'] if x)})
    links = collections.Counter(text(r.get('common_retail_venue_link_status')) or 'blank' for r in stores)
    held = [d['venues'][v]['latitude'] is not None for v in c['venue'] if v >= 0]
    meta['venueLinks'] = dict(sorted({**links, 'acceptedWithPoint': sum(held), 'acceptedNoPoint': len(held) - sum(held)}.items()))
    meta['conflicts'] += conflicts
    meta['rounds'] = [x for x in meta.get('rounds', []) if x['on'] != a.on] + [{'on': a.on, 'rows': added['rows'], 'brands': added['brands'], 'independents': added['independents'], 'pointsForStandingRows': points_added, 'linksForStandingRows': linked,
                      'rule': 'an independent gym that only OpenStreetMap names is counted when somebody edited it there since 1 January 2023, else it waits; that it is open is not confirmed'}]
    meta['registry'] = {**meta['registry'], 'laterRound': {'asOf': venues['meta'].get('asOf', ''), 'commit': a.shoppingcenter_commit, 'file': 'data/venues.json'}}
    Path(a.out).write_text(json.dumps(clean(d, 'data/fitness.json'), ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(json.dumps({'rows': n, **added, 'points for rows that stood': points_added, 'links for rows that stood': linked, 'listed': counts['status.listed'], 'independents': independents, 'conflicts': conflicts,
                      'admin': {k: v for k, v in counts.items() if k.startswith('admin.')}, 'points': {k: v for k, v in counts.items() if k.startswith('points.')},
                      'provinces': len(d['provinces']), 'districts': len(d['districts'])}, ensure_ascii=False))


if __name__ == '__main__':
    main()
