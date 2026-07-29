import { useState, useEffect } from 'react';
import { Account, Tenant, Branch, JournalEntry, JournalEntryLine, PosTransaction, NormalBalance, AccountCategory, AccountingPeriod, OpeningBalance, PeriodReopenLog } from '../types';
import {
  MOCK_TENANTS,
  MOCK_BRANCHES,
  initializeAccountsForTenant,
  AccountingEngine,
  PeriodStatus
} from '../utils/accountingEngine';

const LOCAL_STORAGE_KEY_PREFIX = 'pos_acc_';

export function useAccounting() {
  // 1. Core Selection State
  const [selectedTenantId, setSelectedTenantId] = useState<string>(() => {
    return localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}selected_tenant`) || MOCK_TENANTS[0].id;
  });

  const [selectedBranchId, setSelectedBranchId] = useState<string | 'consolidated'>(() => {
    return localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}selected_branch`) || 'consolidated';
  });

  const [selectedPeriod, setSelectedPeriod] = useState<string>('2026-07'); // YYYY-MM

  // 2. Data States
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [journalLines, setJournalLines] = useState<JournalEntryLine[]>([]);
  const [transactions, setTransactions] = useState<PosTransaction[]>([]);
  
  const [accountingPeriods, setAccountingPeriods] = useState<AccountingPeriod[]>([]);
  const [openingBalances, setOpeningBalances] = useState<OpeningBalance[]>([]);
  const [periodReopenLogs, setPeriodReopenLogs] = useState<PeriodReopenLog[]>([]);

  // Locked periods are derived from period status
  const lockedPeriods = accountingPeriods.filter(p => p.status === 'closed').map(p => p.periodKey);

  // Filter branches based on current tenant
  const tenantBranches = MOCK_BRANCHES.filter(b => b.tenantId === selectedTenantId);

  // Initialize or load data when tenant changes
  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}selected_tenant`, selectedTenantId);
    
    // Auto-adjust branch if it belongs to another tenant
    const belongsToCurrentTenant = MOCK_BRANCHES.find(b => b.id === selectedBranchId && b.tenantId === selectedTenantId);
    if (selectedBranchId !== 'consolidated' && !belongsToCurrentTenant) {
      const firstBranch = MOCK_BRANCHES.find(b => b.tenantId === selectedTenantId);
      setSelectedBranchId(firstBranch ? firstBranch.id : 'consolidated');
    }

    // Load or initialize Accounts
    const savedAccounts = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}accounts_${selectedTenantId}`);
    let loadedAccounts: Account[];
    if (savedAccounts) {
      loadedAccounts = JSON.parse(savedAccounts);
    } else {
      loadedAccounts = initializeAccountsForTenant(selectedTenantId);
      localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}accounts_${selectedTenantId}`, JSON.stringify(loadedAccounts));
    }
    setAccounts(loadedAccounts);

    // Load or initialize Journal Entries & Lines
    const savedEntries = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}entries_${selectedTenantId}`);
    const savedLines = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}lines_${selectedTenantId}`);
    const savedTx = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}transactions_${selectedTenantId}`);

    let loadedEntries: JournalEntry[] = [];
    let loadedLines: JournalEntryLine[] = [];
    let loadedTx: PosTransaction[] = [];

    if (savedEntries && savedLines && savedTx) {
      loadedEntries = JSON.parse(savedEntries);
      loadedLines = JSON.parse(savedLines);
      loadedTx = JSON.parse(savedTx);
    } else {
      // Seed initial transactions and auto-post them for demonstration
      const defaultBranch = MOCK_BRANCHES.find(b => b.tenantId === selectedTenantId) || MOCK_BRANCHES[0];
      const seedTxs = AccountingEngine.getSeedTransactions(selectedTenantId, defaultBranch.id, '2026-07-20');
      
      loadedTx = seedTxs;
      
      seedTxs.forEach(tx => {
        try {
          const { journalEntry, lines } = AccountingEngine.postPosTransaction(tx, loadedAccounts, loadedEntries, loadedLines);
          loadedEntries.push(journalEntry);
          loadedLines.push(...lines);
        } catch (err) {
          console.error('Error posting seed transaction:', err);
        }
      });

      localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}entries_${selectedTenantId}`, JSON.stringify(loadedEntries));
      localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}lines_${selectedTenantId}`, JSON.stringify(loadedLines));
      localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}transactions_${selectedTenantId}`, JSON.stringify(loadedTx));
    }

    setJournalEntries(loadedEntries);
    setJournalLines(loadedLines);
    setTransactions(loadedTx);

    // Load or initialize Accounting Periods
    const savedPeriods = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}periods_${selectedTenantId}`);
    let loadedPeriods: AccountingPeriod[] = [];
    if (savedPeriods) {
      loadedPeriods = JSON.parse(savedPeriods);
    } else {
      loadedPeriods = [
        { id: `p1_${uuid()}`, tenantId: selectedTenantId, periodName: 'Juni 2026', periodKey: '2026-06', startDate: '2026-06-01', endDate: '2026-06-30', status: 'closed', closedAt: '2026-07-01T00:00:00.000Z', closedBy: 'Super Admin' },
        { id: `p2_${uuid()}`, tenantId: selectedTenantId, periodName: 'Juli 2026', periodKey: '2026-07', startDate: '2026-07-01', endDate: '2026-07-31', status: 'open' },
        { id: `p3_${uuid()}`, tenantId: selectedTenantId, periodName: 'Agustus 2026', periodKey: '2026-08', startDate: '2026-08-01', endDate: '2026-08-31', status: 'open' },
        { id: `p4_${uuid()}`, tenantId: selectedTenantId, periodName: 'September 2026', periodKey: '2026-09', startDate: '2026-09-01', endDate: '2026-09-30', status: 'open' },
        { id: `p5_${uuid()}`, tenantId: selectedTenantId, periodName: 'Oktober 2026', periodKey: '2026-10', startDate: '2026-10-01', endDate: '2026-10-31', status: 'open' },
        { id: `p6_${uuid()}`, tenantId: selectedTenantId, periodName: 'November 2026', periodKey: '2026-11', startDate: '2026-11-01', endDate: '2026-11-30', status: 'open' },
        { id: `p7_${uuid()}`, tenantId: selectedTenantId, periodName: 'Desember 2026', periodKey: '2026-12', startDate: '2026-12-01', endDate: '2026-12-31', status: 'open' },
        { id: `p8_${uuid()}`, tenantId: selectedTenantId, periodName: 'Januari 2027', periodKey: '2027-01', startDate: '2027-01-01', endDate: '2027-01-31', status: 'open' },
      ];
      localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}periods_${selectedTenantId}`, JSON.stringify(loadedPeriods));
    }
    setAccountingPeriods(loadedPeriods);

    // Load or initialize Opening Balances
    const savedOpeningBalances = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}opening_balances_${selectedTenantId}`);
    let loadedOpeningBalances: OpeningBalance[] = [];
    if (savedOpeningBalances) {
      loadedOpeningBalances = JSON.parse(savedOpeningBalances);
    } else {
      loadedOpeningBalances = [];
      localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}opening_balances_${selectedTenantId}`, JSON.stringify(loadedOpeningBalances));
    }
    setOpeningBalances(loadedOpeningBalances);

    // Load Reopen Logs
    const savedReopenLogs = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}reopen_logs_${selectedTenantId}`);
    const loadedReopenLogs = savedReopenLogs ? JSON.parse(savedReopenLogs) : [];
    setPeriodReopenLogs(loadedReopenLogs);
  }, [selectedTenantId]);

  // Persist state when selected branch changes
  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}selected_branch`, selectedBranchId);
  }, [selectedBranchId]);

  // General state save helpers
  const saveAccounts = (newAccounts: Account[]) => {
    setAccounts(newAccounts);
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}accounts_${selectedTenantId}`, JSON.stringify(newAccounts));
  };

  const saveJournalData = (newEntries: JournalEntry[], newLines: JournalEntryLine[], newTx: PosTransaction[]) => {
    setJournalEntries(newEntries);
    setJournalLines(newLines);
    setTransactions(newTx);
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}entries_${selectedTenantId}`, JSON.stringify(newEntries));
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}lines_${selectedTenantId}`, JSON.stringify(newLines));
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}transactions_${selectedTenantId}`, JSON.stringify(newTx));
  };

  // 3. COA Operations
  const addAccount = (accountData: Omit<Account, 'id' | 'tenantId' | 'isSystemAccount'>) => {
    // Validate 5 digit code
    if (!/^\d{5}$/.test(accountData.accountCode)) {
      throw new Error('Kode Akun harus tepat 5 digit angka!');
    }

    // Check category matches 1st digit
    const firstDigit = accountData.accountCode.substring(0, 1);
    const categoryMap: Record<string, AccountCategory> = {
      '1': 'asset',
      '2': 'liability',
      '3': 'equity',
      '4': 'revenue',
      '5': 'cogs',
      '6': 'expense',
      '7': 'other',
    };
    if (categoryMap[firstDigit] !== accountData.accountCategory) {
      throw new Error(`Digit pertama (${firstDigit}) tidak cocok dengan kategori ${accountData.accountCategory.toUpperCase()}!`);
    }

    // Check uniqueness
    const exists = accounts.some(a => a.accountCode === accountData.accountCode);
    if (exists) {
      throw new Error(`Kode Akun ${accountData.accountCode} sudah terdaftar!`);
    }

    const newAccount: Account = {
      ...accountData,
      id: `${selectedTenantId}_acc_${uuid()}`,
      tenantId: selectedTenantId,
      isSystemAccount: false,
    };

    saveAccounts([...accounts, newAccount]);
  };

  const editAccount = (accountId: string, newName: string) => {
    const updated = accounts.map(a => {
      if (a.id === accountId) {
        return { ...a, accountName: newName };
      }
      return a;
    });
    saveAccounts(updated);
  };

  const toggleAccountActive = (accountId: string) => {
    const acc = accounts.find(a => a.id === accountId);
    if (!acc) return;
    if (acc.isSystemAccount) {
      throw new Error('Akun Sistem (is_system_account) wajib aktif dan tidak boleh dinonaktifkan!');
    }

    // Check if account is used in any journal entries
    const isUsed = journalLines.some(l => l.accountId === accountId);
    if (isUsed && acc.isActive) {
      // If active, warn or soft-deactivate
      // Let's allow deactivation but we flag that it's historical. Or just warn and deactivate:
      const updated = accounts.map(a => {
        if (a.id === accountId) {
          return { ...a, isActive: !a.isActive };
        }
        return a;
      });
      saveAccounts(updated);
    } else {
      const updated = accounts.map(a => {
        if (a.id === accountId) {
          return { ...a, isActive: !a.isActive };
        }
        return a;
      });
      saveAccounts(updated);
    }
  };

  // 4. POS Simulation Posting Operations
  const triggerPosTransaction = (txData: Omit<PosTransaction, 'id' | 'tenantId'>) => {
    // Check if transaction date is in locked period
    const txYearMonth = txData.transactionDate.substring(0, 7);
    if (lockedPeriods.includes(txYearMonth)) {
      throw new Error(`Periode Akuntansi ${txYearMonth} telah terkunci (Closed). Tidak dapat memposting transaksi baru.`);
    }

    const newTx: PosTransaction = {
      ...txData,
      id: `tx_${uuid()}`,
      tenantId: selectedTenantId,
    };

    // Auto post using trigger emulation
    const { journalEntry, lines } = AccountingEngine.postPosTransaction(
      newTx,
      accounts,
      journalEntries,
      journalLines
    );

    saveJournalData(
      [journalEntry, ...journalEntries],
      [...lines, ...journalLines],
      [newTx, ...transactions]
    );

    return { journalEntry, lines };
  };

  const deleteTransactionWithJournal = (txId: string) => {
    const tx = transactions.find(t => t.id === txId);
    if (!tx) return;

    // Check period locking
    const txYearMonth = tx.transactionDate.substring(0, 7);
    if (lockedPeriods.includes(txYearMonth)) {
      throw new Error(`Periode Akuntansi ${txYearMonth} telah terkunci (Closed). Tidak dapat membatalkan transaksi.`);
    }

    const linkedJournal = journalEntries.find(je => je.sourceId === txId);
    
    let updatedEntries = journalEntries.filter(je => je.sourceId !== txId);
    let updatedLines = journalLines;
    if (linkedJournal) {
      updatedLines = journalLines.filter(l => l.journalEntryId !== linkedJournal.id);
    }
    const updatedTxs = transactions.filter(t => t.id !== txId);

    saveJournalData(updatedEntries, updatedLines, updatedTxs);
  };

  // 5. Period Closing and Audit Logs
  const closePeriod = (periodId: string, userId: string) => {
    const periodIndex = accountingPeriods.findIndex(p => p.id === periodId);
    if (periodIndex === -1) return;
    const period = accountingPeriods[periodIndex];

    // Find next period
    const nextPeriod = accountingPeriods
      .filter(p => p.startDate > period.endDate)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];

    let newOpeningBalances = [...openingBalances];
    let newEntries = [...journalEntries];
    let newLines = [...journalLines];

    // Check if it's Year-End Closing (December)
    const isYearEnd = period.periodKey.endsWith('-12');
    
    if (isYearEnd) {
      // 1. Calculate cumulative balance of all nominal accounts (Revenue, COGS, Expense, Other) as of Dec 31
      const nominalCategories = ['revenue', 'cogs', 'expense', 'other'];
      const nominalAccounts = accounts.filter(a => nominalCategories.includes(a.accountCategory) && a.isActive);

      const closingLinesData: { accountId: string; branchId: string; debit: number; credit: number }[] = [];
      let totalClosingDebit = 0;
      let totalClosingCredit = 0;

      // Calculate per branch dimension as well to maintain correct analytical balances
      const activeBranches = [...tenantBranches];

      for (const branch of activeBranches) {
        let branchNetProfit = 0;

        for (const acc of nominalAccounts) {
          const balance = AccountingEngine.getAccountBalanceForPeriod(
            selectedTenantId,
            period.periodKey,
            acc.id,
            branch.id,
            openingBalances,
            journalLines,
            journalEntries,
            acc,
            period.endDate
          );

          if (balance === 0) continue;

          // Zeroing out:
          // If normal balance is Debit (and balance is positive), we need a CREDIT to zero it out
          // If normal balance is Credit (and balance is positive), we need a DEBIT to zero it out
          if (acc.normalBalance === 'debit') {
            closingLinesData.push({
              accountId: acc.id,
              branchId: branch.id,
              debit: 0,
              credit: balance
            });
            totalClosingCredit += balance;
            branchNetProfit -= balance; // Debits are expenses/cogs (reducing profit)
          } else {
            closingLinesData.push({
              accountId: acc.id,
              branchId: branch.id,
              debit: balance,
              credit: 0
            });
            totalClosingDebit += balance;
            branchNetProfit += balance; // Credits are revenues (increasing profit)
          }
        }

        // Post the net difference of this branch to Laba Ditahan (33000)
        const retainedEarningsAccount = accounts.find(a => a.accountCode === '33000');
        if (retainedEarningsAccount && branchNetProfit !== 0) {
          if (branchNetProfit > 0) {
            // Laba: Credit Laba Ditahan
            closingLinesData.push({
              accountId: retainedEarningsAccount.id,
              branchId: branch.id,
              debit: 0,
              credit: branchNetProfit
            });
            totalClosingCredit += branchNetProfit;
          } else {
            // Rugi: Debit Laba Ditahan
            closingLinesData.push({
              accountId: retainedEarningsAccount.id,
              branchId: branch.id,
              debit: Math.abs(branchNetProfit),
              credit: 0
            });
            totalClosingDebit += Math.abs(branchNetProfit);
          }
        }
      }

      // If we have closing lines, create the closing journal entry!
      if (closingLinesData.length > 0) {
        const jeId = `je_closing_${uuid()}`;
        const refNo = `JE-CLOSE-${period.periodKey.replace('-', '')}`;
        
        const closingEntry: JournalEntry = {
          id: jeId,
          tenantId: selectedTenantId,
          entryDate: period.endDate,
          referenceNumber: refNo,
          description: `Jurnal Penutup Akhir Tahun ${period.periodKey.substring(0, 4)} - Zeroing Akun Nominal`,
          sourceType: 'closing_entry',
          sourceId: period.id,
          isPosted: true,
          isLocked: true,
          createdAt: new Date().toISOString()
        };

        const closingLines: JournalEntryLine[] = closingLinesData.map(l => ({
          id: `jel_${uuid()}`,
          journalEntryId: jeId,
          accountId: l.accountId,
          branchId: l.branchId,
          debit: l.debit,
          credit: l.credit
        }));

        newEntries = [closingEntry, ...newEntries];
        newLines = [...closingLines, ...newLines];
      }
    }

    // Carry forward balances to the NEXT period (if next period is initialized)
    if (nextPeriod) {
      // For all accounts, calculate ending balance and save as next period's opening balance
      const carryForwardBalances: OpeningBalance[] = [];

      for (const acc of accounts) {
        if (!acc.isActive) continue;

        // Carry forward per branch
        for (const branch of tenantBranches) {
          const isNominal = ['revenue', 'cogs', 'expense', 'other'].includes(acc.accountCategory);
          const endBalance = isNominal ? 0 : AccountingEngine.getAccountBalanceForPeriod(
            selectedTenantId,
            period.periodKey,
            acc.id,
            branch.id,
            openingBalances,
            newLines,
            newEntries,
            acc,
            period.endDate
          );

          if (endBalance === 0) continue;

          carryForwardBalances.push({
            id: `ob_${uuid()}`,
            tenantId: selectedTenantId,
            branchId: branch.id,
            periodKey: nextPeriod.periodKey,
            accountId: acc.id,
            openingDebit: acc.normalBalance === 'debit' ? (endBalance > 0 ? endBalance : 0) : (endBalance < 0 ? Math.abs(endBalance) : 0),
            openingCredit: acc.normalBalance === 'credit' ? (endBalance > 0 ? endBalance : 0) : (endBalance < 0 ? Math.abs(endBalance) : 0)
          });
        }

        // Consolidated carry forward
        const isNominal = ['revenue', 'cogs', 'expense', 'other'].includes(acc.accountCategory);
        const endBalanceConsolidated = isNominal ? 0 : AccountingEngine.getAccountBalanceForPeriod(
          selectedTenantId,
          period.periodKey,
          acc.id,
          'consolidated',
          openingBalances,
          newLines,
          newEntries,
          acc,
          period.endDate
        );

        if (endBalanceConsolidated !== 0) {
          carryForwardBalances.push({
            id: `ob_${uuid()}`,
            tenantId: selectedTenantId,
            branchId: 'consolidated',
            periodKey: nextPeriod.periodKey,
            accountId: acc.id,
            openingDebit: acc.normalBalance === 'debit' ? (endBalanceConsolidated > 0 ? endBalanceConsolidated : 0) : (endBalanceConsolidated < 0 ? Math.abs(endBalanceConsolidated) : 0),
            openingCredit: acc.normalBalance === 'credit' ? (endBalanceConsolidated > 0 ? endBalanceConsolidated : 0) : (endBalanceConsolidated < 0 ? Math.abs(endBalanceConsolidated) : 0)
          });
        }
      }

      // Remove any existing opening balances for the next period first to prevent duplicates
      newOpeningBalances = newOpeningBalances.filter(ob => ob.periodKey !== nextPeriod.periodKey);
      newOpeningBalances.push(...carryForwardBalances);
    }

    // Update status of period
    const updatedPeriods = accountingPeriods.map((p, idx) => {
      if (idx === periodIndex) {
        return {
          ...p,
          status: 'closed' as const,
          closedAt: new Date().toISOString(),
          closedBy: userId
        };
      }
      return p;
    });

    setAccountingPeriods(updatedPeriods);
    setOpeningBalances(newOpeningBalances);
    
    // Save to localStorage
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}periods_${selectedTenantId}`, JSON.stringify(updatedPeriods));
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}opening_balances_${selectedTenantId}`, JSON.stringify(newOpeningBalances));

    // If year-end closing created journals, save them too!
    if (isYearEnd) {
      saveJournalData(newEntries, newLines, transactions);
    }
  };

  const reopenPeriod = (periodId: string, userId: string, reason: string) => {
    const periodIndex = accountingPeriods.findIndex(p => p.id === periodId);
    if (periodIndex === -1) return;
    const period = accountingPeriods[periodIndex];

    const updatedPeriods = accountingPeriods.map((p, idx) => {
      if (idx === periodIndex) {
        return {
          ...p,
          status: 'open' as const,
          closedAt: undefined,
          closedBy: undefined
        };
      }
      return p;
    });

    const newLog: PeriodReopenLog = {
      id: `reopen_log_${uuid()}`,
      tenantId: selectedTenantId,
      periodKey: period.periodKey,
      reopenedAt: new Date().toISOString(),
      reopenedBy: userId,
      reason
    };

    const updatedLogs = [newLog, ...periodReopenLogs];

    // If there is any closing entry for this period (e.g. Year-End Jurnal Penutup), we delete it!
    const updatedEntries = journalEntries.filter(je => !(je.sourceType === 'closing_entry' && je.sourceId === period.id));
    const updatedLines = journalLines.filter(l => {
      const je = journalEntries.find(e => e.id === l.journalEntryId);
      if (je && je.sourceType === 'closing_entry' && je.sourceId === period.id) {
        return false;
      }
      return true;
    });

    setAccountingPeriods(updatedPeriods);
    setPeriodReopenLogs(updatedLogs);

    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}periods_${selectedTenantId}`, JSON.stringify(updatedPeriods));
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}reopen_logs_${selectedTenantId}`, JSON.stringify(updatedLogs));
    
    saveJournalData(updatedEntries, updatedLines, transactions);
  };

  const togglePeriodLock = (periodKey: string) => {
    const period = accountingPeriods.find(p => p.periodKey === periodKey);
    if (!period) return;
    if (period.status === 'closed') {
      reopenPeriod(period.id, 'Super Admin', 'Koreksi Cepat dari Dashboard Overview');
    } else {
      closePeriod(period.id, 'Super Admin');
    }
  };

  // 6. Generate Statements & Ledger helpers
  const getLedgerForAccount = (accountId: string) => {
    const acc = accounts.find(a => a.id === accountId);
    if (!acc) return { openingBalance: { debit: 0, credit: 0, balance: 0 }, mutations: [], closingBalance: { balance: 0 } };
    return AccountingEngine.generateLedger(
      selectedTenantId,
      selectedPeriod,
      accountId,
      selectedBranchId,
      journalLines,
      journalEntries,
      acc,
      MOCK_BRANCHES,
      openingBalances
    );
  };

  const getIncomeStatement = () => {
    const startDate = `${selectedPeriod}-01`;
    const endDate = `${selectedPeriod}-31`; // simplified
    return AccountingEngine.generateIncomeStatement(
      selectedTenantId,
      selectedBranchId,
      accounts,
      journalEntries,
      journalLines,
      startDate,
      endDate
    );
  };

  const getBalanceSheet = () => {
    const endDate = `${selectedPeriod}-31`; // simplified
    return AccountingEngine.generateBalanceSheet(
      selectedTenantId,
      selectedBranchId,
      accounts,
      journalEntries,
      journalLines,
      endDate
    );
  };

  return {
    // Selection state
    selectedTenantId,
    setSelectedTenantId,
    selectedBranchId,
    setSelectedBranchId,
    selectedPeriod,
    setSelectedPeriod,
    tenants: MOCK_TENANTS,
    branches: tenantBranches,
    allBranches: MOCK_BRANCHES,

    // Core data state
    accounts,
    journalEntries,
    journalLines,
    transactions,
    lockedPeriods,
    accountingPeriods,
    openingBalances,
    periodReopenLogs,

    // COA actions
    addAccount,
    editAccount,
    toggleAccountActive,

    // Simulation actions
    triggerPosTransaction,
    deleteTransactionWithJournal,

    // Period locking actions
    closePeriod,
    reopenPeriod,
    togglePeriodLock,

    // Calculators
    getLedgerForAccount,
    getIncomeStatement,
    getBalanceSheet,
  };
}

function uuid(): string {
  return Math.random().toString(36).substr(2, 9);
}
