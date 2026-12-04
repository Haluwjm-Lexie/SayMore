'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronRight, Sparkles } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { TabBar } from '@/components/TabBar';
import { Sheet } from '@/components/ui/Sheet';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { toast } from '@/components/ui/Toast';
import { ProBanner } from '@/components/ProBanner';
import { scenes, customTemplates } from '@/data/scenes';
import { roles } from '@/data/roles';
import { tools } from '@/data/tools';
import { useApp } from '@/lib/store';
import { useRouter } from 'next/navigation';

export default function ScenesPage() {
  const router = useRouter();
  const [customOpen, setCustomOpen] = useState(false);
  const [desc, setDesc] = useState('');
  const [difficulty, setDifficulty] = useState('初级');
  const [roleId, setRoleId] = useState('lisa');
  const isPro = useApp((s) => s.isPro);

  const startCustom = () => {
    if (!desc.trim()) {
      toast('先描述一下你想练的场景');
      return;
    }
    setCustomOpen(false);
    router.push(`/chat/${roleId}?scene=custom&topic=${encodeURIComponent(desc.trim())}&source=scene`);
  };

  const openPreset = (sceneId: string, role: string) => {
    router.push(`/chat/${role}?scene=${sceneId}&source=scene`);
  };

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="flex items-center justify-between px-4 pb-3 pt-1">
        <div className="flex items-center gap-2">
          <Link href="/home" aria-label="返回" className="press -ml-1 rounded-full p-1">
            <ArrowLeft size={22} />
          </Link>
          <h1 className="text-[20px] font-semibold">情景模拟</h1>
        </div>
        <Link href="/home" className="flex items-center text-[13px] text-ink3">
          更多 <ChevronRight size={14} />
        </Link>
      </div>

      <div className="scroll-y flex-1 px-4 pb-24">
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => setCustomOpen(true)} className="press block text-left">
            <div className="overflow-hidden rounded-[16px] bg-white shadow-card">
              <div className="relative flex h-[92px] items-center justify-center" style={{ background: scenes[0].cover }}>
                <span className="text-[34px]">🎨</span>
                <span className="absolute right-2 top-2 rounded-full bg-[#F3C969] px-2 py-[1px] text-[9px] font-bold text-[#4A3410]">
                  PRO
                </span>
              </div>
              <div className="px-2.5 pb-2.5 pt-2">
                <div className="text-[14px] font-semibold">自定义情景</div>
                <div className="mt-0.5 text-[11px] text-ink3">自定义情景</div>
              </div>
            </div>
          </button>

          {scenes.slice(1, 6).map((s) => (
            <button key={s.id} onClick={() => openPreset(s.id, s.roleId)} className="press block text-left">
              <div className="overflow-hidden rounded-[16px] bg-white shadow-card">
                <div className="flex h-[92px] items-center justify-center" style={{ background: s.cover }}>
                  <span className="text-[34px] drop-shadow">{s.emoji}</span>
                </div>
                <div className="px-2.5 pb-2.5 pt-2">
                  <div className="truncate text-[14px] font-semibold">{s.title}</div>
                  <div className="mt-0.5 truncate text-[11px] text-ink3">{s.subtitle}</div>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="mb-3 mt-6 flex items-center justify-between">
          <h2 className="flex items-center text-[20px] font-semibold">
            学习工具
            <span className="ml-0.5 -mt-3">
              <svg width="14" height="14" viewBox="0 0 24 24">
                <path d="M12 2l1.9 5.6L19.5 9l-5.6 1.4L12 16l-1.9-5.6L4.5 9l5.6-1.4L12 2z" fill="#C9F06B" />
              </svg>
            </span>
          </h2>
          <Link href="/tools" className="flex items-center text-[13px] text-ink3">
            更多 <ChevronRight size={14} />
          </Link>
        </div>

        <div className="scroll-x flex gap-2.5 pb-2">
          {tools.slice(30, 38).map((t) => (
            <Link
              key={t.code}
              href={`/tool/${t.code}`}
              className="press flex h-[86px] w-[168px] shrink-0 flex-col justify-between rounded-[14px] bg-white p-3 shadow-[0_2px_10px_rgba(20,20,20,0.04)]"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-[8px] text-[15px]" style={{ background: t.gradient }}>
                  {t.icon}
                </span>
                <span className="truncate text-[13px] font-medium">{t.title}</span>
              </div>
              <span className="truncate text-[11px] text-ink3">{t.subtitle}</span>
            </Link>
          ))}
        </div>

        <div className="mb-3 mt-6 flex items-center justify-between">
          <h2 className="text-[20px] font-semibold">更多推荐</h2>
        </div>
        <div className="scroll-x flex gap-2 pb-3">
          {['热门', '日常生活', '职场沟通', '旅游出行', '校园生活'].map((c, i) => (
            <Chip key={c} size="sm" active={i === 0}>
              {c}
            </Chip>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { title: '推荐 · 雅思模拟', sub: '实战演练，高分攻略', count: 114546, emoji: '🏷️', href: '/chat/dylan?source=scene' },
            { title: '★ 零基础课程', sub: '从零开始，稳步提升', count: 165634, emoji: '🌱', href: '/chat/charlie?source=scene' },
          ].map((x) => (
            <Link key={x.title} href={x.href} className="press block">
              <div className="flex min-h-[104px] flex-col rounded-[16px] bg-white p-3.5 shadow-[0_2px_10px_rgba(20,20,20,0.04)]">
                <div className="text-[15px] font-semibold">{x.title}</div>
                <div className="mt-1 text-[11px] text-ink3">{x.sub}</div>
                <div className="mt-auto pt-4 text-[11px] text-ink3 num">已练习{x.count}次</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <Sheet open={customOpen} onClose={() => setCustomOpen(false)} title="自定义情景">
        <p className="mb-2 text-[13px] text-ink2">你想练什么场景？</p>
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="例如：在咖啡店点一杯燕麦拿铁，并问店员有没有插座"
          className="h-[92px] w-full resize-none rounded-[12px] bg-white p-3 text-[14px] leading-[22px] outline-none ring-1 ring-line placeholder:text-ink3"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {customTemplates.map((t) => (
            <Chip key={t} size="sm" onClick={() => setDesc(t === '点咖啡' ? '在咖啡店点一杯燕麦拿铁，问有没有插座' : t)}>
              {t}
            </Chip>
          ))}
        </div>

        <div className="mb-2 mt-4 text-[13px] text-ink2">选择角色</div>
        <div className="flex flex-wrap gap-2">
          {roles.slice(0, 6).map((r) => (
            <Chip key={r.id} size="sm" active={roleId === r.id} onClick={() => setRoleId(r.id)}>
              {r.shortName}
            </Chip>
          ))}
        </div>

        <div className="mb-2 mt-4 text-[13px] text-ink2">难度</div>
        <div className="flex gap-2">
          {['入门', '初级', '中级'].map((d) => (
            <Chip key={d} size="sm" active={difficulty === d} onClick={() => setDifficulty(d)}>
              {d}
            </Chip>
          ))}
        </div>

        {!isPro && (
          <div className="mt-4 rounded-[12px] bg-[#FFF8E9] px-3 py-2 text-[11px] text-[#8A5A00]">
            免费用户可体验 3 个预设情景，自定义情景为 PRO 权益。Demo 中可直接试用。
          </div>
        )}

        <div className="mt-4">
          <Button block onClick={startCustom}>
            <Sparkles size={16} /> 生成脚本并开始
          </Button>
        </div>
      </Sheet>

      <ProBanner />
      <TabBar active="home" />
    </div>
  );
}
