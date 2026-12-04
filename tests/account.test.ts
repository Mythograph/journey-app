import { test } from "node:test";
import assert from "node:assert/strict";
import { signInCookie, signInUrl, whoIsSignedIn, writerState } from "../src/lib/mythograph-account.ts";

// Writing opens with a free Mythograph account (Log Book, 4 Dec 2026).

const env = { SITE_URL: "https://journey.mythograph.co/", MYTHOGRAPH_ACCOUNT_URL: "https://app.mythograph.co" };

function fakeFetch(status: number, body: unknown) {
  const calls: { url: string; init: RequestInit }[] = [];
  const f = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { f, calls };
}

test("only the sign-in cookie is passed along, nothing else the browser holds", () => {
  assert.equal(
    signInCookie("jny_return=jny_abc; __Secure-better-auth.session_token=s1; _ga=x; __Secure-better-auth.session_data=d1"),
    "__Secure-better-auth.session_token=s1; __Secure-better-auth.session_data=d1",
  );
  assert.equal(signInCookie("better-auth.session_token=local"), "better-auth.session_token=local");
  assert.equal(signInCookie("_ga=x; theme=dark"), null);
  assert.equal(signInCookie(null), null);
});

test("signed in: the account answers with who it is", async () => {
  const { f, calls } = fakeFetch(200, { signedIn: true, userId: "u_1", firstName: "Ana", owns: [] });
  const who = await whoIsSignedIn("__Secure-better-auth.session_token=s1; _ga=x", env, f);
  assert.deepEqual(who, { userId: "u_1", firstName: "Ana" });
  assert.equal(calls[0].url, "https://app.mythograph.co/api/playground/me");
  assert.equal((calls[0].init.headers as Record<string, string>).cookie, "__Secure-better-auth.session_token=s1");
});

test("signed out, no cookie, or a broken answer all read as signed out", async () => {
  assert.equal(await whoIsSignedIn("__Secure-better-auth.session_token=s1", env, fakeFetch(200, { signedIn: false }).f), null);
  assert.equal(await whoIsSignedIn("__Secure-better-auth.session_token=s1", env, fakeFetch(500, {}).f), null);
  assert.equal(await whoIsSignedIn("__Secure-better-auth.session_token=s1", env, fakeFetch(200, { signedIn: true, userId: "" }).f), null);
  const throws = (async () => { throw new Error("down"); }) as unknown as typeof fetch;
  assert.equal(await whoIsSignedIn("__Secure-better-auth.session_token=s1", env, throws), null);
  const { f, calls } = fakeFetch(200, { signedIn: true, userId: "u_1" });
  assert.equal(await whoIsSignedIn("_ga=x", env, f), null);
  assert.equal(calls.length, 0, "no cookie, no call");
});

test("sign-in sends the reader back to this site, never with the reading's token", () => {
  const login = signInUrl(env);
  assert.equal(login, "https://app.mythograph.co/login?next=https%3A%2F%2Fjourney.mythograph.co%2Faccount%2Fback");
  assert.match(signInUrl(env, "register"), /^https:\/\/app\.mythograph\.co\/register\?next=/);
  assert.doesNotMatch(login, /jny_/);
});

test("the first account to write keeps the writing; anyone else is turned away", () => {
  assert.equal(writerState({}, "u_1"), "open");
  assert.equal(writerState({ writerId: "u_1" }, "u_1"), "mine");
  assert.equal(writerState({ writerId: "u_1" }, "u_2"), "someone-else");
});
