import React, { useState } from 'react';
import { AccountingPeriod, PeriodReopenLog, OpeningBalance, Account, Branch } from '../types';
import { Calendar, Lock, Unlock, RotateCcw, ClipboardList, ShieldAlert, CheckCircle2, UserCheck, HelpCircle } from 'lucide-react';

interface PeriodManagerProps {
  accounts: Account[];
  branches: Branch[];
  accountingPeriods: AccountingPeriod[];
  openingBalances: OpeningBalance[];
  periodReopenLogs: PeriodReopenLog[];
  closePeriod: (periodId: string, userId: string) => void;
  reopenPeriod: (periodId: string, userId: string, reason: string) => void;
}

export default function PeriodManager({
  accounts,
  branches,
  accountingPeriods,
  openingBalances,
  periodReopenLogs,
  closePeriod,
  reopenPeriod,
}: PeriodManagerProps) {
  const [selectedUser, setSelectedUser] = useState<string>('Super Admin');
  const [reopenReason, setReopenReason] = useState<string>('');
  const [activeReopenPeriodId, setActiveReopenPeriodId] = useState<string | null>(null);
  const [showConfirmCloseId, setShowConfirmCloseId] = useState<string | null>(null);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  const handleCloseClick = (periodId: string) => {
    setShowConfirmCloseId(periodId);
  };

  const confirmClose = (periodId: string) => {
    closePeriod(periodId, selectedUser);
    setShowConfirmCloseId(null);
  };

  const handleReopenClick = (periodId: string) => {
    setActiveReopenPeriodId(periodId);
    setReopenReason('');
  };

  const confirmReopen = (periodId: string) => {
    if (!reopenReason.trim()) {
      alert('Alasan pembukaan kembali wajib diisi!');
      return;
    }
    reopenPeriod(periodId, selectedUser, reopenReason);
    setActiveReopenPeriodId(null);
  };

  return (
    <div className="space-y-8" id="period-manager-container">
      {/* Header */}
      <div className="border-b border-slate-200/80 pb-5">
        <h2 className="text-lg font-black text-slate-900 tracking-tight" id="period-title">Periode Akuntansi & Tutup Buku (Closing)</h2>
        <p className="text-xs text-slate-500 mt-1">
          Kunci periode jurnal transaksi secara bulanan/tahunan untuk mencegah entri data ganda (tampering), melakukan carry-forward saldo, dan menjalankan penutupan nominal PSAK.
        </p>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Periods List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <span className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Calendar size={15} className="text-indigo-600" />
                Daftar Periode Finansial
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Tenant-isolated periods</span>
            </div>

            <div className="divide-y divide-slate-100">
              {accountingPeriods.map((period) => {
                const isClosed = period.status === 'closed';
                const isDec = period.periodKey.endsWith('-12');
                
                return (
                  <div key={period.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/10 transition-colors">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-800">{period.periodName}</span>
                        <span className="font-mono text-[10px] font-bold text-slate-400 bg-slate-100 border border-slate-200/50 px-2 py-0.5 rounded-md uppercase">
                          {period.periodKey}
                        </span>
                        {isDec && (
                          <span className="text-[9px] bg-indigo-50 border border-indigo-200/60 text-indigo-700 font-bold px-1.5 py-0.5 rounded-md">
                            Tutup Tahun
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Rentang Tanggal: {period.startDate} s/d {period.endDate}
                      </p>
                      
                      {isClosed ? (
                        <div className="flex items-center gap-2 text-[11px] text-emerald-700 font-semibold bg-emerald-50/55 border border-emerald-100 rounded-lg px-2.5 py-1 w-fit">
                          <CheckCircle2 size={13} className="shrink-0" />
                          <span>Terkunci (Closed) oleh {period.closedBy} pada {new Date(period.closedAt || '').toLocaleString('id-ID')}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-[11px] text-indigo-600 font-semibold bg-indigo-50/55 border border-indigo-100 rounded-lg px-2.5 py-1 w-fit">
                          <Unlock size={13} className="shrink-0 animate-pulse" />
                          <span>Terbuka (Open) - Siap Menerima Entri Transaksi</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 sm:self-center">
                      {!isClosed ? (
                        <button
                          onClick={() => handleCloseClick(period.id)}
                          className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-sm transition-all cursor-pointer"
                        >
                          <Lock size={12} />
                          <span>Tutup Buku</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleReopenClick(period.id)}
                          className="flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-sm transition-all cursor-pointer"
                        >
                          <RotateCcw size={12} className="text-slate-400" />
                          <span>Buka Kembali</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Confirm Close Prompt */}
          {showConfirmCloseId && (() => {
            const period = accountingPeriods.find(p => p.id === showConfirmCloseId);
            if (!period) return null;
            const isDec = period.periodKey.endsWith('-12');
            return (
              <div className="bg-slate-900 text-white p-5 rounded-2xl space-y-4 border border-slate-800 animate-fadeIn">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-slate-800 text-amber-400 rounded-xl">
                    <ShieldAlert size={20} className="shrink-0" />
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">Konfirmasi Tutup Buku: {period.periodName}</h3>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Tutup buku bulanan akan mengunci periode ini agar tidak ada entri jurnal baru. Saldo akhir seluruh akun akan secara otomatis snapshot diduplikasi sebagai saldo awal untuk periode berikutnya.
                    </p>
                    {isDec && (
                      <p className="text-[11px] text-amber-300 font-semibold mt-2 leading-relaxed bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20">
                        ⚠️ DETEKSI AKHIR TAHUN: Karena ini periode Desember, sistem secara otomatis akan menjalankan proses Tutup Buku & Tutup Tahun PSAK: menutup (zeroing) semua akun nominal (Pendapatan, HPP, Beban) dan memindahkan selisih laba bersih tahun berjalan ke akun Laba Ditahan (33000) melalui Jurnal Penutup otomatis!
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2 border-t border-slate-800">
                  <div className="flex items-center gap-2 bg-slate-850 px-3 py-1.5 rounded-lg">
                    <UserCheck size={13} className="text-slate-400" />
                    <span className="text-[10px] text-slate-400 mr-2">Otorisasi User:</span>
                    <select
                      value={selectedUser}
                      onChange={(e) => setSelectedUser(e.target.value)}
                      className="bg-transparent border-none text-[11px] font-bold text-slate-200 focus:outline-none"
                    >
                      <option value="Super Admin" className="bg-slate-900 text-white">Super Admin</option>
                      <option value="Supervisor Accounting" className="bg-slate-900 text-white">Supervisor Accounting</option>
                      <option value="Finance Manager" className="bg-slate-900 text-white">Finance Manager</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowConfirmCloseId(null)}
                      className="px-3 py-1.5 text-[11px] font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      onClick={() => confirmClose(period.id)}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black px-4 py-1.5 rounded-lg shadow-sm transition-all cursor-pointer"
                    >
                      Proses Closing Now
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Confirm Reopen Modal / Block */}
          {activeReopenPeriodId && (() => {
            const period = accountingPeriods.find(p => p.id === activeReopenPeriodId);
            if (!period) return null;
            return (
              <div className="bg-white border-2 border-indigo-600 p-5 rounded-2xl space-y-4 shadow-md animate-fadeIn">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                    <RotateCcw size={20} className="shrink-0" />
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Audit-Trail Otorisasi Pembukaan Kembali: {period.periodName}</h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                      Sesuai dengan regulasi audit dan kontrol PSAK, pembukaan kembali periode yang telah dikunci mewajibkan pengisian berita acara (alasan koreksi) untuk dicatat pada log audit-trail permanen.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Alasan Pembukaan Kembali (Berita Acara Koreksi)</label>
                    <textarea
                      placeholder="Masukkan alasan koreksi transaksi, misal: Koreksi jurnal penjualan cabang 1 atau Audit penyesuaian akhir tahun..."
                      value={reopenReason}
                      onChange={(e) => setReopenReason(e.target.value)}
                      className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none h-20"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/50">
                      <UserCheck size={13} className="text-slate-400" />
                      <span className="text-[10px] text-slate-500 mr-2">Otorisasi Reopen:</span>
                      <select
                        value={selectedUser}
                        onChange={(e) => setSelectedUser(e.target.value)}
                        className="bg-transparent border-none text-[11px] font-bold text-slate-700 focus:outline-none"
                      >
                        <option value="Super Admin">Super Admin</option>
                        <option value="Supervisor Accounting">Supervisor Accounting</option>
                        <option value="Finance Manager">Finance Manager</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveReopenPeriodId(null)}
                        className="px-3 py-1.5 text-[11px] font-bold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        onClick={() => confirmReopen(period.id)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black px-4 py-1.5 rounded-lg shadow-sm transition-all cursor-pointer"
                      >
                        Verifikasi & Buka Kunci
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Audit Trail logs */}
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <ClipboardList size={15} className="text-slate-500" />
              <span className="text-xs font-black text-slate-900 uppercase tracking-wider">Log Audit-Trail Pembukaan Kembali (Reopen Logs)</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-extrabold text-[9px] tracking-widest uppercase border-b border-slate-200/80">
                    <th className="py-2 px-5">Waktu Log</th>
                    <th className="py-2 px-5">Periode</th>
                    <th className="py-2 px-5">Eksekutor</th>
                    <th className="py-2 px-5">Berita Acara / Alasan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
                  {periodReopenLogs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-8 text-slate-400 font-semibold italic">
                        Tidak ada riwayat pembukaan kembali periode (Sistem Terkendali Baik).
                      </td>
                    </tr>
                  ) : (
                    periodReopenLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/20">
                        <td className="py-2.5 px-5 font-mono text-slate-400 text-[10px]">
                          {new Date(log.reopenedAt).toLocaleString('id-ID')}
                        </td>
                        <td className="py-2.5 px-5 font-bold text-slate-800">{log.periodKey}</td>
                        <td className="py-2.5 px-5 font-extrabold text-indigo-700">{log.reopenedBy}</td>
                        <td className="py-2.5 px-5 text-slate-600 font-medium">{log.reason}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Explanation of Rules & Active Snapshot preview */}
        <div className="space-y-6">
          {/* Rules explanation panel */}
          <div className="bg-indigo-900 text-indigo-100 rounded-2xl p-6 space-y-4 border border-indigo-950 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
              <UserCheck size={14} className="text-indigo-300" />
              Sistem Tutup Buku PSAK
            </h3>
            
            <div className="text-[11px] leading-relaxed text-indigo-200 space-y-3">
              <p>
                <strong>1. Kontrol Integritas Data:</strong> Mengunci periode bertujuan mencegah operator kasir atau staff finance menyunting, menyisipkan, atau menghapus transaksi historis yang periodenya sudah dilaporkan ke kantor pajak.
              </p>
              <p>
                <strong>2. Snapshot Saldo Awal:</strong> Saat Tutup Buku berjalan, sistem mengambil saldo akhir semua akun riil (Aset, Kewajiban, Ekuitas) lalu menduplikatnya sebagai saldo awal periode berikutnya untuk menjamin kontinuitas laporan keuangan.
              </p>
              <p>
                <strong>3. Zeroing Akun Nominal:</strong> Sesuai PSAK 1, pada penutupan akhir tahun (Desember), akun nominal pendapatan dan biaya dinolkan (zeroed-out) ke akun Laba Ditahan, memulai tahun fiskal baru dari nol.
              </p>
            </div>
          </div>

          {/* Opening Balances Snapshot Summary */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4 shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Database Snapshot Saldo</span>
              <span className="text-[9px] bg-slate-100 px-2 py-0.5 rounded-full font-mono text-slate-500">
                {openingBalances.length} Records
              </span>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Snapshot saldo awal yang berhasil dibuat dan disimpan di database `opening_balances`:
              </p>

              {openingBalances.length === 0 ? (
                <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-100">
                  <HelpCircle size={24} className="mx-auto text-slate-300 mb-1" />
                  <span className="text-[10px] text-slate-400 font-medium block">Belum ada snapshot tersimpan. Silakan jalankan 'Tutup Buku' untuk memicu snapshot!</span>
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto divide-y divide-slate-150 pr-1">
                  {openingBalances.map((ob) => {
                    const accObj = accounts.find(a => a.id === ob.accountId);
                    const branchObj = branches.find(b => b.id === ob.branchId);
                    const isDebit = (ob.openingDebit ?? 0) > (ob.openingCredit ?? 0);
                    const amount = isDebit ? ob.openingDebit : ob.openingCredit;
                    
                    return (
                      <div key={ob.id} className="py-2 flex justify-between items-center text-[10px] gap-2">
                        <div className="truncate">
                          <span className="font-mono text-[9px] text-slate-400 bg-slate-50 border border-slate-200 px-1 py-0.5 rounded mr-1">
                            {accObj?.accountCode || 'Acc'}
                          </span>
                          <span className="font-semibold text-slate-700 truncate">{accObj?.accountName || 'Unknown'}</span>
                          <span className="text-[8px] text-slate-400 block">
                            {branchObj ? branchObj.name : 'Consolidated'} ({ob.periodKey})
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono font-bold text-slate-800">{formatCurrency(amount)}</span>
                          <span className={`text-[8px] font-extrabold block uppercase ${isDebit ? 'text-emerald-600' : 'text-indigo-600'}`}>
                            {isDebit ? 'DB' : 'CR'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
