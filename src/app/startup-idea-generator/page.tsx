'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Loader2, Wand2, Lightbulb, Users, BarChart } from 'lucide-react';
import { z } from 'zod';
import {
  generateStartupIdea,
  StartupIdeaOutput,
} from '@/ai/flows/startup-idea-generator';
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
import { Separator } from '@/components/ui/separator';

const FormSchema = z.object({
  niche: z.string().min(2, 'Niche must be at least 2 characters.'),
  keywords: z.string().min(2, 'Keywords must be at least 2 characters.'),
});

export default function StartupIdeaGeneratorPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<StartupIdeaOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      niche: '',
      keywords: '',
    },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await generateStartupIdea(data);
      setResult(response);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error generating idea',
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
              <CardTitle>Startup Idea Generator</CardTitle>
              <CardDescription>
                Find your next big idea with AI.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="niche"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Niche / Industry</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Sustainable Fashion, AI Tools" {...field} />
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
                      <Input placeholder="e.g., marketplace, for developers" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="animate-spin" /> : <><Wand2 className="mr-2" /> Generate Idea</>}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <div className="lg:col-span-2">
        <Card className="min-h-[500px]">
          <CardHeader>
            <CardTitle>Your Next Startup</CardTitle>
            <CardDescription>
              AI-generated idea based on your inputs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            )}

            {!isLoading && !result && (
              <div className="flex flex-col items-center justify-center h-64 text-center rounded-lg bg-muted/50">
                <Lightbulb className="w-12 h-12 mb-4 text-muted-foreground" />
                <p className="text-muted-foreground font-medium">Your generated startup idea will appear here.</p>
                <p className="text-sm text-muted-foreground mt-1">Let's find your next venture.</p>
              </div>
            )}
            
            {result && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-lg flex items-center gap-2 mb-2"><Lightbulb className="w-5 h-5 text-primary"/>Idea</h3>
                  <p className="text-muted-foreground">{result.idea}</p>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold text-lg flex items-center gap-2 mb-2"><Users className="w-5 h-5 text-primary"/>Target Market</h3>
                  <p className="text-muted-foreground">{result.targetMarket}</p>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold text-lg flex items-center gap-2 mb-2"><BarChart className="w-5 h-5 text-primary"/>Potential</h3>
                  <p className="text-muted-foreground">{result.potential}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
