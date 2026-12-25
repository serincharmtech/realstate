import { headers } from 'next/headers';
import { and, count, eq, gte, lt } from 'drizzle-orm';
import { db } from '@/lib/db';
import { loginFailures } from '@/lib/db/schema';

// Admin login lockout: after MAX_FAILS wrong passwords from one connection
// within WINDOW_MS, that connection can't log in until the window has passed.
// The address is kept only as a salted hash, never in plain form.
export const MAX_FAILS = 5;
export const WINDOW_MS = 15 * 60 * 1000;

export async function clientKey(): Promise<string> {
  const h = await headers();
  const ip = h.get('cf-connecting-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown';
  const salt = process.env.JWT_SECRET || 'thalo-realestate';
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${ip}`));
  return 'ip:' + [...new Uint8Array(digest)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function isLockedOut(key: string): Promise<boolean> {
  const [row] = await db
    .select({ n: count() })
    .from(loginFailures)
    .where(and(eq(loginFailures.key, key), gte(loginFailures.createdAt, new Date(Date.now() - WINDOW_MS))));
  return (row?.n ?? 0) >= MAX_FAILS;
}

export async function recordLoginFailure(key: string) {
  await db.insert(loginFailures).values({ key });
  await db.delete(loginFailures).where(lt(loginFailures.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000)));
}

export async function clearLoginFailures(key: string) {
  await db.delete(loginFailures).where(eq(loginFailures.key, key));
}
