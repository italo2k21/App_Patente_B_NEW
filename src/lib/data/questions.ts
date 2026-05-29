// Official Italian Patente B question format: Vero/Falso (True/False)
// Questions are loaded from /questions.json at runtime (7144 official questions)
// Spanish translations are loaded from /questions_es.json and merged at runtime
// On-demand translation via /api/translate for missing translations

export interface Question {
  id: number;
  cat: string;       // main category id (matches CATS[].id)
  sub: string;       // subcategory name (Italian)
  sub_es?: string;   // subcategory name (Spanish)
  blocco: string;    // official block number
  text: string;      // question text in Italian
  text_es?: string;  // question text in Spanish
  answer: boolean;   // true = Vero, false = Falso
  imageFiles?: string[]; // sign images relative to /signs/ directory
}

// Helper to get question text in the selected language
export function getQuestionText(q: Question, lang: 'it' | 'es'): string {
  if (lang === 'es' && q.text_es) return q.text_es;
  return q.text;
}

// Helper to get subcategory name in the selected language
export function getSubName(q: Question, lang: 'it' | 'es'): string {
  if (lang === 'es' && q.sub_es) return q.sub_es;
  return q.sub;
}

// Check if a question has Spanish translation
export function hasSpanishTranslation(q: Question): boolean {
  return !!q.text_es;
}

// Check if a question has an associated image
export function hasImage(q: Question): boolean {
  return !!(q.imageFiles && q.imageFiles.length > 0);
}

// Get image URLs for a question (returns full paths)
// Images can be in /signs/ or /figures/ directories - the path is included in imageFiles
export function getQuestionImages(q: Question): string[] {
  if (!q.imageFiles || q.imageFiles.length === 0) return [];
  return q.imageFiles.map(f => {
    // If the path already includes a directory prefix (e.g., "figures/figura_654.png"), use it directly under /
    if (f.includes('/')) return `/${f}`;
    // Otherwise, assume it's a sign image in /signs/
    return `/signs/${f}`;
  });
}

// Cache for loaded questions
let _questionsCache: Question[] | null = null;

// Client-side translation cache (persisted in sessionStorage)
const TRANSLATION_CACHE_KEY = 'patente-b-es-cache';

function loadTranslationCache(): Record<number, { text_es?: string; sub_es?: string }> {
  if (typeof window === 'undefined') return {};
  try {
    const stored = sessionStorage.getItem(TRANSLATION_CACHE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function saveTranslationCache(cache: Record<number, { text_es?: string; sub_es?: string }>): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // sessionStorage might be full
  }
}

// Merge client-side cache into questions
function mergeClientCache(data: Question[]): void {
  const cache = loadTranslationCache();
  for (const q of data) {
    const entry = cache[q.id];
    if (entry) {
      if (entry.text_es && !q.text_es) q.text_es = entry.text_es;
      if (entry.sub_es && !q.sub_es) q.sub_es = entry.sub_es;
    }
  }
}

// Version tracking for cache invalidation
let _cacheVersion = 0;

export async function loadQuestions(): Promise<Question[]> {
  if (_questionsCache) return _questionsCache;

  try {
    // Load Italian questions
    const res = await fetch('/questions.json');
    if (!res.ok) throw new Error('Failed to load questions');
    const data: Question[] = await res.json();

    // Try to load Spanish translations from static file (non-blocking, graceful fallback)
    try {
      const resEs = await fetch('/questions_es.json');
      if (resEs.ok) {
        const esData: Record<number, { text_es?: string; sub_es?: string }> = await resEs.json();
        // Merge Spanish translations into questions
        for (const q of data) {
          const es = esData[q.id];
          if (es) {
            if (es.text_es) q.text_es = es.text_es;
            if (es.sub_es) q.sub_es = es.sub_es;
          }
        }
      }
    } catch {
      // Spanish translations file not available yet
    }

    // Merge client-side cached translations
    mergeClientCache(data);

    // Load image mapping (fallback/override for questions that don't have imageFiles yet)
    // Note: imageFiles are now pre-merged into questions.json, but this provides
    // additional coverage for any questions that might be missing imageFiles
    try {
      const resImg = await fetch('/question-image-map.json');
      if (resImg.ok) {
        const imgMap: Record<number, { imageFiles: string[] }> = await resImg.json();
        for (const q of data) {
          // Only set imageFiles from the map if the question doesn't already have them
          if (!q.imageFiles || q.imageFiles.length === 0) {
            const entry = imgMap[q.id];
            if (entry?.imageFiles) {
              q.imageFiles = entry.imageFiles;
            }
          }
        }
      }
    } catch {
      // Image mapping not available - questions.json already has imageFiles pre-merged
    }

    _questionsCache = data;
    _cacheVersion++;
    return data;
  } catch (error) {
    console.error('Error loading questions:', error);
    return [];
  }
}

// Translate a batch of questions on demand via API
// Translates progressively in chunks of 10, calling onProgress after each chunk
export async function translateQuestionsOnDemand(
  questions: Question[],
  onProgress?: (translated: number, total: number) => void
): Promise<void> {
  if (questions.length === 0) return;

  // Filter to only questions that need translation
  const needsTranslation = questions.filter(q => !q.text_es);
  if (needsTranslation.length === 0) return;

  const CHUNK_SIZE = 10;
  let totalTranslated = 0;
  const cache = loadTranslationCache();

  // Process in chunks for better reliability and progressive updates
  for (let i = 0; i < needsTranslation.length; i += CHUNK_SIZE) {
    const chunk = needsTranslation.slice(i, i + CHUNK_SIZE);

    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questions: chunk.map(q => ({
            id: q.id,
            text: q.text,
            sub: q.sub,
            cat: q.cat,
          })),
        }),
      });

      if (!res.ok) {
        console.error('Translation API returned status:', res.status);
        continue;
      }

      const { translations } = await res.json();
      if (!translations) continue;

      // Apply translations to the cached questions
      for (const q of chunk) {
        const t = translations[q.id];
        if (t) {
          if (t.text_es) {
            q.text_es = t.text_es;
            cache[q.id] = { ...cache[q.id], text_es: t.text_es };
            totalTranslated++;
          }
          if (t.sub_es) {
            q.sub_es = t.sub_es;
            cache[q.id] = { ...cache[q.id], sub_es: t.sub_es };
          }
        }
      }

      // Save progress to client-side cache
      saveTranslationCache(cache);

      // Notify progress
      if (onProgress) {
        onProgress(totalTranslated, needsTranslation.length);
      }
    } catch (error) {
      console.error('On-demand translation chunk failed:', error);
      // Continue with next chunk instead of failing entirely
    }
  }
}

export function clearQuestionsCache(): void {
  _questionsCache = null;
  _cacheVersion++;
}

// Synchronous getter for cached questions (returns empty array if not loaded)
export function getQuestions(): Question[] {
  return _questionsCache ?? [];
}

// Get cache version for re-render triggers
export function getCacheVersion(): number {
  return _cacheVersion;
}
