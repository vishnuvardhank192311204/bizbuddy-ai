
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Calendar as CalendarIcon, PlusCircle, Trash2, Pencil, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

import {
  addPayout,
  updatePayout,
  deletePayout,
  type Payout,
  type PayoutData,
  PayoutFormSchema,
  subscribeToPayouts,
} from '@/services/payoutService';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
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
import { Skeleton } from '@/components/ui/skeleton';

const defaultFormValues: PayoutData = {
  description: '',
  amount: 0,
  payoutDate: new Date(),
};

export default function PayoutsPage() {
  const [payouts, setPayouts] = React.useState<Payout[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingPayout, setEditingPayout] = React.useState<Payout | null>(null);
  const [deletingPayout, setDeletingPayout] = React.useState<Payout | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    if (!isFirebaseConfigured) {
      setIsLoading(false);
      return;
    }
    const unsubscribe = subscribeToPayouts(
      (fetchedPayouts) => {
        setPayouts(fetchedPayouts);
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching payouts:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to load payouts',
          description: 'An unexpected error occurred. Please try again.',
        });
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);

  const form = useForm<PayoutData>({
    resolver: zodResolver(PayoutFormSchema),
    defaultValues: defaultFormValues,
  });

  const handleAddClick = () => {
    setEditingPayout(null);
    form.reset(defaultFormValues);
    setDialogOpen(true);
  };

  const handleEditClick = (payout: Payout) => {
    setEditingPayout(payout);
    form.reset({
      description: payout.description,
      amount: payout.amount,
      payoutDate: payout.payoutDate,
    });
    setDialogOpen(true);
  };
  
  async function onSubmit(data: PayoutData) {
    setIsSubmitting(true);
    setDialogOpen(false);

    try {
        if (editingPayout) {
            await updatePayout(editingPayout.id, data);
            toast({ title: 'Payout updated successfully' });
        } else {
            await addPayout(data);
            toast({ title: 'Payout added successfully' });
        }
    } catch (error) {
        console.error('Failed to save payout:', error);
        toast({
            variant: 'destructive',
            title: 'Failed to save payout',
            description: 'An unexpected error occurred. Please try again.',
        });
    } finally {
        setEditingPayout(null);
        form.reset(defaultFormValues);
        setIsSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (deletingPayout) {
      try {
        await deletePayout(deletingPayout.id);
        toast({ title: 'Payout deleted' });
        setDeletingPayout(null);
      } catch (error) {
        console.error('Failed to delete payout:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to delete payout',
          description: 'An unexpected error occurred. Please try again.',
        });
      }
    }
  }
  
  const sortedPayouts = React.useMemo(() => {
    return [...payouts].sort((a, b) => b.payoutDate.getTime() - a.payoutDate.getTime());
  }, [payouts]);


  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Payouts</CardTitle>
            <CardDescription>Manage and track your payouts.</CardDescription>
          </div>
          <Button onClick={handleAddClick}>
            <PlusCircle className="mr-2" /> Add Payout
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="hidden sm:table-cell w-1/4"><Skeleton className="h-5 w-24" /></TableHead>
                    <TableHead className="w-1/2"><Skeleton className="h-5 w-32" /></TableHead>
                    <TableHead className="text-right w-1/4"><Skeleton className="h-5 w-16 ml-auto" /></TableHead>
                    <TableHead className="text-right w-1/4"><Skeleton className="h-5 w-16 ml-auto" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="hidden sm:table-cell">Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedPayouts.map((payout) => (
                    <TableRow key={payout.id} onClick={() => handleEditClick(payout)} className="cursor-pointer">
                      <TableCell className="hidden sm:table-cell">{format(payout.payoutDate, 'PPP')}</TableCell>
                      <TableCell className="font-medium">
                        <div className="font-medium">{payout.description}</div>
                        <div className="text-sm text-muted-foreground sm:hidden">{format(payout.payoutDate, 'PPP')}</div>
                      </TableCell>
                      <TableCell className="text-right">{payout.amount.toFixed(2)}</TableCell>
                      <TableCell className="text-right space-x-0 md:space-x-2">
                        <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleEditClick(payout); }}>
                          <Pencil className="w-4 h-4" />
                          <span className="sr-only">Edit</span>
                        </Button>
                        <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setDeletingPayout(payout); }}>
                          <Trash2 className="w-4 h-4" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {payouts.length === 0 && !isLoading && (
                <div className="text-center py-12 text-muted-foreground">
                  <p>No payouts found.</p>
                   <p className="text-sm">Click "Add Payout" to get started.</p>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingPayout ? 'Edit Payout' : 'Add a New Payout'}</DialogTitle>
            <DialogDescription>
              {editingPayout ? 'Update the details for this payout.' : 'Record a new payout.'}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Office Supplies" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 150.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="payoutDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Payout Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={'outline'}
                              className={cn(
                                'w-full text-left font-normal',
                                !field.value && 'text-muted-foreground'
                              )}
                            >
                              {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingPayout ? 'Save Changes' : 'Save Payout'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!deletingPayout} onOpenChange={(open) => !open && setDeletingPayout(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the payout record for {deletingPayout?.description}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletingPayout(null)}>Cancel</AlertDialogCancel>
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
