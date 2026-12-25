import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { Gallery } from '@/components/site/gallery';
import { InquiryForm } from '@/components/site/inquiry-form';
import { LoanCalc } from '@/components/site/loan-calc';
import { PlotDrawing } from '@/components/site/plot-drawing';
import { Price, PropertyCard, keyFacts } from '@/components/site/property-card';
import { img } from '@/lib/image';
import { formatLand, formatSqft } from '@/lib/land';
import { PURPOSES, codeOf, isPurpose, statusLabel, typeLabel } from '@/lib/listing';
import { getProperty, similarTo } from '@/lib/properties';
import { getSettings } from '@/lib/settings';
import { APP_URL } from '@/lib/site';
import { formatDate, nepalToday } from '@/lib/time';
import { formatPrice, formatRupees, telHref, whatsappHref } from '@/lib/utils';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProperty((await params).slug);
  if (!p) return { title: 'Not found' };
  return {
    title: p.title,
    description: [formatPrice(p.priceTotal), p.area, ...keyFacts(p)].join(' · '),
    openGraph: p.images[0] ? { images: [img(p.images[0], 1200, 0.525)] } : undefined,
  };
}

export default async function PropertyPage({ params }: Props) {
  const p = await getProperty((await params).slug);
  if (!p) notFound();
  const [settings, similar] = await Promise.all([getSettings(), similarTo(p)]);
  const closed = p.status === 'closed';
  const code = codeOf(p.id);
  const perUnit = !['total', 'month'].includes(p.priceUnit);
  const other = p.landSystem === 'ropani' ? 'kattha' : 'ropani';

  const facts: [string, string][] = [];
  const add = (k: string, v: string | number | null | undefined | false) => v && facts.push([k, String(v)]);
  add('Land', p.landSqft && formatLand(p.landSqft, p.landSystem));
  add('Same as', p.landSqft && `${formatLand(p.landSqft, other)}, ${formatSqft(p.landSqft)}`);
  add('Built area', p.builtSqft && formatSqft(p.builtSqft));
  add('Bedrooms', p.beds);
  add('Bathrooms', p.baths);
  add('Floors', p.floors);
  add('Parking', p.parking && `${p.parking} ${p.parking === 1 ? 'vehicle' : 'vehicles'}`);
  add('Road', p.roadFt && `${p.roadFt} ft wide`);
  add('Frontage', p.frontageFt && `${p.frontageFt} ft`);
  add('Facing', p.facing);

  return (
    <div className="wrap py-6 lg:py-10">
      <p className="mb-5 text-sm text-stone">
        <Link href={p.purpose === 'rent' ? '/properties?purpose=rent' : '/properties'} className="hover:text-ink">
          {isPurpose(p.purpose) ? PURPOSES[p.purpose] : ''}
        </Link>
        {' / '}
        <Link href={`/properties?type=${p.type}${p.purpose === 'rent' ? '&purpose=rent' : ''}`} className="hover:text-ink">
          {typeLabel(p.type)}
        </Link>
        {' / '}
        {code}
      </p>
      <Gallery images={p.images} title={p.title} />

      <div className="mt-8 grid gap-x-16 gap-y-12 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="min-w-0">
          {p.isDemo && <p className="mb-6 bg-survey p-4 text-sm font-medium">This is a sample listing, for showing how the website looks. It is not a real property.</p>}
          {p.status !== 'available' && <p className="mb-4 inline-block bg-ink px-3 py-2 text-sm font-semibold text-white">{statusLabel(p.status, p.purpose)}</p>}
          <h1 className="text-[2.1rem] sm:text-5xl">{p.title}</h1>
          {p.titleNe && (
            <p lang="ne" className="mt-2 text-xl text-stone">
              {p.titleNe}
            </p>
          )}
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-stone">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" aria-hidden /> {[p.address, p.area].filter(Boolean).join(', ')}
            </span>
            {p.mapUrl && (
              <a href={p.mapUrl} target="_blank" rel="noopener noreferrer" className="link text-ink">
                Open map
              </a>
            )}
          </p>

          <div className="mt-8 border-y py-6">
            <Price p={p} className="text-4xl sm:text-5xl" />
            <p className="mt-2 text-stone">
              {perUnit ? `${formatRupees(p.priceTotal)} for the whole property` : formatRupees(p.price) + (p.priceUnit === 'month' ? ' a month' : '')}
              {p.negotiable && ' · Price can be discussed'}
            </p>
          </div>

          <dl className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {facts.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 border-b py-3.5">
                <dt className="text-stone">{k}</dt>
                <dd className="text-right font-medium tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>

          {p.papersSeenOn && <p className="mt-6 bg-concrete p-4 text-[15px]">Our office saw the lalpurja and naksa for this property on {formatDate(p.papersSeenOn, { year: true })}. Always confirm them at the Malpot and Napi offices before paying.</p>}

          {p.description && (
            <section className="mt-12">
              <h2 className="text-3xl">About this property</h2>
              <p className="mt-4 max-w-[65ch] whitespace-pre-line text-[1.06rem] leading-relaxed text-ink-line">{p.description}</p>
            </section>
          )}
          {p.features.length > 0 && (
            <ul className="mt-8 grid gap-x-10 gap-y-3 sm:grid-cols-2">
              {p.features.map((f) => (
                <li key={f} className="flex items-baseline gap-3">
                  <span aria-hidden className="h-2 w-2 shrink-0 bg-survey-deep" /> {f}
                </li>
              ))}
            </ul>
          )}

          {p.landSqft && p.type !== 'flat' && (
            <section className="mt-14">
              <h2 className="text-3xl">The plot, to scale</h2>
              <div className="mt-5 bg-concrete p-5 sm:p-8">
                <PlotDrawing sqft={p.landSqft} frontage={p.frontageFt} roadFt={p.roadFt} />
              </div>
            </section>
          )}
          {p.purpose === 'sale' && !closed && (
            <section className="mt-14">
              <h2 className="mb-5 text-3xl">If you take a loan</h2>
              <LoanCalc price={p.priceTotal} />
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="border border-ink p-5 sm:p-7">
            <h2 className="mb-5 text-2xl">{closed ? 'Looking for something like this?' : 'See it for yourself'}</h2>
            {closed ? (
              <Link href="/contact" className="btn btn-survey w-full">
                Tell us what you need
              </Link>
            ) : (
              <InquiryForm propertyId={p.id} minDate={nepalToday()} maxDate={nepalToday(60)} />
            )}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <a href={telHref(settings.phone)} className="btn btn-line !px-3">
                <Phone className="h-4 w-4" aria-hidden /> Call
              </a>
              <a href={whatsappHref(settings.whatsapp, `Namaste! I am asking about ${code}, ${p.title}: ${APP_URL}/properties/${p.slug}`)} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp !px-3 text-white">
                <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
              </a>
            </div>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-20">
          <h2 className="h-section mb-8">Similar properties</h2>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <PropertyCard key={s.id} p={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
