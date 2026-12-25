'use client';

import { Field, useForm } from '@/components/site/form-parts';
import type { Settings } from '@/lib/settings';
import { updateSettings } from './actions';

export function SettingsForm({ s }: { s: Settings }) {
  const { state, errors, pending, formProps } = useForm(updateSettings);
  const input = (name: keyof Settings, label: string, hint?: string) => (
    <Field label={label} name={name} hint={hint} error={errors[name]}>
      <input id={name} name={name} defaultValue={String(s[name])} aria-invalid={!!errors[name]} className="field" />
    </Field>
  );
  const area = (name: 'areas' | 'hours', label: string, hint: string, value: string) => (
    <Field label={label} name={name} hint={hint} error={errors[name]}>
      <textarea id={name} name={name} rows={6} defaultValue={value} className="field" />
    </Field>
  );
  return (
    <form {...formProps} className="space-y-5">
      {state.message && (
        <p role="alert" className="bad font-medium">
          {state.message}
        </p>
      )}
      <section className="card space-y-5 p-5 sm:p-7">
        <h2 className="text-2xl">Home page</h2>
        {input('heroTitle', 'Big heading')}
        {input('heroText', 'Line under it')}
        {input('notice', 'Notice on every page', 'leave empty to hide')}
      </section>
      <section className="card space-y-5 p-5 sm:p-7">
        <h2 className="text-2xl">Contact</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {input('phone', 'Phone')}
          {input('whatsapp', 'WhatsApp')}
          {input('viber', 'Viber', 'optional')}
          {input('email', 'Email', 'optional')}
          {input('address', 'Address')}
          {input('addressNe', 'Address in Nepali', 'optional')}
          {input('mapUrl', 'Google Maps link', 'optional')}
          {input('facebook', 'Facebook link', 'optional')}
          {input('instagram', 'Instagram link', 'optional')}
        </div>
      </section>
      <section className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
        {area('areas', 'Areas you cover', 'one per line', s.areas.join('\n'))}
        {area('hours', 'Office hours', 'one per line: days | time', s.hours.map((h) => `${h.label} | ${h.time}`).join('\n'))}
      </section>
      <button disabled={pending} className="btn btn-survey">
        {pending ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  );
}
