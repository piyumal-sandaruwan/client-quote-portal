import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

function App() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 font-sans text-slate-900">
      <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">Starter</p>
      <h1 className="mt-3 text-3xl font-bold">Client Quote &amp; Lead Management Portal</h1>
      <p className="mt-4 text-slate-600">The development workspace is ready.</p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
