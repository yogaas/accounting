import React, { useState, useEffect } from 'react';
import { Account, LedgerEntry, Branch } from '../types';
import { BookMarked, Search, AlertCircle, RefreshCw, Calendar, Tag, Layers, ArrowUpRight } from 'lucide-react';
import SearchableSelect from '../../../components/ui/SearchableSelect';


interface LedgerExplorerProps {
  accounts: Account[];
  branches: Branch[];
  selectedBranchId: string | 'consolidated';
  setSelectedBranchId: (id: string | 'consolidated') => void;
  getLedgerForAccount: (accountId: string) => {
    openingBalance: { debit: number; credit: number; balance: number };
    mutations: LedgerEntry[];
    closingBalance: { balance: number };
  };
}

export default function LedgerExplorer({
  accounts,
  branches,
  selectedBranchId,
  setSelectedBranchId,
  getLedgerForAccount,
}: LedgerExplorerProps) {
  // Select first active account by default
  const activeAccounts = accounts.filter(a => a.isActive).sort((a, b) => a.accountCode.localeCompare(b.accountCode));
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');

  useEffect(() => {
    if (activeAccounts.length > 0 && !selectedAccountId) {
      setSelectedAccountId(activeAccounts[0].id);
    }
  }, [activeAccounts, selectedAccountId]);

  const selectedAccount = accounts.find(a => a.id === selectedAccountId);
  const ledgerData = selectedAccountId ? getLedgerForAccount(selectedAccountId) : {
    openingBalance: { debit: 0, credit: 0, balance: 0 },
    mutations: [],
    closingBalance: { balance: 0 }
  };

  const { openingBalance, mutations, closingBalance } = ledgerData;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="space-y-8" id="ledger-explorer-container">
      {/* Header */}
      <div className="border-b border-slate-200/80 pb-5">
        <h2 className="text-lg font-black text-slate-900 tracking-tight" id="ledger-title">Buku Besar (General Ledger)</h2>
        <p className="text-xs text-slate-500 mt-1">
          Lacak mutasi debit, kredit, dan hitung saldo berjalan (running balance) historis per akun secara real-time.
        </p>
      </div>

      {/* Controls Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 flex-1">
          
          {/* Account selector */}
          <div className="flex flex-col gap-1.5 flex-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Pilih Akun Buku Besar</label>
            <SearchableSelect
              options={activeAccounts.map(a => ({
                value: a.id,
                label: `${a.accountCode} - ${a.accountName} (${a.accountCategory.toUpperCase()})`
              }))}
              value={selectedAccountId}
              onChange={(val) => setSelectedAccountId(val)}
              className="w-full"
              id="select-ledger-account"
            />
          </div>

          {/* Branch dimension filter */}
          <div className="flex flex-col gap-1.5 w-full md:w-64">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Filter Cabang (Dimensi Analitik)</label>
            <SearchableSelect
              options={[
                { value: "consolidated", label: "Semua Cabang (Consolidated)" },
                ...branches.map(b => ({ value: b.id, label: `${b.name} (${b.code})` }))
              ]}
              value={selectedBranchId}
              onChange={(val) => setSelectedBranchId(val)}
              className="w-full"
              id="select-ledger-branch"
            />
          </div>
        </div>
      </div>

      {/* Ledger Card Container */}
      {selectedAccount ? (
        <div className="space-y-6">
          {/* Card Summary Info */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="ledger-summary-grid">
            {/* Account Code & Name */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Nama Akun</span>
              <div className="mt-3">
                <span className="font-mono text-[9px] font-black text-slate-500 bg-slate-100 border border-slate-200/60 px-2 py-0.5 rounded-md mr-1 uppercase">
                  {selectedAccount.accountCode}
                </span>
                <span className="font-black text-slate-900 text-sm block mt-2 tracking-tight">{selectedAccount.accountName}</span>
              </div>
            </div>

            {/* Category & Normal Balance */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Klasifikasi & Saldo Normal</span>
              <div className="mt-3">
                <span className="capitalize font-extrabold text-slate-800 text-xs flex items-center gap-1">
                  <Layers size={13} className="text-slate-400" />
                  {selectedAccount.accountCategory}
                  {selectedAccount.subType ? ` (${selectedAccount.subType})` : ''}
                </span>
                <span className={`font-mono text-[10px] font-extrabold block mt-1 uppercase ${
                  selectedAccount.normalBalance === 'debit' ? 'text-emerald-700' : 'text-indigo-700'
                }`}>
                  Normal: {selectedAccount.normalBalance}
                </span>
              </div>
            </div>

            {/* Opening Balance Card */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Saldo Awal Periode</span>
              <div className="mt-3">
                <span className="font-mono font-black text-sm text-slate-700">
                  {formatCurrency(openingBalance.balance)}
                </span>
                <span className="text-[9px] text-slate-400 block mt-1 font-semibold leading-relaxed">
                  Snapshot atau dynamic carry-forward
                </span>
              </div>
            </div>

            {/* Ending Balance */}
            <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 flex flex-col justify-between shadow-sm border border-slate-850">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Saldo Akhir Periode</span>
              <div className="mt-3">
                <span className="font-mono font-black text-base text-emerald-300">
                  {formatCurrency(closingBalance.balance)}
                </span>
                <span className="text-[9px] text-slate-400 block mt-1 font-semibold flex items-center gap-1">
                  <ArrowUpRight size={11} className="text-emerald-400 shrink-0" />
                  Real-time up to end of period
                </span>
              </div>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse" id="ledger-table">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-extrabold text-[10px] tracking-widest uppercase border-b border-slate-200/80">
                    <th className="py-3 px-5 w-28">Tanggal</th>
                    <th className="py-3 px-5 w-36 font-mono">No. Referensi</th>
                    <th className="py-3 px-5">Keterangan / Deskripsi</th>
                    <th className="py-3 px-5 w-40">Cabang</th>
                    <th className="py-3 px-5 w-32 text-right font-bold">Debit</th>
                    <th className="py-3 px-5 w-32 text-right font-bold">Kredit</th>
                    <th className="py-3 px-5 w-36 text-right font-bold">Saldo Berjalan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
                  {/* Formal Saldo Awal Row */}
                  <tr className="bg-slate-50/40 font-semibold border-b border-slate-200/40">
                    <td className="py-3 px-5 font-mono text-slate-400">-</td>
                    <td className="py-3 px-5 font-mono text-slate-500 font-black tracking-wider text-[10px] uppercase">
                      [SALDO AWAL]
                    </td>
                    <td className="py-3 px-5 text-slate-500">Saldo awal untuk periode berjalan</td>
                    <td className="py-3 px-5 text-slate-400 italic">N/A</td>
                    <td className="py-3 px-5 text-right font-mono text-slate-400">-</td>
                    <td className="py-3 px-5 text-right font-mono text-slate-400">-</td>
                    <td className="py-3 px-5 text-right font-mono font-bold text-slate-800 bg-slate-50/60">
                      {formatCurrency(openingBalance.balance)}
                    </td>
                  </tr>

                  {mutations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-slate-400 italic">
                        Tidak ada transaksi (mutasi) dalam periode ini.
                      </td>
                    </tr>
                  ) : (
                    mutations.map((row, idx) => (
                      <tr key={row.id} className="hover:bg-slate-50/20 transition-colors">
                        <td className="py-3 px-5 font-mono text-slate-500">{row.date}</td>
                        <td className="py-3 px-5 font-mono font-extrabold text-slate-900">{row.referenceNumber}</td>
                        <td className="py-3 px-5 font-bold text-slate-800">{row.description}</td>
                        <td className="py-3 px-5 text-slate-500 font-semibold">{row.branchName}</td>
                        <td className="py-3 px-5 text-right font-mono font-extrabold text-emerald-700">
                          {row.debit > 0 ? formatCurrency(row.debit) : '-'}
                        </td>
                        <td className="py-3 px-5 text-right font-mono font-extrabold text-indigo-700">
                          {row.credit > 0 ? formatCurrency(row.credit) : '-'}
                        </td>
                        <td className="py-3 px-5 text-right font-mono font-black text-slate-900 bg-slate-50/40">
                          {formatCurrency(row.balanceAfter)}
                        </td>
                      </tr>
                    ))
                  )}

                  {/* Formal Saldo Akhir Row */}
                  <tr className="bg-slate-100/50 font-black border-t border-slate-200">
                    <td className="py-3 px-5 font-mono text-slate-400">-</td>
                    <td className="py-3 px-5 font-mono text-slate-600 tracking-wider text-[10px] uppercase">
                      [SALDO AKHIR]
                    </td>
                    <td className="py-3 px-5 text-slate-600">Saldo akhir kumulatif penutupan periode</td>
                    <td className="py-3 px-5 text-slate-400 italic">N/A</td>
                    <td className="py-3 px-5 text-right font-mono text-slate-400">-</td>
                    <td className="py-3 px-5 text-right font-mono text-slate-400">-</td>
                    <td className="py-3 px-5 text-right font-mono text-slate-900 bg-slate-100">
                      {formatCurrency(closingBalance.balance)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-16 bg-white border border-slate-200/80 rounded-2xl text-slate-400 text-xs font-semibold shadow-sm">
          <BookMarked size={36} className="text-slate-300 mb-3" />
          <span>Pilih akun terlebih dahulu untuk melihat mutasi buku besar.</span>
        </div>
      )}
    </div>
  );
}
