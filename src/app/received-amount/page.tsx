
'use server';

import { getCustomers } from '@/services/customerService';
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

export default async function ReceivedAmountPage() {
  const allCustomers = await getCustomers();
  const customersWithPayments = allCustomers.filter(c => c.paid > 0).sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime());

  const totalReceived = customersWithPayments.reduce((sum, c) => sum + c.paid, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Received Amounts</CardTitle>
        <CardDescription>
          Track all payments received across all transactions. Total received: <strong>{totalReceived.toFixed(2)}</strong>
        </CardDescription>
      </CardHeader>
      <CardContent>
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
                <TableCell className="text-right font-medium text-green-600">{customer.paid.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {customersWithPayments.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p>No received amounts recorded yet.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
