'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/Toast';

const GOALS = [
  { v: '雅思', emoji: '🎯', desc: '考试提分，练 Part 1–3' },
  { v: '日常口语', emoji: '☕', desc: '旅行、点餐、闲聊不卡壳' },
  { v: '职场英语', emoji: '💼', desc: '会议、邮件、面试表达' },
  { v: '陪孩子学', emoji: '🧸', desc: '和孩子一起开口说' },
];

const LEVELS = [
  { v: '入门', label: 'A1 · 入门', desc: '能说单词和短句' },
  { v: '初级', label: 'A2–B1 · 初级', desc: '能完成简单对话' },
  { v: '中级', label: 'B2 · 中级', desc: '能表达观点，偶尔卡住' },
  { v: '高级', label: 'C1 · 高级', desc: '想更地道、更自然' },
];

const ACCENTS = [
  { v: 'en-US', label: '美音', emoji: '🇺🇸', desc: '通用，影视资源多' },
  { v: 'en-GB', label: '英音', emoji: '🇬🇧', desc: '雅思考试常用' },
  { v: 'en-AU', label: '澳音', emoji: '🇦🇺', desc: '轻松、节奏快' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const updateUser = useApp((s) => s.updateUser);
  const setSettings = useApp((s) => s.setSettings);
  const setOnboarded = useApp((s) => s.setOnboarded);
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState('雅思');
  const [level, setLevel] = useState('初级');
  const [accent, setAccent] = useState<'en-US' | 'en-GB' | 'en-AU'>('en-US');

  const finish = (skip = false) => {
    if (!skip) {
      updateUser({ goal, level, accent });
      setSettings({ accent });
    }
    setOnboarded(true);
    toast(skip ? '已跳过，随时可以在设置里调整' : '已为你准备好学习计划');
    router.push('/home');
  };

  return (
    <div className="flex h-full flex-col bg-[linear-gradient(180deg,#F2F8D9_0%,#F7F6F2_40%)]">
      <StatusBar />
      <div className="flex items-center justify-between px-4">
        <button
          onClick={() => (step === 0 ? finish(true) : setStep((s) => s - 1))}
          aria-label={step === 0 ? '跳过' : '上一步'}
          className="press -ml-1 rounded-full p-1 text-ink2"
        >
          {step === 0 ? <span className="text-[13px]">跳过</span> : <ArrowLeft size={21} />}
        </button>
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className={cn('h-1.5 rounded-full transition-all', i === step ? 'w-5 bg-[#37B85B]' : 'w-1.5 bg-[#D8D5CB]')} />
          ))}
        </div>
        <span className="w-8" />
      </div>

      <div className="scroll-y flex-1 px-5 pb-4 pt-5">
        {step === 0 && (
          <div className="rise-in">
            <div className="text-[11px] tracking-[0.18em] text-[#6E8A3A]">STEP 1 / 3</div>
            <h1 className="mt-2 text-[26px] font-bold leading-9">你学英语，是为了什么？</h1>
            <p className="mt-1 text-[13px] text-ink3">选一个最接近的，AI 会据此安排话题和难度。</p>
            <div className="mt-5 flex flex-col gap-2.5">
              {GOALS.map((g) => (
                <button
                  key={g.v}
                  onClick={() => setGoal(g.v)}
                  className={cn(
                    'press flex items-center gap-3 rounded-[16px] bg-white p-4 text-left transition',
                    goal === g.v ? 'ring-2 ring-[#37B85B]' : 'ring-1 ring-line',
                  )}
                >
                  <span className="text-[26px]">{g.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium">{g.v}</span>
                    <span className="mt-0.5 block text-[11px] text-ink3">{g.desc}</span>
                  </span>
                  {goal === g.v && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#37B85B] text-white">
                      <Check size={12} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="rise-in">
            <div className="text-[11px] tracking-[0.18em] text-[#6E8A3A]">STEP 2 / 3</div>
            <h1 className="mt-2 text-[26px] font-bold leading-9">现在的你，大概在哪个水平？</h1>
            <p className="mt-1 text-[13px] text-ink3">不确定也没关系，对话中会动态调整。</p>
            <div className="mt-5 flex flex-col gap-2.5">
              {LEVELS.map((l) => (
                <button
                  key={l.v}
                  onClick={() => setLevel(l.v)}
                  className={cn(
                    'press flex items-center justify-between rounded-[16px] bg-white p-4 text-left transition',
                    level === l.v ? 'ring-2 ring-[#37B85B]' : 'ring-1 ring-line',
                  )}
                >
                  <span>
                    <span className="block text-[15px] font-medium">{l.label}</span>
                    <span className="mt-0.5 block text-[11px] text-ink3">{l.desc}</span>
                  </span>
                  <span
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded-full border',
                      level === l.v ? 'border-[#37B85B] bg-[#37B85B] text-white' : 'border-[#D8D5CB]',
                    )}
                  >
                    {level === l.v && <Check size={12} />}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="rise-in">
            <div className="text-[11px] tracking-[0.18em] text-[#6E8A3A]">STEP 3 / 3</div>
            <h1 className="mt-2 text-[26px] font-bold leading-9">想听哪种口音？</h1>
            <p className="mt-1 text-[13px] text-ink3">之后可以在对话设置里随时切换。</p>
            <div className="mt-5 flex flex-col gap-2.5">
              {ACCENTS.map((a) => (
                <button
                  key={a.v}
                  onClick={() => setAccent(a.v as 'en-US' | 'en-GB' | 'en-AU')}
                  className={cn(
                    'press flex items-center gap-3 rounded-[16px] bg-white p-4 text-left transition',
                    accent === a.v ? 'ring-2 ring-[#37B85B]' : 'ring-1 ring-line',
                  )}
                >
                  <span className="text-[26px]">{a.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium">{a.label}</span>
                    <span className="mt-0.5 block text-[11px] text-ink3">{a.desc}</span>
                  </span>
                  {accent === a.v && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#37B85B] text-white">
                      <Check size={12} />
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-[12px] bg-white/70 px-3 py-2.5 text-[11px] leading-5 text-ink2 ring-1 ring-line">
              <Sparkles size={13} className="mt-[3px] shrink-0 text-[#6E8A3A]" />
              完成后会先送你 3 个小任务，大约 9 分钟，就能听到自己开口说英语。
            </div>
          </div>
        )}
      </div>

      <div className="shrink-0 px-5 pb-5">
        <Button block onClick={() => (step < 2 ? setStep((s) => s + 1) : finish())}>
          {step < 2 ? '下一步' : '开始说英语'}
          {step === 2 && <Sparkles size={16} />}
        </Button>
      </div>
    </div>
  );
}
