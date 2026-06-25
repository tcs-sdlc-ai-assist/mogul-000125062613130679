import { useEffect, useRef } from 'react';
import { saveGame } from '../api/save';
import type { GameState } from '../types';

const LOCAL_SAVE_KEY = 'mogul_game_state';
const AUTO_SAVE_INTERVAL_MS = 30_000; // 30 seconds

/**
 * Auto-save the game state to the server (debounced) and localStorage (always).
 *
 * - Saves to the server every 30 seconds if the state has changed.
 * - Always writes to localStorage as a backup on every interval tick.
 * - Only attempts server saves when an auth token is present.
 * - Cleans up the interval timer on unmount.
 */
export function useAutoSave(gameState: GameState | null): void {
  const lastSavedRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!gameState) return;

    function performSave() {
      if (!gameState) return;

      // Always save to localStorage as a backup
      try {
        localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(gameState));
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Failed to save to localStorage:', err);
      }

      // Only save to server if authenticated
      const token = localStorage.getItem('authToken');
      if (!token) return;

      // Check if state has changed since last server save
      const stateFingerprint = JSON.stringify({
        cash: gameState.cash,
        ventures: gameState.ventures.map((v) => ({ id: v.id, units: v.units })),
        upgrades: gameState.upgrades.map((u) => ({ id: u.id, purchased: u.purchased })),
        managers: gameState.managers.map((m) => ({ id: m.id, isActive: m.isActive })),
        prestigePoints: gameState.prestigePoints,
      });

      if (stateFingerprint === lastSavedRef.current) return;

      saveGame(gameState)
        .then(() => {
          lastSavedRef.current = stateFingerprint;
        })
        .catch((err) => {
          // eslint-disable-next-line no-console
          console.error('Auto-save to server failed:', err);
        });
    }

    timerRef.current = setInterval(performSave, AUTO_SAVE_INTERVAL_MS);

    return () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [gameState]);
}
