'use server';

import { and, count, eq, gte } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { FormState } from '@/components/site/form-parts';
import { db } from '@/lib/db';
import { inquiries, properties } from '@/lib/db/schema';
import { isKind } from '@/lib/listing';
import { nepalToday } from '@/lib/time';
import { firstErrors, nameField, phoneField } from '@/lib/validate';
import { newRef } from '@/lib/utils';

const MAX_PER_PHONE_PER_DAY = 6;
const MAX_DAYS_AHEAD = 60;

const schema = z
  .object({
    name: nameField,
    phone: phoneField,
    kind: z.string().refine(isKind, 'Choose one.'),
    visitDate: z.string().optional(),
    message: z.string().trim().max(1000, 'Please keep this under 1,000 characters.').optional(),
    propertyId: z.string().optional(),
  })
  .superRefine((d, ctx) => {
    const bad = (path: string, message: string) => ctx.addIssue({ code: 'custom', path: [path], message });
    if (d.kind === 'visit') {
      if (!d.visitDate || !/^\d{4}-\d{2}-\d{2}$/.test(d.visitDate) || Number.isNaN(Date.parse(d.visitDate))) bad('visitDate', 'Choose a day.');
      else if (d.visitDate < nepalToday()) bad('visitDate', 'Choose today or a later day.');
      else if (d.visitDate > nepalToday(MAX_DAYS_AHEAD)) bad('visitDate', `Choose a day within the next ${MAX_DAYS_AHEAD} days.`);
    } else if (!d.message) bad('message', 'Write your question.');
  });

export async function sendInquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries([...formData.entries()].map(([k, v]) => [k, String(v)]));
  if (raw.website) return { message: 'Something went wrong. Please call us instead.' };
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { errors: firstErrors(parsed.error) };
  const d = parsed.data;

  let ref = '';
  try {
    const [recent] = await db.select({ n: count() }).from(inquiries).where(and(eq(inquiries.phone, d.phone), gte(inquiries.createdAt, new Date(Date.now() - 86_400_000))));
    if (recent.n >= MAX_PER_PHONE_PER_DAY) return { message: 'We already have several requests from this number today. We will call you, or you can call us.' };

    const id = Number(d.propertyId);
    const [property] = Number.isInteger(id) && id > 0 ? await db.select({ id: properties.id, title: properties.title }).from(properties).where(and(eq(properties.id, id), eq(properties.published, true))) : [];
    const [row] = await db
      .insert(inquiries)
      .values({
        ref: newRef('V'),
        kind: d.kind,
        name: d.name,
        phone: d.phone,
        propertyId: property?.id ?? null,
        propertyTitle: property?.title ?? null,
        visitDate: d.kind === 'visit' ? d.visitDate : null,
        message: d.message || null,
      })
      .returning({ ref: inquiries.ref });
    ref = row.ref;
  } catch (err) {
    console.error('inquiry: could not save', err);
    return { message: 'We could not save your request. Please try again, or call us.' };
  }
  redirect(`/thanks/${ref}`);
}
