import { SITE_URL } from '@/config';

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

const KA_LATIN: Record<string, string> = {
  ა: 'a', ბ: 'b', გ: 'g', დ: 'd', ე: 'e', ვ: 'v', ზ: 'z', თ: 't', ი: 'i', კ: 'k', ლ: 'l', მ: 'm', ნ: 'n',
  ო: 'o', პ: 'p', ჟ: 'zh', რ: 'r', ს: 's', ტ: 't', უ: 'u', ფ: 'p', ქ: 'k', ღ: 'gh', ყ: 'q', შ: 'sh',
  ჩ: 'ch', ც: 'ts', ძ: 'dz', წ: 'ts', ჭ: 'ch', ხ: 'kh', ჯ: 'j', ჰ: 'h',
};

/** URL-safe slug; Georgian is transliterated to Latin for clean, shareable URLs. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .split('')
    .map((ch) => KA_LATIN[ch] ?? ch)
    .join('')
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function uid(prefix = ''): string {
  const rnd = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
    : Math.random().toString(36).slice(2, 14);
  return prefix ? `${prefix}-${rnd}` : rnd;
}

const priceFmt = new Intl.NumberFormat('ka-GE', { maximumFractionDigits: 2 });
export function formatPrice(price: number | null): string | null {
  if (price === null || Number.isNaN(price)) return null;
  return `${priceFmt.format(price)} ₾`;
}

const dateFmt = new Intl.DateTimeFormat('ka-GE', { day: 'numeric', month: 'short', year: 'numeric' });
export function formatDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path) || path.startsWith('data:')) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/** The site's phone numbers, main first; empty entries dropped. */
export function phonesOf(s: { phone: string; phone2?: string }): string[] {
  return [s.phone, s.phone2 ?? ''].map((p) => p.trim()).filter(Boolean);
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export function whatsappHref(number: string, message?: string): string {
  const digits = number.replace(/\D/g, '');
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

export function productWhatsappMessage(name: string, model: string, url: string): string {
  return `გამარჯობა, მაინტერესებს აღნიშნული პროდუქტი: ${name}, მოდელი: ${model}. გთხოვთ მომაწოდოთ დამატებითი ინფორმაცია. ${url}`;
}

export function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

export function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'დაფიქსირდა უცნობი შეცდომა';
}
