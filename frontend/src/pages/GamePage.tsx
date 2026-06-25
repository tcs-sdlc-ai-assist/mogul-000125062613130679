import React from 'react';
import clsx from 'clsx';
import { useGame } from '../hooks/useGame';
import { useAutoSave } from '../hooks/useAutoSave';
import { HUD } from '../components/game/HUD';
import { VentureList } from '../components/game/VentureList';
import { OfflineEarningsModal } from '../components/game/OfflineEarningsModal';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Tabs } from '../components/ui/Tabs';
import type { TabItem } from '../components/ui/Tabs';

// ── Placeholder panels for Upgrades & Managers tabs ───────
const UpgradesPanel: React.FC = () => (
  <div className="flex flex-col items-center justify-center py-16 text-foreground-muted">
    <p className="text-lg font-medium">Upgrades</p>
    <p className="text-sm mt-1">Coming soon — boost your ventures!</p>
  </div>
);

const ManagersPanel: React.FC = () => (
  <div className="flex flex-col items-center justify-center py-16 text-foreground-muted">
    <p className="text-lg font-medium">Managers</p>
    <p className="text-sm mt-1">Coming soon — automate your empire!</p>
  </div>
);

// ── Main game page ────────────────────────────────────────
const GamePage: React.FC = () => {
  const {
    gameState,
    isLoading,
    offlineEarnings,
    showOfflineModal,
    dismissOfflineModal,
  } = useGame();

  // Auto-save the game state periodically
  useAutoSave(gameState);

  // ── Loading state ──
  if (isLoading || !gameState) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // ── Tab definitions ──
  const tabs: TabItem[] = [
    {
      id: 'ventures',
      label: 'Ventures',
      content: <VentureList />,
    },
    {
      id: 'upgrades',
      label: 'Upgrades',
      content: <UpgradesPanel />,
    },
    {
      id: 'managers',
      label: 'Managers',
      content: <ManagersPanel />,
    },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* ── HUD (sticky top) ── */}
      <div
        className={clsx(
          'sticky top-0 z-30 px-4 py-3 sm:px-6',
          'bg-background/80 backdrop-blur-glass',
        )}
      >
        <div className="max-w-content mx-auto">
          <HUD
            cash={gameState.cash}
            lifetimeEarnings={gameState.lifetimeEarnings}
            prestigePoints={gameState.prestigePoints}
            globalMultiplier={gameState.globalMultiplier}
          />
        </div>
      </div>

      {/* ── Main content (scrollable) ── */}
      <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
        <div className="max-w-content mx-auto">
          <Tabs tabs={tabs} defaultTab="ventures" />
        </div>
      </div>

      {/* ── Offline earnings modal ── */}
      <OfflineEarningsModal
        isOpen={showOfflineModal}
        onClose={dismissOfflineModal}
        earnings={offlineEarnings}
      />
    </div>
  );
};

export default GamePage;
