import {
  AlertTriangle,
  CheckCircle2,
  Crown,
  FileText,
  Globe,
  Mail,
  Printer,
  ShieldAlert,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  INDUSTRIES,
  LEAD_SOURCES,
  LOSS_REASONS,
  calculateQuoteTotals,
  formatINR,
  getStageProb,
} from '../data/seedData';
import type {
  Account,
  Contact,
  LeadRating,
  LeadStatus,
  Opportunity,
  Quote,
  StageName,
} from '../types/crm';

/* ==================== MODAL 1: NEW B2B LEAD ==================== */
export interface NewLeadPayload {
  name: string;
  company: string;
  role: string;
  email: string;
  phone: string;
  industry: string;
  source: string;
  budget: number;
  rating: LeadRating;
  status: LeadStatus;
  notes: string;
  shouldConvert: boolean;
}

export function NewLeadModal({
  isOpen,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: NewLeadPayload) => void;
}) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [industry, setIndustry] = useState('BFSI');
  const [source, setSource] = useState('Partner Referral');
  const [budget, setBudget] = useState(1800000);
  const [rating, setRating] = useState<LeadRating>('Hot');
  const [status, setStatus] = useState<LeadStatus>('Qualified');
  const [notes, setNotes] = useState('');
  const [submitAction, setSubmitAction] = useState<'save' | 'saveAndConvert'>('save');

  if (!isOpen) return null;

  const resetForm = () => {
    setName('');
    setCompany('');
    setRole('');
    setEmail('');
    setPhone('');
    setIndustry('BFSI');
    setSource('Partner Referral');
    setBudget(1800000);
    setRating('Hot');
    setStatus('Qualified');
    setNotes('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: name.trim(),
      company: company.trim(),
      role: role.trim(),
      email: email.trim(),
      phone: phone.trim() || '+91 98200 11000',
      industry,
      source,
      budget: Number(budget) || 1000000,
      rating,
      status,
      notes: notes.trim(),
      shouldConvert: submitAction === 'saveAndConvert',
    });
    resetForm();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-sfBorder max-w-xl w-full shadow-2xl overflow-hidden animate-fadeIn">
        <div className="bg-sfNavy text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-bold text-base flex items-center gap-2">
            <UserPlus className="w-4 h-4" /> New B2B Lead Capture
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lead Full Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Vikramaditya Joshi"
                className="w-full px-3 py-2 rounded-lg border border-sfBorder focus:outline-none focus:border-sfBlue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company / Organization *
              </label>
              <input
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., Godrej Consumer Products"
                className="w-full px-3 py-2 rounded-lg border border-sfBorder focus:outline-none focus:border-sfBlue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Designation / Role *
              </label>
              <input
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., VP – Digital Transformation"
                className="w-full px-3 py-2 rounded-lg border border-sfBorder focus:outline-none focus:border-sfBlue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Work Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="v.joshi@godrejcp.com"
                className="w-full px-3 py-2 rounded-lg border border-sfBorder focus:outline-none focus:border-sfBlue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98201 44310"
                className="w-full px-3 py-2 rounded-lg border border-sfBorder focus:outline-none focus:border-sfBlue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Industry Vertical *
              </label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-sfBorder bg-white focus:outline-none focus:border-sfBlue"
              >
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lead Source *
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-sfBorder bg-white focus:outline-none focus:border-sfBlue"
              >
                {LEAD_SOURCES.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Estimated Budget (₹ INR) *
              </label>
              <input
                type="number"
                min={100000}
                step={50000}
                required
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-sfBorder focus:outline-none focus:border-sfBlue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">BANT Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value as LeadRating)}
                className="w-full px-3 py-2 rounded-lg border border-sfBorder bg-white focus:outline-none focus:border-sfBlue"
              >
                <option value="Hot">🔥 Hot (BANT Verified)</option>
                <option value="Warm">☀️ Warm</option>
                <option value="Cold">❄️ Cold</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Initial Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
                className="w-full px-3 py-2 rounded-lg border border-sfBorder bg-white focus:outline-none focus:border-sfBlue"
              >
                <option value="Qualified">Qualified (Ready to Convert)</option>
                <option value="Working">Working</option>
                <option value="New">New</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Discovery &amp; Qualification Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Requirement summary..."
              className="w-full px-3 py-2 rounded-lg border border-sfBorder focus:outline-none focus:border-sfBlue"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-sfBorder">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-sfBorder text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={() => setSubmitAction('save')}
              className="px-4 py-2 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white font-semibold shadow-sm cursor-pointer"
            >
              Save Lead
            </button>
            <button
              type="submit"
              onClick={() => setSubmitAction('saveAndConvert')}
              className="px-4 py-2 rounded-lg bg-sfSuccess hover:bg-emerald-700 text-white font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" /> Save &amp; Convert
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ==================== MODAL 2: NEW OPPORTUNITY ==================== */
export function NewOpportunityModal({
  isOpen,
  accounts,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  accounts: Account[];
  onClose: () => void;
  onSubmit: (payload: { name: string; accountId: string; amount: number; stage: StageName }) => void;
}) {
  const [name, setName] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [amount, setAmount] = useState(2000000);
  const [stage, setStage] = useState<StageName>('Qualification');

  if (!isOpen) return null;

  const selectedAccId = accountId || accounts[0]?.id || '';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: name.trim(),
      accountId: selectedAccId,
      amount: Number(amount) || 1500000,
      stage,
    });
    setName('');
    setAmount(2000000);
    setStage('Qualification');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-sfBorder max-w-lg w-full shadow-2xl overflow-hidden animate-fadeIn">
        <div className="bg-sfNavy text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Crown className="w-4 h-4" /> Create Enterprise Opportunity
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Opportunity Deal Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Enterprise Sales Cloud + SAP Connector"
              className="w-full px-3 py-2 rounded-lg border border-sfBorder focus:outline-none focus:border-sfBlue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Linked Enterprise Account *
            </label>
            <select
              required
              value={selectedAccId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-sfBorder bg-white focus:outline-none focus:border-sfBlue"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id} — {a.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gross Deal Amount (₹) *
              </label>
              <input
                type="number"
                min={100000}
                step={50000}
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-sfBorder focus:outline-none focus:border-sfBlue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Initial Pipeline Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as StageName)}
                className="w-full px-3 py-2 rounded-lg border border-sfBorder bg-white focus:outline-none focus:border-sfBlue"
              >
                <option value="Qualification">Qualification (20%)</option>
                <option value="Needs Analysis">Needs Analysis (40%)</option>
                <option value="Proposal/Quote">Proposal/Quote (60%)</option>
                <option value="Negotiation">Negotiation (80%)</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-sfBorder">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-sfBorder text-slate-700 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white font-semibold cursor-pointer"
            >
              Create Deal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ==================== MODAL 3: ACCOUNT 360 VIEW ==================== */
export function Account360Modal({
  account,
  contacts,
  opportunities,
  quotes,
  onClose,
  onOpenQuoteForOpp,
}: {
  account: Account | null;
  contacts: Contact[];
  opportunities: Opportunity[];
  quotes: Quote[];
  onClose: () => void;
  onOpenQuoteForOpp: (oppId: string) => void;
}) {
  if (!account) return null;

  const accContacts = contacts.filter((c) => c.accountId === account.id);
  const accOpps = opportunities.filter((o) => o.accountId === account.id);
  const accQuotes = quotes.filter((q) => q.accountId === account.id);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-sfBorder max-w-3xl w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-fadeIn">
        <div className="bg-sfNavy text-white px-5 py-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
              {account.id} • {account.industry} • {account.tier} Tier
            </span>
            <h3 className="font-bold text-lg">{account.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-sfBorder rounded-xl p-4 bg-slate-50">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Linked Decision-Maker Contacts ({accContacts.length})
              </h4>
              {accContacts.map((c) => (
                <div key={c.id} className="bg-white p-3 rounded-lg border border-sfBorder mb-2">
                  <div className="font-bold text-slate-900">
                    {c.name} <span className="text-xs font-normal text-sfBlue">({c.id})</span>
                  </div>
                  <div className="text-xs text-slate-600">{c.role}</div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                    <Mail className="w-3 h-3" />
                    <span>
                      {c.email} • {c.phone}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="border border-sfBorder rounded-xl p-4 bg-slate-50">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Linked Commercial Quotes ({accQuotes.length})
              </h4>
              {accQuotes.length === 0 ? (
                <p className="text-xs text-slate-500">No quotes generated yet.</p>
              ) : (
                accQuotes.map((q) => {
                  const totals = calculateQuoteTotals(q.lines);
                  return (
                    <div
                      key={q.id}
                      className="bg-white p-3 rounded-lg border border-sfBorder mb-2 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-sfBlue">{q.id}</div>
                        <div className="text-xs text-slate-500">
                          Opp: {q.oppId} • Net Payable: <b>{formatINR(totals.netPayable)}</b>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenQuoteForOpp(q.oppId);
                        }}
                        className="px-2.5 py-1 rounded bg-sfBlue text-white text-xs font-semibold cursor-pointer"
                      >
                        Open
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Linked Enterprise Opportunities ({accOpps.length})
            </h4>
            <div className="border border-sfBorder rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-sfBorder text-slate-600">
                  <tr>
                    <th className="py-2 px-3">Opp ID</th>
                    <th className="py-2 px-3">Deal Name</th>
                    <th className="py-2 px-3">Stage</th>
                    <th className="py-2 px-3 text-right">Gross</th>
                    <th className="py-2 px-3 text-right">Weighted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sfBorder">
                  {accOpps.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 px-3 font-bold text-sfBlue">{o.id}</td>
                      <td className="py-2.5 px-3 font-semibold">{o.name}</td>
                      <td className="py-2.5 px-3">
                        {o.stage} ({getStageProb(o.stage)}%)
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold">
                        {formatINR(o.amount)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-sfSuccess">
                        {formatINR((o.amount * getStageProb(o.stage)) / 100)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== MODAL 4: CLOSED LOST GOVERNANCE ==================== */
export function ClosedLostModal({
  opportunity,
  onClose,
  onConfirm,
}: {
  opportunity: Opportunity | null;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState(LOSS_REASONS[0]);

  if (!opportunity) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-sfBorder max-w-md w-full shadow-2xl overflow-hidden animate-fadeIn">
        <div className="bg-sfDanger text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-bold text-base flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" /> Mandatory Win/Loss Governance
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-4 text-sm">
          <p className="text-slate-600">
            To maintain pipeline governance, you must log a structured <b>Loss Reason</b> before
            marking{' '}
            <span className="font-bold text-slate-900">
              {opportunity.id} ({opportunity.name})
            </span>{' '}
            as <b>Closed Lost (0%)</b>.
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Loss Reason *
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-sfBorder bg-white focus:outline-none focus:border-sfDanger"
            >
              {LOSS_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-sfBorder text-slate-700 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(reason)}
              className="px-4 py-2 rounded-lg bg-sfDanger hover:bg-red-700 text-white font-semibold cursor-pointer"
            >
              Confirm Closed Lost
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== MODAL 5: QUOTE REQUIRED GUARDRAIL ==================== */
export function QuoteGuardrailModal({
  opportunity,
  onClose,
  onGenerateQuote,
}: {
  opportunity: Opportunity | null;
  onClose: () => void;
  onGenerateQuote: () => void;
}) {
  if (!opportunity) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-sfBorder max-w-md w-full shadow-2xl overflow-hidden animate-fadeIn">
        <div className="bg-amber-600 text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-bold text-base flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Commercial Quote Required
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-4 text-sm">
          <p className="text-slate-600">
            Stage Transition Guardrail:{' '}
            <span className="font-bold text-slate-900">
              {opportunity.id} ({opportunity.name})
            </span>{' '}
            cannot be moved to <b>Closed Won (100%)</b> without an approved commercial quote.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-sfBorder text-slate-700 font-semibold cursor-pointer"
            >
              Dismiss
            </button>
            <button
              type="button"
              onClick={onGenerateQuote}
              className="px-4 py-2 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white font-semibold cursor-pointer"
            >
              Generate Quote Now →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== MODAL 6: PRINTABLE QUOTE PREVIEW ==================== */
export function QuotePreviewModal({
  isOpen,
  quote,
  opportunity,
  account,
  contact,
  onClose,
}: {
  isOpen: boolean;
  quote: Quote | null;
  opportunity: Opportunity | undefined;
  account: Account | undefined;
  contact: Contact | undefined;
  onClose: () => void;
}) {
  if (!isOpen || !quote) return null;

  const totals = calculateQuoteTotals(quote.lines);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-sfBorder max-w-3xl w-full shadow-2xl overflow-hidden max-h-[92vh] flex flex-col animate-fadeIn">
        <div className="bg-sfNavy text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-bold text-base flex items-center gap-2">
            <FileText className="w-4 h-4" /> Commercial Proposal Preview
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div id="printable-quote-area" className="p-6 overflow-y-auto space-y-5 text-sm">
          <div className="border-b-2 border-sfNavy pb-4 flex justify-between items-start gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-sfBlue">
                Orane Consulting • Enterprise CRM Practice
              </div>
              <h2 className="text-xl font-extrabold text-sfNavy mt-0.5">
                COMMERCIAL PROPOSAL &amp; PRICE QUOTE
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Quote Ref: <b>{quote.id}</b> • Opportunity: <b>{opportunity?.id || quote.oppId}</b>{' '}
                • Date: {quote.createdDate}
              </p>
            </div>
            <div className="text-right text-xs">
              <div className="font-bold text-slate-900">Prepared By: Devesh Gupta</div>
              <div className="text-slate-500">ERP ID: 0251mMBA289</div>
              <div className="text-slate-500">Orane SalesCloud AI</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-sfBorder text-xs">
            <div>
              <span className="font-bold text-slate-400 uppercase">Client Organization</span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">
                {account?.name || 'Enterprise Client'}
              </div>
              <div className="text-slate-600">Sector: {account?.industry || 'Enterprise'}</div>
            </div>
            <div>
              <span className="font-bold text-slate-400 uppercase">Primary Stakeholder</span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">
                {contact?.name || 'Decision Maker'}
              </div>
              <div className="text-slate-600">
                {contact?.role || ''} {contact?.email ? `• ${contact.email}` : ''}
              </div>
            </div>
          </div>

          <table className="w-full text-left border-collapse text-xs border border-sfBorder">
            <thead className="bg-sfNavy text-white">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Enterprise Solution / Consulting SKU</th>
                <th className="py-2.5 px-3 text-center">Qty</th>
                <th className="py-2.5 px-3 text-right">Unit Price</th>
                <th className="py-2.5 px-3 text-center">Disc %</th>
                <th className="py-2.5 px-3 text-right">Net Total (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sfBorder">
              {quote.lines.map((l, i) => {
                const net = l.qty * l.unitPrice * (1 - l.discountPct / 100);
                return (
                  <tr key={`${quote.id}-prev-${i}`}>
                    <td className="py-2.5 px-3">{i + 1}</td>
                    <td className="py-2.5 px-3 font-semibold">{l.sku}</td>
                    <td className="py-2.5 px-3 text-center">{l.qty}</td>
                    <td className="py-2.5 px-3 text-right">{formatINR(l.unitPrice)}</td>
                    <td className="py-2.5 px-3 text-center text-emerald-700 font-bold">
                      {l.discountPct}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold">{formatINR(net)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-72 space-y-1.5 text-xs border border-sfBorder rounded-xl p-4 bg-slate-50">
              <div className="flex justify-between">
                <span>Gross List Subtotal:</span>
                <span className="font-semibold">{formatINR(totals.grossSubtotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Negotiated Discount:</span>
                <span className="font-semibold">- {formatINR(totals.totalDiscount)}</span>
              </div>
              <div className="flex justify-between border-t border-sfBorder pt-1.5">
                <span>Net Taxable Value:</span>
                <span className="font-bold">{formatINR(totals.taxableValue)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%):</span>
                <span className="font-semibold">+ {formatINR(totals.gstAmount)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-sfNavy border-t-2 border-sfNavy pt-2 mt-1">
                <span>Final Payable Total:</span>
                <span>{formatINR(totals.netPayable)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== MODAL 7: PUBLISH & TEST CASES ==================== */
export function PublishModal({
  isOpen,
  onClose,
  onRunTC01,
  onRunTC02,
  onRunTC03,
}: {
  isOpen: boolean;
  onClose: () => void;
  onRunTC01: () => void;
  onRunTC02: () => void;
  onRunTC03: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-sfBorder max-w-3xl w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-fadeIn">
        <div className="bg-sfNavy text-white px-5 py-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Individual Assignment 2 • Submission &amp; Hosting
            </span>
            <h3 className="font-bold text-lg">
              How to Publish Your Prototype Link &amp; Execute Test Cases
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto space-y-5 text-sm">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-2">
            <h4 className="font-bold text-emerald-950 flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-600" /> 3 Ways to Get an Accessible Published
              Link for Question 5(e)
            </h4>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-emerald-900">
              <li>
                <b>Option A — Share / Deploy App:</b> Use the top-right <b>Share / Deploy App</b>{' '}
                button to generate your live public link.
              </li>
              <li>
                <b>Option B — Instant Zero-Login Drag &amp; Drop (Netlify Drop / Tiiny.host):</b>{' '}
                Upload your built bundle onto <b>app.netlify.com/drop</b> to get an instant
                permanent HTTPS link in 10 seconds.
              </li>
              <li>
                <b>Option C — GitHub Pages:</b> Push the project to a public GitHub repository and
                enable <i>Settings → Pages</i>.
              </li>
            </ol>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sfBlue" /> Interactive Verification of Test Cases
              (TC-01 to TC-03)
            </h4>
            <div className="border border-sfBorder rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-sfBorder text-slate-600 uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Test Case</th>
                    <th className="py-2.5 px-3">Scenario &amp; Expected Output</th>
                    <th className="py-2.5 px-3 text-right">Quick Run</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sfBorder">
                  <tr>
                    <td className="py-3 px-3 font-bold text-sfNavy">
                      TC-01
                      <br />
                      <span className="font-normal text-slate-500">Lead Conversion</span>
                    </td>
                    <td className="py-3 px-3">
                      Convert <b>LD-2026-021 (Bharat Agro &amp; Foods Ltd, ₹24L)</b> → Spawns
                      ACC-021, CON-021, OPP-2026-021 (20% = ₹4.8L) and locks Lead against
                      duplicates.
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={onRunTC01}
                        className="px-2.5 py-1.5 rounded-lg bg-sfBlue text-white font-semibold hover:bg-sfBlueHover cursor-pointer whitespace-nowrap"
                      >
                        Test TC-01
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-sfNavy">
                      TC-02
                      <br />
                      <span className="font-normal text-slate-500">Quote CPQ Math</span>
                    </td>
                    <td className="py-3 px-3">
                      Open <b>QT-2026-021</b> → Verify Gross ₹24,00,000, multi-SKU discounts, and
                      automated 18% GST calculation with Net Payable summary.
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={onRunTC02}
                        className="px-2.5 py-1.5 rounded-lg bg-sfBlue text-white font-semibold hover:bg-sfBlueHover cursor-pointer whitespace-nowrap"
                      >
                        Test TC-02
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-sfNavy">
                      TC-03
                      <br />
                      <span className="font-normal text-slate-500">Dynamic Reports</span>
                    </td>
                    <td className="py-3 px-3">
                      Verify live KPI cards, Stage Forecast bars, and Industry Win-Rate bars update
                      instantaneously when deals close.
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={onRunTC03}
                        className="px-2.5 py-1.5 rounded-lg bg-sfBlue text-white font-semibold hover:bg-sfBlueHover cursor-pointer whitespace-nowrap"
                      >
                        Test TC-03
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== MODAL 8: CONFIRM RESET DEMO ==================== */
export function ResetModal({
  isOpen,
  onClose,
  onConfirm,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-sfBorder max-w-md w-full shadow-2xl overflow-hidden animate-fadeIn">
        <div className="bg-sfNavy text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-bold text-base">Reset Synthetic Dataset?</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-4 text-sm">
          <p className="text-slate-600">
            This will restore all <b>24 pre-loaded synthetic Indian B2B records</b> (including
            benchmark Lead <b>LD-2026-021</b> in Qualified state) and 15 itemized commercial quotes.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-sfBorder text-slate-700 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="px-4 py-2 rounded-lg bg-sfBlue hover:bg-sfBlueHover text-white font-semibold cursor-pointer"
            >
              Restore Default Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
