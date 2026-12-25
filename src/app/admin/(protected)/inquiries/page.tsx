import Link from 'next/link';
import { desc, eq, inArray } from 'drizzle-orm';
import { RequestCard, Tabs } from '@/components/admin/request-card';
import { requireAdminPage } from '@/lib/auth';
import { db } from '@/lib/db';
import { inquiries } from '@/lib/db/schema';
import { INQUIRY_FLOW, codeOf } from '@/lib/listing';
import { SITE } from '@/lib/site';
import { formatDate, formatDateTime } from '@/lib/time';
import { saveInquiryNote, setInquiryStatus } from './actions';

export const dynamic = 'force-dynamic';

const VIEWS = { new: 'New', open: 'In progress', done: 'Finished', all: 'All' } as const;
type View = keyof typeof VIEWS;

export default async function Inquiries({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  await requireAdminPage();
  const { view: v } = await searchParams;
  const view: View = v && Object.hasOwn(VIEWS, v) ? (v as View) : 'new';
  const where = { new: eq(inquiries.status, 'new'), open: inArray(inquiries.status, ['contacted', 'visit_set']), done: inArray(inquiries.status, ['won', 'closed']), all: undefined }[view];
  const rows = await db.select().from(inquiries).where(where).orderBy(desc(inquiries.createdAt)).limit(200);
  return (
    <div className="space-y-6">
      <h1 className="text-4xl">Inquiries</h1>
      <Tabs current={view} tabs={(Object.keys(VIEWS) as View[]).map((k) => ({ key: k, label: VIEWS[k], href: `/admin/inquiries?view=${k}` }))} />
      {!rows.length && <p className="card p-10 text-center text-stone">Nothing here.</p>}
      <ul className="space-y-4">
        {rows.map((q) => (
          <RequestCard
            key={q.id}
            id={q.id}
            name={q.name}
            phone={q.phone}
            status={q.status}
            flow={INQUIRY_FLOW}
            staffNote={q.staffNote}
            message={q.message}
            meta={`${q.ref} · ${formatDateTime(q.createdAt)}`}
            hello={`Namaste ${q.name.split(' ')[0]}, this is ${SITE.name} about ${q.propertyTitle ?? 'your question'} (${q.ref}).`}
            setStatus={setInquiryStatus}
            saveNote={saveInquiryNote}
          >
            {q.visitDate ? <strong className="font-semibold">Visit on {formatDate(q.visitDate)}</strong> : 'Question'}
            {q.propertyTitle && (
              <>
                {' · '}
                {q.propertyId ? (
                  <Link href={`/admin/properties/${q.propertyId}`} className="underline underline-offset-4">
                    {codeOf(q.propertyId)}, {q.propertyTitle}
                  </Link>
                ) : (
                  `${q.propertyTitle} (deleted)`
                )}
              </>
            )}
          </RequestCard>
        ))}
      </ul>
    </div>
  );
}
