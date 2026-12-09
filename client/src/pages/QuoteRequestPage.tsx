import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { PublicLayout } from '../components/Layouts';
import { Button } from '../components/ui/Button';
import { FieldShell, TextAreaField, TextField } from '../components/ui/Fields';
import { InlineAlert } from '../components/ui/PageStates';
import { quoteSchema, type QuoteFormInput, type QuoteInput } from '../schemas/forms';
import { getErrorMessage } from '../services/api';
import { submitQuote } from '../services/leads';
import { projectTypes } from '../types/api';

export function QuoteRequestPage() {
  const [confirmation, setConfirmation] = useState<{ id: string } | null>(null);
  const [submitError, setSubmitError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuoteFormInput, unknown, QuoteInput>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      company: '',
      projectType: '',
      estimatedBudget: { amount: undefined, currency: 'LKR' },
      projectDescription: '',
    },
  });

  async function onSubmit(values: QuoteInput) {
    setSubmitError('');
    try {
      const result = await submitQuote(values);
      setConfirmation({ id: result.id });
      reset();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(getErrorMessage(error, 'We could not send your request. Please try again.'));
    }
  }

  if (confirmation) {
    return (
      <PublicLayout>
        <main className="mx-auto flex min-h-[72vh] max-w-3xl items-center px-5 py-16 sm:px-8">
          <section
            className="w-full rounded-[2rem] border border-slate-200 bg-white p-7 text-center shadow-[0_30px_80px_-55px_rgba(15,23,42,.35)] sm:p-12"
            aria-labelledby="confirmation-title"
          >
            <div
              className="mx-auto grid size-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-700"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="size-8"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Request received
            </p>
            <h1
              id="confirmation-title"
              className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl"
            >
              Thanks for reaching out.
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-slate-600">
              Your project details are in our inbox. We’ll review your request and get back to you
              soon.
            </p>
            <p className="mt-5 text-xs text-slate-400">
              Reference{' '}
              <span className="font-mono text-slate-600">
                {confirmation.id.slice(-8).toUpperCase()}
              </span>
            </p>
            <Button className="mt-8" onClick={() => setConfirmation(null)}>
              Send another request
            </Button>
          </section>
        </main>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <main>
        <section className="relative overflow-hidden border-b border-slate-200 bg-white">
          <div
            className="pointer-events-none absolute -right-20 -top-24 size-[30rem] rounded-full bg-indigo-100/60 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.78fr] lg:items-center lg:gap-20 lg:py-24">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                <span className="size-1.5 rounded-full bg-indigo-500" aria-hidden="true" />A
                thoughtful start to your next project
              </div>
              <h1 className="mt-7 text-4xl font-semibold leading-[1.1] tracking-[-0.04em] text-slate-950 sm:text-5xl lg:text-6xl">
                Great work starts with a <span className="text-indigo-600">good conversation.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Tell us what you’re planning. We’ll learn what matters, then shape a clear proposal
                around your goals.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <span className="text-indigo-600" aria-hidden="true">
                    ✓
                  </span>{' '}
                  No-pressure consultation
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="text-indigo-600" aria-hidden="true">
                    ✓
                  </span>{' '}
                  Clear next steps
                </span>
              </div>
              <div className="mt-12 hidden items-center gap-3 border-t border-slate-200 pt-6 sm:flex">
                <span
                  className="grid size-10 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-700"
                  aria-hidden="true"
                >
                  SJ
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">S JAY Web Solutions</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Digital experiences, built with care
                  </p>
                </div>
              </div>
            </div>

            <section
              className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_32px_90px_-55px_rgba(15,23,42,.4)] sm:p-8"
              aria-labelledby="quote-form-title"
            >
              <div className="mb-7 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
                    Project inquiry
                  </p>
                  <h2
                    id="quote-form-title"
                    className="mt-2 text-2xl font-semibold tracking-tight text-slate-950"
                  >
                    Request a quote
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    A few details help us make the first conversation useful.
                  </p>
                </div>
                <span className="hidden rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500 sm:inline-flex">
                  ~2 min
                </span>
              </div>
              {submitError ? (
                <div className="mb-5">
                  <InlineAlert>{submitError}</InlineAlert>
                </div>
              ) : null}
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField
                    label="Full name"
                    placeholder="Alex Morgan"
                    autoComplete="name"
                    required
                    error={errors.name?.message}
                    {...register('name')}
                  />
                  <TextField
                    label="Email address"
                    placeholder="alex@company.com"
                    type="email"
                    autoComplete="email"
                    required
                    error={errors.email?.message}
                    {...register('email')}
                  />
                  <TextField
                    label="Phone number"
                    placeholder="Optional"
                    type="tel"
                    autoComplete="tel"
                    error={errors.phone?.message}
                    {...register('phone')}
                  />
                  <TextField
                    label="Company"
                    placeholder="Optional"
                    autoComplete="organization"
                    error={errors.company?.message}
                    {...register('company')}
                  />
                </div>
                <FieldShell
                  id="projectType"
                  label="Project type"
                  error={errors.projectType?.message}
                  required
                >
                  <select
                    id="projectType"
                    className="block min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 aria-[invalid=true]:border-rose-400"
                    aria-invalid={errors.projectType ? true : undefined}
                    aria-describedby={errors.projectType ? 'projectType-error' : undefined}
                    required
                    {...register('projectType')}
                  >
                    <option value="">Select a project type</option>
                    {projectTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </FieldShell>
                <div className="grid gap-3 sm:grid-cols-[1fr_9rem]">
                  <TextField
                    label="Estimated budget"
                    type="number"
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="e.g. 250000"
                    required
                    error={errors.estimatedBudget?.amount?.message}
                    {...register('estimatedBudget.amount', { valueAsNumber: true })}
                  />
                  <FieldShell id="budgetCurrency" label="Currency" required>
                    <select
                      id="budgetCurrency"
                      className="block min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                      required
                      {...register('estimatedBudget.currency')}
                    >
                      <option value="LKR">LKR</option>
                      <option value="USD">USD</option>
                    </select>
                  </FieldShell>
                </div>
                <TextAreaField
                  label="Tell us about your project"
                  placeholder="What are you hoping to build? What would success look like?"
                  required
                  hint="Share any goals, timing, or details that will help us understand the work."
                  error={errors.projectDescription?.message}
                  {...register('projectDescription')}
                />
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto sm:min-w-48"
                >
                  {isSubmitting ? 'Sending request…' : 'Send quote request'}
                  <span aria-hidden="true">→</span>
                </Button>
                <p className="text-xs leading-5 text-slate-500">
                  By submitting, you’re asking us to contact you about this project. Your details
                  stay private.
                </p>
              </form>
            </section>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-5 px-5 py-10 sm:grid-cols-3 sm:px-8 sm:py-14">
          {[
            ['01', 'We listen first', 'Your goals and constraints shape the conversation.'],
            ['02', 'We make a plan', 'You’ll get clear scope, timing, and next steps.'],
            ['03', 'We build together', 'Thoughtful collaboration from kickoff to launch.'],
          ].map(([number, title, detail]) => (
            <article key={number} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-bold tracking-[0.15em] text-indigo-600">{number}</p>
              <h2 className="mt-3 text-base font-semibold text-slate-900">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{detail}</p>
            </article>
          ))}
        </section>
      </main>
    </PublicLayout>
  );
}
