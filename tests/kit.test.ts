import { test } from "node:test";
import assert from "node:assert/strict";
import { addToKit, looksLikeEmail, sendOptInOnce, DEFAULT_TAG } from "../src/lib/kit.ts";
import { getPurchase, savePurchase, type Purchase } from "../src/lib/purchases.ts";
import { PRIVACY } from "../src/lib/legal.ts";

// "I'd like to hear from Cléa now and then" → Kit, tagged (5 Dec 2026).

type Call = { url: string; init?: RequestInit };
function fakeKit(opts: { tags?: { id: number; name: string }[]; fail?: string } = {}) {
  const calls: Call[] = [];
  const f = (async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    if (opts.fail && url.includes(opts.fail)) return new Response("{}", { status: 500 });
    if (url.includes("/tags?")) {
      return new Response(JSON.stringify({ tags: opts.tags ?? [{ id: 7, name: "Other" }, { id: 42, name: DEFAULT_TAG }], pagination: { has_next_page: false } }));
    }
    return new Response("{}", { status: 201 });
  }) as unknown as typeof fetch;
  return { f, calls };
}
const env = { KIT_API_KEY: "kit_test" };

test("adds the email to Kit, then tags it Journey-purchaser, with the key in the header", async () => {
  const { f, calls } = fakeKit();
  const r = await addToKit("ana@b.co", env, f);
  assert.deepEqual(r, { ok: true });
  assert.equal(calls.length, 3);
  assert.match(calls[1].url, /\/v4\/subscribers$/);
  assert.match(calls[2].url, /\/v4\/tags\/42\/subscribers$/);
  for (const c of calls) assert.equal((c.init?.headers as Record<string, string>)["X-Kit-Api-Key"], "kit_test");
  assert.deepEqual(JSON.parse(String(calls[2].init?.body)), { email_address: "ana@b.co" });
});

test("sends only the email address, never the reading or birth details", async () => {
  const { f, calls } = fakeKit();
  await addToKit("ana@b.co", env, f);
  for (const c of calls.filter((c) => c.init?.body)) assert.deepEqual(Object.keys(JSON.parse(String(c.init!.body))), ["email_address"]);
});

test("without a key or a matching tag, nothing is sent and it says why", async () => {
  const { f, calls } = fakeKit({ tags: [{ id: 1, name: "Other" }] });
  assert.equal((await addToKit("a@b.co", {}, f)).ok, false);
  assert.equal(calls.length, 0);
  const r = await addToKit("a@b.co", env, f);
  assert.equal(r.ok, false);
  assert.equal(calls.length, 1);
});

test("once each: not asked and already-sent are skipped, test purchases send (the tick is explicit); a failure is tried again later", async () => {
  const base: Purchase = { token: "jny_kit1", email: "buyer@b.co", name: "", stripeSessionId: "s", paidAt: new Date().toISOString() };
  await savePurchase(base);
  const { f, calls } = fakeKit();
  assert.deepEqual(await sendOptInOnce("jny_kit1", env, f), { ok: true, skipped: "not asked" });

  await savePurchase({ ...base, token: "jny_kit2", test: true, hearFromClea: { email: "a@b.co", at: "x" } });
  assert.deepEqual(await sendOptInOnce("jny_kit2", env, f), { ok: true });
  assert.equal(calls.length, 3);

  await savePurchase({ ...base, token: "jny_kit3", hearFromClea: { email: "friend@b.co", at: "x" } });
  const down = fakeKit({ fail: "/subscribers" });
  assert.equal((await sendOptInOnce("jny_kit3", env, down.f)).ok, false);
  assert.equal((await getPurchase("jny_kit3"))!.hearFromClea!.sentToKitAt, undefined);
  assert.deepEqual(await sendOptInOnce("jny_kit3", env, f), { ok: true });
  assert.ok((await getPurchase("jny_kit3"))!.hearFromClea!.sentToKitAt);
  assert.deepEqual(await sendOptInOnce("jny_kit3", env, f), { ok: true, skipped: "already sent" });
});

test("email check, and the privacy notice names Kit", () => {
  assert.ok(looksLikeEmail("a@b.co"));
  assert.ok(!looksLikeEmail("a@b"));
  assert.ok(!looksLikeEmail(""));
  const text = PRIVACY.sections.flatMap((s) => s.paragraphs).join(" ");
  assert.match(text, /Kit sends Cléa's occasional notes/);
  assert.match(text, /unsubscribe/);
});
