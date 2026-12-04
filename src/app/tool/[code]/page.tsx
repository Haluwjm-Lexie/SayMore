'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Copy, Lightbulb, Send, Sparkles, Star, Volume2, Loader2, Check, X } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { toast } from '@/components/ui/Toast';
import { analyzeSentence } from '@/lib/corrections';
import { useApp } from '@/lib/store';
import { roles } from '@/data/roles';
import { generateReply } from '@/lib/reply';
import { speak } from '@/lib/speech';
import type { Tool } from '@/data/tools';
import { tools } from '@/data/tools';

const FALLBACK: Tool = {
  code: 'photo-study',
  title: '拍图学习',
  subtitle: '拍一张，讲清楚',
  practiceCount: 154321,
  type: 'generate',
  category: '写作',
  icon: '📷',
  gradient: 'linear-gradient(150deg,#8BE8DC,#3BBFB1)',
};

const ESSAY_SAMPLE =
  'I very like my job because it give me chances to learn new things. Last week I go to a meeting with our client, and we discuss about the new project. I think teamwork is very important for us.';

const DIALOGUE_OPENERS: Record<string, string> = {
  'job-interview': "Welcome, and thanks for coming in. To start, could you tell me a little about yourself?",
  'text-adventure': "You wake up at the edge of a quiet forest. Two paths lead ahead — left into the mist, right along a river. Which way do you go?",
  'interpreter-zora': "I'm Zora, your interpreter. Say something in English and I'll translate it into Chinese — or the other way around.",
  'lisa-tool': "Hi，我是Lisa。把你想说的英语发给我，我会用中文帮你纠错，再用英语陪你聊下去。",
  'daily-slang': "Hey! Today's expression is 'no big deal'. Try using it in a sentence.",
  'negotiation': "Let's get started. We're offering 20,000 for the whole package. What's your counter-offer?",
  'debate': "Motion: homework should be banned. You're on the proposition side. Make your opening argument.",
  'shopping': "Hi there! Looking for anything in particular today?",
  'emergency': "Stay calm. Tell me what happened, and where you are right now.",
  'why-why': "Why is the sky blue? Ask me anything — I'll explain it in simple English.",
  'postgrad-interview': "Good afternoon. Please introduce yourself and tell me why you chose this major.",
};

export default function ToolPage() {
  const params = useParams<{ code: string }>();
  const tool = tools.find((t) => t.code === params.code) ?? { ...FALLBACK, code: String(params.code) };

  return (
    <div className="flex h-full flex-col bg-bg">
      <StatusBar />
      <div className="flex items-center gap-2 px-4 pb-2 pt-1">
        <Link href="/tools" aria-label="返回" className="press -ml-1 rounded-full p-1">
          <ArrowLeft size={22} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[18px] font-semibold leading-6">{tool.title}</h1>
          <div className="text-[11px] text-ink3">{tool.subtitle} · 已练习 {tool.practiceCount} 次</div>
        </div>
        <span className="flex h-8 w-8 items-center justify-center rounded-[9px] text-[17px]" style={{ background: tool.gradient }}>
          {tool.icon}
        </span>
      </div>

      {tool.type === 'generate' && <GenerateTool tool={tool} />}
      {tool.type === 'dialogue' && <DialogueTool tool={tool} />}
      {tool.type === 'quiz' && <QuizTool tool={tool} />}

      <div className="shrink-0 border-t border-line/70 bg-white/95 px-4 py-2 text-center text-[10px] text-ink3">
        内容由 AI 生成，请核实关键信息
      </div>
    </div>
  );
}

function GenerateTool({ tool }: { tool: Tool }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<null | { title: string; blocks: { label: string; text: string; tone?: string }[] }>(null);
  const addFavorite = useApp((s) => s.addFavorite);

  const run = () => {
    if (!input.trim()) {
      toast('先输入或粘贴一段英文吧');
      return;
    }
    setLoading(true);
    setResult(null);
    setTimeout(() => {
      const isCorrection = /批改|纠错|润色|修改/.test(tool.title);
      const sentences = input
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const analysed = sentences.map((s) => analyzeSentence(s));
      const issueCount = analysed.reduce((n, a) => n + a.issues.length, 0);
      if (isCorrection) {
        setResult({
          title: `检测到 ${issueCount} 处可优化表达`,
          blocks: [
            {
              label: '整体评价',
              text:
                issueCount === 0
                  ? '结构清晰，用词准确，可以直接用于写作或口语表达。'
                  : `整体可读性好，但有 ${issueCount} 处语法或用词问题，建议先修正常见错误，再提升句型丰富度。`,
            },
            ...analysed.slice(0, 6).map((a, i) => ({
              label: `第 ${i + 1} 句`,
              text: a.hasError
                ? `原句：${a.original}\n修改：${a.simple}\n提示：${a.issues.map((x) => x.hint).join('；')}`
                : `原句：${a.original}\n这句很地道 👍 可升级为：${a.business}`,
              tone: a.hasError ? 'warn' : 'ok',
            })),
            { label: '升级建议', text: '把重复的 very / really 换成 particularly、genuinely；句子之间加 However / As a result，逻辑会更清楚。' },
          ],
        });
      } else {
        setResult({
          title: '已生成结果',
          blocks: [
            { label: '要点提炼', text: '1. 明确主题与目标读者\n2. 用 2–3 个具体例子支撑观点\n3. 结尾给出一句可执行的建议' },
            {
              label: '示例表达',
              text: `For example: ${analyzeSentence(sentences[0] ?? 'I am learning English every day.').business}`,
            },
            { label: '下一步', text: '可以点「再来一次」换个风格，或把结果收藏到「我的收藏-好句」。' },
          ],
        });
      }
      setLoading(false);
    }, 900);
  };

  return (
    <div className="scroll-y flex-1 px-4 pb-6">
      <div className="rounded-[18px] bg-white p-4 shadow-card">
        <div className="mb-2 flex items-center justify-between text-[13px] text-ink2">
          <span>输入内容</span>
          <button onClick={() => setInput(ESSAY_SAMPLE)} className="press text-[12px] text-[#37B85B]">
            填入示例
          </button>
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="粘贴一段英文，或直接输入你想让我处理的内容…"
          className="h-[150px] w-full resize-none rounded-[12px] bg-[#F7F6F3] p-3 text-[14px] leading-[22px] outline-none placeholder:text-ink3"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Chip size="sm" active>标准</Chip>
          <Chip size="sm">简洁</Chip>
          <Chip size="sm">商务</Chip>
          <Chip size="sm">雅思 6.5</Chip>
        </div>
        <div className="mt-3 flex gap-2">
          <Button block onClick={run} disabled={loading}>
            {loading ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />}
            {loading ? '正在生成…' : '开始生成'}
          </Button>
        </div>
      </div>

      {loading && (
        <div className="mt-4 flex flex-col gap-2 rounded-[18px] bg-white p-4 shadow-card">
          <div className="skeleton h-4 w-1/3 rounded" />
          <div className="skeleton h-3 w-full rounded" />
          <div className="skeleton h-3 w-5/6 rounded" />
          <div className="skeleton h-3 w-2/3 rounded" />
        </div>
      )}

      {result && !loading && (
        <div className="rise-in mt-4 flex flex-col gap-3">
          <div className="text-[15px] font-semibold">{result.title}</div>
          {result.blocks.map((b, i) => (
            <div
              key={i}
              className={`rounded-[16px] border p-3.5 ${
                b.tone === 'warn' ? 'border-[#F0E6C8] bg-[#FFFDF4]' : 'border-transparent bg-white'
              } shadow-[0_2px_10px_rgba(20,20,20,0.04)]`}
            >
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[12px] font-medium text-ink3">{b.label}</span>
                <button
                  aria-label="复制"
                  onClick={() => {
                    navigator.clipboard?.writeText(b.text).catch(() => {});
                    toast('已复制');
                  }}
                  className="press text-ink3"
                >
                  <Copy size={14} />
                </button>
              </div>
              <p className="whitespace-pre-line text-[14px] leading-[22px] text-ink">{b.text}</p>
            </div>
          ))}
          <div className="flex gap-2">
            <Button variant="secondary" block size="md" onClick={run}>
              再来一次
            </Button>
            <Button
              block
              size="md"
              onClick={() => {
                const text = result.blocks.map((b) => b.text).join('\n');
                addFavorite({ type: 'sentence', text: text.slice(0, 200), meta: tool.title });
                toast('已收藏到「我的收藏」');
              }}
            >
              <Star size={15} /> 收藏结果
            </Button>
          </div>
        </div>
      )}

      {!result && !loading && (
        <div className="mt-4 rounded-[16px] bg-[#FFF8E9] p-4 text-[12px] leading-5 text-[#8A5A00]">
          <div className="mb-1 flex items-center gap-1 font-medium">
            <Lightbulb size={14} /> 小提示
          </div>
          按回车换行，生成结果会保留修改痕迹；点击「填入示例」可以快速看看效果。
        </div>
      )}
    </div>
  );
}

interface Msg {
  role: 'ai' | 'user';
  text: string;
}

function DialogueTool({ tool }: { tool: Tool }) {
  const role = roles.find((r) => r.id === 'lisa')!;
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'ai', text: DIALOGUE_OPENERS[tool.code] ?? `Hi! I'm your ${tool.title} partner. Let's start — tell me what you want to practise.` },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const turnRef = useRef(0);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setMessages((m) => [...m, { role: 'user', text: t }]);
    setInput('');
    setTyping(true);
    turnRef.current += 1;
    setTimeout(() => {
      const reply = generateReply(role, t, { turn: turnRef.current, topic: tool.title });
      setMessages((m) => [...m, { role: 'ai', text: reply }]);
      setTyping(false);
      speak(reply, { accent: 'en-US', speed: 1 });
    }, 700);
  };

  return (
    <>
      <div ref={listRef} className="scroll-y flex-1 px-4 pb-4">
        <div className="flex flex-col gap-3 py-2">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'ai' ? 'justify-start' : 'justify-end'}`}>
              <div
                className={`max-w-[84%] rounded-[18px] px-3.5 py-2.5 text-[14px] leading-[22px] ${
                  m.role === 'ai' ? 'rounded-tl-[6px] bg-white text-ink shadow-sm' : 'rounded-tr-[6px] bg-accentInk text-white'
                }`}
              >
                {m.text}
                {m.role === 'ai' && (
                  <button
                    aria-label="朗读"
                    onClick={() => speak(m.text, { accent: 'en-US', speed: 1 })}
                    className="ml-2 inline-flex align-middle text-[#37B85B]"
                  >
                    <Volume2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="rounded-[18px] rounded-tl-[6px] bg-white px-4 py-3 shadow-sm">
                <span className="dot-1 inline-block h-1.5 w-1.5 rounded-full bg-ink3" />
                <span className="dot-2 ml-1 inline-block h-1.5 w-1.5 rounded-full bg-ink3" />
                <span className="dot-3 ml-1 inline-block h-1.5 w-1.5 rounded-full bg-ink3" />
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="shrink-0 px-4 pb-2">
        <div className="flex items-end gap-2 rounded-[22px] bg-white p-2 pl-4 shadow-card">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') send(input);
            }}
            placeholder="用英文回复我…"
            className="h-8 flex-1 bg-transparent text-[14px] outline-none placeholder:text-ink3"
          />
          <button
            aria-label="发送"
            onClick={() => send(input)}
            className="press-sm flex h-9 w-9 items-center justify-center rounded-full bg-primary text-ink"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </>
  );
}

const QUIZ = [
  { q: '“It has been raining ___ three hours.”', options: ['for', 'since', 'from', 'in'], answer: 0 },
  { q: 'Choose the correct sentence.', options: ['He don’t like coffee.', 'He doesn’t like coffee.', 'He not like coffee.', 'He doesn’t likes coffee.'], answer: 1 },
  { q: '“I’m looking forward to ___ you.”', options: ['meet', 'meeting', 'met', 'meets'], answer: 1 },
  { q: 'What does “break the ice” mean?', options: ['把冰打碎', '打破僵局、开始交谈', '很冷', '冷静下来'], answer: 1 },
  { q: '“She is ___ in art.”', options: ['interesting', 'interested', 'interest', 'interests'], answer: 1 },
];

function QuizTool({ tool }: { tool: Tool }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = QUIZ[index % QUIZ.length];

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.answer) setScore((s) => s + 1);
  };

  const next = () => {
    if (index === QUIZ.length - 1) {
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
  };

  const restart = () => {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <div className="text-[52px]">{score >= 4 ? '🏆' : score >= 3 ? '👏' : '💪'}</div>
        <div className="mt-3 text-[20px] font-semibold">本次答对 {score} / {QUIZ.length}</div>
        <p className="mt-1 text-[13px] text-ink3">{score >= 4 ? '状态很好，继续保持！' : '错题会自动进入待复习，明天再来一次。'}</p>
        <div className="mt-6 flex w-full gap-2">
          <Button block variant="secondary" size="md" onClick={restart}>再来一次</Button>
          <Link href="/tools" className="flex-1">
            <Button block size="md">换一个工具</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="scroll-y flex-1 px-4 pb-6">
      <div className="mt-2 flex items-center justify-between text-[11px] text-ink3">
        <span>第 {index + 1} / {QUIZ.length} 题</span>
        <span className="num">已答对 {score} 题</span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEDE6]">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((index + 1) / QUIZ.length) * 100}%` }} />
      </div>

      <div className="mt-4 rounded-[18px] bg-white p-4 shadow-card">
        <div className="text-[16px] font-medium leading-7">{q.q}</div>
        <div className="mt-4 flex flex-col gap-2">
          {q.options.map((o, i) => {
            const isRight = i === q.answer;
            const isPicked = picked === i;
            return (
              <button
                key={o}
                onClick={() => pick(i)}
                className={`press flex h-[46px] items-center justify-between rounded-[12px] border px-3.5 text-left text-[14px] transition ${
                  picked === null
                    ? 'border-lineStrong bg-white'
                    : isRight
                      ? 'border-[#7FD79A] bg-[#F0FBF3] text-[#1B7A39]'
                      : isPicked
                        ? 'border-[#F3B4B4] bg-[#FFF3F3] text-[#B33A3A]'
                        : 'border-line bg-white text-ink3'
                }`}
              >
                <span>{o}</span>
                {picked !== null && isRight && <Check size={16} />}
                {picked !== null && isPicked && !isRight && <X size={16} />}
              </button>
            );
          })}
        </div>
      </div>

      {picked !== null && (
        <div className="rise-in mt-3 rounded-[16px] bg-[#FFFDF4] p-4 text-[13px] leading-[21px] text-ink ring-1 ring-[#F0E6C8]">
          <div className="mb-1 flex items-center gap-1 font-medium">
            <Lightbulb size={14} className="text-[#C69412]" /> 解析
          </div>
          {picked === q.answer ? '答对了！' : `正确答案是「${q.options[q.answer]}」。`}
          {tool.title.includes('俚语') && ' 俚语要看语境使用，别在正式邮件里用。'}
          {!tool.title.includes('俚语') && ' 记忆时把整句读出来，比单独背规则更有效。'}
        </div>
      )}

      <div className="mt-4">
        <Button block onClick={next} disabled={picked === null}>
          {index === QUIZ.length - 1 ? '查看结果' : '下一题'}
        </Button>
      </div>
    </div>
  );
}
