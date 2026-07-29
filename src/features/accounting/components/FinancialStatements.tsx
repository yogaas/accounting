import React, { useState } from 'react';
import { Branch } from '../types';
import { Calendar, FileText, CheckCircle, AlertTriangle, Printer, TrendingUp, DollarSign, ArrowUpRight, Award, ChevronRight } from 'lucide-react';
import SearchableSelect from '../../../components/ui/SearchableSelect';


interface FinancialStatementsProps {
  branches: Branch[];
  selectedBranchId: string | 'consolidated';
  setSelectedBranchId: (id: string | 'consolidated') => void;
  selectedPeriod: string;
  setSelectedPeriod: (period: string) => void;
  getIncomeStatement: () => any;
  getBalanceSheet: () => any;
}

export default function FinancialStatements({
  branches,
  selectedBranchId,
  setSelectedBranchId,
  selectedPeriod,
  setSelectedPeriod,
  getIncomeStatement,
  getBalanceSheet,
}: FinancialStatementsProps) {
  const [statementType, setStatementType] = useState<'income_statement' | 'balance_sheet'>('income_statement');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  const incStmt = getIncomeStatement();
  const balSheet = getBalanceSheet();

  const handlePrint = () => {
    window.print();
  };

  // Human readable period
  const getPeriodLabel = (periodKey: string) => {
    const [year, month] = periodKey.split('-');
    const monthNames = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
  };

  return (
    <div className="space-y-8" id="reports-container">
      {/* Header with print/actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/80 pb-5 no-print">
        <div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight" id="reports-title">Laporan Keuangan Standar PSAK</h2>
          <p className="text-xs text-slate-500 mt-1">
            Laporan Neraca (Balance Sheet) dan Laba Rugi (Income Statement) real-time dari Buku Besar POS.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
            id="btn-print-report"
          >
            <Printer size={13} />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* Control Bar Filters (no-print) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col md:flex-row items-stretch md:items-center gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.01)] no-print">
        {/* Branch */}
        <div className="flex flex-col gap-1.5 flex-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Entitas Pelaporan (Cabang)</label>
          <SearchableSelect
            options={[
              { value: "consolidated", label: "Konsolidasi Tenant (Semua Cabang)" },
              ...branches.map(b => ({ value: b.id, label: `${b.name} (${b.code})` }))
            ]}
            value={selectedBranchId}
            onChange={(val) => setSelectedBranchId(val)}
            className="w-full"
            id="report-select-branch"
          />
        </div>

        {/* Period */}
        <div className="flex flex-col gap-1.5 w-full md:w-64 font-sans">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Periode Pelaporan</label>
          <SearchableSelect
            options={[
              { value: "2026-07", label: "Juli 2026 (Aktif)" },
              { value: "2026-06", label: "Juni 2026 (Locked)" }
            ]}
            value={selectedPeriod}
            onChange={(val) => setSelectedPeriod(val)}
            className="w-full"
            id="report-select-period"
          />
        </div>
      </div>

      {/* Statement Tabs (no-print) */}
      <div className="flex border-b border-slate-250 no-print" id="report-type-tabs">
        <button
          onClick={() => setStatementType('income_statement')}
          className={`py-3 px-6 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            statementType === 'income_statement'
              ? 'border-indigo-600 text-indigo-600 font-black'
              : 'border-transparent text-slate-450 hover:text-slate-800'
          }`}
          id="tab-income-statement"
        >
          <TrendingUp size={14} />
          <span>Laporan Laba Rugi (Income Statement)</span>
        </button>
        <button
          onClick={() => setStatementType('balance_sheet')}
          className={`py-3 px-6 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            statementType === 'balance_sheet'
              ? 'border-indigo-600 text-indigo-600 font-black'
              : 'border-transparent text-slate-450 hover:text-slate-800'
          }`}
          id="tab-balance-sheet"
        >
          <FileText size={14} />
          <span>Neraca Keuangan (Balance Sheet)</span>
        </button>
      </div>

      {/* Render Statement */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-8 md:p-12 shadow-[0_1px_3px_rgba(0,0,0,0.01)] print:border-none print:p-0">
        
        {/* Financial Statement Paper Header */}
        <div className="text-center pb-8 border-b border-slate-200/80 mb-8">
          <h1 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">
            {selectedBranchId === 'consolidated' ? 'Laporan Konsolidasi Tenant' : 'Laporan Cabang'}
          </h1>
          <h2 className="text-xl font-black text-slate-900 mt-2 tracking-tight">
            {statementType === 'income_statement' ? 'LAPORAN LABA RUGI' : 'NERACA KEUANGAN'}
          </h2>
          <p className="text-xs text-slate-500 font-bold mt-1.5">
            {statementType === 'income_statement' 
              ? `Untuk Periode yang Berakhir pada ${getPeriodLabel(selectedPeriod)}` 
              : `Per Tanggal 31 ${getPeriodLabel(selectedPeriod)}`
            }
          </p>
          <p className="text-[10px] text-slate-400 font-mono mt-1 uppercase tracking-wider font-extrabold">
            (Mata Uang: Rupiah IDR)
          </p>
        </div>

        {/* 1. INCOME STATEMENT */}
        {statementType === 'income_statement' && (
          <div className="space-y-8" id="report-income-statement-view">
            
            {/* PENDAPATAN */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-900 text-xs border-b border-slate-200 pb-2 uppercase tracking-wider">Pendapatan Usaha</h3>
              <div className="divide-y divide-slate-100 pl-4 text-xs text-slate-700">
                {incStmt.revenueItems.length === 0 ? (
                  <div className="py-2.5 text-slate-400 italic">Tidak ada pendapatan tercatat</div>
                ) : (
                  incStmt.revenueItems.map((item: any) => (
                    <div key={item.accountCode} className="flex justify-between py-3">
                      <span className="font-medium text-slate-700">{item.accountCode} - {item.accountName}</span>
                      <span className="font-mono font-bold text-slate-900">{formatCurrency(item.balance)}</span>
                    </div>
                  ))
                )}
                <div className="flex justify-between py-4 font-extrabold text-slate-950 border-t border-slate-300">
                  <span className="uppercase tracking-wider">Total Pendapatan Usaha</span>
                  <span className="font-mono">{formatCurrency(incStmt.totalRevenue)}</span>
                </div>
              </div>
            </div>

            {/* HPP */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-900 text-xs border-b border-slate-200 pb-2 uppercase tracking-wider">Harga Pokok Penjualan (COGS)</h3>
              <div className="divide-y divide-slate-100 pl-4 text-xs text-slate-700">
                {incStmt.cogsItems.length === 0 ? (
                  <div className="py-2.5 text-slate-400 italic">Tidak ada HPP tercatat</div>
                ) : (
                  incStmt.cogsItems.map((item: any) => (
                    <div key={item.accountCode} className="flex justify-between py-3">
                      <span className="font-medium text-slate-700">{item.accountCode} - {item.accountName}</span>
                      <span className="font-mono font-bold text-rose-600">{formatCurrency(item.balance)}</span>
                    </div>
                  ))
                )}
                <div className="flex justify-between py-4 font-extrabold text-slate-950 border-t border-slate-300">
                  <span className="uppercase tracking-wider">Total Harga Pokok Penjualan</span>
                  <span className="font-mono text-rose-700">{formatCurrency(incStmt.totalCOGS)}</span>
                </div>
              </div>
            </div>

            {/* LABA KOTOR */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-200/80 flex justify-between items-center text-xs font-extrabold text-slate-950">
              <span className="uppercase tracking-widest text-[10px] font-extrabold text-slate-500 flex items-center gap-1.5">
                <TrendingUp size={13} className="text-emerald-600" />
                <span>Laba Kotor (Gross Profit)</span>
              </span>
              <span className="font-mono text-base text-slate-900">{formatCurrency(incStmt.grossProfit)}</span>
            </div>

            {/* BEBAN OPERASIONAL */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-900 text-xs border-b border-slate-200 pb-2 uppercase tracking-wider">Beban Operasional</h3>
              <div className="divide-y divide-slate-100 pl-4 text-xs text-slate-700">
                {incStmt.expenseItems.length === 0 ? (
                  <div className="py-2.5 text-slate-400 italic">Tidak ada beban operasional tercatat</div>
                ) : (
                  incStmt.expenseItems.map((item: any) => (
                    <div key={item.accountCode} className="flex justify-between py-3">
                      <span className="font-medium text-slate-700">{item.accountCode} - {item.accountName}</span>
                      <span className="font-mono font-bold text-slate-900">{formatCurrency(item.balance)}</span>
                    </div>
                  ))
                )}
                <div className="flex justify-between py-4 font-extrabold text-slate-950 border-t border-slate-300">
                  <span className="uppercase tracking-wider">Total Beban Operasional</span>
                  <span className="font-mono">{formatCurrency(incStmt.totalExpenses)}</span>
                </div>
              </div>
            </div>

            {/* LABA OPERASIONAL */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-200/80 flex justify-between items-center text-xs font-extrabold text-slate-950">
              <span className="uppercase tracking-widest text-[10px] font-extrabold text-slate-500 flex items-center gap-1.5">
                <ArrowUpRight size={13} className="text-emerald-600" />
                <span>Laba Operasional (Operating Income)</span>
              </span>
              <span className="font-mono text-base text-slate-900">{formatCurrency(incStmt.operatingIncome)}</span>
            </div>

            {/* LAIN-LAIN */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-900 text-xs border-b border-slate-200 pb-2 uppercase tracking-wider">Pendapatan / Beban Non-Operasional</h3>
              <div className="divide-y divide-slate-100 pl-4 text-xs text-slate-700">
                {incStmt.otherItems.length === 0 ? (
                  <div className="py-2.5 text-slate-400 italic pl-1">Tidak ada transaksi non-operasional</div>
                ) : (
                  incStmt.otherItems.map((item: any) => (
                    <div key={item.accountCode} className="flex justify-between py-3">
                      <span className="font-medium text-slate-700">{item.accountCode} - {item.accountName}</span>
                      <span className={`font-mono font-bold ${item.category === 'expense' ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {item.category === 'expense' ? '-' : ''}{formatCurrency(item.balance)}
                      </span>
                    </div>
                  ))
                )}
                <div className="flex justify-between py-4 font-extrabold text-slate-955 border-t border-slate-300">
                  <span className="uppercase tracking-wider">Net Pendapatan / Beban Lain-Lain</span>
                  <span className="font-mono">{formatCurrency(incStmt.netOther)}</span>
                </div>
              </div>
            </div>

            {/* NET PROFIT */}
            <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl flex justify-between items-center text-sm font-bold shadow-sm border border-slate-850">
              <span className="uppercase tracking-widest text-xs font-bold text-slate-400 flex items-center gap-2">
                <DollarSign size={16} className="text-emerald-450" />
                <span>Laba Bersih (Net Profit)</span>
              </span>
              <span className="font-mono text-xl text-emerald-300 font-black">{formatCurrency(incStmt.netProfit)}</span>
            </div>
          </div>
        )}

        {/* 2. BALANCE SHEET */}
        {statementType === 'balance_sheet' && (
          <div className="space-y-8 animate-fade-in" id="report-balance-sheet-view">
            
            {/* Split Grid for Assets vs Liabilities + Equity under standard PSAK format */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Left Column: ASSETS */}
              <div className="space-y-6">
                <div className="border-b-2 border-slate-900 pb-2">
                  <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">Aset (Assets)</h3>
                </div>

                {/* Aset Lancar */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-slate-800 text-[10px] uppercase tracking-widest pl-2 border-l-2 border-indigo-500">Aset Lancar (Current Assets)</h4>
                  <div className="divide-y divide-slate-100 pl-4 text-xs text-slate-750">
                    {balSheet.assetItems.filter((i: any) => i.subType !== 'Fixed Asset' && i.subType !== 'Contra Asset').map((item: any) => (
                      <div key={item.accountCode} className="flex justify-between py-3">
                        <span className="font-medium text-slate-700">{item.accountCode} - {item.accountName}</span>
                        <span className="font-mono font-bold text-slate-900">{formatCurrency(item.balance)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Aset Tetap */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-slate-800 text-[10px] uppercase tracking-widest pl-2 border-l-2 border-indigo-500">Aset Tetap (Fixed Assets)</h4>
                  <div className="divide-y divide-slate-100 pl-4 text-xs text-slate-750">
                    {balSheet.assetItems.filter((i: any) => i.subType === 'Fixed Asset' || i.subType === 'Contra Asset').map((item: any) => {
                      const isContra = item.subType === 'Contra Asset';
                      return (
                        <div key={item.accountCode} className="flex justify-between py-3">
                          <span className="font-medium text-slate-700">{item.accountCode} - {item.accountName}</span>
                          <span className={`font-mono font-bold ${isContra ? 'text-rose-600' : 'text-slate-900'}`}>
                            {isContra ? '-' : ''}{formatCurrency(item.balance)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Total Assets Footer */}
                <div className="bg-slate-50/50 border border-slate-200/80 p-4 rounded-2xl flex justify-between items-center font-extrabold text-slate-900 text-xs">
                  <span className="uppercase tracking-wider">Total Aset (Assets)</span>
                  <span className="font-mono text-sm font-black">{formatCurrency(balSheet.totalAssets)}</span>
                </div>
              </div>

              {/* Right Column: LIABILITIES + EQUITY */}
              <div className="space-y-6">
                <div className="border-b-2 border-slate-900 pb-2">
                  <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">Kewajiban & Ekuitas</h3>
                </div>

                {/* Kewajiban Lancar */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-slate-800 text-[10px] uppercase tracking-widest pl-2 border-l-2 border-indigo-500">Kewajiban Jangka Pendek</h4>
                  <div className="divide-y divide-slate-100 pl-4 text-xs text-slate-750">
                    {balSheet.liabilityItems.map((item: any) => (
                      <div key={item.accountCode} className="flex justify-between py-3">
                        <span className="font-medium text-slate-700">{item.accountCode} - {item.accountName}</span>
                        <span className="font-mono font-bold text-slate-900">{formatCurrency(item.balance)}</span>
                      </div>
                    ))}
                    {balSheet.liabilityItems.length === 0 && (
                      <div className="py-3 text-slate-400 italic pl-1">Tidak ada kewajiban tercatat</div>
                    )}
                  </div>
                </div>

                {/* Ekuitas */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-slate-800 text-[10px] uppercase tracking-widest pl-2 border-l-2 border-indigo-500">Ekuitas Pemilik (Equity)</h4>
                  <div className="divide-y divide-slate-100 pl-4 text-xs text-slate-750">
                    {balSheet.equityItems.map((item: any) => {
                      const isLabaBerjalan = item.accountCode === '33100';
                      return (
                        <div key={item.accountCode} className={`flex justify-between py-3 ${isLabaBerjalan ? 'font-bold bg-emerald-50/40 px-2 rounded-lg' : ''}`}>
                          <span className="font-medium text-slate-750">{item.accountCode} - {item.accountName}</span>
                          <span className={`font-mono ${isLabaBerjalan ? 'text-emerald-700 font-black' : 'font-bold text-slate-900'}`}>{formatCurrency(item.balance)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Total Liabilities + Equity Footer */}
                <div className="bg-slate-50/50 border border-slate-200/80 p-4 rounded-2xl flex justify-between items-center font-extrabold text-slate-900 text-xs">
                  <span className="uppercase tracking-wider">Total Kewajiban & Ekuitas</span>
                  <span className="font-mono text-sm font-black">{formatCurrency(balSheet.totalLiabilitiesAndEquity)}</span>
                </div>
              </div>
            </div>

            {/* Check Balance Status banner (no-print) */}
            <div className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-xs no-print ${
              balSheet.isBalanced 
                ? 'bg-emerald-50 border-emerald-150 text-emerald-800' 
                : 'bg-rose-50 border-rose-150 text-rose-800'
            }`}>
              <div className="flex items-center gap-2.5 font-bold">
                {balSheet.isBalanced ? (
                  <>
                    <CheckCircle size={16} className="text-emerald-600 shrink-0" />
                    <span>Neraca Seimbang (Balanced)! Persamaan Akuntansi: <strong>Aset = Kewajiban + Ekuitas</strong> terpenuhi sempurna.</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle size={16} className="text-rose-600 shrink-0" />
                    <span>Neraca TIDAK Seimbang! Selisih: <strong>{formatCurrency(balSheet.difference)}</strong></span>
                  </>
                )}
              </div>
              <div className="font-mono text-[11px] font-black">
                Diff: {formatCurrency(balSheet.difference)}
              </div>
            </div>
          </div>
        )}

        {/* Financial Paper Signatures (print-only) */}
        <div className="hidden print:flex justify-between items-center mt-16 text-xs text-slate-700" id="report-signatures">
          <div className="text-center w-44">
            <p className="font-medium text-slate-550">Dibuat Oleh,</p>
            <div className="h-20"></div>
            <p className="border-t border-slate-400 pt-1.5 font-extrabold text-slate-900">Staf Akuntansi & POS</p>
          </div>
          <div className="text-center w-44">
            <p className="font-medium text-slate-550">Diperiksa & Disetujui Oleh,</p>
            <div className="h-20"></div>
            <p className="border-t border-slate-400 pt-1.5 font-extrabold text-slate-900">Pemilik Bisnis (Tenant)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
