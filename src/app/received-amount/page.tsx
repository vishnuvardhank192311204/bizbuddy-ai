'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { getCustomers, type Customer } from '@/services/customerService';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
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

export default function ReceivedAmountPage() {
  const [customersWithPayments, setCustomersWithPayments] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();

  React.useEffect(() => {
    async function fetchReceivedAmounts() {
      setIsLoading(true);
      try {
        const allCustomers = await getCustomers();
        const withPayments = allCustomers.filter(c => c.paid > 0);
        setCustomersWithPayments(withPayments);
      } catch (error) {
        console.error('Error fetching received amounts:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to load received amounts',
          description: 'Please check your connection or Firebase setup.',
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchReceivedAmounts();
  }, [toast]);

  const totalReceived = React.useMemo(() => {
    return customersWithPayments.reduce((sum, c) => sum + c.paid, 0);
  }, [customersWithPayments]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Received Amounts</CardTitle>
        <CardDescription>
          Track all amounts received from customers. Total received: <strong>{totalReceived.toFixed(2)}</strong>
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-24 text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin mr-3" />
            <span>Loading received amounts...</span>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Amount Received</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customersWithPayments.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>{format(customer.createdAt, 'PPP')}</TableCell>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell className="text-right">{customer.paid.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {customersWithPayments.length === 0 && !isLoading && (
              <div className="text-center py-12 text-muted-foreground">
                <p>No received amounts recorded yet.</p>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
