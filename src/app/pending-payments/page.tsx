'use client';

import * as React from 'react';
import { PlusCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function PendingPaymentsPage() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Pending Payments</CardTitle>
          <CardDescription>
            View your pending payments.
          </CardDescription>
        </div>
        <Button>
          <PlusCircle className="mr-2" /> Add Payment
        </Button>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground">
          <p>No pending payments found.</p>
        </div>
      </CardContent>
    </Card>
  );
}
