// Official Italian Patente B question format: Vero/Falso (True/False)
// Questions are loaded from /questions.json at runtime (7144 official questions)
// This file only defines the TypeScript interface and a hook for loading questions.

export interface Question {
  id: number;
  cat: string;       // main category id (matches CATS[].id)
  sub: string;       // subcategory name (Italian)
  blocco: string;    // official block number
  text: string;      // question text in Italian
  answer: boolean;   // true = Vero, false = Falso
}

// Cache for loaded questions
let _questionsCache: Question[] | null = null;

export async function loadQuestions(): Promise<Question[]> {
  if (_questionsCache) return _questionsCache;
  
  try {
    const res = await fetch('/questions.json');
    if (!res.ok) throw new Error('Failed to load questions');
    const data: Question[] = await res.json();
    _questionsCache = data;
    return data;
  } catch (error) {
    console.error('Error loading questions:', error);
    return [];
  }
}

export function clearQuestionsCache(): void {
  _questionsCache = null;
}

// Synchronous getter for cached questions (returns empty array if not loaded)
export function getQuestions(): Question[] {
  return _questionsCache ?? [];
}
