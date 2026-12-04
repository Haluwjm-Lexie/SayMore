import Link from 'next/link';
import type { Tool } from '@/data/tools';
import { cn } from '@/lib/utils';

export function ToolIcon({ icon, gradient, label, href }: { icon: string; gradient: string; label: string; href: string }) {
  return (
    <Link href={href} className="press flex min-w-0 flex-1 flex-col items-center gap-1.5">
      <span
        className="flex h-[50px] w-[50px] items-center justify-center rounded-[15px] text-[25px] shadow-[0_4px_12px_rgba(20,20,20,0.08)]"
        style={{ background: gradient }}
      >
        <span className="translate-y-[1px]">{icon}</span>
      </span>
      <span className="w-full truncate text-center text-[12px] leading-4 text-ink2">{label}</span>
    </Link>
  );
}

export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link href={`/tool/${tool.code}`} className="press block">
      <div className="relative flex min-h-[120px] flex-col rounded-[18px] bg-white p-3.5 shadow-[0_2px_10px_rgba(20,20,20,0.045)]">
        <div className="flex items-start justify-between">
          <h3 className="line-clamp-2 text-[16px] font-semibold leading-[22px] text-ink">{tool.title}</h3>
          <span
            className="ml-1 flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[9px] text-[16px]"
            style={{ background: tool.gradient }}
          >
            {tool.icon}
          </span>
        </div>
        <p className="mt-1 line-clamp-1 text-[12px] text-ink3">{tool.subtitle}</p>
        <div className="mt-auto pt-5 text-[11px] text-ink3 num">已练习{tool.practiceCount}次</div>
        {tool.hot && (
          <span className="absolute right-3 top-3 -translate-y-[130%] rounded-full bg-[#FFF0E6] px-1.5 py-[1px] text-[9px] text-[#E06A2B]">
            热门
          </span>
        )}
      </div>
    </Link>
  );
}

export function ToolIconGrid({
  items,
  className,
}: {
  items: { code: string; label: string; icon: string; gradient: string; href?: string }[];
  className?: string;
}) {
  return (
    <div className={cn('grid grid-cols-5 gap-1', className)}>
      {items.map((it) => (
        <ToolIcon key={it.code} icon={it.icon} gradient={it.gradient} label={it.label} href={it.href ?? `/tool/${it.code}`} />
      ))}
    </div>
  );
}
