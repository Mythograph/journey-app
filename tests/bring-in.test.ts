import { test } from "node:test";
import assert from "node:assert/strict";
import { bringIntoStoryLoom, hasStoryLoom, journeyRef } from "../src/lib/bring-in.ts";

const env = { MYTHOGRAPH_ACCOUNT_URL: "https://app.example" };
const COOKIE = "theme=dark; better-auth.session_token=abc; other=1";
type Call = { url: string; init?: RequestInit };
const fake = (status: number, body: unknown, calls: Call[] = []) =>
  (async (url: string, init?: RequestInit) => { calls.push({ url, init }); return new Response(JSON.stringify(body), { status }); }) as unknown as typeof fetch;

test("the reading is known only by a fingerprint, never its link", () => {
  const ref = journeyRef("jny_secret_token");
  assert.match(ref, /^[a-f0-9]{40}$/);
  assert.ok(!ref.includes("jny_"));
  assert.equal(ref, journeyRef("jny_secret_token"));
  assert.notEqual(ref, journeyRef("jny_other"));
});

test("asking whether she has Story Loom passes only the sign-in cookie, and fails closed", async () => {
  const calls: Call[] = [];
  assert.equal(await hasStoryLoom(COOKIE, env, fake(200, { hasStoryLoom: true }, calls)), true);
  assert.equal((calls[0].init?.headers as Record<string, string>).cookie, "better-auth.session_token=abc");
  assert.equal(await hasStoryLoom(COOKIE, env, fake(500, {})), false);
  assert.equal(await hasStoryLoom("theme=dark", env, fake(200, { hasStoryLoom: true })), false);
});

test("chart words stop the story here, before anything is sent", async () => {
  const calls: Call[] = [];
  const r = await bringIntoStoryLoom(COOKIE, env, "jny_t", "My Sun is in Gate 41.", fake(200, {}, calls));
  assert.equal(r.ok, false);
  if (!r.ok) assert.deepEqual(r.words, ["My Sun", "Gate 41"]);
  assert.equal(calls.length, 0);
});

test("her own words go across with the fingerprint, and come back as a link to Wander", async () => {
  const calls: Call[] = [];
  const r = await bringIntoStoryLoom(COOKIE, env, "jny_t", "I learned to wait.", fake(200, { ok: true, href: "/her-loom/wander", updated: false }, calls));
  assert.deepEqual(r, { ok: true, url: "https://app.example/her-loom/wander", updated: false });
  const sent = JSON.parse(String(calls[0].init?.body));
  assert.deepEqual(sent, { ref: journeyRef("jny_t"), text: "I learned to wait." });
  assert.ok(!String(calls[0].init?.body).includes("jny_t"));
});

test("Story Loom's answers come back plainly", async () => {
  const r = await bringIntoStoryLoom(COOKIE, env, "jny_t", "Words.", fake(403, { error: "no-story-loom" }));
  assert.deepEqual(r, { ok: false, status: 403, error: "no-story-loom" });
  const down = await bringIntoStoryLoom(COOKIE, env, "jny_t", "Words.", (async () => { throw new Error("down"); }) as unknown as typeof fetch);
  assert.equal(down.ok, false);
  if (!down.ok) assert.equal(down.status, 502);
  assert.equal((await bringIntoStoryLoom(null, env, "jny_t", "Words.")).ok, false);
});
