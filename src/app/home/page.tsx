
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
      <Card className="w-full max-w-md text-center shadow-2xl">
        <CardHeader>
          <CardTitle className="text-4xl font-bold tracking-tight lg:text-5xl">
            Welcome to Your Business Hub
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-2">
            All your business management tools in one place. Let's get started.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/dashboard">
            <Button size="lg" className="w-full text-lg">
              Go to Dashboard <ArrowRight className="ml-2" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
