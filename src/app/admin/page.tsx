'use client';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useCollection,
  useDoc,
  useFirestore,
  useMemoFirebase,
  useUser,
} from '@/firebase';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import { BookOpen, Briefcase, FileText, Users, Clock, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { Input } from '@/components/ui/input';

export default function AdminPage() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc(userProfileRef);

  const usersRef = useMemoFirebase(
    () =>
      userProfile?.userType === 'admin' && firestore
        ? query(collection(firestore, 'users'))
        : null,
    [firestore, userProfile]
  );
  const { data: users, isLoading: usersLoading } = useCollection(usersRef);
  
  const filteredUsers = (users || []).filter((u: any) => {
    const fullName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
    const email = u.email.toLowerCase();
    const search = searchQuery.toLowerCase();
    return fullName.includes(search) || email.includes(search);
  });

  const applicationsRef = useMemoFirebase(
    () =>
      userProfile?.userType === 'admin' && firestore
        ? query(collection(firestore, 'jobApplications'))
        : null,
    [firestore, userProfile]
  );
  const { data: applications, isLoading: applicationsLoading } =
    useCollection(applicationsRef);

  const newUserEventsRef = useMemoFirebase(
    () =>
      userProfile?.userType === 'admin' && firestore
        ? query(collection(firestore, 'newUserEvents'), orderBy('createdAt', 'desc'))
        : null,
    [firestore, userProfile]
  );
  const { data: newUserEvents, isLoading: newUserEventsLoading } =
    useCollection(newUserEventsRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
    // Redirect if user is loaded, profile is loaded, and they are not an admin
    if (
      !isUserLoading &&
      !isProfileLoading &&
      userProfile &&
      userProfile.userType !== 'admin'
    ) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, userProfile, isProfileLoading, router]);

  // Early return for auth loading or if user is not an admin
  if (isUserLoading || isProfileLoading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!userProfile || userProfile.userType !== 'admin') {
    return (
      <div className="p-6">
        You are not authorized to view this page. Redirecting...
      </div>
    );
  }

  const stats = [
    {
      title: 'Total Users',
      value: usersLoading ? '...' : users?.length ?? 0,
      icon: Users,
    },
    {
      title: 'Total Job Applications',
      value: applicationsLoading ? '...' : applications?.length ?? 0,
      icon: FileText,
    },
    {
      title: 'Total Job Postings',
      value: 'N/A',
      icon: Briefcase,
    },
    {
      title: 'Total Courses',
      value: 'N/A',
      icon: BookOpen,
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">
        Admin Dashboard
      </h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>All Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search users by name or email..."
                className="w-full pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      Loading users...
                    </TableCell>
                  </TableRow>
                ) : filteredUsers && filteredUsers.length > 0 ? (
                  filteredUsers.map((user: any) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.firstName || 'N/A'} {user.lastName}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{user.userType}</Badge>
                      </TableCell>
                      <TableCell>
                        {user.createdAt?.toDate
                          ? user.createdAt.toDate().toLocaleDateString()
                          : 'N/A'}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      {searchQuery ? `No users found for "${searchQuery}".` : "No users found."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            {newUserEventsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : newUserEvents && newUserEvents.length > 0 ? (
              <div className="space-y-4">
                {newUserEvents.map((event: any) => (
                  <div key={event.id} className="flex items-center">
                    <Avatar className="h-9 w-9 mr-4">
                      <AvatarFallback>
                        {event.email.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid gap-1">
                      <p className="text-sm font-medium leading-none">
                        {event.email}
                      </p>
                      <p className="text-sm text-muted-foreground flex items-center">
                        <Badge variant="outline" className="mr-2">
                          {event.userType}
                        </Badge>
                        {event.createdAt?.toDate && (
                          <span className="flex items-center">
                            <Clock className="mr-1 h-3 w-3" />{' '}
                            {formatDistanceToNow(event.createdAt.toDate(), {
                              addSuffix: true,
                            })}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center">
                No new registrations yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
