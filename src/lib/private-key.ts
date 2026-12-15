import { timingSafeEqual } from "node:crypto";

/**
 * Cléa's private paths (/test-reading, /readings, /api/send-missed) open only
 * with TEST_READING_KEY: set, at least 16 characters, and matched exactly.
 * Anything else answers 404, so the paths look like they don't exist.
 */
export function keyMatches(given: string | null, expected: string | undefined): boolean {
  if (!given || !expected || expected.length < 16) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
