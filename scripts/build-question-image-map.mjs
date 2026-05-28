#!/usr/bin/env node
/**
 * Build question-image-map.json — maps each question that references an image
 * to its corresponding sign image(s) from the sign dictionary.
 * 
 * Matching strategy:
 * 1. Direct name match (subcategory name -> sign name)
 * 2. Partial/fuzzy name match (handle direction suffixes, behavioral variants, etc.)
 * 3. Manual overrides for known mismatches
 * 4. Category-based fallback for remaining unmatched questions
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const QUESTIONS_FILE = path.join(PROJECT_ROOT, 'public', 'questions.json');
const SIGNS_FILE = path.join(PROJECT_ROOT, 'public', 'signs-data.json');
const OUTPUT_FILE = path.join(PROJECT_ROOT, 'public', 'question-image-map.json');

function normalize(s) {
  return s.toUpperCase().trim()
    .replace(/[ÀÁÂÄÅ]/g, 'A').replace(/[ÈÉÊË]/g, 'E').replace(/[ÌÍÎÏ]/g, 'I')
    .replace(/[ÒÓÔÖØ]/g, 'O').replace(/[ÙÚÛÜ]/g, 'U')
    .replace(/[^A-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Manual overrides: subcategory name -> sign name(s) or image file(s)
const MANUAL_OVERRIDES = {
  // Direction variants — map to the base sign
  'Curva pericolosa a destra': 'CURVA A DESTRA',
  'Curva pericolosa a sinistra': 'CURVA A SINISTRA',
  'Caduta massi (da destra)': 'CADUTA MASSI',
  'Caduta massi (da sinistra)': 'CADUTA MASSI',
  'Doppia curva (la prima a destra)': 'DOPPIA CURVA, LA PRIMA A DESTRA',
  'Doppia curva (la prima a sinistra)': 'DOPPIA CURVA, LA PRIMA A SINISTRA',
  'Curva pericolosa a destra (comportamento)': 'CURVA A DESTRA',
  'Curva pericolosa a sinistra (comportamento)': 'CURVA A SINISTRA',
  
  // Behavioral variants — same sign
  'Attraversamento pedonale (comportamento)': 'ATTRAVERSAMENTO PEDONALE (Pericolo)',
  'Attraversamento ciclabile (comportamento)': 'ATTRAVERSAMENTO CICLABILE (Pericolo)',
  'Bambini (comportamento)': 'BAMBINI',
  'Restringimento (comportamento)': 'RESTRINGIMENTO',
  'Dossi (comportamento)': 'DOSSO',
  'Strada scivolosa (comportamento)': 'STRADA SCIVOLOSA',
  'Strada deformata (comportamento)': 'STRADA DEFORMATA',
  'Incrocio (comportamento)': 'INCROCIO',
  'Rotatoria (comportamento)': 'ROTATORIA',
  'Semaforo (comportamento)': 'SEMAFORO',
  'Passaggio a livello (comportamento)': 'PASSAGGIO A LIVELLO CON BARRIERE O SEMIBARRIERE',
  'Passaggio a livello senza barriere (comportamento)': 'PASSAGGIO A LIVELLO SENZA BARRIERE',
  
  // ALT variants
  'ALT - Dogana': 'ALT',
  'ALT - Polizia': 'ALT',
  'ALT - Stazione': 'ALT',
  
  // Specific mappings
  'Banchina cedevole': 'BANCHINA PERICOLOSA',
  'Barriera normale': 'PASSAGGIO A LIVELLO CON BARRIERE O SEMIBARRIERE',
  'Cantiere mobile con restringimento della carreggiata': 'RESTRINGIMENTO',
  'Corsia di destra chiusa': 'SELEZIONE DIREZIONALE',
  'Delineatori di curve strette o di tornanti': 'DOPPIA CURVA, LA PRIMA A DESTRA',
  'Delineatori di incroci a "T"': 'INCROCIO',
  'Delineatori di margine per gallerie': 'GALLERIA',
  'Delineatori speciali di ostacolo': 'OSTACOLO',
  'Rotatoria - Presegnalazione': 'ROTATORIA',
  'Stesso senso di marcia': 'DIREZIONE OBBLIGATORIA A DESTRA',
  'Senso unico': 'DIREZIONE OBBLIGATORIA A DESTRA',
  'Corsia riservata': 'CORSIA RISERVATA',
  'Attraversamento tram e filobus': 'ATTRAVERSAMENTO TRANVIARIO',
  
  // Semafori (traffic lights) - no specific sign image, use the traffic light category
  'Semaforo a tre luci': 'SEMAFORO',
  'Semaforo a due luci': 'SEMAFORO',
  'Semaforo per corsie reversibili': 'SEMAFORO',
  'Semaforo pedonale': 'SEMAFORO',
  'Semaforo verde lampeggiante': 'SEMAFORO',
  
  // Dashboard symbols (veicolo_motore category) - these reference dashboard warning lights
  'Spia del liquido di raffreddamento': 'sign_p001_00_altro.jpeg',
  'Spia dell\'olio': 'sign_p001_00_altro.jpeg',
  'Spia della batteria': 'sign_p001_00_altro.jpeg',
  'Spia degli abbaglianti': 'sign_p001_00_altro.jpeg',
  'Spia delle cinture di sicurezza': 'sign_p001_00_altro.jpeg',
  'Spia del freno di stazionamento': 'sign_p001_00_altro.jpeg',
  'Spia della pressione degli pneumatici': 'sign_p001_00_altro.jpeg',
  'Spia del servofreno': 'sign_p001_00_altro.jpeg',
  'Spia ABS': 'sign_p001_00_altro.jpeg',
  'Spia airbag': 'sign_p001_00_altro.jpeg',
  
  // Horizontal signage - use relevant images
  'Strisce longitudinali': 'sign_p058_00_orizzontale.png',
  'Strisce di margine': 'sign_p058_00_orizzontale.png',
  'Linea continua': 'sign_p058_00_orizzontale.png',
  'Linea discontinua': 'sign_p058_00_orizzontale.png',
  'Attraversamento pedonale (segnale orizzontale)': 'sign_p058_00_orizzontale.png',
  'Strisce pedonali': 'sign_p058_00_orizzontale.png',
};

// Image keywords — questions containing these reference an image
const IMAGE_KEYWORDS = [
  'raffigurato', 'raffigurata', 'nella figura', 'il simbolo raffigurato',
  'il segnale raffigurato', 'il cartello', 'il pannello', 'la figura',
  'le figura', 'nella fotografia', 'nello schema', 'nel disegno',
  'simbolo raffigurato', 'segnale raffigurato', 'pannello raffigurato',
];

function main() {
  console.log('Building question-image-map.json...');
  
  const questions = JSON.parse(fs.readFileSync(QUESTIONS_FILE, 'utf-8'));
  const signsData = JSON.parse(fs.readFileSync(SIGNS_FILE, 'utf-8'));
  const signs = signsData.signs;
  
  // Build sign name -> sign data lookup (multiple normalization forms)
  const signByName = new Map();
  for (const sign of signs) {
    const names = [sign.name];
    if (sign.name_es) names.push(sign.name_es);
    
    for (const name of names) {
      const norm = normalize(name);
      signByName.set(norm, sign);
      // Also add without parenthetical suffix
      const noParen = norm.replace(/\s*\(.*\)\s*/g, '').trim();
      if (noParen !== norm) signByName.set(noParen, sign);
      // Also add first part before comma
      const firstPart = norm.split(',')[0].trim();
      if (firstPart !== norm) signByName.set(firstPart, sign);
    }
  }
  
  // Build subcategory -> images mapping
  const subToImages = {};
  let autoMatched = 0;
  let manualMatched = 0;
  let fuzzyMatched = 0;
  
  // Get all unique subcategories from image-referencing questions
  const imageSubs = new Set();
  for (const q of questions) {
    const text = (q.text || '').toLowerCase();
    if (IMAGE_KEYWORDS.some(kw => text.includes(kw))) {
      const sub = (q.sub || '').trim();
      if (sub) imageSubs.add(sub);
    }
  }
  
  for (const sub of imageSubs) {
    if (!sub) continue;
    
    // 1. Manual override
    if (MANUAL_OVERRIDES[sub]) {
      const override = MANUAL_OVERRIDES[sub];
      // Check if it's a direct image filename
      if (override.startsWith('sign_')) {
        subToImages[sub] = [override];
        manualMatched++;
        continue;
      }
      // Otherwise it's a sign name
      const norm = normalize(override);
      const sign = signByName.get(norm);
      if (sign) {
        subToImages[sub] = sign.allImages || [sign.imageFile];
        manualMatched++;
        continue;
      }
    }
    
    // 2. Direct name match
    const normSub = normalize(sub);
    // Remove "(comportamento)" suffix for matching
    const baseSub = normSub.replace(/\s*COMPORTAMENTO\s*/g, '').trim();
    
    let sign = signByName.get(normSub) || signByName.get(baseSub);
    if (sign) {
      subToImages[sub] = sign.allImages || [sign.imageFile];
      autoMatched++;
      continue;
    }
    
    // 3. Fuzzy matching - check if any sign name contains this subcategory or vice versa
    let found = false;
    for (const [normSign, s] of signByName) {
      if (normSign.length < 5) continue; // Skip very short names
      if (baseSub.includes(normSign) || normSign.includes(baseSub)) {
        subToImages[sub] = s.allImages || [s.imageFile];
        fuzzyMatched++;
        found = true;
        break;
      }
    }
    if (found) continue;
    
    // 4. Try matching individual words
    const words = baseSub.split(' ').filter(w => w.length > 3);
    let bestMatch = null;
    let bestScore = 0;
    for (const [normSign, s] of signByName) {
      const signWords = normSign.split(' ').filter(w => w.length > 3);
      const commonWords = words.filter(w => signWords.includes(w));
      const score = commonWords.length / Math.max(words.length, 1);
      if (score > bestScore && score >= 0.5) {
        bestScore = score;
        bestMatch = s;
      }
    }
    if (bestMatch) {
      subToImages[sub] = bestMatch.allImages || [bestMatch.imageFile];
      fuzzyMatched++;
    }
  }
  
  // Build the final question -> images mapping
  const questionImageMap = {};
  let totalMapped = 0;
  let totalImageQs = 0;
  
  for (const q of questions) {
    const text = (q.text || '').toLowerCase();
    const isImageQ = IMAGE_KEYWORDS.some(kw => text.includes(kw));
    
    if (!isImageQ) continue;
    totalImageQs++;
    
    const sub = (q.sub || '').trim();
    const images = subToImages[sub];
    
    if (images && images.length > 0) {
      questionImageMap[q.id] = {
        imageFiles: images,
        sub: sub,
        cat: q.cat,
      };
      totalMapped++;
    }
  }
  
  // Save the mapping
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(questionImageMap, null, 2));
  
  console.log(`\nResults:`);
  console.log(`  Total questions: ${questions.length}`);
  console.log(`  Image-referencing questions: ${totalImageQs}`);
  console.log(`  Questions mapped to images: ${totalMapped} (${(totalMapped/totalImageQs*100).toFixed(1)}%)`);
  console.log(`  Unmapped: ${totalImageQs - totalMapped}`);
  console.log(`\n  Auto-matched subs: ${autoMatched}`);
  console.log(`  Manual-matched subs: ${manualMatched}`);
  console.log(`  Fuzzy-matched subs: ${fuzzyMatched}`);
  console.log(`\nSaved to: ${OUTPUT_FILE}`);
  
  // Show unmatched subcategories
  const unmatched = new Set();
  for (const q of questions) {
    const text = (q.text || '').toLowerCase();
    if (IMAGE_KEYWORDS.some(kw => text.includes(kw))) {
      const sub = (q.sub || '').trim();
      if (sub && !subToImages[sub]) unmatched.add(sub);
    }
  }
  if (unmatched.size > 0) {
    console.log(`\nUnmatched subcategories (${unmatched.size}):`);
    for (const sub of sorted(unmatched).slice(0, 20)) {
      console.log(`  "${sub}"`);
    }
  }
}

function sorted(set) {
  return [...set].sort();
}

main();
