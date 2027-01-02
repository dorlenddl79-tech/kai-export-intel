// Master Daily Pipeline Runner: [Optional WorldBank Sync] -> Fetch OSINT RSS -> Analyze (Gemini or Rule Engine) -> Sync Confirmed Official Contracts (3-Layer Gate) -> Aggregate Dashboard JSONs

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncWorldBank } from './sync_worldbank.mjs';
import { fetchAllSources } from './fetch_sources.mjs';
import { analyzeDailyIntel } from './analyze_intel.mjs';
import { syncConfirmedContracts } from './sync_confirmed_contracts.mjs';
import { aggregateAll } from './aggregate_dashboard.mjs';

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const syncBudget = args.includes('--sync-budget');

  console.log('=== KAI Export Intelligence Daily Pipeline ===');
  if (syncBudget) {
    try {
      await syncWorldBank();
    } catch (err) {
      console.warn('[Pipeline] WorldBank sync skipped:', err.message);
    }
  }

  await fetchAllSources();
  await analyzeDailyIntel({ force });
  try {
    syncConfirmedContracts();
  } catch (err) {
    console.warn('[Pipeline] Confirmed contract sync warning:', err.message);
  }
  aggregateAll();
  console.log('=== Pipeline Complete ===');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('[Pipeline] Fatal error:', err);
    process.exit(1);
  });
}
