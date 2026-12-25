// Nepali land units. Everything is stored in square feet and shown in the
// system people use locally: bigha/kattha/dhur in the Terai and inner Terai,
// ropani/aana/paisa in the hills. No database imports: client components use this.

export const SQFT = {
  bigha: 72_900, // 20 kattha
  kattha: 3_645, // 20 dhur
  dhur: 182.25,
  ropani: 5_476, // 16 aana
  aana: 342.25, // 4 paisa
  paisa: 85.5625,
} as const;
export const SQFT_PER_SQM = 10.7639104;

export const LAND_SYSTEMS = {
  kattha: { label: 'Bigha, kattha, dhur', units: ['bigha', 'kattha', 'dhur'] },
  ropani: { label: 'Ropani, aana, paisa', units: ['ropani', 'aana', 'paisa'] },
  sqft: { label: 'Square feet', units: ['sqft'] },
} as const;
export type LandSystem = keyof typeof LAND_SYSTEMS;
export const isLandSystem = (v: string): v is LandSystem => v in LAND_SYSTEMS;

const trim = (n: number, digits = 2) => Number(n.toFixed(digits)).toLocaleString('en-IN', { maximumFractionDigits: digits });

/** Splits square feet into whole big units, with any fraction left in the smallest one. */
export function splitLand(sqft: number, system: LandSystem): number[] {
  if (system === 'sqft') return [Math.round(sqft * 100) / 100];
  const [big, mid, small] = LAND_SYSTEMS[system].units.map((u) => SQFT[u as keyof typeof SQFT]);
  // Count in hundredths of the smallest unit first, so 19.999 dhur becomes 1 kattha.
  let left = Math.round((sqft / small) * 100);
  const take = (unit: number) => {
    const size = Math.round((unit / small) * 100);
    const n = Math.floor(left / size);
    left -= n * size;
    return n;
  };
  return [take(big), take(mid), left / 100];
}

export function joinLand(parts: number[], system: LandSystem): number {
  if (system === 'sqft') return parts[0] || 0;
  return LAND_SYSTEMS[system].units.reduce((sum, u, i) => sum + (parts[i] || 0) * SQFT[u as keyof typeof SQFT], 0);
}

/** 7290 → "2 kattha"; 8201.25 → "2 kattha 5 dhur" */
export function formatLand(sqft: number, system: LandSystem | string): string {
  const s = isLandSystem(system) ? system : 'kattha';
  if (s === 'sqft') return `${trim(sqft, 0)} sq ft`;
  const units = LAND_SYSTEMS[s].units;
  const text = splitLand(sqft, s)
    .map((n, i) => (n ? `${trim(n)} ${units[i]}` : ''))
    .filter(Boolean)
    .join(' ');
  return text || `0 ${units[2]}`;
}

export const formatSqft = (sqft: number) => `${trim(sqft, 0)} sq ft`;
export const formatSqm = (sqft: number) => `${trim(sqft / SQFT_PER_SQM, 0)} m²`;
