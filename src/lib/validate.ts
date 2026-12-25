import { z } from 'zod';
import { normalizeNepaliPhone } from '@/lib/utils';

export const nameField = z.string().trim().min(2, 'Please enter your name.').max(80, 'Please use a shorter name.');

export const phoneField = z
  .string()
  .trim()
  .transform((v, ctx) => {
    const n = normalizeNepaliPhone(v);
    if (!n) ctx.addIssue({ code: 'custom', message: 'Enter a 10-digit mobile number, e.g. 98XXXXXXXX.' });
    return n ?? '';
  });

/** One message per field, keyed by field name. */
export function firstErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[String(issue.path[0])] ??= issue.message;
  return errors;
}
