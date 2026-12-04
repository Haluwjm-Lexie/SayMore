import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'dark' | 'ghost' | 'green' | 'social';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  block?: boolean;
  size?: 'lg' | 'md' | 'sm';
  children: ReactNode;
}

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-primaryInk font-semibold shadow-[0_6px_18px_rgba(201,240,107,0.45)]',
  secondary: 'bg-white text-ink font-medium border border-lineStrong',
  dark: 'bg-accentInk text-white font-semibold',
  ghost: 'bg-transparent text-ink2 font-medium',
  green: 'text-white font-semibold bg-[linear-gradient(180deg,#55CD70,#37B85B)] shadow-[0_8px_18px_rgba(63,195,95,0.28)]',
  social: 'bg-white text-ink font-medium border border-line',
};

const sizes = {
  lg: 'h-[52px] text-[17px] rounded-full',
  md: 'h-11 text-[15px] rounded-full',
  sm: 'h-9 text-[13px] rounded-full',
};

export function Button({ variant = 'primary', block, size = 'lg', className, children, ...rest }: Props) {
  return (
    <button
      className={cn(
        'press-sm inline-flex items-center justify-center gap-1.5 px-5 transition disabled:cursor-not-allowed disabled:opacity-40',
        variants[variant],
        sizes[size],
        block && 'w-full',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
