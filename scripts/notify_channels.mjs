// Optional Morning Push Notifier (Telegram / Discord / Slack) — silently skips if secrets not configured

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');

async function main() {
  const index = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'briefings_index.json'), 'utf8'));
  if (!index.latest_date) return;
  const daily = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'daily', `${index.latest_date}.json`), 'utf8'));

  const liveUrl = process.env.PAGES_URL || 'https://dorlenddl79-tech.github.io/kai-export-intel/';
  const topA = (daily.tracks?.A_kai_direct || []).slice(0, 2);
  const topB = (daily.tracks?.B_competitors || []).slice(0, 2);
  const topC = (daily.tracks?.C_vip_diplomacy || []).slice(0, 2);

  const lines = [
    `✈️ [K-Aero Market Desk] ${daily.date} 데일리 수출 인텔리전스`,
    `• 직접수요 ${daily.stats.track_a}건 | 경쟁기종 ${daily.stats.track_b}건 | VIP·G2G ${daily.stats.track_c}건`,
    '',
    '▶ 주요 직접·경쟁 시그널:',
    ...[...topA, ...topB].map((x) => `- [${x.country_name_ko}] ${x.title_ko || x.title}`),
    ...(topC.length ? ['', '▶ VIP · G2G 외교 동향:', ...topC.map((x) => `- [${x.country_name_ko}/${x.vip_subtype || '외교'}] ${x.title_ko || x.title}`)] : []),
    '',
    `🌐 대시보드: ${liveUrl}#${daily.date}`
  ];
  const text = lines.join('\n');

  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChat = process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChat) {
    const r = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: tgChat, text, disable_web_page_preview: true })
    });
    console.log('[Notify] Telegram status:', r.status);
  }

  const slackUrl = process.env.SLACK_WEBHOOK_URL;
  if (slackUrl) {
    const r = await fetch(slackUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    console.log('[Notify] Slack status:', r.status);
  }

  const discordUrl = process.env.DISCORD_WEBHOOK_URL;
  if (discordUrl) {
    const r = await fetch(discordUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: text.slice(0, 1950) })
    });
    console.log('[Notify] Discord status:', r.status);
  }

  if (!tgToken && !slackUrl && !discordUrl) {
    console.log('[Notify] No notification webhooks configured; skipped.');
  }
}

main().catch((err) => {
  console.warn('[Notify] Non-fatal warning:', err.message);
});
