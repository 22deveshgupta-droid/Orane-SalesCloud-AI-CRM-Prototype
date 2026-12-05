import { Lock, Search, UserPlus, Zap } from 'lucide-react';
import { formatINR } from '../data/seedData';
import type { Lead } from '../types/crm';

interface LeadsTabProps {
  leads: Lead[];
  search: string;
  statusFilter: string;
  ratingFilter: string;
  newlyAddedLeadId: string | null;
  onSearchChange: (val: string) => void;
  onStatusFilterChange: (val: string) => void;
  onRatingFilterChange: (val: string) => void;
  onOpenNewLead: () => void;
  onConvertLead: (leadId: string) => void;
  onOpenAccount360: (accId: string) => void;
}

export function LeadsTab({
  leads,
  search,
  statusFilter,
  ratingFilter,
  newlyAddedLeadId,
  onSearchChange,
  onStatusFilterChange,
  onRatingFilterChange,
  onOpenNewLead,
  onConvertLead,
  onOpenAccount360,
}: LeadsTabProps) {
  const q = search.toLowerCase();
  const filtered = leads.filter((l) => {
    const matchText = [l.id, l.name, l.company, l.role, l.industry, l.source]
      .join(' ')
      .toLowerCase()
      .includes(q);
    const matchStatus = statusFilter === 'ALL' || l.status === statusFilter;
    const matchRating = ratingFilter === 'ALL' || l.rating === ratingFilter;
    return matchText && matchStatus && matchRating;
  });

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-xl border border-sfBorder p-4 sm:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-sfBlue">
            Module 1 • Lead Intake &amp; Qualification
          </span>
          <h1 className="text-xl font-bold text-slate-900">
            B2B Leads Directory &amp; Idempotent Conversion
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Qualify prospects and execute One-Click Conversion to spawn linked Account, Contact
            &amp; Opportunity records.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewLead}
          className="px-4 py-2.5 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white text-sm font-semibold shadow-sm flex items-center gap-2 self-start md:self-auto transition cursor-pointer"
        >
          <UserPlus className="w-4 h-4" /> New Lead
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-xl border border-sfBorder p-4 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by Lead ID, Name, Company, or Industry..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-sfBorder text-sm focus:outline-none focus:border-sfBlue"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="px-3 py-2 rounded-lg border border-sfBorder text-sm bg-white focus:outline-none focus:border-sfBlue"
          >
            <option value="ALL">Status: All Leads</option>
            <option value="Qualified">Qualified (Ready)</option>
            <option value="Working">Working</option>
            <option value="New">New</option>
            <option value="Converted">Converted (Locked)</option>
            <option value="Unqualified">Unqualified</option>
          </select>
          <select
            value={ratingFilter}
            onChange={(e) => onRatingFilterChange(e.target.value)}
            className="px-3 py-2 rounded-lg border border-sfBorder text-sm bg-white focus:outline-none focus:border-sfBlue"
          >
            <option value="ALL">Rating: All</option>
            <option value="Hot">🔥 Hot</option>
            <option value="Warm">☀️ Warm</option>
            <option value="Cold">❄️ Cold</option>
          </select>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-xl border border-sfBorder shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wider border-b border-sfBorder">
                <th className="py-3 px-4">Lead ID</th>
                <th className="py-3 px-4">Prospect &amp; Role</th>
                <th className="py-3 px-4">Company &amp; Industry</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4 text-right">Est. Budget</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Conversion Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sfBorder">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-xs text-slate-500">
                    No leads match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((l) => {
                  const isBenchmark = l.id === 'LD-2026-021';
                  const isNewlyAdded = l.id === newlyAddedLeadId;

                  return (
                    <tr
                      key={l.id}
                      className={`hover:bg-slate-50/80 transition ${
                        isNewlyAdded
                          ? 'bg-emerald-50/70 ring-1 ring-inset ring-emerald-300'
                          : isBenchmark
                          ? 'bg-amber-50/40'
                          : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-bold text-sfBlue whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span>{l.id}</span>
                          {isNewlyAdded && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-sfSuccess text-white tracking-wider">
                              NEW
                            </span>
                          )}
                        </div>
                        {isBenchmark && (
                          <span className="block text-[10px] font-bold text-amber-700">
                            ★ Benchmark TC-01
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{l.name}</div>
                        <div className="text-xs text-slate-500">{l.role}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">{l.company}</div>
                        <div className="text-xs text-slate-500">{l.industry}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">{l.source}</td>
                      <td className="py-3 px-4">
                        {l.rating === 'Hot' ? (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200">
                            🔥 Hot
                          </span>
                        ) : l.rating === 'Warm' ? (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            ☀️ Warm
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                            ❄️ Cold
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                        {formatINR(l.budget)}
                      </td>
                      <td className="py-3 px-4">
                        {l.isConverted ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <Lock className="w-3 h-3" /> Converted
                          </span>
                        ) : l.status === 'Qualified' ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sfBlue border border-sky-200">
                            Qualified
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                            {l.status}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {l.isConverted && l.convertedAccountId ? (
                          <button
                            type="button"
                            onClick={() => onOpenAccount360(l.convertedAccountId!)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-semibold transition cursor-pointer"
                          >
                            Converted → {l.convertedAccountId}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onConvertLead(l.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                          >
                            <Zap className="w-3.5 h-3.5" /> Convert Lead
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
