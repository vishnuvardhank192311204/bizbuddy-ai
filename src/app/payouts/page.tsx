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

export default function PayoutsPage() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Payouts</CardTitle>
          <CardDescription>
            Manage and track your payouts.
          </CardDescription>
        </div>
        <Button>
          <PlusCircle className="mr-2" /> Add Payout
        </Button>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground">
          <p>No payouts recorded yet.</p>
        </div>
      </CardContent>
    </Card>
  );
}
