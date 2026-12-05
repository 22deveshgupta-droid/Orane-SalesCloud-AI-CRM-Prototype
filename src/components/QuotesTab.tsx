import { FileDown, Plus, Save, Trash2 } from 'lucide-react';
import {
  SKU_CATALOG,
  calculateQuoteTotals,
  formatCompactINR,
  formatINR,
} from '../data/seedData';
import type { Account, Contact, Opportunity, Quote, QuoteLine } from '../types/crm';

interface QuotesTabProps {
  opportunities: Opportunity[];
  accounts: Account[];
  contacts: Contact[];
  quotes: Quote[];
  draftQuote: Quote | null;
  onSelectOpportunity: (oppId: string) => void;
  onUpdateLine: (idx: number, field: keyof QuoteLine, value: string | number) => void;
  onAddLine: () => void;
  onRemoveLine: (idx: number) => void;
  onSaveQuote: () => void;
  onOpenPreview: () => void;
}

export function QuotesTab({
  opportunities,
  accounts,
  contacts,
  quotes,
  draftQuote,
  onSelectOpportunity,
  onUpdateLine,
  onAddLine,
  onRemoveLine,
  onSaveQuote,
  onOpenPreview,
}: QuotesTabProps) {
  if (!draftQuote) return null;

  const opp = opportunities.find((o) => o.id === draftQuote.oppId);
  const acc = accounts.find((a) => a.id === draftQuote.accountId);
  const con = contacts.find((c) => c.accountId === acc?.id);
  const totals = calculateQuoteTotals(draftQuote.lines);

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-xl border border-sfBorder p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-sfBlue">
            Module 4 • Commercial Proposal &amp; CPQ Calculator
          </span>
          <h1 className="text-xl font-bold text-slate-900">
            Automated Commercial Quote &amp; Pricing Builder
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure enterprise software &amp; consulting SKUs, apply negotiated discounts,
            auto-compute 18% GST, and generate client proposals.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-semibold text-slate-600">Select Opportunity:</label>
          <select
            value={draftQuote.oppId}
            onChange={(e) => onSelectOpportunity(e.target.value)}
            className="px-3 py-2 rounded-lg border border-sfBorder text-sm font-semibold text-sfNavy bg-slate-50 focus:outline-none focus:border-sfBlue"
          >
            {opportunities.map((o) => {
              const oAcc = accounts.find((a) => a.id === o.accountId);
              return (
                <option key={o.id} value={o.id}>
                  {o.id} — {oAcc ? oAcc.name : o.name} ({formatCompactINR(o.amount)})
                </option>
              );
            })}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Cols: Line-Item Builder */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-sfBorder shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-sfBorder bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-sfBlue uppercase">
                Quote #{draftQuote.id} • Linked Opp: {opp?.id || draftQuote.oppId}
              </span>
              <h2 className="font-bold text-slate-900 text-base">
                {acc?.name || 'Enterprise Client'} — Commercial Proposal Line Items
              </h2>
            </div>
            <button
              type="button"
              onClick={onAddLine}
              className="px-3 py-1.5 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add SKU Line
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wider border-b border-sfBorder">
                  <th className="py-2.5 px-4">Enterprise SKU / Consulting Package</th>
                  <th className="py-2.5 px-3 w-20 text-center">Qty</th>
                  <th className="py-2.5 px-3 w-32 text-right">Unit Price (₹)</th>
                  <th className="py-2.5 px-3 w-24 text-center">Disc %</th>
                  <th className="py-2.5 px-4 text-right">Net Line Total</th>
                  <th className="py-2.5 px-3 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-sfBorder">
                {draftQuote.lines.map((line, idx) => {
                  const lineNet = line.qty * line.unitPrice * (1 - line.discountPct / 100);
                  return (
                    <tr key={`${draftQuote.id}-line-${idx}`}>
                      <td className="py-2.5 px-4">
                        <select
                          value={line.sku}
                          onChange={(e) => onUpdateLine(idx, 'sku', e.target.value)}
                          className="w-full px-2 py-1.5 rounded border border-sfBorder text-xs font-medium bg-white"
                        >
                          {SKU_CATALOG.map((item) => (
                            <option key={item.sku} value={item.sku}>
                              {item.sku}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          min={1}
                          value={line.qty}
                          onChange={(e) => onUpdateLine(idx, 'qty', Number(e.target.value) || 0)}
                          className="w-16 px-2 py-1 rounded border border-sfBorder text-center text-xs font-semibold"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          value={line.unitPrice}
                          onChange={(e) =>
                            onUpdateLine(idx, 'unitPrice', Number(e.target.value) || 0)
                          }
                          className="w-28 px-2 py-1 rounded border border-sfBorder text-right text-xs font-semibold"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          min={0}
                          max={50}
                          value={line.discountPct}
                          onChange={(e) =>
                            onUpdateLine(idx, 'discountPct', Number(e.target.value) || 0)
                          }
                          className="w-16 px-2 py-1 rounded border border-sfBorder text-center text-xs font-semibold text-emerald-700"
                        />
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                        {formatINR(lineNet)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => onRemoveLine(idx)}
                          title="Remove Line"
                          className="text-slate-400 hover:text-sfDanger cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Saved Commercial Quotes Repository Strip */}
          <div className="p-4 border-t border-sfBorder bg-slate-50">
            <div className="text-xs font-bold text-slate-600 mb-2">
              Saved Commercial Quotes Repository ({quotes.length} Quotes):
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {quotes.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onSelectOpportunity(q.oppId)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                    q.id === draftQuote.id
                      ? 'bg-sfNavy text-white border-sfNavy'
                      : 'bg-white text-slate-700 border-sfBorder hover:border-sfBlue'
                  }`}
                >
                  {q.id} ({q.oppId})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Automated Financial Summary & Proposal Generator */}
        <div className="bg-white rounded-xl border border-sfBorder p-5 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="border-b border-sfBorder pb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Financial Pricing Summary
              </span>
              <h3 className="font-bold text-slate-900 text-base mt-0.5">
                {acc?.name || 'Enterprise Client'}
              </h3>
              <p className="text-xs text-slate-500">
                Prepared For: {con?.name || 'Decision Maker'} {con?.role ? `(${con.role})` : ''}
              </p>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Gross List Subtotal:</span>
                <span className="font-semibold text-slate-900">
                  {formatINR(totals.grossSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Applied Volume Discount:</span>
                <span className="font-semibold">- {formatINR(totals.totalDiscount)}</span>
              </div>
              <div className="flex justify-between text-slate-600 border-t border-dashed border-sfBorder pt-2">
                <span>Net Taxable Value:</span>
                <span className="font-semibold text-slate-900">
                  {formatINR(totals.taxableValue)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (18%):</span>
                <span className="font-semibold text-slate-900">
                  + {formatINR(totals.gstAmount)}
                </span>
              </div>
              <div className="flex justify-between items-center bg-sky-50 border border-sky-200 rounded-xl p-3 mt-3">
                <span className="font-bold text-sfNavy">Net Payable Quote:</span>
                <span className="text-lg font-extrabold text-sfBlue">
                  {formatINR(totals.netPayable)}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={onSaveQuote}
              className="w-full py-2.5 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white text-sm font-semibold shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Save className="w-4 h-4" /> Save &amp; Link Quote to Opportunity
            </button>
            <button
              type="button"
              onClick={onOpenPreview}
              className="w-full py-2.5 rounded-lg bg-sfSuccess hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <FileDown className="w-4 h-4" /> Preview / Print Commercial Proposal
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
