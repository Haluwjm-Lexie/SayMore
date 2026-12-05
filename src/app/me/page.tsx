'use client';

import Link from 'next/link';
import { Settings, ChevronRight, ScanFace, SlidersHorizontal, MoreHorizontal } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { TabBar } from '@/components/TabBar';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Avatar } from '@/components/role/Avatar';
import { Progress } from '@/components/ui/Skeleton';
import { ToolIcon } from '@/components/ToolIcon';
import { toolGrid } from '@/data/tools';
import { useApp } from '@/lib/store';
import { wordbooks } from '@/data/words';

export default function MePage() {
  const user = useApp((s) => s.user);
  const isPro = useApp((s) => s.isPro);
  const proExpire = useApp((s) => s.proExpire);
  const sessions = useApp((s) => s.sessions);
  const favorites = useApp((s) => s.favorites);
  const streak = useApp((s) => s.streak);
  const coin = useApp((s) => s.coin);
  const activeBook = useApp((s) => s.activeBook);
  const wordProgress = useApp((s) => s.wordProgress);
  const dailyWordDone = useApp((s) => s.dailyWordDone);

  const book = wordbooks.find((b) => b.id === activeBook) ?? wordbooks[0];
  const learned = Object.values(wordProgress).filter((w) => w.state === 2).length;
  const totalProgress = Math.round((learned / book.total) * 100);
  const chatCount = sessions.length;
  const lessonCount = sessions.filter((s) => Boolean(s.courseId)).length;

  return (
    <div className="flex h-full flex-col">
      <div className="relative shrink-0 overflow-hidden pb-4">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#F2F8D9_0%,#FAF7F2_100%)]" />
        <div className="relative">
          <StatusBar />
          <div className="flex items-center justify-end gap-3 px-4 pt-1 text-[13px]">
            <span className="flex items-center gap-1 font-medium text-ink">
              <span className="text-[15px]">🪙</span>
              <span className="num">{coin}</span>
            </span>
            <Link href="/me/settings" aria-label="设置" className="press text-ink">
              <Settings size={19} />
            </Link>
          </div>

          <Link href="/me/edit" className="press mt-1 flex items-center gap-3 px-4">
            <Avatar emoji="🐻" size={64} gradient="linear-gradient(150deg,#FFE9A8,#F6D072)" />
            <div className="flex-1">
              <div className="text-[20px] font-bold leading-7 text-ink">{user.nickname}</div>
              <div className="mt-0.5 text-[13px] text-ink3">
                已相遇 {user.joinedDays} 天
                {streak > 0 && <span className="ml-2 text-[#E8892B]">连续打卡 {streak} 天</span>}
              </div>
            </div>
            <ChevronRight size={19} className="text-ink3" />
          </Link>

          <div className="mt-3 px-4">
            <Link
              href="/paywall?placement=me_card"
              className="press block rounded-[20px] bg-pro p-4 text-proInk shadow-[0_10px_24px_rgba(38,40,76,0.24)]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-[17px] font-semibold">
                    <span className="text-gold">◇</span>
                    {isPro ? 'SayMore Pro 已开通' : '开通 SayMore Pro'}
                  </div>
                  <div className="mt-1 text-[12px] text-proInk/70">
                    {isPro ? `有效期至 ${proExpire} · 点击管理订阅` : '解锁无限对话 & AI情景课'}
                  </div>
                </div>
                <span className="flex h-9 items-center rounded-full bg-[#F3E3C6] px-3.5 text-[13px] font-medium text-[#5A4425]">
                  {isPro ? '管理订阅' : '立即开通'}
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="scroll-y flex-1 px-4 pb-6">
        <div className="flex items-stretch rounded-[18px] bg-white py-4 shadow-card">
          <Link href="/me/stats" className="press flex flex-1 flex-col items-center gap-1">
            <span className="num text-[26px] font-bold leading-8">{chatCount}</span>
            <span className="text-[12px] text-ink3">对话次数</span>
          </Link>
          <span className="my-2 w-px bg-line" />
          <Link href="/me/stats" className="press flex flex-1 flex-col items-center gap-1">
            <span className="num text-[26px] font-bold leading-8">{lessonCount}</span>
            <span className="flex items-center gap-0.5 text-[12px] text-ink3">
              上课次数 <ChevronRight size={11} />
            </span>
          </Link>
          <span className="my-2 w-px bg-line" />
          <Link href="/me/favorites" className="press flex flex-1 flex-col items-center gap-1">
            <span className="num text-[26px] font-bold leading-8">{favorites.length}</span>
            <span className="flex items-center gap-0.5 text-[12px] text-ink3">
              我的收藏 <ChevronRight size={11} />
            </span>
          </Link>
        </div>

        <div className="mt-4 rounded-[20px] bg-white p-4 shadow-card">
          <div className="flex items-center justify-between">
            <h3 className="text-[17px] font-semibold">背单词</h3>
            <div className="flex items-center gap-3 text-ink">
              <Link href="/words" aria-label="词书选择" className="press">
                <ScanFace size={18} />
              </Link>
              <Link href="/words" aria-label="学习设置" className="press">
                <SlidersHorizontal size={18} />
              </Link>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <span
              className="flex h-[52px] w-[42px] shrink-0 items-center justify-center rounded-[8px] text-[9px] font-bold text-white"
              style={{ background: book.cover }}
            >
              {book.badge}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[15px] font-medium">{book.name}</span>
                <Link href="/words" aria-label="切换词书" className="press text-ink3">
                  <MoreHorizontal size={16} />
                </Link>
              </div>
              <Progress value={totalProgress} className="mt-2" />
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink3">
                <span>总体进度</span>
                <span className="num">{learned} / {book.total}</span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center">
            <StatNum value={dailyWordDone} label="今日已学" />
            <StatNum value={Math.max(0, 10 - dailyWordDone)} label="待学新词" />
            <StatNum value={0} label="待复习" />
          </div>

          <div className="mt-2 flex justify-center gap-1.5">
            {wordbooks.map((b) => (
              <span
                key={b.id}
                className={`h-1.5 rounded-full transition-all ${b.id === activeBook ? 'w-4 bg-[#3FC35F]' : 'w-1.5 bg-[#E2DFD6]'}`}
              />
            ))}
          </div>

          <Link
            href={`/words/${activeBook}`}
            className="press-sm mt-3 flex h-[46px] w-full items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(180deg,#56CE71,#37B85B)] text-[16px] font-semibold text-white shadow-[0_8px_18px_rgba(63,195,95,0.3)]"
          >
            <span className="text-[12px]">▶</span> 开始学习
          </Link>
        </div>

        <div className="mt-4">
          <SectionHeader title="我的学习工具" moreHref="/tools" />
          <div className="rounded-[18px] bg-white px-2 py-4 shadow-card">
            <div className="grid grid-cols-5">
              {toolGrid.map((t) => (
                <ToolIcon key={t.code} icon={t.icon} gradient={t.gradient} label={t.title} href={`/tool/${t.code}`} />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-[18px] bg-white shadow-card">
          {[
            { label: '学习数据', href: '/me/stats' },
            { label: '我的收藏', href: '/me/favorites' },
            { label: '设置', href: '/me/settings' },
            { label: '联系客服', href: '/me/settings' },
          ].map((item, i) => (
            <Link
              key={item.label}
              href={item.href}
              className={`press flex h-[52px] items-center justify-between px-4 text-[15px] ${i > 0 ? 'border-t border-line/70' : ''}`}
            >
              {item.label}
              <ChevronRight size={16} className="text-ink3" />
            </Link>
          ))}
        </div>

        <p className="mt-5 text-center text-[11px] text-ink3">
          SayMore 练口语 v1.0 · 内容由 AI 生成，请核实关键信息
        </p>
      </div>

      <TabBar active="me" />
    </div>
  );
}

function StatNum({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-0.5">
      <span className="num text-[22px] font-bold leading-7">{value}</span>
      <span className="text-[11px] text-ink3">{label}</span>
    </div>
  );
}
