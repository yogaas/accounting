import React, { useState } from 'react';
import { useAccounting } from '../hooks/useAccounting';
import Overview from './Overview';
import COAManager from './COAManager';
import JournalSimulator from './JournalSimulator';
import LedgerExplorer from './LedgerExplorer';
import FinancialStatements from './FinancialStatements';
import PeriodManager from './PeriodManager';
import { Building2, LayoutDashboard, FileSpreadsheet, Library, BookOpen, Layers, Lock } from 'lucide-react';
import SearchableSelect from '../../../components/ui/SearchableSelect';


export default function Dashboard() {
  const accounting = useAccounting();
  const [activeTab, setActiveTab] = useState<'overview' | 'coa' | 'journal' | 'ledger' | 'reports' | 'periods'>('overview');

  const activeTenant = accounting.tenants.find(t => t.id === accounting.selectedTenantId) || accounting.tenants[0];

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans text-slate-800" id="accounting-dashboard-root">
      
      {/* Top Navbar Context Switchers */}
      <header className="bg-white border-b border-slate-200/80 py-4 px-6 md:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 no-print shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
            <Layers size={22} className="shrink-0" />
          </div>
          <div className="leading-tight">
            <h1 className="text-sm font-extrabold tracking-wide uppercase text-slate-900">POS Accounting</h1>
            <span className="text-[10px] text-slate-500 font-mono tracking-wider font-semibold">DOUBLE-ENTRY INTEGRATED ENGINE</span>
          </div>
        </div>

        {/* Global Multi-Tenant Context Switcher */}
        <div className="flex items-center gap-3 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200/60">
          <Building2 size={15} className="text-slate-400" />
          <span className="text-xs font-semibold text-slate-500">Pilih Tenant (Sandbox):</span>
          <SearchableSelect
            options={accounting.tenants.map(t => ({ value: t.id, label: `${t.name} (${t.businessType})` }))}
            value={accounting.selectedTenantId}
            onChange={(val) => accounting.setSelectedTenantId(val)}
            className="w-56 md:w-64"
            id="global-select-tenant"
          />
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
        
        {/* Navigation Tabs (no-print) */}
        <div className="bg-white p-1.5 rounded-xl border border-slate-200/60 flex flex-wrap gap-1 no-print shadow-[0_1px_3px_rgba(0,0,0,0.01)]" id="dashboard-main-tabs">
          {/* Overview */}
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'overview'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
            id="tab-btn-overview"
          >
            <LayoutDashboard size={14} />
            <span>Overview & Dashboard</span>
          </button>

          {/* Chart of Accounts */}
          <button
            onClick={() => setActiveTab('coa')}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'coa'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
            id="tab-btn-coa"
          >
            <Library size={14} />
            <span>Chart of Accounts</span>
          </button>

          {/* Journal Entries & Auto Posting */}
          <button
            onClick={() => setActiveTab('journal')}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'journal'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
            id="tab-btn-journal"
          >
            <BookOpen size={14} />
            <span>Jurnal & Auto-Posting</span>
          </button>

          {/* General Ledger */}
          <button
            onClick={() => setActiveTab('ledger')}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'ledger'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
            id="tab-btn-ledger"
          >
            <BookOpen size={14} />
            <span>Buku Besar</span>
          </button>

          {/* Reports */}
          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'reports'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
            id="tab-btn-reports"
          >
            <FileSpreadsheet size={14} />
            <span>Laporan Keuangan</span>
          </button>

          {/* Tutup Buku & Periode */}
          <button
            onClick={() => setActiveTab('periods')}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'periods'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
            id="tab-btn-periods"
          >
            <Lock size={14} />
            <span>Tutup Buku & Periode</span>
          </button>
        </div>

        {/* Tab Panel Render */}
        <main className="flex-1 min-h-0 bg-white border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] rounded-2xl p-6 md:p-8">
          {activeTab === 'overview' && (
            <Overview
              tenant={activeTenant}
              branches={accounting.branches}
              selectedBranchId={accounting.selectedBranchId}
              setSelectedBranchId={accounting.setSelectedBranchId}
              selectedPeriod={accounting.selectedPeriod}
              lockedPeriods={accounting.lockedPeriods}
              togglePeriodLock={accounting.togglePeriodLock}
              getIncomeStatement={accounting.getIncomeStatement}
              getBalanceSheet={accounting.getBalanceSheet}
              accountsCount={accounting.accounts.length}
              journalsCount={accounting.journalEntries.length}
            />
          )}

          {activeTab === 'coa' && (
            <COAManager
              accounts={accounting.accounts}
              addAccount={accounting.addAccount}
              editAccount={accounting.editAccount}
              toggleAccountActive={accounting.toggleAccountActive}
            />
          )}

          {activeTab === 'journal' && (
            <JournalSimulator
              branches={accounting.branches}
              accounts={accounting.accounts}
              transactions={accounting.transactions}
              journalEntries={accounting.journalEntries}
              journalLines={accounting.journalLines}
              lockedPeriods={accounting.lockedPeriods}
              triggerPosTransaction={accounting.triggerPosTransaction}
              deleteTransactionWithJournal={accounting.deleteTransactionWithJournal}
            />
          )}

          {activeTab === 'ledger' && (
            <LedgerExplorer
              accounts={accounting.accounts}
              branches={accounting.branches}
              selectedBranchId={accounting.selectedBranchId}
              setSelectedBranchId={accounting.setSelectedBranchId}
              getLedgerForAccount={accounting.getLedgerForAccount}
            />
          )}

          {activeTab === 'reports' && (
            <FinancialStatements
              branches={accounting.branches}
              selectedBranchId={accounting.selectedBranchId}
              setSelectedBranchId={accounting.setSelectedBranchId}
              selectedPeriod={accounting.selectedPeriod}
              setSelectedPeriod={accounting.setSelectedPeriod}
              getIncomeStatement={accounting.getIncomeStatement}
              getBalanceSheet={accounting.getBalanceSheet}
            />
          )}

          {activeTab === 'periods' && (
            <PeriodManager
              accounts={accounting.accounts}
              branches={accounting.branches}
              accountingPeriods={accounting.accountingPeriods}
              openingBalances={accounting.openingBalances}
              periodReopenLogs={accounting.periodReopenLogs}
              closePeriod={accounting.closePeriod}
              reopenPeriod={accounting.reopenPeriod}
            />
          )}
        </main>
      </div>

      {/* Print stylesheet support */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
          main {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            background-color: transparent !important;
          }
        }
      `}</style>
    </div>
  );
}
