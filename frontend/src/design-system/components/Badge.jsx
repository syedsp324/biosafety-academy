import React from 'react';
import { clsx } from 'clsx';

export const Badge = ({
  children,
  variant = 'teal',
  size = 'md',
  className = '',
  ...props
}) => {
  const baseClass = 'inline-flex items-center justify-center font-mono font-bold rounded-[var(--radius-pill)] tracking-wide border';
  
  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-3 py-1'
  };

  const variantClasses = {
    teal: 'bg-[var(--color-teal-dim)] border-[rgba(0,212,170,0.2)] text-[var(--color-teal)]',
    amber: 'bg-[var(--color-amber-dim)] border-[rgba(245,166,35,0.2)] text-[var(--color-amber)]',
    red: 'bg-[var(--color-red-dim)] border-[rgba(255,71,87,0.2)] text-[var(--color-red)]',
    blue: 'bg-[rgba(61,155,233,0.1)] border-[rgba(61,155,233,0.2)] text-[var(--color-blue)]',
    ghost: 'bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)]',
    bsl1: 'bg-[rgba(34,197,94,0.1)] border-[rgba(34,197,94,0.2)] text-[var(--color-bsl1)]',
    bsl2: 'bg-[rgba(245,158,11,0.1)] border-[rgba(245,158,11,0.2)] text-[var(--color-bsl2)]',
    bsl3: 'bg-[rgba(249,115,22,0.1)] border-[rgba(249,115,22,0.2)] text-[var(--color-bsl3)]',
    bsl4: 'bg-[rgba(239,68,68,0.1)] border-[rgba(239,68,68,0.2)] text-[var(--color-bsl4)]'
  };

  return (
    <span
      className={clsx(
        baseClass,
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};

export default Badge;
