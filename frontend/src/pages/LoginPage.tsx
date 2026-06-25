import React, { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FormField } from '../components/ui/FormField';
import { Alert } from '../components/ui/Alert';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setIsSubmitting(true);

      try {
        await login(email, password);
        navigate('/game');
      } catch (err: unknown) {
        if (axios.isAxiosError(err) && err.response) {
          const status = err.response.status;
          if (status === 401) {
            setError('Invalid email or password.');
          } else {
            const msg =
              (err.response.data as { error?: string })?.error ??
              'Something went wrong. Please try again.';
            setError(msg);
          }
        } else {
          setError('Network error. Please check your connection.');
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [email, password, login, navigate],
  );

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <Card
        padding="lg"
        className={clsx(
          'w-full max-w-md',
          'animate-fade-in motion-reduce:animate-none',
        )}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <Link
            to="/"
            className={clsx(
              'inline-block text-3xl font-extrabold tracking-tight text-gradient mb-2',
              'hover:opacity-90 transition-opacity duration-200',
            )}
          >
            Mogul
          </Link>
          <p className="text-foreground-muted text-sm">
            Sign in to your account
          </p>
        </div>

        {/* Error alert */}
        {error && (
          <Alert
            variant="danger"
            className="mb-6"
            onDismiss={() => setError(null)}
          >
            {error}
          </Alert>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <FormField label="Email" id="login-email" required>
            <input
              type="email"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setEmail(e.target.value)
              }
              placeholder="you@example.com"
              autoComplete="email"
              disabled={isSubmitting}
              className="w-full"
            />
          </FormField>

          <FormField label="Password" id="login-password" required>
            <input
              type="password"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setPassword(e.target.value)
              }
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={isSubmitting}
              className="w-full"
            />
          </FormField>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={isSubmitting}
            disabled={!email || !password}
            className="w-full mt-2"
          >
            Sign In
          </Button>
        </form>

        {/* Footer link */}
        <p className="text-center text-sm text-foreground-muted mt-6">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="text-primary font-medium hover:text-primary-hover transition-colors duration-200"
          >
            Create one
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default LoginPage;
