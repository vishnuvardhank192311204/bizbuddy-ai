
'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PlusCircle, Trash2, Pencil, Receipt, X, Loader2, Share2 } from 'lucide-react';
import { Logo } from '@/components/icons';
import { format } from 'date-fns';

import {
  addCustomer,
  updateCustomer,
  deleteCustomer,
  type Customer,
  type CustomerData,
  CustomerFormSchema,
  subscribeToCustomers,
} from '@/services/customerService';
import { getSettings, type SettingsData } from '@/services/settingsService';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
import { isFirebaseConfigured } from '@/lib/firebase';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

const defaultFormValues: CustomerData = {
  name: '',
  phone: '',
  bags: 0,
  pricePerBag: 0,
  totalAmount: 0,
  paid: 0,
  pending: 0,
};

type StatementData = {
  customerInfo: { name: string; phone: string };
  transactions: Customer[];
  totalBags: number;
  totalAmount: number;
  totalPaid: number;
  totalPending: number;
  companyDetails: SettingsData | null;
};

export default function CustomersPage() {
  const searchParams = useSearchParams();
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingCustomer, setEditingCustomer] = React.useState<Customer | null>(null);
  const [statementData, setStatementData] = React.useState<StatementData | null>(null);
  const [companyDetails, setCompanyDetails] = React.useState<SettingsData | null>(null);
  const [deletingCustomer, setDeletingCustomer] = React.useState<Customer | null>(null);
  
  const customerNameFilter = searchParams.get('customerName');
  const customerPhoneFilter = searchParams.get('customerPhone');

  const [filter, setFilter] = React.useState(customerNameFilter ? 'all' : 'pending');
  const { toast } = useToast();

  React.useEffect(() => {
    async function fetchCompanySettings() {
        const settings = await getSettings();
        setCompanyDetails(settings);
    }
    fetchCompanySettings();
  }, []);

  React.useEffect(() => {
    if (searchParams.get('add') === 'true') {
      handleAddClick();
    }
  }, [searchParams]);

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


  const { filteredCustomers, totalPending } = React.useMemo(() => {
    let customersToFilter = customers;
    
    if (customerNameFilter && customerPhoneFilter) {
      customersToFilter = customers.filter(c => c.name === customerNameFilter && c.phone === customerPhoneFilter);
    }

    const pendingCustomers = customersToFilter.filter(
      (customer) => customer.pending > 0
    );

    if (filter === 'pending') {
      const total = pendingCustomers.reduce((sum, c) => sum + c.pending, 0);
      return { filteredCustomers: pendingCustomers, totalPending: total };
    }
    const allTotalPending = customersToFilter.reduce((sum, c) => sum + c.pending, 0);
    return { filteredCustomers: customersToFilter, totalPending: allTotalPending };
  }, [customers, filter, customerNameFilter, customerPhoneFilter]);

  const form = useForm<CustomerData>({
    resolver: zodResolver(CustomerFormSchema),
    defaultValues: defaultFormValues,
  });

  const { watch, setValue } = form;
  const bags = watch('bags');
  const pricePerBag = watch('pricePerBag');
  const totalAmount = watch('totalAmount');
  const paidAmount = watch('paid');

  React.useEffect(() => {
    const newTotal = (bags || 0) * (pricePerBag || 0);
    setValue('totalAmount', newTotal, { shouldValidate: true });
  }, [bags, pricePerBag, setValue]);

  React.useEffect(() => {
    const newPending = Math.max(0, (totalAmount || 0) - (paidAmount || 0));
    setValue('pending', newPending, { shouldValidate: true });
  }, [totalAmount, paidAmount, setValue]);

  const handleAddClick = () => {
    setEditingCustomer(null);
    form.reset(defaultFormValues);
    setDialogOpen(true);
  };

  const handleEditClick = (customer: Customer) => {
    setEditingCustomer(customer);
    form.reset(customer);
    setDialogOpen(true);
  };
  
  const handleViewBillClick = React.useCallback((customer: Customer) => {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const customerTransactions = customers
      .filter(
        (c) =>
          c.name === customer.name &&
          c.phone === customer.phone &&
          c.createdAt >= oneMonthAgo
      )
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    if (customerTransactions.length === 0) {
      toast({
        title: 'No recent history',
        description: `No transactions found for ${customer.name} in the last month. Showing current bill only.`,
      });
      setStatementData({
        customerInfo: { name: customer.name, phone: customer.phone },
        transactions: [customer],
        totalBags: customer.bags,
        totalAmount: customer.totalAmount,
        totalPaid: customer.paid,
        totalPending: customer.pending,
        companyDetails: companyDetails,
      });
      return;
    }

    const totalBags = customerTransactions.reduce((sum, t) => sum + t.bags, 0);
    const totalAmount = customerTransactions.reduce((sum, t) => sum + t.totalAmount, 0);
    const totalPaid = customerTransactions.reduce((sum, t) => sum + t.paid, 0);
    const totalPending = totalAmount - totalPaid;

    setStatementData({
      customerInfo: { name: customer.name, phone: customer.phone },
      transactions: customerTransactions,
      totalBags,
      totalAmount,
      totalPaid,
      totalPending,
      companyDetails: companyDetails,
    });
  }, [customers, toast, companyDetails]);

  React.useEffect(() => {
    if (customers.length > 0) {
      const customerId = searchParams.get('customerId');
      if (customerId) {
        const customer = customers.find(c => c.id === customerId);
        if (customer) {
          handleViewBillClick(customer);
          setTimeout(() => {
            const receiptEl = document.getElementById('bill-receipt');
            if (receiptEl) {
              receiptEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 100);
        }
      }
    }
  }, [customers, searchParams, handleViewBillClick]);

  async function onSubmit(data: CustomerData) {
    setIsSubmitting(true);
    setDialogOpen(false);
    
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, data);
        toast({ title: 'Transaction updated successfully' });
      } else {
        await addCustomer(data);
        toast({ title: 'Transaction added successfully' });
      }
    } catch (error) {
       console.error('Failed to save transaction:', error);
        toast({
            variant: 'destructive',
            title: 'Failed to save transaction',
            description: 'An unexpected error occurred. Please try again.',
        });
    } finally {
        setEditingCustomer(null);
        form.reset(defaultFormValues);
        setIsSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (deletingCustomer) {
      try {
        await deleteCustomer(deletingCustomer.id);
        toast({ title: 'Transaction deleted' });
        setDeletingCustomer(null);
      } catch (error) {
        console.error('Failed to delete customer:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to delete transaction',
          description: 'An unexpected error occurred. Please try again.',
        });
      }
    }
  }
  
  const handleShare = async () => {
    if (statementData && statementData.transactions.length > 0) {
      const customerId = statementData.transactions[statementData.transactions.length - 1].id;
      const url = `${window.location.origin}/contacts?customerId=${customerId}`;
      const shareData = {
        title: `Bill for ${statementData.customerInfo.name}`,
        text: `Here is the latest bill statement for ${statementData.customerInfo.name}.`,
        url: url,
      };

      try {
        if (navigator.share) {
          await navigator.share(shareData);
        } else {
           toast({
            variant: 'destructive',
            title: 'Share not supported',
            description: 'Web Share API is not supported in your browser.',
          });
        }
      } catch (error: any) {
        console.error('Error sharing:', error);
        if (error.name === 'NotAllowedError') {
          toast({
            variant: 'destructive',
            title: 'Share Permission Denied',
            description: 'You need to grant permission to share content. This may be due to browser settings or not using a secure (HTTPS) connection.',
          });
        } else {
          toast({
            variant: 'destructive',
            title: 'Error sharing bill',
            description: 'An unexpected error occurred while trying to share.',
          });
        }
      }
    }
  };


  return (
    <>
      {statementData && (
        <Card className="mb-6" id="bill-receipt">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>Monthly Statement</CardTitle>
              <CardDescription>
                Last 30 days of transactions for {statementData.customerInfo.name}.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 no-print">
                <Button variant="outline" size="sm" onClick={handleShare}><Share2 className="mr-2 h-4 w-4"/>Share</Button>
                <Button variant="outline" size="sm" onClick={() => window.print()}>Print</Button>
                <Button variant="ghost" size="icon" onClick={() => setStatementData(null)}>
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </Button>
            </div>
          </CardHeader>
          <CardContent>
              <div className="relative isolate overflow-hidden border rounded-lg p-6">
                <div className="absolute inset-0 -z-10 flex items-center justify-center">
                  <Logo
                    className="pointer-events-none h-96 w-96 opacity-10 text-foreground"
                  />
                </div>
                <div className="space-y-6 text-sm">
                  <div className="grid gap-4">
                    {statementData.companyDetails ? (
                      <div>
                        <h3 className="mb-1 text-lg font-bold">
                          {statementData.companyDetails.companyName}
                        </h3>
                         {statementData.companyDetails.gstin && <p className="text-muted-foreground font-medium mb-2">GSTIN: {statementData.companyDetails.gstin}</p>}
                        <p className="text-muted-foreground">{statementData.companyDetails.addressLine1}</p>
                        <p className="text-muted-foreground">{statementData.companyDetails.addressLine2}</p>
                        <p className="text-muted-foreground">
                          {statementData.companyDetails.city} {statementData.companyDetails.zipCode}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <h3 className="mb-2 text-lg font-bold">
                          AHOBILESHWARA FOOD PRODUCTS
                        </h3>
                        <p className="text-muted-foreground">Periyapalayam</p>
                        <p className="text-muted-foreground">Enambakkam rd,</p>
                        <p className="text-muted-foreground">Chennai 601102.</p>
                      </div>
                    )}
                    <div className="grid grid-cols-2">
                        <div>
                            <h4 className="font-semibold">Statement for:</h4>
                            <p>{statementData.customerInfo.name}</p>
                            <p>{statementData.customerInfo.phone}</p>
                        </div>
                        <div className="text-right">
                            <h4 className="font-semibold">Date Issued</h4>
                            <p>{format(new Date(), 'PPP')}</p>
                        </div>
                    </div>
                  </div>
                  <Table className="border">
                    <TableHeader>
                      <TableRow>
                        <TableHead className="border">Date</TableHead>
                        <TableHead className="text-center border hidden md:table-cell">Bags</TableHead>
                        <TableHead className="text-right border hidden md:table-cell">Rate</TableHead>
                        <TableHead className="text-right border">Total</TableHead>
                        <TableHead className="text-right border">Paid</TableHead>
                        <TableHead className="text-right border">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                        {statementData.transactions.map((t) => (
                            <TableRow key={t.id} className="border-b">
                                <TableCell className="border-x">{format(t.createdAt, 'dd/MM/yy')}</TableCell>
                                <TableCell className="text-center border-x hidden md:table-cell">{t.bags}</TableCell>
                                <TableCell className="text-right border-x hidden md:table-cell">{t.pricePerBag.toFixed(2)}</TableCell>
                                <TableCell className="text-right border-x">{t.totalAmount.toFixed(2)}</TableCell>
                                <TableCell className="text-right border-x">{t.paid.toFixed(2)}</TableCell>
                                <TableCell className="text-right border-x">
                                  {t.pending <= 0 ? (
                                    <Badge variant="secondary" className='text-green-600'>Paid</Badge>
                                  ) : t.paid > 0 ? (
                                    <Badge variant="outline">Partial</Badge>
                                  ) : (
                                    <Badge variant="destructive">Pending</Badge>
                                  )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                  <div className="flex justify-end pt-4">
                    <div className="w-full max-w-xs space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total This Period</span>
                        <span>{statementData.totalAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-semibold">
                        <span>Total Paid This Period</span>
                        <span>{statementData.totalPaid.toFixed(2)}</span>
                      </div>
                      <div className="mt-2 flex justify-between border-t pt-2 text-lg font-bold text-primary">
                        <span>Balance Due This Period</span>
                        <span>{statementData.totalPending.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>
              {customerNameFilter
                ? `Showing transactions for ${customerNameFilter}.`
                : filter === 'all'
                ? 'View, add, and manage all business transactions.'
                : `Found ${
                    filteredCustomers.length
                  } pending transactions with a total of ${totalPending.toFixed(
                    2
                  )} due.`}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {!customerNameFilter && (
            <div className="flex items-center gap-1 bg-muted p-1 rounded-md">
              <Button
                variant={filter === 'all' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilter('all')}
                className="px-3 h-8 shadow-sm"
              >
                All
              </Button>
              <Button
                variant={filter === 'pending' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilter('pending')}
                className="px-3 h-8"
              >
                Pending
              </Button>
            </div>
            )}
            <Button onClick={handleAddClick}>
              <PlusCircle className="mr-2" /> Add Transaction
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="space-y-4">
              <div className="border rounded-md">
                <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-1/4"><Skeleton className="h-5 w-24" /></TableHead>
                        <TableHead className="w-1/4 hidden md:table-cell"><Skeleton className="h-5 w-20" /></TableHead>
                        <TableHead className="text-right w-1/4"><Skeleton className="h-5 w-16 ml-auto" /></TableHead>
                        <TableHead className="text-right w-1/4"><Skeleton className="h-5 w-16 ml-auto" /></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                    {[...Array(5)].map((_, i) => (
                      <TableRow key={i}>
                        <TableCell>
                           <Skeleton className="h-5 w-32" />
                           <Skeleton className="h-4 w-24 mt-1 md:hidden" />
                        </TableCell>
                        <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                      </TableRow>
                    ))}
                    </TableBody>
                </Table>
              </div>
            </div>
          ) : (
            <>
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead className="hidden md:table-cell">Contact</TableHead>
                      <TableHead className="text-center hidden sm:table-cell">Bags</TableHead>
                      <TableHead className="text-right hidden lg:table-cell">Price/Bag</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-right hidden sm:table-cell">Paid</TableHead>
                      <TableHead className="text-right">Pending</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCustomers.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell>
                          <div className="font-medium">{customer.name}</div>
                          <div className="text-sm text-muted-foreground md:hidden">{customer.phone}</div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">{customer.phone}</TableCell>
                        <TableCell className="text-center hidden sm:table-cell">{customer.bags}</TableCell>
                        <TableCell className="text-right hidden lg:table-cell">{customer.pricePerBag.toFixed(2)}</TableCell>
                        <TableCell className="text-right">{customer.totalAmount.toFixed(2)}</TableCell>
                        <TableCell className="text-right hidden sm:table-cell">{customer.paid.toFixed(2)}</TableCell>
                        <TableCell className="text-right">{customer.pending.toFixed(2)}</TableCell>
                        <TableCell className="text-right space-x-0 md:space-x-2">
                          <Button variant="ghost" size="icon" onClick={() => handleViewBillClick(customer)}>
                            <Receipt className="w-4 h-4" />
                            <span className="sr-only">View Bill</span>
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleEditClick(customer)}>
                            <Pencil className="w-4 h-4" />
                            <span className="sr-only">Edit</span>
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeletingCustomer(customer)}>
                            <Trash2 className="w-4 h-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {filteredCustomers.length === 0 && !isLoading && (
                  <div className="text-center py-12 text-muted-foreground">
                      <p>No transactions found.</p>
                      {filter === 'all' && !customerNameFilter ? (
                        <p className="text-sm">Click "Add Transaction" to get started.</p>
                      ) : (
                        <p className="text-sm">No customers with pending payments found.</p>
                      )}
                  </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCustomer ? 'Edit Transaction' : 'Add New Transaction'}</DialogTitle>
            <DialogDescription>
              {editingCustomer ? 'Update the details for this transaction.' : 'Record a new transaction with customer and payment information.'}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Alice Johnson" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 111-222-3333" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="bags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Bags</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="pricePerBag"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price / Bag</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 25" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="totalAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Amount</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 125" {...field} disabled />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="paid"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Paid Amount</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 100" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="pending"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pending Amount</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 25" {...field} disabled />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {editingCustomer ? 'Save Changes' : 'Save Transaction'}
                  </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!deletingCustomer} onOpenChange={(open) => !open && setDeletingCustomer(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this transaction
              record for {deletingCustomer?.name}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletingCustomer(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDeleteConfirm}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

    

    
