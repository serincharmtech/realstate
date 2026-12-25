'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { FormState } from '@/components/site/form-parts';
import { requireAdmin } from '@/lib/auth';
import { saveSettings, settingsSchema } from '@/lib/settings';
import { firstErrors } from '@/lib/validate';

export async function updateSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const s = (k: string) => String(formData.get(k) ?? '').trim();
  const lines = (k: string) => s(k).split('\n').map((x) => x.trim()).filter(Boolean);
  const raw: Record<string, unknown> = Object.fromEntries(Object.keys(settingsSchema.shape).map((k) => [k, s(k)]));
  raw.areas = [...new Set(lines('areas'))];
  const hours = lines('hours').map((l) => l.split('|').map((x) => x.trim()));
  raw.hours = hours.map(([label, time]) => ({ label, time }));

  const errors: Record<string, string> = {};
  if (hours.some(([label, time]) => !label || !time)) errors.hours = 'Write each line as: Sunday – Friday | 10 AM – 5 PM';
  for (const k of ['mapUrl', 'facebook', 'instagram']) if (s(k) && !/^https:\/\//.test(s(k))) errors[k] = 'The link must start with https://';
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) Object.assign(errors, { ...firstErrors(parsed.error), ...errors });
  if (!parsed.success || Object.keys(errors).length) return { errors, message: 'Not saved yet. Fix the fields marked in red.' };

  await saveSettings(parsed.data);
  revalidatePath('/', 'layout');
  redirect('/admin/settings?saved=1');
}
