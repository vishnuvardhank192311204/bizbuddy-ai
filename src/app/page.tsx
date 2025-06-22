'use client';

import Link from 'next/link';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  ArrowUpRight,
  CreditCard,
  DollarSign,
  Users,
  Pencil,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const recentSales = [
    { name: 'Olivia Martin', email: 'olivia.martin@email.com', amount: '+$1,999.00', avatar: '/avatars/01.png' },
    { name: 'Jackson Lee', email: 'jackson.lee@email.com', amount: '+$39.00', avatar: '/avatars/02.png' },
    { name: 'Isabella Nguyen', email: 'isabella.nguyen@email.com', amount: '+$299.00', avatar: '/avatars/03.png' },
    { name: 'William Kim', email: 'will@email.com', amount: '+$99.00', avatar: '/avatars/04.png' },
    { name: 'Sofia Davis', email: 'sofia.davis@email.com', amount: '+$39.00', avatar: '/avatars/05.png' },
];

const recentTransactions = [
    { name: 'Liam Johnson', email: 'liam@example.com', amount: '$250.00', date: '2023-06-23' },
    { name: 'Olivia Smith', email: 'olivia@example.com', amount: '$150.00', date: '2023-06-22' },
    { name: 'Noah Williams', email: 'noah@example.com', amount: '$350.00', date: '2023-06-21' },
    { name: 'Emma Brown', email: 'emma@example.com', amount: '$450.00', date: '2023-06-20' },
    { name: 'Oliver Jones', email: 'oliver@example.com', amount: '$550.00', date: '2023-06-19' },
];

const EditMetricsFormSchema = z.object({
  customersValue: z.string().min(1, 'Required'),
  customersPercentage: z.string(),
  payoutsValue: z.string().min(1, 'Required'),
  payoutsPercentage: z.string(),
  pendingValue: z.string().min(1, 'Required'),
  pendingSubtext: z.string(),
  receivedValue: z.string().min(1, 'Required'),
  receivedPercentage: z.string(),
});

type EditMetricsFormValues = z.infer<typeof EditMetricsFormSchema>;

export default function Home() {
  const [metrics, setMetrics] = React.useState({
    customers: { value: '1,254', percentage: '+15.2% from last month' },
    payouts: { value: '$8,421.50', percentage: '+8.1% from last month' },
    pending: { value: '$1,234.00', subtext: '12 pending' },
    received: { value: '$52,189.20', percentage: '+32.5% from last month' },
  });
  const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);

  const form = useForm<EditMetricsFormValues>({
    resolver: zodResolver(EditMetricsFormSchema),
  });
  
  React.useEffect(() => {
    if (isEditDialogOpen) {
      form.reset({
        customersValue: metrics.customers.value,
        customersPercentage: metrics.customers.percentage,
        payoutsValue: metrics.payouts.value,
        payoutsPercentage: metrics.payouts.percentage,
        pendingValue: metrics.pending.value,
        pendingSubtext: metrics.pending.subtext,
        receivedValue: metrics.received.value,
        receivedPercentage: metrics.received.percentage,
      });
    }
  }, [isEditDialogOpen, metrics, form]);

  function onMetricsSubmit(data: EditMetricsFormValues) {
    setMetrics({
      customers: { value: data.customersValue, percentage: data.customersPercentage },
      payouts: { value: data.payoutsValue, percentage: data.payoutsPercentage },
      pending: { value: data.pendingValue, subtext: data.pendingSubtext },
      received: { value: data.receivedValue, percentage: data.receivedPercentage },
    });
    setIsEditDialogOpen(false);
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <main className="flex flex-1 flex-col gap-4 md:gap-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Pencil className="mr-2 h-4 w-4" /> Edit Metrics
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Edit Dashboard Metrics</DialogTitle>
                <DialogDescription>
                  Update the values displayed on the key metric cards.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onMetricsSubmit)} className="space-y-4">
                  <div className='space-y-2'>
                    <h4 className='font-medium'>Customers</h4>
                    <div className='grid grid-cols-2 gap-2'>
                      <FormField control={form.control} name="customersValue" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Value</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField control={form.control} name="customersPercentage" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Sub-text</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                   <div className='space-y-2'>
                    <h4 className='font-medium'>Total Payouts</h4>
                    <div className='grid grid-cols-2 gap-2'>
                      <FormField control={form.control} name="payoutsValue" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Value</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField control={form.control} name="payoutsPercentage" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Sub-text</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  <div className='space-y-2'>
                    <h4 className='font-medium'>Pending Payments</h4>
                    <div className='grid grid-cols-2 gap-2'>
                      <FormField control={form.control} name="pendingValue" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Value</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField control={form.control} name="pendingSubtext" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Sub-text</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                   <div className='space-y-2'>
                    <h4 className='font-medium'>Received Amount</h4>
                    <div className='grid grid-cols-2 gap-2'>
                      <FormField control={form.control} name="receivedValue" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Value</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField control={form.control} name="receivedPercentage" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Sub-text</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">Save Changes</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Customers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.customers.value}</div>
              <p className="text-xs text-muted-foreground">{metrics.customers.percentage}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Payouts</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.payouts.value}</div>
              <p className="text-xs text-muted-foreground">{metrics.payouts.percentage}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.pending.value}</div>
              <p className="text-xs text-muted-foreground">{metrics.pending.subtext}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Received Amount</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.received.value}</div>
              <p className="text-xs text-muted-foreground">{metrics.received.percentage}</p>
            </CardContent>
          </Card>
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
