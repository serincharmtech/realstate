'use client';

import { useState } from 'react';
import { sendInquiry } from '@/app/(site)/properties/actions';
import { Field, Honeypot, useForm } from './form-parts';

export function InquiryForm({ propertyId, minDate, maxDate }: { propertyId?: number; minDate: string; maxDate: string }) {
  const { state, errors, pending, formProps } = useForm(sendInquiry);
  const [kind, setKind] = useState(propertyId ? 'visit' : 'question');
  return (
    <form {...formProps} className="relative space-y-5">
      {state.message && (
        <p role="alert" className="bad">
          {state.message}
        </p>
      )}
      <Honeypot />
      {propertyId && <input type="hidden" name="propertyId" value={propertyId} />}
      <fieldset className="grid grid-cols-2">
        <legend className="sr-only">What would you like?</legend>
        {[
          ['visit', 'Visit'],
          ['question', 'Ask a question'],
        ].map(([v, l]) => (
          <label key={v} className="choice">
            <input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} className="sr-only" /> {l}
          </label>
        ))}
      </fieldset>
      <Field label="Your name" name="name" error={errors.name}>
        <input id="name" name="name" autoComplete="name" className="field" aria-invalid={!!errors.name} aria-describedby="name-error" />
      </Field>
      <Field label="Mobile number" name="phone" error={errors.phone}>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" className="field tabular-nums" aria-invalid={!!errors.phone} aria-describedby="phone-error" />
      </Field>
      {kind === 'visit' && (
        <Field label="Day" name="visitDate" error={errors.visitDate}>
          <input id="visitDate" name="visitDate" type="date" min={minDate} max={maxDate} defaultValue={minDate} className="field" aria-invalid={!!errors.visitDate} aria-describedby="visitDate-error" />
        </Field>
      )}
      <Field label={kind === 'visit' ? 'Message' : 'Your question'} hint={kind === 'visit' ? 'optional' : undefined} name="message" error={errors.message}>
        <textarea id="message" name="message" rows={3} maxLength={1000} className="field" aria-invalid={!!errors.message} aria-describedby="message-error" />
      </Field>
      <button disabled={pending} className="btn btn-survey w-full">
        {pending ? 'Sending…' : kind === 'visit' ? 'Request a visit' : 'Send question'}
      </button>
    </form>
  );
}
