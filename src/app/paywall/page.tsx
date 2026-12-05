'use client';

import Link from 'next/link';
import { Suspense, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BadgeCheck, Check, Crown, Sparkles, X } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { useApp } from '@/lib/store';
import { toast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

const PLANS = [
  { id: 'month', label: '月卡', price: 38, unit: '/月', note: '随时取消', save: '' },
  { id: 'quarter', label: '季卡', price: 88, unit: '/季', note: '折合 29.3/月', save: '省 23%' },
  { id: 'year', label: '年卡', price: 268, unit: '/年', note: '折合 22.3/月', save: '省 40%' },
  { id: 'life', label: '终身', price: 498, unit: '一次付费', note: '永久有效', save: '最超值' },
];

const BENEFITS = [
  '无限次语音对话，不再受每天 20 轮限制',
  '解锁全部 15 位外教角色（含 Jessica / Dylan）',
  '纠错卡「商务版」改写，一键切换表达风格',
  'AI 精讲课全部解锁，含雅思与职场专题',
  '自定义情景脚本，想练什么就生成什么',
  '练习报告能力维度 + 长期进步曲线',
  '7×24 随时陪练，排队优先级更高',
];

const PLACEMENT_COPY: Record<string, { title: string; sub: string }> = {
  role_lock: { title: '这位外教是 PRO 专属', sub: '开通后即可和 Jessica、Dylan 等全部角色对话' },
  course_lock: { title: '解锁全部 AI 精讲课', sub: '从零基础到雅思冲刺，按你的水平排课' },
  chat_limit: { title: '今日额度已用完', sub: 'PRO 会员无限说，想练多久练多久' },
  report: { title: '解锁完整练习报告', sub: '查看商务表达改写和长期进步曲线' },
};

function PaywallInner() {
  const router = useRouter();
  const search = useSearchParams();
  const placement = search.get('placement') ?? 'me_card';
  const isPro = useApp((s) => s.isPro);
  const buyPro = useApp((s) => s.buyPro);
  const [selected, setSelected] = useState('year');
  const [paying, setPaying] = useState(false);

  const plan = useMemo(() => PLANS.find((p) => p.id === selected) ?? PLANS[2], [selected]);
  const copy = PLACEMENT_COPY[placement];

  const pay = () => {
    setPaying(true);
    setTimeout(() => {
      buyPro();
      setPaying(false);
      toast(`已开通 SayMore PRO · ${plan.label}`);
      router.push('/me');
    }, 900);
  };

  return (
    <div className="flex h-full flex-col bg-[linear-gradient(180deg,#26284C_0%,#1D1F3A_46%,#F7F6F2_46%,#F7F6F2_100%)]">
      <div className="text-white">
        <StatusBar />
      </div>
      <div className="flex shrink-0 items-center justify-between px-4 text-white">
        <button onClick={() => router.back()} aria-label="关闭" className="press -ml-1 rounded-full p-1">
          <X size={22} />
        </button>
        <span className="text-[13px] text-white/70">SayMore PRO</span>
        <Link href="/me" className="text-[12px] text-white/60">
          恢复购买
        </Link>
      </div>

      <div className="scroll-y flex-1 px-4 pb-6">
        <div className="flex items-center gap-2 pt-2 text-[#E8C87A]">
          <Crown size={20} />
          <span className="text-[12px] tracking-[0.18em]">SAYMORE PRO</span>
        </div>
        <h1 className="mt-2 text-[27px] font-bold leading-9 text-white">
          {isPro ? '你已是 PRO 会员' : copy?.title ?? '把英语练成你的第二本能'}
        </h1>
        <p className="mt-1 text-[13px] leading-5 text-white/60">
          {isPro ? '有效期内的全部权益已解锁，随时回来练。' : copy?.sub ?? '无限对话 · 全部外教 · 商务表达改写'}
        </p>

        <div className="mt-4 rounded-[18px] bg-white/10 p-3.5 backdrop-blur">
          <div className="mb-2 flex items-center gap-1.5 text-[12px] text-white/80">
            <Sparkles size={13} className="text-[#D8F58D]" /> 会员权益
          </div>
          <div className="grid grid-cols-1 gap-2">
            {BENEFITS.map((b) => (
              <div key={b} className="flex items-start gap-2 text-[12px] leading-5 text-white/85">
                <Check size={13} className="mt-[3px] shrink-0 text-[#C9F06B]" />
                {b}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {PLANS.map((p) => {
            const active = selected === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className={cn(
                  'press relative rounded-[16px] bg-white px-3 py-3 text-left transition-all',
                  active ? 'ring-2 ring-[#3FC35F]' : 'ring-1 ring-line',
                )}
              >
                {p.id === 'year' && (
                  <span className="absolute -top-2 left-3 rounded-full bg-[#3FC35F] px-2 py-[1px] text-[9px] font-medium text-white">
                    推荐
                  </span>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-medium">{p.label}</span>
                  {p.save && <span className="text-[9px] text-[#E8892B]">{p.save}</span>}
                </div>
                <div className="mt-1 flex items-baseline gap-0.5">
                  <span className="text-[12px]">¥</span>
                  <span className="num text-[24px] font-semibold leading-7">{p.price}</span>
                  <span className="text-[10px] text-ink3">{p.unit}</span>
                </div>
                <div className="mt-0.5 text-[10px] text-ink3">{p.note}</div>
              </button>
            );
          })}
        </div>

        <button
          onClick={pay}
          disabled={paying}
          className="press-sm mt-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,#5FD875,#33B657)] text-[17px] font-semibold text-white shadow-[0_10px_24px_rgba(63,195,95,0.32)] disabled:opacity-60"
        >
          {paying ? '正在开通…' : isPro ? '续费一年' : `立即开通 · ¥${plan.price}`}
          {!paying && <BadgeCheck size={17} />}
        </button>
        <p className="mt-2 text-center text-[10px] text-ink3">
          Demo 环境，点击即模拟支付成功，不会产生真实扣费
        </p>

        <div className="mt-4 flex items-center justify-center gap-3 text-[10px] text-ink3">
          <span>自动续费</span>
          <span>·</span>
          <span>随时取消</span>
          <span>·</span>
          <span>隐私政策</span>
        </div>

        <div className="mt-5 rounded-[14px] bg-white p-3.5 shadow-[0_1px_6px_rgba(20,20,20,0.04)]">
          <div className="text-[12px] font-medium">为什么值得？</div>
          <p className="mt-1 text-[11px] leading-5 text-ink3">
            按每天 30 分钟计算，年卡折合每天不到 0.8 元。比线下外教一节课便宜 90%，而且随时能开口。
          </p>
        </div>
      </div>
    </div>
  );
}

export default function PaywallPage() {
  return (
    <Suspense fallback={<div className="flex h-full items-center justify-center bg-pro text-[13px] text-white/70">加载中…</div>}>
      <PaywallInner />
    </Suspense>
  );
}
