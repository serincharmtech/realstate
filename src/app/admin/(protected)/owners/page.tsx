import Link from 'next/link';
import { desc, eq, inArray } from 'drizzle-orm';
import { RequestCard, Tabs } from '@/components/admin/request-card';
import { requireAdminPage } from '@/lib/auth';
import { db } from '@/lib/db';
import { ownerLeads } from '@/lib/db/schema';
import { formatLand } from '@/lib/land';
import { LEAD_FLOW, typeLabel } from '@/lib/listing';
import { SITE } from '@/lib/site';
import { formatDateTime } from '@/lib/time';
import { formatPrice } from '@/lib/utils';
import { createDraft, saveLeadNote, setLeadStatus } from './actions';

export const dynamic = 'force-dynamic';

const VIEWS = { open: 'To do', listed: 'Listed', declined: 'Declined' } as const;
type View = keyof typeof VIEWS;

export default async function Owners({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  await requireAdminPage();
  const { view: v } = await searchParams;
  const view: View = v && Object.hasOwn(VIEWS, v) ? (v as View) : 'open';
  const rows = await db
    .select()
    .from(ownerLeads)
    .where(view === 'open' ? inArray(ownerLeads.status, ['new', 'contacted']) : eq(ownerLeads.status, view))
    .orderBy(desc(ownerLeads.createdAt))
    .limit(200);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl">Owners</h1>
        <p className="mt-2 text-stone">People who want to sell or rent out through you.</p>
      </div>
      <Tabs current={view} tabs={(Object.keys(VIEWS) as View[]).map((k) => ({ key: k, label: VIEWS[k], href: `/admin/owners?view=${k}` }))} />
      {!rows.length && <p className="card p-10 text-center text-stone">Nothing here.</p>}
      <ul className="space-y-4">
        {rows.map((l) => (
          <RequestCard
            key={l.id}
            id={l.id}
            name={l.name}
            phone={l.phone}
            status={l.status}
            flow={LEAD_FLOW}
            staffNote={l.staffNote}
            message={l.message}
            meta={`${l.ref} · ${formatDateTime(l.createdAt)}`}
            hello={`Namaste ${l.name.split(' ')[0]}, this is ${SITE.name} about your property in ${l.area} (${l.ref}).`}
            setStatus={setLeadStatus}
            saveNote={saveLeadNote}
            extra={
              l.propertyId ? (
                <Link href={`/admin/properties/${l.propertyId}`} className="btn btn-line btn-sm">
                  Open listing
                </Link>
              ) : ['new', 'contacted'].includes(l.status) ? (
                <form action={createDraft}>
                  <input type="hidden" name="id" value={l.id} />
                  <button className="btn btn-survey btn-sm">Create draft listing</button>
                </form>
              ) : null
            }
          >
            <strong className="font-semibold">
              {typeLabel(l.type)} to {l.purpose === 'rent' ? 'rent out' : 'sell'}
            </strong>
            {' · '}
            {[[l.address, l.area].filter(Boolean).join(', '), l.landSqft && formatLand(l.landSqft, l.landSystem), l.askingPrice && `wants ${formatPrice(l.askingPrice)}`].filter(Boolean).join(' · ')}
          </RequestCard>
        ))}
      </ul>
    </div>
  );
}
