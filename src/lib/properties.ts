import { cache } from 'react';
import { and, asc, count, desc, eq, gte, ilike, lte, ne, or, sql, type SQL } from 'drizzle-orm';
import { db } from '@/lib/db';
import { properties } from '@/lib/db/schema';
import { idFromCode, isPurpose, isType, type PropertyType, type Purpose } from '@/lib/listing';
import { toPaisa } from '@/lib/utils';

export const PAGE_SIZE = 12;
export const SORTS = { new: 'Newest first', low: 'Lowest price', high: 'Highest price', big: 'Largest land' } as const;
export type Sort = keyof typeof SORTS;

export type Search = { purpose: Purpose; type?: PropertyType; area?: string; max?: number; beds?: number; q?: string; sort: Sort; page: number };
export type RawSearch = Record<string, string | string[] | undefined>;

/** Reads the address-bar filters. Anything odd is ignored, never an error. */
export function parseSearch(sp: RawSearch): Search {
  const get = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k])?.trim() || undefined;
  const int = (k: string, cap: number) => {
    const n = Number(get(k));
    return Number.isInteger(n) && n > 0 && n <= cap ? n : undefined;
  };
  const purpose = get('purpose');
  const type = get('type');
  const sort = get('sort');
  const p: Purpose = isPurpose(purpose) ? purpose : 'sale';
  return {
    purpose: p,
    type: isType(type) ? type : undefined,
    area: get('area')?.slice(0, 60),
    // The home-page form sends both budgets; only the one for this purpose counts.
    max: int('max', 1e11) ?? int(p === 'rent' ? 'maxRent' : 'maxSale', 1e11),
    beds: int('beds', 20),
    q: get('q')?.slice(0, 80),
    sort: sort && Object.hasOwn(SORTS, sort) ? (sort as Sort) : 'new',
    page: int('page', 1000) ?? 1,
  };
}

/** Query string for a search, leaving out the defaults. */
export function searchHref(s: Partial<Search>): string {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(s)) {
    if (v === undefined || (k === 'purpose' && v === 'sale') || (k === 'sort' && v === 'new') || (k === 'page' && v === 1)) continue;
    u.set(k, String(v));
  }
  const q = u.toString();
  return `/properties${q ? `?${q}` : ''}`;
}

const onSite = and(eq(properties.published, true), ne(properties.status, 'closed'));

export async function searchProperties(s: Search) {
  const where: (SQL | undefined)[] = [onSite, eq(properties.purpose, s.purpose)];
  if (s.type) where.push(eq(properties.type, s.type));
  if (s.area) where.push(eq(properties.area, s.area));
  if (s.max) where.push(lte(properties.priceTotal, toPaisa(s.max)));
  if (s.beds) where.push(gte(properties.beds, s.beds));
  if (s.q) {
    const like = `%${s.q.replace(/[\\%_]/g, '\\$&')}%`;
    const id = idFromCode(s.q);
    where.push(or(ilike(properties.title, like), ilike(properties.titleNe, like), ilike(properties.address, like), ilike(properties.area, like), id ? eq(properties.id, id) : undefined));
  }
  const order = {
    new: [desc(properties.createdAt)],
    low: [asc(properties.priceTotal)],
    high: [desc(properties.priceTotal)],
    big: [sql`${properties.landSqft} desc nulls last`],
  }[s.sort];
  const cond = and(...where);
  const [rows, [total]] = await Promise.all([
    db.select().from(properties).where(cond).orderBy(...order, desc(properties.id)).limit(PAGE_SIZE).offset((s.page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(properties).where(cond),
  ]);
  return { rows, total: total.n, pages: Math.max(1, Math.ceil(total.n / PAGE_SIZE)) };
}

export const getProperty = cache(async (slug: string) => {
  const [row] = await db.select().from(properties).where(and(eq(properties.slug, slug), eq(properties.published, true)));
  return row;
});

export async function similarTo(p: { id: number; type: string; purpose: string; area: string }) {
  return db
    .select()
    .from(properties)
    .where(and(onSite, eq(properties.type, p.type), eq(properties.purpose, p.purpose), ne(properties.id, p.id)))
    .orderBy(sql`(${properties.area} = ${p.area}) desc`, desc(properties.createdAt))
    .limit(3);
}

export async function homeListings() {
  const [rows, counts] = await Promise.all([
    db.select().from(properties).where(onSite).orderBy(desc(properties.featured), desc(properties.createdAt)).limit(7),
    db.select({ type: properties.type, purpose: properties.purpose, n: count() }).from(properties).where(onSite).groupBy(properties.type, properties.purpose),
  ]);
  return { rows, counts };
}
