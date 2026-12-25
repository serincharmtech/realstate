import Link from 'next/link';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { ConfirmButton } from '@/components/admin/confirm-button';
import { requireAdminPage } from '@/lib/auth';
import { db } from '@/lib/db';
import { ownerLeads, properties } from '@/lib/db/schema';
import { codeOf } from '@/lib/listing';
import { getSettings } from '@/lib/settings';
import { telHref } from '@/lib/utils';
import { deleteProperty } from '../actions';
import { PropertyForm } from './property-form';

export const dynamic = 'force-dynamic';

export default async function EditProperty({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id: raw } = await params;
  const id = Number(raw);
  const { areas } = await getSettings();
  if (raw !== 'new' && !Number.isInteger(id)) notFound();
  const [p] = raw === 'new' ? [] : await db.select().from(properties).where(eq(properties.id, id));
  if (raw !== 'new' && !p) notFound();
  const [owner] = p ? await db.select().from(ownerLeads).where(eq(ownerLeads.propertyId, p.id)) : [];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/properties" className="text-sm text-stone hover:text-ink">
          ← All properties
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl">{p ? `Edit ${codeOf(p.id)}` : 'Add a property'}</h1>
          {p?.published && (
            <Link href={`/properties/${p.slug}`} target="_blank" className="btn btn-line btn-sm">
              See it on the site
            </Link>
          )}
        </div>
      </div>
      {owner && (
        <p className="bg-white p-4 text-[15px]">
          Owner: <strong>{owner.name}</strong>,{' '}
          <a href={telHref(owner.phone)} className="tabular-nums underline underline-offset-4">
            {owner.phone}
          </a>{' '}
          ({owner.ref}). Only staff see this.
        </p>
      )}
      <PropertyForm p={p} areas={areas} />
      {p && (
        <form action={deleteProperty}>
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton message={`Delete ${codeOf(p.id)}, ${p.title}? This can’t be undone. To take it off the site and keep it, untick “Show on the website” instead.`} className="text-[15px] font-medium text-danger underline underline-offset-4">
            Delete this property
          </ConfirmButton>
        </form>
      )}
    </div>
  );
}
