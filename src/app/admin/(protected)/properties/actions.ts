'use server';

import { eq, not } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { FormState } from '@/components/site/form-parts';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { properties } from '@/lib/db/schema';
import { isAllowedPhoto } from '@/lib/image';
import { isLandSystem } from '@/lib/land';
import { FACINGS, isListingStatus, isPriceUnit, isPurpose, isType, totalPrice } from '@/lib/listing';
import { firstErrors } from '@/lib/validate';
import { slugify, toPaisa } from '@/lib/utils';

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .transform((v) => v || null);
const number = (max: number, whole = false) =>
  z
    .string()
    .transform((v) => (v.trim() ? Number(v) : null))
    .refine((v) => v === null || (Number.isFinite(v) && v >= 0 && v <= max && (!whole || Number.isInteger(v))), whole ? `Enter a whole number up to ${max}.` : 'Check this number.');

const schema = z
  .object({
    title: z.string().trim().min(5, 'Write a title of at least 5 letters.').max(120, 'Keep the title under 120 characters.'),
    titleNe: text(120),
    type: z.string().refine(isType, 'Choose a type.'),
    purpose: z.string().refine(isPurpose, 'Choose sale or rent.'),
    status: z.string().refine(isListingStatus, 'Choose a status.'),
    price: z.string().transform((v) => Number(v)).refine((v) => v > 0 && v <= 1e11, 'Enter the price in rupees.'),
    priceUnit: z.string().refine(isPriceUnit, 'Choose what the price is for.'),
    area: z.string().trim().min(2, 'Choose an area.').max(60),
    address: text(160),
    mapUrl: text(500).refine((v) => !v || /^https:\/\//.test(v), 'The link must start with https://'),
    landSqft: number(1e9).transform((v) => v || null),
    landSystem: z.string().refine(isLandSystem),
    frontageFt: number(100_000),
    roadFt: number(500),
    facing: text(20).refine((v) => !v || (FACINGS as readonly string[]).includes(v), 'Choose a direction.'),
    builtSqft: number(10_000_000, true),
    beds: number(100, true),
    baths: number(100, true),
    floors: number(100),
    parking: number(1000, true),
    features: z.string().max(2000).transform((v) => v.split('\n').map((x) => x.trim().slice(0, 100)).filter(Boolean).slice(0, 20)),
    description: text(4000),
    papersSeenOn: z.string().refine((v) => !v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), 'Check the date.').transform((v) => v || null),
    images: z.string().transform((v, ctx) => {
      try {
        return z.array(z.string().max(500).refine(isAllowedPhoto)).max(20).parse(JSON.parse(v));
      } catch {
        ctx.addIssue({ code: 'custom', message: 'One of the photo links is not allowed.' });
        return z.NEVER;
      }
    }),
  })
  .superRefine((d, ctx) => {
    if (d.purpose === 'rent' && d.priceUnit !== 'month') ctx.addIssue({ code: 'custom', path: ['priceUnit'], message: 'Rent is always per month.' });
    if (d.purpose === 'sale' && d.priceUnit === 'month') ctx.addIssue({ code: 'custom', path: ['priceUnit'], message: 'A sale price can’t be per month.' });
    if (['dhur', 'kattha', 'aana', 'ropani'].includes(d.priceUnit) && !d.landSqft) ctx.addIssue({ code: 'custom', path: ['landSqft'], message: 'A price per unit of land needs the land size.' });
    if (d.type === 'land' && !d.landSqft) ctx.addIssue({ code: 'custom', path: ['landSqft'], message: 'Enter the land size.' });
  });

export async function saveProperty(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(Object.keys(schema.innerType().shape).map((k) => [k, String(formData.get(k) ?? '')])));
  if (!parsed.success) return { errors: firstErrors(parsed.error), message: 'Not saved yet. Fix the fields marked in red.' };
  const d = parsed.data;
  const price = toPaisa(d.price);
  const values = {
    ...d,
    price,
    priceTotal: totalPrice(price, d.priceUnit, d.landSqft)!,
    negotiable: formData.get('negotiable') === 'on',
    published: formData.get('published') === 'on',
    featured: formData.get('featured') === 'on',
    isDemo: formData.get('isDemo') === 'on',
    updatedAt: new Date(),
  };
  const id = Number(formData.get('id')) || null;
  let savedId = id;
  try {
    if (id) {
      const [row] = await db.update(properties).set(values).where(eq(properties.id, id)).returning({ id: properties.id });
      if (!row) return { message: 'This property was deleted.' };
    } else {
      const [row] = await db
        .insert(properties)
        .values({ ...values, slug: `${slugify(d.title) || d.type}-${Date.now().toString(36)}` })
        .returning({ id: properties.id });
      savedId = row.id;
    }
  } catch (err) {
    console.error('property: could not save', err);
    return { message: 'Could not save. Please try again.' };
  }
  revalidatePath('/', 'layout');
  redirect(`/admin/properties?saved=${savedId}`);
}

export async function setListingStatus(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  const status = formData.get('status');
  if (!Number.isInteger(id) || !isListingStatus(status)) return;
  await db.update(properties).set({ status, updatedAt: new Date() }).where(eq(properties.id, id));
  revalidatePath('/', 'layout');
}

export async function toggleListing(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  const what = formData.get('what');
  if (!Number.isInteger(id)) return;
  if (what === 'featured') await db.update(properties).set({ featured: not(properties.featured) }).where(eq(properties.id, id));
  revalidatePath('/', 'layout');
}

export async function deleteProperty(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (Number.isInteger(id)) await db.delete(properties).where(eq(properties.id, id));
  revalidatePath('/', 'layout');
  redirect('/admin/properties');
}
