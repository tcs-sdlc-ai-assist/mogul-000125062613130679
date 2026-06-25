import React, { useCallback, useState } from 'react';
import clsx from 'clsx';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import type { User } from '../../types';

// ── Types ──────────────────────────────────────────────────
export interface LayoutProps {
  /** Page content rendered inside the main area. */
  children: React.ReactNode;
  /** Authenticated user — passed to Header for user menu. */
  user?: User | null;
  /** Logout handler — passed to Header. */
  onLogout?: () => void;
}

// ── Component ──────────────────────────────────────────────
export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  // Mobile drawer open state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Desktop sidebar collapsed state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleMenuToggle = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const handleSidebarClose = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const handleToggleCollapse = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* ── Header ── */}
      <Header
        user={user}
        onMenuToggle={handleMenuToggle}
        onLogout={onLogout}
      />

      {/* ── Body: Sidebar + Main ── */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={handleSidebarClose}
          collapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleCollapse}
        />

        {/* ── Main content ── */}
        <main
          className={clsx(
            'flex-1 overflow-y-auto',
            'p-4 md:p-6 lg:p-8',
            'flex flex-col',
          )}
        >
          <div className="flex-1 max-w-content mx-auto w-full">
            {children}
          </div>

          {/* ── Footer ── */}
          <Footer />
        </main>
      </div>
    </div>
  );
};
