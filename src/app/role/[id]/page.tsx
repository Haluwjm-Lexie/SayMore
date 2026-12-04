'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Heart, Lock, MessageCircleMore, Sparkles, Volume2 } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { Button } from '@/components/ui/Button';
import { ProBadge } from '@/components/ui/Chip';
import { RoleArt } from '@/components/role/Avatar';
import { toast } from '@/components/ui/Toast';
import { roleById, roles } from '@/data/roles';
import { useApp } from '@/lib/store';
import { speak } from '@/lib/speech';
import { cn } from '@/lib/utils';

const STYLE_COPY: Record<string, string> = {
  kid: '短句、慢语速，会重复关键词，适合零基础开口。',
  animal: '用简单句和拟声词陪你聊天，压力小、愿意说。',
  examiner: '按雅思 Part 1/2 节奏追问，纠正跑题和空泛回答。',
  coach: '先肯定再纠错，每轮给一个可执行的小改进。',
  slang: '每轮带一个地道表达，教你在语境里用出来。',
  sassy: '敢怼也敢夸，逼你把观点说清楚、说具体。',
  friendly: '耐心、爱追问细节，适合日常口语和旅行场景。',
  assistant: '像同事一样对话，侧重职场与邮件表达。',
};

export default function RoleDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const role = roleById(params.id);
  const isPro = useApp((s) => s.isPro);
  const favorites = useApp((s) => s.favorites);
  const addFavorite = useApp((s) => s.addFavorite);
  const removeFavorite = useApp((s) => s.removeFavorite);
  const [expanded, setExpanded] = useState(false);

  const fav = favorites.find((f) => f.type === 'role' && f.roleId === role.id);

  const start = () => {
    if (role.isPro && !isPro) {
      router.push('/paywall?placement=role_lock');
      return;
    }
    router.push(`/chat/${role.id}?source=role`);
  };

  const similar = roles.filter((r) => r.id !== role.id && r.category === role.category).slice(0, 4);

  return (
    <div className="flex h-full flex-col">
      <StatusBar tone="light" />
      <div className="relative shrink-0 overflow-hidden" style={{ background: role.cardGradient }}>
        <div className="flex items-center justify-between px-4 text-white">
          <Link href="/roles" aria-label="返回" className="press -ml-1 rounded-full p-1">
            <ArrowLeft size={22} />
          </Link>
          <button
            aria-label={fav ? '取消收藏' : '收藏角色'}
            onClick={() => {
              if (fav) {
                removeFavorite(fav.id);
                toast('已取消收藏');
              } else {
                addFavorite({ type: 'role', text: role.name, roleId: role.id, meta: role.tags.join(' · ') });
                toast('已收藏角色');
              }
            }}
            className="press rounded-full p-1"
          >
            <Heart size={20} fill={fav ? 'currentColor' : 'none'} className={fav ? 'text-[#FF6A6A]' : ''} />
          </button>
        </div>

        <div className="flex items-end gap-3 px-4 pb-4 pt-2 text-white">
          <div className="relative">
            <div className="flex h-[108px] w-[108px] items-center justify-center rounded-full bg-white/20 text-[56px] backdrop-blur">
              <RoleArt emoji={role.emoji} size={72} />
            </div>
            {role.isPro && <ProBadge className="absolute -right-1 top-0 h-[18px] px-1.5" />}
          </div>
          <div className="min-w-0 flex-1 pb-1">
            <h1 className="flex items-center gap-1.5 text-[23px] font-bold leading-8 text-white">
              {role.name}
              {role.isPro && <Lock size={15} className="text-[#F3DCA3]" />}
            </h1>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {role.tags.map((t) => (
                <span key={t} className="rounded-full bg-white/20 px-2 py-[2px] text-[10px] text-white/90">
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-2 flex items-center gap-3 text-[11px] text-white/80">
              <span>{role.levelLabel}</span>
              <span className="h-2.5 w-px bg-white/30" />
              <span>{role.accentLabel}</span>
              <span className="h-2.5 w-px bg-white/30" />
              <span>{role.categoryLabel}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="scroll-y flex-1 px-4 pb-28">
        <div className="mt-4 rounded-[16px] bg-white p-4 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium">关于 {role.shortName}</span>
            <button
              onClick={() => speak(role.openingLine, { accent: role.accent, speed: 0.95 })}
              className="press flex items-center gap-1 text-[11px] text-[#37B85B]"
            >
              <Volume2 size={13} /> 试听
            </button>
          </div>
          <p className="mt-2 text-[13px] leading-[21px] text-ink2">{role.intro}</p>
          <p className={cn('mt-2 text-[12px] leading-5 text-ink3', !expanded && 'clamp-3')}>{role.persona}</p>
          <button onClick={() => setExpanded((v) => !v)} className="mt-1 text-[11px] text-[#37B85B]">
            {expanded ? '收起' : '展开更多'}
          </button>
        </div>

        <div className="mt-3 rounded-[16px] bg-white p-4 shadow-card">
          <div className="text-[13px] font-medium">说话风格</div>
          <p className="mt-1.5 text-[12px] leading-5 text-ink2">
            {STYLE_COPY[role.style] ?? '自然、耐心，会根据你的水平调整句子长度。'}
          </p>
        </div>

        <div className="mt-3 rounded-[16px] bg-[#F3FBE4] p-4">
          <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#41551F]">
            <MessageCircleMore size={14} /> 开场白
          </div>
          <p className="mt-1.5 text-[14px] leading-[22px] text-[#2E3A18]">{role.openingLine}</p>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <h2 className="text-[16px] font-semibold">相似外教</h2>
          <Link href="/roles" className="text-[12px] text-ink3">
            全部 15 位 ›
          </Link>
        </div>
        <div className="scroll-x mt-2 flex gap-2 pb-2">
          {similar.map((r) => (
            <Link
              key={r.id}
              href={`/role/${r.id}`}
              className="press flex w-[150px] shrink-0 items-center gap-2 rounded-[14px] bg-white p-2.5 shadow-[0_1px_6px_rgba(20,20,20,0.04)]"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[19px]"
                style={{ background: r.cardGradient }}
              >
                {r.emoji}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[12px] font-medium">{r.shortName}</span>
                <span className="block truncate text-[10px] text-ink3">{r.tags[0]}</span>
              </span>
            </Link>
          ))}
          {similar.length === 0 && <span className="text-[12px] text-ink3">同类角色正在准备中</span>}
        </div>

        <p className="mt-3 text-center text-[10px] text-ink3">角色由 AI 模拟，仅供口语练习，不代表真实人物</p>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 border-t border-line/60 bg-bg/95 px-4 pb-4 pt-2 backdrop-blur">
        <Button block onClick={start} variant={role.isPro && !isPro ? 'primary' : 'green'}>
          {role.isPro && !isPro ? (
            <>
              <Lock size={16} /> 开通 PRO 解锁 {role.shortName}
            </>
          ) : (
            <>
              <Sparkles size={16} /> 开始对话
            </>
          )}
        </Button>
        <div className="mt-1.5 text-center text-[10px] text-ink3">
          {role.isPro && !isPro ? 'PRO 会员可无限对话' : `免费额度 · 今日剩余以对话页显示为准`}
        </div>
      </div>
    </div>
  );
}
