// Scalable Multi-Year Aggregator for K-Aero Market Desk
// Keeps initial load < 120 KB permanently even after 5+ years (10,000+ articles):
// - data/countries_summary.json  (lightweight metadata + 4 individual per-platform scores + max 4 preview items)
// - data/chronicles/<ISO3>.json  (lazy-loaded full per-country chronological archive, up to 500 events/country)
// - data/vip_tracker.json        (latest 80 VIP events + monthly index)
// - data/vip_archive/YYYY-MM.json (monthly VIP shards)
// - data/briefings_index.json    (grouped by YYYY-MM + dates)
// - data/map_timeseries.json     (lightweight snapshot history + pins)
// - data/weekly_insights.json    (continent x 4-platform matrix, replacement wave, competitor board)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectVipRoles } from './lib/domain_rules.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const DAILY_DIR = path.join(DATA_DIR, 'daily');
const CHRONICLES_DIR = path.join(DATA_DIR, 'chronicles');
const VIP_ARCHIVE_DIR = path.join(DATA_DIR, 'vip_archive');
const MONTHLY_DIR = path.join(DATA_DIR, 'monthly');
const BASELINE_PATH = path.join(DATA_DIR, 'fleet_baseline.json');

function normTitle(t) {
  return String(t || '').replace(/\s+[-|·]\s+[^-|·]{2,30}$/, '').replace(/[^a-z0-9가-힣]/gi, '').toLowerCase();
}
function diceSim(a, b) {
  if (!a || !b || a.length < 4 || b.length < 4) return 0;
  if (a === b) return 1;
  const s = new Set();
  for (let i = 0; i < a.length - 1; i++) s.add(a.slice(i, i + 2));
  let hit = 0;
  for (let i = 0; i < b.length - 1; i++) if (s.has(b.slice(i, i + 2))) hit++;
  return (2 * hit) / (a.length - 1 + b.length - 1);
}

const CURRENT_YEAR = new Date().getFullYear();
const PLATFORMS = ['FA-50', 'KF-21', 'KUH', 'LAH'];

function normalizeStageTier(country) {
  const st = `${country.kai_status || ''} ${country.procurement_stage || ''}`;
  if (st.includes('경쟁국')) return { code: 1, label: '핵심 경쟁국' };
  if (country.kai_status === '기존운용국') return { code: 5, label: '기존 운용국' };
  if (/(RFI|RFP|경쟁평가|긴급교체|대형사업|현지생산)/.test(st)) return { code: 4, label: '입찰·경쟁 중' };
  if (/(소요|협의|MOU|협력논의|검토)/.test(st)) return { code: 3, label: '소요 제기·검토' };
  return { code: 2, label: '잠재 시장' };
}

function computeFleetMetrics(country) {
  const fleets = country.fleets || [];
  let totalCount = 0;
  let weightedAgeSum = 0;
  let oldestAge = 0;
  const perPlatCount = { 'FA-50': 0, 'KF-21': 0, 'KUH': 0, 'LAH': 0 };
  const perPlatAgeWeighted = { 'FA-50': 0, 'KF-21': 0, 'KUH': 0, 'LAH': 0 };
  const perPlatPrimaryCount = { 'FA-50': 0, 'KF-21': 0, 'KUH': 0, 'LAH': 0 };

  for (const f of fleets) {
    const cnt = Number(f.count) || 0;
    const age = Math.max(0, CURRENT_YEAR - (Number(f.delivery_year) || CURRENT_YEAR));
    totalCount += cnt;
    weightedAgeSum += cnt * age;
    if (cnt > 0 && age > oldestAge) oldestAge = age;

    const reps = f.replacement_kai || [];
    if (reps[0] && perPlatPrimaryCount[reps[0]] !== undefined) {
      perPlatPrimaryCount[reps[0]] += cnt;
    }
    for (const p of reps) {
      if (perPlatCount[p] !== undefined) {
        perPlatCount[p] += cnt;
        perPlatAgeWeighted[p] += cnt * age;
      }
    }
  }

  const avgAge = totalCount > 0 ? Math.round((weightedAgeSum / totalCount) * 10) / 10 : 0;
  const ageFactor = Math.min(60, Math.max(0, (avgAge - 15) * 2.2));
  const volFactor = Math.min(40, Math.log10(totalCount + 1) * 18);
  const agingScore = totalCount > 0 ? Math.round(Math.min(100, ageFactor + volFactor)) : 15;

  return { totalCount, avgAge, oldestAge, agingScore, perPlatCount, perPlatAgeWeighted, perPlatPrimaryCount };
}

const COMP_CLASS_GROUP = {
  'FA-50': ['M-346', 'Hurjet', 'Tejas', 'T-7A', 'JF-17', 'L-39NG', 'L-15', 'M-345', 'Gripen'],
  'KF-21': ['F-35A', 'F-35', 'Rafale', 'Gripen', 'Eurofighter', 'F-16V', 'F-15EX', 'KAAN', 'J-10CE'],
  'KUH':   ['S-70i', 'UH-60', 'Black Hawk', 'Firehawk', 'UH-60 / Firehawk', 'AW149', 'AW139', 'H225M', 'H225', 'H175', 'NH90', 'Caracal', 'Ka-32'],
  'LAH':   ['T129', 'H145M', 'AH-64E', 'AH-1Z', 'AW249', 'AW109', 'AH-6i', 'MD530F']
};

const DOMESTIC_BARRIER = {
  USA: { 'KF-21': 20, 'KUH': 18, 'LAH': 18, 'FA-50': 16 }, // Buy American / Boeing-Saab T-7A lock-in & partner-only access
  IND: { 'KF-21': 20, 'FA-50': 18, 'KUH': 16, 'LAH': 18 }, // HAL Tejas / AMCA / Prachand domestic push
  TUR: { 'FA-50': 20, 'KF-21': 20, 'LAH': 20, 'KUH': 18 }, // TAI Hurjet / KAAN / T129 / Gokbey direct rival
  GBR: { 'KF-21': 18, 'FA-50': 7, 'KUH': 10, 'LAH': 12 },  // Tempest/GCAP domestic, Hawk T2 replacement & NMH competitive
  BRA: { 'KF-21': 14, 'FA-50': 8, 'KUH': 10, 'LAH': 10 },  // Gripen E local assembly lock-in
  ESP: { 'KF-21': 16, 'FA-50': 9, 'KUH': 12, 'LAH': 12 },  // Airbus/Eurofighter & Hurjet MOU competition
  SGP: { 'KF-21': 12, 'FA-50': 12, 'KUH': 8, 'LAH': 10 }   // F-35A/B + M-346 incumbent fleet
};

function computePlatformScores(country, fm, cItems, stageInfo) {
  const scores = {};
  const breakdown = {};
  const budgetUsd = country.budget_usd_b || 1;
  const cagr = Math.max(0, Math.min(20, country.budget_5y_cagr || 0));

  // 3. Defense Budget & Purchasing Power (max +20)
  const rawBudgetPts = Math.min(20, Math.round(Math.log10(budgetUsd + 1) * 9.5 + cagr * 0.25));

  // 4. Procurement Stage & KAI Existing Export Leverage (max +20)
  const hasKaiExport = (country.kai_export_total || 0) > 0;
  const baseStagePts = stageInfo.code === 5 ? 16 : stageInfo.code === 4 ? 14 : stageInfo.code === 3 ? 10 : stageInfo.code === 2 ? 6 : 2;

  for (const p of PLATFORMS) {
    const isTarget = (country.target_platforms || []).includes(p);
    const pCnt = fm.perPlatCount[p] || 0;
    if (!isTarget && pCnt === 0) {
      scores[p] = null;
      breakdown[p] = null;
      continue;
    }

    // 1. Fleet Aging Urgency (max +25)
    const pAvgAge = pCnt > 0 ? Math.round((fm.perPlatAgeWeighted[p] / pCnt) * 10) / 10 : fm.avgAge;
    const agePts = Math.min(25, Math.max(4, Math.round((pAvgAge - 10) * 0.72)));

    // 2. Replacement Fleet Volume (max +20)
    const volPts = pCnt > 0 ? Math.min(20, Math.max(4, Math.round(Math.log10(pCnt + 1) * 8.4))) : 4;

    // 3. Budget Affordability (KF-21 requires stronger budget base; max +20)
    let budgetPts = rawBudgetPts;
    if (p === 'KF-21' && budgetUsd < 4) budgetPts = Math.max(3, budgetPts - 8);
    else if (p === 'KF-21' && budgetUsd < 8) budgetPts = Math.max(6, budgetPts - 4);

    // 4. Stage + Existing KAI Customer Leverage (max +20)
    const sameFamilyExport = (country.kai_exports || []).some((e) => e.family === p || (p === 'FA-50' && e.family === 'KT-1'));
    const stagePts = Math.min(20, baseStagePts + (sameFamilyExport ? 4 : hasKaiExport ? 2 : 0));

    // 5. Recent 3-Year Direct Demand & VIP Diplomacy Momentum (max +15)
    const directNews = cItems.filter((x) => x.track === 'A' && (x.target_platforms || []).includes(p)).length;
    const vipNews = cItems.filter((x) => x.track === 'C').length;
    const momentumPts = Math.min(15, Math.min(9, Math.round(Math.log2(directNews + 1) * 3.2)) + Math.min(6, Math.round(Math.log2(vipNews + 1) * 2.2)));

    // 6. Competitor Barrier & Lock-in Deduction (0 to -20)
    const classComps = COMP_CLASS_GROUP[p] || [];
    const matchedRivals = (country.competitors || []).filter((cp) =>
      classComps.some((cc) => cp.toLowerCase().includes(cc.toLowerCase()) || cc.toLowerCase().includes(cp.toLowerCase()))
    );
    const compNews = cItems.filter((x) =>
      x.track === 'B' && (x.competitors || []).some((cp) => classComps.some((cc) => cp.toLowerCase().includes(cc.toLowerCase())))
    ).length;

    const rivalBasePen = Math.min(10, matchedRivals.length * 3.2);
    const compNewsPen = Math.min(6, Math.round(Math.log2(compNews + 1) * 2));
    const domesticPen = DOMESTIC_BARRIER[country.iso3]?.[p] || (stageInfo.code === 1 ? 14 : 0);
    const compPenalty = Math.min(20, Math.round(Math.max(domesticPen, rivalBasePen + compNewsPen)));

    const gross = agePts + volPts + budgetPts + stagePts + momentumPts;
    const net = Math.max(15, Math.min(92, gross - compPenalty));

    scores[p] = net;
    breakdown[p] = {
      net,
      age: agePts,
      vol: volPts,
      budget: budgetPts,
      stage: stagePts,
      momentum: momentumPts,
      comp_penalty: -compPenalty,
      rivals: matchedRivals.length ? matchedRivals : (country.competitors || []).slice(0, 2),
      comp_news: compNews,
      direct_news: directNews,
      vip_news: vipNews,
      avg_age: pAvgAge,
      count: pCnt
    };
  }
  return { scores, breakdown };
}

export function aggregateAll() {
  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  fs.mkdirSync(DAILY_DIR, { recursive: true });
  fs.mkdirSync(CHRONICLES_DIR, { recursive: true });
  fs.mkdirSync(VIP_ARCHIVE_DIR, { recursive: true });
  fs.mkdirSync(MONTHLY_DIR, { recursive: true });

  const dailyFiles = fs.readdirSync(DAILY_DIR)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort()
    .reverse();

  const dailies = dailyFiles.map((f) => JSON.parse(fs.readFileSync(path.join(DAILY_DIR, f), 'utf8')));

  // 1. briefings_index.json (with YYYY-MM month grouping + explicit daily vs archive flag)
  const monthsSet = new Set();
  const dateEntries = dailies.map((d) => {
    const ym = d.date.slice(0, 7);
    monthsSet.add(ym);
    return {
      date: d.date,
      month: ym,
      is_historical_archive: Boolean(d.is_historical_archive),
      ai_mode: d.ai_mode,
      track_a: d.tracks?.A_kai_direct?.length || 0,
      track_b: d.tracks?.B_competitors?.length || 0,
      track_c: d.tracks?.C_vip_diplomacy?.length || 0,
      headline: d.tracks?.A_kai_direct?.[0]?.title_ko || d.tracks?.A_kai_direct?.[0]?.title || d.executive_summary
    };
  });

  const latestLiveDate = dateEntries.find((x) => !x.is_historical_archive)?.date || dailies[0]?.date || null;

  const briefingsIndex = {
    updated_at: new Date().toISOString(),
    latest_date: latestLiveDate,
    total_days: dailies.length,
    months: [...monthsSet].sort().reverse(),
    month_counts: {},
    dates: dateEntries
  };

  // Collect all items across all daily files (deduped globally)
  const allItems = [];
  const globalSeen = new Set();
  for (const d of dailies) {
    const merged = [
      ...(d.tracks?.A_kai_direct || []),
      ...(d.tracks?.B_competitors || []),
      ...(d.tracks?.C_vip_diplomacy || [])
    ];
    for (const it of merged) {
      const dedupeKey = `${it.track}|${(it.url || '').split('?')[0].toLowerCase()}|${(it.title || '').slice(0, 32)}`;
      if (globalSeen.has(dedupeKey)) continue;
      globalSeen.add(dedupeKey);

      const roles = it.track === 'C'
        ? detectVipRoles(`${it.title || ''} ${it.title_ko || ''} ${it.kai_implication || ''}`)
        : [];
      allItems.push({ ...it, vip_roles: roles, briefing_date: d.date });
    }
  }

  const itemsByIso = {};
  for (const it of allItems) {
    if (!it.country_iso3) continue;
    if (!itemsByIso[it.country_iso3]) itemsByIso[it.country_iso3] = [];
    itemsByIso[it.country_iso3].push(it);
  }

  // 2. countries_summary.json (FIXED LIGHTWEIGHT!) + per-country lazy shards data/chronicles/<ISO3>.json
  const countriesSummary = baseline.countries.map((c) => {
    const fm = computeFleetMetrics(c);
    const stageInfo = normalizeStageTier(c);

    const cItems = (itemsByIso[c.iso3] || []).sort(
      (a, b) => Date.parse(b.published_at || b.briefing_date) - Date.parse(a.published_at || a.briefing_date)
    );

    const newsA = cItems.filter((x) => x.track === 'A');
    const newsB = cItems.filter((x) => x.track === 'B');
    const newsC = cItems.filter((x) => x.track === 'C');
    const krVipCount = newsC.filter((x) => x.has_korean_vip).length;

    const { scores: platformScores, breakdown: platformScoreBreakdown } = computePlatformScores(c, fm, cItems, stageInfo);
    const validScores = Object.values(platformScores).filter((v) => v !== null);
    const topPlatformScore = validScores.length ? Math.max(...validScores) : 30;

    // Write dedicated lazy-loaded country chronicle shard (supports 500+ multi-year events per country!)
    const chroniclePayload = {
      iso3: c.iso3,
      name_ko: c.name_ko,
      updated_at: new Date().toISOString(),
      total_events: cItems.length,
      events: cItems.slice(0, 500)
    };
    fs.writeFileSync(path.join(CHRONICLES_DIR, `${c.iso3}.json`), JSON.stringify(chroniclePayload), 'utf8');

    // Summary keeps ONLY top 4 lightweight previews (never grows over years!)
    const previewSignals = cItems.slice(0, 4).map((s) => ({
      id: s.id,
      track: s.track,
      title_ko: s.title_ko || s.title,
      url: s.url,
      published_at: s.published_at,
      briefing_date: s.briefing_date,
      target_platforms: s.target_platforms,
      competitors: s.competitors,
      vip_roles: s.vip_roles
    }));

    return {
      ...c,
      stage_tier: stageInfo.code,
      stage_label: stageInfo.label,
      total_legacy_count: fm.totalCount,
      avg_fleet_age: fm.avgAge,
      oldest_fleet_age: fm.oldestAge,
      platform_scores: platformScores,
      platform_score_breakdown: platformScoreBreakdown,
      platform_fleet_counts: fm.perPlatPrimaryCount,
      opportunity_score: topPlatformScore,
      signal_counts: {
        total: cItems.length,
        direct: newsA.length,
        competitor: newsB.length,
        vip: newsC.length,
        kr_vip: krVipCount
      },
      recent_signals: previewSignals
    };
  });

  countriesSummary.sort((a, b) => b.stage_tier - a.stage_tier || b.opportunity_score - a.opportunity_score);

  // 3. map_timeseries.json (pins + lightweight snapshots)
  const vipPins = countriesSummary
    .filter((c) => c.signal_counts.vip > 0)
    .map((c) => {
      const vItems = (itemsByIso[c.iso3] || []).filter((s) => s.track === 'C');
      const roles = [...new Set(vItems.flatMap((s) => s.vip_roles || []))];
      return {
        iso3: c.iso3,
        name: c.name_ko,
        continent: c.continent,
        coords: c.coords,
        vip_count: c.signal_counts.vip,
        kr_vip: c.signal_counts.kr_vip,
        vip_roles: roles.length ? roles : ['대통령·정상'],
        latest_title: vItems[0]?.title_ko || vItems[0]?.title || ''
      };
    });

  const competitorPins = countriesSummary
    .filter((c) => c.signal_counts.competitor > 0)
    .map((c) => {
      const bItems = (itemsByIso[c.iso3] || []).filter((s) => s.track === 'B');
      return {
        iso3: c.iso3,
        name: c.name_ko,
        continent: c.continent,
        coords: c.coords,
        comp_count: c.signal_counts.competitor,
        competitors: [...new Set(bItems.flatMap((s) => s.competitors || []))],
        latest_title: bItems[0]?.title_ko || bItems[0]?.title || ''
      };
    });

  const mapTimeseries = {
    updated_at: new Date().toISOString(),
    vip_pins: vipPins,
    competitor_pins: competitorPins
  };

  // 4. vip_tracker.json (latest 80 events) + monthly shards data/vip_archive/YYYY-MM.json
  const allVipEvents = allItems
    .filter((x) => x.track === 'C')
    .sort((a, b) => Date.parse(b.published_at || b.briefing_date) - Date.parse(a.published_at || a.briefing_date));

  const vipByMonth = {};
  for (const ev of allVipEvents) {
    const ym = (ev.published_at || ev.briefing_date || '2026-12').slice(0, 7);
    if (!vipByMonth[ym]) vipByMonth[ym] = [];
    vipByMonth[ym].push(ev);
  }
  for (const [ym, evs] of Object.entries(vipByMonth)) {
    fs.writeFileSync(path.join(VIP_ARCHIVE_DIR, `${ym}.json`), JSON.stringify({ month: ym, events: evs }), 'utf8');
  }

  const vipTracker = {
    updated_at: new Date().toISOString(),
    total_events: allVipEvents.length,
    months: Object.keys(vipByMonth).sort().reverse(),
    events: allVipEvents.slice(0, 80)
  };

  // 5. weekly_insights.json (7 Continents x 4 Platforms Matrix + Replacement Wave + Competitor Board)
  const continentMatrix = {};
  const platformWave = { 'FA-50': {}, 'KF-21': {}, 'KUH': {}, 'LAH': {} };

  for (const c of countriesSummary) {
    if (!continentMatrix[c.continent]) {
      continentMatrix[c.continent] = { continent: c.continent, countries: 0, total: 0, 'FA-50': 0, 'KF-21': 0, 'KUH': 0, 'LAH': 0 };
    }
    const cm = continentMatrix[c.continent];
    cm.countries += 1;
    cm.total += c.total_legacy_count;
    for (const p of PLATFORMS) {
      cm[p] += c.platform_fleet_counts[p] || 0;
    }

    for (const f of (c.fleets || [])) {
      const m = String(f.expected_window || '').match(/(\d{4})-(\d{4})/);
      if (!m || !f.count) continue;
      const y1 = Number(m[1]);
      const y2 = Number(m[2]);
      const span = Math.max(1, y2 - y1 + 1);
      const perYear = f.count / span;
      const primaryPlat = f.replacement_kai?.[0];
      if (primaryPlat && platformWave[primaryPlat]) {
        for (let y = Math.max(2026, y1); y <= Math.min(2035, y2); y++) {
          platformWave[primaryPlat][y] = Math.round(((platformWave[primaryPlat][y] || 0) + perYear) * 10) / 10;
        }
      }
    }
  }

  const competitorBoard = {};
  for (const it of allItems.filter((x) => x.track === 'B' || (x.competitors && x.competitors.length > 0))) {
    for (const comp of (it.competitors || [])) {
      if (!competitorBoard[comp]) {
        competitorBoard[comp] = { name: comp, mentions: 0, countries: new Set(), kai_platforms: new Set(), items: [] };
      }
      competitorBoard[comp].mentions += 1;
      if (it.country_name_ko && it.country_name_ko !== '글로벌') competitorBoard[comp].countries.add(it.country_name_ko);
      (it.target_platforms || []).forEach((p) => competitorBoard[comp].kai_platforms.add(p));
      if (competitorBoard[comp].items.length < 4) {
        competitorBoard[comp].items.push({
          title: it.title_ko || it.title,
          url: it.url,
          country: it.country_name_ko,
          date: (it.published_at || it.briefing_date || '').slice(0, 10)
        });
      }
    }
  }

  const weeklyInsights = {
    updated_at: new Date().toISOString(),
    continents: Object.values(continentMatrix).sort((a, b) => b.total - a.total),
    replacement_wave_years: [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035],
    platform_wave: platformWave,
    competitor_board: Object.values(competitorBoard)
      .map((cb) => ({
        name: cb.name,
        mentions: cb.mentions,
        countries: [...cb.countries],
        kai_platforms: [...cb.kai_platforms],
        items: cb.items
      }))
      .sort((a, b) => b.mentions - a.mentions)
  };

  // 6. Ultra-compact multi-year synthesis archive (2024-01-01 ~ present) for 1-request Tab 02 analytics & Tab 04 live links!
  const detectNewsOrigin = (src = '', origTitle = '') => {
    const s = String(src || '').trim();
    const t = String(origTitle || '').trim();
    if (/[가-힣]/.test(s) || /[가-힣]/.test(t)) return 'kr';
    if (/\b(yonhap|korea\s*herald|korea\s*times|korea\s*joongang|koreabizwire|kbs\s*world|arirang|businesskorea|chosun|donga|daum|naver|ked\s*global|maeil|pulse\s*by\s*maeil|hankyung)\b/i.test(s)) return 'kr';
    return 'intl';
  };
  const synthesisArchive = {
    updated_at: new Date().toISOString(),
    since: '2024-01-01',
    total_items: allItems.length,
    items: allItems.map((it) => ({
      d: (it.published_at || it.briefing_date || '').slice(0, 10),
      m: (it.published_at || it.briefing_date || '').slice(0, 7),
      y: (it.published_at || it.briefing_date || '').slice(0, 4),
      t: it.track,
      iso: it.country_iso3 || 'GLB',
      c: it.country_name_ko || '글로벌',
      p: it.target_platforms || [],
      cp: it.competitors || [],
      vr: it.vip_roles || [],
      ti: it.title_ko || it.title || '',
      u: it.url || '',
      s: it.source || '',
      o: detectNewsOrigin(it.source, it.title)
    }))
  };

  // 6b. Pre-merged, deduplicated monthly briefing shards (data/monthly/YYYY-MM.json)
  // Combines ALL daily + archive items for each YYYY-MM, sorted newest-first (published_at DESC) for 1-request monthly browsing!
  const byMonthItems = {};
  for (const it of allItems) {
    const ym = (it.published_at || it.briefing_date || '').slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(ym)) continue;
    if (!byMonthItems[ym]) byMonthItems[ym] = [];
    byMonthItems[ym].push(it);
  }
  const dedupeTrackMonth = (list) => {
    const sorted = [...list].sort((a, b) => Date.parse(b.published_at || b.briefing_date) - Date.parse(a.published_at || a.briefing_date));
    const kept = [];
    for (const it of sorted) {
      const nRaw = normTitle(it.title);
      const nKo = normTitle(it.title_ko);
      const iso = it.country_iso3 || 'GLB';
      const urlClean = (it.url || '').split('?')[0].toLowerCase();
      const pubMs = Date.parse(it.published_at || it.briefing_date) || 0;
      const plat0 = it.target_platforms?.[0] || '';
      const comp0 = it.competitors?.[0] || '';

      const isDup = kept.some((k) => {
        if (urlClean && (k.url || '').split('?')[0].toLowerCase() === urlClean) return true;
        const kIso = k.country_iso3 || 'GLB';
        const th = kIso === iso ? 0.42 : 0.62;
        if (nRaw.length >= 6 && diceSim(nRaw, normTitle(k.title)) >= th) return true;
        if (nKo.length >= 6 && diceSim(nKo, normTitle(k.title_ko)) >= th) return true;
        const kMs = Date.parse(k.published_at || k.briefing_date) || 0;
        if (Math.abs(pubMs - kMs) <= 48 * 3600000) {
          if (it.track === 'B' && comp0 && k.competitors?.[0] === comp0 && kIso === iso) return true;
          if (it.track === 'A' && iso !== 'GLB' && kIso === iso && plat0 && k.target_platforms?.[0] === plat0) return true;
        }
        return false;
      });
      if (!isDup) kept.push(it);
    }
    return kept;
  };
  for (const ym of briefingsIndex.months) {
    const rawM = byMonthItems[ym] || [];
    const mA = dedupeTrackMonth(rawM.filter((x) => x.track === 'A'));
    const mB = dedupeTrackMonth(rawM.filter((x) => x.track === 'B'));
    const mC = dedupeTrackMonth(rawM.filter((x) => x.track === 'C'));
    const totalM = mA.length + mB.length + mC.length;
    briefingsIndex.month_counts[ym] = totalM;
    const monthPayload = {
      month: ym,
      date: ym,
      is_monthly_rollup: true,
      updated_at: new Date().toISOString(),
      total_items: totalM,
      tracks: {
        A_kai_direct: mA,
        B_competitors: mB,
        C_vip_diplomacy: mC
      }
    };
    fs.writeFileSync(path.join(MONTHLY_DIR, `${ym}.json`), JSON.stringify(monthPayload), 'utf8');
  }

  fs.writeFileSync(path.join(DATA_DIR, 'briefings_index.json'), JSON.stringify(briefingsIndex, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'countries_summary.json'), JSON.stringify({ updated_at: new Date().toISOString(), countries: countriesSummary }, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'map_timeseries.json'), JSON.stringify(mapTimeseries, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'vip_tracker.json'), JSON.stringify(vipTracker, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'weekly_insights.json'), JSON.stringify(weeklyInsights, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'synthesis_archive.json'), JSON.stringify(synthesisArchive), 'utf8');

  console.log(`[Aggregate] Scalable shards ready: ${countriesSummary.length} country chronicles, ${Object.keys(vipByMonth).length} VIP month shards, synthesis=${allItems.length} items (${Math.round(fs.statSync(path.join(DATA_DIR, 'synthesis_archive.json')).size / 1024)}KB), summary=${Math.round(fs.statSync(path.join(DATA_DIR, 'countries_summary.json')).size / 1024)}KB.`);
  return { briefingsIndex, countriesSummary, mapTimeseries, vipTracker, weeklyInsights };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  aggregateAll();
}
