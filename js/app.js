/**
 * CityMETER · Fitness — application orchestration.
 *
 * One committed selection drives everything. Three row scopes, named the same way everywhere:
 *   scopeRows — rows after the search/status/format/province/brand filters, BEFORE any district or venue
 *               selection or district focus: the comparison base for the Aha, the choropleth, the charts and
 *               every rank.
 *   baseRows  — scopeRows narrowed by the selected เขต/อำเภอ or CityMETER venue (if any).
 *   rows      — baseRows narrowed by the district focus (if any): pins with detail, counters, the table.
 *
 * Counting unit (DATA_METHOD.md §2): by default a row is a branch the brand's official page still lists on the
 * check date (status `listed`, “สาขา”); announced · closed · review rows are counted apart (“รายการ”) and
 * `all` shows every row. js/model.js#unitWords gives the words everywhere.
 *
 * District focus has three modes (state.focusAreaIds / state.autoFocus):
 *   auto     — default: up to three เขต/อำเภอ with the most branches in the province that holds the most
 *              placed branches, so the first screen is one coherent 3D city scene.
 *   explicit — ?areas=a,b,c chosen by the user.
 *   none     — ?areas=all: every district filled, nothing quiet.
 *
 * National scale: the area index (data/area-index.json) has every district without geometry, so ranks, panels,
 * charts and camera fits work at once; outlines arrive per province (js/frames.js) — the provinces the
 * selection needs, and the provinces under the map once it is zoomed in to district level.
 *
 * Focus + quiet on the map: data fills, cue pins and rounded focus massing only for the focused part;
 * everything else stays visible but quiet (outline-only districts, grey dots, pale city massing). Below
 * PROVINCE_FILL_MAX_ZOOM the province frames carry the reading (counts) — except with a จังหวัด filter: that
 * province shows its own เขต/อำเภอ at every zoom (province view) and is fitted whole.
 *
 * Buildings: the points of the scope and the CityMETER venues' registry points are joined to the focus-tier OSM
 * footprints the map draws (js/building-join.js, “จุดตกในอาคาร”; pieces of one building cut by a tile edge are one
 * building). One list per building (at the owner's request of 2026-10-29): the
 * rows linked to a venue whose point falls in it and the rows whose own points fall in it (buildingRows). A building
 * is a click target: its venue, else its one branch, else the building panel.
 *
 * The building being looked at — the open building, the open venue's building, the open branch's building
 * (focusTarget) — is drawn in the data colour and over every other building (x-ray, js/venue-xray.js), the focus
 * buildings in front of it turn see-through, and the camera looks at it in two-point perspective from every way in: a
 * shopping centre with its neighbourhood, a building of its own filling the frame (frameFocus, js/look.js).
 *
 * Map clicks, in order: focus pin → the building being looked at (x-ray: frame again) → focus building → below
 * PROVINCE_FILL_MAX_ZOOM a เขต/อำเภอ of the selected จังหวัด, else a province → เขต/อำเภอ (`area-hit`, every zoom
 * from AREA_MIN_ZOOM). Quiet context dots are never targets.
 * Panel modes: overview (+ brand card with a brand filter) | area | venue | building | store (with a back stack).
 * URL state (own names, inside): filters, area, venue, areas, view, store, view3d — written in the shared grammar
 * at · e · f.* · focus · view · v3d by citymeter-shell (js/shell/url.js), one browser history entry per level (the
 * back button goes up a level).
 */
import {provinces as provinceList, provinceByCode, provinceCodeFrom, setProvinces, decodeDataset, filterRows, summarize, hasPoint, unitWords, STATUS_TH} from './model.js';
import {buildAreaIndex, areaWord, areaLocator, recordBounds, namesOf} from './areas.js';
import {summarizeAreaInsight, filterAreaRows} from './area-insight.js';
import {renderInsightChart} from './charts.js';
import {loadMapLibrary} from './vendors.js';
import {installBranchPins} from './pins.js';
import {installAreaLayers, installAreaLabels, buildAreaModel, AREA_MIN_ZOOM, PROVINCE_VIEW_MIN_ZOOM} from './map-layers.js';
import {installProvinceLayers, buildProvinceModel, provinceRanking, PROVINCE_FILL_MAX_ZOOM, PROVINCE_LABEL_MAX_ZOOM} from './provinces.js';
import {createFrameStore, provinceLocator} from './frames.js';
import {buildOverview, buildAreaProfile, buildStoreDetail, buildBuildingProfile, buildBrandProfile, buildVenueProfile, venueHome, listOrder} from './profile-model.js';
import {renderOverview, renderArea, renderBuilding, renderStore, renderVenue, renderBrandCard, renderFilterChips, esc, num, pct, words, ADMIN_TH} from './panel.js';
import {configureLogos, brandLogoMarkup, venueLogoMarkup, logoCoverage} from './logos.js';
import {branchLabel} from './ask.js';
import {joinBuildings} from './building-join.js';
import {createLoneBuilding} from './lone-building.js';
import {installSiteCampus, CAMPUS_LAYER} from './shell/venue-campus.js';
import {buildMapStyle, basemapPalette, TILEJSON_URL, MASSING_BEFORE, VENUE_XRAY_BEFORE} from './map-style.js';
import {installMassing, outerRings} from './massing.js';
import {presetFor, applyPreset, fitPitched, fitBuilding, framePoint, screenBounds, CAMERA} from './camera.js';
import {installVenueXray} from './venue-xray.js';
import {guardRetainedTiles} from './maplibre-guard.js';
import {buildBreadcrumb, renderBreadcrumb, breadcrumbText} from './breadcrumb.js';
import {createCodec, createNavigator, parseTime} from './shell/url.js';
import {LANG} from './shell/i18n.js';
import {contextDoc as workingAgeDoc, trendAt, trendBlocks, trendSource, validTrend} from './trend-view.js';
import {mapBudget, budgetPixelRatio, reloadOnContextLoss, mapTrouble} from './shell/maplibre-guard.js';
import {pageTitle} from './shell/title.js';
import {installFinder} from './shell/finder.js';
import {standsIn, standsHTML, standsCard} from './shell/subject.js';
import {zoneOpen, watchZone} from './shell/zones.js';
import {openParts, refill} from './shell/parts.js';
import {installLitPlaces} from './shell/lit-places.js';
import * as FIND from './find.js';
import {createMarket} from './shell/market.js';
import {pageFreshness} from './shell/fresh-line.js';
import {LOOK} from './look.js';
import {rampLegendHTML} from './scales.js';
import {cueMarkup} from './cues.js';
import {contextSection, contextFile, contextDoc, validContext, viewFor} from './context-trends.js';

const freshness = pageFreshness();        // which source waits for its next round (data/freshness.json)

const $ = id => document.getElementById(id);
const FIELDS = ['search', 'status', 'group', 'province', 'brand'];
/** The brand whose filter is on, as its option names it; '' when none is. */
const brandOn = () => ($('brand').value ? $('brand').selectedOptions[0].textContent.replace(/ \([\d,]+\)$/, '').trim() : '');
/** Filters that remove rows from a district (the status changes the unit; the province does not narrow its own districts). */
const NARROWING = ['search', 'group', 'brand'];
const BANGKOK = {center: [100.56, 13.735], zoom: 11.5};
/** Release tag of this module (index.html import map) — also versions the province frame files. */
const RELEASE = (() => { try { return new URL(import.meta.url).searchParams.get('v') || ''; } catch { return ''; } })();
const THEME_KEY = 'citymeter-fitness-theme';
const COLLATOR = new Intl.Collator('th');
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobilePortrait = () => matchMedia('(max-width: 760px) and (orientation: portrait)').matches;

const state = {
  // Area trends are loaded once per relative file, as each view is shown.
  context: {docs: new Map(), loading: new Set(), failed: new Set(), view: 'births-deaths', chip: ''},
  data: null, index: null, provincesGeo: null, frames: null,
  scopeRows: [], baseRows: [], rows: [], insight: null,
  view: 'count', page: 0,
  focusAreaIds: [], autoFocus: true, focusIds: [], selectedArea: '', selectedVenue: '', selectedId: '',
  panel: {mode: 'overview', id: ''}, history: [],
  map: null, loaded: false, mapTheme: '', popup: null, initialCameraDone: false, tileTemplate: '',
  view3d: true, showAreas: true,
  pins: null, massing: null, areaLayers: null, labels: null, areaModel: null,
  provinceLayers: null, provinceLabels: null, provinceModel: null, rowById: new Map(),
  scopeKey: '', join: null, buildingSel: null, labelView: new Map(), renderedSig: '', locateArea: null, locateProvince: null,
  blueBuildings: false, lastPreset: '',
  // Building camera: the x-ray solid, what was framed last ({id, key, refits}) and whether the user moved the map since.
  xray: null, framed: null, userCamera: false, twoPoint: true, shaper: null,
  // People aged 15–59 in the area (TS-28): Administrative Area's population file of the province, loaded the first time
  // a view shows it; the range chip the reader chose; `t`, the period the address names (Christian era).
  workingAge: new Map(), trendChip: '', t: '',
};

/* ---------- helpers ---------- */
const values = () => Object.fromEntries(FIELDS.map(k => [k, $(k).value]));
const unit = () => unitWords($('status').value);
const rowById = id => state.rowById.get(id) || null;
const areaById = id => state.index.byId.get(id) || null;
// A venue by its id (CityMETER UUID) or its registry id (links from CityMETER Shopping centers use the registry id).
const venueById = id => (id && (state.data.venues.find(v => v.id === id) || state.data.venues.find(v => v.scId === id))) || null;
const hasVenuePoint = v => Number.isFinite(v?.latitude) && Number.isFinite(v?.longitude);
/** The venue's home for navigation (its point's district, else the district all its linked rows share). */
const homeOf = v => venueHome(v, state.data.rows, state.index);
const provinceRecord = code => state.index.provinceById.get(code) || null;
// Null-safe: an embedding page or extension may detach the tray while map callbacks are still queued.
const bottomSpace = () => ($('insights')?.getBoundingClientRect().height ?? 0) + 12;
/** Area/province labels also keep clear of the map attribution (its live height is --attrib-height on .map-panel). */
const labelBottomSpace = () => { const panel = document.querySelector('.map-panel'); return bottomSpace() + (panel ? parseFloat(getComputedStyle(panel).getPropertyValue('--attrib-height')) || 0 : 0); };
const activeFilterCount = f => FIELDS.filter(k => f[k]).length;
const overviewPanel = () => ({mode: 'overview', id: ''});
const announce = text => { $('announcement').textContent = text; };
const theme = () => document.documentElement.dataset.theme;
const focusMode = () => (state.focusAreaIds.length ? 'explicit' : state.focusIds.length ? 'auto' : 'none');
const sheetOpen = () => mobilePortrait() && $('panel').classList.contains('is-open');
const animate = () => !reduced();
const cssVar = (name, fallback = '') => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
/** The building being looked at (building mode): {key, kind, footprint, rows, height}. */
const currentBuilding = () => (state.panel.mode === 'building' ? state.buildingSel : null);
/**
 * A venue, a building and a branch with a point are looked at in two-point perspective (eye), framed to the free
 * part of the map (at the owner's request of 2026-10-29).
 */
const twoPoint = () => state.panel.mode === 'building' || (state.panel.mode === 'venue' && hasVenuePoint(venueById(state.panel.id)))
  || (state.panel.mode === 'store' && hasPoint(rowById(state.panel.id)));
const cameraPreset = () => presetFor({view3d: state.view3d, mode: state.panel.mode === 'overview' ? 'overview' : 'detail', twoPoint: state.twoPoint && twoPoint()});

/* ---------- address (citymeter-shell, js/shell/url.js) ---------- */
// The page keeps its own parameter names inside (saveURL / restoreFromURL); the shell writes them in the shared
// grammar at · e · f.* · focus · view · v3d, and opening a district, a venue or a branch adds one browser history
// entry, so the back button goes up a level. `at` reaches the district (BKK/D/1039). The dataset registry has no code
// for this dataset, so the address carries no `d` (citymeter-shell 0.4.3). The `e` kinds are provisional until the
// registry declares them: `store` (this dataset's branch ids) and `venue` (the venue's CityMETER host id; the
// Shopping Center registry id SC-… still opens it, as Shopping Center links here). Old links (?province=, ?area=,
// ?venue=, ?store=, ?areas=, ?view=, ?view3d= …) still open and are rewritten. A building view has no address of its
// own: the address stays on what it was opened from.
const nav = createNavigator(createCodec({
  dataset: '', levels: ['P', 'D'], place: {province: 'province', D: 'area'},
  items: {store: 'store', venue: 'venue'}, filters: FIELDS,
  provinceOf: (code, kind) => (kind === 'D' ? areaById(code)?.province || '' : ''),
}), {onPop: restoreFromHistory});

function saveURL() {
  const f = values(), p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v) p.set(k, v);
  if (state.t) p.set('t', state.t);
  if (state.selectedArea) p.set('area', state.selectedArea);
  if (state.selectedVenue) p.set('venue', state.selectedVenue);
  if (state.focusAreaIds.length) p.set('areas', state.focusAreaIds.join(','));
  else if (!state.autoFocus) p.set('areas', 'all');
  if (state.view !== 'count') p.set('view', state.view);
  if (state.panel.mode === 'store' && state.panel.id) p.set('store', state.panel.id);
  if (!state.view3d) p.set('view3d', '0');
  if (!state.twoPoint) p.set('cam', 'model');
  // A building view has no address of its own: the address stays on what it was opened from.
  if (state.panel.mode !== 'building') nav.commit(p);
}

/* ---------- theme ---------- */
function applyTheme() {
  const value = $('theme').value;
  const next = value === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : value;
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem(THEME_KEY, value); } catch {}
  if (state.map && next !== state.mapTheme) {
    state.loaded = false;
    disposeSpatial();
    state.mapTheme = next;
    state.map.setStyle(buildMapStyle(next), {diff: false});
  }
  if (state.data) drawChart();
}

function disposeSpatial() {
  for (const k of ['campus', 'xray', 'massing', 'pins']) { try { state[k]?.dispose(); } catch (e) { console.warn('dispose', k, e); } state[k] = null; }
  state.areaLayers = null; state.provinceLayers = null; state.join = null; refreshJoin.key = ''; syncFocusBuilding.key = '';
}

/* ---------- a view about one brand or one company (js/shell/subject.js) ---------- */
const STANDS_UNIT = ['สาขา', 'clubs', 'club'];
/** Is the view about one brand or one company? All of its places are on the map then: nothing is in focus by itself. */
const subjectOn = () => Boolean($('brand').value);
const subjectName = () => brandOn();
/** Where its places are, for the whole country; null when the view is about something else or about one province. */
function readStands() {
  const rows = state.scopeRows;
  state.stands = subjectOn() && !$('province').value && focusMode() !== 'explicit' ? standsIn(rows, {provinceOf: r => r.province, nameOf: code => (LANG === 'en' && provinceByCode(code)?.en) || provinceByCode(code)?.th || code}) : null;
  const list = `<button type="button" class="btn" data-action="open-table">${LANG === 'en' ? 'See the list' : 'ดูรายชื่อ'}</button>`;
  return state.stands ? standsHTML(state.stands, {unit: STANDS_UNIT, actions: list}) : '';
}

/* ---------- selection ---------- */
// ---- the register arrives in parts (js/shell/parts.js): the exact points and the sources of a province come when it is looked into ----
/** What a record says only once its part is here. */
const LATE = Object.freeze(['longitude', 'latitude', 'pointRole', 'url', 'urlSite', 'statusUrl', 'statusUrlSite']);
/** The provinces of some records, and of what stands round them or round a point. */
const partsOf = (rows, points = []) => [...rows.map(r => r?.province), ...state.parts.near([...rows.map(r => [r?.longitude, r?.latitude]), ...points])];
/** A place opens with its exact point and its sources, and those round it: their parts are read first. True while they are on their way. */
function waitFor(rows, again, points) {
  if (!state.parts || state.parts.whole || state.parts.has(partsOf(rows, points))) return false;
  $('panel').setAttribute('aria-busy', 'true');
  state.parts.need(partsOf(rows, points)).then(() => { $('panel').removeAttribute('aria-busy'); again(); });
  return true;
}
/** What the view looks into: the chosen province, the open area, and the areas in focus. */
function lookInto() {
  if (!state.parts || state.parts.whole) return null;
  return state.parts.need([values().province, ...[state.selectedArea, ...(state.focusIds || [])].map(id => id && (areaById(id)?.province || id))]);
}
/** The open record or station of an address: [records, points]. */
const openOf = () => { const {mode, id} = state.panel, s = null; return [mode === 'store' ? [rowById(id)] : [], s ? [[s.lon, s.lat]] : []]; };
/** Parts have come: the same records say it exactly now. The view, the panel and the camera stay as they are. */
function onParts([rows]) {
  refill(state.data.rows, decodeDataset(state.raw, state.index, rows).rows, LATE);
  state.arrived = (state.arrived || 0) + 1;
  refreshJoin.key = ''; syncFocusBuilding.key = '';
  if (!state.started) return;
  updatePins();
  if (state.loaded) updateSpatialLayers();
}
/** The rows of the quiet dots: the same list until the view changes, or a part has moved some of them. */
function pinContext(rows) {
  if (pinContext.of !== rows || pinContext.at !== state.arrived) Object.assign(pinContext, {of: rows, at: state.arrived, rows: state.arrived ? rows.slice() : rows});
  return pinContext.rows;
}
/** The outlines of a province are read after its places are here in full, so its subdistricts are counted once and rightly. */
const outlineJSON = async (resource, options) => { await state.parts?.need([/([A-Z]{3})\.json$/.exec(resource)?.[1]]); return fetchJSON(resource, options); };
/** The longest the page waits, at its start, for the exact points of what it opens on. */
const PART_WAIT_MS = 2500;
const forParts = asked => Promise.race([asked, new Promise(resolve => setTimeout(resolve, PART_WAIT_MS))]);

function update({fit = false} = {}) {
  const f = values();
  // The scope only changes with the filters: a selection reuses it (and the pins keep their context).
  const scopeKey = JSON.stringify(f);
  if (scopeKey !== state.scopeKey) { state.scopeRows = filterRows(state.data.rows, f); state.scopeKey = scopeKey; }
  const area = state.selectedArea ? areaById(state.selectedArea) : null;
  const venue = !area && state.selectedVenue ? venueById(state.selectedVenue) : null;
  if (!venue) state.selectedVenue = '';
  state.baseRows = area ? state.scopeRows.filter(r => r.area === area.id) : venue ? state.scopeRows.filter(r => r.venue?.id === venue.id) : state.scopeRows;
  state.insight = summarizeAreaInsight(state.scopeRows, state.index);
  state.focusIds = state.focusAreaIds.length ? state.focusAreaIds : (state.autoFocus && !zoneOpen() && !subjectOn() && !area && !venue ? state.insight.areaIds : []);
  state.rows = state.focusIds.length ? filterAreaRows(state.baseRows, new Set(state.focusIds)) : state.baseRows;
  state.page = 0;
  if (update.modelScope !== state.scopeRows || update.modelProvince !== f.province) {
    state.areaModel = buildAreaModel(state.scopeRows, state.index, {province: f.province, unit: unit().one});
    update.modelScope = state.scopeRows; update.modelProvince = f.province;
  }
  // The panel's province list and the legend read the model of the filters just chosen, not of the last map update.
  state.provinceModel = provinceModelNow();

  // Keep the panel honest: drop a branch or building that left the filtered scope.
  const fallback = () => (area ? {mode: 'area', id: area.id} : venue ? {mode: 'venue', id: venue.id} : overviewPanel());
  if (state.panel.mode === 'store' && !state.scopeRows.some(r => r.id === state.panel.id)) { state.panel = fallback(); state.history = []; }
  if (state.panel.mode === 'building') {
    // The building keeps its key: its one list follows the filters (the join is redone for the new scope; without
    // a map the rows it had are narrowed by the scope); none left → back to the district.
    const b = state.buildingSel;
    refreshJoin();
    const rows = !b ? [] : state.join ? buildingRows(b.key) : b.rows.filter(r => state.scopeRows.includes(r));
    if (rows.length) state.buildingSel = {...b, rows};
    else { state.panel = fallback(); state.history = []; state.buildingSel = null; }
  }
  if (state.panel.mode === 'area' && !area) state.panel = overviewPanel();
  if (state.panel.mode === 'venue' && !venue) state.panel = area ? {mode: 'area', id: area.id} : overviewPanel();
  if (state.panel.mode === 'overview' && (area || venue)) state.panel = fallback();
  if (state.panel.mode !== 'store') { state.selectedId = ''; state.pins?.select(''); state.popup?.remove(); state.popup = null; }
  else state.selectedId = state.panel.id;
  ensureFrames();

  const s = summarize(state.rows);
  $('filter-count').textContent = activeFilterCount(f) ? String(activeFilterCount(f)) : '';
  $('filter-chips').innerHTML = renderFilterChips(f, {
    group: Object.fromEntries(state.data.groups.map(g => [g.id, g.th])),
    province: Object.fromEntries(provinceList().map(p => [p.code, p.th])), brand: Object.fromEntries(state.data.brands.map(b => [b.id, b.name]))});
  renderPanel(s);
  renderLegend();
  if (state.loaded) {
    updatePins();
    updateSpatialLayers();
    if (fit) fitMap();
    else if (state.lastPreset && cameraPreset() !== state.lastPreset) applyPreset(state.map, cameraPreset(), {animate: animate()});
    state.lastPreset = cameraPreset();
  }
  drawChart();
  syncList();
  lookInto();
  saveURL();
  announce(`พบ ${num(s.count)} ${unit().one}`);
}

/** Rows with full detail on the map, in the counter and in the table: the open building's rows, else the focused rows. */
function detailRows() {
  const b = currentBuilding();
  if (b) return b.rows;
  // A venue's one list: the rows linked to it and the other rows in its building.
  const v = state.panel.mode === 'venue' ? venueById(state.panel.id) : null;
  return v ? venueRows(v) : state.rows;
}

/** Counter + table follow the rows that carry detail. */
function syncList() {
  const rows = detailRows(), b = currentBuilding(), u = unit();
  const what = u.mode === 'listed' ? 'สาขา' : 'รายการ';
  const v = state.panel.mode === 'venue' ? venueById(state.panel.id) : null;
  $('result-count').textContent = num(rows.length);
  $('results-title').textContent = b ? `${what}ในอาคารนี้` : v ? `${what}ใน ${v.name}` : `${what}ตามตัวกรอง`;
  // A new array with the same rows (the venue list is rebuilt from the join) keeps the page.
  const sig = rows.map(r => r.id).join(',');
  if (syncList.sig !== sig) state.page = 0;
  syncList.sig = sig;
  renderTable();
}

function updatePins() {
  if (!state.pins) return;
  const focus = detailRows();
  const selected = state.selectedId ? rowById(state.selectedId) : null;
  const ids = new Set(focus.map(r => r.id));
  const list = selected && !ids.has(selected.id) ? [...focus, selected] : focus;
  // Context = the whole scope (same array while the filters are unchanged → not re-sent); focus symbols cover their own dot.
  state.pins.update(list, {context: pinContext(state.scopeRows)});
  if (state.selectedId) state.pins.select(state.selectedId);
}

/* ---------- province frames on demand ---------- */
/** Provinces the current selection needs outlines for (fills, massing regions, hit targets). */
function wantedProvinces() {
  const codes = new Set();
  const f = $('province').value;
  if (f) codes.add(f);
  const area = state.selectedArea && areaById(state.selectedArea);
  if (area) codes.add(area.province);
  const venue = state.selectedVenue && venueById(state.selectedVenue);
  if (venue) codes.add(homeOf(venue).province);
  for (const id of state.focusIds) { const a = areaById(id); if (a) codes.add(a.province); }
  if (state.panel.mode === 'store') { const r = rowById(state.panel.id); if (r?.province) codes.add(r.province); }
  return [...codes].filter(Boolean);
}
function ensureFrames() { state.frames?.ensureMany(wantedProvinces()); }

/** Once the map shows districts, load the provinces under it (nearest the centre first, bounded). */
function ensureFramesInView() {
  const map = state.map;
  if (!map || !state.frames || !state.provincesGeo?.features?.length || map.getZoom() < AREA_MIN_ZOOM - 0.5) return;
  state.locateProvince ||= provinceLocator(state.provincesGeo);
  const el = map.getContainer(), w = el.clientWidth, h = el.clientHeight;
  const found = new Map();
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
    const sx = ((i + 0.5) / 5) * w, sy = ((j + 0.5) / 4) * h;
    const code = state.locateProvince(map.unproject([sx, sy]).toArray());
    if (!code) continue;
    const d = Math.hypot(sx - w / 2, sy - h / 2);
    if (!found.has(code) || d < found.get(code)) found.set(code, d);
  }
  state.frames.ensureMany([...found].sort((a, b) => a[1] - b[1]).slice(0, 6).map(([code]) => code));
}

function onFramesLoaded() {
  state.locateArea = null;
  refreshLabelView.key = '';
  if (!state.loaded) return;
  state.areaLayers?.setFrames(state.frames.areas());
  updateSpatialLayers();
  scheduleLabelView();
}

/* ---------- breadcrumb ---------- */
function renderCrumbs() {
  const {mode, id} = state.panel;
  let crumbs;
  if (mode === 'store' || mode === 'building') {
    const r = mode === 'store' ? rowById(id) : currentBuilding()?.rows[0];
    crumbs = buildBreadcrumb({area: r?.area ? areaById(r.area) : null, province: r?.province || ''});
  } else if (mode === 'venue') {
    const v = venueById(id), home = homeOf(v);
    crumbs = buildBreadcrumb({area: home.area, province: home.province, venue: v});
  } else {
    crumbs = buildBreadcrumb({province: $('province').value, area: state.selectedArea ? areaById(state.selectedArea) : null});
  }
  $('crumbs').innerHTML = renderBreadcrumb(crumbs);
  // Tab title: what the view shows, then the product, ≤ 60 characters (LDS FAVICON-01, js/shell/title.js).
  const place = crumbs[crumbs.length - 1].label;
  document.title = pageTitle(mode === 'store' ? [rowById(id)?.brand?.name, branchLabel(rowById(id) || {})].filter(Boolean).join(' ') || rowById(id)?.name || place
    : mode === 'building' ? `อาคาร ${place}` : mode === 'venue' ? place : `${brandOn() || unit().subject} ${place}`);
  return crumbs;
}

/* ---------- panel ---------- */
const countClassOf = a => state.areaModel?.byId.get(a.id)?.fill || 'var(--scale-count-3)';

function panelCtx() {
  const f = values();
  return {meta: state.data.meta || {}, unit: unit(), index: state.index, filtered: NARROWING.some(k => f[k])};
}

/* ---------- people aged 15–59 in the area (TS-28) ---------- */
/** The name a trend file's area reads under: ประเทศไทย, the province, เขต/อำเภอ and the district. */
function trendName(at, lang = LANG) {
  if (at === 'TH') return lang === 'en' ? 'Thailand' : 'ประเทศไทย';
  const [code, , district] = at.split('/');
  if (!district) { const p = provinceByCode(code); return (lang === 'en' ? p?.en : p?.th) || code; }
  const a = areaById(district);
  if (!a) return at;
  return lang === 'en' && a.nameEn ? a.nameEn : `${areaWord(a.province)}${a.name}`;
}
/**
 * The reading for the overview (the country, or the province of the filter) or a district, with the source for the
 * provenance line: the area's people aged 15–59 whatever the filters, because the file counts people, never branches.
 * Starts the load it still needs.
 */
function trendCtx(area) {
  const at = trendAt({province: area ? '' : values().province, area});
  const file = contextFile('population', at);
  loadContext('population', file);
  const doc = state.workingAge.get(file);
  if (!doc) return null;
  const html = trendBlocks(doc, at, {chip: state.trendChip, t: state.t, nameOf: trendName, lang: LANG});
  return html ? {html, source: trendSource(doc, LANG)} : null;
}
/** A range chip: redraw the reading with that range and keep the keyboard on the chip pressed. */
function setTrendChip(chip) {
  state.trendChip = chip;
  renderPanel();
  document.querySelector(`#panel-view [data-measure="population-age-15-59"] [data-trend-chip="${CSS.escape(chip)}"]`)?.focus({preventScroll: true});
}

/** Rows for the province frames: current filters WITHOUT the province filter, so every frame keeps its own count. */
function provinceScopeRows() {
  const f = {...values(), province: ''}, key = JSON.stringify(f);
  if (key !== provinceScopeRows.key) { provinceScopeRows.key = key; provinceScopeRows.rows = filterRows(state.data.rows, f); }
  return provinceScopeRows.rows;
}
/** The province frames under the filters as they stand now (null without the outlines); `update` calls it before the panel is drawn. */
function provinceModelNow() {
  try { return state.provincesGeo?.features?.length ? buildProvinceModel(provinceScopeRows(), state.provincesGeo, {unit: unit().one}) : null; } catch { return null; }
}
/** The panel's province list. */
const provinceSummaries = () => provinceRanking(state.provinceModel || provinceModelNow());

/** Rows of each status under the current filters (status counts apart; nothing is added across statuses). */
function statusCounts() {
  const all = filterRows(state.data.rows, {...values(), status: 'all'});
  const counts = {listed: 0, announced: 0, closed: 0, review: 0};
  for (const r of all) counts[r.status] = (counts[r.status] || 0) + 1;
  return counts;
}

/** The Aha of a user-chosen focus: the chosen districts and the rows in them. */
function explicitInsight() {
  const areas = state.focusAreaIds.map(areaById).filter(Boolean).map(a => ({...a, count: state.rows.filter(r => r.area === a.id).length}));
  return {...state.insight, areas, areaIds: areas.map(a => a.id), count: state.rows.length};
}

function contextHTML(at) {
  const c = state.context;
  const selected = viewFor(at, c.view);
  loadContext(selected.id, contextFile(selected.id, at));
  return contextSection(c.docs, at, {
    view: c.view, chip: c.chip, t: selected.id === 'population' ? state.t : '', nameOf: trendName, lang: LANG, pending: c.loading, failed: c.failed,
    heading: title => `<div class="section-heading"><h3>${esc(title)}</h3></div>`,
  });
}

function loadContext(view, file) {
  const c = state.context;
  if (c.docs.has(file) || c.loading.has(file) || c.failed.has(file)) return;
  c.loading.add(file);
  fetchJSON(file, {timeout: 90000})
    .then(json => {
      const doc = contextDoc(view, json);
      const valid = validContext(view, doc);
      if (view === 'population') {
        // Both population charts read the same pack. Keep their measures and range choices independent.
        const workingAge = workingAgeDoc(json);
        if (validTrend(workingAge)) state.workingAge.set(file, workingAge);
        else if (valid) partial('trend');
      }
      if (!valid) throw new Error(`Invalid trend file ${file}`);
      c.docs.set(file, doc);
    })
    .catch(error => {
      c.failed.add(file);
      if (error.status === 404) return;
      if (view === 'population' && !state.workingAge.has(file)) partial('trend');
      console.warn('Area trend unavailable', error);
    })
    .finally(() => { c.loading.delete(file); if (state.data) renderPanel(); });
}

// Reading the market (shared shell, js/shell/market.js): the area on screen, or the whole country without one, or the branch that is open.
const market = createMarket({fetchJSON, dataset: 'fitness'});
/** The brands are counted over every branch of the page’s default view there, whatever the filters say: so is the section’s own count. */
function marketView() {
  const {mode, id} = state.panel, r = mode === 'store' ? rowById(id) : mode === 'building' ? currentBuilding()?.rows.find(hasPoint) : null, a = mode === 'area' && areaById(id), province = values().province;
  if (r) return hasPoint(r) ? {lon: r.longitude, lat: r.latitude, province: r.province, district: r.area || '', venueId: r.venue?.scId || ''} : {code: r.area ? `${r.province}/D/${r.area}` : r.province};
  if (!a && mode !== 'overview') return null;
  const brands = new Map();
  for (const x of filterRows(state.data.rows)) if (x.brand && (a ? x.area === a.id : !province || x.province === province)) brands.set(x.brand.name, (brands.get(x.brand.name) || 0) + 1);
  return {code: a ? `${a.province}/D/${a.id}` : province || 'TH', own: {listed: true, brands: [...brands]}};
}

function renderPanel(summary = summarize(state.rows)) {
  const view = $('panel-view');
  const focusedContext = document.activeElement?.closest('#ctx-trend [data-context-view], #ctx-trend [data-trend-chip]');
  const {mode, id} = state.panel;
  renderCrumbs();
  syncEyeToggle();
  const groups = state.data.groups, ctx = panelCtx();
  if (mode === 'area' || mode === 'overview') ctx.trend = trendCtx(mode === 'area' ? areaById(id) : null);
  const common = {allRows: state.data.rows, scopeRows: state.scopeRows, index: state.index, groups, data: state.data};
  let html = '';
  if (mode === 'area') html = renderArea(buildAreaProfile(state.scopeRows, id, state.index, groups, state.data.venues), countClassOf, ctx);
  else if (mode === 'venue') {
    const key = state.join?.byVenue.get(id) || '';
    html = renderVenue(buildVenueProfile(id, {...common, inside: key ? buildingRows(key) : [], building: key ? {key, height: state.join.buildings.get(key)?.height ?? null} : null}), ctx);
  }
  else if (mode === 'building') html = renderBuilding(buildBuildingProfile(currentBuilding(), state.index, groups), ctx);
  else if (mode === 'store') html = renderStore({...buildStoreDetail(rowById(id), {...common, building: storeBuilding(id)}), lone: loneLine()}, ctx);
  state.renderedSig = panelSpatialSig();
  if (!html) {
    const f = values();
    const overview = buildOverview(state.scopeRows, state.index, {province: f.province, groups});
    const insight = focusMode() === 'explicit' ? explicitInsight() : state.insight;
    const brandCard = f.brand ? renderBrandCard(buildBrandProfile(f.brand, common), ctx) : '';
    html = renderOverview({stands: readStands(), insight, summary, overview, focusMode: focusMode(), classOf: countClassOf, provinces: f.province ? [] : provinceSummaries(),
      unknownProvince: f.province ? 0 : state.scopeRows.filter(r => !r.province).length, province: f.province, statusCounts: statusCounts(), brandCard, personality: !f.group, ctx});
    renderMapAha(insight);
  } else {
    $('map-aha').hidden = true;
  }
  if (mode === 'overview') html += contextHTML(values().province || 'TH');
  if (mode === 'area') {
    const district = areaById(id);
    if (district) html += contextHTML(`${district.province}/D/${district.id}`);
  }
  view.innerHTML = html;
  market.mount(view, marketView(), {fold: '.trend-section:not(.ctx-section)'});
  // The panel is rebuilt when an optional file arrives. Keep the active trend control focused.
  if (focusedContext) {
    const {contextView, trendChip} = focusedContext.dataset;
    const selector = contextView ? `[data-context-view="${CSS.escape(contextView)}"]` : `[data-trend-chip="${CSS.escape(trendChip)}"]`;
    view.querySelector(`#ctx-trend ${selector}`)?.focus({preventScroll: true});
  }
  view.dataset.mode = mode;
  $('panel').dataset.mode = mode;
  const key = `${mode}:${id}:${$('province').value}:${$('brand').value}`;
  if (key !== renderPanel.lastKey) $('panel').scrollTop = 0;
  renderPanel.lastKey = key;
}

function renderMapAha(insight) {
  const el = $('map-aha'), u = unit();
  // One brand or one company: the card says where its places are.
  if (state.stands) {
    el.hidden = $('panel').classList.contains('is-open');
    el.innerHTML = standsCard(state.stands, {unit: STANDS_UNIT, crumb: subjectName(), action: `<button type="button" class="btn" data-action="open-table">${LANG === 'en' ? 'See the list' : 'ดูรายชื่อ'}</button>`});
    return;
  }
  if (!insight.areas.length) { el.hidden = true; return; }
  const mode = focusMode();
  el.hidden = $('panel').classList.contains('is-open');
  const crumb = `<p class="map-aha-crumb">${esc(breadcrumbText(buildBreadcrumb({province: insight.home || $('province').value})))}</p>`;
  const w = words(insight.areas);
  const names = insight.areas.map(a => esc(a.name)).join(' · ');
  el.innerHTML = mode === 'explicit'
    ? `<div>${crumb}<h2>กำลังสำรวจ ${num(insight.areas.length)} ${esc(w)}</h2><p>${num(insight.count)} ${esc(u.one)}</p></div><button type="button" class="btn" data-action="clear-focus">ดูทุกพื้นที่</button>`
    : `<div>${crumb}<h2><span class="nowrap">${pct(insight.count, insight.homePlaced)}</span> ของ${esc(u.one)}ที่ระบุ${esc(w)}ได้ อยู่ใน ${num(insight.areas.length)} ${esc(w)}นี้</h2><p>${names}</p></div>${mode === 'auto'
      ? '<button type="button" class="btn" data-action="clear-focus">ดูทุกพื้นที่</button>'
      : '<button type="button" class="btn primary" data-action="explore-top">โฟกัส</button>'}`;
}

function pushHistory() {
  state.history.push({...state.panel, area: state.selectedArea, venue: state.selectedVenue, building: state.buildingSel, province: $('province').value});
  if (state.history.length > 20) state.history.shift();
}

function goBack() {
  // Every level change is a browser history entry (citymeter-shell): go up the way the browser's button does.
  if (state.panel.mode !== 'building' && nav.canGoBack()) { nav.back(); return; }
  const previous = state.history.pop();
  if (!previous) { state.selectedArea = ''; state.selectedVenue = ''; state.panel = overviewPanel(); update({fit: true}); return; }
  // Leaving or reaching a building view always moves the camera (the building view sits at building zoom).
  const fromBuilding = twoPoint();
  const fit = fromBuilding || ['venue', 'building', 'store'].includes(previous.mode) || previous.area !== state.selectedArea || previous.venue !== state.selectedVenue || previous.province !== $('province').value;
  if (previous.province !== $('province').value) $('province').value = previous.province || '';
  state.selectedArea = previous.area || ''; state.selectedVenue = previous.venue || '';
  if (previous.mode === 'building') state.buildingSel = previous.building || null;
  state.panel = {mode: previous.mode, id: previous.id};
  update({fit});
}

/** A selection in another province moves the จังหวัด filter with it (the scope stays one coherent province). */
function alignProvince(code) {
  const current = $('province').value;
  if (current && code && current !== code) $('province').value = code;
}

function selectArea(id, {fromMap = false} = {}) {
  const area = areaById(id);
  if (!area) return;
  if (state.panel.mode !== 'area' || state.panel.id !== id) pushHistory();
  alignProvince(area.province);
  state.selectedArea = id; state.selectedVenue = '';
  state.focusAreaIds = [];
  state.panel = {mode: 'area', id};
  update();
  if (!fromMap) openMobilePanel();
  if (state.loaded) fitRecord(area, {maxZoom: 16});
}

function selectVenue(id) {
  const v = venueById(id);
  if (!v) return;
  if (state.panel.mode !== 'venue' || state.panel.id !== id) pushHistory();
  alignProvince(homeOf(v).province);
  state.selectedVenue = id; state.selectedArea = '';
  state.focusAreaIds = [];
  state.panel = {mode: 'venue', id};
  update();
  openMobilePanel({frame: false});
  // Every way in (list, search, crumb, building, x-ray, URL) frames the building again; a registry venue without
  // a reference point frames the district its linked rows share.
  state.framed = null;
  if (state.loaded) { if (!frameFocus()) fitMap(); state.lastPreset = cameraPreset(); }
  announce(`ศูนย์การค้า ${v.name}`);
}

function storePopup(r) {
  // Brand first: logo + brand, then the branch, then the building it is linked to.
  const wrap = document.createElement('div'), branch = branchLabel(r);
  wrap.className = 'popup-card';
  const meta = [state.data.groups[r.group]?.th, r.status !== 'listed' ? STATUS_TH[r.status] : ''].filter(Boolean).join(' · ');
  wrap.innerHTML = `<div class="popup-identity">${brandLogoMarkup(r.brand, {size: 'md'})}<div><h3>${esc(r.brand?.name || r.name || 'ไม่มีชื่อในแหล่งข้อมูล')}</h3>${branch ? `<p class="popup-branch">${esc(branch)}</p>` : ''}</div></div>
    ${r.venue ? `<p class="popup-venue">${venueLogoMarkup(r.venue, {size: 'xs'})}<span>${esc(r.venue.name)}</span></p>` : ''}${meta ? `<p class="popup-meta">${esc(meta)}</p>` : ''}`;
  return wrap;
}

/**
 * Open a branch. A branch with a point is looked at like a building (owner 2026-10-29): the building its point
 * falls in — or, while that is unknown, its point — in two-point perspective, from every way in
 * (pin, building, list, table, search, URL). A branch without a point frames its district.
 */
function selectStore(id, {fly = true, showPopup = false, fromPin = false} = {}) {
  const r = rowById(id);
  if (!r) return;
  if (waitFor([r], () => selectStore(id, {fly, showPopup, fromPin}))) return;
  if (state.panel.mode !== 'store') pushHistory();
  // A row of another status is only in scope when its status (or every status) is shown.
  const needStatus = !state.scopeRows.includes(r) && ($('status').value || 'listed') !== 'all' && r.status !== ($('status').value || 'listed');
  if (needStatus) $('status').value = 'all';
  state.panel = {mode: 'store', id};
  state.selectedId = id;
  if (needStatus) update();
  else {
    ensureFrames();
    renderPanel();
    syncList();
    saveURL();
    if (state.loaded) { updatePins(); updateSpatialLayers(); state.pins?.select(id); }
  }
  state.popup?.remove(); state.popup = null;
  if (!fromPin || mobilePortrait()) openMobilePanel({frame: false});
  if (state.loaded) {
    state.framed = null;
    if (hasPoint(r)) {
      frameFocus();
      if (showPopup && !mobilePortrait()) {
        state.popup = new maplibregl.Popup({maxWidth: '280px', offset: 14, closeButton: true}).setLngLat([r.longitude, r.latitude]).setDOMContent(storePopup(r)).addTo(state.map);
      }
    } else if (fly) {
      // No point: frame the district (or province) the row is counted in.
      const record = r.area ? areaById(r.area) : r.province ? provinceRecord(r.province) : null;
      if (record) fitRecord(record, {maxZoom: 15});
    }
    state.lastPreset = cameraPreset();
  }
  announce(`เลือก ${r.name || r.brand?.name || ''}`);
}

/**
 * A building the map draws, opened from a click (or from a branch panel): the rows of that building in one list
 * (buildingRows). The building of a CityMETER venue opens that venue instead (js/app.js#buildingTarget).
 */
function selectBuilding(key) {
  const b = state.join?.buildings.get(key);
  const rows = buildingRows(key);
  if (!b || !rows.length) return;
  if (state.panel.mode !== 'building' || state.panel.id !== key) pushHistory();
  state.buildingSel = {key, kind: b.kind, footprint: b, rows, height: b.height};
  state.panel = {mode: 'building', id: key};
  state.selectedId = '';
  state.pins?.select('');
  state.popup?.remove(); state.popup = null;
  renderPanel();
  syncList();
  saveURL();
  if (state.loaded) { updatePins(); updateSpatialLayers(); }
  openMobilePanel({frame: false});
  state.framed = null;
  if (state.loaded) { frameFocus(); state.lastPreset = cameraPreset(); }
  announce(`อาคาร ${num(rows.length)} ${unit().one}`);
}

/* ---------- spatial join (points × drawn buildings) ---------- */

/**
 * Join the scope's points and the venues' registry points to the focus-tier OSM footprints on the map (pieces of
 * one building cut by a tile edge are one building). Recomputed only when either side changes.
 */
function refreshJoin() {
  if (!state.loaded) return false;
  const osm = state.massing?.buildings() || [];
  const key = `${state.massing?.version ?? 0}|${state.scopeKey}`;
  if (key === refreshJoin.key && state.join) return false;
  refreshJoin.key = key;
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const b of osm) { const [bw, bs, be, bn] = b.bbox; if (bw < w) w = bw; if (be > e) e = be; if (bs < s) s = bs; if (bn > n) n = bn; }
  const within = x => x.longitude >= w && x.longitude <= e && x.latitude >= s && x.latitude <= n;
  const rows = osm.length ? state.scopeRows.filter(r => hasPoint(r) && within(r)) : [];
  const venues = osm.length ? state.data.venues.filter(within) : [];
  state.join = joinBuildings(osm, rows, venues);
  return true;
}

/** Rows in a list order without repeats: `first` then the rows of `more` not already in it. */
function mergeRows(first, more) {
  const seen = new Set(first.map(r => r.id));
  return [...first, ...more.filter(r => !seen.has(r.id) && seen.add(r.id))];
}

/**
 * One list per building (at the owner's request of 2026-10-29): the rows the sheet
 * links to a CityMETER venue whose registry point falls in the building, and the rows whose own points fall in it.
 * Display only — never an area count.
 */
function buildingRows(key) {
  const inside = state.join?.byBuilding.get(key) || [];
  const venues = state.join?.venuesByBuilding.get(key) || [];
  const linked = venues.length ? state.scopeRows.filter(r => r.venue && venues.some(v => v.id === r.venue.id)) : [];
  return mergeRows(linked, inside);
}
/** The rows of a venue: linked to it by venue id, then the other rows in the building its registry point falls in. */
function venueRows(v) {
  const linked = state.scopeRows.filter(r => r.venue?.id === v.id);
  const key = state.join?.byVenue.get(v.id);
  return mergeRows(linked, key ? buildingRows(key) : []);
}

/** The building of a shop that stands alone, and the words that say how it was found (js/lone-building.js). */
const lone = createLoneBuilding({buildings: () => state.massing?.buildings() || [], version: () => state.massing?.version ?? 0, lang: LANG, again: () => { if (state.loaded) applyJoin(); }});
/** How the building of an open branch was found: null for one linked to a venue, on a checked mall site, without a point and without a map; undefined while the buildings there are read. */
function loneState(r = state.panel.mode === 'store' ? rowById(state.panel.id) : null) {
  if (!r || r.venue || !hasPoint(r) || !state.massing || state.campus?.stateOf(r.id)?.fromSite) return null;
  return lone.stateOf(r.id, [r.longitude, r.latitude], {inside: Boolean(state.join?.byRow.get(r.id)), sited: !siteAwaited()});
}
/** The line of the panel about it; '' without one. */
const loneLine = () => { const s = loneState(); return s === null ? '' : lone.words(s); };

/** Branch panel: the drawn building its point falls in, how many other rows that building lists, and its venue. */
function storeBuilding(id) {
  const key = state.join?.byRow.get(id);
  if (!key) return null;
  const venue = (state.join.venuesByBuilding.get(key) || [])[0] || null;
  return {key, others: Math.max(0, buildingRows(key).filter(r => r.id !== id).length), venue: venue ? {id: venue.id, name: venue.name} : null};
}

/** What the open panel shows from the join — re-render only when this changes. */
function panelSpatialSig() {
  const {mode, id} = state.panel;
  if (mode === 'store') { const b = storeBuilding(id), l = loneState(); return `${b ? `${b.key}|${b.others}|${b.venue?.id || ''}` : ''}|${l === null ? '' : l ? `${l.how}${l.distanceM || ''}` : 'reading'}`; }
  if (mode === 'venue') { const v = venueById(id); return v ? `${state.join?.byVenue.get(v.id) || ''}|${venueRows(v).map(r => r.id).join(',')}` : ''; }
  return '';
}

/**
 * The building being looked at: the open building; the building the open venue's registry point falls in; the
 * building the open branch's point falls in, else the nearest one to it (js/lone-building.js). {id, key, refs, anchor: [lon, lat]} — key/refs are null/[] while
 * the building is not known (tiles still loading, or the point falls in no drawn building); null without a point.
 */
function focusTarget() {
  const {mode, id} = state.panel, j = state.join;
  const of = key => ({key: key || null, refs: key ? j?.buildings.get(key)?.refs || [] : []});
  if (mode === 'building') {
    const b = state.buildingSel;
    if (!b) return null;
    const [w, s, e, n] = b.footprint.bbox;
    return {id: `building:${b.key}`, ...of(b.key), anchor: [(w + e) / 2, (s + n) / 2]};
  }
  if (mode === 'venue') {
    const v = venueById(id);
    // A registry venue without a reference point has no building to look at (its district frames instead).
    return v && hasVenuePoint(v) ? {id: `venue:${v.id}`, ...of(j?.byVenue.get(v.id)), anchor: [v.longitude, v.latitude]} : null;
  }
  if (mode === 'store') {
    const r = rowById(id);
    const near = j?.byRow.get(r?.id) ? null : loneState(r), key = near?.how === 'nearest' ? j?.keyOfPiece.get(near.pieceId) : j?.byRow.get(r?.id);
    return hasPoint(r) ? {id: `store:${r.id}`, ...of(key), anchor: [r.longitude, r.latitude]} : null;
  }
  return null;
}

/** OSM buildings drawn in the data colour: the building being looked at (every piece of it). */
function highlightIds() {
  return focusTarget()?.refs || [];
}

/**
 * The open mall, the open branch, or the branches of the open building: what js/shell/venue-campus.js looks for a mall
 * site at. A branch linked to a mall of the registry is looked for at that mall; any other at its own point.
 */
function campusPlaces() {
  const {mode, id} = state.panel;
  const at = (key, p, province, rowIds, siteId) => ({id: siteId || key, ...(siteId ? {siteId} : {}), label: '', lon: p.longitude, lat: p.latitude, province: province || '', rowIds});
  if (mode === 'venue') { const v = venueById(id); return v && hasVenuePoint(v) ? [at(v.id, v, homeOf(v).province, [], v.scId)] : []; }
  const rows = mode === 'building' ? buildingRows(state.buildingSel?.key) : mode === 'store' ? [rowById(id)].filter(Boolean) : [], out = new Map();
  for (const r of rows) {
    const p = r.venue?.scId && hasVenuePoint(r.venue) ? at('', r.venue, r.province, [r.id], r.venue.scId) : hasPoint(r) ? at(r.id, r, r.province, [r.id], '') : null;
    if (p && !out.has(p.id)) out.set(p.id, p);
  }
  return [...out.values()].slice(0, 60);
}

/**
 * Drawn shape of the building being looked at: x-ray features, outer rings with heights, and fit points — the
 * pieces as the focus tier draws them at building zoom (≥ 18), not as drawn at the zoom the camera starts from.
 * In a mall with a checked site it is every building of the site, for the open mall and for a branch in it.
 */
function focusShape(target = focusTarget()) {
  const site = target ? state.campus?.features() || [] : [];
  if (site.length) {
    const features = site.map(f => ({type: 'Feature', geometry: (state.shaper?.shaped(f) || f).geometry, properties: {height: f.properties.display_height_m, base: f.properties.display_base_m}}));
    const rings = features.flatMap(f => outerRings(f).map(ring => ({ring, height: Number(f.properties.height) || 3})));
    return {features, rings, points: rings.flatMap(({ring, height}) => ring.flatMap(([lng, lat]) => [[lng, lat, 0], [lng, lat, height]])), key: `site:${site[0].properties.mall_ids[0]}:${site.length}`};
  }
  const features = target?.refs.length ? state.massing?.featuresOf(target.refs) || [] : [];
  const rings = features.flatMap(f => outerRings(f).map(ring => ({ring, height: Number(f.properties.height) || 3})));
  let points = features.length ? state.massing?.fitPointsOf(features.map(f => f.id), 18) || [] : [];
  if (!points.length) points = rings.flatMap(({ring, height}) => ring.flatMap(([lng, lat]) => [[lng, lat, 0], [lng, lat, height]]));
  return {features, rings, points, key: features.length ? features.map(f => f.id).sort((a, b) => a - b).join(',') : 'point'};
}

/** Theme colours of the x-ray: LDS map.activeLayer faces, map.selectedStroke edges (context, not a data scale). */
const xrayColors = () => ({fill: cssVar('--map-active-layer', '#347DA8'), stroke: cssVar('--map-selected-stroke', '#176B82')});

/**
 * Highlight, eye-view scene and x-ray of the building being looked at (after every join or selection change).
 * At the owner's request of 2026-10-29 — the building is drawn over every
 * other building (js/venue-xray.js) and the focus buildings standing in front of it turn see-through
 * (js/massing.js#setScene, SCENE.eye).
 */
function syncFocusBuilding() {
  if (!state.loaded) return;
  const shape = focusShape();
  state.massing?.setScene(cameraPreset() === 'eye' ? 'eye' : 'default', twoPoint() ? shape.rings : []);
  const key = `${state.view3d}|${shape.key}|${state.shaper?.step()}|${state.massing?.version ?? 0}|${theme()}`;
  if (key !== syncFocusBuilding.key) {
    syncFocusBuilding.key = key;
    // The site's buildings get the corner of the buildings round them, on the map as in the x-ray.
    state.map.getSource(CAMPUS_LAYER)?.setData({type: 'FeatureCollection', features: (state.campus?.features() || []).map(({_ring, ...f}) => state.shaper.shaped(f))});
    state.xray?.update(state.view3d ? shape.features.map(f => ({type: 'Feature', geometry: f.geometry,
      properties: {display_height_m: Number(f.properties.height) || 3, display_base_m: Number(f.properties.base) || 0}})) : [], {colors: xrayColors()});
  }
  state.xray?.setEnabled(state.view3d);
}

/**
 * The free part of the map in container pixels: below the toolbar, above whatever covers the bottom (Aha card,
 * legend, chart tray, table, open phone sheet), left of the zoom control.
 */
function visibleBox() {
  const el = $('map'), r = el.getBoundingClientRect();
  const W = el.clientWidth, H = el.clientHeight;
  const shown = x => x && !x.hidden && x.offsetHeight > 0 && getComputedStyle(x).display !== 'none';
  let top = document.querySelector('.map-toolbar').getBoundingClientRect().bottom - r.top + 10;
  let bottom = H - 10;
  for (const x of [$('insights'), $('results'), $('map-legend'), $('map-aha')]) if (shown(x)) bottom = Math.min(bottom, x.getBoundingClientRect().top - r.top - 10);
  if (sheetOpen()) bottom = Math.min(bottom, window.innerHeight - $('panel').offsetHeight - r.top - 10);
  let right = W - 12;
  const nav = el.querySelector('.maplibregl-ctrl-top-right');
  if (nav?.offsetWidth) right = Math.min(right, nav.getBoundingClientRect().left - r.left - 8);
  const left = 12;
  if (bottom - top < 140) top = Math.max(4, bottom - 140); // very short screens borrow the toolbar strip
  return {left, top, right: Math.max(left + 120, right), bottom: Math.max(top + 120, bottom)};
}

/** A phone's open sheet covers the lower part of the map: how far the middle of the free part lies from the middle of the map. */
const sheetOffset = () => {
  if (!sheetOpen()) return [0, 0];
  const {left, right, top, bottom} = visibleBox(), el = $('map');
  return [Math.round((left + right - el.clientWidth) / 2), Math.round((top + bottom - el.clientHeight) / 2)];
};
/** Whether the map is still looking for a checked mall site at what is open. */
const siteAwaited = () => Boolean(state.campus) && campusPlaces().some(p => state.campus.stateOf(p.id) === undefined);
/** The building in view stands alone: no shopping centre is linked to the branch, and the map has looked and found no checked site there. */
const loneIn = shape => cameraPreset() !== 'plan' && shape.rings.length > 0 && state.panel.mode !== 'venue' && !(state.panel.mode === 'store' && rowById(state.panel.id)?.venue)
  && !(state.campus?.features() || []).length && !siteAwaited();
/**
 * The camera of the family (js/look.js), always from the same side. A shopping centre, and a branch in one, are seen at their point with
 * the neighbourhood in view; a building of its own fills the frame: walls, roof and the branch's point, up to the family's closest zoom.
 * What the map knows of the building often arrives after the camera has moved: then it is framed again (at most twice, never after the
 * reader has moved the map). Returns false when the open panel has nothing to frame.
 */
function frameFocus({instant = false} = {}) {
  const map = state.map;
  if (!map || !state.loaded || !twoPoint()) return false;
  const target = focusTarget();
  if (!target) return false;
  const shape = focusShape(target), was = state.framed?.id === target.id ? state.framed : null, exact = !was || was.lone || !state.userCamera;
  const preset = cameraPreset(), lone = loneIn(shape), anim = animate() && !instant;
  state.userCamera = false;
  state.framed = {id: target.id, key: shape.key, lone, refits: was?.refits || 0};
  if (!lone) framePoint(map, target.anchor, {preset, zoom: LOOK.open.zoom, exact, offset: sheetOffset(), animate: anim});
  else if (mobilePortrait()) fitBuilding(map, shape.points, {box: visibleBox(), preset, bearing: CAMERA[preset].bearing, maxZoom: LOOK.frameOnOpen('lone').maxZoom, animate: anim});
  else frameSolid(shape.rings, {preset, ...LOOK.frameOnOpen('lone'), points: [target.anchor], animate: anim});
  return true;
}

/** The walls and the roof of some buildings (`{ring, height}`) and the ground `points` inside the padded view; `side`: the share of the view kept free on each side of a building of its own, which is framed with its roof however tall it is, because its pin stands there. */
function frameSolid(targets, {preset, maxZoom, points = [], side = 0, animate: anim = animate()} = {}) {
  const map = state.map, ground = [...targets.flatMap(t => t.ring), ...points].map(([lng, lat]) => [lng, lat, 0]);
  const roof = targets.flatMap(t => t.ring.map(([lng, lat]) => [lng, lat, t.height]));
  const bounds = ground.reduce((b, p) => b.extend([p[0], p[1]]), new maplibregl.LngLatBounds([ground[0][0], ground[0][1]], [ground[0][0], ground[0][1]]));
  const {clientHeight: h, clientWidth: w} = map.getContainer(), free = Math.max(48, Math.round(w * side));
  const padding = {top: Math.round(h * Math.max(side, preset === 'eye' ? 0.12 : 0.1)), bottom: Math.max(48, Math.round(h * side)), left: free, right: free};
  const foot = fitPitched(map, bounds, {preset, points: ground, padding, maxZoom, minZoom: 14.5, apply: false});
  fitPitched(map, bounds, {preset, points: [...ground, ...roof], padding, maxZoom, minZoom: side ? 14.5 : Math.max(14.5, (foot?.zoom ?? maxZoom) - 1), animate: anim});
}

/** The building, or the answer that no checked site stands there, came after the camera did: frame it again, unless the reader moved the map. */
function refitOnNewBuilding(tries = 20) {
  const target = focusTarget(), was = state.framed;
  clearTimeout(refitOnNewBuilding.timer);
  if (!target || !was || was.id !== target.id || state.userCamera || was.refits >= 2) return;
  const shape = focusShape(target), lone = loneIn(shape);
  if (lone === was.lone && (!lone || shape.key === was.key)) {
    if (!lone && tries > 0 && siteAwaited()) refitOnNewBuilding.timer = setTimeout(refitOnNewBuilding, 500, tries - 1);
    return;
  }
  was.refits++;
  frameFocus();
}

function applyJoin() {
  refreshJoin();
  lone.sign(loneState());
  const n = state.massing?.setHighlight(highlightIds()) || 0, site = (state.campus?.features() || []).length > 0;
  state.blueBuildings = (state.lit?.features() || []).length > 0 || n > 0 || site;
  document.querySelector('.map-panel')?.classList.toggle('has-open-building', state.blueBuildings);
  const label = $('legend-building-label');
  if (label) label.textContent = site ? 'อาคารของศูนย์ทั้งไซต์' : currentBuilding() ? 'อาคารที่เปิดอยู่' : state.panel.mode === 'venue' ? 'อาคารที่จุดของศูนย์การค้าตก' : loneState()?.how === 'nearest' ? (LANG === 'en' ? 'Building nearest to the pin' : 'อาคารที่ใกล้หมุดที่สุด') : 'อาคารที่จุดของสาขาตก';
  if (panelSpatialSig() !== state.renderedSig) {
    renderPanel();
    // A venue's list grows with the rows of its building: the pins, the counter and the table follow it.
    if (state.panel.mode === 'venue') { syncList(); updatePins(); }
  }
  syncFocusBuilding();
  refitOnNewBuilding();
}

/** Focus the top districts of the current scope (auto mode; URL stays clean). */
function exploreTop() { state.autoFocus = true; state.focusAreaIds = []; update({fit: true}); closeMobilePanel(); }
/** Show every district with detail (no quiet context) — ?areas=all. */
function clearFocus() { state.autoFocus = false; state.focusAreaIds = []; update({fit: true}); }

function selectProvince(code) {
  const c = provinceCodeFrom(code);
  if (!c) return;
  $('province').value = c;
  state.selectedArea = ''; state.selectedVenue = '';
  state.focusAreaIds = [];
  state.panel = overviewPanel();
  state.history = [];
  update({fit: true});
  announce(`จังหวัด${provinceByCode(c)?.th || c}`);
}

function resetToOverview({fit = true} = {}) {
  state.focusAreaIds = [];
  state.selectedArea = ''; state.selectedVenue = '';
  state.panel = overviewPanel();
  state.history = [];
  update({fit});
}

function clearFilter(key) {
  if (key === 'all') { $('filters').reset(); refreshOptionCounts(); resetToOverview(); return; }
  if (FIELDS.includes(key)) $(key).value = '';
  if (key === 'status') refreshOptionCounts();
  update({fit: key !== 'search'});
}

function filterBrand(id) {
  if (![...$('brand').options].some(o => o.value === id)) return;
  $('brand').value = id;
  state.selectedArea = ''; state.selectedVenue = '';
  state.focusAreaIds = [];
  state.panel = overviewPanel();
  state.history = [];
  update({fit: true});
  openMobilePanel();
  $('panel').scrollTop = 0;
}

function setStatus(value) {
  $('status').value = ['announced', 'closed', 'review', 'all'].includes(value) ? value : '';
  refreshOptionCounts();
  state.focusAreaIds = [];
  state.history = [];
  state.panel = state.selectedArea ? {mode: 'area', id: state.selectedArea} : state.selectedVenue ? {mode: 'venue', id: state.selectedVenue} : overviewPanel();
  update({fit: true});
  announce(unit().subject);
}

function onPanelAction(event) {
  const contextControl = event.target.closest('#ctx-trend [data-context-view], #ctx-trend [data-trend-chip]');
  if (contextControl) {
    const {contextView, trendChip} = contextControl.dataset;
    if (contextView) {
      state.context.view = contextView;
      state.context.chip = '';
    } else {
      state.context.chip = trendChip;
    }
    contextControl.focus({preventScroll: true});
    renderPanel();
    return;
  }
  const chip = event.target.closest('[data-trend-chip]');
  if (chip) { setTrendChip(chip.dataset.trendChip); return; }
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const {action, id, value} = target.dataset;
  switch (action) {
    case 'select-area': selectArea(id); break;
    case 'select-venue': selectVenue(id); break;
    case 'select-store': selectStore(id); break;
    case 'select-building': selectBuilding(id); break;
    case 'select-province': selectProvince(id); break;
    case 'filter-brand': filterBrand(value); break;
    case 'set-status': setStatus(value); break;
    case 'back': goBack(); break;
    case 'explore-top': exploreTop(); break;
    case 'clear-focus': clearFocus(); break;
    // An empty selection under the filters: keep the filters, leave the district, fit to where they match.
    case 'leave-area': resetToOverview(); announce('แสดงทุกพื้นที่ตามตัวกรอง'); break;
    case 'open-charts': if (value) { state.view = value; saveURL(); } openInsights(true); closeMobilePanel(); break;
    case 'open-table': $('results').hidden = false; if (renderTable.stale) renderTable(); closeMobilePanel(); $('toggle-table').focus({preventScroll: true}); break;
    case 'clear-filter': clearFilter(id); break;
    case 'crumb-country': $('province').value = ''; resetToOverview(); break;
    case 'crumb-province': { const c = provinceCodeFrom(id); if (c) $('province').value = c; resetToOverview(); break; }
    case 'crumb-area': selectArea(id); break;
    case 'crumb-site': selectVenue(id); break;
    case 'crumb-expand': { const ol = target.closest('.crumbs'); ol.classList.add('is-expanded'); target.setAttribute('aria-expanded', 'true'); ol.querySelector('.crumb:not(.crumb-more)')?.focus({preventScroll: true}); break; }
    default: break;
  }
}

/* ---------- legend ---------- */
/** Below district zoom (the province frames' window), whether or not a จังหวัด is selected. */
const belowAreaZoom = () => Boolean(state.provinceLayers) && (state.map?.getZoom?.() ?? 12) < PROVINCE_FILL_MAX_ZOOM;
/** The province frames carry the reading: below district zoom with no จังหวัด filter (else: province view). */
const provinceZoom = () => belowAreaZoom() && !$('province').value;
function renderLegend() {
  const u = unit(), atProvince = provinceZoom(), steps = $('legend-steps');
  const m = atProvince ? state.provinceModel : state.areaModel;
  $('legend-title').textContent = atProvince ? `จังหวัด · ${u.one}` : `เขต/อำเภอ · ${u.one}`;
  // All 41 LDS samples with value ticks (owner standing rule), plus the measured-zero swatch when zero occurs.
  steps.innerHTML = m?.ramp?.levels.length
    ? rampLegendHTML(m.ramp, {zero: m.zeroCount > 0, zeroTitle: `ไม่พบ${u.one}ในชุดข้อมูลตามตัวกรองนี้ — 0 ของชุดข้อมูลนี้ ไม่ใช่การสำรวจทุกฟิตเนส`})
    : `<span class="hint">ไม่มี${esc(u.one)}ในตัวกรองนี้</span>`;
  $('legend-areas').title = atProvince
    ? `${u.one}ต่อจังหวัด (ผลรวม) · 41 ระดับสีตามลำดับค่า · สีเดียวกันทั้งสองธีม · ซูมเข้าเพื่อดูรายเขต/อำเภอ`
    : `${u.one}ต่อเขต/อำเภอ (ผลรวม ไม่ใช่ความหนาแน่น) · 41 ระดับสีตามลำดับค่า ค่าสูงสุดอยู่ที่ระดับสุดท้าย · สีเดียวกันทั้งสองธีม`;
  $('legend-pin-label').textContent = `1 สัญลักษณ์ = 1 ${u.one}ที่มีพิกัด`;
  const panel = document.querySelector('.map-panel');
  panel.classList.toggle('is-3d', state.view3d);
  panel.classList.toggle('has-open-building', Boolean(state.blueBuildings));
  panel.classList.toggle('is-province-zoom', atProvince);
}

/* ---------- charts ---------- */
let chartDispose = null;
function drawChart() {
  if (!state.data) return;
  chartDispose?.(); chartDispose = null;
  for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-selected', String(b.dataset.view === state.view));
  $('chart').setAttribute('aria-labelledby', 'tab-' + state.view);
  const u = unit();
  const narrowed = state.selectedArea || state.selectedVenue || state.focusIds.length;
  $('chart-scope').textContent = `${num(state.scopeRows.length)} ${u.one}ในตัวกรอง${narrowed ? ' · ทุกพื้นที่' : ''}`;
  if ($('insight-content').hidden) return;
  chartDispose = renderInsightChart({elementId: 'chart', view: state.view, rows: state.scopeRows, index: state.index, groups: state.data.groups, theme: theme(),
    selectedAreaId: state.selectedArea, selectedBrand: $('brand').value, unit: u, national: !$('province').value},
  selection => { if (selection.type === 'area') selectArea(selection.id, {fromMap: true}); else if (selection.type === 'brand') filterBrand(selection.id); });
}

function openInsights(open) {
  $('insight-content').hidden = !open;
  $('insights').classList.toggle('is-collapsed', !open);
  $('toggle-insights').setAttribute('aria-expanded', String(open));
  $('toggle-insights').textContent = open ? 'ย่อกราฟ' : 'เปิดกราฟ';
  requestAnimationFrame(() => { syncBottomPanel(); drawChart(); });
}

function syncBottomPanel() {
  const tray = $('insights');
  if (!tray) return;
  document.documentElement.style.setProperty('--bottom-panel-height', `${tray.getBoundingClientRect().height}px`);
  state.pins?.layout();
  state.labels?.layout();
}

/* ---------- table ---------- */
function areaCell(r) {
  const a = r.area ? areaById(r.area) : null;
  const province = provinceByCode(r.province)?.th || '';
  if (a) return `${esc(areaWord(a.province))}${esc(a.name)}<small>${esc(province)}</small>`;
  return province ? `<span class="hint">ระบุได้แค่จังหวัด</span><small>${esc(province)}</small>` : '<span class="hint">ไม่ระบุ</span>';
}
const HOW_SHORT = {point: 'จุดจากแหล่ง', host: 'ศูนย์การค้าในทะเบียน', address: 'ที่อยู่จากแหล่ง', province: '—', conflict: 'จังหวัดขัดกัน', none: '—'};

function renderTable() {
  if ($('results').hidden && renderTable.done) { renderTable.stale = true; return; }
  renderTable.done = true; renderTable.stale = false;
  const pageSize = 25, start = state.page * pageSize, u = unit();
  const list = detailRows();
  if (!renderTable.sorted || renderTable.source !== list) { renderTable.sorted = [...list].sort(listOrder); renderTable.source = list; }
  const rs = renderTable.sorted.slice(start, start + pageSize);
  $('result-rows').innerHTML = rs.map(r => `<tr>
      <td><button type="button" class="row-name brand-row" data-id="${esc(r.id)}">${brandLogoMarkup(r.brand, {size: 'sm', className: 'row-logo'}) || cueMarkup(r.series, {className: 'row-cue'})}<span>${esc(r.brand?.name || r.name || 'ไม่มีชื่อในแหล่งข้อมูล')}</span></button><small>${cueMarkup(r.series, {className: 'row-cue-inline'})}${esc(state.data.groups[r.group]?.th || '')}</small></td>
      <td>${branchLabel(r) ? esc(branchLabel(r)) : '<span class="hint">—</span>'}${r.venue ? `<small>${esc(r.venue.name)}</small>` : ''}</td>
      <td><span class="status-pill tone-${esc(r.status)}">${esc(STATUS_TH[r.status] || '')}</span></td>
      <td>${areaCell(r)}</td>
      <td><span title="${esc(ADMIN_TH[r.admin] || '')}">${esc(HOW_SHORT[r.admin] || '—')}</span></td>
      <td>${hasPoint(r) ? `<small class="data-number">${r.latitude.toFixed(5)}, ${r.longitude.toFixed(5)}</small>` : '<span class="hint">ไม่มี</span>'}</td></tr>`).join('') ||
    `<tr><td colspan="6">ไม่พบ${esc(u.one)}ตามตัวกรอง</td></tr>`;
  $('page-label').textContent = list.length ? `${num(start + 1)}–${num(Math.min(start + pageSize, list.length))} / ${num(list.length)}` : `0 ${u.one}`;
  $('prev-page').disabled = state.page === 0;
  $('next-page').disabled = start + pageSize >= list.length;
  for (const b of $('result-rows').querySelectorAll('[data-id]')) b.onclick = () => { selectStore(b.dataset.id); $('panel').scrollTop = 0; };
}

/* ---------- map ---------- */
function cameraPadding() {
  const height = $('map').clientHeight, panel = $('insights').getBoundingClientRect().height;
  const edge = Math.min(48, Math.max(12, (height - panel) / 6));
  const mapTop = $('map').getBoundingClientRect().top, toolbar = document.querySelector('.map-toolbar').getBoundingClientRect();
  const aha = $('map-aha'), legend = $('map-legend');
  const chromeTop = !aha.hidden && aha.offsetHeight ? aha.getBoundingClientRect().top : legend.offsetHeight ? legend.getBoundingClientRect().top : null;
  let bottom = chromeTop != null ? height - (chromeTop - mapTop) + 12 : panel + edge;
  if (mobilePortrait() && $('panel').classList.contains('is-open')) bottom = Math.max(bottom, Math.round(window.innerHeight * 0.64) - (window.innerHeight - height - mapTop) + 8);
  return {top: Math.max(edge, toolbar.bottom - mapTop + 12), left: edge, right: edge, bottom: Math.min(height * 0.7, bottom)};
}

/** Padding for pitched fits: the legend is ignored (foreshortening already lifts the content). */
function pitchedPadding() {
  const mapTop = $('map').getBoundingClientRect().top, toolbar = document.querySelector('.map-toolbar').getBoundingClientRect();
  return {top: Math.round(toolbar.bottom - mapTop + 12), bottom: Math.round($('insights').getBoundingClientRect().height + 40), left: 24, right: 24};
}

function vertices(features) {
  const out = [];
  const walk = v => { if (typeof v[0] === 'number') out.push(v); else v.forEach(walk); };
  for (const f of features) walk(f.geometry.coordinates);
  return out;
}
/** Containment points of a record: its outline when loaded, else its bbox corners (the index has every bbox). */
function recordPoints(record) {
  if (record?.feature) return vertices([record.feature]);
  const b = recordBounds(record);
  return b ? [[b[0][0], b[0][1]], [b[1][0], b[0][1]], [b[1][0], b[1][1]], [b[0][0], b[1][1]]] : [];
}
/** LngLatBounds around [[w, s], [e, n]] boxes, or null. */
function boundsOf(boxes) {
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const b of boxes) if (b) { w = Math.min(w, b[0][0]); s = Math.min(s, b[0][1]); e = Math.max(e, b[1][0]); n = Math.max(n, b[1][1]); }
  return Number.isFinite(w) ? new maplibregl.LngLatBounds([w, s], [e, n]) : null;
}
const countryBox = () => {
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const p of state.index.provinces) if (p.bbox) { w = Math.min(w, p.bbox[0]); s = Math.min(s, p.bbox[1]); e = Math.max(e, p.bbox[2]); n = Math.max(n, p.bbox[3]); }
  return Number.isFinite(w) ? [[w, s], [e, n]] : [[97.34, 5.61], [105.64, 20.47]];
};

/** Frame one district or province (plan while the mobile sheet covers the map; 3D preset when it closes). */
function fitRecord(record, {maxZoom = 16, instant = false} = {}) {
  const bounds = boundsOf([recordBounds(record)]);
  if (!bounds) return;
  const wide = bounds.getNorth() - bounds.getSouth() > 0.3 || bounds.getEast() - bounds.getWest() > 0.3;
  const preset = sheetOpen() || wide ? 'plan' : cameraPreset();
  const pitched = preset !== 'plan' && !mobilePortrait();
  fitPitched(state.map, bounds, {preset, padding: pitched ? pitchedPadding() : cameraPadding(), maxZoom, minZoom: 5, animate: animate() && !instant, points: recordPoints(record), shift: mobilePortrait() ? -0.08 : null});
}

function fitCountry({instant = false} = {}) {
  fitPitched(state.map, boundsOf([countryBox()]), {preset: 'plan', padding: cameraPadding(), maxZoom: 7, minZoom: 4, animate: animate() && !instant});
}

function fitMap({instant = false} = {}) {
  if (!state.loaded) return;
  // A venue, a building or a branch with a point: the building camera (two-point, zoomed to fit) — before the
  // district it was opened from.
  if (frameFocus({instant})) return;
  const home = state.panel.mode === 'venue' ? homeOf(venueById(state.panel.id)) : null;
  const area = state.selectedArea ? areaById(state.selectedArea) : home?.area;
  if (area) { fitRecord(area, {instant}); return; }
  if (home?.province) { fitRecord(provinceRecord(home.province), {instant}); return; }
  // A spread Aha (no district stands out) frames the leading province's districts that hold rows.
  const spread = !state.focusIds.length && state.autoFocus && !subjectOn() && state.insight?.spread ? state.insight.homeAreaIds : [];
  const focus = (state.focusIds.length ? state.focusIds : spread).map(areaById).filter(Boolean);
  const province = $('province').value ? provinceRecord($('province').value) : null;
  if (!focus.length && !province) { fitCountry({instant}); return; }
  const b = boundsOf((focus.length ? focus : [province]).map(recordBounds));
  if (!b) return;
  const wide = b.getNorth() - b.getSouth() > 0.3 || b.getEast() - b.getWest() > 0.3;
  const preset = wide ? 'plan' : cameraPreset();
  const pitched = preset !== 'plan' && !mobilePortrait();
  const target = fitPitched(state.map, b, {preset, padding: pitched ? pitchedPadding() : cameraPadding(), maxZoom: 15, minZoom: 4.5, apply: false,
    points: focus.length ? focus.flatMap(recordPoints) : null, shift: mobilePortrait() && !wide ? -0.12 : null});
  if (!target) return;
  // A province is fitted whole: its เขต/อำเภอ are drawn at every zoom (province view), so no zoom floor is needed.
  if (animate() && !instant) state.map.easeTo({...target, duration: 650}); else state.map.jumpTo(target);
}

/**
 * Labels: the selection and the focus first (from AREA_MIN_ZOOM), then — once the map is close enough to read
 * them — the other districts of the scope with the most branches as quiet chips (bounded: fewer on a phone).
 * Each chip carries the count and a swatch of its ramp colour (the legend link).
 */
function areaLabelItems() {
  const m = state.areaModel;
  if (!m) return [];
  const u = unit(), zoom = state.map?.getZoom?.() ?? 12;
  // Below district zoom only the province view labels districts (its focus / selection; quiet chips need zoom ≥ 9).
  if (zoom < AREA_MIN_ZOOM && !$('province').value) return [];
  const focus = new Set(state.selectedArea ? [state.selectedArea] : state.focusIds);
  const quietOK = zoom >= 9;
  const pool = m.areas.filter(a => a.count > 0);
  const byRank = (a, b) => b.count - a.count || (b.brands ?? 0) - (a.brands ?? 0);
  // Navigating (a district, venue, building or branch is open): the frames on screen keep their label first,
  // so the neighbouring เขต/อำเภอ is one click away (refreshed on moveend).
  const navigating = Boolean(state.selectedArea) || ['building', 'store', 'venue'].includes(state.panel.mode);
  const near = navigating && quietOK ? pool.filter(a => !focus.has(a.id) && state.labelView.has(a.id)).sort(byRank).slice(0, mobilePortrait() ? 4 : 16) : [];
  const nearIds = new Set(near.map(a => a.id));
  const quietLimit = !quietOK ? 0 : focus.size ? (mobilePortrait() ? 0 : 12) : (mobilePortrait() ? 10 : 30);
  const others = quietLimit ? pool.filter(a => !focus.has(a.id) && !nearIds.has(a.id)).sort(byRank).slice(0, quietLimit) : [];
  const ordered = [...pool.filter(a => focus.has(a.id)), ...near, ...others];
  return ordered.map(a => ({id: a.id, name: a.name, value: num(a.count), state: a.state, quiet: focus.size > 0 && !focus.has(a.id),
    selected: a.id === state.selectedArea, center: navigating && state.labelView.has(a.id) ? state.labelView.get(a.id) : a.label, swatch: a.fill || '',
    title: `${areaWord(a.province)}${a.name} · ${num(a.count)} ${u.one} · ${namesOf(a, num)}`}));
}

/**
 * Frames on screen and a visible anchor for each (after every camera move): its own label point when that is
 * on screen, else the grid point over the free part of the map that lies in the frame and is nearest its label
 * point. A neighbour whose centre is off screen still gets a label where it is visible.
 */
function refreshLabelView() {
  const map = state.map, m = state.areaModel;
  if (!map || !m || !state.index) return;
  state.locateArea ||= areaLocator(state.index);
  const el = map.getContainer(), w = el.clientWidth, h = el.clientHeight, zoom = map.getZoom();
  const top = 56, bottom = Math.min(h * 0.45, labelBottomSpace() + 8), left = 16, right = w - 16;
  // A label never sits on the building being looked at (its chip is ~140 × 30 px round its anchor).
  const avoid = buildingScreenBox();
  const onBuilding = q => avoid && q.x > avoid.minX - 70 && q.x < avoid.maxX + 70 && q.y > avoid.minY - 18 && q.y < avoid.maxY + 18;
  const free = q => q.x >= left && q.x <= right && q.y >= top && q.y <= h - bottom && !onBuilding(q);
  const best = new Map();
  if (zoom >= AREA_MIN_ZOOM) {
    const vb = map.getBounds(), W = vb.getWest(), E = vb.getEast(), S = vb.getSouth(), N = vb.getNorth();
    for (const a of m.areas) {
      if (!a.count || !Array.isArray(a.label)) continue;
      const [x, y] = a.label;
      if (x < W || x > E || y < S || y > N) continue;
      if (free(map.project(a.label))) best.set(a.id, {center: a.label, d: 0});
    }
    const cols = 9, rows = 6;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const sx = left + ((i + 0.5) / cols) * (right - left), sy = top + ((j + 0.5) / rows) * (h - bottom - top);
      if (onBuilding({x: sx, y: sy})) continue;
      const ll = map.unproject([sx, sy]).toArray();
      const id = state.locateArea(ll);
      const a = id && best.get(id)?.d !== 0 ? areaById(id) : null;
      if (!a) continue;
      const lp = Array.isArray(a.label) ? map.project(a.label) : {x: sx, y: sy};
      const d = Math.hypot(lp.x - sx, lp.y - sy);
      if (!best.has(id) || d < best.get(id).d) best.set(id, {center: ll, d});
    }
  }
  const bucket = `${zoom >= AREA_MIN_ZOOM ? 1 : 0}${zoom >= 9 ? 1 : 0}`;
  const key = `${bucket}|${[...best].map(([id, b]) => `${id}:${b.center.map(v => v.toFixed(5)).join(',')}`).sort().join('|')}`;
  if (key === refreshLabelView.key) return;
  refreshLabelView.key = key;
  state.labelView = new Map([...best].map(([id, b]) => [id, b.center]));
  state.labels?.update(state.showAreas ? areaLabelItems() : [], {visible: state.showAreas});
}
/** Screen box of the building being looked at (null when none is known or no building view is open). */
function buildingScreenBox() {
  if (!state.map || !twoPoint()) return null;
  const shape = focusShape();
  return shape.features.length ? screenBounds(state.map, shape.points) : null;
}
function scheduleLabelView() {
  clearTimeout(scheduleLabelView.timer);
  scheduleLabelView.timer = setTimeout(() => { if (state.loaded) { syncMapFocus(); refreshLabelView(); ensureFramesInView(); renderLegend(); } }, 60);
}

/**
 * National scale: the AUTOMATIC focus quiets the map only while one of its districts is on screen. Panned or
 * zoomed to another part of the country, the map fills every loaded frame (the panel keeps the Aha); a
 * user-chosen focus, a selected district or a venue never releases.
 */
function mapFocusIds() {
  if (focusMode() !== 'auto' || !state.map || !state.loaded) return state.focusIds;
  const b = state.map.getBounds(), w = b.getWest(), e = b.getEast(), s = b.getSouth(), n = b.getNorth();
  const onScreen = state.focusIds.some(id => { const box = areaById(id)?.bbox; return Array.isArray(box) && !(box[2] < w || box[0] > e || box[3] < s || box[1] > n); });
  return onScreen ? state.focusIds : [];
}
/** After a camera move: re-apply the area layers only when the released/kept focus flips. */
function syncMapFocus() {
  const key = mapFocusIds().join(',');
  if (key !== syncMapFocus.key) updateSpatialLayers();
}

/**
 * Massing focus regions: around the open building, the open venue, the open branch's point, else the selected
 * district, else the focus. A building view keeps its building (and a ring of neighbours) in the focus tier.
 */
function massingRegions() {
  if (state.panel.mode === 'building' && state.buildingSel?.footprint?.bbox) {
    const [w, s, e, n] = state.buildingSel.footprint.bbox;
    return [LOOK.around([[w, s], [e, n]])];
  }
  if (state.panel.mode === 'venue') {
    const v = venueById(state.panel.id);
    if (v && hasVenuePoint(v)) return [LOOK.around([[v.longitude, v.latitude]])];
    const a = v ? homeOf(v).area : null;
    if (a?.feature) return outerRings(a.feature);
  }
  if (state.panel.mode === 'store') {
    const r = rowById(state.panel.id);
    if (hasPoint(r)) return [LOOK.around([[r.longitude, r.latitude]])];
    const a = r?.area ? areaById(r.area) : null;
    if (a?.feature) return outerRings(a.feature);
  }
  const records = state.selectedArea ? [areaById(state.selectedArea)] : state.focusIds.map(areaById);
  return records.map(a => a?.feature).filter(Boolean).flatMap(outerRings);
}

function updateSpatialLayers() {
  if (!state.loaded) return;
  state.lit?.update();
  const code = $('province').value, u = unit();
  const pm = state.provinceLayers?.update({rows: provinceScopeRows(), selectedCode: code, visible: true, unit: u.one}) || null;
  state.provinceModel = pm;
  state.provinceLabels?.update(pm ? pm.provinces.filter(p => p.count > 0 || p.code === code).sort((a, b) => (b.code === code) - (a.code === code) || b.count - a.count)
    .map(p => ({id: p.code, name: p.name, value: num(p.count), state: p.state, quiet: Boolean(code) && p.code !== code, selected: p.code === code, center: p.label, swatch: p.fill || '', title: `${p.name} · ${num(p.count)} ${u.one}`})) : [], {visible: true});
  const venue = state.selectedVenue ? venueById(state.selectedVenue) : null;
  const venueArea = venue ? homeOf(venue).area : null;
  const focusIds = venueArea ? [venueArea.id] : mapFocusIds();
  syncMapFocus.key = mapFocusIds().join(',');
  state.areaLayers?.update({model: state.areaModel, selectedId: state.selectedArea, focusIds, outlineFocus: !venue, visible: state.showAreas, provinceCode: code});
  state.labels?.update(state.showAreas ? areaLabelItems() : [], {visible: state.showAreas});
  renderLegend();
  const target = twoPoint() ? focusTarget() : null;
  const anchorPoints = target ? [target.anchor] : venue && hasVenuePoint(venue) ? [[venue.longitude, venue.latitude]]
    : (state.selectedArea ? [areaById(state.selectedArea)] : state.focusIds.map(areaById)).filter(Boolean).map(r => r.label).filter(Array.isArray);
  const anchors = anchorPoints.length ? anchorPoints : [state.map.getCenter().toArray()];
  state.campus?.update({places: campusPlaces()});
  state.massing?.update({regions: massingRegions(), hosts: [...(state.campus?.rings() || []), ...litRings()].map(ring => ({ring, joined: true})), anchors, enabled: true, city: state.view3d, zoom: state.map.getZoom(), latitude: state.map.getCenter().lat})?.catch(e => console.warn('Massing', e));
  applyJoin();
  state.pins?.layout();
}

/** Below district zoom: the เขต/อำเภอ of the selected จังหวัด under a point ('' outside it or without a filter). */
function provinceViewArea(point) {
  const code = $('province').value;
  if (!code || !state.showAreas) return '';
  const id = state.areaLayers?.hitTest(point) || '';
  return id && areaById(id)?.province === code ? id : '';
}
/** The province frame under a point (its code, or ''). Quiet frames (opacity 0) still answer the query. */
function provinceAt(point) {
  const layers = ['province-fill'].filter(id => state.map.getLayer(id));
  const f = layers.length ? state.map.queryRenderedFeatures(point, {layers})[0] : null;
  return f ? String(f.id ?? f.properties?.id) : '';
}

/**
 * What a building under the pointer would open (null: nothing → the click falls through): the CityMETER venue
 * whose registry point falls in it, else its one branch, else the building with its list.
 */
function buildingTarget(point) {
  const b = state.massing?.hitTest(point);
  if (!b || !state.join) return null;
  const key = state.join.keyOfPiece.get(b.id);
  if (!key) return null;
  const rows = buildingRows(key);
  if (!rows.length) return null;
  const venue = (state.join.venuesByBuilding.get(key) || [])[0];
  if (venue) return {kind: 'venue', id: venue.id};
  return rows.length === 1 ? {kind: 'store', id: rows[0].id} : {kind: 'building', key};
}

/**
 * One click handler, in priority order: focus pin → the building being looked at (x-ray: frame it again) → a
 * focus building (its venue, its one branch or its list; every way in frames the building) → province (country
 * zoom) → district. A click on another เขต/อำเภอ moves there at any zoom from AREA_MIN_ZOOM; a click inside the
 * selected one changes nothing (pan and tilt freely).
 */
/** The places whose buildings are coloured: those that pass the filters, while none is open. The grey buildings leave them out. */
const litPlaces = v => (focusTarget() ? [] : (state.selectedArea ? state.rows : state.scopeRows).filter(r => r.longitude >= v.west && r.longitude <= v.east && r.latitude >= v.south && r.latitude <= v.north && hasPoint(r)).map(r => ({id: r.id, lon: r.longitude, lat: r.latitude, province: r.province, points: r.site?.points})));
const litRings = () => state.lit?.rings() || [];
function onMapClick(e) {
  const point = e.point;
  const r = state.pins?.hitTest(point);
  if (r) { selectStore(r.id, {fly: false, showPopup: true, fromPin: true}); return; }
  // The building being looked at is drawn over every other building (x-ray): a tap on it frames it again.
  if (state.xray?.hitTest([point.x, point.y]) && frameFocus()) return;
  if (state.lit?.at(point)) return;                       // a coloured building opens its own place
  const hit = buildingTarget(point);
  if (hit?.kind === 'venue') { selectVenue(hit.id); return; }
  if (hit?.kind === 'store') { selectStore(hit.id, {fly: false, showPopup: true, fromPin: true}); return; }
  if (hit?.kind === 'building') { selectBuilding(hit.key); return; }
  if (belowAreaZoom()) {
    // Province view: a เขต/อำเภอ of the selected จังหวัด; anywhere else a province frame (another จังหวัด).
    const area = provinceViewArea(point);
    if (area) { if (area !== state.selectedArea) selectArea(area, {fromMap: true}); return; }
    const code = provinceAt(point);
    if (code && code !== $('province').value) selectProvince(code);
    return;
  }
  if (!state.showAreas) return;
  const id = state.areaLayers?.hitTest(point) || '';
  if (id && id !== state.selectedArea) selectArea(id, {fromMap: true});
}

/** Pointer feedback (one query per frame): pointer over anything clickable, outline on another district. */
function onMapMove(e) {
  onMapMove.point = e.point;
  if (onMapMove.frame) return;
  onMapMove.frame = requestAnimationFrame(() => {
    onMapMove.frame = 0;
    const map = state.map, p = onMapMove.point;
    if (!map || !state.loaded || !p) return;
    let over = Boolean(state.pins?.hitTest(p)) || Boolean(state.xray?.hitTest([p.x, p.y])) || Boolean(buildingTarget(p));
    let area = '';
    if (!over && belowAreaZoom()) {
      const inProvince = provinceViewArea(p);
      if (inProvince) area = inProvince === state.selectedArea ? '' : inProvince;
      else { const code = provinceAt(p); over = Boolean(code) && code !== $('province').value; }
    } else if (!over && state.showAreas && map.getZoom() >= AREA_MIN_ZOOM) {
      area = state.areaLayers?.hitTest(p) || '';
      if (area === state.selectedArea) area = '';
    }
    state.areaLayers?.hover(area);
    over = over || Boolean(area);
    map.getCanvas().style.cursor = over ? 'pointer' : '';
  });
}

function installSpatialLayers() {
  const map = state.map;
  state.shaper = LOOK.shaper(map); syncFocusBuilding.key = '';
  state.loaded = true;
  state.parts.follow(state.map);
  // MapLibre 5.6.2 throws in its tile cover when the pitched building camera zooms out through 13–14 (js/maplibre-guard.js).
  guardRetainedTiles(map, maplibregl.getVersion?.());
  const palette = basemapPalette(theme());
  state.provinceLayers = state.provincesGeo?.features?.length ? installProvinceLayers(map, state.provincesGeo) : null;
  state.areaLayers = installAreaLayers(map, {areas: state.frames.areas()});
  // The dashes on the ground round a building that is only the nearest one, under every building (js/lone-building.js).
  // While nothing is open, the places of a close view stand in their buildings (js/shell/lit-places.js); the grey ones leave them out.
  try { state.lit = installLitPlaces(map, {places: litPlaces, fetchJSON, scene: LOOK, beforeId: MASSING_BEFORE, onChange: () => updateSpatialLayers(), onSelect: ({id}) => selectStore(id, {fly: false, showPopup: true, fromPin: true})}); }
  catch (e) { state.lit = null; console.warn('Place buildings unavailable', e); }
  lone.install(map, {beforeId: MASSING_BEFORE});
  state.massing = installMassing(map, {
    beforeId: MASSING_BEFORE,
    // The open building is drawn in the data colour (LDS map.activeLayer), read from the theme.
    colors: {quiet: palette.massingQuiet, focus: palette.massingFocus, ground: palette.ground, venue: cssVar('--map-active-layer') || undefined},
    tileUrl: t => (state.tileTemplate ? state.tileTemplate.replace('{z}', t.z).replace('{x}', t.x).replace('{y}', t.y) : ''),
    onResult: result => { $('map-status').dataset.massing = `${result.features || 0}`; lone.read(result, state.map?.getCenter().toArray()); applyJoin(); },
  });
  // The whole campus of the open mall, or of the mall the open branch stands in: every building of its checked site (js/shell/venue-campus.js).
  state.campus = installSiteCampus(map, {fetchJSON, beforeId: MASSING_BEFORE, colors: xrayColors,
    onChange: () => updateSpatialLayers(), onError: e => console.warn('Venue sites unavailable', e?.message || e)});
  // The building being looked at, drawn over every other building and over road names (below place labels and pins).
  try { state.xray = installVenueXray(map, {beforeId: VENUE_XRAY_BEFORE, colors: xrayColors()}); }
  catch (e) { state.xray = null; console.warn('Building x-ray unavailable', e); }
  state.pins = installBranchPins(map, $('map'), {
    reservedBottom: bottomSpace,
    onSelect: r => selectStore(r.id, {fly: false, showPopup: true, fromPin: true}),
    // The context figure is every grey point of the selection outside the focus, not only those on screen.
    onLayout: stats => { $('map-status').textContent = `${num(stats.focusInView)} ${unit().one}ที่มีพิกัดในจอ${stats.contextRows ? ` · จุดนอกโฟกัสทั้งหมด ${num(stats.contextRows)}` : ''}`; },
  });
  updatePins();
  updateSpatialLayers();
  if (!state.initialCameraDone) {
    state.initialCameraDone = true;
    const r = state.panel.mode === 'store' ? rowById(state.panel.id) : null;
    // A deep link to a venue or a branch with a point opens on its building (at its point until the tiles arrive).
    if (twoPoint()) frameFocus({instant: true});
    else if (r && (r.area || r.province)) fitRecord(r.area ? areaById(r.area) : provinceRecord(r.province), {maxZoom: 15, instant: true});
    else fitMap({instant: true});
    state.lastPreset = cameraPreset();
  }
  scheduleLabelView();
}

/**
 * The attribution (OpenStreetMap / OpenMapTiles / CityMETER) must stay readable: its live height — expanded on
 * load, compact after the first drag — becomes --attrib-height, which keeps the phone legend and Aha card above it.
 */
function trackAttribution(map) {
  const panel = map.getContainer().closest('.map-panel');
  const el = map.getContainer().querySelector('.maplibregl-ctrl-attrib');
  if (!panel || !el) return null;
  const set = () => panel.style.setProperty('--attrib-height', `${Math.ceil(el.getBoundingClientRect().height) + 10}px`);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(set) : null;
  observer?.observe(el);
  set();
  return observer;
}

/** Thai labels for the map's own controls. */
const MAP_LOCALE = {
  'Map.Title': 'แผนที่ฟิตเนสและสตูดิโอ', 'NavigationControl.ZoomIn': 'ซูมเข้า', 'NavigationControl.ZoomOut': 'ซูมออก',
  'NavigationControl.ResetBearing': 'หมุนกลับทิศเหนือ (ลากเพื่อหมุนหรือเอียง)', 'Popup.Close': 'ปิด', 'AttributionControl.ToggleAttribution': 'แสดงหรือซ่อนที่มาของแผนที่',
};

function initMap() {
  if (!window.maplibregl) throw new Error('Map library is unavailable');
  try {
    state.mapTheme = theme();
    state.map = new maplibregl.Map({container: 'map', pixelRatio: budgetPixelRatio(mapBudget()), maxTileCacheZoomLevels: mapBudget().cacheZoomLevels, center: BANGKOK.center, zoom: BANGKOK.zoom, pitch: 0, maxPitch: 85, attributionControl: {compact: true}, locale: MAP_LOCALE, style: buildMapStyle(state.mapTheme)});
    state.map.addControl(new maplibregl.NavigationControl({showCompass: true, visualizePitch: true}), 'top-right');
    state.attribObserver = trackAttribution(state.map);
    state.labels = installAreaLabels(state.map, $('map'), {className: 'neighborhood-label', hostId: 'area-labels', hostLabel: 'เขต/อำเภอบนแผนที่', minZoom: PROVINCE_VIEW_MIN_ZOOM, verb: 'กดเพื่อสำรวจพื้นที่', onSelect: id => selectArea(id, {fromMap: true}), reservedBottom: labelBottomSpace, maxLabels: 40});
    state.provinceLabels = installAreaLabels(state.map, $('map'), {className: 'province-label', hostId: 'province-labels', hostLabel: 'จังหวัดบนแผนที่', minZoom: 0, maxZoom: PROVINCE_LABEL_MAX_ZOOM, verb: 'กดเพื่อดูจังหวัด', detailZoomClass: false, onSelect: code => selectProvince(code), reservedBottom: labelBottomSpace, maxLabels: 77});
    state.map.on('zoomend', () => { if (state.loaded) renderLegend(); });
    // Coalesced: a camera fit jumps the map many times in one task; labels and frame loading follow the last position.
    state.map.on('moveend', scheduleLabelView);
    state.map.on('mouseout', () => { state.areaLayers?.hover(''); });
    state.map.on('style.load', installSpatialLayers);
    state.map.on('click', onMapClick);
    state.map.on('mousemove', onMapMove);
    // A camera move started by the user (drag, pinch, wheel, keys): a building found later never moves the camera again.
    state.map.on('movestart', e => { if (e.originalEvent) state.userCamera = true; });
    state.map.on('error', e => console.warn('Map resource', e.error?.message || e));
    // A lost WebGL context (a phone under memory pressure): say so and reload once, lean (js/shell/maplibre-guard.js).
    reloadOnContextLoss(state.map);
    fetch(TILEJSON_URL).then(r => r.json()).then(j => { state.tileTemplate = j.tiles?.[0] || ''; if (state.loaded) updateSpatialLayers(); }).catch(e => { partial('basemap'); console.warn('TileJSON', e); });
  } catch (e) {
    state.loaded = false; state.initialCameraDone = false;
    for (const cleanup of [() => state.attribObserver?.disconnect(), () => state.labels?.dispose(), () => state.provinceLabels?.dispose(), disposeSpatial, () => state.map?.remove()]) { try { cleanup(); } catch (err) { console.warn('Map cleanup', err); } }
    state.map = null; state.labels = null; state.provinceLabels = null; state.provinceModel = null;
    throw e;
  }
}

async function startMap() {
  const el = $('map-failure');
  // The places in view are framed on their exact points: they come while the map's own code does.
  const near = lookInto();
  try { await loadMapLibrary(); await forParts(near); el.hidden = true; initMap(); }
  catch (e) {
    el.hidden = false;
    el.innerHTML = `<p>โหลดแผนที่ไม่สำเร็จ ข้อมูล ตาราง และกราฟยังใช้งานได้</p><p class="hint">${esc(mapTrouble(e))}</p><button type="button" class="btn">ลองโหลดแผนที่ใหม่</button>`;
    el.querySelector('button').onclick = event => { event.target.disabled = true; startMap(); };
    console.warn(e);
  }
}

/** มุมสถาปนิก: the family's camera of an open shop, on by default (?cam=model turns it off). */
function toggleTwoPoint() {
  state.twoPoint = !state.twoPoint;
  syncEyeToggle();
  updateSpatialLayers();
  if (state.map) frameFocus();
  state.lastPreset = cameraPreset();
  saveURL();
}
/** The control works while a shop is open in 3D. */
function syncEyeToggle() {
  const b = $('toggle-eye');
  if (!b) return;
  b.setAttribute('aria-pressed', String(state.twoPoint));
  b.disabled = !state.view3d || !twoPoint();
}

function toggle3d() {
  state.view3d = !state.view3d;
  $('toggle-3d').setAttribute('aria-pressed', String(state.view3d));
  syncEyeToggle();
  renderLegend();
  updateSpatialLayers();
  if (state.map) {
    // A building being looked at is framed again (two-point in 3D, the same box flat in 2D).
    if (!frameFocus()) applyPreset(state.map, cameraPreset(), {animate: animate()});
    state.lastPreset = cameraPreset();
  }
  saveURL();
}

/* ---------- mobile sheet ---------- */
/**
 * Open the phone sheet. A building being looked at is framed again in the strip above it (`frame: false` when the
 * caller frames right after, so the camera moves once).
 */
function openMobilePanel({frame = true} = {}) {
  if (!mobilePortrait()) return;
  const wasOpen = $('panel').classList.contains('is-open');
  $('panel').classList.add('is-open');
  $('mobile-panel').setAttribute('aria-expanded', 'true');
  $('map-aha').hidden = true;
  if (frame && !wasOpen && state.loaded && twoPoint()) frameFocus();
}
function closeMobilePanel() {
  const wasOpen = $('panel').classList.contains('is-open');
  $('panel').classList.remove('is-open');
  $('mobile-panel').setAttribute('aria-expanded', 'false');
  if (mobilePortrait()) {
    $('mobile-panel').focus({preventScroll: true});
    if (state.panel.mode === 'overview') renderPanel();
    else if (wasOpen && state.loaded && state.panel.mode === 'area') { const a = areaById(state.panel.id); if (a) fitRecord(a); }
    // The building fills the larger map again.
    else if (wasOpen && state.loaded && twoPoint()) frameFocus();
    updateSpatialLayers();
  }
}

/* ---------- data loading ---------- */
function validFeatureCollection(value) {
  if (value?.type !== 'FeatureCollection' || !Array.isArray(value.features)) return false;
  const position = p => Array.isArray(p) && p.length >= 2 && p.every(Number.isFinite) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90;
  const ring = r => Array.isArray(r) && r.length >= 4 && r.every(position);
  const polygon = p => Array.isArray(p) && p.length > 0 && p.every(ring);
  return value.features.every(f => {
    const g = f?.geometry, id = f?.id ?? f?.properties?.id;
    return f?.type === 'Feature' && (typeof id === 'string' || typeof id === 'number') && (g?.type === 'Polygon' ? polygon(g.coordinates) : g?.type === 'MultiPolygon' && g.coordinates.every(polygon));
  });
}

async function fetchJSON(resource, {timeout = 20000} = {}) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), timeout);
  try {
    const r = await fetch(resource, {signal: controller.signal, cache: 'no-cache'});
    if (!r.ok) { const e = new Error('โหลดข้อมูลไม่สำเร็จ'); e.status = r.status; throw e; }
    return await r.json();
  } catch (e) { e.resource = resource; e.phase = 'data'; throw e; }
  finally { clearTimeout(timer); }
}

/** Replace a select's options after its first (empty) one. */
function setOptions(id, items) {
  const s = $(id), keep = s.value;
  while (s.options.length > 1) s.remove(1);
  for (const [value, label] of items) { const o = document.createElement('option'); o.value = value; o.textContent = label; s.append(o); }
  s.value = [...s.options].some(o => o.value === keep) ? keep : '';
}

/** Option labels carry their counts in the current status (refreshed when the status changes). */
function refreshOptionCounts() {
  const status = $('status').value || 'listed';
  const rows = status === 'all' ? state.data.rows : state.data.rows.filter(r => r.status === status);
  const u = unit();
  const groups = new Map(), provinces = new Map(), brands = new Map(), statuses = new Map();
  for (const r of state.data.rows) statuses.set(r.status, (statuses.get(r.status) || 0) + 1);
  for (const r of rows) {
    groups.set(r.groupId, (groups.get(r.groupId) || 0) + 1);
    if (r.province) provinces.set(r.province, (provinces.get(r.province) || 0) + 1);
    if (r.brand) brands.set(r.brand.id, (brands.get(r.brand.id) || 0) + 1);
  }
  setOptions('group', state.data.groups.map(g => [g.id, `${g.th} (${num(groups.get(g.id) || 0)})`]));
  setOptions('province', [...provinceList()].sort((a, b) => COLLATOR.compare(a.th, b.th)).map(p => [p.code, `${p.th} (${num(provinces.get(p.code) || 0)})`]));
  // Every brand of the dataset stays listed: a brand with 0 in this status still has rows of another status.
  setOptions('brand', [...state.data.brands].sort((a, b) => (brands.get(b.id) || 0) - (brands.get(a.id) || 0) || COLLATOR.compare(a.name, b.name)).map(b => [b.id, `${b.name} (${num(brands.get(b.id) || 0)})`]));
  setOptions('status', [['announced', `ประกาศเปิด (${num(statuses.get('announced') || 0)})`], ['closed', `ปิดแล้ว (${num(statuses.get('closed') || 0)})`],
    ['review', `ต้องตรวจสถานะ (${num(statuses.get('review') || 0)})`], ['all', `ทุกสถานะ (${num(state.data.rows.length)})`]]);
  if (status !== 'listed') $('status').value = status;
  $('status').options[0].textContent = `เปิดตามแหล่ง (${num(statuses.get('listed') || 0)})`;
  $('category-items').innerHTML = state.data.groups.map(g => `<span>${cueMarkup(g.series)}${esc(g.th)}</span>`).join('');
  $('search').placeholder = `ค้นหา${u.mode === 'listed' ? 'สาขา' : 'รายการ'} แบรนด์ ศูนย์การค้า หรือพื้นที่`;
}

function restoreFromURL() {
  const p = nav.read();
  for (const f of FIELDS) if (p.has(f)) { const v = f === 'province' ? provinceCodeFrom(p.get(f)) : p.get(f); if (f === 'search' || [...($(f).options || [])].some(o => o.value === v)) $(f).value = v; }
  if (['count', 'mix', 'brands'].includes(p.get('view'))) state.view = p.get('view');
  state.t = p.get('t') && parseTime(p.get('t')) ? p.get('t') : '';
  if (p.get('area') && areaById(p.get('area'))) state.selectedArea = p.get('area');
  else if (p.get('venue') && venueById(p.get('venue'))) state.selectedVenue = venueById(p.get('venue')).id;
  const areas = p.get('areas') || '';
  if (areas === 'all') { state.autoFocus = false; state.focusAreaIds = []; }
  else state.focusAreaIds = [...new Set(areas.split(','))].filter(id => areaById(id)).slice(0, 3);
  state.view3d = p.get('view3d') !== '0';
  state.twoPoint = p.get('cam') !== 'model';
  if (state.selectedArea) state.panel = {mode: 'area', id: state.selectedArea};
  else if (state.selectedVenue) state.panel = {mode: 'venue', id: state.selectedVenue};
  const store = p.get('store') && rowById(p.get('store'));
  if (store) {
    if (!p.has('status') && store.status !== 'listed') $('status').value = 'all';
    state.panel = {mode: 'store', id: store.id};
  }
}

/** Browser back / forward (citymeter-shell): show the level the restored address names, framed as on a fresh load. */
function restoreFromHistory() {
  for (const f of FIELDS) $(f).value = '';
  Object.assign(state, {view: 'count', selectedArea: '', selectedVenue: '', focusAreaIds: [], autoFocus: true, panel: overviewPanel(), history: [], buildingSel: null, framed: null, t: ''});
  state.popup?.remove(); state.popup = null;
  refreshOptionCounts();
  restoreFromURL();
  if (waitFor(openOf()[0], restoreFromHistory, openOf()[1])) return;
  refreshOptionCounts();
  $('toggle-3d').setAttribute('aria-pressed', String(state.view3d));
  const r = state.panel.mode === 'store' ? rowById(state.panel.id) : null;
  const own = twoPoint() || Boolean(r && (r.area || r.province));
  update({fit: !own});
  if (own && state.loaded) {
    if (twoPoint()) frameFocus();
    else fitRecord(r.area ? areaById(r.area) : provinceRecord(r.province), {maxZoom: 15});
    state.lastPreset = cameraPreset();
  }
}

function wireEvents() {
  let timer;
  for (const f of FIELDS) $(f).addEventListener(f === 'search' ? 'input' : 'change', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.focusAreaIds = [];
      state.history = [];
      if (f === 'province') { state.selectedArea = ''; state.selectedVenue = ''; }
      if (f === 'status') refreshOptionCounts();
      state.panel = state.selectedArea ? {mode: 'area', id: state.selectedArea} : state.selectedVenue ? {mode: 'venue', id: state.selectedVenue} : overviewPanel();
      update({fit: true});
    }, f === 'search' ? 450 : 0);
  });
  $('filters').addEventListener('reset', () => setTimeout(() => { refreshOptionCounts(); resetToOverview(); }, 0));
  $('panel-view').addEventListener('click', onPanelAction);
  $('filter-chips').addEventListener('click', onPanelAction);
  $('map-aha').addEventListener('click', onPanelAction);
  $('crumbs').addEventListener('click', onPanelAction);

  const tabs = [...document.querySelectorAll('[data-view]')];
  tabs.forEach((b, i) => {
    b.onclick = () => { state.view = b.dataset.view; drawChart(); saveURL(); };
    b.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[j].focus(); tabs[j].click();
    });
  });

  $('fit-map').onclick = () => { if (state.map) fitMap(); };
  // ทั้งประเทศ = the whole country with every district filled: no province filter, no focus (?areas=all).
  $('country-map').onclick = () => {
    $('province').value = '';
    state.autoFocus = false; state.focusAreaIds = []; state.selectedArea = ''; state.selectedVenue = '';
    state.panel = overviewPanel(); state.history = [];
    update({fit: true});
    announce('ทั้งประเทศ · ทุกพื้นที่');
  };
  $('toggle-3d').onclick = toggle3d;
  $('toggle-eye').onclick = toggleTwoPoint;
  $('toggle-neighborhoods').onclick = () => { state.showAreas = !state.showAreas; $('toggle-neighborhoods').setAttribute('aria-pressed', String(state.showAreas)); updateSpatialLayers(); };
  $('mobile-panel').onclick = () => { $('panel').classList.contains('is-open') ? closeMobilePanel() : openMobilePanel(); };
  $('close-mobile-panel').onclick = closeMobilePanel;
  document.querySelector('.skip').onclick = () => { openMobilePanel(); $('dataset-title').focus(); };
  $('toggle-insights').onclick = () => openInsights($('insight-content').hidden);
  if (typeof ResizeObserver === 'function') new ResizeObserver(syncBottomPanel).observe($('insights')); else window.addEventListener('resize', syncBottomPanel);
  $('open-table').onclick = () => { $('results').hidden = false; if (renderTable.stale) renderTable(); closeMobilePanel(); $('toggle-table').focus(); };
  $('toggle-table').onclick = () => { $('results').hidden = true; $('open-table').focus(); };
  $('prev-page').onclick = () => { state.page--; renderTable(); };
  $('next-page').onclick = () => { state.page++; renderTable(); };
  $('theme').onchange = applyTheme;
  const colorMedia = matchMedia('(prefers-color-scheme: dark)');
  const onColorChange = () => { if ($('theme').value === 'auto') applyTheme(); };
  if (colorMedia.addEventListener) colorMedia.addEventListener('change', onColorChange); else colorMedia.addListener(onColorChange);
  matchMedia('(max-width: 760px) and (orientation: portrait)').addEventListener?.('change', () => { if (!mobilePortrait()) $('panel').classList.remove('is-open'); renderPanel(); });
}

/**
 * A part of the data that did not load is said on the page (citymeter-shell 0.6.0, js/shell/launch.js
 * `citymeter:partial`): what is missing and what that does to the result on screen, with a reload that keeps the
 * address. The words live here, by file: [Thai name, Thai effect, English name, English effect].
 */
const PARTIAL = {
  'data/provinces.geojson': ['กรอบจังหวัด', 'แผนที่ไม่แสดงขอบจังหวัด', 'Province outlines', 'The map shows no province outlines'],
  'parts': ['จุดละเอียดและแหล่งข้อมูลของบางจังหวัด', 'จุดของจังหวัดนั้นอาจคลาดได้ราวหนึ่งกิโลเมตร ชื่อและจำนวนยังใช้ได้', 'Exact points and sources of some provinces', 'Points there may be off by about a kilometre; names and counts still hold'],
  'frames': ['เส้นขอบเขต/อำเภอ', 'บางจังหวัดไม่แสดงเส้นขอบเขต/อำเภอบนแผนที่', 'District outlines', 'Some provinces show no district outlines on the map'],
  'basemap': ['แผนที่ฐาน', 'ถนน แหล่งน้ำ และอาคารพื้นหลังอาจไม่แสดง ข้อมูลในแผงและตารางยังใช้ได้', 'Basemap', 'Roads, water and background buildings may be missing; the panel and the table still work'],
  'data/brand-logos.json': ['โลโก้แบรนด์', 'แสดงชื่อแทนโลโก้', 'Brand logos', 'Names are shown instead of logos'],
  'data/venue-logos.json': ['โลโก้สถานที่', 'แสดงชื่อแทนโลโก้', 'Venue logos', 'Names are shown instead of logos'],
  'data/venue-logo-links.json': ['โลโก้ศูนย์จากชุดข้อมูลอื่น', 'ศูนย์ที่โลโก้มาจากชุดข้อมูลอื่นแสดงชื่ออย่างเดียว', 'Centre logos from other datasets', 'Centres whose logo comes from another dataset are shown by name only'],
  'trend': ['คนอายุ 15–59 ปีของพื้นที่', 'ไม่แสดงคนอายุ 15–59 ปีรายเดือน ตัวเลขสาขาในแผงยังครบ', 'People aged 15–59 in the area', 'The monthly count of people aged 15–59 is not shown; the branch figures in the panel are complete'],
};
function partial(key) {
  const words = PARTIAL[key];
  if (!words || typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('citymeter:partial', {detail: {id: key, label: words[0], effect: words[1], labelEn: words[2], effectEn: words[3]}}));
}

async function init() {
  try {
    const [rowsJSON, indexJSON, provincesJSON] = await Promise.all([
      fetchJSON('data/fitness.json', {timeout: 30000}),
      fetchJSON('data/area-index.json', {timeout: 30000}),
      fetchJSON('data/provinces.geojson', {timeout: 30000}).catch(e => { partial('data/provinces.geojson'); console.warn('Province frames unavailable', e); return null; }),
    ]);
    // Logos are identity support: a missing or invalid registry only means no logos (names stay).
    const [brandLogos, venueLogos, venueLinks] = await Promise.all([
      fetchJSON('data/brand-logos.json').catch(e => { partial('data/brand-logos.json'); console.warn('Brand logos unavailable', e); return null; }),
      fetchJSON('data/venue-logos.json').catch(e => { partial('data/venue-logos.json'); console.warn('Venue logos unavailable', e); return null; }),
      fetchJSON('data/venue-logo-links.json').catch(e => { partial('data/venue-logo-links.json'); console.warn('Venue logo links unavailable', e); return null; }),
    ]);
    state.logos = configureLogos({brandLogos, venueLogos, venueLinks});
    if (!Array.isArray(indexJSON?.provinces) || !indexJSON.provinces.length || !Array.isArray(indexJSON?.areas?.id)) {
      const e = new Error('Invalid area index'); e.resource = 'data/area-index.json'; e.phase = 'data-schema'; throw e;
    }
    setProvinces(indexJSON.provinces);
    state.index = buildAreaIndex(indexJSON);
    state.provincesGeo = validFeatureCollection(provincesJSON) ? provincesJSON : {type: 'FeatureCollection', features: []};
    state.raw = rowsJSON;
    state.parts = openParts(state.raw, {fetchJSON, onChange: onParts, onError: e => { partial('parts'); console.warn('Part of the register unavailable', e?.message || e); }});
    state.data = decodeDataset(rowsJSON, state.index);
    const coverage = logoCoverage(state.data.brands);
    if (!coverage.complete) console.warn('Brand logo coverage', coverage);
    if (state.data.dropped) console.warn('Rows outside the area index', state.data.dropped);
    state.rowById = new Map(state.data.rows.map(r => [r.id, r]));
    state.frames = createFrameStore({index: state.index, fetchJSON, version: RELEASE, onLoad: onFramesLoaded,
      onError: (code, e) => { partial('frames'); console.warn('Province outlines unavailable', code, e); $('map-status').dataset.framesError = code; }});

    refreshOptionCounts();
    restoreFromURL();
    refreshOptionCounts();
    $('toggle-3d').setAttribute('aria-pressed', String(state.view3d));
    try { $('theme').value = localStorage.getItem(THEME_KEY) || 'auto'; } catch {}
    applyTheme();
    wireEvents();
    // A name typed opens what it names (js/shell/finder.js; the names of this page: js/find.js).
    state.finder = installFinder({register: FIND, context: () => ({data: state.data, index: state.index}), rows: text => filterRows(state.data.rows, {...values(), search: text}).length, unit: 'แห่ง'});
    // A neighbourhood of this kind lies over the view: every shop it counts is on the map, whatever the page put in focus by itself.
    watchZone(() => { update(); });
    // A link to a place opens on its exact point: its part is waited for a moment, never longer.
    if (openOf().some(x => x.length)) await forParts(state.parts.need(partsOf(...openOf())));
    update();
    if (state.panel.mode !== 'overview') openMobilePanel();
    state.started = true;
    window.dispatchEvent(new CustomEvent('citymeter:ready'));
    startMap();
  } catch (e) {
    window.dispatchEvent(new CustomEvent('citymeter:load-error', {detail: {message: 'โหลดข้อมูลฟิตเนสไม่สำเร็จ กรุณาลองอีกครั้ง', resource: e.resource, status: e.status, phase: e.phase || 'startup', diagnostic: e.message}}));
    console.error(e);
  }
}

// Developer hook for live tuning in a browser console (not an API; may change without notice).
window.__citymeter = {state, get map() { return state.map; }, update, fitMap, updateSpatialLayers, applyPreset: (name, opts) => state.map && applyPreset(state.map, name, opts), fitPitched: (b, opts) => state.map && fitPitched(state.map, b, opts), cameraPadding, visibleBox, focusTarget: () => focusTarget(), focusShape: () => focusShape(), frameFocus, selectStore, selectVenue, selectBuilding, buildingRows, buildMapStyle};

init();
