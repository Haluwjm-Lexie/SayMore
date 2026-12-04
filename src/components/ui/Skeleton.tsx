import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-[12px]', className)} />;
}

export function EmptyState({
  emoji = '🗂️',
  title,
  desc,
  action,
}: {
  emoji?: string;
  title: string;
  desc?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-8 py-14 text-center">
      <div className="mb-3 flex h-[104px] w-[104px] items-center justify-center rounded-full bg-[#F1EFE8] text-[44px]">
        {emoji}
      </div>
      <div className="text-[15px] font-semibold text-ink">{title}</div>
      {desc && <div className="mt-1 text-[13px] leading-5 text-ink3">{desc}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Progress({ value, className, tone = 'primary' }: { value: number; className?: string; tone?: 'primary' | 'green' | 'orange' }) {
  const bg = tone === 'green' ? '#3FC35F' : tone === 'orange' ? '#F59A3C' : '#C9F06B';
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-[#EFEDE6]', className)}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: bg }}
      />
    </div>
  );
}
