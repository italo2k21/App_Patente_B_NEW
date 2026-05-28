import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

// In-memory translation cache (resets on server restart, but questions_es.json persists)
const translationCache = new Map<number, { text_es: string; sub_es?: string }>();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { questions } = body as { 
      questions: { id: number; text: string; sub: string; cat: string }[] 
    };

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json({ error: 'No questions provided' }, { status: 400 });
    }

    // Limit batch size to avoid token limits
    const batchQuestions = questions.slice(0, 30);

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

      const questionsList = toTranslate.map((q, idx) =>
        `[${idx + 1}] (ID:${q.id}) ${q.text}`
      ).join('\n');

      // Collect unique subcategories to translate
      const uniqueSubs = [...new Set(toTranslate.map(q => q.sub))];
      const subList = uniqueSubs.map((s, idx) => `[S${idx + 1}] ${s}`).join('\n');

      const completion = await zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are a professional Italian-to-Spanish translator specializing in driving/traffic exam content for the Italian Patente B exam.

RULES:
- Translate Italian driving exam questions to Spanish precisely
- Use formal, clear Spanish
- Keep technical terms accurate (e.g., "ciclomotore" → "ciclomotor", "autostrada" → "autopista")
- Keep measurements, numbers, and references unchanged (e.g., "50 cm³", "45 km/h", "D.Lgs. 285/1992")
- Do NOT change whether the statement is true or false
- Also translate the subcategory names

FORMAT - Return TWO sections:

===QUESTIONS===
[N] SPANISH_TRANSLATION

===SUBCATEGORIES===
[S[N]] SPANISH_TRANSLATION`
          },
          {
            role: 'user',
            content: `Translate these ${toTranslate.length} Italian driving exam questions to Spanish:

===QUESTIONS===
${questionsList}

===SUBCATEGORIES===
${subList}`
          }
        ],
        temperature: 0.1,
      });

      const responseText = completion.choices[0]?.message?.content || '';

      // Parse question translations
      const questionsSection = responseText.split('===SUBCATEGORIES===')[0] || '';
      const questionLines = questionsSection.replace('===QUESTIONS===', '').trim().split('\n').filter(l => l.trim());

      for (let i = 0; i < toTranslate.length; i++) {
        const q = toTranslate[i];
        let translated = '';

        if (i < questionLines.length) {
          const line = questionLines[i].trim();
          // Remove [N] prefix patterns
          const bracketMatch = line.match(/^\[\d+\]\s*(?:\(ID:\d+\)\s*)?(.*)/);
          translated = bracketMatch ? bracketMatch[1].trim() : line;
        }

        if (!translated) translated = q.text; // Fallback to Italian

        const entry = { text_es: translated };
        translationCache.set(q.id, entry);
        results[q.id] = entry;
      }

      // Parse subcategory translations
      const subsSection = responseText.split('===SUBCATEGORIES===')[1] || '';
      const subLines = subsSection.trim().split('\n').filter(l => l.trim());
      const subTranslations: Record<string, string> = {};

      for (let i = 0; i < uniqueSubs.length && i < subLines.length; i++) {
        const line = subLines[i].trim();
        const match = line.match(/^\[S\d+\]\s*(.*)/);
        const translated = match ? match[1].trim() : line;
        subTranslations[uniqueSubs[i]] = translated;
      }

      // Apply subcategory translations to all results
      for (const q of toTranslate) {
        if (subTranslations[q.sub] && results[q.id]) {
          results[q.id].sub_es = subTranslations[q.sub];
          const cached = translationCache.get(q.id);
          if (cached) cached.sub_es = subTranslations[q.sub];
        }
      }
    }

    return NextResponse.json({ translations: results });
  } catch (error: any) {
    console.error('Translation API error:', error);
    return NextResponse.json({ error: 'Translation failed', details: error.message }, { status: 500 });
  }
}
