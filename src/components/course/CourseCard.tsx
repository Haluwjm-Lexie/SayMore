import Link from 'next/link';
import { Play } from 'lucide-react';
import type { Course } from '@/data/courses';
import { cn } from '@/lib/utils';

export function CourseCard({ course, className }: { course: Course; className?: string }) {
  return (
    <Link href={`/course/${course.id}`} className={cn('press block', className)}>
      <div className="flex gap-3.5 rounded-[20px] bg-white p-3.5 shadow-card">
        <div
          className="relative flex h-[88px] w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-[14px]"
          style={{ background: course.cover }}
        >
          <span className="text-[36px] drop-shadow">{course.emoji}</span>
          <span className="absolute bottom-1 left-1 rounded-[4px] bg-black/25 px-1 text-[8px] font-medium text-white/90">
            {course.categoryLabel}
          </span>
        </div>
        <div className="min-w-0 flex-1 py-0.5">
          <h3 className="line-clamp-1 text-[16px] font-semibold leading-6 text-ink">{course.title}</h3>
          <p className="mt-0.5 line-clamp-2 text-[12px] leading-[18px] text-ink2">{course.subtitle}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="inline-flex h-[24px] items-center rounded-full bg-[#F4F2EC] px-2.5 text-[11px] text-ink2">
              {course.levelLabel}
            </span>
            <span className="flex items-center gap-1 text-[13px] font-medium text-[#37B85B]">
              <Play size={13} fill="currentColor" strokeWidth={0} />
              试学
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function CourseMiniCard({ course }: { course: Course }) {
  return (
    <Link
      href={`/course/${course.id}`}
      className="press flex h-[92px] w-[268px] shrink-0 items-center gap-3 rounded-[18px] bg-white p-2.5 shadow-card"
    >
      <div
        className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-[12px] text-[28px]"
        style={{ background: course.cover }}
      >
        {course.emoji}
      </div>
      <div className="min-w-0 flex-1">
        <div className="line-clamp-2 text-[14px] font-semibold leading-5">{course.title}</div>
        <div className="mt-1 flex items-center gap-1.5">
          <span className="rounded-full bg-[#F4F2EC] px-2 py-[2px] text-[10px] text-ink2">{course.levelLabel}</span>
          <span className="text-[11px] text-[#37B85B]">试学</span>
        </div>
      </div>
    </Link>
  );
}
