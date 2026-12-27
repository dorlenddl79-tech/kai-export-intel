// Dual-Mode Daily Intelligence Analyzer (ESM, Node 20+)
// Mode 1: Gemini REST API (when GEMINI_API_KEY is valid in env / GitHub Secrets)
// Mode 2: Automatic 100% Free Domain Rule Engine Fallback (never crashes if key missing/quota exceeded)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyArticleHeuristic } from './lib/domain_rules.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const DAILY_DIR = path.join(DATA_DIR, 'daily');
const BASELINE_PATH = path.join(DATA_DIR, 'fleet_baseline.json');
const RAW_CACHE_PATH = path.join(DATA_DIR, '_raw_fetched.json');

export function getKstDateString(date = new Date()) {
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

async function enrichWithGemini(items, baselineByIso) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.length < 15) {
    return { mode: 'rule-engine', reason: 'GEMINI_API_KEY not set', items };
  }

  const candidateModels = [
    process.env.GEMINI_MODEL,
    'gemini-3-flash-preview',
    'gemini-3.1-flash-lite',
    'gemini-3.1-flash-lite-preview'
  ].filter(Boolean);
  const models = [...new Set(candidateModels)];

  const compactInput = items.map((it, idx) => {
    const b = it.country_iso3 ? baselineByIso[it.country_iso3] : null;
    const fleetStr = b?.fleets?.[0]
      ? `${b.fleets[0].model} (${b.fleets[0].count}대, ${b.fleets[0].delivery_year}년 도입)`
      : '기단정보 없음';
    return {
      idx,
      track: it.track,
      vip_subtype: it.vip_subtype,
      country: it.country_name_ko,
      iso3: it.country_iso3,
      platforms: it.target_platforms,
      competitors: it.competitors,
      fleet_context: fleetStr,
      title: it.title,
      source: it.source
    };
  });

  const prompt = `당신은 KAI(한국항공우주산업) 수출기획팀 수석 애널리스트입니다. 대상 기종은 FA-50, KF-21, KUH, LAH입니다.
아래 오늘 기사 목록을 임원 대시보드에 바로 올릴 수 있도록 **극도로 간결한 1줄 핵심형** 한국어 JSON 배열로 변환하세요. (장황한 문장 금지!)

엄수 규칙:
1. title_ko: 34자 이내 직관적 한국어 헤드라인 (영문 기사는 핵심만 자연스럽게 번역).
2. kai_implication: **52자 이내 단 1줄** KAI 수출기획 핵심 포인트 (Track B는 위협/파생기회 명시, Track C 비방산은 '비방산 회담·G2G 의제화 포인트' 명시).
3. fleet_bridge: 제공된 fleet_context가 있을 때만 **32자 이내 짧은 태그형** (예: "F-5 등 10대(44년) → FA-50 연계"). 없으면 빈 문자열 "".
4. 없는 수치를 절대 창작하지 말 것.

반환 형식 (순수 JSON 배열):
[{"idx":0,"title_ko":"34자 이내 헤드라인","kai_implication":"52자 이내 1줄 핵심 시사점","fleet_bridge":"32자 이내 기단 태그","impact_score":4}]

입력 데이터:
${JSON.stringify(compactInput)}`;

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json'
          }
        })
      });
      if (!res.ok) {
        const errBody = await res.text();
        console.log(`[Gemini] Model ${model} HTTP ${res.status}: ${errBody.slice(0, 120)}`);
        continue;
      }
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = JSON.parse(rawText);
      if (!Array.isArray(parsed)) continue;

      const byIdx = new Map(parsed.map((p) => [p.idx, p]));
      const merged = items.map((it, idx) => {
        const ai = byIdx.get(idx);
        if (!ai) return it;
        return {
          ...it,
          title_ko: ai.title_ko || it.title,
          summary_ko: ai.summary_ko || it.summary_ko,
          kai_implication: ai.kai_implication || it.kai_implication,
          fleet_bridge: ai.fleet_bridge !== undefined ? ai.fleet_bridge : it.fleet_bridge,
          impact_score: Number(ai.impact_score) >= 1 && Number(ai.impact_score) <= 5 ? Number(ai.impact_score) : it.impact_score
        };
      });
      console.log(`[Gemini] Enriched ${merged.length} items using ${model}.`);
      return { mode: `gemini:${model}`, reason: 'ok', items: merged };
    } catch (err) {
      console.log(`[Gemini] Model ${model} failed: ${err.message}`);
    } finally {
      clearTimeout(timer);
    }
  }

  return { mode: 'rule-engine-fallback', reason: 'All Gemini models unavailable or invalid key', items };
}

export async function analyzeDailyIntel({ dateStr = getKstDateString(), force = false } = {}) {
  fs.mkdirSync(DAILY_DIR, { recursive: true });
  const outPath = path.join(DAILY_DIR, `${dateStr}.json`);

  if (!force && fs.existsSync(outPath)) {
    console.log(`[Analyze] Daily briefing ${dateStr} already exists (use --force to regenerate).`);
    return JSON.parse(fs.readFileSync(outPath, 'utf8'));
  }

  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  const baselineByIso = Object.fromEntries(baseline.countries.map((c) => [c.iso3, c]));

  if (!fs.existsSync(RAW_CACHE_PATH)) {
    throw new Error('Raw cache not found. Run fetch_sources.mjs first.');
  }
  const raw = JSON.parse(fs.readFileSync(RAW_CACHE_PATH, 'utf8'));

  const classified = [];
  for (const art of raw.articles) {
    const c = classifyArticleHeuristic(art, baselineByIso);
    if (c) classified.push(c);
  }

  // Prioritize by impact_score + country match + recency + per-country diversity cap (max 2 per country per track)
  const rankItem = (x) =>
    x.impact_score * 10 +
    (x.country_iso3 ? 6 : 0) +
    (x.target_platforms.length > 0 ? 4 : 0) +
    (x.has_korean_vip ? 5 : 0);

  function selectDiverse(list, limit = 8, maxPerCountry = 2) {
    const sorted = [...list].sort((a, b) => rankItem(b) - rankItem(a));
    const chosen = [];
    const perIso = {};
    for (const item of sorted) {
      const key = item.country_iso3 || 'GLOBAL';
      if ((perIso[key] || 0) >= maxPerCountry) continue;
      // Avoid near-duplicate Korean headlines for the same country
      const norm = (item.title || '').replace(/\s+[-|]\s+[^-|]+$/, '').replace(/[^a-z0-9가-힣]/gi, '');
      const dup = chosen.some((c) => {
        if ((c.country_iso3 || 'GLOBAL') !== key) return false;
        const cn = (c.title || '').replace(/\s+[-|]\s+[^-|]+$/, '').replace(/[^a-z0-9가-힣]/gi, '');
        let overlap = 0;
        for (let i = 0; i < Math.min(norm.length - 1, 20); i++) {
          if (cn.includes(norm.slice(i, i + 2))) overlap++;
        }
        return overlap >= 7;
      });
      if (dup) continue;
      chosen.push(item);
      perIso[key] = (perIso[key] || 0) + 1;
      if (chosen.length >= limit) break;
    }
    return chosen;
  }

  const trackA = selectDiverse(classified.filter((x) => x.track === 'A'), 5, 2);
  const trackB = selectDiverse(classified.filter((x) => x.track === 'B'), 5, 2);
  const trackC = selectDiverse(classified.filter((x) => x.track === 'C'), 5, 2);

  const combined = [...trackA, ...trackB, ...trackC];
  const enriched = await enrichWithGemini(combined, baselineByIso);

  const finalA = enriched.items.filter((x) => x.track === 'A');
  const finalB = enriched.items.filter((x) => x.track === 'B');
  const finalC = enriched.items.filter((x) => x.track === 'C');

  const dailyPayload = {
    date: dateStr,
    generated_at: new Date().toISOString(),
    ai_mode: enriched.mode,
    ai_note: enriched.reason,
    stats: {
      raw_scanned: raw.total_deduped,
      classified_total: classified.length,
      track_a: finalA.length,
      track_b: finalB.length,
      track_c: finalC.length,
      top_countries: [...new Set(enriched.items.map((x) => x.country_iso3).filter(Boolean))].slice(0, 10)
    },
    executive_summary: `오늘 글로벌·국내 공개 방산·외교 소스 ${raw.total_deduped}건을 스캔해 우리기종·직접수요 ${finalA.length}건, 경쟁기종·시장변동 ${finalB.length}건, VIP·G2G 외교 ${finalC.length}건 등 총 ${enriched.items.length}건의 핵심 시그널을 추출했습니다.`,
    tracks: {
      A_kai_direct: finalA,
      B_competitors: finalB,
      C_vip_diplomacy: finalC
    }
  };

  fs.writeFileSync(outPath, JSON.stringify(dailyPayload, null, 2), 'utf8');
  console.log(`[Analyze] Saved ${outPath} (mode=${enriched.mode}, A=${finalA.length}, B=${finalB.length}, C=${finalC.length}).`);
  return dailyPayload;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const force = process.argv.includes('--force');
  analyzeDailyIntel({ force }).catch((err) => {
    console.error('[Analyze] Error:', err);
    process.exit(1);
  });
}
