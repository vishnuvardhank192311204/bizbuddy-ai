
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  CalendarClock,
  Lightbulb,
  FileText,
  Users,
  BrainCircuit,
  LogIn,
  LayoutDashboard,
  Banknote,
  Hourglass,
  TrendingUp,
} from 'lucide-react';
import { Logo } from './icons';

const menuItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/startup-idea-generator', label: 'Startup Idea Generator', icon: Lightbulb },
  { href: '/business-name-generator', label: 'Business Name Generator', icon: BrainCircuit },
  { href: '/mission-statement-crafter', label: 'Mission Statement Crafter', icon: FileText },
  { href: '/important-dates', label: 'Important Dates', icon: CalendarClock },
  { href: '/contacts', label: 'Customers', icon: Users },
  { href: '/payouts', label: 'Payouts', icon: Banknote },
  { href: '/pending-payments', label: 'Pending Payments', icon: Hourglass },
  { href: '/received-amount', label: 'Received Amount', icon: TrendingUp },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === '/login') {
    return <main className="flex items-center justify-center min-h-screen bg-muted/40">{children}</main>;
  }

  const getCurrentPageTitle = () => {
    const currentItem = menuItems.find((item) => {
        if (item.href === '/') return pathname === '/';
        return pathname.startsWith(item.href);
    });
    return currentItem?.label || 'Dashboard';
  }

  return (
    <>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Logo className="size-7 text-primary" />
            <span className="text-lg font-semibold tracking-tight">AHOBILESHWARA FOOD PRODUCT</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)}
                  tooltip={{ children: item.label, side: 'right' }}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip={{ children: 'Login', side: 'right' }}
              >
                <Link href="/login">
                  <LogIn />
                  <span>Login</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
          <SidebarTrigger className="md:hidden" />
          <h1 className="text-xl font-semibold hidden md:block">{getCurrentPageTitle()}</h1>
        </header>
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </>
  );
}
