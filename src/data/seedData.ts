import type {
  Account,
  AccountTier,
  AuditLog,
  CRMState,
  Contact,
  Lead,
  Opportunity,
  Quote,
  QuoteLine,
  QuoteTotals,
  StageMeta,
  StageName,
} from '../types/crm';

export const STORAGE_KEY = 'orane_salescloud_ai_v2_devesh';

export const STAGE_CONFIG: StageMeta[] = [
  { name: 'Qualification', prob: 20, color: 'bg-sky-600', badge: 'bg-sky-50 text-sky-700 border-sky-200' },
  { name: 'Needs Analysis', prob: 40, color: 'bg-indigo-600', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { name: 'Proposal/Quote', prob: 60, color: 'bg-amber-600', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
  { name: 'Negotiation', prob: 80, color: 'bg-purple-600', badge: 'bg-purple-50 text-purple-700 border-purple-200' },
  { name: 'Closed Won', prob: 100, color: 'bg-sfSuccess', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { name: 'Closed Lost', prob: 0, color: 'bg-sfDanger', badge: 'bg-red-50 text-red-700 border-red-200' },
];

export const SKU_CATALOG = [
  { sku: 'Salesforce Sales Cloud Enterprise CRM (Annual)', price: 24000 },
  { sku: 'Orane SAP S/4HANA – Salesforce Bi-Directional Connector', price: 820000 },
  { sku: 'Implementation, Data Migration & UAT Support Package', price: 500000 },
  { sku: 'Einstein AI Revenue Forecasting & Analytics Add-On', price: 360000 },
];

export const INDUSTRIES = [
  'BFSI',
  'Manufacturing & FMCG',
  'Retail',
  'IT & SaaS',
  'Healthcare & Pharma',
  'Supply Chain & Logistics',
];

export const LEAD_SOURCES = [
  'Partner Referral',
  'Website Inquiry',
  'LinkedIn Enterprise',
  'Industry Summit',
];

export const LOSS_REASONS = [
  'Price / Budget Constraints',
  'Competitor Selected',
  'Project Timeline Delayed',
  'ERP Integration Scope Change',
];

export function formatINR(num: number | string): string {
  const val = Math.round(Number(num) || 0);
  return '₹ ' + val.toLocaleString('en-IN');
}

export function formatCompactINR(num: number | string): string {
  const val = Number(num) || 0;
  if (val >= 10000000) return '₹ ' + (val / 10000000).toFixed(2) + ' Cr';
  if (val >= 100000) return '₹ ' + (val / 100000).toFixed(2) + ' L';
  return formatINR(val);
}

export function getStageProb(stageName: string): number {
  const found = STAGE_CONFIG.find((s) => s.name === stageName);
  return found ? found.prob : 20;
}

export function calculateQuoteTotals(lines: QuoteLine[]): QuoteTotals {
  let grossSubtotal = 0;
  let totalDiscount = 0;
  (lines || []).forEach((line) => {
    const lineGross = (Number(line.qty) || 0) * (Number(line.unitPrice) || 0);
    const lineDisc = lineGross * ((Number(line.discountPct) || 0) / 100);
    grossSubtotal += lineGross;
    totalDiscount += lineDisc;
  });
  const taxableValue = Math.max(0, grossSubtotal - totalDiscount);
  const gstAmount = taxableValue * 0.18;
  const netPayable = taxableValue + gstAmount;
  return { grossSubtotal, totalDiscount, taxableValue, gstAmount, netPayable };
}

interface SeedCompany {
  id: string;
  name: string;
  industry: string;
  contact: string;
  role: string;
  email: string;
  tier: AccountTier;
  source: string;
  amount: number;
  stage: StageName;
  lossReason?: string;
}

export function buildInitialSeedState(): CRMState {
  const companies: SeedCompany[] = [
    { id: 'ACC-001', name: 'HDFC Digital Financial Services', industry: 'BFSI', contact: 'Rajeshwari Menon', role: 'SVP – Retail Banking', email: 'r.menon@hdfcdigital.in', tier: 'Strategic', source: 'Partner Referral', amount: 2600000, stage: 'Closed Won' },
    { id: 'ACC-002', name: 'ICICI Lombard Tech Ops', industry: 'BFSI', contact: 'Anirudh Deshpande', role: 'VP – Claims IT', email: 'a.deshpande@icicilombard.in', tier: 'Strategic', source: 'Website Inquiry', amount: 2200000, stage: 'Closed Won' },
    { id: 'ACC-003', name: 'Horizon Express Logistics', industry: 'Supply Chain & Logistics', contact: 'Karan Verma', role: 'GM – ERP Systems', email: 'k.verma@horizonexpress.in', tier: 'Growth', source: 'LinkedIn Enterprise', amount: 1100000, stage: 'Negotiation' },
    { id: 'ACC-004', name: 'Kotak Wealth Advisory Ltd', industry: 'BFSI', contact: 'Meera Krishnan', role: 'Director – CRM', email: 'm.krishnan@kotakwealth.in', tier: 'Strategic', source: 'Partner Referral', amount: 1950000, stage: 'Closed Won' },
    { id: 'ACC-005', name: 'Bajaj Finserv Lending Solutions', industry: 'BFSI', contact: 'Sandeep Kulkarni', role: 'Head – Sales Ops', email: 's.kulkarni@bajajfin.in', tier: 'Enterprise', source: 'Industry Summit', amount: 2050000, stage: 'Closed Won' },
    { id: 'ACC-006', name: 'Nova Cloud Technologies', industry: 'IT & SaaS', contact: 'Sneha Iyer', role: 'VP – Enterprise Sales', email: 'sneha.iyer@novacloud.io', tier: 'Strategic', source: 'Website Inquiry', amount: 2400000, stage: 'Closed Won' },
    { id: 'ACC-007', name: 'Zensar Digital Platforms', industry: 'IT & SaaS', contact: 'Pranav Gokhale', role: 'Associate VP', email: 'p.gokhale@zensardigital.com', tier: 'Enterprise', source: 'LinkedIn Enterprise', amount: 1450000, stage: 'Proposal/Quote' },
    { id: 'ACC-008', name: 'Persistent Cloud Systems', industry: 'IT & SaaS', contact: 'Divya Subramanian', role: 'Director – RevOps', email: 'divya.s@persistentcloud.in', tier: 'Strategic', source: 'Partner Referral', amount: 2200000, stage: 'Closed Won' },
    { id: 'ACC-009', name: 'Zenith Life Sciences Ltd', industry: 'Healthcare & Pharma', contact: 'Ananya Sharma', role: 'Director – Operations', email: 'a.sharma@zenithlifesci.com', tier: 'Growth', source: 'Industry Summit', amount: 1500000, stage: 'Needs Analysis' },
    { id: 'ACC-010', name: 'Sun Pharma Global Supply', industry: 'Healthcare & Pharma', contact: 'Dr. Arvind Patel', role: 'CIO', email: 'arvind.patel@sunpharma.in', tier: 'Strategic', source: 'Partner Referral', amount: 2800000, stage: 'Negotiation' },
    { id: 'ACC-011', name: 'Apollo Diagnostics Network', industry: 'Healthcare & Pharma', contact: 'Nandini Rao', role: 'VP – Commercial', email: 'n.rao@apollodiag.in', tier: 'Enterprise', source: 'Website Inquiry', amount: 1350000, stage: 'Qualification' },
    { id: 'ACC-012', name: 'Kaveri Auto Components', industry: 'Manufacturing & FMCG', contact: 'Vikram Malhotra', role: 'Chief Information Officer', email: 'v.malhotra@kaveriauto.in', tier: 'Strategic', source: 'Partner Referral', amount: 2600000, stage: 'Closed Won' },
    { id: 'ACC-013', name: 'Britannia Supply & Foods', industry: 'Manufacturing & FMCG', contact: 'Ritu Chatterjee', role: 'Head – SFA Analytics', email: 'r.chatterjee@britanniafoods.in', tier: 'Enterprise', source: 'Partner Referral', amount: 1650000, stage: 'Proposal/Quote' },
    { id: 'ACC-014', name: 'Dabur Consumer Distribution', industry: 'Manufacturing & FMCG', contact: 'Manish Agarwal', role: 'GM – IT & SAP', email: 'm.agarwal@daburdist.in', tier: 'Strategic', source: 'Industry Summit', amount: 2600000, stage: 'Closed Won' },
    { id: 'ACC-015', name: 'Apex Retail India Pvt Ltd', industry: 'Retail', contact: 'Rohan Deshmukh', role: 'Head – Enterprise IT', email: 'r.deshmukh@apexretail.in', tier: 'Enterprise', source: 'Partner Referral', amount: 1850000, stage: 'Proposal/Quote' },
    { id: 'ACC-016', name: 'Reliance Trends OmniChannel', industry: 'Retail', contact: 'Pooja Parekh', role: 'VP – Retail Analytics', email: 'pooja.p@trendsretail.in', tier: 'Strategic', source: 'Partner Referral', amount: 3100000, stage: 'Closed Won' },
    { id: 'ACC-017', name: 'Shoppers Mart Enterprises', industry: 'Retail', contact: 'Harish Nambiar', role: 'Director – Digital', email: 'h.nambiar@shoppersmart.in', tier: 'Enterprise', source: 'Website Inquiry', amount: 1750000, stage: 'Negotiation' },
    { id: 'ACC-018', name: 'Vanguard BFSI Corp', industry: 'BFSI', contact: 'Priya Nair', role: 'SVP – Digital Banking', email: 'priya.nair@vanguardbfsi.in', tier: 'Strategic', source: 'Partner Referral', amount: 3200000, stage: 'Negotiation' },
    { id: 'ACC-019', name: 'BlueDart Cargo Systems', industry: 'Supply Chain & Logistics', contact: 'Tushar Joshi', role: 'VP – Fleet & CRM', email: 't.joshi@bluedartcargo.in', tier: 'Enterprise', source: 'LinkedIn Enterprise', amount: 1400000, stage: 'Needs Analysis' },
    { id: 'ACC-020', name: 'Mahindra Logistics Hub', industry: 'Supply Chain & Logistics', contact: 'Gaurav Saxena', role: 'Head – Enterprise Apps', email: 'g.saxena@mahindralog.in', tier: 'Strategic', source: 'Industry Summit', amount: 1900000, stage: 'Proposal/Quote' },
    { id: 'ACC-022', name: 'Metro Cash & Carry India', industry: 'Retail', contact: 'Shweta Bansal', role: 'Director – B2B Sales', email: 's.bansal@metrob2b.in', tier: 'Enterprise', source: 'Website Inquiry', amount: 3300000, stage: 'Closed Won' },
    { id: 'ACC-023', name: 'Titan Engineering & Precision', industry: 'Manufacturing & FMCG', contact: 'Deepak Hegde', role: 'VP – Manufacturing IT', email: 'd.hegde@titaneng.in', tier: 'Enterprise', source: 'LinkedIn Enterprise', amount: 1250000, stage: 'Qualification' },
    { id: 'ACC-024', name: 'InfoEdge Enterprise Cloud', industry: 'IT & SaaS', contact: 'Nikhil Verma', role: 'VP – Business Ops', email: 'n.verma@infoedgecloud.in', tier: 'Growth', source: 'Website Inquiry', amount: 950000, stage: 'Closed Lost', lossReason: 'Project Timeline Delayed' },
  ];

  const accounts: Account[] = companies.map((c) => ({
    id: c.id,
    name: c.name,
    industry: c.industry,
    tier: c.tier,
    primaryContactId: 'CON-' + c.id.split('-')[1],
  }));

  const contacts: Contact[] = companies.map((c, idx) => ({
    id: 'CON-' + c.id.split('-')[1],
    accountId: c.id,
    name: c.contact,
    role: c.role,
    email: c.email,
    phone: `+91 98${String(20140000 + idx * 13729).slice(0, 8)}`,
  }));

  const opportunities: Opportunity[] = companies.map((c) => {
    const num = c.id.split('-')[1];
    return {
      id: 'OPP-2026-' + num,
      name: c.name.split(' ')[0] + ' Sales Cloud & SAP Analytics Suite',
      accountId: c.id,
      contactId: 'CON-' + num,
      industry: c.industry,
      source: c.source,
      stage: c.stage,
      amount: c.amount,
      lossReason: c.lossReason || '',
      closeDate: '2026-12-28',
    };
  });

  const leads: Lead[] = companies.map((c) => {
    const num = c.id.split('-')[1];
    return {
      id: 'LD-2026-' + num,
      name: c.contact,
      company: c.name,
      role: c.role,
      email: c.email,
      phone: '+91 98204 55' + num,
      industry: c.industry,
      source: c.source,
      budget: c.amount,
      rating: 'Hot',
      status: 'Converted',
      isConverted: true,
      convertedAccountId: c.id,
      convertedOppId: 'OPP-2026-' + num,
      notes: 'Converted into relational Account, Contact, and Opportunity.',
    };
  });

  // Insert Benchmark Lead LD-2026-021 at the top for TC-01
  leads.unshift({
    id: 'LD-2026-021',
    name: 'Siddharth Kulkarni',
    company: 'Bharat Agro & Foods Ltd',
    role: 'VP – Supply Chain & IT',
    email: 's.kulkarni@bharatagro.in',
    phone: '+91 98204 55121',
    industry: 'Manufacturing & FMCG',
    source: 'Partner Referral',
    budget: 2400000,
    rating: 'Hot',
    status: 'Qualified',
    isConverted: false,
    convertedAccountId: null,
    convertedOppId: null,
    notes: 'Client requires Sales Cloud + SAP S/4HANA analytics connector for 45 regional distributors. Budget approved for Q3 deployment; ready for Opportunity creation.',
  });

  // Add 2 additional active leads (Warm & Qualified)
  leads.push(
    {
      id: 'LD-2026-025',
      name: 'Kavita Krishnamurthy',
      company: 'TVS Mobility Solutions',
      role: 'Head – Dealer CRM',
      email: 'k.murthy@tvsmobility.in',
      phone: '+91 98401 22319',
      industry: 'Manufacturing & FMCG',
      source: 'Industry Summit',
      budget: 1850000,
      rating: 'Warm',
      status: 'Working',
      isConverted: false,
      convertedAccountId: null,
      convertedOppId: null,
      notes: 'Evaluating Salesforce Sales Cloud for 120 dealership touchpoints.',
    },
    {
      id: 'LD-2026-026',
      name: 'Rohan Malhotra',
      company: 'Federal FinTech Bank',
      role: 'AVP – Corporate Banking',
      email: 'r.malhotra@federalfintech.in',
      phone: '+91 98112 77890',
      industry: 'BFSI',
      source: 'Website Inquiry',
      budget: 2100000,
      rating: 'Hot',
      status: 'Qualified',
      isConverted: false,
      convertedAccountId: null,
      convertedOppId: null,
      notes: 'Inbound enterprise inquiry for B2B relationship manager pipeline tracking.',
    }
  );

  // Pre-populate 15 Itemized Quotes for Won & Late-Stage Deals
  const quotes: Quote[] = [];
  const quotableOpps = opportunities
    .filter((o) => ['Closed Won', 'Negotiation', 'Proposal/Quote'].includes(o.stage))
    .slice(0, 15);

  quotableOpps.forEach((opp) => {
    const num = opp.id.split('-')[2];
    quotes.push({
      id: 'QT-2026-' + num,
      oppId: opp.id,
      accountId: opp.accountId,
      createdDate: '2026-12-02',
      lines: [
        { sku: 'Salesforce Sales Cloud Enterprise CRM (Annual)', qty: 40, unitPrice: 24000, discountPct: 10 },
        { sku: 'Orane SAP S/4HANA – Salesforce Bi-Directional Connector', qty: 1, unitPrice: 820000, discountPct: 5 },
        { sku: 'Implementation, Data Migration & UAT Support Package', qty: 1, unitPrice: 500000, discountPct: 0 },
      ],
    });
  });

  const logs: AuditLog[] = [
    { id: 'log-1', time: 'Just now', text: 'Loaded 24 synthetic B2B enterprise accounts, 26 leads, and 15 quotes.', type: 'info' },
    { id: 'log-2', time: '2 mins ago', text: 'Benchmark Lead LD-2026-021 (Bharat Agro & Foods Ltd) qualified as HOT (₹ 24,00,000).', type: 'success' },
    { id: 'log-3', time: '10 mins ago', text: 'Opportunity OPP-2026-016 (Reliance Trends OmniChannel) marked Closed Won (₹ 31,00,000).', type: 'success' },
  ];

  return {
    leads,
    accounts,
    contacts,
    opportunities,
    quotes,
    logs,
    selectedPathOppId: 'OPP-2026-015',
    selectedQuoteOppId: 'OPP-2026-015',
  };
}

export function createDefaultDraftQuote(opp: Opportunity): Quote {
  const suffix = opp.id.split('-')[2] || '099';
  return {
    id: 'QT-2026-' + suffix,
    oppId: opp.id,
    accountId: opp.accountId,
    createdDate: new Date().toISOString().slice(0, 10),
    lines: [
      { sku: 'Salesforce Sales Cloud Enterprise CRM (Annual)', qty: 45, unitPrice: 24000, discountPct: 10 },
      { sku: 'Orane SAP S/4HANA – Salesforce Bi-Directional Connector', qty: 1, unitPrice: 820000, discountPct: 5 },
      { sku: 'Implementation, Data Migration & UAT Support Package', qty: 1, unitPrice: 500000, discountPct: 4 },
    ],
  };
}
