// Aggregates fleet_baseline.json + all data/daily/*.json into frontend visualization bundles:
// - data/briefings_index.json
// - data/countries_summary.json
// - data/map_timeseries.json
// - data/vip_tracker.json
// - data/weekly_insights.json

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectVipRoles } from './lib/domain_rules.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const DAILY_DIR = path.join(DATA_DIR, 'daily');
const BASELINE_PATH = path.join(DATA_DIR, 'fleet_baseline.json');

const CURRENT_YEAR = 2026;

function computeFleetMetrics(country) {
  const fleets = country.fleets || [];
  let totalCount = 0;
  let weightedAgeSum = 0;
  let oldestAge = 0;
  const waveBuckets = {};

  for (const f of fleets) {
    const cnt = Number(f.count) || 0;
    const age = Math.max(0, CURRENT_YEAR - (Number(f.delivery_year) || CURRENT_YEAR));
    totalCount += cnt;
    weightedAgeSum += cnt * age;
    if (cnt > 0 && age > oldestAge) oldestAge = age;

    // Parse expected window e.g. "2026-2030"
    const m = String(f.expected_window || '').match(/(\d{4})-(\d{4})/);
    if (m && cnt > 0) {
      const y1 = Number(m[1]);
      const y2 = Number(m[2]);
      const span = Math.max(1, y2 - y1 + 1);
      const perYear = cnt / span;
      for (let y = y1; y <= y2; y++) {
        waveBuckets[y] = (waveBuckets[y] || 0) + perYear;
      }
    }
  }

  const avgAge = totalCount > 0 ? Math.round((weightedAgeSum / totalCount) * 10) / 10 : 0;
  // Aging pressure score (0-100): combination of avg age & fleet volume
  const ageFactor = Math.min(60, Math.max(0, (avgAge - 15) * 2.2));
  const volFactor = Math.min(40, Math.log10(totalCount + 1) * 18);
  const agingScore = totalCount > 0 ? Math.round(Math.min(100, ageFactor + volFactor)) : 15;

  return { totalCount, avgAge, oldestAge, agingScore, waveBuckets };
}

function normalizeStageTier(country) {
  const st = `${country.kai_status || ''} ${country.procurement_stage || ''}`;
  if (st.includes('경쟁국')) return { code: 1, label: '핵심 경쟁국' };
  if (country.kai_status === '기존운용국') return { code: 5, label: '기존 운용국' };
  if (/(RFI|RFP|경쟁평가|긴급교체|대형사업|현지생산)/.test(st)) return { code: 4, label: '입찰·경쟁 중' };
  if (/(소요|협의|MOU|협력논의|검토)/.test(st)) return { code: 3, label: '소요 제기·검토' };
  return { code: 2, label: '잠재 시장' };
}

export function aggregateAll() {
  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  fs.mkdirSync(DAILY_DIR, { recursive: true });

  const dailyFiles = fs.readdirSync(DAILY_DIR)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort()
    .reverse(); // newest first

  const dailies = dailyFiles.map((f) => JSON.parse(fs.readFileSync(path.join(DAILY_DIR, f), 'utf8')));

  // 1. briefings_index.json
  const briefingsIndex = {
    updated_at: new Date().toISOString(),
    latest_date: dailies[0]?.date || null,
    total_days: dailies.length,
    dates: dailies.map((d) => ({
      date: d.date,
      ai_mode: d.ai_mode,
      track_a: d.tracks?.A_kai_direct?.length || 0,
      track_b: d.tracks?.B_competitors?.length || 0,
      track_c: d.tracks?.C_vip_diplomacy?.length || 0,
      headline: d.tracks?.A_kai_direct?.[0]?.title_ko || d.tracks?.A_kai_direct?.[0]?.title || d.tracks?.B_competitors?.[0]?.title || d.executive_summary
    }))
  };

  // Collect all items across all daily files
  const allItems = [];
  for (const d of dailies) {
    const merged = [
      ...(d.tracks?.A_kai_direct || []),
      ...(d.tracks?.B_competitors || []),
      ...(d.tracks?.C_vip_diplomacy || [])
    ];
    for (const it of merged) {
      const roles = it.track === 'C'
        ? (Array.isArray(it.vip_roles) && it.vip_roles.length ? it.vip_roles : detectVipRoles(`${it.title || ''} ${it.title_ko || ''} ${it.kai_implication || ''}`))
        : [];
      allItems.push({ ...it, vip_roles: roles, briefing_date: d.date });
    }
  }

  // Group items by country_iso3
  const itemsByIso = {};
  for (const it of allItems) {
    if (!it.country_iso3) continue;
    if (!itemsByIso[it.country_iso3]) itemsByIso[it.country_iso3] = [];
    itemsByIso[it.country_iso3].push(it);
  }

  // 2. countries_summary.json
  const countriesSummary = baseline.countries.map((c) => {
    const fm = computeFleetMetrics(c);
    const stageInfo = normalizeStageTier(c);

    // Deduplicate country timeline events across all daily snapshots (preserves full multi-month chronicle!)
    const rawItems = itemsByIso[c.iso3] || [];
    const seenKeys = new Set();
    const cItems = [];
    for (const it of rawItems) {
      const k = (it.url || '').split('?')[0].toLowerCase() + '|' + (it.title || '').slice(0, 32);
      if (seenKeys.has(k)) continue;
      seenKeys.add(k);
      cItems.push(it);
    }
    cItems.sort((a, b) => Date.parse(b.published_at || b.briefing_date) - Date.parse(a.published_at || a.briefing_date));

    const newsA = cItems.filter((x) => x.track === 'A');
    const newsB = cItems.filter((x) => x.track === 'B');
    const newsC = cItems.filter((x) => x.track === 'C');
    const krVipCount = newsC.filter((x) => x.has_korean_vip).length;

    const newsHeat = Math.min(100, cItems.reduce((acc, x) => acc + (x.impact_score || 3) * 7, 0));
    const budgetScore = Math.min(100, Math.round(Math.log10((c.budget_usd_b || 1) + 1) * 35 + Math.max(0, c.budget_5y_cagr || 0) * 2.2));
    const statusBonus = c.kai_status === '기존운용국' ? 14 : (c.kai_status === '유력잠재국' ? 10 : 4);
    const vipBonus = Math.min(15, krVipCount * 8 + newsC.length * 3);

    const opportunityScore = Math.min(
      100,
      Math.round(fm.agingScore * 0.42 + budgetScore * 0.22 + newsHeat * 0.22 + statusBonus + vipBonus)
    );

    const diplomaticScore = Math.min(98, Math.round(
      (c.kai_status === '기존운용국' ? 44 : c.kai_status === '유력잠재국' ? 24 : c.kai_status === '중장기잠재국' ? 14 : 8) +
      Math.min(10, Math.round(budgetScore * 0.12)) +
      Math.min(8, newsA.length * 4) +
      krVipCount * 18 + newsC.length * 9
    ));

    return {
      ...c,
      stage_tier: stageInfo.code,
      stage_label: stageInfo.label,
      total_legacy_count: fm.totalCount,
      avg_fleet_age: fm.avgAge,
      oldest_fleet_age: fm.oldestAge,
      aging_score: fm.agingScore,
      budget_score: budgetScore,
      news_heat_score: newsHeat,
      diplomatic_score: diplomaticScore,
      opportunity_score: opportunityScore,
      wave_buckets: fm.waveBuckets,
      signal_counts: {
        total: cItems.length,
        direct: newsA.length,
        competitor: newsB.length,
        vip: newsC.length,
        kr_vip: krVipCount
      },
      recent_signals: cItems.slice(0, 80)
    };
  });

  countriesSummary.sort((a, b) => b.opportunity_score - a.opportunity_score);

  // 3. map_timeseries.json (including historical 6-month baseline trend + latest snapshots for Time Slider)
  const dateSnapshots = [];
  // Build timeline snapshots from actual daily files (oldest -> newest)
  const chronological = [...dailies].reverse();
  if (chronological.length === 1) {
    // Provide baseline comparison snapshot ("6개월 전 베이스라인" vs "현재") matching the user's attached WHO image concept!
    dateSnapshots.push({
      label: '기준 베이스라인 (노후기단)',
      date: 'BASELINE',
      values: Object.fromEntries(countriesSummary.map((c) => [c.iso3, {
        opportunity: Math.max(10, c.opportunity_score - Math.round(c.news_heat_score * 0.25)),
        aging: c.aging_score,
        news_heat: 0,
        budget_growth: Math.max(0, Math.round((c.budget_5y_cagr || 0) * 4))
      }]))
    });
  }
  for (const d of chronological) {
    const dItems = [
      ...(d.tracks?.A_kai_direct || []),
      ...(d.tracks?.B_competitors || []),
      ...(d.tracks?.C_vip_diplomacy || [])
    ];
    const perIsoHeat = {};
    for (const it of dItems) {
      if (!it.country_iso3) continue;
      perIsoHeat[it.country_iso3] = (perIsoHeat[it.country_iso3] || 0) + (it.impact_score || 3) * 14;
    }
    dateSnapshots.push({
      label: d.date,
      date: d.date,
      values: Object.fromEntries(countriesSummary.map((c) => [c.iso3, {
        opportunity: c.opportunity_score,
        aging: c.aging_score,
        news_heat: Math.min(100, perIsoHeat[c.iso3] || Math.round(c.news_heat_score * 0.5)),
        budget_growth: Math.max(0, Math.round((c.budget_5y_cagr || 0) * 4))
      }]))
    });
  }

  const vipPins = countriesSummary
    .filter((c) => c.signal_counts.vip > 0)
    .map((c) => {
      const vItems = c.recent_signals.filter((s) => s.track === 'C');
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
    .map((c) => ({
      iso3: c.iso3,
      name: c.name_ko,
      continent: c.continent,
      coords: c.coords,
      comp_count: c.signal_counts.competitor,
      competitors: [...new Set(c.recent_signals.filter((s) => s.track === 'B').flatMap((s) => s.competitors || []))],
      latest_title: c.recent_signals.find((s) => s.track === 'B')?.title_ko || c.recent_signals.find((s) => s.track === 'B')?.title || ''
    }));

  const mapTimeseries = {
    updated_at: new Date().toISOString(),
    snapshots: dateSnapshots,
    vip_pins: vipPins,
    competitor_pins: competitorPins
  };

  // 4. vip_tracker.json
  const vipEvents = allItems
    .filter((x) => x.track === 'C')
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
    .slice(0, 60);

  const vipMatrix = countriesSummary
    .filter((c) => c.total_legacy_count > 0)
    .map((c) => ({
      iso3: c.iso3,
      name_ko: c.name_ko,
      continent: c.continent,
      diplomatic_score: c.diplomatic_score,
      aging_score: c.aging_score,
      opportunity_score: c.opportunity_score,
      target_platforms: c.target_platforms,
      vip_count: c.signal_counts.vip,
      kr_vip_count: c.signal_counts.kr_vip,
      kai_status: c.kai_status
    }));

  const vipTracker = {
    updated_at: new Date().toISOString(),
    total_events: vipEvents.length,
    defense_agenda_count: vipEvents.filter((e) => e.is_defense_agenda).length,
    non_defense_agenda_count: vipEvents.filter((e) => !e.is_defense_agenda).length,
    events: vipEvents,
    matrix: vipMatrix
  };

  // 5. weekly_insights.json (Competitor Momentum + Replacement Wave + Continent Rollup)
  const continentStats = {};
  const platformWave = { 'FA-50': {}, 'KF-21': {}, 'KUH': {}, 'LAH': {} };
  for (const c of countriesSummary) {
    if (!continentStats[c.continent]) {
      continentStats[c.continent] = { continent: c.continent, countries: 0, legacy_aircraft: 0, total_budget_b: 0, signals: 0, avg_opp: 0 };
    }
    const cs = continentStats[c.continent];
    cs.countries += 1;
    cs.legacy_aircraft += c.total_legacy_count;
    cs.total_budget_b = Math.round((cs.total_budget_b + (c.budget_usd_b || 0)) * 10) / 10;
    cs.signals += c.signal_counts.total;
    cs.avg_opp += c.opportunity_score;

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
  for (const cs of Object.values(continentStats)) {
    cs.avg_opp = Math.round(cs.avg_opp / Math.max(1, cs.countries));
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
          date: it.briefing_date,
          implication: it.kai_implication
        });
      }
    }
  }

  const weeklyInsights = {
    updated_at: new Date().toISOString(),
    continents: Object.values(continentStats).sort((a, b) => b.avg_opp - a.avg_opp),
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
      .sort((a, b) => b.mentions - a.mentions),
    top_opportunities: countriesSummary.slice(0, 15).map((c) => ({
      iso3: c.iso3,
      name_ko: c.name_ko,
      continent: c.continent,
      kai_status: c.kai_status,
      target_platforms: c.target_platforms,
      total_legacy_count: c.total_legacy_count,
      avg_fleet_age: c.avg_fleet_age,
      budget_usd_b: c.budget_usd_b,
      budget_5y_cagr: c.budget_5y_cagr,
      expected_window: c.expected_window,
      opportunity_score: c.opportunity_score,
      vip_count: c.signal_counts.vip
    }))
  };

  fs.writeFileSync(path.join(DATA_DIR, 'briefings_index.json'), JSON.stringify(briefingsIndex, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'countries_summary.json'), JSON.stringify({ updated_at: new Date().toISOString(), countries: countriesSummary }, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'map_timeseries.json'), JSON.stringify(mapTimeseries, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'vip_tracker.json'), JSON.stringify(vipTracker, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'weekly_insights.json'), JSON.stringify(weeklyInsights, null, 2), 'utf8');

  console.log(`[Aggregate] Built 5 dashboard bundles (${countriesSummary.length} countries, ${dailies.length} daily files, ${vipEvents.length} VIP events).`);
  return { briefingsIndex, countriesSummary, mapTimeseries, vipTracker, weeklyInsights };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  aggregateAll();
}
