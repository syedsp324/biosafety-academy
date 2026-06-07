import React from 'react';
import { clsx } from 'clsx';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  type = 'button',
  ...props
}) => {
  const baseClass = 'inline-flex items-center justify-center font-mono font-bold rounded-[var(--radius-md)] border transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';
  
  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 h-8 gap-1.5',
    md: 'text-sm px-4 py-2 h-10 gap-2',
    lg: 'text-base px-6 py-3 h-12 gap-2.5'
  };

  const variantClasses = {
    primary: 'bg-[var(--color-teal)] hover:bg-[var(--color-teal-muted)] border-transparent text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-glow-teal)]',
    secondary: 'bg-[var(--color-bg-elevated)] hover:bg-[var(--color-bg-overlay)] border-[var(--color-border-strong)] text-[var(--color-text-primary)]',
    ghost: 'bg-transparent hover:bg-[var(--color-bg-elevated)] border-transparent text-[var(--color-text-primary)]',
    danger: 'bg-[var(--color-red)] hover:bg-red-600 border-transparent text-white shadow-[var(--shadow-sm)]',
    outline: 'bg-transparent border-[var(--color-teal)] text-[var(--color-teal)] hover:bg-[var(--color-teal-dim)]'
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={clsx(
        baseClass,
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {!loading && leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
};

export default Button;
