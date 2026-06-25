import React from 'react';
import clsx from 'clsx';

export interface SkeletonProps {
  /** Width of the skeleton bar (CSS value or Tailwind class) */
  width?: string;
  /** Height of the skeleton bar (CSS value or Tailwind class) */
  height?: string;
  /** Border radius preset */
  rounded?: 'sm' | 'md' | 'lg' | 'full';
  /** Number of skeleton lines to render */
  lines?: number;
  /** Additional CSS classes */
  className?: string;
}

const roundedMap: Record<NonNullable<SkeletonProps['rounded']>, string> = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

export const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height,
  rounded = 'md',
  lines = 1,
  className,
}) => {
  const lineCount = Math.max(1, lines);

  const baseClasses = clsx(
    'bg-surface-elevated',
    'animate-shimmer motion-reduce:animate-none',
    'bg-[length:200%_100%]',
    'bg-gradient-to-r from-surface-elevated via-border/30 to-surface-elevated',
    'motion-reduce:bg-none',
    roundedMap[rounded],
    className,
  );

  if (lineCount === 1) {
    return (
      <div
        aria-hidden="true"
        className={baseClasses}
        style={{
          width: width ?? '100%',
          height: height ?? '1rem',
        }}
      />
    );
  }

  return (
    <div aria-hidden="true" className="flex flex-col gap-2">
      {Array.from({ length: lineCount }).map((_, i) => (
        <div
          key={i}
          className={baseClasses}
          style={{
            width:
              i === lineCount - 1
                ? '66%'
                : width ?? '100%',
            height: height ?? '1rem',
          }}
        />
      ))}
    </div>
  );
};
