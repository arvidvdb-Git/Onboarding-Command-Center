import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import type { ScreenView } from './types/onboarding';

interface EmployeeSummary {
  id: string;
  name: string;
  department: string;
  summary: string;
}

const readView = (): ScreenView => location.hash === '#directory' ? 'directory' : 'command-center';

export default function LiveApp() {
  const [view, setView] = useState(readView);
  const [employees, setEmployees] = useState<EmployeeSummary[]>([]);
  const [selected, setSelected] = useState('');
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [sync, setSync] = useState<'idle' | 'syncing' | 'synced'>('idle');
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const refreshing = useRef(false);

  const refresh = useCallback(async () => {
    if (refreshing.current) return;
    refreshing.current = true;
    setSync('syncing');
    try {
      const response = await fetch('/api/hr/dashboard', { cache: 'no-store' });
      const data = await response.json().catch(() => null);
      if (!response.ok || !Array.isArray(data?.employees)) {
        throw new Error(data?.error || 'Could not load onboarding summaries.');
      }
      setEmployees(data.employees);
      setLoaded(true);
      setError('');
      setSync('synced');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not load onboarding summaries.');
      setSync('idle');
    } finally {
      refreshing.current = false;
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(refresh, 20000);
    const changeView = () => setView(readView());
    window.addEventListener('hashchange', changeView);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('hashchange', changeView);
    };
  }, [refresh]);

  const current = employees.find(employee => employee.id === selected) ?? employees[0];
  const changeView = (next: ScreenView) => {
    location.hash = next;
    setView(next);
  };

  return (
    <div className="min-h-screen bg-[#f6f4ee] text-slate-900">
      <Navbar activeView={view} onSelectView={changeView} totalEmployees={employees.length}
        syncStatus={sync} onSync={refresh} onOpenNewEmployee={() => setIntakeOpen(true)} />
      <main className="mx-auto max-w-6xl space-y-5 px-5 py-8">
        <h1 className="text-3xl font-bold">{view === 'directory' ? 'Employee directory' : 'Onboarding command center'}</h1>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3">{error}</p>}
        {intakeOpen && (
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <a className="underline" href="/api/hr/form" target="_blank" rel="noreferrer">Open intake in a new tab</a>
              <button type="button" className="rounded-lg border px-3 py-2" onClick={() => {
                setIntakeOpen(false);
                void refresh();
              }}>Close and refresh</button>
            </div>
            <iframe title="New employee intake" className="mt-4 h-[65vh] w-full" src="/api/hr/form" />
          </section>
        )}
        {view === 'directory' && employees.length > 0 && (
          <section className="rounded-2xl border border-stone-200 bg-white px-5 py-2" aria-label="Employee directory">
            {employees.map(employee => (
              <button type="button" key={employee.id}
                className="flex w-full justify-between gap-4 border-b p-3 text-left last:border-0"
                onClick={() => { setSelected(employee.id); changeView('command-center'); }}>
                <strong>{employee.name || employee.id}</strong><span>{employee.department}</span>
              </button>
            ))}
          </section>
        )}
        {view === 'command-center' && current && (
          <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
            <label className="flex flex-wrap items-center gap-3">
              Employee
              <select className="rounded-lg border px-3 py-2" value={current.id} onChange={event => setSelected(event.target.value)}>
                {employees.map(employee => <option key={employee.id} value={employee.id}>{employee.name || employee.id}</option>)}
              </select>
            </label>
            {current.department && <p className="text-sm text-slate-600">{current.department}</p>}
            <h2 className="text-xl font-semibold">Onboarding summary</h2>
            <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {current.summary || 'No summary has been recorded for this employee.'}
            </div>
          </section>
        )}
        {!employees.length && (loaded || !error) && <p role="status">{loaded ? 'No employees yet.' : 'Loading employee summaries…'}</p>}
      </main>
    </div>
  );
}
