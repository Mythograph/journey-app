import { test } from "node:test";
import assert from "node:assert/strict";
import { readingRows, readingStatus, renderReadingsPage } from "../src/lib/readings-list.ts";
import { keyMatches } from "../src/lib/private-key.ts";
import type { Purchase } from "../src/lib/purchases.ts";

// Cléa's private list of readings (15 Dec 2026).

const base = (over: Partial<Purchase>): Purchase => ({ token: "jny_a", email: "a@example.com", name: "Ana", stripeSessionId: "cs_1", paidAt: "2026-12-01T10:00:00Z", ...over });

test("status follows the reading: no birth details, being written, ready", () => {
  assert.equal(readingStatus({}), "waiting");
  assert.equal(readingStatus({ birthData: { date: "1990-01-01", time: "12:00", city: "Toronto" } }), "writing");
  assert.equal(readingStatus({ birthData: { date: "1990-01-01", time: "12:00", city: "Toronto" }, narrative: "BEFORE YOU BEGIN\n..." }), "ready");
});

test("newest first, test readings hidden unless asked for", () => {
  const ps = [
    base({ token: "jny_old", paidAt: "2026-11-01T00:00:00Z" }),
    base({ token: "jny_new", paidAt: "2026-12-10T00:00:00Z" }),
    base({ token: "jny_test", paidAt: "2026-12-12T00:00:00Z", test: true }),
  ];
  assert.deepEqual(readingRows(ps).map((r) => r.token), ["jny_new", "jny_old"]);
  assert.deepEqual(readingRows(ps, { includeTests: true }).map((r) => r.token), ["jny_test", "jny_new", "jny_old"]);
});

test("format comes from the written reading, else what the purchase asked for", () => {
  assert.equal(readingRows([base({ narrative: "BEFORE YOU BEGIN\nx" })])[0]!.format, "Life Questions");
  assert.equal(readingRows([base({ narrative: "THE ORDINARY WORLD\nx" })])[0]!.format, "Classic");
  assert.equal(readingRows([base({ format: "life-questions" })])[0]!.format, "Life Questions");
});

test("the page never carries her writing, only that she has written", () => {
  const p = base({ writing: { "HOW DO I MOVE": { text: "A private sentence", at: "x" } } });
  const html = renderReadingsPage(readingRows([p]), { key: "k".repeat(20), includeTests: false });
  assert.ok(html.includes("Has written"));
  assert.ok(!html.includes("A private sentence"));
  assert.ok(html.includes("/journey/jny_a"));
});

test("names and emails are escaped", () => {
  const html = renderReadingsPage(readingRows([base({ name: "<script>x</script>" })]), { key: "k".repeat(20), includeTests: false });
  assert.ok(!html.includes("<script>x"));
  assert.ok(html.includes("&lt;script&gt;"));
});

test("the key must be set, long enough and match", () => {
  const k = "a-long-secret-key-123";
  assert.equal(keyMatches(k, k), true);
  assert.equal(keyMatches("wrong", k), false);
  assert.equal(keyMatches(null, k), false);
  assert.equal(keyMatches("short", "short"), false);
  assert.equal(keyMatches(k, undefined), false);
});
