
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
  User,
  LogOut,
} from 'lucide-react';
import { Logo } from './icons';
import { isFirebaseConfigured } from '@/lib/firebase';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuth } from '@/lib/auth.tsx';
import { signOutUser } from '@/services/authService';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';

const menuItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/important-dates', label: 'Important Dates', icon: CalendarClock },
  { href: '/contacts', label: 'Transaction History', icon: History },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/payouts', label: 'Payouts', icon: Banknote },
  { href: '/pending-payments', label: 'Pending Payments', icon: Hourglass },
  { href: '/received-amount', label: 'Received Amount', icon: TrendingUp },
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

function UserNav() {
  const { authUser } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOutUser();
    router.push('/login');
  };
  
  if (!authUser) {
    return <Skeleton className="h-8 w-8 rounded-full" />;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarFallback>{authUser.email?.[0].toUpperCase()}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">My Account</p>
            <p className="text-xs leading-none text-muted-foreground">
              {authUser.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push('/profile')}>
          <User className="mr-2 h-4 w-4" />
          <span>Profile</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { authUser, isLoading } = useAuth();
  const pathname = usePathname();

  const isAuthPage = pathname === '/login' || pathname === '/signup';

  if (isLoading) {
      return (
          <div className="flex h-screen items-center justify-center">
              <Logo className="size-24 animate-pulse" />
          </div>
      );
  }

  if (isAuthPage || !authUser) {
    return <>{children}</>;
  }

  const getCurrentPageTitle = () => {
    const allItems = [...menuItems, { href: '/settings', label: 'Settings', icon: Settings }, { href: '/profile', label: 'Profile', icon: User }];
    const currentItem = allItems.find((item) => {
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
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
          <SidebarTrigger className="md:hidden" />
          <h1 className="text-xl font-semibold hidden md:block">{getCurrentPageTitle()}</h1>
           <div className="ml-auto">
            <UserNav />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <FirebaseNotConfiguredWarning />
          {children}
        </main>
      </SidebarInset>
    </>
  );
}
