import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import { getAchievements } from '../api/achievements';
import type { Achievement } from '../types';
import { Card, StatusBadge, Skeleton, EmptyState, Alert } from '../components/ui';
import { Icon } from '../components/icons/Icon';

const AchievementsPage: React.FC = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const { achievements: data } = await getAchievements();
        if (!cancelled) {
          setAchievements(data);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Failed to load achievements.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ── Loading skeleton ─────────────────────────────────────── */
  if (loading) {
    return (
      <section className="space-y-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          Achievements
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} padding="md">
              <div className="flex items-center gap-4">
                <Skeleton width="3rem" height="3rem" rounded="lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton height="1rem" width="60%" rounded="sm" />
                  <Skeleton height="0.75rem" width="40%" rounded="sm" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    );
  }

  /* ── Error state ──────────────────────────────────────────── */
  if (error) {
    return (
      <section className="space-y-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          Achievements
        </h1>
        <Alert variant="danger" title="Error loading achievements">
          {error}
        </Alert>
      </section>
    );
  }

  /* ── Empty state ──────────────────────────────────────────── */
  if (achievements.length === 0) {
    return (
      <section className="space-y-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          Achievements
        </h1>
        <EmptyState
          icon="folder"
          title="No achievements yet"
          description="Keep playing to unlock achievements and earn rewards!"
        />
      </section>
    );
  }

  /* ── Achievement grid ─────────────────────────────────────── */
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
        Achievements
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {achievements.map((achievement) => {
          const isUnlocked = achievement.unlockedAt !== null;

          return (
            <Card
              key={achievement.key}
              hover={isUnlocked}
              padding="md"
              className={clsx(
                'relative transition-all duration-200 motion-reduce:transition-none',
                isUnlocked
                  ? 'border-primary/50 shadow-[0_0_16px_rgba(245,158,11,0.15)]'
                  : 'opacity-60',
              )}
            >
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div
                  className={clsx(
                    'flex items-center justify-center w-12 h-12 rounded-xl shrink-0',
                    isUnlocked
                      ? 'bg-gradient-to-br from-primary/20 to-secondary/20 text-primary'
                      : 'bg-surface-elevated text-foreground-muted',
                  )}
                >
                  <Icon
                    name={isUnlocked ? 'trophy' : 'lock'}
                    size={24}
                  />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {achievement.key}
                  </p>
                  <p className="text-xs text-foreground-muted mt-0.5">
                    {isUnlocked
                      ? `Unlocked ${new Date(achievement.unlockedAt!).toLocaleDateString()}`
                      : 'Locked'}
                  </p>
                </div>

                {/* Badge */}
                <StatusBadge
                  variant={isUnlocked ? 'success' : 'neutral'}
                  size="sm"
                >
                  {isUnlocked ? 'Unlocked' : 'Locked'}
                </StatusBadge>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
};

export default AchievementsPage;
