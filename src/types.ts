export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD
  category: string;
  categoryName?: string;
  note?: string;
  createdAt: string; // ISO string
  userId?: string;
  userEmail?: string;
  userName?: string;
  supplierOrCustomer?: string;
}

export interface CategoryInfo {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  bgColor: string;
  defaultNote?: string;
}

export interface FarmSettings {
  id?: string;
  farmName: string;
  monthlySavingsGoal: number; // e.g. 50000
  updatedAt?: string;
}

export interface MonthlyStats {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  savingsGoalProgress: number;
  incomeCount: number;
  expenseCount: number;
}
