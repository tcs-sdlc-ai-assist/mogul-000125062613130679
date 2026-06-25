import React from 'react';
import clsx from 'clsx';
import { useGame } from '../../hooks/useGame';
import { format, canAfford } from '@mogul/economy';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { StatusBadge } from '../ui/StatusBadge';
import { Icon } from '../icons/Icon';

const ManagerPanel: React.FC = () => {
  const { gameState, hireManager } = useGame();

  if (!gameState) return null;

  const cash = gameState.cash;
  const managers = gameState.managers;

  if (managers.length === 0) {
    return (
      <Card padding="lg" className="text-center">
        <div className="flex flex-col items-center gap-3 py-6">
          <Icon name="user" size={24} className="text-foreground-muted" />
          <p className="text-foreground-muted text-sm">
            No managers available yet. Keep growing your ventures!
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Icon name="user" size={24} className="text-primary" />
        <h2 className="text-xl font-bold text-foreground">Managers</h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {managers.map((manager) => {
          const affordable = canAfford(cash, manager.cost);
          const active = manager.isActive;
          const venture = gameState.ventures.find(
            (v) => v.id === manager.ventureId,
          );
          const ventureName = venture?.name ?? manager.ventureId;

          return (
            <Card
              key={manager.id}
              hover={!active}
              padding="md"
              className={clsx(
                'flex flex-col gap-3 transition-opacity duration-200',
                active && 'opacity-60',
              )}
            >
              {/* Header row */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">
                    {manager.name}
                  </p>
                  <p className="text-sm text-foreground-muted mt-0.5">
                    Automates{' '}
                    <span className="font-medium text-foreground">
                      {ventureName}
                    </span>
                  </p>
                </div>

                {active && (
                  <StatusBadge variant="success" size="sm">
                    <Icon name="check" size={16} className="mr-1" />
                    Active
                  </StatusBadge>
                )}
              </div>

              {/* Footer row */}
              <div className="flex items-center justify-between gap-2 mt-auto">
                {!active && (
                  <span className="text-sm font-medium text-foreground-muted flex items-center gap-1">
                    <Icon name="coins" size={16} />
                    {format(manager.cost)}
                  </span>
                )}

                {active ? (
                  <span className="text-xs text-foreground-muted flex items-center gap-1 ml-auto">
                    <Icon name="check" size={16} className="text-income" />
                    Hired
                  </span>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!affordable}
                    onClick={() => hireManager(manager.id)}
                  >
                    Hire
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default ManagerPanel;
