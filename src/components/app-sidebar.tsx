'use client';

import {
  Briefcase,
  BookOpen,
  LayoutGrid,
  Sparkles,
  User,
  Shield,
  LogOut,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { doc } from 'firebase/firestore';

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
import {
  useAuth,
  useUser,
  useFirestore,
  useDoc,
  useMemoFirebase,
} from '@/firebase';

export default function AppSidebar() {
  const pathname = usePathname();
  const auth = useAuth();
  const { user } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: userProfile } = useDoc(userProfileRef);
  const userType = userProfile?.userType;

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <>
      <SidebarHeader>
        <Link href="/dashboard" className="flex items-center gap-2">
          <Logo className="size-6 text-primary" />
          <span className="font-headline text-lg font-semibold text-primary group-data-[collapsible=icon]:hidden">
            WorkForce X
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="/dashboard">
              <SidebarMenuButton
                isActive={pathname === '/dashboard'}
                tooltip="Dashboard"
              >
                <LayoutGrid />
                <span>Dashboard</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>

          {(userType === 'job_seeker' ||
            userType === 'employer' ||
            userType === 'admin' ||
            userType === 'institution') && (
            <SidebarMenuItem>
              <Link href="/dashboard/jobs">
                <SidebarMenuButton
                  isActive={pathname.startsWith('/dashboard/jobs')}
                  tooltip="Jobs"
                >
                  <Briefcase />
                  <span>Jobs</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          )}

          {(userType === 'job_seeker' ||
            userType === 'learner' ||
            userType === 'trainer' ||
            userType === 'admin' ||
            userType === 'institution') && (
            <SidebarMenuItem>
              <Link href="/dashboard/training">
                <SidebarMenuButton
                  isActive={pathname.startsWith('/dashboard/training')}
                  tooltip="Training"
                >
                  <BookOpen />
                  <span>Training</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          )}

          {(userType === 'job_seeker' || userType === 'admin') && (
            <SidebarMenuItem>
              <Link href="/dashboard/analysis">
                <SidebarMenuButton
                  isActive={pathname.startsWith('/dashboard/analysis')}
                  tooltip="Skill Analysis"
                >
                  <Sparkles />
                  <span>Skill Analysis</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          )}

          <SidebarMenuItem>
            <Link href="/dashboard/profile">
              <SidebarMenuButton
                isActive={pathname.startsWith('/dashboard/profile')}
                tooltip="Profile"
              >
                <User />
                <span>Profile</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
        {userType === 'admin' && (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <Link href="/admin">
                  <SidebarMenuButton
                    isActive={pathname.startsWith('/admin')}
                    tooltip="Admin"
                  >
                    <Shield />
                    <span>Admin</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-3 rounded-md p-2 hover:bg-sidebar-accent">
          <Avatar className="size-8">
            <AvatarImage
              src={user?.photoURL || `https://i.pravatar.cc/40?u=${user?.uid}`}
            />
            <AvatarFallback>
              {userProfile?.firstName?.charAt(0) ||
                user?.email?.charAt(0).toUpperCase() ||
                'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-1 flex-col overflow-hidden text-sm">
            <span className="truncate font-medium">
              {userProfile?.institutionName ||
                (userProfile?.firstName
                  ? `${userProfile.firstName} ${
                      userProfile.lastName || ''
                    }`.trim()
                  : user?.displayName || 'User Name')}
            </span>
            <span className="truncate text-xs text-sidebar-foreground/70">
              {user?.email || 'user@email.com'}
            </span>
          </div>
          <SidebarMenuButton
            variant="ghost"
            className="size-8 shrink-0 !p-1.5"
            tooltip="Log Out"
            onClick={handleLogout}
          >
            <LogOut />
          </SidebarMenuButton>
        </div>
      </SidebarFooter>
    </>
  );
}
