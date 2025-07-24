
'use client';

import * as React from 'react';
import { subscribeToCustomers, type Customer } from '@/services/customerService';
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
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { isFirebaseConfigured } from '@/lib/firebase';

export default function PendingPaymentsPage() {
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();

  React.useEffect(() => {
    if (!isFirebaseConfigured) {
      setIsLoading(false);
      return;
    }
    const unsubscribe = subscribeToCustomers(
      (fetchedCustomers) => {
        setCustomers(fetchedCustomers);
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching customers:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to load customers',
          description: 'An unexpected error occurred. Please try again.',
        });
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);

  const { pendingCustomers, totalPending } = React.useMemo(() => {
    const filtered = customers
      .filter((c) => c.pending > 0)
      .sort((a, b) => b.pending - a.pending);
    const total = filtered.reduce((sum, c) => sum + c.pending, 0);
    return { pendingCustomers: filtered, totalPending: total };
  }, [customers]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Payments</CardTitle>
        <CardDescription>
          View all transactions with an outstanding balance. Total pending:{' '}
          <strong>{totalPending.toFixed(2)}</strong>
        </CardDescription>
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
                    <TableCell className="font-medium">
                      {customer.name}
                    </TableCell>
                    <TableCell>{customer.phone}</TableCell>
                    <TableCell className="text-right">
                      {customer.totalAmount.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      {customer.paid.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-destructive">
                      {customer.pending.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {pendingCustomers.length === 0 && (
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
