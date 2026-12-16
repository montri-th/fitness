/**
 * Fitness · people aged 15–59 in the area (time-series plan TS-28): the shared population files Administrative Area
 * publishes on the same Pages site (owner decision OD-T7), read with the shared trend module (citymeter-shell,
 * js/shell/trend.js) the way every demo reads a series. Context for the area, never a figure about a club or a brand:
 * the files count people in the civil register, not members, visits or customers. No file is read from production.
 *
 * One pack per province, holding the country, the province and its districts (`TH.json` holds the country alone):
 * `<CODE>.json` with five measures, of which this view reads `population-age-15-59` (since 0.7.4 of the shell, one file
 * where there were five), the line with the module's pieces (question, sentence, chart, badge, table, chips).
 * Shown on the country and province overview and on a district, each against the area above it, under a heading that
 * names it the area's context; the view's one provenance line names the file's source (`trendSource`).
 */
import {summaryText, chartHtml, badgeHtml, tableHtml, chipsHtml, chipsOf, direction, dateLabel, isMeasured, trendFromPack, TREND_SCHEMA} from './shell/trend.js';

/**
 * Where Administrative Area publishes the population files, relative to this page as every data fetch is: the demos
 * stand side by side on the CityMETER Pages site and on GitHub Pages.
 */
export const CONTEXT_BASE = '../administrativearea/data/trend/population-pack/';
/** The measure this view reads out of the pack. */
export const MEASURE = Object.freeze({id: 'population-age-15-59'});

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

/** The trend address of a place: TH for the country, the province code, or a district `KKN/D/4006`. */
export function trendAt({province = '', area = null} = {}) {
  if (area?.id && area.province) return `${area.province}/D/${area.id}`;
  return province || 'TH';
}

/** The province file a place reads from (the country reads TH). */
export const provinceOf = at => (!at || at === 'TH' ? 'TH' : String(at).split('/')[0]);
/** The URL of the file for a place. */
export const contextFile = at => `${CONTEXT_BASE}${provinceOf(at)}.json`;
/**
 * The pack of a place holds five population measures (citymeter-trend-pack/1, time-series plan OD-T33 ข, citymeter-shell
 * 0.7.4); this view takes its measure out of it.
 */
export const contextDoc = json => trendFromPack(json, MEASURE.id);

/** A file is usable when it is the contract and names the measure this view expects. */
export const validTrend = (doc, id = MEASURE.id) => doc?.schema === TREND_SCHEMA && doc.measure?.id === id && doc.areas && typeof doc.areas === 'object';

/** Ten years where the area's latest definition holds ten, else every month. */
export function defaultChip(doc, at) {
  return chipsOf(doc, at).includes('10y') ? '10y' : 'all';
}
const chipFor = (doc, at, chip) => (chip && chipsOf(doc, at).includes(chip) ? chip : defaultChip(doc, at));

/**
 * The reading of one place: the line with the module's pieces. Empty when the file holds no measured month for the
 * place (the section is then left out, never drawn empty).
 */
export function trendBlocks(doc, at, {chip = '', t = '', nameOf = a => a, lang = 'th'} = {}) {
  if (!validTrend(doc) || !(doc.areas[at] || []).some(p => isMeasured(p[2]))) return '';
  const e = lang === 'en';
  const c = chipFor(doc, at, chip);
  const question = e ? doc.display?.questionEn : doc.display?.question;
  return `<div class="trend" data-schema="${TREND_SCHEMA}" data-measure="${esc(doc.measure.id)}" data-scale="${esc(doc.display?.scale || 'landometer-series-10-v8')}">`
    + (question ? `<p class="trend-question">${esc(question)}</p>` : '')
    + `<p class="trend-summary">${esc(summaryText(doc, at, {chip: c, lang, nameOf}))}</p>`
    + chartHtml(doc, at, {chip: c, lang, nameOf, t})
    + badgeHtml(direction(doc, at, {chip: c}), {lang})
    + `<details class="trend-table-fold"><summary>${e ? 'Show as a table' : 'ดูเป็นตาราง'}</summary>${tableHtml(doc, at, {chip: c, lang, nameOf})}</details>`
    + chipsHtml(doc, at, {chip: c, lang})
    + '</div>';
}

/** The file's source as one part of the view's provenance line, in the page's language (the date it was read). */
export function trendSource(doc, lang = 'th') {
  const read = dateLabel(doc.source.retrievedAt, lang);
  return lang === 'en'
    ? `people aged 15–59: civil register (CityMETER production) via CityMETER Administrative Area, read ${read}`
    : `คนอายุ 15–59 ปี: ทะเบียนราษฎร (CityMETER production) ผ่าน CityMETER Administrative Area อ่าน ${read}`;
}
