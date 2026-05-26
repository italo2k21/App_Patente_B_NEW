import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// POST - Save quiz history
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
    const { mode, totalQuestions, correctAnswers, errors, timeTaken, passed } = body;

    if (!mode || totalQuestions === undefined || correctAnswers === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const history = await db.quizHistory.create({
      data: {
        userId: payload.userId,
        mode,
        totalQuestions,
        correctAnswers,
        errors: errors ?? 0,
        timeTaken: timeTaken ?? 0,
        passed: passed ?? false,
      },
    });

    return NextResponse.json({ history });
  } catch (error) {
    console.error('Quiz history save error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET - Get quiz history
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

    const history = await db.quizHistory.findMany({
      where: { userId: payload.userId },
      orderBy: { completedAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ history });
  } catch (error) {
    console.error('Quiz history load error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
