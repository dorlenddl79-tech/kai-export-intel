// Zero-dependency RSS / Atom XML parser & text sanitizer (ESM, Node 20+)

const ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' '
};

export function decodeHtml(str = '') {
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    // Decode HTML entities FIRST so encoded tags (&lt;a href=...&gt;) from Google News RSS are stripped cleanly
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (m) => ENTITIES[m] || m)
    .replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (m) => ENTITIES[m] || m)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  return m ? m[1] : '';
}

function extractLink(block) {
  const std = extractTag(block, 'link');
  if (std && /^https?:\/\//i.test(decodeHtml(std))) return decodeHtml(std);
  const href = block.match(/<link[^>]+href=["']([^"']+)["']/i);
  if (href) return decodeHtml(href[1]);
  const guid = decodeHtml(extractTag(block, 'guid'));
  if (/^https?:\/\//i.test(guid)) return guid;
  return '';
}

export function parseRssXml(xml, feedMeta = {}) {
  const items = [];
  const itemMatches = xml.match(/<(item|entry)(?:\s[^>]*)?>[\s\S]*?<\/\1>/gi) || [];

  for (const raw of itemMatches) {
    const title = decodeHtml(extractTag(raw, 'title'));
    const link = extractLink(raw);
    const description = decodeHtml(
      extractTag(raw, 'description') ||
      extractTag(raw, 'summary') ||
      extractTag(raw, 'content')
    ).slice(0, 600);
    const pubRaw = decodeHtml(
      extractTag(raw, 'pubDate') ||
      extractTag(raw, 'published') ||
      extractTag(raw, 'updated') ||
      extractTag(raw, 'dc:date')
    );
    const sourceTag = decodeHtml(extractTag(raw, 'source'));

    if (!title || !link) continue;

    let pubIso = new Date().toISOString();
    if (pubRaw) {
      const parsed = Date.parse(pubRaw);
      if (!Number.isNaN(parsed)) pubIso = new Date(parsed).toISOString();
    }

    items.push({
      title,
      url: link,
      snippet: description,
      published_at: pubIso,
      source: sourceTag || feedMeta.source || 'Open RSS',
      lang: feedMeta.lang || 'en',
      feed_hint: feedMeta.hint || 'general'
    });
  }
  return items;
}

export function dedupeArticles(articles) {
  const seenUrls = new Set();
  const seenTitles = new Set();
  const out = [];

  for (const a of articles) {
    const normUrl = (a.url || '').split('?')[0].toLowerCase().trim();
    const normTitle = (a.title || '')
      .toLowerCase()
      .replace(/\s+-\s+[^-]+$/, '') // strip trailing publisher from Google News titles
      .replace(/[^a-z0-9가-힣]+/g, '')
      .slice(0, 64);

    if (!normTitle || normTitle.length < 6) continue;
    if (seenUrls.has(normUrl) || seenTitles.has(normTitle)) continue;

    seenUrls.add(normUrl);
    seenTitles.add(normTitle);
    out.push(a);
  }
  return out;
}
