// Cosmic Core — writing questions shaped by the sign of a planet (Life
// Questions reading, slice 7, 4 Dec 2026). One question per sign, in first
// person, with no sign or chart words in it: the sign is named only inside
// "What your chart shows" (Log Book, 4 Dec 2026). Drafts for Cléa's voice read.
//
// Adapted for a life reading from Story Loom's placement prompts, which ask
// about work. Signs in zodiac order, Aries first.

export const SIGN_NAMES = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

export type SignPlanet = "venus" | "mars";

/** What I love and value, and how I love. */
const VENUS: string[] = [
  "What do I fall for fast? What happens to my love once the first spark settles?",
  "What do I love that I can touch, taste or keep? How much room do I give it in an ordinary week?",
  "Which conversations make me feel most alive? Who do I love talking with, and why?",
  "Who do I love by looking after them? Who looks after me, and do I let them?",
  "What do I make or give with my whole heart? Who do I most hope will notice?",
  "What small, careful things do I do for the people I love? Do they know that's how I love?",
  "Where do I need things to be fair and graceful? What feels ugly to me in how people treat each other?",
  "Who are the few people I'd go to any depth for? What does it take for someone to get that close?",
  "What do I value that I've never had to explain to anyone? Where do I need room to roam, even in love?",
  "What do I respect enough to give years to? How do I show love through what I build and keep going?",
  "Who feels like my kind of people? What do we share that most people don't?",
  "What moves me so much I can't explain it? Where do I lose my own edges when I love?",
];

/** How I go after what I want, and what I do with anger. */
const MARS: string[] = [
  "How fast does my anger come, and how fast does it go? What do I go after before I've thought it through?",
  "What do I want that I'll wait years for? What happens in me when someone tries to rush me?",
  "When I want something, do I ask for it plainly or talk around it? What do my words do when I'm angry?",
  "What would I fight to protect? When I'm hurt, do I go after it or go quiet?",
  "What do I want so much I'm almost embarrassed to say it? How do I act when my pride is hurt?",
  "Where does my effort go into getting the details right? When I'm angry, does it turn into criticism, of others or of me?",
  "How do I ask for what I want without risking the relationship? What do I swallow to keep the peace?",
  "What do I want so deeply I rarely say it out loud? What do I do with anger I can't show?",
  "What cause would I go all in for? What happens to my drive when I can't see the point?",
  "What am I climbing toward, one step at a time? When did I learn I had to earn every rest?",
  "What would I fight for if it were for the people I care about? What do I do when I'm told to fit in?",
  "How do I move toward what I want without forcing it? Where does my anger go when I don't let it out?",
];

export const SIGN_QUESTIONS: Record<SignPlanet, string[]> = { venus: VENUS, mars: MARS };

/** A small example under each question, in sign order, so a reader sees how ordinary an answer can be. */
export const SIGN_EXAMPLES: Record<SignPlanet, string[]> = {
  venus: [
    "For instance: I fall for new projects in a weekend, and I'm learning to stay once the excitement wears off.",
    "For instance: fresh bread and my grandmother's quilt. I only let myself enjoy them on holidays.",
    "For instance: late-night talks with my sister, when one idea leads to five others.",
    "For instance: I cook for everyone when they're sick. When I'm sick, I tell no one.",
    "For instance: I spent a month on my friend's wedding speech. I wanted her to feel how much I love her.",
    "For instance: I remember how everyone takes their coffee. Nobody has ever mentioned it.",
    "For instance: I can't stand watching someone get talked over at the table. I always find a way to bring them back in.",
    "For instance: there are three people I'd call at 3am, and it took years for each of them to get there.",
    "For instance: I love travelling alone, and I've never felt I needed a reason for it.",
    "For instance: I've kept the same garden for twelve years. Tending it is how I love the place I live.",
    "For instance: the people at my volunteer shift. We're all a bit odd, and we all care about the same river.",
    "For instance: certain songs make me cry, and I can't say why. In love I sometimes forget what I want.",
  ],
  mars: [
    "For instance: I snap fast and forget it by lunch. I signed up for a marathon the same day I heard about it.",
    "For instance: I saved for a piano for six years. When my boss sets a sudden deadline, I dig my heels in.",
    "For instance: I hint that I'd like a raise instead of asking. When I'm angry, I get sarcastic.",
    "For instance: I'd stand up to anyone who was unkind to my kids. When I'm hurt myself, I go quiet for days.",
    "For instance: I want to sing on a real stage. When nobody thanks me, I sulk.",
    "For instance: I'll redo a whole spreadsheet so it's right. When I'm angry, I mostly turn it on myself.",
    "For instance: I tell my partner I don't mind where we eat, then feel resentful all evening.",
    "For instance: I want to write a book and haven't told anyone. When I'm angry, I go very still.",
    "For instance: I'd march for clean water any day. In a job that feels pointless, I can barely get out of bed.",
    "For instance: I'm two years into a five-year plan to open a bakery. I learned early that rest had to be earned.",
    "For instance: I'll speak up for my neighbours at a council meeting, and almost never for myself. Being told to fit in makes me dig in.",
    "For instance: the best things in my life came when I stopped pushing. When I don't let my anger out, it turns into tiredness.",
  ],
};

/** Which chapter each planet's question sits in. */
export const SIGN_CHAPTERS: Record<SignPlanet, string> = {
  venus: "HOW DOES WHAT I CARRY COME OUT",
  mars: "WHERE AM I MOST TENDER",
};

export const SIGN_PLANET_NAMES: Record<SignPlanet, string> = { venus: "Venus", mars: "Mars" };

/** The sign (0 = Aries) of an ecliptic longitude in degrees. */
export function signIndex(longitude: number): number {
  return Math.floor((((longitude % 360) + 360) % 360) / 30);
}

/** The writing key a sign question's answer is saved under. */
export function signWritingKey(planet: SignPlanet): string {
  return `sign:${planet}`;
}
