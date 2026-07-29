import { Account, Tenant, Branch, JournalEntry, JournalEntryLine, PosTransaction, LedgerEntry, AccountCategory, SourceType, NormalBalance, OpeningBalance } from '../types';

// Default COA template according to PSAK 1 structure
export const DEFAULT_COA_TEMPLATE: Omit<Account, 'id' | 'tenantId'>[] = [
  // 1 - ASET
  { accountCode: '11001', accountName: 'Kas Utama', accountCategory: 'asset', normalBalance: 'debit', isActive: true, isSystemAccount: true, subType: 'Cash' },
  { accountCode: '11002', accountName: 'Kas Kecil (Petty Cash)', accountCategory: 'asset', normalBalance: 'debit', isActive: true, isSystemAccount: false, subType: 'Cash' },
  { accountCode: '11010', accountName: 'Bank Mandiri', accountCategory: 'asset', normalBalance: 'debit', isActive: true, isSystemAccount: false, subType: 'Bank' },
  { accountCode: '11020', accountName: 'Kas di Tangan Kasir (per shift)', accountCategory: 'asset', normalBalance: 'debit', isActive: true, isSystemAccount: true, subType: 'Cash' },
  { accountCode: '11100', accountName: 'Piutang Usaha', accountCategory: 'asset', normalBalance: 'debit', isActive: true, isSystemAccount: false, subType: 'Receivable' },
  { accountCode: '11200', accountName: 'Piutang Kartu Debit/Kredit (in-transit)', accountCategory: 'asset', normalBalance: 'debit', isActive: true, isSystemAccount: true, subType: 'Receivable' },
  { accountCode: '11300', accountName: 'Persediaan Barang Dagang', accountCategory: 'asset', normalBalance: 'debit', isActive: true, isSystemAccount: true, subType: 'Inventory' },
  { accountCode: '11400', accountName: 'PPN Masukan', accountCategory: 'asset', normalBalance: 'debit', isActive: true, isSystemAccount: false, subType: 'Tax' },
  { accountCode: '11900', accountName: 'Biaya Dibayar Dimuka', accountCategory: 'asset', normalBalance: 'debit', isActive: true, isSystemAccount: false, subType: 'Prepaid' },
  { accountCode: '12100', accountName: 'Peralatan & Mesin', accountCategory: 'asset', normalBalance: 'debit', isActive: true, isSystemAccount: false, subType: 'Fixed Asset' },
  { accountCode: '12110', accountName: 'Akumulasi Penyusutan Peralatan', accountCategory: 'asset', normalBalance: 'credit', isActive: true, isSystemAccount: false, subType: 'Contra Asset' },

  // 2 - KEWAJIBAN
  { accountCode: '21001', accountName: 'Hutang Usaha', accountCategory: 'liability', normalBalance: 'credit', isActive: true, isSystemAccount: true },
  { accountCode: '21100', accountName: 'Hutang Kartu / Settlement EDC', accountCategory: 'liability', normalBalance: 'credit', isActive: true, isSystemAccount: false },
  { accountCode: '21200', accountName: 'PPN Keluaran', accountCategory: 'liability', normalBalance: 'credit', isActive: true, isSystemAccount: false },
  { accountCode: '21300', accountName: 'Hutang Gaji', accountCategory: 'liability', normalBalance: 'credit', isActive: true, isSystemAccount: false },
  { accountCode: '21400', accountName: 'Pendapatan Diterima Dimuka', accountCategory: 'liability', normalBalance: 'credit', isActive: true, isSystemAccount: false },
  { accountCode: '21500', accountName: 'Voucher/Gift Card Beredar', accountCategory: 'liability', normalBalance: 'credit', isActive: true, isSystemAccount: false },
  { accountCode: '22000', accountName: 'Hutang Bank Jangka Panjang', accountCategory: 'liability', normalBalance: 'credit', isActive: true, isSystemAccount: false },

  // 3 - EKUITAS
  { accountCode: '31000', accountName: 'Modal Pemilik', accountCategory: 'equity', normalBalance: 'credit', isActive: true, isSystemAccount: false },
  { accountCode: '32000', accountName: 'Prive / Penarikan Pemilik', accountCategory: 'equity', normalBalance: 'debit', isActive: true, isSystemAccount: false },
  { accountCode: '33000', accountName: 'Laba Ditahan (Retained Earnings)', accountCategory: 'equity', normalBalance: 'credit', isActive: true, isSystemAccount: true },
  { accountCode: '33100', accountName: 'Laba/Rugi Tahun Berjalan', accountCategory: 'equity', normalBalance: 'credit', isActive: true, isSystemAccount: true },

  // 4 - PENDAPATAN
  { accountCode: '41000', accountName: 'Pendapatan Penjualan', accountCategory: 'revenue', normalBalance: 'credit', isActive: true, isSystemAccount: true },
  { accountCode: '41100', accountName: 'Diskon Penjualan (Kontra)', accountCategory: 'revenue', normalBalance: 'debit', isActive: true, isSystemAccount: false },
  { accountCode: '41200', accountName: 'Retur Penjualan (Kontra)', accountCategory: 'revenue', normalBalance: 'debit', isActive: true, isSystemAccount: false },
  { accountCode: '42000', accountName: 'Pendapatan Lain-lain', accountCategory: 'revenue', normalBalance: 'credit', isActive: true, isSystemAccount: false },

  // 5 - HPP
  { accountCode: '51000', accountName: 'Harga Pokok Penjualan (HPP)', accountCategory: 'cogs', normalBalance: 'debit', isActive: true, isSystemAccount: true },
  { accountCode: '51100', accountName: 'Selisih Stok (Stock Adjustment Loss/Gain)', accountCategory: 'cogs', normalBalance: 'debit', isActive: true, isSystemAccount: true },

  // 6 - BEBAN OPERASIONAL
  { accountCode: '61000', accountName: 'Beban Gaji & Upah', accountCategory: 'expense', normalBalance: 'debit', isActive: true, isSystemAccount: false },
  { accountCode: '61100', accountName: 'Beban Sewa', accountCategory: 'expense', normalBalance: 'debit', isActive: true, isSystemAccount: false },
  { accountCode: '61200', accountName: 'Beban Listrik, Air, Internet', accountCategory: 'expense', normalBalance: 'debit', isActive: true, isSystemAccount: false },
  { accountCode: '61300', accountName: 'Beban Penyusutan', accountCategory: 'expense', normalBalance: 'debit', isActive: true, isSystemAccount: false },
  { accountCode: '61400', accountName: 'Beban Perlengkapan', accountCategory: 'expense', normalBalance: 'debit', isActive: true, isSystemAccount: false },
  { accountCode: '61900', accountName: 'Beban Operasional Lain-lain', accountCategory: 'expense', normalBalance: 'debit', isActive: true, isSystemAccount: false },

  // 7 - PENDAPATAN/BEBAN LAIN-LAIN
  { accountCode: '71000', accountName: 'Pendapatan Bunga Bank', accountCategory: 'other', normalBalance: 'credit', isActive: true, isSystemAccount: false },
  { accountCode: '72000', accountName: 'Beban Administrasi Bank', accountCategory: 'other', normalBalance: 'debit', isActive: true, isSystemAccount: false },
  { accountCode: '73000', accountName: 'Beban Pajak Penghasilan', accountCategory: 'other', normalBalance: 'debit', isActive: true, isSystemAccount: false },
];

export const MOCK_TENANTS: Tenant[] = [
  { id: 'tenant_1', name: 'Kopi Kenangan Senja', businessType: 'F&B (Coffee Shop)' },
  { id: 'tenant_2', name: 'Mart Serba Ada', businessType: 'Retail (Minimarket)' },
];

export const MOCK_BRANCHES: Branch[] = [
  // Tenant 1 Branches
  { id: 'branch_1', tenantId: 'tenant_1', name: 'Cabang Jakarta Selatan', code: 'JKT01' },
  { id: 'branch_2', tenantId: 'tenant_1', name: 'Cabang Bandung Dago', code: 'BGD01' },
  // Tenant 2 Branches
  { id: 'branch_3', tenantId: 'tenant_2', name: 'Cabang Surabaya Gubeng', code: 'SBY01' },
  { id: 'branch_4', tenantId: 'tenant_2', name: 'Cabang Jogja Malioboro', code: 'JOG01' },
];

// Helper to initialize accounts for a tenant
export function initializeAccountsForTenant(tenantId: string): Account[] {
  return DEFAULT_COA_TEMPLATE.map((tpl, idx) => ({
    ...tpl,
    id: `${tenantId}_acc_${idx + 1}`,
    tenantId,
  }));
}

// Generate unique ID
function uuid(): string {
  return Math.random().toString(36).substr(2, 9);
}

// Check period locking (simulated)
export interface PeriodStatus {
  periodKey: string; // YYYY-MM
  isLocked: boolean;
}

// Core double entry engine
export class AccountingEngine {
  // Simulates PostgreSQL Trigger for auto-posting POS transactions to general journal
  static postPosTransaction(
    transaction: PosTransaction,
    accounts: Account[],
    currentJournalEntries: JournalEntry[],
    currentJournalLines: JournalEntryLine[]
  ): { journalEntry: JournalEntry; lines: JournalEntryLine[] } {
    
    const findAccount = (code: string) => {
      const acc = accounts.find(a => a.accountCode === code);
      if (!acc) {
        throw new Error(`Account code ${code} not found in COA for this tenant.`);
      }
      return acc;
    };

    const entryId = `je_${uuid()}`;
    const date = transaction.transactionDate;
    
    // Auto increment reference number
    const yearMonth = date.substring(0, 7).replace('-', '');
    const countInPeriod = currentJournalEntries.filter(
      je => je.tenantId === transaction.tenantId && je.entryDate.startsWith(date.substring(0, 7))
    ).length + 1;
    const refNo = `JE-${yearMonth}-${String(countInPeriod).padStart(4, '0')}`;

    const journalEntry: JournalEntry = {
      id: entryId,
      tenantId: transaction.tenantId,
      entryDate: date,
      referenceNumber: refNo,
      description: transaction.details,
      sourceType: AccountingEngine.mapTransactionTypeToSourceType(transaction.type),
      sourceId: transaction.id,
      isPosted: true,
      isLocked: false,
      createdAt: new Date().toISOString(),
    };

    const lines: JournalEntryLine[] = [];

    const addLine = (accountCode: string, debit: number, credit: number) => {
      if (debit === 0 && credit === 0) return;
      const acc = findAccount(accountCode);
      lines.push({
        id: `jel_${uuid()}`,
        journalEntryId: entryId,
        accountId: acc.id,
        branchId: transaction.branchId,
        debit,
        credit,
      });
    };

    switch (transaction.type) {
      case 'sale_cash': {
        // Debit: Kas di Tangan Kasir
        addLine('11020', transaction.amount, 0);
        // Credit: Pendapatan Penjualan
        addLine('41000', 0, transaction.amount);

        // If there's COGS
        if (transaction.costOfGoodsSold && transaction.costOfGoodsSold > 0) {
          // Debit: HPP
          addLine('51000', transaction.costOfGoodsSold, 0);
          // Credit: Persediaan Barang Dagang
          addLine('11300', 0, transaction.costOfGoodsSold);
        }
        break;
      }
      case 'sale_card': {
        // Debit: Piutang Kartu Debit/Kredit (in-transit)
        addLine('11200', transaction.amount, 0);
        // Credit: Pendapatan Penjualan
        addLine('41000', 0, transaction.amount);

        // If there's COGS
        if (transaction.costOfGoodsSold && transaction.costOfGoodsSold > 0) {
          // Debit: HPP
          addLine('51000', transaction.costOfGoodsSold, 0);
          // Credit: Persediaan Barang Dagang
          addLine('11300', 0, transaction.costOfGoodsSold);
        }
        break;
      }
      case 'purchase_stock': {
        // Debit: Persediaan Barang Dagang
        addLine('11300', transaction.amount, 0);
        // Credit: Hutang Usaha (assuming credit purchase for retail POS supply chain)
        addLine('21001', 0, transaction.amount);
        break;
      }
      case 'petty_cash_expense': {
        // Debit: Beban Listrik, Air, Internet (using 61200 for power/net, or 61900 for others)
        // Let's assume utilities if details mentions power/electricity, else office supplies (61400) or misc (61900)
        const descLower = transaction.details.toLowerCase();
        let expenseCode = '61900'; // Default
        if (descLower.includes('listrik') || descLower.includes('air') || descLower.includes('internet') || descLower.includes('wifi') || descLower.includes('utility')) {
          expenseCode = '61200';
        } else if (descLower.includes('perlengkapan') || descLower.includes('kertas') || descLower.includes('plastik') || descLower.includes('supplies')) {
          expenseCode = '61400';
        } else if (descLower.includes('gaji') || descLower.includes('bonus') || descLower.includes('upah')) {
          expenseCode = '61000';
        }
        
        addLine(expenseCode, transaction.amount, 0);
        // Credit: Kas Kecil
        addLine('11002', 0, transaction.amount);
        break;
      }
      case 'stock_adjustment': {
        // Selisih Stok
        // If amount > 0, it is an EXCESS/GAIN (stok bertambah)
        // If amount < 0, it is a SHORTAGE/LOSS (stok berkurang)
        const absAmount = Math.abs(transaction.amount);
        if (transaction.amount > 0) {
          // Stok bertambah (Gain)
          // Debit: Persediaan Barang Dagang
          addLine('11300', absAmount, 0);
          // Credit: Selisih Stok (reducing COGS/expense)
          addLine('51100', 0, absAmount);
        } else {
          // Stok berkurang (Loss)
          // Debit: Selisih Stok (increasing COGS/expense)
          addLine('51100', absAmount, 0);
          // Credit: Persediaan Barang Dagang
          addLine('11300', 0, absAmount);
        }
        break;
      }
      case 'shift_closing': {
        // Deposit cash from Cashier Shift Kas (11020) to main cash (11001)
        // Debit: Kas Utama
        addLine('11001', transaction.amount, 0);
        // Credit: Kas di Tangan Kasir
        addLine('11020', 0, transaction.amount);
        break;
      }
      default:
        throw new Error(`Unknown POS transaction type: ${transaction.type}`);
    }

    // Validation: Double-entry must balance! Sum(Debit) === Sum(Credit)
    const totalDebit = lines.reduce((sum, l) => sum + l.debit, 0);
    const totalCredit = lines.reduce((sum, l) => sum + l.credit, 0);
    
    // Using a tolerance of 0.01 for floating points
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      throw new Error(`Double-entry out of balance! Total Debit: ${totalDebit}, Total Credit: ${totalCredit}.`);
    }

    return { journalEntry, lines };
  }

  static mapTransactionTypeToSourceType(type: string): SourceType {
    if (type === 'sale_cash' || type === 'sale_card') return 'sales';
    if (type === 'purchase_stock') return 'purchases';
    if (type === 'petty_cash_expense') return 'cash_transactions';
    if (type === 'shift_closing') return 'shift_closing';
    return 'manual_adjustment';
  }

  // Get opening balance for a period with database-emulated fallback
  static getOpeningBalanceForPeriod(
    tenantId: string,
    periodKey: string,
    accountId: string,
    branchId: string | 'consolidated',
    openingBalances: OpeningBalance[],
    lines: JournalEntryLine[],
    entries: JournalEntry[],
    normalBalance: NormalBalance
  ): { debit: number; credit: number; balance: number } {
    const saved = openingBalances.find(ob => 
      ob.tenantId === tenantId && 
      ob.periodKey === periodKey && 
      ob.accountId === accountId && 
      ob.branchId === branchId
    );

    if (saved) {
      const balance = normalBalance === 'debit' 
        ? saved.openingDebit - saved.openingCredit 
        : saved.openingCredit - saved.openingDebit;
      return {
        debit: saved.openingDebit,
        credit: saved.openingCredit,
        balance
      };
    }

    // Dynamic calculation fallback (up to start of period)
    const startOfPeriod = `${periodKey}-01`;
    const validEntryIds = entries
      .filter(e => e.tenantId === tenantId && e.entryDate < startOfPeriod)
      .map(e => e.id);
    
    let filteredLines = lines.filter(l => l.accountId === accountId && validEntryIds.includes(l.journalEntryId));
    if (branchId !== 'consolidated') {
      filteredLines = filteredLines.filter(l => l.branchId === branchId);
    }

    const sumDebit = filteredLines.reduce((sum, l) => sum + l.debit, 0);
    const sumCredit = filteredLines.reduce((sum, l) => sum + l.credit, 0);

    const balance = normalBalance === 'debit' 
      ? sumDebit - sumCredit 
      : sumCredit - sumDebit;

    return {
      debit: normalBalance === 'debit' ? (balance > 0 ? balance : 0) : (balance < 0 ? Math.abs(balance) : 0),
      credit: normalBalance === 'credit' ? (balance > 0 ? balance : 0) : (balance < 0 ? Math.abs(balance) : 0),
      balance
    };
  }

  // Calculate ending balance of a single account for a given period
  static getAccountBalanceForPeriod(
    tenantId: string,
    periodKey: string,
    accountId: string,
    branchId: string | 'consolidated',
    openingBalances: OpeningBalance[],
    lines: JournalEntryLine[],
    entries: JournalEntry[],
    account: Account,
    asOfDate?: string
  ): number {
    const ob = AccountingEngine.getOpeningBalanceForPeriod(
      tenantId,
      periodKey,
      accountId,
      branchId,
      openingBalances,
      lines,
      entries,
      account.normalBalance
    );

    const periodStart = `${periodKey}-01`;
    const periodEnd = asOfDate || `${periodKey}-31`; // simplified max boundary
    
    const validEntryIds = entries
      .filter(e => e.tenantId === tenantId && e.entryDate >= periodStart && e.entryDate <= periodEnd)
      .map(e => e.id);

    let filteredLines = lines.filter(l => l.accountId === accountId && validEntryIds.includes(l.journalEntryId));
    if (branchId !== 'consolidated') {
      filteredLines = filteredLines.filter(l => l.branchId === branchId);
    }

    const sumDebit = filteredLines.reduce((sum, l) => sum + l.debit, 0);
    const sumCredit = filteredLines.reduce((sum, l) => sum + l.credit, 0);

    const mutasi = account.normalBalance === 'debit'
      ? sumDebit - sumCredit
      : sumCredit - sumDebit;

    return ob.balance + mutasi;
  }

  // Generate Ledger Cards (Buku Besar) with opening balance integration
  static generateLedger(
    tenantId: string,
    periodKey: string,
    accountId: string,
    branchId: string | 'consolidated',
    lines: JournalEntryLine[],
    entries: JournalEntry[],
    account: Account,
    branches: Branch[],
    openingBalances: OpeningBalance[]
  ): {
    openingBalance: { debit: number; credit: number; balance: number };
    mutations: LedgerEntry[];
    closingBalance: { balance: number };
  } {
    const ob = AccountingEngine.getOpeningBalanceForPeriod(
      tenantId,
      periodKey,
      accountId,
      branchId,
      openingBalances,
      lines,
      entries,
      account.normalBalance
    );

    const periodStart = `${periodKey}-01`;
    const periodEnd = `${periodKey}-31`;

    let filteredLines = lines.filter(l => l.accountId === accountId);
    if (branchId !== 'consolidated') {
      filteredLines = filteredLines.filter(l => l.branchId === branchId);
    }

    const validEntryIds = entries
      .filter(e => e.tenantId === tenantId && e.entryDate >= periodStart && e.entryDate <= periodEnd)
      .map(e => e.id);

    filteredLines = filteredLines.filter(l => validEntryIds.includes(l.journalEntryId));

    const ledgerRows = filteredLines.map(line => {
      const entry = entries.find(e => e.id === line.journalEntryId);
      const branchObj = branches.find(b => b.id === line.branchId);
      return {
        id: line.id,
        date: entry?.entryDate || '',
        referenceNumber: entry?.referenceNumber || '',
        description: entry?.description || '',
        branchName: branchObj ? branchObj.name : 'Unknown',
        debit: line.debit,
        credit: line.credit,
        createdAt: entry?.createdAt || '',
      };
    });

    ledgerRows.sort((a, b) => {
      if (a.date !== b.date) {
        return a.date.localeCompare(b.date);
      }
      return a.createdAt.localeCompare(b.createdAt);
    });

    let currentBalance = ob.balance;
    const isDebitNormal = account.normalBalance === 'debit';

    const mutations = ledgerRows.map(row => {
      if (isDebitNormal) {
        currentBalance += row.debit - row.credit;
      } else {
        currentBalance += row.credit - row.debit;
      }
      return {
        id: row.id,
        date: row.date,
        referenceNumber: row.referenceNumber,
        description: row.description,
        branchName: row.branchName,
        debit: row.debit,
        credit: row.credit,
        balanceAfter: currentBalance,
      };
    });

    return {
      openingBalance: ob,
      mutations,
      closingBalance: { balance: currentBalance }
    };
  }

  // Calculate Balance of a single account for a given branch / consolidated
  static getAccountBalance(
    accountId: string,
    branchId: string | 'consolidated',
    lines: JournalEntryLine[],
    normalBalance: NormalBalance,
    endDate?: string
  ): number {
    let filteredLines = lines.filter(l => l.accountId === accountId);
    if (branchId !== 'consolidated') {
      filteredLines = filteredLines.filter(l => l.branchId === branchId);
    }
    
    const sumDebit = filteredLines.reduce((sum, l) => sum + l.debit, 0);
    const sumCredit = filteredLines.reduce((sum, l) => sum + l.credit, 0);

    if (normalBalance === 'debit') {
      return sumDebit - sumCredit;
    } else {
      return sumCredit - sumDebit;
    }
  }

  // Generate Income Statement (Laporan Laba Rugi)
  static generateIncomeStatement(
    tenantId: string,
    branchId: string | 'consolidated',
    accounts: Account[],
    entries: JournalEntry[],
    lines: JournalEntryLine[],
    startDate: string,
    endDate: string
  ) {
    // Filter entries inside the date range
    const validEntryIds = entries
      .filter(e => e.tenantId === tenantId && e.entryDate >= startDate && e.entryDate <= endDate)
      .map(e => e.id);

    const periodLines = lines.filter(l => validEntryIds.includes(l.journalEntryId));

    // Group accounts by category
    const revenueAccounts = accounts.filter(a => a.accountCategory === 'revenue' && a.isActive);
    const cogsAccounts = accounts.filter(a => a.accountCategory === 'cogs' && a.isActive);
    const expenseAccounts = accounts.filter(a => a.accountCategory === 'expense' && a.isActive);
    const otherAccounts = accounts.filter(a => a.accountCategory === 'other' && a.isActive);

    const calculateBalance = (acc: Account) => {
      const accLines = periodLines.filter(l => l.accountId === acc.id && (branchId === 'consolidated' || l.branchId === branchId));
      const debits = accLines.reduce((sum, l) => sum + l.debit, 0);
      const credits = accLines.reduce((sum, l) => sum + l.credit, 0);
      return acc.normalBalance === 'debit' ? debits - credits : credits - debits;
    };

    // Revenues
    const revenueItems = revenueAccounts.map(a => ({
      accountCode: a.accountCode,
      accountName: a.accountName,
      balance: calculateBalance(a),
    })).filter(i => i.balance !== 0);

    const totalRevenue = revenueItems.reduce((sum, i) => {
      // Contra accounts like 41100 (Diskon) and 41200 (Retur) have 'debit' normal balance.
      // So they reduce revenue. Our calculateBalance accounts for normal balance.
      // Let's check: 41000 is credit. balance = credit - debit.
      // 41100 is debit. balance = debit - credit.
      // Wait, let's look at how we sum them.
      // If we just add balances, let's make sure we do it right:
      // In Indonesian: Pendapatan Penjualan (41000) - Diskon Penjualan (41100) - Retur Penjualan (41200)
      // Since 41000 normal is credit (so balance = Credit - Debit, which is positive)
      // And 41100 normal is debit (so balance = Debit - Credit, which is positive)
      // We should SUBTRACT 41100 and 41200!
      // To keep it simple: if account is a contra revenue (normalBalance === 'debit'), its balance should reduce total revenue!
      const accObj = accounts.find(a => a.accountCode === i.accountCode);
      if (accObj?.normalBalance === 'debit') {
        return sum - i.balance;
      }
      return sum + i.balance;
    }, 0);

    // COGS
    const cogsItems = cogsAccounts.map(a => ({
      accountCode: a.accountCode,
      accountName: a.accountName,
      balance: calculateBalance(a),
    })).filter(i => i.balance !== 0);
    const totalCOGS = cogsItems.reduce((sum, i) => sum + i.balance, 0);

    const grossProfit = totalRevenue - totalCOGS;

    // Operating Expenses
    const expenseItems = expenseAccounts.map(a => ({
      accountCode: a.accountCode,
      accountName: a.accountName,
      balance: calculateBalance(a),
    })).filter(i => i.balance !== 0);
    const totalExpenses = expenseItems.reduce((sum, i) => sum + i.balance, 0);

    const operatingIncome = grossProfit - totalExpenses;

    // Other Income / Expense
    const otherItems = otherAccounts.map(a => ({
      accountCode: a.accountCode,
      accountName: a.accountName,
      category: a.accountCode.startsWith('71') ? 'income' : 'expense', // e.g. 71000 other income, 72000,73000 other expense
      balance: calculateBalance(a),
    })).filter(i => i.balance !== 0);

    const totalOtherIncome = otherItems.filter(i => i.category === 'income').reduce((sum, i) => sum + i.balance, 0);
    const totalOtherExpenses = otherItems.filter(i => i.category === 'expense').reduce((sum, i) => sum + i.balance, 0);
    const netOther = totalOtherIncome - totalOtherExpenses;

    const netProfit = operatingIncome + netOther;

    return {
      revenueItems,
      totalRevenue,
      cogsItems,
      totalCOGS,
      grossProfit,
      expenseItems,
      totalExpenses,
      operatingIncome,
      otherItems,
      totalOtherIncome,
      totalOtherExpenses,
      netOther,
      netProfit,
    };
  }

  // Generate Balance Sheet (Neraca)
  // According to accounting principles, Balance Sheet shows cumulative balances from inception up to endDate.
  static generateBalanceSheet(
    tenantId: string,
    branchId: string | 'consolidated',
    accounts: Account[],
    entries: JournalEntry[],
    lines: JournalEntryLine[],
    endDate: string
  ) {
    // Filter entries up to endDate
    const validEntryIds = entries
      .filter(e => e.tenantId === tenantId && e.entryDate <= endDate)
      .map(e => e.id);

    const periodLines = lines.filter(l => validEntryIds.includes(l.journalEntryId));

    const calculateBalance = (acc: Account) => {
      const accLines = periodLines.filter(l => l.accountId === acc.id && (branchId === 'consolidated' || l.branchId === branchId));
      const debits = accLines.reduce((sum, l) => sum + l.debit, 0);
      const credits = accLines.reduce((sum, l) => sum + l.credit, 0);
      
      // Keep natural balance sign
      return acc.normalBalance === 'debit' ? debits - credits : credits - debits;
    };

    // Group accounts
    const assetAccounts = accounts.filter(a => a.accountCategory === 'asset' && a.isActive);
    const liabilityAccounts = accounts.filter(a => a.accountCategory === 'liability' && a.isActive);
    const equityAccounts = accounts.filter(a => a.accountCategory === 'equity' && a.isActive);

    // Calculate Assets
    const assetItems = assetAccounts.map(a => {
      const bal = calculateBalance(a);
      return {
        accountCode: a.accountCode,
        accountName: a.accountName,
        subType: a.subType,
        balance: bal,
      };
    }).filter(i => i.balance !== 0);

    // Total Assets = sum of assets (accounting for contra assets like Akumulasi Penyusutan which is 'credit' normal balance)
    // If normalBalance is debit, add it. If credit (contra), subtract it!
    const totalAssets = assetItems.reduce((sum, i) => {
      const accObj = accounts.find(a => a.accountCode === i.accountCode);
      if (accObj?.normalBalance === 'credit') {
        return sum - i.balance; // Subtract Contra asset balance
      }
      return sum + i.balance;
    }, 0);

    // Calculate Liabilities
    const liabilityItems = liabilityAccounts.map(a => ({
      accountCode: a.accountCode,
      accountName: a.accountName,
      balance: calculateBalance(a),
    })).filter(i => i.balance !== 0);
    const totalLiabilities = liabilityItems.reduce((sum, i) => sum + i.balance, 0);

    // Calculate Equity
    // Under PSAK, we must calculate Retained Earnings (33000) and Current Year profit (33100) dynamically.
    // Laba/Rugi tahun berjalan (33100) is the Net Profit from inception up to the Balance Sheet date.
    // In our system, Net Profit is computed dynamically from Revenues (4), COGS (5), Expenses (6), Other (7) up to endDate!
    const incStmt = AccountingEngine.generateIncomeStatement(
      tenantId,
      branchId,
      accounts,
      entries,
      lines,
      '1970-01-01', // From inception
      endDate
    );
    const currentYearProfit = incStmt.netProfit;

    const equityItems = equityAccounts.map(a => {
      let bal = calculateBalance(a);
      // If it is 33100 (Laba/Rugi Tahun Berjalan), we overwrite/inject with our calculated net profit
      if (a.accountCode === '33100') {
        bal = currentYearProfit;
      }
      return {
        accountCode: a.accountCode,
        accountName: a.accountName,
        balance: bal,
      };
    }).filter(i => i.balance !== 0 || i.accountCode === '33100'); // Ensure we always list Laba Berjalan if non-zero

    const totalEquity = equityItems.reduce((sum, i) => {
      const accObj = accounts.find(a => a.accountCode === i.accountCode);
      if (accObj?.normalBalance === 'debit') {
        return sum - i.balance; // e.g. Prive (drawing) reduces equity
      }
      return sum + i.balance;
    }, 0);

    const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;

    // Balance Sheet Check
    const difference = totalAssets - totalLiabilitiesAndEquity;
    const isBalanced = Math.abs(difference) < 0.01;

    return {
      assetItems,
      totalAssets,
      liabilityItems,
      totalLiabilities,
      equityItems,
      totalEquity,
      totalLiabilitiesAndEquity,
      isBalanced,
      difference,
    };
  }

  // Prepopulate seed data for a tenant (simulating initial transactions)
  static getSeedTransactions(tenantId: string, branchId: string, date: string): PosTransaction[] {
    return [
      {
        id: `tx_${uuid()}`,
        tenantId,
        branchId,
        transactionDate: date,
        type: 'sale_cash',
        amount: 1500000,
        costOfGoodsSold: 750000,
        details: 'Penjualan POS Tunai - Shift Pagi',
        referenceNo: 'POS-001',
      },
      {
        id: `tx_${uuid()}`,
        tenantId,
        branchId,
        transactionDate: date,
        type: 'sale_card',
        amount: 2400000,
        costOfGoodsSold: 1200000,
        details: 'Penjualan POS EDC Mandiri - Shift Sore',
        referenceNo: 'POS-002',
      },
      {
        id: `tx_${uuid()}`,
        tenantId,
        branchId,
        transactionDate: date,
        type: 'purchase_stock',
        amount: 3000000,
        details: 'Pembelian Bahan Baku & Inventaris Kopi',
        referenceNo: 'PO-001',
      },
      {
        id: `tx_${uuid()}`,
        tenantId,
        branchId,
        transactionDate: date,
        type: 'petty_cash_expense',
        amount: 150000,
        details: 'Pembelian Perlengkapan Kebersihan Kantor',
        referenceNo: 'EXP-001',
      },
      {
        id: `tx_${uuid()}`,
        tenantId,
        branchId,
        transactionDate: date,
        type: 'petty_cash_expense',
        amount: 450000,
        details: 'Bayar Token Listrik Ruko Cabang',
        referenceNo: 'EXP-002',
      },
      {
        id: `tx_${uuid()}`,
        tenantId,
        branchId,
        transactionDate: date,
        type: 'stock_adjustment',
        amount: -120000, // Stock shrinkage
        details: 'Stock Opname - Bahan Baku Rusak/Expired',
        referenceNo: 'SO-001',
      },
      {
        id: `tx_${uuid()}`,
        tenantId,
        branchId,
        transactionDate: date,
        type: 'shift_closing',
        amount: 1000000, // Setoran Kasir ke Kas Utama
        details: 'Setoran Kas Laci Kasir Ke Brankas Utama',
        referenceNo: 'SHIFT-001',
      }
    ];
  }
}
