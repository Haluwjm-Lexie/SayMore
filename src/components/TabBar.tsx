'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, ListChecks, MessageCircleMore, User, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

const tabs = [
  { href: '/discover', label: 'SayMore', icon: MessageCircleMore },
  { href: '/home', label: '练口语', icon: LayoutGrid },
  { href: '/courses', label: 'AI精讲课', icon: ListChecks },
  { href: '/roles', label: '角色', icon: Users },
  { href: '/me', label: '我的', icon: User },
];

export function TabBar({ active, hidden }: { active?: string; hidden?: boolean }) {
  const pathname = usePathname();
  if (hidden) return null;

  return (
    <nav
      className="z-20 shrink-0 border-t border-line/70 bg-white/95 backdrop-blur"
      style={{ paddingBottom: 'max(6px, env(safe-area-inset-bottom))' }}
    >
      <div className="flex h-[62px] items-stretch justify-around px-1 pt-1.5">
        {tabs.map((t) => {
          const current = active ? active === t.href.replace('/', '') : pathname.startsWith(t.href);
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-label={t.label}
              className={cn(
                'press flex min-w-[52px] flex-col items-center justify-center gap-1 rounded-xl',
                current ? 'text-ink' : 'text-ink3',
              )}
            >
              <Icon
                size={23}
                strokeWidth={current ? 2.4 : 1.9}
                fill={current ? 'currentColor' : 'none'}
                className={current ? 'drop-shadow-sm' : ''}
              />
              <span className={cn('text-[10px] leading-none', current ? 'font-semibold' : 'font-normal')}>
                {t.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
