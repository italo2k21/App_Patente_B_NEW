#!/usr/bin/env node
/**
 * Optimized batch translation script for Italian Patente B questions → Spanish
 * Uses larger batches and concurrent processing
 * 
 * Usage: node scripts/translate-questions-v2.mjs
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
const BATCH_SIZE = 40; // Larger batch = more efficient API usage
const DELAY_MS = 1500;

async function main() {
  console.log('=== Optimized Patente B Translation v2 ===');
  
  const questions = JSON.parse(fs.readFileSync(QUESTIONS_FILE, 'utf-8'));
  console.log(`Total questions: ${questions.length}`);
  
  // Load existing translations
  let existing = {};
  if (fs.existsSync(OUTPUT_FILE)) {
    try {
      existing = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf-8'));
      const hasText = Object.values(existing).filter(v => v.text_es).length;
      console.log(`Existing: ${Object.keys(existing).length} entries, ${hasText} with text_es`);
    } catch {
      console.log('Starting fresh');
    }
  }
  
  // Apply existing subcategory translations
  // Build sub_es mapping from existing data
  const subEsMap = {};
  for (const [id, entry] of Object.entries(existing)) {
    if (entry.sub_es) {
      const q = questions.find(q => q.id === Number(id));
      if (q) subEsMap[q.sub] = entry.sub_es;
    }
  }
  console.log(`Cached subcategory translations: ${Object.keys(subEsMap).length}`);

  // Translate missing subcategories first
  console.log('\n--- Translating missing subcategories ---');
  const missingSubs = new Map();
  for (const q of questions) {
    if (!subEsMap[q.sub] && !missingSubs.has(q.sub)) {
      missingSubs.set(q.sub, q.cat);
    }
  }
  console.log(`Missing subcategories: ${missingSubs.size}`);

  if (missingSubs.size > 0) {
    const zai = await ZAI.create();
    const subEntries = [...missingSubs.entries()];
    const subBatchSize = 100;
    
    for (let i = 0; i < subEntries.length; i += subBatchSize) {
      const batch = subEntries.slice(i, i + subBatchSize);
      const subList = batch.map(([sub, cat]) => `${cat}|${sub}`).join('\n');
      
      try {
        const completion = await zai.chat.completions.create({
          messages: [
            {
              role: 'system',
              content: `Traduce del italiano al español nombres de subcategorías de examen de conducir.
Formato: CATEGORÍA|TRADUCCIÓN_ESPAÑOL
Una por línea, mismo orden. Solo la traducción después de |.`
            },
            {
              role: 'user',
              content: subList
            }
          ],
          temperature: 0.1,
        });
        
        const lines = (completion.choices[0]?.message?.content || '').trim().split('\n');
        for (let j = 0; j < batch.length && j < lines.length; j++) {
          const [italianSub] = batch[j];
          const line = lines[j].trim();
          const pipeIdx = line.indexOf('|');
          const spanishPart = pipeIdx >= 0 ? line.substring(pipeIdx + 1).trim() : line;
          if (spanishPart) {
            subEsMap[italianSub] = spanishPart;
          }
        }
        console.log(`  Subcategories ${i + 1}-${Math.min(i + subBatchSize, subEntries.length)} done`);
        await delay(DELAY_MS);
      } catch (error) {
        console.error(`  Error: ${error.message}`);
        await delay(5000);
      }
    }
    
    // Apply sub_es to all questions
    for (const q of questions) {
      if (subEsMap[q.sub]) {
        if (!existing[q.id]) existing[q.id] = {};
        existing[q.id].sub_es = subEsMap[q.sub];
      }
    }
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing));
    console.log('Saved subcategory translations');
  }

  // Translate question text
  console.log('\n--- Translating question text ---');
  const needsText = questions.filter(q => !existing[q.id]?.text_es);
  console.log(`Questions needing text: ${needsText.length}`);

  if (needsText.length > 0) {
    const zai = await ZAI.create();
    let total = Object.values(existing).filter(v => v.text_es).length;
    
    for (let i = 0; i < needsText.length; i += BATCH_SIZE) {
      const batch = needsText.slice(i, i + BATCH_SIZE);
      
      // Group by subcategory for better context
      const questionsText = batch.map((q, idx) => 
        `${idx + 1}|${q.id}|${q.text}`
      ).join('\n');
      
      try {
        const completion = await zai.chat.completions.create({
          messages: [
            {
              role: 'system',
              content: `Eres un traductor profesional italiano→español especializado en exámenes de conducir (Patente B italiana).

Traduce cada pregunta al español. Reglas:
- Terminología precisa de tráfico/conducir
- Mantén números, medidas, referencias legales sin cambios
- No cambies si la afirmación es verdadera o falsa
- Formato: NÚMERO|ID|TRADUCCIÓN_ESPAÑOL
- Una por línea, mismo orden que el input`
            },
            {
              role: 'user',
              content: questionsText
            }
          ],
          temperature: 0.1,
        });
        
        const lines = (completion.choices[0]?.message?.content || '').trim().split('\n');
        
        for (let j = 0; j < batch.length; j++) {
          const q = batch[j];
          let translated = '';
          
          if (j < lines.length) {
            const line = lines[j].trim();
            // Parse format: NUMBER|ID|TRANSLATION
            const parts = line.split('|');
            if (parts.length >= 3) {
              translated = parts.slice(2).join('|').trim();
            } else if (parts.length === 2) {
              translated = parts[1].trim();
            } else {
              translated = line;
            }
          }
          
          if (translated) {
            if (!existing[q.id]) existing[q.id] = {};
            existing[q.id].text_es = translated;
            if (!existing[q.id].sub_es && subEsMap[q.sub]) {
              existing[q.id].sub_es = subEsMap[q.sub];
            }
            total++;
          }
        }
        
        // Save after each batch
        fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing));
        
        const pct = (total / questions.length * 100).toFixed(1);
        console.log(`  Batch ${Math.floor(i / BATCH_SIZE) + 1}: ${total}/${questions.length} (${pct}%) - IDs ${batch[0].id}-${batch[batch.length-1].id}`);
        
        await delay(DELAY_MS);
      } catch (error) {
        console.error(`  Error at batch ${i}: ${error.message}`);
        fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing));
        await delay(5000);
      }
    }
  }
  
  // Final save
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing, null, 2));
  
  const totalWithText = Object.values(existing).filter(v => v.text_es).length;
  const totalWithSub = Object.values(existing).filter(v => v.sub_es).length;
  console.log('\n=== Translation Complete ===');
  console.log(`Text ES: ${totalWithText}/7144`);
  console.log(`Sub ES: ${totalWithSub}/7144`);
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

main().catch(console.error);
