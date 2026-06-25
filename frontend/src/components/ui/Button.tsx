import React from 'react';
import clsx from 'clsx';
import { LoadingSpinner } from './LoadingSpinner';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  /** Button size */
  size?: 'sm' | 'md' | 'lg';
  /** Show a loading spinner and disable interaction */
  loading?: boolean;
  /** Button content */
  children: React.ReactNode;
}

const variantMap: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: clsx(
    'bg-gradient-to-r from-primary-hover to-primary text-background font-semibold shadow-glow',
    'hover:shadow-glow-lg hover:-translate-y-0.5',
    'active:translate-y-0 active:shadow-glow',
    'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  ),
  secondary: clsx(
    'bg-surface-elevated border border-border text-foreground font-medium',
    'hover:border-primary hover:bg-surface-elevated/80',
    'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  ),
  ghost: clsx(
    'bg-transparent text-foreground-muted font-medium',
    'hover:bg-surface-elevated hover:text-foreground',
    'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  ),
  danger: clsx(
    'bg-danger text-white font-semibold shadow-glow-danger',
    'hover:shadow-lg hover:-translate-y-0.5',
    'active:translate-y-0',
    'focus-visible:ring-2 focus-visible:ring-danger/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  ),
};

const sizeMap: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

const spinnerSizeMap: Record<NonNullable<ButtonProps['size']>, 'sm' | 'md' | 'lg'> = {
  sm: 'sm',
  md: 'sm',
  lg: 'md',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      children,
      className,
      type = 'button',
      ...rest
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={clsx(
          'inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-200',
          'motion-reduce:transform-none motion-reduce:transition-none',
          variantMap[variant],
          sizeMap[size],
          isDisabled && 'opacity-50 cursor-not-allowed hover:translate-y-0 hover:shadow-none',
          className,
        )}
        {...rest}
      >
        {loading && (
          <LoadingSpinner
            size={spinnerSizeMap[size]}
            className="border-current border-t-transparent"
          />
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
