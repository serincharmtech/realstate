import Link from 'next/link';
import type { Property } from '@/lib/db/schema';
import { img, imgSrcSet } from '@/lib/image';
import { formatLand } from '@/lib/land';
import { PRICE_UNITS, isPriceUnit, statusLabel, typeLabel } from '@/lib/listing';
import { cn, formatPrice } from '@/lib/utils';

export function Price({ p, className }: { p: Pick<Property, 'price' | 'priceUnit'>; className?: string }) {
  return (
    <span className={cn('display tabular-nums', className)}>
      {formatPrice(p.price)}
      {p.priceUnit !== 'total' && isPriceUnit(p.priceUnit) && <span className="font-sans text-[0.58em] font-normal tracking-normal text-stone"> {PRICE_UNITS[p.priceUnit]}</span>}
    </span>
  );
}

/** The facts people compare first, for this type of property. */
export function keyFacts(p: Property): string[] {
  const land = p.landSqft ? formatLand(p.landSqft, p.landSystem) : null;
  const road = p.roadFt ? `${p.roadFt} ft road` : null;
  const beds = p.beds ? `${p.beds} bed` : null;
  const built = p.builtSqft ? `${p.builtSqft.toLocaleString('en-IN')} sq ft` : null;
  const facing = p.facing ? `${p.facing} facing` : null;
  const facts = p.type === 'land' ? [land, road, facing] : p.type === 'house' ? [land, beds, road] : p.type === 'flat' ? [beds, built, p.baths && `${p.baths} bath`] : [built ?? land, road, facing];
  return facts.filter(Boolean) as string[];
}

export function PropertyCard({ p, large, eager }: { p: Property; large?: boolean; eager?: boolean }) {
  const photo = p.images[0];
  return (
    <Link href={`/properties/${p.slug}`} className={cn('group block', large && 'lg:flex lg:h-full lg:flex-col')}>
      <div className={cn('staked bg-concrete', large ? 'aspect-[4/3] lg:aspect-auto lg:min-h-[420px] lg:flex-1' : 'aspect-[4/3]')}>
        {photo ? (
          <img
            src={img(photo, 800, 0.75)}
            srcSet={imgSrcSet(photo, [480, 800, 1200], 0.75)}
            sizes={large ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 28vw, (min-width: 640px) 50vw, 100vw'}
            alt={p.title}
            loading={eager ? 'eager' : 'lazy'}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-sm text-stone">Photo coming soon</span>
        )}
        <span className="absolute left-0 top-0 z-10 flex text-xs font-semibold">
          {p.status !== 'available' && <span className="bg-ink px-3 py-2 text-white">{statusLabel(p.status, p.purpose)}</span>}
          {p.isDemo && <span className="bg-white px-3 py-2">Sample</span>}
        </span>
      </div>
      <div className="pt-4">
        <div className="flex items-baseline justify-between gap-4">
          <Price p={p} className={large ? 'text-3xl' : 'text-[1.6rem]'} />
          <span className="shrink-0 text-sm text-stone">{typeLabel(p.type)}</span>
        </div>
        <h3 className="mt-1.5 line-clamp-1 font-sans text-base font-medium tracking-normal">{p.title}</h3>
        <p className="mt-1.5 line-clamp-1 text-sm tabular-nums text-stone">{keyFacts(p).join(' · ')}</p>
      </div>
    </Link>
  );
}
