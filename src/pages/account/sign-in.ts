import type { APIRoute } from "astro";
import { getPurchase } from "../../lib/purchases.js";
import { envOf } from "../../lib/fulfil.js";
import { RETURN_COOKIE, RETURN_MAX_AGE, signInUrl } from "../../lib/mythograph-account.js";

// "Sign in to write" (Log Book, 4 Dec 2026). Remembers which reading to come
// back to in a short cookie on this site, then opens the Mythograph account's
// sign-in page. The reading's token stays here: the account service only ever
// sees this site's return address.
//   /account/sign-in?token=jny_...            → sign in
//   /account/sign-in?token=jny_...&new=1      → make a free account

export const GET: APIRoute = async ({ url, cookies, redirect }) => {
  const token = url.searchParams.get("token") ?? "";
  if (!/^jny_[A-Za-z0-9_-]{8,80}$/.test(token) || !(await getPurchase(token))) return redirect("/", 302);
  cookies.set(RETURN_COOKIE, token, { path: "/account", httpOnly: true, secure: true, sameSite: "lax", maxAge: RETURN_MAX_AGE });
  return redirect(signInUrl(envOf(import.meta.env), url.searchParams.get("new") === "1" ? "register" : "login"), 302);
};
