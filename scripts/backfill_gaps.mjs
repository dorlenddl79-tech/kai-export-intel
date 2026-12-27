// Pinpoint 2024-2026 Backfill for 12 Lower-Volume Target Countries
// Ensures all 43 tracked countries have genuine defense/aviation/VIP chronicles

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRssXml, dedupeArticles } from './lib/rss_parser.mjs';
import { classifyArticleHeuristic } from './lib/domain_rules.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const DAILY_DIR = path.join(DATA_DIR, 'daily');
const BASELINE_PATH = path.join(DATA_DIR, 'fleet_baseline.json');

const TARGET_QUERIES = [
  { iso: 'SEN', q: '("Senegal" ("air force" OR "KA-1S" OR "FA-50" OR helicopter OR defense))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'BGR', q: '("Bulgaria" ("F-16" OR "MiG-29" OR "Su-25" OR "air force" OR helicopter OR fighter))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'NGA', q: '("Nigeria" ("M-346" OR "T129" OR "JF-17" OR "air force" OR "attack helicopter" OR fighter))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'FIN', q: '("Finland" ("F-35" OR "Hawk" OR "air force" OR fighter OR "jet trainer"))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'CHL', q: '("Chile" ("F-16" OR "F-5" OR "air force" OR helicopter OR fighter OR "FA-50"))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'KWT', q: '("Kuwait" ("Eurofighter" OR "F/A-18" OR "Hornet" OR "air force" OR helicopter))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'KEN', q: '("Kenya" ("air force" OR "F-5" OR "MD500" OR "Huey" OR helicopter OR defense))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'ARG', q: '("Argentina" ("F-16" OR "A-4AR" OR "air force" OR fighter OR helicopter))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'BWA', q: '("Botswana" ("air force" OR "defence force" OR "BF-5" OR fighter OR helicopter OR "FA-50"))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'ZAF', q: '("South Africa" ("Gripen" OR "Hawk" OR "Oryx" OR "SAAF" OR "air force" OR helicopter))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'ECU', q: '("Ecuador" ("air force" OR "Mi-17" OR "Cheetah" OR helicopter OR fighter OR defense))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'HUN', q: '("Hungary" ("Gripen" OR "H225M" OR "H145M" OR "L-39NG" OR "air force" OR fighter))', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' },
  { iso: 'GBR', q: '("Royal Air Force" OR "United Kingdom" OR "Britain") ("Hawk T2" OR "FA-50" OR "New Medium Helicopter" OR "AW149" OR "jet trainer")', hl: 'en-US&gl=US&ceid=US:en', lang: 'en' }
];

const WINDOWS = [['2024-01-01', '2024-12-31'], ['2025-01-01', '2025-12-31'], ['2026-01-01', '2026-12-26']];
const NOISE_RE = /(soccer|football|mls|premier league|nfl|nba|cricket|rugby|tennis|k-pop|concert|주식|주가)/i;

async function fetchRss(url, meta) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 14000);
  try {
    const r = await fetch(url, { signal: c.signal, headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!r.ok) return [];
    return parseRssXml(await r.text(), meta).slice(0, 18);
  } catch { return []; }
  finally { clearTimeout(t); }
}

function lastDayOfMonth(ym) {
  if (ym === '2026-12') return '2026-12-26';
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

async function main() {
  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  const byIso = Object.fromEntries(baseline.countries.map(c => [c.iso3, c]));

  const tasks = [];
  for (const tq of TARGET_QUERIES) {
    for (const [s, e] of WINDOWS) {
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(`${tq.q} after:${s} before:${e}`)}&hl=${tq.hl}`;
      tasks.push({ iso: tq.iso, url, meta: { source: `Google News (${tq.iso})`, lang: tq.lang, hint: 'procurement' } });
    }
  }

  console.log(`[GapFill] Fetching ${tasks.length} pinpoint queries for 12 countries...`);
  const all = [];
  for (let i = 0; i < tasks.length; i += 6) {
    const batch = tasks.slice(i, i + 6);
    const res = await Promise.all(batch.map(t => fetchRss(t.url, t.meta).then(arr => arr.map(a => ({ ...a, _forceIso: t.iso })))));
    res.forEach(a => all.push(...a));
  }

  const deduped = dedupeArticles(all).filter(a => {
    const dt = (a.published_at || '').slice(0, 10);
    return dt >= '2024-01-01' && dt <= '2026-12-26' && !NOISE_RE.test(`${a.title} ${a.snippet || ''}`);
  });

  const perIsoPicked = {};
  for (const art of deduped) {
    const cls = classifyArticleHeuristic(art, byIso);
    if (!cls) continue;
    const iso = cls.country_iso3 || art._forceIso;
    if (!TARGET_QUERIES.some(x => x.iso === iso)) continue;
    cls.country_iso3 = iso;
    cls.country_name_ko = byIso[iso]?.name_ko || cls.country_name_ko;
    cls.continent = byIso[iso]?.continent || cls.continent;
    cls.title_ko = cls.title_ko || cls.title;
    if (!perIsoPicked[iso]) perIsoPicked[iso] = [];
    perIsoPicked[iso].push(cls);
  }

  let added = 0;
  for (const [iso, arr] of Object.entries(perIsoPicked)) {
    arr.sort((a, b) => (b.impact_score - a.impact_score) || (b.published_at || '').localeCompare(a.published_at || ''));
    const top = arr.slice(0, 8);
    console.log(`[GapFill] ${iso} (${byIso[iso]?.name_ko}): +${top.length} articles`);
    for (const it of top) {
      const ym = (it.published_at || '').slice(0, 7);
      const dtFile = path.join(DAILY_DIR, `${lastDayOfMonth(ym)}.json`);
      if (!fs.existsSync(dtFile)) continue;
      const daily = JSON.parse(fs.readFileSync(dtFile, 'utf8'));
      const tkKey = it.track === 'A' ? 'A_kai_direct' : it.track === 'B' ? 'B_competitors' : 'C_vip_diplomacy';
      const exists = (daily.tracks[tkKey] || []).some(x => x.url === it.url || x.title === it.title);
      if (!exists) {
        daily.tracks[tkKey].push(it);
        fs.writeFileSync(dtFile, JSON.stringify(daily, null, 2), 'utf8');
        added++;
      }
    }
  }
  console.log(`[GapFill] Done! Added ${added} verified articles across previously empty countries.`);
}

main().catch(e => { console.error(e); process.exit(1); });
