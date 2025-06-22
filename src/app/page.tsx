'use client';

import Link from 'next/link';
import * as React from 'react';
import {
  ArrowUpRight,
  CreditCard,
  Users,
  Loader2,
} from 'lucide-react';
import { getCustomers, type Customer } from '@/services/customerService';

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
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

type RecentSale = {
  name: string;
  email: string;
  amount: string;
};

type RecentTransaction = {
  name: string;
  email: string;
  amount: string;
  date: string;
};

export default function Home() {
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();

  React.useEffect(() => {
    async function fetchInitialData() {
      setIsLoading(true);
      try {
        const fetchedCustomers = await getCustomers();
        setCustomers(fetchedCustomers);
      } catch (error) {
        console.error("Error fetching initial data for dashboard:", error);
        toast({
          variant: 'destructive',
          title: 'Failed to load dashboard data',
          description: 'Could not fetch customer data. Please check your connection or Firebase setup.',
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchInitialData();
  }, [toast]);

  const metrics = React.useMemo(() => {
    const totalCustomers = customers.length;
    const totalReceived = customers.reduce((sum, c) => sum + c.paid, 0);
    const totalPending = customers.reduce((sum, c) => sum + c.pending, 0);
    const pendingCount = customers.filter(c => c.pending > 0).length;

    return {
      customers: { value: totalCustomers.toLocaleString(), percentage: 'All customers' },
      payouts: { value: '0.00', percentage: 'No payouts recorded' }, // Placeholder for now
      pending: { value: totalPending.toFixed(2), subtext: `${pendingCount} pending` },
      received: { value: totalReceived.toFixed(2), percentage: `from ${totalCustomers} customers` },
    };
  }, [customers]);
  
  const recentSales: RecentSale[] = React.useMemo(() => 
    customers.slice(0, 5).map(c => ({
      name: c.name,
      email: c.phone,
      amount: `+${c.paid.toFixed(2)}`,
    })),
  [customers]);

  const recentTransactions: RecentTransaction[] = React.useMemo(() =>
    customers.slice(0, 5).map(c => ({
        name: c.name,
        email: c.phone,
        amount: c.totalAmount.toFixed(2),
        date: format(c.createdAt, 'yyyy-MM-dd'),
    })),
  [customers]);


  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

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
                <CreditCard className="h-4 w-4 text-muted-foreground" />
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
                <CreditCard className="h-4 w-4 text-muted-foreground" />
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
                <Link href="/contacts">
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
