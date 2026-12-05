import { getPurchase, updatePurchase, type Purchase } from "./purchases.js";

/**
 * "I'd like to hear from Cléa now and then" (5 Dec 2026). A tick box on the
 * Journey Narrative's birth-details form. Only someone who ticks it is added to
 * Kit, straight from this site (no Make), with the tag KIT_TAG_NAME
 * (default "Journey-purchaser"). Nothing else about the reading goes to Kit:
 * only the email address she gives under the box.
 *
 * KIT_API_KEY is a v4 key, kept as a secret in Netlify.
 */

type Env = Record<string, string | undefined>;

export const KIT_API = "https://api.kit.com/v4";
export const DEFAULT_TAG = "Journey-purchaser";
export const OPT_IN_LABEL = "I'd like to hear from Cléa now and then.";

export type KitResult = { ok: true } | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function looksLikeEmail(s: string): boolean {
  return EMAIL_RE.test(s) && s.length <= 254;
}

function headers(key: string) {
  return { "Content-Type": "application/json", Accept: "application/json", "X-Kit-Api-Key": key };
}

/** The tag's id: KIT_TAG_ID if set, else looked up by name. */
async function tagId(env: Env, f: typeof fetch): Promise<number | string | null> {
  if (env.KIT_TAG_ID) return env.KIT_TAG_ID;
  const name = (env.KIT_TAG_NAME ?? DEFAULT_TAG).trim().toLowerCase();
  let after = "";
  for (let page = 0; page < 20; page++) {
    const url = `${KIT_API}/tags?per_page=1000${after ? `&after=${encodeURIComponent(after)}` : ""}`;
    const r = await f(url, { headers: headers(env.KIT_API_KEY!) });
    if (!r.ok) throw new Error(`Kit tags ${r.status}`);
    const body = (await r.json()) as { tags?: { id: number; name: string }[]; pagination?: { has_next_page?: boolean; end_cursor?: string } };
    const hit = body.tags?.find((t) => t.name.trim().toLowerCase() === name);
    if (hit) return hit.id;
    if (!body.pagination?.has_next_page || !body.pagination.end_cursor) return null;
    after = body.pagination.end_cursor;
  }
  return null;
}

/** Adds the email to Kit (or finds it there) and tags it. */
export async function addToKit(email: string, env: Env, fetchImpl: typeof fetch = fetch): Promise<KitResult> {
  if (!env.KIT_API_KEY) return { ok: false, error: "KIT_API_KEY is not set" };
  try {
    const id = await tagId(env, fetchImpl);
    if (id == null) return { ok: false, error: `no Kit tag named ${env.KIT_TAG_NAME ?? DEFAULT_TAG}` };
    const sub = await fetchImpl(`${KIT_API}/subscribers`, {
      method: "POST", headers: headers(env.KIT_API_KEY), body: JSON.stringify({ email_address: email }),
    });
    if (!sub.ok) return { ok: false, error: `Kit subscriber ${sub.status}` };
    const tag = await fetchImpl(`${KIT_API}/tags/${id}/subscribers`, {
      method: "POST", headers: headers(env.KIT_API_KEY), body: JSON.stringify({ email_address: email }),
    });
    if (!tag.ok) return { ok: false, error: `Kit tag ${tag.status}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/**
 * Sends a purchase's opt-in to Kit once. Skipped when she didn't tick the box,
 * or when it already went. Test purchases send too, since the tick is explicit:
 * that's how Cléa checks it works from /test-reading. Tried when she submits the
 * form, and again when her reading is saved, in case Kit was down the first time.
 */
export async function sendOptInOnce(token: string, env: Env, fetchImpl?: typeof fetch): Promise<KitResult | { ok: true; skipped: string }> {
  const purchase: Purchase | null = await getPurchase(token);
  if (!purchase) return { ok: false, error: "unknown token" };
  const o = purchase.hearFromClea;
  if (!o) return { ok: true, skipped: "not asked" };
  if (o.sentToKitAt) return { ok: true, skipped: "already sent" };
  const r = await addToKit(o.email, env, fetchImpl);
  if (r.ok) await updatePurchase(token, { hearFromClea: { ...o, sentToKitAt: new Date().toISOString() } });
  return r;
}
