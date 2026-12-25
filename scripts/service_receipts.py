"""Receipts of CityMETER production responses, as a published file carries them.

The fetch step leaves a .meta.json beside each response it saved: its address, HTTP status, bytes, SHA-256 and the time.
What is published keeps all of it but the address and the service's own area ids: a receipt is named by the official
code of its area (base-BKK, SUBDISTRICT-100101; base-lv0 is the country list) and its `url` says the source in words.
"""
import hashlib, json, os, sys

RECORD = 'CityMETER production boundary record'
END = '.meta.json'


def area_codes(api):
    """{area id of the service: official code}, from the saved base responses: a province's letters, a subdistrict's six digits."""
    value = lambda name: json.load(open(os.path.join(api, name), encoding='utf-8'))['value']
    provinces = value('base-lv0.json')['provinceInfos']
    codes = {p['id']: p['abbrEn'] for p in provinces}
    for p in provinces:
        codes.update({s['id']: s['code'] for s in value(f"base-{p['id']}.json")['subdistrictInfos']})
    return codes


def published(directory, codes):
    """{name: receipt} of every response saved in a directory."""
    out = {}
    for name in sorted(os.listdir(directory)):
        if not name.endswith(END):
            continue
        kind, _, area = name[:-len(END)].partition('-')
        if area != 'lv0' and area not in codes:
            sys.exit(f'{name}: no area of the saved base responses has this id')
        with open(os.path.join(directory, name), encoding='utf-8') as fh:
            receipt = json.load(fh)
        if receipt.get('status') != 200:
            sys.exit(f'{name}: status {receipt.get("status")}')
        out[f'{kind}-{codes.get(area, area)}'] = {**receipt, 'url': RECORD}
    return out


def digest(receipts):
    """The digest data/boundary-receipts.json, data/area-index.json and data/fitness.json share."""
    return hashlib.sha256(json.dumps(receipts, sort_keys=True).encode()).hexdigest()
