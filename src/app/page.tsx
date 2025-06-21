import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import Link from 'next/link';
import { ArrowUpRight, Lightbulb, FileText, BrainCircuit, CalendarClock, Users, DollarSign } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';

const chartData = [
  { month: "Jan", revenue: 18600 },
  { month: "Feb", revenue: 30500 },
  { month: "Mar", revenue: 23700 },
  { month: "Apr", revenue: 27300 },
  { month: "May", revenue: 20900 },
  { month: "Jun", revenue: 21400 },
];

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "hsl(var(--primary))",
  },
};

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$45,231.89</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">New Contacts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+235</div>
            <p className="text-xs text-muted-foreground">
              +180.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Dates</CardTitle>
            <CalendarClock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              in the next 30 days
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
             <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart accessibilityLayer data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `$${Number(value) / 1000}k`} />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent formatter={(value) => `$${Number(value).toLocaleString()}`} hideLabel />}
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={8} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Use our AI tools to boost your business.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
             <Link href="/startup-idea-generator" className="flex items-center gap-4 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="p-3 bg-muted rounded-lg">
                    <Lightbulb className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <p className="font-semibold">Startup Idea Generator</p>
                    <p className="text-sm text-muted-foreground">Get inspired with new ideas.</p>
                </div>
                <ArrowUpRight className="h-5 w-5 ml-auto text-muted-foreground" />
            </Link>
             <Link href="/business-name-generator" className="flex items-center gap-4 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="p-3 bg-muted rounded-lg">
                    <BrainCircuit className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <p className="font-semibold">Business Name Generator</p>
                    <p className="text-sm text-muted-foreground">Find the perfect name.</p>
                </div>
                <ArrowUpRight className="h-5 w-5 ml-auto text-muted-foreground" />
            </Link>
             <Link href="/mission-statement-crafter" className="flex items-center gap-4 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="p-3 bg-muted rounded-lg">
                    <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <p className="font-semibold">Mission Statement Crafter</p>
                    <p className="text-sm text-muted-foreground">Define your purpose.</p>
                </div>
                <ArrowUpRight className="h-5 w-5 ml-auto text-muted-foreground" />
            </Link>
          </CardContent>
        </Card>
      </div>

       <Card>
        <CardHeader>
          <CardTitle>Recent Contacts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Company</TableHead>
                <TableHead className="text-right">Added</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>
                  <div className="font-medium">John Doe</div>
                  <div className="text-sm text-muted-foreground">
                    john.doe@acme.com
                  </div>
                </TableCell>
                <TableCell>Acme Inc.</TableCell>
                <TableCell className="text-right">2 days ago</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>
                  <div className="font-medium">Jane Smith</div>
                  <div className="text-sm text-muted-foreground">
                    jane.smith@globex.com
                  </div>
                </TableCell>
                <TableCell>Globex Corp.</TableCell>
                <TableCell className="text-right">5 days ago</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
