import React from 'react';
import { clsx } from 'clsx';

export const Card = ({
  children,
  variant = 'default',
  padding = 'md',
  className = '',
  ...props
}) => {
  const baseClass = 'rounded-[var(--radius-lg)] border transition-all duration-300';
  
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-3 md:p-4',
    md: 'p-5 md:p-6',
    lg: 'p-8'
  };

  const variantClasses = {
    default: 'bg-[var(--color-bg-surface)] border-[var(--color-border)] text-[var(--color-text-primary)]',
    elevated: 'bg-[var(--color-bg-elevated)] border-[var(--color-border-strong)] shadow-[var(--shadow-md)] text-[var(--color-text-primary)]',
    ghost: 'bg-transparent border-transparent text-[var(--color-text-primary)] shadow-none',
    danger: 'bg-[var(--color-bg-surface)] border-[rgba(255,71,87,0.3)] shadow-[0_0_15px_rgba(255,71,87,0.05)] text-[var(--color-text-primary)]',
    success: 'bg-[var(--color-bg-surface)] border-[rgba(0,212,170,0.3)] shadow-[0_0_15px_rgba(0,212,170,0.05)] text-[var(--color-text-primary)]',
    bsl1: 'bg-[var(--color-bg-surface)] border-[var(--color-bsl1)]/30 hover:border-[var(--color-bsl1)] shadow-[0_0_15px_rgba(34,197,94,0.05)]',
    bsl2: 'bg-[var(--color-bg-surface)] border-[var(--color-bsl2)]/30 hover:border-[var(--color-bsl2)] shadow-[0_0_15px_rgba(245,158,11,0.05)]',
    bsl3: 'bg-[var(--color-bg-surface)] border-[var(--color-bsl3)]/30 hover:border-[var(--color-bsl3)] shadow-[0_0_15px_rgba(249,115,22,0.05)]',
    bsl4: 'bg-[var(--color-bg-surface)] border-[var(--color-bsl4)]/30 hover:border-[var(--color-bsl4)] shadow-[0_0_15px_rgba(239,68,68,0.05)]'
  };

  return (
    <div
      className={clsx(
        baseClass,
        paddingClasses[padding],
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
