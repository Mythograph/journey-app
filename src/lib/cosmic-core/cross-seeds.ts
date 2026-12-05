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
// Keyed by the conscious Sun's gate. `ra` is the Right Angle cross; `la`
// serves the Left Angle and Juxtaposition crosses, which share their four
// gates. Everyday words only: no gate, cross or chart words, so the line never
// trips the chart-word check if she carries it into her story.
//
// Drafts for Cléa's voice read (5 Dec 2026). The gates of each line are in
// the trailing comment: Sun/Earth/unconscious Sun/unconscious Earth.

import type { HumanDesignProfile } from "./narrative.js";

export const CROSS_SEEDS: Record<number, { ra: string; la: string }> = {
  25: {
    ra: "I'm here to trust that something larger has me, live that trust in my own body, and show people what it looks like to love yourself and every rhythm a life can have.", // 25/46/10/15
    la: "I'm here to trust that something larger has me, stay at home in my body, and bring people the joy and the long view that help them mend.", // 25/46/58/52
  },
  17: {
    ra: "I'm here to see where things could go, name what needs to change to get there, and bring the joy and patience that make improving something feel worth it.", // 17/18/58/52
    la: "I'm here to see where things could go, name what has to change, and stir people into standing up for what's worth it.", // 17/18/38/39
  },
  21: {
    ra: "I'm here to take charge of what's mine to look after, draw on deep know-how, and spur people toward what's worth the struggle.", // 21/48/38/39
    la: "I'm here to take charge of what's mine to look after, draw on deep know-how, and give people the drive to begin something that can grow.", // 21/48/54/53
  },
  51: {
    ra: "I'm here to step into what shakes things loose, trust my instincts in the moment, and give people the nerve to start what they've been dreaming of.", // 51/57/54/53
    la: "I'm here to step into what shakes things loose, trust my instincts in the moment, and put what I come to know into words clear enough to get people's attention.", // 51/57/61/62
  },
  42: {
    ra: "I'm here to see things through to their end, hold on to what's worth keeping, and offer the wonder and the careful detail that help people understand what they've lived.", // 42/32/61/62
    la: "I'm here to see things through to their end, hold on to what lasts, and tell the story of how working within limits makes something whole.", // 42/32/60/56
  },
  3: {
    ra: "I'm here to bring something new through its messy beginning, guided by what I care about protecting, and offer people ways of living together that hold up, told so they'll remember.", // 3/50/60/56
    la: "I'm here to bring something new through its messy beginning, guided by what I care about protecting, and lead people toward a future they hadn't dared to picture.", // 3/50/41/31
  },
  27: {
    ra: "I'm here to take care of people, find out what makes a life worth the risk, and lead them toward possibilities no one saw coming.", // 27/28/41/31
    la: "I'm here to take care of people, find out what makes a life worth the risk, and sense what they need so I can help them find their way back to it.", // 27/28/19/33
  },
  24: {
    ra: "I'm here to turn things over until they make sense, notice the patterns that keep repeating, and offer what I've sensed and remembered so people can find their own way.", // 24/44/19/33
    la: "I'm here to turn things over until they make sense, notice the patterns that keep repeating, and listen to people's stories so we can choose a better direction together.", // 24/44/13/7
  },
  2: {
    ra: "I'm here to know which way to go, make things only I could make, and hold people's stories so we can find our direction together.", // 2/1/13/7
    la: "I'm here to know which way to go, make things only I could make, and stand up for a better way when the old one stops being fair.", // 2/1/49/4
  },
  23: {
    ra: "I'm here to say the new thing plainly, trust the insight that arrives on its own, and offer people answers and principles that change how they see.", // 23/43/49/4
    la: "I'm here to say the new thing plainly, trust the insight that arrives on its own, and show people what it looks like to say yes to something with my whole heart.", // 23/43/30/29
  },
  8: {
    ra: "I'm here to give what only I can give, put my energy where my heart is, and show people what happens when you say yes to a desire with everything you have.", // 8/14/30/29
    la: "I'm here to give what only I can give, put my energy where my heart is, and bring people the closeness and faith to keep creating when nothing is certain.", // 8/14/55/59
  },
  20: {
    ra: "I'm here to be fully in this moment, put my strength into what's in front of me, and bring people the feeling and closeness that make a life worth being busy with.", // 20/34/55/59
    la: "I'm here to be fully in this moment, put my strength into what's in front of me, and show people how to belong to each other and still keep time for themselves.", // 20/34/37/40
  },
  16: {
    ra: "I'm here to practice what I love until I'm good at it, keep my focus on the details that matter, and help people make the agreements that let a community build something lasting.", // 16/9/37/40
    la: "I'm here to practice what I love until I'm good at it, keep my focus on the details that matter, and help people question their way through confusion to what makes sense.", // 16/9/63/64
  },
  35: {
    ra: "I'm here to try what life offers, keep my own steady rhythm underneath it, and bring back the questions and discoveries that help people make sense of being alive.", // 35/5/63/64
    la: "I'm here to try what life offers, keep my own steady rhythm underneath it, and share what I found with a grace that helps people see their troubles differently.", // 35/5/22/47
  },
  45: {
    ra: "I'm here to gather people and what they need, keep my word about what I promise, and lead with a grace that helps everyone see a way through.", // 45/26/22/47
    la: "I'm here to gather people and what they need, keep my word about what I promise, and face the hard feelings between us so we can grow closer.", // 45/26/36/6
  },
  12: {
    ra: "I'm here to wait for the right words, carry the ideas that give them weight, and say what people have lived through and couldn't name.", // 12/11/36/6
    la: "I'm here to wait for the right words, carry ideas worth sharing, and teach what I've learned about living in a body and trusting life.", // 12/11/25/46
  },
  15: {
    ra: "I'm here to make room for every kind of rhythm, be fully myself, and show people a love wide enough to hold their bodies, their lives and everyone else's.", // 15/10/25/46
    la: "I'm here to make room for every kind of rhythm, be fully myself, and help people see what could go wrong early enough to set it right.", // 15/10/17/18
  },
  52: {
    ra: "I'm here to stay still long enough to see clearly, enjoy the work of getting better, and offer people a view of what could improve and how.", // 52/58/17/18
    la: "I'm here to stay still long enough to see clearly, enjoy the work of getting better, and ask for the depth and ownership that good work needs.", // 52/58/21/48
  },
  39: {
    ra: "I'm here to stir things up, stand for what's worth the fight, and bring the depth and steady hand that help people take charge of their own lives.", // 39/38/21/48
    la: "I'm here to stir things up, stand for what's worth the fight, and show people the courage to follow their own instincts.", // 39/38/51/57
  },
  53: {
    ra: "I'm here to begin things, driven to see how far they can rise, and give people the jolt and the instinct to leap themselves.", // 53/54/51/57
    la: "I'm here to begin things, driven to see how far they can rise, and show people how to carry something through its whole cycle to the end.", // 53/54/42/32
  },
  62: {
    ra: "I'm here to find the exact words and facts, stay in wonder at what can't be known, and help people finish what matters and keep what lasts.", // 62/61/42/32
    la: "I'm here to find the exact words and facts, stay in wonder at what can't be known, and bring order and care to something new while it's still taking shape.", // 62/61/3/50
  },
  56: {
    ra: "I'm here to tell the stories that open people's minds, respect the limits that give a thing its shape, and pass on new ways of doing things and the values that keep people cared for.", // 56/60/3/50
    la: "I'm here to tell the stories that open people's minds, respect the limits that give a thing its shape, and lift people's eyes to what's worth caring for and worth the risk.", // 56/60/27/28
  },
  31: {
    ra: "I'm here to speak for what people need next, imagine what hasn't happened yet, and bring the care and courage to head somewhere unexpected.", // 31/41/27/28
    la: "I'm here to speak for what people need next, imagine what hasn't happened yet, and lead with what I've understood about the patterns we keep repeating.", // 31/41/24/44
  },
  33: {
    ra: "I'm here to step back and remember, stay sensitive to what people need, and return with the lessons and patterns that show us where to go next.", // 33/19/24/44
    la: "I'm here to step back and remember, stay sensitive to what people need, and come back with a clearer direction and something of my own to make from it.", // 33/19/2/1
  },
  7: {
    ra: "I'm here to guide from within the group, listen to where we've been, and point toward a direction where each person can be fully who they are.", // 7/13/2/1
    la: "I'm here to guide from within the group, listen to where we've been, and offer the new insight in whatever role lets people hear it.", // 7/13/23/43
  },
  4: {
    ra: "I'm here to look for answers, hold to the principles that keep things fair, and explain new insight in words people can take in.", // 4/49/23/43
    la: "I'm here to look for answers, hold to the principles that keep things fair, and put my energy and my own gifts behind a better way of doing things.", // 4/49/8/14
  },
  29: {
    ra: "I'm here to say yes and stay with it, follow what I deeply want, and pour my energy into something that lets others give their gifts too.", // 29/30/8/14
    la: "I'm here to say yes and stay with it, follow what I deeply want, and put my strength to work, right now, on what's in front of me.", // 29/30/20/34
  },
  59: {
    ra: "I'm here to take down the walls between people, follow the feeling of what's alive, and put my full strength into making it happen now.", // 59/55/20/34
    la: "I'm here to take down the walls between people, follow the feeling of what's alive, and bring the enthusiasm and focus that lift people's spirits.", // 59/55/16/9
  },
  40: {
    ra: "I'm here to work hard for the people I love and rest when I need to, keep my friendships and promises warm, and bring the skill and focus that help a community plan for its future.", // 40/37/16/9
    la: "I'm here to work hard for the people I love and rest when I need to, keep my friendships and promises warm, and help people move toward something new without losing their footing.", // 40/37/35/5
  },
  64: {
    ra: "I'm here to sit with everything I've seen until it comes clear, keep asking good questions, and bring people the experience and steady habits that turn confusion into understanding.", // 64/63/35/5
    la: "I'm here to sit with everything I've seen until it comes clear, keep asking good questions, and help people gather what they have and use it honestly and well.", // 64/63/45/26
  },
  47: {
    ra: "I'm here to work a hard thought through until it turns into understanding, meet people with grace while I do, and help them gather what they have and lead with integrity.", // 47/22/45/26
    la: "I'm here to work a hard thought through until it turns into understanding, meet people with grace while I do, and tell them what I've come to see, in the right words at the right time.", // 47/22/12/11
  },
  6: {
    ra: "I'm here to stay with the friction until it turns into closeness, feel my way through what's new and hard, and offer the words and ideas that help us make peace with being human.", // 6/36/12/11
    la: "I'm here to stay with the friction until it turns into closeness, feel my way through what's new and hard, and show people a love of self and of everyone that makes ordinary life sweeter.", // 6/36/15/10
  },
  46: {
    ra: "I'm here to live fully in my body, trust that something larger has me, and show people how to love themselves and each other in every season.", // 46/25/15/10
    la: "I'm here to live fully in my body, trust that something larger has me, and bring the calm and joy that help people heal.", // 46/25/52/58
  },
  18: {
    ra: "I'm here to notice what isn't working, think through how it could, and bring the patience and joy that make fixing it a pleasure.", // 18/17/52/58
    la: "I'm here to notice what isn't working, think through how it could, and stir people to stand up for something better.", // 18/17/39/38
  },
  48: {
    ra: "I'm here to go deep until I know a thing, take charge of how it's used, and spur people toward what's worth the effort.", // 48/21/39/38
    la: "I'm here to go deep until I know a thing, take charge of how it's used, and give new beginnings the depth and drive they need to grow.", // 48/21/53/54
  },
  57: {
    ra: "I'm here to trust what my instincts tell me in the moment, find my nerve when life jolts me, and help people begin what they're driven to do.", // 57/51/53/54
    la: "I'm here to trust what my instincts tell me in the moment, find my nerve when life jolts me, and put what I sense into words precise enough to cut through the noise.", // 57/51/62/61
  },
  32: {
    ra: "I'm here to sense what will last, carry things through to their finish, and offer the facts and the wonder that help people understand it.", // 32/42/62/61
    la: "I'm here to sense what will last, carry things through to their finish, and tell the story of how patience and limits make something endure.", // 32/42/56/60
  },
  50: {
    ra: "I'm here to look after the values that keep people cared for, make room for something new, and pass on what I've learned in stories that respect what's possible.", // 50/3/56/60
    la: "I'm here to look after the values that keep people cared for, make room for something new, and lead people toward a future they can imagine wanting.", // 50/3/31/41
  },
  28: {
    ra: "I'm here to find out what makes life worth the struggle, care for the people beside me, and lead toward possibilities no one expected.", // 28/27/31/41
    la: "I'm here to find out what makes life worth the struggle, care for the people beside me, and remember what we've been through so I can sense what we need now.", // 28/27/33/19
  },
  44: {
    ra: "I'm here to spot the patterns that keep repeating, think them through, and offer what I remember and sense so people don't have to repeat the past.", // 44/24/33/19
    la: "I'm here to spot the patterns that keep repeating, think them through, and guide people by listening to where they've been.", // 44/24/7/13
  },
  1: {
    ra: "I'm here to make what only I could make, trust the direction it comes from, and help people see where we've been and where we could go.", // 1/2/7/13
    la: "I'm here to make what only I could make, trust the direction it comes from, and stand for new answers when the old rules stop being fair.", // 1/2/4/49
  },
  43: {
    ra: "I'm here to trust the insight that arrives on its own, say it plainly, and offer answers and principles that change how people see.", // 43/23/4/49
    la: "I'm here to trust the insight that arrives on its own, say it plainly, and commit to it so fully that people see what devotion looks like.", // 43/23/29/30
  },
  14: {
    ra: "I'm here to put my energy where my heart is, give what only I can give, and show people what saying yes with everything you have can build.", // 14/8/29/30
    la: "I'm here to put my energy where my heart is, give what only I can give, and bring closeness and faith to people when the future is unsure.", // 14/8/59/55
  },
  34: {
    ra: "I'm here to put my strength into what calls for it, stay fully in the moment, and bring people the closeness and feeling that make all the doing worthwhile.", // 34/20/59/55
    la: "I'm here to put my strength into what calls for it, stay fully in the moment, and show people how to be strong alone and warm together.", // 34/20/40/37
  },
  9: {
    ra: "I'm here to give my full attention to the details that matter, keep practicing what I love, and help people work, rest and keep the promises that hold a community together.", // 9/16/40/37
    la: "I'm here to give my full attention to the details that matter, keep practicing what I love, and help people sort through questions and confusion until they know what's theirs to do.", // 9/16/64/63
  },
  5: {
    ra: "I'm here to keep a steady rhythm, stay open to what each new experience brings, and offer the questions and discoveries that help life make sense.", // 5/35/64/63
    la: "I'm here to keep a steady rhythm, stay open to what each new experience brings, and offer a quiet grace that helps people see their troubles in a new light.", // 5/35/47/22
  },
  26: {
    ra: "I'm here to make the case for what's worth having, look after people and what they've gathered, and bring the understanding and grace that earn their trust.", // 26/45/47/22
    la: "I'm here to make the case for what's worth having, look after people and what we share, and stay honest through the hard feelings that come with it.", // 26/45/6/36
  },
  11: {
    ra: "I'm here to turn what life teaches into ideas worth passing on, wait for the right words to carry them, and stay close to people through the friction and feeling the ideas come from.", // 11/12/6/36
    la: "I'm here to gather ideas worth passing on, wait for the right words to carry them, and teach what I've learned about living in a body and trusting life.", // 11/12/46/25
  },
  10: {
    ra: "I'm here to be fully myself, make room for everyone's rhythm, and show people how to love their bodies and trust the life that's carrying them.", // 10/15/46/25
    la: "I'm here to be fully myself, make room for everyone's rhythm, and point out what could be set right before it goes wrong.", // 10/15/18/17
  },
  58: {
    ra: "I'm here to take joy in getting better at what I love, stay still enough to see clearly, and offer people what could be improved and how.", // 58/52/18/17
    la: "I'm here to take joy in getting better at what I love, stay still enough to see clearly, and ask for the depth and care that good work needs.", // 58/52/48/21
  },
  38: {
    ra: "I'm here to stand for what's worth the fight, stir people out of what's stuck, and bring depth and a steady hand to the effort.", // 38/39/48/21
    la: "I'm here to stand for what's worth the fight, stir people out of what's stuck, and show them the courage to trust their own instincts.", // 38/39/57/51
  },
  54: {
    ra: "I'm here to reach for what I want to become, begin the things that take me there, and show people the instinct and nerve it takes to rise.", // 54/53/57/51
    la: "I'm here to reach for what I want to become, begin the things that take me there, and show people how to stay with something until it's complete and built to last.", // 54/53/32/42
  },
  61: {
    ra: "I'm here to stay in wonder at what can't be known, find the words and facts that make it clearer, and help people finish what matters and keep what lasts.", // 61/62/32/42
    la: "I'm here to stay in wonder at what can't be known, find the words and facts that make it clearer, and look after the values that keep something new from losing its way.", // 61/62/50/3
  },
  60: {
    ra: "I'm here to work within the limits that give a thing its shape, tell the story of what's possible there, and pass on new ways and lasting values to the people who come next.", // 60/56/50/3
    la: "I'm here to work within the limits that give a thing its shape, tell the story of what's possible there, and keep people's attention on what's worth caring for and risking.", // 60/56/28/27
  },
  41: {
    ra: "I'm here to imagine what hasn't happened yet, speak for what people need next, and bring the courage and care it takes to walk somewhere no one expected.", // 41/31/28/27
    la: "I'm here to imagine what hasn't happened yet, speak for what people need next, and lead with what I've understood about the patterns we repeat.", // 41/31/44/24
  },
  19: {
    ra: "I'm here to feel what people need, step back to remember what we've learned, and help them see the patterns so they can find their own way.", // 19/33/44/24
    la: "I'm here to feel what people need, step back to remember what we've learned, and turn it into something of my own that shows a clearer way.", // 19/33/1/2
  },
  13: {
    ra: "I'm here to listen to people's stories, guide from within the group, and make something of my own that points to where we're going.", // 13/7/1/2
    la: "I'm here to listen to people's stories, guide from within the group, and offer new insight in whatever role helps people hear it.", // 13/7/43/23
  },
  49: {
    ra: "I'm here to stand by the principles that keep things fair, look for better answers, and explain new insight in words people can take in.", // 49/4/43/23
    la: "I'm here to stand by the principles that keep things fair, look for better answers, and put my energy and my gifts behind the change that's needed.", // 49/4/14/8
  },
  30: {
    ra: "I'm here to feel a desire all the way through, say yes and stay with it, and pour my energy into something that lets others give their gifts too.", // 30/29/14/8
    la: "I'm here to feel a desire all the way through, say yes and stay with it, and put my strength to work on it right now.", // 30/29/34/20
  },
  55: {
    ra: "I'm here to follow what feels alive in me, let it bring me close to people, and put my full strength into making it happen now.", // 55/59/34/20
    la: "I'm here to follow what feels alive in me, let it bring me close to people, and bring the focus and enthusiasm that lift everyone's spirits.", // 55/59/9/16
  },
  37: {
    ra: "I'm here to keep people close through friendship and fair promises, work hard and rest well, and bring the focus and skill that help a community plan for its future.", // 37/40/9/16
    la: "I'm here to keep people close through friendship and fair promises, work hard and rest well, and help people keep their footing as they move toward something new.", // 37/40/5/35
  },
  63: {
    ra: "I'm here to ask the questions that test what's true, sit with what I've seen until it comes clear, and offer people steady habits and lived experience to learn from.", // 63/64/5/35
    la: "I'm here to ask the questions that test what's true, sit with what I've seen until it comes clear, and help people gather what they have and use it honestly.", // 63/64/26/45
  },
  22: {
    ra: "I'm here to listen with grace, work hard thoughts through until they turn into understanding, and help people gather what they have and lead with integrity.", // 22/47/26/45
    la: "I'm here to listen with grace, work hard thoughts through until they turn into understanding, and tell people what I've come to see, in the right words at the right time.", // 22/47/11/12
  },
  36: {
    ra: "I'm here to walk into what's raw and new, let it bring me closer to people when it could pull us apart, and come back with ideas and words that help us make sense of being human.", // 36/6/11/12 (Cléa's own, the approved sample)
    la: "I'm here to walk into what's raw and new, let it bring me closer to people when it could pull us apart, and show them how to love themselves and each other through all of it.", // 36/6/10/15
  },
};

/** Right Angle crosses belong to profiles 1/3, 1/4, 2/4, 2/5, 3/5, 3/6 and 4/6. */
function isRightAngle(p: HumanDesignProfile): boolean {
  const name = p.incarnationCross ?? "";
  if (/right angle/i.test(name)) return true;
  if (/left angle|juxtaposition/i.test(name)) return false;
  const c = p.profileConscious, u = p.profileUnconscious;
  if (c == null) return true;
  return c <= 3 || (c === 4 && u === 6);
}

/** The seed sentence for this chart's incarnation cross, or "" when the Sun's gate isn't known. */
export function crossSeed(p: HumanDesignProfile): string {
  const seeds = p.sunConscious ? CROSS_SEEDS[p.sunConscious] : undefined;
  if (!seeds) return "";
  return isRightAngle(p) ? seeds.ra : seeds.la;
}
