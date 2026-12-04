import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div className={cn('rounded-[20px] bg-surface shadow-card', className)} {...rest}>
      {children}
    </div>
  );
}

export function SoftCard({ className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div className={cn('rounded-[16px] bg-surface2', className)} {...rest}>
      {children}
    </div>
  );
}
