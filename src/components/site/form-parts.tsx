'use client';

import { startTransition, useActionState, useState, type FormEvent, type ReactNode } from 'react';
import { LAND_SYSTEMS, isLandSystem, joinLand, splitLand, type LandSystem } from '@/lib/land';

export type FormState = { errors?: Record<string, string>; message?: string };

/**
 * useActionState, but submitted by hand: React clears a form after `action`
 * runs, which would wipe what the person typed whenever there is an error.
 */
export function useForm(serverAction: (prev: FormState, data: FormData) => Promise<FormState>) {
  const [state, action, pending] = useActionState(serverAction, {});
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };
  return { state, errors: state.errors ?? {}, pending, formProps: { action, onSubmit, noValidate: true } };
}

export function Field({ label, name, hint, error, children }: { label: string; name: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="label">
        {label} {hint && <span className="font-normal text-stone">({hint})</span>}
      </label>
      {children}
      <ErrorText name={name} error={error} />
    </div>
  );
}

export function ErrorText({ name, error }: { name: string; error?: string }) {
  return error ? (
    <p id={`${name}-error`} role="alert" className="mt-1.5 text-sm font-medium text-danger">
      {error}
    </p>
  ) : null;
}

/** Hidden from people and screen readers; only bots fill it. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

/** Land size in local units. Posts landSqft and landSystem. */
export function LandInput({ sqft, system: initial, error }: { sqft?: number | null; system?: string; error?: string }) {
  const [system, setSystem] = useState<LandSystem>(initial && isLandSystem(initial) ? initial : 'kattha');
  const [parts, setParts] = useState<string[]>(sqft ? splitLand(sqft, system).map(String) : ['', '', '']);
  const total = joinLand(parts.map((p) => Math.max(0, Number(p) || 0)), system);
  return (
    <fieldset>
      <legend className="label">Land size</legend>
      <input type="hidden" name="landSqft" value={total || ''} />
      <div className="mt-1.5 grid gap-2 sm:grid-cols-[1.2fr_2fr]">
        <select
          name="landSystem"
          aria-label="Land units"
          value={system}
          onChange={(e) => {
            const next = e.target.value as LandSystem;
            setParts(total ? splitLand(total, next).map(String) : ['', '', '']);
            setSystem(next);
          }}
          className="field !mt-0"
        >
          {Object.entries(LAND_SYSTEMS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
        <div className={system === 'sqft' ? '' : 'grid grid-cols-3 gap-2'}>
          {LAND_SYSTEMS[system].units.map((u, i) => (
            <input key={u} type="number" inputMode="decimal" min={0} step="any" aria-label={u} placeholder={u === 'sqft' ? 'sq ft' : u} value={parts[i] ?? ''} onChange={(e) => setParts([0, 1, 2].map((j) => (j === i ? e.target.value : (parts[j] ?? ''))))} className="field !mt-0 tabular-nums" />
          ))}
        </div>
      </div>
      <ErrorText name="landSqft" error={error} />
    </fieldset>
  );
}
