import React, { useState } from 'react';
import { JournalEntry, JournalEntryLine, PosTransaction, Branch, Account } from '../types';
import { Activity, AlertCircle, Trash2, ArrowRightLeft, BookOpen, CheckCircle, Database, HelpCircle, Layers, Calendar, Landmark } from 'lucide-react';
import SearchableSelect from '../../../components/ui/SearchableSelect';


interface JournalSimulatorProps {
  branches: Branch[];
  accounts: Account[];
  transactions: PosTransaction[];
  journalEntries: JournalEntry[];
  journalLines: JournalEntryLine[];
  lockedPeriods: string[];
  triggerPosTransaction: (txData: Omit<PosTransaction, 'id' | 'tenantId'>) => { journalEntry: JournalEntry; lines: JournalEntryLine[] };
  deleteTransactionWithJournal: (txId: string) => void;
}

export default function JournalSimulator({
  branches,
  accounts,
  transactions,
  journalEntries,
  journalLines,
  lockedPeriods,
  triggerPosTransaction,
  deleteTransactionWithJournal,
}: JournalSimulatorProps) {
  // Simulator State
  const [txType, setTxType] = useState<'sale_cash' | 'sale_card' | 'purchase_stock' | 'petty_cash_expense' | 'stock_adjustment' | 'shift_closing'>('sale_cash');
  const [selectedBranchId, setSelectedBranchId] = useState(branches[0]?.id || '');
  const [txDate, setTxDate] = useState('2026-07-28');
  const [amount, setAmount] = useState<number>(350000);
  const [cogs, setCogs] = useState<number>(175000);
  const [refNo, setRefNo] = useState('POS-101');
  const [details, setDetails] = useState('Penjualan Espresso & Croissant - Shift Pagi');
  
  // UI filter states
  const [filterBranchId, setFilterBranchId] = useState<string | 'all'>('all');
  const [filterSource, setFilterSource] = useState<string | 'all'>('all');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Handle changing transaction type to prefill defaults
  const handleTxTypeChange = (type: any) => {
    setTxType(type);
    setErrorMsg('');
    setSuccessMsg('');

    if (type === 'sale_cash') {
      setAmount(450000);
      setCogs(220000);
      setRefNo('POS-102');
      setDetails('Penjualan Kopi Susu Aren Tunai - Shift Pagi');
    } else if (type === 'sale_card') {
      setAmount(850000);
      setCogs(410000);
      setRefNo('POS-103');
      setDetails('Penjualan Paket Hampers Kopi EDC Mandiri');
    } else if (type === 'purchase_stock') {
      setAmount(2500000);
      setCogs(0);
      setRefNo('PO-021');
      setDetails('Pembelian 50 Kg Biji Kopi Arabika Toraja');
    } else if (type === 'petty_cash_expense') {
      setAmount(180000);
      setCogs(0);
      setRefNo('EXP-032');
      setDetails('Pembelian Tissue, Gelas Plastik, & Sedotan');
    } else if (type === 'stock_adjustment') {
      setAmount(-95000); // Shortage
      setCogs(0);
      setRefNo('SO-005');
      setDetails('Stock Opname Bulanan - Selisih Kurang Susu UHT');
    } else if (type === 'shift_closing') {
      setAmount(1200000);
      setCogs(0);
      setRefNo('SHIFT-003');
      setDetails('Setor Kas Hasil Penjualan Shift Pagi ke Brankas Utama');
    }
  };

  const handlePostTx = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!selectedBranchId) {
      setErrorMsg('Pilih cabang terlebih dahulu!');
      return;
    }

    try {
      const result = triggerPosTransaction({
        branchId: selectedBranchId,
        transactionDate: txDate,
        type: txType,
        amount: Number(amount),
        costOfGoodsSold: (txType === 'sale_cash' || txType === 'sale_card') ? Number(cogs) : undefined,
        details,
        referenceNo: refNo,
      });

      setSuccessMsg(`Transaksi POS Berhasil Diposting! Jurnal ${result.journalEntry.referenceNumber} terbentuk berimbang.`);
      
      // Auto-increment POS ref
      if (txType.startsWith('sale')) {
        const nextNum = parseInt(refNo.split('-')[1]) + 1;
        setRefNo(`POS-${nextNum}`);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat memposting jurnal.');
    }
  };

  const handleDeleteTx = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus transaksi ini? Jurnal double-entry terkait akan di-rollback otomatis.')) {
      try {
        deleteTransactionWithJournal(id);
        setSuccessMsg('Transaksi dan jurnal berimbang berhasil di-rollback.');
      } catch (err: any) {
        setErrorMsg(err.message);
      }
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  // Filtered Journals calculation
  const displayedEntries = journalEntries.filter(je => {
    const lines = journalLines.filter(l => l.journalEntryId === je.id);
    const matchesBranch = filterBranchId === 'all' || lines.some(l => l.branchId === filterBranchId);
    const matchesSource = filterSource === 'all' || je.sourceType === filterSource;
    return matchesBranch && matchesSource;
  });

  return (
    <div className="space-y-8" id="journal-simulator-container">
      {/* Page Header */}
      <div className="border-b border-slate-200/80 pb-5">
        <h2 className="text-lg font-black text-slate-900 tracking-tight" id="journal-title">Auto-Posting Jurnal Simulator</h2>
        <p className="text-xs text-slate-500 mt-1">
          Simulasikan bagaimana transaksi POS di kasir memicu trigger database untuk secara otomatis menghasilkan jurnal double-entry yang presisi dan berimbang.
        </p>
      </div>

      {/* Grid Layout: Left Simulator, Right Explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Trigger Form */}
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.01)] space-y-5">
          <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest flex items-center gap-2">
            <Activity size={15} className="text-indigo-600" />
            <span>1. Trigger Transaksi POS Kasir</span>
          </h3>

          <form onSubmit={handlePostTx} className="space-y-4" id="pos-simulation-form">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Transaction Type */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tipe Transaksi POS</label>
                <SearchableSelect
                  options={[
                    { value: "sale_cash", label: "Penjualan Tunai (Cash Sale)" },
                    { value: "sale_card", label: "Penjualan Kartu EDC (Card Sale)" },
                    { value: "purchase_stock", label: "Pembelian Persediaan (Purchase Stock)" },
                    { value: "petty_cash_expense", label: "Pengeluaran Kas Kecil (Expense)" },
                    { value: "stock_adjustment", label: "Penyesuaian Stok (Stock Adjustment)" },
                    { value: "shift_closing", label: "Setoran Shift Kasir (Shift Deposit)" }
                  ]}
                  value={txType}
                  onChange={(val) => handleTxTypeChange(val)}
                  className="w-full"
                />
              </div>

              {/* Branch Selection */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Cabang Penjual</label>
                <SearchableSelect
                  options={branches.map(b => ({ value: b.id, label: `${b.name} (${b.code})` }))}
                  value={selectedBranchId}
                  onChange={(val) => setSelectedBranchId(val)}
                  className="w-full"
                />
              </div>

              {/* Date */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Calendar size={12} className="text-slate-400" />
                  <span>Tanggal Transaksi</span>
                </label>
                <input
                  type="date"
                  required
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-bold text-slate-850 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono shadow-sm"
                />
              </div>

              {/* Reference No */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">No. Referensi POS</label>
                <input
                  type="text"
                  required
                  value={refNo}
                  onChange={(e) => setRefNo(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono shadow-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Amount */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  {txType === 'stock_adjustment' ? 'Nilai Selisih Stok (IDR - Positif=Lebih, Negatif=Kurang)' : 'Nilai Transaksi (IDR)'}
                </label>
                <input
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono shadow-sm"
                />
              </div>

              {/* COGS (visible on sales) */}
              {(txType === 'sale_cash' || txType === 'sale_card') && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Estimasi HPP / Harga Pokok (COGS)</label>
                  <input
                    type="number"
                    required
                    value={cogs}
                    onChange={(e) => setCogs(Number(e.target.value))}
                    className="bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-extrabold text-rose-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono shadow-sm"
                  />
                </div>
              )}
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Keterangan Jurnal</label>
              <input
                type="text"
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm"
              />
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="submit"
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 px-6 rounded-xl text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                id="btn-post-simulation"
              >
                <CheckCircle size={14} />
                <span>Trigger & Auto-Post Double-Entry Jurnal</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right column: DB Trigger Logic Explanation */}
        <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
          <div className="space-y-4">
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Database size={15} className="text-indigo-600" />
              <span>Logika Auto-Posting Database</span>
            </h3>

            <div className="text-xs text-slate-500 space-y-3 leading-relaxed">
              <p>
                Dalam rancangan sistem production-grade POS ini, jurnal tidak di-posting secara manual dari service layer aplikasi, melainkan melalui **PostgreSQL trigger** untuk keandalan data murni.
              </p>

              {txType === 'sale_cash' && (
                <div className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-[10px] border border-slate-850 space-y-1.5 shadow-sm leading-relaxed">
                  <div className="font-bold text-yellow-400 mb-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full"></span>
                    postgres_trigger: after_insert_sale
                  </div>
                  <div>-- Debit Kas di Kasir per shift</div>
                  <div className="text-emerald-400 font-bold">INSERT (11020, debit={formatCurrency(amount)})</div>
                  <div>-- Kredit Pendapatan Penjualan</div>
                  <div className="text-indigo-300 font-bold">INSERT (41000, credit={formatCurrency(amount)})</div>
                  <div className="text-slate-400">-- Auto COGS Trigger:</div>
                  <div className="text-emerald-400 font-bold">INSERT (51000, debit={formatCurrency(cogs)})</div>
                  <div className="text-indigo-300 font-bold">INSERT (11300, credit={formatCurrency(cogs)})</div>
                </div>
              )}

              {txType === 'sale_card' && (
                <div className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-[10px] border border-slate-850 space-y-1.5 shadow-sm leading-relaxed">
                  <div className="font-bold text-yellow-400 mb-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full"></span>
                    postgres_trigger: after_insert_sale_card
                  </div>
                  <div>-- Debit Piutang Kartu in-transit</div>
                  <div className="text-emerald-400 font-bold">INSERT (11200, debit={formatCurrency(amount)})</div>
                  <div>-- Kredit Pendapatan Penjualan</div>
                  <div className="text-indigo-300 font-bold">INSERT (41000, credit={formatCurrency(amount)})</div>
                  <div className="text-slate-400">-- Auto COGS Trigger:</div>
                  <div className="text-emerald-400 font-bold">INSERT (51000, debit={formatCurrency(cogs)})</div>
                  <div className="text-indigo-300 font-bold">INSERT (11300, credit={formatCurrency(cogs)})</div>
                </div>
              )}

              {txType === 'purchase_stock' && (
                <div className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-[10px] border border-slate-850 space-y-1.5 shadow-sm leading-relaxed">
                  <div className="font-bold text-yellow-400 mb-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full"></span>
                    postgres_trigger: after_insert_purchase
                  </div>
                  <div>-- Debit Persediaan Barang Dagang</div>
                  <div className="text-emerald-400 font-bold">INSERT (11300, debit={formatCurrency(amount)})</div>
                  <div>-- Kredit Hutang Usaha (Termin)</div>
                  <div className="text-indigo-300 font-bold">INSERT (21001, credit={formatCurrency(amount)})</div>
                </div>
              )}

              {txType === 'petty_cash_expense' && (
                <div className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-[10px] border border-slate-850 space-y-1.5 shadow-sm leading-relaxed">
                  <div className="font-bold text-yellow-400 mb-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full"></span>
                    postgres_trigger: after_insert_petty_expense
                  </div>
                  <div>-- Debit Beban Utilitas/Perlengkapan</div>
                  <div className="text-emerald-400 font-bold">INSERT (61xxx, debit={formatCurrency(amount)})</div>
                  <div>-- Kredit Kas Kecil</div>
                  <div className="text-indigo-300 font-bold">INSERT (11002, credit={formatCurrency(amount)})</div>
                </div>
              )}

              {txType === 'stock_adjustment' && (
                <div className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-[10px] border border-slate-850 space-y-1.5 shadow-sm leading-relaxed">
                  <div className="font-bold text-yellow-400 mb-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full"></span>
                    postgres_trigger: after_insert_stock_adjust
                  </div>
                  {amount < 0 ? (
                    <>
                      <div>-- Debit Beban Selisih Stok (Loss)</div>
                      <div className="text-emerald-400 font-bold">INSERT (51100, debit={formatCurrency(Math.abs(amount))})</div>
                      <div>-- Kredit Persediaan (Stok Hilang/Rusak)</div>
                      <div className="text-indigo-300 font-bold">INSERT (11300, credit={formatCurrency(Math.abs(amount))})</div>
                    </>
                  ) : (
                    <>
                      <div>-- Debit Persediaan (Surplus)</div>
                      <div className="text-emerald-400 font-bold">INSERT (11300, debit={formatCurrency(Math.abs(amount))})</div>
                      <div>-- Kredit Beban Selisih Stok (Gain)</div>
                      <div className="text-indigo-300 font-bold">INSERT (51100, credit={formatCurrency(Math.abs(amount))})</div>
                    </>
                  )}
                </div>
              )}

              {txType === 'shift_closing' && (
                <div className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-[10px] border border-slate-850 space-y-1.5 shadow-sm leading-relaxed">
                  <div className="font-bold text-yellow-400 mb-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full"></span>
                    postgres_trigger: after_shift_close_deposit
                  </div>
                  <div>-- Debit Kas Utama (Brankas)</div>
                  <div className="text-emerald-400 font-bold">INSERT (11001, debit={formatCurrency(amount)})</div>
                  <div>-- Kredit Kas di Tangan Kasir (Reset Kas Shift)</div>
                  <div className="text-indigo-300 font-bold">INSERT (11020, credit={formatCurrency(amount)})</div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-200">
            <h4 className="text-[10px] font-extrabold text-slate-900 uppercase tracking-wider mb-2">Manfaat Double-Entry database level:</h4>
            <ul className="list-disc pl-4 text-[11px] text-slate-500 space-y-1 leading-relaxed">
              <li>Mencegah asimetri jurnal (Debit !== Kredit)</li>
              <li>Menjamin audit trail tidak bisa dimanipulasi dari UI</li>
              <li>Keamanan multi-tenant terisolasi penuh</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Messages */}
      {errorMsg && (
        <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-semibold" id="journal-error">
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-xs font-semibold" id="journal-success">
          <CheckCircle size={16} className="shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Journal entries explorer (Buku Jurnal Umum) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <BookOpen size={15} className="text-indigo-600" />
              <span>2. Buku Jurnal Umum (General Journal Ledger)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Hasil posting transaksi double-entry berurutan sesuai kronologi.
            </p>
          </div>

          {/* Table Filters */}
          <div className="flex flex-wrap gap-2 text-xs">
            <SearchableSelect
              options={[
                { value: "all", label: "Semua Cabang (Consolidated)" },
                ...branches.map(b => ({ value: b.id, label: b.name }))
              ]}
              value={filterBranchId}
              onChange={(val) => setFilterBranchId(val)}
              className="w-48"
            />

            <SearchableSelect
              options={[
                { value: "all", label: "Semua Tipe Sumber" },
                { value: "sales", label: "Penjualan (Sales)" },
                { value: "purchases", label: "Pembelian (Purchases)" },
                { value: "cash_transactions", label: "Kasir / Petty Expense" },
                { value: "shift_closing", label: "Tutup Shift Kasir" },
                { value: "manual_adjustment", label: "Penyesuaian Manual / SO" }
              ]}
              value={filterSource}
              onChange={(val) => setFilterSource(val)}
              className="w-48"
            />
          </div>
        </div>

        {/* Journals Listing */}
        <div className="space-y-5" id="journal-list">
          {displayedEntries.length === 0 ? (
            <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-10 text-center text-slate-400 text-xs font-semibold">
              Tidak ada baris jurnal yang sesuai filter.
            </div>
          ) : (
            displayedEntries.map(entry => {
              const lines = journalLines.filter(l => l.journalEntryId === entry.id);
              const totalDebit = lines.reduce((sum, l) => sum + l.debit, 0);
              const totalCredit = lines.reduce((sum, l) => sum + l.credit, 0);
              const entryYearMonth = entry.entryDate.substring(0, 7);
              const isPeriodLocked = lockedPeriods.includes(entryYearMonth);

              // Map transaction link (if any)
              const matchedTx = transactions.find(tx => tx.id === entry.sourceId);

              return (
                <div
                  key={entry.id}
                  className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.01)] hover:border-slate-300/80 transition-all"
                  id={`journal-card-${entry.referenceNumber}`}
                >
                  {/* Journal header */}
                  <div className="bg-slate-50 border-b border-slate-200/80 px-5 py-3.5 flex flex-wrap justify-between items-center gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-[9px] font-black font-mono text-slate-500 bg-slate-200/60 border border-slate-200/80 px-2 py-0.5 rounded-md">
                        {entry.sourceType.toUpperCase()}
                      </span>
                      <h4 className="font-mono font-extrabold text-slate-900 text-xs">{entry.referenceNumber}</h4>
                      <span className="text-slate-200 font-light">|</span>
                      <span className="text-xs font-mono font-bold text-slate-500">{entry.entryDate}</span>
                      {isPeriodLocked && (
                        <span className="text-[9px] bg-rose-50 text-rose-700 border border-rose-100 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          Locked Period
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-xs text-slate-500 font-bold">
                        Balance: <span className="font-mono font-black text-slate-900">{formatCurrency(totalDebit)}</span>
                      </span>
                      {matchedTx && (
                        <button
                          onClick={() => handleDeleteTx(matchedTx.id)}
                          className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Hapus transaksi & batalkan jurnal"
                          id={`btn-delete-tx-${entry.referenceNumber}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Journal details description */}
                  <div className="px-5 py-2.5 bg-slate-50/20 border-b border-slate-200/60 text-xs text-slate-500 flex justify-between items-center">
                    <span><strong className="text-slate-700 font-extrabold">Keterangan:</strong> {entry.description}</span>
                    {matchedTx && (
                      <span className="font-mono text-[9px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 border border-slate-200/60 rounded">
                        Source Ref: {matchedTx.referenceNo}
                      </span>
                    )}
                  </div>

                  {/* Journal Lines Table */}
                  <div className="p-0 overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50/40 text-slate-400 font-extrabold text-[10px] tracking-widest uppercase border-b border-slate-200/80">
                          <th className="py-2.5 px-5 w-32 font-mono">Kode Akun</th>
                          <th className="py-2.5 px-5">Nama Akun</th>
                          <th className="py-2.5 px-5 w-40">Cabang (Dimensi)</th>
                          <th className="py-2.5 px-5 w-32 text-right">Debit</th>
                          <th className="py-2.5 px-5 w-32 text-right">Kredit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {lines.map(line => {
                          const acc = accounts.find(a => a.id === line.accountId);
                          const branchObj = branches.find(b => b.id === line.branchId);
                          const isCreditRow = line.credit > 0;
                          return (
                            <tr key={line.id} className="hover:bg-slate-50/20 transition-colors">
                              <td className="py-2.5 px-5 font-mono font-bold text-slate-400">
                                {acc?.accountCode || 'Unknown'}
                              </td>
                              <td className="py-2.5 px-5">
                                <div className={isCreditRow ? 'pl-8 text-slate-500 italic' : 'font-extrabold text-slate-900'}>
                                  {acc?.accountName || 'Unknown Account'}
                                </div>
                              </td>
                              <td className="py-2.5 px-5 text-slate-500 font-semibold">
                                {branchObj ? `${branchObj.name} (${branchObj.code})` : 'Consolidated'}
                              </td>
                              <td className="py-2.5 px-5 text-right font-mono font-extrabold text-emerald-700">
                                {line.debit > 0 ? formatCurrency(line.debit) : '-'}
                              </td>
                              <td className="py-2.5 px-5 text-right font-mono font-extrabold text-indigo-700">
                                {line.credit > 0 ? formatCurrency(line.credit) : '-'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
