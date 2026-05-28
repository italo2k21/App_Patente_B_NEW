#!/usr/bin/env node
/**
 * Simple chunk translator with 429 handling
 * Usage: node scripts/translate-chunk.mjs [batches=10]
 */
import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const QUESTIONS_FILE = path.join(PROJECT_ROOT, 'public', 'questions.json');
const OUTPUT_FILE = path.join(PROJECT_ROOT, 'public', 'questions_es.json');
const BATCH_SIZE = 10;
const DELAY_MS = 3000;
const MAX_BATCHES = parseInt(process.argv[2] || '10', 10);
const RETRY_DELAY = 30000; // 30s wait on 429

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  console.log('Loading data...');
  const questions = JSON.parse(fs.readFileSync(QUESTIONS_FILE, 'utf-8'));
  let existing = {};
  if (fs.existsSync(OUTPUT_FILE)) {
    existing = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf-8'));
  }

  const subEsMap = {};
  for (const q of questions) {
    const entry = existing[q.id];
    if (entry?.sub_es) subEsMap[q.sub] = entry.sub_es;
  }

  let needsText = questions.filter(q => !existing[q.id]?.text_es);
  let totalDone = Object.values(existing).filter(v => v.text_es).length;

  console.log(`Remaining: ${needsText.length}, Done: ${totalDone}/${questions.length}`);

  if (needsText.length === 0) {
    console.log('ALL DONE!');
    return;
  }

  const zai = await ZAI.create();
  console.log('ZAI initialized');

  const startTime = Date.now();
  let batchesDone = 0;
  let errors = 0;

  for (let i = 0; i < Math.min(needsText.length, MAX_BATCHES * BATCH_SIZE); i += BATCH_SIZE) {
    const batch = needsText.slice(i, i + BATCH_SIZE);

    let success = false;
    let retries = 0;

    while (!success && retries < 3) {
      try {
        const input = batch.map((q, idx) => `${idx + 1}|${q.id}|${q.text}`).join('\n');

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

        const lines = (completion.choices[0]?.message?.content || '').trim().split('\n');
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

        fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing));
        batchesDone++;
        errors = 0;
        success = true;

        const pct = (totalDone / questions.length * 100).toFixed(1);
        console.log(`Batch ${batchesDone}: +${batchDone} (${totalDone}/${questions.length} = ${pct}%)`);

      } catch (error) {
        const is429 = error.message?.includes('429');
        retries++;
        errors++;

        if (is429) {
          console.log(`Rate limited. Waiting ${RETRY_DELAY/1000}s (retry ${retries}/3)...`);
          await sleep(RETRY_DELAY);
        } else {
          console.error(`Error: ${error.message?.substring(0, 100)}`);
          if (errors >= 3) {
            console.log('Too many errors. Stopping.');
            return;
          }
          await sleep(5000);
        }
      }
    }

    if (!success) {
      console.log(`Skipping batch after 3 retries.`);
    }

    await sleep(DELAY_MS);
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
  console.log(`Finished. ${totalDone}/${questions.length} (${(totalDone/questions.length*100).toFixed(1)}%) in ${elapsed}s. Remaining: ${questions.length - totalDone}`);
}

main().catch(err => {
  console.error('Fatal:', err?.message || err);
  process.exit(1);
});
