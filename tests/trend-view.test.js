/**
 * People aged 15–59 in the area (time-series plan TS-28): Administrative Area's population file read by URL, the line with
 * the shared module's pieces, and the views that show it.
 *   file    the URL for the country, a province and a district · a file that is not the contract or names another
 *           measure is refused
 *   views   the section under its heading on the overview and on a district, the source inside the one provenance line,
 *           the counted unit's clause kept, no section without the file
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {load, readJSON} from './helpers.js';
import {renderOverview, renderArea, trendSection} from '../js/panel.js';
import {buildOverview, buildAreaProfile} from '../js/profile-model.js';
import {summarizeAreaInsight} from '../js/area-insight.js';
import {summarize, filterRows, unitWords} from '../js/model.js';
import {CONTEXT_BASE, MEASURE, contextDoc, contextFile, trendAt, trendBlocks, trendSource, validTrend} from '../js/trend-view.js';

const text = html => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ');
const {doc} = readJSON('tests/fixtures/population-context-BKK.json');
const NAMES = {TH: 'ประเทศไทย', BKK: 'กรุงเทพมหานคร', 'BKK/D/1039': 'เขตวัฒนา'};
const nameOf = at => NAMES[at] || at;

test('the file of a place, by its province', () => {
  assert.equal(CONTEXT_BASE, '../administrativearea/data/trend/population-pack/');
  assert.equal(contextFile('TH'), '../administrativearea/data/trend/population-pack/TH.json');
  assert.equal(contextFile('BKK/D/1039'), '../administrativearea/data/trend/population-pack/BKK.json');
  assert.equal(contextDoc({schema: 'citymeter-trend-pack/1', area: 'BKK', measures: ['population', MEASURE.id], docs: {population: {}, [MEASURE.id]: doc}}), doc, 'its measure out of the pack (OD-T33 ข)');
  assert.equal(trendAt({}), 'TH');
  assert.equal(trendAt({province: 'CMI'}), 'CMI');
  assert.equal(trendAt({area: {id: '1039', province: 'BKK'}}), 'BKK/D/1039');
  assert.equal(MEASURE.id, 'population-age-15-59');
  assert.ok(validTrend(doc));
  assert.equal(validTrend({...doc, measure: {...doc.measure, id: 'population-age-60-plus'}}), false, 'another measure is refused');
});

test('the block reads the file’s own numbers; nothing without a measured month', () => {
  const html = trendBlocks(doc, 'BKK/D/1039', {nameOf});
  const last = doc.areas['BKK/D/1039'].at(-1);
  assert.equal(last[0], '2026-11');
  assert.match(text(html), /เขตวัฒนา · คนอายุ 15–59 ปี: เฉลี่ย 12 เดือนล่าสุด/);
  assert.match(text(html), /ดูเป็นตาราง/);
  assert.doesNotMatch(text(html), /undefined|NaN|null/);
  assert.equal(trendBlocks(doc, 'CMI', {nameOf}), '', 'a place the file does not hold');
  assert.equal(trendBlocks(null, 'BKK', {nameOf}), '');
  assert.match(trendSource(doc), /^คนอายุ 15–59 ปี: ทะเบียนราษฎร \(CityMETER production\) ผ่าน CityMETER Administrative Area อ่าน /);
});

test('the views: the section under its heading, the source in the one provenance line', () => {
  const {data, index} = load();
  const rows = filterRows(data.rows, {});
  const trend = {html: trendBlocks(doc, 'BKK/D/1039', {nameOf}), source: trendSource(doc)};
  const ctx = {meta: data.meta, unit: unitWords('listed'), index, filtered: false, trend};
  const insight = summarizeAreaInsight(rows, index);
  const area = renderArea(buildAreaProfile(rows, '1039', index, data.groups, data.venues), () => '#000', ctx);
  const overview = renderOverview({insight, summary: summarize(insight.areas.flatMap(a => a.rows)), overview: buildOverview(rows, index, {groups: data.groups}),
    focusMode: 'auto', provinces: [], unknownProvince: 0, province: '', statusCounts: {listed: rows.length, announced: 0, closed: 0, review: 0}, ctx});
  for (const html of [area, overview]) {
    assert.equal((html.match(/class="hint panel-foot provenance"/g) || []).length, 1, 'one provenance line');
    assert.match(text(html), /บริบทพื้นที่: คนอายุ 15–59 ปี/);
    assert.match(text(html), /แหล่ง หน้าทางการและหลักฐานรายสาขา · คนอายุ 15–59 ปี: ทะเบียนราษฎร/);
    assert.match(text(html), /สาขา = /, 'the counted unit keeps its clause');
    assert.ok(html.indexOf('trend-section') < html.indexOf('panel-foot provenance'));
  }
  assert.equal(trendSection({}), '');
  const bare = renderArea(buildAreaProfile(rows, '1039', index, data.groups, data.venues), () => '#000', {...ctx, trend: null});
  assert.doesNotMatch(bare, /trend-section|คนอายุ 15–59/);
});
