'use client';

import { useState } from 'react';
import { formatPrice, formatRupees } from '@/lib/utils';

/** Monthly payment on a home loan. The interest rate is the visitor's own figure. */
export function LoanCalc({ price }: { price: number }) {
  const [down, setDown] = useState(40);
  const [years, setYears] = useState(15);
  const [rate, setRate] = useState('10');
  const loan = price * (1 - down / 100);
  const r = Math.min(40, Math.max(0, Number(rate) || 0)) / 1200;
  const n = years * 12;
  const monthly = r ? (loan * r) / (1 - (1 + r) ** -n) : loan / n;
  return (
    <div className="grid gap-8 bg-concrete p-5 sm:grid-cols-2 sm:p-8">
      <div className="space-y-6">
        <label className="block">
          <span className="label flex justify-between">
            You pay first <span className="tabular-nums">{down}% · {formatPrice((price * down) / 100)}</span>
          </span>
          <input id="loan-down" type="range" min={10} max={90} step={5} value={down} onChange={(e) => setDown(+e.target.value)} className="mt-3 h-6 w-full accent-ink" />
        </label>
        <label className="block">
          <span className="label flex justify-between">
            Loan period <span className="tabular-nums">{years} years</span>
          </span>
          <input id="loan-years" type="range" min={5} max={30} value={years} onChange={(e) => setYears(+e.target.value)} className="mt-3 h-6 w-full accent-ink" />
        </label>
        <label className="block">
          <span className="label">Interest rate, % a year</span>
          <input id="loan-rate" type="number" inputMode="decimal" step="0.1" min={0} max={40} value={rate} onChange={(e) => setRate(e.target.value)} className="field tabular-nums" />
        </label>
      </div>
      <div className="flex flex-col justify-end" aria-live="polite">
        <p className="text-sm text-stone">Each month, about</p>
        <p className="display mt-1 text-4xl tabular-nums sm:text-5xl">{formatRupees(monthly)}</p>
        <p className="mt-4 text-sm leading-relaxed text-stone">On a loan of {formatPrice(loan)}. The rate is only an example: ask your bank for theirs, and how much it will lend on this property.</p>
      </div>
    </div>
  );
}
