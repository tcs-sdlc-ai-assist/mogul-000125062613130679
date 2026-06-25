import React, { useState, useRef, useCallback } from 'react';
import clsx from 'clsx';

export interface TabItem {
  /** Unique tab identifier */
  id: string;
  /** Visible label */
  label: string;
  /** Panel content rendered when active */
  content: React.ReactNode;
}

export interface TabsProps {
  /** Tab definitions */
  tabs: TabItem[];
  /** Initially active tab id */
  defaultTab?: string;
  /** Called when the active tab changes */
  onChange?: (tabId: string) => void;
  /** Additional CSS classes on the wrapper */
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  defaultTab,
  onChange,
  className,
}) => {
  const [activeTab, setActiveTab] = useState<string>(
    defaultTab ?? tabs[0]?.id ?? '',
  );
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const handleSelect = useCallback(
    (tabId: string) => {
      setActiveTab(tabId);
      onChange?.(tabId);
    },
    [onChange],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const currentIndex = tabs.findIndex((t) => t.id === activeTab);
      let nextIndex = currentIndex;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextIndex = (currentIndex + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        e.preventDefault();
        nextIndex = 0;
      } else if (e.key === 'End') {
        e.preventDefault();
        nextIndex = tabs.length - 1;
      } else {
        return;
      }

      const nextTab = tabs[nextIndex];
      if (nextTab) {
        handleSelect(nextTab.id);
        tabRefs.current.get(nextTab.id)?.focus();
      }
    },
    [tabs, activeTab, handleSelect],
  );

  const activePanel = tabs.find((t) => t.id === activeTab);

  return (
    <div className={clsx('w-full', className)}>
      {/* Tab list */}
      <div
        role="tablist"
        aria-orientation="horizontal"
        onKeyDown={handleKeyDown}
        className="flex border-b border-border"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                if (el) tabRefs.current.set(tab.id, el);
              }}
              role="tab"
              type="button"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => handleSelect(tab.id)}
              className={clsx(
                'px-4 py-2.5 text-sm font-medium transition-colors duration-200',
                'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background outline-none',
                'motion-reduce:transition-none',
                isActive
                  ? 'border-b-2 border-primary text-primary -mb-px'
                  : 'text-foreground-muted hover:text-foreground',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab panel */}
      {activePanel && (
        <div
          role="tabpanel"
          id={`tabpanel-${activePanel.id}`}
          aria-labelledby={`tab-${activePanel.id}`}
          tabIndex={0}
          className="pt-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded-lg"
        >
          {activePanel.content}
        </div>
      )}
    </div>
  );
};
