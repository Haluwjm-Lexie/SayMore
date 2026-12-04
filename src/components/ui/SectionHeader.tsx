import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function SectionHeader({
  title,
  moreHref,
  moreLabel = '更多',
  sparkle,
  className,
  right,
}: {
  title: string;
  moreHref?: string;
  moreLabel?: string;
  sparkle?: boolean;
  className?: string;
  right?: ReactNode;
}) {
  return (
    <div className={cn('mb-3 flex items-center justify-between', className)}>
      <h2 className="relative flex items-center text-[20px] font-semibold leading-[28px] text-ink">
        {title}
        {sparkle && (
          <span className="relative ml-0.5 -mt-3 inline-block">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2l1.9 5.6L19.5 9l-5.6 1.4L12 16l-1.9-5.6L4.5 9l5.6-1.4L12 2z"
                fill="#C9F06B"
              />
            </svg>
          </span>
        )}
      </h2>
      {right}
      {moreHref && (
        <Link href={moreHref} className="press flex items-center gap-0.5 text-[13px] text-ink3">
          {moreLabel}
          <ChevronRight size={14} strokeWidth={2} />
        </Link>
      )}
    </div>
  );
}
