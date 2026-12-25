import { fr } from './fr.ts';

type Widen<T> = T extends string ? string : { [K in keyof T]: Widen<T[K]> };
export type Catalogue = Widen<typeof fr>;
type PartialCatalogue<T> = T extends string ? string : { [K in keyof T]?: PartialCatalogue<T[K]> };
export type Translation = PartialCatalogue<Catalogue>;
export const locale = 'fr-CM';
export const timeZone = 'Africa/Douala';
export const supportedLanguages = ['fr'] as const;

// Only reviewed, complete languages may be advertised in the interface.
export function resolveLanguage(requested?: string): 'fr' {
  return supportedLanguages.find(language => language === requested?.split('-')[0].toLowerCase()) ?? 'fr';
}

// A partial future translation falls back per key, including array entries.
export function createCatalogue(translation: Translation = {}): Catalogue {
  function merge(base: unknown, candidate: unknown): unknown {
    if (typeof base === 'string') return typeof candidate === 'string' && candidate.trim() ? candidate : base;
    const entries = Object.entries(base as object).map(([key, value]) =>
      [key, merge(value, candidate && typeof candidate === 'object' ? (candidate as Record<string, unknown>)[key] : undefined)]);
    return Array.isArray(base) ? entries.map(([, child]) => child) : Object.fromEntries(entries);
  }
  return merge(fr, translation) as Catalogue;
}

export function pseudoLocalize<T>(value: T): Widen<T> {
  if (typeof value === 'string') return `[${value} ${'é'.repeat(Math.ceil(value.length * 0.4))}]` as Widen<T>;
  if (Array.isArray(value)) return value.map(item => pseudoLocalize(item)) as unknown as Widen<T>;
  return Object.fromEntries(Object.entries(value as object).map(([key, child]) => [key, pseudoLocalize(child)])) as Widen<T>;
}

// Build-only QA mode; never a selectable product language.
export const messages: Catalogue = typeof __PSEUDO_LOCALIZATION__ !== 'undefined' && __PSEUDO_LOCALIZATION__ ? pseudoLocalize(fr) : fr;

function utcDate(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)) throw new RangeError('Expected an ISO UTC instant');
  const date = new Date(value);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 19) !== value.slice(0, 19)) throw new RangeError('Invalid UTC instant');
  return date;
}

export function isUtcInstant(value: string): boolean {
  try { utcDate(value); return true; } catch { return false; }
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat(locale, { timeZone, dateStyle: 'long' }).format(utcDate(value));
}

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat(locale, { timeZone, dateStyle: 'long', timeStyle: 'short' }).format(utcDate(value));
}

// Douala calendar day as YYYY-MM-DD, used to count study days (DEC-19).
export function calendarDay(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(candidate => candidate.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

// French plural forms: 0 and 1 take the singular.
export function plural(forms: { one: string; other: string }, count: number): string {
  return (new Intl.PluralRules(locale).select(count) === 'one' ? forms.one : forms.other).replaceAll('{count}', String(count));
}

// JUV-126: from one hour up, durations round to the nearest quarter hour ("environ 2 h", not "environ 1 h 54").
export function formatDuration(minutes: number): string {
  const copy = messages.progress.duration;
  if (minutes < 60) return copy.minutes.replace('{minutes}', String(minutes));
  const rounded = Math.round(minutes / 15) * 15;
  const hours = Math.floor(rounded / 60), rest = rounded % 60;
  return rest ? copy.hoursMinutes.replace('{hours}', String(hours)).replace('{minutes}', String(rest).padStart(2, '0')) : copy.hours.replace('{hours}', String(hours));
}

// JUV-145: how long a recording lasts ("1 min 32 s") and what it costs in mobile data ("2,4 Mo").
export function formatRecording(seconds: number): string {
  const copy = messages.media, total = Math.round(seconds);
  if (total < 60) return copy.seconds.replace('{seconds}', String(total));
  // Beyond three minutes the seconds say nothing useful.
  if (total >= 180) return copy.minutes.replace('{minutes}', String(Math.round(total / 60)));
  return (total % 60 ? copy.minutesSeconds : copy.minutes).replace('{minutes}', String(Math.floor(total / 60))).replace('{seconds}', String(total % 60));
}
export function formatWeight(bytes: number): string {
  return messages.media.weight.replace('{size}', new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(bytes / 1_000_000));
}

export function formatXaf(amount: number): string {
  if (!Number.isSafeInteger(amount)) throw new RangeError('XAF amounts must be safe integers');
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(amount);
}
