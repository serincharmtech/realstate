import { formatSqft } from '@/lib/land';

const COURT = { w: 44, h: 20 }; // badminton court, feet

/**
 * The plot drawn to scale as a rectangle, next to a badminton court at the same
 * scale. Road side at the bottom. No hooks, so it works on the server too.
 */
export function PlotDrawing({ sqft, frontage, roadFt }: { sqft: number; frontage?: number | null; roadFt?: number | null }) {
  const exact = !!frontage && frontage > 0;
  const w = exact ? frontage : Math.sqrt(sqft);
  const d = sqft / w;
  const road = roadFt && roadFt > 0 ? roadFt : 0;

  // One scale for everything: the plot, the road and the court beside it.
  const gap = Math.max(w, d, COURT.w) * 0.12;
  const totalW = w + gap + COURT.w;
  const totalH = Math.max(d, COURT.h) + (road ? road : 0);
  const k = Math.min(480 / totalW, 285 / totalH);
  const x0 = 110 + (480 - totalW * k) / 2;
  const base = 345 - road * k; // bottom edge of the plot
  const pw = w * k;
  const pd = d * k;
  const top = base - pd;
  const cx = x0 + pw + gap * k;
  const ft = (n: number) => `${Math.round(n)} ft`;
  const peg = 9;

  return (
    <figure>
      <svg viewBox="0 0 640 400" className="block h-auto w-full" role="img" aria-label={`Plot of ${formatSqft(sqft)}, about ${ft(w)} wide and ${ft(d)} deep, drawn beside a badminton court`}>
        {road > 0 && (
          <g>
            <rect x="0" y={base} width="640" height={road * k} fill="#b3b7ae" />
            <path d={`M0 ${base + (road * k) / 2}H640`} stroke="#fff" strokeWidth="1.5" strokeDasharray="14 12" />
          </g>
        )}
        <rect x={x0} y={top} width={pw} height={pd} fill="#ffd90f" fillOpacity="0.38" stroke="#141513" strokeWidth="2" />
        {[
          [x0, top],
          [x0 + pw, top],
          [x0, base],
          [x0 + pw, base],
        ].map(([x, y], i) => (
          <rect key={i} x={x - peg / 2} y={y - peg / 2} width={peg} height={peg} fill="#141513" />
        ))}
        <g fill="none" stroke="#5a5e57" strokeWidth="1.2">
          <rect x={cx} y={base - COURT.h * k} width={COURT.w * k} height={COURT.h * k} fill="#fff" />
          <path d={`M${cx + 22 * k} ${base - COURT.h * k}v${COURT.h * k}M${cx + 15.5 * k} ${base - COURT.h * k}v${COURT.h * k}M${cx + 28.5 * k} ${base - COURT.h * k}v${COURT.h * k}`} />
        </g>
        {/* Units of the 640-wide drawing: larger on phones, where it is shown at half size. */}
        <g className="text-[27px] sm:text-[16px]" fill="#141513">
          <text x={x0 + pw / 2} y={top - 12} textAnchor="middle">
            {exact ? '' : 'about '}
            {ft(w)}
          </text>
          <text x={x0 - 12} y={top + pd / 2 + 5} textAnchor="end">
            {ft(d)}
          </text>
          {road > 0 && (
            <text x="12" y={Math.min(394, base + road * k + 28)} fill="#5a5e57">
              Road, {ft(road)}
            </text>
          )}
        </g>
      </svg>
      <figcaption className="mt-3 text-sm text-stone">
        Drawn to scale beside a badminton court (44 × 20 ft). {exact ? 'Depth is worked out from the size and the road frontage.' : 'Shown as a square because the frontage is not given.'} The real shape is on the naksa.
      </figcaption>
    </figure>
  );
}
