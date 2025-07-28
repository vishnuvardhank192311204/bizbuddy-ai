
'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  CreditCard,
  ArrowRightLeft,
  Hourglass,
  TrendingUp,
} from 'lucide-react';
import { subscribeToCustomers, type Customer } from '@/services/customerService';
import { subscribeToPayouts, type Payout } from '@/services/payoutService';
import { useToast } from '@/hooks/use-toast';
import { isFirebaseConfigured } from '@/lib/firebase';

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
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/auth-context';

type RecentTransaction = {
  id: string;
  name: string;
  email: string;
  amount: string;
  date: string;
};

function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <main className="flex flex-1 flex-col gap-4 md:gap-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Dashboard</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))}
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
                  {[...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Skeleton className="h-5 w-24" />
                        <div className='mt-1'>
                          <Skeleton className="h-4 w-32" />
                        </div>
                      </TableCell>
                      <TableCell className="hidden xl:table-column">
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell className="text-right">
                        <Skeleton className="h-4 w-12 ml-auto" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
                <CardTitle><Skeleton className="h-6 w-36" /></CardTitle>
                <div className="text-sm text-muted-foreground"><Skeleton className="h-4 w-48" /></div>
            </CardHeader>
            <CardContent className="grid gap-6">
                <div>
                    <h3 className="text-sm font-medium mb-4 text-muted-foreground"><Skeleton className="h-4 w-40" /></h3>
                    <div className="grid gap-4">
                    {[...Array(2)].map((_, i) => (
                        <div className="flex items-center gap-4" key={`pending-skel-${i}`}>
                        <Skeleton className="hidden h-9 w-9 sm:flex rounded-full" />
                        <div className="grid gap-1">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-4 w-20" />
                        </div>
                        <Skeleton className="h-5 w-16 ml-auto" />
                        </div>
                    ))}
                    </div>
                </div>
                <Separator />
                <div>
                    <h3 className="text-sm font-medium mb-4 text-muted-foreground"><Skeleton className="h-4 w-36" /></h3>
                    <div className="grid gap-4">
                    {[...Array(2)].map((_, i) => (
                        <div className="flex items-center gap-4" key={`paid-skel-${i}`}>
                        <Skeleton className="hidden h-9 w-9 sm:flex rounded-full" />
                        <div className="grid gap-1">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-4 w-20" />
                        </div>
                        <Skeleton className="h-5 w-16 ml-auto" />
                        </div>
                    ))}
                    </div>
                </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default function Home() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const { user, loading: authLoading } = useAuth();
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
        router.push('/home');
        return;
    };
    if (!isFirebaseConfigured) {
      setIsDataLoading(false);
      return;
    }

    const unsubscribeCustomers = subscribeToCustomers(
      (fetchedCustomers) => {
        setCustomers(fetchedCustomers);
        if (isDataLoading) setIsDataLoading(false);
      },
      (error) => {
        console.error("Error fetching customers for dashboard:", error);
        toast({
            variant: 'destructive',
            title: 'Failed to load customer data',
        });
        setIsDataLoading(false);
      }
    );

    const unsubscribePayouts = subscribeToPayouts(
      (fetchedPayouts) => {
        setPayouts(fetchedPayouts);
        if (isDataLoading) setIsDataLoading(false);
      },
      (error) => {
        console.error("Error fetching payouts for dashboard:", error);
         toast({
            variant: 'destructive',
            title: 'Failed to load payout data',
        });
        setIsDataLoading(false);
      }
    );

    return () => {
      unsubscribeCustomers();
      unsubscribePayouts();
    };
  }, [user, authLoading, isDataLoading, toast, router]);
  
  useEffect(() => {
    if (authLoading || isDataLoading || !isClient) return;
  
    const lastVisited = localStorage.getItem('lastVisited');
    const now = new Date();
  
    if (lastVisited) {
      const lastVisitedDate = new Date(lastVisited);
      
      const newPayments = customers.filter(
        c => c.createdAt > lastVisitedDate && c.paid > 0
      );
      const newPayouts = payouts.filter(p => p.payoutDate > lastVisitedDate);
      
      const notifications: string[] = [];
      if (newPayments.length > 0) {
        notifications.push(`${newPayments.length} new payment(s)`);
      }
      if (newPayouts.length > 0) {
        notifications.push(`${newPayouts.length} new payout(s)`);
      }
      
      if (notifications.length > 0) {
        toast({
          title: "Updates since your last visit:",
          description: notifications.join(' and ') + '.',
        });
      }
    }
    
    localStorage.setItem('lastVisited', now.toISOString());
  }, [customers, payouts, toast, authLoading, isDataLoading, isClient]);

  const metrics = useMemo(() => {
    const totalCustomers = customers.length;
    const totalReceived = customers.reduce((sum, c) => sum + c.paid, 0);
    const totalPending = customers.reduce((sum, c) => sum + c.pending, 0);
    const totalPayouts = payouts.reduce((sum, p) => sum + p.amount, 0);
    const pendingCount = customers.filter(c => c.pending > 0).length;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const oldPendingAmount = customers
      .filter(c => c.pending > 0 && c.createdAt < thirtyDaysAgo)
      .reduce((sum, c) => sum + c.pending, 0);
    
    let pendingSubtext: string;
    if (oldPendingAmount > 0) {
      pendingSubtext = `${oldPendingAmount.toFixed(2)} is over 30 days old`;
    } else if (pendingCount > 0) {
      pendingSubtext = `from ${pendingCount} customers`;
    } else {
      pendingSubtext = 'No pending payments';
    }

    return {
      transactions: { value: totalCustomers.toLocaleString(), percentage: 'All time transactions' },
      payouts: { value: totalPayouts.toFixed(2), percentage: payouts.length > 0 ? `across ${payouts.length} transactions` : 'No payouts recorded' },
      pending: { value: `${totalPending.toFixed(2)}`, subtext: pendingSubtext },
      received: { value: `${totalReceived.toFixed(2)}`, percentage: `across ${totalCustomers} transactions` },
    };
  }, [customers, payouts]);
  
  const { topPendingCustomers, recentPaidCustomers, recentTransactions } = useMemo(() => {
    const topPending = customers
      .filter(c => c.pending > 0)
      .sort((a, b) => b.pending - a.pending)
      .slice(0, 3);
    
    const recentPaid = customers
      .filter(c => c.paid > 0)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 3);

    const recentTrans = customers.slice(0, 5).map(c => ({
        id: c.id,
        name: c.name,
        email: c.phone,
        amount: `${c.totalAmount.toFixed(2)}`,
        date: format(c.createdAt, 'yyyy-MM-dd'),
    }));
    return { topPendingCustomers: topPending, recentPaidCustomers: recentPaid, recentTransactions: recentTrans };
  }, [customers]);


  if (authLoading || isDataLoading) {
    return <DashboardSkeleton />;
  }
  
  if (!user) return null;


  return (
    <div className="flex min-h-screen w-full flex-col">
      <main className="flex flex-1 flex-col gap-4 md:gap-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Dashboard</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <Link href="/contacts">
              <Card className="transition-colors hover:bg-muted/50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
                  <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.transactions.value}</div>
                  <p className="text-xs text-muted-foreground">{metrics.transactions.percentage}</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/payouts">
              <Card className="transition-colors hover:bg-muted/50">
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
              <Card className="transition-colors hover:bg-muted/50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
                  <Hourglass className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.pending.value}</div>
                  <p className="text-xs text-muted-foreground">{metrics.pending.subtext}</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/received-amount">
              <Card className="transition-colors hover:bg-muted/50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Received Amount</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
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
                    <TableHead className="hidden sm:table-cell">Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTransactions.map((transaction) => (
                    <TableRow
                      key={transaction.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => router.push(`/contacts?customerId=${transaction.id}`)}
                    >
                      <TableCell>
                        <div className="font-medium">{transaction.name}</div>
                        <div className="hidden text-sm text-muted-foreground md:inline">
                          {transaction.email}
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">{transaction.date}</TableCell>
                      <TableCell className="text-right">{transaction.amount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Payment Overview</CardTitle>
              <CardDescription>Summary of pending and received payments.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-muted-foreground">Largest Pending Balances</h3>
                </div>
                <div className="grid gap-4">
                  {topPendingCustomers.length > 0 ? (
                    topPendingCustomers.map((customer) => (
                      <div className="flex items-center gap-4" key={customer.id}>
                        <Avatar className="hidden h-9 w-9 sm:flex">
                          <AvatarImage src={`https://placehold.co/40x40.png`} alt="Avatar" data-ai-hint="avatar person"/>
                          <AvatarFallback>{customer.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="grid gap-1">
                          <p className="text-sm font-medium leading-none">{customer.name}</p>
                          <p className="text-sm text-muted-foreground">{customer.phone}</p>
                        </div>
                        <div className="ml-auto font-medium text-destructive">-{customer.pending.toFixed(2)}</div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No pending payments.</p>
                  )}
                </div>
              </div>
              <Separator />
              <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-muted-foreground">Recent Payments Received</h3>
                </div>
                <div className="grid gap-4">
                  {recentPaidCustomers.length > 0 ? (
                     recentPaidCustomers.map((customer) => (
                      <div className="flex items-center gap-4" key={customer.id}>
                        <Avatar className="hidden h-9 w-9 sm:flex">
                          <AvatarImage src={`https://placehold.co/40x40.png`} alt="Avatar" data-ai-hint="avatar person"/>
                          <AvatarFallback>{customer.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="grid gap-1">
                          <p className="text-sm font-medium leading-none">{customer.name}</p>
                          <p className="text-sm text-muted-foreground">{customer.phone}</p>
                        </div>
                        <div className="ml-auto font-medium text-green-600">+{customer.paid.toFixed(2)}</div>
                      </div>
                    ))
                  ) : (
                     <p className="text-sm text-muted-foreground">No recent payments.</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
