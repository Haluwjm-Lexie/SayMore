import { cn } from '@/lib/utils';

export function Avatar({
  emoji,
  size = 44,
  gradient,
  className,
  ring,
}: {
  emoji: string;
  size?: number;
  gradient?: string;
  className?: string;
  ring?: boolean;
}) {
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full',
        ring && 'ring-2 ring-white',
        className,
      )}
      style={{
        width: size,
        height: size,
        background: gradient ?? 'linear-gradient(150deg,#EFE6D6,#DCCBB2)',
        fontSize: size * 0.58,
        lineHeight: 1,
      }}
    >
      <span className="translate-y-[2px] select-none">{emoji}</span>
    </span>
  );
}

export function RoleArt({ emoji, size = 108 }: { emoji: string; size?: number }) {
  return (
    <span
      className="pointer-events-none select-none"
      style={{
        fontSize: size,
        lineHeight: 1,
        filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.22))',
      }}
    >
      {emoji}
    </span>
  );
}
