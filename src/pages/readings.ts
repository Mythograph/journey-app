import type { APIRoute } from "astro";
import { listPurchases } from "../lib/purchases.js";
import { keyMatches } from "../lib/private-key.js";
import { readingRows, renderReadingsPage } from "../lib/readings-list.js";

// Cléa's private list of every reading (15 Dec 2026):
//   /readings?key=<TEST_READING_KEY>          → paid readings, newest first
//   /readings?key=<TEST_READING_KEY>&tests=1  → test readings too
// 404 without the key, like /test-reading. Never shows anyone's writing.

export const GET: APIRoute = async ({ url }) => {
  const key = url.searchParams.get("key");
  if (!keyMatches(key, process.env.TEST_READING_KEY)) {
    return new Response("Not found", { status: 404 });
  }
  const includeTests = url.searchParams.get("tests") === "1";
  const rows = readingRows(await listPurchases(), { includeTests });
  return new Response(renderReadingsPage(rows, { key: key!, includeTests }), {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
};
