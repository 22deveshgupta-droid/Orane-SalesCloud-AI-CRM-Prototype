import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AccountsTab } from './components/AccountsTab';
import { Header } from './components/Header';
import { HomeTab } from './components/HomeTab';
import { KpiStrip } from './components/KpiStrip';
import { LeadsTab } from './components/LeadsTab';
import {
  Account360Modal,
  ClosedLostModal,
  NewLeadModal,
  NewOpportunityModal,
  PublishModal,
  QuoteGuardrailModal,
  QuotePreviewModal,
  ResetModal,
  type NewLeadPayload,
} from './components/Modals';
import { OpportunitiesTab } from './components/OpportunitiesTab';
import { QuotesTab } from './components/QuotesTab';
import { ReportsTab } from './components/ReportsTab';
import {
  SKU_CATALOG,
  STORAGE_KEY,
  buildInitialSeedState,
  calculateQuoteTotals,
  createDefaultDraftQuote,
  formatINR,
  getStageProb,
} from './data/seedData';
import type {
  CRMState,
  Lead,
  Opportunity,
  Quote,
  QuoteLine,
  StageName,
  TabName,
  ToastItem,
  ToastType,
} from './types/crm';

function loadInitialState(): CRMState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CRMState;
      if (parsed && Array.isArray(parsed.leads) && Array.isArray(parsed.accounts)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Resetting corrupted CRM state:', err);
  }
  return buildInitialSeedState();
}

export default function App() {
  const [state, setState] = useState<CRMState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [globalSearch, setGlobalSearch] = useState('');

  // Leads tab filter states (controlled so global search & benchmark jump can update them)
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState('ALL');
  const [leadRatingFilter, setLeadRatingFilter] = useState('ALL');
  const [newlyAddedLeadId, setNewlyAddedLeadId] = useState<string | null>(null);

  // Active Quote draft in Module 4
  const [draftQuote, setDraftQuote] = useState<Quote | null>(() => {
    const initial = loadInitialState();
    const opp =
      initial.opportunities.find((o) => o.id === initial.selectedQuoteOppId) ||
      initial.opportunities[0];
    if (!opp) return null;
    const existing = initial.quotes.find((q) => q.oppId === opp.id);
    return existing ? structuredClone(existing) : createDefaultDraftQuote(opp);
  });

  // Modals state
  const [isNewLeadOpen, setIsNewLeadOpen] = useState(false);
  const [isNewOppOpen, setIsNewOppOpen] = useState(false);
  const [account360Id, setAccount360Id] = useState<string | null>(null);
  const [pendingClosedLostOppId, setPendingClosedLostOppId] = useState<string | null>(null);
  const [pendingGuardrailOppId, setPendingGuardrailOppId] = useState<string | null>(null);
  const [isQuotePreviewOpen, setIsQuotePreviewOpen] = useState(false);
  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  // Persist CRM state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Unable to persist CRM state:', err);
    }
  }, [state]);

  const makeLog = (text: string, type: ToastType = 'info') => ({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    text,
    type,
  });

  const handleGlobalSearch = (val: string) => {
    setGlobalSearch(val);
    if (val.trim()) {
      setActiveTab('leads');
      setLeadSearch(val);
    }
  };

  const loadQuoteForOpportunity = useCallback(
    (oppId: string, stateSnapshot?: CRMState) => {
      const current = stateSnapshot || state;
      const opp = current.opportunities.find((o) => o.id === oppId) || current.opportunities[0];
      if (!opp) return;
      const existing = current.quotes.find((q) => q.oppId === opp.id);
      setDraftQuote(existing ? structuredClone(existing) : createDefaultDraftQuote(opp));
      setState((prev) => ({ ...prev, selectedQuoteOppId: opp.id }));
    },
    [state]
  );

  const openQuoteForOpp = useCallback(
    (oppId: string) => {
      setActiveTab('quotes');
      loadQuoteForOpportunity(oppId);
    },
    [loadQuoteForOpportunity]
  );

  // Convert Lead (Idempotent)
  const convertLeadInState = (prev: CRMState, leadId: string): { next: CRMState; result: 'converted' | 'already' | 'missing'; accId?: string; conId?: string; oppId?: string; lead?: Lead } => {
    const lead = prev.leads.find((l) => l.id === leadId);
    if (!lead) return { next: prev, result: 'missing' };
    if (lead.isConverted) return { next: prev, result: 'already', lead };

    const suffix = lead.id.split('-')[2] || String(prev.accounts.length + 1).padStart(3, '0');
    const accId = 'ACC-' + suffix;
    const conId = 'CON-' + suffix;
    const oppId = 'OPP-2026-' + suffix;

    const newAcc = {
      id: accId,
      name: lead.company,
      industry: lead.industry,
      tier: (lead.budget >= 2000000 ? 'Enterprise' : 'Growth') as 'Enterprise' | 'Growth',
      primaryContactId: conId,
    };

    const newCon = {
      id: conId,
      accountId: accId,
      name: lead.name,
      role: lead.role,
      email: lead.email,
      phone: lead.phone,
    };

    const newOpp: Opportunity = {
      id: oppId,
      name: `${lead.company.split(' ')[0]} CRM-ERP Analytics Suite`,
      accountId: accId,
      contactId: conId,
      industry: lead.industry,
      source: lead.source,
      stage: 'Qualification',
      amount: lead.budget,
      lossReason: '',
      closeDate: '2026-12-30',
    };

    const updatedLeads = prev.leads.map((l) =>
      l.id === leadId
        ? {
            ...l,
            status: 'Converted' as const,
            isConverted: true,
            convertedAccountId: accId,
            convertedOppId: oppId,
          }
        : l
    );

    const logEntry = makeLog(
      `Converted ${lead.id} (${lead.company}) → Spawned ${accId}, ${conId}, and ${oppId} (Qualification 20% = ${formatINR(lead.budget * 0.2)}).`,
      'success'
    );

    return {
      result: 'converted',
      accId,
      conId,
      oppId,
      lead,
      next: {
        ...prev,
        leads: updatedLeads,
        accounts: [newAcc, ...prev.accounts],
        contacts: [newCon, ...prev.contacts],
        opportunities: [newOpp, ...prev.opportunities],
        selectedPathOppId: oppId,
        logs: [logEntry, ...prev.logs].slice(0, 25),
      },
    };
  };

  const handleConvertLead = (leadId: string) => {
    const { next, result, accId, conId, oppId, lead } = convertLeadInState(state, leadId);
    if (result === 'already' && lead) {
      showToast(
        `Idempotent Guard: ${lead.id} is already converted (${lead.convertedAccountId}).`,
        'warning'
      );
      return;
    }
    if (result === 'converted' && lead) {
      setState(next);
      showToast(
        `Converted ${lead.id} into ${accId}, ${conId}, and ${oppId}! Lead locked against duplicate clicks.`,
        'success'
      );
    }
  };

  const handleCreateLead = (payload: NewLeadPayload) => {
    const existingNums = state.leads.map((l) => parseInt(l.id.split('-')[2] || '0', 10) || 0);
    const maxNum = existingNums.length > 0 ? Math.max(...existingNums) : 26;
    const nextNum = String(maxNum + 1).padStart(3, '0');

    const newLead: Lead = {
      id: 'LD-2026-' + nextNum,
      name: payload.name,
      company: payload.company,
      role: payload.role,
      email: payload.email,
      phone: payload.phone,
      industry: payload.industry,
      source: payload.source,
      budget: payload.budget,
      rating: payload.rating,
      status: payload.status,
      isConverted: false,
      convertedAccountId: null,
      convertedOppId: null,
      notes: payload.notes,
    };

    const withNewLead: CRMState = {
      ...state,
      leads: [newLead, ...state.leads],
      logs: [
        makeLog(`Created new B2B Lead ${newLead.id} (${newLead.company}, ${formatINR(newLead.budget)}).`, 'info'),
        ...state.logs,
      ].slice(0, 25),
    };

    setNewlyAddedLeadId(newLead.id);
    setLeadSearch('');
    setLeadStatusFilter('ALL');
    setLeadRatingFilter('ALL');
    setGlobalSearch('');
    setIsNewLeadOpen(false);
    setActiveTab('leads');

    if (payload.shouldConvert) {
      const converted = convertLeadInState(withNewLead, newLead.id);
      setState(converted.next);
      showToast(
        `Created & converted ${newLead.id} into ${converted.accId}, ${converted.conId}, and ${converted.oppId}!`,
        'success'
      );
    } else {
      setState(withNewLead);
      showToast(
        `New Lead ${newLead.id} (${newLead.company}) added to top of Leads directory! Total Leads: ${withNewLead.leads.length}.`,
        'success'
      );
    }
  };

  const handleCreateOpportunity = (payload: {
    name: string;
    accountId: string;
    amount: number;
    stage: StageName;
  }) => {
    const acc = state.accounts.find((a) => a.id === payload.accountId);
    const existingNums = state.opportunities.map(
      (o) => parseInt(o.id.split('-')[2] || '0', 10) || 0
    );
    const maxNum = existingNums.length > 0 ? Math.max(...existingNums) : 24;
    const nextNum = String(maxNum + 1).padStart(3, '0');

    const newOpp: Opportunity = {
      id: 'OPP-2026-' + nextNum,
      name: payload.name,
      accountId: payload.accountId,
      contactId: acc ? acc.primaryContactId : '',
      industry: acc ? acc.industry : 'IT & SaaS',
      source: 'Partner Referral',
      stage: payload.stage,
      amount: payload.amount,
      lossReason: '',
      closeDate: '2026-12-31',
    };

    setState((prev) => ({
      ...prev,
      opportunities: [newOpp, ...prev.opportunities],
      selectedPathOppId: newOpp.id,
      logs: [
        makeLog(`Created Opportunity ${newOpp.id} (${newOpp.name}, ${formatINR(newOpp.amount)}).`, 'info'),
        ...prev.logs,
      ].slice(0, 25),
    }));
    setIsNewOppOpen(false);
    showToast(`Opportunity ${newOpp.id} added to pipeline!`, 'success');
  };

  const handleChangeOpportunityStage = (oppId: string, newStage: StageName) => {
    const opp = state.opportunities.find((o) => o.id === oppId);
    if (!opp || opp.stage === newStage) return;

    // Guardrail 1: Closed Won requires a linked Commercial Quote
    if (newStage === 'Closed Won') {
      const hasQuote = state.quotes.some((q) => q.oppId === oppId);
      if (!hasQuote) {
        setPendingGuardrailOppId(oppId);
        return;
      }
    }

    // Guardrail 2: Closed Lost requires a mandatory Loss Reason
    if (newStage === 'Closed Lost') {
      setPendingClosedLostOppId(oppId);
      return;
    }

    const prob = getStageProb(newStage);
    setState((prev) => ({
      ...prev,
      selectedPathOppId: oppId,
      opportunities: prev.opportunities.map((o) =>
        o.id === oppId ? { ...o, stage: newStage, lossReason: '' } : o
      ),
      logs: [
        makeLog(
          `Updated ${opp.id} to stage "${newStage}" (${prob}% prob → Weighted ${formatINR((opp.amount * prob) / 100)}).`,
          newStage === 'Closed Won' ? 'success' : 'info'
        ),
        ...prev.logs,
      ].slice(0, 25),
    }));
    showToast(`${opp.id} moved to ${newStage} (${prob}% probability). Reports updated!`, 'success');
  };

  const handleConfirmClosedLost = (reason: string) => {
    if (!pendingClosedLostOppId) return;
    const opp = state.opportunities.find((o) => o.id === pendingClosedLostOppId);
    if (opp) {
      setState((prev) => ({
        ...prev,
        selectedPathOppId: opp.id,
        opportunities: prev.opportunities.map((o) =>
          o.id === opp.id ? { ...o, stage: 'Closed Lost', lossReason: reason } : o
        ),
        logs: [
          makeLog(`Marked ${opp.id} as Closed Lost (Reason: ${reason}).`, 'warning'),
          ...prev.logs,
        ].slice(0, 25),
      }));
      showToast(`${opp.id} marked Closed Lost with governance reason: ${reason}.`, 'warning');
    }
    setPendingClosedLostOppId(null);
  };

  const handleUpdateQuoteLine = (idx: number, field: keyof QuoteLine, value: string | number) => {
    setDraftQuote((prev) => {
      if (!prev) return prev;
      const updatedLines = prev.lines.map((line, i) => {
        if (i !== idx) return line;
        if (field === 'sku') {
          const skuStr = String(value);
          const catalogItem = SKU_CATALOG.find((s) => s.sku === skuStr);
          return {
            ...line,
            sku: skuStr,
            unitPrice: catalogItem ? catalogItem.price : line.unitPrice,
          };
        }
        return { ...line, [field]: Number(value) || 0 };
      });
      return { ...prev, lines: updatedLines };
    });
  };

  const handleAddQuoteLine = () => {
    setDraftQuote((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        lines: [
          ...prev.lines,
          {
            sku: 'Einstein AI Revenue Forecasting & Analytics Add-On',
            qty: 1,
            unitPrice: 360000,
            discountPct: 5,
          },
        ],
      };
    });
  };

  const handleRemoveQuoteLine = (idx: number) => {
    if (!draftQuote || draftQuote.lines.length <= 1) {
      showToast('A commercial quote must contain at least one SKU line item.', 'warning');
      return;
    }
    setDraftQuote((prev) => {
      if (!prev) return prev;
      return { ...prev, lines: prev.lines.filter((_, i) => i !== idx) };
    });
  };

  const handleSaveCurrentQuote = () => {
    if (!draftQuote) return;
    const totals = calculateQuoteTotals(draftQuote.lines);
    const savedQuote = structuredClone(draftQuote);

    setState((prev) => {
      const exists = prev.quotes.some((q) => q.id === savedQuote.id);
      const nextQuotes = exists
        ? prev.quotes.map((q) => (q.id === savedQuote.id ? savedQuote : q))
        : [savedQuote, ...prev.quotes];

      const nextOpps = prev.opportunities.map((o) =>
        o.id === savedQuote.oppId && totals.taxableValue > 0
          ? { ...o, amount: Math.round(totals.taxableValue) }
          : o
      );

      return {
        ...prev,
        quotes: nextQuotes,
        opportunities: nextOpps,
        logs: [
          makeLog(
            `Saved Commercial Quote ${savedQuote.id} (${formatINR(totals.netPayable)} incl. GST) & linked to ${savedQuote.oppId}.`,
            'success'
          ),
          ...prev.logs,
        ].slice(0, 25),
      };
    });

    showToast(
      `Quote ${savedQuote.id} saved (${formatINR(totals.netPayable)} incl. 18% GST) & linked to Opportunity!`,
      'success'
    );
  };

  const handleExportCSV = () => {
    const headers = [
      'Opportunity ID',
      'Opportunity Name',
      'Account ID',
      'Industry',
      'Lead Source',
      'Stage',
      'Win Probability %',
      'Gross Amount (INR)',
      'Weighted Forecast (INR)',
    ];
    const rows = state.opportunities.map((o) => {
      const prob = getStageProb(o.stage);
      return [
        o.id,
        `"${o.name}"`,
        o.accountId,
        `"${o.industry}"`,
        `"${o.source}"`,
        o.stage,
        prob,
        o.amount,
        Math.round((o.amount * prob) / 100),
      ].join(',');
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Orane_SalesCloud_AI_Pipeline_Report_Devesh_Gupta.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Executive Pipeline CSV Report exported!', 'success');
  };

  const handleQuickJumpBenchmark = () => {
    setActiveTab('leads');
    setLeadSearch('LD-2026-021');
    setLeadStatusFilter('ALL');
    setLeadRatingFilter('ALL');
    showToast(
      'Filtered to Benchmark Lead LD-2026-021 (Bharat Agro & Foods Ltd). Click "Convert Lead" to execute TC-01!',
      'info'
    );
  };

  const handleRunTC02 = () => {
    setIsPublishOpen(false);
    const hasBenchmarkOpp = state.opportunities.some((o) => o.id === 'OPP-2026-021');
    if (!hasBenchmarkOpp) {
      const converted = convertLeadInState(state, 'LD-2026-021');
      setState(converted.next);
      setActiveTab('quotes');
      loadQuoteForOpportunity('OPP-2026-021', converted.next);
      showToast(
        'Auto-converted LD-2026-021 and opened Commercial Quote QT-2026-021 for TC-02!',
        'info'
      );
      return;
    }
    openQuoteForOpp('OPP-2026-021');
  };

  const handleResetDemo = () => {
    const fresh = buildInitialSeedState();
    setState(fresh);
    setNewlyAddedLeadId(null);
    setLeadSearch('');
    setLeadStatusFilter('ALL');
    setLeadRatingFilter('ALL');
    setGlobalSearch('');
    const opp =
      fresh.opportunities.find((o) => o.id === fresh.selectedQuoteOppId) || fresh.opportunities[0];
    if (opp) {
      const existing = fresh.quotes.find((q) => q.oppId === opp.id);
      setDraftQuote(existing ? structuredClone(existing) : createDefaultDraftQuote(opp));
    }
    setIsResetOpen(false);
    showToast('Demo reset to 24 pre-loaded synthetic B2B records (LD-2026-021 ready).', 'info');
  };

  const account360 = account360Id ? state.accounts.find((a) => a.id === account360Id) || null : null;
  const pendingClosedLostOpp = pendingClosedLostOppId
    ? state.opportunities.find((o) => o.id === pendingClosedLostOppId) || null
    : null;
  const pendingGuardrailOpp = pendingGuardrailOppId
    ? state.opportunities.find((o) => o.id === pendingGuardrailOppId) || null
    : null;

  const previewOpp = draftQuote
    ? state.opportunities.find((o) => o.id === draftQuote.oppId)
    : undefined;
  const previewAcc = draftQuote
    ? state.accounts.find((a) => a.id === draftQuote.accountId)
    : undefined;
  const previewCon = previewAcc
    ? state.contacts.find((c) => c.accountId === previewAcc.id)
    : undefined;

  return (
    <div className="bg-sfBg text-slate-800 font-sans antialiased min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        onSwitchTab={(tab) => setActiveTab(tab)}
        globalSearch={globalSearch}
        onGlobalSearch={handleGlobalSearch}
        onOpenPublish={() => setIsPublishOpen(true)}
        onOpenReset={() => setIsResetOpen(true)}
        counts={{
          leads: state.leads.length,
          accounts: state.accounts.length,
          opportunities: state.opportunities.length,
          quotes: state.quotes.length,
        }}
      />

      {/* Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => {
          const styles: Record<ToastType, string> = {
            success: 'bg-emerald-900 border-emerald-500 text-white',
            info: 'bg-sfNavy border-sky-400 text-white',
            warning: 'bg-amber-900 border-amber-400 text-white',
            danger: 'bg-red-900 border-red-400 text-white',
          };
          const Icon =
            toast.type === 'success'
              ? CheckCircle2
              : toast.type === 'warning'
              ? AlertTriangle
              : toast.type === 'danger'
              ? XCircle
              : Info;
          const iconColor =
            toast.type === 'success'
              ? 'text-emerald-400'
              : toast.type === 'warning'
              ? 'text-amber-400'
              : toast.type === 'danger'
              ? 'text-red-400'
              : 'text-sky-400';

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto border-l-4 rounded-xl px-4 py-3 shadow-xl text-xs font-medium flex items-start gap-2.5 animate-fadeIn ${styles[toast.type]}`}
            >
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
              <div className="flex-1 leading-relaxed">{toast.message}</div>
            </div>
          );
        })}
      </div>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        <KpiStrip opportunities={state.opportunities} />

        {activeTab === 'home' && (
          <HomeTab
            leads={state.leads}
            accounts={state.accounts}
            opportunities={state.opportunities}
            logs={state.logs}
            onSwitchTab={setActiveTab}
            onOpenNewLead={() => setIsNewLeadOpen(true)}
            onOpenPublish={() => setIsPublishOpen(true)}
            onQuickJumpBenchmark={handleQuickJumpBenchmark}
            onConvertLead={handleConvertLead}
            onOpenQuoteForOpp={openQuoteForOpp}
          />
        )}

        {activeTab === 'leads' && (
          <LeadsTab
            leads={state.leads}
            search={leadSearch}
            statusFilter={leadStatusFilter}
            ratingFilter={leadRatingFilter}
            newlyAddedLeadId={newlyAddedLeadId}
            onSearchChange={setLeadSearch}
            onStatusFilterChange={setLeadStatusFilter}
            onRatingFilterChange={setLeadRatingFilter}
            onOpenNewLead={() => setIsNewLeadOpen(true)}
            onConvertLead={handleConvertLead}
            onOpenAccount360={(accId) => setAccount360Id(accId)}
          />
        )}

        {activeTab === 'accounts' && (
          <AccountsTab
            accounts={state.accounts}
            contacts={state.contacts}
            opportunities={state.opportunities}
            onOpenAccount360={(accId) => setAccount360Id(accId)}
          />
        )}

        {activeTab === 'opportunities' && (
          <OpportunitiesTab
            opportunities={state.opportunities}
            accounts={state.accounts}
            quotes={state.quotes}
            selectedPathOppId={state.selectedPathOppId}
            onSelectPathOpp={(oppId) =>
              setState((prev) => ({ ...prev, selectedPathOppId: oppId }))
            }
            onChangeStage={handleChangeOpportunityStage}
            onOpenNewOpp={() => setIsNewOppOpen(true)}
            onOpenQuoteForOpp={openQuoteForOpp}
          />
        )}

        {activeTab === 'quotes' && (
          <QuotesTab
            opportunities={state.opportunities}
            accounts={state.accounts}
            contacts={state.contacts}
            quotes={state.quotes}
            draftQuote={draftQuote}
            onSelectOpportunity={(oppId) => loadQuoteForOpportunity(oppId)}
            onUpdateLine={handleUpdateQuoteLine}
            onAddLine={handleAddQuoteLine}
            onRemoveLine={handleRemoveQuoteLine}
            onSaveQuote={handleSaveCurrentQuote}
            onOpenPreview={() => setIsQuotePreviewOpen(true)}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsTab opportunities={state.opportunities} onExportCSV={handleExportCSV} />
        )}
      </main>

      {/* Footer Disclaimer */}
      <footer className="bg-white border-t border-sfBorder mt-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="font-semibold text-slate-700">
            Simulated Enterprise Prototype | Built by Devesh Gupta (0251mMBA289) for DBS-PC-ET-701-T
            | Orane Recruitment Evaluation
          </div>
          <div>
            Submitted to: <span className="font-semibold text-slate-700">Prof. Sameeek Ghosh</span>{' '}
            • Reference: Salesforce Sales Cloud
          </div>
        </div>
      </footer>

      {/* All 8 Modals */}
      <NewLeadModal
        isOpen={isNewLeadOpen}
        onClose={() => setIsNewLeadOpen(false)}
        onSubmit={handleCreateLead}
      />

      <NewOpportunityModal
        isOpen={isNewOppOpen}
        accounts={state.accounts}
        onClose={() => setIsNewOppOpen(false)}
        onSubmit={handleCreateOpportunity}
      />

      <Account360Modal
        account={account360}
        contacts={state.contacts}
        opportunities={state.opportunities}
        quotes={state.quotes}
        onClose={() => setAccount360Id(null)}
        onOpenQuoteForOpp={openQuoteForOpp}
      />

      <ClosedLostModal
        opportunity={pendingClosedLostOpp}
        onClose={() => setPendingClosedLostOppId(null)}
        onConfirm={handleConfirmClosedLost}
      />

      <QuoteGuardrailModal
        opportunity={pendingGuardrailOpp}
        onClose={() => setPendingGuardrailOppId(null)}
        onGenerateQuote={() => {
          if (pendingGuardrailOppId) {
            const targetId = pendingGuardrailOppId;
            setPendingGuardrailOppId(null);
            openQuoteForOpp(targetId);
            showToast(
              'Create & save a commercial quote here before closing the deal as Won.',
              'info'
            );
          }
        }}
      />

      <QuotePreviewModal
        isOpen={isQuotePreviewOpen}
        quote={draftQuote}
        opportunity={previewOpp}
        account={previewAcc}
        contact={previewCon}
        onClose={() => setIsQuotePreviewOpen(false)}
      />

      <PublishModal
        isOpen={isPublishOpen}
        onClose={() => setIsPublishOpen(false)}
        onRunTC01={() => {
          setIsPublishOpen(false);
          handleQuickJumpBenchmark();
        }}
        onRunTC02={handleRunTC02}
        onRunTC03={() => {
          setIsPublishOpen(false);
          setActiveTab('reports');
        }}
      />

      <ResetModal
        isOpen={isResetOpen}
        onClose={() => setIsResetOpen(false)}
        onConfirm={handleResetDemo}
      />
    </div>
  );
}
