import { bigint, boolean, date, doublePrecision, index, integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp('updated_at', { withTimezone: true }).notNull().defaultNow();

/** Everything for sale or rent. Edited in /admin/properties. Allowed values live in src/lib/listing.ts. */
export const properties = pgTable(
  'properties',
  {
    id: serial('id').primaryKey(), // shown as TH-1001 (see codeOf)
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    titleNe: text('title_ne'),
    type: text('type').notNull(), // land | house | flat | commercial
    purpose: text('purpose').notNull().default('sale'), // sale | rent
    status: text('status').notNull().default('available'), // available | reserved | closed
    published: boolean('published').notNull().default(false),
    featured: boolean('featured').notNull().default(false),

    /** Paisa. bigint, because integer stops at about Rs 2.1 crore. */
    price: bigint('price', { mode: 'number' }).notNull(),
    priceUnit: text('price_unit').notNull().default('total'),
    /** Whole price in paisa, worked out on save. Used to filter and sort. */
    priceTotal: bigint('price_total', { mode: 'number' }).notNull(),
    negotiable: boolean('negotiable').notNull().default(false),

    area: text('area').notNull(), // one of settings.areas
    address: text('address'),
    mapUrl: text('map_url'),

    /** Land size, always in square feet. Shown in landSystem units. */
    landSqft: doublePrecision('land_sqft'),
    landSystem: text('land_system').notNull().default('kattha'), // kattha | ropani | sqft
    frontageFt: doublePrecision('frontage_ft'),
    roadFt: doublePrecision('road_ft'),
    facing: text('facing'),

    builtSqft: integer('built_sqft'),
    beds: integer('beds'),
    baths: integer('baths'),
    floors: doublePrecision('floors'),
    parking: integer('parking'),

    features: text('features').array().notNull().default([]),
    description: text('description'),
    images: jsonb('images').$type<string[]>().notNull().default([]),
    /** Day the office saw the lalpurja and naksa. Empty = not claimed on the site. */
    papersSeenOn: date('papers_seen_on'),
    isDemo: boolean('is_demo').notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('properties_browse_idx').on(t.published, t.purpose, t.type), index('properties_price_idx').on(t.priceTotal)],
);

/** Questions and visit requests from the website. */
export const inquiries = pgTable(
  'inquiries',
  {
    id: serial('id').primaryKey(),
    ref: text('ref').notNull().unique(),
    kind: text('kind').notNull(), // visit | question
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    propertyId: integer('property_id').references(() => properties.id, { onDelete: 'set null' }),
    propertyTitle: text('property_title'), // kept if the listing is deleted
    visitDate: date('visit_date'),
    message: text('message'),
    status: text('status').notNull().default('new'),
    staffNote: text('staff_note'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('inquiries_status_idx').on(t.status), index('inquiries_phone_idx').on(t.phone)],
);

/** Owners who want to sell or rent out, from /sell. */
export const ownerLeads = pgTable(
  'owner_leads',
  {
    id: serial('id').primaryKey(),
    ref: text('ref').notNull().unique(),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    type: text('type').notNull(),
    purpose: text('purpose').notNull(),
    area: text('area').notNull(),
    address: text('address'),
    landSqft: doublePrecision('land_sqft'),
    landSystem: text('land_system').notNull().default('kattha'),
    askingPrice: bigint('asking_price', { mode: 'number' }), // paisa
    message: text('message'),
    status: text('status').notNull().default('new'),
    staffNote: text('staff_note'),
    propertyId: integer('property_id').references(() => properties.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('owner_leads_phone_idx').on(t.phone)],
);

/** One row (id = 1): contact details, areas, home-page text and the notice banner. */
export const settings = pgTable('settings', {
  id: integer('id').primaryKey(),
  data: jsonb('data').notNull(),
  updatedAt: updatedAt(),
});

/** Failed admin logins (salted IP hash), for the login lockout. */
export const loginFailures = pgTable('login_failures', {
  id: serial('id').primaryKey(),
  key: text('key').notNull(),
  createdAt: createdAt(),
});

export type Property = typeof properties.$inferSelect;
export type Inquiry = typeof inquiries.$inferSelect;
export type OwnerLead = typeof ownerLeads.$inferSelect;
