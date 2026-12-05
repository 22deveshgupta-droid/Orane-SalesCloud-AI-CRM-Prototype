import {
  BarChart3,
  Building2,
  Cloud,
  Crown,
  FileText,
  Home,
  Rocket,
  RotateCw,
  Search,
  UserPlus,
} from 'lucide-react';
import type { TabName } from '../types/crm';

interface HeaderProps {
  activeTab: TabName;
  onSwitchTab: (tab: TabName) => void;
  globalSearch: string;
  onGlobalSearch: (query: string) => void;
  onOpenPublish: () => void;
  onOpenReset: () => void;
  counts: {
    leads: number;
    accounts: number;
    opportunities: number;
    quotes: number;
  };
}

export function Header({
  activeTab,
  onSwitchTab,
  globalSearch,
  onGlobalSearch,
  onOpenPublish,
  onOpenReset,
  counts,
}: HeaderProps) {
  const navItems: { id: TabName; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'leads', label: 'Leads', icon: UserPlus, badge: counts.leads },
    { id: 'accounts', label: 'Accounts', icon: Building2, badge: counts.accounts },
    { id: 'opportunities', label: 'Opportunities', icon: Crown, badge: counts.opportunities },
    { id: 'quotes', label: 'Quotes', icon: FileText, badge: counts.quotes },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <header className="bg-sfNavy text-white shadow-md sticky top-0 z-40">
      {/* Top Utility Bar */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3 border-b border-white/10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSwitchTab('home')}
            title="Orane SalesCloud App Launcher"
            className="w-9 h-9 rounded-lg bg-sfBlue flex items-center justify-center shadow-inner cursor-pointer hover:bg-sfBlueHover transition"
          >
            <Cloud className="w-5 h-5 text-white" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base sm:text-lg tracking-tight">Orane SalesCloud AI</span>
              <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/20 text-sky-200 border border-sky-400/30">
                Sales Cloud Simulation
              </span>
            </div>
            <p className="text-[11px] text-slate-300 hidden sm:block">
              Devesh Gupta (0251mMBA289) • Course: DBS-PC-ET-701-T
            </p>
          </div>
        </div>

        {/* Global Quick Search */}
        <div className="hidden lg:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => onGlobalSearch(e.target.value)}
              placeholder="Quick jump: search accounts, leads, or deals..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder-slate-300 focus:outline-none focus:bg-white focus:text-slate-900 focus:placeholder-slate-400 transition"
            />
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPublish}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow transition cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>Publish &amp; Test Cases</span>
          </button>
          <button
            type="button"
            onClick={onOpenReset}
            title="Reset to 24 Pre-Loaded Synthetic Records"
            className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium flex items-center gap-1.5 border border-white/15 transition cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
          <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-white/15 text-xs font-semibold text-slate-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Devesh Gupta (0251mMBA289)</span>
          </div>
        </div>
      </div>

      {/* Primary 6-Tab Navigation Bar */}
      <nav className="max-w-[1440px] mx-auto px-2 sm:px-6 flex items-center overflow-x-auto no-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSwitchTab(item.id)}
              className={`px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-[3px] whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? 'border-sky-400 bg-white/10 text-white'
                  : 'border-transparent text-slate-200 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {typeof item.badge === 'number' && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/15 leading-none">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
