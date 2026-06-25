import React, {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useAuth } from '../hooks/useAuth';
import { loadGame, getOfflineEarnings } from '../api/save';
import { triggerPrestige as apiTriggerPrestige } from '../api/prestige';
import {
  tick,
  buyVenture as economyBuyVenture,
  buyUpgrade as economyBuyUpgrade,
  hireManager as economyHireManager,
  VENTURE_DEFINITIONS,
  ZERO,
  fromNumber,
} from '@mogul/economy';
import type { GameState, OfflineEarningsResponse } from '../types';

// ── Local-storage helpers ──────────────────────────────────────────
const LOCAL_SAVE_KEY = 'mogul_game_state';

function loadLocalState(): GameState | null {
  try {
    const raw = localStorage.getItem(LOCAL_SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameState;
  } catch {
    return null;
  }
}

// ── Initial state factory ──────────────────────────────────────────
function createInitialGameState(): GameState {
  return {
    cash: { ...ZERO },
    ventures: VENTURE_DEFINITIONS.map((def) => ({
      id: def.id,
      name: def.name,
      baseCost: { mantissa: def.baseCost.mantissa, exponent: def.baseCost.exponent },
      baseRevenue: { mantissa: def.baseRevenue.mantissa, exponent: def.baseRevenue.exponent },
      baseCycleTime: def.baseCycleTime,
      units: 0,
      upgrades: [] as string[],
      managerId: null,
    })),
    upgrades: [],
    managers: [],
    lifetimeEarnings: { ...ZERO },
    prestigePoints: 0,
    globalMultiplier: fromNumber(1),
    lastSeenAt: new Date().toISOString(),
  };
}

// ── Context shape ──────────────────────────────────────────────────
export interface GameContextValue {
  gameState: GameState | null;
  isLoading: boolean;
  offlineEarnings: OfflineEarningsResponse | null;
  showOfflineModal: boolean;
  dismissOfflineModal: () => void;
  buyVenture: (ventureId: string) => void;
  buyUpgrade: (upgradeId: string) => void;
  hireManager: (managerId: string) => void;
  triggerPrestige: () => void;
}

export const GameContext = createContext<GameContextValue | null>(null);

// ── Provider ───────────────────────────────────────────────────────
interface GameProviderProps {
  children: React.ReactNode;
}

export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [offlineEarnings, setOfflineEarnings] = useState<OfflineEarningsResponse | null>(null);
  const [showOfflineModal, setShowOfflineModal] = useState<boolean>(false);

  // Refs for the game loop
  const rafRef = useRef<number>(0);
  const lastTimestampRef = useRef<number>(0);
  const gameStateRef = useRef<GameState | null>(null);

  // Keep the ref in sync with state so the rAF callback always reads the latest
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  // ── Load game on mount (when authenticated) ─────────────────────
  useEffect(() => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function init() {
      try {
        // 1. Try server save
        const saveResponse = await loadGame();
        if (!cancelled && saveResponse && saveResponse.state) {
          setGameState(saveResponse.state);

          // 2. Fetch offline earnings
          try {
            const offlineResp = await getOfflineEarnings();
            if (!cancelled && offlineResp) {
              setOfflineEarnings(offlineResp);
              setShowOfflineModal(true);
              // Apply the updated state from the offline earnings response
              setGameState(offlineResp.state);
            }
          } catch {
            // Offline earnings fetch failed — continue with server state
          }

          setIsLoading(false);
          return;
        }
      } catch {
        // Server load failed — fall through to local / fresh
      }

      if (cancelled) return;

      // 3. Check localStorage fallback
      const localState = loadLocalState();
      if (localState) {
        setGameState(localState);
      } else {
        // 4. Create initial game state
        setGameState(createInitialGameState());
      }

      setIsLoading(false);
    }

    init();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  // ── Game loop (requestAnimationFrame) ────────────────────────────
  useEffect(() => {
    if (!gameState) return;

    const loop = (timestamp: number) => {
      if (lastTimestampRef.current === 0) {
        lastTimestampRef.current = timestamp;
      }

      let dt = timestamp - lastTimestampRef.current;
      lastTimestampRef.current = timestamp;

      // Cap dt at 100ms to prevent death spiral
      if (dt > 100) {
        dt = 100;
      }

      const current = gameStateRef.current;
      if (current && dt > 0) {
        const nextState = tick(current, dt);
        setGameState(nextState);
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
        lastTimestampRef.current = 0;
      }
    };
    // Only start/stop the loop when gameState transitions from null to non-null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState !== null]);

  // ── Actions ──────────────────────────────────────────────────────
  const buyVenture = useCallback((ventureId: string) => {
    setGameState((prev) => {
      if (!prev) return prev;
      return economyBuyVenture(prev, ventureId) ?? prev;
    });
  }, []);

  const buyUpgrade = useCallback((upgradeId: string) => {
    setGameState((prev) => {
      if (!prev) return prev;
      return economyBuyUpgrade(prev, upgradeId) ?? prev;
    });
  }, []);

  const hireManager = useCallback((managerId: string) => {
    setGameState((prev) => {
      if (!prev) return prev;
      return economyHireManager(prev, managerId) ?? prev;
    });
  }, []);

  const triggerPrestige = useCallback(async () => {
    try {
      const response = await apiTriggerPrestige();
      if (response && response.state) {
        setGameState(response.state);
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Prestige failed:', err);
    }
  }, []);

  const dismissOfflineModal = useCallback(() => {
    setShowOfflineModal(false);
  }, []);

  return (
    <GameContext.Provider
      value={{
        gameState,
        isLoading,
        offlineEarnings,
        showOfflineModal,
        dismissOfflineModal,
        buyVenture,
        buyUpgrade,
        hireManager,
        triggerPrestige,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};
