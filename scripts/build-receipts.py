#!/usr/bin/env python3
"""Write data/boundary-receipts.json: the receipts of every CityMETER production response this build read.

  base      — base info lv0 (the country list) and lv1 per province (codes, Thai names, areaSqm), read by
              scripts/build-boundaries.py and scripts/build-data.py (the district gazetteer);
  geometry  — full-resolution SUBDISTRICT geometry fetched by scripts/fetch-edge-geometry.py for the points
              within 150 m of a district edge.

Each receipt is the .meta.json the fetch wrote next to the response: HTTP status, bytes, sha256 of the body and the
retrieval time, named by the official code of its area (scripts/service_receipts.py: the address of the service and its
area ids are not published). The response bodies themselves are not published (they are production data); the receipts
let the team fetch them again and compare.

`baseSha256` is the same digest data/area-index.json and data/fitness.json carry as receiptsSha256:
sha256(json.dumps({name: receipt}, sort_keys=True)) with Python's default separators.

Usage: python3 -I scripts/build-receipts.py --api DIR --geom DIR --out .
"""
import argparse, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from service_receipts import area_codes, digest, published  # noqa: E402


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--api', required=True)
    ap.add_argument('--geom', required=True)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    codes = area_codes(a.api)
    base, geom = published(a.api, codes), published(a.geom, codes)
    out = {
        'source': 'CityMETER production base info (public read-only API)',
        'baseSha256': digest(base), 'geometrySha256': digest(geom),
        'base': base, 'geometry': geom,
    }
    path = os.path.join(a.out, 'data', 'boundary-receipts.json')
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1, sort_keys=True)
        fh.write('\n')
    print(path, len(base), 'base receipts', len(geom), 'geometry receipts', out['baseSha256'])


if __name__ == '__main__':
    main()
