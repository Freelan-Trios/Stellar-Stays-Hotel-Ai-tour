import type { HTMLAttributes, ReactNode } from 'react';

export function GlassCard({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement> & { children?: ReactNode }) {
  return (
    <div className={`glass rounded-3xl ${className}`} {...rest}>
      {children}
    </div>
  );
}
