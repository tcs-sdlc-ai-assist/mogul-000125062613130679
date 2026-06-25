import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import { Icon } from '../icons/Icon';
import { useTheme } from '../../contexts/ThemeContext';
import type { User } from '../../types';

// ── Types ──────────────────────────────────────────────────
export interface HeaderProps {
  /** Authenticated user — renders user menu when present. */
  user?: User | null;
  /** Callback to toggle the mobile sidebar drawer. */
  onMenuToggle: () => void;
  /** Optional logout handler. */
  onLogout?: () => void;
}

// ── Nav links ──────────────────────────────────────────────
interface NavLink {
  label: string;
  to: string;
  icon: string;
}

const NAV_LINKS: NavLink[] = [
  { label: 'Game', to: '/game', icon: 'rocket' },
  { label: 'Achievements', to: '/achievements', icon: 'trophy' },
  { label: 'Leaderboard', to: '/leaderboard', icon: 'chart-bar' },
  { label: 'Settings', to: '/settings', icon: 'settings' },
];

// ── Component ──────────────────────────────────────────────
export const Header: React.FC<HeaderProps> = ({
  user,
  onMenuToggle,
  onLogout,
}) => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close user menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    if (userMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenuOpen]);

  // Close user menu on route change
  useEffect(() => {
    setUserMenuOpen(false);
  }, [location.pathname]);

  const handleToggleUserMenu = useCallback(() => {
    setUserMenuOpen((prev) => !prev);
  }, []);

  const handleLogout = useCallback(() => {
    setUserMenuOpen(false);
    onLogout?.();
  }, [onLogout]);

  return (
    <header
      className={clsx(
        'sticky top-0 z-50',
        'bg-surface/80 backdrop-blur-md border-b border-border',
        'h-16 flex items-center px-4 lg:px-6',
        'transition-colors duration-200',
        'motion-reduce:transition-none',
      )}
    >
      {/* ── Mobile hamburger ── */}
      <button
        type="button"
        onClick={onMenuToggle}
        aria-label="Toggle navigation menu"
        className={clsx(
          'lg:hidden mr-3 p-2 rounded-lg',
          'text-foreground-muted hover:text-foreground hover:bg-surface-elevated',
          'transition-colors duration-200',
          'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        )}
      >
        <Icon name="menu" size={24} />
      </button>

      {/* ── Brand ── */}
      <Link
        to="/"
        className={clsx(
          'text-2xl font-extrabold tracking-tight text-gradient',
          'hover:opacity-90 transition-opacity duration-200',
          'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:rounded-md',
        )}
      >
        Mogul
      </Link>

      {/* ── Desktop nav ── */}
      <nav className="hidden lg:flex items-center gap-1 ml-8" aria-label="Main navigation">
        {NAV_LINKS.map((link) => {
          const isActive = location.pathname.startsWith(link.to);
          return (
            <Link
              key={link.to}
              to={link.to}
              aria-current={isActive ? 'page' : undefined}
              className={clsx(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium',
                'transition-colors duration-200',
                isActive
                  ? 'bg-primary/15 text-primary'
                  : 'text-foreground-muted hover:text-foreground hover:bg-surface-elevated',
              )}
            >
              <Icon name={link.icon} size={16} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* ── Spacer ── */}
      <div className="flex-1" />

      {/* ── Right actions ── */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className={clsx(
            'p-2 rounded-lg',
            'text-foreground-muted hover:text-foreground hover:bg-surface-elevated',
            'transition-colors duration-200',
            'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          )}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
        </button>

        {/* User menu */}
        {user && (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={handleToggleUserMenu}
              aria-expanded={userMenuOpen}
              aria-haspopup="true"
              className={clsx(
                'flex items-center gap-2 px-3 py-2 rounded-lg',
                'text-foreground-muted hover:text-foreground hover:bg-surface-elevated',
                'transition-colors duration-200',
                'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              )}
            >
              <div
                className={clsx(
                  'w-7 h-7 rounded-full flex items-center justify-center',
                  'bg-gradient-to-br from-primary to-secondary text-background text-xs font-bold',
                )}
              >
                {user.handle.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline text-sm font-medium text-foreground">
                {user.handle}
              </span>
              <Icon
                name="chevron-down"
                size={16}
                className={clsx(
                  'transition-transform duration-200',
                  'motion-reduce:transition-none',
                  userMenuOpen && 'rotate-180',
                )}
              />
            </button>

            {/* Dropdown */}
            {userMenuOpen && (
              <div
                role="menu"
                className={clsx(
                  'absolute right-0 mt-2 w-48',
                  'bg-surface-elevated border border-border rounded-lg shadow-soft-lg',
                  'py-1 z-50',
                  'animate-scale-in motion-reduce:animate-none',
                )}
              >
                <div className="px-3 py-2 border-b border-border/30">
                  <p className="text-sm font-medium text-foreground">{user.handle}</p>
                  <p className="text-xs text-foreground-muted truncate">{user.email}</p>
                </div>
                <Link
                  to="/settings"
                  role="menuitem"
                  className={clsx(
                    'flex items-center gap-2 px-3 py-2 text-sm',
                    'text-foreground-muted hover:text-foreground hover:bg-surface/60',
                    'transition-colors duration-200',
                  )}
                >
                  <Icon name="settings" size={16} />
                  Settings
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className={clsx(
                    'flex items-center gap-2 w-full px-3 py-2 text-sm text-left',
                    'text-danger hover:bg-danger/10',
                    'transition-colors duration-200',
                  )}
                >
                  <Icon name="logout" size={16} />
                  Log out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
