'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Loader2, Wand2 } from 'lucide-react';
import { z } from 'zod';
import { generateBusinessName } from '@/ai/flows/business-name-generator';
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
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { BrainCircuit } from 'lucide-react';

const FormSchema = z.object({
  businessCategory: z.string().min(2, 'Category must be at least 2 characters.'),
  keywords: z.string().min(2, 'Keywords must be at least 2 characters.'),
  targetAudience: z.string().min(2, 'Audience must be at least 2 characters.'),
});

export default function BusinessNameGeneratorPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [nameSuggestions, setNameSuggestions] = useState<string[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      businessCategory: '',
      keywords: '',
      targetAudience: '',
    },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    setNameSuggestions([]);
    try {
      const result = await generateBusinessName(data);
      setNameSuggestions(result.nameSuggestions);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error generating names',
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
              <CardTitle>Business Name Generator</CardTitle>
              <CardDescription>
                Describe your business to get name ideas.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="businessCategory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Category</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Coffee Shop, Tech Startup" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="keywords"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Keywords</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., sustainable, community, fast" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="targetAudience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Audience</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., students, professionals" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <>
                    <Wand2 className="mr-2" /> Generate Names
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
      <div className="lg:col-span-2">
        <Card className="min-h-[500px]">
          <CardHeader>
            <CardTitle>Suggestions</CardTitle>
            <CardDescription>
              Here are some names for your new venture.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            )}
            {!isLoading && nameSuggestions.length === 0 && (
              <div className="flex flex-col items-center justify-center h-64 text-center rounded-lg bg-muted/50">
                <BrainCircuit className="w-12 h-12 mb-4 text-muted-foreground" />
                <p className="text-muted-foreground font-medium">Your generated names will appear here.</p>
                <p className="text-sm text-muted-foreground mt-1">Fill out the form and click generate.</p>
              </div>
            )}
            {nameSuggestions.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {nameSuggestions.map((name, index) => (
                  <li key={index} className="p-4 bg-muted rounded-lg text-center font-medium shadow-sm">
                    {name}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
