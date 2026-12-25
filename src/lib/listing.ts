// Allowed values and labels for listings and requests. No database imports, so
// client components can use this file.
import { SQFT } from './land';

const has = <T extends object>(o: T) => (v: unknown): v is keyof T => typeof v === 'string' && Object.hasOwn(o, v);

export const TYPES = {
  land: { label: 'Land', plural: 'Land', ne: 'जग्गा' },
  house: { label: 'House', plural: 'Houses', ne: 'घर' },
  flat: { label: 'Flat', plural: 'Flats', ne: 'फ्ल्याट' },
  commercial: { label: 'Shop or office', plural: 'Shops and offices', ne: 'पसल र कार्यालय' },
} as const;
export type PropertyType = keyof typeof TYPES;
export const isType = has(TYPES);
export const typeLabel = (t: string) => (isType(t) ? TYPES[t].label : t);

export const PURPOSES = { sale: 'For sale', rent: 'For rent' } as const;
export type Purpose = keyof typeof PURPOSES;
export const isPurpose = has(PURPOSES);

export const STATUSES = { available: 'Available', reserved: 'Reserved', closed: 'Sold or rented' } as const;
export type ListingStatus = keyof typeof STATUSES;
export const isListingStatus = has(STATUSES);
/** Public wording: a closed listing is "Sold" or "Rented". */
export const statusLabel = (status: string, purpose: string) =>
  status === 'closed' ? (purpose === 'rent' ? 'Rented' : 'Sold') : isListingStatus(status) ? STATUSES[status] : status;

export const PRICE_UNITS = {
  total: 'whole price',
  dhur: 'per dhur',
  kattha: 'per kattha',
  aana: 'per aana',
  ropani: 'per ropani',
  month: 'per month',
} as const;
export type PriceUnit = keyof typeof PRICE_UNITS;
export const isPriceUnit = has(PRICE_UNITS);

/** Whole price in paisa. Per-unit prices need the land size; returns null without it. */
export function totalPrice(price: number, unit: PriceUnit, landSqft: number | null): number | null {
  if (unit === 'total' || unit === 'month') return price;
  return landSqft ? Math.round((price * landSqft) / SQFT[unit]) : null;
}

export const FACINGS = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'] as const;

const CODE_BASE = 1000;
export const codeOf = (id: number) => `TH-${CODE_BASE + id}`;
/** "TH-1004", "th1004" or "1004" → 4 */
export function idFromCode(q: string): number | null {
  const m = /^(?:th[-\s]?)?(\d{4,8})$/i.exec(q.trim());
  return m && Number(m[1]) > CODE_BASE ? Number(m[1]) - CODE_BASE : null;
}

export const KINDS = { visit: 'Visit', question: 'Question' } as const;
export const isKind = has(KINDS);

// Status flow for requests. Changes are conditional SQL updates (WHERE status
// IN allowedFrom), so a double tap or two staff at once can't skip a step.
type Flow = Record<string, { label: string; action: string; from: string[]; style: string }>;

export const INQUIRY_FLOW = {
  new: { label: 'New', action: 'Undo', from: ['contacted', 'closed'], style: 'bg-survey text-ink' },
  contacted: { label: 'Contacted', action: 'Mark contacted', from: ['new', 'visit_set'], style: 'bg-sky-100 text-sky-900' },
  visit_set: { label: 'Visit set', action: 'Visit set', from: ['new', 'contacted'], style: 'bg-violet-100 text-violet-900' },
  won: { label: 'Deal done', action: 'Deal done', from: ['contacted', 'visit_set'], style: 'bg-emerald-100 text-emerald-900' },
  closed: { label: 'Closed', action: 'Close', from: ['new', 'contacted', 'visit_set'], style: 'bg-concrete text-stone' },
} satisfies Flow;

export const LEAD_FLOW = {
  new: { label: 'New', action: 'Undo', from: ['contacted', 'declined'], style: 'bg-survey text-ink' },
  contacted: { label: 'Contacted', action: 'Mark contacted', from: ['new'], style: 'bg-sky-100 text-sky-900' },
  listed: { label: 'Listed', action: 'Listed', from: [], style: 'bg-emerald-100 text-emerald-900' }, // set by "Create draft listing"
  declined: { label: 'Declined', action: 'Decline', from: ['new', 'contacted'], style: 'bg-concrete text-stone' },
} satisfies Flow;

export const isInquiryStatus = has(INQUIRY_FLOW);
export const isLeadStatus = has(LEAD_FLOW);
