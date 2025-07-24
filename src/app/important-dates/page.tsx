'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, PlusCircle, Trash2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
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
import { Badge } from '@/components/ui/badge';

const FormSchema = z.object({
  description: z.string().min(2, 'Description must be at least 2 characters.'),
  date: z.date({
    required_error: 'A date is required.',
  }),
});

type ImportantDate = { id: string; description: string; date: Date };

export default function ImportantDatesPage() {
  const [dates, setDates] = React.useState<ImportantDate[]>([]);
  const [open, setOpen] = React.useState(false);
  
  React.useEffect(() => {
    try {
      const storedDates = localStorage.getItem('importantDates');
      if (storedDates) {
        const parsedDates = JSON.parse(storedDates).map((d: any) => ({...d, date: new Date(d.date)}));
        setDates(parsedDates);
      }
    } catch (e) {
      console.error("Failed to parse dates from localStorage", e);
    }
  }, []);

  React.useEffect(() => {
    if (dates.length > 0) {
      localStorage.setItem('importantDates', JSON.stringify(dates));
    }
  }, [dates]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      description: '',
    },
  });

  function onSubmit(data: z.infer<typeof FormSchema>) {
    setDates([
      ...dates,
      {
        id: new Date().toISOString(),
        description: data.description,
        date: data.date,
      },
    ]);
    form.reset();
    form.setValue('date', undefined);
    setOpen(false);
  }

  function deleteDate(id: string) {
    const newDates = dates.filter((date) => date.id !== id);
    setDates(newDates);
    if(newDates.length === 0) {
      localStorage.removeItem('importantDates');
    }
  }

  const sortedDates = React.useMemo(() => {
    return [...dates].sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [dates]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Important Dates</CardTitle>
          <CardDescription>
            Keep track of your business's significant events.
          </CardDescription>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2" /> Add Date
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add a New Important Date</DialogTitle>
              <DialogDescription>
                Fill in the details for the new event.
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
                        <Input placeholder="e.g., Tax Deadline" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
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
                              {field.value ? (
                                format(field.value, 'PPP')
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date('1900-01-01')}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <DialogFooter>
                    <Button type="submit">Save Date</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedDates.map((item) => {
                const isPast = item.date < new Date();
                return(
              <TableRow key={item.id} className={cn(isPast && 'text-muted-foreground')}>
                <TableCell className="font-medium">{format(item.date, 'PPP')}</TableCell>
                <TableCell>{item.description}</TableCell>
                <TableCell>
                  <Badge variant={isPast ? 'secondary' : 'default'}>
                    {isPast ? 'Completed' : 'Upcoming'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => deleteDate(item.id)}>
                    <Trash2 className="w-4 h-4" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </TableCell>
              </TableRow>
            )})}
          </TableBody>
        </Table>
        {dates.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
                <p>No important dates recorded yet.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
