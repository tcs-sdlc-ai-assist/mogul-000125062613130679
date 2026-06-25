import React, { useCallback, useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import { getLeaderboard } from '../api/leaderboard';
import { format } from '@mogul/economy';
import type { LeaderboardEntry, BigNumber } from '../types';
import { Tabs, DataTable, StatusBadge, Skeleton, Alert, EmptyState } from '../components/ui';
import type { Column, TabItem } from '../components/ui';
import { Icon } from '../components/icons/Icon';

/* ── Metric definitions ──────────────────────────────────────── */

type Metric = 'networth' | 'lifetime' | 'prestige';

interface MetricDef {
  id: Metric;
  label: string;
  icon: string;
}

const METRICS: MetricDef[] = [
  { id: 'networth', label: 'Net Worth', icon: 'coins' },
  { id: 'lifetime', label: 'Lifetime Earnings', icon: 'trending-up' },
  { id: 'prestige', label: 'Prestige', icon: 'star' },
];

/* ── Helper: read current user handle from localStorage ────── */

function getCurrentHandle(): string | null {
  try {
    const raw = localStorage.getItem('authUser');
    if (raw) {
      const parsed = JSON.parse(raw) as { handle?: string };
      return parsed.handle ?? null;
    }
  } catch {
    // Corrupted or missing — ignore
  }
  return null;
}

/* ── Leaderboard table row type (flat for DataTable) ───────── */

interface LeaderboardRow extends Record<string, unknown> {
  rank: number;
  handle: string;
  value: BigNumber;
  formattedValue: string;
  metric: string;
}

/* ── Inner table component per metric ────────────────────────── */

interface MetricTableProps {
  metric: Metric;
  activeMetric: Metric;
}

const MetricTable: React.FC<MetricTableProps> = ({ metric, activeMetric }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const currentHandle = useMemo(() => getCurrentHandle(), []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { entries: data } = await getLeaderboard(metric);
      setEntries(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to load leaderboard.',
      );
    } finally {
      setLoading(false);
    }
  }, [metric]);

  useEffect(() => {
    if (metric === activeMetric) {
      fetchData();
    }
  }, [metric, activeMetric, fetchData]);

  /* ── Columns ──────────────────────────────────────────────── */
  const columns: Column<LeaderboardRow>[] = useMemo(
    () => [
      {
        key: 'rank',
        header: 'Rank',
        sortable: true,
        render: (_val, row) => {
          const r = row.rank;
          if (r === 1) {
            return (
              <span className="inline-flex items-center gap-1 text-primary font-bold">
                <Icon name="crown" size={16} className="text-primary" />
                {r}
              </span>
            );
          }
          if (r <= 3) {
            return <span className="font-semibold text-secondary">{r}</span>;
          }
          return <span className="text-foreground-muted">{r}</span>;
        },
      },
      {
        key: 'handle',
        header: 'Player',
        sortable: true,
        render: (_val, row) => {
          const isCurrentUser = currentHandle != null && row.handle === currentHandle;
          return (
            <span
              className={clsx(
                'font-medium',
                isCurrentUser ? 'text-primary' : 'text-foreground',
              )}
            >
              {row.handle}
              {isCurrentUser && (
                <StatusBadge variant="info" size="sm" className="ml-2">
                  You
                </StatusBadge>
              )}
            </span>
          );
        },
      },
      {
        key: 'formattedValue',
        header: 'Score',
        sortable: false,
        render: (_val, row) => (
          <span className="font-mono text-sm text-foreground">
            {row.formattedValue}
          </span>
        ),
      },
    ],
    [currentHandle],
  );

  /* ── Map entries to flat rows ─────────────────────────────── */
  const rows: LeaderboardRow[] = useMemo(
    () =>
      entries.map((entry) => ({
        rank: entry.rank,
        handle: entry.handle,
        value: entry.value,
        formattedValue: format(entry.value),
        metric: entry.metric,
      })),
    [entries],
  );

  /* ── Error state ──────────────────────────────────────────── */
  if (error) {
    return (
      <Alert variant="danger" title="Error loading leaderboard">
        {error}
      </Alert>
    );
  }

  /* ── Empty state ──────────────────────────────────────────── */
  if (!loading && rows.length === 0) {
    return (
      <EmptyState
        icon="inbox"
        title="No leaderboard data"
        description="Be the first to claim a spot on the leaderboard!"
      />
    );
  }

  /* ── Table ────────────────────────────────────────────────── */
  return (
    <DataTable<LeaderboardRow>
      data={rows}
      columns={columns}
      loading={loading}
      loadingRows={10}
      sortable
      pagination={25}
      emptyMessage="No entries found"
      className="mt-2"
    />
  );
};

/* ── Main page component ─────────────────────────────────────── */

const LeaderboardPage: React.FC = () => {
  const [activeMetric, setActiveMetric] = useState<Metric>('networth');

  const handleTabChange = useCallback((tabId: string) => {
    setActiveMetric(tabId as Metric);
  }, []);

  const tabs: TabItem[] = useMemo(
    () =>
      METRICS.map((m) => ({
        id: m.id,
        label: m.label,
        content: <MetricTable metric={m.id} activeMetric={activeMetric} />,
      })),
    [activeMetric],
  );

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
        Leaderboard
      </h1>

      <Tabs
        tabs={tabs}
        defaultTab="networth"
        onChange={handleTabChange}
      />
    </section>
  );
};

export default LeaderboardPage;
