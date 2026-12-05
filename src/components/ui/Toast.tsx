'use client';

import { useEffect, useState } from 'react';

export function toast(message: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('saymore-toast', { detail: message }));
}

export function Toaster() {
  const [items, setItems] = useState<{ id: number; text: string }[]>([]);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      const id = Date.now() + Math.random();
      setItems((prev) => [...prev.slice(-2), { id, text: detail }]);
      setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== id)), 2200);
    };
    window.addEventListener('saymore-toast', handler);
    return () => window.removeEventListener('saymore-toast', handler);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[128px] z-[80] flex flex-col items-center gap-2 px-8">
      {items.map((i) => (
        <div
          key={i.id}
          className="rise-in max-w-full rounded-full bg-[#1F2233]/92 px-4 py-2 text-center text-[13px] leading-5 text-white shadow-float"
        >
          {i.text}
        </div>
      ))}
    </div>
  );
}
