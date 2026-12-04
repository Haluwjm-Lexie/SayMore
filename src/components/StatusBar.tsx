'use client';

import { useEffect, useState } from 'react';

export function StatusBar({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const [time, setTime] = useState('11:09');
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setTime(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
    };
    tick();
    const t = setInterval(tick, 20000);
    return () => clearInterval(t);
  }, []);

  const color = tone === 'light' ? '#ffffff' : '#141414';

  return (
    <div
      className="statusbar flex h-11 shrink-0 items-center justify-between px-6 pb-1 pt-2"
      style={{ color }}
      aria-hidden
    >
      <div className="text-[15px] font-semibold tracking-tight num">{time}</div>
      <div className="flex items-center gap-1.5">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
          <rect x="0" y="7" width="3" height="4" rx="1" />
          <rect x="4.5" y="5" width="3" height="6" rx="1" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
          <rect x="13.5" y="0" width="3" height="11" rx="1" />
        </svg>
        <span className="text-[12px] font-semibold">5G</span>
        <span className="ml-0.5 flex h-[13px] w-[25px] items-center rounded-[3px] border border-current/40 p-[1.5px]">
          <span className="h-full w-[72%] rounded-[1.5px] bg-current" />
        </span>
      </div>
    </div>
  );
}
