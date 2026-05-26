import { scryptSync, randomBytes, timingSafeEqual, createHmac } from 'crypto';

const SECRET = process.env.AUTH_SECRET || 'patente-b-dev-secret-key-2025';

// Password hashing using scrypt
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

// Verify password against stored hash
export function verifyPassword(password: string, hash: string): boolean {
  const [salt, storedKey] = hash.split(':');
  if (!salt || !storedKey) return false;
  const derivedKey = scryptSync(password, salt, 64).toString('hex');
  return timingSafeEqual(Buffer.from(derivedKey), Buffer.from(storedKey));
}

// Generate a signed token
export function generateToken(userId: string): string {
  const payload = JSON.stringify({ userId, ts: Date.now() });
  const signature = createHmac('sha256', SECRET).update(payload).digest('hex');
  return Buffer.from(`${payload}.${signature}`).toString('base64');
}

// Verify and decode a token
export function verifyToken(token: string): { userId: string } | null {
  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const [payload, signature] = decoded.split('.');
    if (!payload || !signature) return null;

    const expectedSig = createHmac('sha256', SECRET).update(payload).digest('hex');
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) return null;

    const data = JSON.parse(payload);
    // Token expires after 30 days
    if (Date.now() - data.ts > 30 * 24 * 60 * 60 * 1000) return null;

    return { userId: data.userId };
  } catch {
    return null;
  }
}
