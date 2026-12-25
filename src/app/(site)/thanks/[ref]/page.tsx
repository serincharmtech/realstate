import Link from 'next/link';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { inquiries, ownerLeads } from '@/lib/db/schema';
import { getSettings } from '@/lib/settings';
import { formatDate } from '@/lib/time';
import { telHref } from '@/lib/utils';

export const metadata = { title: 'Request received', robots: { index: false } };
export const dynamic = 'force-dynamic';

/** Shows no name or phone number, because anyone with the link can open it. */
export default async function Thanks({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const settings = await getSettings();
  let text = '';
  if (ref.startsWith('V-')) {
    const [q] = await db.select({ kind: inquiries.kind, title: inquiries.propertyTitle, day: inquiries.visitDate }).from(inquiries).where(eq(inquiries.ref, ref));
    if (!q) notFound();
    text = q.kind === 'visit' && q.day ? `You asked to visit ${q.title ?? 'us'} on ${formatDate(q.day)}. We will call to fix the time. The visit is set only after that call.` : `We have your question${q.title ? ` about ${q.title}` : ''} and will call you back.`;
  } else {
    const [l] = await db.select({ id: ownerLeads.id }).from(ownerLeads).where(eq(ownerLeads.ref, ref));
    if (!l) notFound();
    text = 'We have your property details and will call you back to arrange a visit.';
  }
  return (
    <div className="wrap max-w-3xl py-16 lg:py-28">
      <h1 className="h-page">We’ve got it</h1>
      <p className="lead mt-6">{text}</p>
      <p className="mt-8 border-y py-5">
        Your reference is <strong className="display ml-2 text-2xl tabular-nums">{ref}</strong>
      </p>
      <p className="mt-8 flex flex-wrap gap-3">
        <a href={telHref(settings.phone)} className="btn btn-ink tabular-nums">
          Call {settings.phone}
        </a>
        <Link href="/properties" className="btn btn-line">
          Keep looking
        </Link>
      </p>
    </div>
  );
}
