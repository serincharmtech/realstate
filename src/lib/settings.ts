import { cache } from 'react';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/lib/db';
import { settings } from '@/lib/db/schema';

// Everything staff edit in /admin/settings; stored in settings.data (row id 1).
// Always read through getSettings(), which fills in anything missing.
export const settingsSchema = z.object({
  heroTitle: z.string().min(4).max(90),
  heroText: z.string().max(240),
  notice: z.string().max(240), // banner on every page; empty = hidden
  phone: z.string().min(6).max(40),
  whatsapp: z.string().min(6).max(40),
  viber: z.string().max(40),
  email: z.string().max(120),
  address: z.string().max(200),
  addressNe: z.string().max(200),
  mapUrl: z.string().max(500),
  areas: z.array(z.string().min(2).max(60)).min(1).max(40),
  hours: z.array(z.object({ label: z.string().max(60), time: z.string().max(60) })).max(10),
  facebook: z.string().max(300),
  instagram: z.string().max(300),
});
export type Settings = z.infer<typeof settingsSchema>;

/** Placeholder number: the admin warns until it is changed. */
export const PLACEHOLDER_PHONE = '9800000000';

export const DEFAULT_SETTINGS: Settings = {
  heroTitle: 'Land, houses and flats in Udayapur',
  heroText: 'See the size in kattha, the road width and the price before you call.',
  notice: '',
  phone: PLACEHOLDER_PHONE,
  whatsapp: PLACEHOLDER_PHONE,
  viber: PLACEHOLDER_PHONE,
  email: '',
  address: 'Gaighat, Triyuga Municipality, Udayapur, Koshi Province, Nepal',
  addressNe: 'गाईघाट, त्रियुगा नगरपालिका, उदयपुर',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Gaighat+Udayapur+Nepal',
  areas: ['Gaighat', 'Triyuga', 'Chaudandigadhi', 'Beltar', 'Katari'],
  hours: [
    { label: 'Sunday – Friday', time: '10:00 AM – 5:00 PM' },
    { label: 'Saturday', time: 'Site visits only' },
  ],
  facebook: '',
  instagram: '',
};

export function normalizeSettings(raw: unknown): Settings {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const merged = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
    const field = settingsSchema.shape[key].safeParse(obj[key]);
    if (field.success) (merged as Record<string, unknown>)[key] = field.data;
  }
  return merged;
}

/** Cached per request. Falls back to the defaults if the database can't be reached. */
export const getSettings = cache(async (): Promise<Settings> => {
  try {
    const [row] = await db.select().from(settings).where(eq(settings.id, 1));
    return normalizeSettings(row?.data);
  } catch (err) {
    console.error('settings: using defaults', err);
    return DEFAULT_SETTINGS;
  }
});

export async function saveSettings(next: Settings) {
  await db
    .insert(settings)
    .values({ id: 1, data: next })
    .onConflictDoUpdate({ target: settings.id, set: { data: next, updatedAt: new Date() } });
}
