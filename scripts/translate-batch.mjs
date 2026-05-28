#!/usr/bin/env node
/**
 * Continuous batch translator - translates all remaining questions
 * Runs in a loop, 10 questions per API call, saves after each batch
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
const DELAY_MS = 1500;

async function main() {
  console.log('=== Continuous Batch Translator ===');
  console.log('Started at:', new Date().toISOString());

  const questions = JSON.parse(fs.readFileSync(QUESTIONS_FILE, 'utf-8'));
  let existing = {};
  if (fs.existsSync(OUTPUT_FILE)) {
    existing = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf-8'));
  }

  // Build subcategory map
  const subEsMap = {};
  for (const q of questions) {
    const entry = existing[q.id];
    if (entry?.sub_es) subEsMap[q.sub] = entry.sub_es;
  }
  console.log('Subcategory translations cached:', Object.keys(subEsMap).length);

  let needsText = questions.filter(q => !existing[q.id]?.text_es);
  let totalDone = Object.values(existing).filter(v => v.text_es).length;
  console.log('Already translated:', totalDone, '/', questions.length);
  console.log('Remaining:', needsText.length);

  if (needsText.length === 0) {
    console.log('All done!');
    return;
  }

  const zai = await ZAI.create();
  console.log('SDK ready. Starting translations...\n');

  const startTime = Date.now();
  let errors = 0;
  let consecutiveErrors = 0;

  for (let i = 0; i < needsText.length; i += BATCH_SIZE) {
    const batch = needsText.slice(i, i + BATCH_SIZE);

    try {
      const input = batch.map((q, idx) =>
        `${idx + 1}|${q.id}|${q.text}`
      ).join('\n');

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

      // Save progress
      fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing));

      consecutiveErrors = 0;
      const pct = (totalDone / questions.length * 100).toFixed(1);
      const elapsed = (Date.now() - startTime) / 1000;
      const rate = totalDone / (elapsed / 60);
      const remaining = rate > 0 ? ((questions.length - totalDone) / rate).toFixed(0) : '?';

      console.log(`Batch ${Math.floor(i / BATCH_SIZE) + 1}: +${batchDone} (${totalDone}/${questions.length} = ${pct}%) ~${remaining}min left`);

    } catch (error) {
      errors++;
      consecutiveErrors++;
      console.error(`Error at batch ${i}: ${error.message}`);

      if (consecutiveErrors >= 5) {
        console.error('Too many consecutive errors. Waiting 30 seconds...');
        await new Promise(r => setTimeout(r, 30000));
        consecutiveErrors = 0;
      }
    }

    await new Promise(r => setTimeout(r, DELAY_MS));
  }

  // Final save with formatting
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing, null, 2));

  const totalWithText = Object.values(existing).filter(v => v.text_es).length;
  console.log(`\n=== Done! ${totalWithText}/${questions.length} translated, ${errors} errors ===`);
  console.log('Finished at:', new Date().toISOString());
}

main().catch(console.error);
