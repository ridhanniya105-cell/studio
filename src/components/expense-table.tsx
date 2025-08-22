'use client';

import { useState, useMemo } from 'react';
import type { Expense } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from './ui/scroll-area';

interface ExpenseTableProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

type SortKey = keyof Expense | '';
type SortDirection = 'asc' | 'desc';

const SortIndicator = ({ name, sortConfig }: { name: SortKey; sortConfig: { key: SortKey; direction: SortDirection } }) => {
  if (sortConfig.key !== name) {
    return <ArrowUpDown className="ml-2 h-4 w-4 opacity-30" />;
  }
  if (sortConfig.direction === 'asc') {
    return <ArrowUp className="ml-2 h-4 w-4 text-primary" />;
  }
  return <ArrowDown className="ml-2 h-4 w-4 text-primary" />;
};

export default function ExpenseTable({ expenses, onDelete }: ExpenseTableProps) {
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: 'date', direction: 'desc' });

  const sortedExpenses = useMemo(() => {
    let sortableItems = [...expenses];
    if (sortConfig.key !== '') {
      sortableItems.sort((a, b) => {
        if (sortConfig.key === 'amount') {
          return sortConfig.direction === 'asc' ? a.amount - b.amount : b.amount - a.amount;
        }
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [expenses, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  if (expenses.length === 0) {
    return (
      <div className="flex items-center justify-center text-center py-16 border-2 border-dashed rounded-lg bg-card">
        <div>
          <h3 className="text-xl font-semibold">No expenses yet</h3>
          <p className="text-muted-foreground mt-2">Add an expense or import a CSV to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
      <ScrollArea className="h-[500px]">
        <Table>
          <TableHeader className="sticky top-0 bg-card z-10">
            <TableRow>
              <TableHead className='w-[150px]'>
                <Button variant="ghost" onClick={() => requestSort('date')}>
                  Date
                  <SortIndicator name='date' sortConfig={sortConfig} />
                </Button>
              </TableHead>
              <TableHead>Description</TableHead>
              <TableHead className='w-[150px]'>
                <Button variant="ghost" onClick={() => requestSort('amount')}>
                  Amount
                  <SortIndicator name='amount' sortConfig={sortConfig} />
                </Button>
              </TableHead>
              <TableHead className='w-[200px]'>
                <Button variant="ghost" onClick={() => requestSort('category')}>
                  Category
                  <SortIndicator name='category' sortConfig={sortConfig} />
                </Button>
              </TableHead>
              <TableHead className="text-right w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedExpenses.map((expense) => (
              <TableRow key={expense.id}>
                <TableCell>{new Date(expense.date).toLocaleDateString()}</TableCell>
                <TableCell className="font-medium">{expense.description}</TableCell>
                <TableCell>${expense.amount.toFixed(2)}</TableCell>
                <TableCell><Badge variant="secondary">{expense.category}</Badge></TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4 text-destructive/70 hover:text-destructive" />
                         <span className="sr-only">Delete expense</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete this expense from your records.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDelete(expense.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
}
