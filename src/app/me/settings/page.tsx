'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, ChevronRight, LogOut, Shield, Sparkles } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { Chip } from '@/components/ui/Chip';
import { toast } from '@/components/ui/Toast';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const settings = useApp((s) => s.settings);
  const setSettings = useApp((s) => s.setSettings);
  const user = useApp((s) => s.user);
  const isPro = useApp((s) => s.isPro);
  const updateUser = useApp((s) => s.updateUser);
  const [goalOpen, setGoalOpen] = useState(false);

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="flex items-center gap-2 px-4 pb-2 pt-1">
        <Link href="/me" aria-label="返回" className="press -ml-1 rounded-full p-1">
          <ArrowLeft size={22} />
        </Link>
        <h1 className="text-[20px] font-semibold">设置</h1>
      </div>

      <div className="scroll-y flex-1 px-4 pb-8">
        <div className="overflow-hidden rounded-[16px] bg-white shadow-card">
          <Link href="/me/edit" className="press flex items-center justify-between px-4 py-3.5">
            <div>
              <div className="text-[14px]">昵称与头像</div>
              <div className="mt-0.5 text-[11px] text-ink3">{user.nickname}</div>
            </div>
            <ChevronRight size={16} className="text-ink3" />
          </Link>
          <div className="border-t border-line/70 px-4 py-3.5">
            <div className="text-[14px]">学习目标</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {['雅思', '日常口语', '职场英语', '出国旅游', '考试提分'].map((g) => (
                <Chip
                  key={g}
                  size="sm"
                  active={user.goal === g}
                  onClick={() => {
                    updateUser({ goal: g });
                    toast(`目标已设为「${g}」`);
                  }}
                >
                  {g}
                </Chip>
              ))}
            </div>
          </div>
          <div className="border-t border-line/70 px-4 py-3.5">
            <div className="text-[14px]">当前水平</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {['入门', '初级', '中级', '高级'].map((l) => (
                <Chip key={l} size="sm" active={user.level === l} onClick={() => updateUser({ level: l })}>
                  {l}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        <h2 className="mb-2 mt-5 px-1 text-[12px] text-ink3">口语偏好</h2>
        <div className="overflow-hidden rounded-[16px] bg-white shadow-card">
          <div className="px-4 py-3.5">
            <div className="text-[14px]">口音</div>
            <div className="mt-2 flex gap-2">
              {[
                ['en-US', '美音'],
                ['en-GB', '英音'],
                ['en-AU', '澳音'],
              ].map(([v, l]) => (
                <Chip
                  key={v}
                  size="sm"
                  active={settings.accent === v}
                  onClick={() => setSettings({ accent: v as 'en-US' | 'en-GB' | 'en-AU' })}
                >
                  {l}
                </Chip>
              ))}
            </div>
          </div>
          <div className="border-t border-line/70 px-4 py-3.5">
            <div className="text-[14px]">语速</div>
            <div className="mt-2 flex gap-2">
              {[0.8, 1, 1.2].map((v) => (
                <Chip key={v} size="sm" active={settings.speed === v} onClick={() => setSettings({ speed: v as 0.8 | 1 | 1.2 })}>
                  {v.toFixed(1)}x
                </Chip>
              ))}
            </div>
          </div>
          <div className="border-t border-line/70 px-4 py-3.5">
            <div className="text-[14px]">纠错频率</div>
            <div className="mt-2 flex gap-2">
              {[
                ['every', '每轮都纠'],
                ['three', '每 3 轮'],
                ['off', '先不纠错'],
              ].map(([v, l]) => (
                <Chip
                  key={v}
                  size="sm"
                  active={settings.correctionFreq === v}
                  onClick={() => setSettings({ correctionFreq: v as 'every' | 'three' | 'off' })}
                >
                  {l}
                </Chip>
              ))}
            </div>
          </div>
          <Toggle label="盲听模式" desc="先听声音，点击气泡查看文字" value={settings.blindMode} onChange={(v) => setSettings({ blindMode: v })} />
          <Toggle label="自动朗读回复" desc="AI 回复时自动播放语音" value={settings.autoPlay} onChange={(v) => setSettings({ autoPlay: v })} />
          <Toggle label="保留练习录音" desc="仅保存在本机，用于回听自己的发音" value={settings.keepAudio} onChange={(v) => setSettings({ keepAudio: v })} />
        </div>

        <h2 className="mb-2 mt-5 px-1 text-[12px] text-ink3">通知与隐私</h2>
        <div className="overflow-hidden rounded-[16px] bg-white shadow-card">
          <Toggle label="学习提醒" desc="每天 20:00 提醒你完成今日练习" value={settings.notify} onChange={(v) => setSettings({ notify: v })} />
          <Toggle
            label="未成年人模式"
            desc="关闭毒舌/恋爱类角色，放慢语速，过滤不适宜内容"
            value={settings.minorMode}
            onChange={(v) => setSettings({ minorMode: v })}
          />
          <div className="flex items-center justify-between border-t border-line/70 px-4 py-3.5">
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-ink3" />
              <span className="text-[14px]">隐私政策与数据</span>
            </div>
            <button onClick={() => toast('Demo 版本：数据仅保存在本机 localStorage')} className="press text-[12px] text-ink3">
              查看
            </button>
          </div>
          <div className="flex items-center justify-between border-t border-line/70 px-4 py-3.5">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-ink3" />
              <span className="text-[14px]">关于 SayMore</span>
            </div>
            <span className="text-[12px] text-ink3">v1.0.0</span>
          </div>
        </div>

        <Link
          href="/onboarding"
          className="press mt-5 flex h-[46px] items-center justify-center gap-1.5 rounded-full bg-[#F4F2EC] text-[13px] text-ink2"
        >
          重新完成新手引导
        </Link>

        <button
          onClick={() => toast('Demo 环境：未接入账号系统，数据仍保存在本机')}
          className="press mt-3 flex h-[46px] w-full items-center justify-center gap-1.5 rounded-full text-[13px] text-[#E5484D]"
        >
          <LogOut size={15} /> 退出登录（演示）
        </button>

        <button
          onClick={() => setGoalOpen(true)}
          className="mt-2 w-full text-center text-[10px] text-ink3"
        >
          SayMore 练口语 · 仅用于学习演示
        </button>
      </div>
    </div>
  );
}

function Toggle({
  label,
  desc,
  value,
  onChange,
}: {
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between border-t border-line/70 px-4 py-3.5 first:border-t-0">
      <div className="pr-3">
        <div className="text-[14px]">{label}</div>
        <div className="mt-0.5 text-[11px] leading-4 text-ink3">{desc}</div>
      </div>
      <button
        onClick={() => onChange(!value)}
        aria-label={label}
        aria-pressed={value}
        className={cn('relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors', value ? 'bg-[#37B85B]' : 'bg-[#DEDBD3]')}
      >
        <span
          className={cn(
            'absolute top-[2px] h-[22px] w-[22px] rounded-full bg-white shadow transition-all',
            value ? 'left-[22px]' : 'left-[2px]',
          )}
        />
      </button>
    </div>
  );
}
