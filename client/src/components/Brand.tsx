import { Link } from 'react-router-dom';

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      aria-label="S Jay Web Solutions home"
    >
      <span
        className={`grid size-10 place-items-center rounded-xl text-sm font-black tracking-tight ${inverse ? 'bg-white text-slate-950' : 'bg-slate-950 text-white'}`}
        aria-hidden="true"
      >
        SJ
      </span>
      <span className="leading-tight">
        <span
          className={`block text-sm font-bold tracking-tight ${inverse ? 'text-white' : 'text-slate-950'}`}
        >
          S JAY
        </span>
        <span
          className={`block text-[10px] font-semibold uppercase tracking-[0.18em] ${inverse ? 'text-slate-400' : 'text-slate-500'}`}
        >
          Web Solutions
        </span>
      </span>
    </Link>
  );
}
