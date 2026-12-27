// K-Aero Market Desk — Scalable Multi-Year Aerospace Export Intelligence Engine
// Dual Map Engine (2D Esri Real Atlas + 3D Rotating Aerospace Globe)
// 5 Fact Categories + Bottom VIP 5-Role Bar + Lazy-Loaded Country Chronicles + 4-Platform Individual Scoring

const CONTINENT_KO = {
  'APAC': '아시아·태평양', 'MENA': '중동·북아프리카', 'Europe': '유럽',
  'Latin America': '중남미', 'Africa': '아프리카', 'North America': '북미',
  'Oceania': '오세아니아', 'Global': '글로벌'
};

const PLATFORM_COLORS = {
  'FA-50': '#1D4ED8',
  'KF-21': '#EA580C',
  'KUH':   '#059669',
  'LAH':   '#7C3AED'
};

const STAGE_COLORS = {
  5: { color: '#1D4ED8', label: '기존 운용국', short: '운용국' },
  4: { color: '#E11D48', label: '입찰·경쟁 중', short: '입찰중' },
  3: { color: '#D97706', label: '소요 제기', short: '소요제기' },
  2: { color: '#0D9488', label: '잠재 시장', short: '잠재' },
  1: { color: '#475569', label: '핵심 경쟁국', short: '경쟁국' }
};

const LAYER_META = {
  stage:    { title: '글로벌 7대륙 사업 단계별 현황', scale: null },
  age:      { title: '글로벌 7대륙 기체 노후도 (평균 기령·년)', scale: ['#CCFBF1', '#5EEAD4', '#0D9488', '#F59E0B', '#E11D48'], ends: ['<20년', '40년+'] },
  volume:   { title: '글로벌 7대륙 노후기 대체 물량 (대)', scale: ['#DBEAFE', '#93C5FD', '#3B82F6', '#1D4ED8', '#1E3A8A'], ends: ['<20대', '200대+'] },
  budget:   { title: '글로벌 7대륙 국방예산 규모 ($B)', scale: ['#EDE9FE', '#C4B5FD', '#8B5CF6', '#6D28D9', '#4C1D95'], ends: ['<$3B', '$30B+'] },
  activity: { title: '글로벌 7대륙 최근 보도·동향 건수', scale: ['#FFE4E6', '#FDA4AF', '#FB7185', '#E11D48', '#881337'], ends: ['0건', '3건+'] }
};

const VIP_ROLES = ['대통령·정상', '국방장관', '외교장관', '방사청장', '참모총장'];
const KAI_HQ = [128.08, 35.09]; // Sacheon, South Korea

const SVG_JET = `<svg viewBox="0 0 36 22" fill="currentColor"><path d="M18 1L20.5 8.5L34 13.5V15.8L20.5 13.3L19.8 18.5L24 20.2V21.5L18 20.2L12 21.5V20.2L16.2 18.5L15.5 13.3L2 15.8V13.5L15.5 8.5L18 1Z"/></svg>`;
const SVG_HELI = `<svg viewBox="0 0 36 22" fill="currentColor"><rect x="4" y="3" width="28" height="2" rx="1"/><rect x="17" y="5" width="2" height="4"/><path d="M10 9h14c3.5 0 6 2.2 6 5s-2.5 4.5-6 4.5H12L4 14.5v-2.2L10 9z"/><rect x="11" y="19.5" width="14" height="1.6" rx="0.8"/></svg>`;
const SVG_G2G = `<svg viewBox="0 0 36 22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="8" r="3.5"/><circle cx="24" cy="8" r="3.5"/><path d="M5 19c1-4 4-6 7-6s6 2 7 6M17 19c1-4 4-6 7-6s6 2 7 6"/></svg>`;

const COMP_CLASS_MAP = {
  'F-35A':          { tier: 'KF-21급', group: 'kf21', cls: 'st-comp-kf21', icon: SVG_JET },
  'Rafale':         { tier: 'KF-21급', group: 'kf21', cls: 'st-comp-kf21', icon: SVG_JET },
  'Eurofighter':    { tier: 'KF-21급', group: 'kf21', cls: 'st-comp-kf21', icon: SVG_JET },
  'Gripen':         { tier: 'KF-21급', group: 'kf21', cls: 'st-comp-kf21', icon: SVG_JET },
  'KAAN':           { tier: 'KF-21급', group: 'kf21', cls: 'st-comp-kf21', icon: SVG_JET },
  'F-16V':          { tier: 'KF-21급', group: 'kf21', cls: 'st-comp-kf21', icon: SVG_JET },
  'M-346':          { tier: 'FA-50급', group: 'fa50', cls: 'st-comp-fa50', icon: SVG_JET },
  'Hurjet':         { tier: 'FA-50급', group: 'fa50', cls: 'st-comp-fa50', icon: SVG_JET },
  'Tejas':          { tier: 'FA-50급', group: 'fa50', cls: 'st-comp-fa50', icon: SVG_JET },
  'JF-17':          { tier: 'FA-50급', group: 'fa50', cls: 'st-comp-fa50', icon: SVG_JET },
  'L-15 / L-39NG':  { tier: 'FA-50급', group: 'fa50', cls: 'st-comp-fa50', icon: SVG_JET },
  'UH-60 / S-70i':  { tier: 'KUH급',   group: 'heli', cls: 'st-comp-heli', icon: SVG_HELI },
  'H145M / H225M':  { tier: 'KUH·LAH급', group: 'heli', cls: 'st-comp-heli', icon: SVG_HELI },
  'AW139 / AW149':  { tier: 'KUH·LAH급', group: 'heli', cls: 'st-comp-heli', icon: SVG_HELI },
  'T129 / AH-6i':   { tier: 'LAH급',   group: 'heli', cls: 'st-comp-heli', icon: SVG_HELI }
};

const state = {
  geo: null,
  countries: [],
  countryByIso: {},
  briefingsIndex: null,
  dailyCache: {},
  chronicleCache: {}, // Lazy-loaded per-country chronicle shards!
  currentDailyMonth: null,
  currentDailyDate: null,
  mapTimeseries: null,
  vipTracker: null,
  weeklyInsights: null,
  airshows: [],

  activeTab: 'map',
  mapEngine: '2d', // '2d' (Leaflet Esri) | '3d' (Orthographic Globe)
  mapLayer: 'stage', // 'stage' | 'age' | 'volume' | 'budget' | 'activity'
  mapPlatform: 'ALL',
  mapVipRole: 'ALL',
  selectedIso: null,

  // Leaflet & Globe instances
  leafletMap: null,
  leafletGeoLayer: null,
  leafletPinLayer: null,
  globeProj: null,
  globeRedraw: null,

  // Tab 02
  dailyViewMode: 'tracks',
  chronicleIso: null,
  chronicleTrack: 'ALL',
  chroniclePeriod: 'ALL',
  chronicleOrder: 'desc',

  // Tab 03
  vipRoleFilter: 'ALL',
  vipAgendaFilter: 'ALL',
  vipPeriod: 'ALL',

  // Tab 04
  labPlatform: 'FA-50',

  // Tab 05
  dirSortKey: 'score_FA-50',
  dirSortAsc: false,
  selectedDirIso: null
};

const charts = {};

function esc(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

async function fetchJson(path) {
  const res = await fetch(`${path}?v=${Date.now()}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${path}`);
  return res.json();
}

function getChart(domId) {
  const el = document.getElementById(domId);
  if (!el) return null;
  if (!charts[domId]) charts[domId] = echarts.init(el);
  return charts[domId];
}

function getCountryFactDisplay(c, layer) {
  if (layer === 'stage') {
    const s = STAGE_COLORS[c.stage_tier || 2] || STAGE_COLORS[2];
    return { fill: s.color, short: s.short, full: c.stage_label || s.label };
  }
  const scale = LAYER_META[layer].scale;
  if (layer === 'age') {
    const v = c.avg_fleet_age || 0;
    const idx = v >= 40 ? 4 : v >= 35 ? 3 : v >= 30 ? 2 : v >= 20 ? 1 : 0;
    return { fill: scale[idx], short: `${v}년`, full: `평균 ${v}년` };
  }
  if (layer === 'volume') {
    const v = c.total_legacy_count || 0;
    const idx = v >= 200 ? 4 : v >= 100 ? 3 : v >= 50 ? 2 : v >= 20 ? 1 : 0;
    return { fill: scale[idx], short: `${v}대`, full: `노후기 ${v}대` };
  }
  if (layer === 'budget') {
    const v = c.budget_usd_b || 0;
    const idx = v >= 30 ? 4 : v >= 15 ? 3 : v >= 7 ? 2 : v >= 3 ? 1 : 0;
    return { fill: scale[idx], short: `$${v}B`, full: `국방비 $${v}B` };
  }
  const v = c.signal_counts?.total || 0;
  const idx = v >= 3 ? 4 : v === 2 ? 3 : v === 1 ? 2 : 0;
  return { fill: v === 0 ? '#CBD5E1' : scale[idx], short: `${v}건`, full: `최근 동향 ${v}건` };
}

function matchesPlatform(c, plat) {
  return plat === 'ALL' || (c.target_platforms || []).includes(plat);
}

// ==================== INITIALIZATION ====================
async function init() {
  try {
    const [geo, cSum, bIdx, mapTs, vipTr, weekly, airshows] = await Promise.all([
      fetchJson('./data/world-geo.json'),
      fetchJson('./data/countries_summary.json'),
      fetchJson('./data/briefings_index.json'),
      fetchJson('./data/map_timeseries.json'),
      fetchJson('./data/vip_tracker.json'),
      fetchJson('./data/weekly_insights.json'),
      fetchJson('./data/airshows_calendar.json')
    ]);

    state.geo = geo;
    state.countries = cSum.countries || [];
    state.countryByIso = Object.fromEntries(state.countries.map((c) => [c.iso3, c]));
    state.briefingsIndex = bIdx;
    state.mapTimeseries = mapTs;
    state.vipTracker = vipTr;
    state.weeklyInsights = weekly;
    state.airshows = airshows.events || [];

    const latestDate = bIdx.latest_date || '-';
    const aiMode = bIdx.dates?.[0]?.ai_mode || 'rule-engine';
    document.getElementById('metaSyncBadge').innerHTML =
      `<i class="live-dot"></i>${latestDate} · ${aiMode.startsWith('gemini') ? 'Gemini AI' : 'OSINT'}`;

    updateVipRoleCounts();
    setupEvents();

    // Default country = Saudi Arabia or first country
    state.selectedIso = state.countryByIso.SAU ? 'SAU' : state.countries[0]?.iso3;
    initLeaflet2D();
    updateActiveMap();
    if (state.selectedIso) renderCountrySpec(state.selectedIso, 'countryDrawer');

    // Daily archive month + date setup
    const hashDate = (location.hash || '').replace('#', '');
    const targetDate = bIdx.dates?.some((d) => d.date === hashDate) ? hashDate : bIdx.latest_date;
    state.currentDailyMonth = targetDate ? targetDate.slice(0, 7) : bIdx.months?.[0];
    renderMonthAndDateSelectors(targetDate);
    if (targetDate) await loadDailyDate(targetDate);

    renderAirshows();
    renderVipFeed();
    renderCompetitorBoard();
    renderDirectoryTable();

    if (hashDate && bIdx.dates?.some((d) => d.date === hashDate)) switchTab('daily');

    window.addEventListener('resize', () => {
      Object.values(charts).forEach((ch) => ch && ch.resize());
      if (state.leafletMap && state.mapEngine === '2d') state.leafletMap.invalidateSize();
    });
  } catch (err) {
    console.error(err);
    document.getElementById('metaSyncBadge').textContent = '데이터 로드 오류';
  }
}

function updateVipRoleCounts() {
  const events = state.vipTracker?.events || [];
  const counts = {};
  for (const r of VIP_ROLES) counts[r] = events.filter((e) => (e.vip_roles || []).includes(r)).length;

  ['#mapVipRoleGroup', '#vipFilterGroup'].forEach((sel) => {
    document.querySelectorAll(`${sel} .seg-btn`).forEach((btn) => {
      const role = btn.dataset.viprole || btn.dataset.vfilter;
      if (role === 'ALL') btn.innerHTML = `전체<span class="cnt">${events.length}</span>`;
      else if (counts[role] !== undefined) btn.innerHTML = `${role}<span class="cnt">${counts[role]}</span>`;
    });
  });
}

// ==================== EVENTS ====================
function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('.nav-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
  document.querySelectorAll('.tab-view').forEach((s) => s.classList.toggle('active', s.id === `tab-${tabId}`));

  setTimeout(() => {
    if (tabId === 'map' && state.mapEngine === '2d' && state.leafletMap) state.leafletMap.invalidateSize();
    if (tabId === 'lab') renderLabCharts();
    Object.values(charts).forEach((ch) => ch && ch.resize());
  }, 40);
}

function setupEvents() {
  document.getElementById('mainTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-tab');
    if (btn) switchTab(btn.dataset.tab);
  });

  // Tab 01: KAI Platform Filter
  document.getElementById('mapPlatformGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.mapPlatform = btn.dataset.platform;
    document.querySelectorAll('#mapPlatformGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    updateActiveMap();
  });

  // Tab 01: 5 Exposed Fact Map Criteria
  document.getElementById('mapLayerGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.mapLayer = btn.dataset.layer;
    document.querySelectorAll('#mapLayerGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    updateActiveMap();
  });

  // Tab 01: 2D Esri Real Map <-> 3D Aerospace Globe Toggle
  document.getElementById('mapEngineGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.mapEngine = btn.dataset.engine;
    document.querySelectorAll('#mapEngineGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.getElementById('leafletMapContainer').classList.toggle('active', state.mapEngine === '2d');
    document.getElementById('globeMapContainer').classList.toggle('active', state.mapEngine === '3d');
    if (state.mapEngine === '2d') {
      setTimeout(() => { state.leafletMap?.invalidateSize(); updateActiveMap(); }, 40);
    } else {
      initGlobe3D();
      updateActiveMap();
    }
  });

  // Tab 01: Reset Map View
  document.getElementById('mapResetViewBtn').addEventListener('click', () => {
    if (state.mapEngine === '2d' && state.leafletMap) {
      state.leafletMap.setView([22, 22], 2.25);
    } else if (state.globeProj && state.globeRedraw) {
      const start = state.globeProj.rotate();
      const interp = d3.interpolate(start, [-65, -22, 0]);
      d3.transition().duration(600).tween('rot', () => (t) => { state.globeProj.rotate(interp(t)); state.globeRedraw(); });
    }
  });

  // Tab 01: Bottom VIP 5-Role Filter (ONLY updates map VIP pins — NEVER touches budget chart!)
  document.getElementById('mapVipRoleGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.mapVipRole = btn.dataset.viprole;
    document.querySelectorAll('#mapVipRoleGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    updateActiveMapPinsOnly();
  });

  // Tab 02: View Mode, Month/Date, Chronicle Controls
  document.getElementById('dailyViewModeGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn) setDailyViewMode(btn.dataset.mode);
  });
  document.getElementById('dailyMonthSelect').addEventListener('change', (e) => {
    state.currentDailyMonth = e.target.value;
    const datesInMonth = (state.briefingsIndex?.dates || []).filter((d) => d.month === state.currentDailyMonth);
    renderDateOptionsOnly(datesInMonth[0]?.date);
    if (datesInMonth[0]) loadDailyDate(datesInMonth[0].date);
  });
  document.getElementById('dailyDateSelect').addEventListener('change', (e) => loadDailyDate(e.target.value));
  document.getElementById('copyDailyMdBtn').addEventListener('click', copyDailyMarkdown);

  document.getElementById('chronicleSearchInput').addEventListener('input', renderChronicleSidebar);
  document.getElementById('chronicleTrackFilter').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.chronicleTrack = btn.dataset.ctrack;
    document.querySelectorAll('#chronicleTrackFilter .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderChronicleTimeline();
  });
  document.getElementById('chroniclePeriodGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.chroniclePeriod = btn.dataset.cperiod;
    document.querySelectorAll('#chroniclePeriodGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderChronicleTimeline();
  });
  document.getElementById('chronicleOrderGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.chronicleOrder = btn.dataset.corder;
    document.querySelectorAll('#chronicleOrderGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderChronicleTimeline();
  });

  // Tab 03: VIP Filters
  document.getElementById('vipFilterGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.vipRoleFilter = btn.dataset.vfilter;
    document.querySelectorAll('#vipFilterGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderVipFeed();
  });
  document.getElementById('vipAgendaGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.vipAgendaFilter = btn.dataset.vagenda;
    document.querySelectorAll('#vipAgendaGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderVipFeed();
  });
  document.getElementById('vipPeriodSelect').addEventListener('change', (e) => {
    state.vipPeriod = e.target.value;
    renderVipFeed();
  });

  // Tab 04: Lab Platform Filter
  document.getElementById('labPlatformGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.labPlatform = btn.dataset.platform;
    document.querySelectorAll('#labPlatformGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderLabCharts();
  });

  // Tab 05: Directory Filters & Sorting
  ['countrySearchInput', 'countryContinentSelect', 'countryStageSelect', 'countryAgeSelect'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderDirectoryTable);
    document.getElementById(id).addEventListener('change', renderDirectoryTable);
  });
  document.querySelectorAll('#countriesTable th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (state.dirSortKey === k) state.dirSortAsc = !state.dirSortAsc;
      else { state.dirSortKey = k; state.dirSortAsc = false; }
      renderDirectoryTable();
    });
  });
  document.getElementById('exportCsvBtn').addEventListener('click', exportDirectoryCsv);
}

// ==================== MAP ENGINE 1: 2D LEAFLET + ESRI WORLD LIGHT GRAY ATLAS ====================
function getFilteredPins() {
  const vipPins = state.mapVipRole === 'OFF' ? [] : (state.mapTimeseries?.vip_pins || []).filter((p) => {
    const c = state.countryByIso[p.iso3];
    return c && matchesPlatform(c, state.mapPlatform) && (state.mapVipRole === 'ALL' || (p.vip_roles || []).includes(state.mapVipRole));
  });
  const compPins = (state.mapTimeseries?.competitor_pins || []).filter((p) => {
    const c = state.countryByIso[p.iso3];
    return c && matchesPlatform(c, state.mapPlatform);
  });
  return { vipPins, compPins };
}

function initLeaflet2D() {
  if (state.leafletMap) return;
  const map = L.map('leafletMapContainer', {
    center: [22, 22],
    zoom: 2.25,
    minZoom: 2,
    maxZoom: 7,
    worldCopyJump: true,
    zoomSnap: 0.25
  });

  // 100% Free, Zero-Key Esri World Light Gray Canvas + Reference Labels (Crisp borders & geographic detail!)
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri',
    maxZoom: 16
  }).addTo(map);

  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 16,
    pane: 'shadowPane'
  }).addTo(map);

  state.leafletMap = map;
  state.leafletPinLayer = L.layerGroup().addTo(map);
}

function renderLeafletPolygonsAndPins() {
  if (!state.leafletMap) return;
  if (state.leafletGeoLayer) state.leafletMap.removeLayer(state.leafletGeoLayer);

  state.leafletGeoLayer = L.geoJSON(state.geo, {
    filter: (f) => {
      const c = state.countryByIso[f.properties.iso3 || f.id];
      return Boolean(c && matchesPlatform(c, state.mapPlatform));
    },
    style: (f) => {
      const iso = f.properties.iso3 || f.id;
      const c = state.countryByIso[iso];
      const fact = getCountryFactDisplay(c, state.mapLayer);
      const isSelected = iso === state.selectedIso;
      return {
        fillColor: fact.fill,
        fillOpacity: isSelected ? 0.8 : 0.6,
        color: isSelected ? '#0F172A' : fact.fill,
        weight: isSelected ? 2.6 : 1.5
      };
    },
    onEachFeature: (f, layer) => {
      const iso = f.properties.iso3 || f.id;
      const c = state.countryByIso[iso];
      const fact = getCountryFactDisplay(c, state.mapLayer);
      layer.bindTooltip(`<b>${esc(c.name_ko)} (${iso})</b> · ${esc(fact.full)}<br/>노후 ${c.total_legacy_count}대(${c.avg_fleet_age}년) · $${c.budget_usd_b}B`, { sticky: true });
      layer.on('click', () => selectCountryOnMap(iso));
      layer.on('mouseover', () => layer.setStyle({ fillOpacity: 0.82, weight: 2.5 }));
      layer.on('mouseout', () => {
        const sel = iso === state.selectedIso;
        layer.setStyle({ fillOpacity: sel ? 0.8 : 0.6, weight: sel ? 2.6 : 1.5 });
      });
    }
  }).addTo(state.leafletMap);

  renderLeafletPinsOnly();
}

function renderLeafletPinsOnly() {
  if (!state.leafletPinLayer) return;
  state.leafletPinLayer.clearLayers();
  const { vipPins, compPins } = getFilteredPins();

  for (const p of compPins) {
    L.circleMarker([p.coords[1] - 0.8, p.coords[0] + 1.2], {
      radius: 5.5, fillColor: '#F59E0B', color: '#fff', weight: 1.5, fillOpacity: 0.95
    }).bindTooltip(`<b>경쟁기종 · ${esc(p.name)}</b><br/>${esc((p.competitors || []).join(', '))}`, { sticky: true })
      .on('click', () => selectCountryOnMap(p.iso3))
      .addTo(state.leafletPinLayer);
  }

  for (const p of vipPins) {
    // Outer emphasis ring (shows VIP visited = higher priority!)
    L.circleMarker([p.coords[1], p.coords[0]], {
      radius: 12, fillColor: '#F43F5E', color: '#F43F5E', weight: 2, fillOpacity: 0.16
    }).addTo(state.leafletPinLayer);
    L.circleMarker([p.coords[1], p.coords[0]], {
      radius: 5.5, fillColor: '#F43F5E', color: '#fff', weight: 1.8, fillOpacity: 0.98
    }).bindTooltip(`<b>VIP 접촉 · ${esc(p.name)}</b> (${esc((p.vip_roles || []).join(', '))})<br/>${esc(p.latest_title)}`, { sticky: true })
      .on('click', () => selectCountryOnMap(p.iso3))
      .addTo(state.leafletPinLayer);
  }
}

// ==================== MAP ENGINE 2: 3D ROTATING AEROSPACE GLOBE ====================
function initGlobe3D() {
  const wrap = document.getElementById('globeSvgStage');
  if (state.globeProj) return;
  const tip = document.getElementById('mapTooltip');
  const stage = document.getElementById('mapCanvasStage');
  const w = Math.max(900, wrap.clientWidth || 1000);
  const h = Math.max(580, wrap.clientHeight || 620);
  const radius = Math.min(w, h) * 0.44;

  const projection = d3.geoOrthographic()
    .scale(radius)
    .translate([w * 0.5, h * 0.51])
    .rotate([-65, -22])
    .clipAngle(90);
  const path = d3.geoPath(projection);
  state.globeProj = projection;

  const svg = d3.select(wrap).append('svg').attr('viewBox', `0 0 ${w} ${h}`);
  const defs = svg.append('defs');
  const gGrad = defs.append('radialGradient').attr('id', 'gOcean').attr('cx', '35%').attr('cy', '30%').attr('r', '70%');
  gGrad.append('stop').attr('offset', '0%').attr('stop-color', '#1B3863');
  gGrad.append('stop').attr('offset', '65%').attr('stop-color', '#0D1F3D');
  gGrad.append('stop').attr('offset', '100%').attr('stop-color', '#061022');
  defs.append('filter').attr('id', 'gHalo').append('feDropShadow')
    .attr('dx', 0).attr('dy', 0).attr('stdDeviation', 16).attr('flood-color', '#38BDF8').attr('flood-opacity', 0.28);

  svg.append('path').datum({ type: 'Sphere' })
    .attr('d', path).attr('fill', 'url(#gOcean)').attr('stroke', '#38BDF8').attr('stroke-opacity', 0.45).attr('stroke-width', 1.2).attr('filter', 'url(#gHalo)');

  const grat = svg.append('path').datum(d3.geoGraticule10()).attr('fill', 'none').attr('stroke', 'rgba(148,163,184,0.16)').attr('stroke-width', 0.6);
  const countriesG = svg.append('g');
  const arcsG = svg.append('g');
  const pinsG = svg.append('g');

  const landSel = countriesG.selectAll('path.gc')
    .data(state.geo.features)
    .join('path')
    .attr('class', 'gc')
    .on('mousemove', (ev, d) => {
      const iso = d.properties.iso3 || d.id;
      const c = state.countryByIso[iso];
      if (!c) { tip.style.opacity = 0; return; }
      const fact = getCountryFactDisplay(c, state.mapLayer);
      const r = stage.getBoundingClientRect();
      tip.style.left = Math.min(r.width - 210, Math.max(8, ev.clientX - r.left + 14)) + 'px';
      tip.style.top = Math.max(8, ev.clientY - r.top - 12) + 'px';
      tip.style.opacity = 1;
      tip.innerHTML = `<b>${esc(c.name_ko)} (${iso})</b> · ${esc(fact.full)}<br/>노후 ${c.total_legacy_count}대(${c.avg_fleet_age}년) · $${c.budget_usd_b}B`;
    })
    .on('mouseleave', () => { tip.style.opacity = 0; })
    .on('click', (_, d) => {
      const iso = d.properties.iso3 || d.id;
      if (state.countryByIso[iso]) selectCountryOnMap(iso);
    });

  const arcTargets = state.countries.filter((c) => ['POL', 'SAU', 'PHL', 'MYS', 'PER', 'EGY', 'ARE', 'COL', 'USA', 'AUS'].includes(c.iso3));
  const arcData = arcTargets.map((c) => ({ type: 'LineString', coordinates: [KAI_HQ, c.coords], iso3: c.iso3 }));
  const arcSel = arcsG.selectAll('path.garc').data(arcData).join('path')
    .attr('fill', 'none').attr('stroke', '#38BDF8').attr('stroke-width', 1.6).attr('stroke-dasharray', '4 3').attr('opacity', 0.72);

  const hqDot = pinsG.append('circle').attr('r', 5).attr('fill', '#38BDF8').attr('stroke', '#fff').attr('stroke-width', 1.5);
  const dynamicPinsG = pinsG.append('g');

  function redraw() {
    grat.attr('d', path);
    landSel.attr('d', path)
      .attr('fill', (d) => {
        const iso = d.properties.iso3 || d.id;
        const c = state.countryByIso[iso];
        if (!c || !matchesPlatform(c, state.mapPlatform)) return '#1B2B45';
        return getCountryFactDisplay(c, state.mapLayer).fill;
      })
      .attr('stroke', (d) => {
        const iso = d.properties.iso3 || d.id;
        if (iso === state.selectedIso) return '#FACC15';
        const c = state.countryByIso[iso];
        return c && matchesPlatform(c, state.mapPlatform) ? '#FFFFFF' : '#314668';
      })
      .attr('stroke-width', (d) => {
        const iso = d.properties.iso3 || d.id;
        if (iso === state.selectedIso) return 2.2;
        return state.countryByIso[iso] ? 0.9 : 0.55;
      });

    arcSel.attr('d', path).attr('opacity', (d) => matchesPlatform(state.countryByIso[d.iso3], state.mapPlatform) ? 0.72 : 0.12);

    const centerGeo = projection.invert([w * 0.5, h * 0.51]);
    const hqXY = projection(KAI_HQ);
    hqDot.attr('cx', hqXY[0]).attr('cy', hqXY[1]).attr('opacity', d3.geoDistance(KAI_HQ, centerGeo) < Math.PI / 2 ? 1 : 0);

    dynamicPinsG.selectAll('*').remove();
    const { vipPins } = getFilteredPins();
    for (const p of vipPins) {
      if (d3.geoDistance(p.coords, centerGeo) >= Math.PI / 2) continue;
      const xy = projection(p.coords);
      dynamicPinsG.append('circle').attr('cx', xy[0]).attr('cy', xy[1]).attr('r', 10)
        .attr('fill', 'none').attr('stroke', '#F43F5E').attr('stroke-width', 1.8).attr('opacity', 0.85);
      dynamicPinsG.append('circle').attr('cx', xy[0]).attr('cy', xy[1]).attr('r', 4.5)
        .attr('fill', '#F43F5E').attr('stroke', '#fff').attr('stroke-width', 1.3);
    }
  }
  state.globeRedraw = redraw;
  redraw();

  svg.call(d3.drag().on('drag', (ev) => {
    const rot = projection.rotate();
    const k = 75 / projection.scale();
    projection.rotate([rot[0] + ev.dx * k, Math.max(-75, Math.min(75, rot[1] - ev.dy * k))]);
    redraw();
  }));

  document.getElementById('globeQuickNav').addEventListener('click', (e) => {
    const btn = e.target.closest('.gnav-btn');
    if (!btn) return;
    document.querySelectorAll('#globeQuickNav .gnav-btn').forEach((b) => b.classList.toggle('active', b === btn));
    const target = btn.dataset.rot.split(',').map(Number);
    const start = projection.rotate();
    const interp = d3.interpolate(start, [target[0], target[1], 0]);
    d3.transition().duration(700).tween('rot', () => (t) => { projection.rotate(interp(t)); redraw(); });
  });
}

function renderMapLegend() {
  const el = document.getElementById('mapLegendArea');
  if (!el) return;
  if (state.mapLayer === 'stage') {
    el.innerHTML = [5, 4, 3, 2, 1].map((k) => `<span class="legend-item"><i style="background:${STAGE_COLORS[k].color}"></i>${STAGE_COLORS[k].label}</span>`).join('');
  } else {
    const meta = LAYER_META[state.mapLayer];
    el.innerHTML = `<span>${meta.ends[0]}</span><span class="swatches">${meta.scale.map((c) => `<i style="background:${c}"></i>`).join('')}</span><span>${meta.ends[1]}</span>`;
  }
}

function updateActiveMap() {
  const matched = state.countries.filter((c) => matchesPlatform(c, state.mapPlatform));
  const totalLegacy = matched.reduce((s, c) => s + (c.total_legacy_count || 0), 0);
  document.getElementById('mapTitle').textContent =
    `${LAYER_META[state.mapLayer].title}${state.mapPlatform !== 'ALL' ? ` · ${state.mapPlatform}` : ''}`;
  document.getElementById('mapQuickStats').textContent = `${matched.length}개국 · 노후기단 ${totalLegacy.toLocaleString()}대`;
  renderMapLegend();

  const { vipPins, compPins } = getFilteredPins();
  document.getElementById('vipPinCount').textContent = vipPins.length;
  document.getElementById('compPinCount').textContent = compPins.length;

  if (state.mapEngine === '2d') renderLeafletPolygonsAndPins();
  else if (state.globeRedraw) state.globeRedraw();
}

function updateActiveMapPinsOnly() {
  const { vipPins, compPins } = getFilteredPins();
  document.getElementById('vipPinCount').textContent = vipPins.length;
  document.getElementById('compPinCount').textContent = compPins.length;
  if (state.mapEngine === '2d') renderLeafletPinsOnly();
  else if (state.globeRedraw) state.globeRedraw();
}

function selectCountryOnMap(iso3) {
  state.selectedIso = iso3;
  updateActiveMap();
  renderCountrySpec(iso3, 'countryDrawer');
}

// ==================== RIGHT COUNTRY SPEC SHEET (WITH 4-PLATFORM SCORES & NON-FLICKER TIMELINE!) ====================
function buildDrawerTimelineHtml(c, containerId) {
  let signals = c.recent_signals || [];
  if (containerId === 'countryDrawer' && state.mapVipRole !== 'ALL' && state.mapVipRole !== 'OFF') {
    const vipMatched = signals.filter((s) => s.track === 'C' && (s.vip_roles || []).includes(state.mapVipRole));
    if (vipMatched.length) signals = vipMatched;
  }
  if (!signals.length) return '<div class="muted-sm">최근 수집 기간 내 보도 없음</div>';

  return `<div class="mini-timeline">${signals.slice(0, 4).map((s) => {
    const cls = s.track === 'A' ? 'a' : s.track === 'B' ? 'b' : 'c';
    const lbl = s.track === 'A' ? (s.target_platforms?.[0] || '수요')
      : s.track === 'B' ? (`vs ${s.competitors?.[0] || '경쟁'}`)
      : (s.vip_roles?.[0] || 'VIP');
    const dt = (s.published_at || s.briefing_date || '').slice(0, 10).replace(/-/g, '.');
    return `
      <a class="mt-item" href="${esc(s.url)}" target="_blank" rel="noopener">
        <span class="mt-dot ${cls}"></span>
        <div class="mt-top"><span class="mono">${dt}</span><span>${esc(lbl)}</span></div>
        <div class="mt-title">${esc(s.title_ko || s.title)}</div>
      </a>`;
  }).join('')}</div>`;
}

function updateDrawerTimelineOnly(iso3, containerId) {
  const c = state.countryByIso[iso3];
  const slot = document.querySelector(`#${containerId} .drawer-timeline-slot`);
  if (c && slot) slot.innerHTML = buildDrawerTimelineHtml(c, containerId);
}

function renderCountrySpec(iso3, containerId) {
  const c = state.countryByIso[iso3];
  const container = document.getElementById(containerId);
  if (!c || !container) return;

  const sparkId = `spark_${containerId}`;
  const stageColor = STAGE_COLORS[c.stage_tier || 2]?.color || '#1D4ED8';
  const cagrColor = (c.budget_5y_cagr || 0) >= 0 ? '#059669' : '#BE123C';
  const compactWindow = (c.expected_window || '-').replace(/^(\d{4})-20(\d{2})$/, '$1-$2');
  const ps = c.platform_scores || {};

  const platBoxes = ['FA-50', 'KF-21', 'KUH', 'LAH'].map((p) => {
    const val = ps[p];
    const keyCls = p.toLowerCase().replace('-', '');
    const color = PLATFORM_COLORS[p];
    return `
      <div class="ps-box ${val !== null && val !== undefined ? `active-${keyCls}` : 'na'}">
        <div class="ps-name" style="color:${color}">${p}</div>
        <div class="ps-val" style="color:${val !== null && val !== undefined ? color : '#94A3B8'}">${val ?? '-'}</div>
      </div>`;
  }).join('');

  const fleetsRows = (c.fleets || []).map((f) => {
    const age = Math.max(0, 2026 - (f.delivery_year || 2026));
    const shortModel = f.model.length > 28 ? `${f.model.slice(0, 27)}…` : f.model;
    const p0 = f.replacement_kai?.[0] || 'FA-50';
    return `
      <tr>
        <td><strong>${esc(shortModel)}</strong></td>
        <td class="num">${f.count}대 · ${age}년</td>
        <td class="num" style="color:${PLATFORM_COLORS[p0] || '#1D4ED8'}">${esc((f.replacement_kai || []).slice(0, 2).join('/'))}</td>
        <td class="num" style="color:#64748B">${esc((f.expected_window || '').replace(/^(\d{4})-20(\d{2})$/, '$1-$2'))}</td>
      </tr>`;
  }).join('');

  container.innerHTML = `
    <div class="spec-head">
      <div>
        <div class="spec-country-name">${esc(c.name_ko)} <span class="mono" style="font-size:12px;color:#64748B">${c.iso3}</span></div>
        <div class="spec-country-sub">${esc(CONTINENT_KO[c.continent] || c.continent)} · ${esc(c.procurement_stage || c.kai_status)}</div>
      </div>
      <div class="spec-stage-box" style="background:${stageColor}">
        <div class="spec-stage-main">${esc(c.stage_label || c.kai_status)}</div>
        <div class="spec-stage-sub">사업 단계</div>
      </div>
    </div>

    <div class="plat-score-strip">${platBoxes}</div>

    <div class="spec-kpi-4">
      <div class="sk-cell"><div class="sk-k">노후 기단</div><div class="sk-v">${c.total_legacy_count}대</div></div>
      <div class="sk-cell"><div class="sk-k">평균 기령</div><div class="sk-v">${c.avg_fleet_age}년</div></div>
      <div class="sk-cell"><div class="sk-k">국방예산</div><div class="sk-v">$${c.budget_usd_b}B</div><div class="sk-sub" style="color:${cagrColor}">${c.budget_5y_cagr >= 0 ? '+' : ''}${c.budget_5y_cagr}%</div></div>
      <div class="sk-cell"><div class="sk-k">예상 소요</div><div class="sk-v">${esc(compactWindow)}</div></div>
    </div>

    <div class="spec-kv">
      <div class="kv-row"><span class="kv-k">주요 경쟁</span><span class="kv-v">${esc((c.competitors || []).slice(0, 4).join(' · '))}</span></div>
      <div class="kv-row"><span class="kv-k">핵심 포인트</span><span class="kv-v">${esc(c.g2g_note)}</span></div>
    </div>

    <div class="spec-sec-head">
      <span>보유 노후 기단</span>
      <button class="btn-ghost btn-xs" data-copy-iso="${c.iso3}" type="button">요약 복사</button>
    </div>
    <table class="fleet-table">
      <thead><tr><th>보유 기종</th><th style="text-align:right">수량·기령</th><th style="text-align:right">대체</th><th style="text-align:right">시기</th></tr></thead>
      <tbody>${fleetsRows}</tbody>
    </table>

    <div class="spec-sec-head">
      <span>국방예산 추이 ($B)</span>
      <span class="muted-sm">GDP ${c.budget_gdp_pct ?? '-'}%</span>
    </div>
    <div id="${sparkId}" class="sparkline-box" style="height:155px"></div>

    <div style="margin-top:auto;padding-top:12px">
      <button class="btn-primary" style="width:100%;padding:10px 14px;font-size:12.5px" data-open-chronicle="${c.iso3}" type="button">
        ${esc(c.name_ko)} 뉴스 연혁 타임라인 보기 (${c.signal_counts.total}건)
      </button>
    </div>
  `;

  container.querySelector('[data-copy-iso]')?.addEventListener('click', () => copyCountryReport(c));
  container.querySelector('[data-open-chronicle]')?.addEventListener('click', () => openCountryChronicle(c.iso3));

  const hist = c.budget_history || [];
  if (hist.length > 0) {
    const ch = echarts.init(document.getElementById(sparkId));
    charts[sparkId] = ch;
    ch.setOption({
      grid: { top: 10, right: 8, bottom: 20, left: 42 },
      tooltip: { trigger: 'axis', valueFormatter: (v) => `$${v}B` },
      xAxis: { type: 'category', data: hist.map((h) => h.year), axisLabel: { fontSize: 10, color: '#64748B' }, axisLine: { show: false }, axisTick: { show: false } },
      yAxis: { type: 'value', axisLabel: { fontSize: 9.5, color: '#64748B', formatter: '${value}B' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
      series: [{ type: 'bar', data: hist.map((h) => h.usd_b), itemStyle: { color: '#1D4ED8', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 22 }]
    });
  }
}

function copyCountryReport(c) {
  const ps = c.platform_scores || {};
  const md = [
    `## ${c.name_ko} (${c.iso3}) — ${c.stage_label}`,
    `- 기종별 점수: FA-50(${ps['FA-50'] ?? '-'}) / KF-21(${ps['KF-21'] ?? '-'}) / KUH(${ps['KUH'] ?? '-'}) / LAH(${ps['LAH'] ?? '-'})`,
    `- 노후 기단: ${c.total_legacy_count}대 (평균 ${c.avg_fleet_age}년) | 국방비: $${c.budget_usd_b}B | 예상소요: ${c.expected_window}`,
    `- 핵심 포인트: ${c.g2g_note}`
  ].join('\n');
  navigator.clipboard?.writeText(md).then(() => showToast(`${c.name_ko} 요약 복사 완료`));
}

// ==================== TAB 02: 3-TRACK BOARD + LAZY-LOADED SCALABLE COUNTRY CHRONICLE ====================
function buildLeftStamp(it, trackKey) {
  if (trackKey === 'A') {
    const p = it.target_platforms?.[0] || 'FA-50';
    const isHeli = p === 'KUH' || p === 'LAH';
    const clsMap = { 'FA-50': 'st-fa50', 'KF-21': 'st-kf21', 'KUH': 'st-kuh', 'LAH': 'st-lah' };
    const subMap = { 'FA-50': '경전투·훈련', 'KF-21': '4.5세대', 'KUH': '기동헬기', 'LAH': '무장헬기' };
    return `<div class="vstamp ${clsMap[p] || 'st-fa50'}">${isHeli ? SVG_HELI : SVG_JET}<div class="vstamp-main">${esc(p)}</div><div class="vstamp-sub">${subMap[p] || '직접수요'}</div></div>`;
  }
  if (trackKey === 'B') {
    const comp = it.competitors?.[0] || '경쟁기종';
    const info = COMP_CLASS_MAP[comp] || { tier: `${it.target_platforms?.[0] || 'FA-50'}급`, cls: 'st-comp-fa50', icon: SVG_JET };
    return `<div class="vstamp ${info.cls}">${info.icon}<div class="vstamp-main">${esc(info.tier)}</div><div class="vstamp-sub">vs ${esc(comp.split('/')[0].trim())}</div></div>`;
  }
  const role = (it.vip_roles?.[0] || '정상').replace('대통령·정상', '정상');
  const plat = it.target_platforms?.[0] || 'KAI';
  return `<div class="vstamp ${it.is_defense_agenda ? 'st-vip-def' : 'st-vip-non'}">${SVG_G2G}<div class="vstamp-main">${it.is_defense_agenda ? 'G2G 방산' : 'G2G 외교'}</div><div class="vstamp-sub">${esc(role)} · ${esc(plat)}</div></div>`;
}

function renderStampCardHtml(it, trackKey) {
  const bars = Array.from({ length: 5 }, (_, i) => `<i class="${i < (it.impact_score || 3) ? 'on' : ''}"></i>`).join('');
  return `
    <a class="vcard" href="${esc(it.url)}" target="_blank" rel="noopener">
      ${buildLeftStamp(it, trackKey)}
      <div class="vbody">
        <div class="vmeta"><span class="vcountry">${esc(it.country_name_ko)}</span><span class="vmeter">${bars}</span></div>
        <div class="vtitle">${esc(it.title_ko || it.title)}</div>
        <div class="vverdict">${esc(it.kai_implication)}</div>
      </div>
    </a>`;
}

function renderMonthAndDateSelectors(selectedDate) {
  const months = state.briefingsIndex?.months || [];
  const mSel = document.getElementById('dailyMonthSelect');
  mSel.innerHTML = months.map((m) => `<option value="${m}" ${m === state.currentDailyMonth ? 'selected' : ''}>${m}</option>`).join('');
  renderDateOptionsOnly(selectedDate);
}

function renderDateOptionsOnly(selectedDate) {
  const dates = (state.briefingsIndex?.dates || []).filter((d) => !state.currentDailyMonth || d.month === state.currentDailyMonth);
  const dSel = document.getElementById('dailyDateSelect');
  dSel.innerHTML = dates.map((d) => `<option value="${d.date}" ${d.date === selectedDate ? 'selected' : ''}>${d.date} (${d.track_a + d.track_b + d.track_c}건)</option>`).join('');
}

async function loadDailyDate(dateStr) {
  if (!state.dailyCache[dateStr]) state.dailyCache[dateStr] = await fetchJson(`./data/daily/${dateStr}.json`);
  state.currentDailyDate = dateStr;
  try { history.replaceState(null, '', `#${dateStr}`); } catch {}
  renderDailyView();
}

function renderDailyView() {
  const d = state.dailyCache[state.currentDailyDate];
  if (!d) return;
  const isGemini = (d.ai_mode || '').startsWith('gemini');
  document.getElementById('dailyEnginePill').textContent = isGemini ? 'Gemini 3 Flash' : 'OSINT 엔진';
  document.getElementById('dailyScanStat').textContent = `원문 ${d.stats?.raw_scanned || 0}건 중 핵심 ${(d.stats?.track_a || 0) + (d.stats?.track_b || 0) + (d.stats?.track_c || 0)}건`;

  const sections = [
    { key: 'A', cls: 'track-a', title: 'Track A · 우리기종 & 직접수요', sub: '좌측 = KAI 기종', items: (d.tracks?.A_kai_direct || []).slice(0, 5) },
    { key: 'B', cls: 'track-b', title: 'Track B · 해외 경쟁기종 체급 매칭', sub: '좌측 = 경쟁 체급', items: (d.tracks?.B_competitors || []).slice(0, 5) },
    { key: 'C', cls: 'track-c', title: 'Track C · VIP · G2G 외교', sub: '좌측 = 방산/비방산', items: (d.tracks?.C_vip_diplomacy || []).slice(0, 5) }
  ];
  document.getElementById('dailyTracksContainer').innerHTML = sections.map((sec) => `
    <section class="track-panel ${sec.cls}">
      <div class="track-head"><h3>${sec.title}</h3><span>${sec.sub} · ${sec.items.length}건</span></div>
      ${sec.items.length ? sec.items.map((it) => renderStampCardHtml(it, sec.key)).join('') : '<div class="muted-sm">선별된 기사 없음</div>'}
    </section>`).join('');

  const isos = d.stats?.top_countries || [];
  const linkedEl = document.getElementById('dailyLinkedCountries');
  linkedEl.innerHTML = isos.slice(0, 9).map((iso) => {
    const c = state.countryByIso[iso];
    return c ? `<button class="country-jump-pill" data-jump-iso="${iso}" type="button">${esc(c.name_ko)}</button>` : '';
  }).join('');
  linkedEl.querySelectorAll('[data-jump-iso]').forEach((btn) => {
    btn.addEventListener('click', () => openCountryChronicle(btn.dataset.jumpIso));
  });
}

function setDailyViewMode(mode) {
  state.dailyViewMode = mode;
  document.querySelectorAll('#dailyViewModeGroup .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  document.getElementById('dailyTracksContainer').style.display = mode === 'tracks' ? 'grid' : 'none';
  document.getElementById('countryChronicleView').style.display = mode === 'chronicle' ? 'grid' : 'none';
  document.getElementById('dailyMonthSelect').style.display = mode === 'tracks' ? '' : 'none';
  document.getElementById('dailyDateSelect').style.display = mode === 'tracks' ? '' : 'none';
  document.getElementById('dailyCountriesWrap').style.display = mode === 'tracks' ? 'flex' : 'none';

  if (mode === 'chronicle') {
    if (!state.chronicleIso) {
      const withNews = state.countries.find((c) => (c.signal_counts?.total || 0) > 0) || state.countries[0];
      state.chronicleIso = withNews?.iso3 || null;
    }
    renderChronicleSidebar();
    renderChronicleTimeline();
  }
}

function openCountryChronicle(iso3) {
  state.chronicleIso = iso3;
  switchTab('daily');
  setDailyViewMode('chronicle');
}

function renderChronicleSidebar() {
  const q = (document.getElementById('chronicleSearchInput').value || '').toLowerCase().trim();
  const sorted = [...state.countries]
    .filter((c) => !q || `${c.name_ko} ${c.name_en} ${c.iso3}`.toLowerCase().includes(q))
    .sort((a, b) => (b.signal_counts?.total || 0) - (a.signal_counts?.total || 0) || b.stage_tier - a.stage_tier);

  const el = document.getElementById('chronicleCountryList');
  el.innerHTML = sorted.map((c) => {
    const cnt = c.signal_counts?.total || 0;
    return `
      <button class="cc-btn ${c.iso3 === state.chronicleIso ? 'active' : ''}" data-ciso="${c.iso3}" type="button">
        <div><span class="cc-name">${esc(c.name_ko)}</span><span class="cc-sub">${esc(c.stage_label)} · ${(c.target_platforms || []).slice(0, 2).join('/')}</span></div>
        <span class="cc-count ${cnt === 0 ? 'zero' : ''}">${cnt}</span>
      </button>`;
  }).join('');
  el.querySelectorAll('.cc-btn').forEach((btn) => {
    btn.addEventListener('click', () => { state.chronicleIso = btn.dataset.ciso; renderChronicleSidebar(); renderChronicleTimeline(); });
  });
}

function formatDateGap(prevIso, curIso) {
  const t1 = Date.parse(prevIso), t2 = Date.parse(curIso);
  if (Number.isNaN(t1) || Number.isNaN(t2)) return '';
  const days = Math.abs(Math.round((t2 - t1) / 86400000));
  if (days === 0) return '같은 날';
  if (days >= 30) return `${Math.round(days / 30)}개월 간격`;
  return `${days}일 간격`;
}

function filterByPeriod(items, periodVal) {
  if (periodVal === 'ALL') return items;
  const cutoff = Date.now() - Number(periodVal) * 86400000;
  return items.filter((it) => {
    const t = Date.parse(it.published_at || it.briefing_date);
    return Number.isNaN(t) || t >= cutoff;
  });
}

function renderVerticalTimelineRows(items, order = 'desc') {
  if (!items.length) return '<div class="empty-state" style="padding:36px 0">조건에 해당하는 누적 기록이 없습니다.</div>';
  return items.map((it, idx) => {
    const dtRaw = it.published_at || it.briefing_date || '';
    const dtLabel = dtRaw.slice(0, 10).replace(/-/g, '.');
    const prevRaw = idx > 0 ? (items[idx - 1].published_at || items[idx - 1].briefing_date || '') : null;
    const gap = prevRaw ? formatDateGap(prevRaw, dtRaw) : (order === 'desc' ? '최신' : '시작');
    const nodeCls = it.track === 'A' ? 'a' : it.track === 'B' ? 'b' : 'c';
    const bars = Array.from({ length: 5 }, (_, i) => `<i class="${i < (it.impact_score || 3) ? 'on' : ''}"></i>`).join('');
    return `
      <div class="vt-row">
        <div class="vt-date">${dtLabel}<span class="vt-gap">${esc(gap)}</span></div>
        <span class="vt-node ${nodeCls}"></span>
        <a class="vt-card" href="${esc(it.url)}" target="_blank" rel="noopener">
          ${buildLeftStamp(it, it.track)}
          <div class="vbody">
            <div class="vmeta"><span class="vcountry">${esc(it.country_name_ko)} · ${esc(it.source || '')}</span><span class="vmeter">${bars}</span></div>
            <div class="vtitle">${esc(it.title_ko || it.title)}</div>
            <div class="vverdict" style="-webkit-line-clamp:2">${esc(it.kai_implication)}</div>
          </div>
        </a>
      </div>`;
  }).join('');
}

async function renderChronicleTimeline() {
  const iso = state.chronicleIso;
  const c = state.countryByIso[iso];
  if (!c) return;

  const stageColor = STAGE_COLORS[c.stage_tier || 2]?.color || '#1D4ED8';
  document.getElementById('chronicleHead').innerHTML = `
    <div>
      <div class="ch-title">${esc(c.name_ko)} <span class="mono" style="font-size:13px;color:#64748B">${c.iso3}</span>
        <span class="tag" style="background:${stageColor};color:#fff;margin-left:8px;vertical-align:middle">${esc(c.stage_label)}</span>
      </div>
      <div class="muted-sm" style="margin-top:3px">${esc(c.g2g_note)}</div>
    </div>
    <div class="ch-stats">
      <span>노후 <strong>${c.total_legacy_count}대 (${c.avg_fleet_age}년)</strong></span>
      <span>예산 <strong>$${c.budget_usd_b}B</strong></span>
      <span>소요 <strong>${esc(c.expected_window)}</strong></span>
    </div>`;

  // Lazy-load dedicated per-country shard (supports hundreds of multi-year records without bloating initial load!)
  if (!state.chronicleCache[iso]) {
    try {
      state.chronicleCache[iso] = await fetchJson(`./data/chronicles/${iso}.json`);
    } catch {
      state.chronicleCache[iso] = { events: c.recent_signals || [] };
    }
  }

  let items = [...(state.chronicleCache[iso].events || [])];
  items = filterByPeriod(items, state.chroniclePeriod);
  if (state.chronicleTrack !== 'ALL') items = items.filter((x) => x.track === state.chronicleTrack);
  items.sort((a, b) => {
    const da = Date.parse(a.published_at || a.briefing_date || 0);
    const db = Date.parse(b.published_at || b.briefing_date || 0);
    return state.chronicleOrder === 'asc' ? da - db : db - da;
  });

  document.getElementById('chronicleTimeline').innerHTML = renderVerticalTimelineRows(items, state.chronicleOrder);
}

function copyDailyMarkdown() {
  const d = state.dailyCache[state.currentDailyDate];
  if (!d) return;
  const fmt = (arr) => arr.map((x, i) => `${i + 1}. [${x.country_name_ko}] ${x.title_ko || x.title} — ${x.kai_implication}`).join('\n');
  const md = [`# K-Aero 데일리 (${d.date})`, '## 직접수요', fmt(d.tracks?.A_kai_direct || []), '## 경쟁기종', fmt(d.tracks?.B_competitors || []), '## VIP·G2G', fmt(d.tracks?.C_vip_diplomacy || [])].join('\n\n');
  navigator.clipboard?.writeText(md).then(() => showToast(`${d.date} 브리핑 복사 완료`));
}

// ==================== TAB 03: VIP VERTICAL TIMELINE + AIRSHOW D-DAY ====================
function renderAirshows() {
  const el = document.getElementById('airshowList');
  const today = new Date();
  el.innerHTML = state.airshows.map((ev) => {
    const diffDays = Math.ceil((new Date(ev.start_date) - today) / 86400000);
    const dday = diffDays > 0 ? `D-${diffDays}` : (diffDays >= -7 ? '진행 중' : '종료');
    const platTags = (ev.focus_platforms || []).map((p) => `<span style="color:${PLATFORM_COLORS[p]};font-weight:800;margin-right:6px">${p}</span>`).join('');
    return `
      <div class="airshow-item">
        <div class="airshow-top"><strong>${esc(ev.name)}</strong><span class="dday-badge">${dday}</span></div>
        <div class="muted-sm" style="margin-top:2px">${ev.start_date} ~ ${ev.end_date} · ${esc(ev.location)}</div>
        <div style="font-size:11px;margin-top:4px">${platTags}</div>
        <div style="font-size:11.5px;color:#334155;margin-top:3px">${esc(ev.vip_opportunity)}</div>
      </div>`;
  }).join('');
}

function renderVipFeed() {
  let events = [...(state.vipTracker?.events || [])];
  events = filterByPeriod(events, state.vipPeriod);
  if (state.vipRoleFilter !== 'ALL') events = events.filter((e) => (e.vip_roles || []).includes(state.vipRoleFilter));
  if (state.vipAgendaFilter === 'DEFENSE') events = events.filter((e) => e.is_defense_agenda);
  if (state.vipAgendaFilter === 'NON_DEFENSE') events = events.filter((e) => !e.is_defense_agenda);

  document.getElementById('vipTimelineCount').textContent = `표시 ${events.length}건 / 전체 누적 ${state.vipTracker?.total_events || 0}건`;
  document.getElementById('vipTimelineList').innerHTML = renderVerticalTimelineRows(events, 'desc');
}

// ==================== TAB 04: MARKET ANALYSIS (TOP 10 BAR + WAVE + 7-CONTINENT STACK + 3-TIER COMP) ====================
function renderLabCharts() {
  const plat = state.labPlatform;
  const pCol = PLATFORM_COLORS[plat] || '#1D4ED8';
  document.getElementById('labTop10Title').textContent = `${plat} 공략 우선순위 TOP 10`;

  // 1. Selected Platform Top 10 Horizontal Bar Chart (replaces messy bubble soup!)
  const top10 = state.countries
    .filter((c) => c.platform_scores?.[plat] !== null && c.platform_scores?.[plat] !== undefined)
    .sort((a, b) => b.platform_scores[plat] - a.platform_scores[plat])
    .slice(0, 10)
    .reverse();

  const barChart = getChart('labTop10Chart');
  if (barChart) {
    barChart.setOption({
      grid: { top: 14, right: 118, bottom: 26, left: 96 },
      tooltip: {
        trigger: 'axis', axisPointer: { type: 'shadow' },
        formatter: (arr) => {
          const c = top10[arr[0].dataIndex];
          return `<b>${esc(c.name_ko)}</b> (${esc(c.stage_label)})<br/>${plat} 적합도: <b>${c.platform_scores[plat]}점</b><br/>노후 ${c.total_legacy_count}대(${c.avg_fleet_age}년) · $${c.budget_usd_b}B`;
        }
      },
      xAxis: { type: 'value', max: 100, splitLine: { lineStyle: { type: 'dashed', color: '#E2E8F0' } } },
      yAxis: { type: 'category', data: top10.map((c) => c.name_ko), axisLabel: { fontWeight: 700, color: '#0F172A', fontSize: 12 } },
      series: [{
        type: 'bar',
        barMaxWidth: 22,
        itemStyle: { color: pCol, borderRadius: [0, 5, 5, 0] },
        label: {
          show: true, position: 'right', fontSize: 11, fontWeight: 700, color: '#334155',
          formatter: (p) => {
            const c = top10[p.dataIndex];
            return `${c.platform_scores[plat]}점 (${c.total_legacy_count}대·${c.avg_fleet_age}년)`;
          }
        },
        data: top10.map((c) => c.platform_scores[plat])
      }]
    }, true);
  }

  // 2. 2026~2035 Replacement Wave Stacked Bar (4 Distinct Platform Colors!)
  const wave = getChart('labWaveChart');
  if (wave && state.weeklyInsights) {
    const years = state.weeklyInsights.replacement_wave_years || [];
    const pw = state.weeklyInsights.platform_wave || {};
    const plats = ['FA-50', 'KF-21', 'KUH', 'LAH'];
    wave.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 2 },
      grid: { top: 36, right: 16, bottom: 28, left: 46 },
      xAxis: { type: 'category', data: years },
      yAxis: { type: 'value', name: '도래 대수' },
      series: plats.map((p) => ({
        name: p, type: 'bar', stack: 'wave',
        itemStyle: { color: PLATFORM_COLORS[p] },
        data: years.map((y) => Math.round(pw[p]?.[y] || 0))
      }))
    }, true);
  }

  // 3. 7 Continents x 4 Platforms Stacked Fleet Volume (Zero Meaningless Score Line!)
  const contChart = getChart('labContinentChart');
  if (contChart && state.weeklyInsights) {
    const conts = state.weeklyInsights.continents || [];
    const plats = ['FA-50', 'KF-21', 'KUH', 'LAH'];
    contChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 2 },
      grid: { top: 36, right: 16, bottom: 52, left: 48 },
      xAxis: { type: 'category', data: conts.map((c) => CONTINENT_KO[c.continent] || c.continent), axisLabel: { interval: 0, rotate: 18, fontSize: 11 } },
      yAxis: { type: 'value', name: '대체 물량(대)' },
      series: plats.map((p) => ({
        name: p, type: 'bar', stack: 'cont',
        itemStyle: { color: PLATFORM_COLORS[p] },
        data: conts.map((c) => c[p] || 0)
      }))
    }, true);
  }
}

function renderCompetitorBoard() {
  const el = document.getElementById('competitorBoardList');
  const board = state.weeklyInsights?.competitor_board || [];
  const byName = Object.fromEntries(board.map((b) => [b.name, b]));

  // Always show all 3 weight classes structured cleanly (zero empty dead space!)
  const tiers = [
    { key: 'kf21', title: 'KF-21급 경쟁군', list: ['F-35A', 'Gripen', 'Rafale', 'Eurofighter', 'KAAN'] },
    { key: 'fa50', title: 'FA-50급 경쟁군', list: ['M-346', 'Hurjet', 'Tejas', 'JF-17', 'L-15 / L-39NG'] },
    { key: 'heli', title: 'KUH·LAH급 경쟁군', list: ['UH-60 / S-70i', 'H145M / H225M', 'AW139 / AW149', 'T129 / AH-6i'] }
  ];

  el.innerHTML = tiers.map((t) => {
    const cards = t.list.map((name) => {
      const live = byName[name];
      return `
        <div class="comp-mini-card">
          <div class="comp-mini-top">
            <span>${esc(name)}</span>
            <span class="mono" style="color:${live ? '#BE123C' : '#94A3B8'}">${live ? `${live.mentions}건` : '모니터링'}</span>
          </div>
          ${live?.items?.slice(0, 1).map((it) => `<a class="comp-mini-link" href="${esc(it.url)}" target="_blank" rel="noopener">[${esc(it.country)}] ${esc(it.title)}</a>`).join('') || '<div class="muted-sm" style="font-size:10.5px">최근 14일 특이 보도 없음</div>'}
        </div>`;
    }).join('');
    return `<div class="comp-tier-col ${t.key}"><div class="comp-tier-head"><span>${t.title}</span></div>${cards}</div>`;
  }).join('');
}

// ==================== TAB 05: COUNTRY FLEET TABLE (4 INDIVIDUAL PLATFORM SCORES) ====================
function getSortVal(c, key) {
  if (key.startsWith('score_')) {
    const p = key.replace('score_', '');
    return c.platform_scores?.[p] ?? -1;
  }
  return c[key];
}

function getFilteredDirectory() {
  const q = (document.getElementById('countrySearchInput').value || '').toLowerCase().trim();
  const cont = document.getElementById('countryContinentSelect').value;
  const stage = document.getElementById('countryStageSelect').value;
  const minAge = Number(document.getElementById('countryAgeSelect').value || 0);

  const rows = state.countries.filter((c) => {
    if (cont !== 'ALL' && c.continent !== cont) return false;
    if (stage !== 'ALL' && String(c.stage_tier) !== stage) return false;
    if (c.avg_fleet_age < minAge) return false;
    if (q) {
      const hay = `${c.name_ko} ${c.name_en} ${c.iso3} ${(c.competitors || []).join(' ')} ${(c.fleets || []).map((f) => f.model).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  rows.sort((a, b) => {
    const va = getSortVal(a, state.dirSortKey);
    const vb = getSortVal(b, state.dirSortKey);
    if (typeof va === 'number' && typeof vb === 'number') return state.dirSortAsc ? va - vb : vb - va;
    return state.dirSortAsc ? String(va || '').localeCompare(String(vb || '')) : String(vb || '').localeCompare(String(va || ''));
  });
  return rows;
}

function renderScorePill(val, platKey) {
  if (val === null || val === undefined) return '<span class="ps-na">-</span>';
  const hi = val >= 78 ? 'hi' : 'md';
  return `<span class="pscore-pill ps-${platKey}-${hi}">${val}</span>`;
}

function renderDirectoryTable() {
  const rows = getFilteredDirectory();
  const tbody = document.getElementById('countriesTableBody');

  tbody.innerHTML = rows.map((c) => {
    const stCol = STAGE_COLORS[c.stage_tier || 2]?.color || '#0D9488';
    const ps = c.platform_scores || {};
    return `
      <tr data-iso="${c.iso3}" class="${c.iso3 === state.selectedDirIso ? 'selected' : ''}">
        <td style="white-space:nowrap"><strong>${esc(c.name_ko)}</strong> <span class="muted-sm">${c.iso3}</span></td>
        <td><span class="stage-pill" style="background:${stCol}">${esc(STAGE_COLORS[c.stage_tier || 2]?.short || c.stage_label)}</span></td>
        <td>${esc(c.fleets?.[0]?.model || '-')}</td>
        <td class="num">${c.total_legacy_count}대</td>
        <td class="num"><strong>${c.avg_fleet_age}년</strong></td>
        <td class="num">$${c.budget_usd_b}B</td>
        <td style="white-space:nowrap">${esc((c.expected_window || '').replace(/^(\d{4})-20(\d{2})$/, '$1-$2'))}</td>
        <td class="num">${renderScorePill(ps['FA-50'], 'fa50')}</td>
        <td class="num">${renderScorePill(ps['KF-21'], 'kf21')}</td>
        <td class="num">${renderScorePill(ps['KUH'], 'kuh')}</td>
        <td class="num">${renderScorePill(ps['LAH'], 'lah')}</td>
      </tr>`;
  }).join('');

  tbody.querySelectorAll('tr').forEach((tr) => {
    tr.addEventListener('click', () => {
      state.selectedDirIso = tr.dataset.iso;
      tbody.querySelectorAll('tr').forEach((r) => r.classList.toggle('selected', r === tr));
      renderCountrySpec(state.selectedDirIso, 'countryDetailPanel');
    });
  });

  if (!state.selectedDirIso && rows[0]) {
    state.selectedDirIso = rows[0].iso3;
    renderCountrySpec(rows[0].iso3, 'countryDetailPanel');
  }
}

function exportDirectoryCsv() {
  const rows = getFilteredDirectory();
  const headers = ['국가명', 'ISO3', '권역', '사업단계', '주요보유기종', '수량', '평균기령', '국방예산($B)', '예상소요', 'FA-50점수', 'KF-21점수', 'KUH점수', 'LAH점수'];
  const csvRows = [
    headers.join(','),
    ...rows.map((c) => {
      const ps = c.platform_scores || {};
      return [
        `"${c.name_ko}"`, c.iso3, `"${CONTINENT_KO[c.continent]}"`, `"${c.stage_label}"`,
        `"${(c.fleets || []).map((f) => f.model).join(' / ')}"`,
        c.total_legacy_count, c.avg_fleet_age, c.budget_usd_b, `"${c.expected_window}"`,
        ps['FA-50'] ?? '', ps['KF-21'] ?? '', ps['KUH'] ?? '', ps['LAH'] ?? ''
      ].join(',');
    })
  ];
  const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KAI_Export_Market_4Platforms_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`CSV (${rows.length}개국) 다운로드 완료`);
}

document.addEventListener('DOMContentLoaded', init);
