// Dual-Mode Daily Intelligence Analyzer (ESM, Node 20+)
// Mode 1: Gemini REST API (when GEMINI_API_KEY is valid in env / GitHub Secrets)
// Mode 2: Automatic 100% Free Domain Rule Engine Fallback (never crashes if key missing/quota exceeded)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyArticleHeuristic, computeArticleScore, extractCompetitorsFromText } from './lib/domain_rules.mjs';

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

  const prompt = `당신은 KAI(한국항공우주산업) 수출기획팀 마케팅·시장개척 수석 애널리스트입니다. 자사 4기종은 FA-50, KF-21, KUH(기동·소방·관용헬기), LAH입니다.
아래 오늘 후보 기사 목록을 **엄격하게 검수·분류·요약**해 JSON 배열로 반환하세요.

[1] 관련성 검수 (keep: true/false — 뻔한 오탐 원천 차단!):
- keep: false로 즉시 제외할 기사:
  * 소비재/스포츠/관광/단순 추락사고/범죄/국내 인사·면직·정치 가십/소고기·관세·가십
  * **잠수함·전차(K2)·자주포(K9)·천무·천궁·해성·군함·조선소 등 비항공 무기 단독 기사 (한국 대통령·국방장관·방사청장이 등장해도 항공기·전투기·헬기와 무관한 비항공 무기 전용 기사는 반드시 제외!)**
  * 항공기 도입·수출과 무관한 일반 공습·전투·정치 칼럼·제3국 내정·역사 회고
  * VIP(Track C) 중 한국 외교/방산협력이나 타겟국 공군·항공 현대화와 무관한 제3국 일반 외교·순방 단순 귀국/출발 기사
- keep: true 조건: KAI 4기종 수출·사업, 타겟국 군용항공기/소방헬기 교체·입찰, 경쟁기종 수주/제안/개발, 또는 한-타겟국 고위급(VIP) 포괄 방산·항공 협력 접점.

[2] 트랙·기종 교차 검수:
- track: "A"(자사기종·수출·항공도입수요) | "B"(경쟁기종 동향 — F-35·Rafale·Gripen·Eurofighter·M-346·Hurjet·KAAN·J-10CE·F-16·AW149·H225M·Firehawk·Mi-17 등) | "C"(VIP·G2G 외교)
- platform: "FA-50" | "KF-21" | "KUH" | "LAH" 중 가장 적합한 1개 필수 지정.

[3] 출력 문구 규칙:
- title_ko: 34자 이내 직관적 한국어 헤드라인.
- kai_implication: **52자 이내 단 1줄** 구체적 수출기획 시사점 (기계식 복붙 문구 금지, 기사 팩트 반영).
- fleet_bridge: 제공된 fleet_context가 있을 때만 **32자 이내 짧은 태그형**. 없으면 "".
- 없는 수치를 절대 창작하지 말 것.

[4] 공식 수주 확정 추출 (confirmed_contract — 극도로 엄격하게!):
- 기사가 **완제 항공기의 법적 최종 계약 체결 / 공식 도입 확정**을 보도한 경우에만 객체 반환, 그 외 99% 기사(협상·검토·추진·MOU·LOI·DSCA 승인만·엔진/미사일/부품/PBL/시험계약·"~할 것/예정/전망")는 반드시 null.
- aircraft_id 허용값: "fa50"|"kf21"|"kuh1"|"lah"|"m346"|"t7a"|"hurjet"|"jf17"|"tejas"|"l15"|"l39ng"|"f16v"|"gripen"|"rafale"|"eurofighter"|"kaan"|"j10ce"|"f35a"|"uh60m"|"aw149"|"aw139"|"h225m"|"mi171"|"h145m"|"t129"|"md530f"
- 형식: {"is_final_signed":true,"buyer_iso3":"EGY","aircraft_id":"fa50","units":36,"value_text":"$1.5B"} 또는 null

반환 형식 (순수 JSON 배열):
[{"idx":0,"keep":true,"track":"A","platform":"KF-21","title_ko":"34자 이내 헤드라인","kai_implication":"52자 이내 1줄 핵심 시사점","fleet_bridge":"32자 이내 기단 태그","confirmed_contract":null}]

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
            temperature: 0.15,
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
      const validPlats = new Set(['FA-50', 'KF-21', 'KUH', 'LAH']);
      const validTracks = new Set(['A', 'B', 'C']);
      let droppedByAi = 0;

      const merged = [];
      for (let idx = 0; idx < items.length; idx++) {
        const it = items[idx];
        const ai = byIdx.get(idx);
        if (!ai) { merged.push(it); continue; }
        if (ai.keep === false) { droppedByAi++; continue; }

        const nextTitleKo = ai.title_ko || it.title;
        const nextImp = ai.kai_implication || it.kai_implication;
        const nextTrack = validTracks.has(ai.track) ? ai.track : it.track;
        const nextPlatforms = validPlats.has(ai.platform)
          ? [ai.platform, ...(it.target_platforms || []).filter((x) => x !== ai.platform)].slice(0, 3)
          : it.target_platforms;

        // Code Gate #2: Backfill competitors[] from EN title + Gemini KO headline + implication (prevents empty "경쟁기" fallback on Track B!)
        const backfilledComps = extractCompetitorsFromText(`${it.title || ''} ${nextTitleKo} ${nextImp}`);
        const nextCompetitors = [...new Set([...(it.competitors || []), ...backfilledComps])];

        // Re-evaluate deterministic 1:1 rubric on both EN title + Gemini KO headline
        const det = computeArticleScore({
          title: it.title,
          title_ko: nextTitleKo,
          track: nextTrack,
          target_platforms: nextPlatforms,
          competitors: nextCompetitors,
          has_korean_vip: it.has_korean_vip,
          is_defense_agenda: it.is_defense_agenda
        });
        merged.push({
          ...it,
          track: nextTrack,
          target_platforms: nextPlatforms,
          competitors: nextCompetitors,
          title_ko: nextTitleKo,
          summary_ko: ai.summary_ko || it.summary_ko,
          kai_implication: nextImp,
          fleet_bridge: ai.fleet_bridge !== undefined ? ai.fleet_bridge : it.fleet_bridge,
          confirmed_contract: (ai.confirmed_contract && ai.confirmed_contract.is_final_signed === true) ? ai.confirmed_contract : null,
          signal_type: det.signal_type,
          impact_score: det.impact_score
        });
      }
      console.log(`[Gemini] Gatekeeper kept ${merged.length}/${items.length} items (AI dropped ${droppedByAi} off-topic) using ${model}.`);
      return { mode: `gemini:${model}`, reason: 'ok', items: merged };
    } catch (err) {
      console.log(`[Gemini] Model ${model} failed: ${err.message}`);
    } finally {
      clearTimeout(timer);
    }
  }

  return { mode: 'rule-engine-fallback', reason: 'All Gemini models unavailable or invalid key', items };
}

function normalizeTitleText(t) {
  return String(t || '')
    .replace(/\s+[-|·]\s+[^-|·]{2,30}$/, '')
    .replace(/[^a-z0-9가-힣]/gi, '')
    .toLowerCase();
}

function bigramDice(a, b) {
  if (!a || !b || a.length < 4 || b.length < 4) return 0;
  if (a === b) return 1;
  const setA = new Set();
  for (let i = 0; i < a.length - 1; i++) setA.add(a.slice(i, i + 2));
  let hit = 0;
  for (let i = 0; i < b.length - 1; i++) {
    if (setA.has(b.slice(i, i + 2))) hit++;
  }
  return (2 * hit) / (a.length - 1 + b.length - 1);
}

// Layer 1: Load past 30 days of published briefings (excluding target dateStr) for hard cross-day dedupe!
function loadPreviouslyPublished(dailyDir, currentDateStr) {
  const seenUrls = new Set();
  const seenTitles = [];
  const recentStories = []; // { iso, plat, comp, pubMs, track }

  const cutoffMs = Date.parse(`${currentDateStr}T00:00:00Z`) - 30 * 86400000;
  const recentStoryCutoffMs = Date.parse(`${currentDateStr}T00:00:00Z`) - 4 * 86400000;

  if (!fs.existsSync(dailyDir)) return { seenUrls, seenTitles, recentStories };
  const files = fs.readdirSync(dailyDir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f));

  for (const f of files) {
    const fDate = f.slice(0, 10);
    if (fDate === currentDateStr) continue;
    const fMs = Date.parse(`${fDate}T00:00:00Z`);
    if (!Number.isFinite(fMs) || fMs < cutoffMs || fMs > Date.parse(`${currentDateStr}T23:59:59Z`)) continue;

    try {
      const d = JSON.parse(fs.readFileSync(path.join(dailyDir, f), 'utf8'));
      const merged = [
        ...(d.tracks?.A_kai_direct || []),
        ...(d.tracks?.B_competitors || []),
        ...(d.tracks?.C_vip_diplomacy || [])
      ];
      for (const it of merged) {
        if (it.url) seenUrls.add(it.url.split('?')[0].toLowerCase());
        const nRaw = normalizeTitleText(it.title);
        const nKo = normalizeTitleText(it.title_ko);
        if (nRaw.length >= 6) seenTitles.push({ norm: nRaw, iso: it.country_iso3 || 'GLB' });
        if (nKo.length >= 6 && nKo !== nRaw) seenTitles.push({ norm: nKo, iso: it.country_iso3 || 'GLB' });

        if (fMs >= recentStoryCutoffMs) {
          const pubMs = Date.parse(it.published_at || `${fDate}T00:00:00Z`) || fMs;
          recentStories.push({
            iso: it.country_iso3 || 'GLB',
            plat: it.target_platforms?.[0] || '',
            comp: it.competitors?.[0] || '',
            track: it.track,
            pubMs
          });
        }
      }
    } catch { /* skip malformed file */ }
  }
  return { seenUrls, seenTitles, recentStories };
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

  // Layer 1 & Layer 2 Gates: Cross-Day 30d Dedupe + Strict 72h Freshness Cutoff (No Stale Reruns!)
  const prev = loadPreviouslyPublished(DAILY_DIR, dateStr);
  const refEndMs = Date.parse(`${dateStr}T14:59:59Z`); // 23:59:59 KST of dateStr
  const MAX_AGE_HOURS = 84; // ~3.5 days max slack for international timezone differences

  let blockedByPrev = 0;
  let blockedByStale = 0;
  let blockedByNoise = 0;
  const classified = [];

  for (const art of raw.articles) {
    const cleanUrl = (art.url || '').split('?')[0].toLowerCase();
    if (cleanUrl && prev.seenUrls.has(cleanUrl)) {
      blockedByPrev++;
      continue;
    }

    const pubMs = Date.parse(art.published_at || '') || refEndMs;
    const ageHours = Math.max(0, (refEndMs - pubMs) / 3600000);
    if (ageHours > MAX_AGE_HOURS) {
      blockedByStale++;
      continue;
    }

    const c = classifyArticleHeuristic(art, baselineByIso);
    if (!c) {
      blockedByNoise++;
      continue;
    }

    const normT = normalizeTitleText(c.title);
    const iso = c.country_iso3 || 'GLB';

    // Check cross-day title similarity against past 30 days
    const dupPrevTitle = prev.seenTitles.some((pt) => {
      const thresh = pt.iso === iso ? 0.42 : 0.62;
      return bigramDice(normT, pt.norm) >= thresh;
    });
    if (dupPrevTitle) {
      blockedByPrev++;
      continue;
    }

    // Check cross-day same-story event (same country + same platform/competitor within 48h of already-published story)
    const plat0 = c.target_platforms?.[0] || '';
    const comp0 = c.competitors?.[0] || '';
    const dupPrevStory = iso !== 'GLB' && prev.recentStories.some((rs) => {
      if (rs.iso !== iso || rs.track !== c.track) return false;
      if (Math.abs(pubMs - rs.pubMs) > 48 * 3600000) return false;
      if (c.track === 'B' && comp0 && rs.comp === comp0) return true;
      if (c.track === 'A' && plat0 && rs.plat === plat0) return true;
      if (c.track === 'C' && c.has_korean_vip) return true;
      return false;
    });
    if (dupPrevStory) {
      blockedByPrev++;
      continue;
    }

    c._ageHours = ageHours;
    c._pubMs = pubMs;
    classified.push(c);
  }

  console.log(`[Gate] Scanned=${raw.articles.length} | Blocked(prev-30d)=${blockedByPrev} | Blocked(stale>72h)=${blockedByStale} | Blocked(noise)=${blockedByNoise} | FreshCandidates=${classified.length}`);

  // Prioritize by Freshness + Impact + Country/Platform Relevance
  const rankItem = (x) => {
    const freshnessBonus = x._ageHours <= 24 ? 22 : x._ageHours <= 48 ? 12 : 4;
    return freshnessBonus +
      x.impact_score * 10 +
      (x.country_iso3 ? 6 : 0) +
      (x.target_platforms.length > 0 ? 4 : 0) +
      (x.has_korean_vip ? 5 : 0);
  };

  // Layer 3: Same-Day Same-Story Consolidation Gate (max 1 per same country+platform/competitor story)
  function selectDiverse(list, limit = 5, maxPerCountry = 2) {
    const sorted = [...list].sort((a, b) => rankItem(b) - rankItem(a));
    const chosen = [];
    const perIso = {};
    for (const item of sorted) {
      const key = item.country_iso3 || 'GLB';
      if ((perIso[key] || 0) >= maxPerCountry) continue;

      const norm = normalizeTitleText(item.title);
      const plat0 = item.target_platforms?.[0] || '';
      const comp0 = item.competitors?.[0] || '';

      const dup = chosen.some((c) => {
        const cKey = c.country_iso3 || 'GLB';
        const cNorm = normalizeTitleText(c.title);
        if (bigramDice(norm, cNorm) >= (cKey === key ? 0.40 : 0.60)) return true;
        // Same competitor aircraft (e.g. KAAN, F-35A, Gripen) in Track B -> max 1 representative story per day regardless of outlet country!
        if (item.track === 'B' && comp0 && c.competitors?.[0] === comp0) return true;
        // Same country + same platform within 48h = same news event from another outlet!
        if (key !== 'GLB' && cKey === key && Math.abs((item._pubMs || 0) - (c._pubMs || 0)) <= 48 * 3600000) {
          if (item.track === 'A' && plat0 && c.target_platforms?.[0] === plat0) return true;
          if (item.track === 'C') return true;
        }
        return false;
      });
      if (dup) continue;

      // Strip internal temporary fields before saving
      const cleanItem = { ...item };
      delete cleanItem._ageHours;
      delete cleanItem._pubMs;
      chosen.push(cleanItem);
      perIso[key] = (perIso[key] || 0) + 1;
      if (chosen.length >= limit) break;
    }
    return chosen;
  }

  const trackA = selectDiverse(classified.filter((x) => x.track === 'A'), 5, 2);
  const trackB = selectDiverse(classified.filter((x) => x.track === 'B'), 5, 2);
  const trackC = selectDiverse(classified.filter((x) => x.track === 'C'), 5, 2);

  const combined = [...trackA, ...trackB, ...trackC];
  const enriched = combined.length
    ? await enrichWithGemini(combined, baselineByIso)
    : { mode: 'no-new-items', reason: 'no fresh non-duplicate items', items: [] };

  // Code Gate #3: Post-Gemini Same-Day Deduplication (catches duplicate events after Gemini track/competitor backfill)
  const dedupePostEnrich = (list) => {
    const out = [];
    for (const item of list) {
      const nKo = normalizeTitleText(item.title_ko);
      const nRaw = normalizeTitleText(item.title);
      const comp0 = item.competitors?.[0] || '';
      const isDup = out.some((k) => {
        if (nKo.length >= 6 && bigramDice(nKo, normalizeTitleText(k.title_ko)) >= 0.45) return true;
        if (nRaw.length >= 6 && bigramDice(nRaw, normalizeTitleText(k.title)) >= 0.45) return true;
        if (item.track === 'B' && comp0 && k.competitors?.[0] === comp0) return true;
        return false;
      });
      if (!isDup) out.push(item);
    }
    return out;
  };

  const finalA = dedupePostEnrich(enriched.items.filter((x) => x.track === 'A'));
  const finalB = dedupePostEnrich(enriched.items.filter((x) => x.track === 'B'));
  const finalC = dedupePostEnrich(enriched.items.filter((x) => x.track === 'C'));

  const dailyPayload = {
    date: dateStr,
    generated_at: new Date().toISOString(),
    ai_mode: enriched.mode,
    ai_note: enriched.reason,
    stats: {
      raw_scanned: raw.total_deduped,
      blocked_duplicate: blockedByPrev,
      blocked_stale: blockedByStale,
      blocked_noise: blockedByNoise,
      classified_total: classified.length,
      track_a: finalA.length,
      track_b: finalB.length,
      track_c: finalC.length,
      top_countries: [...new Set(enriched.items.map((x) => x.country_iso3).filter(Boolean))].slice(0, 10)
    },
    executive_summary: `오늘 공개 방산·외교 원문 ${raw.total_deduped}건을 스캔해 중복·과거·비관련 기사(${blockedByPrev + blockedByStale + blockedByNoise}건)를 제외하고 신규 자사기종·수출 ${finalA.length}건, 경쟁사 ${finalB.length}건, VIP·G2G 외교 ${finalC.length}건(총 ${enriched.items.length}건)을 선별했습니다.`,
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
