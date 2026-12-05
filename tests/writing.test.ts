import { test } from "node:test";
import assert from "node:assert/strict";
import { saveAnswer, deleteWriting, isWritingKey, writingTexts, MAX_ANSWER } from "../src/lib/writing.ts";

// The reader's own writing under each question (Log Book, 4 Dec 2026).

const now = new Date("2026-12-04T12:00:00Z");

test("the first account to write claims the reading's writing", () => {
  const r = saveAnswer({}, "u_1", "WHAT DID I START OUT CARRYING", "My grandmother's kitchen.", now);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.updates.writerId, "u_1");
  assert.equal(r.updates.writerClaimedAt, now.toISOString());
  assert.deepEqual(writingTexts({ writing: r.updates.writing }), { "WHAT DID I START OUT CARRYING": "My grandmother's kitchen." });
});

test("the writer keeps writing; the claim isn't stamped again", () => {
  const r = saveAnswer({ writerId: "u_1", writing: { "HOW DO I MOVE": { text: "Slowly", at: "x" } } }, "u_1", "WHAT KEEPS ME GOING", "Mornings.", now);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.updates.writerId, undefined);
  assert.deepEqual(Object.keys(r.updates.writing ?? {}).sort(), ["HOW DO I MOVE", "WHAT KEEPS ME GOING"]);
});

test("anyone else with the link is refused", () => {
  const r = saveAnswer({ writerId: "u_1" }, "u_2", "HOW DO I MOVE", "Hi", now);
  assert.deepEqual(r, { ok: false, status: 403, error: "This writing belongs to another account" });
});

test("empty text clears an answer", () => {
  const r = saveAnswer({ writerId: "u_1", writing: { "HOW DO I MOVE": { text: "Slowly", at: "x" } } }, "u_1", "HOW DO I MOVE", "   ", now);
  assert.ok(r.ok && !("HOW DO I MOVE" in (r.updates.writing ?? {})));
});

test("only the reading's own questions, and nothing huge", () => {
  assert.ok(isWritingKey("WHAT SENTENCE WILL I CARRY"));
  assert.ok(!isWritingKey("tracker"));
  assert.ok(!isWritingKey("__proto__"));
  assert.equal(saveAnswer({}, "u_1", "nope", "x", now).ok, false);
  assert.equal(saveAnswer({}, "u_1", "HOW DO I MOVE", "x".repeat(MAX_ANSWER + 1), now).ok, false);
  assert.equal(saveAnswer({}, "u_1", "HOW DO I MOVE", 42, now).ok, false);
});

test("the writer can delete all her writing, and her account is let go from the reading", () => {
  const r = deleteWriting({ writerId: "u_1" }, "u_1");
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.deepEqual(JSON.parse(JSON.stringify({ writerId: "u_1", writing: { A: { text: "x", at: "y" } }, writerClaimedAt: "z", narrative: "kept", ...r.updates })), { narrative: "kept" });
});

test("no one else can delete her writing", () => {
  assert.equal(deleteWriting({ writerId: "u_1" }, "u_2").ok, false);
});

test("each Gene Keys sphere's writing has its own key", () => {
  assert.ok(isWritingKey("sphere:venus.core"));
  assert.ok(isWritingKey("sphere:pearl.vocation"));
  assert.equal(isWritingKey("sphere:venus.nope"), false);
});

test("sign questions: 12 per planet, keys accepted, no sign or chart words in a question", async () => {
  const { SIGN_QUESTIONS, SIGN_EXAMPLES, SIGN_NAMES, signWritingKey, signIndex } = await import("../src/lib/cosmic-core/index.js");
  const { isWritingKey } = await import("../src/lib/writing.js");
  for (const planet of ["venus", "mars", "saturn", "jupiter"] as const) {
    assert.equal(SIGN_QUESTIONS[planet].length, 12);
    assert.equal(SIGN_EXAMPLES[planet].length, 12);
    for (const e of SIGN_EXAMPLES[planet]) assert.ok(!e.includes("—") && !SIGN_NAMES.some((n) => e.includes(n)), e);
    assert.ok(isWritingKey(signWritingKey(planet)));
    for (const q of SIGN_QUESTIONS[planet]) {
      for (const w of [...SIGN_NAMES, "Venus", "Mars", "Saturn", "Jupiter", "sign", "chart", "planet", "—"]) assert.ok(!q.includes(w), `${planet}: "${w}" in ${q}`);
    }
  }
  assert.equal(signIndex(0), 0);
  assert.equal(signIndex(359.9), 11);
  assert.equal(signIndex(-1), 11);
  assert.ok(!isWritingKey("sign:pluto"));
});

test("gate and line midpoint lands back on the same gate and line, and in the right sign", async () => {
  const { gateLineMidLongitude, longitudeToGateLine } = await import("../src/lib/chart-engine/derivation.js");
  for (const gate of [1, 13, 41, 60]) for (let line = 1; line <= 6; line++) {
    const back = longitudeToGateLine(gateLineMidLongitude(gate, line));
    assert.deepEqual(back, { gate, line });
  }
  // Gate 41 line 1 starts at 2° Aquarius, so its middle is in Aquarius (index 10).
  const { signIndex } = await import("../src/lib/cosmic-core/index.js");
  assert.equal(signIndex(gateLineMidLongitude(41, 1)), 10);
});

test("the reading page renders every sign question box, and names the signs only in the chart fold", async () => {
  const { buildLifeQuestionsNarrative, normalizeGrammar, SIGN_NAMES } = await import("../src/lib/cosmic-core/index.js");
  const { renderLifeQuestionsDocument } = await import("../src/lib/reading/life-questions-reading.js");
  const { activations, profile, geneKeys } = await import("../scripts/fixtures/sample-manifestor-41.js");
  const text = normalizeGrammar(buildLifeQuestionsNarrative({ profile, geneKeys, activations }));
  const html = renderLifeQuestionsDocument({
    text, profile, geneKeys, activations,
    bodygraph: { definedCenters: new Set(), definedChannels: [], personalityGates: new Set(), designGates: new Set() },
    signs: { venus: 0, mars: 10, saturn: 3, jupiter: 7 },
    writing: { token: "jny_test" },
  });
  for (const k of ["venus", "mars", "saturn", "jupiter"]) assert.ok(html.includes(`data-w="sign:${k}"`), k);
  assert.ok(html.includes("And another"));
  assert.ok(html.includes("Your Saturn is in Cancer and your Jupiter is in Scorpio."));
  // A sign name appears in a question block only inside the chart fold's note.
  const prompts = html.match(/<div class="more-q">[\s\S]*?<\/div><\/div>/g) ?? [];
  for (const p of prompts) assert.ok(!SIGN_NAMES.some((n) => p.includes(n)), p.slice(0, 120));
});

test("her woven story is saved under its own key, with room for a whole story", async () => {
  const { MAX_WEAVE, WEAVE_KEY } = await import("../src/lib/reading/weave.ts");
  assert.ok(isWritingKey(WEAVE_KEY));
  assert.equal(saveAnswer({}, "u_1", WEAVE_KEY, "x".repeat(MAX_ANSWER + 1), now).ok, true);
  assert.equal(saveAnswer({}, "u_1", WEAVE_KEY, "x".repeat(MAX_WEAVE + 1), now).ok, false);
  assert.equal(saveAnswer({}, "u_1", "HOW DO I MOVE", "x".repeat(MAX_ANSWER + 1), now).ok, false);
});

test("the reading page ends with Weave your story, seeded from What is my life about?", async () => {
  const { buildLifeQuestionsNarrative, normalizeGrammar } = await import("../src/lib/cosmic-core/index.js");
  const { renderLifeQuestionsDocument } = await import("../src/lib/reading/life-questions-reading.js");
  const { activations, profile, geneKeys } = await import("../scripts/fixtures/sample-manifestor-41.js");
  const text = normalizeGrammar(buildLifeQuestionsNarrative({ profile, geneKeys, activations }));
  const render = (writing?: { token: string }) => renderLifeQuestionsDocument({
    text, profile, geneKeys, activations, writing,
    bodygraph: { definedCenters: new Set(), definedChannels: [], personalityGates: new Set(), designGates: new Set() },
  });
  const html = render({ token: "jny_test" });
  assert.ok(html.includes('id="weave"'));
  assert.ok(html.includes('data-w="weave"'));
  assert.ok(html.indexOf('id="weave"') > html.lastIndexOf('class="chapter'));
  assert.ok(html.includes('data-weave="md"') && html.includes('data-weave="pdf"'), "both downloads");
  const cfg = JSON.parse(html.match(/<script type="application\/json" id="writing-config">([\s\S]*?)<\/script>/)![1]);
  assert.ok(cfg.startWords.length > 100);
  assert.ok(/\bI\b/.test(cfg.startWords), "first person");
  // Without the writing feature (a printed or preview page) there is no weave.
  const plain = render();
  assert.ok(!plain.includes('id="weave"'));
  assert.ok(!plain.includes("startWords\":\"I"));
});

test("no writing prompt tells her how much to write, in new or older readings", async () => {
  const { buildLifeQuestionsNarrative, normalizeGrammar } = await import("../src/lib/cosmic-core/index.js");
  const { renderLifeQuestionsDocument } = await import("../src/lib/reading/life-questions-reading.js");
  const { activations, profile, geneKeys } = await import("../scripts/fixtures/sample-manifestor-41.js");
  const text = normalizeGrammar(buildLifeQuestionsNarrative({ profile, geneKeys, activations }));
  const older = text.replace("someone else's pattern?", "someone else's pattern? One honest sentence for each.")
    .replace("Usually it's telling me I feel held back, or pulled into something that isn't my urge, or worn out from keeping everyone else comfortable.", "It's information about where I skipped informing.");
  assert.notEqual(older, text);
  for (const t of [text, older]) {
    const html = renderLifeQuestionsDocument({
      text: t, profile, geneKeys, activations, writing: { token: "jny_test" },
      bodygraph: { definedCenters: new Set(), definedChannels: [], personalityGates: new Set(), designGates: new Set() },
    });
    assert.ok(!html.includes("One honest sentence for each"));
    assert.ok(!html.includes("information about where I skipped informing"));
    assert.ok(html.includes("worn out from keeping everyone else comfortable"));
    assert.ok(!/Step \d of 5 · \d+ minutes/.test(html));
  }
});

test("the last step offers a seed sentence from her cross, in everyday words", async () => {
  const { CROSS_SEEDS, crossSeed, carrySentenceStep, GATES } = await import("../src/lib/cosmic-core/index.js");
  const { findChartWords } = await import("../src/lib/chart-words.ts");
  const { profile } = await import("../scripts/fixtures/sample-manifestor-41.js");
  assert.equal(Object.keys(CROSS_SEEDS).length, 64);
  for (const g of Object.keys(GATES)) {
    for (const line of Object.values(CROSS_SEEDS[Number(g)])) {
      assert.ok(line.startsWith("I'm here to ") && line.endsWith("."), `${g}: ${line}`);
      assert.deepEqual(findChartWords(line), [], `${g}: ${line}`);
      assert.ok(!/—|\b(vibration|resonance|authentic|awakening|frequency|genuine)/i.test(line), `${g}: ${line}`);
    }
  }
  const ra = { ...profile, sunConscious: 36, incarnationCross: "Right Angle Cross of Eden 1" };
  assert.ok(crossSeed(ra).startsWith("I'm here to walk into what's raw and new"));
  assert.equal(crossSeed({ ...ra, incarnationCross: "Juxtaposition Cross of Crisis" }), CROSS_SEEDS[36].jux);
  assert.equal(crossSeed({ ...ra, incarnationCross: "Left Angle Cross of the Plane" }), CROSS_SEEDS[36].la);
  assert.equal(crossSeed({ ...ra, incarnationCross: undefined, profileConscious: 4, profileUnconscious: 1 }), CROSS_SEEDS[36].jux);
  assert.equal(crossSeed({ ...ra, incarnationCross: undefined, profileConscious: 4, profileUnconscious: 6 }), CROSS_SEEDS[36].ra);
  assert.equal(crossSeed({ ...ra, incarnationCross: undefined, profileConscious: 5, profileUnconscious: 1 }), CROSS_SEEDS[36].la);
  assert.ok(carrySentenceStep(ra).voice.includes(`"${CROSS_SEEDS[36].ra}"`));
  assert.ok(carrySentenceStep({ ...ra, sunConscious: null }).voice[0].includes("one sentence I can carry"));
});

test("the four weeks are a place to notice, with no daily boxes, and step 5 points back to the long version", async () => {
  const { buildLifeQuestionsNarrative, normalizeGrammar } = await import("../src/lib/cosmic-core/index.js");
  const { renderLifeQuestionsDocument } = await import("../src/lib/reading/life-questions-reading.js");
  const { activations, profile, geneKeys } = await import("../scripts/fixtures/sample-manifestor-41.js");
  const text = normalizeGrammar(buildLifeQuestionsNarrative({ profile, geneKeys, activations }));
  const html = renderLifeQuestionsDocument({
    text, profile, geneKeys, activations,
    bodygraph: { definedCenters: new Set(), definedChannels: [], personalityGates: new Set(), designGates: new Set() },
  });
  const tracker = html.slice(html.indexOf('<section class="tracker"'), html.indexOf("</section>", html.indexOf('<section class="tracker"')));
  assert.ok(tracker.includes("Your four weeks") && tracker.includes("What I noticed"));
  assert.ok(!tracker.includes('type="checkbox"') && !tracker.includes('class="tally"') && !tracker.includes("Check off"));
  for (const k of ["expect", "week1", "week4", "final"]) assert.ok(tracker.includes(`data-k="${k}"`), k);
  assert.ok(!/Track my|Each day, I|jot down/.test(html));
  const older = renderLifeQuestionsDocument({
    text: text.replace("1. Inform before I act. When I'm about to make a move, I let the people it touches know first, and notice what changes when I do.", "1. Inform before I act. Each day, I tell at least one person what I'm about to do before I do it, starting with whoever it affects most.").replace("I try three things:", "I practice three things:"),
    profile, geneKeys, activations,
    bodygraph: { definedCenters: new Set(), definedChannels: [], personalityGates: new Set(), designGates: new Set() },
  });
  assert.ok(!older.includes("Each day, I tell") && older.includes("I try three things:") && older.includes("notice what changes when I do"));
  assert.match(html, /In <a href="#ch-\d+">What is my life about\?<\/a>, I read what my life keeps returning to\./);
});
