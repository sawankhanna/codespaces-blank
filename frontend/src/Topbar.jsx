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
    <header className="w-full bg-white border-b border-slate-200 shadow-sm flex-shrink-0">
      <div className="flex items-center px-6 py-3.5 gap-6 min-h-[70px] mx-auto max-w-full">
        
        {/* Left Section: Logo and App Name */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-sky-500 to-blue-600 rounded-lg shadow-md flex-shrink-0">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
          </div>
          <div className="flex flex-col justify-center">
            <h1 className="text-lg font-bold text-slate-900 leading-tight">ProjectHub</h1>
            <p className="text-xs text-slate-500 leading-tight">Management Suite</p>
          </div>
        </div>

        {/* Center Section: Search and Filters */}
        <div className="hidden lg:flex items-center gap-3 flex-1">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input 
              value={query} 
              onChange={(e) => setQuery(e.target.value)} 
              placeholder="Search projects, tasks..." 
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm outline-none focus:bg-white focus:border-sky-300 focus:ring-2 focus:ring-sky-100 transition-all" 
            />
          </div>

          {/* Filter Button */}
          <div className="relative flex-shrink-0" ref={filterRef}>
            <button 
              onClick={() => setFiltersOpen((s) => !s)} 
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition-colors whitespace-nowrap"
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filters
            </button>

            {filtersOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-lg border border-slate-200 bg-white shadow-xl p-4 z-50">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Filter Options</h3>
                
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Methodology</label>
                  <select 
                    value={currentFilters.methodology || ''} 
                    onChange={(e) => onFilterChange({ ...currentFilters, methodology: e.target.value })} 
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white hover:border-slate-300 focus:border-sky-300 focus:ring-2 focus:ring-sky-100 transition-all"
                  >
                    <option value="">All Methodologies</option>
                    {templates.map((t) => <option key={t.key} value={t.key}>{t.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Phase</label>
                  <input 
                    placeholder="e.g. Planning, Development..." 
                    value={currentFilters.phase || ''} 
                    onChange={(e) => onFilterChange({ ...currentFilters, phase: e.target.value })} 
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white hover:border-slate-300 focus:border-sky-300 focus:ring-2 focus:ring-sky-100 transition-all" 
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Section: User Dropdown */}
        <div className="relative flex-shrink-0" ref={ref}>
          <button 
            onClick={() => setOpen((s) => !s)} 
            className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 hover:bg-slate-100 hover:border-slate-300 transition-colors whitespace-nowrap"
          >
            <img 
              src={user?.avatar || 'https://i.pravatar.cc/40'} 
              alt="user avatar" 
              className="h-8 w-8 rounded-md object-cover flex-shrink-0" 
            />
            <div className="hidden sm:flex flex-col items-start justify-center">
              <span className="text-sm font-medium text-slate-900 leading-tight">{user?.name || 'User'}</span>
              <span className="text-xs text-slate-500 leading-tight">{user?.email || 'user@example.com'}</span>
            </div>
            <svg className="h-4 w-4 text-slate-500 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/>
            </svg>
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-56 rounded-lg border border-slate-200 bg-white shadow-xl z-50">
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-900">{user?.name || 'User'}</p>
                <p className="text-xs text-slate-500">{user?.email || 'user@example.com'}</p>
              </div>
              
              <button 
                onClick={() => { setOpen(false); onOpenProfile(); }} 
                className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Profile
              </button>

              <button 
                onClick={() => { setOpen(false); onOpenPreferences(); }} 
                className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Preferences
              </button>

              <div className="border-t border-slate-100" />

              <button 
                onClick={() => { setOpen(false); onLogout(); }} 
                className="w-full px-4 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
