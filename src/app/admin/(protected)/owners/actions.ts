'use server';

import { and, eq, inArray, isNull } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { ownerLeads, properties } from '@/lib/db/schema';
import { LEAD_FLOW, isLeadStatus, typeLabel } from '@/lib/listing';
import { slugify } from '@/lib/utils';

export async function setLeadStatus(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  const to = formData.get('to');
  if (!Number.isInteger(id) || !isLeadStatus(to) || to === 'listed') return;
  await db
    .update(ownerLeads)
    .set({ status: to, updatedAt: new Date() })
    .where(and(eq(ownerLeads.id, id), inArray(ownerLeads.status, LEAD_FLOW[to].from)));
  revalidatePath('/admin', 'layout');
}

export async function saveLeadNote(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) return;
  const note = String(formData.get('staffNote') ?? '').trim().slice(0, 500);
  await db.update(ownerLeads).set({ staffNote: note || null, updatedAt: new Date() }).where(eq(ownerLeads.id, id));
  revalidatePath('/admin/owners');
}

/** Copies the owner's details into an unpublished listing and opens it for editing. */
export async function createDraft(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) return;
  // Claim the request first, so a double tap makes one draft, not two.
  const [lead] = await db
    .update(ownerLeads)
    .set({ status: 'listed', updatedAt: new Date() })
    .where(and(eq(ownerLeads.id, id), inArray(ownerLeads.status, ['new', 'contacted']), isNull(ownerLeads.propertyId)))
    .returning();
  if (!lead) {
    revalidatePath('/admin', 'layout');
    return;
  }
  let draftId: number;
  try {
    const title = `${typeLabel(lead.type)} in ${lead.area}`;
    const price = lead.askingPrice ?? 0;
    const [draft] = await db
      .insert(properties)
      .values({
        slug: `${slugify(title)}-${Date.now().toString(36)}`,
        title,
        type: lead.type,
        purpose: lead.purpose,
        price,
        priceTotal: price,
        priceUnit: lead.purpose === 'rent' ? 'month' : 'total',
        area: lead.area,
        address: lead.address,
        landSqft: lead.landSqft,
        landSystem: lead.landSystem,
      })
      .returning({ id: properties.id });
    draftId = draft.id;
    await db.update(ownerLeads).set({ propertyId: draftId }).where(eq(ownerLeads.id, id));
  } catch (err) {
    await db.update(ownerLeads).set({ status: 'contacted' }).where(eq(ownerLeads.id, id)); // let staff try again
    throw err;
  }
  revalidatePath('/admin', 'layout');
  redirect(`/admin/properties/${draftId}`);
}
