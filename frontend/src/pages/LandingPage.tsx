import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import clsx from 'clsx';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Icon } from '../components/icons/Icon';

// ── Feature data ───────────────────────────────────────────
interface Feature {
  icon: string;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: 'shield',
    title: 'Fair Play',
    description:
      'No pay-to-win mechanics. Every player starts equal and earns their way to the top through strategy and persistence.',
  },
  {
    icon: 'clock',
    title: 'Offline Earnings',
    description:
      'Your empire keeps growing even when you\'re away. Come back to collect your profits and reinvest.',
  },
  {
    icon: 'layers',
    title: 'Prestige System',
    description:
      'Reset your progress for powerful permanent multipliers. Each prestige unlocks new strategies and deeper gameplay.',
  },
  {
    icon: 'trophy',
    title: 'Leaderboards',
    description:
      'Compete with players worldwide. Climb the ranks by net worth, lifetime earnings, or prestige points.',
  },
];

// ── Component ──────────────────────────────────────────────
const LandingPage: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;
  if (isAuthenticated) return <Navigate to="/game" replace />;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Hero ── */}
      <section
        className={clsx(
          'relative flex flex-col items-center justify-center text-center',
          'px-4 pt-24 pb-20 md:pt-32 md:pb-28',
          'overflow-hidden',
        )}
      >
        {/* Subtle radial glow behind hero */}
        <div
          className={clsx(
            'absolute inset-0 pointer-events-none',
            'bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.08)_0%,transparent_70%)]',
          )}
          aria-hidden="true"
        />

        <h1
          className={clsx(
            'relative text-display-lg md:text-display-lg font-extrabold tracking-tight',
            'text-gradient',
            'motion-reduce:animate-none animate-fade-in',
          )}
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
            lineHeight: 1.05,
            letterSpacing: '-0.025em',
          }}
        >
          Build Your Empire
        </h1>

        <p
          className={clsx(
            'relative mt-6 max-w-xl text-lg md:text-xl text-foreground-muted',
            'animate-fade-in motion-reduce:animate-none',
          )}
        >
          A fair idle tycoon where strategy beats spending. Grow ventures, hire
          managers, prestige for power, and climb the global leaderboard.
        </p>

        {/* CTA buttons */}
        <div
          className={clsx(
            'relative mt-10 flex flex-col sm:flex-row items-center gap-4',
            'animate-fade-in motion-reduce:animate-none',
          )}
        >
          <Link to="/register" tabIndex={-1}>
            <Button variant="primary" size="lg">
              <Icon name="rocket" size={20} />
              Start Playing
            </Button>
          </Link>
          <Link to="/login" tabIndex={-1}>
            <Button variant="secondary" size="lg">
              Sign In
            </Button>
          </Link>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="px-4 pb-24 md:pb-32">
        <div className="max-w-content mx-auto">
          <h2 className="text-center text-2xl md:text-3xl font-bold text-foreground mb-12">
            Why Mogul?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature) => (
              <Card
                key={feature.title}
                hover
                padding="lg"
                className={clsx(
                  'glass gradient-border',
                  'flex flex-col items-start gap-4',
                  'transition-all duration-200 motion-reduce:transition-none',
                )}
              >
                <div
                  className={clsx(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    'bg-gradient-to-br from-primary to-secondary text-background',
                  )}
                >
                  <Icon name={feature.icon} size={20} />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm text-foreground-muted leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border py-6 px-4 text-center text-foreground-muted text-sm mt-auto">
        &copy; {new Date().getFullYear()} Mogul &mdash; Play fair, grow big.
      </footer>
    </div>
  );
};

export default LandingPage;
