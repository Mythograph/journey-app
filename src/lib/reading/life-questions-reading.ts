// The Life Questions reading as a complete HTML document.
//
// One renderer for both the live reading page (/journey/[token]) and the
// preview script, so the two never drift apart. It parses the stored text
// (layer markers from cosmic-core/life-questions.ts) into chapters and lays
// them out as spreads: the reader's first-person voice on the left, the
// chart reader's notes, bodygraph and Gene Keys maps on the right, a sticky
// chapter strip, part pages with journey threads, the four-week tracker and
// the signed closing note.

import {
  REFLECTION_MARKER,
  DETAIL_MARKER,
  NOTE_MARKER,
  WHATIS_MARKER,
  LIFE_QUESTIONS_SECTIONS,
  LIFE_QUESTIONS_PARTS,
  lifeQuestionsPartThreads,
  lifeQuestionsFocus,
  buildPrimerCards,
  villageViews,
  SPHERE_QUESTIONS,
  SPHERE_EXAMPLES,
  sphereKeyQuestion,
  sphereWritingKey,
  SIGN_QUESTIONS,
  SIGN_EXAMPLES,
  SIGN_CHAPTERS,
  SIGN_NAMES,
  SIGN_PLANET_NAMES,
  signWritingKey,
  type SignPlanet,
  experimentPractices,
  carrySentenceStep,
  toSecondPerson,
  type Activation,
  type HumanDesignProfile,
  type GeneKeysProfile,
} from "../cosmic-core/index.js";
import { renderBodygraph } from "../chart-engine/render.js";
import type { CenterName } from "../chart-engine/types.js";
import type { ClosingNote } from "../story-loom-bridge.js";
import { WEAVE_KEY, WEAVE_START_KEY } from "./weave.js";
import { CHART_WORD_PATTERNS } from "../chart-words.js";

export interface LifeQuestionsDocumentInput {
  text: string;
  profile: HumanDesignProfile;
  geneKeys: GeneKeysProfile;
  activations: Activation[];
  bodygraph: {
    definedCenters: Set<CenterName>;
    definedChannels: [number, number][];
    personalityGates: Set<number>;
    designGates: Set<number>;
  };
  /** Sign (0 = Aries) of conscious Venus and Mars, for their writing questions. */
  signs?: Partial<Record<SignPlanet, number>>;
  /** Name on the cover. */
  name?: string;
  /** Small line under the name, e.g. "4/1 Emotional Manifestor". */
  subtitle?: string;
  closingNote?: ClosingNote;
  tracker?: {
    /** Saved entries to start from. */
    initial?: Record<string, string | boolean>;
    /** POST endpoint that stores entries with the purchase. Omit to keep them in the browser only. */
    saveUrl?: string;
    token?: string;
  };
  /**
   * The reader's own writing under each question (live page only; Log Book,
   * 4 Dec 2026). Opens with their free Mythograph account, never the link alone.
   */
  writing?: { token: string };
  /** Birth data for the "Not the right name?" form (live page only). */
  renameForm?: { date: string; time: string; city: string };
  title?: string;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function roman(n: number): string {
  const map: [number, string][] = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, sym] of map) while (n >= v) { out += sym; n -= v; }
  return out;
}

const SEQ_KEYS: Record<string, "activation" | "venus" | "pearl"> = {
  "WHAT IS MY GENIUS": "activation",
  "HOW DO I LOVE AND CONNECT": "venus",
  "WHAT DO I OFFER THE WORLD": "pearl",
};


interface Chapter {
  key: string; title: string; part: string; term: string; tab: string;
  whatIs: string; voice: string[]; prompt: string; detail: string[]; note: string;
}

// Wording changed after readings were stored; older readings show the new words.
const OLDER_WORDING: [string, string][] = [
  [" One honest sentence for each.", ""], // no length cues on writing (4 Dec 2026)
  ["It's information about where I skipped informing.", "Usually it's telling me I feel held back, or pulled into something that isn't my urge, or worn out from keeping everyone else comfortable."], // a Manifestor's anger is about restriction, obligation, or keeping others comfortable, not skipped informing (Cléa, 4 Dec 2026)
];

function parseChapters(text: string): Chapter[] {
  const chapters: Chapter[] = [];
  for (const b of text.split(/\n\n+/)) {
    const line = b.trim();
    if (!line) continue;
    const meta = LIFE_QUESTIONS_SECTIONS.find(s => line === s.key || line.startsWith(s.key + " "));
    if (meta) {
      chapters.push({ key: meta.key, title: meta.title, part: meta.part, term: meta.term ?? "", tab: meta.tab ?? meta.title, whatIs: "", voice: [], prompt: "", detail: [], note: "" });
      continue;
    }
    const ch = chapters[chapters.length - 1];
    if (!ch) continue; // the primer text precedes the first chapter; the page draws it from data
    if (line.startsWith(NOTE_MARKER)) { ch.note = line.slice(NOTE_MARKER.length); continue; }
    if (line.startsWith(WHATIS_MARKER)) { ch.whatIs = line.slice(WHATIS_MARKER.length).replace(/\n/g, " "); continue; }
    if (line.startsWith(DETAIL_MARKER)) ch.detail.push(line.slice(DETAIL_MARKER.length).replace(/\n/g, " "));
    else if (line.startsWith(REFLECTION_MARKER)) ch.prompt = line.slice(REFLECTION_MARKER.length);
    else ch.voice.push(line.replace(/\n/g, " "));
  }
  return chapters;
}

export function renderLifeQuestionsDocument(input: LifeQuestionsDocumentInput): string {
  const { profile, geneKeys, activations } = input;
  const text = OLDER_WORDING.reduce((t, [from, to]) => t.replace(from, to), input.text);
  const chapters = parseChapters(text);
  // The last step is drawn from the chart each time, so readings made before
  // its seed sentence existed (5 Dec 2026) show it too.
  // The experiment's three practices are drawn from the chart each time too,
  // so older readings show their gentler wording (5 Dec 2026).
  const experiment = chapters.find((c) => c.key === "WHAT IS MY EXPERIMENT");
  if (experiment) {
    const now = experimentPractices(profile);
    experiment.voice = experiment.voice.map((v) => {
      const m = v.match(/^(\d)\. /);
      const pr = m ? now[Number(m[1]) - 1] : undefined;
      return pr ? `${m![1]}. ${pr.title} ${pr.detail}` : v.replace("I practice three things:", "I try three things:");
    });
  }
  const carry = chapters.find((c) => c.key === "WHAT SENTENCE WILL I CARRY");
  if (carry) Object.assign(carry, carrySentenceStep(profile));

  const bodygraph = (focus?: { gates: number[]; centers: string[] }) => renderBodygraph({
    definedCenters: input.bodygraph.definedCenters,
    definedChannels: input.bodygraph.definedChannels,
    personalityGates: input.bodygraph.personalityGates,
    designGates: input.bodygraph.designGates,
    personalityActivations: [],
    designActivations: [],
    focus: focus ? { gates: focus.gates, centers: focus.centers as CenterName[] } : undefined,
  });
  const focusMap = lifeQuestionsFocus({ profile, geneKeys, activations });
  const partThreads = lifeQuestionsPartThreads(profile, geneKeys);
  const views = villageViews(geneKeys);

  const writeBox = (key: string, title: string): string => input.writing
    ? `<div class="write" data-w="${esc(key)}"><p class="w-signin" hidden><a href="/account/sign-in?token=${encodeURIComponent(input.writing.token)}">Sign in to write here</a></p><div class="w-box" hidden><textarea rows="5" aria-label="My answer: ${esc(title)}" placeholder="Write here, as much or as little as comes."></textarea><p class="w-state" aria-live="polite"></p></div><div class="w-print"></div></div>`
    : "";
  const sphereWrite = (sp: { id: string; label: string; shadow: string; gift: string; repeat: boolean }): string => {
    const q = SPHERE_QUESTIONS[sp.id];
    if (!q || !input.writing) return "";
    const qs = [q, ...(sp.repeat ? [] : [sphereKeyQuestion(sp.shadow, sp.gift)])];
    const ex = SPHERE_EXAMPLES[sp.id];
    return `<details class="sp-write"><summary>Write about this</summary><p class="sp-q">${esc(qs[0])}</p>${ex ? `<p class="sp-ex">${esc(ex)}</p>` : ""}${qs.slice(1).map(x => `<p class="sp-q">${esc(x)}</p>`).join("")}${writeBox(sphereWritingKey(sp.id), sp.label)}</details>`;
  };
  const sequenceMap = (key: string): string => {
    const v = views.find(x => x.key === key);
    if (!v) return "";
    const you = (s: string) => esc(toSecondPerson(s));
    return `<div class="seq"><p class="seq-title">${esc(v.title)} · ${you(v.subtitle)}</p>${v.steps.map(st => {
      if (st.kind === "pathway") return `<div class="path"><span class="path-name">${esc(st.pathway.name.replace(/^The /, ""))}</span><p>${you(st.pathway.line)}</p></div>`;
      const sp = st.sphere;
      const line = sp.line ? `<span class="gk-line">Line ${sp.line}${sp.lineName ? ` · ${esc(sp.lineName)}` : ""}</span>` : "";
      if (sp.repeat) return `<div class="sphere repeat"><div class="sp-head"><span class="sp-label">${esc(sp.label)}</span><span class="gk">GK ${sp.gate}</span></div><p class="sp-note">${you(sp.note)}.</p>${sphereWrite(sp)}</div>`;
      return `<div class="sphere"><div class="sp-head"><span class="sp-label">${esc(sp.label)}</span><span class="gk">GK ${sp.gate}</span></div>` +
        `<p class="sp-note">${you(sp.note)} ${line}</p>` +
        `<div class="spectrum"><span><small>Shadow</small>${esc(sp.shadow)}</span><i>›</i><span class="gift"><small>Gift</small>${esc(sp.gift)}</span><i>›</i><span><small>Siddhi</small>${esc(sp.siddhi)}</span></div>` +
        (sp.lineText ? `<p class="sp-line">${you(sp.lineText)}</p>` : "") + sphereWrite(sp) + `</div>`;
    }).join("")}</div>`;
  };

  // "Your four weeks" (was a daily tracker with tick grids and tallies until
  // 5 Dec 2026): the three practices as reminders, and room to notice, with
  // no daily boxes to fill. The note keys are unchanged, so earlier notes stay.
  const tracker = (): string => {
    const practices = experimentPractices(profile);
    const note = (k: string, rows: number, ph: string) => `<textarea data-k="${k}" rows="${rows}" placeholder="${esc(ph)}"></textarea>`;
    return `<section class="tracker" id="tracker">
  <div class="tracker-bar"><div><p class="label">Your four weeks</p><p class="tracker-sub">A place to notice. Write whenever something catches your attention. It saves as you go.</p></div><div><p class="save-state" data-save-state></p></div></div>
  <div class="tracker-page">
    <div class="tp-expect"><p class="tp-label">What I expect to notice</p>${note("expect", 2, "Write it today, so you can compare at the end.")}</div>
    <p class="tp-label">What I'm trying</p>
    ${practices.map((pr) => `<div class="tp-practice"><p class="tp-title">${esc(pr.title)}</p><p class="tp-detail">${esc(pr.detail)}</p></div>`).join("")}
  </div>
  <div class="tracker-page tp-second">
    <p class="tp-label">What I noticed</p>
    ${[1, 2, 3, 4].map(w => `<div class="tp-week"><p class="tp-wk">Week ${w}</p>${note(`week${w}`, 3, "Anything I noticed this week, as much or as little as comes.")}</div>`).join("")}
    <div class="tp-week tp-final"><p class="tp-wk">After four weeks · What changed?</p>${note("final", 3, "Look back at what you expected. What's different now?")}</div>
    <p class="tp-save"><button type="button" class="linkish" onclick="printTracker()">Save a copy as PDF</button></p>
  </div>
</section>`;
  };

  let html = "";
  let curPart = "";
  chapters.forEach((ch, i) => {
    if (ch.part !== curPart) {
      curPart = ch.part;
      const pn = LIFE_QUESTIONS_PARTS.indexOf(ch.part as typeof LIFE_QUESTIONS_PARTS[number]);
      const thread = partThreads[ch.part as typeof LIFE_QUESTIONS_PARTS[number]] ?? "";
      html += `<section class="part"><p class="part-num">Part ${roman(pn + 1)}</p><h1>${esc(ch.part)}</h1>${thread ? `<p class="thread">${esc(thread)}</p>` : ""}</section>`;
    }
    const f = focusMap[ch.key];
    const hasChart = ch.detail.length > 0;
    const aboutAt = chapters.findIndex((c) => c.key === WEAVE_START_KEY);
    const voice = ch.voice.map((v, j) => {
      if (ch.key === "WHAT SENTENCE WILL I CARRY" && aboutAt >= 0 && v.includes('"What is my life about?"')) {
        return `<p>${esc(v).replace(esc('"What is my life about?"'), `<a href="#ch-${aboutAt + 1}">What is my life about?</a>`)}</p>`;
      }
      const step = v.match(/^(\d)\. (.*)$/);
      if (step) {
        const [lead, ...rest] = step[2].split(/(?<=\.) /);
        return `<div class="practice"><span class="practice-num">${step[1]}</span><p><strong>${esc(lead)}</strong> ${esc(rest.join(" "))}</p></div>`;
      }
      const label = ch.key === "WHO I AM" ? v.match(/^([A-Z][A-Za-z' ]{2,30}): (.*)$/) : null;
      if (label) return `<p class="glance"><span>${esc(label[1])}</span>${esc(label[2])}</p>`;
      return `<p class="${j === 0 && hasChart ? "mirror" : "say"}">${esc(v)}</p>`;
    }).join("");
    const write = ch.prompt ? writeBox(ch.key, ch.title) : "";
    const signPlanets = (Object.keys(SIGN_CHAPTERS) as SignPlanet[]).filter(k => SIGN_CHAPTERS[k] === ch.key && input.signs?.[k] != null);
    const MORE_LABELS = ["And one more", "And another"];
    const more = signPlanets.map((sp, k) => {
      const sign = input.signs![sp]!;
      return `<div class="more-q"><p class="label">${MORE_LABELS[k] ?? MORE_LABELS[1]}</p><p>${esc(SIGN_QUESTIONS[sp][sign])}</p><p class="sp-ex">${esc(SIGN_EXAMPLES[sp][sign])}</p>${writeBox(signWritingKey(sp), ch.title)}</div>`;
    }).join("");
    const placed = signPlanets.map(sp => `your ${SIGN_PLANET_NAMES[sp]} is in ${SIGN_NAMES[input.signs![sp]!]}`);
    const signNote = placed.length
      ? `<p class="sign-note">${placed.join(" and ").replace(/^y/, "Y")}. ${placed.length > 1 ? `The questions under "${MORE_LABELS[0]}" and "${MORE_LABELS[1]}" come` : `The question under "${MORE_LABELS[0]}" comes`} from there.</p>`
      : "";
    const prompt = ch.prompt || more ? `<aside class="prompt">${ch.prompt ? `<p class="label">To write with</p><p>${esc(ch.prompt)}</p>${write}` : ""}${more}</aside>` : "";
    let chart = "";
    if (hasChart) {
      const merged = new Map<string, Set<string>>();
      for (const l of f?.labels ?? []) {
        const k = `${l.gate}|${l.planet}`;
        if (!merged.has(k)) merged.set(k, new Set());
        merged.get(k)!.add(l.side);
      }
      const chips = [...merged].map(([k, sides]) => {
        const [gate, planet] = k.split("|");
        const cls = sides.size === 2 ? "both" : [...sides][0];
        return `<span class="chip ${cls}"><i></i>Gate ${gate} · ${esc(planet)}</span>`;
      }).join("");
      const graph = f ? `<figure class="graph">${bodygraph(f)}${chips ? `<figcaption>${chips}</figcaption>` : ""}</figure>` : "";
      const inner = SEQ_KEYS[ch.key] ? sequenceMap(SEQ_KEYS[ch.key]) : `${graph}${ch.detail.map(d => `<p>${esc(d)}</p>`).join("")}${signNote}`;
      chart = `<details class="chart"><summary>What your chart shows</summary>${inner}</details>`;
    }
    let extra = ch.key === "WHAT IS MY EXPERIMENT" ? tracker() : "";
    if (ch.note && input.closingNote) {
      const n = input.closingNote;
      const body = ch.note.endsWith(" " + n.signature) ? ch.note.slice(0, -n.signature.length - 1) : ch.note;
      extra += `<aside class="note"><p class="label">A note from ${esc(n.signature)}</p><p>${esc(body)}</p><p class="sig">${esc(n.signature)}</p><a class="note-link" href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.linkText)} →</a></aside>`;
    }
    html += `<article class="chapter${hasChart ? "" : " solo"}" id="ch-${i + 1}"><div class="voice"><p class="num">${roman(i + 1)}${ch.term ? `<span class="term"> · ${esc(ch.term)}</span>` : ""}</p><h2>${esc(ch.title)}</h2>${ch.whatIs ? `<div class="whatis"><p class="label">What this is</p><p>${esc(ch.whatIs)}</p></div>` : ""}${voice}${prompt}${extra}</div>${chart}</article>`;
  });

  const tocParts: { part: string; items: string[] }[] = [];
  chapters.forEach((ch, i) => {
    let g = tocParts[tocParts.length - 1];
    if (!g || g.part !== ch.part) { g = { part: ch.part, items: [] }; tocParts.push(g); }
    g.items.push(`<a href="#ch-${i + 1}" data-ch="ch-${i + 1}" title="${esc(ch.title)}"><span class="tn">${roman(i + 1)}</span>${esc(ch.tab)}</a>`);
  });
  const toc = `<nav class="toc" aria-label="Chapters"><div class="toc-track">${tocParts.map(g => `<div class="toc-group"><span class="toc-part">${esc(g.part)}</span><div class="toc-items">${g.items.join("")}</div></div>`).join("")}</div></nav>`;

  const primer = `<details class="primer"><summary>New to Human Design and Gene Keys?<small>Start here · about 5 minutes</small></summary><div class="cards">${
    buildPrimerCards(profile).map(c => `<section class="card${c.showChart ? " wide" : ""}"><h3>${esc(c.title)}</h3><p>${esc(c.body)}</p>${c.showChart ? `<figure class="graph">${bodygraph()}</figure>` : ""}</section>`).join("")
  }</div></details>`;

  const rename = input.renameForm
    ? `<details class="rename"><summary>Not the right name?</summary><form method="POST"><input type="hidden" name="date" value="${esc(input.renameForm.date)}"><input type="hidden" name="time" value="${esc(input.renameForm.time)}"><input type="hidden" name="city" value="${esc(input.renameForm.city)}"><input name="name" type="text" required placeholder="Correct name" value="${esc(input.name ?? "")}"><button type="submit">Save</button></form></details>`
    : "";

  const signIn = input.writing ? `/account/sign-in?token=${encodeURIComponent(input.writing.token)}` : "";
  const writingIntro = input.writing
    ? `<section class="writing-intro" id="writing"><p class="label">Your writing</p><p>Each question in this reading has room for your own words. Write as much or as little as comes. Over time, what you write here becomes your own story of this journey, in your voice. When you're ready, <a href="#weave">weave it into one story</a> at the end.</p><p class="wi-private">Your writing is private to you. It's kept with your free Mythograph account, so it opens on any device where you sign in, and no one else who has this link can read it.</p><p class="wi-out" hidden><a class="wi-btn" href="${signIn}">Sign in to write</a> <a class="linkish" href="${signIn}&amp;new=1">Make a free account</a></p><p class="wi-in" hidden></p><details class="wi-delete" hidden><summary>Delete my writing</summary><p>This deletes everything you've written under this reading, on every device. Your reading stays as it is. It can't be undone, so save a copy as PDF first if you'd like to keep your words.</p><p><button type="button" class="wi-del-btn">Delete my writing</button> <span class="wi-del-state"></span></p></details><p class="wi-deleted" hidden>Your writing is deleted. The boxes are empty if you'd like to begin again.</p><p class="wi-other" hidden>The writing for this reading is kept with a different Mythograph account. If it's yours, sign in with that one.</p></section>`
    : "";
  const lifeAbout = chapters.find(c => c.key === WEAVE_START_KEY);
  const startWords = (lifeAbout?.voice ?? []).filter(v => !/^\d\. /.test(v)).join("\n\n");
  const weave = input.writing
    ? `<section class="weave" id="weave"><p class="label">Weave your story</p><h2>My journey, in my own words</h2><p>This is where your answers come together. Gather everything you've written here, in the order of your reading, then shape it into one story of your journey so far. Cut, move and add until it sounds like you.</p><p>Not sure where to begin? Start from your reading's words about what your life is about, and rewrite them until they're yours.</p><p class="weave-tools" hidden><button type="button" class="wi-btn" data-weave="gather">Gather my answers</button> <button type="button" class="linkish" data-weave="start">Start from my reading's words</button></p><p class="weave-state" aria-live="polite"></p>${writeBox(WEAVE_KEY, "My journey, in my own words")}<div class="cw" hidden aria-live="polite"><p class="cw-none" hidden>Every word here is your own.</p><div class="cw-some" hidden><p>A few words here come from your chart. Your story can keep them on this page. For a version in only your own words, to share or to carry elsewhere, rephrase or remove each one. Tap a word to find it.</p><p class="cw-list"></p></div></div><p class="weave-save" hidden><span class="ws-label">Keep a copy</span> <button type="button" class="linkish" data-weave="md">Download as Markdown</button> <button type="button" class="linkish" data-weave="pdf">Save as PDF</button> <span class="ws-state" aria-live="polite"></span></p><div class="sl-bring" hidden><p>You're in Story Loom, so your story can go straight into Wander, in your own words only.</p><p><button type="button" class="wi-btn" data-weave="sl">Bring it into Story Loom</button></p><p class="sl-state" aria-live="polite"></p></div><p class="wi-private">Like the rest of your writing, your story is kept with your Mythograph account, and only you can read it.</p></section>`
    : "";
  const writingConfig = JSON.stringify({ token: input.writing?.token ?? null, startWords: input.writing ? startWords : "", chartWords: input.writing ? CHART_WORD_PATTERNS : [], storyName: input.writing ? input.name ?? "" : "" }).replace(/</g, "\\u003c");

  const trackerConfig = JSON.stringify({
    initial: input.tracker?.initial ?? {},
    saveUrl: input.tracker?.saveUrl ?? null,
    token: input.tracker?.token ?? null,
  }).replace(/</g, "\\u003c");

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(input.title ?? "My Journey Narrative · Mythograph")}</title>
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,400&family=Playfair+Display:ital,wght@0,600;0,700;1,500&display=swap" rel="stylesheet">
<style>
${READING_CSS}
</style></head><body><div class="wrap">
<header class="topbar"><a class="brand" href="/">Mythograph</a><span class="pdf-btns"><button type="button" class="linkish write-pdf" onclick="printToWrite()" title="A smaller page for a reMarkable or tablet, with lined space under every question">PDF to write in</button><button type="button" class="pdf-btn" onclick="printReading()">Download PDF</button></span></header>
${toc}
<section class="cover"><p>Mythograph</p><h1>My Journey Narrative</h1>${input.name ? `<p class="who">${esc(input.name)}</p>` : ""}${input.subtitle ? `<p>${esc(input.subtitle)}</p>` : ""}${rename}</section>
${primer}
${writingIntro}
${html}
${weave}
</div>
<script type="application/json" id="tracker-config">${trackerConfig}</script>
<script type="application/json" id="writing-config">${writingConfig}</script>
<script>
${READING_SCRIPT}
</script>
</body></html>`;
}

const READING_CSS = `:root{--bg:#fafaf7;--ink:#1a1410;--terra:#c05a3c;--gold:#c8a24a;--indigo:#3a4f99;--muted:#5f574f;--soft:#8a8178;--panel:#f2eee6;--line:#e3dccf}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#16120e;--ink:#f1ebe2;--terra:#e08a6c;--gold:#d8b860;--muted:#b9afa3;--soft:#8f867c;--panel:#201a15;--line:#352c24}}
:root[data-theme="dark"]{--bg:#16120e;--ink:#f1ebe2;--terra:#e08a6c;--gold:#d8b860;--muted:#b9afa3;--soft:#8f867c;--panel:#201a15;--line:#352c24}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--ink);margin:0;font-family:"Fraunces",Georgia,serif;-webkit-font-smoothing:antialiased}
.wrap{max-width:1180px;margin:0 auto;padding:0 16px 120px}
.cover{min-height:70vh;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;border-bottom:1px solid var(--gold)}
.cover h1{font-family:"Playfair Display",serif;font-weight:700;font-size:clamp(2.4rem,7vw,4.4rem);letter-spacing:-.02em;margin:.2em 0}
.cover p{color:var(--soft);font-family:"DM Sans",sans-serif;letter-spacing:.18em;text-transform:uppercase;font-size:.78rem}
.part{min-height:46vh;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;margin-top:48px}
.part-num{font-family:"DM Sans",sans-serif;color:var(--gold);letter-spacing:.3em;text-transform:uppercase;font-size:.8rem;margin:0}
.part h1{font-family:"Playfair Display",serif;font-style:italic;font-weight:500;font-size:clamp(2.2rem,6vw,3.8rem);margin:.15em 0 0}
.chapter{display:grid;grid-template-columns:1fr;gap:28px;padding:56px 0;border-top:1px solid var(--line)}
.num{font-family:"Playfair Display",serif;color:var(--terra);font-size:1rem;letter-spacing:.25em;margin:0 0 .4em}
h2{font-family:"Playfair Display",serif;font-weight:700;font-size:clamp(1.9rem,4.4vw,2.9rem);line-height:1.1;letter-spacing:-.015em;margin:0 0 .8em}
.mirror{font-family:"Playfair Display",serif;font-style:italic;font-weight:500;font-size:clamp(1.4rem,3vw,1.85rem);line-height:1.35;margin:0 0 .9em;padding-left:18px;border-left:3px solid var(--gold)}
.term{font-family:"DM Sans",sans-serif;font-size:.74rem;letter-spacing:.18em;text-transform:uppercase;color:var(--soft)}
.whatis{font-family:"DM Sans",sans-serif;font-size:15px;line-height:1.6;color:var(--muted);border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:14px 0;margin:-6px 0 28px}
.whatis .label{font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin:0 0 .35em}
.whatis p{margin:0}
.say{font-size:clamp(1.12rem,2.2vw,1.3rem);line-height:1.6;margin:0 0 .9em}
.solo .voice{max-width:720px;margin:0 auto}
.solo .say{font-size:1.15rem}
.prompt{background:var(--panel);border-radius:6px;padding:18px 20px;margin-top:1.6em}
.more-q{margin-top:1.4em;padding-top:1.1em;border-top:1px solid rgba(26,20,16,.12)}
.prompt>.more-q:first-child{margin-top:0;padding-top:0;border-top:0}
.sign-note{font-style:italic}
.prompt .label,.chart>summary,.chart .label{font-family:"DM Sans",sans-serif;font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:var(--terra);margin:0 0 .5em}
.prompt p{margin:0;font-style:italic;font-size:1.05rem;line-height:1.55}
.write{margin-top:14px}
.write textarea{width:100%;font:inherit;font-style:normal;font-size:1rem;line-height:1.6;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:12px 14px;resize:vertical;min-height:8em}
.write textarea:focus{outline:none;border-color:var(--terra)}
.write .w-state{font-family:"DM Sans",sans-serif;font-style:normal;font-size:.8rem;color:var(--soft);margin:.4em 0 0;min-height:1.2em}
.write .w-signin{font-family:"DM Sans",sans-serif;font-style:normal;font-size:.9rem;margin:0}
.write .w-signin a,.writing-intro a{color:var(--indigo)}
.w-print{display:none}
.weave{max-width:760px;margin:64px auto 0;padding:40px 0 0;border-top:1px solid var(--gold)}
.weave .label{font-family:"DM Sans",sans-serif;font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:var(--terra);margin:0 0 .6em}
.weave>p{font-size:1.08rem;line-height:1.6;margin:0 0 .9em}
.weave .weave-tools{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.weave .linkish{border:0;cursor:pointer;font-family:"DM Sans",sans-serif;font-size:.95rem!important}
.weave .weave-state{font-family:"DM Sans",sans-serif;font-size:.85rem;color:var(--muted);min-height:1.2em}
.weave .write textarea{min-height:22em}
.weave .cw{font-family:"DM Sans",sans-serif;font-size:.9rem;line-height:1.55;color:var(--muted);border-left:3px solid var(--gold);padding:4px 0 4px 14px;margin:14px 0}
.weave .cw p{margin:0 0 .5em}
.weave .cw-none{color:var(--soft)}
.weave .cw-list{display:flex;flex-wrap:wrap;gap:8px}
.weave .cw-word{font:inherit;font-size:.85rem;background:var(--panel);color:var(--ink);border:1px solid var(--gold);border-radius:999px;padding:3px 12px;cursor:pointer}
@media print{.weave .cw{display:none!important}}
.weave .weave-save{font-family:"DM Sans",sans-serif;font-size:.9rem;display:flex;flex-wrap:wrap;gap:14px;align-items:baseline;margin:10px 0}
.weave .ws-label{color:var(--soft);letter-spacing:.12em;text-transform:uppercase;font-size:.7rem}
.weave .ws-state{color:var(--soft);font-size:.8rem}
@media print{#print-root .story-print{font-family:"Fraunces",Georgia,serif;color:#1a1410;max-width:6.5in;margin:0 auto}#print-root .story-print h1{font-family:"Playfair Display",serif;font-size:28pt;margin:0 0 4pt}#print-root .story-print .sp-name{font-family:"DM Sans",sans-serif;letter-spacing:.18em;text-transform:uppercase;font-size:9pt;color:#8a8178;margin:0 0 24pt}#print-root .story-print p{font-size:12pt;line-height:1.6;margin:0 0 10pt;white-space:pre-wrap}}
.weave .sl-bring{font-family:"DM Sans",sans-serif;font-size:.95rem;border-top:1px solid var(--line);padding-top:14px;margin-top:18px}
.weave .sl-bring p{margin:0 0 .6em;line-height:1.55}
.weave .sl-state{color:var(--muted);font-size:.85rem}
.weave .sl-state a{color:var(--indigo)}
@media print{.weave .sl-bring{display:none!important}}
.weave .wi-private{font-family:"DM Sans",sans-serif;font-size:.85rem;color:var(--soft)}
.writing-intro{max-width:640px;margin:48px auto;padding:22px 24px;border:1px solid var(--gold);border-radius:8px}
.writing-intro .label{font-family:"DM Sans",sans-serif;font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:var(--terra);margin:0 0 .6em}
.writing-intro p{line-height:1.6;margin:0 0 .8em}
.writing-intro .wi-private{color:var(--muted);font-size:.95rem}
.writing-intro .wi-btn,.weave .wi-btn{border:0;cursor:pointer;font-size:.95rem;display:inline-block;background:var(--terra);color:#fff!important;text-decoration:none;border-radius:6px;padding:8px 16px;margin-right:12px;font-family:"DM Sans",sans-serif}
.writing-intro .wi-delete{margin-top:1em;font-family:"DM Sans",sans-serif;font-size:.9rem;color:var(--muted)}
.writing-intro .wi-delete summary{cursor:pointer;color:var(--muted);text-decoration:underline;text-underline-offset:3px}
.writing-intro .wi-delete p{margin:.6em 0 0}
.writing-intro .wi-del-btn{font:inherit;background:none;border:1px solid var(--terra);color:var(--terra);border-radius:6px;padding:6px 14px;cursor:pointer}
.writing-intro .wi-del-btn:disabled{opacity:.6;cursor:default}
.writing-intro .wi-deleted{font-family:"DM Sans",sans-serif;font-size:.9rem;margin-top:.6em}
@media print{.write .w-signin,.write .w-box,.writing-intro{display:none!important}.w-print{display:block}.w-print p{font-style:normal;margin:.6em 0 0}}
.chart{font-family:"DM Sans",sans-serif;font-size:15.5px;line-height:1.65;color:var(--muted)}
.chart>summary{cursor:pointer;list-style:none;padding:10px 0;border-top:1px dashed var(--gold)}
.chart>summary::-webkit-details-marker{display:none}
.chart>summary::after{content:" +";color:var(--gold)}
.chart[open]>summary::after{content:" –"}
.chart p{margin:0 0 1em}
.graph{margin:4px 0 22px;background:#fafaf7;border:1px solid var(--line);border-radius:8px;padding:14px}
.graph svg{display:block;width:100%;max-width:430px!important;height:auto;margin:0 auto}
figcaption{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:10px}
.chip{display:inline-flex;align-items:center;gap:6px;font-size:.72rem;color:#3d362f;background:#fff;border:1px solid #e3dccf;border-radius:999px;padding:3px 9px}
.chip i{width:8px;height:8px;border-radius:50%;background:#111}
.chip.unconscious i{background:#c0392b}
.seq{display:flex;flex-direction:column;align-items:stretch}
.seq-title{font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:var(--soft);margin:0 0 14px}
.sphere{background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:14px 16px}
.sphere.repeat{padding:10px 16px}
.sphere.repeat>.sp-head,.sphere.repeat>.sp-note{opacity:.75}
.sp-write{margin-top:10px;border-top:1px solid var(--line);padding-top:8px}
.sp-write summary{cursor:pointer;font-family:"DM Sans",sans-serif;font-size:.85rem;color:var(--indigo)}
.sp-write .sp-q{font-style:italic;margin:.6em 0 0}
.sp-write .sp-ex,.more-q .sp-ex{font-family:"DM Sans",sans-serif;font-size:.85rem;color:var(--muted);margin:.3em 0 0}
.sp-write .write{margin-top:.6em}
.sp-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.sp-label{font-family:"Playfair Display",serif;font-weight:700;font-size:1.15rem;color:var(--ink)}
.gk{font-size:.72rem;font-weight:500;letter-spacing:.08em;color:#fff;background:var(--terra);border-radius:999px;padding:2px 9px;white-space:nowrap}
.sp-note{margin:.2em 0 .7em !important;font-size:.88rem;color:var(--soft)}
.gk-line{display:inline-block;margin-left:4px;color:var(--terra)}
.spectrum{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 .6em}
.spectrum span{display:flex;flex-direction:column;font-size:.92rem;color:var(--muted);line-height:1.25}
.spectrum span.gift{color:var(--ink);font-weight:500}
.spectrum small{font-size:.62rem;letter-spacing:.16em;text-transform:uppercase;color:var(--soft)}
.spectrum i{font-style:normal;color:var(--gold);font-size:1.1rem}
.sp-line{margin:0 !important;font-size:.9rem}
.path{border-left:2px dashed var(--gold);margin:0 0 0 22px;padding:10px 0 10px 18px}
.path-name{font-size:.68rem;letter-spacing:.18em;text-transform:uppercase;color:var(--gold)}
.path p{margin:.15em 0 0 !important;font-size:.88rem;font-style:italic}
.practice{display:flex;gap:16px;align-items:flex-start;background:var(--panel);border-radius:10px;padding:16px 18px;margin:0 0 12px}
.practice-num{flex:none;width:34px;height:34px;border-radius:50%;background:var(--terra);color:#fff;font-family:"Playfair Display",serif;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:1.05rem}
.practice p{margin:0;font-size:1.08rem;line-height:1.55}
.practice strong{font-weight:500}
.glance{font-size:1.12rem;line-height:1.55;margin:0 0 1em;padding-bottom:1em;border-bottom:1px solid var(--line)}
.glance span{display:block;font-family:"DM Sans",sans-serif;font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:var(--terra);margin-bottom:.3em}
.tracker{margin-top:28px;border:1px solid var(--gold);border-radius:12px;overflow:hidden;background:#fffdf8;color:#1a1410}
.tracker-bar{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:16px 20px;background:var(--panel);flex-wrap:wrap}
.tracker-bar .label{font-family:"DM Sans",sans-serif;font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:var(--terra);margin:0}
.tracker-sub{margin:.2em 0 0;font-size:.95rem;color:var(--muted)}
.tracker button{font-family:"DM Sans",sans-serif;font-size:.85rem;font-weight:500;letter-spacing:.04em;color:#fff;background:var(--terra);border:none;border-radius:999px;padding:10px 18px;cursor:pointer}
.tracker button:hover{background:#a84a2f}
.tracker-page{padding:22px 22px 8px;font-family:"DM Sans",sans-serif}
.tp-second{border-top:1px dashed var(--gold)}
.tp-head h3{font-family:"Playfair Display",serif;font-size:1.6rem;margin:.1em 0 .2em}
.tp-brand{font-size:.68rem;letter-spacing:.2em;text-transform:uppercase;color:#9c8762;margin:0}
.tp-meta{font-size:.85rem;color:#6b625a;margin:0 0 14px}
.fill{display:inline-block;width:120px;border-bottom:1px solid #b39a6b}
.tp-label{font-size:.7rem;letter-spacing:.18em;text-transform:uppercase;color:#c05a3c;margin:0 0 6px}
.lines span{display:block;height:26px;border-bottom:1px solid #d8ccb4}
.tp-expect{margin-bottom:18px}
.tp-practice{margin:0 0 18px;break-inside:avoid}
.tp-ph{display:flex;gap:12px;align-items:flex-start;margin-bottom:8px}
.tp-num{flex:none;width:26px;height:26px;border-radius:50%;background:#c05a3c;color:#fff;font-family:"Playfair Display",serif;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:.9rem}
.tp-title{font-family:"Fraunces",serif;font-weight:500;font-size:1.05rem;margin:0}
.tp-detail{font-size:.85rem;color:#5f574f;margin:.1em 0 0;line-height:1.45}
.tp-how{font-size:.72rem;color:#9c8762;margin:.25em 0 0;font-style:italic}
.grid{width:100%;border-collapse:collapse;font-size:.75rem}
.grid th{font-weight:500;color:#9c8762;padding:3px 0;text-align:center}
.grid tbody th{text-align:left;white-space:nowrap;padding-right:8px;width:62px}
.grid td{text-align:center;padding:2px 0;border-top:1px solid #efe7d6}
.box{display:inline-flex;cursor:pointer;padding:4px}
.box input{position:absolute;opacity:0;width:1px;height:1px}
.box span{display:inline-block;width:24px;height:24px;border:1.5px solid #b39a6b;border-radius:6px;background:#fff;transition:background .15s}
.box input:checked+span{background:#c05a3c;border-color:#c05a3c;box-shadow:inset 0 0 0 3px #fff}
.box input:focus-visible+span{outline:2px solid #3a4f99;outline-offset:2px}
.tally{width:34px;height:30px;text-align:center;font:inherit;font-size:.9rem;border:1.5px solid #d8ccb4;border-radius:6px;background:#fff;color:#1a1410;-moz-appearance:textfield}
.tally::-webkit-inner-spin-button{-webkit-appearance:none}
.grid-wrap{overflow-x:auto}
.tracker textarea{width:100%;box-sizing:border-box;font:inherit;font-size:.95rem;line-height:1.5;border:1px solid #d8ccb4;border-radius:8px;padding:10px 12px;background:#fff;color:#1a1410;resize:vertical}
.tracker textarea:focus,.tally:focus,.tp-dates input:focus{outline:2px solid #3a4f99;outline-offset:1px;border-color:transparent}
.tp-dates{margin:0 0 14px;font-size:.85rem;color:#6b625a}
.tp-dates input{font:inherit;border:1px solid #d8ccb4;border-radius:6px;padding:4px 8px;margin-left:6px;background:#fff;color:#1a1410}
.tp-wk{font-family:"Fraunces",serif;font-weight:500;margin:0 0 6px}
.tracker-progress{margin:0;font-size:.85rem;color:var(--muted)}
.tracker-progress strong{font-family:"Playfair Display",serif;font-size:1.3rem;color:var(--terra)}
.linkish{background:none!important;color:var(--indigo,#3a4f99)!important;text-decoration:underline;text-underline-offset:3px;padding:0!important;font-size:.85rem!important}
.tp-save{margin:6px 0 14px}
.tp-week{margin:0 0 16px;break-inside:avoid}
@media print{
  @page{size:letter;margin:0.55in}
  html.print-tracker body>*:not(#print-root){display:none!important}
  html.print-tracker body{background:#fff}
  #print-root .tracker{border:none;margin:0;background:#fff}
  #print-root .tracker-bar{display:none}
  #print-root .tracker-page{padding:0}
  #print-root .tp-save{display:none}
  #print-root textarea{border:none;border-bottom:1px solid #d8ccb4;border-radius:0;min-height:70px}
  #print-root .tp-second{border-top:none;break-before:page;page-break-before:always}
  .box,.tp-num{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}
.note{margin-top:40px;padding:26px 28px;border-top:3px solid var(--gold);background:var(--panel);border-radius:4px 4px 12px 12px}
.note .label{font-family:"DM Sans",sans-serif;font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin:0 0 .6em}
.note p{font-size:1.08rem;line-height:1.65;margin:0}
.note .sig{font-family:"Playfair Display",serif;font-style:italic;font-size:1.4rem;margin:.6em 0 .9em}
.note-link{display:inline-block;font-family:"DM Sans",sans-serif;font-size:.88rem;font-weight:500;color:#fff;background:var(--terra);border-radius:999px;padding:10px 18px;text-decoration:none}
.note-link:hover{background:#a84a2f}
.toc{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--bg) 94%,transparent);backdrop-filter:blur(6px);border-bottom:1px solid var(--line);margin:0 -16px;padding:0 16px}
.toc-track{display:flex;gap:22px;overflow-x:auto;scrollbar-width:none;padding:10px 0 8px;scroll-behavior:smooth}
.toc-track::-webkit-scrollbar{display:none}
.toc-group{flex:none;display:flex;flex-direction:column;gap:4px}
.toc-part{font-family:"DM Sans",sans-serif;font-size:.62rem;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);white-space:nowrap}
.toc-items{display:flex;gap:6px}
.toc a{flex:none;display:inline-flex;align-items:center;gap:6px;font-family:"DM Sans",sans-serif;font-size:.8rem;color:var(--muted);text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:5px 11px;white-space:nowrap;transition:background .15s,color .15s,border-color .15s}
.toc a:hover{border-color:var(--gold);color:var(--ink)}
.toc a .tn{font-family:"Playfair Display",serif;font-size:.72rem;color:var(--terra)}
.toc a.on{background:var(--ink);border-color:var(--ink);color:var(--bg)}
.toc a.on .tn{color:var(--gold)}
.toc a.w-done::after{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:var(--gold)}
.chapter{scroll-margin-top:72px}
@media print{.toc{display:none}}
.thread{font-family:"Fraunces",serif;font-style:italic;font-size:clamp(1.15rem,2.4vw,1.4rem);line-height:1.6;max-width:640px;margin:1.4em auto 0;color:var(--muted)}
.chip.both i{background:linear-gradient(90deg,#111 50%,#c0392b 50%)}
.primer{margin:40px auto 0;max-width:1180px}
.primer>summary{cursor:pointer;list-style:none;text-align:center;font-family:"Playfair Display",serif;font-style:italic;font-size:clamp(1.3rem,3vw,1.7rem);padding:22px 16px;border:1px solid var(--gold);border-radius:999px;max-width:560px;margin:0 auto}
.primer>summary::-webkit-details-marker{display:none}
.primer>summary small{display:block;font-family:"DM Sans",sans-serif;font-style:normal;font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:var(--terra);margin-top:6px}
.cards{display:grid;grid-template-columns:1fr;gap:18px;margin-top:32px}
.card{background:var(--panel);border-radius:10px;padding:24px 26px;font-family:"DM Sans",sans-serif;font-size:15.5px;line-height:1.65;color:var(--muted)}
.card h3{font-family:"Playfair Display",serif;font-weight:700;font-size:1.35rem;color:var(--ink);margin:0 0 .5em;line-height:1.2}
.card p{margin:0}
.card .graph{margin:16px 0 0}
@media (min-width:760px){.cards{grid-template-columns:1fr 1fr}.card.wide{grid-row:span 2}}
@media (min-width:960px){
  .chapter{grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:64px;align-items:start;min-height:80vh;padding:80px 0}
  .voice{position:sticky;top:40px}
  .chart{background:var(--panel);border-radius:10px;padding:28px 30px}
  .chart>summary{pointer-events:none;border-top:none;padding-top:0}
  .chart>summary::after{content:""}
  .solo{grid-template-columns:1fr;min-height:auto}
}

.topbar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 0;font-family:"DM Sans",sans-serif}
.brand{font-size:.68rem;font-weight:500;letter-spacing:.22em;text-transform:uppercase;color:var(--soft);text-decoration:none}
.pdf-btn{font-family:"DM Sans",sans-serif;font-size:.72rem;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:#fff;background:var(--terra);border:none;border-radius:999px;padding:9px 16px;cursor:pointer}
.pdf-btn:hover{background:#a84a2f}
.pdf-btns{display:flex;align-items:center;gap:14px}
.write-pdf{border:0;cursor:pointer;font-family:"DM Sans",sans-serif}
/* "PDF to write in" (5 Dec 2026): a 3:4 page (fits reMarkable 2, Paper Pro and most tablets),
   each chapter on a fresh page, ruled lines under every question. The page size is set by
   printToWrite() so the ordinary Download PDF stays on letter paper. */
@media print{
  html.print-write{font-size:13px}
  html.print-write body{font-size:11.5pt;line-height:1.55}
  html.print-write .cover{padding:22vh 0 10vh}
  html.print-write .part{padding:18vh 0 0}
  html.print-write .chapter{break-before:page;border-top:none;padding-top:0}
  html.print-write .graph svg{max-width:2.3in!important}
  html.print-write .weave{break-before:page}
  html.print-write .weave-tools,html.print-write .weave-state,html.print-write .weave-save,html.print-write .wi-private,html.print-write .weave .cw,html.print-write .sl-bring,html.print-write .write-pdf{display:none!important}
  html.print-write .write .w-print{display:block}
  html.print-write .write .w-print::after{content:"";display:block;height:2.6in;margin-top:.12in;background-image:repeating-linear-gradient(to bottom,transparent 0,transparent .32in,#cfc5b6 .32in,#cfc5b6 calc(.32in + .7pt));-webkit-print-color-adjust:exact;print-color-adjust:exact}
  html.print-write .cards{grid-template-columns:1fr!important;gap:14px}
  html.print-write .primer>summary{border:none;padding:0 0 12px;font-size:1.5rem}
  html.print-write .chart{break-before:page;margin-top:0}
  html.print-write .chart>summary{break-after:avoid}
  html.print-write .chapter>.voice>.prompt{break-before:page;break-inside:auto}
  html.print-write .chapter>.voice>.prompt .write .w-print::after{height:5.4in}
  html.print-write .sphere .write .w-print::after{height:1.6in}
  html.print-write .weave .write .w-print::after{height:5.6in}
  html.print-write .tracker textarea{min-height:1.3in;border:none;border-radius:0;background-color:transparent;background-image:repeating-linear-gradient(to bottom,transparent 0,transparent .32in,#cfc5b6 .32in,#cfc5b6 calc(.32in + .7pt));-webkit-print-color-adjust:exact;print-color-adjust:exact}
}
.cover .who{font-family:"Playfair Display",serif;font-weight:600;font-size:clamp(1.2rem,3vw,1.6rem);letter-spacing:.01em;text-transform:none;color:var(--muted);margin:.2em 0 .6em}
.rename{font-family:"DM Sans",sans-serif;font-size:.78rem;color:var(--soft);margin-top:10px}
.rename summary{cursor:pointer}
.rename form{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}
.rename input{font:inherit;border:1px solid var(--line);border-radius:6px;padding:7px 10px;background:#fff;color:#1a1410}
.rename button{font:inherit;font-weight:500;color:#fff;background:var(--terra);border:none;border-radius:6px;padding:7px 14px;cursor:pointer}
.save-state{font-size:.75rem;color:var(--soft);margin:0}
@media print{
  html:not(.print-tracker) .topbar,html:not(.print-tracker) .rename,html:not(.print-tracker) .tracker-bar,html:not(.print-tracker) .tp-save,html:not(.print-tracker) .primer>summary small{display:none!important}
  html:not(.print-tracker) body{background:#fff}
  html:not(.print-tracker) .wrap{padding-bottom:0}
  html:not(.print-tracker) .cover{min-height:auto;padding:30vh 0 20vh;break-after:page}
  html:not(.print-tracker) .part{min-height:auto;break-before:page;padding:30vh 0 0}
  html:not(.print-tracker) .chapter{display:block;min-height:0;padding:28px 0 8px;border-top:1px solid #e3dccf}
  html:not(.print-tracker) .chapter h2,html:not(.print-tracker) .chapter .num{break-after:avoid;break-inside:avoid}
  html:not(.print-tracker) .graph,html:not(.print-tracker) .card,html:not(.print-tracker) .glance,html:not(.print-tracker) .whatis,html:not(.print-tracker) .mirror,html:not(.print-tracker) .tp-practice,html:not(.print-tracker) .tp-week,html:not(.print-tracker) .chart p{break-inside:avoid}
  html:not(.print-tracker) .chart>summary{border:none;padding:0 0 6px}
  html:not(.print-tracker) .chart>summary::after{content:""}
  html:not(.print-tracker) .graph{padding:8px;margin:6px 0 14px}
  html:not(.print-tracker) .primer{break-after:page}
  html:not(.print-tracker) .tracker{break-before:page}
  html:not(.print-tracker) .voice{position:static}
  html:not(.print-tracker) .chart{background:none;padding:0;margin-top:18px}
  html:not(.print-tracker) .graph svg{max-width:250px!important;margin:0 auto}
  html:not(.print-tracker) .sphere,html:not(.print-tracker) .practice,html:not(.print-tracker) .note,html:not(.print-tracker) .prompt{break-inside:avoid}
  .chip i,.gk,.practice-num,.tp-num,.note-link{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}
`;

const READING_SCRIPT = `var CFG={};try{CFG=JSON.parse(document.getElementById("tracker-config").textContent||"{}")}catch(e){}
var TRACK_KEY="mythograph-tracker-v1"+(CFG.token?":"+CFG.token.slice(0,12):"");
function localState(){try{return JSON.parse(localStorage.getItem(TRACK_KEY)||"{}")}catch(e){return {}}}
function collect(){var st={};document.querySelectorAll("#tracker [data-k]").forEach(function(el){var v=el.type==="checkbox"?el.checked:el.value;if(v!==false&&v!=="")st[el.dataset.k]=v;});return st;}
var saveTimer=null,saveMsg=null;
function setSaveMsg(t){if(!saveMsg)saveMsg=document.querySelector("#tracker [data-save-state]");if(saveMsg)saveMsg.textContent=t;}
function pushToServer(st){if(!CFG.saveUrl||!CFG.token)return;setSaveMsg("Saving…");fetch(CFG.saveUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:CFG.token,state:st})}).then(function(r){setSaveMsg(r.ok?"Saved":"Saved on this device");}).catch(function(){setSaveMsg("Saved on this device");});}
function saveTracker(){var st=collect();try{localStorage.setItem(TRACK_KEY,JSON.stringify(st))}catch(e){}updateProgress();clearTimeout(saveTimer);saveTimer=setTimeout(function(){pushToServer(st);},700);}
function updateProgress(){var n=document.querySelectorAll('#tracker input[type="checkbox"]:checked').length;var p=document.querySelector("#tracker [data-progress]");if(p)p.textContent=n;}
function initTracker(){var server=CFG.initial||{};var st=Object.keys(server).length?server:localState();document.querySelectorAll("#tracker [data-k]").forEach(function(el){var v=st[el.dataset.k];if(v!==undefined){if(el.type==="checkbox")el.checked=!!v;else el.value=v;}el.addEventListener(el.tagName==="TEXTAREA"||el.type==="number"||el.type==="date"?"input":"change",saveTracker);});updateProgress();if(!Object.keys(server).length&&Object.keys(st).length)pushToServer(st);}
document.addEventListener("DOMContentLoaded",initTracker);
document.addEventListener("DOMContentLoaded",function(){try{var links={};document.querySelectorAll(".toc a[data-ch]").forEach(function(a){links[a.dataset.ch]=a;});var current=null;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var a=links[e.target.id];if(a&&a!==current){if(current)current.classList.remove("on");a.classList.add("on");current=a;var tr=a.closest(".toc-track");if(tr){var l=a.offsetLeft-tr.clientWidth/2+a.clientWidth/2;tr.scrollTo({left:l,behavior:"smooth"});}}}});},{rootMargin:"-40% 0px -55% 0px"});document.querySelectorAll("article.chapter[id]").forEach(function(el){io.observe(el);});}catch(e){}});
function printTracker(){var h=document.documentElement;var src=document.getElementById("tracker");if(!src)return;var root=document.createElement("div");root.id="print-root";var copy=src.cloneNode(true);var a=src.querySelectorAll("[data-k]"),b=copy.querySelectorAll("[data-k]");a.forEach(function(el,i){if(el.type==="checkbox")b[i].checked=el.checked;else b[i].value=el.value;});copy.removeAttribute("id");root.appendChild(copy);document.body.appendChild(root);h.classList.add("print-tracker");var done=function(){h.classList.remove("print-tracker");root.remove();window.removeEventListener("afterprint",done);};window.addEventListener("afterprint",done);window.print();}
function printToWrite(){var h=document.documentElement;h.classList.add("print-write");var s=document.createElement("style");s.textContent="@media print{@page{size:6in 8in;margin:.5in .55in .6in}@page{@bottom-center{content:counter(page);font-family:DM Sans,sans-serif;font-size:8pt;color:#8a8178}}}";document.head.appendChild(s);var done=function(){h.classList.remove("print-write");s.remove();window.removeEventListener("afterprint",done);};window.addEventListener("afterprint",done);printReading();}
function printReading(){fillWritingForPrint();var opened=[];document.querySelectorAll("details").forEach(function(d){if(!d.open&&!d.classList.contains("rename")){d.open=true;opened.push(d);}});var done=function(){opened.forEach(function(d){d.open=false;});window.removeEventListener("afterprint",done);};window.addEventListener("afterprint",done);window.print();}
(function(){try{var wide=window.matchMedia("(min-width:960px)");var set=function(){document.querySelectorAll("details.chart").forEach(function(d){if(wide.matches)d.open=true;});};set();wide.addEventListener("change",set);}catch(e){}})();
var WCFG={};try{WCFG=JSON.parse(document.getElementById("writing-config").textContent||"{}")}catch(e){}
function fillWritingForPrint(){document.querySelectorAll(".write").forEach(function(w){var t=w.querySelector("textarea"),p=w.querySelector(".w-print");if(!t||!p)return;p.textContent="";if(t.value.trim()){t.value.split(/\\n\\s*\\n/).forEach(function(par){var el=document.createElement("p");el.textContent=par;p.appendChild(el);});}});}
window.addEventListener("beforeprint",fillWritingForPrint);
function markWritten(box,has){var ch=box.closest(".chapter");if(!ch)return;if(!has)ch.querySelectorAll(".write textarea").forEach(function(t){if(t.value.trim())has=true;});var a=document.querySelector('.toc a[data-ch="'+ch.id+'"]');if(!a)return;a.classList.toggle("w-done",!!has);var t=a.getAttribute("title")||"";t=t.replace(/ · written in$/,"");a.setAttribute("title",has?t+" · written in":t);if(has)a.setAttribute("aria-label",t+", written in");else a.removeAttribute("aria-label");}
function showAll(sel){document.querySelectorAll(sel).forEach(function(el){el.hidden=false;});}
function initWriting(){if(!WCFG.token)return;var tok=WCFG.token;
fetch("/api/writer?token="+encodeURIComponent(tok),{credentials:"same-origin"}).then(function(r){return r.json();}).then(function(w){
if(!w.signedIn){showAll(".wi-out");showAll(".w-signin");return;}
if(w.state==="someone-else"){showAll(".wi-other");return;}
var who=document.querySelector(".wi-in");if(who){who.textContent=w.firstName?"Writing as "+w.firstName+".":"You're signed in.";who.hidden=false;}
var resets=[],inflight=[];initDelete(tok,resets,inflight);initWeave(inflight);
return fetch("/api/writing?token="+encodeURIComponent(tok),{credentials:"same-origin"}).then(function(r){return r.ok?r.json():{writing:{}};}).then(function(d){
var saved=(d&&d.writing)||{};
document.querySelectorAll(".write").forEach(function(box){var key=box.dataset.w,ta=box.querySelector("textarea"),st=box.querySelector(".w-state"),timer=null,last=saved[key]||"";
ta.value=last;box.querySelector(".w-box").hidden=false;markWritten(box,last.trim());
function save(){var text=ta.value;if(text===last)return;st.textContent="Saving…";var p=fetch("/api/writing",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:tok,key:key,text:text})}).then(function(r){if(r.ok){last=text;st.textContent="Saved";markWritten(box,text.trim());}else if(r.status===401){st.textContent="You've been signed out. Your words are still here; sign in again to keep them.";}else{st.textContent="Couldn't save just now. Your words are still here; I'll try again.";timer=setTimeout(save,5000);}}).catch(function(){st.textContent="Couldn't save just now. Your words are still here; I'll try again.";timer=setTimeout(save,5000);});inflight.push(p);}
resets.push(function(){clearTimeout(timer);last="";ta.value="";st.textContent="";markWritten(box,false);});
ta.addEventListener("input",function(){st.textContent="";clearTimeout(timer);timer=setTimeout(save,1000);});
ta.addEventListener("blur",function(){clearTimeout(timer);save();});});});
}).catch(function(){});}
function initDelete(tok,resets,inflight){var d=document.querySelector(".wi-delete");if(!d)return;d.hidden=false;var btn=d.querySelector(".wi-del-btn"),st=d.querySelector(".wi-del-state"),done=document.querySelector(".wi-deleted");
btn.addEventListener("click",function(){btn.disabled=true;st.textContent="Deleting…";Promise.all(inflight.map(function(p){return p.catch(function(){});})).then(function(){return fetch("/api/writing?token="+encodeURIComponent(tok),{method:"DELETE",credentials:"same-origin"});}).then(function(r){if(!r.ok)throw 0;resets.forEach(function(f){f();});d.open=false;st.textContent="";btn.disabled=false;if(done)done.hidden=false;}).catch(function(){btn.disabled=false;st.textContent="Couldn't delete just now. Please try again.";});});
document.addEventListener("input",function(e){if(done&&e.target&&e.target.closest&&e.target.closest(".write"))done.hidden=true;});}
function initWeave(inflight){var tools=document.querySelector(".weave-tools");if(!tools)return;tools.hidden=false;var st=document.querySelector(".weave-state");var wta=document.querySelector('.write[data-w="weave"] textarea');if(!wta)return;
function put(words,doneMsg){if(!words.trim()){st.textContent="Nothing written yet. Write under a few questions first, then come back.";return;}if(wta.value.trim()){if(!window.confirm("Your story already has words in it. Add these below what's there?"))return;wta.value=wta.value.replace(/\\s+$/,"")+"\\n\\n"+words;}else wta.value=words;wta.dispatchEvent(new Event("input"));st.textContent=doneMsg;wta.focus();}
initChartCheck(wta);initStorySave(wta);initBringIn(wta,inflight||[]);
tools.querySelector('[data-weave="gather"]').addEventListener("click",function(){var parts=[];document.querySelectorAll(".write textarea").forEach(function(t){if(t!==wta&&t.value.trim())parts.push(t.value.trim());});put(parts.join("\\n\\n"),"Your answers are in. Now make them one story.");});
tools.querySelector('[data-weave="start"]').addEventListener("click",function(){put(WCFG.startWords||"","Your reading's words are in. Rewrite them until they're yours.");});}
var STORY_TITLE="My journey, in my own words";
function storyParas(text){return text.replace(/\\r/g,"").split(/\\n\\s*\\n/).map(function(x){return x.trim();}).filter(Boolean);}
function initStorySave(wta){var box=document.querySelector(".weave-save");if(!box)return;box.hidden=false;var st=box.querySelector(".ws-state");
function empty(){if(wta.value.trim())return false;st.textContent="Nothing to save yet. Write your story first.";return true;}
box.querySelector('[data-weave="md"]').addEventListener("click",function(){if(empty())return;st.textContent="";var md="# "+STORY_TITLE+"\\n\\n"+(WCFG.storyName?"_"+WCFG.storyName+"_\\n\\n":"")+storyParas(wta.value).join("\\n\\n")+"\\n";var url=URL.createObjectURL(new Blob([md],{type:"text/markdown;charset=utf-8"}));var a=document.createElement("a");a.href=url;a.download="my-journey.md";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1000);});
box.querySelector('[data-weave="pdf"]').addEventListener("click",function(){if(empty())return;st.textContent="";var h=document.documentElement;var root=document.createElement("div");root.id="print-root";var doc=document.createElement("div");doc.className="story-print";var t=document.createElement("h1");t.textContent=STORY_TITLE;doc.appendChild(t);if(WCFG.storyName){var n=document.createElement("p");n.className="sp-name";n.textContent=WCFG.storyName;doc.appendChild(n);}storyParas(wta.value).forEach(function(par){var el=document.createElement("p");el.textContent=par;doc.appendChild(el);});root.appendChild(doc);document.body.appendChild(root);h.classList.add("print-tracker");var done=function(){h.classList.remove("print-tracker");root.remove();window.removeEventListener("afterprint",done);};window.addEventListener("afterprint",done);window.print();});}
function initBringIn(wta,inflight){var box=document.querySelector(".sl-bring");if(!box||!WCFG.token)return;var tok=WCFG.token,btn=box.querySelector('[data-weave="sl"]'),st=box.querySelector(".sl-state");
fetch("/api/bring-in?token="+encodeURIComponent(tok),{credentials:"same-origin"}).then(function(r){return r.ok?r.json():{show:false};}).then(function(d){if(d&&d.show)box.hidden=false;}).catch(function(){});
function say(t,href){st.textContent=t;if(href){st.appendChild(document.createTextNode(" "));var a=document.createElement("a");a.href=href;a.target="_blank";a.rel="noopener";a.textContent="Open Story Loom ↗";st.appendChild(a);}}
btn.addEventListener("click",function(){if(!wta.value.trim()){say("There's no story to bring in yet.");return;}btn.disabled=true;say("Bringing it in…");wta.blur();setTimeout(function(){Promise.all(inflight.map(function(p){return p.catch(function(){});})).then(function(){return fetch("/api/bring-in",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:tok})});}).then(function(r){return r.json().catch(function(){return {};}).then(function(d){btn.disabled=false;
if(r.ok&&d.url){say(d.updated?"Your story in Wander is updated.":"Your story is in Wander now, in your own words.",d.url);return;}
if(r.status===422&&d.words&&d.words.length){say("A few chart words are still in your story: "+d.words.join(", ")+". Put them in your own words above, then bring it in again.");return;}
if(r.status===401){say("You've been signed out. Sign in again, then bring it in.");return;}
if(r.status===403&&d.error==="no-story-loom"){say("Bringing it in needs Story Loom on your Mythograph account.");return;}
say("Couldn't bring it in just now. Your story is safe here; try again in a moment.");});}).catch(function(){btn.disabled=false;say("Couldn't bring it in just now. Your story is safe here; try again in a moment.");});},60);});}
function chartHits(text){var hits=[];(WCFG.chartWords||[]).forEach(function(p){var re;try{re=new RegExp(p.source,p.flags.indexOf("g")<0?p.flags+"g":p.flags);}catch(e){return;}var m;while((m=re.exec(text))){if(!m[0]){re.lastIndex++;continue;}hits.push([m.index,m.index+m[0].length]);}});hits.sort(function(a,b){return a[0]-b[0]||b[1]-a[1];});var out=[];hits.forEach(function(h){var l=out[out.length-1];if(l&&h[0]<l[1])l[1]=Math.max(l[1],h[1]);else out.push([h[0],h[1]]);});return out;}
function initChartCheck(wta){var box=document.querySelector(".weave .cw");if(!box||!(WCFG.chartWords||[]).length)return;var none=box.querySelector(".cw-none"),some=box.querySelector(".cw-some"),list=box.querySelector(".cw-list"),t=null;
function run(){var text=wta.value;if(!text.trim()){box.hidden=true;return;}box.hidden=false;var hits=chartHits(text);none.hidden=hits.length>0;some.hidden=!hits.length;list.textContent="";hits.slice(0,40).forEach(function(h){var b=document.createElement("button");b.type="button";b.className="cw-word";b.textContent=text.slice(h[0],h[1]);b.addEventListener("click",function(){wta.focus();wta.setSelectionRange(h[0],h[1]);var before=wta.value.slice(0,h[0]).split("\\n").length;var lh=parseFloat(getComputedStyle(wta).lineHeight)||24;wta.scrollTop=Math.max(0,(before-3)*lh);});list.appendChild(b);});}
wta.addEventListener("input",function(){clearTimeout(t);t=setTimeout(run,400);});run();}
document.addEventListener("DOMContentLoaded",initWriting);`;
