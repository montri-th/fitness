import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from './helpers.js';
import {summarizeAreaInsight, filterAreaRows} from '../js/area-insight.js';
import {summarizeAreas, levelWords, byCount, areaLabel} from '../js/areas.js';
import {filterRows} from '../js/model.js';
import {buildAreaModel} from '../js/map-layers.js';
import {buildProvinceModel} from '../js/provinces.js';

test('first Aha (snapshot fixture): the three เขต with the most listed branches in the province holding the most placed branches', () => {
  const {data, index, listed} = load();
  const i = summarizeAreaInsight(filterRows(data.rows, {}), index);
  assert.equal(i.mode, 'count');
  assert.equal(i.home, 'BKK');
  assert.deepEqual(i.areaIds, ['1039', '1007', '1033'], 'วัฒนา · ปทุมวัน · คลองเตย');
  assert.deepEqual(i.areas.map(a => a.count), [32, 26, 23]);
  assert.equal(i.count, 81);
  // Denominator: the leading province's branches that carry a district; the rest are stated apart.
  assert.equal(i.homeRows, 301);
  assert.equal(i.homePlaced, 269);
  assert.equal(i.homeUnplaced, 32);
  assert.ok(Math.abs(i.share - (81 / 269) * 100) < 1e-9);
  assert.equal(Math.round(i.share), 30);
  // Personality: studio formats among the focus vs the rest of the province's placed rows.
  assert.deepEqual(i.studio, {focus: 48, focusTotal: 81, rest: 73, restTotal: 188, focusShare: 59.25925925925925, restShare: 38.82978723404255});
  // Second finding: the district with the most branches outside the leading province.
  assert.deepEqual(i.outside, {id: '8301', name: 'เมืองภูเก็ต', province: 'PKT', count: 43, tied: [{id: '8301', name: 'เมืองภูเก็ต', province: 'PKT'}]});
  assert.equal(i.spread, null);
  assert.equal(i.totalRows, 627);
  assert.equal(i.placedRows, 551);
  // The leading province holds the most placed rows; the three are the top of it by count (ties: brands, name).
  const placed = new Map();
  for (const r of listed) if (r.area) placed.set(r.province, (placed.get(r.province) || 0) + 1);
  assert.equal([...placed].sort((a, b) => b[1] - a[1])[0][0], 'BKK');
  const ranked = summarizeAreas(listed, index).sort(byCount);
  assert.deepEqual(ranked.filter(a => a.province === 'BKK').slice(0, 3).map(a => a.id), i.areaIds);
  assert.equal(ranked[0].id, '8301', 'the leader is the district with the most branches in the country');
  assert.equal(filterAreaRows(listed, new Set(i.areaIds)).length, i.count);
});

test('the focus never cuts through a tie; a province where every district holds the same number is “spread”', () => {
  const {data, index} = load();
  const brand = name => filterRows(data.rows, {brand: data.brands.find(b => b.name === name).id});
  // Jetts: ปทุมวัน 5, then several Bangkok districts tied below — only the district above the tie is the focus.
  const j = summarizeAreaInsight(brand('Jetts'), index);
  assert.equal(j.home, 'BKK');
  assert.deepEqual(j.areas.map(a => [a.name, a.count]), [['ปทุมวัน', 5]]);
  assert.deepEqual([j.count, j.homePlaced], [5, 31]);
  assert.deepEqual([j.outside.count, j.outside.tied.map(a => a.name)], [3, ['ปากเกร็ด']], 'the top outside district');
  // Fitness First: two districts tied at 2 above the rest — both are the focus, never one of them.
  const ff = summarizeAreaInsight(brand('Fitness First'), index);
  assert.deepEqual(ff.areas.map(a => [a.name, a.count]), [['ปทุมวัน', 2], ['วัฒนา', 2]]);
  assert.equal(ff.spread, null);
  // Space Gym: one branch in each of 15 Bangkok districts — no focus, a spread finding.
  const sg = summarizeAreaInsight(brand('Space Gym / S PACEGYM'), index);
  assert.deepEqual(sg.areas, []);
  assert.deepEqual(sg.spread, {areas: 15, count: 1});
  assert.equal(sg.homeAreaIds.length, 15);
  // No district after the cut: the ranking is kept as is.
  const pkt = summarizeAreaInsight(filterRows(data.rows, {province: 'PKT'}), index);
  assert.deepEqual(pkt.areas.map(a => [a.name, a.count]), [['เมืองภูเก็ต', 43], ['ถลาง', 9], ['กะทู้', 3]], 'only two Phuket districts hold a listed branch');
});

test('the Aha follows the filters: every status, a province, nothing', () => {
  const {data, index} = load();
  const all = summarizeAreaInsight(filterRows(data.rows, {status: 'all'}), index);
  assert.deepEqual(all.areas.map(a => [a.name, a.count]), [['วัฒนา', 36], ['ปทุมวัน', 28], ['คลองเตย', 24]]);
  const pkt = summarizeAreaInsight(filterRows(data.rows, {province: 'PKT'}), index);
  assert.equal(pkt.home, 'PKT');
  assert.equal(pkt.homePlaced + pkt.homeUnplaced, 57);
  assert.equal(pkt.areas[0].name, 'เมืองภูเก็ต');
  assert.equal(pkt.outside, null, 'a one-province selection has no outside finding');
  const none = summarizeAreaInsight([], index);
  assert.equal(none.areas.length, 0);
  assert.equal(none.share, 0);
});

test('district model: EVID-05 — every district is in the research scope, so an empty one is a measured zero, never no data', () => {
  const {data, index} = load();
  const rows = filterRows(data.rows, {});
  const all = buildAreaModel(rows, index);
  assert.equal(all.areas.length, 928);
  assert.equal(all.noDataCount, 0);
  assert.equal(all.zeroCount, 825, '76 districts hold at least one listed branch');
  assert.ok(all.areas.filter(a => a.state === 'measured_zero').every(a => a.count === 0 && a.fill === all.ramp.zero.fill));
  assert.equal(all.ramp.scaleId, 'count');
  assert.equal(all.ramp.method, 'rank');
  assert.deepEqual([all.ramp.min, all.ramp.max, all.ramp.steps], [1, 43, 41]);
  assert.equal(all.byId.get('1039').fill, '#254474', 'เขตวัฒนา (26, the national maximum) closes the ramp on sample 40');
  assert.ok(all.areas.filter(a => a.count === 1).every(a => a.fill === '#F4F0E7'), 'the lowest measured value sits on sample 0');
  const bkk = buildAreaModel(rows, index, {province: 'BKK'});
  assert.equal(bkk.areas.length, 50, 'Bangkok has 50 เขต frames');
  assert.equal(bkk.zeroCount, 8);
  const uncovered = new Set(['1001']);
  assert.equal(buildAreaModel(rows, index, {province: 'BKK', noDataIds: uncovered}).byId.get('1001').state, 'no_data', 'the no_data treatment stays available');
});

test('province frames count rows per province (a total) in the current unit; rows without a province are on no frame', () => {
  const {data, provincesGeo} = load();
  const rows = filterRows(data.rows, {});
  const m = buildProvinceModel(rows, provincesGeo);
  assert.equal(m.provinces.length, 77);
  const by = new Map();
  for (const r of rows) if (r.province) by.set(r.province, (by.get(r.province) || 0) + 1);
  for (const p of m.provinces) assert.equal(p.count, by.get(p.code) || 0, p.code);
  assert.equal(m.provinces.reduce((s, p) => s + p.count, 0), 597, '358 listed − 30 without a province');
  assert.equal(m.ramp.scaleId, 'count');
  assert.equal(m.provinces.find(p => p.code === 'BKK').fill, '#213E70', 'Bangkok (206) closes the province ramp');
  assert.equal(m.zeroCount, 39);
  const none = buildProvinceModel([], provincesGeo);
  assert.ok(none.provinces.every(p => p.state === 'measured_zero'));
});

test('level words follow the province: เขต in Bangkok, อำเภอ elsewhere', () => {
  const {index} = load();
  assert.deepEqual(levelWords('BKK'), {area: 'เขต'});
  assert.deepEqual(levelWords('PKT'), {area: 'อำเภอ'});
  assert.equal(areaLabel(index.byId.get('1039')), 'เขตวัฒนา');
  assert.equal(areaLabel(index.byId.get('8301')), 'อำเภอเมืองภูเก็ต');
});
