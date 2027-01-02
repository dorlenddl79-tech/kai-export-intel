// Generates data/aircraft_catalog.json (4 KAI platforms + 22 core rivals = 26 aircraft)
// v2.0: 100% Objective, Class-Normalized 6-Axis Radar Formula applied IDENTICALLY to KAI & all 22 rivals
//       + All 11 audit fixes (fair Flyaway vs Package pricing, LAH non-US weapon integration gap,
//         realistic maturity for 0-export platforms, latest Bangladesh T129 / Spain Hurjet facts).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../data/aircraft_catalog.json');

// Preserve already-verified HTTP 200 Wikimedia Commons real aircraft photos from existing catalog
const existingCatalog = fs.existsSync(OUT_PATH)
  ? JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'))
  : { aircraft: [] };
const photoMap = Object.fromEntries(
  (existingCatalog.aircraft || []).map((a) => [
    a.id,
    {
      photo_url: a.photo_url,
      photo_license: a.photo_license,
      photo_credit: a.photo_credit,
      photo_source_url: a.photo_source_url,
      wiki_url: a.wiki_url
    }
  ])
);

const clamp = (v, lo = 20, hi = 99) => Math.max(lo, Math.min(hi, Math.round(v)));

// ==================== UNIFIED OBJECTIVE 6-AXIS SCORING FORMULA + EXACT BREAKDOWN (ZERO KAI SELF-BIAS!) ====================
// Applied identically to ALL 26 aircraft (4 KAI + 22 rivals) from objective factual metrics `m`.
// Returns BOTH numeric `radar` AND human-readable `radar_breakdown` from the exact same arithmetic!
function computeObjectiveRadar(a) {
  const m = a.metrics;
  const isFixed = a.class_id === 'FA-50' || a.class_id === 'KF-21';
  const fmtSign = (n) => (n > 0 ? `+${n}` : `${n}`);

  // 1. Speed & Maneuverability (Physical Mach or km/h)
  let speed, speedDetail;
  if (isFixed) {
    const baseSpd = Math.round(42 + ((m.mach - 0.75) / (2.05 - 0.75)) * 52);
    speed = 42 + ((m.mach - 0.75) / (2.05 - 0.75)) * 52 + (m.supercruise ? 3 : 0);
    speedDetail = `최대 Mach ${m.mach}(${baseSpd}점)${m.supercruise ? ' + 초음속순항(+3)' : ''} [Mach 0.75=42 ~ 2.05=94 선형]`;
  } else {
    speed = 66 + ((m.kmh - 235) / (325 - 235)) * 28;
    speedDetail = `최대 ${m.kmh} km/h [235km/h=66 ~ 325km/h=94 선형]`;
  }

  // 2. Payload & Weapon Integration (Physical capacity 70% + verified weapon suite breadth 30%)
  const wBonusMap = { 0: -24, 1: -6, 2: 4, 3: 12 };
  const wLabelMap = { 0: '비무장 훈련기', 1: '단일·제한 무장', 2: '표준 다목적 무장', 3: 'NATO·실전 풀무장' };
  const wBonus = wBonusMap[m.weapon_breadth] ?? 0;
  const wLabel = wLabelMap[m.weapon_breadth] || '표준';
  let payload, payDetail;
  if (a.class_id === 'FA-50') {
    payload = 38 + (Math.min(m.payload_kg, 4800) / 4800) * 46 + wBonus;
    const rawPay = Math.round(payload);
    const payBase = rawPay - wBonus;
    payDetail = `무장탑재 ${m.payload_kg.toLocaleString()}kg(${payBase}) + ${wLabel}(${fmtSign(wBonus)})${rawPay < 20 ? ' → 하한 20' : rawPay > 99 ? ' → 상한 99' : ''}`;
  } else if (a.class_id === 'KF-21') {
    payload = 42 + (Math.min(m.payload_kg, 9500) / 9500) * 44 + wBonus;
    const rawPay = Math.round(payload);
    const payBase = rawPay - wBonus;
    payDetail = `무장탑재 ${m.payload_kg.toLocaleString()}kg(${payBase}) + ${wLabel}(${fmtSign(wBonus)})${rawPay < 20 ? ' → 하한 20' : rawPay > 99 ? ' → 상한 99' : ''}`;
  } else if (a.class_id === 'KUH') {
    payload = 48 + (Math.min(m.mtow_kg, 13000) / 13000) * 42 + wBonus;
    const rawPay = Math.round(payload);
    const payBase = rawPay - wBonus;
    payDetail = `MTOW ${m.mtow_kg.toLocaleString()}kg(${payBase}) + ${wLabel}(${fmtSign(wBonus)})${rawPay < 20 ? ' → 하한 20' : rawPay > 99 ? ' → 상한 99' : ''}`;
  } else {
    payload = 36 + (Math.min(m.mtow_kg, 5200) / 5200) * 46 + wBonus;
    const rawPay = Math.round(payload);
    const payBase = rawPay - wBonus;
    payDetail = `MTOW ${m.mtow_kg.toLocaleString()}kg(${payBase}) + ${wLabel}(${fmtSign(wBonus)})${rawPay < 20 ? ' → 하한 20' : rawPay > 99 ? ' → 상한 99' : ''}`;
  }

  // 3. Avionics, Sensors & Growth (Factual hardware stack — identical rubric across all 26 aircraft)
  const aesaPts = { 3: 28, 2: 20, 1: 12, 0: 0 }[m.aesa_tier] ?? 0;
  const aesaLbl = { 3: '5세대 센서융합', 2: '실전 AESA', 1: isFixed ? 'AESA 통합·옵션' : 'EO/IR·사격통제', 0: '기계식/미장착' }[m.aesa_tier] || '기본';
  const aviRaw = 54 + aesaPts + (m.ew_irst ? 9 : 0) + (m.digital_cockpit ? 7 : 0) + (m.mumt_growth ? 5 : 0);
  const avionics = aviRaw;
  const aviParts = [`기본(54)`, `${aesaLbl}(+${aesaPts})`];
  if (m.ew_irst) aviParts.push('EW·IRST(+9)');
  if (m.digital_cockpit) aviParts.push('디지털콕핏(+7)');
  if (m.mumt_growth) aviParts.push('MUM-T확장(+5)');
  const aviDetail = aviParts.join(' + ') + (aviRaw > 99 ? ' → 상한 99' : '');

  // 4. Value (Fair Flyaway Unit Cost $M + CPFH $/hr — SAME Flyaway basis for every single aircraft!)
  const classCostRef = {
    'FA-50': { pMin: 12, pMax: 50, cMin: 2200, cMax: 7500 },
    'KF-21': { pMin: 50, pMax: 130, cMin: 7000, cMax: 38000 },
    'KUH':   { pMin: 16, pMax: 44, cMin: 3400, cMax: 9500 },
    'LAH':   { pMin: 8,  pMax: 30, cMin: 1200, cMax: 5000 }
  }[a.class_id];
  const pNorm = Math.max(0, Math.min(1, (m.flyaway_mid_m - classCostRef.pMin) / (classCostRef.pMax - classCostRef.pMin)));
  const cNorm = Math.max(0, Math.min(1, (m.cpfh_mid - classCostRef.cMin) / (classCostRef.cMax - classCostRef.cMin)));
  const value = 94 - (pNorm * 0.55 + cNorm * 0.45) * 48;
  const totalValDed = 94 - clamp(value);
  const pDed = Math.min(totalValDed, Math.round(pNorm * 0.55 * 48));
  const cDed = totalValDed - pDed;
  const valDetail = `기준(94) − Flyaway $${m.flyaway_mid_m}M(−${pDed}) − CPFH $${m.cpfh_mid.toLocaleString()}/hr(−${cDed})`;

  // 5. Delivery & Operational Maturity (100% factual: stage + export countries + fleet size + delivery backlog)
  const stagePts = { proto: 30, lrip: 46, proven: 56, global_std: 62 }[m.stage] ?? 46;
  const stageLbl = { proto: '시제·개발', lrip: '초도양산', proven: '실전수출', global_std: '글로벌표준' }[m.stage] || '양산';
  const expPts = m.export_countries >= 8 ? 24 : m.export_countries >= 5 ? 19 : m.export_countries >= 3 ? 14 : m.export_countries >= 2 ? 10 : m.export_countries === 1 ? 6 : 0;
  const fleetPts = m.fleet_built >= 1000 ? 12 : m.fleet_built >= 200 ? 9 : m.fleet_built >= 50 ? 6 : m.fleet_built >= 10 ? 3 : 0;
  const delMod = m.delivery_mod || 0;
  const maturity = stagePts + expPts + fleetPts + delMod;
  const matDetail = `${stageLbl}(${stagePts}) + 해외수출 ${m.export_countries}국(+${expPts}) + 누적 ${m.fleet_built.toLocaleString()}대(+${fleetPts})${delMod !== 0 ? ` + 납기·통합(${fmtSign(delMod)})` : ''}`;

  // 6. Export Flexibility (Export control regime + weapon/standard compatibility + civil cert if KUH)
  const ctrlPts = { free: 10, eu_flex: 2, us_engine: -8, us_fms: -16, multi_strict: -22, us_top: -32, caatsa: -52 }[m.export_ctrl] ?? 0;
  const ctrlLbl = {
    free: '자체·ITAR프리',
    eu_flex: 'EU 유연수출',
    us_engine: '미 엔진 ITAR',
    us_fms: '미 FMS 통제',
    multi_strict: '다국적·엔진 엄격통제',
    us_top: '미 최상위 안보통제',
    caatsa: 'CAATSA 대러제재'
  }[m.export_ctrl] || '수출통제';
  const compatPts = { nato_full: 8, nato_partial: 2, domestic_only: -8, non_nato: -12 }[m.weapon_compat] ?? 0;
  const compatLbl = {
    nato_full: 'NATO 풀호환',
    nato_partial: '서방무장 부분호환',
    domestic_only: '자국무장 위주(미제 미통합)',
    non_nato: '비NATO 체계'
  }[m.weapon_compat] || '무장호환';
  const certPts = a.class_id === 'KUH' ? (m.civil_tc ? 5 : -5) : 0;
  const expRaw = 82 + ctrlPts + compatPts + certPts;
  const export_flex = expRaw;
  const expDetail = `기준(82) + ${ctrlLbl}(${fmtSign(ctrlPts)}) + ${compatLbl}(${fmtSign(compatPts)})${a.class_id === 'KUH' ? ` + 민항TC ${m.civil_tc ? '보유(+5)' : '미보유(-5)'}` : ''}${expRaw < 20 ? ' → 하한 20' : expRaw > 99 ? ' → 상한 99' : ''}`;

  const radar = {
    speed: clamp(speed),
    payload: clamp(payload),
    avionics: clamp(avionics),
    value: clamp(value),
    maturity: clamp(maturity),
    export_flex: clamp(export_flex)
  };
  const radar_breakdown = {
    speed: speedDetail,
    payload: payDetail,
    avionics: aviDetail,
    value: valDetail,
    maturity: matDetail,
    export_flex: expDetail
  };
  return { radar, radar_breakdown };
}

const GLOSSARY = {
  CPFH: 'Cost Per Flight Hour — 항공기 1시간 비행당 연료·정비·부품 포함 운용유지비. 30년 총수명주기비용(LCC)의 핵심 지표.',
  Flyaway: '순수 기체 도입 단가(무장·교육·군수지원 ILS·현지화 비용 제외한 기체 출고가 기준). 수출 풀패키지는 통상 Flyaway의 1.5~2배.',
  AESA: 'Active Electronically Scanned Array — 능동전자주사식 위상배열 레이더. 다표적 동시 추적·전자전 내성이 기계식 대비 압도적.',
  BVR: 'Beyond Visual Range — 가시거리 밖 공대공 교전 능력(AIM-120 AMRAAM, Meteor 등 중장거리 미사일 운용).',
  ITAR: 'International Traffic in Arms Regulations — 미국 무기수출통제 규정. 미국산 엔진(F404/F414)·항전 포함 시 미 정부 수출승인(E/L) 필요.',
  CAATSA: '미국의 적성국 제재법(Countering America’s Adversaries Through Sanctions Act). 러시아산(Mi-17/Su-30 등) 도입·부품 조달 시 제재 리스크.',
  LIFT: 'Lead-In Fighter Trainer — 전투기 입문·전환 훈련기. 4.5~5세대 전투기 조종사 양성 및 경공격 겸용.',
  'MUM-T': 'Manned-Unmanned Teaming — 유무인 복합체계. 전투기·헬기가 무인기(UAV)를 직접 통제·협동 작전.',
  EDIP: 'European Defence Industry Programme — EU 역내 방산 공동구매·지원 기금. 유럽산 기종(M-346·AW149·H145M 등)에 우호적.',
  ILS: 'Integrated Logistics Support — 종합군수지원(예비부품·정비장비·시뮬레이터·조종사/정비사 교육 패키지).',
  NRE: 'Non-Recurring Engineering — 신규 무장·항전 체계통합 및 인증에 드는 일회성 개발·시험 비용.'
};

const CLASSES = [
  { id: 'FA-50', label: 'FA-50급 · 경전투·고등훈련기', kai_id: 'fa50', accent: '#3A5A8C', desc: '초음속 LIFT · 경공격기(LCA) 시장 비교' },
  { id: 'KF-21', label: 'KF-21급 · 4.5세대 다목적 전투기', kai_id: 'kf21', accent: '#B85D3B', desc: '4.5세대 MRF · 중형 다목적 전투기 시장 비교' },
  { id: 'KUH', label: 'KUH급 · 중형 기동·소방·관용헬기', kai_id: 'kuh1', accent: '#3B7A68', desc: '8~11톤급 다목적 기동·소방·경찰·해경 헬기 비교' },
  { id: 'LAH', label: 'LAH급 · 소형 무장·경공격헬기', kai_id: 'lah', accent: '#6C5B8B', desc: '4~5톤급 경무장·정찰·공격헬기 비교' }
];

const AIRCRAFT = [
  // ==================== 1. FA-50 CLASS (1 KAI + 7 RIVALS) ====================
  {
    id: 'fa50',
    class_id: 'FA-50',
    is_kai: true,
    name: 'FA-50 (Block 20 / PL)',
    short_name: 'FA-50',
    manufacturer: 'KAI (한국항공우주산업)',
    country: '대한민국',
    role: '초음속 경전투기 · LIFT 고등훈련기',
    maturity: '실전 양산 · 6개국 수출 (Block 20 통합 중)',
    maturity_tier: 'proven',
    match_keys: ['FA-50', 'T-50', 'FA-50PL', 'FA-50M', 'FA-50PH'],
    metrics: { mach: 1.5, payload_kg: 4500, weapon_breadth: 2, aesa_tier: 1, ew_irst: false, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 41, cpfh_mid: 5500, stage: 'proven', export_countries: 6, fleet_built: 240, delivery_mod: -2, export_ctrl: 'us_engine', weapon_compat: 'nato_partial' },
    specs: {
      max_speed: 'Mach 1.5 (1,837 km/h)',
      combat_radius: '444 km (내부연료 Hi-Lo-Hi) / 페리 1,851 km',
      payload: '최대 4,500 kg (외부연료·무장 합산, 7 하드포인트)',
      engine: '단발 GE F404-GE-102 (17,700 lbf · 애프터버너)',
      radar_avionics: 'EL/M-2032(현용) → PhantomStrike AESA(Block 20 통합 중) · Link-16',
      weapons: 'AIM-9X · JDAM · Maverick · 20mm 내장포 (AIM-120 BVR 통합·승인 진행 중)',
      operators: '한국·폴란드·필리핀·말련·이라크·태국·인니 (누적 140대+ 수출)',
      export_control: '미국 F404 엔진·항전 ITAR + 영국 부품(아르헨티나 금수 사례) — 동맹국 외 승인 변수 존재'
    },
    cost: {
      unit_usd_m: 'Flyaway $35M~$48M (수출 패키지 $55M~$75M 추정)',
      cpfh_usd: '$4,500 ~ $6,500 / hr',
      basis: '폴란드(48대 $30억)·말레이시아(18대 $9.2억) 공개 계약 환산'
    },
    battlecard: {
      summary: '초음속 성능·6개국 실전 운용·GF형 초고속 납기를 검증했으나, Block 20(AESA·AIM-120) 체계통합 완료와 E/L 관리가 핵심 과제',
      rival_strengths: [],
      kai_advantages: [
        '폴란드 FA-50GF 12대 1년 내 인도 입증 — 즉시 전력화 가능한 양산 라인 보유',
        'F-16과 조종석·비행제어 유사성 높아 F-16/KF-21/F-35 전환훈련(LIFT) 및 영공방위(QRA) 겸용 가능',
        '내장 20mm 기관포 + 초음속(Mach 1.5) 성능으로 아음속 훈련기(M-346·L-39NG) 대비 명확한 작전 우위'
      ],
      buyer_qa: [
        { q: 'Block 20(PL)의 AESA 레이더와 AIM-120 BVR 통합이 지연되고 있지 않나?', a: '초기형(GF/PH/M) 인도와 별개로 PhantomStrike AESA·공중급유·BVR 통합을 순차 완료 중이며, 고객 요구 일정에 맞춰 단계적 개량(Block 업그레이드) 계약을 제공합니다.' },
        { q: '미국 ITAR·영국 부품 금수 등 제3국 수출승인(E/L) 리스크는?', a: 'NATO·아세안·친서방 중동/중남미에서는 다수 승인 실적이 검증되었으나, 분쟁·비동맹국은 사전 E/L 검토 및 국산 부품 대체 옵션을 병행합니다.' }
      ]
    },
    official_url: 'https://www.koreaaero.com/KO/Business/FA50.aspx',
    spec_source: 'KAI 공식 제원 · 폴란드/말레이시아 공개 계약'
  },
  {
    id: 'm346',
    class_id: 'FA-50',
    is_kai: false,
    name: 'M-346FA Master',
    short_name: 'M-346',
    manufacturer: 'Leonardo (이탈리아)',
    country: '이탈리아',
    role: '아음속 고등훈련기 · 경공격기',
    maturity: '실전 양산 · 8개국 운용/선정',
    maturity_tier: 'proven',
    match_keys: ['M-346', 'M-346FA', 'M346'],
    metrics: { mach: 0.95, payload_kg: 3000, weapon_breadth: 2, aesa_tier: 1, ew_irst: false, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 36, cpfh_mid: 4500, stage: 'proven', export_countries: 8, fleet_built: 120, delivery_mod: 0, export_ctrl: 'eu_flex', weapon_compat: 'nato_full' },
    specs: {
      max_speed: 'Mach 0.95 (1,090 km/h · 아음속)',
      combat_radius: '500 km / 페리 1,925 km',
      payload: '3,000 kg (7개 하드포인트)',
      engine: '쌍발 Honeywell F124-GA-200 (12,500 lbf 합산 · 비후기연소)',
      radar_avionics: 'Grifo-M-346 기계식/AESA 옵션 · LVC 가상훈련 성숙도 최상',
      weapons: 'IRIS-T · AIM-9 · I-Derby/AIM-120(통합) · Brimstone · GBU-12 · 건포드(내장포 없음)',
      operators: '이탈리아·이스라엘·폴란드·싱가포르·카타르·그리스·나이지리아·오스트리아(8개국)',
      export_control: 'EU/이탈리아 주도 (미 Honeywell 엔진 부분 승인, 상대적 유연)'
    },
    cost: {
      unit_usd_m: 'Flyaway $30M~$42M (패키지 $55M~$85M 추정)',
      cpfh_usd: '$3,500 ~ $5,500 / hr',
      basis: '오스트리아(12대)·나이지리아 공개 계약 및 업계 추정'
    },
    battlecard: {
      summary: 'EU 방산기금·IFTS 훈련 생태계·낮은 훈련 운용비가 강점이나, 아음속 한계로 초음속 방공·요격 임무에 제약',
      rival_strengths: [
        'EU 방산기금(EDIP) 수혜 및 이탈리아 공군 국제비행학교(IFTS) 연동 패키지 (유럽 8개국 실적)',
        '비후기연소(Non-AB) 쌍발 F124 엔진으로 단순 훈련 시 CPFH가 FA-50과 동등하거나 다소 유리',
        'LVC(실기-가상-모의) 통합훈련 성숙도 및 해상·도심 훈련 쌍발 안전성 선호'
      ],
      kai_advantages: [
        'FA-50 초음속(Mach 1.5) vs M-346 아음속(Mach 0.95) — 영공방위·긴급발진(QRA)이 필요한 공군에서는 FA-50이 대체 불가',
        '무장·외부연료 탑재 여유(4.5톤 vs 3.0톤) 및 내장 20mm 기관포 기본 장착으로 실전 경공격 성능 우위',
        '단일 기종으로 고등훈련(LIFT)+실전 경전투기 임무를 통합해 별도 전투기 전력 공백을 메울 수 있음'
      ],
      buyer_qa: [
        { q: 'M-346이 쌍발이고 훈련 운용비(CPFH)도 낮다고 제안한다', a: '순수 훈련 전용이라면 M-346의 비후기연소 엔진 효율이 강점이나, 아음속이라 실전 요격·초음속 전환훈련이 불가능합니다. 훈련과 실전 영공방위를 1개 기종으로 겸용해야 하는 공군에는 FA-50이 전체 기단 비용에서 유리합니다.' }
      ]
    },
    official_url: 'https://aircraft.leonardo.com/en/products/m-346',
    spec_source: 'Leonardo 공식 브로셔 · FlightGlobal WAF 2026'
  },
  {
    id: 't7a',
    class_id: 'FA-50',
    is_kai: false,
    name: 'T-7A Red Hawk',
    short_name: 'T-7A',
    manufacturer: 'Boeing · Saab (미국·스웨덴)',
    country: '미국 · 스웨덴',
    role: '차세대 미 공군 고등훈련기 (경공격형 미개발)',
    maturity: '개발·시험 중 (양산 2~3년 지연)',
    maturity_tier: 'dev',
    match_keys: ['T-7A', 'T-7', 'Red Hawk'],
    metrics: { mach: 1.05, payload_kg: 500, weapon_breadth: 0, aesa_tier: 0, ew_irst: false, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 31, cpfh_mid: 4200, stage: 'proto', export_countries: 0, fleet_built: 5, delivery_mod: -6, export_ctrl: 'us_fms', weapon_compat: 'nato_partial' },
    specs: {
      max_speed: 'Mach 1.05+ (추정·초음속)',
      combat_radius: '약 1,800 km 페리 (전투반경 미공개)',
      payload: '무장형(F-7) 미개발 · 훈련 전용',
      engine: '단발 GE F404-GE-103 (FA-50과 동일 계열)',
      radar_avionics: '대화면 LAD 디지털 콕핏 · 실레이더 미장착(가상 레이더)',
      weapons: '실무장 통합 미완 (미 공군 351대 훈련기 우선)',
      operators: '미국 공군(주문 351대, 양산 지연 중) · 해외 수출 0건',
      export_control: '미국 전량 ITAR 통제 (FMS 방식)'
    },
    cost: {
      unit_usd_m: 'Flyaway $26M~$35M (훈련기 기준 추정)',
      cpfh_usd: '미검증 (목표 ~$4,000 / hr)',
      basis: '미 GAO/공군 예산서 공개 추정'
    },
    battlecard: {
      summary: '미 공군 차세대 표준 훈련기이나 사출좌석·소프트웨어 결함으로 양산 지연, 실전 경공격형 부재',
      rival_strengths: [
        '미 공군 351대 대량 도입 예정에 따른 장기 군수 생태계 및 미국 FMS 브랜드 파워',
        '디지털 엔지니어링 기반 최신 대화면 조종석(5세대 훈련 연계)'
      ],
      kai_advantages: [
        'T-7A는 미 공군 납품만 2027~2028년 이후로 밀려 제3국 인도는 2030년대 가능 — FA-50은 즉시 납품 가능',
        'FA-50은 실전 무장·레이더·기관포 통합 완료 vs T-7A는 무장 경전투형 미개발 상태',
        '미 해군 UJTS(TF-50N) 사업에서도 실전 검증된 T-50 계열이 일정 리스크 최소 대안'
      ],
      buyer_qa: [
        { q: '향후 미 공군 표준이 될 T-7A를 기다리는 게 낫지 않나?', a: 'T-7A는 사출좌석·비행제어 결함으로 양산이 수년 지연되었고 경공격 능력도 없습니다. 2026~2029년 노후기 공백을 메우려면 즉시 전력화 가능한 FA-50이 현실 대안입니다.' }
      ]
    },
    official_url: 'https://www.boeing.com/defense/t-7a',
    spec_source: 'Boeing 공식 제원 · 미 GAO 획득보고서(2025~2026)'
  },
  {
    id: 'hurjet',
    class_id: 'FA-50',
    is_kai: false,
    name: 'TAI Hürjet',
    short_name: 'Hürjet',
    manufacturer: 'TAI (튀르키예 항공우주)',
    country: '튀르키예',
    role: '초음속 고등훈련기 · 경전투기',
    maturity: '시제기 시험 중 · 스페인 공식 선정(유럽 돌파)',
    maturity_tier: 'dev',
    match_keys: ['Hurjet', 'Hürjet'],
    metrics: { mach: 1.4, payload_kg: 3000, weapon_breadth: 1, aesa_tier: 1, ew_irst: false, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 31, cpfh_mid: 4800, stage: 'proto', export_countries: 1, fleet_built: 2, delivery_mod: -4, export_ctrl: 'us_engine', weapon_compat: 'nato_partial' },
    specs: {
      max_speed: 'Mach 1.4 (목표치)',
      combat_radius: '페리 2,222 km (제조사 목표)',
      payload: '3,000 kg (목표치)',
      engine: '단발 GE F404-GE-102 (FA-50과 동일 엔진)',
      radar_avionics: 'MURAD AESA(개발중) · 디지털 콕핏',
      weapons: '튀르키예산 유도폭탄·Gökdoğan 등 통합 예정',
      operators: '튀르키예 공군(발주) · 스페인 공군(SF-5M 대체기 공식 선정, 에어버스 공동화)',
      export_control: '미국 GE F404 엔진 ITAR 동일 적용 (미-튀르키예 정치 변수 존재)'
    },
    cost: {
      unit_usd_m: 'Flyaway $26M~$36M (개발단계 목표 추정)',
      cpfh_usd: '미검증 (개발 중)',
      basis: '튀르키예 방산청 공개 목표 및 스페인 선정 보도 추정'
    },
    battlecard: {
      summary: '스페인 공식 선정으로 유럽 교두보를 연 FA-50 최대 신흥 위협기 — 파격적 현지화 강점, 양산·실전 미검증 약점',
      rival_strengths: [
        '스페인 공군 SF-5M 대체기 공식 선정 및 에어버스 연계 공동개발·현지화(ToT)로 유럽 교두보 확보',
        '공격적인 가격 조건 및 튀르키예 자체 무장(Roketsan 등) 패키지로 비서방·이슬람권 영업 적극적'
      ],
      kai_advantages: [
        'FA-50은 10년+ 실전 운용·6개국 140대+ 수출 완료 vs Hürjet은 시제기 단계로 초기 결함·양산 안정화 리스크 존재',
        '실질 무장·외부연료 동시 탑재 여유(최대 4.5톤 vs 목표 3.0톤) 및 서방 표준 무장 실사격 검증 우위',
        '동일 GE F404 엔진을 사용하므로 미국 E/L 조건이 같으며, 대미 동맹 신뢰도는 한국이 유리'
      ],
      buyer_qa: [
        { q: '스페인도 선택한 Hürjet이 최신 설계에 현지화 조건도 파격적이다', a: '시제기 단계 제안가는 양산 전환 시 상승하고 초기 가동률 리스크가 높습니다. 당장 3년 내 실전 전력화와 안정적 후속군수(ILS)가 필요한 고객에게는 검증된 FA-50이 총수명주기(LCC) 리스크가 훨씬 낮습니다.' }
      ]
    },
    official_url: 'https://www.tusas.com/en/products/aircraft/original-development/hurjet',
    spec_source: 'TAI 공식 제원 · 스페인 국방부 선정 발표'
  },
  {
    id: 'jf17',
    class_id: 'FA-50',
    is_kai: false,
    name: 'JF-17 Thunder (Block III)',
    short_name: 'JF-17',
    manufacturer: 'CAC / PAC (중국 · 파키스탄)',
    country: '중국 · 파키스탄',
    role: '저가 다목적 경전투기',
    maturity: '실전 양산 · 4개국 운용',
    maturity_tier: 'proven',
    match_keys: ['JF-17', 'FC-1', 'Thunder'],
    metrics: { mach: 1.6, payload_kg: 4000, weapon_breadth: 3, aesa_tier: 2, ew_irst: false, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 30, cpfh_mid: 6200, stage: 'proven', export_countries: 4, fleet_built: 170, delivery_mod: 0, export_ctrl: 'free', weapon_compat: 'non_nato' },
    specs: {
      max_speed: 'Mach 1.6 (1,960 km/h)',
      combat_radius: '900 ~ 1,350 km (외부연료탱크 장착 기준)',
      payload: '3,600 ~ 4,300 kg (7~8 하드포인트)',
      engine: '단발 러 RD-93MA (중국 WS-13 대체 추진)',
      radar_avionics: 'KLJ-7A AESA 레이더 · HMD',
      weapons: 'PL-15E(장거리 BVR) · PL-10E · C-802 대함미사일',
      operators: '파키스탄·미얀마·나이지리아·아제르바이잔(계약)',
      export_control: '서방 ITAR 비적용 (반면 러시아 엔진 부품·서방 무장/NATO 비호환)'
    },
    cost: {
      unit_usd_m: 'Flyaway $25M~$35M (패키지 $40M~$55M 추정)',
      cpfh_usd: '$5,000 ~ $7,500 / hr (러 엔진 짧은 TBO 영향)',
      basis: '아제르바이잔·나이지리아 공개 계약 추정'
    },
    battlecard: {
      summary: '초저가+AESA+장거리 PL-15 패키지로 개도국 공략, 그러나 NATO 비호환·러시아 엔진 정비수명 약점',
      rival_strengths: [
        '서방 제재·ITAR 영향 없이 단좌 전투기+AESA+PL-15E BVR 패키지를 $30M대에 제공',
        '파키스탄 공군 150대+ 대량 실전 운용 실적'
      ],
      kai_advantages: [
        'NATO 표준(Link-16·서방 무장·미군 연합훈련) 100% 호환 — 중국산 기종 도입 시 서방 방산·금융 협력 제약',
        '러시아 RD-93 엔진은 오버홀 주기(TBO)가 짧고 대러 제재로 부품 수급 불안(미얀마·나이지리아 가동률 이슈 보도)',
        'FA-50은 고등훈련(LIFT)+경공격 겸용으로 조종사 양성 파이프라인 일원화 가능'
      ],
      buyer_qa: [
        { q: 'JF-17이 가격도 싸고 PL-15 장거리 미사일도 달려있다', a: '도입가는 낮아 보이나 러/중 엔진의 짧은 수명과 후속군수(ILS) 가동률 저하로 20년 운용비가 급증합니다. 말레이시아 LCA 입찰에서도 가동률·서방 호환성 평가에서 FA-50이 승리했습니다.' }
      ]
    },
    official_url: 'https://www.pac.org.pk/jf-17',
    spec_source: 'PAC 공식 공개 제원 · FlightGlobal WAF 2026'
  },
  {
    id: 'tejas',
    class_id: 'FA-50',
    is_kai: false,
    name: 'HAL Tejas Mk1A',
    short_name: 'Tejas',
    manufacturer: 'HAL (인도)',
    country: '인도',
    role: '단좌 경전투기 (델타익)',
    maturity: '인도 자국 양산 지연 중 (해외수출 0건)',
    maturity_tier: 'limited',
    match_keys: ['Tejas', 'LCA Tejas'],
    metrics: { mach: 1.6, payload_kg: 3500, weapon_breadth: 2, aesa_tier: 1, ew_irst: true, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 47, cpfh_mid: 7000, stage: 'lrip', export_countries: 0, fleet_built: 40, delivery_mod: -8, export_ctrl: 'multi_strict', weapon_compat: 'nato_partial' },
    specs: {
      max_speed: 'Mach 1.6',
      combat_radius: '500 km (내부) / 페리 1,850 km',
      payload: '3,500 kg (8 하드포인트)',
      engine: '단발 GE F404-GE-IN20 (미 GE 공급 지연 영향)',
      radar_avionics: 'EL/M-2052 AESA(이스라엘) → Uttam AESA 전환',
      weapons: 'Astra BVR · Python-5 · Derby · 정밀폭탄',
      operators: '인도 공군(약 38대 운용, Mk1A 83대 인도 지연) · 해외수출 0건',
      export_control: '미국 F404 엔진 + 이스라엘 레이더 + 영국 사출좌석 다중 승인 필요'
    },
    cost: {
      unit_usd_m: 'Flyaway $42M~$52M (패키지 $60M~$75M 추정)',
      cpfh_usd: '$6,000 ~ $8,000 / hr (추정)',
      basis: '인도 국방부 Mk1A 계약 기준 추정'
    },
    battlecard: {
      summary: '인도 정부가 수출 보조·차관으로 적극 밀고 있으나, 자국군 납기 지연 및 해외수출 실적 0건',
      rival_strengths: [
        '인도 정부의 파격적 차관·식량/원자재 구상무역(예: 말련 팜유 연계) 제안',
        '단좌 델타익 경전투기 설계 및 이스라엘·인도산 BVR 미사일 통합'
      ],
      kai_advantages: [
        '말레이시아 LCA 사업에서 FA-50이 Tejas를 직접 제치고 최종 선정된 검증 실적',
        'HAL의 연 생산능력 한계로 인도 공군 자국 물량도 수년 지연 — 해외 고객 납기 신뢰도 취약',
        '미국·이스라엘·영국 부품이 혼재돼 다국적 수출승인(E/L) 리스크가 오히려 큼'
      ],
      buyer_qa: [
        { q: '인도가 차관과 구상무역을 묶어 Tejas를 제안한다', a: '인도 공군 자국 발주분도 엔진·생산 지연으로 인도가 밀려 있습니다. 말레이시아가 Tejas 대신 FA-50을 선택한 핵심 이유도 납기 신뢰성과 실전 후속군수(ILS) 체계입니다.' }
      ]
    },
    official_url: 'https://hal-india.co.in/product/lca-tejas',
    spec_source: 'HAL 공식 제원 · 인도 국방부 공개 발표'
  },
  {
    id: 'l15',
    class_id: 'FA-50',
    is_kai: false,
    name: 'Hongdu L-15 (JL-10)',
    short_name: 'L-15',
    manufacturer: 'AVIC Hongdu (중국)',
    country: '중국',
    role: '초음속 고등훈련기 · 경공격기',
    maturity: '실전 양산 · 3개국 운용',
    maturity_tier: 'proven',
    match_keys: ['L-15', 'JL-10', 'L15'],
    metrics: { mach: 1.4, payload_kg: 3200, weapon_breadth: 2, aesa_tier: 1, ew_irst: false, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 19, cpfh_mid: 4200, stage: 'proven', export_countries: 2, fleet_built: 100, delivery_mod: -2, export_ctrl: 'free', weapon_compat: 'non_nato' },
    specs: {
      max_speed: 'Mach 1.4 (후기연소형 L-15B)',
      combat_radius: '550 km / 페리 2,600 km',
      payload: '3,000 ~ 3,500 kg',
      engine: '쌍발 우크라이나 AI-222-25F (중국산 대체 진행)',
      radar_avionics: 'PESA/AESA 옵션 · 디지털 콕핏',
      weapons: 'PL-5E · PL-10 · 중국산 유도폭탄',
      operators: '중국·잠비아·UAE(12대 계약·인도 진행)',
      export_control: '서방 ITAR 없음 (단, 우크라이나 엔진 공급망 리스크 & NATO 비호환)'
    },
    cost: {
      unit_usd_m: 'Flyaway $15M~$22M (패키지 $28M~$38M 추정)',
      cpfh_usd: '$3,500 ~ $5,000 / hr (추정)',
      basis: 'UAE·잠비아 계약 보도 추정'
    },
    battlecard: {
      summary: 'UAE 수출로 중동 교두보를 확보한 저가 초음속 훈련기 — 서방 무장 비호환 및 엔진 수급 약점',
      rival_strengths: [
        '$20M 안팎의 초저가 도입 비용 및 UAE 12대 수출 성공 레퍼런스',
        '쌍발 초음속 구성으로 외형상 M-346과 FA-50의 중간 포지션'
      ],
      kai_advantages: [
        'NATO·미국·유럽산 무장 및 Link-16 데이터링크 완전 비호환 (서방 전투기 보유국의 전환훈련(LIFT)에 부적합)',
        '우크라이나 Ivchenko-Progress 엔진 공급망 단절로 중국산 대체 엔진 장기 수급 검증 필요',
        'UAE에서도 주력 전투기 전환훈련이 아닌 제한적 훈련 용도로만 도입'
      ],
      buyer_qa: [
        { q: 'UAE가 L-15를 샀는데 중동에서 가성비가 좋은 것 아닌가?', a: 'F-16·Rafale·Typhoon 등 서방 주력기를 운용하는 공군은 데이터링크·조종철학이 완전히 다른 중국산 훈련기로는 실전 전환훈련 효과가 떨어집니다.' }
      ]
    },
    official_url: 'https://en.wikipedia.org/wiki/Hongdu_JL-10',
    spec_source: '공개 방산 매체 · FlightGlobal WAF 2026'
  },
  {
    id: 'l39ng',
    class_id: 'FA-50',
    is_kai: false,
    name: 'Aero L-39 Skyfox (L-39NG)',
    short_name: 'L-39NG',
    manufacturer: 'Aero Vodochody (체코)',
    country: '체코',
    role: '아음속 기본·고등훈련기 · 경공격',
    maturity: '양산 초기 · 4개국 계약',
    maturity_tier: 'proven',
    match_keys: ['L-39NG', 'L-39', 'Skyfox'],
    metrics: { mach: 0.75, payload_kg: 1650, weapon_breadth: 1, aesa_tier: 0, ew_irst: false, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 13, cpfh_mid: 2500, stage: 'proven', export_countries: 3, fleet_built: 30, delivery_mod: 0, export_ctrl: 'eu_flex', weapon_compat: 'nato_partial' },
    specs: {
      max_speed: 'Mach 0.75 (775 km/h · 아음속)',
      combat_radius: '페리 2,590 km',
      payload: '1,650 kg (5 하드포인트)',
      engine: '단발 Williams FJ44-4M (민수 파생 저추력)',
      radar_avionics: 'Genesys 디지털 콕핏 · 레이더 미장착',
      weapons: '경량 로켓·건포드·소형 유도폭탄 (공대공 전투 불가)',
      operators: '체코·베트남·헝가리·가나(계약)',
      export_control: 'EU/체코 + 미 상용엔진 (비교적 유연)'
    },
    cost: {
      unit_usd_m: 'Flyaway $10M~$15M (패키지 $18M~$25M 추정)',
      cpfh_usd: '$2,000 ~ $3,000 / hr',
      basis: '베트남·헝가리 공개 계약 보도 추정'
    },
    battlecard: {
      summary: '구형 L-39 알바트로스 운용국을 겨냥한 초저가 아음속 훈련기 — 전투기 대체 불가(체급 격차 큼)',
      rival_strengths: [
        '기존 동유럽·아프리카·베트남 등 L-39 운용국의 인프라 승계 및 초저가 운용비',
        '단순 기본·중등 제트훈련 용도로는 예산 부담 최소'
      ],
      kai_advantages: [
        '속도 Mach 0.75·탑재량 1.65톤·레이더 미장착으로 FA-50(Mach 1.5·4.5톤·AESA)과 아예 다른 체급',
        '노후 전투기(MiG-21·Su-22·F-5·A-37)를 대체할 영공방위·요격 능력이 전무',
        '기본훈련 후 전투기 전환(LIFT)+실전 경공격을 1기종으로 통합하는 FA-50이 전체 기단 비용에서 유리'
      ],
      buyer_qa: [
        { q: '예산이 부족해서 L-39NG로 노후 경공격기를 대체하려 한다', a: 'L-39NG는 민수 비즈니스젯 계열 엔진(FJ44)을 쓰는 저속 훈련기로, 레이더·초음속 요격이 불가능해 전투기 공백을 메울 수 없습니다.' }
      ]
    },
    official_url: 'https://www.aero.cz/en/aircraft/l-39-skyfox/',
    spec_source: 'Aero Vodochody 공식 제원 · FlightGlobal WAF 2026'
  },

  // ==================== 2. KF-21 CLASS (1 KAI + 7 RIVALS) ====================
  {
    id: 'kf21',
    class_id: 'KF-21',
    is_kai: true,
    name: 'KF-21 보라매 (Block 1 / 2)',
    short_name: 'KF-21',
    manufacturer: 'KAI (한국항공우주산업)',
    country: '대한민국',
    role: '4.5세대 저피탐 다목적 전투기 (쌍발)',
    maturity: '최초 양산 착수 · 해외수출 0건 (Blk2 2028+)',
    maturity_tier: 'limited',
    match_keys: ['KF-21', 'Boramae', '보라매'],
    metrics: { mach: 1.81, supercruise: false, payload_kg: 7700, weapon_breadth: 2, aesa_tier: 1, ew_irst: true, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 88, cpfh_mid: 14000, stage: 'lrip', export_countries: 0, fleet_built: 10, delivery_mod: -4, export_ctrl: 'us_engine', weapon_compat: 'nato_partial' },
    specs: {
      max_speed: 'Mach 1.81',
      combat_radius: '약 1,000 km+ (페리 2,900 km)',
      payload: '7,700 kg (10개 하드포인트)',
      engine: '쌍발 GE F414-GE-400K (44,000 lbf 합산)',
      radar_avionics: '국산 한화시스템 AESA 레이더 · IRST · EOTGP · 자체 EW',
      weapons: 'Block 1: Meteor·IRIS-T(공대공 위주) / Block 2(2028+): 천룡·JDAM·공대함 통합 예정',
      operators: '대한민국 공군(120대 계획, 2026 양산 1호기 인도) · 해외수출 0건 (인니 공동개발)',
      export_control: '미 F414 엔진 ITAR 적용 (단, 레이더·임무컴퓨터·비행제어 국산화로 무장 통합 자유도 높음)'
    },
    cost: {
      unit_usd_m: 'Flyaway $80M~$95M (수출 풀패키지 $120M~$160M+ 추정)',
      cpfh_usd: '$12,000 ~ $16,000 / hr (목표 추정)',
      basis: '방사청 최초양산 기체 단가 및 수출 패키지(1.5~1.8x) 환산 추정'
    },
    battlecard: {
      summary: '저피탐(RCS 저감) 형상·국산 AESA·쌍발 성능을 합리적 가격에 제공하나, 해외수출 0건·Block 2 공대지 일정·자국 물량 병행이 현실 과제',
      rival_strengths: [],
      kai_advantages: [
        'Rafale(Flyaway $115M+)·Eurofighter($115M+) 대비 약 20~30% 낮은 도입·운용비로 쌍발 4.5세대 성능 구현',
        '레이더·임무컴퓨터·비행제어 국산화로 고객 맞춤형 무장 통합·기술이전(ToT)·공동생산 유연성 우수',
        'Block 1(공대공, 2026) → Block 2(공대지·공대함, 2028) 검증 진행 중 (Block 3 내부무장창은 장기 개량 구상 검토)'
      ],
      buyer_qa: [
        { q: 'Block 1은 공대지 무장이 없고 해외 수출 실적도 0건 아닌가?', a: '해외 신규 계약 후 인도 시점(약 4~5년, 2030~32년)에는 공대지·공대함이 통합된 Block 2 사양으로 인도되며, 한국 공군 120대 자국 전력화가 검증 기반이 됩니다.' },
        { q: '한국 공군 물량(120대) 때문에 해외 납기도 오래 걸리지 않나?', a: '자국 물량과 병행하므로 납기 슬롯 협의가 필수적이나, 220대+ 적체인 Rafale·130대+ 적체인 F-16V 대비 생산 슬롯 유연성 및 조기 협상 여력이 있습니다.' }
      ]
    },
    official_url: 'https://www.koreaaero.com/KO/Business/KF21.aspx',
    spec_source: 'KAI·방위사업청 공식 공개 제원 (2026 양산 기준)'
  },
  {
    id: 'f16v',
    class_id: 'KF-21',
    is_kai: false,
    name: 'F-16V Block 70/72',
    short_name: 'F-16V',
    manufacturer: 'Lockheed Martin (미국)',
    country: '미국',
    role: '4.5세대 단발 다목적 전투기',
    maturity: '실전 양산 · 글로벌 25개국+ (그린빌 수주 적체)',
    maturity_tier: 'proven',
    match_keys: ['F-16V', 'F-16', 'Block 70'],
    metrics: { mach: 2.0, supercruise: false, payload_kg: 7700, weapon_breadth: 3, aesa_tier: 2, ew_irst: true, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 82, cpfh_mid: 13000, stage: 'global_std', export_countries: 25, fleet_built: 4600, delivery_mod: -6, export_ctrl: 'us_fms', weapon_compat: 'nato_full' },
    specs: {
      max_speed: 'Mach 2.0',
      combat_radius: '550 ~ 860 km (CFT 장착 시 증대)',
      payload: '7,700 kg (9 하드포인트)',
      engine: '단발 GE F110-GE-129 또는 PW F100 (29,000 lbf)',
      radar_avionics: 'AN/APG-83 SABR AESA · 자동지면충돌방지(Auto GCAS)',
      weapons: 'AIM-120D · AIM-9X · JASSM · Harpoon · JDAM 전 서방 무장',
      operators: '대만·바레인·슬로바키아·불가리아·요르단·모로코·필리핀(제안) 등 25개국+',
      export_control: '미국 FMS 완전 통제 (의회 승인·사용제한 조건 엄격)'
    },
    cost: {
      unit_usd_m: 'Flyaway $70M~$90M (FMS 풀패키지 $130M~$220M+)',
      cpfh_usd: '$11,000 ~ $15,000 / hr',
      basis: '불가리아·필리핀 DSCA FMS 승인 공시 기준'
    },
    battlecard: {
      summary: '글로벌 최다 베스트셀러이나 그린빌 공장 수주 적체(납기 5~7년+)·FMS 고가 패키지·구세대 단발 설계 한계',
      rival_strengths: [
        '세계 25개국+ 압도적 운용 실적·실전 검증 및 미국과의 전략적 동맹 효과',
        '전 서방 무장 통합 완료 및 기존 F-16 운용국의 인프라 100% 호환'
      ],
      kai_advantages: [
        'F-16V 신규 생산라인 백로그(130대+)로 신규 주문 시 납기 5~7년+ 소요',
        '필리핀 DSCA 공시 등 최근 FMS 풀패키지 단가가 $1.5억~$2.7억까지 급등 — KF-21이 쌍발 체급 대비 가성비 우위',
        '1970년대 단발 기체 개량형 vs 2020년대 쌍발 저피탐(스텔스 형상)·MUM-T 확장 설계'
      ],
      buyer_qa: [
        { q: 'F-16V가 실전 검증과 무장 호환 면에서 가장 안전하지 않나?', a: 'F-16V는 50년 된 단발 플랫폼의 마지막 개량형이며 FMS 패키지 가격 급등·미 의회 통제·현지 기술이전 불가 한계가 명확합니다. 향후 30년 운용과 산업 협력을 고려하면 KF-21이 미래지향적 대안입니다.' }
      ]
    },
    official_url: 'https://www.lockheedmartin.com/en-us/products/f-16.html',
    spec_source: 'Lockheed Martin 공식 제원 · 미 DSCA FMS 공시'
  },
  {
    id: 'gripen',
    class_id: 'KF-21',
    is_kai: false,
    name: 'Saab JAS 39 Gripen E/F',
    short_name: 'Gripen',
    manufacturer: 'Saab (스웨덴)',
    country: '스웨덴',
    role: '4.5세대 단발 다목적 전투기',
    maturity: '실전 배치 초기 · 4개국 계약/선정',
    maturity_tier: 'proven',
    match_keys: ['Gripen', 'JAS 39', 'JAS-39'],
    metrics: { mach: 2.0, supercruise: true, payload_kg: 6800, weapon_breadth: 3, aesa_tier: 2, ew_irst: true, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 95, cpfh_mid: 8000, stage: 'proven', export_countries: 3, fleet_built: 40, delivery_mod: -4, export_ctrl: 'us_engine', weapon_compat: 'nato_full' },
    specs: {
      max_speed: 'Mach 2.0',
      combat_radius: '800 ~ 1,300 km',
      payload: '5,300 ~ 7,200 kg (10 하드포인트)',
      engine: '단발 GE F414G (KF-21 엔진의 단발 버전)',
      radar_avionics: 'Raven ES-05 AESA(스와시플레이트) · Arexis 전자전 강점',
      weapons: 'Meteor · IRIS-T · Taurus · RBS-15 · 서방 표준 무장',
      operators: '스웨덴·브라질·태국(추가선정)·콜롬비아(선정)',
      export_control: '스웨덴 + 미 GE F414 엔진 ITAR (미국 E/L 거부권 변수 동일)'
    },
    cost: {
      unit_usd_m: 'Flyaway $85M~$105M (패키지 $130M~$170M 추정)',
      cpfh_usd: '$6,500 ~ $9,500 / hr (동급 최저 수준)',
      basis: '브라질·태국·콜롬비아 공개 계약 추정'
    },
    battlecard: {
      summary: 'KF-21의 가장 직접적인 중남미·동남아 경쟁기 — 낮은 운용비·기술이전이 강점이나 단발 소형·소량생산 단가 상승 약점',
      rival_strengths: [
        '동급 최저 수준의 비행시간당 운용비(CPFH) 및 단거리 활주로 분산운용 능력',
        '브라질 현지생산·기술이전(ToT) 성공 사례와 Arexis 최신 전자전 체계·서방 무장 풀통합'
      ],
      kai_advantages: [
        'KF-21 쌍발(추력 44,000 lbf) vs Gripen 단발(22,000 lbf) — 고고도·중무장·해상장거리 생존성과 출력 2배 우위',
        'KF-21은 한국 공군 120대 대량 양산 기반 부품·단가 안정성 vs Gripen E는 소량 생산으로 Flyaway $95M+ 상승',
        '콜롬비아 사례처럼 미국 F414 엔진 승인 변수를 Gripen도 동일하게 보유 — 쌍발 저피탐 체급 우위는 KF-21'
      ],
      buyer_qa: [
        { q: 'Gripen E가 유지비도 싸고 태국·콜롬비아에서도 채택됐다', a: 'Gripen E는 경량 단발기라 무장·연료 동시 탑재 시 체급 한계가 있고 최근 도입가가 $1억 수준까지 올랐습니다. 비슷한 도입 예산이면 쌍발 저피탐·대형 기체인 KF-21이 전투력 대비 가성비가 높습니다.' }
      ]
    },
    official_url: 'https://www.saab.com/products/gripen-e-series',
    spec_source: 'Saab 공식 제원 · 브라질/태국 공개 발표'
  },
  {
    id: 'rafale',
    class_id: 'KF-21',
    is_kai: false,
    name: 'Dassault Rafale F4',
    short_name: 'Rafale',
    manufacturer: 'Dassault Aviation (프랑스)',
    country: '프랑스',
    role: '4.5세대 쌍발 옴니롤 전투기',
    maturity: '실전 검증 최상 · 8개국 수출 (220대+ 수주 적체)',
    maturity_tier: 'proven',
    match_keys: ['Rafale', '라팔'],
    metrics: { mach: 1.8, supercruise: false, payload_kg: 9500, weapon_breadth: 3, aesa_tier: 2, ew_irst: true, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 122, cpfh_mid: 19000, stage: 'global_std', export_countries: 8, fleet_built: 280, delivery_mod: -7, export_ctrl: 'free', weapon_compat: 'nato_partial' },
    specs: {
      max_speed: 'Mach 1.8',
      combat_radius: '1,850 km (외부연료 3개 기준)',
      payload: '9,500 kg (14 하드포인트)',
      engine: '쌍발 Safran M88-2 (33,700 lbf 합산)',
      radar_avionics: 'RBE2-AA AESA · SPECTRA 통합 전자전',
      weapons: 'Meteor · MICA NG · SCALP-EG · Exocet · Hammer',
      operators: '프랑스·UAE(80)·인도·인니(42)·이집트·카타르·그리스·크로아티아·세르비아',
      export_control: 'ITAR-Free (프랑스 독자 수출결정 — 중동·비동맹국 최강 무기)'
    },
    cost: {
      unit_usd_m: 'Flyaway $115M~$135M (패키지 $180M~$240M)',
      cpfh_usd: '$16,000 ~ $22,000 / hr',
      basis: '인도네시아·UAE·인도 공개 계약 추정'
    },
    battlecard: {
      summary: 'ITAR-Free·실전 최강 4.5세대이나 220대+ 수주 적체(납기 7~10년)와 초고가 도입·운용비가 최대 약점',
      rival_strengths: [
        '미국 ITAR 제약 없는 프랑스 독자 수출승인(ITAR-Free) 및 무장 풀패키지',
        '9.5톤 압도적 탑재량·SPECTRA 전자전·실전 검증 완료 (UAE·인니·인도 대량 수주)'
      ],
      kai_advantages: [
        'Dassault 수주 잔고 220대 이상 적체 — 신규 계약 시 2033~2035년 인도 vs KF-21 생산 슬롯 유연성 우위',
        'Flyaway·패키지 도입가 및 CPFH 모두 KF-21 대비 25~40% 고가로 중견국 대량 전력화 부담 큼',
        '프랑스 독자 무장(MICA/Hammer) 종속성 높고 기술이전·현지생산에 보수적 vs KF-21 유연한 공동화'
      ],
      buyer_qa: [
        { q: 'Rafale이 ITAR-Free라 정치적으로 안전하지 않나?', a: '대신 프랑스 독자 생태계에 완전 종속돼 무장·부품 단가가 매우 높고, 현재 Dassault 생산 대기열이 2030년대 중반까지 꽉 차 있어 납기 리스크가 큽니다.' }
      ]
    },
    official_url: 'https://www.dassault-aviation.com/en/defense/rafale/',
    spec_source: 'Dassault Aviation 공식 제원 · UAE/인니 공개 계약'
  },
  {
    id: 'eurofighter',
    class_id: 'KF-21',
    is_kai: false,
    name: 'Eurofighter Typhoon (Tranche 4/5)',
    short_name: 'Eurofighter',
    manufacturer: 'Eurofighter 컨소시엄 (영·독·이·스페인)',
    country: '유럽 4국',
    role: '4.5세대 쌍발 제공·다목적 전투기',
    maturity: '실전 양산 · 9개국 운용',
    maturity_tier: 'proven',
    match_keys: ['Eurofighter', 'Typhoon', '유로파이터'],
    metrics: { mach: 2.0, supercruise: true, payload_kg: 9000, weapon_breadth: 3, aesa_tier: 2, ew_irst: true, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 125, cpfh_mid: 21500, stage: 'global_std', export_countries: 5, fleet_built: 600, delivery_mod: -2, export_ctrl: 'multi_strict', weapon_compat: 'nato_full' },
    specs: {
      max_speed: 'Mach 2.0+ (슈퍼크루즈)',
      combat_radius: '1,389 km',
      payload: '9,000 kg (13 하드포인트)',
      engine: '쌍발 Eurojet EJ200 (40,400 lbf 합산)',
      radar_avionics: 'Captor-E ECRS Mk1/Mk2 AESA · PIRATE IRST',
      weapons: 'Meteor · IRIS-T · Storm Shadow · Brimstone · Taurus',
      operators: '영국·독일·이탈리아·스페인·사우디·오만·쿠웨이트·카타르·오스트리아',
      export_control: '4개국 만장일치 수출승인 필요 (독일 수출금지 전례 등 정치 변수)'
    },
    cost: {
      unit_usd_m: 'Flyaway $115M~$135M (패키지 $180M+)',
      cpfh_usd: '$18,000 ~ $25,000 / hr',
      basis: '스페인 Halcon·쿠웨이트·카타르 공개 계약 추정'
    },
    battlecard: {
      summary: '고고도 제공 성능 최강이나 4개국 컨소시엄 의사결정 지연(독일 거부권)·최고가 유지비가 약점',
      rival_strengths: [
        'Mach 2.0+ 초음속 순항(슈퍼크루즈)·고고도 요격 성능 동급 최상',
        '유럽·중동 9개국 실전 운용 및 사우디·카타르·오만 등 기존 중동 고객 기반'
      ],
      kai_advantages: [
        '4개국 컨소시엄 구조로 독일 등 1개국만 반대해도 수출 차단(사우디 48대 5년 표류 전례)',
        '시간당 운용비 $18,000~25,000으로 4.5세대 최고 수준 — KF-21 대비 30년 LCC 부담 압도적',
        '스텔스 저피탐 설계 부재 및 기술이전 구조 복잡 vs KF-21 단일 주계약자(KAI) 의사결정'
      ],
      buyer_qa: [
        { q: '사우디·유럽에서 Eurofighter가 여전히 강세 아닌가?', a: '독일의 사우디 수출 동결 사례처럼 4국 컨소시엄은 지정학적 리스크가 크고 유지비가 F-35급입니다. 실제로 사우디·튀르키예가 차세대 대안을 적극 찾는 이유입니다.' }
      ]
    },
    official_url: 'https://www.eurofighter.com/the-aircraft',
    spec_source: 'Eurofighter 공식 제원 · FlightGlobal WAF 2026'
  },
  {
    id: 'kaan',
    class_id: 'KF-21',
    is_kai: false,
    name: 'TAI KAAN (TF-X)',
    short_name: 'KAAN',
    manufacturer: 'TAI (튀르키예 항공우주)',
    country: '튀르키예',
    role: '5세대급 쌍발 차세대 전투기 (개발중)',
    maturity: '시제기 초기 비행시험 (2030년대 실전목표)',
    maturity_tier: 'dev',
    match_keys: ['KAAN', 'TF-X', 'TF Kaan'],
    metrics: { mach: 1.8, supercruise: false, payload_kg: 8000, weapon_breadth: 1, aesa_tier: 1, ew_irst: false, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 105, cpfh_mid: 19000, stage: 'proto', export_countries: 0, fleet_built: 2, delivery_mod: -6, export_ctrl: 'us_engine', weapon_compat: 'domestic_only' },
    specs: {
      max_speed: 'Mach 1.8 (목표치)',
      combat_radius: '1,100 km+ (목표치)',
      payload: '내부무장창 포함 (상세 미공개)',
      engine: '초기 미 GE F110 쌍발 (자체 TF35000 개발 2032+ 목표)',
      radar_avionics: 'MURAD AESA · 통합 전자전(개발 중)',
      weapons: '튀르키예산 Gökdoğan · Bozdoğan · SOM-J 예정',
      operators: '튀르키예 공군(개발) · 사우디/인니/UAE/아제르바이잔 협력 타진',
      export_control: '초기형 미 F110 엔진 ITAR 적용 (미-튀르키예 엔진 수출승인 불확실성)'
    },
    cost: {
      unit_usd_m: 'Flyaway $100M+ (개발단계 목표 추정)',
      cpfh_usd: '미검증 (대형 쌍발 F110 고비용 예상)',
      basis: '튀르키예 방산청 공개 목표 추정'
    },
    battlecard: {
      summary: '사우디·인니·이슬람권에서 KF-21과 정면 경합하는 5세대 지향 기종 — 단, 자체 엔진 미개발·일정 리스크 극대',
      rival_strengths: [
        '초기부터 내부무장창 5세대 형상 표방 및 이슬람권(사우디·인니·파키스탄) 정치·외교적 친화력',
        '공동개발·현지화 파트너십을 공격적으로 제안'
      ],
      kai_advantages: [
        'KF-21은 2026년 양산 1호기 인도(1,000회+ 비행시험 완료) vs KAAN은 시제 초기 시험 단계(최소 5~7년 개발 격차)',
        'KAAN 초기형은 미 F110 엔진에 의존해 미 의회 승인 리스크가 크고, 자체 엔진(TF35000)은 2030년대 중반 이후 가능',
        'KF-21은 검증된 F414 쌍발 + 국산 AESA 비행시험 완료로 기술·일정 확실성 우위'
      ],
      buyer_qa: [
        { q: 'KAAN은 내부무장창이 있는 5세대인데 KF-21 Block 1보다 낫지 않나?', a: '내부무장창·자체엔진 개발은 선진국도 15년 이상 걸리는 고난도 과제입니다. KAAN의 실전 전력화는 2030년대 중반 이후가 현실적인 반면, KF-21은 2026년 양산 착수로 전력화 확실성이 크게 앞섭니다.' }
      ]
    },
    official_url: 'https://www.tusas.com/en/products/aircraft/original-development/kaan',
    spec_source: 'TAI 공식 발표 · Defense News(2025~2026)'
  },
  {
    id: 'j10ce',
    class_id: 'KF-21',
    is_kai: false,
    name: 'Chengdu J-10CE',
    short_name: 'J-10CE',
    manufacturer: 'AVIC Chengdu (중국)',
    country: '중국',
    role: '4.5세대 단발 카나드-델타 다목적기',
    maturity: '실전 양산 · 3개국 운용/계약',
    maturity_tier: 'proven',
    match_keys: ['J-10CE', 'J-10C', 'J-10'],
    metrics: { mach: 1.8, supercruise: false, payload_kg: 5800, weapon_breadth: 3, aesa_tier: 2, ew_irst: true, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 52, cpfh_mid: 9500, stage: 'proven', export_countries: 2, fleet_built: 350, delivery_mod: 4, export_ctrl: 'free', weapon_compat: 'non_nato' },
    specs: {
      max_speed: 'Mach 1.8',
      combat_radius: '1,240 km',
      payload: '5,600 ~ 6,000 kg (11 하드포인트)',
      engine: '단발 중국 WS-10B (29,000 lbf)',
      radar_avionics: '중국산 AESA 레이더 · IRST',
      weapons: 'PL-15E(145km+ BVR) · PL-10E · 중국산 정밀유도무기',
      operators: '중국(300대+)·파키스탄(20대+)·방글라데시(계약 보도)·이집트(타진)',
      export_control: '서방 ITAR 완전 무관 (단, 서방·NATO 체계 완전 단절)'
    },
    cost: {
      unit_usd_m: 'Flyaway $45M~$58M (패키지 $65M~$85M 추정)',
      cpfh_usd: '$8,000 ~ $11,000 / hr (추정)',
      basis: '파키스탄·방글라데시 공개 보도 추정'
    },
    battlecard: {
      summary: '초저가+PL-15E 패키지로 남아시아·중동 일부 공략 — 서방 무장 비호환 및 지정학 제재 리스크',
      rival_strengths: [
        '$50M 전후 초저가 4.5세대 + 장거리 PL-15E 공대공 미사일 일괄 제공',
        '중국 정부 차원의 저리 금융·신속 인도(파키스탄 초도 인도 1년 이내) 및 300대+ 양산 실적'
      ],
      kai_advantages: [
        '미국·NATO·서방 무장 및 방공망(Link-16)과 완전 비호환 — 서방 동맹·우방국 도입 시 미 제재·훈련 배제 리스크',
        '서방 기준의 장기 ILS 투명성 및 타국 무장 통합 호환성 한계',
        'KF-21은 서방 표준 호환+쌍발 생존성+저피탐 형상에서 한 체급 위 전력'
      ],
      buyer_qa: [
        { q: '방글라데시·파키스탄처럼 J-10CE가 가성비 대안 아닌가?', a: '서방 방공망·무장을 함께 운용하는 국가(아세안·중동·유럽·중남미)가 중국산 전투기를 넣으면 연합훈련·부품·금융 제재 리스크가 훨씬 큽니다.' }
      ]
    },
    official_url: 'https://en.wikipedia.org/wiki/Chengdu_J-10',
    spec_source: '공개 방산 매체 · FlightGlobal WAF 2026'
  },
  {
    id: 'f35a',
    class_id: 'KF-21',
    is_kai: false,
    name: 'F-35A Lightning II (상위 5세대 참고)',
    short_name: 'F-35A',
    manufacturer: 'Lockheed Martin (미국)',
    country: '미국',
    role: '5세대 단발 스텔스 전투기 (하이급 벤치마크)',
    maturity: '실전 대량 양산 · 19개국 운용/선정',
    maturity_tier: 'proven',
    match_keys: ['F-35A', 'F-35', 'F-35B'],
    metrics: { mach: 1.6, supercruise: false, payload_kg: 8160, weapon_breadth: 3, aesa_tier: 3, ew_irst: true, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 95, cpfh_mid: 37500, stage: 'global_std', export_countries: 18, fleet_built: 1100, delivery_mod: -4, export_ctrl: 'us_top', weapon_compat: 'nato_full' },
    specs: {
      max_speed: 'Mach 1.6',
      combat_radius: '1,093 km (내부연료)',
      payload: '8,160 kg (내부 2.6톤 + 외부 비스텔스 모드)',
      engine: '단발 PW F135-PW-100 (43,000 lbf)',
      radar_avionics: 'AN/APG-81 AESA · EOTS · DAS · 최강 센서융합',
      weapons: 'AIM-120 · AIM-9X · JSM · SDB II · B61',
      operators: '미국·영국·한국·폴란드·핀란드·싱가포르·호주 등 19개국 (1,100대+)',
      export_control: '미국 최상위 안보 통제 (ALIS/ODIN 데이터 통제 · 비동맹국 불가)'
    },
    cost: {
      unit_usd_m: 'Flyaway $82M~$110M (FMS 풀패키지 $150M~$220M)',
      cpfh_usd: '$33,000 ~ $42,000 / hr (극초고가)',
      basis: '미 국방부 SAR · GAO 2025 보고서'
    },
    battlecard: {
      summary: '직접 대체보다 하이-로우 믹스(Hi-Lo Mix) 파트너/참고 기준 — 극심한 운용비($35K+/hr)와 미국 통제가 한계',
      rival_strengths: [
        '압도적 5세대 완전 스텔스·센서융합·전 세계 1,100대+ NATO 표준 플랫폼'
      ],
      kai_advantages: [
        'F-35A 시간당 운용비($33K~42K)가 KF-21 대비 2.5~3배 — 일상 영공방위·초계(QRA)에 F-35만 쓰면 예산 부담 극심',
        '미국이 수출을 불허하거나 지연하는 중동·아세안·중남미 국가에 KF-21이 현실적인 4.5세대 대안',
        '폴란드·한국처럼 F-35(하이급) + KF-21/FA-50(미들·로우급) 하이-로우 믹스 보완 제안이 최적 전략'
      ],
      buyer_qa: [
        { q: '기체 단가가 비슷한데 F-35A를 사는 게 낫지 않나?', a: 'F-35A는 순수 기체가 외에 스텔스 도료·보안격납고·ODIN 유지비로 시간당 $35,000+가 소요되며 미국이 소스코드·무장통합을 전면 통제합니다. 하이-로우 믹스로 KF-21을 병행해야 가동률과 예산을 지킵니다.' }
      ]
    },
    official_url: 'https://www.f35.com/',
    spec_source: 'Lockheed Martin · 미 GAO F-35 유지비 보고서(2025)'
  },

  // ==================== 3. KUH CLASS (1 KAI + 5 RIVALS) ====================
  {
    id: 'kuh1',
    class_id: 'KUH',
    is_kai: true,
    name: 'KUH-1 수리온 (군용·소방·관용)',
    short_name: 'KUH',
    manufacturer: 'KAI (한국항공우주산업)',
    country: '대한민국',
    role: '8.7톤급 중형 기동·상륙·의무·소방·경찰헬기',
    maturity: '국내 250대+ 양산 · 해외 초도(이라크 소방형 2대)',
    maturity_tier: 'proven',
    match_keys: ['KUH', 'KUH-1', 'Surion', '수리온', 'MUH'],
    metrics: { kmh: 279, mtow_kg: 8709, weapon_breadth: 2, aesa_tier: 1, ew_irst: true, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 21, cpfh_mid: 3800, stage: 'proven', export_countries: 1, fleet_built: 260, delivery_mod: 0, export_ctrl: 'us_engine', weapon_compat: 'nato_partial', civil_tc: false },
    specs: {
      max_speed: '279 km/h (순항 259 km/h)',
      combat_radius: '항속거리 775 km (보조연료 시 증대)',
      payload: '최대이륙중량 8,709 kg · 완전무장 병력 11명 / 물탱크 2,000L(소방형)',
      engine: '쌍발 GE T700-ST-701K (3,710 shp 합산 · FADEC)',
      radar_avionics: 'Garmin/국산 풀글래스 콕핏 · 4축 자동비행 · 결빙방지(일부)',
      weapons: '도어건 7.62mm · 상륙공격형(MAH) 로켓/기관포 파생 · 소방 밤비버킷',
      operators: '한국 육군·해병대·경찰·소방·산림청·해경(250대+) · 이라크(내무부 소방형 2대 초도 수출)',
      export_control: '미 GE T700 엔진 E/L + 에어버스 원천설계 협의 + FAA/EASA 민항 형식증명(TC) 미보유'
    },
    cost: {
      unit_usd_m: 'Flyaway $18M~$24M (수출 풀패키지 $30M~$42M 추정)',
      cpfh_usd: '$3,200 ~ $4,500 / hr (추정)',
      basis: '이라크 2대 계약(약 1,357억원, 교육·ILS 포함) 및 국내 조달가 추정'
    },
    battlecard: {
      summary: '군·소방·경찰 10종 파생형 국내 250대+ 검증 완료 — 다만 해외수출 초도(이라크 2대) 단계 및 민항 TC 미보유가 과제',
      rival_strengths: [],
      kai_advantages: [
        '군 기동헬기뿐 아니라 소방(산불진화)·경찰·해경·의무후송(MEDEVAC)까지 단일 기종 풀라인업 실전 운용',
        'UH-60M FMS 대비 합리적 도입·운용비로 동일 T700 계열 엔진 신뢰성 확보',
        '러시아산 Mi-17(CAATSA 제재·부품 단절) 및 노후 Bell 212/UH-1H의 서방권 대체 대안'
      ],
      buyer_qa: [
        { q: '해외 수출이 이라크 소방형 2대뿐이고 FAA/EASA 민항 인증(TC)도 없지 않나?', a: '민수 공개입찰에서는 TC 부재가 제약이지만, 국가항공기(군·내무부·국가소방청) G2G 조달에서는 한국 감항인증 + 250대 실전 운용 데이터가 인정됩니다(이라크 사례). 향후 민항 인증 확대도 검토 중입니다.' }
      ]
    },
    official_url: 'https://www.koreaaero.com/KO/Business/KUH.aspx',
    spec_source: 'KAI 공식 제원 · 이라크 내무부 2대 수출 공시(2024.12)'
  },
  {
    id: 'uh60m',
    class_id: 'KUH',
    is_kai: false,
    name: 'UH-60M / S-70i Black Hawk',
    short_name: 'UH-60M',
    manufacturer: 'Sikorsky / PZL Mielec (미국·폴란드)',
    country: '미국 · 폴란드',
    role: '10톤급 중형 다목적·소방(Firehawk) 헬기',
    maturity: '글로벌 표준 · 35개국+ (5,000대+ 생산)',
    maturity_tier: 'proven',
    match_keys: ['UH-60', 'S-70i', 'Black Hawk', 'Firehawk', '블랙호크'],
    metrics: { kmh: 294, mtow_kg: 9979, weapon_breadth: 3, aesa_tier: 1, ew_irst: true, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 29, cpfh_mid: 5600, stage: 'global_std', export_countries: 35, fleet_built: 5000, delivery_mod: 0, export_ctrl: 'us_fms', weapon_compat: 'nato_full', civil_tc: false },
    specs: {
      max_speed: '294 km/h',
      combat_radius: '항속거리 590 km (내부연료)',
      payload: '최대이륙중량 9,979 kg · 병력 11~14명 / 외부슬링 4,080 kg / Firehawk 3,785L',
      engine: '쌍발 GE T700-GE-701D (4,000 shp 합산)',
      radar_avionics: '풀글래스 디지털 콕핏 · 최강 내탄성·추락생존성',
      weapons: '7.62mm 미니건 · 헬파이어/로켓(무장형 Battlehawk)',
      operators: '미국·필리핀(S-70i 48대)·호주·태국·사우디·UAE·오스트리아 등 35개국+',
      export_control: 'UH-60M 미 FMS 엄격 / 폴란드산 S-70i는 DCS 상업수출로 유연'
    },
    cost: {
      unit_usd_m: 'Flyaway $22M~$35M (FMS 풀패키지 $45M~$65M+)',
      cpfh_usd: '$4,800 ~ $6,500 / hr',
      basis: '필리핀 S-70i·호주/오스트리아 UH-60M FMS 공시 추정'
    },
    battlecard: {
      summary: '중형 기동·소방(Firehawk) 헬기의 절대 강자 — 높은 단가·유지비와 FMS 승인 절차가 공략 틈새',
      rival_strengths: [
        '전 세계 5,000대+ 생산, 필리핀·태국·중동·유럽 압도적 브랜드 신뢰도',
        '폴란드 PZL Mielec S-70i 직수출(DCS)로 가격·납기 경쟁력 강화, Firehawk 소방형 인기'
      ],
      kai_advantages: [
        'UH-60M FMS 패키지 대비 KUH가 도입가·유지비 약 20~30% 절감 (동일 T700 계열 엔진 공용성)',
        '캐빈 높이·실내 공간이 KUH가 넓어 의무후송(MEDEVAC)·경찰·VIP·소방 멀티롤 임무에 유리',
        '고객 맞춤형 현지화·기술이전(ToT)·G2G 금융 패키지 유연성에서 Sikorsky 대비 우위'
      ],
      buyer_qa: [
        { q: '필리핀처럼 폴란드산 S-70i를 사면 가격도 괜찮지 않나?', a: 'S-70i는 상업 기본형 단가이며, 군용 생존장비·특수임무·장기 부품 패키지(ILS)를 더하면 총수명주기 비용이 올라갑니다. 군·관용·소방 통합 패키지 맞춤 대응력은 KUH의 차별점입니다.' }
      ]
    },
    official_url: 'https://www.lockheedmartin.com/en-us/products/sikorsky-black-hawk-helicopter.html',
    spec_source: 'Sikorsky 공식 제원 · DSCA FMS 공시'
  },
  {
    id: 'aw149',
    class_id: 'KUH',
    is_kai: false,
    name: 'Leonardo AW149',
    short_name: 'AW149',
    manufacturer: 'Leonardo (이탈리아)',
    country: '이탈리아',
    role: '8.6톤급 중형 다목적 군용헬기',
    maturity: '양산·수출 확대 (폴란드·이집트·태국·영국 NMH)',
    maturity_tier: 'proven',
    match_keys: ['AW149', 'AW-149'],
    metrics: { kmh: 313, mtow_kg: 8600, weapon_breadth: 3, aesa_tier: 1, ew_irst: true, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 28, cpfh_mid: 5000, stage: 'proven', export_countries: 4, fleet_built: 70, delivery_mod: 0, export_ctrl: 'eu_flex', weapon_compat: 'nato_full', civil_tc: false },
    specs: {
      max_speed: '313 km/h (순항 287 km/h)',
      combat_radius: '항속거리 958 km',
      payload: '최대이륙중량 8,600 kg · 병력 16~19명 / 외부슬링 2,720 kg',
      engine: '쌍발 GE CT7-2E1 또는 Safran Aneto-1K (4,000 shp+)',
      radar_avionics: '오픈 아키텍처 글래스 콕핏 · 높은 고속성',
      weapons: '기관총 · 로켓 · 대전차미사일 통합 가능',
      operators: '폴란드(32대)·이집트(24대)·태국(5대)·북마케도니아·영국 NMH 단독후보',
      export_control: '이탈리아/EU 주도 (Safran 엔진 선택 시 ITAR-Free 가능)'
    },
    cost: {
      unit_usd_m: 'Flyaway $24M~$32M (폴란드 풀패키지 ~$57M)',
      cpfh_usd: '$4,200 ~ $5,800 / hr (추정)',
      basis: '폴란드 32대($18.3억 패키지) 공개 계약 기준'
    },
    battlecard: {
      summary: 'KUH(8.7톤)와 체급이 완벽히 겹치는 유럽 최대 라이벌 — 군용 수출 실적·속도·탑승력 우위, 단 고가 패키지',
      rival_strengths: [
        'KUH와 동일한 8.6톤급에서 순항속도 287km/h·탑승인원 16명+ 및 폴란드·이집트·영국 NMH 등 군용 수출 실적 우위',
        '폴란드(PZL-Świdnik)·영국(Yeovil) 현지 공장 활용 및 Safran 엔진 기반 ITAR-Free 옵션'
      ],
      kai_advantages: [
        '폴란드 AW149 32대 계약 기준 대당 풀패키지 ~$57M(고가) — KUH가 동일 패키지 기준 약 25~30% 경제적',
        'KUH는 한국군·관용 250대+ 대량 실전 운용 기반 보유 vs AW149는 이탈리아 본국군 미도입(수출 전용)',
        '소방·산불진화·경찰 등 비군사 관용 파생형은 KUH가 실전 데이터 우위'
      ],
      buyer_qa: [
        { q: 'AW149가 속도·탑승력도 좋고 폴란드·이집트·영국에서도 강세다', a: 'AW149는 고속·군용 스펙이 우수하지만 풀패키지 단가가 $50M+대로 높습니다. 예산 제약이 있는 중견국이나 군·소방·경찰 공용 기단에서는 KUH가 총수명주기 가성비에서 경쟁력을 갖습니다.' }
      ]
    },
    official_url: 'https://helicopters.leonardo.com/en/products/aw149',
    spec_source: 'Leonardo 공식 제원 · 폴란드 국방부 공개 계약'
  },
  {
    id: 'aw139',
    class_id: 'KUH',
    is_kai: false,
    name: 'Leonardo AW139 (소방·관용·해경 핵심)',
    short_name: 'AW139',
    manufacturer: 'Leonardo (이탈리아)',
    country: '이탈리아',
    role: '7톤급 중형 관용·소방·해상구조(SAR)·VIP 헬기',
    maturity: '글로벌 관용 최강 · 1,200대+ 인도',
    maturity_tier: 'proven',
    match_keys: ['AW139', 'AW-139'],
    metrics: { kmh: 306, mtow_kg: 7000, weapon_breadth: 1, aesa_tier: 1, ew_irst: false, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 18, cpfh_mid: 4100, stage: 'global_std', export_countries: 80, fleet_built: 1200, delivery_mod: 0, export_ctrl: 'free', weapon_compat: 'nato_partial', civil_tc: true },
    specs: {
      max_speed: '306 km/h',
      combat_radius: '항속거리 1,061 km',
      payload: '최대이륙중량 7,000 kg · 승객 15명 / 소방·SAR 장비',
      engine: '쌍발 PW PT6C-67C (3,358 shp 합산)',
      radar_avionics: 'Honeywell Primus Epic · 민항(EASA/FAA) 인증 완료',
      weapons: '군용파생(AW139M) 경무장만 제한적',
      operators: '전 세계 80개국+ 1,200대+ (카타르·UAE·일본·한국 해경/소방 포함)',
      export_control: '민수/상업 인증(FAA/EASA TC) 기반 — 수출통제 장벽 최저'
    },
    cost: {
      unit_usd_m: 'Flyaway $15M~$22M (관용 패키지 $24M~$34M 추정)',
      cpfh_usd: '$3,500 ~ $4,800 / hr',
      basis: '글로벌 관용·소방 공개 입찰가 추정'
    },
    battlecard: {
      summary: '소방·경찰·해경·SAR 시장의 글로벌 절대 강자 — 민항 인증(TC)과 1,200대+ 실적 보유한 KUH 관용 최대 라이벌',
      rival_strengths: [
        '전 세계 1,200대+ 민·관용 실적, EASA/FAA 민항 형식증명(TC) 확보로 관용 입찰 압도적 유리',
        '306km/h 고속 순항으로 장거리 해상구조(SAR)에 강점'
      ],
      kai_advantages: [
        'KUH는 최대이륙중량 8.7톤(AW139 7.0톤 대비 +24%) — 대형 물탱크(2,000L+)·중량 구조장비 탑재력 우위',
        '군용 내탄·추락생존 규격(MIL-STD) 기반 설계로 군·경·소방 통합 기단 운영 시 KUH 유리',
        'G2G 정부 간 보증·한국 소방청/산림청 산불진화 운용 노하우 패키지 이전 가능'
      ],
      buyer_qa: [
        { q: '소방·경찰청 입찰에서 민항 인증(FAA/EASA)이 있는 AW139가 유리하지 않나?', a: '순수 민수 입찰은 AW139가 유리한 것이 사실입니다. 반면 군·내무부·국가소방청 통합 G2G 조달(이라크 사례)에서는 군용 내구성·대용량 물탱크·정부 금융 패키지로 KUH가 승부합니다.' }
      ]
    },
    official_url: 'https://helicopters.leonardo.com/en/products/aw139',
    spec_source: 'Leonardo 공식 제원 · FlightGlobal'
  },
  {
    id: 'h225m',
    class_id: 'KUH',
    is_kai: false,
    name: 'Airbus H225M Caracal',
    short_name: 'H225M',
    manufacturer: 'Airbus Helicopters (프랑스·유럽)',
    country: '유럽',
    role: '11톤급 중대형 전술기동·CSAR·해상헬기',
    maturity: '실전 양산 · 12개국 운용',
    maturity_tier: 'proven',
    match_keys: ['H225M', 'EC725', 'Caracal', 'H225'],
    metrics: { kmh: 324, mtow_kg: 11200, weapon_breadth: 3, aesa_tier: 1, ew_irst: true, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 41, cpfh_mid: 9000, stage: 'proven', export_countries: 12, fleet_built: 160, delivery_mod: 0, export_ctrl: 'free', weapon_compat: 'nato_full', civil_tc: true },
    specs: {
      max_speed: '324 km/h (Vne)',
      combat_radius: '항속거리 920 km (공중급유 시 연장)',
      payload: '최대이륙중량 11,200 kg · 병력 28명 / 외부슬링 4,750 kg',
      engine: '쌍발 Safran Makila 2A1 (4,760 shp 합산)',
      radar_avionics: '4축 디지털 자동비행 · 공중급유 프로브 · Exocet 대함미사일',
      weapons: 'Exocet · HForce 무장 · 도어건',
      operators: '프랑스·브라질·말련·인니·태국·싱가포르·쿠웨이트·헝가리·네덜란드·이라크',
      export_control: 'EU/프랑스 ITAR-Free (수출 매우 유연)'
    },
    cost: {
      unit_usd_m: 'Flyaway $35M~$48M (풀패키지 $60M~$90M+)',
      cpfh_usd: '$7,500 ~ $10,500 / hr',
      basis: '네덜란드·쿠웨이트·헝가리 공개 계약 추정'
    },
    battlecard: {
      summary: '11톤 대형급 최강 기종이나 도입가·유지비가 KUH의 2배 수준 — 중형(8~9톤) 대량 교체에는 과스펙·고비용',
      rival_strengths: [
        '28명 탑승·공중급유·Exocet 대함미사일 등 특수전(CSAR)·해상장거리 능력 최상',
        'ITAR-Free 및 동남아(싱가포르·말련·인니·태국)·중동(쿠웨이트·이라크) 광범위한 레퍼런스'
      ],
      kai_advantages: [
        'H225M 1대 도입·운용 예산이면 KUH 1.8~2대 운용 가능 — 노후 Bell 212/UH-1H/Mi-17 대량 교체 시 가성비 우위',
        '중소형 헬기장·도심 소방/경찰·산악 기동에는 11톤급 H225M이 과대형·과비용',
        '하이-로우 믹스(특수전 H225M + 일반기동/관용 KUH) 포지셔닝으로 이라크·동남아 공략 효과적'
      ],
      buyer_qa: [
        { q: '이라크·동남아에 이미 H225M이 들어가 있는데 KUH가 들어갈 자리가 있나?', a: '실제로 이라크도 군 특수전용 H225M과 별개로 내무부·소방용으로 KUH를 도입했습니다. 고가 대형 헬기로 모든 일상 임무를 돌릴 수 없기 때문입니다.' }
      ]
    },
    official_url: 'https://www.airbus.com/en/products-services/helicopters/military-helicopters/h225m',
    spec_source: 'Airbus Helicopters 공식 제원 · 공개 계약'
  },
  {
    id: 'mi171',
    class_id: 'KUH',
    is_kai: false,
    name: 'Mil Mi-17 / Mi-171Sh',
    short_name: 'Mi-171',
    manufacturer: 'Russian Helicopters (러시아)',
    country: '러시아',
    role: '13톤급 대형 다목적·수송헬기',
    maturity: '글로벌 최다 보급 (대러 제재로 가동률 급락 중)',
    maturity_tier: 'limited',
    match_keys: ['Mi-17', 'Mi-171', 'Mi-8'],
    metrics: { kmh: 250, mtow_kg: 13000, weapon_breadth: 2, aesa_tier: 0, ew_irst: false, digital_cockpit: false, mumt_growth: false, flyaway_mid_m: 18, cpfh_mid: 4500, stage: 'global_std', export_countries: 60, fleet_built: 12000, delivery_mod: -14, export_ctrl: 'caatsa', weapon_compat: 'non_nato', civil_tc: false },
    specs: {
      max_speed: '250 km/h',
      combat_radius: '항속거리 610 km',
      payload: '최대이륙중량 13,000 kg · 병력 24~36명 / 화물 4,000 kg',
      engine: '쌍발 Klimov VK-2500 (4,400 shp+)',
      radar_avionics: '아날로그~부분 디지털(수출형 편차 큼)',
      weapons: '비유도 로켓·기관포·후방 램프',
      operators: '인도·이라크·페루·멕시코·이집트·방글라데시·우즈벡 등 60개국+',
      export_control: '미 CAATSA·서방 대러 제재로 신규도입·부품·창정비 사실상 마비'
    },
    cost: {
      unit_usd_m: 'Flyaway $15M~$20M (제재 전 기준)',
      cpfh_usd: '$3,500 ~ $5,500 / hr (부품난으로 급등)',
      basis: '제재 전 수출 단가 추정'
    },
    battlecard: {
      summary: '경쟁기이자 KUH의 최대 ‘대체 먹거리’ — 대러 제재·우크라이나전으로 전 세계 60개국 Mi-17 부품난 심각',
      rival_strengths: [
        '압도적 수송력(24~36명)·후방 램프·고지대(안데스·히말라야) 성능 및 기존 정비 인프라'
      ],
      kai_advantages: [
        '우크라이나전 이후 러시아 부품·엔진 창정비 공급 마비 + 미 CAATSA 제재로 중남미·동유럽·중동에서 탈러시아 교체 수요 폭증',
        'KUH는 디지털 콕핏·4축 자동비행·높은 가동률·안정적 서방 공급망으로 Mi-17 교체 현실 대안',
        '동일 예산권에서 서방제 중 경쟁력 있는 단가로 Mi-17 대량 운용국(이라크 등) 공략 가능'
      ],
      buyer_qa: [
        { q: 'Mi-17보다 KUH가 탑승 인원이 적지 않나?', a: 'Mi-17은 부품 단절로 실제 가동률이 30~50%대까지 떨어진 국가가 많습니다. 가동률 85%+ 서방제 중형헬기 KUH를 투입하면 실질 임무 가용성이 오히려 상승합니다.' }
      ]
    },
    official_url: 'https://en.wikipedia.org/wiki/Mil_Mi-17',
    spec_source: 'FlightGlobal WAF 2026 · 공개 방산 보도'
  },

  // ==================== 4. LAH CLASS (1 KAI + 3 RIVALS) ====================
  {
    id: 'lah',
    class_id: 'LAH',
    is_kai: true,
    name: 'LAH 미르온 (Light Armed Helicopter)',
    short_name: 'LAH',
    manufacturer: 'KAI (한국항공우주산업)',
    country: '대한민국',
    role: '4.9톤급 소형 무장·공격·정찰헬기',
    maturity: '양산 초기 · 한국 육군 초도 인도 (해외수출 0건)',
    maturity_tier: 'limited',
    match_keys: ['LAH', '미르온', 'Miron'],
    metrics: { kmh: 243, mtow_kg: 4920, weapon_breadth: 1, aesa_tier: 1, ew_irst: true, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 19, cpfh_mid: 2800, stage: 'lrip', export_countries: 0, fleet_built: 15, delivery_mod: -4, export_ctrl: 'eu_flex', weapon_compat: 'domestic_only' },
    specs: {
      max_speed: '243 km/h (순항) · 324 km/h (Vne)',
      combat_radius: '항속거리 905 km',
      payload: '최대이륙중량 4,920 kg · 천검(TAipers) 4발 + 70mm 로켓 + 20mm 기관포',
      engine: '쌍발 Safran Arriel 2L2 (2,048 shp 합산 · 한화에어로 면허)',
      radar_avionics: '국산 TADS 표적획득지시장치 · 국산 생존체계(DIRCM/RWR) · MUM-T 캐니스터 무인기',
      weapons: '천검(TAipers) 대전차미사일 단독 통합 · 20mm 기관포 · 70mm 로켓 (미제 Hellfire·APKWS 미통합)',
      operators: '대한민국 육군(2024년 말 최초 양산기 인도 개시, 160대+ 계획) · 해외수출 0건',
      export_control: '프랑스 Safran 엔진 + 국산 항전/천검 (미 ITAR 부담 최소 — 단, 미제 무장 미통합으로 기존 미제 운용국 NRE 필요)'
    },
    cost: {
      unit_usd_m: 'Flyaway $16M~$22M (수출 풀패키지 $28M~$36M 추정)',
      cpfh_usd: '$2,200 ~ $3,200 / hr (추정)',
      basis: '방사청 양산 계약 및 수출 패키지(무장·ILS 포함) 환산 추정'
    },
    battlecard: {
      summary: 'ITAR 부담이 적은 국산 항전·천검·MUM-T 강점 — 다만 초도 양산(수출 0건) 성숙도와 미제 무장(Hellfire·APKWS) 미통합이 핵심 극복 과제',
      rival_strengths: [],
      kai_advantages: [
        '프랑스 Safran 엔진 + 국산 천검(8km)·TADS·생존체계 조합으로 미국 ITAR 제약 최소화',
        '기수 내장 20mm 3열 기관포 + 사거리 8km 천검 + 캐니스터 발사 드론(MUM-T)까지 4.9톤급 화력·항속(905km) 우수',
        '한국 육군이 500MD 200여 대를 LAH 160대+로 직접 대체하는 레퍼런스 확보 중'
      ],
      buyer_qa: [
        { q: '미국산 Hellfire나 APKWS를 이미 보유 중인데 LAH에 달 수 없지 않나?', a: '현재는 국산 천검(TAipers) 단독 통합 상태라 미제 무장을 그대로 쓰려면 별도 NRE(체계통합 비용·기간)가 필요합니다. 대신 LAH+천검 일괄 패키지는 미 ITAR 수출승인 없이 사거리 8km 정밀타격 능력을 확보할 수 있다는 차별점이 있습니다.' },
        { q: '민수 헬기(H155) 파생이고 해외 수출·실전 경험이 아직 없지 않나?', a: '초도 전력화 단계로 수출 실적은 T129·H145M 대비 초기이나, 기체 하부 방탄·자체밀봉 연료탱크·DIRCM 등 군용 생존장비를 풀패키지 적용했으며 한국 육군 160대+ 운용으로 군수 생태계를 빠르게 검증해 나가고 있습니다.' }
      ]
    },
    official_url: 'https://www.koreaaero.com/KO/Business/LAH.aspx',
    spec_source: 'KAI·방위사업청 공식 발표 (2024~2026 양산 기준)'
  },
  {
    id: 'h145m',
    class_id: 'LAH',
    is_kai: false,
    name: 'Airbus H145M (HForce)',
    short_name: 'H145M',
    manufacturer: 'Airbus Helicopters (독일·유럽)',
    country: '독일 · 유럽',
    role: '3.8톤급 소형 다목적·경무장헬기',
    maturity: '글로벌 최다 수출 경무장헬기 · 10개국+',
    maturity_tier: 'proven',
    match_keys: ['H145M', 'EC645', 'H145', 'HForce'],
    metrics: { kmh: 240, mtow_kg: 3800, weapon_breadth: 3, aesa_tier: 1, ew_irst: true, digital_cockpit: true, mumt_growth: true, flyaway_mid_m: 18, cpfh_mid: 2400, stage: 'global_std', export_countries: 10, fleet_built: 200, delivery_mod: 0, export_ctrl: 'eu_flex', weapon_compat: 'nato_full' },
    specs: {
      max_speed: '240 km/h (순항)',
      combat_radius: '항속거리 638 km',
      payload: '최대이륙중량 3,800 kg · 무장/특수전 8~10명 전환 가능',
      engine: '쌍발 Safran Arriel 2E (1,788 shp 합산)',
      radar_avionics: 'Helionix 디지털 콕핏 · HForce 모듈형 무장체계',
      weapons: 'Spike ER2(통합 완료) · 70mm 유도로켓(FZ275) · 12.7mm/20mm 외부 건포드',
      operators: '독일(62대)·헝가리·세르비아·벨기에·브루나이·키프로스·태국·이라크 등 10개국+',
      export_control: 'EU/독일 주도 (ITAR-Free, 단 독일 대외무기수출 승인 변수)'
    },
    cost: {
      unit_usd_m: 'Flyaway $14M~$22M (HForce 무장 풀패키지 $28M~$38M)',
      cpfh_usd: '$2,000 ~ $2,800 / hr',
      basis: '독일 62대·벨기에·브루나이 공개 계약 추정'
    },
    battlecard: {
      summary: 'LAH의 가장 직접적인 글로벌 1위 경쟁기 — 10개국+ 실적·Spike 무장통합·병력수송 전환 강점, 단 3.8톤 체급·항속 한계',
      rival_strengths: [
        '독일군 62대 등 10개국+ 압도적 납기·수출 실적 및 Spike ER2/유도로켓 등 서방 무장 통합 완료',
        '수십 분 내 병력수송(8~10명)↔경공격 전환 가능한 진정한 다목적 모듈성(LAH는 전용 무장화)'
      ],
      kai_advantages: [
        '체급·화력·항속 우위: LAH 4.9톤(항속 905km, 기수 내장 20mm 회전포+천검 4발+로켓 동시 탑재) vs H145M 3.8톤(항속 638km, 외부포드 한계)',
        'H145M에 Spike 대전차미사일·생존장비(HForce Option 3)를 다 올리면 패키지 단가가 크게 상승하고 독일 수출승인 장벽 발생',
        '본격적인 장거리 대전차·무장정찰 임무에서는 4.9톤급 LAH가 체급 여유 확보'
      ],
      buyer_qa: [
        { q: 'H145M은 Spike 통합도 끝나고 병력수송까지 겸용되는 베스트셀러다', a: '병력수송 겸용과 유럽 표준 무장이 최우선이면 H145M이 강점이 분명합니다. 다만 3.8톤 소형 기체라 중무장 시 항속·상승 여유가 급감하므로, 본격 대전차·장거리 무장정찰 소요에는 4.9톤급 LAH가 유리합니다.' }
      ]
    },
    official_url: 'https://www.airbus.com/en/products-services/helicopters/military-helicopters/h145m',
    spec_source: 'Airbus Helicopters 공식 제원 · 독일 국방부 계약'
  },
  {
    id: 't129',
    class_id: 'LAH',
    is_kai: false,
    name: 'TAI T129 ATAK',
    short_name: 'T129',
    manufacturer: 'TAI (튀르키예 항공우주)',
    country: '튀르키예',
    role: '5톤급 전용 경공격헬기 (탠덤 복좌)',
    maturity: '실전 양산 · 4개국 운용/계약 (방글라데시 26.12)',
    maturity_tier: 'proven',
    match_keys: ['T129', 'ATAK', 'T-129'],
    metrics: { kmh: 281, mtow_kg: 5065, weapon_breadth: 3, aesa_tier: 1, ew_irst: true, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 28, cpfh_mid: 4700, stage: 'proven', export_countries: 3, fleet_built: 85, delivery_mod: -4, export_ctrl: 'multi_strict', weapon_compat: 'domestic_only' },
    specs: {
      max_speed: '281 km/h',
      combat_radius: '항속거리 537 km',
      payload: '최대이륙중량 5,065 kg · 탠덤 2인승 전용 공격형',
      engine: '쌍발 LHTEC CTS800-4A (미 Honeywell·영 RR 합작)',
      radar_avionics: 'ASELPOD/Aselflir · 탠덤 장갑 조종석',
      weapons: '20mm 3열 기관포 · UMTAS 대전차미사일 · Cirit 70mm 유도로켓 (통합 완료)',
      operators: '튀르키예·필리핀(6대)·나이지리아(6대)·방글라데시(6대 계약, 26.12) · 파키스탄 30대는 미 엔진 거부로 무산',
      export_control: '미국 LHTEC 엔진 ITAR 엄격 (파키스탄 30대 수출 좌초 전례)'
    },
    cost: {
      unit_usd_m: 'Flyaway $25M~$32M (필리핀 풀패키지 ~$45M)',
      cpfh_usd: '$4,000 ~ $5,500 / hr (추정)',
      basis: '필리핀 6대($2.69억 풀패키지) 공개 계약 기준'
    },
    battlecard: {
      summary: '필리핀·나이지리아·방글라데시 3개국 수출에 성공한 탠덤 전용 공격헬기 — 높은 운용비와 미 엔진 E/L 리스크가 약점',
      rival_strengths: [
        '탠덤 복좌 전용 공격헬기 형상(피탄면적 최소) 및 튀르키예군 10년+ 실전 전투 경험',
        '필리핀(6대)·나이지리아(6대)·방글라데시(6대) 수출 검증 및 UMTAS·Cirit 무장 통합 완료'
      ],
      kai_advantages: [
        '동일 수출 풀패키지 기준 LAH가 약 20~30% 경제적이며 시간당 운용비(CPFH)도 크게 절감',
        '수출통제 우위: T129는 미국 LHTEC 엔진 E/L 불허로 파키스탄 30대($15억) 계약이 무산된 반면, LAH는 프랑스 Safran 엔진으로 미 ITAR 리스크 최소화',
        '항속거리 LAH 905km vs T129 537km(+68% 장거리 작전) 및 MUM-T 캐니스터 무인기 연계'
      ],
      buyer_qa: [
        { q: 'T129는 탠덤 전용 공격기이고 필리핀·방글라데시에서도 검증됐다', a: '전용 탠덤 공격 형상과 실전 실적은 T129의 분명한 강점입니다. 다만 미-튀르키예 갈등 시 LHTEC 엔진 부품·수출승인이 막히는 선례(파키스탄)와 짧은 항속거리(537km)·높은 유지비가 약점이므로, 장거리 정찰·유지비 효율·공급망 안정성으로 LAH를 차별화해야 합니다.' }
      ]
    },
    official_url: 'https://www.tusas.com/en/products/helicopter/original-development/t129-atak',
    spec_source: 'TAI 공식 제원 · 필리핀/방글라데시 공개 계약'
  },
  {
    id: 'md530f',
    class_id: 'LAH',
    is_kai: false,
    name: 'MD530F Cayuse Warrior',
    short_name: 'MD530F',
    manufacturer: 'MD Helicopters (미국)',
    country: '미국',
    role: '1.6톤급 초경량 무장정찰헬기 (단발)',
    maturity: '실전 보급 (구형 설계 · 중량/화력 한계)',
    maturity_tier: 'proven',
    match_keys: ['MD530', 'MD500', 'MG-520', 'Cayuse'],
    metrics: { kmh: 248, mtow_kg: 1610, weapon_breadth: 1, aesa_tier: 0, ew_irst: false, digital_cockpit: true, mumt_growth: false, flyaway_mid_m: 8, cpfh_mid: 1200, stage: 'proven', export_countries: 8, fleet_built: 150, delivery_mod: 0, export_ctrl: 'us_fms', weapon_compat: 'nato_partial' },
    specs: {
      max_speed: '248 km/h',
      combat_radius: '항속거리 435 km',
      payload: '최대이륙중량 1,610 kg (무장탑재 약 500kg 한계)',
      engine: '단발 RR 250-C30 (650 shp)',
      radar_avionics: '경량 디지털 콕핏 · 제한적 EO/IR',
      weapons: '12.7mm 기관총 포드 · 70mm 비유도/경량 로켓 (대전차미사일·20mm 불가)',
      operators: '멕시코·케냐·레바논·말레이시아(MD530G 6대)·필리핀(노후 MG-520)',
      export_control: '미국 FMS/DCS 통제'
    },
    cost: {
      unit_usd_m: 'Flyaway $6M~$10M (패키지 $12M~$18M 추정)',
      cpfh_usd: '$900 ~ $1,500 / hr',
      basis: '케냐·말레이시아·미 육군 FMS 공개 계약 추정'
    },
    battlecard: {
      summary: '초저가 단발 경무장기이자 LAH의 핵심 ‘노후 대체 타겟’ (한국군 500MD → LAH 교체와 동일 공식)',
      rival_strengths: [
        '$8M 안팎의 초저가 도입·유지비로 대반군(COIN)·국경순찰 저강도 분쟁에 적합'
      ],
      kai_advantages: [
        '단발 1.6톤급이라 생존성(방탄·생존장비)·대전차 화력(사거리 8km 천검)·야간 정밀타격 능력이 LAH(쌍발 4.9톤)와 비교 불가',
        '한국 육군이 직접 500MD(MD500) 200여 대를 LAH로 1:1 대체하는 사례가 필리핀·멕시코·케냐·요르단 대상 핵심 레퍼런스'
      ],
      buyer_qa: [
        { q: '기존 MD500을 신형 MD530G로 교체하는 게 싸지 않나?', a: '현대 전장의 휴대용 대공미사일(MANPADS)·드론 위협 하에서 단발·비방탄·단거리 로켓 위주 MD530은 생존성이 급격히 떨어집니다. 한국군이 500MD를 쌍발 생존장비+장거리 천검 탑재 LAH로 대체한 이유입니다.' }
      ]
    },
    official_url: 'https://www.mdhelicopters.com/md-530f.html',
    spec_source: 'MD Helicopters 공식 제원 · FlightGlobal WAF 2026'
  }
];

const TENDER_HISTORY = [
  { year: '2026', country: '방글라데시', iso3: 'BGD', class_id: 'LAH', program: '공격헬기 신규 도입 (6대)', winner: 'T129 ATAK (TAI)', rivals: ['AH-1Z', 'Mi-28', 'LAH'], result: 'rival', note: '튀르키예 방산 패키지 공세 확산 — 서남아·동남아 LAH 조기 마케팅 시급' },
  { year: '2026', country: '필리핀', iso3: 'PHL', class_id: 'FA-50', program: 'FA-50PH 2차 추가 도입 (12대)', winner: 'FA-50 (KAI)', rivals: ['M-346FA', 'Tejas'], result: 'win', note: '기존 12대 운용 신뢰 기반 추가 계약·개량 연계' },
  { year: '2025', country: '스페인', iso3: 'ESP', class_id: 'FA-50', program: 'SF-5M 대체 차기 고등훈련기', winner: 'Hürjet (TAI · Airbus)', rivals: ['M-346FA', 'FA-50'], result: 'loss', note: '에어버스 공동개발·유럽 현지화 조건 우세 — EU 시장 현지화 파트너십 필수 시사' },
  { year: '2025', country: '콜롬비아', iso3: 'COL', class_id: 'KF-21', program: 'Kfir 대체 차기 전투기', winner: 'Gripen E/F (Saab)', rivals: ['F-16V', 'Rafale', 'KF-21'], result: 'loss', note: '스웨덴 금융·즉납 조건 우세 — 중남미 G2G 금융 패키지 보강 시사점' },
  { year: '2025', country: '태국', iso3: 'THA', class_id: 'KF-21', program: 'F-16A/B 대체 전투기 1차', winner: 'Gripen E/F (Saab)', rivals: ['F-16V'], result: 'rival', note: '기존 Gripen C/D 운용 인프라 승계' },
  { year: '2024', country: '이라크', iso3: 'IRQ', class_id: 'KUH', program: '내무부 소방·다목적 헬기 (2대)', winner: 'KUH-1 수리온 (KAI)', rivals: ['AW139', 'H225M', 'S-70i'], result: 'win', note: '수리온 사상 첫 해외 초도 수출 돌파구 (중동 고온·관용 레퍼런스 확보)' },
  { year: '2023', country: '말레이시아', iso3: 'MYS', class_id: 'FA-50', program: 'FLIT-LCA 경전투기 1차 (18대)', winner: 'FA-50M (KAI)', rivals: ['Tejas', 'JF-17', 'M-346FA', 'Hürjet'], result: 'win', note: '납기·초음속 성능·서방 호환성 종합 1위 (2차 18대 후속 목표)' },
  { year: '2022', country: '폴란드', iso3: 'POL', class_id: 'FA-50', program: 'MiG-29/Su-22 긴급 대체 (48대)', winner: 'FA-50GF / PL (KAI)', rivals: ['M-346FA', 'F-16V'], result: 'win', note: '계약 1년 내 초도 12대 인도로 유럽 최강 납기 레퍼런스 확보' },
  { year: '2022', country: '폴란드', iso3: 'POL', class_id: 'KUH', program: '다목적 기동헬기 (32대)', winner: 'AW149 (Leonardo)', rivals: ['S-70i', 'H225M'], result: 'rival', note: '폴란드 현지 PZL-Świdnik 공장 생산 조건 결정적' },
  { year: '2021', country: '필리핀', iso3: 'PHL', class_id: 'LAH', program: '경공격헬기 도입 (6대)', winner: 'T129 ATAK (TAI)', rivals: ['AH-1Z', 'Bell 407'], result: 'rival', note: '당시 LAH 양산 전 시점 — 향후 후속·MG-520 대체 시 LAH 진입 기회' }
];

export function buildAircraftCatalog({ confirmedContractsLedger = null, silent = false } = {}) {
  const ledgerPath = path.resolve(__dirname, '../data/confirmed_contracts.json');
  const ledger = confirmedContractsLedger || (fs.existsSync(ledgerPath)
    ? JSON.parse(fs.readFileSync(ledgerPath, 'utf8'))
    : { contracts: [], stats: { verified: 0, pending_review: 0 } });

  const verifiedContracts = (ledger.contracts || []).filter((c) => c.status === 'verified');
  const pendingContracts = (ledger.contracts || []).filter((c) => c.status === 'pending_review');

  // Deep-clone base aircraft & tender history so repeated runs remain 100% pure & idempotent
  const workingAircraft = JSON.parse(JSON.stringify(AIRCRAFT));
  const byAirId = Object.fromEntries(workingAircraft.map((a) => [a.id, a]));
  const workingTenders = JSON.parse(JSON.stringify(TENDER_HISTORY));

  for (const ct of verifiedContracts) {
    const unit = byAirId[ct.aircraft_id];
    if (unit) {
      unit.auto_synced_contracts = unit.auto_synced_contracts || [];
      unit.auto_synced_contracts.push({
        key: ct.key,
        country: ct.buyer_name_ko,
        units: ct.units,
        value_text: ct.value_text,
        date: ct.contract_date,
        source: ct.evidence?.[0]?.source || '',
        url: ct.evidence?.[0]?.url || ''
      });

      if (!ct.baseline_included_catalog) {
        const buyer = ct.buyer_name_ko;
        const yrShort = String(ct.contract_date || ct.contract_year || '').slice(2, 7).replace('-', '.');
        const label = `${buyer}(${ct.units ? `${ct.units}대` : '계약'}·${yrShort || ct.contract_year} 확정)`;
        const ops = String(unit.specs?.operators || '');

        // Replace provisional wording (e.g. "영국 NMH 단독후보", "방글라데시(계약 보도)") or append new export nation
        const provisionalRe = new RegExp(`${buyer}(?:\\s*NMH\\s*단독후보|\\(계약\\s*보도\\)|\\(타진\\)|\\(협의\\))`);
        const alreadyConfirmed = ops.includes(buyer) && !provisionalRe.test(ops);

        if (provisionalRe.test(ops)) {
          unit.specs.operators = ops.replace(provisionalRe, label);
          unit.metrics.export_countries = (unit.metrics.export_countries || 0) + 1;
        } else if (!alreadyConfirmed) {
          unit.specs.operators = ops.replace(/·\s*해외\s*수출\s*0건/, '').trim();
          unit.specs.operators = unit.specs.operators ? `${unit.specs.operators} · ${label}` : label;
          unit.metrics.export_countries = (unit.metrics.export_countries || 0) + 1;
        }

        if (ct.units && Number(ct.units) > 0) {
          unit.metrics.fleet_built = (unit.metrics.fleet_built || 0) + Number(ct.units);
        }

        // Auto-promote maturity stage & summary badge when a 0-export LRIP platform achieves confirmed exports
        if (unit.metrics.stage === 'lrip' && unit.metrics.export_countries >= 2) {
          unit.metrics.stage = 'proven';
          unit.maturity_tier = 'proven';
        }
        if (unit.metrics.export_countries >= 1 && /수출\s*0건|미수출/.test(unit.maturity || '')) {
          unit.maturity = `실전 양산 · ${unit.metrics.export_countries}개국 수출 확정`;
          unit.maturity_tier = 'proven';
        }
      }
    }

    // Upsert into tender_history with verified source link & auto_synced marker
    const existingRow = workingTenders.find((t) =>
      t.iso3 === ct.buyer_iso3 &&
      t.class_id === ct.class_id &&
      Math.abs(Number(t.year) - Number(ct.contract_year)) <= 1 &&
      (t.winner.toLowerCase().includes(ct.aircraft_name.split(' ')[0].toLowerCase()) || (unit && t.winner.toLowerCase().includes(unit.short_name.toLowerCase())))
    );
    const ev = ct.evidence?.[0] || {};
    if (existingRow) {
      existingRow.auto_synced = true;
      existingRow.contract_date = ct.contract_date;
      existingRow.source_name = ev.source || '';
      existingRow.source_url = ev.url || '';
    } else {
      workingTenders.unshift({
        year: String(ct.contract_year || ''),
        country: ct.buyer_name_ko,
        iso3: ct.buyer_iso3,
        class_id: ct.class_id,
        program: ct.program || `${ct.aircraft_name} 도입 계약${ct.units ? ` (${ct.units}대)` : ''}`,
        winner: unit ? `${unit.short_name} (${unit.manufacturer.split('(')[0].trim()})` : ct.aircraft_name,
        rivals: ct.is_kai ? ['경쟁기종'] : [ct.class_id],
        result: ct.is_kai ? 'win' : 'rival',
        note: ct.note || `${ct.buyer_name_ko} 공식 도입 계약 자동반영${ct.value_text ? ` (${ct.value_text})` : ''}`,
        auto_synced: true,
        contract_date: ct.contract_date,
        source_name: ev.source || '',
        source_url: ev.url || ''
      });
    }
  }

  workingTenders.sort((a, b) => String(b.contract_date || `${b.year}-01-01`).localeCompare(String(a.contract_date || `${a.year}-01-01`)));

  const computedAircraft = workingAircraft.map((a) => {
    const { radar, radar_breakdown } = computeObjectiveRadar(a);
    return {
      ...a,
      radar,
      radar_breakdown,
      ...(photoMap[a.id] || {})
    };
  });

  const catalog = {
    updated_at: new Date().toISOString().slice(0, 10),
    version: '2.2-objective-explainable',
    scoring_methodology: '26개 전 기종(KAI 4 + 경쟁 22) 동일 물리·팩트 산출식 적용 + 공식 수주 확정 자동 동기화: ①속도(Mach/km/h) ②무장·탑재(탑재중량+실통합 무장다양성) ③항전(AESA·EW·MUM-T) ④가성비(동일 Flyaway 단가+CPFH 역비례) ⑤성숙도(양산단계+해외수출국수+누적대수+납기여유) ⑥수출유연성(수출통제+서방무장호환+민항인증)',
    contract_sync: {
      updated_at: ledger.updated_at || new Date().toISOString(),
      verified_count: verifiedContracts.length,
      pending_count: pendingContracts.length,
      gate_policy: ledger.gate_policy || '',
      pending_items: pendingContracts.slice(0, 8).map((p) => ({
        key: p.key,
        date: p.contract_date,
        country: p.buyer_name_ko,
        aircraft: p.aircraft_name,
        units: p.units,
        reason: p.verification_basis,
        source: p.evidence?.[0]?.source || '',
        title: p.evidence?.[0]?.title || '',
        url: p.evidence?.[0]?.url || ''
      }))
    },
    counts: {
      total: computedAircraft.length,
      kai: computedAircraft.filter((a) => a.is_kai).length,
      rivals: computedAircraft.filter((a) => !a.is_kai).length,
      classes: CLASSES.length
    },
    radar_axes: [
      { key: 'speed', label: '속도·기동', rule: '고정익 최대 Mach(0.75=42 ~ 2.05=94, 초음속순항 +3) / 회전익 최대 km/h(235=66 ~ 325=94) 물리 비례' },
      { key: 'payload', label: '무장·탑재', rule: '체급별 최대 무장탑재량·MTOW 비례 점수 + 실통합 무장 다양성(비무장 -24 / 단일·제한 -6 / 표준 +4 / NATO 풀무장 +12)' },
      { key: 'avionics', label: '항전·확장', rule: '기본 54 + 레이더/센서(기계식 0 · 통합/EO-IR +12 · 실전AESA +20 · 5세대융합 +28) + EW/IRST(+9) + 디지털콕핏(+7) + MUM-T(+5)' },
      { key: 'value', label: '가성비(도입·운용)', rule: '기준 94 − 체급 내 Flyaway 중위가 비중(55%) − 시간당 비행운용비 CPFH 비중(45%) 역비례 [전 기종 동일 Flyaway 기준]' },
      { key: 'maturity', label: '납기·성숙도', rule: '양산단계(시제 30 · 초도 46 · 수출 56 · 글로벌표준 62) + 해외수출국 수(0~+24) + 누적대수(0~+12) + 납기·통합 보정(-14~+3)' },
      { key: 'export_flex', label: '수출유연성', rule: '기준 82 + 수출통제(자체 +10 · EU +2 · 미엔진 -8 · FMS -16 · 엄격 -22 · 최상위 -32 · CAATSA -52) + 무장호환(-12~+8) + KUH 민항TC(±5)' }
    ],
    glossary: GLOSSARY,
    classes: CLASSES,
    tender_history: workingTenders,
    aircraft: computedAircraft
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(catalog, null, 2), 'utf8');
  if (!silent) {
    console.log(`[Catalog v2.1 Objective+AutoSync] Built ${OUT_PATH}: ${catalog.counts.total} aircraft, ${workingTenders.length} tender records (verified contracts=${verifiedContracts.length}, pending=${pendingContracts.length}).`);
    for (const cls of CLASSES) {
      console.log(`\n=== ${cls.id} CLASS (Unified Objective Formula + AutoSync) ===`);
      computedAircraft.filter((x) => x.class_id === cls.id).forEach((x) => {
        const r = x.radar;
        console.log(`  ${(x.is_kai ? '[KAI] ' : '      ')}${x.short_name.padEnd(12)} | spd=${r.speed} pay=${r.payload} avi=${r.avionics} val=${r.value} mat=${r.maturity} exp=${r.export_flex} | expCtry=${x.metrics.export_countries} | photo=${x.photo_url ? 'OK' : 'MISS'}`);
      });
    }
  }
  return catalog;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildAircraftCatalog();
}
