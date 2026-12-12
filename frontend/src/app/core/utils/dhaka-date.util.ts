export const DHAKA_TIMEZONE = 'Asia/Dhaka';

const HAS_TIMEZONE_SUFFIX = /(?:[zZ]|[+-]\d{2}:?\d{2})$/;

/**
 * Parses an API timestamp into a Date. Timestamps without an explicit
 * timezone offset are treated as UTC because the backend stores DateTime.UtcNow.
 */
export function parseApiTimestamp(value: string | Date | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  // Date-only strings (YYYY-MM-DD) should stay on that calendar date in Dhaka.
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsedDateOnly = new Date(`${trimmed}T00:00:00+06:00`);
    return Number.isNaN(parsedDateOnly.getTime()) ? null : parsedDateOnly;
  }

  const normalized = HAS_TIMEZONE_SUFFIX.test(trimmed) ? trimmed : `${trimmed}Z`;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDhakaDateTime(value: string | Date | null | undefined): string {
  const date = parseApiTimestamp(value);
  if (!date) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-GB', {
    timeZone: DHAKA_TIMEZONE,
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatDhakaDate(value: string | Date | null | undefined): string {
  const date = parseApiTimestamp(value);
  if (!date) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-GB', {
    timeZone: DHAKA_TIMEZONE,
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(date);
}

/**
 * Returns today's calendar date (YYYY-MM-DD) in Asia/Dhaka (UTC+6),
 * independent of the cashier machine's local timezone.
 */
export function getTodayInDhaka(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: DHAKA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function formatTaka(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return '৳ 0';
  }

  const isWhole = Math.abs(amount - Math.round(amount)) < 0.0001;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  return amount < 0 ? `-৳ ${formatted}` : `৳ ${formatted}`;
}
