
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { subscribeToCustomers, type Customer } from '@/services/customerService';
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
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { isFirebaseConfigured } from '@/lib/firebase';


export default function ReceivedAmountPage() {
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();
  const router = useRouter();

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
  
  const { customersWithPayments, totalReceived } = React.useMemo(() => {
    const filtered = customers
      .filter((c) => c.paid > 0)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const total = filtered.reduce((sum, c) => sum + c.paid, 0);
    return { customersWithPayments: filtered, totalReceived: total };
  }, [customers]);

  const handleRowClick = (customerId: string) => {
    router.push(`/contacts?customerId=${customerId}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Received Amounts</CardTitle>
        <CardDescription>
          Track all payments received across all transactions. Total received:{' '}
          <strong>{totalReceived.toFixed(2)}</strong>
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
             <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-1/3"><Skeleton className="h-5 w-24" /></TableHead>
                    <TableHead className="w-1/3"><Skeleton className="h-5 w-32" /></TableHead>
                    <TableHead className="text-right w-1/3"><Skeleton className="h-5 w-20 ml-auto" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
                  <TableRow key={customer.id} onClick={() => handleRowClick(customer.id)} className="cursor-pointer hover:bg-muted/50">
                    <TableCell>{format(customer.createdAt, 'PPP')}</TableCell>
                    <TableCell className="font-medium">
                      {customer.name}
                    </TableCell>
                    <TableCell className="text-right font-medium text-green-600">
                      {customer.paid.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {customersWithPayments.length === 0 && (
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
