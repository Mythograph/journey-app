// Cosmic Core — writing questions for each Gene Keys sphere (Life Questions
// reading, slice 6, 4 Dec 2026). Ported from Story Loom's sphere prompts and
// turned into the reading's first person. Checked against Gene Keys sphere
// meanings and revised with Cléa, 4 Dec 2026 (Life's Work, IQ, Vocation, Pearl).
//
// Keyed `${sequence}.${lineKey}`, since Purpose sits in two sequences and
// asks something different in each, and the Pearl's Vocation reads the Core
// gate with its own lines.

export const SPHERE_QUESTIONS: Record<string, string> = {
  "activation.lifesWork": "What do I bring to whatever I'm doing, the thing that shows up whether it's my job or not?",
  "activation.evolution": "What challenge keeps finding me, however I rearrange my life? What has it been teaching me?",
  "activation.radiance": "When do I feel most alive in my body? What quietly drains that, day to day?",
  "activation.purpose": "When the roles fall away, what's left that feels most like me?",
  "venus.purpose": "Where do I give myself away to keep a connection? Where do I hold my ground?",
  "venus.attraction": "Who and what keeps showing up in my life? What might that pattern be saying about me?",
  "venus.iq": "What did I come to believe about people and closeness as a teenager? Is that belief still making my choices?",
  "venus.eq": "When I'm hurt, what do I do first? Where did I learn to do that?",
  "venus.sq": "What did I need most as a small child? Who gives me that now, and can I give it to myself?",
  "venus.core": "What pain have I arranged my life around avoiding? What might be waiting underneath it?",
  "pearl.vocation": "What has my deepest hurt taught me to give others?",
  "pearl.brand": "What do people come to me for before I've told them what I do?",
  "pearl.culture": "Where does my work flourish: with which people, in which rooms? Where does it shrink?",
  "pearl.pearl": "What could I let go of, so what I give reaches further?",
};

/** A small example under each question, so a reader sees how subtle an answer can be. */
export const SPHERE_EXAMPLES: Record<string, string> = {
  "activation.lifesWork": "For instance: I work as an accountant, though I dreamed of acting as a kid. The part of my week I still look forward to is presenting to my team, and people tell me I make the numbers make sense.",
  "activation.evolution": "For instance: in every job I've had, I end up doing more than my share and quietly resenting it. It keeps asking me to say what I need out loud.",
  "activation.radiance": "For instance: I come alive on long walks with a friend, and I fade after a day of back-to-back calls with no real lunch.",
  "activation.purpose": "For instance: when I'm not a parent or a manager, what's left is someone who notices small things and loves making a room feel calm.",
  "venus.purpose": "For instance: I say yes to plans I don't want so no one feels let down, but I never give up my Sunday mornings alone.",
  "venus.attraction": "For instance: I keep befriending people who are in the middle of a crisis. Maybe part of me likes being needed.",
  "venus.iq": "For instance: I decided early that if I needed people too much, they'd leave.",
  "venus.eq": "For instance: when I'm hurt I go quiet and get very busy. My dad did the same when I was about ten.",
  "venus.sq": "For instance: I needed someone to sit with me when I was scared. My partner does that now, and I'm learning to do it for myself.",
  "venus.core": "For instance: I've built my whole life so I never have to depend on anyone. Underneath it might be a wish to be held.",
  "pearl.vocation": "For instance: I grew up feeling unheard, and now I'm the one who really listens when someone is struggling.",
  "pearl.brand": "For instance: before they know what I do, people ask me to help them find the right words.",
  "pearl.culture": "For instance: I do my best work in small teams where people speak plainly. In big meetings full of politics, I go quiet.",
  "pearl.pearl": "For instance: if I dropped the side projects I keep for appearances, I'd have time to teach the one thing people keep thanking me for.",
};

/** A second question shaped by the sphere's Gene Key, from its shadow and gift. */
export function sphereKeyQuestion(shadow: string, gift: string): string {
  return `Where does ${shadow.toLowerCase()} show up in this part of my life? What does ${gift.toLowerCase()} look like for me on an ordinary day?`;
}

/** The writing key a sphere's answer is saved under. */
export function sphereWritingKey(id: string): string {
  return `sphere:${id}`;
}
