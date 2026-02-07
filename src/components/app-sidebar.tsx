'use client';

import {
  Briefcase,
  BookOpen,
  LayoutGrid,
  Sparkles,
  User,
  Shield,
  Settings,
  LogOut,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import Logo from './logo';

const menuItems = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: LayoutGrid,
  },
  {
    href: '/dashboard/jobs',
    label: 'Jobs',
    icon: Briefcase,
  },
  {
    href: '/dashboard/training',
    label: 'Training',
    icon: BookOpen,
  },
  {
    href: '/dashboard/analysis',
    label: 'Skill Analysis',
    icon: Sparkles,
  },
  {
    href: '/dashboard/profile',
    label: 'Profile',
    icon: User,
  },
];

const adminMenuItem = {
  href: '/admin',
  label: 'Admin',
  icon: Shield,
};

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <Link href="/dashboard" className="flex items-center gap-2">
          <Logo className="size-6 text-primary" />
          <span className="font-headline text-lg font-semibold text-primary group-data-[collapsible=icon]:hidden">
            CareerConnect
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href}>
                <SidebarMenuButton
                  isActive={pathname === item.href}
                  tooltip={item.label}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
        <SidebarGroup>
          <SidebarGroupLabel>Admin</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <Link href={adminMenuItem.href}>
                <SidebarMenuButton
                  isActive={pathname === adminMenuItem.href}
                  tooltip={adminMenuItem.label}
                >
                  <adminMenuItem.icon />
                  <span>{adminMenuItem.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-3 rounded-md p-2 hover:bg-sidebar-accent">
          <Avatar className="size-8">
            <AvatarImage src="https://picsum.photos/seed/avatar/40/40" />
            <AvatarFallback>N</AvatarFallback>
          </Avatar>
          <div className="flex flex-1 flex-col overflow-hidden text-sm">
            <span className="truncate font-medium">User Name</span>
            <span className="truncate text-xs text-sidebar-foreground/70">
              user@email.com
            </span>
          </div>
          <Link href="/login">
            <SidebarMenuButton
              variant="ghost"
              className="size-8 shrink-0 !p-1.5"
              tooltip="Log Out"
            >
              <LogOut />
            </SidebarMenuButton>
          </Link>
        </div>
      </SidebarFooter>
    </>
  );
}
