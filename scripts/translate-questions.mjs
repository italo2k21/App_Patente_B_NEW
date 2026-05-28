#!/usr/bin/env node
/**
 * Batch translation script for Italian Patente B questions → Spanish
 * Uses z-ai-web-dev-sdk to translate questions in batches
 * Saves progress incrementally to allow resuming
 * 
 * Usage: node scripts/translate-questions.mjs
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
const BATCH_SIZE = 25; // questions per batch
const DELAY_MS = 2000; // delay between API calls to avoid rate limiting

async function main() {
  console.log('=== Patente B Question Translation Script ===');
  console.log('Loading questions...');
  
  const questions = JSON.parse(fs.readFileSync(QUESTIONS_FILE, 'utf-8'));
  console.log(`Total questions: ${questions.length}`);
  
  // Load existing translations (for resuming)
  let existing = {};
  if (fs.existsSync(OUTPUT_FILE)) {
    try {
      existing = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf-8'));
      console.log(`Found ${Object.keys(existing).length} existing translations`);
    } catch {
      console.log('Could not parse existing translations, starting fresh');
    }
  }
  
  // Identify questions that need translation
  const needsTranslation = questions.filter(q => !existing[q.id]?.text_es);
  console.log(`Questions needing translation: ${needsTranslation.length}`);
  
  if (needsTranslation.length === 0) {
    console.log('All questions already translated!');
    return;
  }

  // Initialize AI SDK
  console.log('Initializing AI SDK...');
  const zai = await ZAI.create();
  
  // Translate subcategories first (unique values only)
  console.log('\n--- Translating subcategories ---');
  const uniqueSubs = new Map();
  for (const q of questions) {
    if (!uniqueSubs.has(q.sub) && !existing[q.id]?.sub_es) {
      uniqueSubs.set(q.sub, q.cat);
    }
  }
  console.log(`Unique subcategories to translate: ${uniqueSubs.size}`);
  
  const subTranslations = {};
  if (uniqueSubs.size > 0) {
    const subEntries = [...uniqueSubs.entries()];
    const subBatchSize = 50;
    
    for (let i = 0; i < subEntries.length; i += subBatchSize) {
      const batch = subEntries.slice(i, i + subBatchSize);
      const subList = batch.map(([sub, cat]) => `${cat}: ${sub}`).join('\n');
      
      try {
        const completion = await zai.chat.completions.create({
          messages: [
            {
              role: 'system',
              content: `You are a professional Italian-to-Spanish translator specializing in driving/traffic terminology. 
Translate each Italian subcategory name to Spanish. Keep the format: CATEGORY: SPANISH_TRANSLATION
Be precise with legal/technical driving terms. Use formal Spanish (usted form context).
Return ONLY the translations, one per line, in the exact same order as input.`
            },
            {
              role: 'user',
              content: `Translate these Italian driving exam subcategory names to Spanish:\n${subList}`
            }
          ],
          temperature: 0.1,
        });
        
        const responseText = completion.choices[0]?.message?.content || '';
        const lines = responseText.trim().split('\n').filter(l => l.trim());
        
        for (let j = 0; j < batch.length && j < lines.length; j++) {
          const [italianSub] = batch[j];
          const line = lines[j].trim();
          // Extract Spanish part after ": " 
          const colonIdx = line.indexOf(': ');
          const spanishPart = colonIdx >= 0 ? line.substring(colonIdx + 2) : line;
          subTranslations[italianSub] = spanishPart;
        }
        
        console.log(`  Translated subcategories ${i + 1}-${Math.min(i + subBatchSize, subEntries.length)} of ${subEntries.length}`);
        await delay(DELAY_MS);
      } catch (error) {
        console.error(`  Error translating subcategories batch ${i}:`, error.message);
        await delay(5000);
      }
    }
  }
  
  // Apply subcategory translations to all questions
  for (const q of questions) {
    if (subTranslations[q.sub]) {
      if (!existing[q.id]) existing[q.id] = {};
      existing[q.id].sub_es = subTranslations[q.sub];
    }
  }
  
  // Save subcategory translations
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing, null, 0));
  console.log('Saved subcategory translations');
  
  // Now translate question text in batches
  console.log('\n--- Translating question text ---');
  const stillNeedsText = questions.filter(q => !existing[q.id]?.text_es);
  console.log(`Questions still needing text translation: ${stillNeedsText.length}`);
  
  let totalTranslated = 0;
  let errors = 0;
  
  for (let i = 0; i < stillNeedsText.length; i += BATCH_SIZE) {
    const batch = stillNeedsText.slice(i, i + BATCH_SIZE);
    
    const questionsList = batch.map((q, idx) => 
      `[${idx + 1}] (ID:${q.id}) ${q.text}`
    ).join('\n');
    
    try {
      const completion = await zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are a professional Italian-to-Spanish translator specializing in driving/traffic exam content.
Translate each Italian driving exam question to Spanish. These are True/False questions for the Italian Patente B exam.

Rules:
- Be precise with legal/technical driving terms (Italian highway code terminology)
- Use formal, clear Spanish
- Keep technical terms accurate (e.g., "ciclomotore" → "ciclomotor", "autostrada" → "autovía/autopista")
- Maintain the same meaning - do NOT change whether the statement is true or false
- Keep measurements, numbers, and references unchanged (e.g., "50 cm³", "45 km/h", "D.Lgs. 285/1992")
- Return ONLY the Spanish translations, numbered [1], [2], etc., one per line, in the EXACT same order`
          },
          {
            role: 'user',
            content: `Translate these ${batch.length} Italian driving exam questions to Spanish:\n\n${questionsList}`
          }
        ],
        temperature: 0.1,
      });
      
      const responseText = completion.choices[0]?.message?.content || '';
      const translationLines = responseText.trim().split('\n').filter(l => l.trim());
      
      // Parse translations
      for (let j = 0; j < batch.length; j++) {
        const q = batch[j];
        let translated = '';
        
        if (j < translationLines.length) {
          const line = translationLines[j].trim();
          // Remove [N] prefix if present
          const bracketMatch = line.match(/^\[\d+\]\s*\(ID:\d+\)\s*(.*)/);
          const bracketOnlyMatch = line.match(/^\[\d+\]\s*(.*)/);
          
          if (bracketMatch) {
            translated = bracketMatch[1].trim();
          } else if (bracketOnlyMatch) {
            translated = bracketOnlyMatch[1].trim();
          } else {
            translated = line;
          }
        }
        
        if (translated) {
          if (!existing[q.id]) existing[q.id] = {};
          existing[q.id].text_es = translated;
          // Ensure sub_es is also set
          if (!existing[q.id].sub_es && subTranslations[q.sub]) {
            existing[q.id].sub_es = subTranslations[q.sub];
          }
          totalTranslated++;
        } else {
          errors++;
          console.error(`  Warning: No translation for question ID ${q.id}`);
        }
      }
      
      // Save progress after each batch
      fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing, null, 0));
      
      const progress = Math.min(i + BATCH_SIZE, stillNeedsText.length);
      const pct = ((Object.keys(existing).filter(id => existing[id]?.text_es).length) / questions.length * 100).toFixed(1);
      console.log(`  Batch ${Math.floor(i / BATCH_SIZE) + 1}: translated ${totalTranslated} total (${pct}%) - IDs ${batch[0].id}-${batch[batch.length-1].id}`);
      
      await delay(DELAY_MS);
    } catch (error) {
      console.error(`  Error in batch starting at ${i}:`, error.message);
      errors += batch.length;
      // Save whatever we have
      fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing, null, 0));
      await delay(5000);
    }
  }
  
  // Final save with pretty formatting
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing, null, 2));
  
  const totalWithText = Object.values(existing).filter(v => v.text_es).length;
  const totalWithSub = Object.values(existing).filter(v => v.sub_es).length;
  
  console.log('\n=== Translation Complete ===');
  console.log(`Total questions: ${questions.length}`);
  console.log(`Translated text (es): ${totalWithText}`);
  console.log(`Translated sub (es): ${totalWithSub}`);
  console.log(`Errors: ${errors}`);
  console.log(`Output: ${OUTPUT_FILE}`);
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

main().catch(console.error);
