import { IndianRupee, Scale, TrendingUp, Trophy } from 'lucide-react';
import { formatCompactINR, getStageProb } from '../data/seedData';
import type { Opportunity } from '../types/crm';

interface KpiStripProps {
  opportunities: Opportunity[];
}

export function KpiStrip({ opportunities }: KpiStripProps) {
  const activeOpps = opportunities.filter((o) => o.stage !== 'Closed Lost');
  const grossPipeline = activeOpps.reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const weightedForecast = activeOpps.reduce(
    (sum, o) => sum + (Number(o.amount || 0) * getStageProb(o.stage)) / 100,
    0
  );
  const wonOpps = opportunities.filter((o) => o.stage === 'Closed Won');
  const winRate =
    opportunities.length > 0 ? ((wonOpps.length / opportunities.length) * 100).toFixed(1) : '0.0';
  const avgDeal = activeOpps.length > 0 ? grossPipeline / activeOpps.length : 0;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white rounded-xl border border-sfBorder p-4 shadow-sm border-t-4 border-t-sfBlue">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Gross Pipeline
          </span>
          <span className="w-8 h-8 rounded-lg bg-sky-50 text-sfBlue flex items-center justify-center">
            <IndianRupee className="w-4 h-4" />
          </span>
        </div>
        <div className="text-2xl font-extrabold text-slate-900 mt-1">
          {formatCompactINR(grossPipeline)}
        </div>
        <div className="text-xs text-sfBlue font-medium mt-1">
          {activeOpps.length} Active Enterprise Deals
        </div>
      </div>

      <div className="bg-white rounded-xl border border-sfBorder p-4 shadow-sm border-t-4 border-t-sfSuccess">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Weighted Forecast
          </span>
          <span className="w-8 h-8 rounded-lg bg-emerald-50 text-sfSuccess flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </span>
        </div>
        <div className="text-2xl font-extrabold text-slate-900 mt-1">
          {formatCompactINR(weightedForecast)}
        </div>
        <div className="text-xs text-sfSuccess font-medium mt-1">
          Probability-Adjusted Revenue
        </div>
      </div>

      <div className="bg-white rounded-xl border border-sfBorder p-4 shadow-sm border-t-4 border-t-purple-600">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Overall Win Rate
          </span>
          <span className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
            <Trophy className="w-4 h-4" />
          </span>
        </div>
        <div className="text-2xl font-extrabold text-slate-900 mt-1">{winRate}%</div>
        <div className="text-xs text-purple-700 font-medium mt-1">
          {wonOpps.length} Closed Won / {opportunities.length} Total Deals
        </div>
      </div>

      <div className="bg-white rounded-xl border border-sfBorder p-4 shadow-sm border-t-4 border-t-amber-500">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Average Deal Size
          </span>
          <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Scale className="w-4 h-4" />
          </span>
        </div>
        <div className="text-2xl font-extrabold text-slate-900 mt-1">
          {formatCompactINR(avgDeal)}
        </div>
        <div className="text-xs text-amber-700 font-medium mt-1">
          Across 6 B2B Industry Sectors
        </div>
      </div>
    </section>
  );
}
