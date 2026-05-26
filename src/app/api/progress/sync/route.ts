import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { xp, streak, lives, progress, learnedSigns, signQuizScore, stars, bookmarks } = body;

    // Update or create user progress
    const existing = await db.userProgress.findUnique({ where: { userId: payload.userId } });

    if (existing) {
      await db.userProgress.update({
        where: { userId: payload.userId },
        data: {
          xp: xp ?? existing.xp,
          streak: streak ?? existing.streak,
          lives: lives ?? existing.lives,
          answered: progress?.answered ?? existing.answered,
          correct: progress?.correct ?? existing.correct,
          total: progress?.total ?? existing.total,
          learnedSigns: Array.isArray(learnedSigns) ? learnedSigns.join(',') : existing.learnedSigns,
          signQuizScore: signQuizScore ?? existing.signQuizScore,
          stars: typeof stars === 'object' ? JSON.stringify(stars) : existing.stars,
          bookmarks: Array.isArray(bookmarks) ? JSON.stringify(bookmarks) : existing.bookmarks,
        },
      });
    } else {
      await db.userProgress.create({
        data: {
          userId: payload.userId,
          xp: xp ?? 0,
          streak: streak ?? 1,
          lives: lives ?? 5,
          answered: progress?.answered ?? 0,
          correct: progress?.correct ?? 0,
          total: progress?.total ?? 700,
          learnedSigns: Array.isArray(learnedSigns) ? learnedSigns.join(',') : '',
          signQuizScore: signQuizScore ?? 0,
          stars: typeof stars === 'object' ? JSON.stringify(stars) : '{}',
          bookmarks: Array.isArray(bookmarks) ? JSON.stringify(bookmarks) : '[]',
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Progress sync error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
