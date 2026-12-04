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

export type SignPlanet = "venus" | "mars" | "saturn" | "jupiter";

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

/** What keeps testing me: the slow teacher, the weight I carry, what I learn by living it (slice 8). */
const SATURN: string[] = [
  "Where do I wait for permission before I begin? What would I start if I trusted I was ready enough?",
  "What have I had to learn about my own worth, slowly? Where do I still hold on too tightly to feel safe?",
  "When did I start doubting my own words? What do I now know well enough to say plainly?",
  "Who did I have to grow up for too early? What would it take to let myself be looked after?",
  "Where do I hold back from being seen? What would I do if I gave myself the approval I wait for?",
  "Where does 'not good enough yet' stop me? What would good enough look like, today?",
  "Which of my relationships or promises need a firmer shape? Where do I keep the peace at my own cost?",
  "What hard thing have I carried that taught me something? What do I keep under tight control, and why?",
  "What did I once believe that let me down? What do I believe now, having lived it?",
  "When did I decide I had to hold everything together? What would I put down if I could?",
  "Where have I felt like I didn't fit? What place have I made, or could I make, where I do?",
  "Where do my dreams stay dreams? What one small, steady habit would give them a shape?",
];

/** Where my life grows and opens (slice 8). */
const JUPITER: string[] = [
  "Where does my life open up when I'm brave enough to go first? What did I start that grew bigger than I expected?",
  "What keeps growing when I tend it patiently? What do I have more of than I realise?",
  "Which conversations or curiosities keep opening new doors for me? What am I curious about right now?",
  "Where does my life grow when people feel at home with me? Who has felt like family without being family?",
  "What do I give with joy that comes back to me many times over?",
  "What skill of mine opens more doors the more I practise it? Where does doing something well bring me luck?",
  "Who have I grown with that I couldn't have grown without? Who could I grow with next?",
  "What did I go through that made me larger than before? What did it give me that I wouldn't trade?",
  "What am I learning right now that I might one day pass on? Where do I feel most hopeful?",
  "What long effort has been worth it? What would be worth giving years to next?",
  "Which group or shared hope makes me feel bigger than myself? What future do I hope to help along?",
  "Where do I trust something larger than my plans? When has letting go brought me more than holding on?",
];

export const SIGN_QUESTIONS: Record<SignPlanet, string[]> = { venus: VENUS, mars: MARS, saturn: SATURN, jupiter: JUPITER };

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
  saturn: [
    "For instance: I've wanted to run a choir for years, and I keep telling myself I need more training first.",
    "For instance: I stayed in every job far too long, because leaving felt like losing the ground under me.",
    "For instance: I was teased for my accent at school, and I still rehearse phone calls before I make them.",
    "For instance: I was the one who made dinner from the age of ten. I still find it hard to let anyone cook for me.",
    "For instance: I paint every weekend and have never shown anyone. I'm waiting for someone to say it's good enough.",
    "For instance: I've rewritten my CV eleven times and still haven't sent it.",
    "For instance: I lend my brother money every few months, and we've never once talked about it.",
    "For instance: I nursed my dad through his last year. Since then I don't let anyone see me cry.",
    "For instance: I believed hard work always pays off. Now I believe in rest as much as effort.",
    "For instance: I've been the sensible one in my family since I was a teenager. I'd like to stop being everyone's backup plan.",
    "For instance: I never fit in at school, and now I run a monthly board-game night where nobody has to.",
    "For instance: I've imagined a little garden café for years. Ten minutes a day writing about it would make it real enough to plan.",
  ],
  jupiter: [
    "For instance: I started a walking group with two neighbours. Now there are thirty of us.",
    "For instance: my savings, my sourdough starter and my friendships all grew the same way, a little at a time.",
    "For instance: a chat in a train queue led to my last two jobs. Right now I can't stop reading about bees.",
    "For instance: my kitchen table is where friends end up at midnight. My old neighbour felt more like a grandmother than my own.",
    "For instance: I throw a birthday party for anyone who'd otherwise not have one. People still talk about them years later.",
    "For instance: I'm the one who can fix the printer. It's how I met half the people I now love at work.",
    "For instance: my best friend and I learned to swim at forty, together.",
    "For instance: my divorce. It gave me a life I chose myself.",
    "For instance: I'm learning Spanish to talk with my mother-in-law. One day I'd like to teach it to my kids.",
    "For instance: ten years of night classes to become a nurse. Next, I'd like to give some years to our town's hospice.",
    "For instance: our community garden. I hope my street is greener in ten years because of it.",
    "For instance: I stopped hunting for the perfect job and said yes to a friend's odd offer. It's the best work I've done.",
  ],
};

/** Which chapter each planet's question sits in. */
export const SIGN_CHAPTERS: Record<SignPlanet, string> = {
  venus: "HOW DOES WHAT I CARRY COME OUT",
  mars: "WHERE AM I MOST TENDER",
  saturn: "WHAT KEEPS TESTING ME",
  jupiter: "WHAT KEEPS TESTING ME",
};

export const SIGN_PLANET_NAMES: Record<SignPlanet, string> = { venus: "Venus", mars: "Mars", saturn: "Saturn", jupiter: "Jupiter" };

/** The sign (0 = Aries) of an ecliptic longitude in degrees. */
export function signIndex(longitude: number): number {
  return Math.floor((((longitude % 360) + 360) % 360) / 30);
}

/** The writing key a sign question's answer is saved under. */
export function signWritingKey(planet: SignPlanet): string {
  return `sign:${planet}`;
}
