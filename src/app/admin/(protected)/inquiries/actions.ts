'use server';

import { and, eq, inArray } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { inquiries } from '@/lib/db/schema';
import { INQUIRY_FLOW, isInquiryStatus } from '@/lib/listing';

export async function setInquiryStatus(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  const to = formData.get('to');
  if (!Number.isInteger(id) || !isInquiryStatus(to)) return;
  await db
    .update(inquiries)
    .set({ status: to, updatedAt: new Date() })
    .where(and(eq(inquiries.id, id), inArray(inquiries.status, INQUIRY_FLOW[to].from)));
  revalidatePath('/admin', 'layout');
}

export async function saveInquiryNote(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) return;
  const note = String(formData.get('staffNote') ?? '').trim().slice(0, 500);
  await db.update(inquiries).set({ staffNote: note || null, updatedAt: new Date() }).where(eq(inquiries.id, id));
  revalidatePath('/admin/inquiries');
}
