// Automated Official Free OSINT Fleet Synchronizer v2.2 (Multi-Branch Air Force + Army/Naval Aviation)
// Source: Official Wikimedia MediaWiki Batch API -> National Air Force & Army Aviation Active Inventory Tables
//         (citing FlightGlobal World Air Forces 2025/2026/2027 & Official MoD Public Releases)
// Updates exact active aircraft counts, verified citations, matched raw breakdown, source URLs, and sync timestamps.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASELINE_PATH = path.resolve(__dirname, '../data/fleet_baseline.json');

// Multi-branch mapping: ONLY genuinely distinct branches in primary (Air Force + Army/Naval Aviation)
export const COUNTRY_WIKI_PAGES = {
  POL: { primary: ['Polish Air Force', 'Polish Land Forces'] },
  PHL: { primary: ['Philippine Air Force'], fallback: ['List of equipment of the Philippine Air Force'] },
  MYS: { primary: ['List of equipment of the Royal Malaysian Air Force', 'Malaysian Army Aviation'] },
  IDN: { primary: ['List of equipment of the Indonesian Air Force', 'List of equipment of the Indonesian Army'] },
  THA: { primary: ['List of equipment of the Royal Thai Air Force', 'List of equipment of the Royal Thai Army'] },
  VNM: { primary: ["List of equipment of the Vietnam People's Air Force"] },
  SAU: { primary: ['Royal Saudi Air Force', 'Royal Saudi Land Forces Aviation Command', 'Royal Saudi Naval Forces'] },
  ARE: { primary: ['United Arab Emirates Air Force'] },
  EGY: { primary: ['Egyptian Air Force'], fallback: ['List of aircraft of the Egyptian Air Force'] },
  IRQ: { primary: ['Iraqi Air Force', 'Iraqi Army Aviation Command'] },
  MAR: { primary: ['Royal Moroccan Air Force'] },
  QAT: { primary: ['Qatar Emiri Air Force'] },
  KWT: { primary: ['Kuwait Air Force'] },
  OMN: { primary: ['Royal Air Force of Oman'] },
  JOR: { primary: ['Royal Jordanian Air Force'] },
  PER: { primary: ['Peruvian Air Force', 'List of equipment of the Peruvian Army'] },
  COL: { primary: ['Colombian Aerospace Force', 'Colombian National Army'] },
  MEX: { primary: ['Mexican Air Force', 'Mexican Navy'] },
  BRA: { primary: ['List of active Brazilian military aircraft'] },
  CHL: { primary: ['Chilean Air Force', 'List of current equipment of the Chilean Army'] },
  ARG: { primary: ['List of active Argentine military aircraft'], fallback: ['Argentine Air Force'] },
  ECU: { primary: ['Ecuadorian Air Force', 'List of equipment of the Ecuadorian Armed Forces'] },
  SVK: { primary: ['Slovak Air Force'] },
  ROU: { primary: ['Romanian Air Force'] },
  BGR: { primary: ['Bulgarian Air Force'] },
  HRV: { primary: ['Croatian Air Force'] },
  ESP: { primary: ['List of active Spanish military aircraft'] },
  GBR: { primary: ['List of active United Kingdom military aircraft'] },
  GRC: { primary: ['Hellenic Air Force', 'List of equipment of the Hellenic Army'] },
  CZE: { primary: ['Czech Air Force'] },
  HUN: { primary: ['Hungarian Air Force'] },
  FIN: { primary: ['Finnish Air Force'] },
  NGA: { primary: ['List of equipment of the Nigerian Air Force'] },
  SEN: { primary: ['Senegalese Air Force'] },
  KEN: { primary: ['Kenya Air Force'] },
  BWA: { primary: ['Botswana Defence Force Air Wing'] },
  ZAF: { primary: ['List of aircraft of the South African Air Force'] },
  IND: { primary: ['List of active Indian military aircraft'] },
  BGD: { primary: ['List of active Bangladesh military aircraft'], fallback: ['Bangladesh Air Force'] },
  USA: { primary: ['List of active United States military aircraft'] },
  CAN: { primary: ['List of active Canadian military aircraft'] },
  AUS: { primary: ['List of current Royal Australian Air Force aircraft'] },
  NZL: { primary: ['Royal New Zealand Air Force'] },
  TUR: { primary: ['List of active aircraft of the Turkish Air Force'] },
  SGP: { primary: ['Republic of Singapore Air Force'] },
  PRT: { primary: ['Portuguese Air Force'] },
  AUT: { primary: ['Austrian Air Force'] },
  UZB: { primary: ['Uzbekistan Air and Air Defence Forces'] }
};

function stripWikiRefsAndComments(raw = '') {
  return String(raw)
    .replace(/<!--[\s\S]*?-->/g, '')
    // CRITICAL ORDER: Strip self-closing <ref ... /> FIRST so it NEVER swallows rows until a later </ref>!
    .replace(/<ref\b[^>]*\/\s*>/gi, '')
    .replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi, '')
    .replace(/\{\{efn[\s\S]*?\}\}/gi, '')
    .replace(/\{\{cite[\s\S]*?\}\}/gi, '')
    .replace(/\{\{sfn[\s\S]*?\}\}/gi, '')
    .replace(/\{\{cn(?:\|[^}]*)?\}\}/gi, '');
}

function cleanWikiCell(raw = '') {
  return stripWikiRefsAndComments(raw)
    .replace(/\{\{abbr\|([^|}]+)[^}]*\}\}/gi, '$1')
    .replace(/\{\{flag(?:u|country|icon)?\|([^|}]+)[^}]*\}\}/gi, '$1')
    .replace(/\{\{[^}]*\}\}/g, ' ')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/<br\s*\/?>/gi, ' / ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/'''|''/g, '')
    .replace(/\]\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseActiveCount(cellText = '') {
  if (!cellText) return null;
  if (/\b(pcs|missiles?|bombs?|rockets?|rounds?|pods?|batteries|launchers?|radars?)\b/i.test(cellText)) return null;

  const primary = cellText
    .replace(/\([^)]*order[^)]*\)/gi, '')
    .replace(/\+\s*\d+\s*on\s*order/gi, '')
    .replace(/\b\d+\s*on\s*order\b/gi, '')
    .replace(/,/g, '')
    .trim();

  // Handle explicit combined totals like "Bell 212 + Bell 412 total 13"
  const totalMatch = primary.match(/\btotal\s*(?:of\s*)?[:~≈]?\s*(\d{1,4})\b/i);
  if (totalMatch) {
    const n = Number(totalMatch[1]);
    if (n >= 0 && n < 1800) return n;
  }

  const nums = [...primary.matchAll(/\b(\d{1,4})\b/g)]
    .map((m) => Number(m[1]))
    .filter((n) => n >= 0 && n < 1800);

  if (!nums.length) return null;
  if (/^\s*\d+\s*[-–]\s*\d+/.test(primary) && nums.length >= 2) {
    return Math.round((nums[0] + nums[1]) / 2);
  }
  return nums[0];
}

function normKey(s = '') {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const VALID_CELL_ATTR_RE = /^\s*(?:(?:style|class|rowspan|colspan|align|valign|width|scope|bgcolor|data-[a-z-]+)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s|]+)\s*)+$/i;

function splitCellAttrAndVal(cellRaw) {
  const pipePos = cellRaw.indexOf('|');
  if (pipePos > 0) {
    const maybeAttr = cellRaw.slice(0, pipePos);
    if (!maybeAttr.includes('[[') && !maybeAttr.includes('{{') && !maybeAttr.includes('<') && VALID_CELL_ATTR_RE.test(maybeAttr)) {
      return { attr: maybeAttr, val: cellRaw.slice(pipePos + 1) };
    }
  }
  return { attr: '', val: cellRaw };
}

function extractHeaderCells(lines, prefixChar) {
  const cells = [];
  const sep = prefixChar === '!' ? '!!' : '||';
  for (const ln of lines) {
    const parts = ln.replace(new RegExp(`^\\s*\\${prefixChar}`), '').split(sep);
    for (const p of parts) {
      const { val } = splitCellAttrAndVal(p);
      cells.push(cleanWikiCell(val));
    }
  }
  return cells;
}

// Parse both standard {| class="wikitable" |} AND {{avilisthead|mil-current}} tables!
function parseFleetTables(wikitext = '', pageTitle = '') {
  const wafMatch = wikitext.match(/World Air Forces 202[4567]/i);
  const wafCitation = wafMatch ? `FlightGlobal ${wafMatch[0]}` : 'Official Air Force Inventory (OSINT)';

  // Strip ONLY Retired / Former / Historical section blocks (up to next same-level heading) so Equipment sections after History are preserved!
  const activeWiki = wikitext.replace(
    /\n(==+)\s*(?:Retired|Former|Historical|Decommissioned|Withdrawn|Past|Previously\s+operated|Aircraft\s+retired|Historic)\b[^\n]*[\s\S]*?(?=\n==[^=]|$)/gi,
    '\n'
  );

  // 1) Expand {{avilisthead|mil-current}} BEFORE stripping refs
  const normalizedWiki = activeWiki.replace(
    /\{\{avilisthead\|mil-current[^}]*\}\}/gi,
    '{| class="wikitable"\n! Aircraft\n! Origin\n! Propulsion\n! Type\n! Intro\n! In service\n! Total\n! Notes'
  );

  const tables = [...normalizedWiki.matchAll(/\{\|[\s\S]*?\|\}/g)].map((m) => m[0]);
  const parsedRows = [];

  for (const rawTb of tables) {
    // CRITICAL FIX: Strip <ref>...</ref> and {{cite...}} BEFORE splitting rows/cells so pipes inside citations NEVER shift columns!
    const tb = stripWikiRefsAndComments(rawTb);
    const headSnippet = tb.slice(0, 500);

    // Skip historical, retired, munitions/weapons, and commander tables (check caption/header area only)
    if (/PZL P\.11|Supermarine Spitfire|Messerschmitt|Retired aircraft|Former aircraft|Historical|1991|World War|Cold War|Decommissioned|Losses|Term of office|Took office|Left office|Air-to-Air Missile|rocket pod|cannon pod|Munitions|Armament|Ordnance|Surveillance Unmanned|\|\+[^\n]*(?:Air defen[cs]e|Surface-to-air|Missile|Radar)/i.test(headSnippet)) {
      continue;
    }
    if (!/(In service|Active|Quantity|Number|Total|Inventory)/i.test(tb.slice(0, 1400))) continue;
    if (!/(Aircraft|Model|Type|Name|Helicopter|Fighter|Trainer|Equipment)/i.test(tb.slice(0, 1400))) continue;

    const trBlocks = tb.split(/\n\|-/);
    let colAircraft = -1;
    let colVariant = -1;
    let colCount = -1;
    let headerBlockIdx = -1;

    // 1) Try standard '!' header lines
    for (let bi = 0; bi < trBlocks.length; bi++) {
      const blk = trBlocks[bi];
      const hdrLines = blk.split('\n').filter((l) => l.trim().startsWith('!'));
      if (!hdrLines.length) continue;
      if (hdrLines.length === 1 && /colspan\s*=/i.test(hdrLines[0])) continue;

      const hdrCells = extractHeaderCells(hdrLines, '!');
      // Reject weapons tables ("Type | Origin | Role | Aircraft | Quantity") or squadron tables ("Squadron | Aircraft")
      const idxAircraft = hdrCells.findIndex((h) => /^(aircraft|model|name|equipment|helicopter)$/i.test(h));
      const idxType = hdrCells.findIndex((h) => /^(type|weapon|munitions?|squadron|unit)$/i.test(h));
      if (idxAircraft >= 2 && idxType === 0) {
        colCount = -1;
        break;
      }

      hdrCells.forEach((h, idx) => {
        if (/^(aircraft|model|name|equipment|helicopter)$/i.test(h) && colAircraft === -1) colAircraft = idx;
        if (/(variant|version|type|role)/i.test(h) && colVariant === -1 && idx !== colAircraft) colVariant = idx;
        if (/(in service|active|quantity|number|inventory|total)/i.test(h) && colCount === -1) colCount = idx;
      });
      if (colAircraft === -1) colAircraft = 0;
      if (colCount !== -1) {
        headerBlockIdx = bi;
        break;
      }
    }

    // 2) Fallback: '|' header row (e.g., Croatian Air Force)
    if (colCount === -1) {
      for (let bi = 0; bi < Math.min(3, trBlocks.length); bi++) {
        const pipeLines = trBlocks[bi].split('\n').filter((l) => {
          const s = l.trim();
          return s.startsWith('|') && !s.startsWith('|}') && !s.startsWith('|+') && !s.startsWith('|-');
        });
        if (pipeLines.length < 3) continue;
        const hdrCells = extractHeaderCells(pipeLines, '|');
        const hasA = hdrCells.some((h) => /^(aircraft|model|name|equipment|helicopter)$/i.test(h));
        const hasC = hdrCells.some((h) => /(in service|active|quantity|number|inventory|total)/i.test(h));
        if (hasA && hasC) {
          hdrCells.forEach((h, idx) => {
            if (/^(aircraft|model|name|equipment|helicopter)$/i.test(h) && colAircraft === -1) colAircraft = idx;
            if (/(variant|version|type|role)/i.test(h) && colVariant === -1 && idx !== colAircraft) colVariant = idx;
            if (/(in service|active|quantity|number|inventory|total)/i.test(h) && colCount === -1) colCount = idx;
          });
          headerBlockIdx = bi;
          break;
        }
      }
    }

    if (colCount === -1) continue;

    let spanCarry = [];
    for (let bi = headerBlockIdx + 1; bi < trBlocks.length; bi++) {
      const blk = trBlocks[bi];
      const dataLines = blk.split('\n').filter((l) => {
        const s = l.trim();
        return s.startsWith('|') && !s.startsWith('|}') && !s.startsWith('|+') && !s.startsWith('|-');
      });
      if (!dataLines.length) continue;

      const rowTokens = [];
      for (const ln of dataLines) {
        const parts = ln.replace(/^\s*\|/, '').split('||');
        for (const p of parts) {
          const { attr, val } = splitCellAttrAndVal(p);
          const rs = Number((attr.match(/rowspan\s*=\s*["']?(\d+)/i) || [])[1] || 1);
          const cs = Number((attr.match(/colspan\s*=\s*["']?(\d+)/i) || [])[1] || 1);
          rowTokens.push({ text: cleanWikiCell(val), rs, cs });
        }
      }
      if (!rowTokens.length) continue;

      const aligned = [];
      let tIdx = 0;
      for (let col = 0; col < 12; col++) {
        if (spanCarry[col] && spanCarry[col].rem > 0) {
          aligned[col] = spanCarry[col].text;
          spanCarry[col].rem--;
        } else if (tIdx < rowTokens.length) {
          const tok = rowTokens[tIdx++];
          for (let c = 0; c < tok.cs && col + c < 12; c++) {
            aligned[col + c] = tok.text;
            if (tok.rs > 1) {
              // Never carry a merged count cell down into subsequent rows
              spanCarry[col + c] = {
                text: (col + c) === colCount ? '' : tok.text,
                rem: tok.rs - 1
              };
            }
          }
          col += tok.cs - 1;
        }
      }

      const aircraftName = (aligned[colAircraft] || '').trim();
      const variantName = colVariant >= 0 ? (aligned[colVariant] || '').trim() : '';
      const countCell = aligned[colCount] || '';

      const cnt = parseActiveCount(countCell);
      if (aircraftName && cnt !== null && cnt > 0) {
        const dupKey = `${normKey(aircraftName)}|${normKey(variantName)}|${cnt}`;
        if (!parsedRows.some((r) => `${normKey(r.aircraft)}|${normKey(r.variant)}|${r.count}` === dupKey)) {
          parsedRows.push({
            aircraft: aircraftName,
            variant: variantName,
            combined: `${aircraftName} ${variantName}`.trim(),
            count: cnt,
            sourcePage: pageTitle
          });
        }
      }
    }
  }

  return { wafCitation, rows: parsedRows };
}

function extractModelTokens(modelStr = '') {
  const tokens = [];
  const patterns = [
    /\b(f\/?a-?18[a-z0-9/]*|f-?16[a-z0-9/]*|f-?15[a-z0-9/]*|sf-?5[a-z]*|cf-?5[a-z]*|f-?5[a-z0-9/]*|f-?4[a-z0-9/]*|f-?35[a-z0-9/]*|fa-?50[a-z0-9/]*|t-?50[a-z0-9/]*|t-?45|t-?38|t-?6|t-?37)\b/gi,
    /\b(mig-?29|mig-?21|su-?30[a-z]*|su-?27|su-?25|su-?24|su-?22[a-z0-9]*|su-?7|j-?7|f-?7[a-z]*|jf-?17|k-?8[a-z]*|l-?39[a-z]*|l-?159|l-?15|m-?346|mb-?339|m-?345|a-?37[a-z]*|a-?36|a-?29|a-?4[a-z]*|amx|ia-?63|iar-?99|pampa|kt-?1|ka-?1[a-z]*|pc-?21|pc-?9[a-z]*|pc-?7|ct-?155)\b/gi,
    /\b(tornado|typhoon|eurofighter|rafale|gripen|jas-?\s*39|mirage\s*2000|mirage\s*f1|mirage\s*iii|kfir|cheetah|jaguar|alpha\s*jet|hawk|saab\s*105|casa\s*c-?101|c-?101|siai|sf-?260|tucano|super\s*tucano)\b/gi,
    /\b(uh-?1[a-z]*|huey|ab-?205|uh-?60|s-?70[a-z]*|black\s*hawk|bell\s*412|bell\s*212|bell\s*205|bell\s*206|bell\s*407|ch-?146|griffon|mi-?8|mi-?171[a-z]*|mi-?17[a-z]*|mi-?24|mi-?35[a-z]*|mi-?2|iar-?330|nas-?332|oryx|super\s*puma|puma|sa\s*330|sa\s*332|as\s*332|as\s*532|as\s*365|as\s*565|as\s*550|h145[m]?|ec\s*725|ec\s*635|ec\s*135|ec\s*145|nh90|aw139|aw149|aw109|a109|aw101|ch-?47|chinook|gazelle|sa\s*342|bo-?105|mg-?520|md\s*500|md\s*530[a-z]*|oh-?58[a-z]*|ah-?1[a-z/]*|ah-?64|sh-?2g|cobra|apache|lynx|wildcat|alouette|sokol|w-?3|kuh-?1|surion|z-?9)\b/gi
  ];
  for (const re of patterns) {
    for (const m of modelStr.matchAll(re)) {
      tokens.push(m[1].toLowerCase().replace(/\s+/g, ' ').trim());
    }
  }
  if (/bell\s*206\s*[\/·,]\s*212/i.test(modelStr)) tokens.push('bell 212');
  if (/bell\s*212\s*[\/·,]\s*412/i.test(modelStr)) tokens.push('bell 412');
  return [...new Set(tokens)];
}

function canonicalFamily(tok) {
  const b = normKey(tok);
  if (b.startsWith('fa18') || b.startsWith('f18')) return 'fa18';
  if (b.startsWith('sf5')) return 'sf5';
  if (b.startsWith('cf5')) return 'cf5';
  if (b.startsWith('f5') && !b.startsWith('f50')) return 'f5';
  if (b.startsWith('f16')) return 'f16';
  if (b.startsWith('f15')) return 'f15';
  if (b.startsWith('f4')) return 'f4';
  if (b.startsWith('f7') || b === 'j7') return 'f7';
  if (b.startsWith('fa50')) return 'fa50';
  if (b.startsWith('t50')) return 't50';
  if (b.startsWith('su22')) return 'su22';
  if (b.startsWith('su30')) return 'su30';
  if (b.startsWith('mi171')) return 'mi171';
  if (b.startsWith('mi17')) return 'mi17';
  if (b.startsWith('mi35')) return 'mi35';
  if (b.startsWith('mi24')) return 'mi24';
  if (b.startsWith('mi8')) return 'mi8';
  if (b.startsWith('mi2')) return 'mi2';
  if (b.startsWith('l39')) return 'l39';
  if (b.startsWith('k8')) return 'k8';
  if (b.startsWith('a37')) return 'a37';
  if (b.startsWith('a4')) return 'a4';
  if (b.startsWith('uh1') || b === 'huey') return 'uh1';
  if (b.startsWith('ah1') || b === 'cobra') return 'ah1';
  if (b.startsWith('oh58')) return 'oh58';
  if (b.startsWith('pc9')) return 'pc9';
  if (b.startsWith('ka1') || b.startsWith('kt1')) return 'ka1';
  if (b.startsWith('md530')) return 'md530';
  if (b.startsWith('md500') || b.startsWith('mg520')) return 'mg520';
  if (b.startsWith('mirage2000')) return 'mirage2000';
  if (b.startsWith('jas39') || b === 'gripen') return 'gripen';
  if (b.startsWith('sa342') || b === 'gazelle') return 'gazelle';
  if (b.startsWith('bo105')) return 'bo105';
  if (b.startsWith('as332') || b.startsWith('nas332') || b === 'superpuma') return 'as332';
  if (b.startsWith('as532')) return 'as532';
  if (b.startsWith('sa330') || b === 'puma') return 'puma';
  if (b.startsWith('iar330')) return 'iar330';
  if (b.startsWith('oryx')) return 'oryx';
  if (b.startsWith('as365')) return 'as365';
  if (b.startsWith('as550')) return 'as550';
  if (b.startsWith('ec635')) return 'ec635';
  if (b.startsWith('aw139')) return 'aw139';
  if (b.startsWith('a109') || b.startsWith('aw109')) return 'a109';
  if (b.startsWith('bell205') || b.startsWith('ab205')) return 'bell205';
  if (b.startsWith('bell206')) return 'bell206';
  if (b.startsWith('bell212')) return 'bell212';
  if (b.startsWith('bell407')) return 'bell407';
  if (b.startsWith('bell412')) return 'bell412';
  if (b.startsWith('ch146') || b === 'griffon') return 'ch146';
  if (b.startsWith('ct155')) return 'ct155';
  if (b.startsWith('w3') || b === 'sokol') return 'w3';
  if (b.startsWith('a36') || b === 'c101' || b === 'casac101') return 'a36';
  if (b.startsWith('a29') || b === 'supertucano') return 'a29';
  if (b.startsWith('alphajet')) return 'alphajet';
  if (b.startsWith('mb339')) return 'mb339';
  return b.replace(/(am|bm|mlu|cd|ef|ids|mk\d+|ph|iq|th|oe|ar|br|ng|epx|sh|ni)$/, '');
}

const FAMILY_REGEXES = {
  hawk: [/\bhawk\b/],
  ct155: [/\bct\s*155\b/, /\bhawk\b/],
  f5: [/\bf\s*5[a-z]?\b/, /\bsf\s*5[a-z]?\b/, /\bcf\s*5[a-z]?\b/, /\btiger\s*ii\b/],
  sf5: [/\bsf\s*5[a-z]?\b/, /\bf\s*5[a-z]?\b/],
  cf5: [/\bcf\s*5[a-z]?\b/, /\bbf\s*5[a-z]?\b/, /\bf\s*5[a-z]?\b/],
  f16: [/\bf\s*16[a-z]?\b/],
  f15: [/\bf\s*15[a-z]?\b/],
  f4: [/\bf\s*4[a-z]?\b/, /\bphantom\b/],
  f7: [/\bf\s*7[a-z]{0,2}\b/, /\bj\s*7[a-z]{0,2}\b/],
  fa18: [/\bf\s*a\s*18[a-z]?\b/, /\bfa\s*18[a-z]?\b/, /\bf\s*18[a-z]?\b/, /\bhornet\b/],
  fa50: [/\bfa\s*50[a-z]{0,2}\b/],
  t50: [/\bt\s*50[a-z]{0,2}\b/],
  t45: [/\bt\s*45[a-z]?\b/, /\bgoshawk\b/],
  t38: [/\bt\s*38[a-z]?\b/],
  mig29: [/\bmig\s*29[a-z]?\b/],
  mig21: [/\bmig\s*21[a-z]?\b/],
  su22: [/\bsu\s*22[a-z0-9]?\b/, /\bsu\s*17[a-z0-9]?\b/],
  su25: [/\bsu\s*25[a-z]?\b/],
  su30: [/\bsu\s*30[a-z]{0,3}\b/],
  l39: [/\bl\s*39[a-z]{0,2}\b/],
  l159: [/\bl\s*159[a-z]?\b/],
  k8: [/\bk\s*8[a-z]?\b/, /\bjl\s*8\b/, /\bkarakoram\b/],
  a37: [/\ba\s*37[a-z]?\b/, /\bdragonfly\b/],
  a36: [/\ba\s*36\b/, /\bc\s*101\b/, /\bavijet\b/, /\bhalcon\b/],
  a29: [/\ba\s*29[a-z]?\b/, /\bemb\s*314\b/, /\bsuper\s*tucano\b/],
  a4: [/\ba\s*4[a-z]{0,2}\b/, /\bfightinghawk\b/, /\bskyhawk\b/],
  ka1: [/\bka\s*1[a-z]?\b/, /\bkt\s*1[a-z]?\b/],
  pc9: [/\bpc\s*9[a-z]?\b/],
  mb339: [/\bmb\s*339[a-z]?\b/],
  alphajet: [/\balpha\s*jet\b/],
  gripen: [/\bgripen\b/, /\bjas\s*39[a-z]?\b/],
  mirage2000: [/\bmirage\s*2000\b/],
  tornado: [/\btornado\b/],
  kfir: [/\bkfir\b/],
  cheetah: [/\bcheetah\b/],
  jaguar: [/\bjaguar\b/],
  iar99: [/\biar\s*99\b/],
  uh1: [/\buh\s*1[a-z]?\b/, /\bbell\s*205\b/, /\bab\s*205\b/, /\biroquois\b/],
  bell205: [/\bbell\s*205\b/, /\bab\s*205\b/, /\buh\s*1h\b/],
  bell206: [/\bbell\s*206\b/, /\bjetranger\b/, /\bab\s*206\b/],
  bell212: [/\bbell\s*212\b/, /\bab\s*212\b/, /\buh\s*1n\b/, /\btwin\s*huey\b/],
  bell407: [/\bbell\s*407\b/],
  bell412: [/\bbell\s*412\b/, /\bab\s*412\b/],
  ch146: [/\bch\s*146\b/, /\bgriffon\b/],
  mi8: [/\bmi\s*8[a-z0-9]?\b/],
  mi17: [/\bmi\s*17[a-z0-9]?\b/, /\bmi\s*171[a-z0-9]?\b/, /\bmi\s*8\b/],
  mi171: [/\bmi\s*171[a-z0-9]?\b/, /\bmi\s*17[a-z0-9]?\b/],
  mi24: [/\bmi\s*24[a-z0-9]?\b/, /\bmi\s*35[a-z0-9]?\b/],
  mi35: [/\bmi\s*35[a-z0-9]?\b/, /\bmi\s*24[a-z0-9]?\b/],
  mi2: [/\bmi\s*2\b/],
  w3: [/\bw\s*3[a-z]?\b/, /\bsokol\b/, /\bsok\s*l\b/],
  gazelle: [/\bgazelle\b/, /\bsa\s*342[a-z]?\b/, /\bsa\s*341\b/],
  bo105: [/\bbo\s*105\b/, /\bnbo\s*105\b/],
  mg520: [/\bmg\s*520\b/, /\bmd\s*520\b/, /\bmd\s*500\b/, /\bmd\s*530[a-z]?\b/],
  md530: [/\bmd\s*530[a-z]?\b/, /\bmd\s*500\b/],
  oh58: [/\boh\s*58[a-z]?\b/, /\bkiowa\b/],
  ah1: [/\bah\s*1[a-z]?\b/, /\bcobra\b/],
  puma: [/\bsa\s*330\b/, /\bpuma\b/],
  // Strictly aging AS332 / NAS-332 / Super Puma (exclude brand-new H225M Caracal)
  as332: [/\bas\s*332[a-z]?\b/, /\bnas\s*332\b/, /\bsuper\s*puma\b/],
  as532: [/\bas\s*532\b/, /\bcougar\b/],
  iar330: [/\biar\s*330\b/],
  oryx: [/\boryx\b/],
  as365: [/\bas\s*365\b/, /\bas\s*565\b/, /\bdauphin\b/, /\bpanther\b/],
  as550: [/\bas\s*550\b/, /\bfennec\b/, /\bh125m?\b/],
  ec635: [/\bec\s*635\b/, /\bh135m?\b/],
  aw139: [/\baw\s*139\b/],
  a109: [/\ba\s*109[a-z]?\b/, /\baw\s*109[a-z]?\b/],
  sh2g: [/\bsh\s*2g\b/, /\bseasprite\b/]
};

function matchFleetCount(fleetModel, parsedRows) {
  const rawTokens = extractModelTokens(fleetModel);
  const families = [...new Set(rawTokens.map(canonicalFamily).filter((f) => f.length >= 2))];
  if (!families.length || !parsedRows.length) return null;

  const isSocatSpecific = /socat/i.test(fleetModel);
  const isUtilityPumaROU = /iar-?330\s*puma/i.test(fleetModel) && !isSocatSpecific;
  const isHawkT2Specific = /hawk\s*t\.?2/i.test(fleetModel);
  const isEarlySubset = /초기형|잔여|중기 대체|f-?15c\/d/i.test(fleetModel);

  const matchedIdx = new Set();
  const matchedLabels = [];
  let matchedFamilies = 0;
  let sum = 0;

  for (const fam of families) {
    const regexes = FAMILY_REGEXES[fam] || [new RegExp(`\\b${fam.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`)];
    let famHit = false;

    parsedRows.forEach((row, idx) => {
      if (matchedIdx.has(idx)) return;
      const rLow = row.combined.toLowerCase();
      const rSpaced = ` ${rLow.replace(/[^a-z0-9]+/g, ' ').trim()} `;
      const rCompact = ` ${rLow.replace(/[-/]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()} `;

      // Strict negative guards
      if ((fam === 'hawk' || fam === 'ct155') && /(mim-?23|sam\s*system|surface-to-air|missile|hawker|black\s*hawk|seahawk|firehawk|nighthawk|jayhawk|skyhawk|global\s*hawk|red\s*hawk|goshawk|tomahawk|mohawk|warhawk|fightinghawk|a-?4|uh-?60|s-?70|mh-?60|sh-?60|rq-?4|t-?7|t-?45)/.test(rLow)) return;
      if ((fam === 'f5' || fam === 'sf5' || fam === 'cf5') && /(fa-?50|f-?50|t-?50|f50|fa50|t50)/.test(rLow)) return;
      if ((fam === 'puma' || fam === 'as332') && /(a330|mrtt|airbus\s*a330)/.test(rLow)) return;
      if (fam === 'puma' && /super\s*puma|as\s*332|h225/i.test(rLow) && !/sa\s*330|puma\s*hc/i.test(rLow)) return;
      if (fam === 'uh1' && /(cobra|ah-?1|viper|venom)/i.test(rLow)) return;
      if (fam === 'f16' && /\bf\s*160\b/.test(rSpaced)) return;
      if (fam === 'mi8' && /\bmi\s*80\b/.test(rSpaced)) return;
      if (fam === 'mi2' && /\bmi\s*2[0-9]\b/.test(rSpaced)) return;
      if (fam === 'a4' && /(a400|a-?400)/.test(rLow)) return;
      if (fam === 'k8' && /kc-?8|ka-?8/.test(rLow)) return;
      if (fam === 'bell212' && /bell\s*412/.test(rSpaced) && !/bell\s*212|uh\s*1n/.test(rSpaced)) return;

      // Specific Hawk T.2 filter (UK: exclude Red Arrows Hawk T.1 and avoid counting duplicate tables)
      if (isHawkT2Specific && !/t\.?\s*2\b/i.test(rLow)) return;

      // Romania SOCAT vs utility distinction
      if (isSocatSpecific && parsedRows.some((r) => /socat/i.test(r.combined)) && !/socat/i.test(rLow)) return;
      if (isUtilityPumaROU && /socat/i.test(rLow)) return;

      const hit = regexes.some((re) => re.test(rSpaced) || re.test(rCompact));
      if (hit) {
        matchedIdx.add(idx);
        famHit = true;
        sum += row.count;
        matchedLabels.push(`${row.aircraft}${row.variant ? ' ' + row.variant : ''}(${row.count})`);
      }
    });

    if (famHit) matchedFamilies++;
  }

  // Deduplicate identical Hawk T.2 entries if both Active & Royal Air Force summary tables appear on UK page
  if (isHawkT2Specific && matchedLabels.length > 1) {
    const t2Rows = [...matchedIdx].map((i) => parsedRows[i]);
    const best = Math.max(...t2Rows.map((r) => r.count));
    if (t2Rows.every((r) => Math.abs(r.count - best) <= 3)) {
      return {
        count: best,
        matched: [matchedLabels[0]],
        matchedFamilies,
        totalFamilies: families.length,
        isEarlySubset: false
      };
    }
  }

  return sum > 0
    ? {
        count: sum,
        matched: matchedLabels.slice(0, 5),
        matchedFamilies,
        totalFamilies: families.length,
        isEarlySubset,
        isCombinedIar330: (isSocatSpecific || isUtilityPumaROU) && !parsedRows.some((r) => /socat/i.test(r.combined))
      }
    : null;
}

async function fetchWikiPages(uniqueTitles) {
  const out = {};
  for (let i = 0; i < uniqueTitles.length; i += 16) {
    const chunk = uniqueTitles.slice(i, i + 16);
    const u = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(chunk.join('|'))}&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json`;
    const r = await fetch(u, {
      headers: { 'User-Agent': 'KAI-Export-Intel-OSINT/1.0 (https://dorlenddl79-tech.github.io/kai-export-intel/)' }
    });
    if (!r.ok) throw new Error(`MediaWiki HTTP ${r.status}`);
    const j = await r.json();
    const normMap = Object.fromEntries((j.query?.normalized || []).map((x) => [x.from, x.to]));
    const redirMap = Object.fromEntries((j.query?.redirects || []).map((x) => [x.from, x.to]));
    const byTitle = {};
    for (const p of Object.values(j.query?.pages || {})) {
      byTitle[p.title] = p.revisions?.[0]?.slots?.main?.['*'] || '';
    }
    for (const rawT of chunk) {
      let t = normMap[rawT] || rawT;
      t = redirMap[t] || t;
      out[rawT] = {
        title: t,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`,
        wikitext: byTitle[t] || ''
      };
    }
  }
  return out;
}

export async function syncOfficialFleets({ dryRun = false } = {}) {
  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  const today = new Date().toISOString().slice(0, 10);

  const uniqueTitles = [...new Set(
    baseline.countries.flatMap((c) => {
      const cfg = COUNTRY_WIKI_PAGES[c.iso3];
      return cfg ? [...(cfg.primary || []), ...(cfg.fallback || [])] : [];
    })
  )];

  console.log(`[FleetSync v2.2] Fetching ${uniqueTitles.length} official Air Force & Army Aviation pages for ${baseline.countries.length} countries...`);
  const pageMap = await fetchWikiPages(uniqueTitles);

  let countriesWithLiveSource = 0;
  let fleetsTotal = 0;
  let fleetsVerifiedExact = 0;
  let fleetsVerifiedPartial = 0;
  let fleetsRequirementOrRetired = 0;
  let fleetsCountUpdated = 0;
  const changes = [];
  const partials = [];
  const stillUnverified = [];

  for (const c of baseline.countries) {
    const cfg = COUNTRY_WIKI_PAGES[c.iso3] || { primary: [] };
    const combinedRows = [];
    const seenRowKeys = new Set();
    let bestCitation = 'Official Air Force Inventory (OSINT)';
    let primaryUrl = 'https://www.flightglobal.com/reports';
    const extraUrls = [];
    let combinedRawWiki = '';

    const ingestPage = (rawT) => {
      const rec = pageMap[rawT];
      if (!rec?.wikitext) return 0;
      combinedRawWiki += '\n' + rec.wikitext;
      const parsed = parseFleetTables(rec.wikitext, rec.title);
      if (parsed.rows.length > 0) {
        if (primaryUrl === 'https://www.flightglobal.com/reports') primaryUrl = rec.url;
        else if (!extraUrls.includes(rec.url) && rec.url !== primaryUrl) extraUrls.push(rec.url);
      }
      if (/World Air Forces 202[567]/.test(parsed.wafCitation)) bestCitation = parsed.wafCitation;
      else if (bestCitation.startsWith('Official') && /World Air Forces/.test(parsed.wafCitation)) bestCitation = parsed.wafCitation;

      let added = 0;
      for (const row of parsed.rows) {
        const k = `${normKey(row.aircraft)}|${normKey(row.variant)}|${row.count}`;
        if (!seenRowKeys.has(k)) {
          seenRowKeys.add(k);
          combinedRows.push(row);
          added++;
        }
      }
      return added;
    };

    for (const rawT of cfg.primary || []) ingestPage(rawT);
    if (combinedRows.length < 4 && cfg.fallback?.length) {
      for (const rawT of cfg.fallback) ingestPage(rawT);
    }
    if (primaryUrl === 'https://www.flightglobal.com/reports' && cfg.primary?.[0] && pageMap[cfg.primary[0]]?.url) {
      primaryUrl = pageMap[cfg.primary[0]].url;
    }

    c.fleet_source_name = bestCitation;
    c.fleet_source_url = primaryUrl;
    if (extraUrls.length) c.fleet_source_urls_extra = extraUrls;
    else delete c.fleet_source_urls_extra;
    c.fleet_synced_at = today;
    c.budget_source_url = `https://api.worldbank.org/v2/en/country/${c.iso3}/indicator/MS.MIL.XPND.CD?downloadformat=csv`;

    if (combinedRows.length > 0) countriesWithLiveSource++;

    for (const fl of c.fleets || []) {
      fleetsTotal++;

      // 1) Explicitly retired gaps / future procurement requirements
      if (/(퇴역 공백|차기 다목적전투기 소요|자체개발·수출경쟁|추가 도입|후속·전환 훈련)/.test(fl.model)) {
        fl.count_verified = 'requirement';
        fl.verified_source = `${bestCitation} (공식 소요·퇴역 공백)`;
        fl.verified_detail = fl.note || '공개 소요·도입 계획 기준';
        fleetsRequirementOrRetired++;
        continue;
      }

      // 2) Officially retired fleets confirmed in live OSINT text with active replacement tender (e.g. CAN CT-155 retired Apr 2024, UK Puma HC2 retired Mar 2025 -> NMH)
      if (c.iso3 === 'CAN' && /CT-155/i.test(fl.model) && /CT-155[\s\S]{0,250}(out of service|retired|April 2024)/i.test(combinedRawWiki)) {
        fl.count_verified = 'requirement';
        fl.verified_source = `${bestCitation} (2024.04 퇴역·FFLIT 소요 확인)`;
        fl.verified_detail = 'CT-155 Hawk 17대 2024년 4월 훈련 퇴역 확인 -> 차기 고등훈련기(FFLIT) 소요';
        fleetsRequirementOrRetired++;
        continue;
      }
      if (c.iso3 === 'GBR' && /Puma HC2/i.test(fl.model) && /Puma[\s\S]{0,300}(New Medium Helicopter|decommission|retired|2025)/i.test(combinedRawWiki)) {
        fl.count_verified = 'requirement';
        fl.verified_source = `${bestCitation} (2025 퇴역·NMH 소요 확인)`;
        fl.verified_detail = 'RAF Puma HC2 퇴역 확정 -> 영국 국방부 차기 중형헬기(NMH) 사업 진행 중';
        fleetsRequirementOrRetired++;
        continue;
      }

      const hit = matchFleetCount(fl.model, combinedRows);
      if (hit) {
        const oldCnt = Number(fl.count) || 0;
        const ratio = oldCnt > 0 ? hit.count / oldCnt : 1;
        const isPartialMultiModel = hit.totalFamilies > 1 && hit.matchedFamilies < hit.totalFamilies && ratio < 0.72;
        const isOverExpandedSubset = hit.isEarlySubset && ratio > 1.65;

        const maxRatio = (hit.matchedFamilies === hit.totalFamilies && !hit.isEarlySubset) ? 6.0 : 3.0;
        if (hit.isCombinedIar330) {
          fl.count_verified = 'partial';
          fl.verified_source = bestCitation;
          fl.verified_detail = `원문 IAR-330 통합(${hit.count}대) 중 세부형: ${hit.matched.join(', ')}`;
          fleetsVerifiedPartial++;
          partials.push(`[${c.iso3}] ${c.name_ko} · ${fl.model} (세부 ${oldCnt}대 | 원문통합 ${hit.count}대)`);
        } else if (isPartialMultiModel) {
          fl.count_verified = 'partial';
          fl.verified_source = bestCitation;
          fl.verified_detail = `부분매칭(${hit.matchedFamilies}/${hit.totalFamilies}): ${hit.matched.join(', ')}`;
          fleetsVerifiedPartial++;
          partials.push(`[${c.iso3}] ${c.name_ko} · ${fl.model} (기준 ${oldCnt}대 | 확인 ${hit.count}대: ${hit.matched.join(', ')})`);
        } else if (isOverExpandedSubset) {
          fl.count_verified = 'partial';
          fl.verified_source = bestCitation;
          fl.verified_detail = `원문 전체계열(${hit.count}대 중 노후분): ${hit.matched.join(', ')}`;
          fleetsVerifiedPartial++;
          partials.push(`[${c.iso3}] ${c.name_ko} · ${fl.model} (노후분 ${oldCnt}대 | 원문전체 ${hit.count}대: ${hit.matched.join(', ')})`);
        } else if (hit.count > 0 && ratio >= 0.25 && ratio <= maxRatio) {
          if (hit.count !== oldCnt) {
            changes.push({ iso: c.iso3, name: c.name_ko, model: fl.model, oldCnt, newCnt: hit.count, matched: hit.matched.join(', ') });
            fl.count = hit.count;
            fleetsCountUpdated++;
          }
          fl.count_verified = true;
          fl.verified_source = bestCitation;
          fl.verified_detail = hit.matched.join(', ');
          fleetsVerifiedExact++;
        } else {
          fl.count_verified = 'partial';
          fl.verified_source = bestCitation;
          fl.verified_detail = `원문 대조(${hit.count}대): ${hit.matched.join(', ')}`;
          fleetsVerifiedPartial++;
          partials.push(`[${c.iso3}] ${c.name_ko} · ${fl.model} (기준 ${oldCnt}대 | 원문 ${hit.count}대: ${hit.matched.join(', ')})`);
        }
      } else {
        fl.count_verified = false;
        delete fl.verified_source;
        delete fl.verified_detail;
        stillUnverified.push(`[${c.iso3}] ${c.name_ko} · ${fl.model} (${fl.count}대) [rows=${combinedRows.length}]`);
      }
    }
  }

  const verifiedCombined = fleetsVerifiedExact + fleetsVerifiedPartial + fleetsRequirementOrRetired;
  baseline.fleet_synced_at = today;
  baseline.fleet_sync_summary = {
    countries_synced: countriesWithLiveSource,
    total_countries: baseline.countries.length,
    fleets_verified_exact: fleetsVerifiedExact,
    fleets_verified_partial: fleetsVerifiedPartial,
    fleets_requirement_verified: fleetsRequirementOrRetired,
    fleets_verified_total: verifiedCombined,
    fleets_total: fleetsTotal,
    verified_pct: Math.round((verifiedCombined / Math.max(1, fleetsTotal)) * 1000) / 10,
    exact_plus_req_pct: Math.round(((fleetsVerifiedExact + fleetsRequirementOrRetired) / Math.max(1, fleetsTotal)) * 1000) / 10,
    counts_updated: fleetsCountUpdated,
    source_authority: 'FlightGlobal World Air Forces (2025~2027) via Official Air Force & Army Aviation Open Inventory Tables + World Bank Open API'
  };

  if (!dryRun) {
    fs.writeFileSync(BASELINE_PATH, JSON.stringify(baseline, null, 2), 'utf8');
  }

  console.log(`[FleetSync v2.2] Synced ${countriesWithLiveSource}/${baseline.countries.length} countries | Total Verified ${verifiedCombined}/${fleetsTotal} (${baseline.fleet_sync_summary.verified_pct}%) [Exact=${fleetsVerifiedExact}, Partial=${fleetsVerifiedPartial}, OfficialReq=${fleetsRequirementOrRetired}] | Updated ${fleetsCountUpdated} counts.`);
  if (changes.length) {
    console.log(`\n--- EXACT UPDATED COUNTS (${changes.length}) ---`);
    changes.forEach((ch) => console.log(`  [${ch.iso}] ${ch.name} · ${ch.model}: ${ch.oldCnt} -> ${ch.newCnt} (${ch.matched})`));
  }
  if (partials.length) {
    console.log(`\n--- PARTIAL / SUBSET VERIFIED (${partials.length}) ---`);
    partials.forEach((x) => console.log(' ', x));
  }
  if (stillUnverified.length) {
    console.log(`\n--- REMAINING UNVERIFIED (${stillUnverified.length}) ---`);
    stillUnverified.forEach((x) => console.log(' ', x));
  }
  return baseline.fleet_sync_summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dryRun = process.argv.includes('--dry-run');
  syncOfficialFleets({ dryRun }).catch((err) => {
    console.error('[FleetSync] Error:', err);
    process.exit(1);
  });
}
