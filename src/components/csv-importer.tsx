'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Expense } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CsvImporterProps {
  onImport: (expenses: Omit<Expense, 'id'>[]) => void;
}

export default function CsvImporter({ onImport }: CsvImporterProps) {
  const [parsedData, setParsedData] = useState<Omit<Expense, 'id'>[]>([]);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const selectedFile = event.target.files[0];
      if (selectedFile) {
        parseCsv(selectedFile);
      }
    }
  };

  const parseCsv = (fileToParse: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) return;
      
      const rows = text.split('\n').filter(row => row.trim() !== '');
      const headerRow = rows.shift()?.trim();
      if (!headerRow) {
        toast({ variant: 'destructive', title: 'Empty CSV file' });
        return;
      }

      const headers = headerRow.split(',').map(h => h.trim().toLowerCase());
      const requiredHeaders = ['date', 'description', 'amount', 'category'];
      
      if (!requiredHeaders.every(h => headers.includes(h))) {
        toast({
          variant: 'destructive',
          title: 'Invalid CSV format',
          description: 'CSV must contain headers: date, description, amount, category.',
        });
        return;
      }

      const indices = {
        date: headers.indexOf('date'),
        description: headers.indexOf('description'),
        amount: headers.indexOf('amount'),
        category: headers.indexOf('category'),
      };

      const data = rows.map((row, index) => {
        const values = row.split(',');
        const amount = parseFloat(values[indices.amount]);

        if (isNaN(amount) || !values[indices.date] || !values[indices.description] || !values[indices.category]) {
          console.warn(`Skipping invalid row ${index + 2}: ${row}`);
          return null;
        }

        return {
          date: new Date(values[indices.date]).toISOString(),
          description: values[indices.description].trim(),
          amount,
          category: values[indices.category].trim(),
        };
      }).filter((item): item is Omit<Expense, 'id'> => item !== null);
      
      setParsedData(data);
    };
    reader.readAsText(fileToParse);
  };

  const handleImport = () => {
    if (parsedData.length > 0) {
      onImport(parsedData);
      toast({
        title: 'Import Successful',
        description: `${parsedData.length} transactions have been imported.`,
        className: 'bg-accent text-accent-foreground border-0',
      });
      setParsedData([]);
    }
  };

  return (
    <div className="space-y-4 pt-4">
      <Input type="file" accept=".csv" onChange={handleFileChange} />
      {parsedData.length > 0 && (
        <>
          <p className="text-sm text-muted-foreground">Preview of transactions to be imported ({parsedData.length} found):</p>
          <ScrollArea className="h-64 w-full rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {parsedData.map((exp, i) => (
                        <TableRow key={i}>
                            <TableCell>{new Date(exp.date).toLocaleDateString()}</TableCell>
                            <TableCell>{exp.description}</TableCell>
                            <TableCell>${exp.amount.toFixed(2)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </ScrollArea>
          <Button onClick={handleImport} className="w-full">
            Import {parsedData.length} Transactions
          </Button>
        </>
      )}
    </div>
  );
}
