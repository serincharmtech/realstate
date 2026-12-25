/**
 * npm run db:seed          → default settings (if none) + the sample properties
 * npm run db:demo:remove   → deletes every sample property (is_demo = true)
 *
 * The samples are invented, for previewing the design only. They carry a
 * "Sample" tag on the site and a warning in the admin.
 */
import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { db } from './index';
import { properties, settings } from './schema';
import { SQFT } from '../land';
import { totalPrice, type PriceUnit } from '../listing';
import { DEFAULT_SETTINGS } from '../settings';
import { toPaisa } from '../utils';

const U = (...ids: string[]) => ids.map((id) => `https://images.unsplash.com/photo-${id}`);
const { kattha, dhur, ropani, aana } = SQFT;
const lakh = 100_000;

type Sample = Omit<typeof properties.$inferInsert, 'price' | 'priceTotal' | 'isDemo' | 'published' | 'priceUnit'> & { rs: number; priceUnit?: PriceUnit };

// Newest last: the home page shows the last ones first, after the featured ones.
const SAMPLES: Sample[] = [
  { slug: 'demo-farm-land-beltar', title: '1 bigha of level farm land', titleNe: '१ बिघा समथर खेत', type: 'land', rs: 3 * lakh, priceUnit: 'kattha', area: 'Beltar', landSqft: 20 * kattha, frontageFt: 180, roadFt: 13, facing: 'South', features: ['Gravel road to the edge of the field', 'Irrigation canal on the north side', 'Sold as one piece'], description: 'Level land under rice and wheat, in one piece with a road on the south side. Suits farming now and a small housing plan later.', images: U('1500382017468-9049fed747ef', '1523741543316-beb7fc7023d8') },
  { slug: 'demo-hill-plot-katari', title: 'Hillside plot with a long view', type: 'land', rs: 22 * lakh, area: 'Katari', landSqft: 2 * ropani + 4 * aana, landSystem: 'ropani', frontageFt: 85, roadFt: 10, facing: 'East', negotiable: true, features: ['Morning sun', 'Spring water nearby', 'Two natural terraces'], description: 'Two terraces on an east-facing slope. The upper one is wide enough for a house, the lower one for a garden.', images: U('1500534314209-a25ddb2bd429') },
  { slug: 'demo-office-floor-gaighat', title: 'Office floor on the main road', type: 'commercial', purpose: 'rent', rs: 45_000, priceUnit: 'month', area: 'Gaighat', address: 'Main road', builtSqft: 1450, baths: 2, parking: 4, roadFt: 40, facing: 'West', features: ['Third floor with its own stairs', 'Two toilets', 'Space for a generator'], images: U('1497366216548-37526070297c') },
  { slug: 'demo-shop-gaighat', title: 'Ground-floor shop in the bazaar', type: 'commercial', purpose: 'rent', rs: 18_000, priceUnit: 'month', area: 'Gaighat', address: 'Bazaar', builtSqft: 320, roadFt: 26, facing: 'North', features: ['Rolling shutter', 'Store room at the back'], images: U('1441986300917-64674bd600d8') },
  { slug: 'demo-flat-rent-triyuga', title: 'Sunny 2-bedroom flat, first floor', type: 'flat', purpose: 'rent', rs: 16_000, priceUnit: 'month', area: 'Triyuga', builtSqft: 820, beds: 2, baths: 1, parking: 1, roadFt: 16, facing: 'South', features: ['Water day and night', 'Separate electricity meter', 'Balcony'], images: U('1493809842364-78817add7ffb', '1502672260266-1c1ef2d93688') },
  { slug: 'demo-flat-sale-gaighat', title: '3-bedroom flat with a corner living room', type: 'flat', rs: 78 * lakh, area: 'Gaighat', builtSqft: 1240, beds: 3, baths: 2, parking: 1, roadFt: 20, facing: 'East', features: ['Lift', 'Covered parking', 'Shared roof terrace'], images: U('1545324418-cc1a3fa10c00', '1522708323590-d24dbb6b0267', '1560448204-e02f11c3d0e2') },
  { slug: 'demo-house-chaudandigadhi', title: 'Family house with a wide lawn', type: 'house', rs: 165 * lakh, area: 'Chaudandigadhi', landSqft: 8 * kattha, frontageFt: 140, builtSqft: 2300, beds: 4, baths: 3, floors: 1, parking: 3, roadFt: 20, facing: 'South-east', negotiable: true, features: ['Garden on three sides', 'Own borewell', 'Room for a second building'], images: U('1592595896551-12b371d546d5', '1600210492486-724fe5c67fb0'), status: 'reserved' },
  { slug: 'demo-corner-plot-gaighat', title: 'Corner plot, 5 minutes from the bazaar', titleNe: 'बजारबाट ५ मिनेटको कुनाको जग्गा', type: 'land', rs: 1.6 * lakh, priceUnit: 'dhur', area: 'Gaighat', landSqft: 2 * kattha + 5 * dhur, frontageFt: 72, roadFt: 20, facing: 'South', features: ['Roads on two sides', 'Electricity pole at the corner', 'Drinking water line on the road'], description: 'A regular corner plot with roads on two sides, ready to build on. Houses on both neighbouring plots.', images: U('1523741543316-beb7fc7023d8', '1500382017468-9049fed747ef') },
  { slug: 'demo-modern-house-triyuga', title: 'New 4-bedroom house with a front garden', type: 'house', rs: 245 * lakh, area: 'Triyuga', landSqft: 3 * kattha, frontageFt: 80, builtSqft: 2650, beds: 4, baths: 4, floors: 2, parking: 2, roadFt: 20, facing: 'East', features: ['Pillar system', 'Underground water tank', 'Solar water heater'], images: U('1600047509807-ba8f99d2cdde', '1600607687939-ce8a6c25118c', '1560448204-e02f11c3d0e2') },
  { slug: 'demo-courtyard-house-gaighat', title: 'Two-storey house around an old tree', titleNe: 'पुरानो रूखको छेउमा दुई तले घर', type: 'house', rs: 385 * lakh, area: 'Gaighat', landSqft: 5 * kattha + 10 * dhur, frontageFt: 110, builtSqft: 3400, beds: 5, baths: 4, floors: 2, parking: 3, roadFt: 26, facing: 'South', negotiable: true, featured: true, features: ['Open kitchen and dining facing the garden', 'Prayer room', 'Separate room and bath for a caretaker', 'Boundary wall and gate'], description: 'The house is built around one large tree, with the kitchen and dining room opening straight onto the lawn.\n\nBedrooms are upstairs, away from the road. The ground floor has a guest room with its own bathroom.', images: U('1600585154340-be6161a56a0c', '1600607687939-ce8a6c25118c', '1600210492486-724fe5c67fb0', '1600566753190-17f0baa2a6c3') },
];

async function main() {
  if (process.argv.includes('--remove-demo')) {
    const gone = await db.delete(properties).where(eq(properties.isDemo, true)).returning({ id: properties.id });
    console.log(`Removed ${gone.length} sample properties.`);
    return;
  }
  await db.insert(settings).values({ id: 1, data: DEFAULT_SETTINGS }).onConflictDoNothing();
  const start = Date.now() - SAMPLES.length * 60_000;
  const added = await db
    .insert(properties)
    .values(
      SAMPLES.map(({ rs, priceUnit = 'total', ...p }, i) => {
        const price = toPaisa(rs);
        return { ...p, price, priceUnit, priceTotal: totalPrice(price, priceUnit, p.landSqft ?? null)!, published: true, isDemo: true, createdAt: new Date(start + i * 60_000) };
      }),
    )
    .onConflictDoNothing({ target: properties.slug })
    .returning({ id: properties.id });
  console.log(`Settings ready. ${added.length} sample properties added.`);
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  },
);
