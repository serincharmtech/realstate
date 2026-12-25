'use server';

import { and, count, eq, gte } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { FormState } from '@/components/site/form-parts';
import { db } from '@/lib/db';
import { ownerLeads } from '@/lib/db/schema';
import { isLandSystem } from '@/lib/land';
import { isPurpose, isType } from '@/lib/listing';
import { firstErrors, nameField, phoneField } from '@/lib/validate';
import { newRef, toPaisa } from '@/lib/utils';

const MAX_PER_PHONE_PER_DAY = 4;
const optionalNumber = (max: number, message: string) =>
  z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : null))
    .refine((v) => v === null || (v > 0 && v <= max), message);

const schema = z.object({
  name: nameField,
  phone: phoneField,
  type: z.string({ required_error: 'Choose one.' }).refine(isType, 'Choose one.'),
  purpose: z.string({ required_error: 'Choose one.' }).refine(isPurpose, 'Choose one.'),
  area: z.string().trim().min(2, 'Choose an area.').max(60),
  address: z.string().trim().max(160).optional(),
  landSqft: optionalNumber(1e9, 'Check the land size.'),
  landSystem: z.string().refine(isLandSystem),
  askingPrice: optionalNumber(1e11, 'Check the price.'),
  message: z.string().trim().max(1000, 'Please keep this under 1,000 characters.').optional(),
});

export async function sendOwnerLead(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries([...formData.entries()].map(([k, v]) => [k, String(v)]));
  if (raw.website) return { message: 'Something went wrong. Please call us instead.' };
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { errors: firstErrors(parsed.error) };
  const d = parsed.data;

  let ref = '';
  try {
    const [recent] = await db.select({ n: count() }).from(ownerLeads).where(and(eq(ownerLeads.phone, d.phone), gte(ownerLeads.createdAt, new Date(Date.now() - 86_400_000))));
    if (recent.n >= MAX_PER_PHONE_PER_DAY) return { message: 'We already have several requests from this number today. We will call you, or you can call us.' };
    const [row] = await db
      .insert(ownerLeads)
      .values({ ...d, ref: newRef('S'), address: d.address || null, message: d.message || null, askingPrice: d.askingPrice === null ? null : toPaisa(d.askingPrice) })
      .returning({ ref: ownerLeads.ref });
    ref = row.ref;
  } catch (err) {
    console.error('owner lead: could not save', err);
    return { message: 'We could not save your details. Please try again, or call us.' };
  }
  redirect(`/thanks/${ref}`);
}
