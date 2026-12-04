// The reader's own writing under each question of a Life Questions reading
// (Log Book, 4 Dec 2026). Kept on the purchase, opened only by the Mythograph
// account that first wrote there (see mythograph-account.ts).

import { LIFE_QUESTIONS_SECTIONS, SIGN_QUESTIONS, SPHERE_QUESTIONS, signWritingKey, sphereWritingKey, type SignPlanet } from "./cosmic-core/index.js";
import type { Purchase } from "./purchases.js";
import { writerState } from "./mythograph-account.js";
import { MAX_WEAVE, WEAVE_KEY } from "./reading/weave.js";

export const MAX_ANSWER = 20000;

const KEYS = new Set([...LIFE_QUESTIONS_SECTIONS.map((s) => s.key), ...Object.keys(SPHERE_QUESTIONS).map(sphereWritingKey),
  ...(Object.keys(SIGN_QUESTIONS) as SignPlanet[]).map(signWritingKey), WEAVE_KEY,
]);

/** Only a chapter heading of the reading, a Gene Keys sphere, a sign question or her woven story can hold writing. */
export function isWritingKey(key: unknown): key is string {
  return typeof key === "string" && KEYS.has(key);
}

/** The writing as plain { key: text }, for the page. */
export function writingTexts(purchase: Pick<Purchase, "writing">): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(purchase.writing ?? {})) if (v?.text) out[k] = v.text;
  return out;
}

export type SaveOutcome =
  | { ok: true; updates: Pick<Purchase, "writing" | "writerId" | "writerClaimedAt"> }
  | { ok: false; status: 400 | 403; error: string };

/**
 * What saving one answer changes on the purchase. The first account to write
 * claims the reading's writing; anyone else is refused. Empty text clears it.
 */
export function saveAnswer(purchase: Pick<Purchase, "writing" | "writerId">, userId: string, key: unknown, text: unknown, now = new Date()): SaveOutcome {
  if (!isWritingKey(key)) return { ok: false, status: 400, error: "Unknown question" };
  if (typeof text !== "string" || text.length > (key === WEAVE_KEY ? MAX_WEAVE : MAX_ANSWER)) return { ok: false, status: 400, error: "Too long" };
  const state = writerState(purchase, userId);
  if (state === "someone-else") return { ok: false, status: 403, error: "This writing belongs to another account" };
  const writing = { ...(purchase.writing ?? {}) };
  if (text.trim()) writing[key] = { text, at: now.toISOString() };
  else delete writing[key];
  const updates: Pick<Purchase, "writing" | "writerId" | "writerClaimedAt"> = { writing };
  if (state === "open") {
    updates.writerId = userId;
    updates.writerClaimedAt = now.toISOString();
  }
  return { ok: true, updates };
}

export type DeleteOutcome =
  | { ok: true; updates: Pick<Purchase, "writing" | "writerId" | "writerClaimedAt"> }
  | { ok: false; status: 403; error: string };

/**
 * "Delete my writing": everything the reader wrote under this reading goes,
 * and so does the link between her account and the reading, so nothing of
 * her account stays on it. The reading itself is untouched. Only the account
 * that holds the writing can delete it.
 */
export function deleteWriting(purchase: Pick<Purchase, "writerId">, userId: string): DeleteOutcome {
  if (writerState(purchase, userId) === "someone-else") return { ok: false, status: 403, error: "This writing belongs to another account" };
  return { ok: true, updates: { writing: undefined, writerId: undefined, writerClaimedAt: undefined } };
}
