// K-Aero Market Desk — 5-Tab Aerospace Export Intelligence Dashboard (Vanilla JS + ECharts 5)

const CONTINENT_VIEWS = {
  'Global': { center: [18, 16], zoom: 1.18 },
  'APAC': { center: [108, 16], zoom: 3.1 },
  'MENA': { center: [32, 26], zoom: 3.4 },
  'Europe': { center: [17, 50], zoom: 4.0 },
  'Latin America': { center: [-68, -14], zoom: 2.5 },
  'Africa': { center: [20, 0], zoom: 2.6 },
  'North America': { center: [-98, 44], zoom: 2.5 },
  'Oceania': { center: [142, -26], zoom: 3.4 }
};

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
  opportunity: { title: '글로벌 7대륙 종합 수출기회 히트맵', unit: '점', max: 100 },
  aging: { title: '글로벌 7대륙 노후 기단 압력 히트맵', unit: '점', max: 100 },
  news_heat: { title: '최근 글로벌 방산·조달 이슈 활성도 히트맵', unit: '점', max: 100 },
  budget_growth: { title: '글로벌 국방예산 5년 성장 모멘텀 히트맵', unit: '지수', max: 100 }
};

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
  mapLayer: 'opportunity',
  mapPlatform: 'ALL',
  mapContinent: 'Global',
  showVipPins: true,
  showCompPins: true,
  timelineIdx: 0,
  playTimer: null,
  selectedIso: null,

  dailyTrackFilter: 'ALL',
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
  setTimeout(() => el.classList.remove('show'), 2400);
}

async function fetchJson(path) {
  const res = await fetch(`${path}?v=${Date.now()}`);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

function getChart(domId) {
  const el = document.getElementById(domId);
  if (!el) return null;
  if (!charts[domId]) {
    charts[domId] = echarts.init(el);
  }
  return charts[domId];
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

    echarts.registerMap('world', geo);

    // Sync badge
    const latestDate = bIdx.latest_date || '-';
    const aiMode = bIdx.dates?.[0]?.ai_mode || 'rule-engine';
    document.getElementById('metaSyncBadge').textContent =
      `최신 갱신: ${latestDate} · ${aiMode.startsWith('gemini') ? 'Gemini AI' : 'OSINT 엔진'}`;

    setupEvents();
    renderMapKpis();
    setupTimelineSlider();
    renderWorldMap();

    // Auto-select top opportunity country in map drawer
    if (state.countries[0]) {
      renderCountryProfile(state.countries[0].iso3, 'countryDrawer');
    }

    // Load initial daily briefing (support #YYYY-MM-DD hash like ai-briefing-hub)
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

    window.addEventListener('resize', () => {
      Object.values(charts).forEach((ch) => ch && ch.resize());
    });
  } catch (err) {
    console.error(err);
    document.getElementById('metaSyncBadge').textContent = '데이터 로드 오류';
    showToast('데이터 로딩 실패: 로컬 HTTP 서버로 열어주세요.');
  }
}

// ==================== TAB & CONTROL EVENTS ====================
function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('.nav-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
  document.querySelectorAll('.tab-view').forEach((s) => s.classList.toggle('active', s.id === `tab-${tabId}`));

  setTimeout(() => {
    if (tabId === 'map') renderWorldMap();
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

  // Map Layer
  document.getElementById('mapLayerGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.mapLayer = btn.dataset.layer;
    document.querySelectorAll('#mapLayerGroup .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderWorldMap();
  });

  // Map Platform Filter
  document.getElementById('mapPlatformGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.mapPlatform = btn.dataset.platform;
    document.querySelectorAll('#mapPlatformGroup .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderWorldMap();
  });

  // 7-Continent Quick Zoom
  document.getElementById('continentZoomGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.mapContinent = btn.dataset.continent;
    document.querySelectorAll('#continentZoomGroup .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderWorldMap();
  });

  // Pin Toggles
  document.getElementById('toggleVipPins').addEventListener('click', (e) => {
    state.showVipPins = !state.showVipPins;
    e.currentTarget.classList.toggle('active', state.showVipPins);
    renderWorldMap();
  });
  document.getElementById('toggleCompPins').addEventListener('click', (e) => {
    state.showCompPins = !state.showCompPins;
    e.currentTarget.classList.toggle('active', state.showCompPins);
    renderWorldMap();
  });

  // Timeline Slider & Play
  document.getElementById('timelineSlider').addEventListener('input', (e) => {
    state.timelineIdx = Number(e.target.value);
    updateTimelineLabel();
    renderWorldMap();
  });
  document.getElementById('timelinePlayBtn').addEventListener('click', () => {
    const snaps = state.mapTimeseries?.snapshots || [];
    if (snaps.length < 2) return;
    if (state.playTimer) {
      clearInterval(state.playTimer);
      state.playTimer = null;
      document.getElementById('timelinePlayBtn').textContent = '▶ 추이 재생';
      return;
    }
    state.timelineIdx = 0;
    document.getElementById('timelineSlider').value = 0;
    updateTimelineLabel();
    renderWorldMap();
    document.getElementById('timelinePlayBtn').textContent = '⏹ 정지';
    state.playTimer = setInterval(() => {
      state.timelineIdx = (state.timelineIdx + 1) % snaps.length;
      document.getElementById('timelineSlider').value = state.timelineIdx;
      updateTimelineLabel();
      renderWorldMap();
    }, 1400);
  });

  // Daily Track Filter
  document.getElementById('trackFilterBar').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.dailyTrackFilter = btn.dataset.track;
    document.querySelectorAll('#trackFilterBar .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderDailyTracks();
  });

  document.getElementById('copyDailyMdBtn').addEventListener('click', copyDailyMarkdown);

  // VIP Filter
  document.getElementById('vipFilterGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.vipFilter = btn.dataset.vfilter;
    document.querySelectorAll('#vipFilterGroup .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderVipFeed();
  });

  // Lab Platform Filter
  document.getElementById('labPlatformGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.labPlatform = btn.dataset.platform;
    document.querySelectorAll('#labPlatformGroup .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderLabCharts();
  });

  // Directory Filters & Sorting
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

// ==================== TAB 01: WORLD MAP & KPIs ====================
function renderMapKpis() {
  const totalCountries = state.countries.length;
  const totalLegacy = state.countries.reduce((s, c) => s + (c.total_legacy_count || 0), 0);
  const aging30 = state.countries.filter((c) => c.avg_fleet_age >= 30).length;
  const latest = state.briefingsIndex?.dates?.[0];
  const todaySignals = latest ? (latest.track_a + latest.track_b + latest.track_c) : 0;
  const vipCountries = state.mapTimeseries?.vip_pins?.length || 0;

  document.getElementById('mapKpiStrip').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">모니터링 타겟 시장</div>
      <div class="kpi-value">${totalCountries}개국</div>
      <div class="kpi-sub">7대륙 커버 · 평균기령 30년+ 초노후 ${aging30}개국</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">추정 노후 대체 기단</div>
      <div class="kpi-value">${totalLegacy.toLocaleString()}대</div>
      <div class="kpi-sub">FA-50 · KF-21 · KUH · LAH 잠재 교체 풀</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">최신 일일 포착 시그널</div>
      <div class="kpi-value">${todaySignals}건</div>
      <div class="kpi-sub">직접 ${latest?.track_a || 0} · 경쟁 ${latest?.track_b || 0} · VIP ${latest?.track_c || 0}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">최근 VIP 외교 접촉국</div>
      <div class="kpi-value">${vipCountries}개국</div>
      <div class="kpi-sub">지도 위 🏛️ 핀으로 골든 윈도우 교차 표시</div>
    </div>
  `;
}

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
  const snap = snaps[state.timelineIdx];
  document.getElementById('timelineLabel').textContent = snap ? snap.label : '-';
}

function renderWorldMap() {
  const chart = getChart('worldMapChart');
  if (!chart || !state.mapTimeseries) return;

  const meta = LAYER_META[state.mapLayer] || LAYER_META.opportunity;
  const snap = state.mapTimeseries.snapshots?.[state.timelineIdx] || state.mapTimeseries.snapshots?.[0];
  const view = CONTINENT_VIEWS[state.mapContinent] || CONTINENT_VIEWS.Global;

  document.getElementById('mapTitle').textContent =
    `${meta.title}${state.mapPlatform !== 'ALL' ? ` — [${state.mapPlatform}]` : ''}`;

  const mapData = state.countries.map((c) => {
    const matchesPlatform = state.mapPlatform === 'ALL' || (c.target_platforms || []).includes(state.mapPlatform);
    const valObj = snap?.values?.[c.iso3] || {};
    const rawVal = valObj[state.mapLayer] ?? c.opportunity_score;
    return {
      name: c.iso3,
      value: matchesPlatform ? rawVal : null,
      country: c
    };
  });

  const series = [
    {
      name: meta.title,
      type: 'map',
      map: 'world',
      geoIndex: 0,
      data: mapData
    }
  ];

  if (state.showVipPins && state.mapTimeseries.vip_pins?.length) {
    series.push({
      name: 'VIP 외교 접촉국',
      type: 'effectScatter',
      coordinateSystem: 'geo',
      rippleEffect: { scale: 3.2, brushType: 'stroke' },
      symbolSize: 11,
      itemStyle: { color: '#0D9488', borderColor: '#fff', borderWidth: 1.5 },
      data: state.mapTimeseries.vip_pins
        .filter((p) => {
          const c = state.countryByIso[p.iso3];
          return state.mapPlatform === 'ALL' || (c?.target_platforms || []).includes(state.mapPlatform);
        })
        .map((p) => ({
          name: p.name,
          value: [...p.coords, p.vip_count],
          iso3: p.iso3,
          pinType: 'VIP',
          latest_title: p.latest_title
        }))
    });
  }

  if (state.showCompPins && state.mapTimeseries.competitor_pins?.length) {
    series.push({
      name: '경쟁기종 활동',
      type: 'scatter',
      coordinateSystem: 'geo',
      symbol: 'triangle',
      symbolSize: 12,
      itemStyle: { color: '#DC2626', borderColor: '#fff', borderWidth: 1.2 },
      data: state.mapTimeseries.competitor_pins
        .filter((p) => {
          const c = state.countryByIso[p.iso3];
          return state.mapPlatform === 'ALL' || (c?.target_platforms || []).includes(state.mapPlatform);
        })
        .map((p) => ({
          name: p.name,
          value: [p.coords[0] + 1.4, p.coords[1] - 1.1, p.comp_count],
          iso3: p.iso3,
          pinType: 'COMP',
          competitors: p.competitors,
          latest_title: p.latest_title
        }))
    });
  }

  chart.setOption({
    backgroundColor: '#DCEAF7',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(11, 25, 44, 0.95)',
      borderColor: '#334155',
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (params) => {
        if (params.data?.pinType === 'VIP') {
          return `<b>🏛️ ${esc(params.data.name)} (VIP 외교 접촉 ${params.data.value[2]}건)</b><br/>${esc(params.data.latest_title)}<br/><span style="color:#99F6E4">클릭하여 상세 보기</span>`;
        }
        if (params.data?.pinType === 'COMP') {
          return `<b>⚠️ ${esc(params.data.name)} (경쟁기종: ${esc((params.data.competitors || []).join(', '))})</b><br/>${esc(params.data.latest_title)}`;
        }
        const c = state.countryByIso[params.name];
        if (!c) return `${esc(params.name)} (미등록 국가)`;
        const val = params.value !== undefined && params.value !== null && !Number.isNaN(params.value) ? `${params.value}${meta.unit}` : '필터 제외';
        return `
          <div style="min-width:190px">
            <div style="font-weight:800;font-size:13px;margin-bottom:4px">${esc(c.name_ko)} (${c.iso3}) · ${esc(c.kai_status)}</div>
            <div>${esc(meta.title.split(' ')[2] || '지수')}: <b style="color:#FDE047">${val}</b></div>
            <div>대체 기종: <b>${esc((c.target_platforms || []).join(', '))}</b></div>
            <div>노후 기단: ${c.total_legacy_count}대 (평균 <b>${c.avg_fleet_age}년</b>)</div>
            <div>국방예산: <b>$${c.budget_usd_b}B</b> (5Y ${c.budget_5y_cagr >= 0 ? '+' : ''}${c.budget_5y_cagr}%)</div>
            <div>추정 소요: ${esc(c.expected_window)}</div>
          </div>`;
      }
    },
    visualMap: {
      min: 0,
      max: meta.max,
      show: false,
      pieces: [
        { min: 80, color: '#9A3412' },
        { min: 65, max: 79.9, color: '#EA580C' },
        { min: 48, max: 64.9, color: '#F97316' },
        { min: 30, max: 47.9, color: '#FBBF24' },
        { min: 1, max: 29.9, color: '#FEF08A' },
        { value: 0, color: '#FDE68A' }
      ],
      outOfRange: { color: '#EAEFF5' }
    },
    geo: {
      map: 'world',
      roam: true,
      center: view.center,
      zoom: view.zoom,
      scaleLimit: { min: 1.0, max: 9 },
      itemStyle: {
        areaColor: '#F2F5F9',
        borderColor: '#94A3B8',
        borderWidth: 0.6
      },
      emphasis: {
        label: { show: false },
        itemStyle: { areaColor: '#1D4ED8', borderColor: '#fff', borderWidth: 1.2 }
      }
    },
    series
  }, true);

  chart.off('click');
  chart.on('click', (params) => {
    const iso = params.data?.iso3 || params.name;
    if (iso && state.countryByIso[iso]) {
      state.selectedIso = iso;
      renderCountryProfile(iso, 'countryDrawer');
    }
  });
}

function renderCountryProfile(iso3, containerId) {
  const c = state.countryByIso[iso3];
  const container = document.getElementById(containerId);
  if (!c || !container) return;

  const sparkId = `spark_${containerId}`;
  const fleetsHtml = (c.fleets || []).map((f) => {
    const age = Math.max(0, 2026 - (f.delivery_year || 2026));
    return `
      <div class="fleet-item">
        <div><strong>${esc(f.model)}</strong> · ${f.count}대 (${f.delivery_year}년 도입 / 약 ${age}년)</div>
        <div class="fleet-meta">대체 후보: <b>${esc((f.replacement_kai || []).join(', '))}</b> · 예상소요: <b>${esc(f.expected_window)}</b></div>
        <div class="fleet-meta">${esc(f.note)}</div>
      </div>`;
  }).join('');

  const signalsHtml = (c.recent_signals || []).length
    ? c.recent_signals.slice(0, 5).map((s) => `
      <div class="signal-mini-item">
        <div class="badge-row" style="margin:0 0 3px">
          <span class="badge ${s.track === 'C' ? (s.is_defense_agenda ? 'badge-vip-def' : 'badge-vip-non') : (s.track === 'B' ? 'badge-threat' : 'badge-opp')}">
            ${s.track === 'A' ? '직접수요' : s.track === 'B' ? '경쟁기종' : (s.vip_subtype || 'VIP 외교')}
          </span>
          <span class="muted" style="font-size:11px">${esc(s.briefing_date || '')} · ${esc(s.source)}</span>
        </div>
        <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title_ko || s.title)} ↗</a>
        <div class="muted" style="margin-top:2px">${esc(s.kai_implication)}</div>
      </div>`).join('')
    : '<p class="muted">최근 수집 기간 내 직접 보도된 기사가 없습니다.</p>';

  container.innerHTML = `
    <div class="profile-head">
      <div>
        <h3 class="profile-title">${esc(c.name_ko)} <span class="muted">(${c.iso3})</span></h3>
        <div class="profile-sub">${esc(CONTINENT_KO[c.continent] || c.continent)} · ${esc(c.kai_status)} · ${esc(c.procurement_stage || '')}</div>
      </div>
      <div class="score-pill">기회 ${c.opportunity_score}점</div>
    </div>

    <div class="badge-row">
      ${(c.target_platforms || []).map((p) => `<span class="badge badge-plat">${esc(p)}</span>`).join('')}
      ${(c.competitors || []).slice(0, 4).map((cp) => `<span class="badge badge-status">vs ${esc(cp)}</span>`).join('')}
    </div>

    <div class="stat-grid-2">
      <div class="stat-mini">
        <div class="stat-mini-label">노후 대체 기단 / 평균기령</div>
        <div class="stat-mini-val">${c.total_legacy_count}대 · ${c.avg_fleet_age}년</div>
      </div>
      <div class="stat-mini">
        <div class="stat-mini-label">국방예산 (World Bank)</div>
        <div class="stat-mini-val">$${c.budget_usd_b}B <span style="font-size:11px;color:${c.budget_5y_cagr >= 0 ? '#047857' : '#B91C1C'}">(${c.budget_5y_cagr >= 0 ? '+' : ''}${c.budget_5y_cagr}%)</span></div>
      </div>
      <div class="stat-mini">
        <div class="stat-mini-label">GDP 대비 국방비</div>
        <div class="stat-mini-val">${c.budget_gdp_pct ?? '-'}%</div>
      </div>
      <div class="stat-mini">
        <div class="stat-mini-label">예상 소요시기</div>
        <div class="stat-mini-val">${esc(c.expected_window)}</div>
      </div>
    </div>

    <div class="intel-bridge" style="margin-bottom:10px">
      <strong>G2G · 시장 핵심 포인트:</strong> ${esc(c.g2g_note)}
    </div>

    <div class="section-mini-title">
      <span>보유 노후 기단 & 대체 대상</span>
      <button class="btn-outline btn-sm" data-copy-iso="${c.iso3}" type="button">📋 보고서 요약 복사</button>
    </div>
    ${fleetsHtml}

    <div class="section-mini-title"><span>최근 국방예산 추이 ($B, World Bank)</span></div>
    <div id="${sparkId}" class="sparkline-box"></div>

    <div class="section-mini-title"><span>최근 포착 시그널 · VIP 동향 (${c.signal_counts.total}건)</span></div>
    ${signalsHtml}
  `;

  const copyBtn = container.querySelector('[data-copy-iso]');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => copyCountryReport(c));
  }

  // Render budget sparkline
  const hist = c.budget_history || [];
  if (hist.length > 0) {
    const ch = echarts.init(document.getElementById(sparkId));
    charts[sparkId] = ch;
    ch.setOption({
      grid: { top: 14, right: 12, bottom: 24, left: 40 },
      tooltip: { trigger: 'axis', valueFormatter: (v) => `$${v}B` },
      xAxis: { type: 'category', data: hist.map((h) => h.year), axisLabel: { fontSize: 10 } },
      yAxis: { type: 'value', axisLabel: { fontSize: 10, formatter: '${value}B' }, splitLine: { lineStyle: { type: 'dashed' } } },
      series: [{
        type: 'bar',
        data: hist.map((h) => h.usd_b),
        itemStyle: { color: '#2563EB', borderRadius: [4, 4, 0, 0] },
        barMaxWidth: 24
      }]
    });
  } else {
    document.getElementById(sparkId).innerHTML = '<p class="muted">World Bank 시계열 데이터 없음</p>';
  }
}

function copyCountryReport(c) {
  const fleets = (c.fleets || []).map((f) => `- ${f.model}: ${f.count}대 (${f.delivery_year}년 도입, 예상소요 ${f.expected_window}) ➔ 대체후보 ${(f.replacement_kai || []).join('/')}`).join('\n');
  const md = [
    `## [${c.name_ko} (${c.iso3})] KAI 수출시장 1차 스크리닝 프로파일`,
    `- **권역 / 상태:** ${CONTINENT_KO[c.continent] || c.continent} / ${c.kai_status} (${c.procurement_stage})`,
    `- **대체 타겟 KAI 기종:** ${(c.target_platforms || []).join(', ')} (기회점수 ${c.opportunity_score}/100)`,
    `- **노후 기단 요약:** 총 ${c.total_legacy_count}대 · 평균기령 ${c.avg_fleet_age}년 · 예상소요 ${c.expected_window}`,
    `- **국방예산 (World Bank):** $${c.budget_usd_b}B (GDP ${c.budget_gdp_pct}%, 최근 연평균 ${c.budget_5y_cagr >= 0 ? '+' : ''}${c.budget_5y_cagr}%)`,
    `- **주요 경쟁기종:** ${(c.competitors || []).join(', ')}`,
    `- **G2G 핵심 포인트:** ${c.g2g_note}`,
    '',
    '### 보유 노후 기단 상세',
    fleets
  ].join('\n');

  navigator.clipboard?.writeText(md).then(() => showToast(`${c.name_ko} 보고서 초안이 클립보드에 복사되었습니다.`));
}

// ==================== TAB 02: DAILY 3-TRACK BRIEFING ====================
function renderDateList() {
  const list = document.getElementById('dailyDateList');
  const dates = state.briefingsIndex?.dates || [];
  list.innerHTML = dates.map((d) => `
    <button class="date-btn ${d.date === state.currentDailyDate ? 'active' : ''}" data-date="${d.date}" type="button">
      <div class="d-top">
        <span>${d.date}</span>
        <span>${d.track_a + d.track_b + d.track_c}건</span>
      </div>
      <div class="d-counts">A:${d.track_a} · B:${d.track_b} · VIP:${d.track_c}</div>
    </button>
  `).join('');

  list.querySelectorAll('.date-btn').forEach((btn) => {
    btn.addEventListener('click', () => loadDailyDate(btn.dataset.date));
  });
}

async function loadDailyDate(dateStr) {
  if (!state.dailyCache[dateStr]) {
    state.dailyCache[dateStr] = await fetchJson(`./data/daily/${dateStr}.json`);
  }
  state.currentDailyDate = dateStr;
  history.replaceState(null, '', `#${dateStr}`);
  renderDateList();
  renderDailyView();
}

function renderDailyView() {
  const d = state.dailyCache[state.currentDailyDate];
  if (!d) return;

  document.getElementById('dailyDateEyebrow').textContent = `DAILY INTELLIGENCE · ${d.date}`;
  document.getElementById('dailyMainHeading').textContent = `${d.date} 글로벌 수출기획 3트랙 브리핑`;
  document.getElementById('dailyExecSummary').textContent = d.executive_summary || '';

  document.getElementById('dailySummaryBox').innerHTML = `
    <div><strong>분석 엔진:</strong> ${esc(d.ai_mode)}</div>
    <div><strong>스캔 원문:</strong> ${d.stats?.raw_scanned || 0}건</div>
    <div><strong>선별 시그널:</strong> A(${d.stats?.track_a || 0}) / B(${d.stats?.track_b || 0}) / C(${d.stats?.track_c || 0})</div>
  `;

  renderDailyTracks();

  // Right sidebar: Linked countries
  const isos = d.stats?.top_countries || [];
  const linkedEl = document.getElementById('dailyLinkedCountries');
  linkedEl.innerHTML = isos.map((iso) => {
    const c = state.countryByIso[iso];
    if (!c) return '';
    return `
      <div class="linked-country-card" data-jump-iso="${iso}">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong>${esc(c.name_ko)} (${iso})</strong>
          <span class="badge badge-plat">기회 ${c.opportunity_score}점</span>
        </div>
        <div class="muted" style="margin-top:3px">노후 ${c.total_legacy_count}대 (평균 ${c.avg_fleet_age}년) · $${c.budget_usd_b}B</div>
        <div class="badge-row" style="margin:5px 0 0">
          ${(c.target_platforms || []).map((p) => `<span class="badge badge-status">${esc(p)}</span>`).join('')}
        </div>
      </div>`;
  }).join('') || '<p class="muted">매칭된 타겟국 없음</p>';

  linkedEl.querySelectorAll('[data-jump-iso]').forEach((card) => {
    card.addEventListener('click', () => {
      const iso = card.dataset.jumpIso;
      switchTab('map');
      state.selectedIso = iso;
      renderCountryProfile(iso, 'countryDrawer');
    });
  });
}

function renderIntelCardHtml(it) {
  const polarityClass = it.polarity?.includes('기회') && !it.polarity?.includes('혼재')
    ? 'badge-opp'
    : it.polarity?.includes('위협') ? (it.polarity.includes('혼재') ? 'badge-mixed' : 'badge-threat')
    : 'badge-status';

  const vipBadge = it.track === 'C'
    ? `<span class="badge ${it.is_defense_agenda ? 'badge-vip-def' : 'badge-vip-non'}">${esc(it.vip_subtype || 'VIP 외교')}</span>`
    : '';

  return `
    <article class="intel-card">
      <div class="intel-card-top">
        <div class="badge-row" style="margin:0">
          <span class="badge badge-status">📍 ${esc(it.country_name_ko)}</span>
          ${vipBadge}
          <span class="badge ${polarityClass}">${esc(it.signal_type)} · ${esc(it.polarity)}</span>
          ${(it.target_platforms || []).map((p) => `<span class="badge badge-plat">${esc(p)}</span>`).join('')}
          ${(it.competitors || []).map((cp) => `<span class="badge badge-threat">vs ${esc(cp)}</span>`).join('')}
        </div>
        <span class="muted" style="font-size:11px">${esc(it.source)} · 중요도 ${'★'.repeat(it.impact_score || 3)}</span>
      </div>
      <a class="intel-title" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${esc(it.title_ko || it.title)} ↗</a>
      <p class="intel-summary">${esc(it.summary_ko || '')}</p>
      <div class="intel-implication"><strong>KAI 시사점:</strong> ${esc(it.kai_implication)}</div>
      ${it.fleet_bridge ? `<div class="intel-bridge"><strong>🔗 노후 기단 · G2G 교차 연계:</strong> ${esc(it.fleet_bridge)}</div>` : ''}
    </article>
  `;
}

function renderDailyTracks() {
  const d = state.dailyCache[state.currentDailyDate];
  if (!d) return;
  const f = state.dailyTrackFilter;
  const container = document.getElementById('dailyTracksContainer');

  const sections = [
    { key: 'A', cls: 'track-a', title: '✈️ Track A · 우리 기종(FA-50·KF-21·KUH·LAH) & 직접 수요', items: d.tracks?.A_kai_direct || [] },
    { key: 'B', cls: 'track-b', title: '⚔️ Track B · 경쟁 기종 & 글로벌 시장 판도 변동', items: d.tracks?.B_competitors || [] },
    { key: 'C', cls: 'track-c', title: '🤝 Track C · 한국 VIP & 대상국 VIP · G2G 외교 동향 (방산 / 비방산 구분)', items: d.tracks?.C_vip_diplomacy || [] }
  ].filter((s) => f === 'ALL' || f === s.key);

  container.innerHTML = sections.map((sec) => `
    <section class="track-section ${sec.cls}">
      <div class="track-section-head">
        <h3>${sec.title}</h3>
        <span class="badge badge-status">${sec.items.length}건</span>
      </div>
      ${sec.items.length ? sec.items.map(renderIntelCardHtml).join('') : '<p class="muted">해당 트랙에 선별된 기사가 없습니다.</p>'}
    </section>
  `).join('');
}

function copyDailyMarkdown() {
  const d = state.dailyCache[state.currentDailyDate];
  if (!d) return;
  const fmt = (arr) => arr.map((x, i) => `${i + 1}. [${x.country_name_ko}] ${x.title_ko || x.title}\n   - 시사점: ${x.kai_implication}${x.fleet_bridge ? `\n   - 기단연계: ${x.fleet_bridge}` : ''}`).join('\n');
  const md = [
    `# [K-Aero Market Desk] ${d.date} 데일리 수출 인텔리전스`,
    '',
    '## 1. 우리기종 & 직접수요',
    fmt(d.tracks?.A_kai_direct || []),
    '',
    '## 2. 경쟁기종 & 시장판도',
    fmt(d.tracks?.B_competitors || []),
    '',
    '## 3. VIP · G2G 외교 동향',
    fmt(d.tracks?.C_vip_diplomacy || [])
  ].join('\n');
  navigator.clipboard?.writeText(md).then(() => showToast(`${d.date} 브리핑 요약이 클립보드에 복사되었습니다.`));
}

// ==================== TAB 03: VIP & AIRSHOW TRACKER ====================
function renderVipMatrixChart() {
  const chart = getChart('vipMatrixChart');
  if (!chart || !state.vipTracker) return;

  const pts = state.vipTracker.matrix || [];
  const topLabelIsos = new Set([...pts].sort((a, b) => (b.opportunity_score + b.kr_vip_count * 15) - (a.opportunity_score + a.kr_vip_count * 15)).slice(0, 14).map((m) => m.iso3));
  chart.setOption({
    grid: { top: 40, right: 30, bottom: 44, left: 54 },
    tooltip: {
      formatter: (p) => {
        const d = p.data;
        return `<b>${esc(d.name_ko)} (${d.iso3})</b><br/>외교 모멘텀: <b>${d.value[0]}</b> / 노후화 압력: <b>${d.value[1]}</b><br/>기회점수: ${d.opportunity_score} · 타겟: ${(d.target_platforms || []).join(', ')}`;
      }
    },
    xAxis: {
      name: '외교·G2G 모멘텀',
      nameLocation: 'middle',
      nameGap: 26,
      min: 0,
      max: 105,
      splitLine: { lineStyle: { type: 'dashed' } }
    },
    yAxis: {
      name: '기단 노후화 압력',
      min: 0,
      max: 108,
      splitLine: { lineStyle: { type: 'dashed' } }
    },
    series: [{
      type: 'scatter',
      symbolSize: (val, params) => Math.max(11, (params.data.opportunity_score || 40) * 0.3),
      label: {
        show: true,
        formatter: (p) => (topLabelIsos.has(p.data.iso3) ? p.data.name_ko : ''),
        position: 'top',
        fontSize: 11,
        fontWeight: 600,
        color: '#1E293B'
      },
      labelLayout: { hideOverlap: true, moveOverlap: 'shiftY' },
      emphasis: { label: { show: true, formatter: (p) => p.data.name_ko, fontWeight: 800 } },
      markLine: {
        silent: true,
        lineStyle: { color: '#94A3B8', type: 'dashed' },
        data: [{ xAxis: 50, label: { show: false } }, { yAxis: 55, label: { show: false } }]
      },
      data: pts.map((m) => ({
        ...m,
        value: [m.diplomatic_score, m.aging_score],
        itemStyle: {
          color: m.diplomatic_score >= 50 && m.aging_score >= 55 ? '#EA580C'
            : m.kr_vip_count > 0 ? '#0D9488'
            : '#3B82F6'
        }
      }))
    }]
  });

  chart.off('click');
  chart.on('click', (p) => {
    if (p.data?.iso3) {
      switchTab('map');
      renderCountryProfile(p.data.iso3, 'countryDrawer');
    }
  });
}

function renderAirshows() {
  const el = document.getElementById('airshowList');
  const today = new Date();
  el.innerHTML = state.airshows.map((ev) => {
    const start = new Date(ev.start_date);
    const diffDays = Math.ceil((start - today) / (1000 * 60 * 60 * 24));
    const dday = diffDays > 0 ? `D-${diffDays}` : (diffDays >= -7 ? '진행 중' : '종료');
    return `
      <div class="airshow-item">
        <div class="airshow-top">
          <strong>${esc(ev.name)}</strong>
          <span class="dday-badge">${dday}</span>
        </div>
        <div class="muted" style="margin-top:2px">📅 ${ev.start_date} ~ ${ev.end_date} · 📍 ${esc(ev.location)} (Tier ${ev.tier})</div>
        <div class="badge-row" style="margin:5px 0 4px">
          ${(ev.focus_platforms || []).map((p) => `<span class="badge badge-plat">${esc(p)}</span>`).join('')}
        </div>
        <div style="font-size:12px;color:#334155">${esc(ev.vip_opportunity)}</div>
      </div>`;
  }).join('');
}

function renderVipFeed() {
  const el = document.getElementById('vipTimelineList');
  let events = state.vipTracker?.events || [];
  if (state.vipFilter === 'KR') events = events.filter((e) => e.has_korean_vip);
  if (state.vipFilter === 'DEFENSE') events = events.filter((e) => e.is_defense_agenda);
  if (state.vipFilter === 'NON_DEFENSE') events = events.filter((e) => !e.is_defense_agenda);

  el.innerHTML = events.length
    ? events.map(renderIntelCardHtml).join('')
    : '<p class="muted">해당 필터 조건의 VIP 외교 동향이 없습니다.</p>';
}

// ==================== TAB 04: 6-METRIC VISUALIZATION LAB ====================
function renderLabCharts() {
  const filtered = state.countries.filter((c) =>
    c.total_legacy_count > 0 &&
    (state.labPlatform === 'ALL' || (c.target_platforms || []).includes(state.labPlatform))
  );

  // 1. Bubble Chart: Avg Age x Defense Budget x Fleet Count
  const bubble = getChart('labBubbleChart');
  if (bubble) {
    const platColors = { 'FA-50': '#2563EB', 'KF-21': '#EA580C', 'KUH': '#0D9488', 'LAH': '#7C3AED' };
    const topBubbleIsos = new Set([...filtered].sort((a, b) => b.opportunity_score - a.opportunity_score).slice(0, 14).map((c) => c.iso3));
    bubble.setOption({
      grid: { top: 42, right: 28, bottom: 44, left: 56 },
      tooltip: {
        formatter: (p) => {
          const c = p.data.country;
          return `<b>${esc(c.name_ko)}</b> (${esc(CONTINENT_KO[c.continent])})<br/>
            평균 기령: <b>${c.avg_fleet_age}년</b> · 노후 수량: <b>${c.total_legacy_count}대</b><br/>
            국방예산: <b>$${c.budget_usd_b}B</b> (5Y ${c.budget_5y_cagr >= 0 ? '+' : ''}${c.budget_5y_cagr}%)<br/>
            대체 기종: ${esc((c.target_platforms || []).join(', '))} · 예상소요: ${esc(c.expected_window)}`;
        }
      },
      xAxis: { name: '평균 기령 (년)', nameLocation: 'middle', nameGap: 26, min: 15, max: 56, splitLine: { lineStyle: { type: 'dashed' } } },
      yAxis: { name: '국방예산 ($B, 로그)', type: 'log', min: 0.4, max: 2500, splitLine: { lineStyle: { type: 'dashed' } } },
      series: [{
        type: 'scatter',
        label: {
          show: true,
          formatter: (p) => (topBubbleIsos.has(p.data.country.iso3) ? p.data.country.name_ko : ''),
          position: 'top',
          fontSize: 10.5,
          fontWeight: 600
        },
        labelLayout: { hideOverlap: true, moveOverlap: 'shiftY' },
        emphasis: { label: { show: true, formatter: (p) => p.data.country.name_ko, fontWeight: 800 } },
        symbolSize: (val) => Math.max(12, Math.min(46, Math.sqrt(val[2]) * 3.0)),
        data: filtered.map((c) => ({
          value: [c.avg_fleet_age, Math.max(0.5, c.budget_usd_b || 1), c.total_legacy_count],
          country: c,
          itemStyle: { color: platColors[c.target_platforms?.[0]] || '#2563EB', opacity: 0.82 }
        }))
      }]
    }, true);
  }

  // 2. Replacement Wave 2026-2035 Stacked Bar
  const wave = getChart('labWaveChart');
  if (wave && state.weeklyInsights) {
    const years = state.weeklyInsights.replacement_wave_years || [];
    const pw = state.weeklyInsights.platform_wave || {};
    const plats = state.labPlatform === 'ALL' ? ['FA-50', 'KF-21', 'KUH', 'LAH'] : [state.labPlatform];
    const colors = { 'FA-50': '#2563EB', 'KF-21': '#EA580C', 'KUH': '#0D9488', 'LAH': '#7C3AED' };

    wave.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 4 },
      grid: { top: 38, right: 20, bottom: 32, left: 48 },
      xAxis: { type: 'category', data: years },
      yAxis: { type: 'value', name: '추정 도래 대수' },
      series: plats.map((p) => ({
        name: p,
        type: 'bar',
        stack: 'wave',
        itemStyle: { color: colors[p] },
        data: years.map((y) => Math.round(pw[p]?.[y] || 0))
      }))
    }, true);
  }

  // 3. 7-Continent Rollup Chart
  const contChart = getChart('labContinentChart');
  if (contChart && state.weeklyInsights) {
    const conts = state.weeklyInsights.continents || [];
    contChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { top: 4 },
      grid: { top: 40, right: 48, bottom: 52, left: 52 },
      xAxis: { type: 'category', data: conts.map((c) => CONTINENT_KO[c.continent] || c.continent), axisLabel: { interval: 0, rotate: 20, fontSize: 11 } },
      yAxis: [
        { type: 'value', name: '노후기단(대)' },
        { type: 'value', name: '평균 기회점수', max: 100 }
      ],
      series: [
        { name: '노후 기단(대)', type: 'bar', data: conts.map((c) => c.legacy_aircraft), itemStyle: { color: '#3B82F6', borderRadius: [4, 4, 0, 0] } },
        { name: '평균 기회점수', type: 'line', yAxisIndex: 1, data: conts.map((c) => c.avg_opp), itemStyle: { color: '#EA580C' }, lineStyle: { width: 3 } }
      ]
    }, true);
  }
}

function renderCompetitorBoard() {
  const el = document.getElementById('competitorBoardList');
  const board = state.weeklyInsights?.competitor_board || [];
  el.innerHTML = board.length
    ? board.map((cb) => `
      <div class="comp-card">
        <div class="comp-card-head">
          <h4>⚔️ ${esc(cb.name)}</h4>
          <span class="badge badge-threat">${cb.mentions}건</span>
        </div>
        <div class="badge-row" style="margin:0 0 4px">
          ${(cb.kai_platforms || []).map((p) => `<span class="badge badge-plat">영향: ${esc(p)}</span>`).join('')}
          ${(cb.countries || []).slice(0, 3).map((cn) => `<span class="badge badge-status">${esc(cn)}</span>`).join('')}
        </div>
        ${(cb.items || []).slice(0, 2).map((it) => `
          <a class="comp-news-link" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">• [${esc(it.country)}] ${esc(it.title)} ↗</a>
        `).join('')}
      </div>`).join('')
    : '<p class="muted">수집된 경쟁기종 보도가 없습니다.</p>';
}

// ==================== TAB 05: COUNTRY FLEET DIRECTORY ====================
function getFilteredDirectory() {
  const q = (document.getElementById('countrySearchInput').value || '').toLowerCase().trim();
  const cont = document.getElementById('countryContinentSelect').value;
  const plat = document.getElementById('countryPlatformSelect').value;
  const minAge = Number(document.getElementById('countryAgeSelect').value || 0);

  let rows = state.countries.filter((c) => {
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

  tbody.innerHTML = rows.map((c) => {
    const mainFleet = c.fleets?.[0]?.model || '-';
    return `
      <tr data-iso="${c.iso3}" class="${c.iso3 === state.selectedDirIso ? 'selected' : ''}">
        <td><strong>${esc(c.name_ko)}</strong> <span class="muted">(${c.iso3})</span></td>
        <td>${esc(CONTINENT_KO[c.continent] || c.continent)}</td>
        <td>${(c.target_platforms || []).map((p) => `<span class="badge badge-plat">${esc(p)}</span>`).join(' ')}</td>
        <td>${esc(mainFleet)}</td>
        <td class="num">${c.total_legacy_count}대</td>
        <td class="num"><strong>${c.avg_fleet_age}년</strong></td>
        <td class="num">$${c.budget_usd_b}B <span style="font-size:11px;color:${c.budget_5y_cagr >= 0 ? '#047857' : '#B91C1C'}">(${c.budget_5y_cagr >= 0 ? '+' : ''}${c.budget_5y_cagr}%)</span></td>
        <td>${esc(c.expected_window)}</td>
        <td class="num"><span class="badge ${c.opportunity_score >= 70 ? 'badge-threat' : 'badge-opp'}">${c.opportunity_score}</span></td>
      </tr>`;
  }).join('');

  tbody.querySelectorAll('tr').forEach((tr) => {
    tr.addEventListener('click', () => {
      state.selectedDirIso = tr.dataset.iso;
      tbody.querySelectorAll('tr').forEach((r) => r.classList.toggle('selected', r === tr));
      renderCountryProfile(state.selectedDirIso, 'countryDetailPanel');
    });
  });

  if (!state.selectedDirIso && rows[0]) {
    state.selectedDirIso = rows[0].iso3;
    renderCountryProfile(rows[0].iso3, 'countryDetailPanel');
  }
}

function exportDirectoryCsv() {
  const rows = getFilteredDirectory();
  const headers = ['국가명', 'ISO3', '권역', '상태', '대체KAI기종', '주요보유기종', '수량', '평균기령(년)', '국방예산($B)', '5년CAGR(%)', '예상소요시기', '기회점수'];
  const csvRows = [
    headers.join(','),
    ...rows.map((c) => [
      `"${c.name_ko}"`,
      c.iso3,
      `"${CONTINENT_KO[c.continent] || c.continent}"`,
      `"${c.kai_status}"`,
      `"${(c.target_platforms || []).join('/')}"`,
      `"${(c.fleets || []).map((f) => f.model).join(' / ')}"`,
      c.total_legacy_count,
      c.avg_fleet_age,
      c.budget_usd_b,
      c.budget_5y_cagr,
      `"${c.expected_window}"`,
      c.opportunity_score
    ].join(','))
  ];
  const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KAI_Export_Market_6Metrics_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`6대 지표 CSV (${rows.length}개국) 다운로드 완료`);
}

document.addEventListener('DOMContentLoaded', init);
