import React from 'react';
import { useGame } from '../../hooks/useGame';
import { VentureRow } from './VentureRow';

// ── Component ──────────────────────────────────────────────

/**
 * Scrollable list of all player ventures.
 * Pulls state from the GameContext via useGame().
 */
export const VentureList: React.FC = () => {
  const { gameState, buyVenture } = useGame();

  if (!gameState) return null;

  const { ventures, cash, upgrades, globalMultiplier } = gameState;

  if (ventures.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-foreground-muted">
        <p className="text-lg font-medium">No ventures available yet.</p>
        <p className="text-sm mt-1">Check back soon!</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {ventures.map((venture) => (
        <VentureRow
          key={venture.id}
          venture={venture}
          onBuy={buyVenture}
          cash={cash}
          upgrades={upgrades}
          globalMultiplier={globalMultiplier}
        />
      ))}
    </div>
  );
};
