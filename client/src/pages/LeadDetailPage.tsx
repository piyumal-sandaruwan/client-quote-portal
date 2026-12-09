import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '../components/ui/Button';
import { FieldShell, TextAreaField } from '../components/ui/Fields';
import { InlineAlert, PageLoader } from '../components/ui/PageStates';
import { StatusBadge } from '../components/StatusBadge';
import { notesSchema, type NotesInput } from '../schemas/forms';
import { getErrorMessage } from '../services/api';
import { changeLeadStatus, fetchLead, saveLeadNotes } from '../services/leads';
import type { Lead, LeadStatus } from '../types/api';
import { leadStatuses, leadStatusLabels } from '../types/api';

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeStyle: 'short' }).format(
    new Date(value),
  );
}

export function LeadDetailPage() {
  const { id = '' } = useParams();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loadState, setLoadState] = useState({ id: '', loading: true, error: '' });
  const [status, setStatus] = useState<LeadStatus>('new');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');
  const [notesMessage, setNotesMessage] = useState('');
  const [notesError, setNotesError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NotesInput>({
    resolver: zodResolver(notesSchema),
    defaultValues: { internalNotes: '' },
  });

  useEffect(() => {
    const controller = new AbortController();
    void fetchLead(id, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setLead(result);
          setStatus(result.status);
          reset({ internalNotes: result.internalNotes ?? '' });
          setLoadState({ id, loading: false, error: '' });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLoadState({
            id,
            loading: false,
            error: getErrorMessage(error, 'Could not load this lead.'),
          });
        }
      });
    return () => controller.abort();
  }, [id, reset]);

  const loading = loadState.id !== id || loadState.loading;
  const loadError = loadState.id === id ? loadState.error : '';

  async function updateStatus() {
    setStatusError('');
    setStatusMessage('');
    try {
      const updated = await changeLeadStatus(id, status);
      setLead(updated);
      setStatusMessage('Status updated.');
    } catch (error) {
      setStatusError(getErrorMessage(error, 'Could not update status.'));
    }
  }

  async function updateNotes(values: NotesInput) {
    setNotesError('');
    setNotesMessage('');
    try {
      const updated = await saveLeadNotes(id, values.internalNotes);
      setLead(updated);
      setNotesMessage('Internal notes saved.');
    } catch (error) {
      setNotesError(getErrorMessage(error, 'Could not save notes.'));
    }
  }

  if (loading) return <PageLoader label="Loading lead details…" />;
  if (loadError || !lead)
    return (
      <div className="mx-auto max-w-3xl">
        <Link to="/admin" className="text-sm font-semibold text-indigo-700 hover:text-indigo-900">
          ← Back to leads
        </Link>
        <div className="mt-6">
          <InlineAlert>{loadError || 'Lead was not found.'}</InlineAlert>
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        to="/admin"
        className="inline-flex min-h-10 items-center gap-2 rounded-lg pr-3 text-sm font-semibold text-slate-500 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        ← Back to all leads
      </Link>
      <div className="mt-4 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
            Lead details
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{lead.name}</h1>
          <p className="mt-2 text-sm text-slate-500">Received {formatDateTime(lead.createdAt)}</p>
        </div>
        <StatusBadge status={lead.status} />
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-5">
          <section
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            aria-labelledby="project-heading"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                  Project request
                </p>
                <h2 id="project-heading" className="mt-2 text-xl font-semibold text-slate-950">
                  {lead.projectType}
                </h2>
              </div>
              <span className="rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700">
                {lead.projectType}
              </span>
            </div>
            <p className="mt-3 text-sm font-medium text-slate-600">
              Estimated budget:{' '}
              {new Intl.NumberFormat(undefined, {
                style: 'currency',
                currency: lead.estimatedBudget.currency,
                maximumFractionDigits: 2,
              }).format(lead.estimatedBudget.amount)}
            </p>
            <p className="mt-6 whitespace-pre-wrap text-sm leading-7 text-slate-700">
              {lead.projectDescription}
            </p>
          </section>
          <section
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            aria-labelledby="notes-heading"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-700">
                Private to your team
              </p>
              <h2 id="notes-heading" className="mt-2 text-lg font-semibold text-slate-950">
                Internal notes
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                These notes are never shown to the person who submitted the request.
              </p>
            </div>
            {notesError ? (
              <div className="mt-4">
                <InlineAlert>{notesError}</InlineAlert>
              </div>
            ) : null}
            {notesMessage ? (
              <div className="mt-4">
                <InlineAlert tone="success">{notesMessage}</InlineAlert>
              </div>
            ) : null}
            <form onSubmit={handleSubmit(updateNotes)} className="mt-5 space-y-4">
              <TextAreaField
                label="Notes"
                id="internalNotes"
                placeholder="Add context, follow-up reminders, or conversation notes…"
                error={errors.internalNotes?.message}
                hint="Only administrators can access this field."
                {...register('internalNotes')}
              />
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Save notes'}
              </Button>
            </form>
          </section>
        </div>

        <aside className="space-y-5">
          <section
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            aria-labelledby="contact-heading"
          >
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Contact</p>
            <h2 id="contact-heading" className="mt-2 text-lg font-semibold text-slate-950">
              Client information
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-400">Email</dt>
                <dd className="mt-1 break-all font-medium text-slate-800">
                  <a
                    href={`mailto:${lead.email}`}
                    className="rounded hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    {lead.email}
                  </a>
                </dd>
              </div>
              {lead.phone ? (
                <div>
                  <dt className="text-xs font-medium text-slate-400">Phone</dt>
                  <dd className="mt-1 font-medium text-slate-800">
                    <a
                      href={`tel:${lead.phone}`}
                      className="rounded hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                      {lead.phone}
                    </a>
                  </dd>
                </div>
              ) : null}
              {lead.company ? (
                <div>
                  <dt className="text-xs font-medium text-slate-400">Company</dt>
                  <dd className="mt-1 font-medium text-slate-800">{lead.company}</dd>
                </div>
              ) : null}
            </dl>
          </section>
          <section
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            aria-labelledby="status-heading"
          >
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Pipeline</p>
            <h2 id="status-heading" className="mt-2 text-lg font-semibold text-slate-950">
              Update status
            </h2>
            {statusError ? (
              <div className="mt-4">
                <InlineAlert>{statusError}</InlineAlert>
              </div>
            ) : null}
            {statusMessage ? (
              <div className="mt-4">
                <InlineAlert tone="success">{statusMessage}</InlineAlert>
              </div>
            ) : null}
            <div className="mt-5 space-y-4">
              <FieldShell id="lead-status" label="Lead status">
                <select
                  id="lead-status"
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value as LeadStatus);
                    setStatusMessage('');
                  }}
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                >
                  {leadStatuses.map((value) => (
                    <option key={value} value={value}>
                      {leadStatusLabels[value]}
                    </option>
                  ))}
                </select>
              </FieldShell>
              <Button onClick={updateStatus}>Save status</Button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
