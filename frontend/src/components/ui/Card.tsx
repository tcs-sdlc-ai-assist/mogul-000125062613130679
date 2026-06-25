import React from 'react';
import clsx from 'clsx';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Card content */
  children: React.ReactNode;
  /** Enable hover lift effect */
  hover?: boolean;
  /** Inner padding */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Additional CSS classes */
  className?: string;
}

const paddingMap: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-7',
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ children, hover = false, padding = 'md', className, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx(
          'bg-surface rounded-2xl border border-border shadow-soft',
          hover &&
            'hover:shadow-soft-md hover:-translate-y-1 transition-all duration-200 motion-reduce:transform-none motion-reduce:transition-none',
          paddingMap[padding],
          className,
        )}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

Card.displayName = 'Card';
