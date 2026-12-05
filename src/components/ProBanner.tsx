'use client';

import Link from 'next/link';
import { ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export function ProBanner({ className }: { className?: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const until = Number(localStorage.getItem('saymore-banner-until') ?? 0);
      setVisible(Date.now() > until);
    } catch {
      setVisible(true);
    }
  }, []);

  const close = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setVisible(false);
    try {
      localStorage.setItem('saymore-banner-until', String(Date.now() + 7 * 86400000));
    } catch {}
  };

  if (!visible) return null;

  return (
    <Link
      href="/paywall?placement=home_banner"
      className={cn(
        'relative z-10 flex h-11 shrink-0 items-center gap-2 bg-[#F3FBE4] px-2.5 text-[13px] text-[#3F4A22]',
        className,
      )}
    >
      <button onClick={close} aria-label="关闭活动横幅" className="press rounded-full p-1 text-ink2">
        <X size={15} />
      </button>
      <span className="flex h-[18px] items-center gap-0.5 rounded-[5px] bg-gradient-to-b from-[#F2DBA0] to-[#D9B45F] px-1 text-[9px] font-bold text-[#4A3410]">
        <span className="text-[8px]">👑</span>PRO
      </span>
      <span className="truncate">【重要】终身会员限时活动，打卡0元购</span>
      <ChevronRight size={15} className="ml-auto shrink-0 text-ink3" />
    </Link>
  );
}

export function ContactFab() {
  return (
    <a
      href="#"
      onClick={(e) => e.preventDefault()}
      aria-label="联系客服"
      className="absolute bottom-[110px] right-3 z-20 flex flex-col items-center"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F4FBF0] text-[22px] shadow-[0_6px_16px_rgba(20,20,20,0.12)]">
        💬
      </span>
      <span className="-mt-0.5 rounded-full bg-[#4CBB55] px-2 py-[2px] text-[9px] leading-3 text-white">联系客服</span>
    </a>
  );
}
