'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, ChevronRight, RotateCcw, Sparkles, Star, Trophy } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { Button } from '@/components/ui/Button';
import { Progress, EmptyState } from '@/components/ui/Skeleton';
import { toast } from '@/components/ui/Toast';
import { Avatar } from '@/components/role/Avatar';
import { CorrectionCard } from '@/components/chat/CorrectionCard';
import { roleById } from '@/data/roles';
import { useApp } from '@/lib/store';
import { estimateLevel } from '@/lib/reply';
import { newWordsFrom } from '@/lib/corrections';
import { formatDuration, cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export default function ReportPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const sessions = useApp((s) => s.sessions);
  const isPro = useApp((s) => s.isPro);
  const addFavorite = useApp((s) => s.addFavorite);
  const hydrated = useApp((s) => s.hydrated);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const session = sessions.find((s) => s.id === params.id);
  const role = roleById(session?.roleId);

  const report = useMemo(() => {
    if (!session) return null;
    const turns = session.turns;
    const corrected = turns.filter((t) => t.correction?.hasError);
    const issueCount = corrected.reduce((n, t) => n + (t.correction?.issues.length ?? 0), 0);
    const words = Array.from(new Set(turns.flatMap((t) => newWordsFrom(t.userText)))).slice(0, 6);
    const level = estimateLevel(
      turns.map((t) => t.userText),
      issueCount,
    );
    const fluency = Math.min(96, 52 + turns.length * 6 + (turns.length ? 8 : 0) - Math.min(18, issueCount * 3));
    const grammar = Math.max(40, Math.min(95, 90 - issueCount * 4));
    const vocabulary = Math.min(94, 58 + words.length * 5 + turns.length * 2);
    const natural = Math.max(42, 60 + Math.round(fluency / 4) - Math.min(14, issueCount * 2));
    return {
      duration: Math.max(1, Math.round((session.endedAt - session.startedAt) / 1000)),
      turns,
      corrected,
      issueCount,
      words,
      level,
      dims: [
        { label: '流利度', value: Math.max(38, fluency) },
        { label: '语法', value: Math.max(36, grammar) },
        { label: '词汇丰富度', value: vocabulary },
        { label: '表达自然度', value: Math.max(40, natural) },
      ],
    };
  }, [session]);

  if (!mounted || !hydrated) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <div className="flex flex-1 items-center justify-center text-[13px] text-ink3">正在生成报告…</div>
      </div>
    );
  }

  if (!session || !report) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <div className="flex items-center px-4 pt-1">
          <Link href="/home" aria-label="返回" className="press rounded-full p-1">
            <ArrowLeft size={22} />
          </Link>
        </div>
        <EmptyState
          emoji="📄"
          title="还没有这份报告"
          desc="练习记录只会保留最近 30 次，也可能已被清除。"
          action={
            <Link href="/home">
              <Button size="md">先聊一轮</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const totalTurns = report.turns.length;
  const score = Math.round(report.dims.reduce((n, d) => n + d.value, 0) / report.dims.length);

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <header className="flex items-center justify-between px-4 pb-1 pt-1">
        <Link href="/home" aria-label="返回首页" className="press -ml-1 rounded-full p-1">
          <ArrowLeft size={22} />
        </Link>
        <span className="text-[15px] font-medium">练习报告</span>
        <Link href="/me/stats" className="text-[12px] text-ink3">
          历史 <ChevronRight size={13} className="inline" />
        </Link>
      </header>

      <div className="scroll-y flex-1 px-4 pb-8">
        <div className="rise-in mt-2 overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#26284C,#3B3D6E)] p-5 text-white">
          <div className="flex items-center gap-3">
            <Avatar emoji={role.emoji} size={46} gradient={role.cardGradient} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] font-semibold">{role.name}</div>
              <div className="mt-0.5 text-[11px] text-white/60">
                {formatDuration(report.duration)} · {totalTurns} 轮对话
              </div>
            </div>
            <div className="text-right">
              <div className="num text-[30px] font-semibold leading-none text-[#D8F58D]">{score}</div>
              <div className="mt-1 text-[10px] text-white/55">综合得分</div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-[12px] bg-white/10 px-3 py-2.5 text-[11px]">
            <span className="flex items-center gap-1.5">
              <Trophy size={14} className="text-[#E8C87A]" /> 当前水平
            </span>
            <span className="text-[14px] font-semibold text-[#F2DFA8]">{report.level}</span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { n: totalTurns, label: '对话轮次' },
            { n: report.issueCount, label: '纠错点' },
            { n: report.words.length, label: '新单词' },
          ].map((x) => (
            <div key={x.label} className="rounded-[14px] bg-white py-3 text-center shadow-[0_1px_6px_rgba(20,20,20,0.04)]">
              <div className="num text-[22px] font-semibold leading-none">{x.n}</div>
              <div className="mt-1.5 text-[11px] text-ink3">{x.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-[16px] bg-white p-4 shadow-card">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[14px] font-medium">能力维度</span>
            <span className="text-[10px] text-ink3">基于本次对话估算</span>
          </div>
          <div className="flex flex-col gap-3">
            {report.dims.map((d) => (
              <div key={d.label}>
                <div className="mb-1 flex items-center justify-between text-[12px]">
                  <span className="text-ink2">{d.label}</span>
                  <span className="num text-ink3">{d.value}</span>
                </div>
                <Progress value={d.value} tone={d.value >= 75 ? 'green' : 'primary'} />
              </div>
            ))}
          </div>
        </div>

        <div className="mb-2 mt-5 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-[17px] font-semibold">
            表达回顾
            <span className="rounded-full bg-[#F0EEE7] px-2 py-[1px] text-[10px] font-normal text-ink3">
              {report.corrected.length} 处
            </span>
          </h2>
        </div>
        {report.corrected.length === 0 ? (
          <div className="rounded-[14px] border border-[#E4F0CE] bg-[#F7FBEF] px-4 py-3 text-[13px] text-[#4C6A20]">
            这次没有发现明显语法错误，试试更长的句子或换一个话题。👏
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {report.corrected.map((t) => (
              <div key={t.seq}>
                <div className="mb-1 flex items-center gap-2 text-[11px] text-ink3">
                  <span className="rounded-full bg-white px-2 py-[1px] ring-1 ring-line">第 {t.seq} 轮</span>
                  <span className="truncate">你说：{t.userText}</span>
                </div>
                {t.correction && (
                  <CorrectionCard
                    correction={t.correction}
                    isPro={isPro}
                    accent="en-US"
                    onFavorite={(text) => {
                      addFavorite({ type: 'sentence', text, meta: `报告 · ${role.name}`, roleId: role.id });
                      toast('已收藏好句');
                    }}
                    onUnlock={() => router.push('/paywall?placement=report')}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {report.words.length > 0 && (
          <>
            <h2 className="mb-2 mt-5 text-[17px] font-semibold">这次遇到的新词</h2>
            <div className="rounded-[16px] bg-white px-4 shadow-card">
              {report.words.map((w, i) => (
                <div
                  key={w}
                  className={cn('flex items-center justify-between py-3', i > 0 && 'border-t border-line/70')}
                >
                  <div>
                    <div className="text-[14px] font-medium">{w}</div>
                    <div className="mt-0.5 text-[11px] text-ink3">来自你的表达 · 可加入生词本复习</div>
                  </div>
                  <button
                    onClick={() => {
                      addFavorite({ type: 'sentence', text: w, meta: `单词 · ${role.shortName}` });
                      toast('已加入「我的收藏」');
                    }}
                    className="press flex h-8 items-center gap-1 rounded-full bg-[#F3FBE4] px-3 text-[11px] text-[#4C6A20]"
                  >
                    <Star size={12} /> 收藏
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="mt-6 flex gap-2">
          <Link href={`/chat/${role.id}?source=home`} className="flex-1">
            <Button block variant="secondary" size="md">
              <RotateCcw size={15} /> 再练一次
            </Button>
          </Link>
          <Link href="/courses" className="flex-1">
            <Button block size="md">
              <Sparkles size={15} /> 去学课程
            </Button>
          </Link>
        </div>
        <p className="mt-3 text-center text-[10px] text-ink3">报告由规则引擎生成，仅用于练习反馈</p>
      </div>
    </div>
  );
}
