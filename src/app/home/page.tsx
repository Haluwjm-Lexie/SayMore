'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircleMore } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { TabBar } from '@/components/TabBar';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { RoleChip } from '@/components/role/RoleChip';
import { CourseMiniCard } from '@/components/course/CourseCard';
import { ProBanner, ContactFab } from '@/components/ProBanner';
import { ToolIcon } from '@/components/ToolIcon';
import { roles, homeRoles } from '@/data/roles';
import { courses, homeCourses } from '@/data/courses';
import { dailyTopics } from '@/data/topics';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';

const heroRoles = ['lisa', 'mira', 'bella', 'charlie'].map((id) => roles.find((r) => r.id === id)!);

const quick = [
  { label: '雅思 IELTS', href: '/courses?category=英语', icon: '🏷️', gradient: 'linear-gradient(150deg,#D7F0B0,#A8DE72)' },
  { label: '情景模拟', href: '/scenes', icon: '🎯', gradient: 'linear-gradient(150deg,#BFE4FF,#7FC0F5)' },
  { label: '学习工具', href: '/tools', icon: '🧰', gradient: 'linear-gradient(150deg,#E1D6FF,#B7A2F0)' },
  { label: '可视通话', href: '/paywall?placement=home_video', icon: '📹', gradient: 'linear-gradient(150deg,#FFD3D3,#F79292)' },
];

export default function HomePage() {
  const [heroIndex, setHeroIndex] = useState(0);
  const hero = heroRoles[heroIndex];
  const streak = useApp((s) => s.streak);
  const topicDone = useApp((s) => s.dailyTopicDone);
  const wordDone = useApp((s) => s.dailyWordDone);
  const topic = dailyTopics[0];

  const heroSubtitle = useMemo(() => {
    const map: Record<string, string> = {
      lisa: 'IELTS 口语陪练',
      mira: '24h 随时开口',
      bella: 'FCE 好朋友式陪练',
      charlie: '零基础也能说',
    };
    return map[hero.id] ?? '随时开口说英语';
  }, [hero.id]);

  return (
    <div className="flex h-full flex-col">
      <div className="relative shrink-0">
        <div className="absolute inset-x-0 top-0 z-10">
          <StatusBar tone="light" />
        </div>
        <div className="relative h-[252px] overflow-hidden">
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(150deg,#3A3733 0%,#6B5B4E 48%,#C8AE92 100%)' }}
          />
          <div className="absolute -left-10 top-10 h-40 w-40 rounded-full bg-white/12 blur-2xl" />
          <div className="absolute right-0 top-0 h-52 w-52 rounded-full bg-[#EFE0C8]/20 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 to-transparent" />

          <div className="absolute inset-0 flex items-center justify-center pb-4">
            <span
              className="select-none text-[132px] leading-none"
              style={{ filter: 'drop-shadow(0 18px 26px rgba(0,0,0,0.35))' }}
            >
              {hero.emoji}
            </span>
          </div>

          <div className="absolute left-3 top-14 rounded-full bg-black/25 px-3 py-1 text-[11px] text-white/90 backdrop-blur">
            ✦ {heroSubtitle}
          </div>

          <button
            aria-label="上一位外教"
            onClick={() => setHeroIndex((i) => (i - 1 + heroRoles.length) % heroRoles.length)}
            className="press absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            aria-label="下一位外教"
            onClick={() => setHeroIndex((i) => (i + 1) % heroRoles.length)}
            className="press absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur"
          >
            <ChevronRight size={20} />
          </button>

          <Link
            href={`/chat/${hero.id}?source=home`}
            aria-label={`开始和${hero.name}对话`}
            className="press-sm absolute inset-x-7 bottom-4 flex h-[52px] items-center justify-center gap-2 rounded-full bg-primary text-[17px] font-semibold text-primaryInk shadow-[0_10px_26px_rgba(0,0,0,0.25)]"
          >
            <span className="text-[15px]">✦</span> 开始对话
          </Link>

          <Link
            href="/me"
            aria-label="消息与客服"
            className="press absolute right-3 top-[52px] flex h-9 w-9 items-center justify-center rounded-full bg-white/30 text-white backdrop-blur"
          >
            <MessageCircleMore size={19} />
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#FF4B3E]" />
          </Link>
        </div>
      </div>

      <div className="scroll-y relative flex-1 pb-6">
        <div className="px-4">
          <div className="mt-4 grid grid-cols-4 gap-1">
            {quick.map((q) => (
              <ToolIcon key={q.label} icon={q.icon} gradient={q.gradient} label={q.label} href={q.href} />
            ))}
          </div>

          <div className="mt-3 rounded-[18px] bg-[#FFF8EF] p-3 pb-2.5">
            <div className="flex items-stretch">
              <TaskCell href={`/chat/lisa?topic=${encodeURIComponent(topic.text)}&source=topic`} value={`${topicDone}`} total="/2" label="今日话题" />
              <Divider />
              <TaskCell href="/words" value={`${wordDone}`} total="/10" label="今日单词" />
              <Divider />
              <TaskCell href="/me/stats" value={`${streak === 0 ? '0' : streak}`} unit="天连胜" label="学习数据" />
            </div>
            <Link
              href={`/chat/lisa?topic=${encodeURIComponent(topic.text)}&source=topic`}
              className="press mt-2 flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[12px] text-[#B4641F]"
            >
              <span>🔥</span>
              <span className="truncate">{topic.text}</span>
            </Link>
          </div>
        </div>

        <div className="mt-6 px-4">
          <SectionHeader title="AI外教" sparkle moreHref="/roles" />
        </div>
        <div className="scroll-x px-4 pb-1">
          <div className="grid w-max grid-flow-col grid-rows-2 gap-2.5 pr-4">
            {homeRoles.map((r) => (
              <RoleChip key={r.id} role={r} />
            ))}
          </div>
        </div>

        <div className="mt-6 px-4">
          <SectionHeader title="AI精讲课" sparkle moreHref="/courses" />
        </div>
        <div className="scroll-x flex gap-3 px-4 pb-1">
          {homeCourses.map((c) => (
            <CourseMiniCard key={c.id} course={c} />
          ))}
        </div>

        <div className="mt-6 px-4">
          <div className="rounded-[18px] bg-white px-4 py-3 text-[12px] text-ink3">
            每天 10 分钟，敢开口 · 说 3 轮就能拿到本次练习报告
          </div>
        </div>
      </div>

      <ContactFab />
      <ProBanner />
      <TabBar active="home" />
    </div>
  );
}

function TaskCell({
  href,
  value,
  total,
  unit,
  label,
}: {
  href: string;
  value: string;
  total?: string;
  unit?: string;
  label: string;
}) {
  return (
    <Link href={href} className="press flex flex-1 flex-col items-center justify-center gap-1 py-1">
      <div className="flex items-baseline num">
        <span className="text-[24px] font-bold leading-7 text-[#F08A2C]">{value}</span>
        {total && <span className="text-[14px] font-semibold text-[#F08A2C]">{total}</span>}
        {unit && <span className="ml-0.5 text-[12px] font-medium text-[#F08A2C]">{unit}</span>}
      </div>
      <div className="flex items-center gap-0.5 text-[12px] text-ink2">
        {label}
        <ChevronRight size={12} className="text-ink3" />
      </div>
    </Link>
  );
}

function Divider() {
  return <div className="my-2 w-px shrink-0 border-l border-dashed border-[#EBD9C2]" />;
}
