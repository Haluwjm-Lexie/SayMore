'use client';

import { useState } from 'react';
import { ChevronDown, Copy, Lock, Star, Volume2 } from 'lucide-react';
import type { Correction } from '@/lib/store';
import { issueLabel } from '@/lib/corrections';
import { speak } from '@/lib/speech';
import { toast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

export function CorrectionCard({
  correction,
  isPro,
  onFavorite,
  onUnlock,
  accent,
}: {
  correction: Correction;
  isPro: boolean;
  onFavorite: (text: string) => void;
  onUnlock: () => void;
  accent: string;
}) {
  const [open, setOpen] = useState(false);

  if (!correction.hasError) {
    return (
      <div className="rise-in ml-9 rounded-[14px] border border-[#E4F0CE] bg-[#F7FBEF] px-3.5 py-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#4C6A20]">{correction.praise ?? '这句很地道 👍'}</span>
          <button
            aria-label="朗读升级表达"
            onClick={() => speak(correction.simple, { accent, speed: 1 })}
            className="text-[#4C6A20]"
          >
            <Volume2 size={15} />
          </button>
        </div>
        <div className="mt-1 text-[12px] leading-5 text-ink2">
          {isPro ? (
            <>
              升级说法：<span className="text-ink">{correction.business}</span>
            </>
          ) : (
            <button onClick={onUnlock} className="flex items-center gap-1 text-ink3">
              <Lock size={11} /> 开通 PRO 查看升级说法
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rise-in ml-9 rounded-[14px] border border-[#F0E6C8] bg-[#FFFDF4]">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-3.5 py-2.5"
        aria-expanded={open}
      >
        <span className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
          <span className="text-[#C69412]">✦</span> 表达优化
          <span className="text-[11px] font-normal text-ink3">· {correction.issues.length} 处</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="rounded-[6px] bg-[#F4EDD6] px-1.5 py-[1px] text-[10px] text-[#7A5E12]">简单 / 商务</span>
          <ChevronDown size={14} className={cn('text-ink3 transition-transform', open && 'rotate-180')} />
        </span>
      </button>

      <div className="px-3.5 pb-3">
        {open && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {correction.issues.map((i, idx) => (
              <span key={idx} className="rounded-full bg-white px-2 py-[2px] text-[10px] text-[#8A5A00] ring-1 ring-[#EFE3C2]">
                {issueLabel[i.type] ?? i.type} · {i.hint}
              </span>
            ))}
          </div>
        )}

        <button
          onClick={() => speak(correction.simple, { accent, speed: 1 })}
          className="press mb-1.5 w-full rounded-[10px] bg-white px-3 py-2 text-left text-[13px] leading-5 ring-1 ring-[#EFE6CE]"
        >
          <span className="mr-1 text-[10px] text-ink3">简单</span>
          <span className="text-ink">{correction.simple}</span>
        </button>

        {isPro ? (
          <button
            onClick={() => speak(correction.business, { accent, speed: 1 })}
            className="press w-full rounded-[10px] bg-white px-3 py-2 text-left text-[13px] leading-5 ring-1 ring-[#EFE6CE]"
          >
            <span className="mr-1 text-[10px] text-violet-500">商务</span>
            <span className="text-ink">{correction.business}</span>
          </button>
        ) : (
          <button
            onClick={onUnlock}
            className="press flex w-full items-center gap-1.5 rounded-[10px] bg-white px-3 py-2 text-left text-[13px] leading-5 text-ink3 ring-1 ring-[#EFE6CE]"
          >
            <span className="mr-0.5 text-[10px] text-ink3">商务</span>
            <Lock size={12} />
            开通 PRO 查看商务版改写
          </button>
        )}

        <div className="mt-2 flex items-center gap-4 text-[12px] text-ink3">
          <button onClick={() => speak(correction.simple, { accent, speed: 0.9 })} className="press flex items-center gap-1">
            <Volume2 size={13} /> 跟读
          </button>
          <button onClick={() => onFavorite(correction.simple)} className="press flex items-center gap-1">
            <Star size={13} /> 收藏
          </button>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(correction.simple).catch(() => {});
              toast('已复制到剪贴板');
            }}
            className="press flex items-center gap-1"
          >
            <Copy size={13} /> 复制
          </button>
          <button onClick={() => toast('已收到举报，我们会尽快复核')} className="press ml-auto text-[11px]">
            举报
          </button>
        </div>
      </div>
    </div>
  );
}
