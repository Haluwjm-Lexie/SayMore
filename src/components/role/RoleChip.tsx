'use client';

import Link from 'next/link';
import type { Role } from '@/data/types';
import { Avatar } from './Avatar';

export function RoleChip({ role, active }: { role: Role; active?: boolean }) {
  return (
    <Link
      href={`/chat/${role.id}`}
      className="press flex h-[56px] shrink-0 items-center gap-2.5 rounded-full bg-white pl-2 pr-4 shadow-[0_2px_10px_rgba(20,20,20,0.04)]"
      style={active ? { boxShadow: '0 0 0 2px #C9F06B' } : undefined}
    >
      <Avatar emoji={role.emoji} size={38} gradient={role.cardGradient} />
      <span className="max-w-[112px] truncate text-[14px] font-medium text-ink">{role.name}</span>
    </Link>
  );
}
