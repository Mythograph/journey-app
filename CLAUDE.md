# Mythograph Journey — project notes for Claude

Working notes for anyone (human or Claude) picking up this codebase. Keep this
file current as the project evolves.

## What this is

A two-part product by Cléa Hernández, live at `journey.mythograph.co`:

1. **Free Human Design bodygraph chart** (`/chart`) — enter birth data, get a
   calculated bodygraph SVG plus type/strategy/authority/profile/channel copy.
2. **Paid Journey Narrative** ($37) — a long-form, first-person personal reading,
   sold via Stripe and delivered through a token-gated reading page. Two formats
   exist, chosen by `READING_FORMAT` (see "Reading formats" below): the new
   **Life Questions** reading and the original **classic** 14-section Heroine's
   Journey with a Gene Keys "Golden Path" section.

The chart engine is **self-hosted** — astronomy + Human Design derivation are
computed in-process, with no third-party chart API at runtime.

## Stack

- **Astro 5** (SSR, `output: "server"`) + **React 19** islands + **Tailwind 4**
  (via `@tailwindcss/vite`, not a config file). TypeScript strict.
- **Netlify** hosting — adapter `@astrojs/netlify`, Functions, and **Blobs** for
  purchase/token storage.
- **Chart engine**: `astronomy-engine`, `luxon`, `tz-lookup`, Nominatim geocoding.
- **Payments**: Stripe (payment link on the landing card) → `/api/stripe-webhook`. Journey moved to Paddle on 22 Nov 2026, but Paddle declined Journey on 3 Dec (Paddle is for Story Loom only), so it's back on Stripe; the leftover Paddle code was removed on 5 Dec 2026.
- **Email**: the site sends its own emails through Resend (`src/lib/email.ts`, `src/lib/fulfil.ts`), from "Mythograph <noreply@mythograph.co>", 24 Nov 2026. Before that they went to Make.com webhooks with no scenario behind them, so none went out.
- **Narrative**: deterministic template engine in `src/lib/cosmic-core/`, with an
  optional LLM polish pass (Anthropic Claude via `@anthropic-ai/sdk`).
- Path alias: `~/*` → `src/*` (see `tsconfig.json`).

## Folder structure

```
src/
  layouts/Base.astro            Shared HTML shell: <head>, centered <main> (max-w-3xl)
  styles/global.css             Tailwind import, @theme palette + fonts, base element styles
  pages/
    index.astro                 Landing page: the Journey Narrative leads (→ /narrative), free chart as a smaller line (15 Dec 2026)
    narrative.astro             The Journey Narrative's own page, the link Cléa sends: what it is, what's inside, how it works, Stripe button (draft copy, 15 Dec 2026)
    chart.astro                 Free bodygraph tool (form + server-rendered chart + copy)
    journey/[token].astro       Token-gated paid reading page (3 states: ready / generating / no-data)
    dev/test-journey.ts         DEV ONLY (404 outside astro dev) — creates a fake purchase + redirects to a reading
    api/
      stripe-webhook.ts         POST — verifies Stripe sig, creates token+purchase, forwards to Make.com
      generate-narrative.ts     GET ?token — triggers the background narrative function if not yet generated
      narrative-ready.ts        GET ?token — polled by the reading page; returns { ready: boolean }
      save-narrative.ts         POST — internal callback (shared-secret) the bg function calls to persist text (+ chart snapshot)
      tracker.ts                GET/POST ?token — the reader's four-week tracker entries, stored on the purchase
      writer.ts                 GET ?token — is the reader signed in with their Mythograph account, and is this reading's writing theirs
      writing.ts                GET ?token / POST {token,key,text} / DELETE ?token — the reader's answers under each question; signed-in writer only. DELETE ("Delete my writing") removes all of it and her claim
      bring-in.ts               GET ?token → { show } (only the signed-in writer who has Story Loom) / POST {token}: sends her SAVED woven story into Wander through src/lib/bring-in.ts
    account/sign-in.ts          "Sign in to write": keeps the token in a 30-min cookie here, opens the account's sign-in page
    account/back.ts             Where sign-in returns: back to /journey/<token>#writing
    readings.ts                 Private list of every reading: /readings?key=TEST_READING_KEY (&tests=1 adds test readings). Who, when, status, format, an Open link; never their writing (15 Dec 2026)
    test-reading.ts             Private free test path: /test-reading?key=TEST_READING_KEY (&format=classic). 404 without the key. Creates an unpaid test purchase (format forced, no narrative email)
    dev/sample-life-questions.ts  DEV ONLY (404 outside astro dev) — creates a purchase with a finished Life Questions reading for the sample chart
  lib/
    purchases.ts                Purchase type, HMAC token creation, Netlify Blobs storage (Map fallback in dev)
    narrative.ts                App-level orchestrator: chart → cosmic-core builder (format per READING_FORMAT) → normalize → (optional polish, classic only)
    writing.ts                  The reader's answers (purchase.writing), keyed by Life Questions section or Gene Keys sphere; first writer claims the reading
    reading/weave.ts            "Weave your story" at the end of the reading: her own story, saved as writing key `weave` (up to 60,000 characters). "Gather my answers" pulls her answers in reading order; "Start from my reading's words" pulls the "What is my life about?" paragraphs. Both add below what's there, never replace. Under it, "Keep a copy": Download as Markdown (my-journey.md) and Save as PDF (prints only her story), both made in the browser, nothing sent anywhere; her whole story, chart words included (her own copy keeps everything)
    chart-words.ts              The strict chart-word check (Log Book, 4 Dec 2026): regex patterns for Human Design, Gene Keys and astrology words, shared by the server (isFreeOfChartWords, the gate before anything crosses to Story Loom) and the page (a gentle note under her woven story listing each chart word; tap to find it). Everyday words (sun, cross, shadow, gift) only count in a chart sense ("my Sun", "shadow of Impatience"). Nothing is removed for her
    bring-in.ts                 "Bring it into Story Loom" (Log Book, 4 Dec 2026): members only. Checks chart words here first (Story Loom checks again), then sends {ref, text} to Story Loom's /api/journey/narrative with only the sign-in cookie. ref is a one-way fingerprint of the token (journeyRef); the token never leaves this site. One reading makes one page in Wander; sending again replaces its words
    readings-list.ts            Rows and HTML for /readings (status: waiting for birth details / being written / ready; "Has written" tag only, never the words)
    private-key.ts              keyMatches: the TEST_READING_KEY check shared by /test-reading, /readings and /api/send-missed
    mythograph-account.ts       Who is signed in (free Mythograph account, shared cookie on mythograph.co) and whose writing a reading holds
    story-loom-bridge.ts        Signed closing note bridging Life Questions readings to Story Loom (app layer, not cosmic-core)
    reading/chart-snapshot.ts   ChartSnapshot (saved with each Life Questions reading) + adapters to profile/Gene Keys/activations
    reading/life-questions-reading.ts  Renders a Life Questions reading as a full HTML page (spreads, chapter strip with a gold dot where the reader has written, bodygraphs, GK maps, tracker, print/PDF)
    narrative-template.txt      Reference copy of the original narrative structure (not imported)
    cosmic-core/                ★ SINGLE SOURCE OF TRUTH (shared with Story Loom) — see below
    chart-engine/               Self-hosted HD chart calculator — see below
netlify/functions/
  generate-bg-background.ts     Background function (up to 15 min): generates narrative, POSTs to /api/save-narrative
scripts/
  sync-copy.mjs                 prebuild step — pulls chart copy from a Google Sheet into chart-engine/copy.ts
  generate-seed-csv.mjs         Writes the seed-csv/ files (source copy for the sheet)
seed-csv/                       CSV seeds for chart copy (channels, types, authorities, profiles, strategies, intros)
```

### `src/lib/cosmic-core/` — the narrative source of truth

Framework-free, LLM-free, app-free pure data + builders. Designed to lift cleanly
into a shared package that **both** journey-app and the Story Loom app depend on.

- `gates.ts` — all 64 HD gates. Each gate carries three frequency bands
  (`low` = shadow, `high` = gift, `arc` = the low→high journey), each in four
  grammatical forms (`short`, `expanded`, `verb`, `gerund`) so templates can slot
  them into different sentence positions, plus `traditionalName`, `quantumName`
  (Mythograph's original name), and a standalone `storyParagraph`.
- `gene-keys.ts` — Gene Keys layer: `GENE_KEY_FREQUENCIES` (Shadow→Gift→Siddhi
  for all 64), `SPHERE_LINE_EXPRESSIONS` (Golden Path line 1–6 meanings for 13
  spheres), `GK_SEQUENCES` (Activation / Venus / Pearl, with double-duty gates),
  and `buildSequenceNarrative`.
- `types.ts` — the 5 HD types. **Standard HD names are canonical** (Generator,
  Manifestor, …); the Mythograph "quantum" name (Builder, Initiator, …) is
  metadata. Carries first-person `typeDescription` + `purposeGerund`.
- `profiles.ts` — the 6 profile-line keynotes.
- `narrative.ts` — the deterministic builders: `buildLifePurposeNarrative` (the
  14-section Heroine's Journey Soul Map, ported from Story Loom — uses
  `renderPair` to collapse near-identical conscious/unconscious placements),
  `buildGoldenPathSection` (the Gene Keys section), and `buildJourneyNarrative`
  (full reading: Soul Map I–XII → Golden Path → recap → larger story).
- `normalize.ts` — deterministic grammar repair after template assembly
  (a/an articles, doubled function words at seams, spacing, paragraph caps).
- `index.ts` — barrel export.
- **Life Questions reading** (live behind `READING_FORMAT`): `life-questions.ts` rebuilds the reading around
  plain life questions in four parts, with two layers per chapter: a short
  first-person version that mirrors a lived moment then names the placement,
  and a folded chart-reader layer in second person. Supporting files:
  `channels.ts` (wiring + emotional wave types), `gate-moments.ts` (voice-checked 2 Dec;
  shadow/gift moments for all 64 gates), `primer.ts` (the
  "New to Human Design and Gene Keys?" explainer), `village.ts` (Gene Keys
  sequences as structured views: one chapter per sequence, drawn as a map).
  `sphere-questions.ts` (a "Write about this" fold on each of the 14 sphere
  cards: the sphere's own first-person question plus one from its shadow and
  gift, saved as writing under `sphere:<sequence>.<sphere>`; drafts for
  Cléa's voice read, 4 Dec 2026).
  `sign-questions.ts` (one question per sign, each with a for-instance, for
  conscious Venus, in "How does what I carry come out?", Mars, in "Where am I
  most tender?", and Saturn and Jupiter, both in "What keeps testing me?",
  shown as "And one more" (and "And another") under To write with; no sign or
  chart words in the question, the signs named only inside "What your chart
  shows"; saved as `sign:venus`, `sign:mars`, `sign:saturn`, `sign:jupiter`. Signs come from `chart.personalityLongitudes`,
  stored on new snapshots as `longitudes`; older readings fall back to the
  middle of the planet's gate and line. Drafts for Cléa's voice read).
  `cross-seeds.ts` (a seed sentence for every incarnation cross, keyed by the
  conscious Sun's gate: `ra` Right Angle, `la` Left Angle, `jux` Juxtaposition,
  192 lines. One sentence, the gates as beats: what I walk into, what steadies
  me, what I bring back; checked against `cross-descriptions.ts`, and where the
  cross's theme and the beats pull apart, the theme leads. Everyday words only.
  The last step, "What sentence will I carry?", shows it through
  `carrySentenceStep`, which the reading page also calls so older readings get
  it too. Log Book, 5 Dec 2026; drafts for Cléa's voice read).
  The reading opens with a "What matters most" summary and closes with five
  "Writing It Forward" steps built around a personalized four-week experiment
  (strategy, authority and not-self practices; `experimentPractices()` also
  feeds "Your four weeks" on the reading page: the three practices as
  reminders and room to write what she noticed each week, with no daily boxes
  (the tick grids and tallies went on 5 Dec 2026), saved as the reader goes, with "Save a copy as PDF" as backup;
  the prototype saves to browser storage, the live version should save to the
  purchase record behind the reading's token). An optional signed closing note
  (`options.closingNote`) bridges to Story Loom; its copy lives in the app
  layer at `src/lib/story-loom-bridge.ts`, never in cosmic-core. The live engine's closing module in
  `narrative.ts` is unchanged. Preview with
  `npx tsx scripts/prototype-life-questions.ts <out-dir>` (same renderer as the
  live page).

Three naming systems coexist per gate by design: HD traditional name, Mythograph
quantum name, and Gene Keys Shadow/Gift/Siddhi. Keep all three.
A QAS (quantum) gate name never shows alone: use `quantumWithTraditional(n)`
(`gates.ts`), which gives "Purpose (Self-Expression)". Type names are always the
standard ones; the quantum type word may only describe ("a Manifestor, a kind of
initiator"). Both per the Log Book, 1 Dec 2026.

### `src/lib/chart-engine/` — self-hosted chart calculator

Pipeline (entry: `index.ts` → `generateChart(birthData)`):

1. `geocode.ts` — city → lat/lng + IANA timezone (Nominatim + tz-lookup).
2. luxon — local birth date/time + tz → UTC instant.
3. `astronomy.ts` — planetary longitudes at birth ("Personality") and ~88° solar
   arc earlier ("Design"); also `findSunLongitude`.
4. `derivation.ts` — longitude → gate (1–64) + line (1–6) via the I-Ching wheel
   (note the **1.75° offset** documented in the file header, validated against
   known charts), then gates → channels → centers → type / strategy / authority /
   profile / incarnation cross.
5. `render.ts` — hand-built SVG bodygraph in the classic layout (632×938 canvas):
   hollow channel "pipes" filled black/red/striped by side, plain gate numbers
   along center edges, active gates as filled pills (split black/red when on
   both sides), center names shown by default. Optional `focus` (fade the
   chart, ring chapter gates/centers in gold); `showCenterNames: false` hides names.
6. `data.ts` — static tables: gate wheel sequence, 34 channels, center→gates,
   motor centers, 192 incarnation cross names.
7. `copy.ts` — human-written interpretive copy (channel essays, type/authority/
   profile/strategy descriptions, intros, dynamic `chartSynopsis`).
   **Regenerated at deploy time** by `scripts/sync-copy.mjs` from a Google Sheet
   when `JOURNEY_COPY_SHEET_ID` is set — don't hand-edit if the sheet is live.
8. `gate-data.ts` — now a thin re-export shim of `cosmic-core/gates.ts`.

## Design choices

Defined in `src/styles/global.css` via Tailwind 4 `@theme`:

- **Palette** (Mythograph): warm-white `#fafaf7` (bg), ink `#1a1410` (text),
  terra `#c05a3c`, indigo `#3a4f99` (links), gold `#c8a24a`, sage `#7a9e7e`.
- **Fonts**: display = Playfair Display (h1–h3, 600, tight tracking); serif =
  Fraunces; sans = DM Sans (body, 17px / 1.6). Self-hosted via `@fontsource`.
- **Layout**: single centered column. `Base.astro` wraps `<main>` at `max-w-3xl`,
  generous padding; the reading page uses its own wider container with numbered
  Roman-numeral section headers.
- Antialiased; links are indigo with a 1px underline and offset.

## Narrative voice (Cléa Hernández)

Strict, and baked into the cosmic-core copy:

- First person ("I", "my") throughout.
- Direct, embodied, specific. No vague spirituality, no new-age filler.
- **No em dashes in generated prose; no "not X, but Y" constructions.**
- Banned words: vibration, manifestation (as mystical concept), resonance,
  authentic self, awakening, frequency. ("Universe" as agent is allowed.)
- Plain text only — no markdown symbols. Section headings are ALL CAPS on their
  own line; the reading page maps them to numbered titles.

## Reading formats

- `READING_FORMAT=life-questions` → new purchases get the Life Questions
  reading; anything else (or unset) → classic. Default is classic, so
  deploying code never changes what customers receive until the env var flips.
- Stored readings keep their format. `[token].astro` detects Life Questions
  text (`isLifeQuestionsText`: starts with `BEFORE YOU BEGIN`) and returns the
  page built by `renderLifeQuestionsDocument`; classic text renders as before.
- Life Questions readings store a `chart` snapshot on the purchase, so the page
  draws bodygraphs without geocoding again (falls back to `generateChart`).
- The tracker saves to `purchase.tracker` via `/api/tracker`, with browser
  storage as a cache; the token is the credential, as for the page itself.
- The narrative copy to Make (if set) receives a clean text version for Life Questions
  readings (`lifeQuestionsPlainText`) plus a `readingUrl` field. The reader's own
  "ready" email is sent by the site and carries the link, not the text.
- A purchase can force its own format (`purchase.format`); the private
  `/test-reading` path uses this so Cléa can test Life Questions live before
  flipping `READING_FORMAT`. Test purchases (`purchase.test`) skip the email.
- The polish pass is skipped for Life Questions (it can't be trusted with the
  layer markers).

## How the narrative is generated (current)

Deterministic, not streamed from an LLM:

1. `generate-narrative.ts` fires the Netlify **background function**
   (`generate-bg-background.ts`).
2. That builds the chart, calls `streamNarrative` → `generateNarrative` in
   `src/lib/narrative.ts`, which: maps the chart to HD + Gene Keys profiles →
   `buildJourneyNarrative` (cosmic-core) → `normalizeGrammar`.
3. Optional **layer 3 polish**: if `ENABLE_NARRATIVE_POLISH=true`, a constrained
   Claude pass smooths grammar/flow only (meaning/structure/headings locked;
   falls back to unpolished text on any shape change). Off by default.
4. Result is POSTed to `/api/save-narrative` (shared-secret) → Netlify Blobs.
5. The reading page polls `/api/narrative-ready` and renders the stored text.

Because it's deterministic + stored, readings render instantly and reproducibly.
Edit the narrative by changing the **template strings in
`cosmic-core/narrative.ts`**, not a prompt.

## Writing and the Mythograph account (Log Book, 4 Dec 2026)

The reading opens with the private link; a reader's writing under it opens
only with their free Mythograph account (the same account as the Playground
and Story Loom, called "your Mythograph account" here; Journey never names
Story Loom except in one optional line at the end). The sign-in cookie is set
on mythograph.co, so this site asks `${MYTHOGRAPH_ACCOUNT_URL}/api/playground/me`
who it belongs to, passing only that cookie. The first account to write claims
the reading's writing (`purchase.writerId`), which protects gifted readings.
The token never goes to the account service. Netlify previews never get the
cookie, so sign-in can only be checked on journey.mythograph.co.

## "Hear from Cléa" (Kit opt-in, 5 Dec 2026)

The Journey Narrative's birth-details form has an unticked box, "I'd like to
hear from Cléa now and then." Ticking it shows an email field, prefilled with
the buyer's email and changeable (gifted readings). Only then is that email
(nothing else) sent straight to Kit from `src/lib/kit.ts`: added as a
subscriber, then tagged. Stored on the purchase as `hearFromClea`
({email, at, sentToKitAt}); tried on submit and again in `save-narrative`, once
each; test purchases send too (the tick is explicit), so `/test-reading` can check it. The free chart has no box (Cléa, 5 Dec: later).
The privacy notice (`src/lib/legal.ts`) names Kit.

## Pages / routes

- `/` — landing: the Journey Narrative card (→ `/narrative`), then a line to the free chart.
- `/narrative` — the Journey Narrative's own page; its buttons go to the Stripe payment link (`src/lib/checkout.ts`).
- `/chart` — free bodygraph tool. Birth-data form; on submit, server-renders the
  SVG plus type/authority/profile/channel copy and a synopsis.
- `/journey/[token]` — paid reading. Verifies the purchase by token; three UI
  states: narrative ready (renders sections), generating (polls), or awaiting
  birth data. Life Questions readings render as their own full page.
- `/dev/test-journey` — dev shortcut that fakes a purchase; 404 on the live site.

## Purchase / fulfilment flow

**Paddle (22 Nov to 3 Dec 2026), removed.** Paddle declined Journey on 3 Dec,
and its checkout and webhook were taken out on 5 Dec 2026. Any purchase made
through it keeps `provider: "paddle"` and works like any other; its link email
says the receipt came from Paddle.

**Stripe.**

Stripe Checkout (`buy.stripe.com/...` link on `/narrative`, kept in `src/lib/checkout.ts`; promotion codes on) →
`checkout.session.completed` webhook → `stripe-webhook.ts` creates an HMAC token
(`createPurchaseToken`, salted with `TOKEN_SECRET`) and a `Purchase` record in
Blobs, records `ref:stripe:<session>` so a Stripe retry never makes a second
purchase, and sends the link email (`sendLinkEmailOnce`). The reading page
later triggers narrative generation on first visit; `/api/save-narrative`
then sends the "your reading is ready" email (`sendReadyEmailOnce`).

**Emails, once each.** `linkEmailedAt` and `readyEmailedAt` on the purchase
mark what went out; test purchases never get either. Buyers whose link email
never went out (before 24 Nov) can be caught up through the private
`/api/send-missed?key=TEST_READING_KEY&since=YYYY-MM-DD` (GET lists, masked;
POST with `&confirm=send` sends). Tests: `npm test`.

## Env vars (set in Netlify; see `.env.example`)

- `ANTHROPIC_API_KEY` — only needed if the polish pass is enabled.
- `ENABLE_NARRATIVE_POLISH` — `"true"` to turn on layer-3 LLM polish (default off; classic only).
- `READING_FORMAT` — `"life-questions"` for the new reading; unset = classic.
- `TEST_READING_KEY` — secret (16+ chars) that unlocks `/test-reading`; unset = route is off.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- `RESEND_API_KEY` — the site's emails (link after purchase, reading ready). Without it no email goes out and the payment webhooks answer 500 so they retry.
- `KIT_API_KEY` — secret, a Kit v4 key. `KIT_TAG_NAME` (default `Journey-purchaser`) or `KIT_TAG_ID` pick the tag. Used only for the "Hear from Cléa" opt-in.
- `MAKE_WEBHOOK_URL`, `MAKE_NARRATIVE_WEBHOOK_URL` — optional copies to Make.com (Kit tags and the like); they no longer send email.
- `INTERNAL_CALLBACK_SECRET` — guards `/api/save-narrative`
- `TOKEN_SECRET` — HMAC salt for purchase tokens
- `MYTHOGRAPH_ACCOUNT_URL` — optional; where the Mythograph account lives (default https://app.mythograph.co)
- `SITE_URL` = https://journey.mythograph.co
- `JOURNEY_COPY_SHEET_ID` — Google Sheet ID for chart copy sync (prebuild)
- Netlify Blobs credentials are auto-injected in deployed environments.

## Commands

```sh
npm run dev        # astro dev → http://localhost:4321
npm run build      # runs prebuild (sync-copy) then astro build
npm run check      # astro check (type-check)
npm run sync-copy  # pull chart copy from the Google Sheet
```

Note: `astro check` reports 2 pre-existing `@netlify/blobs` typing errors in
`purchases.ts` (the Blobs `get`/`set` return types) — these are benign and not
introduced by recent work.

## Conventions & preferences

- Keep `cosmic-core/` pure: no Astro/React/Anthropic imports — it must stay
  framework- and LLM-agnostic so it can become a shared package.
- The chart engine stays self-hosted; don't introduce a runtime chart API.
- Chart **copy** (channels/types/profiles) is sheet-driven via `sync-copy`; gate
  and Gene Keys **narrative content** is code-driven in `cosmic-core`.
- Prefer deterministic builders over LLM generation for the reading; the LLM is a
  finishing tool only.

## Git

- Cléa's standing preference: commit directly to `main` and push to `origin main`
  after every commit; no feature branches.
- (Automated/web sessions may be pinned to a working branch by the harness — when
  that happens, develop and push there, but the project's default is `main`.)
