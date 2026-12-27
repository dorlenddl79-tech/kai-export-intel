// K-Aero Market Desk — Production Executive Intelligence App
// D3 Natural Earth Un-squished 7-Continent Map + Explicit VIP Role Filter + Left-Rail 1-Second Platform Stamps

const CONTINENT_KO = {
  'APAC': '아시아·태평양',
  'MENA': '중동·북아프리카',
  'Europe': '유럽',
  'Latin America': '중남미',
  'Africa': '아프리카',
  'North America': '북미',
  'Oceania': '오세아니아',
  'Global': '글로벌'
};

const LAYER_META = {
  stage: { title: '글로벌 7대륙 사업 단계별 현황', unit: '' },
  age: { title: '글로벌 7대륙 기체 노후도 (평균 기령)', unit: '년' },
  volume: { title: '글로벌 7대륙 노후기 대체 물량', unit: '대' },
  budget: { title: '글로벌 7대륙 국방예산 규모', unit: '$B' },
  activity: { title: '글로벌 7대륙 최근 보도·동향 건수', unit: '건' }
};

// Categorical semantic colors for Stage mode (clear business stage distinction)
const STAGE_COLORS = {
  5: { color: '#1E3A8A', label: '기존 운용국', short: '운용국' },
  4: { color: '#E11D48', label: '입찰·경쟁 중', short: '입찰중' },
  3: { color: '#F59E0B', label: '소요 제기', short: '소요제기' },
  2: { color: '#14B8A6', label: '잠재 시장', short: '잠재' },
  1: { color: '#475569', label: '핵심 경쟁국', short: '경쟁국' }
};

// 3 High-Craft Cartography Palettes (Zero muddy brown, instant executive hierarchy!)
const MAP_PALETTES = {
  // 1. Teal-to-Alert Two-Tone: Calm teal/mint for watch markets -> Gold & Crimson ALERT for Top Priority (>70)
  alert: {
    scale: ['#CCFBF1', '#5EEAD4', '#0D9488', '#F59E0B', '#E11D48'],
    land: '#FFFFFF',
    vip: '#1D4ED8',
    comp: '#0F172A'
  },
  // 2. Coral Heat (FT/Apple style): Pure crisp blush -> rose -> crimson -> deep burgundy on clean white land
  coral: {
    scale: ['#FFE4E6', '#FDA4AF', '#FB7185', '#E11D48', '#881337'],
    land: '#FFFFFF',
    vip: '#1D4ED8',
    comp: '#D97706'
  },
  // 3. Spectrum Indigo (Economist style): Sky cyan -> teal -> royal cobalt -> deep indigo -> midnight
  indigo: {
    scale: ['#E0F2FE', '#7DD3FC', '#0284C7', '#4338CA', '#1E1B4B'],
    land: '#FFFFFF',
    vip: '#F43F5E',
    comp: '#F59E0B'
  }
};

// Minimalist aerospace vector silhouettes (zero emojis)
const SVG_JET = `<svg viewBox="0 0 36 22" fill="currentColor"><path d="M18 1L20.5 8.5L34 13.5V15.8L20.5 13.3L19.8 18.5L24 20.2V21.5L18 20.2L12 21.5V20.2L16.2 18.5L15.5 13.3L2 15.8V13.5L15.5 8.5L18 1Z"/></svg>`;
const SVG_HELI = `<svg viewBox="0 0 36 22" fill="currentColor"><rect x="4" y="3" width="28" height="2" rx="1"/><rect x="17" y="5" width="2" height="4"/><path d="M10 9h14c3.5 0 6 2.2 6 5s-2.5 4.5-6 4.5H12L4 14.5v-2.2L10 9z"/><rect x="11" y="19.5" width="14" height="1.6" rx="0.8"/></svg>`;
const SVG_G2G = `<svg viewBox="0 0 36 22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="8" r="3.5"/><circle cx="24" cy="8" r="3.5"/><path d="M5 19c1-4 4-6 7-6s6 2 7 6M17 19c1-4 4-6 7-6s6 2 7 6"/></svg>`;

// Automatic Competitor Weight-Class Matcher (1-Second Visual Judgment)
const COMP_CLASS_MAP = {
  'F-35A': { tier: 'KF-21급', cls: 'st-comp-kf21', icon: SVG_JET },
  'Rafale': { tier: 'KF-21급', cls: 'st-comp-kf21', icon: SVG_JET },
  'Eurofighter': { tier: 'KF-21급', cls: 'st-comp-kf21', icon: SVG_JET },
  'Gripen': { tier: 'KF-21급', cls: 'st-comp-kf21', icon: SVG_JET },
  'KAAN': { tier: 'KF-21급', cls: 'st-comp-kf21', icon: SVG_JET },
  'F-16V': { tier: 'KF-21급', cls: 'st-comp-kf21', icon: SVG_JET },
  'M-346': { tier: 'FA-50급', cls: 'st-comp-fa50', icon: SVG_JET },
  'Hurjet': { tier: 'FA-50급', cls: 'st-comp-fa50', icon: SVG_JET },
  'Tejas': { tier: 'FA-50급', cls: 'st-comp-fa50', icon: SVG_JET },
  'JF-17': { tier: 'FA-50급', cls: 'st-comp-fa50', icon: SVG_JET },
  'L-15 / L-39NG': { tier: 'FA-50급', cls: 'st-comp-fa50', icon: SVG_JET },
  'UH-60 / S-70i': { tier: 'KUH급', cls: 'st-comp-heli', icon: SVG_HELI },
  'H145M / H225M': { tier: 'KUH·LAH급', cls: 'st-comp-heli', icon: SVG_HELI },
  'AW139 / AW149': { tier: 'KUH·LAH급', cls: 'st-comp-heli', icon: SVG_HELI },
  'T129 / AH-6i': { tier: 'LAH급', cls: 'st-comp-heli', icon: SVG_HELI }
};

const VIP_ROLES = ['대통령·정상', '국방장관', '외교장관', '방사청장', '참모총장', 'KAI 경영진'];

const state = {
  geo: null,
  countries: [],
  countryByIso: {},
  briefingsIndex: null,
  dailyCache: {},
  currentDailyDate: null,
  mapTimeseries: null,
  vipTracker: null,
  weeklyInsights: null,
  airshows: [],

  activeTab: 'map',
  mapLayer: 'stage', // 'stage' | 'age' | 'volume' | 'budget' | 'activity'
  mapPlatform: 'ALL',
  mapVipRole: 'ALL', // 'ALL' | role name | 'OFF'
  mapPalette: 'alert', // 'alert' | 'coral' | 'indigo'
  timelineIdx: 0,
  playTimer: null,
  selectedIso: null,
  d3Zoom: null,
  d3Svg: null,

  dailyViewMode: 'tracks', // 'tracks' | 'chronicle'
  chronicleIso: null,
  chronicleTrack: 'ALL',
  chronicleOrder: 'desc',

  vipFilter: 'ALL',
  labPlatform: 'ALL',
  dirSortKey: 'opportunity_score',
  dirSortAsc: false,
  selectedDirIso: null
};

const charts = {};

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

async function fetchJson(path) {
  const res = await fetch(`${path}?v=${Date.now()}`);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

function getChart(domId) {
  const el = document.getElementById(domId);
  if (!el) return null;
  if (!charts[domId]) charts[domId] = echarts.init(el);
  return charts[domId];
}

function getCountryFactDisplay(c, layer) {
  if (layer === 'stage') return { fill: STAGE_COLORS[c.stage_tier || 2]?.color || '#14B8A6', short: STAGE_COLORS[c.stage_tier || 2]?.short || c.stage_label, full: c.stage_label || c.kai_status };
  const pal = MAP_PALETTES[state.mapPalette] || MAP_PALETTES.alert;
  if (layer === 'age') {
    const v = c.avg_fleet_age || 0;
    const idx = v >= 40 ? 4 : v >= 35 ? 3 : v >= 30 ? 2 : v >= 20 ? 1 : 0;
    return { fill: pal.scale[idx], short: `${v}년`, full: `평균 ${v}년` };
  }
  if (layer === 'volume') {
    const v = c.total_legacy_count || 0;
    const idx = v >= 200 ? 4 : v >= 100 ? 3 : v >= 50 ? 2 : v >= 20 ? 1 : 0;
    return { fill: pal.scale[idx], short: `${v}대`, full: `노후기 ${v}대` };
  }
  if (layer === 'budget') {
    const v = c.budget_usd_b || 0;
    const idx = v >= 30 ? 4 : v >= 15 ? 3 : v >= 7 ? 2 : v >= 3 ? 1 : 0;
    return { fill: pal.scale[idx], short: `$${v}B`, full: `국방비 $${v}B` };
  }
  // activity
  const v = c.signal_counts?.total || 0;
  const idx = v >= 3 ? 4 : v === 2 ? 3 : v === 1 ? 2 : 0;
  return { fill: v === 0 ? '#E8EEF5' : pal.scale[idx], short: `${v}건`, full: `최근 보도 ${v}건` };
}

function renderMapLegend(layer, pal) {
  const el = document.getElementById('mapLegendArea');
  if (!el) return;
  if (layer === 'stage') {
    el.innerHTML = [5, 4, 3, 2, 1].map((k) => `<span class="legend-item"><i style="background:${STAGE_COLORS[k].color}"></i>${STAGE_COLORS[k].label}</span>`).join('');
    return;
  }
  const labels = {
    age: ['<20년', '40년+'],
    volume: ['<20대', '200대+'],
    budget: ['<$3B', '$30B+'],
    activity: ['0건', '3건+']
  }[layer] || ['낮음', '높음'];
  el.innerHTML = `<span>${labels[0]}</span><span class="swatches">${pal.scale.map((c) => `<i style="background:${c}"></i>`).join('')}</span><span>${labels[1]}</span>`;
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
    state.timelineIdx = Math.max(0, (mapTs.snapshots?.length || 1) - 1);

    const latestDate = bIdx.latest_date || '-';
    const aiMode = bIdx.dates?.[0]?.ai_mode || 'rule-engine';
    document.getElementById('metaSyncBadge').innerHTML =
      `<i class="live-dot"></i>${latestDate} · ${aiMode.startsWith('gemini') ? 'Gemini AI' : 'OSINT'}`;

    updateVipRoleCounts();
    setupEvents();
    setupTimelineSlider();

    if (state.countries[0]) {
      state.selectedIso = state.countries[0].iso3;
    }
    renderD3WorldMap();
    if (state.selectedIso) {
      renderCountrySpec(state.selectedIso, 'countryDrawer');
    }

    const hashDate = (location.hash || '').replace('#', '');
    const targetDate = bIdx.dates?.some((d) => d.date === hashDate) ? hashDate : bIdx.latest_date;
    renderDateList();
    if (targetDate) await loadDailyDate(targetDate);

    renderAirshows();
    renderVipFeed();
    renderCompetitorBoard();
    renderDirectoryTable();

    if (hashDate && bIdx.dates?.some((d) => d.date === hashDate)) {
      switchTab('daily');
    }

    let resizeDebounce = null;
    window.addEventListener('resize', () => {
      Object.values(charts).forEach((ch) => ch && ch.resize());
      clearTimeout(resizeDebounce);
      resizeDebounce = setTimeout(() => {
        if (state.activeTab === 'map') renderD3WorldMap();
      }, 150);
    });
  } catch (err) {
    console.error(err);
    document.getElementById('metaSyncBadge').textContent = '데이터 로드 오류';
  }
}

function updateVipRoleCounts() {
  const events = state.vipTracker?.events || [];
  const counts = {};
  for (const r of VIP_ROLES) {
    counts[r] = events.filter((e) => (e.vip_roles || []).includes(r)).length;
  }
  document.querySelectorAll('#mapVipRoleGroup .seg-btn').forEach((btn) => {
    const role = btn.dataset.viprole;
    if (role === 'ALL') btn.innerHTML = `전체<span class="cnt">${events.length}</span>`;
    else if (counts[role] !== undefined) btn.innerHTML = `${role}<span class="cnt">${counts[role]}</span>`;
  });
}

// ==================== EVENTS ====================
function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('.nav-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
  document.querySelectorAll('.tab-view').forEach((s) => s.classList.toggle('active', s.id === `tab-${tabId}`));

  setTimeout(() => {
    if (tabId === 'vip') renderVipMatrixChart();
    if (tabId === 'lab') renderLabCharts();
    Object.values(charts).forEach((ch) => ch && ch.resize());
  }, 40);
}

function setupEvents() {
  document.getElementById('mainTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-tab');
    if (btn) switchTab(btn.dataset.tab);
  });

  // Tab 01: Platform Filter
  document.getElementById('mapPlatformGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.mapPlatform = btn.dataset.platform;
    document.querySelectorAll('#mapPlatformGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderD3WorldMap();
  });

  // Tab 01: Map Metric Select
  document.getElementById('mapLayerSelect').addEventListener('change', (e) => {
    state.mapLayer = e.target.value;
    renderD3WorldMap();
  });

  // Tab 01: Map Palette Switcher
  document.getElementById('mapPaletteGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.mapPalette = btn.dataset.palette;
    document.querySelectorAll('#mapPaletteGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderD3WorldMap();
  });

  // Tab 01: Explicit VIP Role Filter
  document.getElementById('mapVipRoleGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.mapVipRole = btn.dataset.viprole;
    document.querySelectorAll('#mapVipRoleGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderD3WorldMap();
    if (state.selectedIso) renderCountrySpec(state.selectedIso, 'countryDrawer');
  });

  // Reset Zoom
  document.getElementById('mapResetZoomBtn').addEventListener('click', () => {
    if (state.d3Svg && state.d3Zoom) {
      state.d3Svg.transition().duration(320).call(state.d3Zoom.transform, d3.zoomIdentity);
    }
  });

  // Timeline Slider
  document.getElementById('timelineSlider').addEventListener('input', (e) => {
    state.timelineIdx = Number(e.target.value);
    updateTimelineLabel();
    renderD3WorldMap();
  });
  document.getElementById('timelinePlayBtn').addEventListener('click', () => {
    const snaps = state.mapTimeseries?.snapshots || [];
    if (snaps.length < 2) return;
    if (state.playTimer) {
      clearInterval(state.playTimer);
      state.playTimer = null;
      document.getElementById('timelinePlayBtn').textContent = '추이 재생';
      return;
    }
    state.timelineIdx = 0;
    document.getElementById('timelineSlider').value = 0;
    updateTimelineLabel();
    renderD3WorldMap();
    document.getElementById('timelinePlayBtn').textContent = '정지';
    state.playTimer = setInterval(() => {
      state.timelineIdx = (state.timelineIdx + 1) % snaps.length;
      document.getElementById('timelineSlider').value = state.timelineIdx;
      updateTimelineLabel();
      renderD3WorldMap();
    }, 1400);
  });

  // Tab 02: Daily View Mode (3-Track vs Country Vertical Chronicle)
  document.getElementById('dailyViewModeGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    setDailyViewMode(btn.dataset.mode);
  });

  document.getElementById('chronicleSearchInput').addEventListener('input', renderChronicleSidebar);
  document.getElementById('chronicleTrackFilter').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.chronicleTrack = btn.dataset.ctrack;
    document.querySelectorAll('#chronicleTrackFilter .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderChronicleTimeline();
  });
  document.getElementById('chronicleOrderGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.chronicleOrder = btn.dataset.corder;
    document.querySelectorAll('#chronicleOrderGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderChronicleTimeline();
  });

  // Tab 02: Daily Date Select & Copy
  document.getElementById('dailyDateSelect').addEventListener('change', (e) => loadDailyDate(e.target.value));
  document.getElementById('copyDailyMdBtn').addEventListener('click', copyDailyMarkdown);

  // Tab 03: VIP Role Filter
  document.getElementById('vipFilterGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.vipFilter = btn.dataset.vfilter;
    document.querySelectorAll('#vipFilterGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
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
  ['countrySearchInput', 'countryContinentSelect', 'countryPlatformSelect', 'countryAgeSelect'].forEach((id) => {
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

// ==================== TAB 01: D3 NATURAL EARTH MAP ====================
function setupTimelineSlider() {
  const snaps = state.mapTimeseries?.snapshots || [];
  const slider = document.getElementById('timelineSlider');
  slider.min = 0;
  slider.max = Math.max(0, snaps.length - 1);
  slider.value = state.timelineIdx;
  updateTimelineLabel();
}

function updateTimelineLabel() {
  const snaps = state.mapTimeseries?.snapshots || [];
  document.getElementById('timelineLabel').textContent = snaps[state.timelineIdx]?.label || '-';
}

function renderD3WorldMap() {
  const wrap = document.getElementById('d3MapWrap');
  const tip = document.getElementById('mapTooltip');
  wrap.querySelectorAll('svg').forEach((el) => el.remove());

  const meta = LAYER_META[state.mapLayer] || LAYER_META.opportunity;
  const snap = state.mapTimeseries?.snapshots?.[state.timelineIdx] || state.mapTimeseries?.snapshots?.[0];

  const matchingCountries = state.countries.filter((c) => state.mapPlatform === 'ALL' || (c.target_platforms || []).includes(state.mapPlatform));
  const totalLegacy = matchingCountries.reduce((s, c) => s + (c.total_legacy_count || 0), 0);
  document.getElementById('mapTitle').textContent =
    `${meta.title}${state.mapPlatform !== 'ALL' ? ` · ${state.mapPlatform}` : ''}`;
  document.getElementById('mapQuickStats').textContent =
    `${matchingCountries.length}개국 · 노후기단 ${totalLegacy.toLocaleString()}대`;

  // Dynamically fit map SVG to the EXACT container dimensions & populated 7 continents (zero dead Antarctic space!)
  const rect = wrap.getBoundingClientRect();
  const w = Math.max(960, Math.round(rect.width || 1100));
  const h = Math.max(540, Math.round(rect.height || 640));
  const projection = d3.geoNaturalEarth1().fitExtent([[18, 14], [w - 18, h - 14]], state.geo);
  const path = d3.geoPath(projection);

  const svg = d3.select(wrap).insert('svg', ':first-child')
    .attr('viewBox', `0 0 ${w} ${h}`)
    .attr('preserveAspectRatio', 'xMidYMid meet');
  const g = svg.append('g');

  const zoom = d3.zoom().scaleExtent([1, 6]).on('zoom', (ev) => g.attr('transform', ev.transform));
  svg.call(zoom);
  state.d3Svg = svg;
  state.d3Zoom = zoom;

  g.append('path').datum(d3.geoGraticule10()).attr('class', 'map-graticule').attr('d', path);

  const pal = MAP_PALETTES[state.mapPalette] || MAP_PALETTES.alert;
  const palGroup = document.getElementById('mapPaletteGroup');
  if (palGroup) palGroup.style.display = state.mapLayer === 'stage' ? 'none' : 'inline-flex';
  renderMapLegend(state.mapLayer, pal);

  g.selectAll('path.map-country')
    .data(state.geo.features)
    .join('path')
    .attr('class', (d) => {
      const iso = d.properties.iso3 || d.id;
      const c = state.countryByIso[iso];
      const isActive = c && (state.mapPlatform === 'ALL' || (c.target_platforms || []).includes(state.mapPlatform));
      return `map-country${isActive ? ' active-target' : ''}${iso === state.selectedIso ? ' selected' : ''}`;
    })
    .attr('d', path)
    .attr('fill', (d) => {
      const iso = d.properties.iso3 || d.id;
      const c = state.countryByIso[iso];
      if (!c) return pal.land;
      if (state.mapPlatform !== 'ALL' && !(c.target_platforms || []).includes(state.mapPlatform)) return pal.land;
      return getCountryFactDisplay(c, state.mapLayer).fill;
    })
    .on('mousemove', (ev, d) => {
      const iso = d.properties.iso3 || d.id;
      const c = state.countryByIso[iso];
      const rect = wrap.getBoundingClientRect();
      tip.style.left = Math.min(rect.width - 210, Math.max(8, ev.clientX - rect.left + 14)) + 'px';
      tip.style.top = Math.max(8, ev.clientY - rect.top - 12) + 'px';
      tip.style.opacity = '1';
      if (c) {
        const fact = getCountryFactDisplay(c, state.mapLayer);
        tip.innerHTML = `<strong>${esc(c.name_ko)} (${iso})</strong> · ${esc(fact.full)}<br/>${esc((c.target_platforms || []).join(' / '))} · ${c.total_legacy_count}대(${c.avg_fleet_age}년) · $${c.budget_usd_b}B`;
      } else {
        tip.innerHTML = `${esc(d.properties.displayName || iso)}`;
      }
    })
    .on('mouseleave', () => { tip.style.opacity = '0'; })
    .on('click', (_, d) => {
      const iso = d.properties.iso3 || d.id;
      if (state.countryByIso[iso]) {
        state.selectedIso = iso;
        g.selectAll('path.map-country').classed('selected', (f) => (f.properties.iso3 || f.id) === iso);
        renderCountrySpec(iso, 'countryDrawer');
      }
    });

  // Competitor Pins (Amber)
  const compPins = (state.mapTimeseries?.competitor_pins || []).filter((p) =>
    state.mapPlatform === 'ALL' || (state.countryByIso[p.iso3]?.target_platforms || []).includes(state.mapPlatform)
  );
  document.getElementById('compPinCount').textContent = compPins.length;

  for (const p of compPins) {
    const xy = projection(p.coords);
    if (!xy) continue;
    g.append('circle')
      .attr('cx', xy[0] + 4.5).attr('cy', xy[1] - 4.5).attr('r', 4.3)
      .attr('fill', pal.comp).attr('stroke', '#fff').attr('stroke-width', 1.2)
      .style('cursor', 'pointer')
      .on('click', () => { state.selectedIso = p.iso3; renderCountrySpec(p.iso3, 'countryDrawer'); });
  }

  // VIP Pins (Filtered by Explicit VIP Role!)
  const vipPins = state.mapVipRole === 'OFF' ? [] : (state.mapTimeseries?.vip_pins || []).filter((p) => {
    const platOk = state.mapPlatform === 'ALL' || (state.countryByIso[p.iso3]?.target_platforms || []).includes(state.mapPlatform);
    const roleOk = state.mapVipRole === 'ALL' || (p.vip_roles || []).includes(state.mapVipRole);
    return platOk && roleOk;
  });
  document.getElementById('vipPinCount').textContent = vipPins.length;

  // Update footer pin legend dots to match active palette
  const dots = document.querySelectorAll('.pin-legend .pin-dot');
  if (dots[0]) dots[0].style.background = pal.vip;
  if (dots[1]) dots[1].style.background = pal.comp;

  for (const p of vipPins) {
    const xy = projection(p.coords);
    if (!xy) continue;
    const grp = g.append('g').style('cursor', 'pointer')
      .on('mousemove', (ev) => {
        const rect = wrap.getBoundingClientRect();
        tip.style.left = Math.min(rect.width - 230, Math.max(8, ev.clientX - rect.left + 14)) + 'px';
        tip.style.top = Math.max(8, ev.clientY - rect.top - 12) + 'px';
        tip.style.opacity = '1';
        tip.innerHTML = `<strong>VIP 접촉 · ${esc(p.name)}</strong> (${esc((p.vip_roles || []).join(', '))})<br/>${esc(p.latest_title)}`;
      })
      .on('mouseleave', () => { tip.style.opacity = '0'; })
      .on('click', () => { state.selectedIso = p.iso3; renderCountrySpec(p.iso3, 'countryDrawer'); });

    grp.append('circle').attr('cx', xy[0]).attr('cy', xy[1]).attr('r', 9.5)
      .attr('fill', 'none').attr('stroke', pal.vip).attr('stroke-width', 1.7).attr('opacity', 0.8);
    grp.append('circle').attr('cx', xy[0]).attr('cy', xy[1]).attr('r', 4.6)
      .attr('fill', pal.vip).attr('stroke', '#fff').attr('stroke-width', 1.3);
  }

  // Crisp Inline Fact Callout Pills on Map for Top 5 Nations under active fact metric
  const sorter = {
    stage: (a, b) => (b.stage_tier * 100 + b.total_legacy_count) - (a.stage_tier * 100 + a.total_legacy_count),
    age: (a, b) => b.avg_fleet_age - a.avg_fleet_age,
    volume: (a, b) => b.total_legacy_count - a.total_legacy_count,
    budget: (a, b) => b.budget_usd_b - a.budget_usd_b,
    activity: (a, b) => (b.signal_counts?.total || 0) - (a.signal_counts?.total || 0)
  }[state.mapLayer];

  const topCallouts = [...matchingCountries].sort(sorter).slice(0, 6);
  const placedBoxes = [];
  for (const c of topCallouts) {
    const xy = projection(c.coords);
    if (!xy) continue;
    const fact = getCountryFactDisplay(c, state.mapLayer);
    const label = `${c.name_ko.replace('(UAE)', '').replace('아랍에미리트', 'UAE')} · ${fact.short}`;
    const boxW = Math.max(58, label.length * 7.2 + 12);
    const boxH = 17;
    let bx = xy[0] - boxW / 2;
    let by = xy[1] + 10;
    // Prevent callout badge overlap (shift upward or right if colliding)
    for (const pb of placedBoxes) {
      if (bx < pb.x + pb.w + 4 && bx + boxW + 4 > pb.x && by < pb.y + pb.h + 4 && by + boxH + 4 > pb.y) {
        by = pb.y - boxH - 5;
      }
    }
    placedBoxes.push({ x: bx, y: by, w: boxW, h: boxH });
    const cg = g.append('g').attr('transform', `translate(${bx}, ${by})`).style('cursor', 'pointer')
      .on('click', () => { state.selectedIso = c.iso3; renderCountrySpec(c.iso3, 'countryDrawer'); });
    cg.append('rect').attr('class', 'map-callout-bg').attr('width', boxW).attr('height', boxH);
    cg.append('text').attr('class', 'map-callout-txt').attr('x', boxW / 2).attr('y', 11.8).attr('text-anchor', 'middle').text(label);
  }
}

// ==================== CLEAN STRUCTURED RIGHT COUNTRY SPEC SHEET ====================
function renderCountrySpec(iso3, containerId) {
  const c = state.countryByIso[iso3];
  const container = document.getElementById(containerId);
  if (!c || !container) return;

  const sparkId = `spark_${containerId}`;
  const fleetsRows = (c.fleets || []).map((f) => {
    const age = Math.max(0, 2026 - (f.delivery_year || 2026));
    const shortModel = f.model.length > 30 ? `${f.model.slice(0, 29)}…` : f.model;
    return `
      <tr>
        <td><strong>${esc(shortModel)}</strong></td>
        <td class="num">${f.count}대 · ${age}년</td>
        <td class="num" style="color:#1D4ED8">${esc((f.replacement_kai || []).slice(0, 2).join('/'))}</td>
        <td class="num" style="color:#64748B">${esc((f.expected_window || '').replace(/^(\d{4})-20(\d{2})$/, '$1-$2'))}</td>
      </tr>`;
  }).join('');

  // Filter signals by VIP role if a specific VIP role is active on map
  let signals = c.recent_signals || [];
  if (containerId === 'countryDrawer' && state.mapVipRole !== 'ALL' && state.mapVipRole !== 'OFF') {
    const vipMatched = signals.filter((s) => s.track === 'C' && (s.vip_roles || []).includes(state.mapVipRole));
    if (vipMatched.length) signals = vipMatched;
  }

  const signalsHtml = signals.length
    ? `<div class="mini-timeline">${signals.slice(0, 6).map((s) => {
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
    }).join('')}</div>`
    : '<div class="muted-sm">최근 수집 기간 내 보도 없음</div>';

  const cagrColor = (c.budget_5y_cagr || 0) >= 0 ? '#047857' : '#BE123C';
  const compactWindow = (c.expected_window || '-').replace(/^(\d{4})-20(\d{2})$/, '$1-$2');
  const stageColor = STAGE_COLORS[c.stage_tier || 2]?.color || '#1D4ED8';

  container.innerHTML = `
    <div class="spec-head">
      <div>
        <div class="spec-country-name">${esc(c.name_ko)} <span class="mono" style="font-size:12px;color:#64748B">${c.iso3}</span></div>
        <div class="spec-country-sub">${esc(CONTINENT_KO[c.continent] || c.continent)} · ${esc(c.procurement_stage || c.kai_status)}</div>
      </div>
      <div class="spec-score-box" style="background:${stageColor}">
        <div class="spec-score-num" style="font-size:13px">${esc(c.stage_label || c.kai_status)}</div>
        <div class="spec-score-lbl">사업 단계</div>
      </div>
    </div>

    <div class="spec-kpi-4">
      <div class="sk-cell">
        <div class="sk-k">노후 기단</div>
        <div class="sk-v">${c.total_legacy_count}대</div>
      </div>
      <div class="sk-cell">
        <div class="sk-k">평균 기령</div>
        <div class="sk-v">${c.avg_fleet_age}년</div>
      </div>
      <div class="sk-cell">
        <div class="sk-k">국방예산</div>
        <div class="sk-v">$${c.budget_usd_b}B</div>
        <div class="sk-sub" style="color:${cagrColor}">${c.budget_5y_cagr >= 0 ? '+' : ''}${c.budget_5y_cagr}%</div>
      </div>
      <div class="sk-cell">
        <div class="sk-k">예상 소요</div>
        <div class="sk-v">${esc(compactWindow)}</div>
      </div>
    </div>

    <div class="spec-kv">
      <div class="kv-row">
        <span class="kv-k">대체 기종</span>
        <span class="kv-v" style="color:#1D4ED8">${esc((c.target_platforms || []).join(' · '))}</span>
      </div>
      <div class="kv-row">
        <span class="kv-k">주요 경쟁</span>
        <span class="kv-v">${esc((c.competitors || []).slice(0, 4).join(' · '))}</span>
      </div>
      <div class="kv-row">
        <span class="kv-k">핵심 포인트</span>
        <span class="kv-v wrap">${esc(c.g2g_note)}</span>
      </div>
    </div>

    <div class="spec-sec-head">
      <span>보유 노후 기단</span>
      <button class="btn-ghost btn-xs" data-copy-iso="${c.iso3}" type="button">요약 복사</button>
    </div>
    <table class="fleet-table">
      <thead><tr><th>보유 기종</th><th style="text-align:right">수량·기령</th><th style="text-align:right">대체 후보</th><th style="text-align:right">예상시기</th></tr></thead>
      <tbody>${fleetsRows}</tbody>
    </table>

    <div class="spec-sec-head">
      <span>국방예산 추이 ($B)</span>
      <span class="muted-sm">GDP ${c.budget_gdp_pct ?? '-'}%</span>
    </div>
    <div id="${sparkId}" class="sparkline-box"></div>

    <div class="spec-sec-head">
      <span>뉴스 연혁 타임라인 (${c.signal_counts.total}건)</span>
      <button class="btn-ghost btn-xs" data-open-chronicle="${c.iso3}" type="button">전체 연혁 보기</button>
    </div>
    ${signalsHtml}
  `;

  const copyBtn = container.querySelector('[data-copy-iso]');
  if (copyBtn) copyBtn.addEventListener('click', () => copyCountryReport(c));
  const chronBtn = container.querySelector('[data-open-chronicle]');
  if (chronBtn) {
    chronBtn.addEventListener('click', () => openCountryChronicle(c.iso3));
  }

  const hist = c.budget_history || [];
  if (hist.length > 0) {
    const ch = echarts.init(document.getElementById(sparkId));
    charts[sparkId] = ch;
    ch.setOption({
      grid: { top: 10, right: 8, bottom: 20, left: 38 },
      tooltip: { trigger: 'axis', valueFormatter: (v) => `$${v}B` },
      xAxis: { type: 'category', data: hist.map((h) => h.year), axisLabel: { fontSize: 10, color: '#64748B' }, axisLine: { show: false }, axisTick: { show: false } },
      yAxis: { type: 'value', axisLabel: { fontSize: 9.5, color: '#64748B', formatter: '${value}B' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
      series: [{ type: 'bar', data: hist.map((h) => h.usd_b), itemStyle: { color: '#2563EB', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 22 }]
    });
  }
}

function copyCountryReport(c) {
  const fleets = (c.fleets || []).map((f) => `- ${f.model}: ${f.count}대 (${f.delivery_year}년 도입, 예상 ${f.expected_window}) -> ${(f.replacement_kai || []).join('/')}`).join('\n');
  const md = [
    `## ${c.name_ko} (${c.iso3}) — KAI 수출시장 프로파일`,
    `- 권역/상태: ${CONTINENT_KO[c.continent]} / ${c.kai_status} (기회 ${c.opportunity_score}점)`,
    `- 대체 기종: ${(c.target_platforms || []).join(', ')} | 경쟁: ${(c.competitors || []).join(', ')}`,
    `- 노후 기단: ${c.total_legacy_count}대 (평균 ${c.avg_fleet_age}년) | 예상소요: ${c.expected_window}`,
    `- 국방예산: $${c.budget_usd_b}B (GDP ${c.budget_gdp_pct}%, 5Y ${c.budget_5y_cagr >= 0 ? '+' : ''}${c.budget_5y_cagr}%)`,
    `- 핵심 포인트: ${c.g2g_note}`,
    '',
    fleets
  ].join('\n');
  navigator.clipboard?.writeText(md).then(() => showToast(`${c.name_ko} 요약 복사 완료`));
}

// ==================== TAB 02: 3-COLUMN BOARD WITH LEFT 1-SECOND VISUAL STAMPS ====================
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
  const role = it.vip_roles?.[0] || '정상';
  const shortRole = role.replace('대통령·정상', '정상');
  const plat = it.target_platforms?.[0] || 'KAI';
  return `<div class="vstamp ${it.is_defense_agenda ? 'st-vip-def' : 'st-vip-non'}">${SVG_G2G}<div class="vstamp-main">${it.is_defense_agenda ? 'G2G 방산' : 'G2G 외교'}</div><div class="vstamp-sub">${esc(shortRole)} · ${esc(plat)}</div></div>`;
}

function renderStampCardHtml(it, trackKey) {
  const bars = Array.from({ length: 5 }, (_, i) => `<i class="${i < (it.impact_score || 3) ? 'on' : ''}"></i>`).join('');
  return `
    <a class="vcard" href="${esc(it.url)}" target="_blank" rel="noopener">
      ${buildLeftStamp(it, trackKey)}
      <div class="vbody">
        <div class="vmeta">
          <span class="vcountry">${esc(it.country_name_ko)}</span>
          <span class="vmeter">${bars}</span>
        </div>
        <div class="vtitle">${esc(it.title_ko || it.title)}</div>
        <div class="vverdict">${esc(it.kai_implication)}</div>
      </div>
    </a>`;
}

function renderDateList() {
  const sel = document.getElementById('dailyDateSelect');
  const dates = state.briefingsIndex?.dates || [];
  sel.innerHTML = dates.map((d) => `
    <option value="${d.date}" ${d.date === state.currentDailyDate ? 'selected' : ''}>
      ${d.date} (${d.track_a + d.track_b + d.track_c}건)
    </option>`).join('');
}

async function loadDailyDate(dateStr) {
  if (!state.dailyCache[dateStr]) {
    state.dailyCache[dateStr] = await fetchJson(`./data/daily/${dateStr}.json`);
  }
  state.currentDailyDate = dateStr;
  try { history.replaceState(null, '', `#${dateStr}`); } catch {}
  renderDateList();
  renderDailyView();
}

function renderDailyView() {
  const d = state.dailyCache[state.currentDailyDate];
  if (!d) return;

  const isGemini = (d.ai_mode || '').startsWith('gemini');
  document.getElementById('dailyEnginePill').textContent = isGemini ? 'Gemini 3 Flash' : 'OSINT 엔진';
  document.getElementById('dailyScanStat').textContent = `원문 ${d.stats?.raw_scanned || 0}건 중 핵심 ${(d.stats?.track_a || 0) + (d.stats?.track_b || 0) + (d.stats?.track_c || 0)}건`;

  const container = document.getElementById('dailyTracksContainer');
  const sections = [
    { key: 'A', cls: 'track-a', title: 'Track A · 우리기종 & 직접수요', sub: '좌측 = KAI 기종', items: (d.tracks?.A_kai_direct || []).slice(0, 5) },
    { key: 'B', cls: 'track-b', title: 'Track B · 해외 경쟁기종 체급 매칭', sub: '좌측 = 경쟁 체급', items: (d.tracks?.B_competitors || []).slice(0, 5) },
    { key: 'C', cls: 'track-c', title: 'Track C · VIP · G2G 외교', sub: '좌측 = 방산/비방산', items: (d.tracks?.C_vip_diplomacy || []).slice(0, 5) }
  ];

  container.innerHTML = sections.map((sec) => `
    <section class="track-panel ${sec.cls}">
      <div class="track-head">
        <h3>${sec.title}</h3>
        <span>${sec.sub} · ${sec.items.length}건</span>
      </div>
      ${sec.items.length ? sec.items.map((it) => renderStampCardHtml(it, sec.key)).join('') : '<div class="muted-sm">선별된 기사 없음</div>'}
    </section>`).join('');

  const isos = d.stats?.top_countries || [];
  const linkedEl = document.getElementById('dailyLinkedCountries');
  linkedEl.innerHTML = isos.slice(0, 9).map((iso) => {
    const c = state.countryByIso[iso];
    if (!c) return '';
    return `<button class="country-jump-pill" data-jump-iso="${iso}" type="button">${esc(c.name_ko)}<span class="sc">${c.opportunity_score}</span></button>`;
  }).join('');

  linkedEl.querySelectorAll('[data-jump-iso]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedIso = btn.dataset.jumpIso;
      switchTab('map');
      renderD3WorldMap();
      renderCountrySpec(state.selectedIso, 'countryDrawer');
    });
  });
}

// ==================== TAB 02: VERTICAL COUNTRY NEWS CHRONICLE (세로 연혁 타임라인) ====================
function setDailyViewMode(mode) {
  state.dailyViewMode = mode;
  document.querySelectorAll('#dailyViewModeGroup .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  document.getElementById('dailyTracksContainer').style.display = mode === 'tracks' ? 'grid' : 'none';
  document.getElementById('countryChronicleView').style.display = mode === 'chronicle' ? 'grid' : 'none';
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
        <div>
          <span class="cc-name">${esc(c.name_ko)}</span>
          <span class="cc-sub">${esc(c.stage_label || c.kai_status)} · ${(c.target_platforms || []).slice(0, 2).join('/')}</span>
        </div>
        <span class="cc-count ${cnt === 0 ? 'zero' : ''}">${cnt}</span>
      </button>`;
  }).join('');

  el.querySelectorAll('.cc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.chronicleIso = btn.dataset.ciso;
      renderChronicleSidebar();
      renderChronicleTimeline();
    });
  });
}

function formatDateGap(prevIso, curIso) {
  const t1 = Date.parse(prevIso);
  const t2 = Date.parse(curIso);
  if (Number.isNaN(t1) || Number.isNaN(t2)) return '';
  const diffDays = Math.abs(Math.round((t2 - t1) / (1000 * 60 * 60 * 24)));
  if (diffDays === 0) return '같은 날';
  if (diffDays >= 30) return `${Math.round(diffDays / 30)}개월 간격`;
  return `${diffDays}일 간격`;
}

function renderChronicleTimeline() {
  const c = state.countryByIso[state.chronicleIso];
  if (!c) return;

  const stageColor = STAGE_COLORS[c.stage_tier || 2]?.color || '#1D4ED8';
  document.getElementById('chronicleHead').innerHTML = `
    <div>
      <div class="ch-title">${esc(c.name_ko)} <span class="mono" style="font-size:13px;color:#64748B">${c.iso3}</span>
        <span class="tag" style="background:${stageColor};color:#fff;margin-left:8px;vertical-align:middle">${esc(c.stage_label || c.kai_status)}</span>
      </div>
      <div class="muted-sm" style="margin-top:3px">${esc(c.g2g_note)}</div>
    </div>
    <div class="ch-stats">
      <span>대체기종 <strong>${esc((c.target_platforms || []).join('·'))}</strong></span>
      <span>노후기단 <strong>${c.total_legacy_count}대 (${c.avg_fleet_age}년)</strong></span>
      <span>국방예산 <strong>$${c.budget_usd_b}B</strong></span>
      <span>예상소요 <strong>${esc(c.expected_window)}</strong></span>
    </div>
  `;

  let items = [...(c.recent_signals || [])];
  if (state.chronicleTrack !== 'ALL') {
    items = items.filter((x) => x.track === state.chronicleTrack);
  }
  items.sort((a, b) => {
    const da = Date.parse(a.published_at || a.briefing_date || 0);
    const db = Date.parse(b.published_at || b.briefing_date || 0);
    return state.chronicleOrder === 'asc' ? da - db : db - da;
  });

  const tlEl = document.getElementById('chronicleTimeline');
  if (!items.length) {
    tlEl.innerHTML = '<div class="empty-state" style="padding:40px 0">아직 누적된 뉴스 연혁이 없습니다. 매일 GitHub Actions 자동 수집이 쌓이면 이 국가의 시계열 추이가 연혁처럼 자동으로 이어집니다.</div>';
    return;
  }

  tlEl.innerHTML = items.map((it, idx) => {
    const dtRaw = it.published_at || it.briefing_date || '';
    const dtLabel = dtRaw.slice(0, 10).replace(/-/g, '.');
    const prevRaw = idx > 0 ? (items[idx - 1].published_at || items[idx - 1].briefing_date || '') : null;
    const gap = prevRaw ? formatDateGap(prevRaw, dtRaw) : (state.chronicleOrder === 'desc' ? '최신' : '시작');
    const nodeCls = it.track === 'A' ? 'a' : it.track === 'B' ? 'b' : 'c';
    const bars = Array.from({ length: 5 }, (_, i) => `<i class="${i < (it.impact_score || 3) ? 'on' : ''}"></i>`).join('');

    return `
      <div class="vt-row">
        <div class="vt-date">${dtLabel}<span class="vt-gap">${esc(gap)}</span></div>
        <span class="vt-node ${nodeCls}"></span>
        <a class="vt-card" href="${esc(it.url)}" target="_blank" rel="noopener">
          ${buildLeftStamp(it, it.track)}
          <div class="vbody">
            <div class="vmeta">
              <span class="vcountry">${esc(it.source || '')} · ${esc(it.signal_type || '')}</span>
              <span class="vmeter">${bars}</span>
            </div>
            <div class="vtitle">${esc(it.title_ko || it.title)}</div>
            <div class="vverdict" style="-webkit-line-clamp:2">${esc(it.kai_implication)}</div>
          </div>
        </a>
      </div>`;
  }).join('');
}

function copyDailyMarkdown() {
  const d = state.dailyCache[state.currentDailyDate];
  if (!d) return;
  const fmt = (arr) => arr.map((x, i) => `${i + 1}. [${x.country_name_ko}] ${x.title_ko || x.title} — ${x.kai_implication}`).join('\n');
  const md = [
    `# K-Aero 데일리 브리핑 (${d.date})`,
    '## 1. 우리기종 & 직접수요', fmt(d.tracks?.A_kai_direct || []),
    '## 2. 경쟁기종 & 시장판도', fmt(d.tracks?.B_competitors || []),
    '## 3. VIP · G2G 외교', fmt(d.tracks?.C_vip_diplomacy || [])
  ].join('\n\n');
  navigator.clipboard?.writeText(md).then(() => showToast(`${d.date} 브리핑 복사 완료`));
}

// ==================== TAB 03: VIP & AIRSHOW TRACKER ====================
function renderVipMatrixChart() {
  const chart = getChart('vipMatrixChart');
  if (!chart || !state.vipTracker) return;

  const pts = state.vipTracker.matrix || [];
  const topLabelIsos = new Set([...pts].sort((a, b) => (b.opportunity_score + b.kr_vip_count * 15) - (a.opportunity_score + a.kr_vip_count * 15)).slice(0, 14).map((m) => m.iso3));

  chart.setOption({
    grid: { top: 36, right: 28, bottom: 42, left: 52 },
    tooltip: {
      formatter: (p) => {
        const d = p.data;
        return `<b>${esc(d.name_ko)} (${d.iso3})</b><br/>외교 모멘텀 ${d.value[0]} · 노후화 ${d.value[1]}<br/>기회 ${d.opportunity_score}점 · ${(d.target_platforms || []).join(', ')}`;
      }
    },
    xAxis: { name: '외교·G2G 모멘텀', nameLocation: 'middle', nameGap: 25, min: 0, max: 105, splitLine: { lineStyle: { type: 'dashed', color: '#E2E8F0' } } },
    yAxis: { name: '기단 노후화 압력', min: 0, max: 108, splitLine: { lineStyle: { type: 'dashed', color: '#E2E8F0' } } },
    series: [{
      type: 'scatter',
      symbolSize: (val, params) => Math.max(11, (params.data.opportunity_score || 40) * 0.3),
      label: { show: true, formatter: (p) => (topLabelIsos.has(p.data.iso3) ? p.data.name_ko : ''), position: 'top', fontSize: 11, fontWeight: 600, color: '#0F172A' },
      labelLayout: { hideOverlap: true, moveOverlap: 'shiftY' },
      emphasis: { label: { show: true, formatter: (p) => p.data.name_ko, fontWeight: 800 } },
      markLine: { silent: true, lineStyle: { color: '#94A3B8', type: 'dashed' }, data: [{ xAxis: 50, label: { show: false } }, { yAxis: 55, label: { show: false } }] },
      data: pts.map((m) => ({
        ...m,
        value: [m.diplomatic_score, m.aging_score],
        itemStyle: { color: m.diplomatic_score >= 50 && m.aging_score >= 55 ? '#F43F5E' : m.kr_vip_count > 0 ? '#0F766E' : '#2563EB' }
      }))
    }]
  });

  chart.off('click');
  chart.on('click', (p) => {
    if (p.data?.iso3) {
      state.selectedIso = p.data.iso3;
      switchTab('map');
      renderD3WorldMap();
      renderCountrySpec(state.selectedIso, 'countryDrawer');
    }
  });
}

function renderAirshows() {
  const el = document.getElementById('airshowList');
  const today = new Date();
  el.innerHTML = state.airshows.map((ev) => {
    const diffDays = Math.ceil((new Date(ev.start_date) - today) / (1000 * 60 * 60 * 24));
    const dday = diffDays > 0 ? `D-${diffDays}` : (diffDays >= -7 ? '진행 중' : '종료');
    return `
      <div class="airshow-item">
        <div class="airshow-top">
          <strong>${esc(ev.name)}</strong>
          <span class="dday-badge">${dday}</span>
        </div>
        <div class="muted-sm" style="margin-top:2px">${ev.start_date} ~ ${ev.end_date} · ${esc(ev.location)} · ${(ev.focus_platforms || []).join('/')}</div>
        <div style="font-size:11.5px;color:#334155;margin-top:4px">${esc(ev.vip_opportunity)}</div>
      </div>`;
  }).join('');
}

function renderVipFeed() {
  const el = document.getElementById('vipTimelineList');
  let events = state.vipTracker?.events || [];
  if (state.vipFilter === 'DEFENSE') events = events.filter((e) => e.is_defense_agenda);
  else if (state.vipFilter === 'NON_DEFENSE') events = events.filter((e) => !e.is_defense_agenda);
  else if (state.vipFilter !== 'ALL') events = events.filter((e) => (e.vip_roles || []).includes(state.vipFilter));

  el.innerHTML = events.length
    ? events.map((it) => renderStampCardHtml(it, 'C')).join('')
    : '<div class="muted-sm" style="padding:16px 0">해당 VIP 직함 조건의 최근 동향이 없습니다.</div>';
}

// ==================== TAB 04: 6-METRIC ANALYSIS ====================
function renderLabCharts() {
  const filtered = state.countries.filter((c) =>
    c.total_legacy_count > 0 && (state.labPlatform === 'ALL' || (c.target_platforms || []).includes(state.labPlatform))
  );

  const bubble = getChart('labBubbleChart');
  if (bubble) {
    const platColors = { 'FA-50': '#1D4ED8', 'KF-21': '#312E81', 'KUH': '#047857', 'LAH': '#6D28D9' };
    const topBubbleIsos = new Set([...filtered].sort((a, b) => b.opportunity_score - a.opportunity_score).slice(0, 14).map((c) => c.iso3));
    bubble.setOption({
      grid: { top: 38, right: 26, bottom: 42, left: 54 },
      tooltip: {
        formatter: (p) => {
          const c = p.data.country;
          return `<b>${esc(c.name_ko)}</b> (${esc(CONTINENT_KO[c.continent])})<br/>평균 ${c.avg_fleet_age}년 · ${c.total_legacy_count}대 · $${c.budget_usd_b}B<br/>대체: ${(c.target_platforms || []).join(', ')}`;
        }
      },
      xAxis: { name: '평균 기령 (년)', nameLocation: 'middle', nameGap: 25, min: 15, max: 56, splitLine: { lineStyle: { type: 'dashed', color: '#E2E8F0' } } },
      yAxis: { name: '국방예산 ($B)', type: 'log', min: 0.4, max: 2500, splitLine: { lineStyle: { type: 'dashed', color: '#E2E8F0' } } },
      series: [{
        type: 'scatter',
        label: { show: true, formatter: (p) => (topBubbleIsos.has(p.data.country.iso3) ? p.data.country.name_ko : ''), position: 'top', fontSize: 10.5, fontWeight: 600 },
        labelLayout: { hideOverlap: true, moveOverlap: 'shiftY' },
        emphasis: { label: { show: true, formatter: (p) => p.data.country.name_ko, fontWeight: 800 } },
        symbolSize: (val) => Math.max(12, Math.min(44, Math.sqrt(val[2]) * 2.9)),
        data: filtered.map((c) => ({
          value: [c.avg_fleet_age, Math.max(0.5, c.budget_usd_b || 1), c.total_legacy_count],
          country: c,
          itemStyle: { color: platColors[c.target_platforms?.[0]] || '#1D4ED8', opacity: 0.85 }
        }))
      }]
    }, true);
  }

  const wave = getChart('labWaveChart');
  if (wave && state.weeklyInsights) {
    const years = state.weeklyInsights.replacement_wave_years || [];
    const pw = state.weeklyInsights.platform_wave || {};
    const plats = state.labPlatform === 'ALL' ? ['FA-50', 'KF-21', 'KUH', 'LAH'] : [state.labPlatform];
    const colors = { 'FA-50': '#1D4ED8', 'KF-21': '#312E81', 'KUH': '#047857', 'LAH': '#6D28D9' };
    wave.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 4 },
      grid: { top: 38, right: 18, bottom: 30, left: 48 },
      xAxis: { type: 'category', data: years },
      yAxis: { type: 'value', name: '추정 대수' },
      series: plats.map((p) => ({ name: p, type: 'bar', stack: 'wave', itemStyle: { color: colors[p] }, data: years.map((y) => Math.round(pw[p]?.[y] || 0)) }))
    }, true);
  }

  const contChart = getChart('labContinentChart');
  if (contChart && state.weeklyInsights) {
    const conts = state.weeklyInsights.continents || [];
    contChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { top: 4 },
      grid: { top: 38, right: 46, bottom: 52, left: 50 },
      xAxis: { type: 'category', data: conts.map((c) => CONTINENT_KO[c.continent] || c.continent), axisLabel: { interval: 0, rotate: 20, fontSize: 11 } },
      yAxis: [{ type: 'value', name: '노후(대)' }, { type: 'value', name: '기회점수', max: 100 }],
      series: [
        { name: '노후 기단(대)', type: 'bar', data: conts.map((c) => c.legacy_aircraft), itemStyle: { color: '#3B82F6', borderRadius: [4, 4, 0, 0] } },
        { name: '평균 기회점수', type: 'line', yAxisIndex: 1, data: conts.map((c) => c.avg_opp), itemStyle: { color: '#F43F5E' }, lineStyle: { width: 2.5 } }
      ]
    }, true);
  }
}

function renderCompetitorBoard() {
  const el = document.getElementById('competitorBoardList');
  const board = state.weeklyInsights?.competitor_board || [];
  el.innerHTML = board.length
    ? board.map((cb) => {
      const tier = COMP_CLASS_MAP[cb.name]?.tier || '경쟁기종';
      return `
        <div class="comp-card">
          <div class="comp-card-head">
            <h4>${esc(cb.name)} <span class="tag tag-vip" style="margin-left:4px">${esc(tier)}</span></h4>
            <span class="mono" style="font-size:12px;font-weight:700;color:#BE123C">${cb.mentions}건</span>
          </div>
          <div class="muted-sm">${esc((cb.countries || []).slice(0, 4).join(' · '))}</div>
          ${(cb.items || []).slice(0, 2).map((it) => `
            <a class="comp-news-link" href="${esc(it.url)}" target="_blank" rel="noopener">[${esc(it.country)}] ${esc(it.title)}</a>
          `).join('')}
        </div>`;
    }).join('')
    : '<div class="muted-sm">수집된 경쟁기종 보도 없음</div>';
}

// ==================== TAB 05: COUNTRY DIRECTORY ====================
function getFilteredDirectory() {
  const q = (document.getElementById('countrySearchInput').value || '').toLowerCase().trim();
  const cont = document.getElementById('countryContinentSelect').value;
  const plat = document.getElementById('countryPlatformSelect').value;
  const minAge = Number(document.getElementById('countryAgeSelect').value || 0);

  const rows = state.countries.filter((c) => {
    if (cont !== 'ALL' && c.continent !== cont) return false;
    if (plat !== 'ALL' && !(c.target_platforms || []).includes(plat)) return false;
    if (c.avg_fleet_age < minAge) return false;
    if (q) {
      const hay = `${c.name_ko} ${c.name_en} ${c.iso3} ${(c.competitors || []).join(' ')} ${(c.fleets || []).map((f) => f.model).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  rows.sort((a, b) => {
    const va = a[state.dirSortKey];
    const vb = b[state.dirSortKey];
    if (typeof va === 'number' && typeof vb === 'number') return state.dirSortAsc ? va - vb : vb - va;
    return state.dirSortAsc ? String(va || '').localeCompare(String(vb || '')) : String(vb || '').localeCompare(String(va || ''));
  });
  return rows;
}

function renderDirectoryTable() {
  const rows = getFilteredDirectory();
  const tbody = document.getElementById('countriesTableBody');

  tbody.innerHTML = rows.map((c) => `
    <tr data-iso="${c.iso3}" class="${c.iso3 === state.selectedDirIso ? 'selected' : ''}">
      <td><strong>${esc(c.name_ko)}</strong> <span class="muted-sm">${c.iso3}</span></td>
      <td>${esc(CONTINENT_KO[c.continent] || c.continent)}</td>
      <td style="color:#1D4ED8;font-weight:700">${esc((c.target_platforms || []).slice(0, 3).join(' · '))}</td>
      <td>${esc(c.fleets?.[0]?.model || '-')}</td>
      <td class="num">${c.total_legacy_count}대</td>
      <td class="num"><strong>${c.avg_fleet_age}년</strong></td>
      <td class="num">$${c.budget_usd_b}B</td>
      <td style="white-space:nowrap">${esc(c.expected_window)}</td>
      <td class="num"><strong style="color:${c.opportunity_score >= 70 ? '#1D4ED8' : '#0F172A'}">${c.opportunity_score}</strong></td>
    </tr>`).join('');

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
  const headers = ['국가명', 'ISO3', '권역', '상태', '대체KAI기종', '주요보유기종', '수량', '평균기령(년)', '국방예산($B)', '5년CAGR(%)', '예상소요시기', '기회점수'];
  const csvRows = [
    headers.join(','),
    ...rows.map((c) => [
      `"${c.name_ko}"`, c.iso3, `"${CONTINENT_KO[c.continent]}"`, `"${c.kai_status}"`,
      `"${(c.target_platforms || []).join('/')}"`, `"${(c.fleets || []).map((f) => f.model).join(' / ')}"`,
      c.total_legacy_count, c.avg_fleet_age, c.budget_usd_b, c.budget_5y_cagr, `"${c.expected_window}"`, c.opportunity_score
    ].join(','))
  ];
  const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KAI_Export_Market_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`CSV (${rows.length}개국) 다운로드 완료`);
}

document.addEventListener('DOMContentLoaded', init);
