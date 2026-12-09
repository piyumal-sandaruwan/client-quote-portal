import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState, InlineAlert, PageLoader } from '../components/ui/PageStates';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';
import { fetchLeads } from '../services/leads';
import type { Lead, LeadPage, LeadStatus } from '../types/api';
import { leadStatuses, leadStatusLabels, projectTypes } from '../types/api';

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

function LeadLink({ lead }: { lead: Lead }) {
  return (
    <Link
      to={`/admin/leads/${lead.id}`}
      className="group inline-flex min-h-10 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">
        {lead.name
          .trim()
          .split(/\s+/)
          .map((part) => part[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()}
      </span>
      <span className="min-w-0 text-left">
        <span className="block truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
          {lead.name}
        </span>
        <span className="block truncate text-xs text-slate-500">{lead.email}</span>
      </span>
    </Link>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const [pageData, setPageData] = useState<LeadPage | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<LeadStatus | ''>('');
  const [projectType, setProjectType] = useState('');
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [requestState, setRequestState] = useState({ key: '', loading: true, error: '' });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    const key = JSON.stringify([search, status, projectType, page, reload]);
    void fetchLeads(
      {
        search: search || undefined,
        status: status || undefined,
        projectType: projectType || undefined,
        page,
        limit: 10,
      },
      controller.signal,
    )
      .then((result) => {
        setPageData(result);
        setRequestState({ key, loading: false, error: '' });
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setRequestState({
            key,
            loading: false,
            error: getErrorMessage(requestError, 'Could not load leads. Please try again.'),
          });
        }
      });
    return () => controller.abort();
  }, [search, status, projectType, page, reload]);

  const requestKey = JSON.stringify([search, status, projectType, page, reload]);
  const loading = requestState.key !== requestKey || requestState.loading;
  const error = requestState.key === requestKey ? requestState.error : '';
  const leads = pageData?.items ?? [];
  const pagination = pageData?.pagination;
  const totalNew = leads.filter((lead) => lead.status === 'new').length;
  const totalQuoted = leads.filter((lead) => lead.status === 'quoted').length;

  return (
    <div>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.17em] text-indigo-600">
            Your pipeline
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Lead inbox</h1>
          <p className="mt-2 text-sm text-slate-500">
            Review incoming requests and keep every conversation moving.
          </p>
        </div>
        <div className="text-sm text-slate-500">
          Signed in as <span className="font-medium text-slate-700">{user?.email}</span>
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">All matching leads</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            {pagination?.total ?? '—'}
          </p>
          <p className="mt-1 text-xs text-slate-400">Across your current filters</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">New on this page</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-sky-700">
            {loading ? '—' : totalNew}
          </p>
          <p className="mt-1 text-xs text-slate-400">Ready for an initial response</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Quoted on this page</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-violet-700">
            {loading ? '—' : totalQuoted}
          </p>
          <p className="mt-1 text-xs text-slate-400">Promising opportunities</p>
        </article>
      </div>

      <section
        className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        aria-labelledby="leads-heading"
      >
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 id="leads-heading" className="text-base font-semibold text-slate-950">
                All leads
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Search by client name or email, then refine by status or project.
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => setReload((value) => value + 1)}
              icon={<span aria-hidden="true">↻</span>}
            >
              Refresh
            </Button>
          </div>
          <div className="grid gap-3 md:grid-cols-[minmax(15rem,1fr)_12rem_14rem]">
            <label className="relative block">
              <span className="sr-only">Search by client name or email</span>
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4 4" strokeLinecap="round" />
              </svg>
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search name or email"
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
            </label>
            <label className="block">
              <span className="sr-only">Filter by status</span>
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as LeadStatus | '');
                  setPage(1);
                }}
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              >
                <option value="">All statuses</option>
                {leadStatuses.map((value) => (
                  <option key={value} value={value}>
                    {leadStatusLabels[value]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="sr-only">Filter by project type</span>
              <select
                value={projectType}
                onChange={(event) => {
                  setProjectType(event.target.value);
                  setPage(1);
                }}
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              >
                <option value="">All project types</option>
                {projectTypes.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {error ? (
          <div className="m-5 sm:m-6">
            <InlineAlert>{error}</InlineAlert>
            <Button
              variant="secondary"
              className="mt-3"
              onClick={() => setReload((value) => value + 1)}
            >
              Try again
            </Button>
          </div>
        ) : null}
        {loading && !error ? (
          <div className="px-5">
            <PageLoader label="Loading leads…" />
          </div>
        ) : null}
        {!loading && !error && leads.length === 0 ? (
          <EmptyState
            title="No leads found"
            detail={
              search || status || projectType
                ? 'Try broadening your search or clearing a filter.'
                : 'New quote requests will appear here as soon as clients submit them.'
            }
            action={
              search || status || projectType ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearchInput('');
                    setSearch('');
                    setStatus('');
                    setProjectType('');
                    setPage(1);
                  }}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : null}
        {!loading && !error && leads.length > 0 ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  <tr>
                    <th scope="col" className="px-6 py-3.5">
                      Client
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Project type
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Submitted
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      <span className="sr-only">Open lead</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="transition hover:bg-slate-50/80">
                      <td className="max-w-[19rem] px-6 py-4">
                        <LeadLink lead={lead} />
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-700">{lead.projectType}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                        {formatDate(lead.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={lead.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/admin/leads/${lead.id}`}
                          className="rounded-lg px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                        >
                          View details <span aria-hidden="true">→</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-slate-100 md:hidden">
              {leads.map((lead) => (
                <li
                  key={lead.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <LeadLink lead={lead} />
                  <div className="ml-[3.25rem] flex w-full items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500">
                        {lead.projectType} · {formatDate(lead.createdAt)}
                      </p>
                      <div className="mt-2">
                        <StatusBadge status={lead.status} />
                      </div>
                    </div>
                    <Link
                      to={`/admin/leads/${lead.id}`}
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                      Open<span className="sr-only"> {lead.name}</span> →
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
              <p>
                Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, pagination?.total ?? 0)} of{' '}
                {pagination?.total ?? 0}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => value - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  disabled={page >= (pagination?.pages ?? 1)}
                  onClick={() => setPage((value) => value + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}
