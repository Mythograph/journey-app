// A reader's writing opens with their free Mythograph account (Log Book, 4 Dec 2026).
//
// The reading itself still opens with the private link. Writing under it is
// tied to a person, not the link, so a gifted reading's buyer (who also has
// the link) can't read what the recipient writes.
//
// The account is the same one the Playground and Story Loom use. Its sign-in
// cookie is set on mythograph.co, so journey.mythograph.co receives it; this
// site asks the account service who it belongs to by passing that one cookie
// along, server to server. Only the sign-in cookie is passed, nothing else.
// Journey never names Story Loom here: its readers never need it.
//
// On Netlify preview addresses the cookie never arrives, so everyone reads as
// signed out there; sign-in can only be checked on journey.mythograph.co.

import type { Purchase } from "./purchases.js";

type Env = Record<string, string | undefined>;

export interface AccountPerson {
  userId: string;
  firstName: string | null;
}

/** Where the Mythograph account lives (sign-in pages and "who is this"). */
export function accountUrl(env: Env): string {
  return (env.MYTHOGRAPH_ACCOUNT_URL ?? "https://app.mythograph.co").replace(/\/$/, "");
}

export function siteUrl(env: Env): string {
  return (env.SITE_URL ?? "https://journey.mythograph.co").replace(/\/$/, "");
}

/** The sign-in cookie only (better-auth's session token and its cache), never anything else the browser holds. */
export function signInCookie(cookieHeader: string | null | undefined): string | null {
  if (!cookieHeader) return null;
  const kept = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .filter((c) => /^(__Secure-)?better-auth\.session_(token|data)=/.test(c));
  return kept.length ? kept.join("; ") : null;
}

/**
 * Who is signed in, or null. Fails closed: no cookie, a slow or broken
 * answer, or anything odd all read as signed out.
 */
export async function whoIsSignedIn(cookieHeader: string | null | undefined, env: Env, fetchImpl: typeof fetch = fetch): Promise<AccountPerson | null> {
  const cookie = signInCookie(cookieHeader);
  if (!cookie) return null;
  try {
    const res = await fetchImpl(`${accountUrl(env)}/api/playground/me`, {
      headers: { cookie, accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { signedIn?: unknown; userId?: unknown; firstName?: unknown };
    if (body.signedIn !== true || typeof body.userId !== "string" || !body.userId) return null;
    return { userId: body.userId, firstName: typeof body.firstName === "string" ? body.firstName : null };
  } catch {
    return null;
  }
}

/**
 * The account's sign-in page, sending the reader back to this site's return
 * hop. The reading's token never goes to the account service: it waits in a
 * short-lived cookie on this site instead (see RETURN_COOKIE).
 */
export function signInUrl(env: Env, mode: "login" | "register" = "login"): string {
  return `${accountUrl(env)}/${mode}?next=${encodeURIComponent(`${siteUrl(env)}/account/back`)}`;
}

/** Holds which reading to return to while the reader signs in. This site only, 30 minutes. */
export const RETURN_COOKIE = "jny_return";
export const RETURN_MAX_AGE = 30 * 60;

export type WriterState = "open" | "mine" | "someone-else";

/** Whose writing this reading holds: nobody's yet, the signed-in person's, or another account's. */
export function writerState(purchase: Pick<Purchase, "writerId">, userId: string): WriterState {
  if (!purchase.writerId) return "open";
  return purchase.writerId === userId ? "mine" : "someone-else";
}
