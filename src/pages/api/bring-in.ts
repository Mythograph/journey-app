import type { APIRoute } from "astro";
import { getPurchase, type Purchase } from "../../lib/purchases.js";
import { envOf } from "../../lib/fulfil.js";
import { whoIsSignedIn, writerState } from "../../lib/mythograph-account.js";
import { bringIntoStoryLoom, hasStoryLoom } from "../../lib/bring-in.js";
import { WEAVE_KEY } from "../../lib/reading/weave.js";

// "Bring it into Story Loom" (slice 13; see src/lib/bring-in.ts).
//   GET  ?token=jny_...  → { show: boolean }   (only the writer, and only if she has Story Loom)
//   POST { token }       → { ok, url } | { error, words? }
// Sends the story as saved under this reading, never text from the request,
// so what crosses is exactly what she kept here.

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
}

async function writerOf(token: string | null, cookie: string | null): Promise<{ error: Response } | { purchase: Purchase }> {
  if (!token) return { error: json({ error: "Missing token" }, 400) };
  const purchase = await getPurchase(token);
  if (!purchase) return { error: json({ error: "Invalid token" }, 404) };
  const person = await whoIsSignedIn(cookie, envOf(import.meta.env));
  if (!person) return { error: json({ error: "Sign in first" }, 401) };
  if (writerState(purchase, person.userId) !== "mine") return { error: json({ error: "This writing belongs to another account" }, 403) };
  return { purchase };
}

export const GET: APIRoute = async ({ url, request }) => {
  const cookie = request.headers.get("cookie");
  const w = await writerOf(url.searchParams.get("token"), cookie);
  if ("error" in w) return json({ show: false });
  return json({ show: await hasStoryLoom(cookie, envOf(import.meta.env)) });
};

export const POST: APIRoute = async ({ request }) => {
  let body: { token?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  const token = typeof body.token === "string" ? body.token : null;
  const cookie = request.headers.get("cookie");
  const w = await writerOf(token, cookie);
  if ("error" in w) return w.error;
  const text = w.purchase.writing?.[WEAVE_KEY]?.text ?? "";
  const outcome = await bringIntoStoryLoom(cookie, envOf(import.meta.env), token!, text);
  if (outcome.ok) return json({ ok: true, url: outcome.url, updated: outcome.updated });
  return json({ error: outcome.error, ...(outcome.words ? { words: outcome.words } : {}) }, outcome.status);
};
