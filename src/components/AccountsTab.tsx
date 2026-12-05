import { Search } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '../data/seedData';
import type { Account, Contact, Opportunity } from '../types/crm';

interface AccountsTabProps {
  accounts: Account[];
  contacts: Contact[];
  opportunities: Opportunity[];
  onOpenAccount360: (accId: string) => void;
}

export function AccountsTab({
  accounts,
  contacts,
  opportunities,
  onOpenAccount360,
}: AccountsTabProps) {
  const [search, setSearch] = useState('');
  const q = search.toLowerCase();

  const filtered = accounts.filter((acc) => {
    const contact = contacts.find((c) => c.id === acc.primaryContactId);
    return [acc.id, acc.name, acc.industry, acc.tier, contact?.name || '', contact?.role || '']
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-xl border border-sfBorder p-4 sm:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-sfBlue">
            Module 2 • Enterprise Client Master
          </span>
          <h1 className="text-xl font-bold text-slate-900">
            Account &amp; Contact Master Directory
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any enterprise Account row to inspect its 360° relationship view (Linked Contacts,
            Opportunities &amp; Quotes).
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Account, Contact, or Sector..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-sfBorder text-sm focus:outline-none focus:border-sfBlue"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-sfBorder shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wider border-b border-sfBorder">
                <th className="py-3 px-4">Account ID</th>
                <th className="py-3 px-4">Enterprise Account Name</th>
                <th className="py-3 px-4">Industry Vertical</th>
                <th className="py-3 px-4">Primary Contact &amp; Role</th>
                <th className="py-3 px-4">Tier</th>
                <th className="py-3 px-4 text-center">Opportunities</th>
                <th className="py-3 px-4 text-right">Lifetime Won Rev.</th>
                <th className="py-3 px-4 text-right">360° View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sfBorder">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-xs text-slate-500">
                    No enterprise accounts match your search query.
                  </td>
                </tr>
              ) : (
                filtered.map((acc) => {
                  const contact = contacts.find((c) => c.id === acc.primaryContactId) || {
                    name: '—',
                    role: '',
                  };
                  const accOpps = opportunities.filter((o) => o.accountId === acc.id);
                  const wonRev = accOpps
                    .filter((o) => o.stage === 'Closed Won')
                    .reduce((s, o) => s + Number(o.amount), 0);

                  const tierBadge =
                    acc.tier === 'Strategic'
                      ? 'bg-sky-50 text-sfBlue border-sky-200'
                      : acc.tier === 'Enterprise'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-purple-50 text-purple-700 border-purple-200';

                  return (
                    <tr
                      key={acc.id}
                      onClick={() => onOpenAccount360(acc.id)}
                      className="hover:bg-sky-50/40 cursor-pointer transition"
                    >
                      <td className="py-3 px-4 font-bold text-sfBlue whitespace-nowrap">
                        {acc.id}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">{acc.name}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{acc.industry}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800">{contact.name}</div>
                        <div className="text-xs text-slate-500">{contact.role}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${tierBadge}`}
                        >
                          {acc.tier}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-semibold text-slate-700">
                        {accOpps.length} Deal(s)
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-sfSuccess whitespace-nowrap">
                        {formatINR(wonRev)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenAccount360(acc.id);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sfBlue hover:text-white text-xs font-semibold text-slate-700 transition cursor-pointer"
                        >
                          360° View
                        </button>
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
