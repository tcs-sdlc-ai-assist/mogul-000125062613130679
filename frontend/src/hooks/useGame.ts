import { useContext } from 'react';
import { GameContext } from '../contexts/GameContext';
import type { GameContextValue } from '../contexts/GameContext';

/**
 * Access the current game state and actions.
 * Must be used inside a `<GameProvider>`.
 */
export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used within a <GameProvider>');
  }
  return ctx;
}
