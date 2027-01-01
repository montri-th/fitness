/**
 * Where a record comes from, on the page: a link when there is one; the site's name and the reason when the page's own
 * address carries a contact detail (`<field>Site`, `<field>Withheld`; `{site, withheld}` in the table of links). The
 * branch, the brand and the company never disappear.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from './helpers.js';
import {sourceLink, renderStore, renderBrandCard} from '../js/panel.js';
import {buildStoreDetail, buildBrandProfile} from '../js/profile-model.js';
import {filterRows, unitWords} from '../js/model.js';

const REASON = 'ไม่แสดงลิงก์ เพราะที่อยู่ของหน้านั้นมีข้อมูลติดต่อ';
const {data, index, raw} = load();
const rows = filterRows(data.rows, {});
const common = {allRows: data.rows, scopeRows: rows, index, groups: data.groups, data};
const ctx = {meta: data.meta, unit: unitWords('listed'), index, filtered: false};

test('a withheld source shows the site and the reason, never a dead link', () => {
  const html = sourceLink({url: '', urlSite: 'example.org', urlWithheld: 'line_id'}, 'url', 'หลักฐาน');
  assert.ok(html.includes('example.org') && html.includes(REASON) && !html.includes('<a '));
  assert.match(sourceLink({url: 'https://example.org/a'}, 'url', 'หลักฐาน'), /<a class="source-link" href="https:\/\/example\.org\/a"/);
  assert.equal(sourceLink({url: ''}, 'url', 'หลักฐาน'), '');
});

test('every branch whose evidence link is withheld stays, with its status and date, and its card names the site', () => {
  const held = data.rows.filter(r => r.urlSite);
  assert.equal(held.length, raw.cols.url.filter(i => i >= 0 && typeof raw.urls[i] !== 'string').length);
  assert.equal(held.length, 11);
  for (const r of held) {
    assert.equal(r.url, '', r.id);
    assert.ok(r.status && /^\d{4}-\d\d-\d\d$/.test(r.checked), r.id);
    const html = renderStore(buildStoreDetail(r, common), ctx);
    assert.equal(html.split(`>${r.urlSite}<`).length - 1, 1, `${r.id} names its site once`);
    assert.ok(html.includes(REASON) && !html.includes('ดูหลักฐานสาขา'), r.id);
  }
});

test('a brand and a company whose page is withheld name the site; the others keep their link', () => {
  const held = data.brands.filter(b => b.urlSite);
  assert.equal(held.length, 7);
  for (const b of held) {
    const html = renderBrandCard(buildBrandProfile(b.id, common), ctx);
    assert.ok(html.includes(`>${b.urlSite}<`) && html.includes(REASON) && !html.includes('ไม่มีลิงก์สาธารณะ'), b.id);
  }
  const relation = data.relationships.filter(r => r.urlSite);
  assert.equal(relation.length, 1);
  assert.ok(renderBrandCard(buildBrandProfile(relation[0].object, common), ctx).includes(`>${relation[0].urlSite}<`));
  const jetts = data.brands.find(b => b.name === 'Jetts');
  assert.ok(!renderBrandCard(buildBrandProfile(jetts.id, common), ctx).includes(REASON));
});
