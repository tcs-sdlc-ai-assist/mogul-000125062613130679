import React from 'react';
import { ICONS } from './icons';

export interface IconProps {
  /** Icon name — must match a key in the ICONS map. */
  name: string;
  /** Rendered width & height in pixels. */
  size?: 16 | 20 | 24;
  /** Additional CSS class names. */
  className?: string;
}

/**
 * Renders a curated inline SVG icon by name.
 *
 * - Uses `currentColor` for stroke so the icon inherits text color.
 * - `aria-hidden="true"` by default (decorative icon).
 * - Returns `null` when the icon name is not found.
 */
export const Icon: React.FC<IconProps> = ({ name, size = 24, className }) => {
  const pathData = ICONS[name];

  if (!pathData) {
    return null;
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {pathData.split(' M').map((segment, i) => (
        <path key={i} d={i === 0 ? segment : `M${segment}`} />
      ))}
    </svg>
  );
};
