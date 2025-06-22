'use client';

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
import { Button } from '@/components/ui/button';
import { Receipt } from 'lucide-react';

const customers = [
  {
    id: '1',
    name: 'Alice Johnson',
    contact: '555-0101',
    receiptId: 'RPT-001',
  },
  {
    id: '2',
    name: 'Bob Williams',
    contact: '555-0102',
    receiptId: 'RPT-002',
  },
  {
    id: '3',
    name: 'Charlie Brown',
    contact: '555-0103',
    receiptId: 'RPT-003',
  },
  {
    id: '4',
    name: 'Diana Miller',
    contact: '555-0104',
    receiptId: 'RPT-004',
  },
  {
    id: '5',
    name: 'Ethan Davis',
    contact: '555-0105',
    receiptId: 'RPT-005',
  },
];

export default function Home() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Customers</CardTitle>
        <CardDescription>
          A list of your recent customers.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer Name</TableHead>
              <TableHead>Contact No.</TableHead>
              <TableHead className="text-right">Bill Receipt</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell className="font-medium">{customer.name}</TableCell>
                <TableCell>{customer.contact}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm">
                    <Receipt className="mr-2 h-4 w-4" />
                    View Receipt
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
