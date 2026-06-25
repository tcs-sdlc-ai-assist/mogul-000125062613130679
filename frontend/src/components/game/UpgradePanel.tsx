import React, { useMemo } from 'react';
import clsx from 'clsx';
import { useGame } from '../../hooks/useGame';
import { format, canAfford } from '@mogul/economy';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { StatusBadge } from '../ui/StatusBadge';
import { Icon } from '../icons/Icon';
import type { Upgrade } from '../../types';

interface VentureGroup {
  ventureId: string;
  ventureName: string;
  upgrades: Upgrade[];
}

const UpgradePanel: React.FC = () => {
  const { gameState, buyUpgrade } = useGame();

  const grouped = useMemo<VentureGroup[]>(() => {
    if (!gameState) return [];

    const map = new Map<string, VentureGroup>();

    for (const upgrade of gameState.upgrades) {
      let group = map.get(upgrade.ventureId);
      if (!group) {
        const venture = gameState.ventures.find((v) => v.id === upgrade.ventureId);
        group = {
          ventureId: upgrade.ventureId,
          ventureName: venture?.name ?? upgrade.ventureId,
          upgrades: [],
        };
        map.set(upgrade.ventureId, group);
      }
      group.upgrades.push(upgrade);
    }

    return Array.from(map.values());
  }, [gameState]);

  if (!gameState) return null;

  const cash = gameState.cash;

  if (gameState.upgrades.length === 0) {
    return (
      <Card padding="lg" className="text-center">
        <div className="flex flex-col items-center gap-3 py-6">
          <Icon name="lock" size={24} className="text-foreground-muted" />
          <p className="text-foreground-muted text-sm">
            No upgrades available yet. Keep growing your ventures!
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Icon name="zap" size={24} className="text-primary" />
        <h2 className="text-xl font-bold text-foreground">Upgrades</h2>
      </div>

      {grouped.map((group) => (
        <div key={group.ventureId} className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground-muted uppercase tracking-wider">
            {group.ventureName}
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            {group.upgrades.map((upgrade) => {
              const affordable = canAfford(cash, upgrade.cost);
              const purchased = upgrade.purchased;

              return (
                <Card
                  key={upgrade.id}
                  hover={!purchased}
                  padding="md"
                  className={clsx(
                    'flex flex-col gap-3 transition-opacity duration-200',
                    purchased && 'opacity-60',
                  )}
                >
                  {/* Header row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {upgrade.name}
                      </p>
                      <p className="text-sm text-foreground-muted mt-0.5">
                        {upgrade.type === 'revenue'
                          ? `×${upgrade.multiplier} revenue`
                          : `×${upgrade.multiplier} speed`}
                      </p>
                    </div>

                    {purchased && (
                      <StatusBadge variant="success" size="sm">
                        <Icon name="check" size={16} className="mr-1" />
                        Owned
                      </StatusBadge>
                    )}
                  </div>

                  {/* Footer row */}
                  <div className="flex items-center justify-between gap-2 mt-auto">
                    {!purchased && (
                      <span className="text-sm font-medium text-foreground-muted flex items-center gap-1">
                        <Icon name="coins" size={16} />
                        {format(upgrade.cost)}
                      </span>
                    )}

                    {purchased ? (
                      <span className="text-xs text-foreground-muted flex items-center gap-1 ml-auto">
                        <Icon name="check" size={16} className="text-income" />
                        Applied
                      </span>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!affordable}
                        onClick={() => buyUpgrade(upgrade.id)}
                      >
                        Buy
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default UpgradePanel;
