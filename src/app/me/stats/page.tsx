'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Flame, Sparkles, Trophy } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { Progress, EmptyState } from '@/components/ui/Skeleton';
import { Avatar } from '@/components/role/Avatar';
import { useApp } from '@/lib/store';
import { roleById } from '@/data/roles';
import { formatDuration } from '@/lib/utils';
import { estimateLevel } from '@/lib/reply';

export default function StatsPage() {
  const sessions = useApp((s) => s.sessions);
  const streak = useApp((s) => s.streak);
  const coin = useApp((s) => s.coin);
  const wordProgress = useApp((s) => s.wordProgress);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const stats = useMemo(() => {
    const totalSec = sessions.reduce((n, s) => n + Math.max(0, (s.endedAt - s.startedAt) / 1000), 0);
    const turns = sessions.reduce((n, s) => n + s.turns.length, 0);
    const corrections = sessions.reduce((n, s) => n + s.turns.filter((t) => t.correction?.hasError).length, 0);
    const learned = Object.values(wordProgress).filter((w) => w.state === 2).length;
    const allText = sessions.flatMap((s) => s.turns.map((t) => t.userText));
    const level = estimateLevel(allText, corrections);

    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      const next = d.getTime() + 86400000;
      const n = sessions.filter((s) => s.endedAt >= d.getTime() && s.endedAt < next).length;
      return { label: ['日', '一', '二', '三', '四', '五', '六'][d.getDay()], n, today: i === 6 };
    });
    return { totalSec, turns, corrections, learned, level, days };
  }, [sessions, wordProgress]);

  const max = Math.max(1, ...stats.days.map((d) => d.n));

  if (!mounted) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <div className="flex flex-1 items-center justify-center text-[13px] text-ink3">加载中…</div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="flex items-center gap-2 px-4 pb-2 pt-1">
        <Link href="/me" aria-label="返回" className="press -ml-1 rounded-full p-1">
          <ArrowLeft size={22} />
        </Link>
        <h1 className="text-[20px] font-semibold">学习数据</h1>
      </div>

      <div className="scroll-y flex-1 px-4 pb-8">
        <div className="rounded-[20px] bg-[linear-gradient(135deg,#26284C,#3C3F72)] p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] text-white/60">当前水平</div>
              <div className="mt-0.5 text-[26px] font-semibold text-[#D8F58D]">{stats.level}</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-white/60">累计练习</div>
              <div className="num mt-0.5 text-[20px] font-semibold">{Math.round(stats.totalSec / 60)} 分钟</div>
            </div>
          </div>
          <div className="mt-3 flex gap-3 text-[11px] text-white/70">
            <span className="flex items-center gap-1"><Flame size={13} className="text-[#F59A3C]" /> 连续 {streak} 天</span>
            <span className="flex items-center gap-1"><Trophy size={13} className="text-[#E8C87A]" /> {coin} 金币</span>
            <span>{sessions.length} 次练习</span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { v: stats.turns, l: '对话轮次' },
            { v: stats.corrections, l: '纠错次数' },
            { v: stats.learned, l: '掌握单词' },
          ].map((x) => (
            <div key={x.l} className="rounded-[14px] bg-white py-3 text-center shadow-[0_1px_6px_rgba(20,20,20,0.04)]">
              <div className="num text-[22px] font-semibold leading-6">{x.v}</div>
              <div className="mt-1 text-[11px] text-ink3">{x.l}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-[16px] bg-white p-4 shadow-card">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[14px] font-medium">近 7 天练习</span>
            <span className="text-[10px] text-ink3">按完成次数统计</span>
          </div>
          <div className="flex h-[104px] items-end justify-between gap-2 px-1">
            {stats.days.map((d, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-[76px] w-full items-end justify-center">
                  <div
                    className="w-full max-w-[26px] rounded-t-[6px] transition-all"
                    style={{
                      height: `${Math.max(6, (d.n / max) * 76)}px`,
                      background: d.today ? '#3FC35F' : d.n > 0 ? '#C9F06B' : '#EFEDE6',
                    }}
                  />
                </div>
                <span className={`text-[10px] ${d.today ? 'text-[#2E9E4C]' : 'text-ink3'}`}>{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-2 mt-5 flex items-center justify-between">
          <h2 className="text-[16px] font-semibold">最近练习</h2>
          <Link href="/me/favorites" className="text-[11px] text-ink3">
            我的收藏 <ChevronRight size={12} className="inline" />
          </Link>
        </div>

        {sessions.length === 0 ? (
          <EmptyState
            emoji="🎙️"
            title="还没有练习记录"
            desc="和任意外教聊 1 分钟，这里就会出现你的第一份报告。"
            action={
              <Link href="/home">
                <span className="press-sm inline-flex h-10 items-center rounded-full bg-primary px-5 text-[13px] font-medium">
                  去练一轮
                </span>
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-2">
            {sessions.slice(0, 8).map((s) => {
              const role = roleById(s.roleId);
              const sec = Math.max(0, Math.round((s.endedAt - s.startedAt) / 1000));
              const issues = s.turns.filter((t) => t.correction?.hasError).length;
              return (
                <Link
                  key={s.id}
                  href={`/report/${s.id}`}
                  className="press flex items-center gap-3 rounded-[14px] bg-white p-3 shadow-[0_1px_6px_rgba(20,20,20,0.04)]"
                >
                  <Avatar emoji={role.emoji} size={38} gradient={role.cardGradient} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="truncate text-[13px] font-medium">{role.name}</span>
                      <span className="text-[10px] text-ink3">{new Date(s.endedAt).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink3">
                      {s.turns.length} 轮 · {formatDuration(sec)} · {issues} 处纠错
                    </div>
                    <Progress value={Math.min(100, s.turns.length * 12)} className="mt-1.5" tone="green" />
                  </div>
                  <ChevronRight size={15} className="text-ink3" />
                </Link>
              );
            })}
          </div>
        )}

        <div className="mt-4 flex items-start gap-2 rounded-[12px] bg-[#FFF8E9] px-3 py-2.5 text-[10px] leading-4 text-[#8A5A00]">
          <Sparkles size={13} className="mt-[1px] shrink-0" />
          数据仅保存在当前浏览器。等级由对话长度和纠错密度估算，仅作练习参考。
        </div>
      </div>
    </div>
  );
}
