'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ChipProps {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  size?: 'md' | 'sm';
}

export function Chip({ active, children, onClick, className, size = 'md' }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'press-sm shrink-0 whitespace-nowrap rounded-full px-4 transition-colors',
        size === 'md' ? 'h-9 text-[14px]' : 'h-8 px-3 text-[12px]',
        active
          ? 'bg-primary font-medium text-primaryInk shadow-[inset_0_0_0_1px_rgba(20,20,20,0.04)]'
          : 'bg-white font-normal text-ink2 ring-1 ring-lineStrong/80',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-[22px] items-center rounded-[8px] bg-[#F2F1EC] px-2 text-[12px] text-ink2',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ProBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-[16px] items-center rounded-[4px] bg-gradient-to-b from-[#F3DCA3] to-[#DDB967] px-1 text-[9px] font-bold tracking-wide text-[#4A3410]',
        className,
      )}
    >
      PRO
    </span>
  );
}
