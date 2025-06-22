'use client';

import Link from 'next/link';
import * as React from 'react';
import {
  ArrowUpRight,
  CreditCard,
  IndianRupee,
  Users,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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

const recentSales = [
    { name: 'Olivia Martin', email: 'olivia.martin@email.com', amount: '+\u20B91,999.00', avatar: '/avatars/01.png' },
    { name: 'Jackson Lee', email: 'jackson.lee@email.com', amount: '+\u20B939.00', avatar: '/avatars/02.png' },
    { name: 'Isabella Nguyen', email: 'isabella.nguyen@email.com', amount: '+\u20B9299.00', avatar: '/avatars/03.png' },
    { name: 'William Kim', email: 'will@email.com', amount: '+\u20B999.00', avatar: '/avatars/04.png' },
    { name: 'Sofia Davis', email: 'sofia.davis@email.com', amount: '+\u20B939.00', avatar: '/avatars/05.png' },
];

const recentTransactions = [
    { name: 'Liam Johnson', email: 'liam@example.com', amount: '\u20B9250.00', date: '2023-06-23' },
    { name: 'Olivia Smith', email: 'olivia@example.com', amount: '\u20B9150.00', date: '2023-06-22' },
    { name: 'Noah Williams', email: 'noah@example.com', amount: '\u20B9350.00', date: '2023-06-21' },
    { name: 'Emma Brown', email: 'emma@example.com', amount: '\u20B9450.00', date: '2023-06-20' },
    { name: 'Oliver Jones', email: 'oliver@example.com', amount: '\u20B9550.00', date: '2023-06-19' },
];

export default function Home() {
  const metrics = {
    customers: { value: '1,254', percentage: '+15.2% from last month' },
    payouts: { value: '\u20B98,421.50', percentage: '+8.1% from last month' },
    pending: { value: '\u20B91,234.00', subtext: '12 pending' },
    received: { value: '\u20B952,189.20', percentage: '+32.5% from last month' },
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <main className="flex flex-1 flex-col gap-4 md:gap-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Dashboard</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <Link href="/contacts">
            <Card className="hover:bg-muted/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Customers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.customers.value}</div>
                <p className="text-xs text-muted-foreground">{metrics.customers.percentage}</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/payouts">
            <Card className="hover:bg-muted/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Payouts</CardTitle>
                <IndianRupee className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.payouts.value}</div>
                <p className="text-xs text-muted-foreground">{metrics.payouts.percentage}</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/pending-payments">
            <Card className="hover:bg-muted/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.pending.value}</div>
                <p className="text-xs text-muted-foreground">{metrics.pending.subtext}</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/received-amount">
            <Card className="hover:bg-muted/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Received Amount</CardTitle>
                <IndianRupee className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.received.value}</div>
                <p className="text-xs text-muted-foreground">{metrics.received.percentage}</p>
              </CardContent>
            </Card>
          </Link>
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader className="flex flex-row items-center">
              <div className="grid gap-2">
                <CardTitle>Transactions</CardTitle>
                <CardDescription>Recent transactions from your store.</CardDescription>
              </div>
              <Button asChild size="sm" className="ml-auto gap-1">
                <Link href="#">
                  View All
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead className="hidden xl:table-column">Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTransactions.map((transaction, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <div className="font-medium">{transaction.name}</div>
                        <div className="hidden text-sm text-muted-foreground md:inline">
                          {transaction.email}
                        </div>
                      </TableCell>
                      <TableCell className="hidden xl:table-column">{transaction.date}</TableCell>
                      <TableCell className="text-right">{transaction.amount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Recent Sales</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-8">
              {recentSales.map((sale, index) => (
                <div className="flex items-center gap-4" key={index}>
                  <Avatar className="hidden h-9 w-9 sm:flex">
                    <AvatarImage src={`https://placehold.co/40x40.png`} alt="Avatar" data-ai-hint="avatar person" />
                    <AvatarFallback>{sale.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-1">
                    <p className="text-sm font-medium leading-none">{sale.name}</p>
                    <p className="text-sm text-muted-foreground">{sale.email}</p>
                  </div>
                  <div className="ml-auto font-medium">{sale.amount}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
