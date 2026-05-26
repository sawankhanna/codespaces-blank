import { useEffect, useRef, useState } from 'react';

export default function Topbar({ user, onLogout, onOpenProfile, onOpenPreferences, templates = [], onSearch, onFilterChange, currentFilters = {} }) {
  const [open, setOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);
  const filterRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
      if (filterRef.current && !filterRef.current.contains(e.target)) setFiltersOpen(false);
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  useEffect(() => {
    onSearch && onSearch(query);
  }, [query, onSearch]);

  return (
    <div className="flex items-center justify-end gap-4">
      <div className="hidden md:flex items-center gap-3 w-full max-w-xl">
        <div className="relative flex-1">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects..." className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-200" />
        </div>
        <div className="relative" ref={filterRef}>
          <button onClick={() => setFiltersOpen((s) => !s)} className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm">Filters</button>
          {filtersOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-lg border border-slate-200 bg-white shadow-lg p-3">
              <div className="mb-2">
                <label className="text-xs text-slate-500">Methodology</label>
                <select value={currentFilters.methodology || ''} onChange={(e) => onFilterChange({ ...currentFilters, methodology: e.target.value })} className="mt-1 w-full rounded-md border border-slate-200 px-2 py-1 text-sm">
                  <option value="">Any</option>
                  {templates.map((t) => <option key={t.key} value={t.key}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500">Phase</label>
                <input placeholder="Phase name (e.g. Planning)" value={currentFilters.phase || ''} onChange={(e) => onFilterChange({ ...currentFilters, phase: e.target.value })} className="mt-1 w-full rounded-md border border-slate-200 px-2 py-1 text-sm" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="relative" ref={ref}>
        <button onClick={() => setOpen((s) => !s)} className="flex items-center gap-3 rounded-full bg-white px-3 py-1.5 shadow-sm hover:shadow-md">
          <img src={user?.avatar || 'https://i.pravatar.cc/40'} alt="avatar" className="h-8 w-8 rounded-full object-cover" />
          <span className="hidden sm:inline-block text-sm font-medium text-slate-700">{user?.name || 'User'}</span>
          <svg className="h-4 w-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-48 rounded-lg border border-slate-200 bg-white shadow-lg">
            <button onClick={() => { setOpen(false); onOpenProfile(); }} className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100">Profile</button>
            <button onClick={() => { setOpen(false); onOpenPreferences(); }} className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100">Preferences</button>
            <div className="border-t border-slate-100" />
            <button onClick={() => { setOpen(false); onLogout(); }} className="w-full px-4 py-2 text-left text-sm text-rose-600 hover:bg-slate-100">Log out</button>
          </div>
        )}
      </div>
    </div>
  );
}
