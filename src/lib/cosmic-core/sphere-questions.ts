// Cosmic Core — writing questions for each Gene Keys sphere (Life Questions
// reading, slice 6, 4 Dec 2026). Ported from Story Loom's sphere prompts and
// turned into the reading's first person. Drafts for Cléa's voice read.
//
// Keyed `${sequence}.${lineKey}`, since Purpose sits in two sequences and
// asks something different in each, and the Pearl's Vocation reads the Core
// gate with its own lines.

export const SPHERE_QUESTIONS: Record<string, string> = {
  "activation.lifesWork": "What work keeps calling me back, through every chapter of my life?",
  "activation.evolution": "What challenge keeps finding me, however I rearrange my life? What has it been teaching me?",
  "activation.radiance": "When do I feel most alive in my body? What quietly drains that, day to day?",
  "activation.purpose": "When the roles fall away, what's left that feels most like me?",
  "venus.purpose": "Where do I give myself away to keep a connection? Where do I hold my ground?",
  "venus.attraction": "Who and what keeps showing up in my life? What might that pattern be saying about me?",
  "venus.iq": "What did I decide about love when I was young? Is it still making my choices?",
  "venus.eq": "When I'm hurt, what do I do first? Where did I learn to do that?",
  "venus.sq": "What did I need most as a small child? Who gives me that now, and can I give it to myself?",
  "venus.core": "What pain have I arranged my life around avoiding? What might be waiting underneath it?",
  "pearl.vocation": "What do I do so naturally that I forget it's a skill?",
  "pearl.brand": "What do people come to me for before I've told them what I do?",
  "pearl.culture": "Where does my work flourish: with which people, in which rooms? Where does it shrink?",
  "pearl.pearl": "What could I give freely that would keep coming back to me, and to others?",
};

/** A small example under a question, so a reader sees how subtle an answer can be. */
export const SPHERE_EXAMPLES: Record<string, string> = {
  "activation.lifesWork": "For instance: I work as an accountant, though I dreamed of acting as a kid, and the part of my week I still look forward to is presenting to my team.",
};

/** A second question shaped by the sphere's Gene Key, from its shadow and gift. */
export function sphereKeyQuestion(shadow: string, gift: string): string {
  return `Where does ${shadow.toLowerCase()} show up in this part of my life? What does ${gift.toLowerCase()} look like for me on an ordinary day?`;
}

/** The writing key a sphere's answer is saved under. */
export function sphereWritingKey(id: string): string {
  return `sphere:${id}`;
}
