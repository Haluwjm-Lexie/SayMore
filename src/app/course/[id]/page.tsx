'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Check, Clock, Lock, Play, Sparkles } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Skeleton';
import { courseById, courses } from '@/data/courses';
import { RoleArt } from '@/components/role/Avatar';
import { useApp } from '@/lib/store';

const COURSE_ROLE: Record<string, string> = {
  'ielts-grammar': 'emily',
  'ielts-pattern-people': 'emily',
  'ielts-mind': 'emily',
  'travel-airport': 'lisa',
  'travel-hotel': 'lisa',
  'daily-transport': 'mira',
  'daily-doctor': 'mira',
  'daily-shopping': 'sally',
  'kids-nature': 'charlie',
  'kids-school': 'charlie',
  'work-email': 'bella',
  'self-speech': 'mira',
};

export default function CourseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const course = courseById(params.id) ?? courses[0];
  const isPro = useApp((s) => s.isPro);
  const progress = useApp((s) => s.courseProgress[course.id] ?? 0);
  const roleId = COURSE_ROLE[course.id] ?? 'lisa';

  const openLesson = (seq: number, idx: number) => {
    const locked = !isPro && (course.isPro || idx >= course.freeLessons);
    if (locked) {
      router.push('/paywall?placement=course_lock');
      return;
    }
    router.push(`/chat/${roleId}?course=${course.id}&lesson=${seq}&source=course`);
  };

  const nextLesson = course.lessons[Math.min(course.lessons.length - 1, Math.floor((progress / 100) * course.lessons.length))];

  return (
    <div className="flex h-full flex-col">
      <div className="relative shrink-0 overflow-hidden pb-5" style={{ background: course.cover }}>
        <StatusBar tone="light" />
        <div className="flex items-center justify-between px-4 text-white">
          <Link href="/courses" aria-label="返回" className="press -ml-1 rounded-full p-1">
            <ArrowLeft size={22} />
          </Link>
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px]">{course.categoryLabel}</span>
        </div>
        <div className="flex items-start gap-2 px-4 pt-2 text-white">
          <div className="min-w-0 flex-1">
            <h1 className="text-[22px] font-bold leading-8">{course.title}</h1>
            <p className="mt-1 text-[12px] leading-5 text-white/75">{course.subtitle}</p>
            <div className="mt-2 flex items-center gap-3 text-[11px] text-white/80">
              <span>{course.levelLabel}</span>
              <span className="h-2.5 w-px bg-white/30" />
              <span>{course.lessons.length} 节 · 每节约 8 分钟</span>
              {course.isPro && <span className="rounded-full bg-[#F3DCA3] px-2 text-[9px] font-bold text-[#4A3410]">PRO</span>}
            </div>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] bg-white/15 text-[30px]">
            {course.emoji}
          </div>
        </div>
      </div>

      <div className="scroll-y flex-1 px-4 pb-28">
        <div className="mt-4 flex items-center gap-3 rounded-[16px] bg-white p-3.5 shadow-card">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F3FBE4] text-[22px]">
            <RoleArt emoji={course.emoji} size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-ink2">学习进度</span>
              <span className="num text-ink3">{progress}%</span>
            </div>
            <Progress value={progress} className="mt-1.5" tone="green" />
          </div>
        </div>

        <div className="mb-2 mt-5 flex items-center justify-between">
          <h2 className="text-[17px] font-semibold">课程大纲</h2>
          <span className="text-[11px] text-ink3">
            {isPro ? '全部解锁' : `免费试学 ${course.freeLessons} 节`}
          </span>
        </div>

        <div className="overflow-hidden rounded-[16px] bg-white shadow-card">
          {course.lessons.map((l, i) => {
            const locked = !isPro && (course.isPro || i >= course.freeLessons);
            const done = progress > Math.round((i / course.lessons.length) * 100) && progress > 0;
            return (
              <button
                key={l.seq}
                onClick={() => openLesson(l.seq, i)}
                className={cnRow(i)}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-medium ${
                    locked ? 'bg-[#F2F0E9] text-ink3' : done ? 'bg-[#E8F7EC] text-[#2E9E4C]' : 'bg-[#F3FBE4] text-[#4C6A20]'
                  }`}
                >
                  {locked ? <Lock size={13} /> : done ? <Check size={15} /> : l.seq}
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-[14px] font-medium">{l.title}</span>
                  <span className="mt-0.5 block truncate text-[11px] text-ink3">{l.objective}</span>
                  <span className="mt-0.5 flex items-center gap-1 text-[10px] text-ink3">
                    <Clock size={10} /> {l.durationMin} 分钟 · {l.phrases.length} 个句型
                  </span>
                </span>
                <span className={locked ? 'text-ink3' : 'text-[#37B85B]'}>
                  {locked ? <Lock size={15} /> : <Play size={15} fill="currentColor" />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-[16px] bg-[#FFF8E9] p-4 text-[12px] leading-5 text-[#8A5A00]">
          <div className="mb-1 flex items-center gap-1 font-medium">
            <Sparkles size={13} /> 这节课怎么上
          </div>
          每节课 8 分钟：外教先用中英双语讲 2 个句型，再带你完成 3 个小任务，最后把新句子放进今天的对话里。
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 border-t border-line/60 bg-bg/95 px-4 pb-4 pt-2 backdrop-blur">
        <Button block variant="green" onClick={() => openLesson(nextLesson.seq, course.lessons.indexOf(nextLesson))}>
          <Play size={16} fill="currentColor" />
          {progress > 0 ? '继续学习' : course.isPro && !isPro ? '开通 PRO 开始学习' : '开始试学'}
        </Button>
      </div>
    </div>
  );
}

function cnRow(i: number) {
  return `flex w-full items-center gap-3 px-4 py-3.5 text-left ${i > 0 ? 'border-t border-line/70' : ''}`;
}
