import React, { useCallback, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { useGame } from '../../hooks/useGame';
import { format, computePrestigePoints } from '@mogul/economy';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Icon } from '../icons/Icon';

const PrestigePanel: React.FC = () => {
  const { gameState, triggerPrestige } = useGame();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isPrestiging, setIsPrestiging] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const celebrationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clean up celebration timer on unmount
  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current) {
        clearTimeout(celebrationTimerRef.current);
      }
    };
  }, []);

  const previewPoints = gameState
    ? computePrestigePoints(gameState.lifetimeEarnings)
    : 0;

  const isEligible = previewPoints > 0;

  const handlePrestigeClick = useCallback(() => {
    setConfirmOpen(true);
  }, []);

  const handleConfirm = useCallback(async () => {
    setConfirmOpen(false);
    setIsPrestiging(true);

    try {
      await triggerPrestige();

      // Check reduced-motion preference
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;

      if (!prefersReducedMotion) {
        setShowCelebration(true);
        celebrationTimerRef.current = setTimeout(() => {
          setShowCelebration(false);
        }, 2000);
      }
    } finally {
      setIsPrestiging(false);
    }
  }, [triggerPrestige]);

  const handleCancel = useCallback(() => {
    setConfirmOpen(false);
  }, []);

  if (!gameState) return null;

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Icon name="star" size={24} className="text-primary" />
          <h2 className="text-xl font-bold text-foreground">Prestige</h2>
        </div>

        {/* Current prestige stats */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Card padding="md">
            <p className="text-sm text-foreground-muted mb-1">
              Prestige Points
            </p>
            <p className="text-2xl font-bold text-foreground">
              {gameState.prestigePoints}
            </p>
          </Card>

          <Card padding="md">
            <p className="text-sm text-foreground-muted mb-1">
              Global Multiplier
            </p>
            <p className="text-2xl font-bold text-foreground">
              ×{format(gameState.globalMultiplier)}
            </p>
          </Card>
        </div>

        {/* Preview */}
        <Card padding="lg" className="text-center">
          <div className="flex flex-col items-center gap-4 py-4">
            <div
              className={clsx(
                'w-16 h-16 rounded-full flex items-center justify-center',
                isEligible
                  ? 'bg-gradient-to-br from-primary-hover to-primary shadow-glow'
                  : 'bg-surface-elevated',
              )}
            >
              <Icon
                name="rocket"
                size={24}
                className={isEligible ? 'text-background' : 'text-foreground-muted'}
              />
            </div>

            {isEligible ? (
              <>
                <div>
                  <p className="text-sm text-foreground-muted mb-1">
                    Prestige now to earn
                  </p>
                  <p className="text-3xl font-bold text-foreground">
                    +{previewPoints}{' '}
                    <span className="text-lg text-foreground-muted font-normal">
                      points
                    </span>
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  loading={isPrestiging}
                  disabled={isPrestiging}
                  onClick={handlePrestigeClick}
                >
                  <Icon name="rocket" size={20} />
                  Prestige
                </Button>
              </>
            ) : (
              <div>
                <p className="text-foreground-muted text-sm">
                  Keep earning to unlock prestige
                </p>
                <p className="text-xs text-foreground-muted mt-1">
                  Reach higher lifetime earnings to gain prestige points
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Confirm dialog */}
      <Modal
        isOpen={confirmOpen}
        onClose={handleCancel}
        title="Confirm Prestige"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-foreground-muted">
            Are you sure? This will reset your ventures and cash.
          </p>

          <div className="flex items-center gap-2 p-3 rounded-xl bg-surface-elevated border border-border">
            <Icon name="star" size={20} className="text-primary shrink-0" />
            <p className="text-sm text-foreground">
              You will gain{' '}
              <span className="font-bold text-primary">+{previewPoints}</span>{' '}
              prestige points
            </p>
          </div>

          <div className="flex gap-3 justify-end">
            <Button variant="ghost" size="md" onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              loading={isPrestiging}
              disabled={isPrestiging}
              onClick={handleConfirm}
            >
              <Icon name="rocket" size={20} />
              Prestige
            </Button>
          </div>
        </div>
      </Modal>

      {/* Celebration overlay */}
      {showCelebration && (
        <div
          className={clsx(
            'fixed inset-0 z-[100] pointer-events-none flex items-center justify-center',
            'animate-prestige-burst',
          )}
          aria-hidden="true"
        >
          <div
            className={clsx(
              'absolute inset-0',
              'bg-[radial-gradient(circle_at_center,_rgba(255,215,0,0.4)_0%,_transparent_70%)]',
              'animate-prestige-scale-fade',
            )}
          />
          <div className="relative z-10 text-center animate-prestige-text-pop">
            <p className="text-4xl font-extrabold text-foreground drop-shadow-lg">
              🌟 Prestige!
            </p>
            <p className="text-lg text-foreground-muted mt-2">
              +{previewPoints} points earned
            </p>
          </div>
        </div>
      )}

      {/* Inline keyframes for the celebration animation */}
      <style>{`
        @keyframes prestige-scale-fade {
          0% {
            transform: scale(0.3);
            opacity: 0;
          }
          30% {
            transform: scale(1.1);
            opacity: 1;
          }
          100% {
            transform: scale(1.4);
            opacity: 0;
          }
        }

        @keyframes prestige-text-pop {
          0% {
            transform: scale(0.5);
            opacity: 0;
          }
          40% {
            transform: scale(1.05);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 0;
          }
        }

        .animate-prestige-scale-fade {
          animation: prestige-scale-fade 2s ease-out forwards;
        }

        .animate-prestige-text-pop {
          animation: prestige-text-pop 2s ease-out forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-prestige-scale-fade,
          .animate-prestige-text-pop {
            animation: none;
          }
        }
      `}</style>
    </>
  );
};

export default PrestigePanel;
