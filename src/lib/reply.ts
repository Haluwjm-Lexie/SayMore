import type { Role } from '@/data/types';

const TOPIC_QUESTIONS: Record<string, string[]> = {
  travel: ['Where did you go exactly?', 'What did you like most about that trip?', 'Would you go there again?'],
  food: ['What did you order?', 'Was it spicy or sweet?', 'Do you cook it yourself?'],
  work: ['What do you do there, exactly?', 'What is the hardest part of your job?', 'Do you enjoy the people you work with?'],
  study: ['What are you studying right now?', 'Which part is the most difficult?', 'How do you practise every day?'],
  music: ['What kind of music is it?', 'When do you usually listen to it?', 'Who introduced you to that song?'],
  movie: ['What was it about?', 'Would you watch it again?', 'Who would you recommend it to?'],
  sport: ['How often do you play?', 'What do you like about that sport?', 'Have you played it for long?'],
  family: ['Who are you closest to in your family?', 'What do you usually do together?', 'What is a typical weekend like at home?'],
  weekend: ['What did you do first?', 'Was it relaxing or busy?', 'What will you do next weekend?'],
  weather: ['Do you like that kind of weather?', 'How does it change your mood?', 'What is your favourite season?'],
  hobby: ['How did you get into it?', 'How much time do you spend on it?', 'Would you recommend it to a beginner?'],
  pet: ['What is its name?', 'What does it do that makes you laugh?', 'How long have you had it?'],
  home: ['What does it look like?', 'What is your favourite corner of your home?', 'Would you change anything about it?'],
  health: ['How long have you felt this way?', 'What did you do about it?', 'Do you feel better now?'],
  shopping: ['What did you buy?', 'Was it worth the price?', 'Do you usually shop online or in store?'],
  default: ['Tell me a bit more about that.', 'What made you feel that way?', 'What happened next?'],
};

const KEYWORDS: [RegExp, string][] = [
  [/travel|trip|flight|beijing|shanghai|japan|paris|vacation|holiday/i, 'travel'],
  [/food|eat|dinner|lunch|breakfast|noodle|coffee|restaurant|cook|delicious/i, 'food'],
  [/work|job|company|office|meeting|boss|colleague|project/i, 'work'],
  [/study|exam|school|class|ielts|english|homework|teacher/i, 'study'],
  [/music|song|singer|band|concert/i, 'music'],
  [/movie|film|cinema|series|drama/i, 'movie'],
  [/sport|football|basketball|run|gym|swim|tennis/i, 'sport'],
  [/family|mum|mom|dad|father|mother|sister|brother|parents/i, 'family'],
  [/weekend|saturday|sunday|holiday/i, 'weekend'],
  [/weather|rain|sunny|cold|hot|snow/i, 'weather'],
  [/hobby|reading|book|draw|paint|game/i, 'hobby'],
  [/dog|cat|pet|doki|cookie/i, 'pet'],
  [/home|house|room|apartment|city/i, 'home'],
  [/sick|ill|headache|hurt|doctor|hospital|tired/i, 'health'],
  [/buy|shopping|price|store|shop|discount/i, 'shopping'],
];

const ACK: Record<string, string[]> = {
  kid: ['Wow, cool!', 'That sounds fun!', 'Nice one!', 'Me too!', 'Really? That is awesome!'],
  animal: ['Woof!', 'Meow~', 'That is so nice!', 'I love that!', 'Tail wagging!'],
  examiner: ['Thank you.', 'Alright, thank you.', 'Interesting. Thank you.', 'Okay, thank you.'],
  coach: ['Good answer.', 'Nice work.', 'That is clear.', 'Good, that makes sense.'],
  slang: ['Nice one.', 'Sweet.', 'Love that.', 'Cool, cool.'],
  sassy: ['Okay, that is actually kind of interesting.', 'Hmm, not bad.', 'Alright, I am listening.', 'That is a choice.'],
  friendly: ['That sounds lovely.', 'Oh, nice!', 'I love that.', 'Really? Tell me more.'],
  assistant: ['Got it.', 'Thanks for sharing.', 'Good to know.', 'That makes sense.'],
};

const SLANG = [
  ["'hit the books' means to study hard.", 'Do you usually hit the books before an exam?'],
  ["'break the ice' means to start a conversation.", 'How do you usually break the ice with new people?'],
  ["'have a blast' means to have a great time.", 'Did you have a blast last weekend?'],
  ["'under the weather' means feeling ill.", 'Have you been under the weather this week?'],
];

const CLOSERS: Record<string, string[]> = {
  kid: ['Do you want to tell me more?', 'What is your favourite part?', 'Can you say that again with a new word?'],
  animal: ['Tell me more?', 'What happened next?', 'Can you say one more sentence?'],
  examiner: ['Could you explain why?', 'What do you mean by that?', 'And what about your hometown?'],
  coach: ['Can you say a little more?', 'What happened next?', 'How did that make you feel?'],
  slang: ['Can you use it in a sentence?', 'How would you say that in your own words?'],
  sassy: ['And then what?', 'Give me the details.', 'Was that awkward or amazing?'],
  friendly: ['What happened next?', 'How did you feel about it?', 'What would you change?'],
  assistant: ['What happened next?', 'Could you tell me more about that?', 'How did that go?'],
};

const pick = <T,>(arr: T[], seed: number): T => arr[Math.abs(seed) % arr.length];

export interface ReplyContext {
  turn: number;
  topic?: string;
  sceneOpening?: string;
  level?: string;
}

export function detectTopic(text: string): string {
  for (const [re, topic] of KEYWORDS) if (re.test(text)) return topic;
  return 'default';
}

export function generateReply(role: Role, text: string, ctx: ReplyContext): string {
  const seed = ctx.turn + text.length;
  const style = role.style;
  const lower = text.toLowerCase().trim();

  // 中文输入 → 温柔推回英语
  if (/[一-龥]/.test(text)) {
    if (role.level === 'zero') {
      return pick(
        ['没关系，我们用简单的英语说。You can say: “I am happy.” Try it!', '慢慢来！Say it in English, one word is okay.'],
        seed,
      );
    }
    return 'Let’s try that in English — I’ll help you. Just say the first word, and I’ll follow.';
  }

  if (/i (don't|do not) know/i.test(text) || lower === 'idk') {
    if (role.style === 'examiner') return 'That is fine. Let’s move on. What do you usually do at weekends?';
    return pick(
      ['No problem! We can talk about your weekend, or your favourite food — which one?', 'That is okay. Tell me one small thing you did today.'],
      seed,
    );
  }

  if (role.style === 'examiner') {
    const qs = TOPIC_QUESTIONS[detectTopic(text)] ?? TOPIC_QUESTIONS.default;
    return `${pick(ACK.examiner, seed)} ${qToStatement(pick(qs, seed + 1))}`;
  }

  const topic = ctx.topic ?? detectTopic(text);
  const ack = pick(ACK[style] ?? ACK.friendly, seed);
  const q = pick(TOPIC_QUESTIONS[topic] ?? TOPIC_QUESTIONS.default, seed + 3);

  let extra = '';
  if (style === 'slang' && ctx.turn % 2 === 1) {
    const [fact, question] = pick(SLANG, seed);
    return `${ack} ${fact} ${question}`;
  }
  if (style === 'kid' || style === 'animal') {
    extra = pick(['🙂', '🐾', '✨', '🦖'], seed);
    return `${ack} ${q} ${extra}`.trim();
  }
  if (style === 'sassy') {
    return `${ack} ${q}`;
  }
  if (style === 'coach') {
    return `${ack} ${q}`;
  }
  return `${ack} ${q}`;
}

function qToStatement(q: string): string {
  return q;
}

export function topicOpener(role: Role, topic: string, turn = 0): string {
  const q = pick(TOPIC_QUESTIONS[detectTopic(topic)] ?? TOPIC_QUESTIONS.default, turn + topic.length);
  const ack = pick(ACK[role.style] ?? ACK.friendly, turn + 1);
  return `${ack} Let’s talk about ${topic}. ${q}`;
}

export function estimateLevel(userTurns: string[], issueCount: number): 'A2' | 'B1' | 'B2' | 'C1' {
  const words = userTurns.join(' ').split(/\s+/).filter(Boolean).length;
  const avg = userTurns.length ? words / userTurns.length : 0;
  if (avg > 22 && issueCount < userTurns.length) return 'C1';
  if (avg > 16 && issueCount < userTurns.length * 1.5) return 'B2';
  if (avg > 8) return 'B1';
  return 'A2';
}
