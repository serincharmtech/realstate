import { LandMeasure } from '@/components/site/land-measure';
import { SQFT, SQFT_PER_SQM, formatLand } from '@/lib/land';

export const metadata = { title: 'Land measure: kattha, dhur, ropani, aana', description: 'Convert bigha, kattha and dhur to ropani, aana, square feet and square metres, and see the plot drawn to scale.' };

const ROWS = (['bigha', 'kattha', 'dhur', 'ropani', 'aana', 'paisa'] as const).map((u, i) => ({
  unit: u,
  sqft: SQFT[u].toLocaleString('en-IN', { maximumFractionDigits: 2 }),
  sqm: (SQFT[u] / SQFT_PER_SQM).toLocaleString('en-IN', { maximumFractionDigits: 2 }),
  other: formatLand(SQFT[u], i < 3 ? 'ropani' : 'kattha'),
}));

export default function LandMeasurePage() {
  return (
    <div className="wrap py-10 lg:py-14">
      <h1 className="h-page">Land measure</h1>
      <p className="lead mb-8 mt-4 lg:mb-12">Convert between Terai and hill units and see the size drawn to scale.</p>
      <LandMeasure />
      <h2 className="mt-16 text-3xl">One unit of each</h2>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left tabular-nums">
          <thead className="border-b-2 border-ink text-sm">
            <tr>
              {['Unit', 'Square feet', 'Square metres', 'In the other system'].map((h) => (
                <th key={h} className="py-3 pr-4 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.unit} className="border-b">
                <th scope="row" className="py-3.5 pr-4 font-medium capitalize">
                  {r.unit}
                </th>
                <td className="pr-4">{r.sqft}</td>
                <td className="pr-4">{r.sqm}</td>
                <td>{r.other}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
