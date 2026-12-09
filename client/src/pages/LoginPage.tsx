import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Brand } from '../components/Brand';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/Fields';
import { InlineAlert, PageLoader } from '../components/ui/PageStates';
import { useAuth } from '../hooks/useAuth';
import { loginSchema, type LoginInput } from '../schemas/forms';
import { api, getErrorMessage } from '../services/api';

export function LoginPage() {
  const { user, loading, refresh } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  if (loading) return <PageLoader label="Checking your session…" />;
  if (user) return <Navigate to="/admin" replace />;

  async function onSubmit(values: LoginInput) {
    setError('');
    try {
      await api.post('/auth/login', values);
      const admin = await refresh();
      if (!admin) throw new Error('Your session could not be verified. Please try again.');
      const destination = (location.state as { from?: string } | null)?.from ?? '/admin';
      navigate(destination.startsWith('/admin') ? destination : '/admin', { replace: true });
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          'We could not sign you in. Check your details and try again.',
        ),
      );
    }
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1fr_0.9fr]">
      <aside className="relative hidden overflow-hidden bg-[#101827] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div
          className="absolute -right-32 top-16 size-[28rem] rounded-full bg-indigo-600/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <Brand inverse />
        </div>
        <div className="relative max-w-xl pb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-300">
            Admin workspace
          </p>
          <h1 className="mt-5 text-5xl font-semibold leading-[1.08] tracking-[-0.04em]">
            Every project starts with a person.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-slate-300">
            Keep conversations organized, follow up with care, and move good work forward.
          </p>
          <div className="mt-12 flex items-center gap-3 border-t border-slate-700 pt-6">
            <span className="grid size-9 place-items-center rounded-full bg-indigo-500/20 text-sm font-bold text-indigo-200">
              S
            </span>
            <p className="text-sm text-slate-400">A calmer way to manage new work</p>
          </div>
        </div>
        <p className="relative text-xs text-slate-500">
          S JAY Web Solutions · Private administrator access
        </p>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-24">
        <header className="flex items-center justify-between lg:justify-end">
          <span className="lg:hidden">
            <Brand />
          </span>
          <Link
            to="/"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Back to quote page
          </Link>
        </header>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-14">
          <div
            className="mb-8 grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect x="4" y="10" width="16" height="11" rx="2.5" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
            Welcome back
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Sign in to your workspace
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Use the administrator email and password you set up.
          </p>
          {error ? (
            <div className="mt-6">
              <InlineAlert>{error}</InlineAlert>
            </div>
          ) : null}
          <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            <TextField
              label="Email address"
              type="email"
              autoComplete="username"
              placeholder="admin@company.com"
              required
              error={errors.email?.message}
              {...register('email')}
            />
            <TextField
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="Your password"
              required
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
              {isSubmitting ? 'Signing in…' : 'Sign in'}
              <span aria-hidden="true">→</span>
            </Button>
          </form>
          <p className="mt-8 text-center text-xs leading-5 text-slate-400">
            Your session is secured with an HTTP-only cookie. No token is stored in the browser.
          </p>
        </div>
        <footer className="py-4 text-center text-xs text-slate-400">
          Need access? Contact your workspace administrator.
        </footer>
      </main>
    </div>
  );
}
