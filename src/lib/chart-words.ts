// The strict chart-word check (slice 10; Log Book, 4 Dec 2026, "Journey
// narrative crosses into Story Loom only free of chart words"). Story Loom is
// sold through Paddle, which doesn't allow astrology, so only the reader's own
// words may cross. Chart words in her woven story are pointed out gently and
// she rephrases or removes each one; nothing is cut for her. Her own copy on
// Journey keeps everything.
//
// The same patterns run on the server (before anything crosses) and in the
// page (to show her what to change), so they are plain regex sources.
//
// Words that are also everyday English (sun, moon, earth, cross, gift, shadow,
// purpose, strategy) are only caught in a chart sense: capitalized planets,
// "my cross", "my Sun", and so on, so a sunny morning stays hers.

export interface ChartWordPattern { source: string; flags: string }

const SIGNS = "Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces";
const PLANETS_RARE = "Mercury|Venus|Mars|Jupiter|Saturn|Uranus|Neptune|Pluto|Chiron";
const MY = "(?:[Mm]y|[Yy]our|[Hh]er|[Hh]is|[Tt]heir)";

/** Each pattern finds one kind of chart word. Order doesn't matter. */
export const CHART_WORD_PATTERNS: ChartWordPattern[] = [
  // The systems themselves.
  { source: "\\b(?:human design|gene keys?|i[ -]ching|astrology|astrological|astrologer|horoscopes?|zodiac(?:al)?|bodygraph|birth chart|natal chart|natal|hexagrams?)\\b", flags: "gi" },
  // Human Design.
  { source: "\\b(?:manifesting generators?|manifestors?|generators?|projectors?|reflectors?)\\b", flags: "gi" },
  { source: "\\b(?:incarnation cross|not-self|inner authority|(?:emotional|sacral|splenic|ego|lunar|self-projected|mental) authority|(?:defined|undefined|open) cent(?:er|re)s?|solar plexus|ajna|sacral|splenic|g cent(?:er|re))\\b", flags: "gi" },
  { source: "\\b(?:gates?|channels?|lines?) \\d{1,2}\\b", flags: "gi" },
  { source: "\\b(?:head|throat|heart|ego|root|spleen|sacral) cent(?:er|re)s?\\b", flags: "gi" },
  { source: "\\b[1-6]/[1-6] profile\\b|\\bprofile [1-6]/[1-6]\\b", flags: "gi" },
  // Gene Keys.
  { source: "\\b(?:siddhis?|activation sequence|venus sequence|pearl sequence|golden path|life's work sphere)\\b", flags: "gi" },
  { source: "\\b(?:[Ss]hadow|[Gg]ift|[Ss]iddhi) of [A-Z][a-z]+\\b", flags: "g" },
  // Astrology: signs and the planets that aren't everyday words.
  { source: `\\b(?:${SIGNS})\\b`, flags: "g" },
  { source: `\\b(?:${PLANETS_RARE})\\b`, flags: "g" },
  { source: "\\b(?:north node|south node|lunar nodes?|retrograde|ascendant|rising sign|sun sign|moon sign|saturn return)\\b", flags: "gi" },
  // Everyday words, only in their chart sense.
  { source: `\\b${MY} (?:Sun|Moon|Earth)\\b`, flags: "g" },
  { source: `\\b${MY} cross\\b(?! (?:the|a|over|into|my|to|from|paths))`, flags: "g" },
  { source: "\\b(?:my|your|her|his|their) chart\\b", flags: "gi" },
];

export interface ChartWordHit { word: string; index: number }

/** Every chart word in the text, in order, overlapping hits merged. */
export function findChartWords(text: string): ChartWordHit[] {
  const hits: { index: number; end: number }[] = [];
  for (const p of CHART_WORD_PATTERNS) {
    const re = new RegExp(p.source, p.flags.includes("g") ? p.flags : p.flags + "g");
    for (let m = re.exec(text); m; m = re.exec(text)) {
      if (!m[0]) { re.lastIndex++; continue; }
      hits.push({ index: m.index, end: m.index + m[0].length });
    }
  }
  hits.sort((a, b) => a.index - b.index || b.end - a.end);
  const merged: { index: number; end: number }[] = [];
  for (const h of hits) {
    const last = merged[merged.length - 1];
    if (last && h.index < last.end) last.end = Math.max(last.end, h.end);
    else merged.push({ ...h });
  }
  return merged.map(h => ({ word: text.slice(h.index, h.end), index: h.index }));
}

/** True when nothing from the chart is left: the only copy allowed to cross. */
export function isFreeOfChartWords(text: string): boolean {
  return findChartWords(text).length === 0;
}
