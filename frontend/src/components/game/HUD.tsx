import React from 'react';
import clsx from 'clsx';
import { format } from '@mogul/economy';
import type { BigNumber, NumberNotation } from '../../types';
import { Icon } from '../icons/Icon';
import { useSettings } from '../../contexts/SettingsContext';
import { compare, fromNumber } from '@mogul/economy';

// ── Props ──────────────────────────────────────────────────
export interface HUDProps {
  cash: BigNumber;
  lifetimeEarnings: BigNumber;
  prestigePoints: number;
  globalMultiplier: BigNumber;
}

// ── Component ──────────────────────────────────────────────
export const HUD: React.FC<HUDProps> = ({
  cash,
  lifetimeEarnings,
  prestigePoints,
  globalMultiplier,
}) => {
  const { settings } = useSettings();
  const notation: NumberNotation = settings.numberNotation ?? 'suffix';

  const showPrestige = prestigePoints > 0;
  const showMultiplier = compare(globalMultiplier, fromNumber(1)) > 0;

  return (
    <div
      className={clsx(
        'w-full glass rounded-2xl border border-border/30 px-4 py-3 sm:px-6 sm:py-4',
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
      )}
    >
      {/* ── Net-worth (primary display) ── */}
      <div className="flex flex-col items-center sm:items-start gap-0.5">
        <span className="text-2xs font-medium uppercase tracking-wider text-foreground-muted">
          Net Worth
        </span>
        <span
          className={clsx(
            'text-2xl sm:text-3xl font-extrabold tracking-tight text-gradient',
            'animate-pulse-glow motion-reduce:animate-none',
          )}
          style={{ WebkitBackgroundClip: 'text' }}
        >
          ${format(lifetimeEarnings, notation)}
        </span>
      </div>

      {/* ── Secondary stats row ── */}
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
        {/* Cash */}
        <div className="flex items-center gap-1.5">
          <Icon name="coins" size={20} className="text-income" />
          <div className="flex flex-col">
            <span className="text-2xs font-medium uppercase tracking-wider text-foreground-muted">
              Cash
            </span>
            <span className="text-sm sm:text-base font-bold text-income">
              ${format(cash, notation)}
            </span>
          </div>
        </div>

        {/* Prestige points */}
        {showPrestige && (
          <div className="flex items-center gap-1.5">
            <Icon name="rocket" size={20} className="text-info" />
            <div className="flex flex-col">
              <span className="text-2xs font-medium uppercase tracking-wider text-foreground-muted">
                Prestige
              </span>
              <span className="text-sm sm:text-base font-bold text-info">
                {prestigePoints}
              </span>
            </div>
          </div>
        )}

        {/* Global multiplier */}
        {showMultiplier && (
          <div className="flex items-center gap-1.5">
            <Icon name="zap" size={20} className="text-primary" />
            <div className="flex flex-col">
              <span className="text-2xs font-medium uppercase tracking-wider text-foreground-muted">
                Multiplier
              </span>
              <span className="text-sm sm:text-base font-bold text-primary">
                ×{format(globalMultiplier, notation)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
