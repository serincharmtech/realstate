'use client';

import { useEffect, useRef, useState } from 'react';
import { PhotoEditor } from '@/components/admin/photo-editor';
import { ErrorText, Field, LandInput, useForm } from '@/components/site/form-parts';
import type { Property } from '@/lib/db/schema';
import { FACINGS, PRICE_UNITS, PURPOSES, STATUSES, TYPES } from '@/lib/listing';
import { formatPrice, formatRupees, fromPaisa, toPaisa } from '@/lib/utils';
import { saveProperty } from '../actions';

export function PropertyForm({ p, areas }: { p?: Property; areas: string[] }) {
  const { state, errors, pending, formProps } = useForm(saveProperty);
  const [type, setType] = useState(p?.type ?? 'land');
  const [purpose, setPurpose] = useState(p?.purpose ?? 'sale');
  const [price, setPrice] = useState(p?.price ? String(fromPaisa(p.price)) : '');
  const [uploading, setUploading] = useState(false);
  const alert = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state.message) alert.current?.scrollIntoView({ block: 'center' });
  }, [state]);

  // An area removed from Settings stays selectable on listings that use it.
  const areaList = p && !areas.includes(p.area) ? [p.area, ...areas] : areas;
  const building = type !== 'land';
  const input = (name: keyof Property & string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <Field label={label} name={name} hint={hint} error={errors[name]}>
      <input id={name} name={name} defaultValue={p?.[name] == null ? '' : String(p[name])} aria-invalid={!!errors[name]} className="field" {...props} />
    </Field>
  );
  const number = (name: keyof Property & string, label: string, hint?: string, step: string = '1') => input(name, label, { type: 'number', inputMode: 'decimal', min: 0, step }, hint);
  const options = (o: Record<string, string>) =>
    Object.entries(o).map(([k, l]) => (
      <option key={k} value={k}>
        {l}
      </option>
    ));
  const tick = (name: 'published' | 'featured' | 'negotiable' | 'isDemo', label: string, initial: boolean) => (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" name={name} defaultChecked={p ? p[name] : initial} className="h-5 w-5 accent-ink" /> {label}
    </label>
  );

  return (
    <form {...formProps} className="space-y-5">
      {p && <input type="hidden" name="id" value={p.id} />}
      {state.message && (
        <p ref={alert} role="alert" className="bad font-medium">
          {state.message}
        </p>
      )}

      <Group title="What it is">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Type" name="type" error={errors.type}>
            <select id="type" name="type" value={type} onChange={(e) => setType(e.target.value)} className="field">
              {options(Object.fromEntries(Object.entries(TYPES).map(([k, t]) => [k, t.label])))}
            </select>
          </Field>
          <Field label="Sale or rent" name="purpose" error={errors.purpose}>
            <select id="purpose" name="purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} className="field">
              {options(PURPOSES)}
            </select>
          </Field>
          <Field label="Status" name="status" error={errors.status}>
            <select id="status" name="status" defaultValue={p?.status ?? 'available'} className="field">
              {options(STATUSES)}
            </select>
          </Field>
        </div>
        {input('title', 'Title', { placeholder: '2 kattha corner plot near the highway' })}
        {input('titleNe', 'Title in Nepali', { lang: 'ne' }, 'optional')}
      </Group>

      <Group title="Price">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Price in rupees" name="price" error={errors.price}>
            <input id="price" name="price" type="number" inputMode="numeric" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className="field tabular-nums" />
            {Number(price) > 0 && (
              <p className="mt-1.5 text-sm text-stone">
                {formatRupees(toPaisa(Number(price)))}, shown as <strong className="text-ink">{formatPrice(toPaisa(Number(price)))}</strong>
              </p>
            )}
          </Field>
          <Field label="This price is" name="priceUnit" error={errors.priceUnit}>
            {purpose === 'rent' ? (
              <select id="priceUnit" name="priceUnit" key="rent" className="field">
                <option value="month">{PRICE_UNITS.month}</option>
              </select>
            ) : (
              <select id="priceUnit" name="priceUnit" key="sale" defaultValue={p && p.priceUnit !== 'month' ? p.priceUnit : 'total'} className="field">
                {options(Object.fromEntries(Object.entries(PRICE_UNITS).filter(([k]) => k !== 'month')))}
              </select>
            )}
          </Field>
        </div>
        {tick('negotiable', 'Price can be discussed', false)}
      </Group>

      <Group title="Where">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Area" name="area" hint="add more in Settings" error={errors.area}>
            <select id="area" name="area" defaultValue={p?.area ?? areas[0]} className="field">
              {areaList.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
          {input('address', 'Ward, tole or road', {}, 'optional')}
        </div>
        {input('mapUrl', 'Google Maps link', { type: 'url', placeholder: 'https://maps.app.goo.gl/…' }, 'optional')}
      </Group>

      <Group title="Size and details">
        <LandInput sqft={p?.landSqft} system={p?.landSystem} error={errors.landSqft} />
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
          {number('roadFt', 'Road width', 'ft', 'any')}
          {number('frontageFt', 'Frontage', 'ft', 'any')}
          <Field label="Facing" name="facing" error={errors.facing}>
            <select id="facing" name="facing" defaultValue={p?.facing ?? ''} className="field">
              <option value="">Not given</option>
              {FACINGS.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </Field>
        </div>
        {/* Kept in the form when hidden, so changing the type by mistake loses nothing. */}
        <div className={building ? 'grid grid-cols-2 gap-5 sm:grid-cols-5' : 'hidden'}>
          {number('builtSqft', 'Built area', 'sq ft')}
          {number('beds', 'Bedrooms')}
          {number('baths', 'Bathrooms')}
          {number('floors', 'Floors', undefined, '0.5')}
          {number('parking', 'Parking')}
        </div>
        <Field label="Good to know" hint="one per line" name="features" error={errors.features}>
          <textarea id="features" name="features" rows={4} defaultValue={p?.features.join('\n')} className="field" placeholder={'Drinking water connected\nBlacktopped road'} />
        </Field>
        <Field label="Description" name="description" hint="optional" error={errors.description}>
          <textarea id="description" name="description" rows={6} maxLength={4000} defaultValue={p?.description ?? ''} className="field" />
        </Field>
        <div className="sm:max-w-sm">{input('papersSeenOn', 'Day you saw the lalpurja and naksa', { type: 'date' }, 'optional')}</div>
        <p className="text-sm text-stone">The website tells buyers this date. Leave it empty until you have seen both papers.</p>
      </Group>

      <Group title="Photos">
        <PhotoEditor initial={p?.images ?? []} onBusy={setUploading} />
        <ErrorText name="images" error={errors.images} />
      </Group>

      <Group title="On the website">
        <div>
          {tick('published', 'Show on the website', true)}
          {tick('featured', 'Show first on the home page', false)}
          {p?.isDemo && tick('isDemo', 'This is still a sample. Untick when every detail is real.', true)}
        </div>
      </Group>

      <div className="sticky bottom-0 z-10 -mx-4 border-t bg-white p-4 sm:mx-0 sm:border">
        <button disabled={pending || uploading} className="btn btn-survey w-full sm:w-auto">
          {uploading ? 'Wait for the photos…' : pending ? 'Saving…' : 'Save property'}
        </button>
      </div>
    </form>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card space-y-5 p-5 sm:p-7">
      <h2 className="text-2xl">{title}</h2>
      {children}
    </section>
  );
}
