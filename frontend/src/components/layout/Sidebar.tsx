import React, { useCallback, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import { Icon } from '../icons/Icon';

// ── Types ──────────────────────────────────────────────────
export interface SidebarProps {
  /** Whether the mobile drawer is open. */
  isOpen: boolean;
  /** Close the mobile drawer. */
  onClose: () => void;
  /** Whether the desktop sidebar is collapsed (icon-only). */
  collapsed: boolean;
  /** Toggle desktop sidebar collapsed state. */
  onToggleCollapse: () => void;
}

// ── Nav items ──────────────────────────────────────────────
interface NavItem {
  label: string;
  to: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/dashboard', icon: 'home' },
  { label: 'Game', to: '/game', icon: 'rocket' },
  { label: 'Achievements', to: '/achievements', icon: 'trophy' },
  { label: 'Leaderboard', to: '/leaderboard', icon: 'chart-bar' },
  { label: 'Settings', to: '/settings', icon: 'settings' },
];

// ── Component ──────────────────────────────────────────────
export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  collapsed,
  onToggleCollapse,
}) => {
  const location = useLocation();
  const sidebarRef = useRef<HTMLElement>(null);

  // ── Focus trap: return focus on close ──
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      triggerRef.current = document.activeElement as HTMLElement;
      sidebarRef.current?.focus();
    } else if (triggerRef.current) {
      triggerRef.current.focus();
      triggerRef.current = null;
    }
  }, [isOpen]);

  // ── Close on Escape ──
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // ── Lock body scroll when mobile drawer is open ──
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Close drawer on route change (mobile)
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const handleOverlayClick = useCallback(() => {
    onClose();
  }, [onClose]);

  // ── Shared nav list ──
  const renderNavItems = (showLabels: boolean) =>
    NAV_ITEMS.map((item) => {
      const isActive = location.pathname.startsWith(item.to);
      return (
        <Link
          key={item.to}
          to={item.to}
          aria-current={isActive ? 'page' : undefined}
          title={!showLabels ? item.label : undefined}
          className={clsx(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium',
            'transition-colors duration-200',
            'motion-reduce:transition-none',
            isActive
              ? 'bg-primary/15 text-primary shadow-sm'
              : 'text-foreground-muted hover:text-foreground hover:bg-surface-elevated',
            !showLabels && 'justify-center',
          )}
        >
          <Icon name={item.icon} size={20} />
          {showLabels && <span>{item.label}</span>}
        </Link>
      );
    });

  return (
    <>
      {/* ── Mobile overlay ── */}
      {isOpen && (
        <div
          className={clsx(
            'fixed inset-0 z-40 bg-black/50 lg:hidden',
            'animate-fade-in motion-reduce:animate-none',
          )}
          onClick={handleOverlayClick}
          aria-hidden="true"
        />
      )}

      {/* ── Mobile drawer ── */}
      <aside
        ref={sidebarRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        tabIndex={-1}
        className={clsx(
          'fixed top-0 left-0 z-50 h-full w-60',
          'bg-surface border-r border-border',
          'flex flex-col lg:hidden',
          'transition-transform duration-300 ease-out',
          'motion-reduce:transition-none',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-border">
          <span className="text-xl font-extrabold text-gradient">Mogul</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className={clsx(
              'p-2 rounded-lg',
              'text-foreground-muted hover:text-foreground hover:bg-surface-elevated',
              'transition-colors duration-200',
              'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            )}
          >
            <Icon name="x-close" size={20} />
          </button>
        </div>

        {/* Drawer nav */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Sidebar navigation">
          {renderNavItems(true)}
        </nav>
      </aside>

      {/* ── Desktop sidebar ── */}
      <aside
        className={clsx(
          'hidden lg:flex flex-col flex-shrink-0',
          'bg-surface border-r border-border',
          'h-[calc(100vh-4rem)] sticky top-16',
          'transition-[width] duration-300 ease-out',
          'motion-reduce:transition-none',
          collapsed ? 'w-16' : 'w-60',
        )}
      >
        {/* Desktop nav */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Sidebar navigation">
          {renderNavItems(!collapsed)}
        </nav>

        {/* Collapse toggle */}
        <div className="p-3 border-t border-border">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={clsx(
              'flex items-center justify-center w-full p-2 rounded-lg',
              'text-foreground-muted hover:text-foreground hover:bg-surface-elevated',
              'transition-colors duration-200',
              'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            )}
          >
            <Icon
              name={collapsed ? 'chevron-right' : 'chevron-left'}
              size={20}
              className={clsx(
                'transition-transform duration-200',
                'motion-reduce:transition-none',
              )}
            />
          </button>
        </div>
      </aside>
    </>
  );
};
