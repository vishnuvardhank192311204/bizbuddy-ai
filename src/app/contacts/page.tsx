'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PlusCircle, Trash2, Pencil, Receipt, X, Loader2 } from 'lucide-react';
import { Logo } from '@/components/icons';
import { format } from 'date-fns';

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

const FormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  phone: z.string().min(10, 'Please enter a valid phone number.'),
  bags: z.coerce.number().int().min(0, 'Number of bags must be a positive number.'),
  pricePerBag: z.coerce.number().min(0, 'Price must be a positive number.'),
  totalAmount: z.coerce.number().min(0, 'Total amount must be a positive number.'),
  paid: z.coerce.number().min(0, 'Paid amount must be a positive number.'),
  pending: z.coerce.number().min(0, 'Pending amount must be a positive number.'),
});

const CustomerSchema = FormSchema.extend({ id: z.string() });
const CustomersArraySchema = z.array(CustomerSchema);

type Customer = z.infer<typeof CustomerSchema>;

const initialCustomers: Customer[] = [
    { id: '1', name: 'Alice Johnson', phone: '111-222-3333', bags: 5, pricePerBag: 25, totalAmount: 125, paid: 100, pending: 25 },
    { id: '2', name: 'Bob Williams', phone: '444-555-6666', bags: 2, pricePerBag: 25, totalAmount: 50, paid: 50, pending: 0 },
    { id: '3', name: 'Charlie Brown', phone: '777-888-9999', bags: 10, pricePerBag: 20, totalAmount: 200, paid: 150, pending: 50 },
];

const defaultFormValues = {
  name: '',
  phone: '',
  bags: 0,
  pricePerBag: 0,
  totalAmount: 0,
  paid: 0,
  pending: 0,
};

export default function CustomersPage() {
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingCustomer, setEditingCustomer] = React.useState<Customer | null>(null);
  const [billCustomer, setBillCustomer] = React.useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = React.useState<Customer | null>(null);

  const isInitialLoad = React.useRef(true);

  React.useEffect(() => {
    try {
      const storedCustomers = localStorage.getItem('customers');
      if (storedCustomers) {
        const parsedCustomers = CustomersArraySchema.safeParse(JSON.parse(storedCustomers));
        if (parsedCustomers.success) {
          setCustomers(parsedCustomers.data);
        } else {
          console.error("Invalid customer data in localStorage, falling back to initial data.", parsedCustomers.error);
          setCustomers(initialCustomers);
        }
      } else {
        setCustomers(initialCustomers);
      }
    } catch (error) {
      console.error('Error loading customers from localStorage:', error);
      setCustomers(initialCustomers);
    } finally {
      setIsLoading(false);
      isInitialLoad.current = false;
    }
  }, []);

  React.useEffect(() => {
    if (!isInitialLoad.current) {
      localStorage.setItem('customers', JSON.stringify(customers));
    }
  }, [customers]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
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
  
  const handleViewBillClick = (customer: Customer) => {
    setBillCustomer(customer);
  };

  function onSubmit(data: z.infer<typeof FormSchema>) {
    if (editingCustomer) {
      setCustomers(
        customers.map((c) =>
          c.id === editingCustomer.id ? { ...c, ...data } : c
        )
      );
    } else {
      setCustomers([
        ...customers,
        {
          id: new Date().toISOString(),
          ...data,
        },
      ]);
    }
    form.reset(defaultFormValues);
    setDialogOpen(false);
    setEditingCustomer(null);
  }

  function handleDeleteConfirm() {
    if (deletingCustomer) {
      setCustomers(customers.filter((customer) => customer.id !== deletingCustomer.id));
      setDeletingCustomer(null);
    }
  }

  return (
    <>
      {billCustomer && (
        <Card className="mb-6">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>Bill Receipt</CardTitle>
              <CardDescription>
                A copy of the bill for {billCustomer.name}.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => window.print()}>Print</Button>
                <Button variant="ghost" size="icon" onClick={() => setBillCustomer(null)}>
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </Button>
            </div>
          </CardHeader>
          <CardContent>
              <div className="relative isolate overflow-hidden border rounded-lg p-6">
                <div className="absolute inset-0 -z-10 flex items-center justify-center">
                  <Logo
                    className="pointer-events-none h-96 w-96 opacity-20 text-foreground"
                  />
                </div>
                <div className="space-y-6 text-sm">
                  <div className="grid gap-4">
                    <div>
                      <h3 className="mb-2 text-lg font-bold">
                        AHOBILESHWARA FOOD PRODUCTS
                      </h3>
                      <p className="text-muted-foreground">Periyapalayam</p>
                      <p className="text-muted-foreground">Enambakkam rd,</p>
                      <p className="text-muted-foreground">Chennai 601102.</p>
                    </div>
                    <div className="grid grid-cols-2">
                        <div>
                            <h4 className="font-semibold">Bill to:</h4>
                            <p>{billCustomer.name}</p>
                            <p>{billCustomer.phone}</p>
                        </div>
                        <div className="text-right">
                            <h4 className="font-semibold">Date</h4>
                            <p>{format(new Date(), 'dd/MM/yy')}</p>
                        </div>
                    </div>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-center">Quantity</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell>Bags</TableCell>
                        <TableCell className="text-center">
                          {billCustomer.bags}
                        </TableCell>
                        <TableCell className="text-right">
                          {billCustomer.pricePerBag.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          {billCustomer.totalAmount.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                  <div className="flex justify-end pt-4">
                    <div className="w-full max-w-xs space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>{billCustomer.totalAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-semibold">
                        <span>Amount Paid</span>
                        <span>{billCustomer.paid.toFixed(2)}</span>
                      </div>
                      <div className="mt-2 flex justify-between border-t pt-2 text-lg font-bold text-primary">
                        <span>Balance Due</span>
                        <span>{billCustomer.pending.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Customer Management</CardTitle>
            <CardDescription>
              View, add, and manage your customers.
            </CardDescription>
          </div>
          <Button onClick={handleAddClick}>
            <PlusCircle className="mr-2" /> Add Customer
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="flex items-center justify-center py-24 text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin mr-3" />
              <span>Loading customers...</span>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead className="text-center">Bags</TableHead>
                    <TableHead className="text-right">Price/Bag</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Pending</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div className="font-medium">{customer.name}</div>
                      </TableCell>
                      <TableCell>{customer.phone}</TableCell>
                      <TableCell className="text-center">{customer.bags}</TableCell>
                      <TableCell className="text-right">{customer.pricePerBag.toFixed(2)}</TableCell>
                      <TableCell className="text-right">{customer.totalAmount.toFixed(2)}</TableCell>
                      <TableCell className="text-right">{customer.paid.toFixed(2)}</TableCell>
                      <TableCell className="text-right">{customer.pending.toFixed(2)}</TableCell>
                      <TableCell className="text-right space-x-2">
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
              {customers.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                      <p>No customers saved yet.</p>
                  </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Add a New Customer'}</DialogTitle>
            <DialogDescription>
              {editingCustomer ? 'Update the details for this customer.' : 'Save contact and payment information for a new customer.'}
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
                  <Button type="submit">{editingCustomer ? 'Save Changes' : 'Save Customer'}</Button>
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
              This action cannot be undone. This will permanently delete the
              customer record for {deletingCustomer?.name}.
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
