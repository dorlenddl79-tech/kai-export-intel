// Builds a 100% self-contained single HTML file that opens directly via file:// (KakaoTalk / Email / Double-click)
// Zero server needed! All CSS, JS, GeoJSON, and latest OSINT JSON data are embedded cleanly.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const OUT_FILE = path.join(ROOT, 'K-Aero_Market_Desk_Preview.html');

function safeJsonEmbed(obj) {
  // Prevent accidental </script> termination inside embedded JSON
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
let js = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');

const bIdx = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'briefings_index.json'), 'utf8'));

const inlineData = {
  './data/world-geo.json': JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'world-geo.json'), 'utf8')),
  './data/countries_summary.json': JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'countries_summary.json'), 'utf8')),
  './data/briefings_index.json': bIdx,
  './data/map_timeseries.json': JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'map_timeseries.json'), 'utf8')),
  './data/vip_tracker.json': JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'vip_tracker.json'), 'utf8')),
  './data/weekly_insights.json': JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'weekly_insights.json'), 'utf8')),
  './data/airshows_calendar.json': JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'airshows_calendar.json'), 'utf8'))
};

// Embed every daily briefing file present in briefings_index
for (const d of (bIdx.dates || [])) {
  const fPath = path.join(DATA_DIR, 'daily', `${d.date}.json`);
  if (fs.existsSync(fPath)) {
    inlineData[`./data/daily/${d.date}.json`] = JSON.parse(fs.readFileSync(fPath, 'utf8'));
  }
}

// Patch fetchJson to read from window.__INLINE_DATA__ first (100% file:// compatible!)
js = js.replace(
  /async function fetchJson\(path\)\s*\{[\s\S]*?\n\}/,
  `async function fetchJson(path) {
  if (window.__INLINE_DATA__ && window.__INLINE_DATA__[path]) {
    return window.__INLINE_DATA__[path];
  }
  const res = await fetch(\`\${path}?v=\${Date.now()}\`);
  if (!res.ok) throw new Error(\`Failed to load \${path}\`);
  return res.json();
}`
);

// Guard history.replaceState for strict file:// browsers
js = js.replace(
  /history\.replaceState\(null,\s*'',\s*`#\$\{dateStr\}`\);/,
  `try { history.replaceState(null, '', \`#\${dateStr}\`); } catch {}`
);

// Assemble standalone HTML
let standalone = html
  .replace('<link rel="stylesheet" href="./style.css" />', `<style>\n${css}\n</style>`)
  .replace(
    '<script src="./app.js"></script>',
    `<script>\nwindow.__INLINE_DATA__ = ${safeJsonEmbed(inlineData)};\n</script>\n<script>\n${js}\n</script>`
  );

fs.writeFileSync(OUT_FILE, standalone, 'utf8');
const sizeKB = Math.round(fs.statSync(OUT_FILE).size / 1024);
console.log(`Built standalone shareable HTML: ${OUT_FILE} (${sizeKB} KB, ${Object.keys(inlineData).length} embedded datasets)`);
