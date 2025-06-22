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

export default function ReceivedAmountPage() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Received Amount</CardTitle>
          <CardDescription>
            Track your received amounts.
          </CardDescription>
        </div>
        <Button>
          <PlusCircle className="mr-2" /> Add Record
        </Button>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground">
          <p>No records of received amounts found.</p>
        </div>
      </CardContent>
    </Card>
  );
}
