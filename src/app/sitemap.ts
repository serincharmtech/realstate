import type { MetadataRoute } from 'next';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { properties } from '@/lib/db/schema';
import { APP_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rows = await db.select({ slug: properties.slug, updatedAt: properties.updatedAt }).from(properties).where(eq(properties.published, true));
  return [
    ...['', '/properties', '/properties?purpose=rent', '/land-measure', '/sell', '/contact'].map((p) => ({ url: `${APP_URL}${p}` })),
    ...rows.map((r) => ({ url: `${APP_URL}/properties/${r.slug}`, lastModified: r.updatedAt })),
  ];
}
