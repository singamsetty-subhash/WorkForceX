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
import { collection, doc, query } from 'firebase/firestore';
import { BookOpen, Briefcase, FileText, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminPage() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc(userProfileRef);

  const usersRef = useMemoFirebase(
    () => (userProfile?.userType === 'admin' && firestore ? query(collection(firestore, 'users')) : null),
    [firestore, userProfile]
  );
  const { data: users, isLoading: usersLoading } = useCollection(usersRef);

  const applicationsRef = useMemoFirebase(
    () => (userProfile?.userType === 'admin' && firestore ? query(collection(firestore, 'jobApplications')) : null),
    [firestore, userProfile]
  );
  const { data: applications, isLoading: applicationsLoading } =
    useCollection(applicationsRef);
    
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
    // Redirect if user is loaded, profile is loaded, and they are not an admin
    if (!isUserLoading && !isProfileLoading && userProfile && userProfile.userType !== 'admin') {
        router.push('/dashboard');
    }
  }, [user, isUserLoading, userProfile, isProfileLoading, router]);

  // Early return for auth loading or if user is not an admin
  if (isUserLoading || isProfileLoading) {
    return <div className="p-6">Loading...</div>;
  }
  
  if (!userProfile || userProfile.userType !== 'admin') {
      return <div className="p-6">You are not authorized to view this page. Redirecting...</div>;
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
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
        </CardHeader>
        <CardContent>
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
              ) : users && users.length > 0 ? (
                users.map((user: any) => (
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
                    No users found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
