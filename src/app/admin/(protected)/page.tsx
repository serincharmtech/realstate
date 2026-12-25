import Link from 'next/link';
import { and, asc, count, desc, eq, gte, inArray, ne } from 'drizzle-orm';
import { TriangleAlert } from 'lucide-react';
import { requireAdminPage } from '@/lib/auth';
import { db } from '@/lib/db';
import { inquiries, ownerLeads, properties } from '@/lib/db/schema';
import { KINDS, isKind } from '@/lib/listing';
import { PLACEHOLDER_PHONE, getSettings } from '@/lib/settings';
import { formatDate, formatDateTime, nepalToday } from '@/lib/time';

export const dynamic = 'force-dynamic';

export default async function Overview() {
  await requireAdminPage();
  const monthAgo = new Date(new Date().getTime() - 30 * 86_400_000);
  const n = { n: count() };
  const [[live], [drafts], [demo], [fresh], [owners], visits, latest, asked, settings] = await Promise.all([
    db.select(n).from(properties).where(and(eq(properties.published, true), ne(properties.status, 'closed'))),
    db.select(n).from(properties).where(eq(properties.published, false)),
    db.select(n).from(properties).where(eq(properties.isDemo, true)),
    db.select(n).from(inquiries).where(eq(inquiries.status, 'new')),
    db.select(n).from(ownerLeads).where(eq(ownerLeads.status, 'new')),
    db
      .select()
      .from(inquiries)
      .where(and(eq(inquiries.kind, 'visit'), gte(inquiries.visitDate, nepalToday()), inArray(inquiries.status, ['new', 'contacted', 'visit_set'])))
      .orderBy(asc(inquiries.visitDate), asc(inquiries.createdAt))
      .limit(8),
    db.select().from(inquiries).orderBy(desc(inquiries.createdAt)).limit(6),
    db
      .select({ id: properties.id, title: properties.title, n: count() })
      .from(inquiries)
      .innerJoin(properties, eq(properties.id, inquiries.propertyId))
      .where(gte(inquiries.createdAt, monthAgo))
      .groupBy(properties.id, properties.title)
      .orderBy(desc(count()))
      .limit(5),
    getSettings(),
  ]);
  const most = asked[0]?.n ?? 1;
  const warnings = [
    demo.n > 0 && `${demo.n} sample properties are on the site. They are not real. Edit or delete them before you share the website.`,
    [settings.phone, settings.whatsapp, settings.viber].includes(PLACEHOLDER_PHONE) && `The phone numbers are still the placeholder ${PLACEHOLDER_PHONE}. Change them in Settings.`,
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Overview</h1>
        <Link href="/admin/properties/new" className="btn btn-survey btn-sm">
          Add property
        </Link>
      </div>
      {warnings.map((w) => (
        <p key={String(w)} className="flex gap-3 bg-white p-4 text-[15px] text-danger">
          <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden /> {w}
        </p>
      ))}
      <div className="grid grid-cols-2 gap-px border bg-line lg:grid-cols-4">
        {[
          { label: 'Inquiries to answer', n: fresh.n, href: '/admin/inquiries' },
          { label: 'Owners to call', n: owners.n, href: '/admin/owners' },
          { label: 'Properties on the site', n: live.n, href: '/admin/properties' },
          { label: 'Drafts', n: drafts.n, href: '/admin/properties?show=draft' },
        ].map((s) => (
          <Link key={s.label} href={s.href} className="bg-white p-5 hover:bg-survey">
            <span className="display block text-5xl tabular-nums">{s.n}</span>
            <span className="mt-2 block text-[15px]">{s.label}</span>
          </Link>
        ))}
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Coming visits" empty="No visits asked for." none={!visits.length}>
          {visits.map((v) => (
            <li key={v.id} className="flex justify-between gap-4 py-3">
              <span className="min-w-0">
                <strong className="font-semibold">{v.name}</strong>
                <span className="block truncate text-sm text-stone">{v.propertyTitle ?? 'No property chosen'}</span>
              </span>
              <span className="shrink-0 text-right text-[15px] tabular-nums">
                {formatDate(v.visitDate!)}
                <span className="block text-sm text-stone">{v.status === 'visit_set' ? 'Set' : 'Not confirmed yet'}</span>
              </span>
            </li>
          ))}
        </Panel>
        <Panel title="Latest inquiries" empty="No inquiries yet." none={!latest.length}>
          {latest.map((q) => (
            <li key={q.id} className="flex justify-between gap-4 py-3">
              <span className="min-w-0">
                <strong className="font-semibold">{q.name}</strong>
                <span className="block truncate text-sm text-stone">{q.propertyTitle ?? q.message}</span>
              </span>
              <span className="shrink-0 text-right text-sm text-stone">
                {isKind(q.kind) && KINDS[q.kind]}
                <span className="block tabular-nums">{formatDateTime(q.createdAt)}</span>
              </span>
            </li>
          ))}
        </Panel>
        <Panel title="Most asked about, last 30 days" empty="Nothing asked about yet." none={!asked.length}>
          {asked.map((a) => (
            <li key={a.id} className="py-3">
              <Link href={`/admin/properties/${a.id}`} className="flex justify-between gap-4 text-[15px] hover:underline">
                <span className="truncate">{a.title}</span>
                <span className="font-semibold tabular-nums">{a.n}</span>
              </Link>
              <span className="mt-2 block h-1.5 bg-survey" style={{ width: `${(a.n / most) * 100}%` }} />
            </li>
          ))}
        </Panel>
      </div>
    </div>
  );
}

function Panel({ title, empty, none, children }: { title: string; empty: string; none: boolean; children: React.ReactNode }) {
  return (
    <section className="card p-5">
      <h2 className="mb-2 text-xl">{title}</h2>
      {none ? <p className="py-4 text-[15px] text-stone">{empty}</p> : <ul className="divide-y">{children}</ul>}
    </section>
  );
}
