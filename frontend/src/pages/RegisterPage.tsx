import React, { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FormField } from '../components/ui/FormField';
import { Alert } from '../components/ui/Alert';

// ── Validation helpers ─────────────────────────────────────
interface FieldErrors {
  handle?: string;
  email?: string;
  password?: string;
}

function validate(handle: string, email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};

  if (handle.length < 3 || handle.length > 20) {
    errors.handle = 'Handle must be between 3 and 20 characters.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }

  return errors;
}

// ── Component ──────────────────────────────────────────────
const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setServerError(null);

      // Client-side validation
      const errors = validate(handle, email, password);
      setFieldErrors(errors);
      if (Object.keys(errors).length > 0) return;

      setIsSubmitting(true);

      try {
        await register(handle, email, password);
        navigate('/game');
      } catch (err: unknown) {
        if (axios.isAxiosError(err) && err.response) {
          const status = err.response.status;
          const data = err.response.data as { error?: string } | undefined;
          if (status === 409) {
            setServerError(
              data?.error ?? 'Handle or email is already taken.',
            );
          } else {
            setServerError(
              data?.error ?? 'Something went wrong. Please try again.',
            );
          }
        } else {
          setServerError('Network error. Please check your connection.');
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [handle, email, password, register, navigate],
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
            Create your account and start building
          </p>
        </div>

        {/* Server error alert */}
        {serverError && (
          <Alert
            variant="danger"
            className="mb-6"
            onDismiss={() => setServerError(null)}
          >
            {serverError}
          </Alert>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <FormField
            label="Handle"
            id="register-handle"
            required
            error={fieldErrors.handle}
            hint="3–20 characters"
          >
            <input
              type="text"
              value={handle}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setHandle(e.target.value);
                if (fieldErrors.handle) {
                  setFieldErrors((prev) => ({ ...prev, handle: undefined }));
                }
              }}
              placeholder="MogulMaster"
              autoComplete="username"
              disabled={isSubmitting}
              className="w-full"
            />
          </FormField>

          <FormField
            label="Email"
            id="register-email"
            required
            error={fieldErrors.email}
          >
            <input
              type="email"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="you@example.com"
              autoComplete="email"
              disabled={isSubmitting}
              className="w-full"
            />
          </FormField>

          <FormField
            label="Password"
            id="register-password"
            required
            error={fieldErrors.password}
            hint="Minimum 8 characters"
          >
            <input
              type="password"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="••••••••"
              autoComplete="new-password"
              disabled={isSubmitting}
              className="w-full"
            />
          </FormField>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={isSubmitting}
            disabled={!handle || !email || !password}
            className="w-full mt-2"
          >
            Create Account
          </Button>
        </form>

        {/* Footer link */}
        <p className="text-center text-sm text-foreground-muted mt-6">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-primary font-medium hover:text-primary-hover transition-colors duration-200"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default RegisterPage;
