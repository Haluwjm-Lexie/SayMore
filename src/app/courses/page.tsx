'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { TabBar } from '@/components/TabBar';
import { Chip } from '@/components/ui/Chip';
import { CourseCard } from '@/components/course/CourseCard';
import { ProBanner } from '@/components/ProBanner';
import { courses, courseCategories } from '@/data/courses';
import { scenes } from '@/data/scenes';
import { EmptyState } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';

function CoursesInner() {
  const params = useSearchParams();
  const initial = params.get('category') ?? '全部';
  const [category, setCategory] = useState(courseCategories.includes(initial) ? initial : '全部');

  const list = useMemo(
    () => (category === '全部' ? courses : courses.filter((c) => c.category === category)),
    [category],
  );

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="flex items-center justify-between px-4 pb-3 pt-1">
        <h1 className="text-[22px] font-bold tracking-tight">AI 精讲课</h1>
        <Link href="/scenes" className="flex items-center text-[13px] text-ink3">
          情景模拟 <ChevronRight size={14} />
        </Link>
      </div>

      <div className="scroll-x flex gap-2 px-4 pb-3">
        {courseCategories.map((c) => (
          <Chip key={c} active={c === category} onClick={() => setCategory(c)}>
            {c}
          </Chip>
        ))}
      </div>

      <div className="scroll-y flex-1 px-4 pb-24">
        <div className="flex flex-col gap-3">
          {list.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>

        {list.length === 0 && (
          <EmptyState
            emoji="📚"
            title="该分类暂无课程"
            desc="换个分类看看，或先从 3 门热门课开始"
            action={
              <div className="flex flex-col gap-3">
                {courses.slice(0, 3).map((c) => (
                  <CourseCard key={c.id} course={c} className="w-[300px] text-left" />
                ))}
              </div>
            }
          />
        )}

        <div className="mt-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center text-[20px] font-semibold">
              情景模拟
              <span className="ml-0.5 -mt-3">
                <svg width="14" height="14" viewBox="0 0 24 24">
                  <path d="M12 2l1.9 5.6L19.5 9l-5.6 1.4L12 16l-1.9-5.6L4.5 9l5.6-1.4L12 2z" fill="#C9F06B" />
                </svg>
              </span>
            </h2>
            <Link href="/scenes" className="flex items-center text-[13px] text-ink3">
              更多 <ChevronRight size={14} />
            </Link>
          </div>
        </div>
        <div className="scroll-x flex gap-3 pb-2">
          {scenes.slice(1, 5).map((s) => (
            <Link key={s.id} href={`/chat/${s.roleId}?scene=${s.id}`} className="press w-[150px] shrink-0">
              <div className="h-[92px] overflow-hidden rounded-[16px] bg-white">
                <div className="flex h-[64px] items-center justify-center text-[30px]" style={{ background: s.cover }}>
                  {s.emoji}
                </div>
                <div className="px-2 pt-1.5 text-[13px] font-medium text-ink">{s.title}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-[108px] z-20 flex justify-center">
        <Link
          href="/paywall?placement=course_lock"
          className="pointer-events-auto press-sm flex h-11 items-center gap-1 rounded-full bg-[linear-gradient(180deg,#63D07B,#3FBE5F)] px-5 text-[14px] font-medium text-white shadow-[0_10px_24px_rgba(63,190,95,0.35)]"
        >
          会员限时赠 AI 精讲课
          <ChevronRight size={15} />
        </Link>
      </div>

      <ProBanner />
      <TabBar active="courses" />
    </div>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<div className={cn('flex h-full flex-col')} />}>
      <CoursesInner />
    </Suspense>
  );
}
