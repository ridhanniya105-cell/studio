'use client';

import type { Expense } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowDown, ArrowUp, DollarSign, ListChecks } from 'lucide-react';
import { useMemo } from 'react';

interface SummaryCardsProps {
  expenses: Expense[];
}

export default function SummaryCards({ expenses }: SummaryCardsProps) {
  const { currentMonthTotal, previousMonthTotal, percentageChange, currentMonthTransactions } = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const currentMonthExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });

    const previousMonthDate = new Date(new Date().setMonth(now.getMonth() - 1));
    const previousMonth = previousMonthDate.getMonth();
    const previousMonthYear = previousMonthDate.getFullYear();

    const previousMonthExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getMonth() === previousMonth && expenseDate.getFullYear() === previousMonthYear;
    });

    const currentMonthTotal = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const previousMonthTotal = previousMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    let percentageChange = 0;
    if (previousMonthTotal > 0) {
      percentageChange = ((currentMonthTotal - previousMonthTotal) / previousMonthTotal) * 100;
    } else if (currentMonthTotal > 0) {
      percentageChange = 100;
    }

    return { currentMonthTotal, previousMonthTotal, percentageChange, currentMonthTransactions: currentMonthExpenses.length };
  }, [expenses]);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total This Month</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${currentMonthTotal.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">
            Total expenses for the current month
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">vs. Last Month</CardTitle>
           {percentageChange >= 0 ? (
            <ArrowUp className="h-4 w-4 text-destructive" />
          ) : (
            <ArrowDown className="h-4 w-4 text-[hsl(var(--chart-2))]" />
          )}
        </CardHeader>
        <CardContent>
           <div className={`text-2xl font-bold ${percentageChange >= 0 ? 'text-destructive' : 'text-[hsl(var(--chart-2))]'}`}>
            {percentageChange >= 0 ? '+' : ''}{percentageChange.toFixed(1)}%
          </div>
          <p className="text-xs text-muted-foreground">
            Compared to ${previousMonthTotal.toFixed(2)} last month
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Transactions This Month</CardTitle>
          <ListChecks className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {currentMonthTransactions}
          </div>
          <p className="text-xs text-muted-foreground">
            Number of expenses recorded
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
