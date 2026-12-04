'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, Heart, Trash2, Volume2 } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { EmptyState } from '@/components/ui/Skeleton';
import { Avatar } from '@/components/role/Avatar';
import { toast } from '@/components/ui/Toast';
import { useApp } from '@/lib/store';
import { roleById } from '@/data/roles';
import { speak } from '@/lib/speech';
import { cn } from '@/lib/utils';

export default function FavoritesPage() {
  const favorites = useApp((s) => s.favorites);
  const removeFavorite = useApp((s) => s.removeFavorite);
  const [tab, setTab] = useState<'sentence' | 'role'>('sentence');

  const list = favorites.filter((f) => f.type === tab);

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="flex items-center gap-2 px-4 pb-2 pt-1">
        <Link href="/me" aria-label="返回" className="press -ml-1 rounded-full p-1">
          <ArrowLeft size={22} />
        </Link>
        <h1 className="text-[20px] font-semibold">我的收藏</h1>
        <span className="ml-auto text-[11px] text-ink3">{favorites.length} 条</span>
      </div>

      <div className="flex gap-2 px-4 pb-3">
        {[
          ['sentence', '好句与单词'],
          ['role', '收藏的外教'],
        ].map(([v, l]) => (
          <button
            key={v}
            onClick={() => setTab(v as 'sentence' | 'role')}
            className={cn(
              'press-sm h-9 rounded-full px-4 text-[13px] transition',
              tab === v ? 'bg-primary font-medium text-primaryInk' : 'bg-white text-ink2 ring-1 ring-line',
            )}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="scroll-y flex-1 px-4 pb-8">
        {list.length === 0 ? (
          <EmptyState
            emoji={tab === 'sentence' ? '📌' : '🧑‍🏫'}
            title={tab === 'sentence' ? '还没有收藏好句' : '还没有收藏外教'}
            desc={tab === 'sentence' ? '对话里的纠正卡、AI 回复都能一键收藏。' : '在角色详情页点右上角的心形，就能在这里找到 TA。'}
            action={
              <Link href={tab === 'sentence' ? '/home' : '/roles'}>
                <span className="press-sm inline-flex h-10 items-center rounded-full bg-primary px-5 text-[13px] font-medium">
                  {tab === 'sentence' ? '去练一句' : '去看看外教'}
                </span>
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-2">
            {list.map((f) => {
              const role = f.roleId ? roleById(f.roleId) : null;
              if (tab === 'role' && role) {
                return (
                  <div key={f.id} className="flex items-center gap-3 rounded-[14px] bg-white p-3 shadow-[0_1px_6px_rgba(20,20,20,0.04)]">
                    <Link href={`/role/${role.id}`} className="press flex min-w-0 flex-1 items-center gap-3">
                      <Avatar emoji={role.emoji} size={40} gradient={role.cardGradient} />
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-medium">{role.name}</span>
                        <span className="block truncate text-[11px] text-ink3">{f.meta ?? role.tags.join(' · ')}</span>
                      </span>
                    </Link>
                    <button
                      aria-label="取消收藏"
                      onClick={() => {
                        removeFavorite(f.id);
                        toast('已取消收藏');
                      }}
                      className="press rounded-full p-2 text-ink3"
                    >
                      <Heart size={16} fill="currentColor" className="text-[#E5484D]" />
                    </button>
                  </div>
                );
              }
              return (
                <div key={f.id} className="rounded-[14px] bg-white p-3.5 shadow-[0_1px_6px_rgba(20,20,20,0.04)]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="flex-1 text-[14px] leading-[22px] text-ink">{f.text}</p>
                    <button
                      aria-label="删除收藏"
                      onClick={() => {
                        removeFavorite(f.id);
                        toast('已删除');
                      }}
                      className="press shrink-0 rounded-full p-1 text-ink3"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      onClick={() => speak(f.text, { accent: 'en-US', speed: 0.95 })}
                      className="press flex items-center gap-1 text-[11px] text-[#37B85B]"
                    >
                      <Volume2 size={13} /> 朗读
                    </button>
                    {f.meta && <span className="text-[10px] text-ink3">{f.meta}</span>}
                    <span className="ml-auto text-[10px] text-ink3">
                      {new Date(f.at).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-4 text-center text-[10px] text-ink3">收藏保存在本机，换设备不会同步</p>
      </div>
    </div>
  );
}
