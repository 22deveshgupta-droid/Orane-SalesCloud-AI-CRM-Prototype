export type TabName = 'home' | 'leads' | 'accounts' | 'opportunities' | 'quotes' | 'reports';

export type StageName =
  | 'Qualification'
  | 'Needs Analysis'
  | 'Proposal/Quote'
  | 'Negotiation'
  | 'Closed Won'
  | 'Closed Lost';

export type LeadRating = 'Hot' | 'Warm' | 'Cold';

export type LeadStatus = 'New' | 'Working' | 'Qualified' | 'Converted' | 'Unqualified';

export type AccountTier = 'Strategic' | 'Enterprise' | 'Growth';

export type ToastType = 'success' | 'info' | 'warning' | 'danger';

export interface Lead {
  id: string;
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
  isConverted: boolean;
  convertedAccountId: string | null;
  convertedOppId: string | null;
  notes: string;
}

export interface Account {
  id: string;
  name: string;
  industry: string;
  tier: AccountTier;
  primaryContactId: string;
}

export interface Contact {
  id: string;
  accountId: string;
  name: string;
  role: string;
  email: string;
  phone: string;
}

export interface Opportunity {
  id: string;
  name: string;
  accountId: string;
  contactId: string;
  industry: string;
  source: string;
  stage: StageName;
  amount: number;
  lossReason: string;
  closeDate: string;
}

export interface QuoteLine {
  sku: string;
  qty: number;
  unitPrice: number;
  discountPct: number;
}

export interface Quote {
  id: string;
  oppId: string;
  accountId: string;
  createdDate: string;
  lines: QuoteLine[];
}

export interface AuditLog {
  id: string;
  time: string;
  text: string;
  type: ToastType;
}

export interface CRMState {
  leads: Lead[];
  accounts: Account[];
  contacts: Contact[];
  opportunities: Opportunity[];
  quotes: Quote[];
  logs: AuditLog[];
  selectedPathOppId: string;
  selectedQuoteOppId: string;
}

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

export interface StageMeta {
  name: StageName;
  prob: number;
  color: string;
  badge: string;
}

export interface QuoteTotals {
  grossSubtotal: number;
  totalDiscount: number;
  taxableValue: number;
  gstAmount: number;
  netPayable: number;
}
