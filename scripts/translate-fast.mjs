#!/usr/bin/env node
/**
 * Fast batch translator for Patente B questions (Italian → Spanish)
 * Usage: node scripts/translate-fast.mjs [startFromIndex]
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
const BATCH_SIZE = 40;
const DELAY_MS = 1500;
const MAX_RETRIES = 3;

async function main() {
  const startIndex = parseInt(process.argv[2] || '0', 10);
  
  console.log('=== Fast Patente B Translator ===');
  
  const questions = JSON.parse(fs.readFileSync(QUESTIONS_FILE, 'utf-8'));
  let existing = {};
  if (fs.existsSync(OUTPUT_FILE)) {
    existing = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf-8'));
  }
  
  const needsText = questions.filter(q => !existing[q.id]?.text_es);
  console.log(`Total: ${questions.length}, Already translated: ${questions.length - needsText.length}, Remaining: ${needsText.length}`);
  
  if (needsText.length === 0) {
    console.log('All done!');
    return;
  }

  // Build sub_es map from existing data
  const subEsMap = {};
  for (const q of questions) {
    const entry = existing[q.id];
    if (entry?.sub_es) subEsMap[q.sub] = entry.sub_es;
  }
  console.log(`Subcategory translations cached: ${Object.keys(subEsMap).length}`);

  const zai = await ZAI.create();
  console.log('SDK ready. Starting translations...\n');
  
  let totalDone = questions.length - needsText.length;
  let errors = 0;
  const startTime = Date.now();

  for (let i = startIndex; i < needsText.length; i += BATCH_SIZE) {
    const batch = needsText.slice(i, i + BATCH_SIZE);
    
    for (let retry = 0; retry < MAX_RETRIES; retry++) {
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
        
        // Save progress
        fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing));
        
        const pct = (totalDone / questions.length * 100).toFixed(1);
        const elapsed = (Date.now() - startTime) / 1000;
        const rate = totalDone / (elapsed / 60);
        const remaining = ((questions.length - totalDone) / rate).toFixed(0);
        
        console.log(`Batch ${Math.floor(i / BATCH_SIZE) + 1}: +${batchDone} (${totalDone}/${questions.length} = ${pct}%) ~${remaining}min left`);
        
        break; // Success, no retry needed
      } catch (error) {
        console.error(`  Retry ${retry + 1}: ${error.message}`);
        if (retry < MAX_RETRIES - 1) {
          await delay(5000);
        } else {
          errors += batch.length;
          console.error(`  Skipping batch starting at ${i}`);
        }
      }
    }
    
    await delay(DELAY_MS);
  }

  // Final save with formatting
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing, null, 2));
  
  const totalWithText = Object.values(existing).filter(v => v.text_es).length;
  console.log(`\n=== Done! ${totalWithText}/${questions.length} translated, ${errors} errors ===`);
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

main().catch(console.error);
