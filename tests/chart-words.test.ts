import { test } from "node:test";
import assert from "node:assert/strict";
import { findChartWords, isFreeOfChartWords } from "../src/lib/chart-words.ts";

const words = (t: string) => findChartWords(t).map((h) => h.word);

test("chart words are found, in order", () => {
  assert.deepEqual(words("As a Manifestor with a 4/6 profile, I inform."), ["Manifestor", "4/6 profile"]);
  assert.deepEqual(words("My Sun is in Gate 41 and my cross is about principle."), ["My Sun", "Gate 41", "my cross"]);
  assert.deepEqual(words("Saturn in Aquarius taught me."), ["Saturn", "Aquarius"]);
  assert.deepEqual(words("The shadow of Impatience became the gift of Patience."), ["shadow of Impatience", "gift of Patience"]);
  assert.deepEqual(words("My Sacral responds. Emotional authority means waiting."), ["Sacral", "Emotional authority"]);
  assert.deepEqual(words("I read my Human Design and Gene Keys, my birth chart and my siddhi."), ["Human Design", "Gene Keys", "birth chart", "siddhi"]);
  assert.deepEqual(words("the incarnation cross"), ["incarnation cross"]);
});

test("everyday words stay hers", () => {
  for (const t of [
    "The sun came up over the marsh and I crossed the road.",
    "I sat in the center of the room, in the shadow of the oak, and felt my purpose.",
    "My strategy at work was to wait. I gave her a gift.",
    "My design studio is my type of place, and my profile on the site says so.",
    "Grief is a gate I walked through. We had a 3/4 chance. I walk the Earth.",
    "My heart opened. I cross the street every morning.",
  ]) assert.ok(isFreeOfChartWords(t), `${t} → ${words(t).join(", ")}`);
});

test("the reading's own words about life purpose are caught", async () => {
  const { buildLifeQuestionsNarrative, normalizeGrammar } = await import("../src/lib/cosmic-core/index.js");
  const { activations, profile, geneKeys } = await import("../scripts/fixtures/sample-manifestor-41.js");
  const text = normalizeGrammar(buildLifeQuestionsNarrative({ profile, geneKeys, activations }));
  const i = text.indexOf("WHAT IS MY LIFE ABOUT");
  assert.ok(!isFreeOfChartWords(text.slice(i, text.indexOf("HOW DOES WHAT I CARRY", i))));
});
