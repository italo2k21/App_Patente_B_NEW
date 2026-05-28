import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

// In-memory translation cache (resets on server restart, but questions_es.json persists)
const translationCache = new Map<number, { text_es: string; sub_es?: string }>();

export const maxDuration = 60; // Allow up to 60 seconds for translation

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { questions } = body as { 
      questions: { id: number; text: string; sub: string; cat: string }[] 
    };

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json({ error: 'No questions provided' }, { status: 400 });
    }

    // Process up to 10 questions per request for reliability
    const batchQuestions = questions.slice(0, 10);

    // Check which questions already have cached translations
    const toTranslate: typeof batchQuestions = [];
    const results: Record<number, { text_es: string; sub_es?: string }> = {};

    for (const q of batchQuestions) {
      const cached = translationCache.get(q.id);
      if (cached) {
        results[q.id] = cached;
      } else {
        toTranslate.push(q);
      }
    }

    // Translate uncached questions
    if (toTranslate.length > 0) {
      const zai = await ZAI.create();

      const input = toTranslate.map((q, idx) =>
        `${idx + 1}|${q.id}|${q.text}`
      ).join('\n');

      // Collect unique subcategories to translate
      const uniqueSubs = [...new Set(toTranslate.map(q => q.sub))];
      const subList = uniqueSubs.map((s, idx) => `[S${idx + 1}] ${s}`).join('\n');

      const completion = await zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `Eres un traductor profesional italiano→español especializado en exámenes de conducir (Patente B).
Traduce cada pregunta. Formato: NÚMERO|ID|TRADUCCIÓN_ESPAÑOL
Reglas: terminología precisa de tráfico, mantener números/medidas/referencias legales, no cambiar verdadero/falso.

También traduce las subcategorías:

===SUBCATEGORÍAS===
${subList}

Formato subcategorías: [S[N]] TRADUCCIÓN_ESPAÑOL`
          },
          {
            role: 'user',
            content: input
          }
        ],
        temperature: 0.1,
      });

      const responseText = completion.choices[0]?.message?.content || '';

      // Parse question translations - lines with N|ID|SPANISH format
      const lines = responseText.trim().split('\n').filter(l => l.trim());

      // Parse subcategory translations from the response
      const subTranslations: Record<string, string> = {};
      let inSubsSection = false;

      for (const line of lines) {
        const trimmed = line.trim();
        // Check for subcategory section marker
        if (trimmed.includes('===SUB') || trimmed.includes('===SUBCATEGOR')) {
          inSubsSection = true;
          continue;
        }
        
        if (inSubsSection) {
          const subMatch = trimmed.match(/^\[S\d+\]\s*(.*)/);
          if (subMatch) {
            const subIdx = parseInt(trimmed.match(/\[S(\d+)\]/)?.[1] || '0') - 1;
            if (subIdx >= 0 && subIdx < uniqueSubs.length) {
              subTranslations[uniqueSubs[subIdx]] = subMatch[1].trim();
            }
          }
        }
      }

      // Parse question translations (before subcategory section)
      const questionLines = lines.filter(l => {
        const trimmed = l.trim();
        // Skip subcategory section header
        if (trimmed.includes('===SUB')) return false;
        // Skip lines that start with [S (subcategory translations)
        if (/^\[S\d+\]/.test(trimmed)) return false;
        return true;
      });

      for (let i = 0; i < toTranslate.length; i++) {
        const q = toTranslate[i];
        let translated = '';

        if (i < questionLines.length) {
          const line = questionLines[i].trim();
          // Parse N|ID|SPANISH format
          const parts = line.split('|');
          if (parts.length >= 3) {
            translated = parts.slice(2).join('|').trim();
          } else if (parts.length === 2) {
            translated = parts[1].trim();
          } else {
            translated = line.replace(/^\[\d+\]\s*/, '').trim();
          }
        }

        if (!translated || translated.length < 5) translated = q.text; // Fallback to Italian

        const entry: { text_es: string; sub_es?: string } = { text_es: translated };
        
        // Apply subcategory translation
        if (subTranslations[q.sub]) {
          entry.sub_es = subTranslations[q.sub];
        }
        
        translationCache.set(q.id, entry);
        results[q.id] = entry;
      }
    }

    return NextResponse.json({ translations: results });
  } catch (error: any) {
    console.error('Translation API error:', error);
    return NextResponse.json({ error: 'Translation failed', details: error.message }, { status: 500 });
  }
}
