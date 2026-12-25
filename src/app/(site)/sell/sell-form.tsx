'use client';

import { ErrorText, Field, Honeypot, LandInput, useForm } from '@/components/site/form-parts';
import { TYPES } from '@/lib/listing';
import { sendOwnerLead } from './actions';

export function SellForm({ areas }: { areas: string[] }) {
  const { state, errors, pending, formProps } = useForm(sendOwnerLead);
  const choices = (name: string, legend: string, options: [string, string][], cols: string) => (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div className={`mt-2 grid gap-2 ${cols}`}>
        {options.map(([v, l]) => (
          <label key={v} className="choice">
            <input type="radio" name={name} value={v} className="sr-only" /> {l}
          </label>
        ))}
      </div>
      <ErrorText name={name} error={errors[name]} />
    </fieldset>
  );
  return (
    <form {...formProps} className="relative space-y-6 border border-ink p-5 sm:p-8">
      {state.message && (
        <p role="alert" className="bad">
          {state.message}
        </p>
      )}
      <Honeypot />
      {choices('purpose', 'I want to', [['sale', 'Sell it'], ['rent', 'Rent it out']], 'grid-cols-2')}
      {choices('type', 'It is', Object.entries(TYPES).map(([k, t]) => [k, t.label]), 'grid-cols-2 sm:grid-cols-4')}
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Area" name="area" error={errors.area}>
          <select id="area" name="area" defaultValue="" className="field">
            <option value="">Choose</option>
            {[...areas, 'Somewhere else'].map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </Field>
        <Field label="Ward, tole or road" hint="optional" name="address" error={errors.address}>
          <input id="address" name="address" maxLength={160} className="field" />
        </Field>
      </div>
      <LandInput error={errors.landSqft} />
      <Field label="Price you want, in rupees" hint="optional" name="askingPrice" error={errors.askingPrice}>
        <input id="askingPrice" name="askingPrice" type="number" inputMode="numeric" min={0} className="field tabular-nums" />
      </Field>
      <Field label="Anything else" hint="optional" name="message" error={errors.message}>
        <textarea id="message" name="message" rows={3} maxLength={1000} className="field" placeholder="Road width, how old the house is, whose name is on the lalpurja" />
      </Field>
      <div className="grid gap-6 border-t pt-6 sm:grid-cols-2">
        <Field label="Your name" name="name" error={errors.name}>
          <input id="name" name="name" autoComplete="name" className="field" aria-invalid={!!errors.name} />
        </Field>
        <Field label="Mobile number" name="phone" error={errors.phone}>
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" className="field tabular-nums" aria-invalid={!!errors.phone} />
        </Field>
      </div>
      <button disabled={pending} className="btn btn-survey w-full">
        {pending ? 'Sending…' : 'Send to the office'}
      </button>
    </form>
  );
}
