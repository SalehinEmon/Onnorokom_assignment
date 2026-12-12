import {
  formatDhakaDate,
  formatDhakaDateTime,
  formatTaka,
  getTodayInDhaka,
  parseApiTimestamp,
} from './dhaka-date.util';

describe('dhaka-date.util', () => {
  it('treats timestamps without timezone suffix as UTC and converts to Asia/Dhaka (UTC+6)', () => {
    const formatted = formatDhakaDateTime('2026-12-11T18:30:00');
    // 18:30 UTC + 6h = 00:30 next day (12 Dec 2026) in Asia/Dhaka
    expect(formatted).toContain('12 Dec 2026');
    expect(formatted.toLowerCase()).toContain('12:30:00 am');
  });

  it('handles explicit Z timestamps accurately in Asia/Dhaka', () => {
    const formattedDate = formatDhakaDate('2026-12-11T19:00:00Z');
    expect(formattedDate).toBe('12 Dec 2026');
  });

  it('computes today in Asia/Dhaka across UTC midnight boundary', () => {
    const utcLateEvening = new Date('2026-12-11T19:30:00Z');
    expect(getTodayInDhaka(utcLateEvening)).toBe('2026-12-12');
  });

  it('returns null for empty or invalid timestamps', () => {
    expect(parseApiTimestamp('')).toBeNull();
    expect(parseApiTimestamp('not-a-date')).toBeNull();
  });

  it('formats BDT taka amounts cleanly', () => {
    expect(formatTaka(1500)).toBe('৳ 1,500');
    expect(formatTaka(1250.5)).toBe('৳ 1,250.50');
    expect(formatTaka(-500)).toBe('-৳ 500');
  });
});
