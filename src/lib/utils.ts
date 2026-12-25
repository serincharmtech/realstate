import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Money is stored in paisa (NPR × 100).
/** "Rs 1.25 crore", "Rs 85 lakh", "Rs 18,000" */
export function formatPrice(paisa: number): string {
  const rs = Math.round(paisa / 100);
  const short = (n: number) => String(Number(n.toFixed(2)));
  if (rs >= 9_999_500) return `Rs ${Number((rs / 1e7).toFixed(2)).toLocaleString('en-IN')} crore`;
  if (rs >= 1e5) return `Rs ${short(rs / 1e5)} lakh`;
  return formatRupees(paisa);
}

/** Every digit: "Rs 1,25,00,000" */
export function formatRupees(paisa: number): string {
  return `Rs ${Math.round(paisa / 100).toLocaleString('en-IN')}`;
}

export function toPaisa(rupees: number): number {
  return Math.round(rupees * 100);
}

export function fromPaisa(paisa: number): number {
  return paisa / 100;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Accepts 98XXXXXXXX / 97XXXXXXXX with optional +977, spaces or dashes. Returns 10 digits or null. */
export function normalizeNepaliPhone(input: string): string | null {
  const digits = input.replace(/[^\d]/g, '').replace(/^977/, '');
  return /^9[678]\d{8}$/.test(digits) ? digits : null;
}

/** Digits only, for tel: and wa.me links. Nepali mobiles get the 977 country code for WhatsApp/Viber. */
export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}
export function intlDigits(phone: string) {
  const d = phone.replace(/[^\d]/g, '');
  return d.length === 10 && d.startsWith('9') ? `977${d}` : d;
}
export function whatsappHref(phone: string, text?: string) {
  return `https://wa.me/${intlDigits(phone)}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
export function viberHref(phone: string) {
  return `viber://chat?number=%2B${intlDigits(phone)}`;
}

/** Reference shown to visitors, e.g. V-7K3Q9X. No 0/O or 1/I/L to misread on the phone. */
export function newRef(prefix: string) {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  return `${prefix}-${[...crypto.getRandomValues(new Uint8Array(6))].map((b) => alphabet[b % alphabet.length]).join('')}`;
}
