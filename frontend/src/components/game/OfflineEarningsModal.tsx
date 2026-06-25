import React from 'react';
import clsx from 'clsx';
import { format } from '@mogul/economy';
import type { OfflineEarningsResponse, NumberNotation } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Icon } from '../icons/Icon';
import { useSettings } from '../../contexts/SettingsContext';

// ── Props ──────────────────────────────────────────────────
export interface OfflineEarningsModalProps {
  isOpen: boolean;
  onClose: () => void;
  earnings: OfflineEarningsResponse | null;
}

// ── Helpers ────────────────────────────────────────────────

function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0 && minutes > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (hours > 0) {
    return `${hours}h`;
  }
  if (minutes > 0) {
    return `${minutes}m`;
  }
  return `${totalSeconds}s`;
}

// ── Component ──────────────────────────────────────────────
export const OfflineEarningsModal: React.FC<OfflineEarningsModalProps> = ({
  isOpen,
  onClose,
  earnings,
}) => {
  const { settings } = useSettings();
  const notation: NumberNotation = settings.numberNotation ?? 'suffix';

  // Don't render if no earnings data
  if (!earnings) return null;

  const durationText = formatDuration(earnings.elapsedSeconds);
  const earningsText = format(earnings.offlineEarnings, notation);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Welcome Back!" size="sm">
      <div className="flex flex-col items-center text-center gap-5">
        {/* ── Celebratory icon ── */}
        <div
          className={clsx(
            'flex items-center justify-center w-16 h-16 rounded-full',
            'bg-gradient-to-br from-primary to-secondary shadow-glow',
          )}
        >
          <Icon name="coins" size={24} className="text-background" />
        </div>

        {/* ── Duration ── */}
        <p className="text-sm text-foreground-muted">
          You were away for{' '}
          <span className="font-semibold text-foreground">{durationText}</span>
        </p>

        {/* ── Earnings amount ── */}
        <div className="flex flex-col items-center gap-1">
          <span className="text-2xs font-medium uppercase tracking-wider text-foreground-muted">
            You earned
          </span>
          <span
            className={clsx(
              'text-3xl font-extrabold tracking-tight text-gradient',
            )}
          >
            ${earningsText}
          </span>
        </div>

        {/* ── Collect button ── */}
        <Button
          variant="primary"
          size="lg"
          onClick={onClose}
          className="w-full mt-2"
        >
          <Icon name="coins" size={20} />
          Collect
        </Button>
      </div>
    </Modal>
  );
};
