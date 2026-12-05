import { Columns3, FileText, Plus, Search, Table } from 'lucide-react';
import { useState } from 'react';
import { STAGE_CONFIG, formatCompactINR, formatINR, getStageProb } from '../data/seedData';
import type { Account, Opportunity, Quote, StageName } from '../types/crm';

interface OpportunitiesTabProps {
  opportunities: Opportunity[];
  accounts: Account[];
  quotes: Quote[];
  selectedPathOppId: string;
  onSelectPathOpp: (oppId: string) => void;
  onChangeStage: (oppId: string, newStage: StageName) => void;
  onOpenNewOpp: () => void;
  onOpenQuoteForOpp: (oppId: string) => void;
}

export function OpportunitiesTab({
  opportunities,
  accounts,
  quotes,
  selectedPathOppId,
  onSelectPathOpp,
  onChangeStage,
  onOpenNewOpp,
  onOpenQuoteForOpp,
}: OpportunitiesTabProps) {
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');

  const activeOpp =
    opportunities.find((o) => o.id === selectedPathOppId) || opportunities[0] || null;
  const activeProb = activeOpp ? getStageProb(activeOpp.stage) : 0;
  const activeWeighted = activeOpp ? (activeOpp.amount * activeProb) / 100 : 0;
  const activeCurrentIdx = activeOpp
    ? STAGE_CONFIG.findIndex((s) => s.name === activeOpp.stage)
    : -1;

  const q = search.toLowerCase();
  const filtered = opportunities.filter((o) => {
    const acc = accounts.find((a) => a.id === o.accountId);
    const matchText = [o.id, o.name, acc?.name || '', o.industry]
      .join(' ')
      .toLowerCase()
      .includes(q);
    const matchStage = stageFilter === 'ALL' || o.stage === stageFilter;
    return matchText && matchStage;
  });

  return (
    <section className="space-y-4">
      {/* Header & View Toggle */}
      <div className="bg-white rounded-xl border border-sfBorder p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-sfBlue">
            Module 3 • Sales Pipeline &amp; Stage Probability Engine
          </span>
          <h1 className="text-xl font-bold text-slate-900">Enterprise Opportunity Pipeline</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Weighted Forecast auto-calculates as <b>Gross Amount × Stage Probability</b>. Guardrails
            enforce Quote validation before Closed Won.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-sfBorder p-0.5 bg-slate-100">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-sfNavy shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table className="w-3.5 h-3.5" /> Pipeline Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-white text-sfNavy shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" /> Kanban Board
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenNewOpp}
            className="px-3.5 py-2 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New Opportunity
          </button>
        </div>
      </div>

      {/* Interactive Salesforce Lightning Chevron Stage Path */}
      {activeOpp && (
        <div className="bg-white rounded-xl border border-sfBorder p-4 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Active Stage Path Inspector:
              </span>
              <select
                value={activeOpp.id}
                onChange={(e) => onSelectPathOpp(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-sfBorder text-xs sm:text-sm font-semibold text-sfNavy bg-slate-50 focus:outline-none focus:border-sfBlue"
              >
                {opportunities.map((o) => {
                  const acc = accounts.find((a) => a.id === o.accountId);
                  return (
                    <option key={o.id} value={o.id}>
                      {o.id} — {acc ? acc.name : o.name} ({o.stage})
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="text-xs text-slate-600 font-medium">
              Gross: <b className="text-slate-900">{formatINR(activeOpp.amount)}</b> • Prob:{' '}
              <b className="text-sfBlue">{activeProb}%</b> • Weighted:{' '}
              <b className="text-sfSuccess">{formatINR(activeWeighted)}</b>
            </div>
          </div>

          {/* 6-Stage Chevron Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1">
            {STAGE_CONFIG.map((st, idx) => {
              let style = 'bg-slate-100 text-slate-600 hover:bg-slate-200';
              if (activeOpp.stage === 'Closed Lost' && st.name === 'Closed Lost') {
                style = 'bg-sfDanger text-white font-bold';
              } else if (activeOpp.stage !== 'Closed Lost') {
                if (idx < activeCurrentIdx && st.name !== 'Closed Lost') {
                  style = 'bg-sfSuccess text-white font-semibold';
                } else if (idx === activeCurrentIdx) {
                  style = 'bg-sfBlue text-white font-bold shadow-xs';
                }
              }
              return (
                <button
                  key={st.name}
                  type="button"
                  onClick={() => onChangeStage(activeOpp.id, st.name)}
                  className={`chevron-step py-2 px-3 text-[11px] sm:text-xs text-center transition cursor-pointer ${style}`}
                >
                  {st.name} ({st.prob}%)
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' ? (
        <div className="bg-white rounded-xl border border-sfBorder shadow-sm overflow-hidden">
          <div className="p-3.5 border-b border-sfBorder flex flex-col sm:flex-row gap-3 justify-between bg-slate-50/60">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter deals or accounts..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-sfBorder text-sm bg-white focus:outline-none focus:border-sfBlue"
              />
            </div>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-sfBorder text-sm bg-white focus:outline-none focus:border-sfBlue"
            >
              <option value="ALL">All Pipeline Stages</option>
              <option value="Qualification">Qualification (20%)</option>
              <option value="Needs Analysis">Needs Analysis (40%)</option>
              <option value="Proposal/Quote">Proposal/Quote (60%)</option>
              <option value="Negotiation">Negotiation (80%)</option>
              <option value="Closed Won">Closed Won (100%)</option>
              <option value="Closed Lost">Closed Lost (0%)</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wider border-b border-sfBorder">
                  <th className="py-3 px-4">Opp ID</th>
                  <th className="py-3 px-4">Opportunity &amp; Account</th>
                  <th className="py-3 px-4">Pipeline Stage</th>
                  <th className="py-3 px-4 text-center">Prob.</th>
                  <th className="py-3 px-4 text-right">Gross Amount</th>
                  <th className="py-3 px-4 text-right">Weighted Forecast</th>
                  <th className="py-3 px-4 text-right">Quote &amp; Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sfBorder">
                {filtered.map((o) => {
                  const acc = accounts.find((a) => a.id === o.accountId);
                  const prob = getStageProb(o.stage);
                  const weighted = (o.amount * prob) / 100;
                  const hasQuote = quotes.some((qt) => qt.oppId === o.id);

                  return (
                    <tr
                      key={o.id}
                      onClick={() => onSelectPathOpp(o.id)}
                      className={`hover:bg-slate-50/90 transition cursor-pointer ${
                        selectedPathOppId === o.id ? 'bg-sky-50/50' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-bold text-sfBlue whitespace-nowrap">{o.id}</td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{o.name}</div>
                        <div className="text-xs text-slate-500">
                          {acc?.name || 'Unknown Account'} • {o.industry}
                        </div>
                        {o.lossReason && (
                          <div className="text-[11px] text-red-600 font-medium mt-0.5">
                            Loss Reason: {o.lossReason}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={o.stage}
                          onChange={(e) => onChangeStage(o.id, e.target.value as StageName)}
                          className="px-2.5 py-1 rounded-lg border border-sfBorder text-xs font-semibold bg-white focus:outline-none focus:border-sfBlue"
                        >
                          {STAGE_CONFIG.map((s) => (
                            <option key={s.name} value={s.name}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-slate-700">{prob}%</td>
                      <td className="py-3 px-4 text-right font-semibold text-slate-900 whitespace-nowrap">
                        {formatINR(o.amount)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-sfSuccess whitespace-nowrap">
                        {formatINR(weighted)}
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenQuoteForOpp(o.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            hasQuote
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                              : 'bg-sfBlue text-white hover:bg-sfBlueHover'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          {hasQuote ? 'View Quote' : 'Generate Quote'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Kanban Board View */
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {STAGE_CONFIG.map((st) => {
            const colOpps = opportunities.filter((o) => o.stage === st.name);
            const colTotal = colOpps.reduce((s, o) => s + Number(o.amount), 0);
            return (
              <div
                key={st.name}
                className="bg-white rounded-xl border border-sfBorder shadow-sm flex flex-col max-h-[560px]"
              >
                <div className="p-3 border-b border-sfBorder bg-slate-50 rounded-t-xl">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900">{st.name}</span>
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                      {colOpps.length}
                    </span>
                  </div>
                  <div className="text-xs font-extrabold text-sfBlue mt-1">
                    {formatCompactINR(colTotal)}{' '}
                    <span className="font-normal text-slate-400">({st.prob}%)</span>
                  </div>
                </div>
                <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                  {colOpps.map((o) => {
                    const acc = accounts.find((a) => a.id === o.accountId);
                    return (
                      <div
                        key={o.id}
                        className="p-3 rounded-lg border border-sfBorder bg-white hover:border-sfBlue shadow-2xs space-y-2"
                      >
                        <div className="text-[11px] font-bold text-sfBlue">{o.id}</div>
                        <div className="text-xs font-bold text-slate-900 leading-snug">
                          {acc?.name || o.name}
                        </div>
                        <div className="text-xs font-extrabold text-slate-800">
                          {formatINR(o.amount)}
                        </div>
                        <select
                          value={o.stage}
                          onChange={(e) => onChangeStage(o.id, e.target.value as StageName)}
                          className="w-full px-2 py-1 rounded border border-sfBorder text-[11px] bg-slate-50"
                        >
                          {STAGE_CONFIG.map((s) => (
                            <option key={s.name} value={s.name}>
                              Move → {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
