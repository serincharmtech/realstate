import Link from 'next/link';
import { and, desc, eq, ilike, or, type SQL } from 'drizzle-orm';
import { Star } from 'lucide-react';
import { Tabs } from '@/components/admin/request-card';
import { requireAdminPage } from '@/lib/auth';
import { db } from '@/lib/db';
import { properties } from '@/lib/db/schema';
import { img } from '@/lib/image';
import { formatLand } from '@/lib/land';
import { PRICE_UNITS, STATUSES, codeOf, idFromCode, isPriceUnit, statusLabel, typeLabel } from '@/lib/listing';
import { cn, formatPrice } from '@/lib/utils';
import { setListingStatus, toggleListing } from './actions';

export const dynamic = 'force-dynamic';

const SHOW = { all: 'All', sale: 'For sale', rent: 'For rent', draft: 'Drafts', closed: 'Sold or rented' } as const;
type Show = keyof typeof SHOW;

export default async function AdminProperties({ searchParams }: { searchParams: Promise<{ show?: string; q?: string; saved?: string }> }) {
  await requireAdminPage();
  const { show: s, q = '', saved } = await searchParams;
  const show: Show = s && Object.hasOwn(SHOW, s) ? (s as Show) : 'all';
  const where: (SQL | undefined)[] = [{ all: undefined, sale: eq(properties.purpose, 'sale'), rent: eq(properties.purpose, 'rent'), draft: eq(properties.published, false), closed: eq(properties.status, 'closed') }[show]];
  if (q.trim()) {
    const like = `%${q.trim().replace(/[\\%_]/g, '\\$&')}%`;
    const id = idFromCode(q);
    where.push(or(ilike(properties.title, like), ilike(properties.area, like), ilike(properties.address, like), id ? eq(properties.id, id) : undefined));
  }
  const rows = await db.select().from(properties).where(and(...where)).orderBy(desc(properties.updatedAt)).limit(300);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Properties</h1>
        <Link href="/admin/properties/new" className="btn btn-survey btn-sm">
          Add property
        </Link>
      </div>
      {saved && <p className="ok">{codeOf(Number(saved) || 0)} saved.</p>}
      <Tabs current={show} tabs={(Object.keys(SHOW) as Show[]).map((k) => ({ key: k, label: SHOW[k], href: `/admin/properties?show=${k}` }))} />
      <form className="flex gap-2">
        <input type="hidden" name="show" value={show} />
        <input name="q" type="search" defaultValue={q} aria-label="Search properties" placeholder="Title, place or TH-1001" className="field !mt-0" />
        <button className="btn btn-ink">Search</button>
      </form>
      <ul className="card divide-y">
        {rows.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 p-4">
            <Link href={`/admin/properties/${p.id}`} className="flex min-w-0 flex-1 basis-[300px] items-center gap-4">
              <span className="h-[60px] w-20 shrink-0 bg-concrete">{p.images[0] && <img src={img(p.images[0], 160, 0.75)} alt="" loading="lazy" className="h-full w-full object-cover" />}</span>
              <span className="min-w-0">
                <span className="block truncate font-semibold hover:underline">{p.title}</span>
                <span className="block truncate text-sm text-stone">{[codeOf(p.id), typeLabel(p.type), p.area, p.landSqft && formatLand(p.landSqft, p.landSystem)].filter(Boolean).join(' · ')}</span>
                <span className="mt-1 flex gap-1.5 text-xs font-semibold">
                  <span className={cn('px-2 py-0.5', p.published ? 'bg-emerald-100 text-emerald-900' : 'bg-concrete')}>{p.published ? 'On the site' : 'Draft'}</span>
                  {p.isDemo && <span className="bg-red-100 px-2 py-0.5 text-danger">Sample</span>}
                </span>
              </span>
            </Link>
            <span className="display w-36 text-lg tabular-nums">
              {formatPrice(p.price)}
              {p.priceUnit !== 'total' && isPriceUnit(p.priceUnit) && <span className="block font-sans text-sm font-normal tracking-normal text-stone">{PRICE_UNITS[p.priceUnit]}</span>}
            </span>
            <form action={setListingStatus} className="flex gap-1.5">
              <input type="hidden" name="id" value={p.id} />
              {(Object.keys(STATUSES) as (keyof typeof STATUSES)[]).map((st) => (
                <button key={st} name="status" value={st} aria-pressed={p.status === st} className={cn('min-h-10 border px-3 text-sm font-medium', p.status === st ? 'border-ink bg-ink text-white' : 'text-stone hover:border-ink hover:text-ink')}>
                  {statusLabel(st, p.purpose)}
                </button>
              ))}
            </form>
            <form action={toggleListing}>
              <input type="hidden" name="id" value={p.id} />
              <button name="what" value="featured" aria-pressed={p.featured} aria-label="Show first on the home page" title="Show first on the home page" className="grid h-10 w-10 place-items-center hover:bg-concrete">
                <Star className={cn('h-5 w-5', p.featured ? 'fill-survey text-ink' : 'text-stone-light')} aria-hidden />
              </button>
            </form>
          </li>
        ))}
        {!rows.length && <li className="p-10 text-center text-stone">No properties here.</li>}
      </ul>
    </div>
  );
}
