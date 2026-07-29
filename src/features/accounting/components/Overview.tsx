import React from 'react';
import { Branch, Tenant } from '../types';
import { Lock, Unlock, Shield, GitBranch, Terminal, RefreshCw, Layers, Sparkles, Receipt, CheckCircle, TrendingUp, AlertTriangle } from 'lucide-react';

interface OverviewProps {
  tenant: Tenant;
  branches: Branch[];
  selectedBranchId: string | 'consolidated';
  setSelectedBranchId: (id: string | 'consolidated') => void;
  selectedPeriod: string;
  lockedPeriods: string[];
  togglePeriodLock: (period: string) => void;
  getIncomeStatement: () => any;
  getBalanceSheet: () => any;
  accountsCount: number;
  journalsCount: number;
}

export default function Overview({
  tenant,
  branches,
  selectedBranchId,
  setSelectedBranchId,
  selectedPeriod,
  lockedPeriods,
  togglePeriodLock,
  getIncomeStatement,
  getBalanceSheet,
  accountsCount,
  journalsCount,
}: OverviewProps) {
  const incStmt = getIncomeStatement();
  const balSheet = getBalanceSheet();

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  const isPeriodLocked = (period: string) => lockedPeriods.includes(period);

  return (
    <div className="space-y-8" id="overview-container">
      {/* Welcome Banner */}
      <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold tracking-wider uppercase text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-md">
              POS Tenant Sandboxed Engine
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-slate-950 tracking-tight">
            Modul Akuntansi Multi-Tenant: <span className="text-indigo-600 font-extrabold">{tenant.name}</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-500 leading-relaxed max-w-2xl">
            Selamat datang di modul akuntansi inti berbasis **PSAK**. Semua jurnal keuangan di-posting otomatis via trigger basis data saat transaksi POS diselesaikan.
          </p>
        </div>

        {/* Quick Statistics Badge */}
        <div className="flex flex-wrap gap-3">
          <div className="bg-white border border-slate-200/80 py-2 px-4 rounded-xl text-center shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Jumlah Akun (COA)</span>
            <span className="text-lg font-black text-slate-900">{accountsCount}</span>
          </div>
          <div className="bg-white border border-slate-200/80 py-2 px-4 rounded-xl text-center shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Jurnal Terposting</span>
            <span className="text-lg font-black text-slate-900">{journalsCount}</span>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5" id="kpi-grid">
        
        {/* Revenue Card */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.01)] hover:border-slate-300/80 transition-all">
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Pendapatan</span>
            <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp size={14} />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <span className="font-mono text-lg font-extrabold text-slate-900">{formatCurrency(incStmt.totalRevenue)}</span>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Kode Akun Kelompok 4</p>
          </div>
        </div>

        {/* Expenses Card */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.01)] hover:border-slate-300/80 transition-all">
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Beban</span>
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 mt-1" />
          </div>
          <div className="mt-4 space-y-1">
            <span className="font-mono text-lg font-extrabold text-slate-900">{formatCurrency(incStmt.totalExpenses + incStmt.totalCOGS)}</span>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">HPP (5) + Beban Ops (6)</p>
          </div>
        </div>

        {/* Net Profit Card */}
        <div className={`border rounded-xl p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.01)] transition-all ${
          incStmt.netProfit >= 0 ? 'bg-emerald-50/30 border-emerald-200/60' : 'bg-rose-50/30 border-rose-200/60'
        }`}>
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Laba Bersih</span>
            <div className={`p-1.5 rounded-lg ${incStmt.netProfit >= 0 ? 'bg-emerald-100/50 text-emerald-700' : 'bg-rose-100/50 text-rose-700'}`}>
              <TrendingUp size={14} />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <span className={`font-mono text-lg font-extrabold ${incStmt.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {formatCurrency(incStmt.netProfit)}
            </span>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Laba/Rugi Tahun Berjalan</p>
          </div>
        </div>

        {/* Assets Card */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.01)] hover:border-slate-300/80 transition-all">
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Aset</span>
            <div className="p-1.5 bg-slate-50 text-slate-600 rounded-lg">
              <Layers size={14} />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <span className="font-mono text-lg font-extrabold text-slate-900">{formatCurrency(balSheet.totalAssets)}</span>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Lancar + Tetap (Net)</p>
          </div>
        </div>
      </div>

      {/* Visual Flow / Architecture Guide */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.01)] space-y-5">
        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest flex items-center gap-2">
          <Shield size={15} className="text-indigo-600" />
          <span>Arsitektur Posting Jurnal Otomatis</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center pt-1">
          {/* Step 1 */}
          <div className="bg-slate-50/60 border border-slate-200/60 p-5 rounded-2xl text-center space-y-2 transition-all hover:bg-slate-50">
            <div className="p-2.5 bg-white border border-slate-200 rounded-xl w-fit mx-auto text-slate-700">
              <Receipt size={20} />
            </div>
            <h4 className="text-xs font-extrabold text-slate-900">1. POS Transaction</h4>
            <p className="text-[10px] text-slate-400 leading-relaxed">Kasir checkout belanja atau bayar biaya operasional</p>
          </div>
          
          {/* Arrow */}
          <div className="hidden md:block text-center text-slate-300 font-bold text-sm">
            <span className="bg-slate-100 text-slate-400 rounded-full px-2 py-1 font-mono text-xs">─▶</span>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-50/60 border border-slate-200/60 p-5 rounded-2xl text-center space-y-2 transition-all hover:bg-slate-50">
            <div className="p-2.5 bg-white border border-slate-200 rounded-xl w-fit mx-auto text-slate-700">
              <Terminal size={20} />
            </div>
            <h4 className="text-xs font-extrabold text-slate-900">2. DB Trigger</h4>
            <p className="text-[10px] text-slate-400 leading-relaxed">PostgreSQL trigger menangkap status completed</p>
          </div>

          {/* Arrow */}
          <div className="hidden md:block text-center text-slate-300 font-bold text-sm">
            <span className="bg-slate-100 text-slate-400 rounded-full px-2 py-1 font-mono text-xs">─▶</span>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-50/60 border border-slate-200/60 p-5 rounded-2xl text-center space-y-2 transition-all hover:bg-slate-50">
            <div className="p-2.5 bg-white border border-slate-200 rounded-xl w-fit mx-auto text-slate-700">
              <GitBranch size={20} />
            </div>
            <h4 className="text-xs font-extrabold text-slate-900">3. Double-Entry Jurnal</h4>
            <p className="text-[10px] text-slate-400 leading-relaxed">Jurnal berimbang terposting otomatis (Debit=Kredit)</p>
          </div>
        </div>
      </div>

      {/* Grid: Tenant/Branch Isolation + Accounting Period Locking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Card: Multi-Tenant & Multi-Branch logic */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.01)] space-y-5">
          <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest flex items-center gap-2">
            <Sparkles size={15} className="text-indigo-600" />
            <span>Isolasi Multi-Tenant & Cabang</span>
          </h3>
          
          <div className="text-xs text-slate-500 space-y-4 leading-relaxed">
            <p>
              Sistem POS didesain dengan konsep **Multi-Tenancy** penuh di tingkat database, didukung isolasi dimensi per **Cabang (Multi-Branch)**:
            </p>
            
            <div className="space-y-3 pl-3.5 border-l-2 border-indigo-500">
              <div>
                <strong className="text-slate-800 block font-bold mb-0.5">1. Isolasi Multi-Tenant (COA Cloning)</strong>
                Setiap penyewa (Tenant) memiliki set Chart of Accounts sendiri. Saat mendaftar, COA default dikloning dengan isolasi <code className="font-mono bg-slate-50 border border-slate-100 text-indigo-600 px-1.5 py-0.5 rounded text-[10px] font-bold">tenant_id</code>. Tenant bebas menambah sub-akun baru tanpa merusak database tenant lainnya.
              </div>
              <div>
                <strong className="text-slate-800 block font-bold mb-0.5">2. Dimensi Analitik Cabang (Branch Dimension)</strong>
                Cabang bukan entitas hukum terpisah, melainkan dimensi pelaporan di setiap baris jurnal. Ini memungkinkan laporan laba rugi dievaluasi per cabang maupun dikonsolidasikan secara penuh.
              </div>
            </div>

            {/* Test toggle shortcut to show branch analytical dimension */}
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/60 flex flex-col gap-2.5">
              <span className="font-bold text-slate-700 text-[10px] uppercase tracking-wider">Uji Coba Ganti Filter Cabang Pelaporan:</span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedBranchId('consolidated')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                    selectedBranchId === 'consolidated' 
                      ? 'bg-slate-900 text-white shadow-sm' 
                      : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  Konsolidasi (Semua Cabang)
                </button>
                {branches.map(b => (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBranchId(b.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                      selectedBranchId === b.id 
                        ? 'bg-slate-900 text-white shadow-sm' 
                        : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Card: Period Locking (Tutup Buku) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.01)] space-y-5">
          <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest flex items-center gap-2">
            <Lock size={15} className="text-indigo-600" />
            <span>Kunci Periode Akuntansi (Tutup Buku)</span>
          </h3>

          <div className="text-xs text-slate-500 space-y-4 leading-relaxed">
            <p>
              Prinsip **Immutable Journal** menjaga integritas laporan keuangan. Jurnal yang telah terposting tidak boleh diedit atau dihapus secara bebas. Setelah tutup periode (closing), periode dikunci secara total.
            </p>

            <div className="bg-amber-50/50 border border-amber-200/60 p-4 rounded-xl text-slate-700 flex gap-3">
              <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed text-slate-600">
                Jika periode akuntansi berstatus **Locked**, database akan menolak seluruh upaya `INSERT` atau `UPDATE` transaksi POS baru pada tanggal tersebut demi menjamin keandalan audit trail.
              </p>
            </div>

            {/* Period status switches */}
            <div className="space-y-3">
              <h4 className="font-extrabold text-slate-800 text-[10px] uppercase tracking-wider">Kelola Penguncian Periode:</h4>
              
              {/* Period 2026-06 */}
              <div className="flex items-center justify-between p-3 bg-slate-50/60 rounded-xl border border-slate-200/60">
                <div>
                  <span className="font-mono font-bold text-slate-800 text-xs">Juni 2026 (2026-06)</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Periode tutup buku sebelumnya</span>
                </div>
                <button
                  onClick={() => togglePeriodLock('2026-06')}
                  className={`flex items-center gap-1.5 text-[10px] font-extrabold tracking-wider uppercase py-1.5 px-3.5 rounded-full transition-all ${
                    isPeriodLocked('2026-06')
                      ? 'bg-rose-50 text-rose-700 border border-rose-200/60 shadow-sm'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60 shadow-sm'
                  }`}
                  id="btn-lock-june"
                >
                  {isPeriodLocked('2026-06') ? (
                    <>
                      <Lock size={12} />
                      <span>Locked</span>
                    </>
                  ) : (
                    <>
                      <Unlock size={12} />
                      <span>Open</span>
                    </>
                  )}
                </button>
              </div>

              {/* Period 2026-07 */}
              <div className="flex items-center justify-between p-3 bg-slate-50/60 rounded-xl border border-slate-200/60">
                <div>
                  <span className="font-mono font-bold text-slate-800 text-xs">Juli 2026 (2026-07)</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Periode akuntansi berjalan</span>
                </div>
                <button
                  onClick={() => togglePeriodLock('2026-07')}
                  className={`flex items-center gap-1.5 text-[10px] font-extrabold tracking-wider uppercase py-1.5 px-3.5 rounded-full transition-all ${
                    isPeriodLocked('2026-07')
                      ? 'bg-rose-50 text-rose-700 border border-rose-200/60 shadow-sm'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60 shadow-sm'
                  }`}
                  id="btn-lock-july"
                >
                  {isPeriodLocked('2026-07') ? (
                    <>
                      <Lock size={12} />
                      <span>Locked</span>
                    </>
                  ) : (
                    <>
                      <Unlock size={12} />
                      <span>Open</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
