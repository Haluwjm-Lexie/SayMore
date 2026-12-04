'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { toast } from '@/components/ui/Toast';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';

const AVATARS = ['🐻', '🐱', '🐼', '🦊', '🐨', '🐧', '🦄', '🌻'];

export default function EditProfilePage() {
  const router = useRouter();
  const user = useApp((s) => s.user);
  const updateUser = useApp((s) => s.updateUser);
  const [nickname, setNickname] = useState(user.nickname);
  const [avatar, setAvatar] = useState('🐻');
  const [goal, setGoal] = useState(user.goal);
  const [level, setLevel] = useState(user.level);

  const save = () => {
    const name = nickname.trim();
    if (!name) {
      toast('昵称不能为空');
      return;
    }
    updateUser({ nickname: name.slice(0, 16), goal, level });
    toast('已保存');
    router.back();
  };

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="flex items-center gap-2 px-4 pb-2 pt-1">
        <Link href="/me" aria-label="返回" className="press -ml-1 rounded-full p-1">
          <ArrowLeft size={22} />
        </Link>
        <h1 className="text-[20px] font-semibold">编辑资料</h1>
      </div>

      <div className="scroll-y flex-1 px-4 pb-8">
        <div className="flex flex-col items-center rounded-[18px] bg-white py-5 shadow-card">
          <div className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[linear-gradient(150deg,#FFE9A8,#F6D072)] text-[40px]">
            {avatar}
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2 px-4">
            {AVATARS.map((a) => (
              <button
                key={a}
                onClick={() => setAvatar(a)}
                aria-label={`选择头像 ${a}`}
                className={cn(
                  'press flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F6F3] text-[20px]',
                  avatar === a && 'ring-2 ring-[#37B85B]',
                )}
              >
                {a}
              </button>
            ))}
          </div>
          <div className="mt-2 text-[10px] text-ink3">头像仅在本机保存</div>
        </div>

        <div className="mt-4 rounded-[16px] bg-white p-4 shadow-card">
          <label htmlFor="nickname" className="text-[13px] font-medium">
            昵称
          </label>
          <input
            id="nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={16}
            className="mt-2 h-11 w-full rounded-[10px] bg-[#F7F6F3] px-3.5 text-[14px] outline-none focus:ring-1 focus:ring-[#37B85B]"
          />
          <div className="mt-1 text-right text-[10px] text-ink3">{nickname.length}/16</div>

          <div className="mt-4 text-[13px] font-medium">学习目标</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {['雅思', '日常口语', '职场英语', '出国旅游', '考试提分', '陪孩子学'].map((g) => (
              <Chip key={g} size="sm" active={goal === g} onClick={() => setGoal(g)}>
                {g}
              </Chip>
            ))}
          </div>

          <div className="mt-4 text-[13px] font-medium">当前水平</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {['入门', '初级', '中级', '高级'].map((l) => (
              <Chip key={l} size="sm" active={level === l} onClick={() => setLevel(l)}>
                {l}
              </Chip>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-[12px] bg-[#F3FBE4] px-3 py-2.5 text-[11px] leading-5 text-[#41551F]">
          <Check size={13} className="mt-[3px] shrink-0" />
          修改水平和目标后，AI 外教会自动调整句子长度和追问难度。
        </div>

        <div className="mt-5">
          <Button block onClick={save}>
            保存修改
          </Button>
        </div>
      </div>
    </div>
  );
}
