'use client';

import Link from 'next/link';
import { ArrowLeft, Check, ChevronRight, Play, Sparkles } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { TabBar } from '@/components/TabBar';
import { Progress } from '@/components/ui/Skeleton';
import { useApp } from '@/lib/store';
import { wordbooks, wordsByBook } from '@/data/words';

export default function WordsPage() {
  const activeBook = useApp((s) => s.activeBook);
  const setBook = useApp((s) => s.setBook);
  const wordProgress = useApp((s) => s.wordProgress);
  const dailyWordDone = useApp((s) => s.dailyWordDone);

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="flex items-center justify-between px-4 pb-2 pt-1">
        <div className="flex items-center gap-2">
          <Link href="/me" aria-label="返回" className="press -ml-1 rounded-full p-1">
            <ArrowLeft size={22} />
          </Link>
          <h1 className="text-[20px] font-semibold">背单词</h1>
        </div>
        <span className="rounded-full bg-[#F3FBE4] px-2.5 py-1 text-[11px] text-[#4C6A20]">
          今日已学 {dailyWordDone}/10
        </span>
      </div>

      <div className="scroll-y flex-1 px-4 pb-24">
        <div className="rounded-[16px] bg-[linear-gradient(135deg,#26324A,#46577A)] p-4 text-white">
          <div className="flex items-center gap-1.5 text-[11px] text-white/60">
            <Sparkles size={12} className="text-[#D8F58D]" /> 今日计划
          </div>
          <div className="mt-1 text-[19px] font-semibold">
            {Math.max(0, 10 - dailyWordDone)} 个新词 · {Math.max(0, 5 - dailyWordDone)} 个复习
          </div>
          <p className="mt-1 text-[11px] leading-5 text-white/60">约 6 分钟，按记忆曲线安排，不用自己规划。</p>
          <Link
            href={`/words/${activeBook}`}
            className="press-sm mt-3 flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary text-[14px] font-semibold text-primaryInk"
          >
            <Play size={13} fill="currentColor" /> 开始今日学习
          </Link>
        </div>

        <h2 className="mb-2 mt-5 text-[16px] font-semibold">选择词书</h2>
        <div className="flex flex-col gap-2.5">
          {wordbooks.map((b) => {
            const bookWords = wordsByBook(b.id);
            const learned = bookWords.filter((w) => wordProgress[w.id]?.state === 2).length;
            const started = bookWords.filter((w) => Boolean(wordProgress[w.id])).length;
            const pct = Math.round((started / b.total) * 100);
            const active = b.id === activeBook;
            return (
              <div
                key={b.id}
                className={`rounded-[16px] bg-white p-3.5 shadow-[0_1px_8px_rgba(20,20,20,0.04)] ${active ? 'ring-2 ring-[#37B85B]' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-[56px] w-[46px] shrink-0 items-center justify-center rounded-[9px] text-[10px] font-bold text-white"
                    style={{ background: b.cover }}
                  >
                    {b.badge}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[15px] font-medium">{b.name}</span>
                      {active && (
                        <span className="flex items-center gap-0.5 rounded-full bg-[#E8F7EC] px-1.5 text-[9px] text-[#2E9E4C]">
                          <Check size={9} /> 当前
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-ink3">{b.subtitle} · {b.total} 词</div>
                    <Progress value={pct} className="mt-2" tone={active ? 'green' : 'primary'} />
                    <div className="mt-1 flex justify-between text-[10px] text-ink3">
                      <span>已掌握 {learned}</span>
                      <span>{pct}%</span>
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 flex gap-2">
                  <button
                    onClick={() => setBook(b.id)}
                    className="press-sm h-9 flex-1 rounded-full bg-[#F4F2EC] text-[12px] text-ink2 disabled:opacity-50"
                    disabled={active}
                  >
                    {active ? '正在学习' : '设为当前词书'}
                  </button>
                  <Link href={`/words/${b.id}`} className="flex-1">
                    <button className="press-sm h-9 w-full rounded-full bg-primary text-[12px] font-medium">
                      {started ? '继续学习' : '开始学习'}
                    </button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-[14px] bg-white/70 px-4 py-3 text-[11px] leading-5 text-ink3 ring-1 ring-line">
          学习方式：先看单词和例句 → 选择「认识 / 不认识」→ 5 道选择题巩固。认识的词会按 1、2、30 天的间隔复习。
        </div>

        <Link href="/me/stats" className="press mt-4 flex items-center justify-between rounded-[14px] bg-white px-4 py-3.5 text-[13px] shadow-[0_1px_6px_rgba(20,20,20,0.04)]">
          查看学习数据
          <ChevronRight size={16} className="text-ink3" />
        </Link>
      </div>

      <TabBar active="me" />
    </div>
  );
}
