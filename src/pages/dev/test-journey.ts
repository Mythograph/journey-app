import type { APIRoute } from "astro";
import { savePurchase, createPurchaseToken } from "../../lib/purchases.js";

// DEV ONLY: creates a fake purchase and redirects to the journey page.
// Returns 404 outside `astro dev` (locked 2 Dec 2026; the repo is public).
export const GET: APIRoute = async ({ redirect }) => {
  if (!import.meta.env.DEV) return new Response("Not found", { status: 404 });
  const email = "clea@mythograph.co";
  const sessionId = `test_${Date.now()}`;
  const token = createPurchaseToken(email, sessionId);

  await savePurchase({
    token,
    email,
    name: "Cléa",
    stripeSessionId: sessionId,
    paidAt: new Date().toISOString(),
  });

  return redirect(`/journey/${token}`, 302);
};
