// Batch-translate untranslated English headlines in data/daily/*.json via Gemini 3 Flash
// Requires GEMINI_API_KEY in environment (NEVER hardcoded in repo!)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DAILY_DIR = path.resolve(__dirname, '../data/daily');

const MODEL = process.env.GEMINI_MODEL || 'gemini-3-flash-preview';
const API_KEY = process.env.GEMINI_API_KEY;

function needsKoreanTranslation(str) {
  if (!str) return false;
  const koCount = (str.match(/[가-힣]/g) || []).length;
  const enCount = (str.match(/[A-Za-z]/g) || []).length;
  return enCount > 12 && koCount < 4;
}

async function translateBatch(batch) {
  const compact = batch.map((b, idx) => ({
    idx,
    country: b.item.country_name_ko,
    track: b.item.track,
    platforms: b.item.target_platforms,
    competitors: b.item.competitors,
    title: b.item.title
  }));

  const prompt = `당신은 KAI(한국항공우주산업) 수출기획팀 수석 애널리스트입니다.
아래 영문 방산·항공 뉴스 헤드라인들을 임원 대시보드용으로 간결하게 한국어 번역 및 시사점 정제하세요.

규칙:
1. title_ko: 34자 이내 자연스럽고 직관적인 한국어 헤드라인 (언론사명·접미사 제거).
2. kai_implication: 52자 이내 단 1줄 KAI(FA-50·KF-21·KUH·LAH) 수출기획 관점 핵심 시사점.
3. 원문에 없는 수치를 절대 창작하지 말 것.

순수 JSON 배열만 반환:
[{"idx":0,"title_ko":"34자 이내 한국어 제목","kai_implication":"52자 이내 1줄 핵심 시사점"}]

입력:
${JSON.stringify(compact)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(API_KEY)}`;
    const res = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.15, responseMimeType: 'application/json' }
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 120)}`);
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return 0;
    let applied = 0;
    for (const row of parsed) {
      const target = batch[row.idx];
      if (!target) continue;
      if (row.title_ko) {
        target.item.title_ko = String(row.title_ko).trim();
        applied++;
      }
      if (row.kai_implication) {
        target.item.kai_implication = String(row.kai_implication).trim();
      }
    }
    return applied;
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  if (!API_KEY || API_KEY.length < 15) {
    console.error('[Translate] GEMINI_API_KEY env var is required.');
    process.exit(1);
  }

  const files = fs.readdirSync(DAILY_DIR).filter(f => f.endsWith('.json')).sort();
  const fileMap = new Map();
  const queue = [];

  for (const f of files) {
    const full = path.join(DAILY_DIR, f);
    const json = JSON.parse(fs.readFileSync(full, 'utf8'));
    fileMap.set(f, { full, json, dirty: false });
    for (const tk of ['A_kai_direct', 'B_competitors', 'C_vip_diplomacy']) {
      for (const item of (json.tracks?.[tk] || [])) {
        if (needsKoreanTranslation(item.title_ko || item.title)) {
          queue.push({ file: f, item });
        }
      }
    }
  }

  console.log(`[Translate] Found ${queue.length} untranslated English items across ${files.length} archive files.`);
  const BATCH_SIZE = 28;
  const batches = [];
  for (let i = 0; i < queue.length; i += BATCH_SIZE) batches.push(queue.slice(i, i + BATCH_SIZE));

  let totalApplied = 0;
  // Run 3 batches concurrently for speed without hitting rate limits
  for (let i = 0; i < batches.length; i += 3) {
    const chunk = batches.slice(i, i + 3);
    const results = await Promise.all(chunk.map(async (b, bi) => {
      try {
        const n = await translateBatch(b);
        b.forEach(x => { fileMap.get(x.file).dirty = true; });
        console.log(`[Translate] Batch ${i + bi + 1}/${batches.length} OK (+${n})`);
        return n;
      } catch (err) {
        console.log(`[Translate] Batch ${i + bi + 1}/${batches.length} FAILED: ${err.message}`);
        return 0;
      }
    }));
    totalApplied += results.reduce((s, v) => s + v, 0);
  }

  let savedFiles = 0;
  for (const { full, json, dirty } of fileMap.values()) {
    if (!dirty) continue;
    fs.writeFileSync(full, JSON.stringify(json, null, 2), 'utf8');
    savedFiles++;
  }
  console.log(`[Translate] Complete! Translated ${totalApplied}/${queue.length} headlines across ${savedFiles} files.`);
}

main().catch(e => { console.error(e); process.exit(1); });
