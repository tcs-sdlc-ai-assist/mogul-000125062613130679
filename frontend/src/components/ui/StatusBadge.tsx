import clsx from 'clsx';

export interface StatusBadgeProps {
  /** Visual variant */
  variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  /** Badge size */
  size?: 'sm' | 'md';
  /** Badge content */
  children: React.ReactNode;
  /** Additional CSS classes */
  className?: string;
}

const variantMap: Record<StatusBadgeProps['variant'], string> = {
  success: 'bg-income/10 text-income',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
  info: 'bg-info/10 text-info',
  neutral: 'bg-foreground-muted/10 text-foreground-muted',
};

const sizeMap: Record<NonNullable<StatusBadgeProps['size']>, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  variant,
  size = 'sm',
  children,
  className,
}) => {
  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center font-medium rounded-pill',
        variantMap[variant],
        sizeMap[size],
        className,
      )}
    >
      {children}
    </span>
  );
};
