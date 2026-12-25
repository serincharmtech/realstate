'use client';

import { useState } from 'react';
import { LAND_SYSTEMS, formatLand, formatSqft, formatSqm, joinLand, splitLand, type LandSystem } from '@/lib/land';
import { PlotDrawing } from './plot-drawing';

const num = (s: string) => Math.min(1e6, Math.max(0, Number(s) || 0));

/** Converts between the Terai and hill systems and draws the plot to scale. */
export function LandMeasure() {
  const [system, setSystem] = useState<LandSystem>('kattha');
  const [parts, setParts] = useState(['0', '2', '0']);
  const [front, setFront] = useState('60');
  const sqft = joinLand(parts.map(num), system);
  const frontage = num(front);

  function change(next: LandSystem) {
    setParts(splitLand(sqft, next).map(String));
    setSystem(next);
  }

  return (
    <div className="grid border bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="p-5 sm:p-8">
        <fieldset>
          <legend className="label">Measure in</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {(Object.keys(LAND_SYSTEMS) as LandSystem[]).map((s) => (
              <label key={s} className="choice grid place-items-center">
                <input type="radio" name="measure-system" checked={system === s} onChange={() => change(s)} className="sr-only" />
                {LAND_SYSTEMS[s].label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-6 grid grid-cols-3 gap-2">
          {LAND_SYSTEMS[system].units.map((u, i) => (
            <label key={u} className={system === 'sqft' ? 'col-span-3' : ''}>
              <span className="label capitalize">{u === 'sqft' ? 'Square feet' : u}</span>
              <input id={`measure-${u}`} type="number" inputMode="decimal" min={0} value={parts[i]} onChange={(e) => setParts(parts.map((p, j) => (j === i ? e.target.value : p)))} className="field tabular-nums" />
            </label>
          ))}
        </div>
        <label className="mt-5 block">
          <span className="label">
            Road frontage in feet <span className="font-normal text-stone">(optional)</span>
          </span>
          <input id="measure-front" type="number" inputMode="decimal" min={0} value={front} onChange={(e) => setFront(e.target.value)} className="field tabular-nums" />
        </label>
        <dl className="mt-8 divide-y border-y" aria-live="polite">
          {[
            ['Terai units', formatLand(sqft, 'kattha')],
            ['Hill units', formatLand(sqft, 'ropani')],
            ['Square feet', formatSqft(sqft)],
            ['Square metres', formatSqm(sqft)],
          ].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-stone">{k}</dt>
              <dd className="display text-right text-xl tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-col justify-center border-t bg-concrete p-5 sm:p-8 lg:border-l lg:border-t-0">
        {sqft > 0 ? <PlotDrawing sqft={sqft} frontage={frontage} /> : <p className="py-16 text-center text-stone">Enter a size to see the plot.</p>}
      </div>
    </div>
  );
}
