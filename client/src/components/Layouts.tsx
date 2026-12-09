import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Brand } from './Brand';
import { Button } from './ui/Button';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Brand />
          <a
            href="/admin/login"
            className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Admin sign in <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>
      {children}
      <footer className="border-t border-slate-200 bg-white px-5 py-7 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} S JAY Web Solutions · Built around clear communication
      </footer>
    </div>
  );
}

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  async function handleLogout() {
    await logout();
    navigate('/admin/login', { replace: true });
  }
  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-900 lg:flex">
      <aside className="flex flex-col border-b border-slate-800 bg-[#101827] text-white lg:fixed lg:inset-y-0 lg:w-64 lg:border-b-0 lg:border-r lg:border-slate-800">
        <div className="px-5 py-5">
          <Brand inverse />
        </div>
        <div className="mx-5 mt-4 border-t border-slate-700/70 pt-5">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Workspace
          </p>
          <nav className="mt-3" aria-label="Admin navigation">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? 'bg-indigo-500/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`
              }
            >
              <svg
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <rect x="3.5" y="4" width="17" height="16" rx="3" />
                <path d="M8 8h8M8 12h8M8 16h4" strokeLinecap="round" />
              </svg>
              Lead inbox
            </NavLink>
          </nav>
        </div>
        <div className="mt-auto hidden p-5 lg:block">
          <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-4">
            <p className="text-xs font-semibold text-white">Need a hand?</p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Your leads stay private to your team.
            </p>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1 lg:ml-64">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-3 backdrop-blur sm:px-8">
          <div className="lg:hidden">
            <Brand />
          </div>
          <p className="hidden text-sm font-medium text-slate-500 lg:block">
            Client Quote Portal <span className="mx-2 text-slate-300">/</span> Admin
          </p>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden max-w-48 truncate text-sm text-slate-600 sm:block">
              {user?.email}
            </span>
            <Button variant="ghost" onClick={handleLogout} className="min-h-9 px-3 py-2 text-xs">
              Sign out
            </Button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
