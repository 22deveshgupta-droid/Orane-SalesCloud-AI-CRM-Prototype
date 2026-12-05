import { Download, Target } from 'lucide-react';
import { useState } from 'react';
import {
  INDUSTRIES,
  LEAD_SOURCES,
  STAGE_CONFIG,
  formatCompactINR,
  formatINR,
} from '../data/seedData';
import type { Opportunity } from '../types/crm';

interface ReportsTabProps {
  opportunities: Opportunity[];
  onExportCSV: () => void;
}

const SECTOR_COLORS = [
  'bg-sfNavy',
  'bg-sfSuccess',
  'bg-sfBlue',
  'bg-purple-600',
  'bg-amber-500',
  'bg-teal-600',
];

export function ReportsTab({ opportunities, onExportCSV }: ReportsTabProps) {
  const [sectorFilter, setSectorFilter] = useState('ALL');

  const filteredOpps =
    sectorFilter === 'ALL'
      ? opportunities
      : opportunities.filter((o) => o.industry === sectorFilter);

  // Report 1: Gross vs. Weighted Pipeline by Stage
  const activeStages = STAGE_CONFIG.filter((s) => s.name !== 'Closed Lost');
  const stageRows = activeStages.map((st) => {
    const stageOpps = filteredOpps.filter((o) => o.stage === st.name);
    const gross = stageOpps.reduce((s, o) => s + Number(o.amount), 0);
    const weighted = gross * (st.prob / 100);
    return { name: st.name, prob: st.prob, count: stageOpps.length, gross, weighted };
  });
  const maxStageGross = Math.max(...stageRows.map((r) => r.gross), 1);

  // Report 2: Realized Revenue & Win Rate by Industry Vertical
  const sectorRows = INDUSTRIES.map((sec, idx) => {
    const secOpps = opportunities.filter((o) => o.industry === sec);
    const wonOpps = secOpps.filter((o) => o.stage === 'Closed Won');
    const wonRev = wonOpps.reduce((s, o) => s + Number(o.amount), 0);
    const winRate = secOpps.length > 0 ? Math.round((wonOpps.length / secOpps.length) * 100) : 0;
    return {
      sector: sec,
      total: secOpps.length,
      won: wonOpps.length,
      winRate,
      wonRev,
      color: SECTOR_COLORS[idx % SECTOR_COLORS.length],
    };
  });
  const maxSecRev = Math.max(...sectorRows.map((r) => r.wonRev), 1);

  return (
    <section className="space-y-5">
      <div className="bg-white rounded-xl border border-sfBorder p-4 sm:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-sfBlue">
            Module 5 • Real-Time Decision Intelligence
          </span>
          <h1 className="text-xl font-bold text-slate-900">
            Dynamic Sales Forecast &amp; Sector Performance Reports
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live analytical engine synchronized with CRM pipeline transactions. Filter by sector or
            export executive CSV data.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-sfBorder text-sm bg-slate-50 font-medium focus:outline-none focus:border-sfBlue"
          >
            <option value="ALL">Industry Filter: All Sectors</option>
            {INDUSTRIES.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onExportCSV}
            className="px-3.5 py-2 rounded-lg bg-sfNavy hover:bg-sfNavyDark text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-sm transition cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV Report
          </button>
        </div>
      </div>

      {/* Two Dynamic Business Reports Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* DYNAMIC REPORT 1 */}
        <div className="bg-white rounded-xl border border-sfBorder p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sfBlue">
                Dynamic Report 1
              </span>
              <h2 className="font-bold text-slate-900 text-base">
                Gross vs. Weighted Pipeline by Stage
              </h2>
              <p className="text-xs text-slate-500">
                Compares unadjusted pipeline against probability-adjusted expected revenue.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold shrink-0">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-sky-300 inline-block" /> Gross
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-sfBlue inline-block" /> Weighted
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {stageRows.map((r) => {
              const grossPct = Math.round((r.gross / maxStageGross) * 100);
              const weightPct = Math.round((r.weighted / maxStageGross) * 100);
              return (
                <div key={r.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-700">
                      {r.name} <span className="font-normal text-slate-400">({r.prob}%)</span>
                    </span>
                    <span className="font-semibold text-slate-900">
                      {formatCompactINR(r.gross)}{' '}
                      <span className="text-sfBlue font-bold">
                        / Wtd: {formatCompactINR(r.weighted)}
                      </span>
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-sky-300 h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${grossPct}%` }}
                      />
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-sfBlue h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${weightPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="overflow-x-auto border-t border-sfBorder pt-3">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-500 uppercase border-b border-sfBorder">
                  <th className="py-2">Stage</th>
                  <th className="py-2 text-center">Deals</th>
                  <th className="py-2 text-center">Prob.</th>
                  <th className="py-2 text-right">Gross Pipeline</th>
                  <th className="py-2 text-right">Weighted Forecast</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stageRows.map((r) => (
                  <tr key={r.name}>
                    <td className="py-2 font-semibold text-slate-800">{r.name}</td>
                    <td className="py-2 text-center">{r.count}</td>
                    <td className="py-2 text-center text-slate-500">{r.prob}%</td>
                    <td className="py-2 text-right font-semibold">{formatINR(r.gross)}</td>
                    <td className="py-2 text-right font-bold text-sfBlue">
                      {formatINR(r.weighted)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* DYNAMIC REPORT 2 */}
        <div className="bg-white rounded-xl border border-sfBorder p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sfSuccess">
                Dynamic Report 2
              </span>
              <h2 className="font-bold text-slate-900 text-base">
                Realized Revenue &amp; Win Rate by Industry
              </h2>
              <p className="text-xs text-slate-500">
                Evaluates Closed Won revenue realization and deal conversion efficiency across
                sectors.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-sfSuccess border border-emerald-200 shrink-0">
              Live Sync
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {sectorRows.map((r) => {
              const barPct = Math.round((r.wonRev / maxSecRev) * 100);
              return (
                <div key={r.sector} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-700">{r.sector}</span>
                    <span className="font-bold text-sfSuccess">
                      {formatCompactINR(r.wonRev)}{' '}
                      <span className="text-slate-500 font-semibold">
                        ({r.winRate}% Win Rate)
                      </span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className={`${r.color} h-3 rounded-full transition-all duration-500`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="overflow-x-auto border-t border-sfBorder pt-3">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-500 uppercase border-b border-sfBorder">
                  <th className="py-2">Industry Vertical</th>
                  <th className="py-2 text-center">Total Deals</th>
                  <th className="py-2 text-center">Won</th>
                  <th className="py-2 text-center">Win Rate</th>
                  <th className="py-2 text-right">Closed Won Rev.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sectorRows.map((r) => (
                  <tr key={r.sector}>
                    <td className="py-2 font-semibold text-slate-800">{r.sector}</td>
                    <td className="py-2 text-center">{r.total}</td>
                    <td className="py-2 text-center font-semibold text-sfSuccess">{r.won}</td>
                    <td className="py-2 text-center">{r.winRate}%</td>
                    <td className="py-2 text-right font-bold text-sfSuccess">
                      {formatINR(r.wonRev)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Lead Source Conversion Attribution Summary */}
      <div className="bg-white rounded-xl border border-sfBorder p-5 shadow-sm">
        <h3 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
          <Target className="w-4 h-4 text-sfBlue" /> Marketing Attribution: Pipeline &amp; Win
          Performance by Lead Source
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LEAD_SOURCES.map((src) => {
            const srcOpps = opportunities.filter((o) => o.source === src);
            const srcWon = srcOpps.filter((o) => o.stage === 'Closed Won');
            const rev = srcWon.reduce((s, o) => s + Number(o.amount), 0);
            const rate =
              srcOpps.length > 0 ? Math.round((srcWon.length / srcOpps.length) * 100) : 0;
            return (
              <div
                key={src}
                className="p-3.5 rounded-xl border border-sfBorder bg-slate-50/70"
              >
                <div className="text-xs font-bold text-slate-500">{src}</div>
                <div className="text-lg font-extrabold text-sfNavy mt-1">
                  {formatCompactINR(rev)}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  {srcWon.length}/{srcOpps.length} Won •{' '}
                  <b className="text-sfSuccess">{rate}% Conversion</b>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
