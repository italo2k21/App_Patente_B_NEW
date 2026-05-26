import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    let token: string | null = null;

    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else {
      token = request.cookies.get('auth-token')?.value ?? null;
    }

    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const progress = await db.userProgress.findUnique({
      where: { userId: payload.userId },
    });

    if (!progress) {
      return NextResponse.json({ progress: null });
    }

    return NextResponse.json({
      progress: {
        xp: progress.xp,
        streak: progress.streak,
        lives: progress.lives,
        answered: progress.answered,
        correct: progress.correct,
        total: progress.total,
        learnedSigns: progress.learnedSigns ? progress.learnedSigns.split(',').filter(Boolean) : [],
        signQuizScore: progress.signQuizScore,
        stars: JSON.parse(progress.stars || '{}'),
        bookmarks: JSON.parse(progress.bookmarks || '[]'),
      },
    });
  } catch (error) {
    console.error('Progress load error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
