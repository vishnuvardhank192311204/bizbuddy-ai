
'use server';

import { getCustomers } from '@/services/customerService';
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

export default async function PendingPaymentsPage() {
  const allCustomers = await getCustomers();
  const pendingCustomers = allCustomers
    .filter(c => c.pending > 0)
    .sort((a, b) => b.pending - a.pending);

  const totalPending = pendingCustomers.reduce((sum, c) => sum + c.pending, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Payments</CardTitle>
        <CardDescription>
          View all transactions with an outstanding balance. Total pending: <strong>{totalPending.toFixed(2)}</strong>
        </CardDescription>
      </CardHeader>
      <CardContent>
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
                <TableCell className="text-right font-semibold text-destructive">{customer.pending.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {pendingCustomers.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p>No pending payments found.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
