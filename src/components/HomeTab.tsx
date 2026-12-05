import {
  CheckCircle2,
  Crown,
  Flame,
  FlaskConical,
  History,
  Plus,
  Zap,
} from 'lucide-react';
import { formatINR, getStageProb } from '../data/seedData';
import type { Account, AuditLog, Lead, Opportunity, TabName } from '../types/crm';

interface HomeTabProps {
  leads: Lead[];
  accounts: Account[];
  opportunities: Opportunity[];
  logs: AuditLog[];
  onSwitchTab: (tab: TabName) => void;
  onOpenNewLead: () => void;
  onOpenPublish: () => void;
  onQuickJumpBenchmark: () => void;
  onConvertLead: (leadId: string) => void;
  onOpenQuoteForOpp: (oppId: string) => void;
}

export function HomeTab({
  leads,
  accounts,
  opportunities,
  logs,
  onSwitchTab,
  onOpenNewLead,
  onOpenPublish,
  onQuickJumpBenchmark,
  onConvertLead,
  onOpenQuoteForOpp,
}: HomeTabProps) {
  const readyLeads = leads
    .filter((l) => !l.isConverted && l.status !== 'Unqualified')
    .slice(0, 4);

  const topOpps = opportunities.filter((o) => o.stage !== 'Closed Lost').slice(0, 5);

  return (
    <section className="space-y-5">
      {/* Welcome & Quick Assignment Context Banner */}
      <div className="bg-white rounded-xl border border-sfBorder p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sfNavy text-white">
              Orane Consulting Evaluation
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sfBlue border border-sky-200">
              Submitted to: Prof. Sameeek Ghosh
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            B2B Lead-to-Quote-to-Close Command Center
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Simulate end-to-end Salesforce Sales Cloud operations: qualify and convert B2B leads in
            one click, advance opportunities across probability-weighted stages, generate
            GST-compliant commercial quotes, and inspect real-time executive analytics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenNewLead}
            className="px-4 py-2.5 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white text-sm font-semibold shadow-sm flex items-center gap-2 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New B2B Lead
          </button>
          <button
            type="button"
            onClick={onQuickJumpBenchmark}
            className="px-4 py-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
          >
            <FlaskConical className="w-4 h-4" /> Run Benchmark TC-01 (LD-2026-021)
          </button>
        </div>
      </div>

      {/* Home Two-Column Operational Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Cols */}
        <div className="lg:col-span-2 space-y-5">
          {/* Hot Qualified Leads Ready to Convert */}
          <div className="bg-white rounded-xl border border-sfBorder shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-sfBorder flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-red-500" />
                <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                  Qualified Leads Ready for One-Click Conversion
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSwitchTab('leads')}
                className="text-xs font-semibold text-sfBlue hover:underline cursor-pointer"
              >
                View All Leads →
              </button>
            </div>
            <div className="divide-y divide-sfBorder">
              {readyLeads.length === 0 ? (
                <div className="p-5 text-center text-xs text-slate-500">
                  All qualified leads have been converted! Create a new lead to continue.
                </div>
              ) : (
                readyLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-xs text-sfBlue">{lead.id}</span>
                        <span className="font-bold text-sm text-slate-900">{lead.company}</span>
                        {lead.id === 'LD-2026-021' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                            Benchmark TC-01
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {lead.name} ({lead.role}) • {lead.industry} • Est:{' '}
                        <b className="text-slate-800">{formatINR(lead.budget)}</b>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onConvertLead(lead.id)}
                      className="px-3.5 py-2 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white text-xs font-semibold shadow-xs self-start sm:self-auto flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" /> One-Click Convert
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top High-Value Opportunities */}
          <div className="bg-white rounded-xl border border-sfBorder shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-sfBorder flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-500" />
                <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                  Priority Active Opportunities
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSwitchTab('opportunities')}
                className="text-xs font-semibold text-sfBlue hover:underline cursor-pointer"
              >
                Open Pipeline Board →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wider border-b border-sfBorder">
                    <th className="py-2.5 px-4">Deal / Account</th>
                    <th className="py-2.5 px-4">Stage</th>
                    <th className="py-2.5 px-4 text-right">Gross Amount</th>
                    <th className="py-2.5 px-4 text-right">Weighted</th>
                    <th className="py-2.5 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sfBorder">
                  {topOpps.map((o) => {
                    const acc = accounts.find((a) => a.id === o.accountId);
                    const prob = getStageProb(o.stage);
                    return (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4">
                          <div className="font-bold text-slate-900 text-xs">{acc?.name || o.name}</div>
                          <div className="text-[11px] text-sfBlue font-semibold">{o.id}</div>
                        </td>
                        <td className="py-2.5 px-4 text-xs font-semibold">
                          {o.stage} ({prob}%)
                        </td>
                        <td className="py-2.5 px-4 text-right text-xs font-semibold whitespace-nowrap">
                          {formatINR(o.amount)}
                        </td>
                        <td className="py-2.5 px-4 text-right text-xs font-bold text-sfSuccess whitespace-nowrap">
                          {formatINR((o.amount * prob) / 100)}
                        </td>
                        <td className="py-2.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => onOpenQuoteForOpp(o.id)}
                            className="px-2.5 py-1 rounded bg-slate-100 hover:bg-sfBlue hover:text-white text-[11px] font-semibold transition cursor-pointer"
                          >
                            Quote
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Live Audit Trail & Verification Card */}
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-sfBorder p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <History className="w-4 h-4 text-sfBlue" /> Live System Audit Trail
              </h2>
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Real-Time
              </span>
            </div>
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 text-xs">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70"
                >
                  <div className="text-[10px] font-bold text-slate-400">{log.time}</div>
                  <div className="text-slate-700 mt-0.5 leading-snug">{log.text}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-sfNavy text-white rounded-xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                CIA Assignment Verification
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                5/5 Modules Live
              </span>
            </div>
            <ul className="space-y-2 text-xs text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>
                  <b>Module 1:</b> Lead Capture &amp; Idempotent Conversion
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>
                  <b>Module 2:</b> Account &amp; Contact Master (24+ Records)
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>
                  <b>Module 3:</b> 6-Stage Opportunity Probability Engine
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>
                  <b>Module 4:</b> Multi-SKU Quote &amp; 18% GST Calculator
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>
                  <b>Module 5:</b> 2 Dynamic Reports + CSV Export
                </span>
              </li>
            </ul>
            <button
              type="button"
              onClick={onOpenPublish}
              className="w-full py-2 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white text-xs font-semibold transition cursor-pointer"
            >
              View Test Cases (TC-01 to TC-03) &amp; Hosting Guide
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
