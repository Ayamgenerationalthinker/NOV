import { describe, expect, it } from 'vitest';
import { publicErrorMessage } from '@/lib/public-error';

const FALLBACK = 'Something went wrong. Please try again.';

describe('publicErrorMessage', () => {
  it('keeps messages written for people', () => {
    expect(publicErrorMessage(new Error('That code has expired.'), FALLBACK)).toBe('That code has expired.');
    expect(publicErrorMessage('Please choose an option.', FALLBACK)).toBe('Please choose an option.');
  });

  it('hides database, network and runtime errors', () => {
    const leaks = [
      'Invalid `prisma.product.findMany()` invocation: Database error. Code: `53000`. Message: `Your account or project has exceeded the quota.`',
      "Can't reach database server at db.example.com:5432 (P1001)",
      'Failed to fetch',
      'fetch failed',
      "TypeError: Cannot read properties of undefined (reading 'id')",
      'connect ECONNREFUSED 127.0.0.1:5432',
      'Unexpected token < in JSON at position 0',
      'Minified React error #441',
    ];
    for (const text of leaks) expect(publicErrorMessage(new Error(text), FALLBACK)).toBe(FALLBACK);
  });

  it('falls back when there is nothing usable', () => {
    expect(publicErrorMessage(undefined, FALLBACK)).toBe(FALLBACK);
    expect(publicErrorMessage(new Error(''), FALLBACK)).toBe(FALLBACK);
    expect(publicErrorMessage(new Error('x'.repeat(201)), FALLBACK)).toBe(FALLBACK);
  });
});
