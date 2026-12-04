import type { APIRoute } from "astro";
import { getPurchase, updatePurchase } from "../../lib/purchases.js";
import { envOf } from "../../lib/fulfil.js";
import { whoIsSignedIn, writerState } from "../../lib/mythograph-account.js";
import { deleteWriting, saveAnswer, writingTexts } from "../../lib/writing.js";

// The reader's writing under each question (Log Book, 4 Dec 2026).
// Needs both the reading's token and the signed-in Mythograph account that
// owns the writing; the link alone never opens it.
//   GET  ?token=jny_...            → { writing: { [heading]: text } }
//   POST { token, key, text }      → { ok: true }   (empty text clears that answer)
//   DELETE ?token=jny_...          → { ok: true }   (all of her writing, and her claim on the reading)

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
}

export const GET: APIRoute = async ({ url, request }) => {
  const token = url.searchParams.get("token");
  if (!token) return json({ error: "Missing token" }, 400);
  const purchase = await getPurchase(token);
  if (!purchase) return json({ error: "Invalid token" }, 404);
  const person = await whoIsSignedIn(request.headers.get("cookie"), envOf(import.meta.env));
  if (!person) return json({ error: "Sign in to write" }, 401);
  const state = writerState(purchase, person.userId);
  if (state === "someone-else") return json({ error: "This writing belongs to another account" }, 403);
  return json({ writing: state === "mine" ? writingTexts(purchase) : {} });
};

export const POST: APIRoute = async ({ request }) => {
  let body: { token?: unknown; key?: unknown; text?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  if (typeof body.token !== "string" || !body.token) return json({ error: "Missing token" }, 400);
  const purchase = await getPurchase(body.token);
  if (!purchase) return json({ error: "Invalid token" }, 404);
  const person = await whoIsSignedIn(request.headers.get("cookie"), envOf(import.meta.env));
  if (!person) return json({ error: "Sign in to write" }, 401);
  const outcome = saveAnswer(purchase, person.userId, body.key, body.text);
  if (!outcome.ok) return json({ error: outcome.error }, outcome.status);
  await updatePurchase(body.token, outcome.updates);
  return json({ ok: true });
};

export const DELETE: APIRoute = async ({ url, request }) => {
  const token = url.searchParams.get("token");
  if (!token) return json({ error: "Missing token" }, 400);
  const purchase = await getPurchase(token);
  if (!purchase) return json({ error: "Invalid token" }, 404);
  const person = await whoIsSignedIn(request.headers.get("cookie"), envOf(import.meta.env));
  if (!person) return json({ error: "Sign in to write" }, 401);
  const outcome = deleteWriting(purchase, person.userId);
  if (!outcome.ok) return json({ error: outcome.error }, outcome.status);
  await updatePurchase(token, outcome.updates);
  return json({ ok: true });
};
