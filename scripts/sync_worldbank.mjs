// Sync live official Defense Budget & % of GDP from World Bank Open Data API (100% Free, No API Key)
// Indicators: MS.MIL.XPND.CD (Military expenditure, current USD) & MS.MIL.XPND.GD.ZS (% of GDP)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASELINE_PATH = path.resolve(__dirname, '../data/fleet_baseline.json');

async function fetchWbIndicator(isoList, indicator) {
  const joined = isoList.join(';');
  const url = `https://api.worldbank.org/v2/country/${joined}/indicator/${indicator}?format=json&mrv=6&per_page=1000`;
  const res = await fetch(url, { headers: { 'User-Agent': 'KAI-Export-Intel/1.0' } });
  if (!res.ok) throw new Error(`WorldBank ${indicator} HTTP ${res.status}`);
  const data = await res.json();
  const rows = Array.isArray(data) && Array.isArray(data[1]) ? data[1] : [];
  const byIso = {};
  for (const r of rows) {
    const iso = r.countryiso3code;
    if (!iso || r.value === null || r.value === undefined) continue;
    if (!byIso[iso]) byIso[iso] = [];
    byIso[iso].push({ year: Number(r.date), value: Number(r.value) });
  }
  for (const iso of Object.keys(byIso)) {
    byIso[iso].sort((a, b) => a.year - b.year);
  }
  return byIso;
}

export async function syncWorldBank() {
  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  const isoList = baseline.countries.map((c) => c.iso3);

  console.log(`[WorldBank] Syncing defense budgets for ${isoList.length} countries...`);
  const [usdMap, gdpMap] = await Promise.all([
    fetchWbIndicator(isoList, 'MS.MIL.XPND.CD'),
    fetchWbIndicator(isoList, 'MS.MIL.XPND.GD.ZS')
  ]);

  let updated = 0;
  for (const c of baseline.countries) {
    const usdSeries = usdMap[c.iso3] || [];
    const gdpSeries = gdpMap[c.iso3] || [];

    if (usdSeries.length > 0) {
      const latest = usdSeries[usdSeries.length - 1];
      const latestB = Math.round((latest.value / 1e9) * 100) / 100;
      if (latestB > 0) {
        c.budget_usd_b = latestB;
        c.budget_year = latest.year;
      }
      c.budget_history = usdSeries.map((pt) => ({
        year: pt.year,
        usd_b: Math.round((pt.value / 1e9) * 100) / 100
      }));
      if (usdSeries.length >= 2) {
        const first = usdSeries[0];
        const span = Math.max(1, latest.year - first.year);
        if (first.value > 0 && latest.value > 0) {
          const cagr = (Math.pow(latest.value / first.value, 1 / span) - 1) * 100;
          c.budget_5y_cagr = Math.round(cagr * 10) / 10;
        }
      }
      updated++;
    }
    if (gdpSeries.length > 0) {
      const latestGdp = gdpSeries[gdpSeries.length - 1];
      c.budget_gdp_pct = Math.round(latestGdp.value * 10) / 10;
    }
  }

  baseline.meta.budget_synced_at = new Date().toISOString();
  fs.writeFileSync(BASELINE_PATH, JSON.stringify(baseline, null, 2), 'utf8');
  console.log(`[WorldBank] Updated ${updated}/${baseline.countries.length} countries from live World Bank API.`);
  return updated;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  syncWorldBank().catch((err) => {
    console.error('[WorldBank] Non-fatal sync warning:', err.message);
    process.exit(0);
  });
}
