import Link from 'next/link';
import type { Metadata } from 'next';
import { PropertyCard } from '@/components/site/property-card';
import { PURPOSES, TYPES, isType, type PropertyType } from '@/lib/listing';
import { SORTS, parseSearch, searchHref, searchProperties, type RawSearch } from '@/lib/properties';
import { getSettings } from '@/lib/settings';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';
type Props = { searchParams: Promise<RawSearch> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const s = parseSearch(await searchParams);
  return { title: `${s.type ? TYPES[s.type].plural : 'Property'} ${PURPOSES[s.purpose].toLowerCase()}` };
}

export default async function Properties({ searchParams }: Props) {
  const s = parseSearch(await searchParams);
  const [settings, { rows, total, pages }] = await Promise.all([getSettings(), searchProperties(s)]);
  const base = { ...s, page: 1 };
  const filtered = s.area || s.max || s.beds || s.q || s.type;

  return (
    <div className="wrap py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="h-page">
          {s.type ? TYPES[s.type].plural : 'Property'} {PURPOSES[s.purpose].toLowerCase()}
        </h1>
        <nav className="flex" aria-label="Buy or rent">
          {(['sale', 'rent'] as const).map((p) => (
            // A sale budget makes no sense for rent, so it is dropped.
            <Link key={p} href={searchHref({ ...base, purpose: p, max: undefined })} aria-current={p === s.purpose ? 'page' : undefined} className={cn('btn border border-ink', p === s.purpose ? 'bg-ink text-white' : 'hover:bg-concrete')}>
              {p === 'sale' ? 'Buy' : 'Rent'}
            </Link>
          ))}
        </nav>
      </div>

      <nav className="no-scrollbar -mx-5 mt-8 flex gap-7 overflow-x-auto border-b px-5 text-[15px] sm:mx-0 sm:px-0" aria-label="Type">
        {['', ...Object.keys(TYPES)].map((t) => (
          <Link
            key={t}
            href={searchHref({ ...base, type: isType(t) ? t : undefined })}
            aria-current={(s.type ?? '') === t ? 'page' : undefined}
            className={cn('shrink-0 border-b-[3px] py-3 font-medium', (s.type ?? '') === t ? 'border-ink' : 'border-transparent text-stone hover:text-ink')}
          >
            {t ? TYPES[t as PropertyType].plural : 'All'}
          </Link>
        ))}
      </nav>

      <form key={searchHref(s)} action="/properties" className="mt-6 grid grid-cols-2 items-end gap-3 md:grid-cols-3 lg:grid-cols-[1.6fr_1.1fr_1.2fr_0.8fr_1.1fr_auto]">
        {s.purpose === 'rent' && <input type="hidden" name="purpose" value="rent" />}
        {s.type && <input type="hidden" name="type" value={s.type} />}
        <label className="col-span-2 md:col-span-1">
          <span className="label">Search</span>
          <input name="q" type="search" defaultValue={s.q} placeholder="Place, road or TH-1001" className="field" />
        </label>
        <label>
          <span className="label">Area</span>
          <select name="area" defaultValue={s.area ?? ''} className="field">
            <option value="">Any area</option>
            {settings.areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">Up to, in rupees</span>
          <input name="max" type="number" inputMode="numeric" min={0} defaultValue={s.max} placeholder="Any price" className="field tabular-nums" />
        </label>
        <label>
          <span className="label">Bedrooms</span>
          <select name="beds" defaultValue={s.beds ?? ''} className="field">
            <option value="">Any</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} or more
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">Order</span>
          <select name="sort" defaultValue={s.sort} className="field">
            {Object.entries(SORTS).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <button className="btn btn-survey col-span-2 md:col-span-1">Show</button>
      </form>

      <p className="mt-8 text-sm text-stone" role="status">
        {total === 1 ? '1 property' : `${total} properties`}
        {filtered && (
          <Link href={searchHref({ purpose: s.purpose })} className="link ml-4 !font-medium text-ink">
            Clear filters
          </Link>
        )}
      </p>

      {rows.length ? (
        <div className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((p, i) => (
            <PropertyCard key={p.id} p={p} eager={i < 3} />
          ))}
        </div>
      ) : (
        <div className="mt-6 bg-concrete px-6 py-16 text-center">
          <h2 className="text-3xl">Nothing matches yet</h2>
          <p className="mx-auto mt-3 max-w-md text-stone">Try a higher budget or another area. You can also tell us what you want and we will call when it comes in.</p>
          <Link href="/contact" className="btn btn-ink mt-6">
            Tell us what you need
          </Link>
        </div>
      )}

      {pages > 1 && (
        <nav className="mt-14 flex items-center justify-between border-t pt-6" aria-label="Pages">
          {s.page > 1 ? <Link href={searchHref({ ...s, page: s.page - 1 })} className="btn btn-line">Previous</Link> : <span />}
          <span className="text-sm tabular-nums text-stone">
            Page {s.page} of {pages}
          </span>
          {s.page < pages ? <Link href={searchHref({ ...s, page: s.page + 1 })} className="btn btn-line">Next</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
