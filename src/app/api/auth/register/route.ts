import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword, generateToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password, email, displayName } = body;

    // Validate
    if (!username || username.length < 3) {
      return NextResponse.json(
        { error: 'Username must be at least 3 characters' },
        { status: 400 }
      );
    }
    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    // Check if username already exists
    const existing = await db.user.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json(
        { error: 'Username already taken' },
        { status: 409 }
      );
    }

    // Create user
    const passwordHash = hashPassword(password);
    const user = await db.user.create({
      data: {
        username,
        email: email || null,
        displayName: displayName || null,
        passwordHash,
        userProgress: {
          create: {
            xp: 0,
            streak: 1,
            lives: 5,
            answered: 0,
            correct: 0,
            total: 700,
            learnedSigns: '',
            signQuizScore: 0,
            stars: '{}',
            bookmarks: '[]',
          },
        },
      },
    });

    const token = generateToken(user.id);

    const response = NextResponse.json({
      user: { id: user.id, username: user.username, displayName: user.displayName },
      token,
    });

    // Set auth cookie
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
