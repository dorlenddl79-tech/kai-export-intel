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
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-2.5-flash-lite'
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

  const prompt = `당신은 KAI(한국항공우주산업) 수출기획팀 수석 시장분석가입니다. 대상 기종은 FA-50, KF-21, KUH(수리온), LAH(미르온) 4종입니다.
아래 오늘 수집된 글로벌/국내 기사 목록을 검토하여 각 항목(idx)별로 실무에 바로 쓸 수 있는 한국어 분석 JSON 배열을 반환하세요.

규칙:
1. Track A(우리기종·직접수요): 핵심 사실 1~2문장 + KAI 수출기획 액션 시사점 1문장.
2. Track B(경쟁기종·시장변동): 경쟁사 동향이 KAI 4기종에 미치는 위협과 파생기회를 균형 있게 분석(예: F-35A 도입 시 LIFT FA-50 연계 가능성 등).
3. Track C(VIP·G2G 외교): 비방산 회담(경제·통상·정상외교)인 경우 "항공기 직접 언급 없음"을 명확히 밝히되, 제공된 fleet_context(노후 기단)와 연결해 수출기획 G2G 후속 의제화 포인트를 제시.
4. 없는 수치를 지어내지 말고, 입력에 있는 팩트와 fleet_context만 사용.

반환 형식 (순수 JSON 배열):
[{"idx":0,"title_ko":"자연스러운 한국어 헤드라인","summary_ko":"핵심 팩트 1~2문장","kai_implication":"KAI 수출기획팀 관점 시사점 1~2문장","fleet_bridge":"보유 노후기단·예산 연계 포인트 1문장(해당 시)","impact_score":4}]

입력 데이터:
${JSON.stringify(compactInput)}`;

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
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
          fleet_bridge: ai.fleet_bridge || it.fleet_bridge,
          impact_score: Number(ai.impact_score) >= 1 && Number(ai.impact_score) <= 5 ? Number(ai.impact_score) : it.impact_score
        };
      });
      console.log(`[Gemini] Enriched ${merged.length} items using ${model}.`);
      return { mode: `gemini:${model}`, reason: 'ok', items: merged };
    } catch (err) {
      console.log(`[Gemini] Model ${model} failed: ${err.message}`);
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

  const trackA = selectDiverse(classified.filter((x) => x.track === 'A'), 8, 2);
  const trackB = selectDiverse(classified.filter((x) => x.track === 'B'), 8, 2);
  const trackC = selectDiverse(classified.filter((x) => x.track === 'C'), 8, 2);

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
