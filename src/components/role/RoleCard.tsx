'use client';

import Link from 'next/link';
import { Phone, Volume2 } from 'lucide-react';
import type { Role } from '@/data/types';
import { RoleArt } from './Avatar';
import { cn } from '@/lib/utils';

export function RoleCard({
  role,
  onCall,
  className,
  compact,
}: {
  role: Role;
  onCall?: (role: Role) => void;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[20px] p-[18px] text-white shadow-[0_8px_20px_rgba(20,20,20,0.10)]',
        compact ? 'min-h-[112px]' : 'min-h-[132px]',
        className,
      )}
      style={{ background: role.cardGradient }}
    >
      <div className="relative z-[2] max-w-[74%]">
        <div className="flex items-center gap-1.5">
          <h3 className="text-[20px] font-semibold leading-7 tracking-tight">{role.name}</h3>
          <Volume2 size={14} className="text-white/75" />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {role.tags.slice(0, 3).map((t) => (
            <span
              key={t}
              className="inline-flex h-[26px] items-center rounded-full bg-white/22 px-2.5 text-[13px] leading-none text-white backdrop-blur-[2px]"
            >
              {t}
            </span>
          ))}
        </div>
        <p className="mt-2.5 line-clamp-2 text-[13px] leading-5 text-white/85">{role.intro}</p>
      </div>

      <div className="pointer-events-none absolute -bottom-2 right-1 z-[1] opacity-95">
        <RoleArt emoji={role.emoji} size={compact ? 96 : 112} />
      </div>

      {onCall ? (
        <button
          onClick={() => onCall(role)}
          aria-label={`和${role.name}开始对话`}
          className="press-sm absolute bottom-3 right-3 z-[3] flex h-10 w-10 items-center justify-center rounded-full bg-[#34C759] text-white shadow-[0_4px_12px_rgba(0,0,0,0.25)]"
        >
          <Phone size={19} fill="currentColor" strokeWidth={0} />
        </button>
      ) : (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-3 right-3 z-[3] flex h-10 w-10 items-center justify-center rounded-full bg-[#34C759] text-white shadow-[0_4px_12px_rgba(0,0,0,0.25)]"
        >
          <Phone size={19} fill="currentColor" strokeWidth={0} />
        </span>
      )}
    </div>
  );
}

export function RoleCardLink({ role }: { role: Role }) {
  return (
    <Link href={`/role/${role.id}`} className="press block">
      <RoleCard role={role} />
    </Link>
  );
}
