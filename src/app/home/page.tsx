
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { Logo } from '@/components/icons';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md text-center shadow-2xl p-4 sm:p-6 md:p-8">
        <CardHeader className="flex flex-col items-center gap-4">
            <Logo className="w-24 h-24 text-primary" />
          <CardTitle className="text-3xl font-bold tracking-tight lg:text-4xl">
            Welcome to Your Business Hub
          </CardTitle>
          <CardDescription className="text-md text-muted-foreground">
            All your business management tools in one place. Let's get started.
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-4 flex flex-col sm:flex-row gap-4">
          <Button asChild size="lg" className="flex-1 text-lg">
            <Link href="/login">
              Login
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="flex-1 text-lg">
            <Link href="/signup">
              Sign Up <ArrowRight className="ml-2" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
