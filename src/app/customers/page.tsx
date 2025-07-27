
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Eye, Pencil, Loader2, PlusCircle } from 'lucide-react';
import {
  subscribeToCustomers,
  updateCustomerContact,
  type Customer,
} from '@/services/customerService';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { useToast } from '@/hooks/use-toast';
import { isFirebaseConfigured } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

type UniqueCustomer = {
  id: string; // a unique id based on name and phone
  name: string;
  phone: string;
  transactionCount: number;
  totalAmount: number;
  totalPaid: number;
  totalPending: number;
  lastTransactionDate: Date;
};

const EditCustomerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  phone: z.string().min(10, 'Please enter a valid phone number.'),
});

type EditCustomerData = z.infer<typeof EditCustomerSchema>;

export default function CustomersListPage() {
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [editingCustomer, setEditingCustomer] = React.useState<UniqueCustomer | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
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
        setIsLoading(false);
        toast({
          variant: 'destructive',
          title: 'Failed to load customers',
        });
      }
    );
    return () => unsubscribe();
  }, [toast]);

  const uniqueCustomers = React.useMemo<UniqueCustomer[]>(() => {
    const customerMap = new Map<string, UniqueCustomer>();

    customers.forEach((transaction) => {
      const customerId = `${transaction.name.toLowerCase()}-${transaction.phone}`;
      const existingCustomer = customerMap.get(customerId);

      if (existingCustomer) {
        existingCustomer.transactionCount += 1;
        existingCustomer.totalAmount += transaction.totalAmount;
        existingCustomer.totalPaid += transaction.paid;
        existingCustomer.totalPending += transaction.pending;
        if (transaction.createdAt > existingCustomer.lastTransactionDate) {
          existingCustomer.lastTransactionDate = transaction.createdAt;
        }
      } else {
        customerMap.set(customerId, {
          id: customerId,
          name: transaction.name,
          phone: transaction.phone,
          transactionCount: 1,
          totalAmount: transaction.totalAmount,
          totalPaid: transaction.paid,
          totalPending: transaction.pending,
          lastTransactionDate: transaction.createdAt,
        });
      }
    });

    return Array.from(customerMap.values()).sort(
      (a, b) => b.lastTransactionDate.getTime() - a.lastTransactionDate.getTime()
    );
  }, [customers]);

  const form = useForm<EditCustomerData>({
    resolver: zodResolver(EditCustomerSchema),
    defaultValues: {
      name: '',
      phone: '',
    },
  });

  const handleEditClick = (customer: UniqueCustomer) => {
    setEditingCustomer(customer);
    form.reset({
      name: customer.name,
      phone: customer.phone,
    });
  };

  const handleViewDetailsClick = (customer: UniqueCustomer) => {
    router.push(
      `/contacts?customerName=${encodeURIComponent(
        customer.name
      )}&customerPhone=${encodeURIComponent(customer.phone)}`
    );
  };
  
  const handleAddCustomerClick = () => {
    router.push('/contacts?add=true');
  };

  async function onSubmit(data: EditCustomerData) {
    if (!editingCustomer) return;
    setIsSubmitting(true);
    
    const originalName = editingCustomer.name;
    const originalPhone = editingCustomer.phone;

    try {
      await updateCustomerContact(originalName, originalPhone, data.name, data.phone);
      toast({ title: 'Customer updated successfully' });
      setEditingCustomer(null);
    } catch (error) {
      console.error('Failed to update customer:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to update customer',
        description: 'An unexpected error occurred. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Customers List</CardTitle>
            <CardDescription>
              A list of all your unique customers and their transaction summaries.
            </CardDescription>
          </div>
          <Button onClick={handleAddCustomerClick}>
            <PlusCircle className="mr-2" /> New Customer
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
               <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-1/4"><Skeleton className="h-5 w-24" /></TableHead>
                    <TableHead className="w-1/4"><Skeleton className="h-5 w-20" /></TableHead>
                    <TableHead className="text-right w-1/4"><Skeleton className="h-5 w-16 ml-auto" /></TableHead>
                    <TableHead className="text-right w-1/4"><Skeleton className="h-5 w-16 ml-auto" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead className="text-center">Transactions</TableHead>
                  <TableHead className="text-right">Total Business</TableHead>
                  <TableHead className="text-right">Total Pending</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {uniqueCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell>{customer.phone}</TableCell>
                    <TableCell className="text-center">
                      {customer.transactionCount}
                    </TableCell>
                    <TableCell className="text-right">
                      {customer.totalAmount.toFixed(2)}
                    </TableCell>
                    <TableCell
                      className={`text-right font-semibold ${
                        customer.totalPending > 0 ? 'text-destructive' : ''
                      }`}
                    >
                      {customer.totalPending.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewDetailsClick(customer)}
                      >
                        <Eye className="w-4 h-4" />
                        <span className="sr-only">View Details</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditClick(customer)}
                      >
                        <Pencil className="w-4 h-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {uniqueCustomers.length === 0 && !isLoading && (
            <div className="text-center py-12 text-muted-foreground">
              <p>No customer data found.</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={!!editingCustomer} onOpenChange={(open) => !open && setEditingCustomer(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
            <DialogDescription>
              Update the customer's name and phone number. This will update it across all their transactions.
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
              <DialogFooter>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}

    