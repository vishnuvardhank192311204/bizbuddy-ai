'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Loader2, Wand2, FileText } from 'lucide-react';
import { z } from 'zod';
import {
  craftMissionStatement,
  CraftMissionStatementOutput,
} from '@/ai/flows/mission-statement-crafter';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

const FormSchema = z.object({
  businessDetails: z.string().min(10, 'Details must be at least 10 characters.'),
  goals: z.string().min(10, 'Goals must be at least 10 characters.'),
  values: z.string().min(10, 'Values must be at least 10 characters.'),
});

export default function MissionStatementCrafterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<CraftMissionStatementOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      businessDetails: '',
      goals: '',
      values: '',
    },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await craftMissionStatement(data);
      setResult(response);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error crafting statement',
        description: 'An unexpected error occurred. Please try again.',
      });
    }
    setIsLoading(false);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1 h-fit">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Mission Statement Crafter</CardTitle>
              <CardDescription>Define your business's core purpose and value.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="businessDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Details</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., We sell eco-friendly handmade soaps..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="goals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Goals</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Become the #1 sustainable soap brand..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="values"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Core Values</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Sustainability, Customer Happiness..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="animate-spin" /> : <><Wand2 className="mr-2" /> Craft Statement</>}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <div className="lg:col-span-2 space-y-6">
        {isLoading && (
          <Card className="flex items-center justify-center min-h-[500px]">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </Card>
        )}

        {!isLoading && !result && (
          <Card className="flex items-center justify-center min-h-[500px]">
            <div className="flex flex-col items-center justify-center text-center rounded-lg bg-muted/50 p-8">
              <FileText className="w-12 h-12 mb-4 text-muted-foreground" />
              <p className="text-muted-foreground font-medium">Your mission statement will appear here.</p>
              <p className="text-sm text-muted-foreground mt-1">Fill out the form to get started.</p>
            </div>
          </Card>
        )}

        {result && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Mission Statement</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg leading-relaxed">{result.missionStatement}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Value Proposition</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg leading-relaxed">{result.valueProposition}</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
