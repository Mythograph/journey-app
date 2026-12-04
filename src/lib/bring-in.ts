// "Bring it into Story Loom" (slice 13; Log Book, 4 Dec 2026, "Journey
// narrative: one optional line to Story Loom, Wander button for members only").
//
// Journey stands on its own. Only a reader who already has Story Loom sees the
// button, and it sends her woven story, in her own words only, into Wander as
// one page. This site's server talks to Story Loom's /api/journey/narrative,
// passing only her sign-in cookie, as whoIsSignedIn does. The reading's link
// never goes there: Story Loom knows the reading only by `journeyRef`, a
// one-way fingerprint of the link.

import { createHash } from "node:crypto";
import { accountUrl, signInCookie } from "./mythograph-account.js";
import { findChartWords } from "./chart-words.js";

type Env = Record<string, string | undefined>;

/** A one-way fingerprint of the reading's link: the same reading always gives the same page in Wander. */
export function journeyRef(token: string): string {
  return createHash("sha256").update(`journey-story:${token}`).digest("hex").slice(0, 40);
}

/** Does the signed-in reader have Story Loom? Fails closed: anything odd reads as no. */
export async function hasStoryLoom(cookieHeader: string | null | undefined, env: Env, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  const cookie = signInCookie(cookieHeader);
  if (!cookie) return false;
  try {
    const res = await fetchImpl(`${accountUrl(env)}/api/journey/narrative`, { headers: { cookie, accept: "application/json" }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) return false;
    const body = (await res.json()) as { hasStoryLoom?: unknown };
    return body.hasStoryLoom === true;
  } catch {
    return false;
  }
}

export type BringInOutcome =
  | { ok: true; url: string; updated: boolean }
  | { ok: false; status: number; error: string; words?: string[] };

/** Send her story into Wander. Chart words are checked here first, and again by Story Loom. */
export async function bringIntoStoryLoom(cookieHeader: string | null | undefined, env: Env, token: string, text: string, fetchImpl: typeof fetch = fetch): Promise<BringInOutcome> {
  const cookie = signInCookie(cookieHeader);
  if (!cookie) return { ok: false, status: 401, error: "Sign in first" };
  if (!text.trim()) return { ok: false, status: 400, error: "There's no story to bring in yet." };
  const words = [...new Set(findChartWords(text).map((h) => h.word))];
  if (words.length) return { ok: false, status: 422, error: "A few chart words are still in your story.", words };
  try {
    const res = await fetchImpl(`${accountUrl(env)}/api/journey/narrative`, {
      method: "POST",
      headers: { cookie, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ ref: journeyRef(token), text }),
      signal: AbortSignal.timeout(8000),
    });
    const body = (await res.json().catch(() => ({}))) as { href?: unknown; updated?: unknown; error?: unknown; words?: unknown };
    if (res.ok && typeof body.href === "string" && body.href.startsWith("/")) return { ok: true, url: `${accountUrl(env)}${body.href}`, updated: body.updated === true };
    const out: BringInOutcome = { ok: false, status: res.status === 422 || res.status === 403 || res.status === 401 ? res.status : 502, error: typeof body.error === "string" ? body.error : "Story Loom didn't answer" };
    if (Array.isArray(body.words)) out.words = body.words.filter((w): w is string => typeof w === "string");
    return out;
  } catch {
    return { ok: false, status: 502, error: "Story Loom didn't answer" };
  }
}
