import React from 'react';
import clsx from 'clsx';

export const Footer: React.FC = () => (
  <footer
    className={clsx(
      'border-t border-border py-6 px-4',
      'flex flex-col sm:flex-row items-center justify-between gap-2',
      'text-foreground-muted text-sm',
    )}
  >
    <p>&copy; {new Date().getFullYear()} Mogul &mdash; Play fair, grow big.</p>

    <nav className="flex items-center gap-4" aria-label="Footer links">
      <a
        href="/about"
        className={clsx(
          'hover:text-foreground transition-colors duration-200',
          'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:rounded-sm',
        )}
      >
        About
      </a>
      <a
        href="/privacy"
        className={clsx(
          'hover:text-foreground transition-colors duration-200',
          'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:rounded-sm',
        )}
      >
        Privacy
      </a>
    </nav>
  </footer>
);
