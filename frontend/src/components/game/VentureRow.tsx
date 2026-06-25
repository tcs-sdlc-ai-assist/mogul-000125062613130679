import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import {
  format,
  canAfford,
  getVentureCost,
  getVentureRevenue,
  getVentureCycleTime,
} from '@mogul/economy';
import type { BigNumber, Venture, Upgrade, NumberNotation } from '../../types';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Icon } from '../icons/Icon';
import { useSettings } from '../../contexts/SettingsContext';

// ── Props ──────────────────────────────────────────────────
export interface VentureRowProps {
  venture: Venture;
  onBuy: (ventureId: string) => void;
  cash: BigNumber;
  upgrades: Upgrade[];
  globalMultiplier: BigNumber;
}

// ── Component ──────────────────────────────────────────────
export const VentureRow: React.FC<VentureRowProps> = ({
  venture,
  onBuy,
  cash,
  upgrades,
  globalMultiplier,
}) => {
  const { settings } = useSettings();
  const notation: NumberNotation = settings.numberNotation ?? 'suffix';
  const reducedMotion = settings.reducedMotion;

  const cost = getVentureCost(venture, venture.units);
  const revenue = getVentureRevenue(venture, upgrades, globalMultiplier);
  const cycleTimeMs = getVentureCycleTime(venture, upgrades);
  const affordable = canAfford(cash, cost);
  const isManaged = venture.managerId !== null;
  const hasUnits = venture.units > 0;

  // ── Progress bar animation ──────────────────────────────
  const progressRef = useRef<HTMLDivElement>(null);
  const [showCoinPop, setShowCoinPop] = useState(false);
  const coinPopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Use CSS animation for the progress bar cycle
  useEffect(() => {
    const el = progressRef.current;
    if (!el || !hasUnits) return;

    // Reset animation by removing and re-adding the style
    el.style.animation = 'none';
    // Force reflow
    void el.offsetHeight;
    el.style.animation = reducedMotion
      ? 'none'
      : `venture-progress ${cycleTimeMs}ms linear infinite`;

    return () => {
      el.style.animation = 'none';
    };
  }, [cycleTimeMs, hasUnits, reducedMotion]);

  // Coin pop animation on cycle completion
  useEffect(() => {
    if (!hasUnits || reducedMotion) return;

    const interval = setInterval(() => {
      setShowCoinPop(true);
      coinPopTimerRef.current = setTimeout(() => {
        setShowCoinPop(false);
      }, 600);
    }, cycleTimeMs);

    return () => {
      clearInterval(interval);
      if (coinPopTimerRef.current) {
        clearTimeout(coinPopTimerRef.current);
      }
    };
  }, [cycleTimeMs, hasUnits, reducedMotion]);

  const cycleTimeDisplay =
    cycleTimeMs >= 60000
      ? `${(cycleTimeMs / 60000).toFixed(1)}m`
      : `${(cycleTimeMs / 1000).toFixed(1)}s`;

  return (
    <Card
      hover
      padding="none"
      className="relative overflow-hidden"
    >
      {/* ── Progress bar ── */}
      {hasUnits && (
        <div className="absolute inset-x-0 bottom-0 h-1 bg-income/10">
          <div
            ref={progressRef}
            className="h-full bg-gradient-to-r from-income/60 to-income rounded-full"
            style={{ width: '0%' }}
          />
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 sm:p-5">
        {/* ── Venture info ── */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-foreground truncate">
              {venture.name}
            </h3>
            {isManaged && (
              <span className="badge-primary text-2xs" role="status">
                <Icon name="zap" size={16} className="mr-0.5" />
                Auto
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-sm text-foreground-muted">
            {/* Units */}
            <span className="font-medium">
              ×{venture.units}
            </span>

            {/* Revenue per cycle */}
            {hasUnits && (
              <span className="flex items-center gap-1 text-income">
                <Icon name="trending-up" size={16} />
                ${format(revenue, notation)}/{cycleTimeDisplay}
              </span>
            )}

            {/* Cycle time */}
            <span className="flex items-center gap-1">
              <Icon name="clock" size={16} />
              {cycleTimeDisplay}
            </span>
          </div>
        </div>

        {/* ── Buy button ── */}
        <div className="flex items-center gap-3 sm:flex-shrink-0">
          {/* Coin pop animation */}
          {showCoinPop && (
            <span
              className="absolute right-16 top-2 text-income text-xs font-bold pointer-events-none animate-coin-pop"
              aria-hidden="true"
            >
              +$
            </span>
          )}

          <Button
            variant="primary"
            size="sm"
            disabled={!affordable}
            onClick={() => onBuy(venture.id)}
            className="whitespace-nowrap"
          >
            <Icon name="plus" size={16} />
            ${format(cost, notation)}
          </Button>
        </div>
      </div>

      {/* ── Inline keyframes for progress bar and coin pop ── */}
      <style>{`
        @keyframes venture-progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        @keyframes coin-pop-up {
          0% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-24px); }
        }
        .animate-coin-pop {
          animation: coin-pop-up 0.6s ease-out forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-coin-pop {
            animation: none;
          }
        }
      `}</style>
    </Card>
  );
};
