// 100% Free Historical Defense & VIP News Backfill (2024-01-01 ~ Present)
// Uses Google News RSS date-range queries (after: / before:) across 12 quarters (2024~2026)
// Outputs clean monthly archive files in data/daily/YYYY-MM-DD.json (preserves existing live Gemini daily files!)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRssXml, dedupeArticles } from './lib/rss_parser.mjs';
import { classifyArticleHeuristic } from './lib/domain_rules.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const DAILY_DIR = path.join(DATA_DIR, 'daily');
const BASELINE_PATH = path.join(DATA_DIR, 'fleet_baseline.json');

const QUARTERS = [
  ['2024-01-01', '2024-03-31'], ['2024-04-01', '2024-06-30'], ['2024-07-01', '2024-09-30'], ['2024-10-01', '2024-12-31'],
  ['2025-01-01', '2025-03-31'], ['2025-04-01', '2025-06-30'], ['2025-07-01', '2025-09-30'], ['2025-10-01', '2025-12-31'],
  ['2026-01-01', '2026-03-31'], ['2026-04-01', '2026-06-30'], ['2026-07-01', '2026-09-30'], ['2026-10-01', '2026-12-26']
];

const QUERY_TEMPLATES = [
  {
    source: 'Google News EN (KAI)',
    lang: 'en',
    hint: 'kai_direct',
    hl: 'en-US&gl=US&ceid=US:en',
    q: '("FA-50" OR "KF-21" OR "Surion" OR "KUH-1" OR "Korea Aerospace Industries" OR "LAH helicopter") (export OR contract OR fighter OR helicopter OR deal OR Poland OR Philippines OR Malaysia OR Peru OR Iraq OR Egypt OR UAE OR Saudi)'
  },
  {
    source: 'Google News KR (KAI·방산)',
    lang: 'ko',
    hint: 'kai_direct',
    hl: 'ko&gl=KR&ceid=KR:ko',
    q: '("FA-50" OR "KF-21" OR "수리온" OR "미르온" OR "한국항공우주" OR "한국항공우주산업") (수출 OR 계약 OR 방산 OR 비행 OR 도입 OR 협상)'
  },
  {
    source: 'Google News EN (Competitors)',
    lang: 'en',
    hint: 'competitor',
    hl: 'en-US&gl=US&ceid=US:en',
    q: '("F-35A" OR "Gripen" OR "Rafale" OR "Eurofighter" OR "M-346" OR "Hurjet" OR "KAAN" OR "F-16V") (deal OR contract OR tender OR order OR fighter) (Poland OR Saudi OR Philippines OR Colombia OR Peru OR Egypt OR UAE OR Thailand OR Spain OR Malaysia OR Canada)'
  },
  {
    source: 'Google News KR (경쟁기종)',
    lang: 'ko',
    hint: 'competitor',
    hl: 'ko&gl=KR&ceid=KR:ko',
    q: '("그리펜" OR "라팔" OR "F-35" OR "유로파이터" OR "M-346" OR "휘르제트" OR "칸 전투기") (계약 OR 수출 OR 도입 OR 전투기 OR 입찰)'
  },
  {
    source: 'Google News KR (VIP 중동·아태)',
    lang: 'ko',
    hint: 'vip_kr',
    hl: 'ko&gl=KR&ceid=KR:ko',
    q: '(정상회담 OR 국방장관 OR 방사청장) (사우디 OR UAE OR 필리핀 OR 말레이시아 OR 인도네시아 OR 이집트 OR 태국 OR 이라크)'
  },
  {
    source: 'Google News KR (VIP 유럽·미주)',
    lang: 'ko',
    hint: 'vip_kr',
    hl: 'ko&gl=KR&ceid=KR:ko',
    q: '(정상회담 OR 국방장관 OR 방사청장) (폴란드 OR 페루 OR 콜롬비아 OR 멕시코 OR 캐나다 OR 루마니아 OR 스페인)'
  },
  {
    source: 'Google News EN (VIP Defense)',
    lang: 'en',
    hint: 'vip_global',
    hl: 'en-US&gl=US&ceid=US:en',
    q: '("defense minister" OR "air force chief" OR "DAPA") ("South Korea" OR "Korea") (Poland OR Philippines OR Malaysia OR Peru OR Saudi OR UAE OR Egypt OR Iraq OR Indonesia)'
  }
];

const NOISE_RE = /(soccer|football|mls|premier league|nfl|nba|k-pop|exo\b|album|drama|concert|주식|주가|목표가|리포트|매수|실적발표|영업이익|코스피|증권|특징주)/i;

async function fetchRss(url, feedMeta) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KAI-Export-Intel/1.0)', 'Accept': 'application/rss+xml, text/xml, */*' }
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssXml(xml, feedMeta).slice(0, 35);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

function lastDayOfMonth(ym) {
  if (ym === '2026-12') return '2026-12-26';
  const [y, m] = ym.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m, 0));
  return dt.toISOString().slice(0, 10);
}

async function runBackfill() {
  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  const baselineByIso = Object.fromEntries(baseline.countries.map(c => [c.iso3, c]));
  fs.mkdirSync(DAILY_DIR, { recursive: true });

  const tasks = [];
  for (const [start, end] of QUARTERS) {
    for (const tpl of QUERY_TEMPLATES) {
      const fullQ = `${tpl.q} after:${start} before:${end}`;
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(fullQ)}&hl=${tpl.hl}`;
      tasks.push({ url, meta: { source: tpl.source, lang: tpl.lang, hint: tpl.hint }, start, end });
    }
  }

  console.log(`[Backfill] Fetching ${tasks.length} historical RSS batches (2024-01-01 ~ 2026-12-26)...`);
  const allRaw = [];
  const BATCH = 6;
  for (let i = 0; i < tasks.length; i += BATCH) {
    const slice = tasks.slice(i, i + BATCH);
    const res = await Promise.all(slice.map(t => fetchRss(t.url, t.meta)));
    for (const arr of res) allRaw.push(...arr);
    if ((i / BATCH) % 3 === 0) console.log(`[Backfill] Progress ${Math.min(i + BATCH, tasks.length)}/${tasks.length} — raw=${allRaw.length}`);
  }

  const deduped = dedupeArticles(allRaw).filter(a => {
    const dt = (a.published_at || '').slice(0, 10);
    if (dt < '2024-01-01' || dt > '2026-12-26') return false;
    if (NOISE_RE.test(`${a.title} ${a.snippet || ''}`)) return false;
    return true;
  });

  console.log(`[Backfill] Deduplicated & filtered (2024-01-01~2026-12-26): ${deduped.length} articles.`);

  const byMonth = {};
  for (const art of deduped) {
    const cls = classifyArticleHeuristic(art, baselineByIso);
    if (!cls) continue;
    const ym = (cls.published_at || '').slice(0, 7);
    if (!ym || ym < '2024-01' || ym > '2026-12') continue;
    if (!byMonth[ym]) byMonth[ym] = { A: [], B: [], C: [] };
    byMonth[ym][cls.track].push(cls);
  }

  let filesWritten = 0;
  let totalKept = 0;
  const months = Object.keys(byMonth).sort();

  for (const ym of months) {
    const archiveDate = lastDayOfMonth(ym);
    const outPath = path.join(DAILY_DIR, `${archiveDate}.json`);
    // Never overwrite live Gemini daily file if it exists
    if (archiveDate === '2026-12-27' && fs.existsSync(outPath)) continue;

    const pickTop = (arr, limit) => {
      arr.sort((a, b) => (b.impact_score - a.impact_score) || (b.published_at || '').localeCompare(a.published_at || ''));
      // Encourage country diversity so one country doesn't monopolize a month
      const seenC = {};
      const out = [];
      for (const it of arr) {
        const ck = it.country_iso3 || 'GLB';
        if ((seenC[ck] || 0) >= 3 && arr.length > limit) continue;
        seenC[ck] = (seenC[ck] || 0) + 1;
        out.push({
          ...it,
          title_ko: it.title_ko || it.title
        });
        if (out.length >= limit) break;
      }
      return out;
    };

    const trackA = pickTop(byMonth[ym].A, 10);
    const trackB = pickTop(byMonth[ym].B, 10);
    const trackC = pickTop(byMonth[ym].C, 8);
    const kept = trackA.length + trackB.length + trackC.length;
    if (kept === 0) continue;

    const payload = {
      date: archiveDate,
      archive_month: ym,
      is_historical_archive: true,
      generated_at: new Date().toISOString(),
      ai_mode: 'historical-osint',
      total_raw_scanned: byMonth[ym].A.length + byMonth[ym].B.length + byMonth[ym].C.length,
      executive_summary: `${ym} 월간 주요 방산·경쟁기종·VIP 동향 아카이브 (${kept}건)`,
      tracks: {
        A_kai_direct: trackA,
        B_competitors: trackB,
        C_vip_diplomacy: trackC
      }
    };
    fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');
    filesWritten++;
    totalKept += kept;
  }

  console.log(`[Backfill] Complete! Wrote ${filesWritten} monthly archive files (${months[0]} ~ ${months[months.length - 1]}), total ${totalKept} verified articles.`);
}

runBackfill().catch(err => {
  console.error('[Backfill] Fatal:', err);
  process.exit(1);
});
