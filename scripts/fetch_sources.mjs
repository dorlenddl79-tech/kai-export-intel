// 100% Free Multi-Source Defense & VIP News Fetcher (RSS + Google News RSS + optional Naver News API)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRssXml, dedupeArticles } from './lib/rss_parser.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAW_CACHE_PATH = path.resolve(__dirname, '../data/_raw_fetched.json');

const FEEDS = [
  // 1. Direct Global Defense Media RSS (Free, Official)
  { source: 'Defense News (Air)', lang: 'en', hint: 'defense', url: 'https://www.defensenews.com/arc/outboundfeeds/rss/category/air/?outputType=xml' },
  { source: 'Breaking Defense', lang: 'en', hint: 'defense', url: 'https://breakingdefense.com/feed/' },
  { source: 'Airforce Technology', lang: 'en', hint: 'defense', url: 'https://www.airforce-technology.com/feed/' },
  { source: 'Naval News', lang: 'en', hint: 'defense', url: 'https://www.navalnews.com/feed/' },
  { source: 'Army Recognition', lang: 'en', hint: 'defense', url: 'https://www.armyrecognition.com/index.php?option=com_obrss&task=feed&id=1:defense-news&format=feed' },

  // 2. Google News EN RSS — KAI 4 Platforms Direct
  {
    source: 'Google News EN (KAI)',
    lang: 'en',
    hint: 'kai_direct',
    url: 'https://news.google.com/rss/search?q=' + encodeURIComponent('("FA-50" OR "KF-21" OR "Surion" OR "Korea Aerospace Industries" OR "LAH helicopter") -"Air Force 1" -Nike -sneaker when:14d') + '&hl=en-US&gl=US&ceid=US:en'
  },
  // 3. Google News EN RSS — Competitor Fighters & Trainers (F-35, Rafale, Gripen, M-346, Hurjet, KAAN, Tejas, JF-17)
  {
    source: 'Google News EN (Competitors)',
    lang: 'en',
    hint: 'competitor',
    url: 'https://news.google.com/rss/search?q=' + encodeURIComponent('("F-35A" OR "Rafale" OR "Gripen" OR "M-346" OR "Hurjet" OR "KAAN" OR "Tejas" OR "JF-17") (deal OR contract OR LOA OR order OR fighter OR tender) when:14d') + '&hl=en-US&gl=US&ceid=US:en'
  },
  // 4. Google News EN RSS — Military & Firefighting/Parapublic Helicopter + Aging Fighter Replacement Procurement
  {
    source: 'Google News EN (Procurement)',
    lang: 'en',
    hint: 'procurement',
    url: 'https://news.google.com/rss/search?q=' + encodeURIComponent('("fighter jet" OR "attack helicopter" OR "utility helicopter" OR "firefighting helicopter" OR "jet trainer") (replace OR replacement OR RFI OR RFP OR procurement OR tender OR contract) -"Air Force 1" -Nike -tour -crash -rescue when:14d') + '&hl=en-US&gl=US&ceid=US:en'
  },
  // 4b. Google News EN RSS — Firefighting / Parapublic / Police / SAR Helicopter Bids (KUH Surion Market!)
  {
    source: 'Google News EN (KUH Firefighting·Parapublic)',
    lang: 'en',
    hint: 'procurement',
    url: 'https://news.google.com/rss/search?q=' + encodeURIComponent('("firefighting helicopter" OR "Firehawk" OR "AW139" OR "H225" OR "Ka-32 replacement" OR "Surion") (order OR contract OR tender OR delivery OR procure OR fleet) -tour -crash -rescue when:21d') + '&hl=en-US&gl=US&ceid=US:en'
  },
  // 5. Google News EN RSS — Target Country VIP & Defense Minister Visits
  {
    source: 'Google News EN (Global VIP)',
    lang: 'en',
    hint: 'vip_global',
    url: 'https://news.google.com/rss/search?q=' + encodeURIComponent('("defense minister" OR "air force chief" OR "president") ("Saudi Arabia" OR "Poland" OR "Philippines" OR "Malaysia" OR "Peru" OR "Colombia" OR "Egypt" OR "UAE" OR "Iraq" OR "Morocco") (fighter OR helicopter OR defense OR aviation) -"Air Force 1" -Nike -soccer -crash when:14d') + '&hl=en-US&gl=US&ceid=US:en'
  },
  // 6. Google News KR RSS — KAI & K-Defense Export News (Including KUH Firefighting/Parapublic Helicopters; Exclude Ships/Tanks/Subs!)
  {
    source: 'Google News KR (KAI·방산)',
    lang: 'ko',
    hint: 'kai_direct',
    url: 'https://news.google.com/rss/search?q=' + encodeURIComponent('(KAI OR "한국항공우주" OR "FA-50" OR "KF-21" OR "수리온" OR "미르온" OR "LAH" OR "소방헬기" OR "산림헬기") (수출 OR 계약 OR 방산 OR 도입 OR 입찰 OR 비행) -잠수함 -전차 -자주포 -천무 -함정 when:14d') + '&hl=ko&gl=KR&ceid=KR:ko'
  },
  // 7. Google News KR RSS — Korean VIP ↔ Export Target Country VIP (Strict Aviation/Defense; Exclude Submarines/Tanks/Tariff Gossip!)
  {
    source: 'Google News KR (VIP 미주·유럽)',
    lang: 'ko',
    hint: 'vip_kr',
    url: 'https://news.google.com/rss/search?q=' + encodeURIComponent('("정상회담" OR "대통령" OR "국방장관" OR "방사청장") ("폴란드" OR "페루" OR "콜롬비아" OR "멕시코" OR "캐나다" OR "루마니아" OR "스페인" OR "슬로바키아") (방산 OR 전투기 OR 헬기 OR 국방협력 OR 회담 OR MOU) -잠수함 -전차 -자주포 -천무 -천궁 -조선소 -소고기 -하이힐 -암살 when:21d') + '&hl=ko&gl=KR&ceid=KR:ko'
  },
  {
    source: 'Google News KR (VIP 중동·아태)',
    lang: 'ko',
    hint: 'vip_kr',
    url: 'https://news.google.com/rss/search?q=' + encodeURIComponent('("정상회담" OR "대통령" OR "국방장관" OR "방사청장" OR "외교장관") ("사우디" OR "UAE" OR "필리핀" OR "말레이시아" OR "인도네시아" OR "이집트" OR "베트남" OR "호주" OR "태국" OR "모로코") (방산 OR 전투기 OR 헬기 OR 국방협력 OR 회담 OR MOU) -잠수함 -전차 -자주포 -천무 -천궁 -해성 -쿠데타 -면직 -병풍 when:21d') + '&hl=ko&gl=KR&ceid=KR:ko'
  }
];

async function fetchSingleFeed(feed) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; KAI-Export-Intel/1.0)',
        'Accept': 'application/rss+xml, application/xml, text/xml, */*'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const items = parseRssXml(xml, feed).slice(0, 25);
    return { ok: true, source: feed.source, items };
  } catch (err) {
    return { ok: false, source: feed.source, error: err.message, items: [] };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchNaverOptional() {
  const cid = process.env.NAVER_CLIENT_ID;
  const csec = process.env.NAVER_CLIENT_SECRET;
  if (!cid || !csec) return [];
  const queries = ['KAI FA-50 KF-21 수리온 수출', '정상회담 국방장관 방산 멕시코 폴란드 사우디 페루 필리핀'];
  const out = [];
  for (const q of queries) {
    try {
      const r = await fetch(`https://openapi.naver.com/v1/search/news.json?query=${encodeURIComponent(q)}&display=20&sort=date`, {
        headers: { 'X-Naver-Client-Id': cid, 'X-Naver-Client-Secret': csec }
      });
      if (!r.ok) continue;
      const j = await r.json();
      for (const it of (j.items || [])) {
        out.push({
          title: (it.title || '').replace(/<[^>]+>/g, ''),
          url: it.originallink || it.link,
          snippet: (it.description || '').replace(/<[^>]+>/g, ''),
          published_at: it.pubDate ? new Date(it.pubDate).toISOString() : new Date().toISOString(),
          source: 'Naver News API',
          lang: 'ko',
          feed_hint: q.includes('정상회담') ? 'vip_kr' : 'kai_direct'
        });
      }
    } catch { /* skip */ }
  }
  return out;
}

export async function fetchAllSources() {
  console.log(`[Fetch] Polling ${FEEDS.length} free OSINT RSS feeds...`);
  const results = await Promise.all(FEEDS.map(fetchSingleFeed));
  const naverItems = await fetchNaverOptional();

  let all = [...naverItems];
  const stats = [];
  for (const r of results) {
    stats.push({ source: r.source, ok: r.ok, count: r.items.length, error: r.error || null });
    if (r.ok) all.push(...r.items);
  }

  // Keep articles from last 21 days to ensure fresh daily intelligence
  const cutoffMs = Date.now() - 21 * 24 * 60 * 60 * 1000;
  all = all.filter((a) => {
    const t = Date.parse(a.published_at);
    return Number.isNaN(t) || t >= cutoffMs;
  });

  // Sort newest first & deduplicate
  all.sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
  const deduped = dedupeArticles(all);

  const payload = {
    fetched_at: new Date().toISOString(),
    total_raw: all.length,
    total_deduped: deduped.length,
    feed_stats: stats,
    articles: deduped
  };
  fs.writeFileSync(RAW_CACHE_PATH, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`[Fetch] Done: ${deduped.length} unique articles (${stats.filter((s) => s.ok).length}/${stats.length} feeds OK).`);
  return payload;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fetchAllSources().catch((err) => {
    console.error('[Fetch] Error:', err);
    process.exit(1);
  });
}
