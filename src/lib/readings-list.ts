import type { Purchase } from "./purchases.js";
import { isLifeQuestionsText } from "./cosmic-core/life-questions.js";

/**
 * Cléa's private list of readings (15 Dec 2026), shown at /readings?key=…
 * Who bought, when, how far the reading has got, and a link to open it.
 * Never their writing: that stays with the reader's own Mythograph account.
 */

export type ReadingStatus = "waiting" | "writing" | "ready";

export interface ReadingRow {
  token: string;
  name: string;
  email: string;
  paidAt: string;
  status: ReadingStatus;
  format: "Life Questions" | "Classic";
  city?: string;
  test: boolean;
  /** She has written under the questions (the words themselves stay hers). */
  hasWriting: boolean;
}

export function readingStatus(p: Pick<Purchase, "birthData" | "narrative">): ReadingStatus {
  if (p.narrative) return "ready";
  if (p.birthData) return "writing";
  return "waiting";
}

function formatOf(p: Pick<Purchase, "narrative" | "format">): ReadingRow["format"] {
  if (p.narrative) return isLifeQuestionsText(p.narrative) ? "Life Questions" : "Classic";
  return p.format === "life-questions" ? "Life Questions" : "Classic";
}

/** Newest first. Test readings only when asked for. */
export function readingRows(purchases: Purchase[], opts: { includeTests?: boolean } = {}): ReadingRow[] {
  return purchases
    .filter((p) => opts.includeTests || !p.test)
    .map((p) => ({
      token: p.token,
      name: p.name ?? "",
      email: p.email ?? "",
      paidAt: p.paidAt ?? "",
      status: readingStatus(p),
      format: formatOf(p),
      city: p.birthData?.city,
      test: !!p.test,
      hasWriting: !!p.writing && Object.keys(p.writing).length > 0,
    }))
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt));
}

const STATUS_WORDS: Record<ReadingStatus, string> = {
  waiting: "Waiting for birth details",
  writing: "Being written",
  ready: "Ready",
};

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function day(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "America/New_York" });
}

export function renderReadingsPage(rows: ReadingRow[], opts: { key: string; includeTests: boolean }): string {
  const keyParam = encodeURIComponent(opts.key);
  const toggle = opts.includeTests
    ? `<a href="/readings?key=${keyParam}">Hide test readings</a>`
    : `<a href="/readings?key=${keyParam}&amp;tests=1">Show test readings too</a>`;
  const ready = rows.filter((r) => r.status === "ready").length;

  const body = rows.length
    ? rows
        .map((r) => {
          const who = r.name ? `${esc(r.name)}<br><span class="muted">${esc(r.email)}</span>` : esc(r.email);
          const tags = [r.test ? `<span class="tag">Test</span>` : "", r.hasWriting ? `<span class="tag">Has written</span>` : ""].join(" ");
          return `<tr>
  <td>${who} ${tags}</td>
  <td>${esc(day(r.paidAt))}</td>
  <td>${esc(STATUS_WORDS[r.status])}${r.city ? `<br><span class="muted">${esc(r.city)}</span>` : ""}</td>
  <td>${esc(r.format)}</td>
  <td><a href="/journey/${esc(r.token)}" target="_blank" rel="noopener noreferrer">Open</a></td>
</tr>`;
        })
        .join("\n")
    : `<tr><td colspan="5" class="muted">No readings yet.</td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Readings · Journey</title>
<style>
  body { margin: 0; background: #fafaf7; color: #1a1410; font: 16px/1.5 "DM Sans", system-ui, sans-serif; }
  main { max-width: 64rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
  h1 { font-family: "Playfair Display", Georgia, serif; font-weight: 600; margin: 0 0 .25rem; }
  a { color: #3a4f99; }
  .muted { color: #6b625b; font-size: .9em; }
  .note { border-left: 3px solid #c8a24a; padding: .5rem 1rem; margin: 1.25rem 0; background: #fff; }
  table { width: 100%; border-collapse: collapse; margin-top: 1rem; background: #fff; }
  th, td { text-align: left; vertical-align: top; padding: .6rem .75rem; border-bottom: 1px solid #e8e2d8; }
  th { font-size: .8em; text-transform: uppercase; letter-spacing: .05em; color: #6b625b; }
  .tag { display: inline-block; font-size: .75em; padding: 0 .45em; border-radius: 1em; background: #f1ead9; color: #6b4f12; }
</style>
</head>
<body>
<main>
  <h1>Readings</h1>
  <p class="muted">${rows.length} ${rows.length === 1 ? "reading" : "readings"}, ${ready} ready. ${toggle}</p>
  <div class="note">
    Opening a reading shows what she sees, except her writing, which only her Mythograph account opens.
    Please don't type into her four-week notes, her birth details or the questions: whatever you type saves to her reading,
    and the first account to write under the questions becomes the only one that can write there.
  </div>
  <table>
    <thead><tr><th>Who</th><th>Bought</th><th>Status</th><th>Format</th><th></th></tr></thead>
    <tbody>
${body}
    </tbody>
  </table>
</main>
</body>
</html>`;
}
