'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { PlusCircle, Trash2, Loader2, BookUser, ChevronDown } from 'lucide-react';

import {
  addNote,
  deleteNote,
  subscribeToNotes,
  type Note,
  type NoteData,
  NoteFormSchema,
} from '@/services/notesService';
import {
  subscribeToCustomers,
  type Customer,
} from '@/services/customerService';

import { Button } from '@/components/ui/button';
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
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

type UniqueCustomer = {
  id: string;
  name: string;
  phone: string;
};

const defaultFormValues: Omit<NoteData, 'customerName' | 'customerPhone'> = {
  content: '',
};

export default function PersonalNotesPage() {
  const [notes, setNotes] = React.useState<Note[]>([]);
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [deletingNote, setDeletingNote] = React.useState<Note | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    if (!isFirebaseConfigured) {
      setIsLoading(false);
      return;
    }
    const unsubscribeNotes = subscribeToNotes(
      (fetchedNotes) => {
        setNotes(fetchedNotes);
        if (isLoading) setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching notes:', error);
        toast({ variant: 'destructive', title: 'Failed to load notes' });
        if (isLoading) setIsLoading(false);
      }
    );

    const unsubscribeCustomers = subscribeToCustomers(
      (fetchedCustomers) => {
        setCustomers(fetchedCustomers);
      },
      (error) => {
        console.error('Error fetching customers:', error);
        toast({ variant: 'destructive', title: 'Failed to load customers' });
      }
    );


    return () => {
      unsubscribeNotes();
      unsubscribeCustomers();
    };
  }, [toast, isLoading]);

  const uniqueCustomers = React.useMemo<UniqueCustomer[]>(() => {
    const customerMap = new Map<string, UniqueCustomer>();
    customers.forEach((transaction) => {
      const customerId = `${transaction.name.toLowerCase()}-${transaction.phone}`;
      if (!customerMap.has(customerId)) {
        customerMap.set(customerId, {
          id: customerId,
          name: transaction.name,
          phone: transaction.phone,
        });
      }
    });
    return Array.from(customerMap.values()).sort((a,b) => a.name.localeCompare(b.name));
  }, [customers]);

  const form = useForm<NoteData>({
    resolver: zodResolver(NoteFormSchema),
    defaultValues: {
      content: '',
      customerName: '',
      customerPhone: '',
    },
  });

  async function onSubmit(data: NoteData) {
    setIsSubmitting(true);
    try {
      await addNote(data);
      toast({ title: 'Note added successfully' });
      form.reset({ content: '', customerName: '', customerPhone: '' });
      setDialogOpen(false);
    } catch (error) {
      console.error('Failed to save note:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to save note',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (deletingNote) {
      try {
        await deleteNote(deletingNote.id);
        toast({ title: 'Note deleted' });
        setDeletingNote(null);
      } catch (error) {
        console.error('Failed to delete note:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to delete note',
        });
      }
    }
  }

  const notesByCustomer = React.useMemo(() => {
    const groupedNotes = new Map<string, Note[]>();
    notes.forEach((note) => {
      const customerId = `${note.customerName.toLowerCase()}-${note.customerPhone}`;
      const customerNotes = groupedNotes.get(customerId) || [];
      customerNotes.push(note);
      groupedNotes.set(customerId, customerNotes);
    });
    return groupedNotes;
  }, [notes]);
  
  const customersWithNotes = React.useMemo(() => {
    return uniqueCustomers.filter(c => notesByCustomer.has(c.id));
  }, [uniqueCustomers, notesByCustomer]);

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Personal Notes</CardTitle>
            <CardDescription>
              Keep track of important customer updates and interactions.
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={uniqueCustomers.length === 0}>
                <PlusCircle className="mr-2" /> Add Note
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add a New Note</DialogTitle>
                <DialogDescription>
                  Select a customer and record an update or interaction.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Customer</FormLabel>
                        <Select
                           onValueChange={(value) => {
                              const [name, phone] = value.split('::');
                              field.onChange(name);
                              form.setValue('customerPhone', phone);
                            }}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a customer" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {uniqueCustomers.map((c) => (
                              <SelectItem key={c.id} value={`${c.name}::${c.phone}`}>
                                {c.name} ({c.phone})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Note</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., Called to confirm payment schedule."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Save Note
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="border rounded-md p-4">
                  <Skeleton className="h-6 w-1/3 mb-4" />
                   <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          ) : customersWithNotes.length > 0 ? (
            <Accordion type="multiple" className="w-full">
              {customersWithNotes.map((customer) => (
                <AccordionItem value={customer.id} key={customer.id}>
                  <AccordionTrigger>
                    <div className="flex flex-col items-start text-left">
                        <span className="font-semibold">{customer.name}</span>
                        <span className="text-sm text-muted-foreground">{customer.phone}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Note</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {notesByCustomer.get(customer.id)?.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium whitespace-nowrap">
                              {format(item.createdAt, 'PPP p')}
                            </TableCell>
                            <TableCell className="whitespace-pre-wrap">{item.content}</TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="icon" onClick={() => setDeletingNote(item)}>
                                <Trash2 className="w-4 h-4" />
                                <span className="sr-only">Delete</span>
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <BookUser className="w-12 h-12 mx-auto mb-4" />
              <p className="font-medium">No notes recorded yet.</p>
              <p className="text-sm">Click "Add Note" to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      <AlertDialog open={!!deletingNote} onOpenChange={(open) => !open && setDeletingNote(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this note.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletingNote(null)}>Cancel</AlertDialogCancel>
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
