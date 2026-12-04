'use client';

import Link from 'next/link';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  Headphones,
  Keyboard,
  Mic,
  Phone,
  Settings2,
  Shuffle,
  Sparkles,
  SquarePen,
  Volume2,
  X,
} from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { TabBar } from '@/components/TabBar';
import { Sheet } from '@/components/ui/Sheet';
import { Chip } from '@/components/ui/Chip';
import { toast } from '@/components/ui/Toast';
import { Avatar } from '@/components/role/Avatar';
import { CorrectionCard } from '@/components/chat/CorrectionCard';
import { roleById } from '@/data/roles';
import { scenes } from '@/data/scenes';
import { courses } from '@/data/courses';
import { topicSuggestions } from '@/data/topics';
import { useApp, type Correction, type Session, type Turn } from '@/lib/store';
import { analyzeSentence, newWordsFrom } from '@/lib/corrections';
import { generateReply, topicOpener } from '@/lib/reply';
import { createRecognizer, speak, speechSupported, stopSpeaking, type SpeechHandle } from '@/lib/speech';
import { cn, dayAgoTime, uid } from '@/lib/utils';

type Msg = {
  id: string;
  role: 'user' | 'ai';
  text: string;
  revealed?: boolean;
  opening?: boolean;
  socket?: boolean;
  correction?: Correction | null;
};

type Status = 'idle' | 'listening' | 'thinking' | 'speaking';

const SIM_LINES: Record<string, string[]> = {
  examiner: [
    'I am from Shanghai, and I work as a product designer.',
    'I usually go to the gym after work, and I enjoy reading on weekends.',
    'I think public transport is important because it saves time and money.',
  ],
  kid: [
    'I like dinosaurs very much!',
    'I go to the park last Sunday with my dad.',
    'My favourite food is ice cream and pizza.',
  ],
  default: [
    'I go to Beijing last week for a meeting.',
    'I very like this movie because the story is interesting.',
    "He don't like coffee, but I drink it every morning.",
    'I want go to the park tomorrow with my friends.',
  ],
};

function ChatInner() {
  const params = useParams<{ roleId: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const role = roleById(params.roleId);
  const sceneId = search.get('scene');
  const topicParam = search.get('topic');
  const lessonId = search.get('lesson');
  const courseId = search.get('course');
  const source = (search.get('source') as Session['source']) ?? 'role';
  const scene = scenes.find((s) => s.id === sceneId);

  const course = courses.find((c) => c.id === courseId);
  const lesson = course?.lessons.find((l) => String(l.seq) === lessonId);

  const openingText = scene?.opening || lesson?.opening || role.openingLine;

  const settings = useApp((s) => s.settings);
  const setSettings = useApp((s) => s.setSettings);
  const isPro = useApp((s) => s.isPro);
  const remaining = useApp((s) => s.chatRemaining);
  const useQuota = useApp((s) => s.useQuota);
  const addFavorite = useApp((s) => s.addFavorite);
  const addSession = useApp((s) => s.addSession);
  const setCourseProgress = useApp((s) => s.setCourseProgress);
  const completeTopic = useApp((s) => s.completeTopic);

  const [messages, setMessages] = useState<Msg[]>(() => [
    { id: 'opening', role: 'ai', text: openingText, revealed: true, opening: true },
  ]);
  const [status, setStatus] = useState<Status>('idle');
  const [interim, setInterim] = useState('');
  const [textMode, setTextMode] = useState(false);
  const [draft, setDraft] = useState('');
  const [topicOpen, setTopicOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accentOpen, setAccentOpen] = useState(false);
  const [courseOpen, setCourseOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [quotaOpen, setQuotaOpen] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);

  const startedAt = useRef(Date.now());
  const turnRef = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const streamTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const recRef = useRef<SpeechHandle | null>(null);
  const statusRef = useRef<Status>('idle');
  const gotFinal = useRef(false);
  const messagesRef = useRef<Msg[]>(messages);
  const scrollRef = useRef<HTMLDivElement>(null);
  const simIndex = useRef(0);

  statusRef.current = status;
  messagesRef.current = messages;

  const pushTimer = (fn: () => void, ms: number) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
    return t;
  };

  useEffect(() => {
    const t = timers.current;
    return () => {
      t.forEach(clearTimeout);
      if (streamTimer.current) clearInterval(streamTimer.current);
      stopSpeaking();
      recRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, interim, status]);

  const speakAi = useCallback(
    (text: string) => {
      if (!settings.autoPlay) return;
      setStatus('speaking');
      speak(text, {
        accent: settings.accent,
        speed: settings.speed * 0.95,
        onEnd: () => {
          if (statusRef.current === 'speaking') setStatus('idle');
        },
      });
    },
    [settings.accent, settings.autoPlay, settings.speed],
  );

  const appendAi = useCallback(
    (text: string, correction: Correction | null = null) => {
      const id = uid();
      setStreamingId(id);
      setMessages((m) => [...m, { id, role: 'ai', text: '', revealed: !settings.blindMode, correction }]);
      let i = 0;
      speakAi(text);
      if (streamTimer.current) clearInterval(streamTimer.current);
      streamTimer.current = setInterval(() => {
        i += 1;
        setMessages((m) => m.map((x) => (x.id === id ? { ...x, text: text.slice(0, i) } : x)));
        if (i >= text.length) {
          if (streamTimer.current) clearInterval(streamTimer.current);
          setStreamingId(null);
        }
      }, 26);
    },
    [settings.blindMode, speakAi],
  );

  const finishTurn = useCallback(
    (userText: string) => {
      turnRef.current += 1;
      const topic = topicParam ?? scene?.title ?? '';
      const reply = generateReply(role, userText, {
        turn: turnRef.current,
        topic: topic || undefined,
      });
      const shouldCorrect = settings.correctionFreq !== 'off' && (settings.correctionFreq === 'every' || turnRef.current % 3 === 0);
      const correction = shouldCorrect ? analyzeSentence(userText, role.levelLabel) : null;
      setStatus('thinking');
      pushTimer(() => {
        appendAi(reply, correction);
        setStatus('idle');
      }, 620 + Math.random() * 400);
    },
    [appendAi, role, scene?.title, settings.correctionFreq, topicParam],
  );

  const submit = useCallback(
    (text: string) => {
      const value = text.trim();
      if (!value) {
        toast('没听清，再说一次？');
        return;
      }
      if (!isPro && remaining <= 0) {
        setQuotaOpen(true);
        return;
      }
      useQuota();
      setMessages((m) => [...m, { id: uid(), role: 'user', text: value, revealed: true }]);
      setDraft('');
      finishTurn(value);
    },
    [finishTurn, isPro, remaining, useQuota],
  );

  const simulate = () => {
    setStatus('listening');
    const pool = role.style === 'examiner' ? SIM_LINES.examiner : role.style === 'kid' ? SIM_LINES.kid : SIM_LINES.default;
    const line = pool[simIndex.current % pool.length];
    simIndex.current += 1;
    toast('当前浏览器不支持语音识别，已用示例语音继续演练');
    setInterim('');
    pushTimer(() => {
      setStatus('thinking');
      pushTimer(() => {
        setStatus('idle');
        submit(line);
      }, 500);
    }, 1100);
  };

  const startRecognition = () => {
    stopSpeaking();
    const rec = createRecognizer();
    if (!rec) {
      simulate();
      return;
    }
    recRef.current = rec;
    gotFinal.current = false;
    setStatus('listening');
    setInterim('');
    rec.start({
      accent: settings.accent,
      onPartial: (t) => setInterim(t),
      onResult: (t) => {
        gotFinal.current = true;
        setInterim('');
        setStatus('idle');
        if (t.trim()) submit(t);
        else toast('没听清，再说一次？');
      },
      onError: (err) => {
        gotFinal.current = true;
        setStatus('idle');
        setInterim('');
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          toast('麦克风权限未开启，可改用文字输入或模拟模式');
        } else if (err === 'no-speech') {
          toast('没听清，再说一次？');
        } else {
          simulate();
        }
      },
      onEnd: () => {
        setStatus((s) => (s === 'listening' ? 'idle' : s));
        setTimeout(() => {
          if (!gotFinal.current) {
            setInterim('');
            setStatus('idle');
            toast('没听清，再说一次？');
          }
        }, 120);
      },
    });
  };

  const onMic = () => {
    if (status === 'listening') {
      recRef.current?.stop();
      return;
    }
    if (!isPro && remaining <= 0) {
      setQuotaOpen(true);
      return;
    }
    if (status === 'speaking') stopSpeaking();
    startRecognition();
  };

  const toggleReveal = (id: string) =>
    setMessages((m) => m.map((x) => (x.id === id ? { ...x, revealed: true } : x)));

  const doNewSession = () => {
    stopSpeaking();
    if (streamTimer.current) clearInterval(streamTimer.current);
    timers.current.forEach(clearTimeout);
    timers.current = [];
    turnRef.current = 0;
    startedAt.current = Date.now();
    setStatus('idle');
    setInterim('');
    setMessages([{ id: 'opening', role: 'ai', text: openingText, revealed: true, opening: true }]);
    toast('已新建一次练习');
  };

  const finish = () => {
    setConfirmOpen(false);
    stopSpeaking();
    if (streamTimer.current) clearInterval(streamTimer.current);
    const turns: Turn[] = [];
    const list = messagesRef.current;
    for (let i = 0; i < list.length; i += 1) {
      const m = list[i];
      if (m.role !== 'user') continue;
      const ai = list[i + 1]?.role === 'ai' ? list[i + 1] : null;
      turns.push({
        seq: turns.length + 1,
        userText: m.text,
        aiText: ai?.text ?? '',
        correction: ai?.correction ?? null,
        at: Date.now(),
      });
    }
    const id = uid();
    const session: Session = {
      id,
      roleId: role.id,
      source,
      sceneId: scene?.id,
      lessonId: lessonId ?? undefined,
      courseId: courseId ?? undefined,
      startedAt: startedAt.current,
      endedAt: Date.now(),
      turns,
    };
    addSession(session);
    if (course && lesson) {
      const pct = Math.round(((lesson.seq - 1) / course.lessons.length) * 100);
      setCourseProgress(course.id, Math.max(20, pct + Math.round(100 / course.lessons.length)));
    }
    if (topicParam) completeTopic();
    router.push(`/report/${id}`);
  };

  const onTopic = (topic: string) => {
    setTopicOpen(false);
    if (!isPro && remaining <= 0) {
      setQuotaOpen(true);
      return;
    }
    useQuota();
    const line = topicOpener(role, topic, turnRef.current);
    appendAi(line, null);
  };

  const quotaLeft = isPro ? '无限' : `${remaining} 轮`;
  const isRecording = status === 'listening';
  const suggestions = useMemo(() => topicSuggestions[turnRef.current % topicSuggestions.length], []);

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <header className="relative flex h-[46px] shrink-0 items-center px-3">
        <button
          onClick={() => setConfirmOpen(true)}
          aria-label="结束本次练习"
          className="press -ml-1 rounded-full p-1.5"
        >
          <ArrowLeft size={22} />
        </button>
        <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2">
          <Avatar emoji={role.emoji} size={30} gradient={role.cardGradient} />
          <span className="max-w-[140px] truncate text-[16px] font-semibold">{role.shortName}</span>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button
            aria-label="朗读开场白"
            onClick={() => speak(openingText, { accent: settings.accent, speed: settings.speed })}
            className="press rounded-full p-1.5 text-[#37B85B]"
          >
            <Volume2 size={20} />
          </button>
          <button aria-label="对话设置" onClick={() => setSettingsOpen(true)} className="press rounded-full p-1.5">
            <Settings2 size={20} />
          </button>
        </div>
      </header>

      <PromoBar />

      <div ref={scrollRef} className="scroll-y flex-1 px-4 pb-3">
        <div className="py-2 text-center text-[11px] text-ink3">{dayAgoTime(0)}</div>

        {scene && (
          <div className="mb-3 rounded-[14px] bg-white/70 px-3 py-2.5 text-[11px] leading-5 text-ink2 ring-1 ring-line">
            <div className="mb-1 font-medium text-ink">
              场景任务 · {scene.title}
              <span className="ml-1 font-normal text-ink3">{scene.goals.length} 个目标</span>
            </div>
            {scene.goals.map((g, i) => (
              <div key={g} className="flex items-start gap-1.5">
                <span className="text-[#37B85B]">{i + 1}.</span>
                <span>{g}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mb-1 flex justify-end">
          <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] text-ink3 ring-1 ring-line">
            {isPro ? 'PRO · 无限对话' : `今日剩余 ${remaining} 轮`}
          </span>
        </div>

        <div className="flex flex-col gap-3.5">
          {messages.map((m, idx) =>
            m.role === 'ai' ? (
              <div key={m.id} className="rise-in">
                <div
                  className={cn(
                    'relative rounded-[18px] bg-white px-3.5 py-3 text-[15px] leading-[23px] text-ink shadow-[0_1px_6px_rgba(20,20,20,0.05)]',
                    m.opening ? 'rounded-tl-[14px]' : 'rounded-tl-[6px]',
                  )}
                >
                  {settings.blindMode && !m.revealed ? (
                    <button onClick={() => toggleReveal(m.id)} className="block w-full select-none text-left">
                      <span className="blur-[5px]" aria-hidden>
                        {m.text || openingText}
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center rounded-[18px] bg-white/40">
                        <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[12px] text-ink2 shadow-sm">
                          <Headphones size={14} /> 点击查看文字
                        </span>
                      </span>
                    </button>
                  ) : (
                    <>
                      <span>{m.text}</span>
                      {streamingId === m.id && <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-ink align-middle" />}
                    </>
                  )}
                  <div className="mt-2 flex items-center gap-4 text-ink3">
                    <button
                      aria-label="朗读这条消息"
                      onClick={() => speak(m.text || openingText, { accent: settings.accent, speed: settings.speed })}
                      className="press"
                    >
                      <Volume2 size={15} className="text-[#37B85B]" />
                    </button>
                    <button
                      aria-label="查看文字"
                      onClick={() => toggleReveal(m.id)}
                      className="press"
                    >
                      <Keyboard size={15} />
                    </button>
                    <button
                      aria-label="收藏这句"
                      onClick={() => {
                        addFavorite({ type: 'sentence', text: m.text, meta: role.name, roleId: role.id });
                        toast('已收藏到「我的收藏」');
                      }}
                      className="press"
                    >
                      <Sparkles size={15} />
                    </button>
                  </div>
                </div>

                {m.opening && idx === 0 && (
                  <div className="mt-2 text-center text-[11px] text-ink3">
                    想要边看文字边听，可在设置中关闭盲听模式
                    <button onClick={() => setSettingsOpen(true)} className="ml-1 text-[#37B85B]">
                      去设置
                    </button>
                  </div>
                )}
                {m.opening && <div className="mt-1 text-center text-[10px] text-ink3/80">内容由 AI 生成</div>}

                {m.correction && (
                  <div className="mt-2.5">
                    <CorrectionCard
                      correction={m.correction}
                      isPro={isPro}
                      accent={settings.accent}
                      onFavorite={(text) => {
                        addFavorite({ type: 'sentence', text, meta: `纠错 · ${role.name}`, roleId: role.id });
                        toast('已收藏好句');
                      }}
                      onUnlock={() => router.push('/paywall?placement=chat_limit')}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div key={m.id} className="rise-in flex justify-end">
                <div className="max-w-[80%] rounded-[18px] rounded-tr-[6px] bg-accentInk px-3.5 py-2.5 text-[15px] leading-[23px] text-white">
                  {m.text}
                </div>
              </div>
            ),
          )}

          {status === 'thinking' && (
            <div className="flex justify-start">
              <div className="rounded-[18px] rounded-tl-[6px] bg-white px-4 py-3 shadow-sm">
                <span className="dot-1 inline-block h-1.5 w-1.5 rounded-full bg-ink3" />
                <span className="dot-2 ml-1 inline-block h-1.5 w-1.5 rounded-full bg-ink3" />
                <span className="dot-3 ml-1 inline-block h-1.5 w-1.5 rounded-full bg-ink3" />
              </div>
            </div>
          )}

          {isRecording && (
            <div className="flex justify-end">
              <div className="flex items-center gap-2 rounded-[18px] rounded-tr-[6px] bg-accentInk/90 px-3.5 py-2.5 text-[14px] italic text-white/85">
                <span className="flex h-4 items-end gap-[2px]">
                  {[0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className="w-[2px] rounded-full bg-[#C9F06B]"
                      style={{
                        height: `${6 + ((i * 5) % 12)}px`,
                        animation: `dotJump 0.9s infinite ${i * 120}ms`,
                      }}
                    />
                  ))}
                </span>
                {interim || '正在听你说…'}
              </div>
            </div>
          )}
        </div>

        <div className="h-4" />
      </div>

      {/* 工具条 */}
      <div className="scroll-x flex shrink-0 gap-2 px-3 pb-2 pt-1">
        <ToolbarBtn onClick={() => setCourseOpen(true)}>
          <BookOpen size={14} />
          AI 精讲课
          <span className="ml-0.5 rounded-full bg-[#FF5B4A] px-1.5 text-[9px] leading-4 text-white">New</span>
        </ToolbarBtn>
        <ToolbarBtn onClick={() => setAccentOpen(true)}>
          <span className="text-[11px]">🌐</span>
          {settings.accent === 'en-US' ? '英语(美)' : settings.accent === 'en-GB' ? '英语(英)' : '英语(澳)'}
        </ToolbarBtn>
        <ToolbarBtn onClick={() => setSettingsOpen(true)}>
          <Settings2 size={14} />
          对话设置
        </ToolbarBtn>
        <ToolbarBtn onClick={() => setTopicOpen(true)}>
          <Shuffle size={14} />
          换话题
        </ToolbarBtn>
        <ToolbarBtn onClick={doNewSession}>
          <SquarePen size={14} />
          New
        </ToolbarBtn>
        <ToolbarBtn onClick={() => setTextMode((v) => !v)}>
          <Keyboard size={14} />
          打字
        </ToolbarBtn>
      </div>

      {/* 输入区 */}
      <div className="shrink-0 px-3 pb-2">
        {textMode && (
          <div className="mb-2 flex items-center gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submit(draft);
              }}
              placeholder="用英文输入你想说的…"
              className="h-11 flex-1 rounded-full bg-white px-4 text-[14px] outline-none ring-1 ring-line placeholder:text-ink3"
            />
            <button
              onClick={() => submit(draft)}
              className="press-sm h-11 rounded-full bg-primary px-4 text-[14px] font-medium"
            >
              发送
            </button>
          </div>
        )}
        {!isPro && remaining <= 0 ? (
          <button
            onClick={() => setQuotaOpen(true)}
            className="press-sm flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#FFF3D9] text-[15px] font-medium text-[#8A5A00]"
          >
            今日额度已用完 · 开通 PRO 无限说
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={onMic}
              aria-label={isRecording ? '结束录音' : '点击说话'}
              className={cn(
                'press-sm relative flex h-[54px] flex-1 items-center justify-center gap-2 rounded-full text-[16px] font-medium transition-colors',
                isRecording ? 'bg-[#FF5A5A] text-white' : 'bg-white text-ink shadow-[0_2px_10px_rgba(20,20,20,0.06)]',
              )}
            >
              {isRecording && (
                <>
                  <span className="mic-ring absolute left-8 h-8 w-8 rounded-full bg-white/40" />
                  <span className="mic-ring-delay absolute left-8 h-8 w-8 rounded-full bg-white/40" />
                </>
              )}
              <Mic size={19} className={isRecording ? 'text-white' : 'text-[#37B85B]'} />
              {isRecording ? '聆听中… 点击结束' : '点击说话'}
            </button>
            <button
              aria-label="模拟通话"
              onClick={() => {
                if (!speechSupported()) simulate();
                else toast('当前为语音对话演示，直接点「点击说话」即可');
              }}
              className="press-sm flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[linear-gradient(180deg,#5FD875,#33B657)] text-white shadow-[0_6px_16px_rgba(63,195,95,0.3)]"
            >
              <Phone size={21} fill="currentColor" strokeWidth={0} />
            </button>
          </div>
        )}
      </div>

      <TabBar active="discover" />

      {/* 换话题 */}
      <Sheet open={topicOpen} onClose={() => setTopicOpen(false)} title="换个话题">
        <p className="mb-3 text-[12px] text-ink3">为你推荐 · 与 {role.shortName} 相关</p>
        <div className="flex flex-col gap-2">
          {suggestions.map((t) => (
            <button
              key={t}
              onClick={() => onTopic(t)}
              className="press flex items-center justify-between rounded-[14px] bg-white px-4 py-3 text-left text-[14px]"
            >
              <span>{t}</span>
              <span className="text-ink3">›</span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="也可以自己输入一个话题"
            className="h-11 flex-1 rounded-full bg-white px-4 text-[13px] outline-none ring-1 ring-line"
          />
          <button
            onClick={() => {
              if (!draft.trim()) return toast('先输入一个话题');
              const t = draft.trim();
              setDraft('');
              onTopic(t);
            }}
            className="press-sm h-11 rounded-full bg-primary px-4 text-[13px] font-medium"
          >
            开始
          </button>
        </div>
        <button
          onClick={() => onTopic(suggestions[Math.floor(Math.random() * suggestions.length)])}
          className="press mt-3 flex w-full items-center justify-center gap-1.5 text-[12px] text-ink3"
        >
          <Shuffle size={13} /> 随机来一个
        </button>
      </Sheet>

      {/* 对话设置 */}
      <Sheet open={settingsOpen} onClose={() => setSettingsOpen(false)} title="对话设置">
        <SetRow label="语速">
          <div className="flex gap-2">
            {[0.8, 1, 1.2].map((v) => (
              <Chip key={v} size="sm" active={settings.speed === v} onClick={() => setSettings({ speed: v as 0.8 | 1 | 1.2 })}>
                {v.toFixed(1)}x
              </Chip>
            ))}
          </div>
        </SetRow>
        <SetRow label="口音">
          <div className="flex gap-2">
            {[
              ['en-US', '美音'],
              ['en-GB', '英音'],
              ['en-AU', '澳音'],
            ].map(([v, label]) => (
              <Chip
                key={v}
                size="sm"
                active={settings.accent === v}
                onClick={() => setSettings({ accent: v as 'en-US' | 'en-GB' | 'en-AU' })}
              >
                {label}
              </Chip>
            ))}
          </div>
        </SetRow>
        <SetRow label="难度">
          <div className="flex flex-wrap gap-2">
            {['入门', '初级', '中级', '高级'].map((v) => (
              <Chip
                key={v}
                size="sm"
                active={settings.difficulty === v}
                onClick={() => setSettings({ difficulty: v as '入门' | '初级' | '中级' | '高级' })}
              >
                {v}
              </Chip>
            ))}
          </div>
        </SetRow>
        <SetRow label="纠错频率">
          <div className="flex gap-2">
            {[
              ['every', '每轮'],
              ['three', '每 3 轮'],
              ['off', '关闭'],
            ].map(([v, l]) => (
              <Chip
                key={v}
                size="sm"
                active={settings.correctionFreq === v}
                onClick={() => setSettings({ correctionFreq: v as 'every' | 'three' | 'off' })}
              >
                {l}
              </Chip>
            ))}
          </div>
        </SetRow>
        <ToggleRow label="盲听模式" desc="先听声音，点击气泡再看文字" value={settings.blindMode} onChange={(v) => setSettings({ blindMode: v })} />
        <ToggleRow label="自动朗读回复" desc="AI 回复时自动播放语音" value={settings.autoPlay} onChange={(v) => setSettings({ autoPlay: v })} />
        <ToggleRow
          label="未成年人模式"
          desc="关闭毒舌/恋爱类角色，语速更慢，过滤更严格"
          value={settings.minorMode}
          onChange={(v) => setSettings({ minorMode: v })}
        />
      </Sheet>

      {/* 口音快捷 */}
      <Sheet open={accentOpen} onClose={() => setAccentOpen(false)} title="选择口音">
        <div className="flex flex-col gap-2">
          {[
            ['en-US', '英语（美）', '🇺🇸'],
            ['en-GB', '英语（英）', '🇬🇧'],
            ['en-AU', '英语（澳）', '🇦🇺'],
          ].map(([v, label, flag]) => (
            <button
              key={v}
              onClick={() => {
                setSettings({ accent: v as 'en-US' | 'en-GB' | 'en-AU' });
                setAccentOpen(false);
              }}
              className={cn(
                'press flex h-[52px] items-center justify-between rounded-[14px] bg-white px-4 text-[15px]',
                settings.accent === v && 'ring-2 ring-primary',
              )}
            >
              <span className="flex items-center gap-2">
                <span>{flag}</span>
                {label}
              </span>
              {settings.accent === v && <span className="text-[12px] text-[#37B85B]">当前</span>}
            </button>
          ))}
        </div>
      </Sheet>

      {/* 课程推荐 */}
      <Sheet open={courseOpen} onClose={() => setCourseOpen(false)} title="AI 精讲课">
        <p className="mb-3 text-[12px] text-ink3">和 {role.shortName} 一起，把刚才聊到的内容学成课</p>
        <div className="flex flex-col gap-2">
          {courses.slice(0, 4).map((c) => (
            <Link
              key={c.id}
              href={`/course/${c.id}`}
              className="press flex items-center gap-3 rounded-[14px] bg-white p-3"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] text-[19px]" style={{ background: c.cover }}>
                {c.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium">{c.title}</span>
                <span className="block text-[11px] text-ink3">{c.levelLabel} · {c.lessons.length} 节</span>
              </span>
              <span className="text-[12px] text-[#37B85B]">试学</span>
            </Link>
          ))}
        </div>
      </Sheet>

      {/* 结束确认 */}
      {confirmOpen && (
        <div className="absolute inset-0 z-[70] flex items-center justify-center px-8">
          <button aria-label="取消" onClick={() => setConfirmOpen(false)} className="absolute inset-0 bg-black/30" />
          <div className="rise-in relative w-full rounded-[22px] bg-white p-5 text-center">
            <div className="text-[17px] font-semibold">结束本次练习？</div>
            <p className="mt-1.5 text-[13px] leading-5 text-ink2">
              会为你生成一份练习报告，包含轮次、纠错和新词。
            </p>
            <div className="mt-4 flex gap-2">
              <button onClick={() => setConfirmOpen(false)} className="press-sm h-11 flex-1 rounded-full bg-[#F4F2EC] text-[15px]">
                继续练
              </button>
              <button onClick={finish} className="press-sm h-11 flex-1 rounded-full bg-primary text-[15px] font-semibold">
                结束并看报告
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 额度用尽 */}
      <Sheet open={quotaOpen} onClose={() => setQuotaOpen(false)} title="今日额度已用完">
        <p className="text-[13px] leading-[21px] text-ink2">
          免费用户每天 20 轮语音对话。开通 PRO 即可无限对话，并解锁全部角色、商务版改写和 AI 情景课。
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <button
            onClick={() => router.push('/paywall?placement=chat_limit')}
            className="press-sm h-12 w-full rounded-full bg-primary text-[16px] font-semibold"
          >
            开通 PRO 无限说
          </button>
          <button onClick={() => setQuotaOpen(false)} className="press h-10 text-[13px] text-ink3">
            明天再来（文字模式仍可继续 5 轮）
          </button>
        </div>
      </Sheet>
    </div>
  );
}

function ToolbarBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="press flex h-[34px] shrink-0 items-center gap-1.5 rounded-full bg-white px-3 text-[12px] text-ink ring-1 ring-line"
    >
      {children}
    </button>
  );
}

function SetRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <div className="mb-2 text-[13px] text-ink2">{label}</div>
      {children}
    </div>
  );
}

function ToggleRow({
  label,
  desc,
  value,
  onChange,
}: {
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between border-t border-line/70 py-3">
      <div>
        <div className="text-[14px]">{label}</div>
        <div className="mt-0.5 text-[11px] text-ink3">{desc}</div>
      </div>
      <button
        onClick={() => onChange(!value)}
        aria-label={label}
        aria-pressed={value}
        className={cn('relative h-[26px] w-[46px] rounded-full transition-colors', value ? 'bg-[#37B85B]' : 'bg-[#DEDBD3]')}
      >
        <span
          className={cn(
            'absolute top-[2px] h-[22px] w-[22px] rounded-full bg-white shadow transition-all',
            value ? 'left-[22px]' : 'left-[2px]',
          )}
        />
      </button>
    </div>
  );
}

function PromoBar() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <Link href="/paywall?placement=chat_promo" className="relative z-10 flex h-10 shrink-0 items-center gap-2 bg-[#F3FBE4] px-2.5 text-[12.5px] text-[#3F4A22]">
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
        }}
        aria-label="关闭"
        className="press rounded-full p-1"
      >
        <X size={14} />
      </button>
      <span className="flex h-[17px] items-center rounded-[4px] bg-gradient-to-b from-[#F2DBA0] to-[#D9B45F] px-1 text-[8px] font-bold text-[#4A3410]">PRO</span>
      <span className="truncate">【重要】终身会员限时活动，打卡0元购</span>
      <span className="ml-auto text-ink3">›</span>
    </Link>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="flex h-full items-center justify-center text-[13px] text-ink3">加载对话…</div>}>
      <ChatInner />
    </Suspense>
  );
}
