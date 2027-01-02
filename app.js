// K-Aero Market Desk — Production Editorial Dashboard (v6.0)
// Warm Graphite D3 Natural Earth 2D + 3D Globe · Tactile VIP Board Pieces · Pinned Resizable Airshow Rail
// Charts-First Daily Cross-Track Synthesis + Platform Filter · Integrated Aircraft Basis Score Bars

const PLATFORMS = ['FA-50', 'KF-21', 'KUH', 'LAH'];
const PLAT_COLORS = { 'FA-50': '#3A5A8C', 'KF-21': '#B85D3B', 'KUH': '#3B7A68', 'LAH': '#6C5B8B' };
const PLAT_SCALES_DARK = {
  'FA-50': ['#4D6A96', '#5F82B5', '#769ED6', '#9BBDF0'],
  'KF-21': ['#8F4E37', '#B36244', '#D17A58', '#E89B7C'],
  'KUH':   ['#35695A', '#478774', '#5CA892', '#82C9B4'],
  'LAH':   ['#5C4E78', '#786699', '#9582BA', '#B7A7D6']
};

// Warm Graphite Studio Theme with Improved Brighter Non-Target Land Contrast!
const GRAPHITE_THEME = {
  ocean: '#1E242C',
  land: '#4A5362',       // Clearly legible warm stone gray (never blends into dark ocean!)
  border: '#252C36',
  activeBorder: '#1E242C',
  graticule: 'rgba(205, 215, 230, 0.09)',
  textFill: '#F2F4F8',
  textHalo: '#1C222B',
  focusRing: '#F4F3EF',
  stagePal: {
    5: { color: '#5881BA', label: '기존 운용국' },
    4: { color: '#C4666E', label: '입찰·경쟁 중' },
    3: { color: '#CFA054', label: '소요 제기' },
    2: { color: '#52998D', label: '잠재 시장' },
    1: { color: '#7D8896', label: '핵심 경쟁국' }
  }
};
const STAGE_BADGE_LIGHT = {
  5: '#3A5A8C', 4: '#A6464F', 3: '#B57F35', 2: '#3B7A68', 1: '#6E7785'
};

// 5 Bespoke Tactile Board-Game VIP Pieces (말판 SVG)
const VIP_PIECES = {
  '대통령·정상': {
    short: '정상', fill: '#963D4A', rim: '#F2D29B',
    glyph: `<path d="M-4.8 3.2L-5.8-2.2L-2.4 0.5L0-4.2L2.4 0.5L5.8-2.2L4.8 3.2Z" fill="#FFFDF8"/>`
  },
  '국방장관': {
    short: '국방', fill: '#3A5A8C', rim: '#DCE6F5',
    glyph: `<path d="M0-4.8L4.5-3.1V0.6C4.5 3.1 2.4 4.8 0 5.6C-2.4 4.8-4.5 3.1-4.5 0.6V-3.1Z" fill="none" stroke="#FFFDF8" stroke-width="1.35"/><path d="M0-2.6V3.2M-2.3 0.2H2.3" stroke="#FFFDF8" stroke-width="1.15"/>`
  },
  '외교장관': {
    short: '외교', fill: '#2E6668', rim: '#CBE3E4',
    glyph: `<circle cx="0" cy="0" r="4.3" fill="none" stroke="#FFFDF8" stroke-width="1.2"/><ellipse cx="0" cy="0" rx="2" ry="4.3" fill="none" stroke="#FFFDF8" stroke-width="1"/><path d="M-4.2 0H4.2" stroke="#FFFDF8" stroke-width="1"/>`
  },
  '방사청장': {
    short: '방사청', fill: '#9C6B32', rim: '#F5DFC2',
    glyph: `<path d="M0-4.6L1.3-0.8L5 0.8V2L1.3 1.1L0.8 3.8L2.5 4.6V5.3L0 4.6L-2.5 5.3V4.6L-0.8 3.8L-1.3 1.1L-5 2V0.8L-1.3-0.8Z" fill="#FFFDF8"/>`
  },
  '참모총장': {
    short: '참모', fill: '#454D59', rim: '#D8DCE2',
    glyph: `<path d="M0-4.6L1.2-1.4L4.6-1.4L1.9 0.7L2.9 4L0 2L-2.9 4L-1.9 0.7L-4.6-1.4L-1.2-1.4Z" fill="#FFFDF8"/>`
  }
};

const COMP_CLASS_MAP = {
  'F-35A': 'KF-21', 'F-35': 'KF-21', 'F-35B': 'KF-21', 'Gripen': 'KF-21', 'Gripen E': 'KF-21', 'Gripen C/D': 'KF-21',
  'Rafale': 'KF-21', 'Eurofighter': 'KF-21', 'F-16V': 'KF-21', 'F-15EX': 'KF-21', 'KAAN': 'KF-21', 'J-10CE': 'KF-21', 'J-35 / Su-75': 'KF-21',
  'M-346': 'FA-50', 'Hurjet': 'FA-50', 'Tejas': 'FA-50', 'T-7A': 'FA-50', 'JF-17': 'FA-50', 'L-39NG': 'FA-50', 'M-345': 'FA-50',
  'S-70i': 'KUH', 'UH-60': 'KUH', 'UH-60 / S-70i': 'KUH', 'UH-60 / Firehawk': 'KUH', 'Firehawk': 'KUH', 'Black Hawk': 'KUH',
  'AW149': 'KUH', 'AW139': 'KUH', 'AW139 / AW149': 'KUH', 'H225M': 'KUH', 'H225': 'KUH', 'H175': 'KUH', 'H145M / H225M': 'KUH', 'NH90': 'KUH', 'Ka-32': 'KUH', 'Mi-17': 'KUH',
  'T129': 'LAH', 'T129 / AH-1Z': 'LAH', 'AH-1Z': 'LAH', 'AH-64E': 'LAH', 'H145M': 'LAH', 'AW249': 'LAH'
};

const SVG_JET = `<svg viewBox="0 0 36 22" fill="currentColor"><path d="M18 1L20.5 8.5L34 13.5V15.8L20.5 13.3L19.8 18.5L24 20.2V21.5L18 20.2L12 21.5V20.2L16.2 18.5L15.5 13.3L2 15.8V13.5L15.5 8.5L18 1Z"/></svg>`;
const SVG_HELI = `<svg viewBox="0 0 36 22" fill="currentColor"><path d="M5 4H31V5.8H19V8.2H22.5C25.5 8.2 27.5 10.2 27.5 13C27.5 15.3 25.7 16.8 23.2 16.8H14.5C12.3 16.8 10.6 15.4 10.2 13.4L4.2 12.2V14.5H2.4V8.5H4.2V10.4L10.8 11.2C11.4 9.4 13 8.2 15 8.2H17V5.8H5V4ZM12.5 18.5H25.5V20H12.5V18.5Z"/></svg>`;
const SVG_G2G = `<svg viewBox="0 0 36 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="3.4"/><circle cx="24" cy="8" r="3.4"/><path d="M5 19c1-4 4-6 7-6s6 2 7 6M17 19c1-4 4-6 7-6s6 2 7 6"/></svg>`;

const state = {
  tab: 'map',
  mapPlatform: 'ALL',
  mapLayer: 'stage',
  mapEngine: '2d',
  mapPeriod: 'ALL',
  vipRole: 'ALL',
  selectedIso: 'SAU',
  mapFocused: false,
  dailyPlatform: 'ALL',
  dailyPeriod: 'ALL',
  dailyChartMode: 'compare',
  briefMode: 'daily',    // 'daily' | 'monthly'
  briefSort: 'latest',   // 'latest' | 'score'
  briefOrigin: 'ALL',    // 'ALL' | 'intl' | 'kr'
  dailyShowGatherGuide: false,
  dailyShowImpRubric: false,
  briefMonth: null,
  dailyDate: null,
  ctSortKey: 'count',
  ctSortAsc: false,
  ctSelectedIso: 'SAU',
  catClass: 'FA-50',
  catSelectedRivals: window.innerWidth <= 768 ? ['m346'] : ['m346', 'hurjet'],
  catShowSources: false,
  catShowFormula: false,
  catActiveAxis: 'export_flex',
  catShowPending: false,
  globeRot: [-62, -20],
  ef: {
    country: '',
    continent: 'ALL',
    stage: 'ALL',
    exported: 'ALL',
    minCount: 0,
    minAge: 0,
    kaiPlat: 'ALL',
    model: '',
    minBudget: 0,
    fa50: 0,
    kf21: 0,
    kuh: 0,
    lah: 0
  }
};

let geo50, geo2d, geo3d, geoHabitable, geoFeatByIso = {}, countries = [], byIso = {}, mapTs = {}, vipEvents = [], airshows = [], briefingsIndex = {}, synthesisArchive = { items: [] };
let dailyCache = {}, monthlyCache = {}, currentDaily = null, lastFilteredCountries = [];
let aircraftCatalog = null;
const chronCache = {};
const periodStatsCache = {};

let svg, gRoot, gWorld, gFocus, gLabels, gPieces, projection, pathGen, zoomBeh, currentZoomK = 1, mapW = 900, mapH = 500, baseGlobeR = 200;
let cachedBasePieceScale = 1, mapRenderedEngine = null, mapRenderedW = 0, mapRenderedH = 0;
let globeDragRaf = 0, fleetBannerReady = false;
let lastDailyChartKey = '', lastCatStripKey = '', lastCatCtx = null;
const tabInitialized = { map: false, daily: false, countries: false, catalog: false };
let charts = {};

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function detectNewsOrigin(source = '', origTitle = '') {
  const s = String(source || '').trim();
  const t = String(origTitle || '').trim();
  if (/[가-힣]/.test(s) || /[가-힣]/.test(t)) return 'kr';
  if (/\b(yonhap|korea\s*herald|korea\s*times|korea\s*joongang|koreabizwire|kbs\s*world|arirang|businesskorea|chosun|donga|daum|naver|ked\s*global|maeil|pulse\s*by\s*maeil|hankyung)\b/i.test(s)) return 'kr';
  return 'intl';
}

function cleanSourceLabel(source = '') {
  return String(source || '')
    .replace(/\s*-\s*Google News$/i, '')
    .replace(/^(Google News\s*\([^)]*\)\s*[-·:]?\s*)/i, '')
    .replace(/\s+홈페이지$/, '')
    .trim();
}

function buildSourceOriginBadge(source = '', origTitle = '', forcedOrigin = null) {
  const orig = forcedOrigin || detectNewsOrigin(source, origTitle);
  const outlet = cleanSourceLabel(source);
  const isIntl = orig === 'intl';
  const lbl = isIntl ? '해외' : '국내';
  const tip = isIntl
    ? `해외 외신 보도${outlet ? ` · ${outlet}` : ''}`
    : `국내 언론 보도${outlet ? ` · ${outlet}` : ''}`;
  return `<span class="src-orig ${isIntl ? 'orig-intl' : 'orig-kr'}" title="${esc(tip)}">${lbl}</span>${outlet ? `<span class="src-outlet" title="${esc(outlet)}">${esc(outlet)}</span>` : ''}`;
}

// Reusable ECharts instance helper (Zero dispose()/init() thrashing on filter clicks!)
function getOrInitChart(key, elId) {
  const el = document.getElementById(elId);
  if (!el) return null;
  if (charts[key] && !charts[key].isDisposed() && charts[key].getDom() === el) {
    return charts[key];
  }
  if (charts[key] && !charts[key].isDisposed()) {
    try { charts[key].dispose(); } catch {}
  }
  charts[key] = echarts.init(el);
  return charts[key];
}

function getCleanFleets(c) {
  if (c._cleanFleets) return c._cleanFleets;
  const nowYr = new Date().getFullYear();
  c._cleanFleets = (c.fleets || []).map(f => ({
    model: f.model,
    count: Number(f.count) || 0,
    delivery_year: Number(f.delivery_year) || 1992,
    age: Math.max(0, nowYr - (Number(f.delivery_year) || 1992)),
    kai: (f.replacement_kai && f.replacement_kai[0]) || 'FA-50',
    verified: f.count_verified ?? false,
    vSource: f.verified_source || '',
    vDetail: f.verified_detail || ''
  }));
  return c._cleanFleets;
}

function buildFleetVerifyBadge(f, compact = false) {
  if (f.verified === true) {
    const tip = `[공식검증] ${f.vSource || 'FlightGlobal WAF / 공식 공군현황'}${f.vDetail ? `\n원문 매칭: ${f.vDetail}` : ''}`;
    return `<span class="vf-tag vf-exact${compact ? ' vf-sm' : ''}" title="${esc(tip)}">${compact ? '검증' : '공식검증'}</span>`;
  }
  if (f.verified === 'requirement') {
    const tip = `[공식소요·퇴역] ${f.vSource || '공식 공개 소요'}${f.vDetail ? `\n근거: ${f.vDetail}` : ''}`;
    return `<span class="vf-tag vf-req${compact ? ' vf-sm' : ''}" title="${esc(tip)}">${compact ? '소요' : '공식소요'}</span>`;
  }
  if (f.verified === 'partial') {
    const tip = `[원문대조] ${f.vSource || 'FlightGlobal WAF / 공식 공군현황'}${f.vDetail ? `\n${f.vDetail}` : ''}`;
    return `<span class="vf-tag vf-partial${compact ? ' vf-sm' : ''}" title="${esc(tip)}">${compact ? '대조' : '원문대조'}</span>`;
  }
  const tip = '[1차추정] 공식 공개 테이블 미등재 또는 퇴역 진행 기종 (1차 OSINT 추정치)';
  return `<span class="vf-tag vf-est${compact ? ' vf-sm' : ''}" title="${esc(tip)}">${compact ? '추정' : '1차추정'}</span>`;
}

function getPlatMetrics(c, plat) {
  if (c._pmCache && c._pmCache[plat]) return c._pmCache[plat];
  if (!c._pmCache) c._pmCache = {};
  const fls = getCleanFleets(c);
  if (plat === 'ALL') {
    c._pmCache[plat] = { count: c.total_legacy_count, age: c.avg_fleet_age, score: c.opportunity_score, models: fls.map(f => f.model) };
    return c._pmCache[plat];
  }
  const sub = fls.filter(f => f.kai === plat);
  let cnt = 0, wAge = 0;
  for (const f of sub) { cnt += f.count; wAge += f.count * f.age; }
  c._pmCache[plat] = {
    count: cnt,
    age: cnt > 0 ? Math.round((wAge / cnt) * 10) / 10 : c.avg_fleet_age,
    score: c.platform_scores?.[plat] ?? 0,
    models: sub.map(f => f.model)
  };
  return c._pmCache[plat];
}

// Universal Score Formula Popover (works on 01 Map Spec bars, 03 Table headers, and 03 Table score cells!)
function showScoreFormulaPopover(ev, iso, plat, isHeaderOnly = false) {
  const pop = document.getElementById('scoreHoverPop');
  if (!pop) return;
  const formulaLine = `<div class="spop-formula">산정 공식: 노후도(25) + 물량(20) + 예산(20) + 단계·기수출(20) + 동향·VIP(15) − 경쟁장벽(최대 20)</div>`;
  if (isHeaderOnly) {
    pop.style.display = 'block';
    pop.style.left = Math.min(window.innerWidth - 310, Math.max(12, ev.clientX - 240)) + 'px';
    pop.style.top = Math.min(window.innerHeight - 170, Math.max(12, ev.clientY + 14)) + 'px';
    pop.innerHTML = `
      <div class="spop-head"><strong>${esc(plat)} 적합도 산출 공식</strong><strong class="mono">0~92점</strong></div>
      ${formulaLine}
      <div style="font-size:11px;color:#CDD2DB">각 국가 점수에 마우스를 올리면 해당 국가의 6대 항목별 가감점과 실제 경합 기종이 표시됩니다.</div>
    `;
    return;
  }
  const c = byIso[iso];
  const bd = c?.platform_score_breakdown?.[plat];
  if (!c || !bd) return;
  pop.style.display = 'block';
  pop.style.left = Math.min(window.innerWidth - 310, Math.max(12, ev.clientX - 280)) + 'px';
  pop.style.top = Math.min(window.innerHeight - 250, Math.max(12, ev.clientY + 14)) + 'px';
  const rivalsTxt = (bd.rivals || []).length ? bd.rivals.join(' · ') : '주요 경합 기종 적음';
  pop.innerHTML = `
    <div class="spop-head"><strong>${esc(c.name_ko)} · ${esc(plat)} 적합도</strong><strong class="mono">${bd.net}점</strong></div>
    ${formulaLine}
    <div class="spop-grid">
      <span>1. 기체 노후도 (평균 ${bd.avg_age}년)</span><b>+${bd.age}</b>
      <span>2. 대체 물량 (${bd.count}대)</span><b>+${bd.vol}</b>
      <span>3. 국방예산 구매력 ($${c.budget_usd_b}B)</span><b>+${bd.budget}</b>
      <span>4. 사업 단계 · 기수출 레버리지</span><b>+${bd.stage}</b>
      <span>5. 최근 3개년 동향(${bd.direct_news})·VIP(${bd.vip_news})</span><b>+${bd.momentum}</b>
      <span class="spop-neg">6. 경쟁기종 장벽 차감</span><b class="spop-neg">${bd.comp_penalty}</b>
    </div>
    <div class="spop-rivals">경합 기종: ${esc(rivalsTxt)} (최근 경쟁 보도 ${bd.comp_news}건)</div>
  `;
}

function positionScorePopover(pop, ev, prefW = 320, prefH = 240) {
  const x = ev?.clientX ?? (window.innerWidth / 2);
  const y = ev?.clientY ?? (window.innerHeight / 2);
  pop.style.display = 'block';
  pop.style.left = Math.max(12, Math.min(window.innerWidth - prefW - 12, x - prefW * 0.55)) + 'px';
  const below = y + 16;
  pop.style.top = (below + prefH > window.innerHeight ? Math.max(12, y - prefH - 12) : Math.max(12, below)) + 'px';
}

// Fleet Count (총 노후기) & Weighted Average Age (평균 기령) Popover — directly from country fleet baseline!
function showFleetKpiPopover(ev, iso, ktype) {
  const pop = document.getElementById('scoreHoverPop');
  const c = byIso[iso];
  if (!pop || !c) return;
  const fls = getCleanFleets(c).filter(f => f.count > 0);
  const nowYr = new Date().getFullYear();
  const totCnt = fls.reduce((s, f) => s + f.count, 0);
  const weightedSum = fls.reduce((s, f) => s + f.count * f.age, 0);
  const calcAvg = totCnt > 0 ? (weightedSum / totCnt).toFixed(1) : '0.0';

  if (ktype === 'count') {
    const sumExpr = fls.map(f => f.count).join(' + ');
    pop.innerHTML = `
      <div class="spop-head"><strong>${esc(c.name_ko)} · 총 노후기 산출 근거</strong><strong class="mono">${totCnt.toLocaleString()}대</strong></div>
      <div class="spop-formula">합산 공식: 공군·육군·해군 노후 대체대상 기단 전량 합산</div>
      <div class="spop-grid">
        ${fls.length ? fls.map(f => `<span>${esc(f.model)} <i style="color:#94A3B8;font-style:normal">(${esc(f.kai)})</i></span><b>${f.count}대</b>`).join('') : '<span>노후 대체대상 기단 없음</span><b>0대</b>'}
      </div>
      <div class="spop-rivals">합산: ${sumExpr || '0'} = ${totCnt.toLocaleString()}대 · 출처: ${esc(c.fleet_source_name || 'FlightGlobal WAF')}</div>
    `;
  } else {
    pop.innerHTML = `
      <div class="spop-head"><strong>${esc(c.name_ko)} · 평균 기령 산출 근거</strong><strong class="mono">${calcAvg}년</strong></div>
      <div class="spop-formula">가중평균 공식: Σ(기종 대수 × 기령) ÷ 총 노후대수 (기준: ${nowYr}년)</div>
      <div class="spop-grid">
        ${fls.length ? fls.map(f => `<span>${esc(f.model)} (${f.delivery_year}년·${f.count}대)</span><b>${f.age}년</b>`).join('') : '<span>보유 노후기 없음</span><b>0년</b>'}
      </div>
      <div class="spop-rivals">계산: Σ(대수×기령) ${weightedSum.toLocaleString()} ÷ ${totCnt.toLocaleString()}대 = ${calcAvg}년</div>
    `;
  }
  positionScorePopover(pop, ev, 330, 230);
}

// Tab 04 Radar Axis Popover (Identical dark floating card to Tab 01 Map Score Popover!)
function showRadarAxisPopover(ev, ax, units, colors) {
  const pop = document.getElementById('scoreHoverPop');
  if (!pop || !ax) return;
  const rowsHtml = (units || []).map((a, idx) => {
    const sc = a.radar?.[ax.key] ?? 50;
    const bd = a.radar_breakdown?.[ax.key] || '산출 내역 없음';
    return `
      <div class="spop-ax-row">
        <div class="spop-ax-top">
          <span><i class="cad-dot" style="background:${colors[idx] || '#93C5FD'};margin-right:5px"></i><strong>${esc(a.short_name)}</strong></span>
          <b class="mono">${sc}점</b>
        </div>
        <div class="spop-ax-eq">${esc(bd)}</div>
      </div>`;
  }).join('');

  pop.innerHTML = `
    <div class="spop-head"><strong>${esc(ax.label)} 산출 근거</strong><strong class="mono">0~100점</strong></div>
    <div class="spop-formula">${esc(ax.rule || '26개 전 기종 동일 물리·팩트 공식 적용')}</div>
    <div class="spop-ax-list">${rowsHtml}</div>
    <div class="spop-rivals">※ 전 기종(KAI 4 + 경쟁 22) 동일 기준 · 우측 상단 [6축 전체 근거]로 일괄 비교 가능</div>
  `;
  positionScorePopover(pop, ev, 340, 265);
}

function showImpScorePopover(ev, chip) {
  const pop = document.getElementById('scoreHoverPop');
  if (!pop || !chip) return;
  const sc = chip.dataset.impScore || '3';
  const lbl = chip.dataset.impLbl || '시장동향';
  const rule = chip.dataset.impRule || '';
  const x = ev.clientX ?? (chip.getBoundingClientRect().left + 20);
  const y = ev.clientY ?? (chip.getBoundingClientRect().bottom + 6);
  pop.style.display = 'block';
  pop.style.left = Math.min(window.innerWidth - 320, Math.max(12, x - 160)) + 'px';
  pop.style.top = Math.min(window.innerHeight - 230, Math.max(12, y + 14)) + 'px';
  pop.innerHTML = `
    <div class="spop-head"><strong>기사 중요도: ${esc(lbl)}</strong><strong class="mono">${esc(sc)} / 5점</strong></div>
    <div class="spop-formula">부여 근거: ${esc(rule)}</div>
    <div class="spop-grid">
      <span${sc === '5' ? ' style="color:#FDE047;font-weight:700"' : ''}>5점 · 입찰·계약·구매승인·최종선정</span><b>5점</b>
      <span${sc === '4' ? ' style="color:#93C5FD;font-weight:700"' : ''}>4점 · 자사기종·교체개량·경쟁핵심·한VIP</span><b>4점</b>
      <span${sc === '3' ? ' style="color:#E2E8F0;font-weight:700"' : ''}>3점 · 일반 시장·경쟁사·해외VIP 동향</span><b>3점</b>
      <span${sc === '2' ? ' style="color:#CBD5E1;font-weight:700"' : ''}>2점 · 비방산 일반외교 접점</span><b>2점</b>
    </div>
    <div class="spop-rivals">※ AI 임의 채점 금지 · 트랙 및 확정 키워드 1:1 고정 산출</div>
  `;
}

function hideScoreFormulaPopover() {
  const pop = document.getElementById('scoreHoverPop');
  if (pop) pop.style.display = 'none';
}

function buildVisualStamp(it) {
  const p = it.target_platforms?.[0] || null;
  const getIcon = plat => (plat === 'KUH' || plat === 'LAH') ? SVG_HELI : SVG_JET;

  if (it.track === 'A') {
    const plat = p || 'FA-50';
    const slug = plat.toLowerCase().replace('-', '');
    return `<div class="vstamp st-kai st-${slug}">${getIcon(plat)}<div class="vstamp-main">${plat}</div></div>`;
  }
  if (it.track === 'B') {
    const comp = it.competitors?.[0] || '경쟁기';
    const cls = COMP_CLASS_MAP[comp] || p || 'KF-21';
    const slug = cls.toLowerCase().replace('-', '');
    const shortComp = comp.split('/')[0].trim();
    return `<div class="vstamp st-rival st-r-${slug}"><span class="vs-ico">${getIcon(cls)}</span><div class="vstamp-rival">${esc(shortComp)}</div><div class="vstamp-tier">${cls}급</div></div>`;
  }
  const roleFull = (it.vip_roles || [])[0] || '대통령·정상';
  return `<div class="vstamp ${it.is_defense_agenda ? 'st-vipd' : 'st-vipn'}">${SVG_G2G}<div class="vstamp-main">${it.is_defense_agenda ? 'G2G 방산' : 'G2G 외교'}</div><div class="vstamp-sub">${esc(roleFull)}${p ? ` · ${p}` : ''}</div></div>`;
}

// ==================== MAP PERIOD FILTER + COLOR & LEGEND (1:1 SYNCED!) ====================
function getMapPeriodItems() {
  const all = synthesisArchive.items || [];
  if (state.mapPeriod === 'ALL') return all;
  if (/^\d{4}$/.test(state.mapPeriod)) return all.filter(x => x.y === state.mapPeriod);
  // 90D relative to latest briefing date
  const latest = briefingsIndex.latest_date ? new Date(briefingsIndex.latest_date + 'T00:00:00Z') : new Date();
  const cutoff = new Date(latest.getTime() - 90 * 86400000).toISOString().slice(0, 10);
  return all.filter(x => (x.d || '') >= cutoff);
}

function getMapPeriodStats() {
  if (periodStatsCache[state.mapPeriod]) return periodStatsCache[state.mapPeriod];
  const items = getMapPeriodItems();
  const activityByIso = {};
  const vipByIso = {};
  const vipRoleCounts = {};
  let totalVipEvents = 0;

  for (const it of items) {
    if (it.iso && it.iso !== 'GLB') {
      activityByIso[it.iso] = (activityByIso[it.iso] || 0) + 1;
    }
    if (it.t === 'C') {
      totalVipEvents++;
      const roles = it.vr && it.vr.length ? it.vr : ['대통령·정상'];
      roles.forEach(r => { vipRoleCounts[r] = (vipRoleCounts[r] || 0) + 1; });
      if (it.iso && it.iso !== 'GLB' && byIso[it.iso]) {
        if (!vipByIso[it.iso]) vipByIso[it.iso] = { iso3: it.iso, name: byIso[it.iso].name_ko, coords: byIso[it.iso].coords, vip_count: 0, rolesSet: new Set() };
        vipByIso[it.iso].vip_count++;
        roles.forEach(r => vipByIso[it.iso].rolesSet.add(r));
      }
    }
  }
  const latestTitleMap = Object.fromEntries((mapTs.vip_pins || []).map(p => [p.iso3, p.latest_title]));
  const vipPins = Object.values(vipByIso).map(v => ({
    iso3: v.iso3, name: v.name, coords: v.coords, vip_count: v.vip_count,
    vip_roles: [...v.rolesSet], latest_title: latestTitleMap[v.iso3] || `${v.name} VIP·G2G 외교 동향 (${v.vip_count}건)`
  }));
  const result = { activityByIso, vipPins, vipRoleCounts, totalVipEvents };
  periodStatsCache[state.mapPeriod] = result;
  return result;
}

function getMapFill(c) {
  const pm = getPlatMetrics(c, state.mapPlatform);
  if (state.mapLayer === 'stage' && state.mapPlatform !== 'ALL') {
    const sc = PLAT_SCALES_DARK[state.mapPlatform];
    return pm.score >= 75 ? sc[3] : pm.score >= 65 ? sc[2] : pm.score >= 55 ? sc[1] : sc[0];
  }
  if (state.mapLayer === 'stage') return GRAPHITE_THEME.stagePal[c.stage_tier || 2].color;
  if (state.mapLayer === 'age') return pm.age >= 40 ? '#C4666E' : pm.age >= 35 ? '#CFA054' : pm.age >= 30 ? '#52998D' : '#8CC4B9';
  if (state.mapLayer === 'volume') return pm.count >= 200 ? '#9BBDF0' : pm.count >= 100 ? '#769ED6' : pm.count >= 50 ? '#5F82B5' : '#4D6A96';
  return c.budget_usd_b >= 30 ? '#B7A7D6' : c.budget_usd_b >= 15 ? '#9582BA' : c.budget_usd_b >= 7 ? '#786699' : '#5C4E78';
}

function renderMapDockLegend() {
  let title = '', items = [];
  if (state.mapLayer === 'stage' && state.mapPlatform !== 'ALL') {
    const sc = PLAT_SCALES_DARK[state.mapPlatform];
    title = `${state.mapPlatform} 적합도`;
    items = [{ col: sc[0], lbl: '55 미만' }, { col: sc[1], lbl: '55~64' }, { col: sc[2], lbl: '65~74 유망' }, { col: sc[3], lbl: '75+ 최우선' }];
  } else if (state.mapLayer === 'stage') {
    title = '사업 단계';
    items = [5, 4, 3, 2, 1].map(k => ({ col: GRAPHITE_THEME.stagePal[k].color, lbl: GRAPHITE_THEME.stagePal[k].label }));
  } else if (state.mapLayer === 'age') {
    title = '평균 기령';
    items = [{ col: '#8CC4B9', lbl: '30년 미만' }, { col: '#52998D', lbl: '30~34년' }, { col: '#CFA054', lbl: '35~39년' }, { col: '#C4666E', lbl: '40년+' }];
  } else if (state.mapLayer === 'volume') {
    title = '대체 물량';
    items = [{ col: '#4D6A96', lbl: '50대 미만' }, { col: '#5F82B5', lbl: '50~99대' }, { col: '#769ED6', lbl: '100~199대' }, { col: '#9BBDF0', lbl: '200대+' }];
  } else {
    title = '국방예산';
    items = [{ col: '#5C4E78', lbl: '$7B 미만' }, { col: '#786699', lbl: '$7~15B' }, { col: '#9582BA', lbl: '$15~30B' }, { col: '#B7A7D6', lbl: '$30B+' }];
  }
  document.getElementById('mapLegendArea').innerHTML = `<span class="lg-title">${title}</span>` +
    items.map(x => `<span class="lg-it"><i style="background:${x.col}"></i>${x.lbl}</span>`).join('');

  const act = countries.filter(c => state.mapPlatform === 'ALL' || c.target_platforms.includes(state.mapPlatform));
  const sumU = act.reduce((s, c) => s + getPlatMetrics(c, state.mapPlatform).count, 0);
  document.getElementById('mapSummaryStrip').innerHTML =
    `<strong>${state.mapPlatform === 'ALL' ? '전체 4기종' : state.mapPlatform}</strong> · ${act.length}개국 · 대체대상 <strong>${sumU.toLocaleString()}대</strong>`;
}

function renderVipPieceBar() {
  const el = document.getElementById('vipPieceBar');
  const roles = Object.keys(VIP_PIECES);
  const ps = getMapPeriodStats();
  const miniSvg = r => {
    const vp = VIP_PIECES[r];
    return `<svg class="vip-mini-svg" viewBox="-9 -9 18 18"><circle r="7.5" fill="${vp.fill}" stroke="${vp.rim}" stroke-width="1.4"/>${vp.glyph}</svg>`;
  };
  el.innerHTML = [
    `<button class="vip-piece-btn ${state.vipRole === 'ALL' ? 'active' : ''}" data-r="ALL" type="button">VIP 전체 (${ps.totalVipEvents})</button>`,
    ...roles.map(r => {
      const cnt = ps.vipRoleCounts[r] || 0;
      return `<button class="vip-piece-btn ${state.vipRole === r ? 'active' : ''}" data-r="${r}" type="button">${miniSvg(r)}${r} (${cnt})</button>`;
    }),
    `<button class="vip-piece-btn ${state.vipRole === 'OFF' ? 'active' : ''}" data-r="OFF" type="button">숨김</button>`
  ].join('');
  el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    state.vipRole = b.dataset.r;
    renderVipPieceBar();
    renderVipPiecesOnMap(); // Never touches or flickers the defense budget chart!
  }));
}

// Lightweight Angular-Distance Ring Decimator with Exact Spherical Area Winding Guard
// Guarantees ZERO inverted polygons (d3.geoArea check) while cutting 50m vertices by 60~85%!
function simplifyGeoForMap(fc, minDeg, dropTinyRingsDeg = 0) {
  const minSq = minDeg * minDeg;
  const simpRing = (ring) => {
    if (!ring || ring.length <= 6) return ring;
    let minX = 180, maxX = -180, minY = 90, maxY = -90;
    if (dropTinyRingsDeg > 0) {
      for (let i = 0; i < ring.length; i++) {
        const x = ring[i][0], y = ring[i][1];
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      if (Math.max(maxX - minX, maxY - minY) < dropTinyRingsDeg) return null;
    }
    const out = [ring[0]];
    let lx = ring[0][0], ly = ring[0][1];
    for (let i = 1; i < ring.length - 1; i++) {
      const dx = ring[i][0] - lx, dy = ring[i][1] - ly;
      if (dx * dx + dy * dy >= minSq) {
        out.push(ring[i]);
        lx = ring[i][0]; ly = ring[i][1];
      }
    }
    out.push(ring[ring.length - 1]);
    return out.length >= 4 ? out : ring;
  };
  const features = [];
  for (const f of (fc.features || [])) {
    const g = f.geometry;
    if (!g) continue;
    const origArea = d3.geoArea(f);
    let coords;
    if (g.type === 'Polygon') {
      coords = g.coordinates.map(simpRing).filter(Boolean);
      if (!coords.length) coords = [g.coordinates[0]];
    } else if (g.type === 'MultiPolygon') {
      coords = g.coordinates
        .map(poly => {
          const r = poly.map(simpRing).filter(Boolean);
          return r.length ? r : null;
        })
        .filter(Boolean);
      if (!coords.length) coords = [g.coordinates[0]];
    } else {
      coords = g.coordinates;
    }
    let feat = { type: 'Feature', id: f.id, properties: f.properties, geometry: { type: g.type, coordinates: coords } };
    // Winding-order safety gate: if decimation ever inverted a ring (area jumps to > 2*PI or >1.35x original), keep original safe geometry!
    const newArea = d3.geoArea(feat);
    if (newArea > 2 * Math.PI || (origArea > 0 && newArea > origArea * 1.35 + 0.002)) {
      feat = { type: 'Feature', id: f.id, properties: f.properties, geometry: g };
    }
    if (dropTinyRingsDeg > 0) {
      const b = d3.geoBounds(feat);
      const lonSpan = b[1][0] >= b[0][0] ? (b[1][0] - b[0][0]) : (360 - b[0][0] + b[1][0]);
      const latSpan = Math.abs(b[1][1] - b[0][1]);
      feat._c = d3.geoCentroid(feat);
      feat._cullLimit = (lonSpan > 65 || latSpan > 50) ? 99 : (Math.PI / 2 + (Math.hypot(lonSpan, latSpan) * Math.PI / 360) + 0.16);
    }
    features.push(feat);
  }
  return { type: 'FeatureCollection', features };
}

// ==================== D3 EDGE-TO-EDGE 2D NATURAL EARTH & 3D ORTHOGRAPHIC GLOBE ====================
function initMap(forceRebuild = false) {
  const box = document.getElementById('mapViewport');
  if (!box) return;
  const rect = box.getBoundingClientRect();
  const w = Math.max(280, Math.round(rect.width || box.clientWidth || 360));
  const h = Math.max(220, Math.round(rect.height || box.clientHeight || 260));

  // Skip full 241-path SVG rebuild when switching back to Tab 01 at the same viewport size & engine!
  if (!forceRebuild && svg && mapRenderedEngine === state.mapEngine && Math.abs(w - mapRenderedW) <= 8 && Math.abs(h - mapRenderedH) <= 8) {
    return;
  }

  mapW = w;
  mapH = h;
  mapRenderedW = w;
  mapRenderedH = h;
  mapRenderedEngine = state.mapEngine;
  cachedBasePieceScale = w < 480 ? 0.64 : w < 820 ? 0.8 : 1;

  svg = d3.select('#mapSvg').attr('viewBox', `0 0 ${w} ${h}`).attr('preserveAspectRatio', 'xMidYMid meet');
  svg.selectAll('*').remove();

  const is3d = state.mapEngine === '3d';
  box.classList.toggle('is-3d', is3d);
  document.getElementById('globeQuickNav').style.display = is3d ? 'flex' : 'none';

  const featuresToDraw = is3d ? (geo3d || geo50) : (geo2d || geo50);
  const fitBoundsGeo = geoHabitable || geo50;
  if (is3d) {
    // Full unclipped close-up Earth sphere (fills 98% of viewport height — crisp, close, zero edge crop!)
    baseGlobeR = Math.round(Math.min(w * 0.48, h * 0.49));
    projection = d3.geoOrthographic().scale(baseGlobeR).translate([w / 2, h / 2]).rotate(state.globeRot).clipAngle(90).precision(2.2);
  } else {
    // Closer 2D overview: fits habitable continent bounds (excluding high-Arctic Greenland / sub-Antarctic islands from fitExtent) + 1.20x close-in boost!
    projection = d3.geoNaturalEarth1().fitExtent([[-14, -8], [w + 14, h + 10]], fitBoundsGeo);
    const baseS = projection.scale();
    const baseT = projection.translate();
    const zoomBoost = w < 640 ? 1.15 : 1.20;
    projection.scale(baseS * zoomBoost).translate([
      w / 2 + (baseT[0] - w / 2) * zoomBoost - w * 0.015,
      h / 2 + (baseT[1] - h / 2) * zoomBoost + h * 0.015
    ]);
  }
  pathGen = d3.geoPath(projection);

  // Clicking empty ocean smoothly resets back to global world map when focused
  svg.on('click', (ev) => {
    if (ev.target === svg.node() && state.mapFocused) resetMapFocus();
  });

  gRoot = svg.append('g');
  if (is3d) {
    gRoot.append('path').datum({ type: 'Sphere' }).attr('class', 'sphere-bg').attr('d', pathGen)
      .attr('fill', '#161C24').attr('stroke', '#3A4452').attr('stroke-width', 1.2);
  }
  gRoot.append('path').datum(d3.geoGraticule().step([20, 20])()).attr('class', 'grat').attr('d', pathGen)
    .attr('fill', 'none').attr('stroke', GRAPHITE_THEME.graticule).attr('stroke-width', 0.55);

  gWorld = gRoot.append('g');
  gFocus = gRoot.append('g');
  gLabels = gRoot.append('g');
  gPieces = gRoot.append('g');

  const tip = document.getElementById('mapTip');
  let lastHoverIso = null;
  gWorld.selectAll('path')
    .data(featuresToDraw.features)
    .join('path')
    .attr('d', pathGen)
    .attr('class', 'c-path')
    .style('cursor', d => byIso[d.properties.iso3] ? 'pointer' : 'default')
    .on('mousemove', (ev, d) => {
      const iso = d.properties.iso3;
      const c = byIso[iso];
      if (!c) { tip.style.display = 'none'; lastHoverIso = null; return; }
      const r = box.getBoundingClientRect();
      tip.style.display = 'block';
      tip.style.left = Math.min(r.width - 250, Math.max(10, ev.clientX - r.left + 14)) + 'px';
      tip.style.top = Math.max(10, ev.clientY - r.top - 12) + 'px';
      if (lastHoverIso !== iso) {
        lastHoverIso = iso;
        const pm = getPlatMetrics(c, state.mapPlatform);
        const expTxt = (c.kai_exports && c.kai_exports.length)
          ? `<div class="mt-sub" style="color:#9BBDF0">KAI 기수출: ${c.kai_exports.map(x => `${esc(x.model)} ${x.count}대`).join(' · ')}</div>` : '';
        const allFl = getCleanFleets(c).filter(f => f.count > 0);
        const flLine = allFl.length
          ? `<div class="mt-sub" style="color:#CBD5E1;margin-top:3px;border-top:1px solid rgba(255,255,255,0.12);padding-top:3px">${allFl.map(f => `${esc(f.model.split('/')[0].trim())} <b>${f.count}대</b>(${f.age}년)`).join(' · ')}</div>` : '';
        tip.innerHTML = `<b>${esc(c.name_ko)}</b> · ${esc(c.stage_label)}<div class="mt-sub">${state.mapPlatform === 'ALL' ? `총 노후 ${pm.count}대 · 평균 ${pm.age}년` : `${state.mapPlatform} 적합도 ${pm.score}점 · ${pm.count}대 (${pm.age}년)`} · 예산 $${c.budget_usd_b}B</div>${flLine}${expTxt}`;
      }
    })
    .on('mouseleave', () => { tip.style.display = 'none'; lastHoverIso = null; })
    .on('click', (ev, d) => {
      const iso = d.properties.iso3;
      if (!byIso[iso]) return;
      selectCountryOnMap(iso);
    });

  if (is3d) {
    currentZoomK = 1;
    const drag = d3.drag()
      .on('drag', ev => {
        const k = 78 / projection.scale();
        state.globeRot = [state.globeRot[0] + ev.dx * k, Math.max(-70, Math.min(70, state.globeRot[1] - ev.dy * k))];
        if (!globeDragRaf) {
          globeDragRaf = requestAnimationFrame(() => {
            globeDragRaf = 0;
            projection.rotate(state.globeRot);
            redrawGlobeFrame();
          });
        }
      })
      .on('end', () => renderMapLabels());
    svg.on('.zoom', null).call(drag);
    document.getElementById('zIn').onclick = () => { projection.scale(Math.min(1300, projection.scale() * 1.25)); redrawGlobeFrame(); renderMapLabels(); };
    document.getElementById('zOut').onclick = () => { projection.scale(Math.max(180, projection.scale() / 1.25)); redrawGlobeFrame(); renderMapLabels(); };
    document.getElementById('zReset').onclick = () => resetMapFocus();
  } else {
    currentZoomK = 1;
    zoomBeh = d3.zoom().scaleExtent([1, 6.5]).on('zoom', ev => {
      currentZoomK = ev.transform.k;
      const invSqrtK = 1 / Math.sqrt(currentZoomK);
      gRoot.attr('transform', ev.transform);
      // vector-effect: non-scaling-stroke handles 241 path borders on GPU (ZERO 241-path stroke loop!)
      gLabels.selectAll('text').attr('font-size', d => (d.sel ? 11.5 : 10) * invSqrtK);
      const ps = cachedBasePieceScale * invSqrtK;
      gPieces.selectAll('g.vip-piece').attr('transform', d => `translate(${d.px},${d.py}) scale(${ps})`);
      gFocus.selectAll('g.focus-beacon').attr('transform', d => `translate(${d.px},${d.py}) scale(${invSqrtK})`);
    });
    svg.on('.drag', null).call(zoomBeh);
    document.getElementById('zIn').onclick = () => svg.transition().duration(180).call(zoomBeh.scaleBy, 1.45);
    document.getElementById('zOut').onclick = () => svg.transition().duration(180).call(zoomBeh.scaleBy, 1 / 1.45);
    document.getElementById('zReset').onclick = () => resetMapFocus();
  }

  renderMapStyles();
  updateMapFocusBar();
  tabInitialized.map = true;
}

// 60fps ZERO-DOM-THRASH 3D Globe Frame Update:
// Uses 88%-decimated geo3d + exact bounding-sphere far-hemisphere culling + zero DOM creation/frame!
function redrawGlobeFrame() {
  const center = [-state.globeRot[0], -state.globeRot[1]];
  gRoot.select('.sphere-bg').attr('d', pathGen);
  gRoot.select('.grat').attr('d', pathGen);
  gWorld.selectAll('path.c-path').each(function (d) {
    if (d._c && d._cullLimit < 50 && d3.geoDistance(d._c, center) > d._cullLimit) {
      if (this.style.display !== 'none') this.style.display = 'none';
      return;
    }
    const pStr = pathGen(d);
    if (!pStr) {
      if (this.style.display !== 'none') this.style.display = 'none';
      return;
    }
    if (this.style.display === 'none') this.style.display = '';
    this.setAttribute('d', pStr);
  });

  const selC = byIso[state.selectedIso];
  gFocus.selectAll('g.focus-beacon').each(function () {
    if (!selC || !isPointVisibleOnGlobe(selC.coords)) {
      this.style.display = 'none';
      return;
    }
    const pt = projection(selC.coords);
    if (!pt) { this.style.display = 'none'; return; }
    this.style.display = '';
    this.setAttribute('transform', `translate(${pt[0]},${pt[1]})`);
  });

  const ps = cachedBasePieceScale;
  gPieces.selectAll('g.vip-piece').each(function (d) {
    if (!d.coords || !isPointVisibleOnGlobe(d.coords)) {
      this.style.display = 'none';
      return;
    }
    const pt = projection(d.coords);
    if (!pt) { this.style.display = 'none'; return; }
    d.px = pt[0]; d.py = pt[1] - 11;
    this.style.display = '';
    this.setAttribute('transform', `translate(${d.px},${d.py}) scale(${ps})`);
  });

  gLabels.selectAll('text.map-c-label').each(function (d) {
    if (!d.coords || !isPointVisibleOnGlobe(d.coords)) {
      this.style.display = 'none';
      return;
    }
    const pt = projection(d.coords);
    if (!pt) { this.style.display = 'none'; return; }
    this.style.display = '';
    this.setAttribute('x', pt[0]);
    this.setAttribute('y', pt[1] + (d.sel ? 18 : 6));
  });
}

function isPointVisibleOnGlobe(coords) {
  if (state.mapEngine !== '3d') return true;
  const center = [-state.globeRot[0], -state.globeRot[1]];
  return d3.geoDistance(coords, center) < Math.PI / 2 - 0.08;
}

function renderMapStyles() {
  // Instant attribute update (zero 160ms 241-path SVG transition lag!)
  gWorld.selectAll('path.c-path')
    .attr('fill', d => {
      const c = byIso[d.properties.iso3];
      if (!c || (state.mapPlatform !== 'ALL' && !c.target_platforms.includes(state.mapPlatform))) return GRAPHITE_THEME.land;
      return getMapFill(c);
    })
    .attr('fill-opacity', d => {
      const iso = d.properties.iso3;
      const c = byIso[iso];
      if (!c || (state.mapPlatform !== 'ALL' && !c.target_platforms.includes(state.mapPlatform))) return state.mapFocused ? 0.58 : 1;
      if (!state.mapFocused) return 0.92;
      return iso === state.selectedIso ? 1 : 0.36; // Crisp spotlight dimming when zoomed onto selected country!
    })
    .attr('stroke', d => {
      const iso = d.properties.iso3;
      if (iso === state.selectedIso && state.mapFocused) return '#F0F5FA';
      if (iso === state.selectedIso) return GRAPHITE_THEME.focusRing;
      return byIso[iso] ? GRAPHITE_THEME.activeBorder : GRAPHITE_THEME.border;
    })
    .attr('stroke-width', d => (d.properties.iso3 === state.selectedIso && state.mapFocused ? 1.45 : d.properties.iso3 === state.selectedIso ? 1.05 : 0.6));

  renderFocusBeacon();
  renderMapLabels();
  renderVipPiecesOnMap();
  renderMapDockLegend();
}

function renderFocusBeacon() {
  gFocus.selectAll('*').remove();
  const selC = byIso[state.selectedIso];
  if (!selC || !isPointVisibleOnGlobe(selC.coords)) return;
  const pt = projection(selC.coords);
  if (!pt) return;
  const bg = gFocus.selectAll('g.focus-beacon').data([{ px: pt[0], py: pt[1] }]).join('g')
    .attr('class', 'focus-beacon')
    .attr('transform', `translate(${pt[0]},${pt[1]}) scale(${1 / Math.sqrt(currentZoomK)})`)
    .style('pointer-events', 'none');
  bg.append('circle').attr('class', 'focus-pulse-ring').attr('r', 12).attr('fill', 'none').attr('stroke', '#4CC3EA').attr('stroke-width', 1.4).attr('opacity', 0.85);
  bg.append('circle').attr('r', 11).attr('fill', 'none').attr('stroke', GRAPHITE_THEME.focusRing).attr('stroke-width', 1.25).attr('stroke-dasharray', '3 2.5').attr('opacity', 0.85);
  bg.append('circle').attr('r', 3.4).attr('fill', GRAPHITE_THEME.focusRing).attr('stroke', '#1E242C').attr('stroke-width', 1.2);
}

function renderMapLabels() {
  const placed = [];
  const vpW = document.getElementById('mapViewport')?.clientWidth || 900;
  const zoomDiv = Math.sqrt(Math.max(1, currentZoomK));
  const minDx = (vpW < 480 ? 58 : vpW < 820 ? 48 : 42) / zoomDiv;
  const minDy = (vpW < 480 ? 22 : vpW < 820 ? 18 : 15) / zoomDiv;
  const baseFont = vpW < 480 ? 8.5 : 10;

  const ordered = [...countries].sort((a, b) => {
    const aSel = a.iso3 === state.selectedIso ? 1 : 0, bSel = b.iso3 === state.selectedIso ? 1 : 0;
    const aAct = (state.mapPlatform === 'ALL' || a.target_platforms.includes(state.mapPlatform)) ? 1 : 0;
    const bAct = (state.mapPlatform === 'ALL' || b.target_platforms.includes(state.mapPlatform)) ? 1 : 0;
    return (bSel - aSel) || (bAct - aAct) || (b.stage_tier - a.stage_tier) || (b.total_legacy_count - a.total_legacy_count);
  });

  const showList = [];
  for (const c of ordered) {
    if (state.mapPlatform !== 'ALL' && !c.target_platforms.includes(state.mapPlatform)) continue;
    const vis = isPointVisibleOnGlobe(c.coords);
    const pt = projection(c.coords);
    if (!vis || !pt) continue;
    if (placed.some(p => Math.abs(p[0] - pt[0]) < minDx && Math.abs(p[1] - pt[1]) < minDy)) continue;
    placed.push(pt);
    showList.push({
      iso3: c.iso3, coords: c.coords, vis: true,
      px: pt[0], py: pt[1] + (c.iso3 === state.selectedIso ? 18 : 6),
      name: c.name_ko.replace('(UAE)', '').replace('아랍에미리트', 'UAE').replace('남아프리카공화국', '남아공').replace('사우디아라비아', '사우디'),
      sel: c.iso3 === state.selectedIso
    });
  }

  // Crisp text-shadow labels (NO thick SVG stroke halo that breaks in Samsung Dark Mode!)
  gLabels.selectAll('text')
    .data(showList, d => d.iso3)
    .join('text')
    .attr('class', 'map-c-label')
    .attr('x', d => d.px)
    .attr('y', d => d.py)
    .style('display', d => d.vis ? '' : 'none')
    .attr('text-anchor', 'middle')
    .attr('font-size', d => (d.sel ? baseFont + 1.5 : baseFont) / Math.sqrt(currentZoomK))
    .attr('font-weight', d => d.sel ? 800 : 700)
    .attr('fill', GRAPHITE_THEME.textFill)
    .text(d => d.name);
}

function renderVipPiecesOnMap() {
  gPieces.selectAll('*').remove();
  if (state.vipRole === 'OFF') return;
  const tip = document.getElementById('mapTip');
  const box = document.getElementById('mapViewport');
  const pieces = [];

  const ROLE_PRIORITY = ['대통령·정상', '국방장관', '방사청장', '외교장관', '참모총장'];
  const ps = getMapPeriodStats();
  for (const p of ps.vipPins) {
    const c = byIso[p.iso3];
    if (!c || (state.mapPlatform !== 'ALL' && !c.target_platforms.includes(state.mapPlatform))) continue;
    if (state.vipRole !== 'ALL' && !(p.vip_roles || []).includes(state.vipRole)) continue;
    const vis = isPointVisibleOnGlobe(p.coords);
    const base = projection(p.coords);
    if (state.mapEngine !== '3d' && (!vis || !base)) continue;
    const availRoles = p.vip_roles || ['대통령·정상'];
    const primaryRole = state.vipRole === 'ALL'
      ? (ROLE_PRIORITY.find(r => availRoles.includes(r)) || availRoles[0])
      : state.vipRole;
    pieces.push({
      key: `${p.iso3}_${primaryRole}`, iso3: p.iso3, coords: p.coords, vis: vis && Boolean(base),
      name: p.name, role: primaryRole,
      allRoles: availRoles, count: p.vip_count || 1,
      title: p.latest_title, px: base ? base[0] : -999, py: base ? base[1] - 11 : -999
    });
  }

  const basePieceScale = cachedBasePieceScale;
  const grp = gPieces.selectAll('g.vip-piece')
    .data(pieces, d => d.key)
    .join('g')
    .attr('class', 'vip-piece')
    .style('display', d => d.vis ? '' : 'none')
    .attr('transform', d => `translate(${d.px},${d.py}) scale(${basePieceScale / Math.sqrt(currentZoomK)})`)
    .style('cursor', 'pointer')
    .on('mousemove', (ev, d) => {
      const rect = box.getBoundingClientRect();
      tip.style.display = 'block';
      tip.style.left = Math.min(rect.width - 260, Math.max(10, ev.clientX - rect.left + 14)) + 'px';
      tip.style.top = Math.max(10, ev.clientY - rect.top - 12) + 'px';
      tip.innerHTML = `<b>[${esc(d.name)} VIP 접촉 · 누적 ${d.count}건]</b><div class="mt-sub">접촉 직급: ${esc(d.allRoles.join(' · '))}</div><div class="mt-sub">${esc(d.title)}</div>`;
    })
    .on('mouseleave', () => { tip.style.display = 'none'; })
    .on('click', (ev, d) => {
      ev.stopPropagation();
      selectCountryOnMap(d.iso3);
    });

  grp.append('ellipse').attr('cx', 0).attr('cy', 8.5).attr('rx', 6.5).attr('ry', 2.4).attr('fill', 'rgba(0,0,0,0.34)');
  grp.append('circle').attr('cx', 0).attr('cy', 1.2).attr('r', 8.6).attr('fill', d => (VIP_PIECES[d.role] || VIP_PIECES['대통령·정상']).rim);
  grp.append('circle').attr('cx', 0).attr('cy', -0.4).attr('r', 8.2)
    .attr('fill', d => (VIP_PIECES[d.role] || VIP_PIECES['대통령·정상']).fill)
    .attr('stroke', d => (VIP_PIECES[d.role] || VIP_PIECES['대통령·정상']).rim)
    .attr('stroke-width', 1.4);
  grp.append('g').attr('transform', 'translate(0,-0.4)').html(d => (VIP_PIECES[d.role] || VIP_PIECES['대통령·정상']).glyph);
  // Crisp miniature count pill for multi-contact nations (24.01~26.12)
  const badge = grp.filter(d => d.count > 1);
  badge.append('rect').attr('x', 5).attr('y', -11).attr('width', d => d.count >= 10 ? 16 : 12).attr('height', 11).attr('rx', 5.5).attr('fill', '#1C2026').attr('stroke', '#F4F3EF').attr('stroke-width', 0.9);
  badge.append('text').attr('x', d => d.count >= 10 ? 13 : 11).attr('y', -3.3).attr('text-anchor', 'middle').attr('font-size', 7.5).attr('font-weight', 800).attr('fill', '#FFFFFF').text(d => d.count);
}

function updateMapFocusBar() {
  const bar = document.getElementById('mapFocusBar');
  if (!bar) return;
  const c = byIso[state.selectedIso];
  if (!state.mapFocused || !c) {
    bar.style.display = 'none';
    return;
  }
  bar.style.display = 'inline-flex';
  document.getElementById('mfbDot').style.background = STAGE_BADGE_LIGHT[c.stage_tier || 2] || '#4CC3EA';
  document.getElementById('mfbName').textContent = c.name_ko;
  document.getElementById('mfbEn').textContent = c.name_en || c.iso3;
}

function flyToCountryOnMap(iso) {
  const c = byIso[iso];
  if (!c || !svg || !projection) return;

  if (state.mapEngine === '3d') {
    const startRot = [...state.globeRot];
    const endRot = [-c.coords[0], -c.coords[1]];
    const startScale = projection.scale();
    const targetScale = Math.min(baseGlobeR * 1.58, 560);
    const interpRot = d3.interpolate(startRot, endRot);
    const interpScale = d3.interpolateNumber(startScale, targetScale);
    d3.transition().duration(420).ease(d3.easeCubicOut).tween('globeFly', () => t => {
      state.globeRot = interpRot(t);
      projection.rotate(state.globeRot).scale(interpScale(t));
      redrawGlobeFrame();
    }).on('end', () => renderMapLabels());
    return;
  }

  if (!zoomBeh) return;
  const feat = geoFeatByIso[iso];
  const pt = projection(c.coords);
  if (!pt) return;

  let cx = pt[0], cy = pt[1], k = 3.2;
  const giantScale = { USA: 2.35, CAN: 2.1, AUS: 2.45, BRA: 2.3, IND: 2.8, SAU: 3.1 };
  if (giantScale[iso]) {
    k = giantScale[iso];
  } else if (feat) {
    const b = pathGen.bounds(feat);
    const dx = Math.abs(b[1][0] - b[0][0]);
    const dy = Math.abs(b[1][1] - b[0][1]);
    // Guard against antimeridian/overseas-territory bounding boxes (e.g. France, USA)
    if (dx > 0.5 && dy > 0.5 && dx < mapW * 0.58 && dy < mapH * 0.65) {
      cx = (b[0][0] + b[1][0]) / 2;
      cy = (b[0][1] + b[1][1]) / 2;
      k = Math.min(5.2, Math.max(2.1, 0.36 / Math.max(dx / mapW, dy / mapH)));
    }
  }

  const targetT = d3.zoomIdentity.translate(mapW / 2 - k * cx, mapH / 2 - k * cy).scale(k);
  svg.interrupt()
    .transition()
    .duration(380)
    .ease(d3.easeCubicOut)
    .call(zoomBeh.transform, targetT)
    .on('end', () => renderMapLabels());
}

function resetMapFocus() {
  state.mapFocused = false;
  updateMapFocusBar();
  renderMapStyles();
  if (!svg || !projection) return;
  if (state.mapEngine === '3d') {
    const startRot = [...state.globeRot];
    const startScale = projection.scale();
    const interpRot = d3.interpolate(startRot, [-62, -20]);
    const interpScale = d3.interpolateNumber(startScale, baseGlobeR);
    d3.transition().duration(320).ease(d3.easeCubicOut).tween('globeReset', () => t => {
      state.globeRot = interpRot(t);
      projection.rotate(state.globeRot).scale(interpScale(t));
      redrawGlobeFrame();
    }).on('end', () => renderMapLabels());
  } else if (zoomBeh) {
    svg.interrupt()
      .transition()
      .duration(300)
      .ease(d3.easeCubicOut)
      .call(zoomBeh.transform, d3.zoomIdentity)
      .on('end', () => renderMapLabels());
  }
}

function selectCountryOnMap(iso, { flyTo = true } = {}) {
  state.selectedIso = iso;
  state.chronTrack = 'ALL';
  if (flyTo) state.mapFocused = true;
  renderMapStyles();
  updateMapFocusBar();
  if (flyTo) flyToCountryOnMap(iso);
  renderCountrySpec(iso, 'countryDrawer');
  const drw = document.getElementById('countryDrawer');
  if (drw) {
    drw.classList.remove('spec-reveal');
    void drw.offsetWidth;
    drw.classList.add('spec-reveal');
  }
  document.querySelectorAll('#arBody .ar-card').forEach(c => c.classList.toggle('active-host', c.dataset.iso === iso));
}

// ==================== COUNTRY SPEC PANEL (MERGED AIRCRAFT BASIS + COUNTRY-ONLY CHRONICLE!) ====================
async function renderCountrySpec(iso, mountId) {
  const c = byIso[iso];
  if (!c) return;
  const pane = document.getElementById(mountId);
  const fls = getCleanFleets(c);
  const chartId = `bChart_${mountId}`;

  // Merge exact legacy aircraft name + count + age + 6-factor score math & competitor barrier right into each KAI bar!
  const platRows = PLATFORMS.map(p => {
    const score = c.platform_scores?.[p];
    const bd = c.platform_score_breakdown?.[p];
    const col = PLAT_COLORS[p];
    if (score === null || score === undefined) {
      return `<div class="sp-item na"><div class="sp-row"><span class="sp-lbl" style="color:${col}">${p}</span><div class="sp-track"><div class="sp-fill" style="width:0%"></div></div><span class="sp-val" style="color:var(--muted)">-</span></div></div>`;
    }
    const matching = fls.filter(f => f.kai === p);
    const basisHtml = matching.length
      ? matching.map(f => {
          const detailLine = f.vDetail
            ? `<div class="sp-vdetail" title="${esc(f.vSource || '')}">↳ ${esc(f.vDetail)}</div>`
            : '';
          return `<div class="sp-basis-row"><span class="b-model">${esc(f.model)}</span> <span class="b-meta">${f.count}대 · 노후 ${f.age}년</span> ${buildFleetVerifyBadge(f, false)}${detailLine}</div>`;
        }).join('')
      : `<span class="b-meta">전체 기단 평균 ${c.avg_fleet_age}년 · ${c.total_legacy_count}대 · ${esc(c.stage_label)}</span>`;

    const mathHtml = bd ? `
      <div class="sp-math">
        <span>노후+${bd.age} · 물량+${bd.vol} · 예산+${bd.budget} · 단계+${bd.stage} · 동향+${bd.momentum}</span>
        ${bd.comp_penalty < 0 ? `<span class="comp-pen-chip">경쟁 ${bd.comp_penalty} (${esc((bd.rivals || []).slice(0, 3).join('·') || '타기종 경합')})</span>` : `<span style="color:var(--c-kuh);font-weight:700">경쟁장벽 낮음</span>`}
      </div>` : '';

    return `
      <div class="sp-item has-score" data-iso="${esc(c.iso3)}" data-plat="${p}">
        <div class="sp-row">
          <span class="sp-lbl" style="color:${col}">${p}</span>
          <div class="sp-track"><div class="sp-fill" style="width:${score}%;background:${col}"></div></div>
          <span class="sp-val" style="color:${col}">${score}</span>
        </div>
        <div class="sp-basis"><span class="b-meta">근거:</span> ${basisHtml}</div>
        ${mathHtml}
      </div>`;
  }).join('');

  const hist = c.budget_history || [];
  const budgetBlock = hist.length
    ? `<div id="${chartId}" style="width:100%;height:112px;min-height:112px"></div>`
    : `<div class="budget-fallback">World Bank 연간 시계열 미공개 국가 · 공개 추정 국방예산 <strong>$${c.budget_usd_b}B</strong> (GDP ${c.budget_gdp_pct}%)</div>`;

  const expList = c.kai_exports || [];
  const syncDt = briefingsIndex.latest_date || '2026-12-27';
  const kaiExportBox = expList.length
    ? `<div class="kai-exp-box">
        <div class="keb-head">
          <span class="keb-title">KAI 공식 기수출 실적</span>
          <span class="keb-tot">누적 ${c.kai_export_total}대</span>
        </div>
        <div class="keb-list">
          ${expList.map(x => `<div class="keb-row"><strong>${esc(x.model)} ${x.count}대</strong> <span>(${esc(x.year)}) · ${esc(x.note)}</span></div>`).join('')}
        </div>
        <div class="spec-src-note">※ 출처: 한국항공우주산업(KAI) 공식 발표 · koreaaero.com (${esc(syncDt.slice(0, 7))} 기준)</div>
      </div>`
    : '';

  pane.innerHTML = `
    <div class="spec-head">
      <div>
        <div class="spec-name">${esc(c.name_ko)} <span class="mono" style="font-size:11.5px;color:var(--muted)">${esc(c.iso3)}</span></div>
        <div class="spec-sub">${esc(c.procurement_stage)} · ${esc(c.continent)}</div>
      </div>
      <span class="stage-pill" style="background:${STAGE_BADGE_LIGHT[c.stage_tier || 2]}">${esc(c.stage_label)}</span>
    </div>

    ${kaiExportBox}

    <div class="score-panel">
      <div class="sp-head">
        <span>KAI 기종별 적합도 · 노후 근거 · 경쟁장벽</span>
        <button class="sp-guide-link" type="button" onclick="document.getElementById('scoreGuideModal').style.display='flex'">산출 공식?</button>
      </div>
      ${platRows}
      <div class="spec-src-note">
        ※ 기단 출처: ${esc(c.fleet_source_name || 'FlightGlobal WAF · 공군 공식 공개현황')} (동기화: ${esc(c.fleet_synced_at || syncDt)})
        ${c.fleet_source_url ? `<a class="spec-src-link" href="${esc(c.fleet_source_url)}" target="_blank" rel="noopener">공군 보유현황 원문 ↗</a>` : ''}
        ${(c.fleet_source_urls_extra || []).map((u, idx) => `<a class="spec-src-link" href="${esc(u)}" target="_blank" rel="noopener">육·해군 항공 원문${(c.fleet_source_urls_extra.length > 1 ? ` ${idx + 1}` : '')} ↗</a>`).join('')}
      </div>
    </div>

    <div class="kpi4">
      <div class="kcell has-pop" data-ktype="count" data-iso="${esc(c.iso3)}" title="커서/탭 시 기단별 노후 대수 합산 근거 표시"><span>총 노후기 ⓘ</span><strong>${c.total_legacy_count}대</strong></div>
      <div class="kcell has-pop" data-ktype="age" data-iso="${esc(c.iso3)}" title="커서/탭 시 기단별 가중평균 기령 산출 근거 표시"><span>평균 기령 ⓘ</span><strong>${c.avg_fleet_age}년</strong></div>
      <div class="kcell"><span>국방예산</span><strong>$${c.budget_usd_b}B</strong></div>
      <div class="kcell"><span>예상 소요</span><strong>${esc(c.expected_window.replace(/^(\d{4})-20(\d{2})$/, '$1-$2'))}</strong></div>
    </div>

    <div class="sec-h"><span>국방예산 추이 ($B)</span><span style="color:var(--muted);font-weight:500">GDP ${c.budget_gdp_pct}%</span></div>
    ${budgetBlock}
    <div class="spec-src-note">
      ※ 예산 출처: World Bank Open API · 2020~2025 공식 통계 (동기화: ${esc(syncDt)}${hist.length ? '' : ' · 미공시 추정치'})
      ${c.budget_source_url ? `<a class="spec-src-link" href="${esc(c.budget_source_url)}" target="_blank" rel="noopener">국방비 원본 CSV ↗</a>` : ''}
    </div>

    <div class="vtl-head">
      <span style="font-size:11.5px;font-weight:800">${esc(c.name_ko)} 연혁 (24.01~)</span>
      <div style="display:flex;gap:4px;flex-wrap:wrap">
        <div class="seg" id="chronYear_${mountId}">
          <button class="active" data-yr="ALL" type="button">전체</button>
          <button data-yr="2027" type="button">27</button>
          <button data-yr="2026" type="button">26</button>
          <button data-yr="2025" type="button">25</button>
          <button data-yr="2024" type="button">24</button>
        </div>
        <div class="seg" id="chronFilter_${mountId}">
          <button class="active" data-tr="ALL" type="button">전체</button>
          <button data-tr="A" type="button">자사</button>
          <button data-tr="B" type="button">경쟁사</button>
          <button data-tr="C" type="button">VIP</button>
        </div>
      </div>
    </div>
    <div class="vtl" id="chron_${mountId}"></div>
  `;

  if (hist.length) {
    const ch = getOrInitChart(chartId, chartId);
    if (ch) {
      ch.setOption({
        animationDuration: 110,
        grid: { top: 8, right: 8, bottom: 20, left: 40 },
        tooltip: { trigger: 'axis', valueFormatter: v => `$${v}B` },
        xAxis: { type: 'category', data: hist.map(h => h.year), axisLabel: { fontSize: 10, color: '#6C737E' }, axisLine: { show: false }, axisTick: { show: false } },
        yAxis: { type: 'value', axisLabel: { fontSize: 9.5, color: '#6C737E', formatter: '${value}B' }, splitLine: { lineStyle: { color: '#EFECE6' } } },
        series: [{ type: 'bar', data: hist.map(h => h.usd_b), itemStyle: { color: '#3A5A8C', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 20 }]
      }, true);
    }
  }

  let localTrack = 'ALL', localYear = 'ALL';
  const fBar = document.getElementById(`chronFilter_${mountId}`);
  const yBar = document.getElementById(`chronYear_${mountId}`);
  fBar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    localTrack = b.dataset.tr;
    fBar.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
    drawCountryChronicle(iso, mountId, localTrack, localYear);
  });
  yBar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    localYear = b.dataset.yr;
    yBar.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
    drawCountryChronicle(iso, mountId, localTrack, localYear);
  });

  await drawCountryChronicle(iso, mountId, localTrack, localYear);
}

async function drawCountryChronicle(iso, mountId, trackFilter, yearFilter = 'ALL') {
  if (!chronCache[iso]) {
    try { chronCache[iso] = await fetch(`./data/chronicles/${iso}.json`).then(r => r.json()); }
    catch { chronCache[iso] = { events: [] }; }
  }
  let evs = chronCache[iso].events || [];
  if (trackFilter !== 'ALL') evs = evs.filter(x => x.track === trackFilter);
  if (yearFilter !== 'ALL') evs = evs.filter(x => (x.published_at || '').startsWith(yearFilter));

  const el = document.getElementById(`chron_${mountId}`);
  if (!el) return;
  el.innerHTML = evs.length
    ? evs.map(it => `
        <div class="vtl-row">
          <div class="vtl-dt">${esc((it.published_at || '').slice(2, 10).replace(/-/g, '.'))}</div>
          <span class="vtl-dot ${it.track === 'B' ? 'b' : it.track === 'C' ? 'c' : 'a'}"></span>
          <a class="vtl-card" href="${esc(it.url)}" target="_blank" rel="noopener">
            ${buildVisualStamp(it)}
            <div style="min-width:0">
              <div class="vtl-src-row">${buildSourceOriginBadge(it.source, it.title)}</div>
              <div class="vtl-title">${esc(it.title_ko || it.title)}</div>
              <div class="vtl-sub">${esc(it.kai_implication)}</div>
            </div>
          </a>
        </div>`).join('')
    : '<div style="font-size:11.5px;color:var(--muted);padding:6px 0">해당 조건의 누적 국가 연혁이 없습니다.</div>';
}

// ==================== PINNED RESIZABLE & COLLAPSIBLE AIRSHOW SIDEBAR ====================
function renderAirshowRail() {
  const now = new Date();
  const baseDate = briefingsIndex.latest_date ? new Date(briefingsIndex.latest_date + 'T00:00:00Z') : now;
  const list = airshows.map(a => ({
    ...a, dday: Math.ceil((new Date(a.start_date + 'T00:00:00Z') - baseDate) / 86400000)
  })).filter(a => a.dday >= -7).sort((a, b) => a.dday - b.dday);

  if (list[0]) document.getElementById('arDdayVert').textContent = `D-${list[0].dday}`;
  const arFoot = document.getElementById('arFoot');
  if (arFoot) arFoot.textContent = `※ 출처: 각 글로벌 에어쇼 공식 공개 일정 (기준: ${briefingsIndex.latest_date || '2026-12-27'})`;
  document.getElementById('arBody').innerHTML = list.map(a => `
    <a class="ar-card ${a.iso3 === state.selectedIso ? 'active-host' : ''}" href="${esc(a.url || '#')}" target="_blank" rel="noopener" data-iso="${esc(a.iso3)}" title="${esc(a.url || '')}">
      <div class="ar-top">
        <span class="ar-name">${esc(a.name)}</span>
        <span class="ar-dday ${a.dday <= 90 ? 'soon' : ''}">${a.dday >= 0 ? `D-${a.dday}` : '진행중'}</span>
      </div>
      <div class="ar-meta">${esc(a.start_date.slice(2))} · ${esc(a.location)}</div>
      <div class="ar-opp">${esc(a.vip_opportunity)}</div>
      <div class="ar-plats">${(a.focus_platforms || []).map(p => `<span class="ptag ptag-${p.toLowerCase().replace('-', '')}">${p}</span>`).join('')}</div>
    </a>
  `).join('');
}

// ==================== TAB 02: CHARTS-FIRST DAILY / MONTHLY BRIEFING + SORT CONTROL ====================
function getLiveDailyEntries(ym) {
  return (briefingsIndex.dates || []).filter(x => x.month === ym && !x.is_historical_archive);
}

function getLatestDailyEntry() {
  return (briefingsIndex.dates || []).find(x => !x.is_historical_archive) || (briefingsIndex.dates || [])[0] || null;
}

function syncBriefModeButtons() {
  document.querySelectorAll('#briefModeGroup button').forEach(b => {
    b.classList.toggle('active', b.dataset.bmode === state.briefMode);
  });
  document.querySelectorAll('#briefSortGroup button').forEach(b => {
    b.classList.toggle('active', b.dataset.bsort === state.briefSort);
  });
  document.querySelectorAll('#briefOriginGroup button').forEach(b => {
    b.classList.toggle('active', b.dataset.borigin === state.briefOrigin);
  });
  const dSel = document.getElementById('dailyDateSelect');
  if (dSel) dSel.classList.toggle('hidden', state.briefMode !== 'daily');
}

function initDailySelectors() {
  const mSel = document.getElementById('dailyMonthSelect');
  const dSel = document.getElementById('dailyDateSelect');
  const months = briefingsIndex.months || [];
  const mCounts = briefingsIndex.month_counts || {};

  mSel.innerHTML = months.map(m => {
    const cnt = mCounts[m];
    return `<option value="${m}">${cnt != null ? `${m} (${cnt}건)` : m}</option>`;
  }).join('');

  const populateLiveDates = ym => {
    const dts = getLiveDailyEntries(ym);
    dSel.innerHTML = dts.map(x => `<option value="${x.date}">${x.date} (${x.track_a + x.track_b + x.track_c}건)</option>`).join('');
    return dts;
  };

  const latestLive = getLatestDailyEntry();
  state.briefMonth = latestLive ? latestLive.month : (months[0] || null);
  state.briefMode = latestLive && !latestLive.is_historical_archive ? 'daily' : 'monthly';
  if (state.briefMonth) {
    mSel.value = state.briefMonth;
    const dts = populateLiveDates(state.briefMonth);
    if (dts[0]) dSel.value = dts[0].date;
  }
  syncBriefModeButtons();

  // Mode toggle: [일간] vs [월간]
  document.getElementById('briefModeGroup').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const nextMode = b.dataset.bmode;
    if (nextMode === state.briefMode) return;
    state.briefMode = nextMode;

    if (nextMode === 'daily') {
      // If current month has no daily files (historical archive month), jump to latest live daily month
      let dts = getLiveDailyEntries(mSel.value);
      if (!dts.length) {
        const ll = getLatestDailyEntry();
        if (ll && !ll.is_historical_archive) {
          mSel.value = ll.month;
          state.briefMonth = ll.month;
          dts = populateLiveDates(ll.month);
        }
      } else {
        populateLiveDates(mSel.value);
      }
      syncBriefModeButtons();
      if (dts[0]) {
        dSel.value = dts[0].date;
        loadDailyDate(dts[0].date);
      }
    } else {
      state.briefMonth = mSel.value;
      syncBriefModeButtons();
      loadMonthlyRollup(state.briefMonth);
    }
  });

  // Sort toggle: [최신순] vs [중요도순] (ONLY updates lower briefing cards — skips 2 ECharts summary charts!)
  document.getElementById('briefSortGroup').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    state.briefSort = b.dataset.bsort;
    syncBriefModeButtons();
    renderDailyBriefingCards();
  });

  // Source origin toggle: [전체출처] vs [해외만] vs [국내만] (ONLY updates lower briefing cards!)
  document.getElementById('briefOriginGroup')?.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    state.briefOrigin = b.dataset.borigin;
    syncBriefModeButtons();
    renderDailyBriefingCards();
  });

  mSel.addEventListener('change', () => {
    state.briefMonth = mSel.value;
    if (state.briefMode === 'monthly') {
      syncBriefModeButtons();
      loadMonthlyRollup(state.briefMonth);
    } else {
      const dts = populateLiveDates(state.briefMonth);
      if (dts.length) {
        syncBriefModeButtons();
        loadDailyDate(dts[0].date);
      } else {
        // Past months before daily automation started -> seamlessly open Monthly view
        state.briefMode = 'monthly';
        syncBriefModeButtons();
        loadMonthlyRollup(state.briefMonth);
      }
    }
  });

  dSel.addEventListener('change', () => {
    if (dSel.value) loadDailyDate(dSel.value);
  });
}

async function loadDailyDate(dateStr) {
  if (!dateStr) return;
  state.dailyDate = dateStr;
  if (!dailyCache[dateStr]) {
    dailyCache[dateStr] = await fetch(`./data/daily/${dateStr}.json`).then(r => r.json());
  }
  currentDaily = dailyCache[dateStr];
  renderDailyBriefingCards();
}

async function loadMonthlyRollup(ym) {
  if (!ym) return;
  state.briefMonth = ym;
  if (!monthlyCache[ym]) {
    monthlyCache[ym] = await fetch(`./data/monthly/${ym}.json`).then(r => r.json());
  }
  currentDaily = monthlyCache[ym];
  renderDailyBriefingCards();
}

function sortBriefItems(items) {
  const arr = [...(items || [])];
  if (state.briefSort === 'score') {
    arr.sort((a, b) => {
      const ds = (Number(b.impact_score) || 3) - (Number(a.impact_score) || 3);
      if (ds !== 0) return ds;
      return Date.parse(b.published_at || b.briefing_date || 0) - Date.parse(a.published_at || a.briefing_date || 0);
    });
  } else {
    arr.sort((a, b) => Date.parse(b.published_at || b.briefing_date || 0) - Date.parse(a.published_at || a.briefing_date || 0));
  }
  return arr;
}

function buildImportanceBasisBadge(it) {
  const sc = Math.max(1, Math.min(5, Number(it.impact_score) || 3));
  const sig = it.signal_type || '';
  let lbl = '시장동향';
  if (sig === 'RFI/RFP·LOA') lbl = '입찰·계약';
  else if (sig === '노후기교체·현대화') lbl = '교체·개량';
  else if (sig === '국방예산·도입계획') lbl = '예산·도입';
  else if (it.track === 'B' || sig === '경쟁사동향') lbl = '경쟁사';
  else if (it.track === 'C') lbl = it.is_defense_agenda ? (it.has_korean_vip ? '한-방산VIP' : '외국방산VIP') : '일반외교';
  else if ((it.target_platforms || []).length && sc >= 4) lbl = '자사기종';

  const ruleText = sc === 5 ? '직접 입찰·계약·승인 마일스톤(5점)'
    : sc === 4 ? '자사기종·교체개량·경쟁사 핵심동향·한국방산VIP(4점)'
    : sc === 3 ? '일반 시장·경쟁사·해외VIP 동향(3점)'
    : '비방산 일반외교 접점(2점)';
  const tip = `${lbl} ${sc}/5점 · 기준: ${ruleText} (클릭/호버 시 상세 근거)`;
  const cls = sc >= 5 ? 's5' : sc === 4 ? 's4' : 's3';
  return `<span class="imp-chip ${cls}" data-imp-score="${sc}" data-imp-lbl="${esc(lbl)}" data-imp-rule="${esc(ruleText)}" title="${esc(tip)}">${lbl} ${sc}점</span>`;
}

function renderImpRubricBar() {
  const box = document.getElementById('briefImpRubricBox');
  const btn = document.getElementById('toggleImpRubricBtn');
  if (!box || !btn) return;
  const open = Boolean(state.dailyShowImpRubric);
  btn.classList.toggle('active', open);
  btn.textContent = open ? '점수 기준 숨기기 ▲' : '점수 기준 ▾';
  box.style.display = open ? 'block' : 'none';
  if (!open) return;
  box.innerHTML = `
    <div class="irb-head"><strong>기사 중요도 점수 (2~5점) 결정론적 산정 기준</strong><span>AI 임의 채점 없이 키워드·트랙 1:1 고정 규칙 적용 · 각 기사 카드의 점수 배지를 호버/탭해도 개별 근거 확인</span></div>
    <div class="irb-grid">
      <div class="irb-item"><span class="imp-chip s5">5점 · 입찰·계약</span><p>본계약 체결 · 추가 주문 · 구매/판매 승인 · LOA/RFP/RFI · 최종 기종 선정</p></div>
      <div class="irb-item"><span class="imp-chip s4">4점 · 핵심 동향</span><p>KAI 4기종 직접 보도 · 노후기 교체/개량 · 예산/도입계획 · 경쟁사 비행/제안 · 한국 방산VIP</p></div>
      <div class="irb-item"><span class="imp-chip s3">3점 · 일반 동향</span><p>일반 항공·방산 시장 동향 · 경쟁사 일반 보도 · 해외 국방 수뇌부 행보</p></div>
      <div class="irb-item"><span class="imp-chip s3">2점 · 일반 외교</span><p>비방산 정상·고위급 외교 접점 (후속 G2G 항공·방산 의제화 참고)</p></div>
    </div>`;
}

function itemMatchesPlatform(it, plat) {
  if (state.briefOrigin !== 'ALL') {
    const orig = detectNewsOrigin(it.source, it.title);
    if (orig !== state.briefOrigin) return false;
  }
  if (plat === 'ALL') return true;
  if ((it.target_platforms || []).includes(plat)) return true;
  if ((it.competitors || []).some(cp => COMP_CLASS_MAP[cp] === plat)) return true;
  return false;
}

function synthItemMatches(it, plat, period) {
  if (period === '90D') {
    const latest = briefingsIndex.latest_date ? new Date(briefingsIndex.latest_date + 'T00:00:00Z') : new Date();
    const cut = new Date(latest.getTime() - 90 * 86400000).toISOString().slice(0, 10);
    if ((it.d || '') < cut) return false;
  } else if (period !== 'ALL' && it.y !== period) {
    return false;
  }
  if (plat === 'ALL') return true;
  if ((it.p || []).includes(plat)) return true;
  if ((it.cp || []).some(cp => COMP_CLASS_MAP[cp] === plat)) return true;
  return false;
}

function renderDailyGatheringDrawer() {
  const drawer = document.getElementById('dailyGatheringDrawer');
  const btn = document.getElementById('toggleDailyGatherBtn');
  if (!drawer || !btn) return;
  const open = Boolean(state.dailyShowGatherGuide);
  btn.classList.toggle('active', open);
  const lbl = btn.querySelector('span');
  if (lbl) lbl.textContent = open ? '수집·필터링 기준 숨기기 ▲' : '수집·필터링 기준 ▾';
  drawer.style.display = open ? 'block' : 'none';
  if (!open) return;

  const all = synthesisArchive.items || [];
  const total = all.length;
  const intlCnt = all.filter(it => (it.o || detectNewsOrigin(it.s, it.ti)) === 'intl').length;
  const krCnt = total - intlCnt;
  const intlPct = total ? ((intlCnt / total) * 100).toFixed(1) : '0.0';
  const krPct = total ? ((krCnt / total) * 100).toFixed(1) : '0.0';
  const latestDt = briefingsIndex.latest_date || '-';

  drawer.innerHTML = `
    <div class="gd-head">
      <div>
        <strong>뉴스 게더링 · 필터링 기준 (Zero-Noise 항공방산 전용 코드 게이트)</strong>
        <span>모든 카드에 원문 링크 100% 연결 · 매일 2회(06:17 · 07:43 KST) 자동 수집 → 코드 게이트 1차 차단 → Gemini AI 2차 검수 → 공식 수주 자동 동기화</span>
      </div>
      <div class="gd-live-pills">
        <span class="gd-pill">누적 검증 <b>${total}건</b></span>
        <span class="gd-pill">해외 외신 <b>${intlCnt}건 (${intlPct}%)</b></span>
        <span class="gd-pill">국내 언론 <b>${krCnt}건 (${krPct}%)</b></span>
        <span class="gd-pill">최신 기준 <b>${esc(latestDt)}</b></span>
      </div>
    </div>
    <div class="gd-grid">
      <div class="gd-card">
        <div class="gd-ctitle"><span class="gd-step">01</span>수집 채널 (무료 공식 OSINT 13개 피드)</div>
        <ul>
          <li><b>글로벌 5대 방산 전문지 RSS:</b> Defense News · Breaking Defense · Airforce Technology · Naval News · Army Recognition</li>
          <li><b>영문 Google News 5대 정밀 쿼리:</b> KAI 4기종 직접 · 22개 경쟁기종 수주/입찰 · 군용기/소방·관용헬기 교체 · 타겟국 VIP 행보</li>
          <li><b>국문 Google News 3대 쿼리:</b> KAI 4기종·소방/산림헬기 수출 · 한-타겟국 정상/국방/방사청 협력 (수집 단계부터 잠수함·전차·자주포·천궁·관세 제외)</li>
        </ul>
      </div>
      <div class="gd-card gd-allow">
        <div class="gd-ctitle"><span class="gd-step">02</span>3대 영역 수집 허용 기준 (Inclusion)</div>
        <ul>
          <li><b>자사기종·수출:</b> FA-50·KF-21·KUH(군·소방·경찰·해경)·LAH 직접 보도, 또는 48개 타겟국 노후 항공기 교체·RFI/RFP·예산</li>
          <li><b>경쟁사 동향:</b> 22개 핵심 경쟁기종(F-35·Rafale·Gripen·F-16V·M-346·Hürjet·AW149·H145M·T129 등)의 수주·제안·비행·개발</li>
          <li><b>VIP·G2G 외교:</b> 한-타겟국 정상·국방·외교·방사청의 포괄 방산·항공 협력, 또는 타겟국 공군/국방 수뇌부의 항공·무기 현대화</li>
        </ul>
      </div>
      <div class="gd-card gd-block">
        <div class="gd-ctitle"><span class="gd-step">03</span>4중 노이즈 원천 차단 게이트 (Exclusion)</div>
        <ul>
          <li><b>비항공 무기 단독 전 트랙 차단:</b> 잠수함·K2 전차·K9 자주포·천무·천궁·해성·함정·조선소 단독 기사는 <b>VIP 포함 전 트랙 영구 차단</b> (항공기 동시 언급 시만 허용)</li>
          <li><b>비방산·가십·제3국 정쟁 차단:</b> 소비재(나이키 등)·관광·스포츠·단순 추락·국내 인사/면직·쿠데타·암살·관세·제3국 일반 외교 차단</li>
          <li><b>국어 동음이의어·매체명 오매칭 차단:</b> <code>국빈 방한→오스트리아(빈)</code>, <code>기체 인도→인도</code>, <code>Times of India→인도</code> 원천 방지</li>
          <li><b>중복·구기사 차단:</b> 30일 교차 중복제거(URL + 제목 유사도 ≥72%) · 72시간 신선도 컷오프 · 당일 동일 경쟁기종 통합</li>
        </ul>
      </div>
      <div class="gd-card gd-sync">
        <div class="gd-ctitle"><span class="gd-step">04</span>점수 공정성 & 공식 수주 자동반영</div>
        <ul>
          <li><b>결정론적 중요도 점수(2~5점):</b> AI 임의 채점 금지 — <code>5점</code> 입찰·계약·승인 / <code>4점</code> 자사기종·교체·경쟁핵심·한-방산VIP / <code>3점</code> 일반동향 / <code>2점</code> 일반외교</li>
          <li><b>공식 수주 3중 검증 자동동기화:</b> 협상·MOU·미래형("할 것") 차단 후, <b>1등급 매체(+대수/금액) 또는 2개 이상 독립출처 교차확인</b> 시에만 1P·3P 기수출국 및 4P 기종 도감·성숙도 점수 자동 갱신 (단독 일반보도는 미반영 격리)</li>
        </ul>
      </div>
    </div>`;
}

function renderDailyBriefingCards() {
  if (!currentDaily) return;
  const p = state.dailyPlatform;
  const rawCnt = currentDaily.stats?.raw_scanned || currentDaily.total_raw_scanned || 0;
  const sortLbl = state.briefSort === 'score' ? '중요도순' : '최신순';

  if (state.briefMode === 'monthly' || currentDaily.is_monthly_rollup) {
    const mTot = (currentDaily.tracks?.A_kai_direct?.length || 0) + (currentDaily.tracks?.B_competitors?.length || 0) + (currentDaily.tracks?.C_vip_diplomacy?.length || 0);
    document.getElementById('dailyScanStat').textContent =
      `월간 종합 (${currentDaily.month || state.briefMonth}) · 총 ${mTot}건 (중복 제거) · ${sortLbl}`;
  } else {
    document.getElementById('dailyScanStat').textContent =
      `일간 브리핑 · 원문 ${rawCnt.toLocaleString()}건 스캔 · 기준일 ${currentDaily.date} · ${sortLbl}`;
  }

  const renderCol = (items, listId, countId) => {
    const filtered = sortBriefItems((items || []).filter(it => itemMatchesPlatform(it, p)));
    document.getElementById(countId).textContent = `${filtered.length}건`;
    document.getElementById(listId).innerHTML = filtered.length
      ? filtered.map(it => {
          const rivalJump = it.track === 'B' && it.competitors?.[0]
            ? `<button type="button" class="rival-cat-btn" data-rival-jump="${esc(it.competitors[0])}" title="04 기종 도감에서 KAI 기종과 1:1 비교">도감비교</button>`
            : '';
          return `
          <a class="dcard" href="${esc(it.url)}" target="_blank" rel="noopener">
            ${buildVisualStamp(it)}
            <div style="min-width:0">
              <div class="dmeta">
                <span class="dmeta-left">
                  <strong style="color:var(--ink)">${esc(it.country_name_ko)}</strong>
                  ${buildSourceOriginBadge(it.source, it.title)}
                </span>
                <span class="dmeta-right">
                  ${rivalJump}
                  ${state.briefSort === 'score' ? buildImportanceBasisBadge(it) : ''}
                  <span>${esc((it.published_at || '').slice(2, 10).replace(/-/g, '.'))}</span>
                </span>
              </div>
              <div class="dtitle">${esc(it.title_ko || it.title)}</div>
              <div class="dverdict">${esc(it.kai_implication)}</div>
            </div>
          </a>`;
        }).join('')
      : `<div class="empty-state" style="padding:18px 0">${p === 'ALL' ? '해당 기간 기사 없음' : `${p} 해당 기사 없음`}</div>`;
  };
  renderCol(currentDaily.tracks?.A_kai_direct, 'trackAList', 'trackACount');
  renderCol(currentDaily.tracks?.B_competitors, 'trackBList', 'trackBCount');
  renderCol(currentDaily.tracks?.C_vip_diplomacy, 'trackCList', 'trackCCount');
}

function renderDailyTab(forceCharts = false) {
  renderDailyGatheringDrawer();
  renderImpRubricBar();
  if (!currentDaily) return;
  const p = state.dailyPlatform;
  const per = state.dailyPeriod;
  const chartKey = `${p}|${per}`;

  // Skip expensive 485-item aggregation & 2 ECharts redraws when platform & period are unchanged!
  if (forceCharts || lastDailyChartKey !== chartKey) {
    lastDailyChartKey = chartKey;
    const perLbl = per === 'ALL'
      ? `2024.01 ~ ${briefingsIndex.latest_date || '현재'} (3개년 누적)`
      : per === '90D'
        ? `최근 90일 (${briefingsIndex.latest_date || '현재'} 기준 · 단기 급부상 추적)`
        : `${per}년 누적`;

    const srcNoteEl = document.getElementById('dailyChartSourceNote');
    if (srcNoteEl) {
      srcNoteEl.textContent = `※ 집계 출처: Defense News · Breaking Defense · Airforce Tech · Naval News · Google News(EN/KR) RSS 수집 아카이브 (집계 기준: 2024-01-01 ~ ${briefingsIndex.latest_date || '2026-12-27'})`;
    }

    const cumItems = (synthesisArchive.items || []).filter(it => synthItemMatches(it, p, per));
    const cA = cumItems.filter(x => x.t === 'A');
    const cB = cumItems.filter(x => x.t === 'B');
    const cC = cumItems.filter(x => x.t === 'C');

    document.getElementById('synthTitle').textContent =
      `${p === 'ALL' ? '전체 4기종' : p} · 수출시장 동향 요약`;
    document.getElementById('synthSub').textContent =
      `${perLbl} · 타겟국별 이슈 집중도 및 경쟁사 기종별 활동 현황`;
    document.getElementById('synthCounts').innerHTML =
      `자사·수출 <b>${cA.length}</b> · 경쟁사 <b>${cB.length}</b> · VIP·외교 <b>${cC.length}</b> (총 <b>${cumItems.length}건</b>)`;

    const byCountry = {};
    cumItems.forEach(it => {
      const k = it.c || '글로벌';
      if (k === '글로벌') return;
      if (!byCountry[k]) byCountry[k] = { name: k, iso: it.iso, A: 0, B: 0, C: 0, total: 0 };
      byCountry[k][it.t]++;
      byCountry[k].total++;
    });
    const rankedC = Object.values(byCountry).sort((a, b) => b.total - a.total).slice(0, 8).reverse();
    const chCountry = getOrInitChart('dailyCountry', 'dailyCountryChart');
    chCountry.setOption({
      animationDuration: 90,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 0, textStyle: { fontSize: 12, color: '#3F4650' } },
      grid: { top: 30, right: 20, bottom: 22, left: 90 },
      xAxis: { type: 'value', minInterval: 1, axisLabel: { color: '#6C737E' }, splitLine: { lineStyle: { type: 'dashed', color: '#ECEAE3' } } },
      yAxis: { type: 'category', data: rankedC.map(x => x.name), axisLabel: { fontWeight: 700, color: '#1C2026', fontSize: 12 } },
      series: [
        { name: '자사·수출', type: 'bar', stack: 's', barMaxWidth: 18, itemStyle: { color: '#3A5A8C' }, data: rankedC.map(x => x.A) },
        { name: '경쟁사',   type: 'bar', stack: 's', barMaxWidth: 18, itemStyle: { color: '#8C3B48' }, data: rankedC.map(x => x.B) },
        { name: 'VIP·외교', type: 'bar', stack: 's', barMaxWidth: 18, itemStyle: { color: '#2E6668' }, data: rankedC.map(x => x.C) }
      ]
    }, true);
    chCountry.off('click');
    chCountry.on('click', params => {
      const hit = rankedC[params.dataIndex];
      if (hit && hit.iso && byIso[hit.iso]) {
        document.querySelector('.nav-tab[data-tab="map"]')?.click();
        requestAnimationFrame(() => selectCountryOnMap(hit.iso));
      }
    });

    const compMap = {};
    cumItems.forEach(it => {
      (it.cp || []).forEach(cp => {
        if (p !== 'ALL' && COMP_CLASS_MAP[cp] && COMP_CLASS_MAP[cp] !== p) return;
        compMap[cp] = (compMap[cp] || 0) + 1;
      });
    });
    const rankedComp = Object.entries(compMap).sort((a, b) => b[1] - a[1]).slice(0, 8).reverse();
    const chComp = getOrInitChart('dailyComp', 'dailyCompChart');
    chComp.setOption({
      animationDuration: 90,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: v => `${v}건 (클릭 시 도감 비교)` },
      grid: { top: 14, right: 42, bottom: 22, left: 96 },
      xAxis: { type: 'value', minInterval: 1, axisLabel: { color: '#6C737E' }, splitLine: { lineStyle: { type: 'dashed', color: '#ECEAE3' } } },
      yAxis: { type: 'category', data: rankedComp.map(x => x[0]), axisLabel: { fontWeight: 700, color: '#1C2026', fontSize: 12 } },
      series: [{
        name: '경쟁사 언급',
        type: 'bar',
        barMaxWidth: 18,
        itemStyle: { color: '#8C3B48', borderRadius: [0, 3, 3, 0], cursor: 'pointer' },
        label: { show: true, position: 'right', fontWeight: 700, color: '#3F4650', formatter: '{c}건' },
        data: rankedComp.map(x => x[1])
      }]
    }, true);
    chComp.off('click');
    chComp.on('click', params => {
      const hit = rankedComp[params.dataIndex];
      if (hit && hit[0]) openCatalogForRival(hit[0]);
    });
  }

  renderDailyBriefingCards();
  tabInitialized.daily = true;
}

// ==================== TAB 03: EXCEL-GRADE FILTERABLE FLEET TABLE + OFFICIAL KAI EXPORTS ====================
function getFilteredCountries() {
  const f = state.ef;
  const cq = f.country.trim().toLowerCase();
  const mq = f.model.trim().toLowerCase();

  let list = countries.filter(c => {
    if (cq && !`${c.name_ko} ${c.name_en} ${c.iso3}`.toLowerCase().includes(cq)) return false;
    if (f.continent !== 'ALL' && c.continent !== f.continent) return false;
    if (f.stage !== 'ALL' && String(c.stage_tier) !== f.stage) return false;

    const ex = c.kai_exports || [];
    if (f.exported === 'YES' && ex.length === 0) return false;
    if (f.exported === 'NO' && ex.length > 0) return false;
    if (['FA-50', 'KT-1', 'KUH'].includes(f.exported) && !ex.some(x => x.family === f.exported)) return false;

    if (f.minCount > 0 && (c.total_legacy_count || 0) < f.minCount) return false;
    if (f.minAge > 0 && (c.avg_fleet_age || 0) < f.minAge) return false;

    const fls = getCleanFleets(c);
    if (f.kaiPlat !== 'ALL' && !fls.some(x => x.kai === f.kaiPlat) && !(c.target_platforms || []).includes(f.kaiPlat)) return false;
    if (mq && !fls.some(x => x.model.toLowerCase().includes(mq))) return false;

    if (f.minBudget > 0 && (c.budget_usd_b || 0) < f.minBudget) return false;
    if (f.fa50 > 0 && (c.platform_scores?.['FA-50'] || 0) < f.fa50) return false;
    if (f.kf21 > 0 && (c.platform_scores?.['KF-21'] || 0) < f.kf21) return false;
    if (f.kuh > 0 && (c.platform_scores?.['KUH'] || 0) < f.kuh) return false;
    if (f.lah > 0 && (c.platform_scores?.['LAH'] || 0) < f.lah) return false;
    return true;
  });

  const mult = state.ctSortAsc ? 1 : -1;
  list.sort((a, b) => {
    if (state.ctSortKey === 'name') return a.name_ko.localeCompare(b.name_ko) * mult;
    if (state.ctSortKey === 'continent') return (a.continent || '').localeCompare(b.continent || '') * mult;
    if (state.ctSortKey === 'stage') return ((a.stage_tier || 0) - (b.stage_tier || 0)) * mult;
    if (state.ctSortKey === 'exported') return ((a.kai_export_total || 0) - (b.kai_export_total || 0)) * mult;
    if (state.ctSortKey === 'count') return ((a.total_legacy_count || 0) - (b.total_legacy_count || 0)) * mult;
    if (state.ctSortKey === 'age') return ((a.avg_fleet_age || 0) - (b.avg_fleet_age || 0)) * mult;
    if (state.ctSortKey === 'budget') return ((a.budget_usd_b || 0) - (b.budget_usd_b || 0)) * mult;
    const pm = { fa50: 'FA-50', kf21: 'KF-21', kuh: 'KUH', lah: 'LAH' }[state.ctSortKey];
    if (pm) return ((a.platform_scores?.[pm] || 0) - (b.platform_scores?.[pm] || 0)) * mult;
    return 0;
  });

  return list;
}

function renderCountriesTable() {
  const list = getFilteredCountries();
  lastFilteredCountries = list;

  const totalUnits = list.reduce((s, c) => s + (c.total_legacy_count || 0), 0);
  const totalExports = list.reduce((s, c) => s + (c.kai_export_total || 0), 0);
  const exportedCount = list.filter(c => (c.kai_export_total || 0) > 0).length;
  document.getElementById('ctCountLabel').textContent =
    `표시 ${list.length} / ${countries.length}개국 · 노후기 ${totalUnits.toLocaleString()}대 · KAI 기수출 ${exportedCount}개국 ${totalExports}대`;

  // Live Fleet OSINT Verification Coverage Banner (Computed ONCE instead of every sort/filter click!)
  if (!fleetBannerReady) {
    fleetBannerReady = true;
    const allFleets = countries.flatMap(c => getCleanFleets(c));
    const vExact = allFleets.filter(f => f.verified === true).length;
    const vPartial = allFleets.filter(f => f.verified === 'partial').length;
    const vReq = allFleets.filter(f => f.verified === 'requirement').length;
    const vEst = allFleets.length - vExact - vPartial - vReq;
    const vPct = allFleets.length ? (((vExact + vPartial + vReq) / allFleets.length) * 100).toFixed(1) : '0.0';
    const srcBar = document.getElementById('fleetSourceBar');
    if (srcBar) {
      srcBar.innerHTML =
        `<strong>공식 기단 검증률 ${vPct}% (${vExact + vPartial + vReq}/${allFleets.length}개 라인 · 실측 ${vExact} · 원문대조 ${vPartial} · 공식소요 ${vReq} · 1차추정 ${vEst})</strong>` +
        ` &nbsp;|&nbsp; ※ 기단: FlightGlobal WAF(2025~2027) 인용 48개국 공·육·해군 공식 공개현황 자동 동기화 (배지 호버 시 원문 기종·대수 근거 표시)` +
        ` &nbsp;|&nbsp; ※ 국방비: World Bank Open API (46/48개국 실측)`;
    }
  }

  // Update sort arrows
  document.querySelectorAll('.excel-tbl thead th.sortable').forEach(th => {
    const ind = th.querySelector('.sort-ind');
    if (!ind) return;
    ind.textContent = th.dataset.sort === state.ctSortKey ? (state.ctSortAsc ? '▲' : '▼') : '';
  });

  const contKo = { APAC: '아시아·태평양', MENA: '중동·북아프리카', Europe: '유럽', 'Latin America': '중남미', 'North America': '북미', Africa: '아프리카', Oceania: '오세아니아' };
  const mq = state.ef.model.trim().toLowerCase();

  document.getElementById('countriesTableBody').innerHTML = list.length ? list.map(c => {
    let fls = getCleanFleets(c);
    if (state.ef.kaiPlat !== 'ALL') {
      const sub = fls.filter(x => x.kai === state.ef.kaiPlat);
      if (sub.length) fls = sub;
    }
    if (mq) {
      const sub = fls.filter(x => x.model.toLowerCase().includes(mq));
      if (sub.length) fls = sub;
    }
    const ex = c.kai_exports || [];
    const expHtml = ex.length
      ? `<div class="exp-stack">${ex.map(x => `<span class="exp-chip"><strong>${esc(x.model)} ${x.count}대</strong><span>${esc(x.year)}</span></span>`).join('')}</div>`
      : `<span class="exp-none">-</span>`;

    const scCell = p => {
      const v = c.platform_scores?.[p];
      if (v === null || v === undefined) return `<td style="text-align:center;color:#C2C5CC">-</td>`;
      return `<td style="text-align:center"><span class="score-mini ptag-${p.toLowerCase().replace('-', '')}" data-iso="${esc(c.iso3)}" data-plat="${p}">${v}</span></td>`;
    };

    return `<tr data-iso="${esc(c.iso3)}" class="${c.iso3 === state.ctSelectedIso ? 'selected' : ''}">
      <td><div class="ct-name">${esc(c.name_ko)}</div></td>
      <td><div class="ct-cont" style="margin-top:0">${contKo[c.continent] || esc(c.continent)}</div></td>
      <td><span class="ct-stage" style="color:${STAGE_BADGE_LIGHT[c.stage_tier || 2]}">${esc(c.stage_label)}</span></td>
      <td>${expHtml}</td>
      <td style="text-align:right"><div class="ct-cnt has-pop" data-ktype="count" data-iso="${esc(c.iso3)}">${c.total_legacy_count}대</div></td>
      <td style="text-align:right"><div class="ct-age has-pop" data-ktype="age" data-iso="${esc(c.iso3)}" style="margin-top:0;font-weight:700;color:var(--ink-2)">${c.avg_fleet_age}년</div></td>
      <td>
        <div class="ft-breakdown">
          ${fls.map(f => `<div class="ft-line"><span class="ptag ptag-${f.kai.toLowerCase().replace('-', '')}">${f.kai}</span><span class="ft-cnt">${f.count}대</span><span class="ft-model">${esc(f.model)}</span><span class="ft-age">(${f.age}년)</span>${buildFleetVerifyBadge(f, true)}</div>`).join('')}
        </div>
      </td>
      <td class="mono" style="text-align:right;font-weight:700;white-space:nowrap">$${c.budget_usd_b}B</td>
      ${scCell('FA-50')}${scCell('KF-21')}${scCell('KUH')}${scCell('LAH')}
    </tr>`;
  }).join('') : `<tr><td colspan="12" style="text-align:center;padding:28px;color:var(--muted)">현재 엑셀 필터 조건에 일치하는 국가가 없습니다. [필터 초기화]를 눌러주세요.</td></tr>`;

  // Delegated listeners handle row click & score hover once on boot (zero per-render listener churn!)
}

// ==================== EXECUTIVE MICROSOFT WORD (.DOC) DAILY REPORT GENERATOR ====================
function exportDailyWordReport() {
  if (!currentDaily) return;
  const p = state.dailyPlatform;
  const pLabel = p === 'ALL' ? '전체 4기종 (FA-50 · KF-21 · KUH · LAH)' : `${p} 전용`;
  const isMonthly = state.briefMode === 'monthly' || Boolean(currentDaily.is_monthly_rollup);
  const periodTitle = isMonthly ? '월간 종합 동향 보고서' : '일일 동향 보고서';
  const periodTag = isMonthly ? `${currentDaily.month || state.briefMonth}` : currentDaily.date;
  const sortLbl = state.briefSort === 'score' ? '중요도순' : '최신순';

  const fA = sortBriefItems((currentDaily.tracks?.A_kai_direct || []).filter(it => itemMatchesPlatform(it, p)));
  const fB = sortBriefItems((currentDaily.tracks?.B_competitors || []).filter(it => itemMatchesPlatform(it, p)));
  const fC = sortBriefItems((currentDaily.tracks?.C_vip_diplomacy || []).filter(it => itemMatchesPlatform(it, p)));
  const allToday = [...fA, ...fB, ...fC];

  const makeTrackTable = (title, accent, items) => {
    const rows = items.length ? items.map((it, idx) => `
      <tr>
        <td style="text-align:center;font-weight:bold;color:#3F4650">${idx + 1}</td>
        <td style="font-weight:bold;white-space:nowrap">${esc(it.country_name_ko)}<br/><span style="font-size:8.5pt;color:#666;font-weight:normal">${esc((it.published_at || '').slice(0, 10))}</span></td>
        <td style="white-space:nowrap;font-size:9pt">${esc((it.target_platforms || []).join(', ') || '-')}${it.competitors?.length ? `<br/><span style="color:#8C3B48;font-weight:bold">vs ${esc(it.competitors.join(', '))}</span>` : ''}</td>
        <td>
          <div style="font-weight:bold;color:#111827;margin-bottom:3pt">${esc(it.title_ko || it.title)}</div>
          <div style="color:#374151;font-size:9.5pt">▶ ${esc(it.kai_implication)}</div>
          <div style="font-size:8pt;color:#6B7280;margin-top:2pt">출처: [${detectNewsOrigin(it.source, it.title) === 'intl' ? '해외' : '국내'}] ${esc(cleanSourceLabel(it.source) || 'OSINT')} · <a href="${esc(it.url)}">원문 보기</a></div>
        </td>
      </tr>`).join('')
      : `<tr><td colspan="4" style="text-align:center;color:#6B7280;padding:12pt">해당 기종 필터 조건의 금일 동향이 없습니다.</td></tr>`;

    return `
      <h2 style="font-size:12pt;color:${accent};border-bottom:2pt solid ${accent};padding-bottom:4pt;margin-top:16pt;margin-bottom:8pt">${title} (${items.length}건)</h2>
      <table border="1" cellspacing="0" cellpadding="6" style="width:100%;border-collapse:collapse;border:1px solid #CBD5E1;font-size:9.5pt">
        <thead>
          <tr style="background:#F3F4F6;color:#111827">
            <th style="width:5%">No</th>
            <th style="width:14%">국가 / 일자</th>
            <th style="width:16%">대상 · 경쟁기종</th>
            <th style="width:65%">핵심 헤드라인 및 KAI 수출기획 시사점</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`;
  };

  // Linked Target Country Fleet & KAI Export Summary Table
  const mentionedIsos = [...new Set(allToday.map(x => x.country_iso3).filter(iso => iso && byIso[iso]))];
  const countryRows = mentionedIsos.map(iso => {
    const c = byIso[iso];
    const flTxt = getCleanFleets(c).map(f => {
      const vt = f.verified === true ? '공식검증' : f.verified === 'requirement' ? '공식소요' : f.verified === 'partial' ? '원문대조' : '1차추정';
      return `[${f.kai}] ${f.model} ${f.count}대(${f.age}년·${vt})`;
    }).join('<br/>');
    const exTxt = (c.kai_exports || []).length ? c.kai_exports.map(x => `${x.model} ${x.count}대`).join(', ') : '-';
    const scTxt = PLATFORMS.filter(pl => c.platform_scores?.[pl] != null)
      .map(pl => `${pl} <b>${c.platform_scores[pl]}점</b>(경쟁${c.platform_score_breakdown?.[pl]?.comp_penalty ?? 0})`).join(' · ');
    return `<tr>
      <td style="font-weight:bold;white-space:nowrap">${esc(c.name_ko)}<br/><span style="font-size:8.5pt;color:#666;font-weight:normal">${esc(c.stage_label)}</span></td>
      <td style="text-align:right;white-space:nowrap">$${c.budget_usd_b}B<br/><span style="font-size:8.5pt;color:#666">총 ${c.total_legacy_count}대</span></td>
      <td style="font-size:9pt">${esc(exTxt)}</td>
      <td style="font-size:9pt">${flTxt}</td>
      <td style="font-size:8.5pt">${scTxt}</td>
    </tr>`;
  }).join('');

  const htmlDoc = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>KAI 수출기획팀 ${esc(periodTitle)} (${esc(periodTag)})</title>
  <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->
  <style>
    @page { size: A4 portrait; margin: 18mm 15mm 18mm 15mm; }
    body { font-family: 'Malgun Gothic', '맑은 고딕', sans-serif; color: #1C2026; line-height: 1.45; }
    table { border-collapse: collapse; }
    td, th { border: 1px solid #CBD5E1; vertical-align: top; }
    a { color: #2563EB; text-decoration: none; }
  </style>
</head>
<body>
  <div style="background:#1C2026;color:#FFFFFF;padding:14pt 16pt;margin-bottom:12pt">
    <div style="font-size:9pt;color:#2FA4CE;font-weight:bold;letter-spacing:1pt">KAI · 한국항공우주산업 수출기획팀</div>
    <div style="font-size:17pt;font-weight:bold;margin-top:3pt">글로벌 수출시장 ${esc(periodTitle)}</div>
    <div style="font-size:9.5pt;color:#CBD5E1;margin-top:4pt">기준: ${esc(periodTag)} &nbsp;|&nbsp; 조회 범위: ${esc(pLabel)} &nbsp;|&nbsp; 정렬: ${esc(sortLbl)}</div>
  </div>

  <table border="1" cellspacing="0" cellpadding="7" style="width:100%;margin-bottom:12pt;font-size:9.5pt;text-align:center">
    <tr style="background:#F8FAFC">
      <th style="width:25%">선별 합계</th>
      <th style="width:25%">자사기종 · 수출 동향</th>
      <th style="width:25%">경쟁사 동향</th>
      <th style="width:25%">VIP · G2G 외교</th>
    </tr>
    <tr style="font-size:13pt;font-weight:bold">
      <td>${allToday.length}건</td>
      <td style="color:#3A5A8C">${fA.length}건</td>
      <td style="color:#8C3B48">${fB.length}건</td>
      <td style="color:#2E6668">${fC.length}건</td>
    </tr>
  </table>

  ${makeTrackTable('1. 자사기종(FA-50·KF-21·KUH·LAH) · 수출 동향', '#3A5A8C', fA)}
  ${makeTrackTable('2. 경쟁사 동향', '#8C3B48', fB)}
  ${makeTrackTable('3. VIP · G2G 외교 동향', '#2E6668', fC)}

  ${mentionedIsos.length ? `
    <h2 style="font-size:12pt;color:#1C2026;border-bottom:2pt solid #1C2026;padding-bottom:4pt;margin-top:18pt;margin-bottom:8pt">4. 금일 언급 타겟국 기단·기수출 및 적합도 요약</h2>
    <table border="1" cellspacing="0" cellpadding="6" style="width:100%;font-size:9pt">
      <thead>
        <tr style="background:#F3F4F6">
          <th style="width:14%">국가 / 단계</th>
          <th style="width:12%">국방비·물량</th>
          <th style="width:15%">KAI 기수출</th>
          <th style="width:33%">보유 노후기종 (1:1 대체)</th>
          <th style="width:26%">기종별 적합도 (경쟁장벽 반영)</th>
        </tr>
      </thead>
      <tbody>${countryRows}</tbody>
    </table>` : ''}

  <div style="margin-top:16pt;font-size:8.5pt;color:#6B7280;border-top:1px solid #E5E7EB;padding-top:6pt">
    ※ 본 보고서는 100% 공개 출처(글로벌 방산매체 RSS · World Bank 국방비 API · FlightGlobal/SIPRI 공개 기준 · KAI 공식 수출실적)를 바탕으로 자동 생성되었습니다.
  </div>
</body>
</html>`;

  const blob = new Blob(['\uFEFF' + htmlDoc], { type: 'application/msword;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `KAI_수출기획팀_${isMonthly ? '월간종합' : '일일동향'}보고서_${periodTag}${p === 'ALL' ? '' : '_' + p}.doc`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function bindExcelFilters() {
  const bind = (id, key, isNum = false) => {
    const el = document.getElementById(id);
    if (!el) return;
    const isInp = el.tagName === 'INPUT';
    const ev = isInp ? 'input' : 'change';
    let debT = null;
    el.addEventListener(ev, () => {
      state.ef[key] = isNum ? Number(el.value) : el.value;
      const isActive = isNum ? state.ef[key] > 0 : (state.ef[key] !== 'ALL' && state.ef[key] !== '');
      el.classList.toggle('active-filter', isActive);
      document.querySelectorAll('#ctPresetGroup button').forEach(b => b.classList.remove('active'));
      if (isInp) {
        clearTimeout(debT);
        debT = setTimeout(renderCountriesTable, 90);
      } else {
        renderCountriesTable();
      }
    });
  };
  bind('efCountry', 'country');
  bind('efContinent', 'continent');
  bind('efStage', 'stage');
  bind('efExport', 'exported');
  bind('efMinCount', 'minCount', true);
  bind('efMinAge', 'minAge', true);
  bind('efKaiPlat', 'kaiPlat');
  bind('efModel', 'model');
  bind('efMinBudget', 'minBudget', true);
  bind('efScoreFa50', 'fa50', true);
  bind('efScoreKf21', 'kf21', true);
  bind('efScoreKuh', 'kuh', true);
  bind('efScoreLah', 'lah', true);

  const resetAll = () => {
    state.ef = { country: '', continent: 'ALL', stage: 'ALL', exported: 'ALL', minCount: 0, minAge: 0, kaiPlat: 'ALL', model: '', minBudget: 0, fa50: 0, kf21: 0, kuh: 0, lah: 0 };
    ['efCountry', 'efModel'].forEach(id => { const el = document.getElementById(id); el.value = ''; el.classList.remove('active-filter'); });
    ['efContinent', 'efStage', 'efExport', 'efKaiPlat'].forEach(id => { const el = document.getElementById(id); el.value = 'ALL'; el.classList.remove('active-filter'); });
    ['efMinCount', 'efMinAge', 'efMinBudget', 'efScoreFa50', 'efScoreKf21', 'efScoreKuh', 'efScoreLah'].forEach(id => { const el = document.getElementById(id); el.value = '0'; el.classList.remove('active-filter'); });
  };

  document.getElementById('resetExcelFiltersBtn').addEventListener('click', () => {
    resetAll();
    document.querySelectorAll('#ctPresetGroup button').forEach(b => b.classList.toggle('active', b.dataset.preset === 'ALL'));
    renderCountriesTable();
  });

  document.getElementById('ctPresetGroup').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    resetAll();
    document.querySelectorAll('#ctPresetGroup button').forEach(x => x.classList.toggle('active', x === b));
    if (b.dataset.preset === 'GREENFIELD') {
      state.ef.exported = 'NO';
      state.ef.minAge = 30;
      const elE = document.getElementById('efExport'); elE.value = 'NO'; elE.classList.add('active-filter');
      const elA = document.getElementById('efMinAge'); elA.value = '30'; elA.classList.add('active-filter');
      state.ctSortKey = 'age'; state.ctSortAsc = false;
    } else if (b.dataset.preset === 'EXPORTED') {
      state.ef.exported = 'YES';
      const el = document.getElementById('efExport'); el.value = 'YES'; el.classList.add('active-filter');
      state.ctSortKey = 'exported'; state.ctSortAsc = false;
    } else if (b.dataset.preset === 'BIDDING') {
      state.ef.stage = '4';
      const el = document.getElementById('efStage'); el.value = '4'; el.classList.add('active-filter');
      state.ctSortKey = 'count'; state.ctSortAsc = false;
    } else if (b.dataset.preset === 'LARGE') {
      state.ef.minCount = 100;
      const el = document.getElementById('efMinCount'); el.value = '100'; el.classList.add('active-filter');
      state.ctSortKey = 'count'; state.ctSortAsc = false;
    } else {
      state.ctSortKey = 'count'; state.ctSortAsc = false;
    }
    renderCountriesTable();
  });
}

// ==================== TAB 04: AIRCRAFT ENCYCLOPEDIA & COMPETITOR BATTLECARD (v10.0) ====================
async function ensureAircraftCatalog() {
  if (aircraftCatalog) return aircraftCatalog;
  aircraftCatalog = await fetch('./data/aircraft_catalog.json?v=10.15', { cache: 'no-store' }).then(r => r.json());
  return aircraftCatalog;
}

function getDefaultRivalsForClass(classId) {
  const isMob = window.innerWidth <= 768;
  const defaults = {
    'FA-50': isMob ? ['m346'] : ['m346', 'hurjet'],
    'KF-21': isMob ? ['gripen'] : ['gripen', 'f16v'],
    'KUH': isMob ? ['uh60m'] : ['uh60m', 'aw149'],
    'LAH': isMob ? ['h145m'] : ['h145m', 't129']
  };
  return defaults[classId] || [];
}

async function openCatalogForRival(rivalQuery) {
  const cat = await ensureAircraftCatalog();
  const q = String(rivalQuery || '').toLowerCase().trim();
  const hit = (cat.aircraft || []).find(a =>
    !a.is_kai && (
      a.id === q ||
      a.short_name.toLowerCase() === q ||
      a.name.toLowerCase().includes(q) ||
      (a.match_keys || []).some(k => k.toLowerCase() === q || q.includes(k.toLowerCase()) || k.toLowerCase().includes(q))
    )
  );
  if (hit) {
    state.catClass = hit.class_id;
    state.catSelectedRivals = [hit.id];
    tabInitialized.catalog = false;
  }
  if (state.tab === 'catalog') renderCatalogTab();
  else document.querySelector('.nav-tab[data-tab="catalog"]')?.click();
}

function decorateGlossaryTerms(text, glossary) {
  const safe = esc(text);
  const terms = Object.keys(glossary || {});
  if (!terms.length) return safe;
  // Single-pass combined regex prevents nested <span> injection inside title="..." attributes!
  const sorted = [...terms].sort((a, b) => b.length - a.length);
  const re = new RegExp(`\\b(${sorted.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'g');
  return safe.replace(re, (m) => {
    const def = glossary[m];
    return def ? `<span class="gloss-tip" title="${esc(`${m}: ${def}`)}">${m}</span>` : m;
  });
}

function matchAircraftKeys(targetStrings, keys) {
  const hay = (targetStrings || []).join(' ').toLowerCase();
  if (!hay) return false;
  return (keys || []).some(k => hay.includes(k.toLowerCase()));
}

// Granular Tab 04 Toggle Renderers (< 1ms per click — ZERO photo flash, ZERO radar/news rebuild!)
function renderCatFormulaPanel() {
  if (!lastCatCtx) return;
  const { radarAxes, compareUnits, seriesColors } = lastCatCtx;
  const fBtn = document.getElementById('toggleCatFormulaBtn');
  const fBox = document.getElementById('catFormulaBox');
  if (!fBtn || !fBox) return;
  const showF = Boolean(state.catShowFormula);
  fBtn.textContent = showF ? '6축 전체 근거 숨기기 ▲' : '6축 전체 근거 ▾';
  fBtn.classList.toggle('active', showF);
  fBox.style.display = showF ? 'block' : 'none';
  if (!showF) return;
  fBox.innerHTML = `
    <div class="cb-head">
      <h4>6대 핵심 경쟁력 점수 산출 근거 전체 비교 (26개 전 기종 동일 공식)</h4>
      <span>가공 점수(0~100)별 물리 제원·팩트 가감점 투명 공개</span>
    </div>
    <div class="cat-tbl-scroll">
      <table class="cat-spec-tbl cat-formula-tbl">
        <thead>
          <tr>
            <th style="width:128px">평가 항목</th>
            <th style="width:240px">공통 산출 공식 (전 기종 동일)</th>
            ${compareUnits.map((a, idx) => `<th class="${a.is_kai ? 'th-kai' : ''}"><i class="cad-dot" style="background:${seriesColors[idx]}"></i> ${esc(a.short_name)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${radarAxes.map(ax => `
            <tr>
              <td class="cs-lbl">${esc(ax.label)}</td>
              <td class="cf-rule">${esc(ax.rule || '')}</td>
              ${compareUnits.map(a => `
                <td class="${a.is_kai ? 'td-kai' : ''}">
                  <div class="cf-sc mono">${a.radar?.[ax.key] ?? 50}점</div>
                  <div class="cf-eq">${esc(a.radar_breakdown?.[ax.key] || '-')}</div>
                </td>`).join('')}
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function renderCatSpecTable() {
  if (!lastCatCtx) return;
  const { cat, compareUnits } = lastCatCtx;
  const gloss = cat.glossary || {};
  const showSrc = Boolean(state.catShowSources);
  const srcBtn = document.getElementById('toggleCatSourcesBtn');
  if (srcBtn) {
    srcBtn.textContent = showSrc ? '출처·근거 숨기기' : '출처·근거 보기';
    srcBtn.classList.toggle('active', showSrc);
  }
  const specRows = [
    { label: '도입 단가 (Flyaway)', badge: 'est', get: a => `${esc(a.cost.unit_usd_m)}${showSrc ? `<div class="cs-sub">근거: ${esc(a.cost.basis)}</div>` : ''}`, raw: true },
    { label: '시간당 운용비 (CPFH)', badge: 'est', get: a => a.cost.cpfh_usd },
    { label: '최대 속도', badge: 'spec', get: a => a.specs.max_speed },
    { label: '작전반경 · 항속거리', badge: 'spec', get: a => a.specs.combat_radius },
    { label: '무장 · 탑재량', badge: 'spec', get: a => a.specs.payload },
    { label: '엔진 구성', badge: 'spec', get: a => a.specs.engine },
    { label: '레이더 · 항전', badge: 'spec', get: a => a.specs.radar_avionics },
    { label: '주요 무장', badge: 'spec', get: a => a.specs.weapons },
    { label: '운용국 · 수출 실적', badge: 'spec', get: a => a.specs.operators },
    { label: '수출통제 · 정치 리스크', badge: 'risk', get: a => a.specs.export_control }
  ];
  if (showSrc) {
    specRows.push({ label: '공식 출처', badge: '', get: a => `<a class="spec-src-link" href="${esc(a.official_url)}" target="_blank" rel="noopener">${esc(a.spec_source)} ↗</a>`, raw: true });
  }
  const badgeHtml = b => {
    if (!showSrc) return '';
    return b === 'spec' ? ' <span class="vf-tag vf-exact vf-sm">공식제원</span>'
      : b === 'est' ? ' <span class="vf-tag vf-partial vf-sm">공개추정</span>'
      : b === 'risk' ? ' <span class="vf-tag vf-req vf-sm">수출리스크</span>' : '';
  };
  document.getElementById('catSpecTable').innerHTML = `
    <thead>
      <tr>
        <th style="width:165px">비교 항목</th>
        ${compareUnits.map(a => `<th class="${a.is_kai ? 'th-kai' : ''}">${esc(a.name)} <span class="th-sub">${esc(a.country)}</span></th>`).join('')}
      </tr>
    </thead>
    <tbody>
      ${specRows.map(r => `
        <tr>
          <td class="cs-lbl">${decorateGlossaryTerms(r.label, gloss)}${badgeHtml(r.badge)}</td>
          ${compareUnits.map(a => `<td class="${a.is_kai ? 'td-kai' : ''}">${r.raw ? r.get(a) : decorateGlossaryTerms(r.get(a), gloss)}</td>`).join('')}
        </tr>`).join('')}
    </tbody>`;
}

function renderCatPendingPanel() {
  if (!lastCatCtx) return;
  const { cat } = lastCatCtx;
  const csync = cat.contract_sync || { verified_count: 0, pending_count: 0, pending_items: [] };
  const pBtn = document.getElementById('toggleCatPendingBtn');
  const pBox = document.getElementById('catPendingDrawer');
  if (!pBtn || !pBox) return;
  const showP = Boolean(state.catShowPending);
  pBtn.textContent = `수주 자동반영 ${csync.verified_count || 0}건 · 확인대기 ${csync.pending_count || 0}건${showP ? ' ▲' : ' ▾'}`;
  pBtn.classList.toggle('active', showP);
  pBox.style.display = showP ? 'block' : 'none';
  if (!showP) return;
  const reasonKo = r => r === 'contradicted_by_verified_award'
    ? '타 확정계약과 상충(미반영)'
    : '단독보도·교차확인 대기(미반영)';
  const pendRows = (csync.pending_items || []).map(p => `
    <div class="cp-pend-row">
      <span class="mono cp-p-dt">${esc(p.date || '')}</span>
      <span class="cp-p-ctry">${esc(p.country)} · ${esc(p.aircraft)}${p.units ? ` ${p.units}대` : ''}</span>
      <span class="vf-tag vf-req vf-sm">${reasonKo(p.reason)}</span>
      ${p.url ? `<a class="spec-src-link" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.source || '원문')} ↗</a>` : `<span>${esc(p.source || '')}</span>`}
    </div>`).join('');
  pBox.innerHTML = `
    <div class="cp-pend-head">
      <strong>공식 수주 3중 검증 자동 반영 게이트</strong>
      <span>${esc(csync.gate_policy || '1등급 공식·통신·방산매체 또는 2개 이상 독립출처 교차확인된 완제기 최종 계약만 기수출국·운용국·성숙도 점수에 자동 반영')}</span>
    </div>
    ${pendRows ? `<div class="cp-pend-list"><div class="cp-pend-sub">점수 미반영 격리 목록 (확인 대기 ${csync.pending_count}건):</div>${pendRows}</div>` : '<div class="cp-pend-sub">현재 격리 중인 확인 대기 건이 없습니다.</div>'}`;
}

async function renderCatalogTab() {
  const cat = await ensureAircraftCatalog();
  if (!cat) return;

  document.querySelectorAll('#catClassGroup button').forEach(b => {
    b.classList.toggle('active', b.dataset.class === state.catClass);
  });

  const clsObj = (cat.classes || []).find(x => x.id === state.catClass) || cat.classes[0];
  const classAircraft = (cat.aircraft || []).filter(a => a.class_id === state.catClass);
  const kaiUnit = classAircraft.find(a => a.is_kai);
  const rivalsAll = classAircraft.filter(a => !a.is_kai);

  let selIds = (state.catSelectedRivals || []).filter(id => rivalsAll.some(r => r.id === id));
  if (!selIds.length) {
    selIds = getDefaultRivalsForClass(state.catClass).filter(id => rivalsAll.some(r => r.id === id));
    if (!selIds.length && rivalsAll[0]) selIds = [rivalsAll[0].id];
    state.catSelectedRivals = selIds;
  }
  const selectedRivals = selIds.map(id => rivalsAll.find(r => r.id === id)).filter(Boolean);
  const compareUnits = [kaiUnit, ...selectedRivals].filter(Boolean);

  document.getElementById('catCountPill').textContent =
    `전체 ${cat.counts.total}기종 (KAI ${cat.counts.kai} · 경쟁 ${cat.counts.rivals}) · 현재 ${clsObj.id}급 ${classAircraft.length}종`;
  document.getElementById('catStripTitle').textContent = `${clsObj.label} — 실기 사진 도감`;

  const gBox = document.getElementById('catGlossaryDrawer');
  if (gBox && !gBox.dataset.ready) {
    gBox.dataset.ready = '1';
    gBox.innerHTML = `
      <div class="cg-head"><strong>시장개척 실무 핵심 용어 ${Object.keys(cat.glossary || {}).length}선</strong><span>비교표 내 점선 밑줄 용어에 마우스를 올려도 즉시 확인 가능</span></div>
      <div class="cg-grid">
        ${Object.entries(cat.glossary || {}).map(([k, v]) => `
          <div class="cg-item"><span class="cg-term">${esc(k)}</span><span class="cg-def">${esc(v)}</span></div>
        `).join('')}
      </div>`;
  }

  const matCls = m => m === 'proven' ? 'mat-proven' : m === 'dev' ? 'mat-dev' : 'mat-lim';
  const matTxt = m => m === 'proven' ? '양산·운용' : m === 'dev' ? '개발·시험' : '제한·초기';

  const stripEl = document.getElementById('catPhotoStrip');
  stripEl.innerHTML = classAircraft.map(a => {
    const isSel = a.is_kai || selIds.includes(a.id);
    const selOrder = a.is_kai ? '기준' : (selIds.indexOf(a.id) >= 0 ? `비교${selIds.indexOf(a.id) + 1}` : '+비교');
    return `
      <button type="button" class="cat-pick-card ${a.is_kai ? 'is-kai' : ''} ${isSel ? 'selected' : ''}" data-aid="${esc(a.id)}" ${a.is_kai ? 'disabled' : ''}>
        <div class="cp-photo-wrap">
          <img src="${esc(a.photo_url)}" alt="${esc(a.name)}" loading="lazy" referrerpolicy="no-referrer" />
        </div>
        <div class="cp-info">
          <div class="cp-top-row">
            <span class="cp-name">${esc(a.short_name)}</span>
            <span class="cp-badge ${a.is_kai ? 'b-kai' : isSel ? 'b-sel' : 'b-add'}">${selOrder}</span>
          </div>
          <div class="cp-sub">${esc(a.country)} · ${esc(a.cost.unit_usd_m.split('(')[0].trim())}</div>
        </div>
      </button>`;
  }).join('');

  stripEl.querySelectorAll('.cat-pick-card[data-aid]:not([disabled])').forEach(btn => {
    btn.addEventListener('click', () => {
      const aid = btn.dataset.aid;
      const cur = [...state.catSelectedRivals];
      const idx = cur.indexOf(aid);
      if (idx >= 0) {
        if (cur.length > 1) cur.splice(idx, 1);
      } else {
        if (cur.length >= 2) cur.shift();
        cur.push(aid);
      }
      state.catSelectedRivals = cur;
      renderCatalogTab();
    });
  });

  const heroEl = document.getElementById('catHeroCards');
  heroEl.dataset.count = String(compareUnits.length);
  heroEl.style.gridTemplateColumns = `repeat(${compareUnits.length}, minmax(0, 1fr))`;
  heroEl.innerHTML = compareUnits.map((a, idx) => {
    const tagLbl = a.is_kai ? 'KAI 기준' : `경쟁 ${idx}`;
    const tagCls = a.is_kai ? `ch-tag-kai ch-k-${a.class_id.toLowerCase().replace('-', '')}` : 'ch-tag-rival';
    return `
      <div class="cat-hero-card ${a.is_kai ? 'hero-kai' : ''}">
        <div class="ch-bar">
          <span class="ch-tag ${tagCls}">${tagLbl}</span>
          <span class="ch-mat-inline ${matCls(a.maturity_tier)}">${esc(a.maturity)}</span>
        </div>
        <div class="ch-photo">
          <img src="${esc(a.photo_url)}" alt="${esc(a.name)}" referrerpolicy="no-referrer" />
        </div>
        <div class="ch-body">
          <div class="ch-title-row">
            <strong>${esc(a.name)}</strong>
            <span class="ch-country">${esc(a.country)}</span>
          </div>
          <div class="ch-maker">${esc(a.manufacturer)} · ${esc(a.role)}</div>
          <div class="ch-sum"><span class="ch-sum-txt">${esc(a.battlecard.summary)}</span></div>
          <div class="ch-kpi-row">
            <div class="ch-kpi"><span>도입가 (추정)</span><b>${esc(a.cost.unit_usd_m.split('(')[0].trim())}</b></div>
            <div class="ch-kpi"><span>운용비 (CPFH)</span><b>${esc(a.cost.cpfh_usd.split('(')[0].trim())}</b></div>
          </div>
          <div class="ch-links">
            <a href="${esc(a.official_url)}" target="_blank" rel="noopener">공식 제원 ↗</a>
            <a href="${esc(a.photo_source_url)}" target="_blank" rel="noopener" title="${esc(a.photo_credit)}">사진: ${esc(a.photo_license)} ↗</a>
          </div>
        </div>
      </div>`;
  }).join('');

  const radarAxes = cat.radar_axes || [];
  const seriesColors = [clsObj.accent || '#3A5A8C', '#8C3B48', '#B87624'];
  lastCatCtx = { cat, radarAxes, compareUnits, seriesColors };
  renderCatFormulaPanel();

  const chRadar = getOrInitChart('catRadar', 'catRadarChart');
  chRadar.setOption({
    animationDuration: 110,
    tooltip: {
      trigger: 'item',
      confine: true,
      backgroundColor: '#1C2026',
      borderColor: '#3F4650',
      textStyle: { color: '#F4F3EF', fontSize: 11.5 },
      formatter: (params) => {
        // When hovering radar axis label, suppress ECharts' bare text box (we render the rich dark #scoreHoverPop instead!)
        if (params.componentType === 'radar') return '';
        const unit = compareUnits[params.dataIndex];
        if (!unit) return '';
        const rows = radarAxes.map(ax => {
          const sc = unit.radar?.[ax.key] ?? 50;
          const bd = unit.radar_breakdown?.[ax.key] || '';
          return `<div style="margin-top:4px;line-height:1.35"><b style="color:#FDE047">${esc(ax.label)} ${sc}점</b><div style="color:#CBD5E1;font-size:10.5px">${esc(bd)}</div></div>`;
        }).join('');
        return `<div style="max-width:300px;white-space:normal"><div style="font-weight:800;font-size:12.5px;border-bottom:1px solid #374151;padding-bottom:4px;margin-bottom:4px">${esc(unit.name)} — 6축 산출 내역</div>${rows}</div>`;
      }
    },
    legend: { bottom: 0, textStyle: { fontSize: 11.5, color: '#3F4650', fontWeight: 700 } },
    radar: {
      radius: '62%',
      center: ['50%', '45%'],
      triggerEvent: true,
      indicator: radarAxes.map(ax => ({ name: ax.label, max: 100 })),
      axisName: { color: '#24426B', fontSize: 11.5, fontWeight: 700 },
      splitArea: { areaStyle: { color: ['#FAF9F6', '#F3F1EC'] } },
      splitLine: { lineStyle: { color: '#DFDDD6' } }
    },
    series: [{
      type: 'radar',
      data: compareUnits.map((a, idx) => ({
        name: a.short_name,
        value: radarAxes.map(ax => a.radar?.[ax.key] ?? 50),
        symbolSize: 5,
        lineStyle: { width: a.is_kai ? 2.6 : 1.9, type: idx === 0 ? 'solid' : idx === 1 ? 'dashed' : 'dotted', color: seriesColors[idx] },
        itemStyle: { color: seriesColors[idx] },
        areaStyle: { color: seriesColors[idx], opacity: a.is_kai ? 0.18 : 0.08 }
      }))
    }]
  }, true);

  // Hovering OR clicking directly on ANY radar category label pops the EXACT SAME dark floating #scoreHoverPop as Tab 01!
  chRadar.off('mouseover');
  chRadar.off('mouseout');
  chRadar.off('click');
  const openAxisPop = (params) => {
    if (params.componentType === 'radar' && params.name) {
      const hit = radarAxes.find(ax => ax.label === params.name);
      if (hit) {
        const nativeEv = params.event?.event || params.event || {};
        showRadarAxisPopover(nativeEv, hit, compareUnits, seriesColors);
      }
    }
  };
  chRadar.on('mouseover', openAxisPop);
  chRadar.on('click', (params) => {
    if (params.componentType === 'radar') {
      openAxisPop(params);
      params.event?.event?.stopPropagation?.();
    }
  });
  chRadar.on('mouseout', (params) => {
    if (params.componentType === 'radar') hideScoreFormulaPopover();
  });
  chRadar.resize();

  const gloss = cat.glossary || {};
  renderCatSpecTable();
  tabInitialized.catalog = true;

  document.getElementById('catBattlecard').innerHTML = selectedRivals.map(rv => `
    <div class="card-box cat-bc-card">
      <div class="cb-head">
        <h4>실전 영업 배틀카드: ${esc(kaiUnit.short_name)} vs ${esc(rv.name)}</h4>
        <span>시장개척 제안·반론 대응 핵심 포인트</span>
      </div>
      <div class="cat-bc-grid">
        <div class="bc-col bc-warn">
          <div class="bc-col-h">경쟁기 강점 (주의 · 경계 포인트)</div>
          <ul>${(rv.battlecard.rival_strengths || []).map(x => `<li>${decorateGlossaryTerms(x, gloss)}</li>`).join('')}</ul>
        </div>
        <div class="bc-col bc-win">
          <div class="bc-col-h">KAI ${esc(kaiUnit.short_name)} 필승 논리 (공략 포인트)</div>
          <ul>${(rv.battlecard.kai_advantages || []).map(x => `<li>${decorateGlossaryTerms(x, gloss)}</li>`).join('')}</ul>
        </div>
        <div class="bc-col bc-qa">
          <div class="bc-col-h">바이어 예상 질문 & 대응 논리 (Q&A)</div>
          ${[...(rv.battlecard.buyer_qa || []), ...(kaiUnit.battlecard.buyer_qa || []).slice(0, 1)].map(qa => `
            <div class="qa-item">
              <div class="qa-q">Q. ${esc(qa.q)}</div>
              <div class="qa-a">A. ${decorateGlossaryTerms(qa.a, gloss)}</div>
            </div>`).join('')}
        </div>
      </div>
    </div>`).join('');

  const rivalKeys = selectedRivals.flatMap(r => r.match_keys || []);
  const rivalNamesLabel = selectedRivals.map(r => r.short_name).join(' · ');

  const matchedCountries = countries.filter(c =>
    matchAircraftKeys(c.competitors || [], rivalKeys) ||
    (c.fleets || []).some(f => matchAircraftKeys([f.model], rivalKeys))
  ).sort((a, b) => (b.platform_scores?.[state.catClass] ?? b.opportunity_score ?? 0) - (a.platform_scores?.[state.catClass] ?? a.opportunity_score ?? 0));

  document.getElementById('catLiveCountriesTitle').textContent =
    `${rivalNamesLabel} 경합·운용 타겟국 (${matchedCountries.length}개국 / 48개국 DB)`;
  const lcEl = document.getElementById('catLiveCountries');
  lcEl.innerHTML = matchedCountries.length
    ? matchedCountries.slice(0, 14).map(c => {
        const sc = c.platform_scores?.[state.catClass];
        return `
          <button type="button" class="lc-chip" data-jump-iso="${esc(c.iso3)}">
            <span class="lc-name">${esc(c.name_ko)}</span>
            <span class="lc-meta">${esc(c.stage_label)} · ${c.total_legacy_count}대${sc != null ? ` · ${state.catClass} ${sc}점` : ''}</span>
          </button>`;
      }).join('')
    : `<div class="empty-state" style="padding:14px 0">48개국 DB 내 직접 매칭 경합국이 없습니다.</div>`;

  lcEl.querySelectorAll('.lc-chip[data-jump-iso]').forEach(btn => {
    btn.addEventListener('click', () => {
      const iso = btn.dataset.jumpIso;
      document.querySelector('.nav-tab[data-tab="map"]')?.click();
      setTimeout(() => selectCountryOnMap(iso), 60);
    });
  });

  const matchedNews = (synthesisArchive.items || []).filter(it =>
    matchAircraftKeys([...(it.cp || []), it.ti || ''], rivalKeys)
  ).slice(0, 10);

  document.getElementById('catLiveNewsTitle').textContent =
    `${rivalNamesLabel} 최근 3개년 관련 동향 (${matchedNews.length}건 표시)`;
  document.getElementById('catLiveNews').innerHTML = matchedNews.length
    ? matchedNews.map(it => `
        <a class="cat-news-row" href="${esc(it.u || '#')}" target="_blank" rel="noopener">
          <span class="cn-dt mono">${esc((it.d || '').slice(2, 10).replace(/-/g, '.'))}</span>
          <span class="cn-ctry">${esc(it.c || '글로벌')}</span>
          <span class="cn-main">${buildSourceOriginBadge(it.s || '', it.ti || '', it.o || null)}<span class="cn-title">${esc(it.ti || '')}</span></span>
        </a>`).join('')
    : `<div class="empty-state" style="padding:14px 0">최근 3개년 아카이브 내 해당 기종 관련 보도가 없습니다.</div>`;

  renderCatPendingPanel();

  const classTenders = (cat.tender_history || []).filter(t => t.class_id === state.catClass || selectedRivals.some(r => matchAircraftKeys([t.winner, ...(t.rivals || [])], r.match_keys)));
  const tendersToShow = classTenders.length ? classTenders : (cat.tender_history || []);
  const resTag = r => r === 'win' ? '<span class="vf-tag vf-exact">KAI 수주</span>'
    : r === 'loss' ? '<span class="vf-tag vf-partial">경쟁사 선정</span>'
    : '<span class="vf-tag vf-est">시장 참고</span>';

  const tEl = document.getElementById('catTenderLog');
  tEl.innerHTML = `
    <thead><tr><th style="width:60px">연도</th><th style="width:90px">국가</th><th style="width:200px">사업명</th><th style="width:155px">선정 기종</th><th style="width:165px">주요 경합 기종</th><th style="width:92px">구분</th><th>시장개척 시사점</th></tr></thead>
    <tbody>
      ${tendersToShow.map(t => `
        <tr>
          <td class="mono" style="font-weight:700">${esc(t.year)}</td>
          <td><button type="button" class="link-btn" data-t-iso="${esc(t.iso3)}">${esc(t.country)}</button></td>
          <td style="font-weight:600">${esc(t.program)}</td>
          <td style="font-weight:700;color:var(--ink)">${esc(t.winner)}</td>
          <td style="color:var(--ink-2)">${esc((t.rivals || []).join(' · '))}</td>
          <td>${resTag(t.result)}${t.auto_synced ? '<div style="margin-top:3px"><span class="vf-tag vf-exact vf-sm">자동반영</span></div>' : ''}</td>
          <td style="color:var(--ink-2)">${esc(t.note)}${t.source_url ? ` <a class="spec-src-link" href="${esc(t.source_url)}" target="_blank" rel="noopener">[${esc(t.source_name || '근거')} ↗]</a>` : ''}</td>
        </tr>`).join('')}
    </tbody>`;
  tEl.querySelectorAll('button[data-t-iso]').forEach(btn => {
    btn.addEventListener('click', () => {
      const iso = btn.dataset.tIso;
      if (byIso[iso]) {
        document.querySelector('.nav-tab[data-tab="map"]')?.click();
        setTimeout(() => selectCountryOnMap(iso), 60);
      }
    });
  });
}

async function exportCatalogWordBattlecard() {
  const cat = await ensureAircraftCatalog();
  if (!cat) return;
  const classAircraft = (cat.aircraft || []).filter(a => a.class_id === state.catClass);
  const kaiUnit = classAircraft.find(a => a.is_kai);
  const rivals = (state.catSelectedRivals || []).map(id => classAircraft.find(a => a.id === id)).filter(Boolean);
  const units = [kaiUnit, ...rivals].filter(Boolean);
  const titleStr = units.map(u => u.short_name).join(' vs ');

  const rowsSpec = [
    ['도입 단가 (공개추정)', u => u.cost.unit_usd_m],
    ['시간당 운용비 CPFH (공개추정)', u => u.cost.cpfh_usd],
    ['최대 속도 (공식제원)', u => u.specs.max_speed],
    ['작전반경·항속거리 (공식제원)', u => u.specs.combat_radius],
    ['무장·탑재량 (공식제원)', u => u.specs.payload],
    ['엔진 구성 (공식제원)', u => u.specs.engine],
    ['레이더·항전 (공식제원)', u => u.specs.radar_avionics],
    ['주요 무장 (공식제원)', u => u.specs.weapons],
    ['운용국·실적 (공식제원)', u => u.specs.operators],
    ['수출통제·정치 리스크', u => u.specs.export_control]
  ];

  const htmlDoc = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8" /><title>KAI 기종 비교 배틀카드 (${esc(titleStr)})</title>
<style>
  @page { size: A4 portrait; margin: 16mm 14mm; }
  body { font-family: 'Malgun Gothic', '맑은 고딕', sans-serif; color: #1C2026; line-height: 1.45; }
  table { width: 100%; border-collapse: collapse; margin-top: 8pt; font-size: 9.2pt; }
  th, td { border: 1px solid #CBD5E1; padding: 5.5pt 6.5pt; vertical-align: top; }
  th { background: #F1F5F9; text-align: left; }
</style></head>
<body>
  <div style="background:#1C2026;color:#FFFFFF;padding:12pt 14pt;margin-bottom:10pt">
    <div style="font-size:8.5pt;color:#2FA4CE;font-weight:bold">KAI · 한국항공우주산업 수출기획팀 기종 비교 도감</div>
    <div style="font-size:15pt;font-weight:bold;margin-top:3pt">${esc(titleStr)} 실전 비교 배틀카드</div>
    <div style="font-size:9pt;color:#CBD5E1;margin-top:3pt">체급: ${esc(state.catClass)}급 &nbsp;|&nbsp; 작성기준일: ${esc(cat.updated_at)}</div>
  </div>
  <h2 style="font-size:11pt;color:#1C2026;border-bottom:1.5pt solid #1C2026;padding-bottom:3pt">1. 제원 · 단가 · 수출리스크 비교표</h2>
  <table>
    <thead><tr><th style="width:22%">항목</th>${units.map(u => `<th>${esc(u.name)} (${esc(u.country)})</th>`).join('')}</tr></thead>
    <tbody>${rowsSpec.map(([lbl, fn]) => `<tr><td style="font-weight:bold;background:#F8FAFC">${esc(lbl)}</td>${units.map(u => `<td>${esc(fn(u))}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>
  ${rivals.map(rv => `
    <h2 style="font-size:11pt;color:#3A5A8C;border-bottom:1.5pt solid #3A5A8C;padding-bottom:3pt;margin-top:14pt">2. 실전 승부처 & Q&A (${esc(kaiUnit.short_name)} vs ${esc(rv.short_name)})</h2>
    <table>
      <tr><th style="width:22%;color:#8C3B48">경쟁기 강점 (경계)</th><td>${(rv.battlecard.rival_strengths || []).map(x => `• ${esc(x)}`).join('<br/>')}</td></tr>
      <tr><th style="color:#1F6351">KAI 필승 논리</th><td>${(rv.battlecard.kai_advantages || []).map(x => `• ${esc(x)}`).join('<br/>')}</td></tr>
      <tr><th>바이어 Q&A 대응</th><td>${(rv.battlecard.buyer_qa || []).map(q => `<b>Q. ${esc(q.q)}</b><br/>A. ${esc(q.a)}`).join('<br/><br/>')}</td></tr>
    </table>`).join('')}
  <div style="margin-top:10pt;font-size:8.5pt;color:#3F4650"><b>※ 6축 객관 점수(전 기종 동일 산출식):</b> ${units.map(u => `${esc(u.short_name)}(속도${u.radar.speed}·무장${u.radar.payload}·항전${u.radar.avionics}·가성비${u.radar.value}·성숙도${u.radar.maturity}·수출${u.radar.export_flex})`).join(' / ')}</div>
  <div style="margin-top:4pt;font-size:8.2pt;color:#6B7280">※ ${esc(cat.scoring_methodology || '본 자료는 각 제조사 공식 공개 제원 및 미 GAO/DSCA·FlightGlobal WAF 공개 추정치를 바탕으로 자동 생성되었습니다.')}</div>
</body></html>`;

  const blob = new Blob(['\uFEFF' + htmlDoc], { type: 'application/msword;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `KAI_기종비교_배틀카드_${units.map(u => u.short_name.replace(/\s+/g, '')).join('_vs_')}.doc`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ==================== DRAGGABLE COLUMN SPLITTERS (SMOOTH DRAG — REBUILDS MAP ONLY ON MOUSEUP!) ====================
function setupSplitter(splitterId, targetEl, minW, maxW, storageKey, onLiveResize, onEndResize, invertDelta = false) {
  const sp = document.getElementById(splitterId);
  if (!sp || !targetEl) return;
  const saved = Number(localStorage.getItem(storageKey));
  if (window.innerWidth > 1100 && saved >= minW && saved <= maxW) targetEl.style.width = `${saved}px`;

  let startX = 0, startW = 0, active = false, rafPending = false;
  sp.addEventListener('mousedown', e => {
    active = true;
    startX = e.clientX;
    startW = targetEl.getBoundingClientRect().width;
    sp.classList.add('dragging');
    document.body.style.cursor = 'col-resize';
  });
  window.addEventListener('mousemove', e => {
    if (!active) return;
    const dx = e.clientX - startX;
    const nextW = Math.max(minW, Math.min(maxW, startW + (invertDelta ? -dx : dx)));
    targetEl.style.width = `${nextW}px`;
    if (onLiveResize && !rafPending) {
      rafPending = true;
      requestAnimationFrame(() => { rafPending = false; onLiveResize(); });
    }
  });
  window.addEventListener('mouseup', () => {
    if (!active) return;
    active = false;
    sp.classList.remove('dragging');
    document.body.style.cursor = '';
    localStorage.setItem(storageKey, String(Math.round(targetEl.getBoundingClientRect().width)));
    if (onEndResize) onEndResize();
  });
}

function resizeActiveTabCharts() {
  const keysByTab = {
    map: ['bChart_countryDrawer'],
    daily: ['dailyCountry', 'dailyComp'],
    countries: ['bChart_fleetRightSpec'],
    catalog: ['catRadar']
  };
  (keysByTab[state.tab] || []).forEach(k => {
    const ch = charts[k];
    if (ch && !ch.isDisposed()) { try { ch.resize(); } catch {} }
  });
}

function resizeAllCharts() {
  resizeActiveTabCharts();
}

// ==================== BOOT ====================
(async () => {
  try {
    const [g50, cSum, mts, vipT, airC, bIdx, synArch] = await Promise.all([
      fetch('./data/world-50m.json').then(r => r.json()),
      fetch('./data/countries_summary.json', { cache: 'no-store' }).then(r => r.json()),
      fetch('./data/map_timeseries.json', { cache: 'no-store' }).then(r => r.json()),
      fetch('./data/vip_tracker.json', { cache: 'no-store' }).then(r => r.json()),
      fetch('./data/airshows_calendar.json', { cache: 'no-store' }).then(r => r.json()),
      fetch('./data/briefings_index.json', { cache: 'no-store' }).then(r => r.json()),
      fetch('./data/synthesis_archive.json', { cache: 'no-store' }).then(r => r.json()).catch(() => ({ items: [] }))
    ]);
    geo50 = g50;
    geo2d = simplifyGeoForMap(g50, 0.25, 0);
    geo3d = simplifyGeoForMap(g50, 0.85, 0.65);
    // Exclude extreme polar islands (Greenland/Svalbard/Sub-Antarctic) from fitExtent bounds only (still drawn!) -> closer habitable continents!
    const polarExclude = new Set(['GRL', 'ATA', 'ATF', 'SGS', 'FLK', 'ISL', 'SJM']);
    geoHabitable = {
      type: 'FeatureCollection',
      features: geo2d.features.filter(f => !polarExclude.has(f.properties?.iso3))
    };
    geoFeatByIso = Object.fromEntries(geo2d.features.filter(f => f.properties?.iso3).map(f => [f.properties.iso3, f]));
    countries = cSum.countries || [];
    byIso = Object.fromEntries(countries.map(c => [c.iso3, c]));
    mapTs = mts || {};
    vipEvents = vipT.events || [];
    airshows = airC.events || [];
    briefingsIndex = bIdx || {};
    synthesisArchive = synArch || { items: [] };

    document.getElementById('metaSyncBadge').textContent = `기준 24.01 ~ ${briefingsIndex.latest_date || '최신'} (${synthesisArchive.total_items || 0}건)`;

    // Delegated Universal Score Formula Hover & Table Click Listeners (Zero per-render churn!)
    const tbodyEl = document.getElementById('countriesTableBody');
    tbodyEl.addEventListener('click', e => {
      const tr = e.target.closest('tr[data-iso]');
      if (!tr) return;
      state.ctSelectedIso = tr.dataset.iso;
      tbodyEl.querySelectorAll('tr.selected').forEach(r => r.classList.remove('selected'));
      tr.classList.add('selected');
      renderCountrySpec(state.ctSelectedIso, 'fleetRightSpec');
    });
    tbodyEl.addEventListener('mousemove', e => {
      const pill = e.target.closest('.score-mini[data-iso]');
      const kpi = e.target.closest('[data-ktype][data-iso]');
      if (pill) showScoreFormulaPopover(e, pill.dataset.iso, pill.dataset.plat, false);
      else if (kpi) showFleetKpiPopover(e, kpi.dataset.iso, kpi.dataset.ktype);
      else hideScoreFormulaPopover();
    });
    tbodyEl.addEventListener('click', e => {
      const pill = e.target.closest('.score-mini[data-iso]');
      const kpi = e.target.closest('[data-ktype][data-iso]');
      if (pill) {
        showScoreFormulaPopover(e, pill.dataset.iso, pill.dataset.plat, false);
        e.stopPropagation();
      } else if (kpi) {
        showFleetKpiPopover(e, kpi.dataset.iso, kpi.dataset.ktype);
        e.stopPropagation();
      }
    });
    tbodyEl.addEventListener('mouseleave', hideScoreFormulaPopover);

    const theadEl = document.querySelector('.excel-tbl thead');
    theadEl.addEventListener('mousemove', e => {
      const th = e.target.closest('th[data-plat-hdr]');
      if (th) showScoreFormulaPopover(e, null, th.dataset.platHdr, true);
      else hideScoreFormulaPopover();
    });
    theadEl.addEventListener('mouseleave', hideScoreFormulaPopover);

    ['countryDrawer', 'fleetRightSpec'].forEach(id => {
      const box = document.getElementById(id);
      box.addEventListener('mousemove', e => {
        const item = e.target.closest('.sp-item[data-iso][data-plat]');
        const kpi = e.target.closest('.kcell[data-ktype][data-iso]');
        if (item) showScoreFormulaPopover(e, item.dataset.iso, item.dataset.plat, false);
        else if (kpi) showFleetKpiPopover(e, kpi.dataset.iso, kpi.dataset.ktype);
        else hideScoreFormulaPopover();
      });
      box.addEventListener('click', e => {
        const item = e.target.closest('.sp-item[data-iso][data-plat]');
        const kpi = e.target.closest('.kcell[data-ktype][data-iso]');
        if (item) { showScoreFormulaPopover(e, item.dataset.iso, item.dataset.plat, false); e.stopPropagation(); }
        else if (kpi) { showFleetKpiPopover(e, kpi.dataset.iso, kpi.dataset.ktype); e.stopPropagation(); }
      });
      box.addEventListener('mouseleave', hideScoreFormulaPopover);
    });

    // Tab 02 Article Importance Score Chips (.imp-chip): Hover (Desktop) + Tap (Mobile) Popover!
    const dailyGrid = document.getElementById('dailyTracksGrid');
    if (dailyGrid) {
      dailyGrid.addEventListener('mousemove', e => {
        const chip = e.target.closest('.imp-chip[data-imp-score]');
        if (chip) showImpScorePopover(e, chip);
        else hideScoreFormulaPopover();
      });
      dailyGrid.addEventListener('mouseleave', hideScoreFormulaPopover);
      dailyGrid.addEventListener('click', e => {
        const chip = e.target.closest('.imp-chip[data-imp-score]');
        if (chip) {
          e.preventDefault();
          e.stopPropagation();
          showImpScorePopover(e, chip);
        }
      });
    }

    document.addEventListener('click', e => {
      if (!e.target.closest('.sp-item[data-iso]') && !e.target.closest('.score-mini[data-iso]') && !e.target.closest('[data-ktype][data-iso]') && !e.target.closest('.imp-chip[data-imp-score]') && !e.target.closest('#catRadarChart')) hideScoreFormulaPopover();
    });

    // Load only latest day initially (historical months load on demand; synthesis uses 1-request synthesis_archive.json!)
    if (briefingsIndex.latest_date) {
      state.dailyDate = briefingsIndex.latest_date;
      currentDaily = await fetch(`./data/daily/${state.dailyDate}.json`).then(r => r.json()).catch(() => null);
      if (currentDaily) dailyCache[state.dailyDate] = currentDaily;
    }

    // ALWAYS open directly on Tab 01 (Global Market Map) without injecting #YYYY-MM-DD hash!
    renderVipPieceBar();
    initMap();
    renderCountrySpec(state.selectedIso, 'countryDrawer');
    renderAirshowRail();
    initDailySelectors();

    // Background idle prefetch for Tab 04 catalog -> 0ms network wait on first Tab 04 click!
    setTimeout(() => { ensureAircraftCatalog().catch(() => {}); }, 320);

    // Smooth Draggable Splitters (No heavy SVG rebuilds during drag!)
    const redrawMapAndCharts = () => { initMap(true); resizeActiveTabCharts(); };
    setupSplitter('splitter1', document.getElementById('countryDrawer'), 340, 740, 'kaero_w_spec', resizeActiveTabCharts, redrawMapAndCharts, true);
    setupSplitter('splitter2', document.getElementById('airshowRail'), 210, 440, 'kaero_w_airshow', resizeActiveTabCharts, redrawMapAndCharts, true);
    setupSplitter('splitterFleet', document.getElementById('fleetRightSpec'), 340, 680, 'kaero_w_fspec', resizeActiveTabCharts, resizeActiveTabCharts, true);

    // Airshow Rail Collapse / Expand (Mobile-friendly horizontal fold too!)
    const updateAirshowToggleLbl = (collapsed) => {
      const isMob = window.innerWidth <= 1100;
      document.getElementById('arToggle').textContent = collapsed ? (isMob ? '펼치기 ▼' : '‹') : (isMob ? '접기 ▲' : '접기 ›');
    };
    if (window.innerWidth <= 768) {
      document.getElementById('airshowRail').classList.add('collapsed');
      document.getElementById('splitter2').classList.add('hidden');
      updateAirshowToggleLbl(true);
    }
    document.getElementById('arToggle').addEventListener('click', () => {
      const rail = document.getElementById('airshowRail');
      const sp2 = document.getElementById('splitter2');
      const collapsed = rail.classList.toggle('collapsed');
      sp2.classList.toggle('hidden', collapsed);
      updateAirshowToggleLbl(collapsed);
      requestAnimationFrame(redrawMapAndCharts);
    });

    // Main 4-Tab Switcher (Instant synchronous switch — ZERO 30ms timeout lag & ZERO redundant SVG/DOM rebuilds!)
    document.getElementById('mainTabs').addEventListener('click', e => {
      const b = e.target.closest('.nav-tab'); if (!b) return;
      const nextTab = b.dataset.tab;
      if (nextTab === state.tab) return;
      hideScoreFormulaPopover();
      state.tab = nextTab;
      document.querySelectorAll('.nav-tab').forEach(x => x.classList.toggle('active', x === b));
      document.querySelectorAll('.tab-view').forEach(v => v.classList.toggle('active', v.id === `tab-${state.tab}`));
      if (state.tab === 'map') {
        requestAnimationFrame(() => { initMap(false); resizeActiveTabCharts(); });
      } else if (state.tab === 'daily') {
        if (!tabInitialized.daily) renderDailyTab(true);
        requestAnimationFrame(resizeActiveTabCharts);
      } else if (state.tab === 'countries') {
        if (!tabInitialized.countries) {
          tabInitialized.countries = true;
          renderCountriesTable();
          renderCountrySpec(state.ctSelectedIso, 'fleetRightSpec');
        }
        requestAnimationFrame(resizeActiveTabCharts);
      } else if (state.tab === 'catalog') {
        if (!tabInitialized.catalog) {
          renderCatalogTab().then(() => requestAnimationFrame(resizeActiveTabCharts));
        } else {
          requestAnimationFrame(resizeActiveTabCharts);
        }
      }
    });

    // Tab 04 Catalog Controls (Granular <1ms toggles — ZERO photo flash or ECharts rebuild!)
    document.getElementById('catClassGroup')?.addEventListener('click', e => {
      const b = e.target.closest('button[data-class]'); if (!b) return;
      state.catClass = b.dataset.class;
      state.catSelectedRivals = getDefaultRivalsForClass(state.catClass);
      renderCatalogTab();
    });
    document.getElementById('toggleGlossaryBtn')?.addEventListener('click', () => {
      const el = document.getElementById('catGlossaryDrawer');
      if (!el) return;
      const open = el.style.display === 'none';
      el.style.display = open ? 'block' : 'none';
      document.getElementById('toggleGlossaryBtn').classList.toggle('active-btn', open);
    });
    document.getElementById('toggleCatSourcesBtn')?.addEventListener('click', () => {
      state.catShowSources = !state.catShowSources;
      renderCatSpecTable();
    });
    document.getElementById('toggleCatFormulaBtn')?.addEventListener('click', () => {
      state.catShowFormula = !state.catShowFormula;
      renderCatFormulaPanel();
    });
    document.getElementById('toggleCatPendingBtn')?.addEventListener('click', () => {
      state.catShowPending = !state.catShowPending;
      renderCatPendingPanel();
    });
    document.getElementById('exportCatWordBtn')?.addEventListener('click', exportCatalogWordBattlecard);
    document.getElementById('trackBList')?.addEventListener('click', e => {
      const btn = e.target.closest('button[data-rival-jump]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      openCatalogForRival(btn.dataset.rivalJump);
    });

    // Map Controls
    document.getElementById('mapPlatformGroup').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      state.mapPlatform = b.dataset.platform;
      document.querySelectorAll('#mapPlatformGroup button').forEach(x => x.classList.toggle('active', x === b));
      renderMapStyles();
    });
    document.getElementById('mapLayerGroup').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      state.mapLayer = b.dataset.layer;
      document.querySelectorAll('#mapLayerGroup button').forEach(x => x.classList.toggle('active', x === b));
      renderMapStyles();
    });
    document.getElementById('mapEngineGroup').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (state.mapEngine === b.dataset.engine) return;
      state.mapEngine = b.dataset.engine;
      document.querySelectorAll('#mapEngineGroup button').forEach(x => x.classList.toggle('active', x === b));
      if (state.mapEngine === '3d' && state.mapFocused && byIso[state.selectedIso]) {
        const sc = byIso[state.selectedIso];
        state.globeRot = [-sc.coords[0], -sc.coords[1]];
      }
      initMap(true);
      if (state.mapFocused && byIso[state.selectedIso]) {
        flyToCountryOnMap(state.selectedIso);
      }
    });
    document.getElementById('mapPeriodGroup').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      state.mapPeriod = b.dataset.mperiod;
      document.querySelectorAll('#mapPeriodGroup button').forEach(x => x.classList.toggle('active', x === b));
      renderVipPieceBar();
      renderMapStyles();
    });
    document.getElementById('mfbResetBtn')?.addEventListener('click', e => {
      e.stopPropagation();
      resetMapFocus();
    });
    document.getElementById('globeQuickNav').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      document.querySelectorAll('#globeQuickNav button').forEach(x => x.classList.toggle('active', x === b));
      const targetRot = b.dataset.rot.split(',').map(Number);
      const startRot = [...state.globeRot];
      const interp = d3.interpolate(startRot, targetRot);
      d3.transition().duration(340).ease(d3.easeCubicOut).tween('quickRot', () => t => {
        state.globeRot = interp(t);
        projection.rotate(state.globeRot);
        redrawGlobeFrame();
      }).on('end', () => renderMapLabels());
    });

    // Daily Platform & 3-Year Period Filter + Copy Briefing
    document.getElementById('toggleDailyGatherBtn')?.addEventListener('click', () => {
      state.dailyShowGatherGuide = !state.dailyShowGatherGuide;
      renderDailyGatheringDrawer();
    });
    document.getElementById('toggleImpRubricBtn')?.addEventListener('click', () => {
      state.dailyShowImpRubric = !state.dailyShowImpRubric;
      renderImpRubricBar();
    });
    document.getElementById('dailyPlatformGroup').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      state.dailyPlatform = b.dataset.platform;
      document.querySelectorAll('#dailyPlatformGroup button').forEach(x => x.classList.toggle('active', x === b));
      renderDailyTab();
    });
    document.getElementById('dailyPeriodGroup').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      state.dailyPeriod = b.dataset.period;
      document.querySelectorAll('#dailyPeriodGroup button').forEach(x => x.classList.toggle('active', x === b));
      renderDailyTab();
    });
    document.getElementById('exportWordBtn').addEventListener('click', exportDailyWordReport);
    document.getElementById('openScoreGuideBtn').addEventListener('click', () => {
      document.getElementById('scoreGuideModal').style.display = 'flex';
    });
    document.getElementById('closeScoreGuideBtn').addEventListener('click', () => {
      document.getElementById('scoreGuideModal').style.display = 'none';
    });
    document.getElementById('scoreGuideModal').addEventListener('click', e => {
      if (e.target.id === 'scoreGuideModal') e.target.style.display = 'none';
    });

    // Bottom-Left (Desktop) & Top-Right (Mobile) Visual Algorithm & Methodology Guide Modal
    const algoModal = document.getElementById('algoGuideModal');
    const openAlgo = () => { if (algoModal) algoModal.style.display = 'flex'; };
    document.getElementById('openAlgoGuideBtn')?.addEventListener('click', openAlgo);
    document.getElementById('openAlgoGuideBtnMob')?.addEventListener('click', openAlgo);
    document.getElementById('closeAlgoGuideBtn')?.addEventListener('click', () => {
      if (algoModal) algoModal.style.display = 'none';
    });
    algoModal?.addEventListener('click', e => {
      if (e.target === algoModal) algoModal.style.display = 'none';
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (algoModal) algoModal.style.display = 'none';
        const sm = document.getElementById('scoreGuideModal');
        if (sm) sm.style.display = 'none';
      }
    });

    document.getElementById('copyDailyMdBtn').addEventListener('click', async () => {
      if (!currentDaily) return;
      const isM = state.briefMode === 'monthly' || Boolean(currentDaily.is_monthly_rollup);
      const tag = isM ? `${currentDaily.month || state.briefMonth} 월간 종합` : `${currentDaily.date} 일일 동향`;
      const lines = [`# KAI 수출기획팀 ${tag} (${state.briefSort === 'score' ? '중요도순' : '최신순'})`, ''];
      [['자사기종 · 수출 동향', currentDaily.tracks?.A_kai_direct], ['경쟁사 동향', currentDaily.tracks?.B_competitors], ['VIP · G2G 외교', currentDaily.tracks?.C_vip_diplomacy]]
        .forEach(([h, arr]) => {
          lines.push(`## ${h}`);
          sortBriefItems((arr || []).filter(it => itemMatchesPlatform(it, state.dailyPlatform)))
            .forEach(it => lines.push(`- [${(it.published_at || '').slice(2, 10)} · ${it.country_name_ko} · ${detectNewsOrigin(it.source, it.title) === 'intl' ? '해외' : '국내'}:${cleanSourceLabel(it.source) || 'OSINT'}] ${it.title_ko || it.title} — ${it.kai_implication}`));
          lines.push('');
        });
      await navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
      const btn = document.getElementById('copyDailyMdBtn');
      btn.textContent = '복사 완료';
      setTimeout(() => { btn.textContent = '텍스트 복사'; }, 1400);
    });

    // Excel-Grade Fleet Table Controls & Filtered CSV Export
    bindExcelFilters();
    document.querySelectorAll('.excel-tbl thead th.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const k = th.dataset.sort;
        if (state.ctSortKey === k) state.ctSortAsc = !state.ctSortAsc;
        else { state.ctSortKey = k; state.ctSortAsc = k === 'name'; }
        renderCountriesTable();
      });
    });
    document.getElementById('exportCsvBtn').addEventListener('click', () => {
      const rows = [['국가', 'ISO3', '대륙', '사업단계', 'KAI 기수출 실적', '기수출 합계(대)', '총노후기(대)', '평균기령(년)', '국방예산($B)', 'FA-50', 'KF-21', 'KUH', 'LAH', '보유기종별 1:1 내역', '기종별 검증상태', '공식 원문 매칭 근거', '기단 출처', '공군 원문 URL', '육·해군 추가 URL', '국방비 원본 CSV URL', '최종 동기화일']];
      const exportList = lastFilteredCountries.length ? lastFilteredCountries : countries;
      exportList.forEach(c => {
        const expStr = (c.kai_exports || []).map(x => `${x.model} ${x.count}대(${x.year})`).join(' / ') || '-';
        const fls = getCleanFleets(c);
        const flStr = fls.map(f => `[${f.kai}] ${f.model} ${f.count}대(${f.age}년)`).join(' | ');
        const vStatStr = fls.map(f => {
          const lbl = f.verified === true ? '공식검증' : f.verified === 'requirement' ? '공식소요' : f.verified === 'partial' ? '원문대조' : '1차추정';
          return `${f.model}:${lbl}`;
        }).join(' | ');
        const vDetStr = fls.map(f => f.vDetail ? `${f.model} => ${f.vDetail}` : `${f.model} => 미등재(추정)`).join(' | ');
        const extraUrlsStr = (c.fleet_source_urls_extra || []).join(' ; ');
        rows.push([c.name_ko, c.iso3, c.continent, c.stage_label, expStr, c.kai_export_total || 0, c.total_legacy_count, c.avg_fleet_age, c.budget_usd_b, c.platform_scores?.['FA-50'] ?? '', c.platform_scores?.['KF-21'] ?? '', c.platform_scores?.['KUH'] ?? '', c.platform_scores?.['LAH'] ?? '', flStr, vStatStr, vDetStr, c.fleet_source_name || '', c.fleet_source_url || '', extraUrlsStr, c.budget_source_url || '', c.fleet_synced_at || '']);
      });
      const csv = '\uFEFF' + rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
      a.download = `KAI_수출기획팀_기단현황_검증근거포함_${briefingsIndex.latest_date || 'latest'}.csv`;
      a.click();
    });

    let resizeTimer = null;
    const scheduleResponsiveRedraw = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (state.tab === 'map') initMap(true);
        resizeActiveTabCharts();
      }, 90);
    };
    window.addEventListener('resize', scheduleResponsiveRedraw);
    window.addEventListener('orientationchange', scheduleResponsiveRedraw);

    // ResizeObserver auto-fits D3 Natural Earth map cleanly on fold/unfold, rotate, or any phone size!
    if (typeof ResizeObserver !== 'undefined') {
      let lastVpW = 0, lastVpH = 0;
      const vpEl = document.getElementById('mapViewport');
      if (vpEl) {
        const ro = new ResizeObserver(entries => {
          const cr = entries[0]?.contentRect;
          if (!cr || cr.width < 100 || cr.height < 100) return;
          if (Math.abs(cr.width - lastVpW) > 12 || Math.abs(cr.height - lastVpH) > 12) {
            lastVpW = cr.width; lastVpH = cr.height;
            scheduleResponsiveRedraw();
          }
        });
        ro.observe(vpEl);
      }
    }
  } catch (err) {
    console.error('[K-Aero Boot Error]', err);
    document.getElementById('metaSyncBadge').textContent = '로딩 오류';
  }
})();
