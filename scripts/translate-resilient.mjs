#!/usr/bin/env node
/**
 * Resilient background translator with maximum error handling
 * Usage: node scripts/translate-resilient.mjs
 */
import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Catch ALL unhandled rejections to prevent silent exits
process.on('unhandledRejection', (reason) => {
  console.error('[UNHANDLED]', reason?.message || reason);
});
process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT]', err?.message || err);
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const QUESTIONS_FILE = path.join(PROJECT_ROOT, 'public', 'questions.json');
const OUTPUT_FILE = path.join(PROJECT_ROOT, 'public', 'questions_es.json');
const BATCH_SIZE = 5;
const NORMAL_DELAY = 60000;
const RATE_LIMIT_DELAY = 300000;
const PREFLIGHT_DELAY = 180000;

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function tryAPI(zai) {
  try {
    const c = await zai.chat.completions.create({
      messages: [{ role: 'user', content: 'Say OK' }],
      temperature: 0,
    });
    return c.choices?.[0]?.message?.content?.includes('OK') || false;
  } catch (e) {
    return false;
  }
}

async function main() {
  const log = (msg) => {
    const ts = new Date().toISOString().substring(11, 19);
    console.log(`[${ts}] ${msg}`);
  };

  log('Starting...');
  
  let questions, existing;
  try {
    questions = JSON.parse(fs.readFileSync(QUESTIONS_FILE, 'utf-8'));
  } catch (e) {
    log('Failed to read questions.json: ' + e.message);
    return;
  }
  
  try {
    existing = fs.existsSync(OUTPUT_FILE) ? JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf-8')) : {};
  } catch (e) {
    existing = {};
  }

  const subEsMap = {};
  for (const q of questions) {
    const entry = existing[q.id];
    if (entry?.sub_es) subEsMap[q.sub] = entry.sub_es;
  }

  let totalDone = Object.values(existing).filter(v => v?.text_es).length;
  log(`Done: ${totalDone}/${questions.length}, Remaining: ${questions.length - totalDone}`);

  if (totalDone >= questions.length) {
    log('ALL DONE!');
    return;
  }

  let zai;
  try {
    zai = await ZAI.create();
    log('ZAI initialized');
  } catch (e) {
    log('Failed to init ZAI: ' + e.message);
    return;
  }

  // Wait for API availability
  let apiReady = false;
  let attempts = 0;
  while (!apiReady && attempts < 20) {
    attempts++;
    log(`Checking API availability (attempt ${attempts})...`);
    try {
      apiReady = await tryAPI(zai);
    } catch (e) {
      log('API check error: ' + (e?.message || 'unknown').substring(0, 80));
    }
    
    if (!apiReady) {
      log(`API not available. Waiting ${PREFLIGHT_DELAY/1000}s...`);
      try { await sleep(PREFLIGHT_DELAY); } catch (e) { /* ignore */ }
    }
  }

  if (!apiReady) {
    log('API never became available. Exiting.');
    return;
  }

  log('API available! Translating...');

  // Main loop
  let consecutiveErrors = 0;
  while (true) {
    // Find remaining questions
    const needsText = questions.filter(q => !existing[q.id]?.text_es);
    if (needsText.length === 0) {
      log('ALL TRANSLATIONS COMPLETE!');
      break;
    }

    if (consecutiveErrors >= 5) {
      log('Too many errors. Stopping.');
      break;
    }

    const batch = needsText.slice(0, BATCH_SIZE);
    const input = batch.map((q, idx) => `${idx + 1}|${q.id}|${q.text}`).join('\n');

    try {
      const completion = await zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `Eres un traductor profesional italiano→español especializado en exámenes de conducir (Patente B).
Traduce cada pregunta. Formato: NÚMERO|ID|TRADUCCIÓN_ESPAÑOL
Reglas: terminología precisa de tráfico, mantener números/medidas/referencias legales, no cambiar verdadero/falso.`
          },
          { role: 'user', content: input }
        ],
        temperature: 0.1,
      });

      const lines = (completion.choices?.[0]?.message?.content || '').trim().split('\n');
      let batchDone = 0;

      for (let j = 0; j < batch.length; j++) {
        const q = batch[j];
        if (j < lines.length) {
          const line = lines[j].trim();
          const parts = line.split('|');
          const translated = parts.length >= 3 ? parts.slice(2).join('|').trim() :
                            parts.length === 2 ? parts[1].trim() : line;

          if (translated && translated.length > 10) {
            if (!existing[q.id]) existing[q.id] = {};
            existing[q.id].text_es = translated;
            if (!existing[q.id].sub_es && subEsMap[q.sub]) {
              existing[q.id].sub_es = subEsMap[q.sub];
            }
            batchDone++;
            totalDone++;
          }
        }
      }

      try { fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing)); } catch (e) { /* ignore write errors */ }
      consecutiveErrors = 0;
      const pct = (totalDone / questions.length * 100).toFixed(1);
      log(`+${batchDone} (${totalDone}/${questions.length} = ${pct}%)`);

      await sleep(NORMAL_DELAY);

    } catch (error) {
      const msg = error?.message || 'unknown error';
      const is429 = msg.includes('429');
      consecutiveErrors++;

      if (is429) {
        log('Rate limited. Waiting 5 min...');
        consecutiveErrors = 0; // rate limit is not a real error
        try { await sleep(RATE_LIMIT_DELAY); } catch (e) { /* ignore */ }
        // Re-check API
        let ready = false;
        let retryCount = 0;
        while (!ready && retryCount < 10) {
          retryCount++;
          log(`Re-checking API (${retryCount})...`);
          try { ready = await tryAPI(zai); } catch (e) { /* ignore */ }
          if (!ready) {
            try { await sleep(PREFLIGHT_DELAY); } catch (e) { /* ignore */ }
          }
        }
        if (ready) log('API available again.');
      } else {
        log(`Error: ${msg.substring(0, 100)}`);
        try { await sleep(60000); } catch (e) { /* ignore */ }
      }
    }
  }

  log(`Finished! ${totalDone}/${questions.length}`);
}

main().catch(err => {
  console.error('Fatal:', err?.message || err);
  process.exit(1);
});
