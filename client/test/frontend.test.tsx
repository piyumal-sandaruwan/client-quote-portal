import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { api } from '../src/services/api';
import { QuoteRequestPage } from '../src/pages/QuoteRequestPage';
import { LoginPage } from '../src/pages/LoginPage';
import { DashboardPage } from '../src/pages/DashboardPage';
import { LeadDetailPage } from '../src/pages/LeadDetailPage';
import { ProtectedRoute } from '../src/components/ProtectedRoute';
import {
  changeLeadStatus,
  fetchLead,
  fetchLeads,
  saveLeadNotes,
  submitQuote,
} from '../src/services/leads';
import type { Lead, LeadPage } from '../src/types/api';

const testState = vi.hoisted(() => ({
  refresh: vi.fn(),
  user: null as { id: string; email: string; createdAt: string } | null,
  loading: false,
}));

vi.mock('../src/hooks/useAuth', () => ({
  useAuth: () => ({
    user: testState.user,
    loading: testState.loading,
    refresh: testState.refresh,
    logout: vi.fn(),
  }),
}));

vi.mock('../src/services/leads', () => ({
  submitQuote: vi.fn(),
  fetchLeads: vi.fn(),
  fetchLead: vi.fn(),
  changeLeadStatus: vi.fn(),
  saveLeadNotes: vi.fn(),
}));

const sampleLead: Lead = {
  id: '65a123456789012345678901',
  name: 'Alex Rivera',
  email: 'alex@example.com',
  phone: '+1 555 010 1234',
  company: 'Northstar Co',
  projectType: 'Custom Web App',
  estimatedBudget: { amount: 250000, currency: 'LKR' },
  projectDescription: 'We need a client portal for our growing team.',
  status: 'new',
  internalNotes: 'Call after 2pm',
  createdAt: '2026-11-18T10:00:00.000Z',
};

function renderQuote() {
  return render(
    <MemoryRouter>
      <QuoteRequestPage />
    </MemoryRouter>,
  );
}
function renderLogin() {
  return render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );
}
function renderDashboard() {
  return render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  );
}
function renderDetail() {
  window.history.pushState({}, '', `/admin/leads/${sampleLead.id}`);
  return render(
    <MemoryRouter initialEntries={[`/admin/leads/${sampleLead.id}`]}>
      <Routes>
        <Route path="/admin/leads/:id" element={<LeadDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

const emptyPage: LeadPage = { items: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } };

afterEach(() => {
  cleanup();
  testState.user = null;
  testState.loading = false;
  testState.refresh.mockReset();
  vi.mocked(submitQuote).mockReset();
  vi.mocked(fetchLeads).mockReset();
  vi.mocked(fetchLead).mockReset();
  vi.mocked(changeLeadStatus).mockReset();
  vi.mocked(saveLeadNotes).mockReset();
});

describe('public quote request', () => {
  it('shows accessible inline validation errors', async () => {
    const user = userEvent.setup();
    renderQuote();
    await user.click(screen.getByRole('button', { name: /send quote request/i }));
    expect(await screen.findByText('Enter your name')).toBeInTheDocument();
    expect(screen.getByLabelText(/Full name/)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/Full name/)).toHaveAttribute('aria-describedby', 'name-error');
    expect(submitQuote).not.toHaveBeenCalled();
  });

  it('rejects a missing or non-positive budget before submission', async () => {
    const user = userEvent.setup();
    renderQuote();
    await user.type(screen.getByLabelText(/Full name/), 'Jordan Lee');
    await user.type(screen.getByLabelText(/Email address/), 'jordan@example.com');
    await user.selectOptions(screen.getByLabelText(/Project type/), 'Portfolio');
    await user.type(screen.getByLabelText(/Tell us about your project/), 'A portfolio site.');
    await user.click(screen.getByRole('button', { name: /send quote request/i }));
    expect(await screen.findByText('Enter a valid budget amount')).toBeInTheDocument();
    expect(submitQuote).not.toHaveBeenCalled();
  });

  it('submits a valid request and shows the confirmation screen', async () => {
    const user = userEvent.setup();
    vi.mocked(submitQuote).mockResolvedValue({
      id: sampleLead.id,
      status: 'new',
      createdAt: sampleLead.createdAt,
    });
    renderQuote();
    await user.type(screen.getByLabelText(/Full name/), 'Jordan Lee');
    await user.type(screen.getByLabelText(/Email address/), 'jordan@example.com');
    await user.selectOptions(screen.getByLabelText(/Project type/), 'Custom Web App');
    await user.type(screen.getByLabelText(/Estimated budget/), '250000');
    await user.selectOptions(screen.getByRole('combobox', { name: /Currency/ }), 'USD');
    await user.type(
      screen.getByLabelText(/Tell us about your project/),
      'A secure customer portal for our business.',
    );
    await user.click(screen.getByRole('button', { name: /send quote request/i }));
    expect(
      await screen.findByRole('heading', { name: 'Thanks for reaching out.' }),
    ).toBeInTheDocument();
    expect(submitQuote).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Jordan Lee',
        email: 'jordan@example.com',
        projectType: 'Custom Web App',
        estimatedBudget: { amount: 250000, currency: 'USD' },
      }),
    );
  });
});

describe('administrator access', () => {
  it('redirects protected routes to login when there is no session', async () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<p>Private leads</p>} />
          </Route>
          <Route path="/admin/login" element={<p>Sign in required</p>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByText('Sign in required')).toBeInTheDocument();
    expect(screen.queryByText('Private leads')).not.toBeInTheDocument();
  });

  it('posts login credentials and relies on the cookie session', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'post').mockResolvedValue({
      data: { data: { user: { email: 'admin@example.com' } } },
    });
    testState.refresh.mockResolvedValue({
      id: 'admin-id',
      email: 'admin@example.com',
      createdAt: '',
    });
    renderLogin();
    await user.type(screen.getByLabelText(/Email address/), 'admin@example.com');
    await user.type(screen.getByLabelText(/Password/), 'StrongPassword123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        email: 'admin@example.com',
        password: 'StrongPassword123',
      }),
    );
    expect(testState.refresh).toHaveBeenCalled();
    expect(api.defaults.withCredentials).toBe(true);
    expect(localStorage.length).toBe(0);
  });
});

describe('lead dashboard', () => {
  it('renders lead data and sends search and filters to the API', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchLeads).mockResolvedValue({
      items: [sampleLead],
      pagination: { page: 1, limit: 10, total: 1, pages: 1 },
    });
    renderDashboard();
    expect(await screen.findAllByText('Alex Rivera')).not.toHaveLength(0);
    expect(screen.getAllByText('alex@example.com')).not.toHaveLength(0);
    await user.type(screen.getByLabelText('Search by client name or email'), 'alex@example.com');
    await waitFor(
      () =>
        expect(fetchLeads).toHaveBeenLastCalledWith(
          expect.objectContaining({ search: 'alex@example.com' }),
          expect.any(AbortSignal),
        ),
      { timeout: 1500 },
    );
    await user.selectOptions(screen.getByLabelText('Filter by status'), 'in_review');
    await waitFor(() =>
      expect(fetchLeads).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 'in_review' }),
        expect.any(AbortSignal),
      ),
    );
    await user.selectOptions(screen.getByLabelText('Filter by project type'), 'Custom Web App');
    await waitFor(() =>
      expect(fetchLeads).toHaveBeenLastCalledWith(
        expect.objectContaining({ projectType: 'Custom Web App' }),
        expect.any(AbortSignal),
      ),
    );
  });

  it('shows an empty state', async () => {
    vi.mocked(fetchLeads).mockResolvedValueOnce(emptyPage);
    renderDashboard();
    expect(await screen.findByText('No leads found')).toBeInTheDocument();
  });

  it('shows an error state when loading fails', async () => {
    vi.mocked(fetchLeads).mockRejectedValueOnce({
      isAxiosError: true,
      response: { data: { error: { message: 'API unavailable' } } },
    });
    renderDashboard();
    expect(await screen.findByText('API unavailable')).toBeInTheDocument();
  });
});

describe('lead detail and updates', () => {
  it('shows lead details and saves status and internal notes', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchLead).mockResolvedValue(sampleLead);
    vi.mocked(changeLeadStatus).mockResolvedValue({ ...sampleLead, status: 'quoted' });
    vi.mocked(saveLeadNotes).mockResolvedValue({ ...sampleLead, internalNotes: 'Budget approved' });
    renderDetail();
    expect(await screen.findByRole('heading', { name: 'Alex Rivera' })).toBeInTheDocument();
    expect(screen.getByText(sampleLead.projectDescription)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Lead status'), 'quoted');
    await user.click(screen.getByRole('button', { name: 'Save status' }));
    await waitFor(() => expect(changeLeadStatus).toHaveBeenCalledWith(sampleLead.id, 'quoted'));
    const notes = screen.getByLabelText('Notes');
    await user.clear(notes);
    await user.type(notes, 'Budget approved');
    await user.click(screen.getByRole('button', { name: 'Save notes' }));
    await waitFor(() =>
      expect(saveLeadNotes).toHaveBeenCalledWith(sampleLead.id, 'Budget approved'),
    );
    expect(await screen.findByText('Internal notes saved.')).toBeInTheDocument();
  });
});
