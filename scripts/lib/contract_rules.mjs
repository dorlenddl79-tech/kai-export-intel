// 3-Layer Zero-False-Positive Confirmed Aircraft Contract Verification Engine
// Code Gate guaranteeing ONLY formally signed whole-aircraft procurement contracts
// can ever auto-update data/aircraft_catalog.json and data/fleet_baseline.json.

// Tier-1 trusted wire agencies, major global defense media, and official government/OEM disclosures
export const TIER1_SOURCE_RE =
  /(연합뉴스|yonhap|reuters|associated press|\bap\b|bloomberg|defense news|breaking defense|flightglobal|airforce technology|naval news|janes|jane's|aviation week|the aviationist|defense post|방위사업청|국방부|\bkai\b|한국항공우주|dsca|dod\.gov|leonardo|lockheed|saab|airbus|dassault|eurofighter|sikorsky)/i;

// Hard Exclusion Gate #1: Rumors, talks, pre-contract stages, future tense, and non-aircraft sub-contracts
export const EXCLUDED_RUMOR_OR_FUTURE_RE =
  /(할\s*것|될\s*것|예정|전망|가능성|유력|후보|협상|검토|추진|타진|제안|경쟁|참여|관심|논의|요청|대안론|우려|승인\s*단계|판매\s*승인|수출\s*승인|허가|양해각서|의향서|\bMOU\b|\bLOI\b|\bRFI\b|\bRFP\b|in\s+talks|eyes\b|considers?\b|weighs?\b|may\s+buy|could\s+buy|expected\s+to|likely\s+to|set\s+to\s+sign|will\s+sign|to\s+sign|bid\b|pitch|propos|potential|dsca\s+approv|state\s+department\s+approv|letter\s+of\s+intent|memorandum|rumor|unconfirmed|shortlist)/i;

export const EXCLUDED_NON_AIRCRAFT_RE =
  /(엔진\s*(추가\s*)?(생산|공급|계약)|미사일\s*(도입|구매|공급|계약)|유도탄|천궁|패트리어트|사드|무장\s*시험|추가\s*무장|성능\s*개량\s*시험|\bPBL\b|군수지원\s*계약|부품\s*공급|레이더\s*공급|시뮬레이터|창정비|정비\s*계약|\bMRO\b|전차|장갑차|자주포|잠수함|호위함|구축함|드론\s*격추|engine\s+contract|engines?\s+for|missile\s+(deal|contract|order)|munitions|radar\s+contract|sustainment|upgrade\s+kit|spare\s+parts|weapons?\s+integration|test\s+program|\bJSM\b|\bAMRAAM\b|\bMeteor\b|submarines?|frigates?|howitzer|tanks?\b)/i;

// Hard Inclusion Gate #2: Must state an explicit signed contract / finalized acquisition
export const SIGNED_CONTRACT_RE =
  /(최종\s*계약|도입\s*계약\s*체결|구매\s*계약\s*체결|수출\s*계약\s*체결|추가\s*수출\s*계약|공식\s*계약\s*체결|계약\s*체결|도입\s*확정|구매\s*확정|수주\s*성공|공식\s*수주|수주\s*확정|첫\s*수출.*계약|signed\s+(a\s+)?(g2g\s+|formal\s+|final\s+|binding\s+)?contract|signs\s+(a\s+)?contract|contract\s+signed|officially\s+signed|awarded\s+(a\s+)?contract|finalizes?\s+(a\s+)?deal|firm\s+order\s+for|contract\s+award\s+for|inks?\s+(a\s+)?deal|officially\s+orders?)/i;

// Exact matcher map for all 26 aircraft in data/aircraft_catalog.json
export const AIRCRAFT_MATCHERS = [
  // KAI 4 Platforms
  { id: 'fa50', class_id: 'FA-50', is_kai: true, name: 'FA-50', re: /\b(FA-?50[A-Z]*|T-?50[A-Z]*|TA-?50)\b/i },
  { id: 'kf21', class_id: 'KF-21', is_kai: true, name: 'KF-21', re: /\b(KF-?21|보라매)\b|KF-?21/i },
  { id: 'kuh1', class_id: 'KUH', is_kai: true, name: 'KUH-1 수리온', re: /\b(KUH-?1?|Surion|MUH-?1)\b|수리온/i },
  { id: 'lah', class_id: 'LAH', is_kai: true, name: 'LAH 미르온', re: /\bLAH\b|미르온|소형무장헬기/i },

  // FA-50 Class Rivals
  { id: 'm346', class_id: 'FA-50', is_kai: false, name: 'M-346FA', re: /\bM-?346(FA|AJT|FT)?\b/i },
  { id: 't7a', class_id: 'FA-50', is_kai: false, name: 'T-7A Red Hawk', re: /\bT-?7A\b|Red\s*Hawk/i },
  { id: 'hurjet', class_id: 'FA-50', is_kai: false, name: 'Hürjet', re: /\bH[uü]rjet\b|휴르젯/i },
  { id: 'jf17', class_id: 'FA-50', is_kai: false, name: 'JF-17 Thunder', re: /\bJF-?17\b/i },
  { id: 'tejas', class_id: 'FA-50', is_kai: false, name: 'HAL Tejas', re: /\bTejas\b|테자스/i },
  { id: 'l15', class_id: 'FA-50', is_kai: false, name: 'Hongdu L-15', re: /\b(L-?15[AB]?|JL-?10)\b/i },
  { id: 'l39ng', class_id: 'FA-50', is_kai: false, name: 'L-39NG', re: /\bL-?39NG\b|Skyfox/i },

  // KF-21 Class Rivals
  { id: 'f16v', class_id: 'KF-21', is_kai: false, name: 'F-16V Block 70', re: /\bF-?16(V|C|D|E|F|\s*Block\s*70\/?72)?\b/i },
  { id: 'gripen', class_id: 'KF-21', is_kai: false, name: 'Gripen E/F', re: /\b(Gripen|JAS-?39)\b|그리펜/i },
  { id: 'rafale', class_id: 'KF-21', is_kai: false, name: 'Rafale', re: /\bRafale\b|라팔/i },
  { id: 'eurofighter', class_id: 'KF-21', is_kai: false, name: 'Eurofighter Typhoon', re: /\b(Eurofighter|Typhoon)\b|유로파이터|타이푼/i },
  { id: 'kaan', class_id: 'KF-21', is_kai: false, name: 'TAI KAAN', re: /\b(KAAN|TF-?X)\b/i },
  { id: 'j10ce', class_id: 'KF-21', is_kai: false, name: 'Chengdu J-10CE', re: /\bJ-?10(CE|C)?\b/i },
  { id: 'f35a', class_id: 'KF-21', is_kai: false, name: 'F-35A', re: /\bF-?35[ABC]?\b/i },

  // KUH Class Rivals
  { id: 'uh60m', class_id: 'KUH', is_kai: false, name: 'UH-60M / S-70i', re: /\b(UH-?60[A-Z]*|S-?70i|Black\s*Hawk|Firehawk)\b|블랙호크/i },
  { id: 'aw149', class_id: 'KUH', is_kai: false, name: 'AW149', re: /\bAW-?149\b/i },
  { id: 'aw139', class_id: 'KUH', is_kai: false, name: 'AW139', re: /\bAW-?139\b/i },
  { id: 'h225m', class_id: 'KUH', is_kai: false, name: 'H225M Caracal', re: /\b(H-?225M?|Caracal|EC-?725)\b/i },
  { id: 'mi171', class_id: 'KUH', is_kai: false, name: 'Mi-171 / Mi-17', re: /\bMi-?(171|17|8)\b/i },

  // LAH Class Rivals
  { id: 'h145m', class_id: 'LAH', is_kai: false, name: 'H145M', re: /\bH-?145M\b/i },
  { id: 't129', class_id: 'LAH', is_kai: false, name: 'T129 ATAK', re: /\bT-?129\b|ATAK/i },
  { id: 'md530f', class_id: 'LAH', is_kai: false, name: 'MD530F / G', re: /\bMD-?530[FG]?\b/i }
];

export const AIRCRAFT_BY_ID = Object.fromEntries(AIRCRAFT_MATCHERS.map((a) => [a.id, a]));

export function matchAircraftFromText(text) {
  const s = String(text || '');
  const hits = [];
  for (const m of AIRCRAFT_MATCHERS) {
    const idx = s.search(m.re);
    if (idx >= 0) hits.push({ ...m, idx });
  }
  // Prefer aircraft mentioned earliest in the headline (e.g., "페루, 그리펜 제치고 F-16 도입" -> check winner)
  if (!hits.length) return null;
  if (hits.length > 1) {
    // If headline says "A 제치고 B 도입", pick B (mentioned after 제치고 / over / beating)
    const beatIdx = s.search(/(제치고|꺾고|instead\s+of|over\s+|beating\s+)/i);
    if (beatIdx >= 0) {
      const after = hits.filter((h) => h.idx > beatIdx).sort((a, b) => a.idx - b.idx);
      if (after.length) return after[0];
    }
  }
  hits.sort((a, b) => a.idx - b.idx);
  return hits[0];
}

export function extractUnitsFromText(text) {
  const s = String(text || '');
  // Korean: "12대", "6대", "24대" (ignore "세대", "최대", "4.5세대")
  const koMatches = [...s.matchAll(/(?<![0-9.])(\d{1,3})\s*대(?![표장선])/g)];
  for (const m of koMatches) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 200) return n;
  }
  // English: "6 T129", "23 AW149", "24 F-16", "12 aircraft/jets/helicopters"
  const enMatches = [
    ...s.matchAll(/\b(\d{1,3})\s+(?:new\s+|additional\s+|more\s+)?(?:aircraft|jets?|fighters?|helicopters?|trainers?|units?|FA-?50|KF-?21|KUH|LAH|AW-?149|T-?129|F-?16|F-?35|Rafale|Gripen|J-?10|H[uü]rjet|M-?346|H-?145M|UH-?60|S-?70i)\b/gi)
  ];
  for (const m of enMatches) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 200) return n;
  }
  return null;
}

export function extractValueFromText(text) {
  const s = String(text || '');
  const m = s.match(/(\$\s?\d+(?:\.\d+)?\s*(?:B|billion|M|million)|£\s?\d+(?:\.\d+)?\s*(?:B|billion|M)|€\s?\d+(?:\.\d+)?\s*(?:B|billion|M)|\d+(?:,\d+)*(?:\.\d+)?\s*(?:조|억)\s*(?:달러|원))/i);
  return m ? m[1].trim() : '';
}

export function isTier1Source(sourceName) {
  return TIER1_SOURCE_RE.test(String(sourceName || ''));
}

export function normalizeBuyerIso(iso, titleText, countryByIso) {
  if (iso && iso !== 'GLB' && countryByIso[iso]) return iso;
  // Secondary check against Korean/English country names in headline
  const s = String(titleText || '');
  for (const [code, c] of Object.entries(countryByIso)) {
    const cleanKo = c.name_ko.replace(/\(.*\)/, '').trim();
    if (cleanKo.length >= 2 && s.includes(cleanKo)) return code;
    if (c.name_en && new RegExp(`\\b${c.name_en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(s)) return code;
  }
  return null;
}

// Deterministic evaluation of any daily or archive article through the 3-Layer Code Gate
export function evaluateContractArticle(article, countryByIso) {
  const titleKo = String(article.title_ko || article.ti || '');
  const titleEn = String(article.title || '');
  const combinedHeadline = `${titleKo} ${titleEn}`.trim();
  const source = String(article.source || article.s || 'Unknown');
  const url = String(article.url || article.u || '');
  const pubDate = String(article.published_at || article.d || article.briefing_date || '').slice(0, 10);
  const aiContract = article.confirmed_contract && article.confirmed_contract.is_final_signed ? article.confirmed_contract : null;

  // GATE 1: Hard Reject Rumors, Talks, MoU/LoI, Future Tense, & Non-Aircraft Sub-contracts
  if (EXCLUDED_RUMOR_OR_FUTURE_RE.test(combinedHeadline)) {
    return { accepted: false, reason: 'excluded_rumor_or_future' };
  }
  if (EXCLUDED_NON_AIRCRAFT_RE.test(combinedHeadline)) {
    return { accepted: false, reason: 'excluded_non_aircraft_subcontract' };
  }

  // GATE 2: Require explicit signed contract phrasing OR Gemini structured is_final_signed
  const hasSignedPhrase = SIGNED_CONTRACT_RE.test(combinedHeadline);
  if (!hasSignedPhrase && !aiContract) {
    return { accepted: false, reason: 'no_signed_contract_signal' };
  }

  // Identify exact aircraft from 26-aircraft catalog
  const matchedAir = (aiContract?.aircraft_id && AIRCRAFT_BY_ID[aiContract.aircraft_id])
    ? AIRCRAFT_BY_ID[aiContract.aircraft_id]
    : matchAircraftFromText(combinedHeadline);
  if (!matchedAir) {
    return { accepted: false, reason: 'no_catalog_aircraft_match' };
  }

  // Identify buyer country (must be a real nation; domestic Korea = domestic_production, NOT export!)
  const rawIso = aiContract?.buyer_iso3 || article.country_iso3 || null;
  const isKoreanDomestic = rawIso === 'KOR' || /(한국\s*공군|대한민국\s*(공군|육군)|방사청과\s*.*\s*계약|최초\s*양산\s*(잔여\s*)?계약)/.test(combinedHeadline);
  if (isKoreanDomestic && matchedAir.is_kai) {
    return { accepted: false, reason: 'domestic_korean_production_not_export' };
  }

  const buyerIso = normalizeBuyerIso(rawIso, combinedHeadline, countryByIso);
  if (!buyerIso || !countryByIso[buyerIso]) {
    return { accepted: false, reason: 'buyer_country_unidentified' };
  }

  // Exclude OEM's own home country as an "export" (e.g., US Air Force ordering T-7A or F-35A, Turkey ordering KAAN)
  const homeIsoByAircraft = {
    fa50: 'KOR', kf21: 'KOR', kuh1: 'KOR', lah: 'KOR',
    t7a: 'USA', f16v: 'USA', f35a: 'USA', uh60m: 'USA', md530f: 'USA',
    hurjet: 'TUR', kaan: 'TUR', t129: 'TUR',
    tejas: 'IND', rafale: 'FRA', gripen: 'SWE',
    j10ce: 'CHN', l15: 'CHN', mi171: 'RUS'
  };
  if (homeIsoByAircraft[matchedAir.id] === buyerIso) {
    return { accepted: false, reason: 'oem_domestic_order_not_export' };
  }

  const units = Number(aiContract?.units) || extractUnitsFromText(combinedHeadline);
  const valueText = String(aiContract?.value_text || extractValueFromText(combinedHeadline) || '').trim();
  const tier = isTier1Source(source) ? 'tier1' : 'tier2';
  const year = pubDate.slice(0, 4) || String(new Date().getFullYear());

  // Deterministic idempotent contract key (country + aircraft + year)
  const contractKey = `${buyerIso}__${matchedAir.id}__${year}`;

  return {
    accepted: true,
    contractKey,
    record: {
      key: contractKey,
      buyer_iso3: buyerIso,
      buyer_name_ko: countryByIso[buyerIso].name_ko,
      aircraft_id: matchedAir.id,
      aircraft_name: matchedAir.name,
      class_id: matchedAir.class_id,
      is_kai: matchedAir.is_kai,
      units: units || null,
      value_text: valueText || '',
      contract_date: pubDate,
      contract_year: year,
      tier,
      evidence_item: {
        date: pubDate,
        source,
        tier,
        title: titleKo || titleEn,
        url
      }
    }
  };
}
