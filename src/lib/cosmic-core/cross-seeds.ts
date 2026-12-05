// A seed sentence for every incarnation cross, offered in the last step of
// "Writing It Forward" ("What sentence will I carry?"). Log Book, 5 Dec 2026.
//
// One sentence per cross, written whole, with every gate of the cross as a
// beat of one small story:
//   conscious Sun      what I walk into
//   conscious Earth    what keeps me steady in it
//   unconscious Sun    } what I bring back, that others are drawn to
//   unconscious Earth  }
//
// Keyed by the conscious Sun's gate: `ra` Right Angle, `la` Left Angle, `jux`
// Juxtaposition. Left Angle and Juxtaposition share their four gates but not
// their theme, so each has its own line. Every line was checked against the
// reading's own description of that cross (cross-descriptions.ts), so the
// seed and the description say the same thing; where the cross's theme and
// the four beats pulled apart, the theme leads. Everyday words only: no gate, cross or chart words, so the line never
// trips the chart-word check if she carries it into her story.
//
// Drafts for Cléa's voice read (5 Dec 2026). 36 `ra` is her own, approved.

import type { HumanDesignProfile } from "./narrative.js";

export const CROSS_SEEDS: Record<number, { ra: string; la: string; jux: string }> = {
  25: {
    ra: "I'm here to love: my body, my own way of being, and people in all their rhythms, and to come through life's shocks with that love still whole.",
    la: "I'm here to trust that something larger has me, stay at home in my body, and speak from the inside about what it takes to be well and how much joy depends on it.",
    jux: "I'm here to trust life the way a child does, stay at home in my body, and spread the plain joy of being alive.",
  },
  17: {
    ra: "I'm here to see where things could go, name what needs to change to get there, and guide people toward a healthier, more joyful way of living, from a steady place.",
    la: "I'm here to see where things could go, name what has gone stale, and stir things up until people do something about it.",
    jux: "I'm here to say what I think, notice what's off, and offer my view so life can run a little truer and more joyfully.",
  },
  21: {
    ra: "I'm here to take charge of what's mine to look after, draw on deep know-how, and bring the friction that keeps a group honest and its leaders sharp.",
    la: "I'm here to take charge with a steady hand, draw on deep know-how, and bring many small efforts together into something big enough to be worth the ambition.",
    jux: "I'm here to take hold of a situation, bring my depth to it, and remake it into what it was meant to be.",
  },
  51: {
    ra: "I'm here to go straight to the heart of things, trust my instincts in the moment, and clear the way for people to start what they've been circling.",
    la: "I'm here to shake things loose for the people who are ready, trust my instincts about who they are, and put what I know into words that wake something in them.",
    jux: "I'm here to jolt people out of going through the motions, trusting my instincts about when, so that something in them starts moving again.",
  },
  42: {
    ra: "I'm here to see things through to the end, take in everything that surrounds them, and offer the understanding that only comes from finishing.",
    la: "I'm here to see things through, hold on to what lasts, and name the limits that give people something solid to work inside.",
    jux: "I'm here to keep going long after others stop, choose what I can truly finish, and cross the line.",
  },
  3: {
    ra: "I'm here to bring something new through its messy beginning, guided by what I care about protecting, and patiently improve the rules we live by.",
    la: "I'm here to bring something new through its messy beginning, guided by what I care about protecting, and lead people toward the better future they've been wishing for.",
    jux: "I'm here to bring change to the rules a group lives by, guided by what I care about protecting, even when change isn't welcome.",
  },
  27: {
    ra: "I'm here to take care of my people, find out what makes a life worth the risk, and carry us through whatever no one saw coming.",
    la: "I'm here to take care of people, stay steady when the ground shifts, and help us line ourselves up with what's needed next.",
    jux: "I'm here to care, for people and for everything in my keeping, and to make sure I'm cared for too.",
  },
  24: {
    ra: "I'm here to turn things over until I understand them, notice the patterns that keep repeating, and offer what I've come to understand so people can find their own way.",
    la: "I'm here to turn things over until I understand them, sense where each thing is in its coming and going, and give direction from what I see.",
    jux: "I'm here to truly understand an idea, turning it over until it's clear, and find the words that let other people hold it too.",
  },
  2: {
    ra: "I'm here to see the roads a life could take, make things only I could make, and help people find their direction among them.",
    la: "I'm here to know which way I'm going, make things only I could make, and stand for another way of doing things when the usual way has hardened.",
    jux: "I'm here to follow my own direction toward what's true, and draw the people near me along.",
  },
  23: {
    ra: "I'm here to put a new insight into plain words, trust the knowing it comes from, and say it again and again until people can take it in.",
    la: "I'm here to put what I know into plain words, trust the knowing it comes from, and keep explaining it, with a devotion that makes me a teacher.",
    jux: "I'm here to bring a new idea forward in my own words, and let people get to know me well enough to hear it.",
  },
  8: {
    ra: "I'm here to give what only I can give, put my energy where my heart is, and let my excitement catch, so others have something to follow.",
    la: "I'm here to give what only I can give, put my energy where my heart is, and keep faith through the low moods that my choices will prove themselves.",
    jux: "I'm here to take something under my wing and keep making it better, so people can see what devotion to one thing gives back.",
  },
  20: {
    ra: "I'm here to be fully in this moment, put my strength into what's in front of me, and find the feeling and closeness that make being busy worthwhile.",
    la: "I'm here to be fully in this moment, put my strength to work, and bring something of my own to my community while keeping time for myself.",
    jux: "I'm here to be fully in this moment and still stay close to my people, so others can see how to be here.",
  },
  16: {
    ra: "I'm here to bring enthusiasm and skill to finding a better way, keep my focus on what matters, and help a community plan what it wants to build.",
    la: "I'm here to bring enthusiasm and skill to what I believe in, keep my focus on it, and draw in the people who see themselves in the same picture.",
    jux: "I'm here to fix my attention on what fascinates me and keep at it, with skill and enthusiasm, until it comes to life.",
  },
  35: {
    ra: "I'm here to try what life offers, keep my own steady rhythm underneath it, and bring back what I learned so others don't have to repeat it.",
    la: "I'm here to try what life offers, keep my own steady rhythm, and be at ease with all kinds of people, strangers included.",
    jux: "I'm here to choose the experiences that are right for me, give myself to them fully, and let them be what they are.",
  },
  45: {
    ra: "I'm here to gather people and what they need, keep my word, and look after my own corner of the world with grace.",
    la: "I'm here to gather people and what they need, keep my word, and step in to set right what has gone stale, even when feelings run high.",
    jux: "I'm here to hold my people and what we share close, and learn to do it with an open hand.",
  },
  12: {
    ra: "I'm here to go out and explore what it is to be alive, bring others along, and give it form in the right words at the right time.",
    la: "I'm here to wait for the right words, carry ideas worth sharing, and speak up to teach the people who are ready to hear.",
    jux: "I'm here to say things in a way that moves people, with love carried inside the words.",
  },
  15: {
    ra: "I'm here to make room for every kind of rhythm, be fully myself, and draw people into love: for themselves, for each other, and for being alive.",
    la: "I'm here to make room for every kind of rhythm, be fully myself, and gently steer people away from what I can see will hurt them.",
    jux: "I'm here to find my own rhythm inside the extremes, and let it be as wide as it is.",
  },
  52: {
    ra: "I'm here to stay still long enough to see clearly, enjoy the work of getting things right, and be the calm place people come to for guidance.",
    la: "I'm here to stay still long enough to see clearly, and then name what isn't working for all of us and ask that it be put right.",
    jux: "I'm here to keep my stillness, see things clearly from inside it, and give good counsel when I'm asked.",
  },
  39: {
    ra: "I'm here to stir things up, stand for what's worth the fight, and create the tension that helps people find their spirit.",
    la: "I'm here to go my own way, stand for what's worth the fight, and show people the courage to follow their own instincts.",
    jux: "I'm here to stir a reaction in people, at the right moment, so that something stuck starts to move.",
  },
  53: {
    ra: "I'm here to begin things, with the ambition to see them rise, and bring the spark and instinct that get something new off the ground.",
    la: "I'm here to begin things and stay with them through every turn of the cycle: starting, growing, finishing, and starting again.",
    jux: "I'm here to get things started, size up what they'll need, and set the change in motion.",
  },
  62: {
    ra: "I'm here to find the details that matter, stay in wonder at what can't be known, and help people make sense of what they've lived and finished.",
    la: "I'm here to ask careful questions, stay in wonder at what can't be known, and look closely at the patterns until we understand how we got here.",
    jux: "I'm here to carry meaning through the details, and to find it best alongside other people.",
  },
  56: {
    ra: "I'm here to tell the story of how things could be, respect the limits that give a thing its shape, and help people picture better rules to live by.",
    la: "I'm here to tell the stories that catch people's attention, and turn it toward what's worth caring for and worth the risk.",
    jux: "I'm here to go looking for what lights me up, and tell the tale of it afterward.",
  },
  31: {
    ra: "I'm here to speak for what people need next, imagine what hasn't happened yet, and be ready to lead when the moment arrives without warning.",
    la: "I'm here to lead in a way that lets people feel safe, imagine where we could go, and guide us with what I understand about the patterns we repeat.",
    jux: "I'm here to influence how things are done, by speaking for what people need and staying with it until it's real.",
  },
  33: {
    ra: "I'm here to step back into a place of my own, remember what we've been through, and return with what it taught me, for the people who need it.",
    la: "I'm here to keep a place of my own and make it beautiful, stay sensitive to what people need, and stand for everyone's right to the same.",
    jux: "I'm here to keep a place of retreat, and show that peace begins when each person has one.",
  },
  7: {
    ra: "I'm here to guide from within the group, read where we've been, and point toward a future where each person can be fully who they are.",
    la: "I'm here to guide from within the group, listen to where we've been, and step forward ready when a moment badly needs someone to.",
    jux: "I'm here to take part in how a group finds its direction, without needing to stand at the front.",
  },
  4: {
    ra: "I'm here to look for answers, hold to the principles that keep things fair, and offer the uncommon explanation in words people can take in.",
    la: "I'm here to look for answers, hold to what's fair, and put my energy behind the changes that are solid enough to stand.",
    jux: "I'm here to see the pattern underneath things, put it into words, and let other people puzzle over it.",
  },
  29: {
    ra: "I'm here to say yes with my whole self, follow what I deeply want, and spread my excitement for what I love, within what one body can do.",
    la: "I'm here to say yes and stay with it, follow what I deeply want, and pour my strength into work I love.",
    jux: "I'm here to say yes and mean it, and keep my devotion for what I truly love.",
  },
  59: {
    ra: "I'm here to take down the walls between people, follow the feeling of what's alive, and let closeness burn down and rise again through every season of my life.",
    la: "I'm here to take down the walls between people, follow the feeling of what's alive, and bring my full attention to love, its pleasures and its pains.",
    jux: "I'm here to see where people fit together, and help closeness happen.",
  },
  40: {
    ra: "I'm here to work hard for my people and rest when I need to, keep my promises warm, and weigh what a plan will cost before we commit to it.",
    la: "I'm here to work hard for my people and rest when I need to, keep my promises warm, and know when it's time to move on toward something new.",
    jux: "I'm here to be the one who says wait, so a group can catch its breath before it leaps.",
  },
  64: {
    ra: "I'm here to sit with everything I've seen until it comes clear, keep asking good questions, and put what I work out into words people can follow.",
    la: "I'm here to sit with what I've seen until it comes clear, keep asking good questions, and take the lead with care, weighing what it will mean for everyone.",
    jux: "I'm here to notice how we live and think, sit with it until it comes clear, and tell it straight.",
  },
  47: {
    ra: "I'm here to make sense of the past, meet people with grace, and bring the fuller picture into how we live and lead now.",
    la: "I'm here to work a hard thought through until I understand it, meet people with grace, and share what I've come to see, often through art.",
    jux: "I'm here to bring forward ideas that tie the past to what's coming, heavy as they can be, and let others test them.",
  },
  6: {
    ra: "I'm here to stay with the friction until it turns into closeness, go out and feel my way through what's new, and find a piece of paradise here to share.",
    la: "I'm here to stay close to people through the friction, feel my way through what's new, and show how to live well in a body, on the ground, as myself.",
    jux: "I'm here to let my relationships bring me closer to the joy of being alive, friction and all.",
  },
  46: {
    ra: "I'm here to live fully in my body, trust that something larger has me, and show people how to love being alive.",
    la: "I'm here to live fully in my body, trust that something larger has me, and help people heal through love.",
    jux: "I'm here to be in my body, in the right place at the right time, and share my luck with the people around me.",
  },
  18: {
    ra: "I'm here to notice what isn't working, think through how it could, and help people put their lives in order, gently, so there's more joy in them.",
    la: "I'm here to notice what isn't working, think through how it could, and stir things up when that's what it takes to make them better for everyone.",
    jux: "I'm here to notice the patterns that get in the way of joy, and name them with tact and care.",
  },
  48: {
    ra: "I'm here to go deep until I truly know a thing, take charge of how it's used, and trust that my depth will be there when it's needed.",
    la: "I'm here to go deep until I truly know a thing, and wait patiently for the people and the moment that let it land.",
    jux: "I'm here to do things with real depth, and let that depth show people a better way.",
  },
  57: {
    ra: "I'm here to trust what my instincts tell me in the moment, find my nerve when life jolts me, and help people sense what's right for them now.",
    la: "I'm here to trust my instincts, put what I sense into clear words, and be someone people seek out for practical wisdom.",
    jux: "I'm here to trust what I sense about people, and say it only when it will be heard.",
  },
  32: {
    ra: "I'm here to sense what will last, see things through, and look after what's truly valuable so that we all make it.",
    la: "I'm here to sense what will last, see things through, and name the limits that any success has to respect, without letting fear run the show.",
    jux: "I'm here to protect what keeps life going, and stay steady while I do.",
  },
  50: {
    ra: "I'm here to look after the values that keep people cared for, make room for what's new, and set the rules that let a group live well together.",
    la: "I'm here to look after the values that keep people cared for, and make the case for a different way when the old one no longer fits.",
    jux: "I'm here to bring a group the order it needs, with a gentle hand that knows when to bend.",
  },
  28: {
    ra: "I'm here to find what makes the struggle worthwhile, care for the people beside me, and meet the unexpected with courage.",
    la: "I'm here to find what makes the struggle worthwhile, care for the people beside me, and show that it's possible to leave the old way for what's coming.",
    jux: "I'm here to take the risks that matter to me, and find my purpose inside them.",
  },
  44: {
    ra: "I'm here to spot the patterns that keep repeating, think them through, and guide my people with what the past has taught, so everyone has what they need.",
    la: "I'm here to spot the patterns that keep repeating, notice early when something is going wrong, and direct the work of setting it right.",
    jux: "I'm here to stay alert to what's going wrong, and raise it in a way people can hear.",
  },
  1: {
    ra: "I'm here to make what only I could make, stay absorbed in my own way of doing it, and let people find their direction in my example.",
    la: "I'm here to make what only I could make, trust the direction it comes from, and stand up to whatever tries to box that in.",
    jux: "I'm here to be different and do my own thing, and let people take from it whatever moves them.",
  },
  43: {
    ra: "I'm here to trust the insight that arrives on its own, keep finding words for it, and explain what I know until it gets across.",
    la: "I'm here to trust the insight that arrives on its own, say it plainly, and leave it with people to take up when they're ready.",
    jux: "I'm here to let the pieces fall into place all at once, and trust what I see when they do.",
  },
  14: {
    ra: "I'm here to put my energy where my heart is, give what only I can give, and spend my yes on what I truly love, so it catches on.",
    la: "I'm here to put my energy where my heart is, give what only I can give, and offer the steady ground that eases people's uncertainty.",
    jux: "I'm here to build a life that feels secure and loved, and let that be where my strength comes from.",
  },
  34: {
    ra: "I'm here to put my strength into what calls for it, stay fully in the moment, and keep busy with what makes my heart sing.",
    la: "I'm here to put my strength to work, stay fully in the moment, and learn to thrive both on my own and among my people.",
    jux: "I'm here to share my strength with people, and ask for what my heart truly wants in return.",
  },
  9: {
    ra: "I'm here to give my full attention to the details that matter, keep practicing what I love, and help my people plan what needs to get done.",
    la: "I'm here to give my full attention to one thing at a time, keep practicing what I love, and do my steadiest work from solid ground.",
    jux: "I'm here to find my focus slowly, letting the pieces settle into place on their own.",
  },
  5: {
    ra: "I'm here to keep a steady rhythm, stay open to what each experience brings, and show people how to move with the flow of life.",
    la: "I'm here to keep my own rhythm, even when it fits no one else, and stay open to what each experience brings.",
    jux: "I'm here to live by my own daily rhythms, and show how much freedom a chosen rhythm can hold.",
  },
  26: {
    ra: "I'm here to make the case for what's worth having, look after people and what they've gathered, and lead with the understanding and grace that earn their trust.",
    la: "I'm here to stand up to those in charge when they ought to be questioned, stay honest through the hard feelings, and look after what we share.",
    jux: "I'm here to win people over to what's worth believing in, and keep my word once I have.",
  },
  11: {
    ra: "I'm here to gather what life in a body teaches me, wait for the right words, and pass on why being here matters, heaviness and all.",
    la: "I'm here to gather ideas worth passing on, wait for the right words, and help make learning something everyone can reach.",
    jux: "I'm here to shape what I think about being human into ideas I can hand over.",
  },
  10: {
    ra: "I'm here to be fully myself, make room for everyone's rhythm, and live as one plain example of what loving yourself looks like.",
    la: "I'm here to be fully myself, watch closely how we live, and say, kindly, what could spare people harm before it arrives.",
    jux: "I'm here to be myself in how I do things, and offer a better way when the moment is right.",
  },
  58: {
    ra: "I'm here to take joy in life and its beauty, stay still enough to see clearly, and help make things work better for everyone.",
    la: "I'm here to bring my joy and energy to what needs improving, see clearly from stillness, and ask for something fair in return.",
    jux: "I'm here to bring my joy and energy to the work of making things better, as a partner in it.",
  },
  38: {
    ra: "I'm here to find what's worth fighting for, stir people out of what's stuck, and put my whole strength behind it.",
    la: "I'm here to stand for what's worth the fight, stir people into saying where they stand, and trust my own instincts while they do.",
    jux: "I'm here to push back, so that people have to think through what they stand for.",
  },
  54: {
    ra: "I'm here to reach for what I want to become, begin the things that take me there, and get to the point, with instinct and nerve.",
    la: "I'm here to reach for what I want to become, begin the things that take me there, and carry them through every turn until they're complete.",
    jux: "I'm here to commit to what my heart truly wants, and see it through to the end.",
  },
  61: {
    ra: "I'm here to stay in wonder at what can't be known, find the words that bring some of it into the light, and help people make room for the new.",
    la: "I'm here to stay in wonder at what can't be known, and give things names, so people can see them clearly and talk about them.",
    jux: "I'm here to keep wondering how things work, and carry our understanding a little further.",
  },
  60: {
    ra: "I'm here to work within the limits that hold things together, tell the story of what's possible inside them, and help the rules we live by change slowly and well.",
    la: "I'm here to respect the limits that hold things together, and ask the careful question before we change what has worked for a long time.",
    jux: "I'm here to keep the old ways that still hold, and offer them as an inheritance.",
  },
  41: {
    ra: "I'm here to imagine what hasn't happened yet, meet the unexpected when it finds me, and carry forward what I discover there.",
    la: "I'm here to imagine what hasn't happened yet, wait for my opening, and lead with a vision people can feel.",
    jux: "I'm here to imagine what's coming next, and read where things are heading.",
  },
  19: {
    ra: "I'm here to feel what people need, step back to remember what we've learned, and make sure everyone is fed, in body and in spirit.",
    la: "I'm here to feel what people will need further down the road, remember what we've learned, and point us toward what can last.",
    jux: "I'm here to feel deeply, and make something of it in a place that's my own.",
  },
  13: {
    ra: "I'm here to listen to what has happened, guide from within the group, and draw from the past the one piece of counsel we need now.",
    la: "I'm here to listen to people's stories, look back to give direction, and offer what I see in whatever role helps people hear it.",
    jux: "I'm here to listen, deeply, and keep safe what people trust me with.",
  },
  49: {
    ra: "I'm here to stand by the principles that keep things fair, look for better answers, and explain the change I see coming so people can take it in.",
    la: "I'm here to stand by the principles that keep things fair, and put my energy behind change that makes sure everyone is provided for.",
    jux: "I'm here to stand on principle for what's right, even when I'm ahead of my time.",
  },
  30: {
    ra: "I'm here to feel a desire all the way through, say yes and try the new thing first, and let people learn from how it goes.",
    la: "I'm here to feel a desire all the way through, stay with it, and put my strength to work in a way that brings people together.",
    jux: "I'm here to follow one deep passion as far as it goes, and rest when I have to.",
  },
  55: {
    ra: "I'm here to follow what feels alive in me, let it bring me close to people, and rise again from each low mood with something to make.",
    la: "I'm here to follow what feels alive in me, be nourished by love and good things, and let my spirit lift from there.",
    jux: "I'm here to feel my moods all the way through, and bring what I find in them forward as something beautiful.",
  },
  37: {
    ra: "I'm here to keep people close through friendship and fair promises, work hard and rest well, and make the agreements that hold a community together.",
    la: "I'm here to keep people close through friendship and fair promises, and say so when the compromise has gone too far and it's time to build again.",
    jux: "I'm here to find the fair exchange in things, so that what I give and what I get both serve the people I'm with.",
  },
  63: {
    ra: "I'm here to ask the questions that test what's true, sit with what I've seen until it comes clear, and help us understand how we got here.",
    la: "I'm here to ask the questions that test what's true, and step in to take the lead, with care, when people need protecting.",
    jux: "I'm here to doubt what hasn't been tested, so that what we build is safe to stand on.",
  },
  22: {
    ra: "I'm here to listen with grace, work hard thoughts through until I understand them, and look after my own world with the same grace.",
    la: "I'm here to listen with my full attention, work what I hear through until I understand it, and put it back into words people can use.",
    jux: "I'm here to listen so fully that people feel taken in.",
  },
  36: {
    ra: "I'm here to walk into what's raw and new, let it bring me closer to people when it could pull us apart, and come back with ideas and words that help us make sense of being human.",
    la: "I'm here to walk into what's raw and new, stay close to people through it, and show how to belong to myself and to everyone at once.",
    jux: "I'm here to feel my way through what's raw and new, and hold my love for everyone together with my need for someone close.",
  },
};

/** Which of the three crosses on this Sun gate: by the cross's name, else by profile. */
function angleOf(p: HumanDesignProfile): "ra" | "la" | "jux" {
  const name = p.incarnationCross ?? "";
  if (/right angle/i.test(name)) return "ra";
  if (/left angle/i.test(name)) return "la";
  if (/juxtaposition/i.test(name)) return "jux";
  const c = p.profileConscious, u = p.profileUnconscious;
  if (c == null) return "ra";
  if (c === 4 && u === 1) return "jux";
  return c <= 3 || (c === 4 && u === 6) ? "ra" : "la";
}

/** The seed sentence for this chart's incarnation cross, or "" when the Sun's gate isn't known. */
export function crossSeed(p: HumanDesignProfile): string {
  const seeds = p.sunConscious ? CROSS_SEEDS[p.sunConscious] : undefined;
  return seeds ? seeds[angleOf(p)] : "";
}
