import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { LandMeasure } from '@/components/site/land-measure';
import { PropertyCard } from '@/components/site/property-card';
import { homeListings } from '@/lib/properties';
import { TYPES, type PropertyType } from '@/lib/listing';
import { getSettings, type Settings } from '@/lib/settings';
import { BUYING_STEPS } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [settings, { rows, counts }] = await Promise.all([getSettings(), homeListings()]);
  const countOf = (type: string, purpose: string) => counts.find((c) => c.type === type && c.purpose === purpose)?.n ?? 0;
  const [first, ...rest] = rows;

  return (
    <>
      <section className="grid border-b lg:min-h-[min(720px,calc(100vh-68px))] lg:grid-cols-[minmax(0,11fr)_minmax(0,13fr)]">
        <div className="order-2 flex flex-col justify-center px-5 py-10 sm:px-8 lg:order-1 lg:py-14 lg:pl-[max(3rem,calc((100vw-1360px)/2+3rem))] lg:pr-14">
          <h1 className="text-[2.6rem] sm:text-6xl lg:text-[4.1rem]">{settings.heroTitle}</h1>
          <p className="lead mt-5">{settings.heroText}</p>
          <SearchForm areas={settings.areas} />
        </div>
        <SurveyedPlots />
      </section>

      {first && (
        <section className="wrap py-16 lg:py-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 lg:mb-12">
            <h2 className="h-section">On the market now</h2>
            <Link href="/properties" className="link">
              See everything for sale
            </Link>
          </div>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:row-span-2">
              <PropertyCard p={first} large eager />
            </div>
            {rest.slice(0, 4).map((p) => (
              <div key={p.id}>
                <PropertyCard p={p} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="border-y">
        <ul className="wrap divide-y">
          {(Object.keys(TYPES) as PropertyType[]).map((t) => (
            <li key={t} className="flex flex-wrap items-center gap-x-8 gap-y-3 py-6 lg:py-8">
              <h2 className="flex flex-1 basis-full flex-wrap items-baseline gap-x-4 text-3xl sm:basis-0 lg:text-5xl">
                {TYPES[t].plural}{' '}
                <span lang="ne" className="font-sans text-lg font-normal text-stone">
                  {TYPES[t].ne}
                </span>
              </h2>
              {(['sale', 'rent'] as const).map((p) => {
                const n = countOf(t, p);
                return n ? (
                  <Link key={p} href={`/properties?type=${t}${p === 'rent' ? '&purpose=rent' : ''}`} className="btn btn-line hover:!bg-survey">
                    {n} {p === 'sale' ? 'for sale' : 'for rent'} <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                ) : null;
              })}
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-concrete py-16 lg:py-24">
        <div className="wrap">
          <h2 className="h-section">How big is 2 kattha, really?</h2>
          <p className="lead mb-8 mt-4 lg:mb-12">Type any size. We convert it between Terai and hill units and draw it to scale.</p>
          <LandMeasure />
        </div>
      </section>

      <section className="wrap py-16 lg:py-24">
        <h2 className="h-section">From first visit to your own lalpurja</h2>
        <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {BUYING_STEPS.map((s) => (
            <li key={s.title} className="relative border-t-2 border-ink pt-6">
              <span aria-hidden className="absolute -top-[7px] left-0 h-3 w-3 bg-ink" />
              <h3 className="text-2xl">{s.title}</h3>
              <p lang="ne" className="mt-1 text-stone">
                {s.ne}
              </p>
              <p className="mt-3 leading-relaxed text-stone">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-survey">
        <div className="wrap flex flex-col items-start justify-between gap-8 py-14 lg:flex-row lg:items-center lg:py-20">
          <div>
            <h2 className="h-section">Have land or a house to sell?</h2>
            <p className="mt-4 max-w-[54ch] text-[1.06rem] leading-relaxed">Tell us where it is and how big. We call you back, visit the property and agree the price with you before it goes on the site.</p>
          </div>
          <Link href="/sell" className="btn btn-ink">
            Tell us about it <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}

function SearchForm({ areas }: Pick<Settings, 'areas'>) {
  const budgets = {
    maxSale: [[2_500_000, 'Rs 25 lakh'], [5_000_000, 'Rs 50 lakh'], [10_000_000, 'Rs 1 crore'], [20_000_000, 'Rs 2 crore'], [50_000_000, 'Rs 5 crore']],
    maxRent: [[10_000, 'Rs 10,000'], [20_000, 'Rs 20,000'], [40_000, 'Rs 40,000'], [100_000, 'Rs 1 lakh']],
  } as const;
  return (
    <form action="/properties" className="search mt-8">
      <div className="flex">
        {[
          ['sale', 'Buy'],
          ['rent', 'Rent'],
        ].map(([v, l]) => (
          <label key={v} className="choice min-w-[92px] !border-b-0">
            <input type="radio" name="purpose" value={v} defaultChecked={v === 'sale'} className="sr-only" /> {l}
          </label>
        ))}
      </div>
      <div className="grid gap-4 border border-ink p-4 sm:grid-cols-3 sm:p-5">
        <label>
          <span className="label">Looking for</span>
          <select name="type" className="field">
            <option value="">Anything</option>
            {Object.entries(TYPES).map(([k, t]) => (
              <option key={k} value={k}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">Where</span>
          <select name="area" className="field">
            <option value="">Any area</option>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        {(['maxSale', 'maxRent'] as const).map((k) => (
          <label key={k} className={k === 'maxSale' ? 'sale-only' : 'rent-only'}>
            <span className="label">{k === 'maxSale' ? 'Budget up to' : 'Monthly up to'}</span>
            <select name={k} className="field">
              <option value="">Any price</option>
              {budgets[k].map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        ))}
        <button className="btn btn-survey sm:col-span-3">
          <Search className="h-4 w-4" aria-hidden /> Search properties
        </button>
      </div>
    </form>
  );
}

// Aerial photo with two real plots outlined. The outlines follow the fences in
// THIS photo (public/plots-*.webp, 780 × 650 units): redraw them if it changes.
const PARCELS = [
  { d: 'M325 66H466V362H328Z', pegs: [[325, 66], [466, 66], [466, 362], [328, 362]] },
  { d: 'M39 660V483H181V660', pegs: [[39, 483], [181, 483]] },
];

function SurveyedPlots() {
  return (
    <div className="relative order-1 h-[300px] overflow-hidden bg-ink sm:h-[440px] lg:order-2 lg:h-auto">
      <img
        src="/plots-1560.webp"
        srcSet="/plots-800.webp 800w, /plots-1560.webp 1560w"
        sizes="(min-width: 1024px) 60vw, 100vw"
        alt="Plots of land and houses seen from above, with two plot boundaries marked in yellow"
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-bottom"
      />
      <svg viewBox="0 0 780 650" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
        {PARCELS.map((p) => (
          <g key={p.d}>
            <path d={p.d} pathLength={1} fill="#ffd90f" fillOpacity="0.16" stroke="#ffd90f" strokeWidth="4" className="parcel" />
            {p.pegs.map(([x, y], i) => (
              <rect key={i} x={x - 7} y={y - 7} width="14" height="14" fill="#fff" stroke="#141513" strokeWidth="2" className="peg" style={{ animationDelay: `${400 + i * 380}ms` }} />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
