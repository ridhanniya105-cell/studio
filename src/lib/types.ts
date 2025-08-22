export interface Expense {
  id: string;
  date: string; // ISO string for easy serialization
  description: string;
  amount: number;
  category: string;
}
