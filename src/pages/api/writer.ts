import type { APIRoute } from "astro";
import { getPurchase } from "../../lib/purchases.js";
import { envOf } from "../../lib/fulfil.js";
import { whoIsSignedIn, writerState } from "../../lib/mythograph-account.js";

// GET ?token=jny_... → who may write under this reading (Log Book, 4 Dec 2026).
//   { signedIn: false }
//   { signedIn: true, firstName, state: "open" | "mine" | "someone-else" }
// Never names the account that holds the writing, and never returns writing.

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
}

export const GET: APIRoute = async ({ url, request }) => {
  const token = url.searchParams.get("token");
  if (!token) return json({ error: "Missing token" }, 400);
  const purchase = await getPurchase(token);
  if (!purchase) return json({ error: "Invalid token" }, 404);
  const person = await whoIsSignedIn(request.headers.get("cookie"), envOf(import.meta.env));
  if (!person) return json({ signedIn: false });
  return json({ signedIn: true, firstName: person.firstName, state: writerState(purchase, person.userId) });
};
