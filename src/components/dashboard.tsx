'use client';

import { useState, useEffect } from 'react';
import type { Expense } from '@/lib/types';
import SummaryCards from '@/components/summary-cards';
import ExpenseForm from '@/components/expense-form';
import ExpenseTable from '@/components/expense-table';
import { Button } from '@/components/ui/button';
import { PlusCircle, Upload } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import CsvImporter from './csv-importer';

export default function Dashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isAddFormOpen, setAddFormOpen] = useState(false);
  const [isImportFormOpen, setImportFormOpen] = useState(false);

  useEffect(() => {
    const storedExpenses = localStorage.getItem('budgetwise_expenses');
    if (storedExpenses) {
      setExpenses(JSON.parse(storedExpenses));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('budgetwise_expenses', JSON.stringify(expenses));
  }, [expenses]);

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    const newExpense = { ...expense, id: crypto.randomUUID() };
    setExpenses(prev =>
      [newExpense, ...prev].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
    );
    setAddFormOpen(false);
  };

  const addExpenses = (newExpenses: Omit<Expense, 'id'>[]) => {
    const expensesWithIds = newExpenses.map(exp => ({ ...exp, id: crypto.randomUUID() }));
    setExpenses(prev =>
      [...expensesWithIds, ...prev].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
    );
    setImportFormOpen(false);
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(expense => expense.id !== id));
  };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-4xl font-headline font-bold text-foreground">BudgetWise</h1>
        <p className="text-muted-foreground">
          Welcome back, let's manage your expenses.
        </p>
      </header>

      <SummaryCards expenses={expenses} />

      <div className="mt-8">
        <div className="flex flex-wrap gap-4 justify-between items-center mb-4">
          <h2 className="text-2xl font-headline font-semibold">Transactions</h2>
          <div className="flex gap-2">
            <Dialog open={isAddFormOpen} onOpenChange={setAddFormOpen}>
              <DialogTrigger asChild>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Expense
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add a New Expense</DialogTitle>
                   <DialogDescription>
                    Fill in the details of your expense. Use the description to get smart category suggestions.
                  </DialogDescription>
                </DialogHeader>
                <ExpenseForm onSubmit={addExpense} />
              </DialogContent>
            </Dialog>
            <Dialog open={isImportFormOpen} onOpenChange={setImportFormOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Upload className="mr-2 h-4 w-4" />
                  Import CSV
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Import Transactions</DialogTitle>
                   <DialogDescription>
                    Upload a CSV file with columns: date, description, amount, category.
                  </DialogDescription>
                </DialogHeader>
                <CsvImporter onImport={addExpenses} />
              </DialogContent>
            </Dialog>
          </div>
        </div>
        <ExpenseTable expenses={expenses} onDelete={deleteExpense} />
      </div>
    </div>
  );
}
