import React, { useState } from 'react';
import { Account, AccountCategory, NormalBalance } from '../types';
import { AlertCircle, Check, HelpCircle, Plus, ToggleLeft, ToggleRight, Trash, Edit2, AlertTriangle } from 'lucide-react';
import SearchableSelect from '../../../components/ui/SearchableSelect';


interface COAManagerProps {
  accounts: Account[];
  addAccount: (accountData: Omit<Account, 'id' | 'tenantId' | 'isSystemAccount'>) => void;
  editAccount: (accountId: string, newName: string) => void;
  toggleAccountActive: (accountId: string) => void;
}

export default function COAManager({
  accounts,
  addAccount,
  editAccount,
  toggleAccountActive,
}: COAManagerProps) {
  const [activeTab, setActiveTab] = useState<AccountCategory | 'all'>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState('');

  // Form State
  const [formCategory, setFormCategory] = useState<AccountCategory>('asset');
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formNormalBalance, setFormNormalBalance] = useState<NormalBalance>('debit');
  const [formSubType, setFormSubType] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const categories: { key: AccountCategory; label: string; prefix: string; color: string }[] = [
    { key: 'asset', label: '1 - Aset (Assets)', prefix: '1', color: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    { key: 'liability', label: '2 - Kewajiban (Liabilities)', prefix: '2', color: 'bg-amber-50 text-amber-700 border-amber-100' },
    { key: 'equity', label: '3 - Ekuitas (Equity)', prefix: '3', color: 'bg-indigo-50 text-indigo-700 border-indigo-100' },
    { key: 'revenue', label: '4 - Pendapatan (Revenue)', prefix: '4', color: 'bg-blue-50 text-blue-700 border-blue-100' },
    { key: 'cogs', label: '5 - HPP (COGS)', prefix: '5', color: 'bg-rose-50 text-rose-700 border-rose-100' },
    { key: 'expense', label: '6 - Beban (Expenses)', prefix: '6', color: 'bg-orange-50 text-orange-700 border-orange-100' },
    { key: 'other', label: '7 - Lain-lain (Others)', prefix: '7', color: 'bg-slate-100 text-slate-700 border-slate-200' },
  ];

  const handleCategoryChange = (cat: AccountCategory) => {
    setFormCategory(cat);
    // Suggest first digit
    const catObj = categories.find(c => c.key === cat);
    if (catObj) {
      setFormCode(catObj.prefix);
      setFormNormalBalance(cat === 'asset' || cat === 'cogs' || cat === 'expense' ? 'debit' : 'credit');
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      addAccount({
        accountCode: formCode,
        accountName: formName,
        accountCategory: formCategory,
        normalBalance: formNormalBalance,
        subType: formSubType || undefined,
        isActive: true,
      });

      setSuccessMsg(`Akun "${formCode} - ${formName}" berhasil ditambahkan!`);
      setFormCode('');
      setFormName('');
      setFormSubType('');
      setShowAddForm(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menambahkan akun.');
    }
  };

  const startEdit = (acc: Account) => {
    setEditingAccountId(acc.id);
    setEditNameValue(acc.accountName);
  };

  const saveEdit = (id: string) => {
    if (!editNameValue.trim()) return;
    editAccount(id, editNameValue.trim());
    setEditingAccountId(null);
  };

  const handleToggleActive = (acc: Account) => {
    try {
      toggleAccountActive(acc.id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Filter accounts
  const filteredAccounts = accounts
    .filter(a => activeTab === 'all' || a.accountCategory === activeTab)
    .sort((a, b) => a.accountCode.localeCompare(b.accountCode));

  return (
    <div className="space-y-6" id="coa-manager-container">
      {/* Upper header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight" id="coa-title">Chart of Accounts (COA)</h2>
          <p className="text-xs text-slate-500 mt-1">
            Daftar akun akuntansi berstandar PSAK untuk pencatatan transaksi POS secara double-entry.
          </p>
        </div>
        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setErrorMsg('');
            setSuccessMsg('');
            handleCategoryChange('asset');
          }}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-950 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all shadow-sm"
          id="btn-toggle-add-account"
        >
          <Plus size={14} />
          <span>Tambah Akun Baru</span>
        </button>
      </div>

      {/* Messages */}
      {errorMsg && (
        <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-semibold" id="coa-error">
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-xs font-semibold" id="coa-success">
          <Check size={16} className="shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Slide-out / Expandable Add Form */}
      {showAddForm && (
        <form onSubmit={handleAddSubmit} className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-sm" id="add-account-form">
          <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest">Tambah Akun Baru ke Chart of Accounts</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Category selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Kategori</label>
              <SearchableSelect
                options={categories.map(c => ({ value: c.key, label: c.label }))}
                value={formCategory}
                onChange={(val) => handleCategoryChange(val as AccountCategory)}
                className="w-full"
                id="select-category"
              />
            </div>

            {/* Account Code */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <span>Kode Akun (5 Digit)</span>
                <HelpCircle size={12} className="text-slate-400" title="Digit pertama harus mewakili kategori akun" />
              </label>
              <input
                type="text"
                maxLength={5}
                required
                placeholder="misal 11003"
                value={formCode}
                onChange={(e) => setFormCode(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono"
                id="input-account-code"
              />
            </div>

            {/* Account Name */}
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nama Akun</label>
              <input
                type="text"
                required
                placeholder="misal Kas Cabang Depok"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                id="input-account-name"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Normal Balance */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Saldo Normal</label>
              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="normalBalance"
                    checked={formNormalBalance === 'debit'}
                    onChange={() => setFormNormalBalance('debit')}
                    className="accent-slate-900"
                  />
                  <span>Debit</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="normalBalance"
                    checked={formNormalBalance === 'credit'}
                    onChange={() => setFormNormalBalance('credit')}
                    className="accent-slate-900"
                  />
                  <span>Kredit (Credit)</span>
                </label>
              </div>
            </div>

            {/* Sub type for Aset */}
            {formCategory === 'asset' && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sub-Tipe Aset (Opsional)</label>
                <SearchableSelect
                  options={[
                    { value: "", label: "-- Tanpa Sub-Tipe --" },
                    { value: "Cash", label: "Cash (Kas)" },
                    { value: "Bank", label: "Bank" },
                    { value: "Receivable", label: "Receivable (Piutang)" },
                    { value: "Inventory", label: "Inventory (Persediaan)" },
                    { value: "Tax", label: "Tax (Pajak Masukan)" },
                    { value: "Prepaid", label: "Prepaid (Dibayar Dimuka)" },
                    { value: "Fixed Asset", label: "Fixed Asset (Aset Tetap)" },
                    { value: "Contra Asset", label: "Contra Asset (Penyusutan)" }
                  ]}
                  value={formSubType}
                  onChange={(val) => setFormSubType(val)}
                  className="w-full"
                  id="select-subtype"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="py-2 px-4 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="py-2 px-5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm"
            >
              Simpan Akun
            </button>
          </div>
        </form>
      )}

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200/80 pb-3" id="coa-tabs">
        <button
          onClick={() => setActiveTab('all')}
          className={`py-1.5 px-3.5 rounded-lg text-xs font-extrabold transition-all duration-200 ${
            activeTab === 'all'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          Semua Kategori ({accounts.length})
        </button>
        {categories.map(c => {
          const count = accounts.filter(a => a.accountCategory === c.key).length;
          return (
            <button
              key={c.key}
              onClick={() => setActiveTab(c.key)}
              className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-2 border ${
                activeTab === c.key
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200/80 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span>{c.label.split(' - ')[1].split(' (')[0]}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-extrabold ${
                activeTab === c.key ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Accounts List Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="coa-table">
            <thead>
              <tr className="bg-slate-50/70 text-slate-400 font-extrabold text-[10px] tracking-widest uppercase border-b border-slate-200/80">
                <th className="py-3.5 px-4 font-mono w-24">Kode Akun</th>
                <th className="py-3.5 px-4">Nama Akun</th>
                <th className="py-3.5 px-4">Kategori / Kelompok</th>
                <th className="py-3.5 px-4 w-32 text-center">Saldo Normal</th>
                <th className="py-3.5 px-4 w-36 text-center">Sistem Akun</th>
                <th className="py-3.5 px-4 w-32 text-center">Status</th>
                <th className="py-3.5 px-4 w-28 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
              {filteredAccounts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400 font-medium">
                    Tidak ada akun dalam kategori ini.
                  </td>
                </tr>
              ) : (
                filteredAccounts.map(acc => {
                  const categoryInfo = categories.find(c => c.key === acc.accountCategory);
                  const isParentCode = acc.accountCode.endsWith('00');
                  
                  return (
                    <tr
                      key={acc.id}
                      className={`hover:bg-slate-50/40 transition-colors ${
                        isParentCode ? 'bg-slate-50/50 font-extrabold text-slate-900' : ''
                      }`}
                      id={`coa-row-${acc.accountCode}`}
                    >
                      {/* Code */}
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {acc.accountCode}
                      </td>

                      {/* Name with Parent/Child indentation representation */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          {!isParentCode && (
                            <span className="text-slate-300 font-mono text-xs select-none pl-2 mr-1">└─</span>
                          )}
                          {editingAccountId === acc.id ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={editNameValue}
                                onChange={(e) => setEditNameValue(e.target.value)}
                                className="border border-slate-200 rounded px-2.5 py-1 text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                id={`edit-input-${acc.accountCode}`}
                              />
                              <button
                                onClick={() => saveEdit(acc.id)}
                                className="bg-slate-800 hover:bg-slate-900 text-white rounded p-1 text-xs"
                                id={`btn-save-${acc.accountCode}`}
                              >
                                <Check size={14} />
                              </button>
                            </div>
                          ) : (
                            <span className={acc.isActive ? 'text-slate-800 font-semibold' : 'text-slate-400 line-through'}>
                              {acc.accountName}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="py-3.5 px-4">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${categoryInfo?.color || ''}`}>
                          {acc.accountCategory.toUpperCase()}
                          {acc.subType ? ` / ${acc.subType}` : ''}
                        </span>
                      </td>

                      {/* Normal Balance */}
                      <td className="py-3.5 px-4 text-center font-bold capitalize">
                        <span className={acc.normalBalance === 'debit' ? 'text-emerald-700' : 'text-indigo-700'}>
                          {acc.normalBalance}
                        </span>
                      </td>

                      {/* System Account Badge */}
                      <td className="py-3.5 px-4 text-center">
                        {acc.isSystemAccount ? (
                          <span className="text-[10px] bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-0.5 rounded-md font-bold inline-flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
                            System Lock
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>

                      {/* Active Toggle Status */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggleActive(acc)}
                          disabled={acc.isSystemAccount}
                          className={`inline-flex items-center gap-1.5 transition-colors ${
                            acc.isSystemAccount
                              ? 'cursor-not-allowed opacity-80'
                              : 'cursor-pointer hover:opacity-80'
                          }`}
                          title={acc.isSystemAccount ? "Akun sistem tidak bisa dinonaktifkan" : "Klik untuk toggle status"}
                        >
                          {acc.isActive ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                              Aktif
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 border border-slate-200 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
                              Nonaktif
                            </span>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {editingAccountId !== acc.id && (
                            <button
                              onClick={() => startEdit(acc)}
                              className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                              title="Ubah nama akun"
                              id={`btn-edit-${acc.accountCode}`}
                            >
                              <Edit2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dynamic Rule Alert Card */}
      <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-5 flex gap-3 text-xs text-slate-600">
        <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="font-extrabold text-slate-800 uppercase tracking-wide">Aturan Akuntansi Kunci POS Multi-Tenant</h4>
          <p className="leading-relaxed">
            Akun bertanda <span className="font-mono bg-amber-100/60 px-1.5 py-0.5 rounded text-amber-800 font-bold">System Lock</span> mereferensikan trigger auto-posting langsung dalam basis data (PostgreSQL triggers). Menghapus atau memodifikasi kode akun-akun ini dapat menghentikan seluruh sistem posting otomatis penjualan dan inventory.
          </p>
        </div>
      </div>
    </div>
  );
}
