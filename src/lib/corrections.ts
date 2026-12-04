import type { Correction, Issue } from './store';

interface Rule {
  re: RegExp;
  repl: string | ((m: string, ...args: string[]) => string);
  type: string;
  hint: string;
  severity: 'high' | 'medium' | 'low';
}

const RULES: Rule[] = [
  {
    re: /\bI\s+(go|see|eat|meet|buy|do|have)\b(?=[^.!?]*\b(yesterday|last\s+(?:week|night|month|year|weekend)|this morning)\b)/i,
    repl: (_m, v) =>
      `I ${
        ({
          go: 'went',
          see: 'saw',
          eat: 'ate',
          meet: 'met',
          buy: 'bought',
          do: 'did',
          have: 'had',
        } as Record<string, string>)[v.toLowerCase()] ?? v
      }`,
    type: 'tense',
    hint: '过去时间要配过去式',
    severity: 'high',
  },
  { re: /\b(yesterday|last week|last night)\s+(I|we|they)\s+go\b/i, repl: '$1 $2 went', type: 'tense', hint: '过去式应为 went', severity: 'high' },
  { re: /\b(he|she|it)\s+don't\b/i, repl: '$1 doesn’t', type: 'agreement', hint: '第三人称单数用 doesn’t', severity: 'high' },
  { re: /\b(he|she|it)\s+have\b(?!\s+to\b)/i, repl: '$1 has', type: 'agreement', hint: '第三人称单数用 has', severity: 'high' },
  { re: /\bI\s+has\b/i, repl: 'I have', type: 'agreement', hint: 'I 后面用 have', severity: 'high' },
  { re: /\bpeople\s+is\b/i, repl: 'people are', type: 'agreement', hint: 'people 是复数', severity: 'high' },
  {
    re: /\bI\s+have\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty)\s+years?\s+old\b/i,
    repl: (_m, n) => `I am ${n} years old`,
    type: 'chinglish',
    hint: '年龄用 be 动词表达',
    severity: 'high',
  },
  { re: /\bI\s+very\s+(like|love)\b/i, repl: 'I really $1', type: 'chinglish', hint: 'very 不能直接修饰动词', severity: 'high' },
  { re: /\bI\s+very\s+(happy|tired|busy|hungry|sad)\b/i, repl: 'I am very $1', type: 'chinglish', hint: '形容词前需要 be 动词', severity: 'high' },
  { re: /\bI\s+am\s+agree\b/i, repl: 'I agree', type: 'chinglish', hint: 'agree 本身是动词', severity: 'high' },
  { re: /\bdiscuss\s+about\b/i, repl: 'discuss', type: 'preposition', hint: 'discuss 后不加 about', severity: 'medium' },
  { re: /\bopen\s+the\s+(light|lights|TV)\b/i, repl: 'turn on the $1', type: 'chinglish', hint: '开灯用 turn on', severity: 'medium' },
  { re: /\bI'?m\s+boring\b/i, repl: 'I’m bored', type: 'word_choice', hint: 'boring 形容事物，bored 形容人', severity: 'medium' },
  { re: /\bI'?m\s+interesting\s+in\b/i, repl: 'I’m interested in', type: 'word_choice', hint: 'interested 表示「感兴趣」', severity: 'medium' },
  { re: /\bmake\s+a\s+(photo|picture)\b/i, repl: 'take a $1', type: 'word_choice', hint: '拍照用 take a photo', severity: 'medium' },
  { re: /\bmore\s+better\b/i, repl: 'better', type: 'word_choice', hint: 'better 已是比较级', severity: 'medium' },
  { re: /\bthe\s+most\s+cheap(est)?\b/i, repl: 'the cheapest', type: 'word_choice', hint: '单音节词用 -est', severity: 'medium' },
  { re: /\bwant\s+(go|eat|see|buy|do|learn)\b/i, repl: (_m, v) => `want to ${v}`, type: 'verb_form', hint: 'want 后接 to do', severity: 'medium' },
  { re: /\bI\s+like\s+(play|swim|read|watch|run|sing)\b/i, repl: (_m, v) => `I like ${v}ing`.replace('swiming', 'swimming').replace('runing', 'running'), type: 'verb_form', hint: 'like 后接动名词', severity: 'medium' },
  { re: /\bwill\s+(went|came|saw|ate|had|did)\b/i, repl: (_m, v) => `will ${({ went: 'go', came: 'come', saw: 'see', ate: 'eat', had: 'have', did: 'do' } as Record<string, string>)[v.toLowerCase()]}`, type: 'tense', hint: 'will 后用动词原形', severity: 'high' },
  { re: /\bdidn'?t\s+(went|came|saw|ate|had)\b/i, repl: (_m, v) => `didn’t ${({ went: 'go', came: 'come', saw: 'see', ate: 'eat', had: 'have' } as Record<string, string>)[v.toLowerCase()]}`, type: 'tense', hint: 'didn’t 后用动词原形', severity: 'high' },
  { re: /\bHow\s+do\s+you\s+think\b/i, repl: 'What do you think', type: 'word_order', hint: '询问看法用 What do you think', severity: 'medium' },
  { re: /\bhow\s+to\s+(say|spell|pronounce)\b/i, repl: (_m, v) => `how do you ${v}`, type: 'word_order', hint: '疑问句需要助动词', severity: 'medium' },
  { re: /\b(two|three|four|five|six|seven|eight|nine|ten)\s+(book|apple|friend|day|year|movie|thing)\b/i, repl: (_m, n, w) => `${n} ${w}s`, type: 'plural', hint: '数量大于一要用复数', severity: 'medium' },
  { re: /\ba\s+([aeiouAEIOU]\w+)/, repl: 'an $1', type: 'article', hint: '元音音素前用 an', severity: 'low' },
  { re: /\ban\s+([bcdfgjklmnpqrstvwxyzBCDFGJKLMNPQRSTVWXYZ]\w+)/, repl: 'a $1', type: 'article', hint: '辅音音素前用 a', severity: 'low' },
];

const PRON: Record<string, { ipa: string; tip: string }> = {
  networking: { ipa: '/ˈnetwɜːkɪŋ/', tip: '重音在首音节，-ing 收尾轻而短' },
  travelled: { ipa: '/ˈtrævld/', tip: '重音在首音节，结尾 -ed 读 /d/' },
  beijing: { ipa: '/ˌbeɪˈdʒɪŋ/', tip: '重音在第二音节' },
  opportunity: { ipa: '/ˌɒpəˈtjuːnəti/', tip: '五个音节，重音在第三音节' },
  interesting: { ipa: '/ˈɪntrəstɪŋ/', tip: '口语中中间的音节常被弱读' },
  comfortable: { ipa: '/ˈkʌmftəbl/', tip: '三个音节，重音在首音节' },
  schedule: { ipa: '/ˈʃedjuːl/', tip: '英音读 /ʃ/，美音读 /sk/' },
  colleague: { ipa: '/ˈkɒliːɡ/', tip: '重音在首音节，结尾 -gue 只发 /g/' },
  receipt: { ipa: '/rɪˈsiːt/', tip: 'p 不发音' },
  museum: { ipa: '/mjuˈziːəm/', tip: '重音在第二音节' },
  vegetable: { ipa: '/ˈvedʒtəbl/', tip: '三个音节，第二个 e 弱读' },
  restaurant: { ipa: '/ˈrestrɒnt/', tip: '重音在首音节，中间音常吞掉' },
};

const PRAISE = ['这句很地道 👍', '非常自然，几乎像母语者说的 👏', '表达很完整，继续保持！', '语法干净，节奏也好 👌'];

function formalize(text: string): string {
  let s = text
    .replace(/\bI'm\b/g, 'I am')
    .replace(/\bI've\b/g, 'I have')
    .replace(/\bdon'?t\b/gi, 'do not')
    .replace(/\bcan'?t\b/gi, 'cannot')
    .replace(/\bit'?s\b/gi, 'it is')
    .replace(/\bI'?d\b/g, 'I would')
    .replace(/\bHi\b/g, 'Hello')
    .replace(/\bhi\b/g, 'hello')
    .replace(/\bThanks\b/g, 'Thank you')
    .replace(/\bthanks\b/g, 'thank you')
    .replace(/\bCan you\b/g, 'Could you kindly')
    .replace(/\bI want\b/g, 'I would like')
    .replace(/\bI think\b/g, 'In my view,')
    .replace(/\ba lot of\b/gi, 'a considerable amount of')
    .replace(/\breally\b/gi, 'particularly')
    .replace(/\bhelp\b/gi, 'assist')
    .replace(/\bget\b/gi, 'obtain')
    .replace(/\bbut\b/gi, 'however,')
    .replace(/\bso\b/gi, 'therefore,')
    .replace(/\bguys\b/gi, 'everyone')
    .replace(/\bokay\b/gi, 'certainly');

  s = s.replace(/\s+/g, ' ').trim();
  s = s.charAt(0).toUpperCase() + s.slice(1);
  if (!/[.!?]$/.test(s)) s += '.';
  return s;
}

const TOPIC_TAIL: [RegExp, string][] = [
  [/work|job|office|meeting|project|client/i, ' This would help move the project forward.'],
  [/travel|trip|flight|hotel|beijing|shanghai/i, ' It would be valuable to align on the itinerary.'],
  [/study|exam|ielts|course|class/i, ' This should support my ongoing preparation.'],
  [/food|dinner|lunch|coffee/i, ' We could continue the conversation over coffee.'],
];

export function analyzeSentence(raw: string, level = '初级'): Correction {
  const original = raw.trim().replace(/\s+/g, ' ');
  if (!original) {
    return {
      hasError: false,
      issues: [],
      original,
      simple: '',
      business: '',
      pronunciation: null,
      praise: null,
    };
  }

  let simple = original;
  const issues: Issue[] = [];

  // 句中小写 i 修正
  const iRe = /(^|[^A-Za-z])i(?=[^A-Za-z]|$)/;
  if (iRe.test(simple) && !/\bi\.e\./.test(simple)) {
    const trimmed = simple.trim();
    simple = trimmed.replace(/(^|[^A-Za-z])i(?=[^A-Za-z]|$)/g, (_m, p) => `${p}I`);
    issues.push({ type: 'capitalization', span: 'i', hint: '英文的「我」要大写 I', severity: 'low' });
  }

  for (const rule of RULES) {
    const m = simple.match(rule.re);
    if (!m) continue;
    const before = m[0];
    const replaced = simple.replace(rule.re, rule.repl as any);
    if (replaced === simple) continue;
    simple = replaced;
    if (issues.length < 3) {
      issues.push({ type: rule.type, span: before, hint: rule.hint, severity: rule.severity });
    }
  }

  // 句首大写
  simple = simple.trim();
  simple = simple.charAt(0).toUpperCase() + simple.slice(1);

  const hasError = issues.length > 0;
  const businessBase = formalize(simple);
  const tail = TOPIC_TAIL.find(([re]) => re.test(simple))?.[1] ?? '';
  const business =
    hasError || /\bI\b/.test(simple)
      ? businessBase.replace(/\.$/, '') + (tail || ' It was a valuable experience.')
      : businessBase;

  let pronunciation = null;
  const lower = simple.toLowerCase();
  for (const key of Object.keys(PRON)) {
    if (lower.includes(key)) {
      pronunciation = { word: key, ...PRON[key] };
      break;
    }
  }
  if (!pronunciation && level === '入门') {
    pronunciation = { word: '', tip: '语速放慢，注意每个单词的重音位置' };
  }

  const capped = issues
    .sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a.severity] - order[b.severity];
    })
    .slice(0, 2);

  return {
    hasError,
    issues: capped,
    original,
    simple,
    business,
    pronunciation: pronunciation ?? null,
    praise: hasError ? null : PRAISE[Math.floor(Math.random() * PRAISE.length)],
  };
}

export const issueLabel: Record<string, string> = {
  tense: '时态',
  article: '冠词',
  preposition: '介词',
  word_choice: '用词',
  word_order: '语序',
  chinglish: '中式表达',
  plural: '单复数',
  agreement: '主谓一致',
  verb_form: '动词形式',
  pronunciation: '发音',
  capitalization: '大小写',
};

export const newWordsFrom = (text: string): string[] => {
  const known = new Set(['because', 'people', 'really', 'always', 'before', 'after', 'something', 'different']);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of text.split(/\s+/)) {
    const word = raw.replace(/[^A-Za-z']/g, '');
    if (word.length < 7) continue;
    const key = word.toLowerCase();
    if (known.has(key) || seen.has(key)) continue;
    seen.add(key);
    out.push(word);
    if (out.length >= 4) break;
  }
  return out;
};
