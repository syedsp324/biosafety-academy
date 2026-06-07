import React from 'react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { clsx } from 'clsx';

export const Progress = ({
  value = 0,
  color = 'teal',
  showLabel = false,
  glow = false,
  className = '',
  ...props
}) => {
  const finalValue = Math.min(100, Math.max(0, value));

  const colorClasses = {
    teal: 'bg-[var(--color-teal)]',
    amber: 'bg-[var(--color-amber)]',
    red: 'bg-[var(--color-red)]',
    blue: 'bg-[var(--color-blue)]',
    bsl1: 'bg-[var(--color-bsl1)]',
    bsl2: 'bg-[var(--color-bsl2)]',
    bsl3: 'bg-[var(--color-bsl3)]',
    bsl4: 'bg-[var(--color-bsl4)]'
  };

  const glowClasses = {
    teal: 'shadow-[var(--shadow-glow-teal)]',
    amber: 'shadow-[var(--shadow-glow-amber)]',
    red: 'shadow-[0_0_20px_rgba(255,71,87,0.25)]',
    blue: 'shadow-[0_0_20px_rgba(61,155,233,0.25)]',
    bsl1: 'shadow-[0_0_20px_rgba(34,197,94,0.25)]',
    bsl2: 'shadow-[0_0_20px_rgba(245,158,11,0.25)]',
    bsl3: 'shadow-[0_0_20px_rgba(249,115,22,0.25)]',
    bsl4: 'shadow-[0_0_20px_rgba(239,68,68,0.25)]'
  };

  return (
    <div className={clsx("w-full flex flex-col gap-1.5", className)}>
      {showLabel && (
        <div className="flex justify-between text-xs font-mono text-[var(--color-text-secondary)] font-bold">
          <span>Progress</span>
          <span>{Math.round(finalValue)}%</span>
        </div>
      )}
      <ProgressPrimitive.Root
        className="relative overflow-hidden bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-pill)] w-full h-2.5"
        value={finalValue}
        {...props}
      >
        <ProgressPrimitive.Indicator
          className={clsx(
            "h-full w-full flex-1 transition-transform duration-500 ease-out",
            colorClasses[color],
            glow && glowClasses[color]
          )}
          style={{ transform: `translateX(-${100 - finalValue}%)` }}
        />
      </ProgressPrimitive.Root>
    </div>
  );
};

export default Progress;
