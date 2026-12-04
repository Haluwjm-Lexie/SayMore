'use client';

import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Sheet({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button
        aria-label="关闭"
        onClick={onClose}
        className="absolute inset-0 bg-black/30 backdrop-blur-[1px]"
      />
      <div
        className={cn(
          'rise-in relative max-h-[76%] overflow-y-auto rounded-t-[24px] bg-bg px-5 pb-6 pt-3',
          className,
        )}
        role="dialog"
        aria-modal
      >
        <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-[#DAD7CF]" />
        {title && (
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-[17px] font-semibold">{title}</h3>
            <button onClick={onClose} aria-label="关闭面板" className="press rounded-full p-1.5 text-ink3">
              <X size={18} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
