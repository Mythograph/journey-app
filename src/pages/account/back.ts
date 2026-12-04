import type { APIRoute } from "astro";
import { getPurchase } from "../../lib/purchases.js";
import { RETURN_COOKIE } from "../../lib/mythograph-account.js";

// Where the Mythograph account sends a reader after sign-in: back to the
// reading they came from, at their writing. Without the cookie (it expired,
// or another browser), the home page.

export const GET: APIRoute = async ({ cookies, redirect }) => {
  const token = cookies.get(RETURN_COOKIE)?.value ?? "";
  cookies.delete(RETURN_COOKIE, { path: "/account" });
  if (!/^jny_[A-Za-z0-9_-]{8,80}$/.test(token) || !(await getPurchase(token))) return redirect("/", 302);
  return redirect(`/journey/${token}#writing`, 302);
};
