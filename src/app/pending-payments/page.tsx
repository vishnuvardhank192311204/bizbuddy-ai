'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { getCustomers, type Customer } from '@/services/customerService';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function PendingPaymentsPage() {
  const [pendingCustomers, setPendingCustomers] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();

  React.useEffect(() => {
    async function fetchPendingPayments() {
      setIsLoading(true);
      try {
        const allCustomers = await getCustomers();
        const pending = allCustomers.filter(c => c.pending > 0);
        setPendingCustomers(pending);
      } catch (error) {
        console.error('Error fetching pending payments:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to load pending payments',
          description: 'Please check your connection or Firebase setup.',
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchPendingPayments();
  }, [toast]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Payments</CardTitle>
        <CardDescription>View all customers with outstanding balances.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-24 text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin mr-3" />
            <span>Loading pending payments...</span>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead className="text-right">Total Amount</TableHead>
                  <TableHead className="text-right">Amount Paid</TableHead>
                  <TableHead className="text-right">Pending Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell>{customer.phone}</TableCell>
                    <TableCell className="text-right">{customer.totalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{customer.paid.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-semibold">{customer.pending.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {pendingCustomers.length === 0 && !isLoading && (
              <div className="text-center py-12 text-muted-foreground">
                <p>No pending payments found.</p>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
