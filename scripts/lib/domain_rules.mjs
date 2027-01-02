// KAI Export Planning Domain Intelligence Rules (100% Free OSINT)
// Covers: 46+ Target Countries (EN+KO), KAI 4 Platforms (FA-50, KF-21, KUH, LAH),
// Legacy Fleet Triggers, Global Competitors, Korean & Foreign VIP Diplomacy, Defense vs Non-Defense Agenda

export const COUNTRY_ALIASES = {
  POL: ['poland', 'polish', 'warsaw', '폴란드', '바르샤바'],
  PHL: ['philippines', 'philippine', 'manila', '필리핀', '마닐라'],
  MYS: ['malaysia', 'malaysian', 'kuala lumpur', '말레이시아', '쿠알라룸푸르'],
  IDN: ['indonesia', 'indonesian', 'jakarta', '인도네시아', '인니', '자카르타'],
  THA: ['thailand', 'thai', 'bangkok', '태국', '방콕'],
  VNM: ['vietnam', 'vietnamese', 'hanoi', '베트남', '하노이'],
  SAU: ['saudi arabia', 'saudi', 'riyadh', '사우디아라비아', '사우디', '리야드'],
  ARE: ['united arab emirates', 'uae', 'abu dhabi', 'dubai', '아랍에미리트', '아부다비', '두바이'],
  EGY: ['egypt', 'egyptian', 'cairo', '이집트', '카이로'],
  IRQ: ['iraq', 'iraqi', 'baghdad', '이라크', '바그다드'],
  MAR: ['morocco', 'moroccan', 'rabat', '모로코', '라바트'],
  QAT: ['qatar', 'qatari', 'doha', '카타르', '도하'],
  KWT: ['kuwait', 'kuwaiti', '쿠웨이트'],
  OMN: ['oman', 'omani', 'muscat', '오만', '무스카트'],
  JOR: ['jordan', 'jordanian', 'amman', '요르단', '암만'],
  PER: ['peru', 'peruvian', 'lima', '페루', '리마'],
  COL: ['colombia', 'colombian', 'bogota', '콜롬비아', '보고타'],
  MEX: ['mexico', 'mexican', 'sheinbaum', '멕시코', '셰인바움', '멕시코시티'],
  BRA: ['brazil', 'brazilian', 'brasilia', '브라질', '브라질리아'],
  CHL: ['chile', 'chilean', 'santiago', '칠레', '산티아고'],
  ARG: ['argentina', 'argentine', 'buenos aires', '아르헨티나'],
  ECU: ['ecuador', 'ecuadorian', 'quito', '에콰도르', '키토'],
  SVK: ['slovakia', 'slovak', 'bratislava', '슬로바키아'],
  ROU: ['romania', 'romanian', 'bucharest', '루마니아', '부쿠레슈티'],
  BGR: ['bulgaria', 'bulgarian', 'sofia', '불가리아'],
  HRV: ['croatia', 'croatian', 'zagreb', '크로아티아'],
  ESP: ['spain', 'spanish', 'madrid', '스페인', '마드리드'],
  GBR: ['united kingdom', 'britain', 'british', 'royal air force', 'raf ', 'london', '영국', '영국 공군', '영국군', '런던'],
  GRC: ['greece', 'greek', 'athens', '그리스', '아테네'],
  CZE: ['czechia', 'czech republic', 'czech', 'prague', '체코', '프라하'],
  HUN: ['hungary', 'hungarian', 'budapest', '헝가리'],
  FIN: ['finland', 'finnish', 'helsinki', '핀란드', '헬싱키'],
  NGA: ['nigeria', 'nigerian', 'abuja', '나이지리아'],
  SEN: ['senegal', 'senegalese', 'dakar', '세네갈'],
  KEN: ['kenya', 'kenyan', 'nairobi', '케냐'],
  BWA: ['botswana', '보츠와나'],
  ZAF: ['south africa', '남아프리카공화국', '남아공'],
  IND: ['india', 'indian', 'new delhi', '인도', '뉴델리'],
  BGD: ['bangladesh', 'dhaka', '방글라데시'],
  USA: ['united states', 'u.s.', 'us navy', 'us air force', 'pentagon', 'lockheed', '미국', '미 해군', '미 공군', '펜타곤', '트럼프'],
  CAN: ['canada', 'canadian', 'ottawa', '캐나다', '오타와'],
  AUS: ['australia', 'australian', 'canberra', '호주', '캔버라'],
  NZL: ['new zealand', 'wellington', '뉴질랜드'],
  TUR: ['turkey', 'turkiye', 'türkiye', 'ankara', '튀르키예', '터키', '앙카라'],
  SGP: ['singapore', 'singaporean', '싱가포르'],
  PRT: ['portugal', 'portuguese', 'lisbon', '포르투갈', '리스본'],
  AUT: ['austria', 'austrian', 'vienna', '오스트리아', '비엔나', '오스트리아 빈'],
  UZB: ['uzbekistan', 'uzbek', 'tashkent', '우즈베키스탄', '우즈벡', '타슈켄트']
};

// Word-boundary-safe matcher: prevents substring collisions like "hezbollah" -> "lah", "dallah" -> "lah", "shawk" -> "hawk"
function matchTerm(lowerText, term) {
  const clean = term.trim().toLowerCase();
  if (!clean) return false;
  if (/^[a-z0-9.\- /]+$/.test(clean) && !clean.includes(' ') && clean.length <= 6) {
    const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(lowerText);
  }
  return lowerText.includes(clean);
}

function matchAny(lowerText, terms) {
  return terms.some((t) => matchTerm(lowerText, t));
}

export const KAI_DIRECT_TERMS = {
  'FA-50': ['fa-50', 't-50', 'tf-50', 'ta-50', 'fa50', 't50', '골든이글', '경공격기 fa'],
  'KF-21': ['kf-21', 'kf21', 'boramae', '보라매', '한국형 전투기'],
  'KUH': ['kuh-1', 'kuh-1em', 'kuh-1p', 'kuh-1cg', 'kuh-1fs', 'kuh', 'surion', '수리온', '마린온', '한국형 기동헬기', '소방헬기 수리온', '경찰헬기 수리온', '산림헬기 수리온'],
  'LAH': ['lah', 'lah-1', 'miron', '미르온', '소형무장헬기', 'light armed helicopter']
};

export const KAI_ORG_TERMS = ['korea aerospace industries', '한국항공우주산업', '한국항공우주', 'kai', '강구영', 'dapa', '방위사업청', '방사청'];

// Legacy fleets -> KAI target platform reverse-mapping (captures demand even when KAI is NOT mentioned!)
export const LEGACY_TRIGGERS = [
  { terms: ['mig-21', 'f-5', 'alpha jet', 'l-39', 'hawk', 'a-37', 'mb-339', 'su-22', 'su-25', 't-45', 't-38', 'ujts', 'lead-in fighter', 'jet trainer', '고등훈련기', '경공격기', '노후 전투기'], platforms: ['FA-50'] },
  { terms: ['kfir', 'mirage 2000', 'tornado', 'f-15c', 'f-16a', 'f-16b', 'mig-29', 'su-27', 'su-30', 'mrf', 'mrca', 'next-generation fighter', '차세대 전투기', '다목적 전투기'], platforms: ['KF-21', 'FA-50'] },
  { terms: ['uh-1h', 'uh-1n', 'huey', 'mi-8', 'mi-17', 'mi-171', 'ka-32', '카모프', 'bell 212', 'bell 412', 'puma', 'super puma', 'utility helicopter', 'transport helicopter', 'firefighting helicopter', 'fire-fighting helicopter', 'wildfire helicopter', 'aerial firefighting', 'police helicopter', 'coast guard helicopter', 'sar helicopter', 'search and rescue helicopter', 'parapublic helicopter', 'civil defense helicopter', '기동헬기', '소방헬기', '산불진화헬기', '산불 헬기', '경찰헬기', '해경헬기', '해양경찰 헬기', '산림헬기', '관용헬기', '구조헬기', '해상작전헬기'], platforms: ['KUH'] },
  { terms: ['md500', 'md-500', 'bo-105', 'gazelle', 'sa342', 'ah-1f', 'ah-1s', 'ah-1w', 'cobra', 'oh-58', 'armed helicopter', 'scout helicopter', 'attack helicopter', '무장헬기', '공격헬기'], platforms: ['LAH'] }
];

export const COMPETITOR_PLATFORMS = [
  { name: 'F-35A', terms: ['f-35', 'f35', 'lightning ii'], kai_impact: ['KF-21', 'FA-50'], verdict: '위협·파생기회 혼재', note: '5세대 하이엔드 슬롯 잠식 위협이 있으나, F-35 전환훈련기(FA-50) 및 저비용 4.5세대 워크호스(KF-21) 보완 수요 파생 가능' },
  { name: 'Rafale', terms: ['rafale', '라팔'], kai_impact: ['KF-21'], verdict: '위협', note: '중동·인니·중남미 4.5세대 전투기 시장에서 KF-21의 직접 경쟁 기종 — 단가·납기·기술이전(ToT) 비교 포인트 점검 필요' },
  { name: 'Gripen', terms: ['gripen', '그리펜', '사브 전투기', '사브(saab) 전투기', 'saab fighter'], kai_impact: ['KF-21', 'FA-50'], verdict: '위협', note: '필리핀·콜롬비아·페루·태국 등 중저가 다목적전투기 시장의 핵심 경쟁기종' },
  { name: 'Eurofighter', terms: ['eurofighter', 'typhoon', '유로파이터'], kai_impact: ['KF-21'], verdict: '위협', note: '사우디·폴란드·중동 대형 전투기 사업 경쟁 — KF-21의 운용유지비·납기 우위 부각 필요' },
  { name: 'F-16V', terms: ['f-16v', 'f-16 block 70', 'f-16 viper', 'f-16 전투기', '아르헨티나 f-16', '아르헨티나, f-16'], kai_impact: ['FA-50', 'KF-21'], verdict: '위협·파생기회 혼재', note: '필리핀·중남미 경쟁 압박이 있으나, F-16 도입국은 높은 호환성의 FA-50 LIFT 추가 수요 발생 가능' },
  { name: 'F-15EX', terms: ['f-15ex', 'f15 전투기', 'f-15 전투기'], kai_impact: ['KF-21'], verdict: '위협', note: '대형 다목적전투기 시장에서 보잉 F-15EX와 예산 배분 경쟁' },
  { name: 'J-10CE', terms: ['j-10ce', 'j-10c', 'j-10'], kai_impact: ['FA-50', 'KF-21'], verdict: '직접위협', note: '중국 AVIC 저가 4.5세대 전투기 — 방글라데시·이집트·개도국 시장에서 FA-50·KF-21 직접 경쟁' },
  { name: 'J-35 / Su-75', terms: ['j-35', 'fc-31', 'su-75', 'su-57', 'su-35'], kai_impact: ['KF-21'], verdict: '위협', note: '중국·러시아 저가 스텔스·4.5세대 전투기 공세 — 서방 호환성·신뢰성 기반 차별화 필요' },
  { name: 'M-346', terms: ['m-346', 'm346', 'm-345', 'leonardo trainer', '레오나르도 전투기'], kai_impact: ['FA-50'], verdict: '직접위협', note: '이집트·스페인·유럽·나이지리아·미 해군 UJTS에서 FA-50의 최대 직접 경쟁기종' },
  { name: 'T-7A', terms: ['t-7a', 'red hawk', 'bae·보잉·사브'], kai_impact: ['FA-50'], verdict: '직접위협', note: '보잉-사브 차세대 훈련기 — 미 해군 UJTS 및 글로벌 고등훈련기 시장 직접 경쟁' },
  { name: 'Hurjet', terms: ['hurjet', 'hürjet', '휘르제트'], kai_impact: ['FA-50'], verdict: '직접위협', note: '튀르키예 TAI의 초음속 훈련·경공격기 — 스페인·중동 시장에서 공격적 단가·공동개발 제안 경계' },
  { name: 'KAAN', terms: ['kaan', 'tf-x', '칸 전투기', '칸전투기', '사우디-튀르키예'], kai_impact: ['KF-21'], verdict: '직접위협', note: '튀르키예 차세대 전투기 — 사우디·인니·이슬람권 공동개발 파트너십에서 KF-21 직접 경쟁' },
  { name: 'Tejas', terms: ['tejas', '테자스'], kai_impact: ['FA-50'], verdict: '직접위협', note: '인도 HAL 경전투기 — 동남아·중남미·아프리카 저가 경전투기 시장 경쟁' },
  { name: 'JF-17', terms: ['jf-17', 'jf17', 'thunder fighter'], kai_impact: ['FA-50'], verdict: '직접위협', note: '중국·파키스탄 합작 저가 전투기 — 이라크·아프리카·개도국 저가 입찰 경쟁' },
  { name: 'L-15 / L-39NG', terms: ['l-15', 'l-39ng', 'yak-130'], kai_impact: ['FA-50'], verdict: '직접위협', note: 'UAE·동유럽·베트남 훈련기 시장 경쟁 기종' },
  { name: 'H145M / H225M', terms: ['h145m', 'h225m', 'h225', 'h175', 'nh90', 'caracal', 'airbus helicopter', '에어버스-데넬', '에어버스 헬기', '에어버스, 쿠웨이트 헬기'], kai_impact: ['KUH', 'LAH'], verdict: '직접위협', note: '에어버스 군용·소방·관용 헬기 — 중동·동남아·유럽 기동/소방/경공격 헬기 시장에서 KUH·LAH 핵심 경쟁사' },
  { name: 'AW139 / AW149', terms: ['aw139', 'aw149', 'aw109', 'aw159', 'aw249', '레오나르도.*중형헬기', '영국 중형헬기 사업'], kai_impact: ['KUH', 'LAH'], verdict: '직접위협', note: '레오나르도 군용·소방·해경 헬기 — 폴란드·이집트·중동·동남아 시장에서 KUH·LAH와 직접 경합' },
  { name: 'UH-60 / Firehawk', terms: ['uh-60', 'black hawk', 's-70i', 's-70m', 'firehawk', 's-70 firehawk', '블랙호크', '파이어호크'], kai_impact: ['KUH'], verdict: '직접위협', note: '군용 기동헬기(UH-60/S-70i) 및 소방헬기(Firehawk) 시장 절대 강자 — KUH의 가격·신속납기·맞춤형 개조 차별화 필요' },
  { name: 'Mi-17', terms: ['offers mi-17', 'mi-17 헬기 도입 제안', 'mi-171 도입 제안'], kai_impact: ['KUH'], verdict: '직접위협', note: '러시아산 저가 중형 기동·수송헬기 — 아프리카·개도국 시장에서 KUH와 직접 경합' },
  { name: 'T129 / AH-1Z', terms: ['t129', 'atak', 'ah-6i', 'ah-1z', 'ah-64e', 'ah-64', 'md530f'], kai_impact: ['LAH'], verdict: '직접위협', note: '필리핀·나이지리아·중동 경공격·공격헬기 시장에서 LAH 직접 경쟁' }
];

export const VIP_ROLE_RULES = [
  { role: '대통령·정상', terms: ['대통령', '이재명', '윤 대통령', '총리', '국무총리', '트럼프', '국왕', '왕세자', '정상회담', '정상 회담', '정상외교', '순방', 'president', 'prime minister', 'crown prince', 'summit', 'head of state'] },
  { role: '국방장관', terms: ['국방장관', '국방부 장관', 'defense minister', 'defence minister', 'secretary of defense'] },
  { role: '외교장관', terms: ['외교장관', '외교부 장관', 'foreign minister', 'secretary of state'] },
  { role: '방사청장', terms: ['방사청장', '방위사업청장', 'dapa chief', 'dapa minister', 'dapa'] },
  { role: '참모총장', terms: ['공군참모총장', '육군참모총장', '합참의장', '사령관', 'air force chief', 'army chief', 'chief of staff'] }
];

export function detectVipRoles(text = '') {
  const lower = ` ${text.toLowerCase()} `;
  const roles = [];
  for (const r of VIP_ROLE_RULES) {
    if (r.terms.some((t) => lower.includes(t))) roles.push(r.role);
  }
  return roles.length ? roles : ['대통령·정상'];
}

export const KOREAN_VIP_TERMS = [
  '대통령', '이재명', '국무총리', '총리', '국방부 장관', '국방장관', '외교부 장관', '외교장관',
  '방위사업청장', '방사청장', '공군참모총장', '육군참모총장', '합참의장', 'kai 사장', '산업부 장관',
  'south korean president', 'korean president', 'south korea defense minister', 'dapa chief', 'rokaf chief', 'seoul summit'
];

export const FOREIGN_VIP_TERMS = [
  '정상회담', '정상 회담', '대통령과 회담', '총리와 회담', '국왕', '왕세자', '국방장관', '공군참모총장', '사령관',
  '방한', '순방', 'g20', 'apec', 'asean', 'nato 정상', '양자회담', '외교장관 회담', 'mou 체결', '방산협력',
  'summit', 'bilateral meeting', 'president meets', 'defense minister', 'defence minister', 'air force chief',
  'crown prince', 'prime minister visits', 'state visit', 'official visit'
];

export const DEFENSE_AGENDA_TERMS = [
  '방산', '무기', '전투기', '항공기', '헬기', '소방헬기', '산불진화헬기', '경찰헬기', '해경헬기', '산림헬기', '관용헬기', '군사', '국방', '안보', '방위', '훈련기', '공군', '육군', '해군', '수출',
  'defense', 'defence', 'fighter', 'aircraft', 'jet', 'helicopter', 'firefighting helicopter', 'firehawk', 'parapublic', 'air force', 'military', 'arms', 'procurement',
  'loa', 'rfi', 'rfp', 'contract', 'deal', 'squadron', 'trainer', 'airshow', 'dapa', 'lockheed', 'boeing', 'airbus', 'leonardo', 'dassault', 'saab', 'sikorsky'
];

// Combat / battlefield airstrike / casualty-only noise terms (must NOT leak into aircraft export/procurement feeds)
export const COMBAT_NOISE_TERMS = [
  'killed in', 'was killed', 'airstrike', 'air strike', 'precision strike', 'precision strikes',
  'military attack on', 'military strike', 'missile strike', 'drone strike', 'bombing', 'bombed',
  'shelling', 'artillery strike', 'casualties', 'assassinated', 'assassination', 'militants',
  'hezbollah', 'hamas', 'houthi', 'gaza strip', 'beirut strike', 'ceasefire', 'hostages',
  'insurgents', 'terror attack', 'terrorist attack', 'war crime', 'civilian deaths',
  '공습', '사살', '피살', '폭격', '정밀 타격', '미사일 공격', '교전 사망', '사상자', '테러 공격'
];

// Consumer, lifestyle, sports, tourism, real estate, civilian rescue/crash & encyclopedia noise (HARD BLOCK!)
export const NON_DEFENSE_NOISE_TERMS = [
  // Footwear / Consumer / Apparel ("Nike Air Force 1" trap!)
  'nike', 'air force 1', 'air force one', 'af1', 'lv8', 'sneaker', 'sneakers', 'footwear',
  'colorway', 'star patches', 'adidas', 'jordan brand', 'apparel', 'k-소비재', '소비재',
  '나이키', '에어포스 1', '에어포스1', '운동화', '스니커즈', '지식재산 교육', '교육서비스',
  // Tourism / Real estate / Entertainment
  'helicopter tour', 'tour review', 'sightseeing', 'two oceans flight', 'game reserve',
  'million villa', 'luxury home', 'real estate', 'hotel review', 'travel blog',
  '헬기 투어', '투어 서비스', '관광', '대저택', '매물',
  // Sports / Soccer ("Botswana Defence Force XI" trap!)
  'defence force xi', 'agent & contracts', 'transfermarkt', 'football club', 'soccer club',
  'premier league', 'world cup', 'asian cup', '축구팀', '선수 계약', '이적 현황', '요르단전', '관중석',
  // Civilian rescue / Accidents / Crime / Parachute / Election airlifts
  'oil tanker', 'seafarers', 'helicopter evacuates', 'rescued by helicopter', 'coral gables',
  'suspects targeted', 'fireball crash', 'crash kills', 'helicopter crash', 'plane crash',
  'airlifts inec', 'sensitive materials', 'wings of blue', 'parachute excellence',
  '유조선 선원', '긴급 구조', '추락 사고', '대선 물자', '낙하산팀', '간첩 혐의', '징역형',
  // Static encyclopedia / Reference pages / Unrelated domestic columns / Minor non-procurement incidents
  'rank insignia', 'air force bases -', '계급 체계', '참전 기념비 헌화', '조선칼럼', '부차관보',
  '무단 촬영', '여객기 비상 호위', '기념 에어쇼', '마슈자 데이', 'mashujaa day', 'bomb threat',
  '이란 방공망', '제1열도선', '과거사 앙금', '상호방위조약 적용', '어떻게 세 번째로',
  // Domestic base noise complaints, clickbait [포착] clips, non-KAI bizjet/heavy-airlift, and abstract PR/ambassador fluff
  '지역 반발', '청주에 f-35', '[포착]', '아찔한 이착륙', '고속도로에', '프랑켄 제트',
  'learjet', 'bizjet', 'textron bizjet', '리어젯', '텍스트론', 'c-17 수송', 'c-17 airlift',
  'c-47 dakota', 'c-47 수송기', 'c390 도입', 'c-390',
  'embraces artificial intelligence', '미래 전력 강화를 위한 ai', '류제승 대사',
  // Unverified shootdown propaganda, simulated dogfight clips, documentaries, supplier lawsuits, routine PR visits
  '격추 주장', '전투기 3대 파괴', 'f-35 전투기 격추·빅테크', '모의 공중전', '전투기 다큐', '티타늄 소송합의',
  'fidae 2026 국제 에어쇼 참가', '쿠웨이트 공군 대표단', '헤그세스 美 국방', '러시아와 전쟁 위협에 대비',
  '미 국방예산 매년 8% 감축', "k-방산 '빅4' 매출",
  'claims to have shot down', 'simulated dogfight', 'titanium lawsuit',
  '[자막뉴스]', '드론 즉각 격추 권한',
  // Domestic political appointments / gossip / history columns / non-export patrol incidents
  '육사 숭고한 역사', '국방장관직 고사', '국방장관 후보자 프로필', '새 국방장관에 최병혁',
  '상원 인준 통과', '팔뚝의 새 아랍어 문신', '헨리 스팀슨', '방한 무산', '서욱 전 국방장관',
  '서욱, 국방장관 출신', '파병부대 안전 점검', '아크부대 방문', '유엔사 국방장관회의',
  '유엔사 회원국 국방장관', '북러시아 군사협력 공동대응', '시리아 과도정부',
  '인도네시아 대선:', '바타네스 제도 병력 증강', '남중국해 관련 주권 무시',
  '일총리, 미국 국빈 방문', '日총리, 미국 국빈 방문', '리창 중국 총리, 뉴질랜드',
  '일본 총리, 캐나다·몽골', '시진핑 두다 폴란드', '사막 한가운데 떡하니', '섬광탄 발사',
  '6세대 전투기 엔진 도전', '세이버 전투기 운용 역사',
  // Tabloid, non-defense domestic politics, 3rd-country geopolitics & empty protocol/travel items (Track C Gate!)
  '금빛 하이힐', '소고기 韓 수출', '소고기 한 수출', '암살 시도 정황', '쿠데타설', '국방장관 면직',
  '40분 병풍', '아브라함 협정', '수자원 문제', '비공개 서신', '사악한 행위', '창덕궁 산책',
  '악수하는 한-', '스캠 대응', '마두로 축출', 'cia 국장', '극비 방문', '푸틴과 회담',
  '이란전 논의', '순방서 한국 제외', '동유럽 미군 유지', '취임 이틀 만에', '8년 만에 중국 방문',
  '시진핑 중국 국가주석-패통탄', '트럼프-이스라엘 회담', '이스라엘-uae 정상',
  '정상회의 일정 마치고 귀국', '순방 마지막 날…오늘 귀국', '순방 마지막 날', '향발',
  '방문…ai·원전 논의', '한미동맹 균열설', "'처' 승격", '’처’ 승격', '처 승격'
];

export const BLOCKED_NOISE_DOMAINS = [
  'sneakernews.com', 'hypebeast.com', 'kicksonfire.com', 'solecollector.com', 'houseofheat.co',
  'transfermarkt.', 'uponarriving.com', 'tripadvisor.', 'mansionglobal.com', 'robbreport.com',
  'wikipedia.org', 'uniforminsignia.', 'flightradar24.com', 'facebook.com'
];

// Ground / Naval / Non-Aviation weapon-only exclusion terms (HARD BLOCKED across ALL tracks A/B/C unless KAI or military aircraft is ALSO in headline!)
export const NON_AVIATION_WEAPON_PAT = /(\b(k2|k9|chunmoo|cheongung|l-sam|m-sam|haeseong|212cd|tkms|submarine|submarines|tank|tanks|howitzer|howitzers|armored|ifv|frigate|destroyer|corvette|shipyard|anti-ship|palantir)\b|전차|자주포|천무|천궁|해성|비궁|신궁|잠수함|조선소|장갑차|레드백|호위함|구축함|초계함|경비함|군함 이전|군함 격침|현대로템|한화오션|hd현대중공업|팔란티어|lig넥스원.*입찰 금지|lig\s*d&a\s*해성|한화에어로.*루마니아|한화에어로.*천궁|구미산 유도무기)/i;

export function isHardNonDefenseNoise(article = {}) {
  const txt = ` ${article.title || ''} ${article.title_ko || ''} ${article.snippet || ''} ${article.kai_implication || ''} `.toLowerCase();
  const headlineTxt = ` ${article.title || ''} ${article.title_ko || ''} `.toLowerCase();
  const url = String(article.url || '').toLowerCase();
  const src = String(article.source || '').toLowerCase();

  // Never allow sneaker/sports/tour/real-estate/civilian-rescue noise
  const isSneakerOrSports = /(nike|air force 1|air force one|sneaker|defence force xi|transfermarkt|helicopter tour|million villa|oil tanker|나이키|에어포스\s*1|축구팀|헬기 투어|대저택|유조선 선원|k-소비재|지식재산 교육)/i.test(txt);
  if (isSneakerOrSports) return true;

  if (BLOCKED_NOISE_DOMAINS.some((d) => url.includes(d) || src === 'facebook')) return true;
  if (NON_DEFENSE_NOISE_TERMS.some((t) => headlineTxt.includes(t) || txt.includes(t))) return true;

  // Block static 2-4 word encyclopedia page titles like "Botswana Defence Force (BDF)" or "Air Force Bases - South Africa"
  const rawTitle = String(article.title || '').trim();
  if (/^(botswana defence force|chilean air force|air force bases)\b/i.test(rawTitle) && rawTitle.length < 48) return true;

  // ZERO-EXEMPTION Non-Aviation Weapon Hard Gate (applies to ALL Tracks A, B, AND C including VIP!)
  // Submarines, K2 tanks, K9 howitzers, Chunmoo MLRS, Cheongung SAM, anti-ship missiles, shipyards are BLOCKED unless an aircraft/KAI platform is ALSO explicitly in the headline!
  const hasHeadlineAviation = /(\b(fa-50|t-50|kf-21|boramae|kuh|surion|lah|miron|fighter|aircraft|jet|helicopter|trainer|f-35|f-16|f-15|rafale|gripen|eurofighter|kaan|hurjet|m-346|j-10|kai)\b|전투기|항공기|헬기|훈련기|수리온|미르온|보라매|한국항공우주|공군\s*현대화)/i.test(headlineTxt);
  if (!hasHeadlineAviation) {
    if (NON_AVIATION_WEAPON_PAT.test(headlineTxt)) return true;
    if (/(러시안룰렛|한국만 ‘패싱’|한국만 '패싱'|트럼프 내각, 외교안보는|테러단체 지정한 이란|신임 국방부 장관 후보자 지명|서던 어코드|해공군 훈련 실시|국방 파트너십 강화|국방 실무그룹 회의|방위 의존도 줄이기|방위지원 중단될|동맹조약, 태평양)/i.test(headlineTxt)) {
      return true;
    }
  }

  return false;
}

// Core military aviation / aerospace terms (required for Track A when KAI itself is not explicitly named)
export const AVIATION_CORE_TERMS = [
  'fighter', 'aircraft', 'jet', 'helicopter', 'rotorcraft', 'trainer', 'air force', 'airpower',
  'airframe', 'squadron', 'aviation', 'aerospace', 'airshow', 'air show', 'avionic', 'stealth',
  'firefighting helicopter', 'wildfire helicopter', 'police helicopter', 'coast guard helicopter', 'parapublic',
  '전투기', '항공기', '헬기', '훈련기', '공군', '경공격기', '기동헬기', '소방헬기', '산불진화헬기', '경찰헬기', '해경헬기', '산림헬기', '관용헬기', '공격헬기', '무장헬기', '방산항공', '에어쇼', '항전'
];

// Export / procurement / program / lifecycle context terms
export const PROCUREMENT_CONTEXT_TERMS = [
  'export', 'sale', 'sales', 'buy', 'purchase', 'order', 'orders', 'contract', 'deal', 'tender',
  'bid', 'rfp', 'rfi', 'loa', 'letter of offer', 'fms', 'procure', 'procurement', 'acquire', 'acquisition',
  'replace', 'replacement', 'retire', 'retirement', 'upgrade', 'modernize', 'modernization', 'modernisation',
  'delivery', 'deliveries', 'rollout', 'first flight', 'maiden flight', 'takes to skies', 'test flight',
  'production', 'manufacturing', 'manufacturer', 'co-develop', 'joint develop', 'local assembly', 'offset', 'budget', 'funding',
  'pay for', 'helping pay', 'fleet', 'program', 'programme', 'prototype', 'induction', 'commission',
  '수출', '계약', '수주', '입찰', '도입', '구매', '교체', '퇴역', '개량', '현대화', '양산', '생산',
  '인도', '출고', '초도비행', '시험비행', '비행 성공', '공동개발', '현지생산', '기술이전', '예산', '소요', '제안', '협력'
];

export const PROCUREMENT_SIGNAL_RULES = [
  { type: 'RFI/RFP·LOA', score: 5, terms: ['letter of offer', 'request for proposal', 'request for information', 'contract signed', 'signs contract', 'signed a contract', 'deal to buy', 'signs deal', 'fms sale', 'arms sales', 'tender', '입찰', '제안요청서', '수주', '계약 체결', '도입 계약', '수출 계약', '본계약', '재구매', '추가 주문', '구매 승인', '판매 승인', '최종 관문', '낙점', 'orders ', 'ordered '] },
  { type: '노후기교체·현대화', score: 4, terms: ['replace', 'replacement', 'retire', 'retirement', 'aging', 'modernization', 'modernisation', 'upgrade', '교체', '퇴역', '노후', '현대화', '성능개량', '개량기', '대체기'] },
  { type: '국방예산·도입계획', score: 4, terms: ['budget', 'defense spending', 'funding', 'acquisition', 'procure', 'procurement', '예산', '증액', '도입 계획', '도입 논의', '도입 검토', '도입 추진', '소요'] },
  { type: '경쟁사동향', score: 4, terms: ['lockheed', 'dassault', 'saab', 'leonardo', 'airbus', 'turkish aerospace', 'hal tejas', '경쟁', '수주전'] },
  { type: 'G2G·외교협력', score: 3, terms: ['summit', 'mou', 'bilateral', 'cooperation', 'visit', '정상회담', '양자회담', '방한', '순방', '협력', '관세', 'fta', '경제협력'] }
];

// Deterministic 1:1 Article Importance Rubric (Guarantees score <-> badge label consistency across all items!)
export function computeArticleScore({ title = '', title_ko = '', track = 'A', target_platforms = [], competitors = [], has_korean_vip = false, is_defense_agenda = true }) {
  const txt = ` ${title} ${title_ko} `.toLowerCase();
  const isNegativeOrDispute = /(무관|취소|중단|적신호|반대했던|이상한)/.test(txt);

  // 5점: 직접 입찰·계약·주문·구매승인·최종선정 (단, FTA/취소/무관 기사는 제외)
  const isContractMilestone = !isNegativeOrDispute && (
    /\b(loa|rfp|rfi|fms|letter of offer|contract signed|signs deal|deal to buy|orders\s+\d+|ordered\s+\d+|selects|selected)\b/i.test(txt) ||
    /(계약 체결|도입 계약|수출 계약|본계약|1조.*계약|\d+대\s*(계약|추가 주문|낙점|주문)|추가 주문|구매 승인|판매 승인|무기 판매 승인|최종 관문|수주 확정|입찰 공고|제안요청서)/.test(txt)
  );
  if (isContractMilestone && track !== 'C') {
    return { signal_type: 'RFI/RFP·LOA', impact_score: 5 };
  }

  // Track C (VIP · G2G 외교)
  if (track === 'C') {
    if (!is_defense_agenda) return { signal_type: 'G2G·외교협력', impact_score: 2 };
    if (has_korean_vip) return { signal_type: 'G2G·외교협력', impact_score: 4 };
    return { signal_type: 'G2G·외교협력', impact_score: 3 };
  }

  // Track B (경쟁사 동향)
  if (track === 'B') {
    if (/(교체|대체기|개량|현대화|replace|replacement|upgrade|moderniz)/i.test(txt)) {
      return { signal_type: '노후기교체·현대화', impact_score: 4 };
    }
    if (/(출고|초도비행|비행 성공|도입 임박|도입 계획|제안|rollout|takes to skies|first flight|weeks away|pitch|offer)/i.test(txt)) {
      return { signal_type: '경쟁사동향', impact_score: 4 };
    }
    return { signal_type: '경쟁사동향', impact_score: 3 };
  }

  // Track A (자사기종 · 수출 동향)
  if (/(교체|퇴역|개량|현대화|세대교체|대체|replace|retire|upgrade|moderniz)/i.test(txt)) {
    return { signal_type: '노후기교체·현대화', impact_score: 4 };
  }
  if (/(예산|증액|도입 계획|도입 검토|도입 논의|도입 추진|소요|budget|funding|procure)/i.test(txt)) {
    return { signal_type: '국방예산·도입계획', impact_score: 4 };
  }
  const hasDirectKaiInTitle = /\b(fa-50|t-50|kf-21|boramae|kuh-1|kuh|surion|lah|miron|kai)\b|보라매|수리온|미르온/i.test(txt);
  if (hasDirectKaiInTitle) {
    return { signal_type: '시장동향', impact_score: 4 };
  }
  return { signal_type: '시장동향', impact_score: 3 };
}

export function detectCountries(text) {
  // Korean Homonym Sanitizer Gate: prevents "인도(delivery)" / "인도네시아" / "인도·태평양" -> IND,
  // "오만한" -> OMN, "도하 작전" -> QAT, etc.
  const sanitized = String(text || '')
    .replace(/인도네시아/g, ' IDN_SAFE ')
    .replace(/인도[·\-\s]?태평양/g, ' INDOPAC_SAFE ')
    .replace(/(?:실기체|1호기|\d+호기|양산기|공군|해병대|초도|최초|조기|신속|첫|물량|전투기|헬기|우크라에|공군에|한꺼번에|\d+대)\s*인도/g, ' DELIVERY_SAFE ')
    .replace(/인도(?:\s*(?:시작|완료|개시|확정|예정|가능|임박|착수|지연|속도|일정|물량|초도|까지|된|돼|받|해|하|앞두))/g, ' DELIVERY_SAFE ')
    .replace(/오만(?:한|함|방자|불손)/g, ' ')
    .replace(/도하\s*(?:작전|훈련|장비)/g, ' ');

  const lower = ` ${sanitized.toLowerCase()} `;
  const found = [];
  if (sanitized.includes('IDN_SAFE')) found.push('IDN');
  for (const [iso3, aliases] of Object.entries(COUNTRY_ALIASES)) {
    for (const alias of aliases) {
      // Short ascii terms require boundary check to avoid false positives
      if (/^[a-z0-9.\- ]+$/.test(alias) && alias.length <= 4) {
        const re = new RegExp(`(^|[^a-z])${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`, 'i');
        if (re.test(lower)) { found.push(iso3); break; }
      } else if (lower.includes(alias.toLowerCase())) {
        found.push(iso3);
        break;
      }
    }
  }
  return [...new Set(found)];
}

export function extractCompetitorsFromText(text = '') {
  const lower = ` ${String(text || '').toLowerCase()} `;
  return COMPETITOR_PLATFORMS
    .filter((c) => matchAny(lower, c.terms))
    .map((c) => c.name);
}

export function classifyArticleHeuristic(article, baselineByIso) {
  // 0. Hard Consumer / Lifestyle / Sports / Tourism / Civilian Crash & Rescue Exclusion Gate!
  if (isHardNonDefenseNoise(article)) return null;

  // Strip trailing publisher suffix (e.g. " - RFI", " - Reuters") so outlet acronyms never trigger rules
  const cleanTitle = (article.title || '').replace(/\s+[-|]\s+[^-|]{2,32}$/, '').trim();
  const srcEsc = String(article.source || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const cleanSnippet = srcEsc
    ? String(article.snippet || '').replace(new RegExp(srcEsc, 'gi'), ' ')
    : String(article.snippet || '');
  const fullText = `${cleanTitle} ${cleanSnippet}`;
  const lower = ` ${fullText.toLowerCase()} `;

  // Code Gate #1: Headline countries ALWAYS take precedence over snippet/publisher names (prevents "The Times of India" -> IND overriding "Bangladesh"!)
  const titleCountries = detectCountries(cleanTitle);
  const allCountries = titleCountries.length ? titleCountries : detectCountries(fullText);
  const primaryIso = allCountries.find((c) => c !== 'USA' && baselineByIso[c]) || allCountries.find((c) => baselineByIso[c]) || null;
  const baseline = primaryIso ? baselineByIso[primaryIso] : null;

  // 1. Detect KAI direct platforms (word-boundary safe: prevents "Hezbollah" -> "LAH"!)
  const directPlatforms = [];
  for (const [plat, terms] of Object.entries(KAI_DIRECT_TERMS)) {
    if (matchAny(lower, terms)) directPlatforms.push(plat);
  }
  const hasKaiOrg = matchAny(lower, KAI_ORG_TERMS);

  // 2. Detect Legacy Fleet triggers
  const inferredPlatforms = new Set(directPlatforms);
  for (const trig of LEGACY_TRIGGERS) {
    if (matchAny(lower, trig.terms)) {
      trig.platforms.forEach((p) => inferredPlatforms.add(p));
    }
  }

  // 3. Detect Competitors (track whether matched in headline vs snippet-only)
  const titleLower = ` ${cleanTitle.toLowerCase()} `;
  const matchedCompetitors = COMPETITOR_PLATFORMS.filter((c) => matchAny(lower, c.terms));
  const titleCompetitors = COMPETITOR_PLATFORMS.filter((c) => matchAny(titleLower, c.terms));
  matchedCompetitors.forEach((c) => c.kai_impact.forEach((p) => inferredPlatforms.add(p)));

  // 4. Detect VIP & Agenda type
  const hasKoreanVip = matchAny(lower, KOREAN_VIP_TERMS);
  const hasForeignVip = matchAny(lower, FOREIGN_VIP_TERMS);
  const isDefenseAgenda = matchAny(lower, DEFENSE_AGENDA_TERMS) || directPlatforms.length > 0 || matchedCompetitors.length > 0;
  const isVipEvent = (hasKoreanVip && hasForeignVip) || (article.feed_hint === 'vip_kr' && hasKoreanVip && primaryIso) || (article.feed_hint === 'vip_global' && hasForeignVip && primaryIso);

  // 4.5. Combat / Airstrike Noise Exclusion Gate & Aviation/Procurement Relevance Gate
  const isCombatNoise = matchAny(lower, COMBAT_NOISE_TERMS);
  const hasAviationCore = matchAny(lower, AVIATION_CORE_TERMS) ||
    directPlatforms.length > 0 ||
    titleCompetitors.length > 0 ||
    LEGACY_TRIGGERS.some((trig) => matchAny(lower, trig.terms));
  const hasProcurementContext = matchAny(lower, PROCUREMENT_CONTEXT_TERMS) || /\b(loa|rfp|rfi|fms)\b/i.test(cleanTitle);

  // Block pure combat/airstrike/casualty reports unless explicitly tied to KAI platforms, aircraft procurement/sales, or Korean VIP summit
  if (isCombatNoise && directPlatforms.length === 0 && !hasKaiOrg && !(hasAviationCore && hasProcurementContext) && !(hasKoreanVip && isVipEvent)) {
    return null;
  }

  // 5. Determine Track (A: KAI Direct & Aviation Demand | B: Competitor Aircraft | C: VIP & G2G Diplomacy)
  const hasHeadlineDirectKai = Object.values(KAI_DIRECT_TERMS).some((terms) => matchAny(titleLower, terms));
  const hasHeadlineVip = /(정상회담|대통령|총리|국방장관|국방부 장관|외교장관|방사청장|방위사업청장|참모총장|summit|defense minister|defence minister|air force chief)/i.test(titleLower);

  let track = 'A';
  let vipSubtype = null;
  if (hasHeadlineVip && !hasHeadlineDirectKai && !titleCompetitors.length && (hasKoreanVip || primaryIso)) {
    track = 'C';
    vipSubtype = isDefenseAgenda ? '방산·안보 의제' : '비방산(경제·정상외교)';
  } else if (isVipEvent && (!isDefenseAgenda || article.feed_hint === 'vip_kr' || (hasKoreanVip && !matchedCompetitors.length && !directPlatforms.length))) {
    track = 'C';
    vipSubtype = isDefenseAgenda ? '방산·안보 의제' : '비방산(경제·정상외교)';
  } else if (matchedCompetitors.length > 0 && directPlatforms.length === 0 && !hasKaiOrg) {
    track = 'B';
  } else if (isVipEvent && primaryIso && !directPlatforms.length && !matchedCompetitors.length) {
    track = 'C';
    vipSubtype = isDefenseAgenda ? '방산·안보 의제' : '비방산(경제·정상외교)';
  }

  // Filter out pure non-defense domestic noise AND enforce Target Country + Korea/Aviation Relevance Gate for Track C VIP!
  if (!isDefenseAgenda && !(track === 'C' && hasKoreanVip && primaryIso)) {
    return null;
  }
  if (track === 'C') {
    if (!primaryIso) return null;
    // Foreign-only VIP without Korean involvement MUST explicitly concern aviation/air-force modernization or arms procurement!
    if (!hasKoreanVip && !hasAviationCore && !/(공군\s*현대화|무기체계\s*도입|방산\s*협력|무기\s*도입|방산\s*계약|air\s*force|fighter|helicopter|arms\s+deal|defense\s+procurement)/i.test(titleLower)) {
      return null;
    }
  }

  // Aviation & Export Relevance Gate for Track A and Track B:
  // - Track A MUST have direct KAI/DAPA mention OR concrete aircraft/legacy-fleet signal (NEVER paste country baseline FA-50 onto generic PR/seminar news!)
  // - Track B must mention competitor in the headline OR pair snippet competitor mention with explicit procurement/program context
  if (track === 'A' && directPlatforms.length === 0 && !hasKaiOrg) {
    if (!hasAviationCore || !hasProcurementContext) return null;
    if (inferredPlatforms.size === 0) return null;
  }
  if (track === 'B') {
    if (titleCompetitors.length === 0 && !hasProcurementContext) return null;
    if (isCombatNoise && !hasProcurementContext) return null;
  }

  // Country baseline platform fallback is ONLY allowed for Track C (VIP/G2G context), NEVER forced onto Track A!
  if (track === 'C' && inferredPlatforms.size === 0 && baseline?.target_platforms) {
    baseline.target_platforms.slice(0, 2).forEach((p) => inferredPlatforms.add(p));
  }

  // 6. Signal type & impact score (Deterministic 1:1 Rubric — zero arbitrary mismatch!)
  const scored = computeArticleScore({
    title: cleanTitle,
    track,
    target_platforms: [...inferredPlatforms],
    competitors: matchedCompetitors.map((c) => c.name),
    has_korean_vip: hasKoreanVip,
    is_defense_agenda: isDefenseAgenda
  });
  let signalType = scored.signal_type;
  let impactScore = scored.impact_score;

  // 7. Polarity & Ultra-Concise KAI Strategic Implication (1-line executive style!)
  let polarity = '중립';
  let kaiImplication = '';
  let fleetBridge = '';

  const cName = baseline ? baseline.name_ko : (primaryIso || '글로벌');
  const mainFleet = baseline?.fleets?.[0];
  const fleetAge = mainFleet ? (new Date().getFullYear() - mainFleet.delivery_year) : null;
  const shortFleet = mainFleet
    ? `${mainFleet.model.split('/')[0].trim()} 외 ${mainFleet.count}대(${fleetAge}년) → ${(mainFleet.replacement_kai || []).slice(0, 2).join('·')}`
    : '';

  if (track === 'C') {
    polarity = hasKoreanVip ? '기회' : '주시';
    if (!isDefenseAgenda) {
      kaiImplication = hasKoreanVip
        ? `한-${cName} 정상·고위급 외교 접점 — 후속 교류 시 G2G 항공·방산 의제화 기회`
        : `${cName} 외교·통상 지형 변화 — 중장기 방산 협력 여건 주시`;
      fleetBridge = shortFleet;
    } else {
      kaiImplication = hasKoreanVip
        ? `한-${cName} 최고위급 방산·안보 접촉 — ${(baseline?.target_platforms || ['KAI']).slice(0, 2).join('·')} 항공 협력 의제화 여건 점검`
        : `${cName} 국방 수뇌부 대외 행보 — 경쟁국 계약·협력 변수 점검`;
      fleetBridge = shortFleet;
    }
  } else if (track === 'B') {
    const comp = matchedCompetitors[0];
    polarity = comp.verdict.includes('파생기회') ? '혼재' : '위협';
    kaiImplication = comp.verdict.includes('파생기회')
      ? `${comp.name} 동향(${comp.verdict}) — 하이엔드 경쟁 속 전환훈련·보완수요 점검`
      : `${comp.name} 직접 경쟁 위협 — 납기·단가·현지화 차별화 대응 필요`;
    fleetBridge = shortFleet;
  } else {
    polarity = directPlatforms.length > 0 || signalType === '노후기교체·현대화' || signalType === 'RFI/RFP·LOA' ? '기회' : '중립';
    const plats = [...inferredPlatforms].slice(0, 2).join('·') || '항공기';
    kaiImplication = directPlatforms.length > 0
      ? `${cName} ${plats} 핵심 진행 동향(${signalType}) — 후속 액션 점검`
      : `${cName} ${signalType} 시그널 포착 — ${plats} 잠재 수요 연결 검토`;
    fleetBridge = shortFleet;
  }

  return {
    id: `${(article.published_at || '').slice(0, 10)}_${Buffer.from(article.title).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}`,
    title: cleanTitle,
    url: article.url,
    source: article.source,
    lang: article.lang,
    published_at: article.published_at,
    track, // 'A' | 'B' | 'C'
    vip_subtype: vipSubtype, // null | '방산·안보 의제' | '비방산(경제·정상외교)'
    vip_roles: track === 'C' ? detectVipRoles(fullText) : [],
    has_korean_vip: hasKoreanVip,
    is_defense_agenda: isDefenseAgenda,
    country_iso3: primaryIso,
    country_name_ko: cName,
    continent: baseline?.continent || 'Global',
    target_platforms: [...inferredPlatforms].slice(0, 3),
    competitors: matchedCompetitors.map((c) => c.name).slice(0, 2),
    signal_type: signalType,
    polarity,
    impact_score: impactScore,
    summary_ko: '',
    kai_implication: kaiImplication,
    fleet_bridge: fleetBridge
  };
}
