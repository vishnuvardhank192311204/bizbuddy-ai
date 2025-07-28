
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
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
  LayoutDashboard,
  Banknote,
  Hourglass,
  TrendingUp,
  AlertTriangle,
  History,
  Users,
  Settings,
  LogOut,
  ArrowLeft,
  BookUser,
} from 'lucide-react';
import { Logo } from './icons';
import { isFirebaseConfigured } from '@/lib/firebase';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuth } from '@/contexts/auth-context';
import { Button } from './ui/button';
import { signOutUser } from '@/services/authService';
import { SidebarProvider } from './ui/sidebar';

const menuItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/important-dates', label: 'Important Dates', icon: CalendarClock },
  { href: '/contacts', label: 'Transaction History', icon: History },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/payouts', label: 'Payouts', icon: Banknote },
  { href: '/pending-payments', label: 'Pending Payments', icon: Hourglass },
  { href: '/received-amount', label: 'Received Amount', icon: TrendingUp },
  { href: '/personal-notes', label: 'Personal Notes', icon: BookUser },
];

function FirebaseNotConfiguredWarning() {
    if (isFirebaseConfigured) {
        return null;
    }
    return (
        <Alert className="mb-4">
             <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Demo Mode: Firebase Not Configured</AlertTitle>
            <AlertDescription>
              Your app is currently in a demo mode. Any data you enter will not be saved. To enable data persistence, please add your Firebase project configuration to your <strong>.env</strong> file.
            </AlertDescription>
        </Alert>
    );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  
  const handleSignOut = async () => {
    await signOutUser();
    router.push('/login');
  };

  const isAuthPage = ['/login', '/signup', '/home'].includes(pathname);

  React.useEffect(() => {
    if (!loading && !user && !isAuthPage) {
      router.push('/login');
    }
  }, [user, loading, router, isAuthPage]);


  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }
  
  if (isAuthPage) {
    return <main className="flex-1">{children}</main>;
  }


  const getCurrentPageTitle = () => {
    const allItems = [...menuItems, { href: '/settings', label: 'Settings', icon: Settings }];
    const currentItem = allItems.find((item) => {
        if (item.href === '/') return pathname === '/';
        return pathname.startsWith(item.href);
    });
    return currentItem?.label || 'Dashboard';
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Logo className="size-10" />
            <span className="text-sm font-semibold tracking-tight">AHOBILESHWARA FOOD PRODUCTS</span>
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
                isActive={pathname.startsWith('/settings')}
                tooltip={{ children: 'Settings', side: 'right' }}
              >
                <Link href="/settings">
                  <Settings />
                  <span>Settings</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton onClick={handleSignOut} tooltip={{children: 'Sign Out', side: 'right'}}>
                    <LogOut />
                    <span>Sign Out</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
          <SidebarTrigger className="md:hidden" />
          {pathname !== '/' && (
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => router.back()}>
                <ArrowLeft className="h-5 w-5" />
                <span className="sr-only">Back</span>
            </Button>
          )}
          <h1 className="text-xl font-semibold">{getCurrentPageTitle()}</h1>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <FirebaseNotConfiguredWarning />
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
