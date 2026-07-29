export type AccountCategory = 'asset' | 'liability' | 'equity' | 'revenue' | 'cogs' | 'expense' | 'other';
export type NormalBalance = 'debit' | 'credit';

export interface Account {
  id: string;
  tenantId: string;
  accountCode: string; // 5 digits, e.g. "11001"
  accountName: string;
  accountCategory: AccountCategory;
  normalBalance: NormalBalance;
  parentAccountId?: string;
  isSystemAccount: boolean;
  isActive: boolean;
  subType?: string; // e.g. "Cash", "Bank", "Receivable", "Inventory", "Tax", "Fixed Asset"
}

export interface Tenant {
  id: string;
  name: string;
  businessType: string;
}

export interface Branch {
  id: string;
  tenantId: string;
  name: string;
  code: string;
}

export type SourceType = 'sales' | 'purchases' | 'cash_transactions' | 'shift_closing' | 'manual_adjustment' | 'closing_entry';

export interface JournalEntry {
  id: string;
  tenantId: string;
  entryDate: string; // YYYY-MM-DD
  referenceNumber: string; // e.g., "JE-2026-0001"
  description: string;
  sourceType: SourceType;
  sourceId: string;
  isPosted: boolean;
  isLocked: boolean;
  createdAt: string;
}

export interface JournalEntryLine {
  id: string;
  journalEntryId: string;
  accountId: string;
  branchId: string; // Dimensions (analitis)
  debit: number;
  credit: number;
}

// POS Transaction model for simulator
export interface PosTransaction {
  id: string;
  tenantId: string;
  branchId: string;
  transactionDate: string;
  type: 'sale_cash' | 'sale_card' | 'purchase_stock' | 'petty_cash_expense' | 'stock_adjustment' | 'shift_closing';
  amount: number;
  costOfGoodsSold?: number; // COGS for sale transactions
  details: string;
  referenceNo: string;
}

// Running balance entry for GL
export interface LedgerEntry {
  id: string;
  date: string;
  referenceNumber: string;
  description: string;
  branchName: string;
  debit: number;
  credit: number;
  balanceAfter: number;
}

export interface AccountingPeriod {
  id: string;
  tenantId: string;
  periodName: string; // e.g. "Juli 2026"
  periodKey: string; // YYYY-MM
  startDate: string;
  endDate: string;
  status: 'open' | 'closed';
  closedAt?: string;
  closedBy?: string;
}

export interface OpeningBalance {
  id: string;
  tenantId: string;
  branchId: string | 'consolidated';
  periodKey: string; // YYYY-MM
  accountId: string;
  openingDebit: number;
  openingCredit: number;
}

export interface PeriodReopenLog {
  id: string;
  tenantId: string;
  periodKey: string;
  reopenedAt: string;
  reopenedBy: string;
  reason: string;
}
